/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Compass, Sparkles, Filter, Check, Shield, Circle, HelpCircle } from "lucide-react";
import { SIGN_LIBRARY, PRESET_SIGNS } from "../data/presetSigns";
import { SignalLibraryItem } from "../types";

export default function SignLibraryAndCV() {
  const [activeLexiconId, setActiveLexiconId] = useState<string>("reg_stop");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("stop_oct");
  const [activeFilter, setActiveFilter] = useState<"original" | "grayscale" | "threshold" | "edges">("original");

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    applyFilter();
  }, [selectedPresetId, activeFilter]);

  const applyFilter = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const preset = PRESET_SIGNS.find((p) => p.id === selectedPresetId);
    if (!preset) return;

    // Load SVG markup as image in Canvas to manipulate pixels
    const svgBlob = new Blob([preset.svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const blobURL = URL.createObjectURL(svgBlob);
    const image = new Image();

    image.onload = () => {
      const width = 320;
      const height = 320;
      canvas.width = width;
      canvas.height = height;

      // Reset
      ctx.fillStyle = "#0f172a"; // slate-900 background under image
      ctx.fillRect(0, 0, width, height);

      // Draw SVG element in middle
      ctx.drawImage(image, 40, 40, 240, 240);

      if (activeFilter === "original") {
        return; // Done
      }

      // Extract pixel buffer for filter manipulation
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;

      if (activeFilter === "grayscale") {
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Standard luminance weights
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
        }
        ctx.putImageData(imgData, 0, 0);
      } else if (activeFilter === "threshold") {
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          // Binary cutoff threshold at middle luma (128)
          const binarized = gray > 115 ? 255 : 0;
          data[i] = binarized;
          data[i + 1] = binarized;
          data[i + 2] = binarized;
        }
        ctx.putImageData(imgData, 0, 0);
      } else if (activeFilter === "edges") {
        // High fidelity Sobel-like Convolution filter in client side:
        // We run a horizontal/vertical diff kernel on adjacent pixels
        const grayBuffer = new Uint8Array(width * height);
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          grayBuffer[i / 4] = 0.299 * r + 0.587 * g + 0.114 * b;
        }

        const edgeBuffer = new Uint8Array(width * height);
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            // Simple horizontal pixel differential kernel (Gx)
            const gx = 
              -1 * grayBuffer[(y-1)*width + (x-1)] + 1 * grayBuffer[(y-1)*width + (x+1)] +
              -2 * grayBuffer[y*width + (x-1)]     + 2 * grayBuffer[y*width + (x+1)] +
              -1 * grayBuffer[(y+1)*width + (x-1)] + 1 * grayBuffer[(y+1)*width + (x+1)];
            
            // Simple vertical pixel differential kernel (Gy)
            const gy = 
              -1 * grayBuffer[(y-1)*width + (x-1)] - 2 * grayBuffer[(y-1)*width + x] - 1 * grayBuffer[(y-1)*width + (x+1)] +
              1 * grayBuffer[(y+1)*width + (x-1)] + 2 * grayBuffer[(y+1)*width + x] + 1 * grayBuffer[(y+1)*width + (x+1)];

            const magnitude = Math.min(255, Math.hypot(gx, gy));
            edgeBuffer[idx] = magnitude > 70 ? magnitude : 0; // high pass gate values
          }
        }

        // Project edges onto visual buffer
        for (let i = 0; i < data.length; i += 4) {
          const val = edgeBuffer[i / 4];
          data[i] = val;         // Red channel
          data[i + 1] = val;     // Green channel
          data[i + 2] = val;     // Blue channel
          data[i + 3] = 255;     // alpha solid
        }
        ctx.putImageData(imgData, 0, 0);
      }
    };
    image.onerror = (pe) => console.error("Filter SVG rendering failed in canvas:", pe);
    image.src = blobURL;
  };

  const activeLexiconItem = SIGN_LIBRARY.find((item) => item.id === activeLexiconId);

  return (
    <div id="lexicon-root" className="space-y-8">
      
      {/* SECTION 1: Computer Vision Preprocessing Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Control Panel (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950/40 border border-white/5 rounded-2xl p-6 flex flex-col justify-between backdrop-blur-md">
          <div>
            <h2 className="text-sm font-mono text-slate-400 tracking-widest uppercase mb-2 flex items-center gap-2">
              <Filter className="w-4 h-4 text-cyan-400" />
              CV PREPROCESS KERNELS
            </h2>
            <p className="text-xs text-slate-500 font-sans mb-6">
              Simulate standard pixel-by-pixel image manipulation kernels applied to incoming live frames before feeding neural classification nodes.
            </p>

            {/* Target Select */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1.5 font-bold">1. SENSORY FEED PROFILE</label>
                <select
                  value={selectedPresetId}
                  onChange={(e) => setSelectedPresetId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/5 rounded px-3 py-2 text-xs font-mono text-slate-300 cursor-pointer focus:border-cyan-500"
                >
                  {PRESET_SIGNS.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Filter Select Buttons */}
              <div>
                <label className="text-[9px] font-mono text-slate-500 uppercase block mb-2 font-bold">2. CHOOSE CONVOLUTION KERNEL</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: "original", label: "RGB Original", desc: "Raw pixel feeds" },
                    { id: "grayscale", label: "Luminance Gray", desc: "Isolate luma vectors" },
                    { id: "threshold", label: "Binarization", desc: "Isolate geometrical shapes" },
                    { id: "edges", label: "Sobel Gradient", desc: "Trace mathematical borders" }
                  ].map((filt) => (
                    <button
                      key={filt.id}
                      onClick={() => setActiveFilter(filt.id as any)}
                      className={`p-3 rounded border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        activeFilter === filt.id
                          ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                          : "bg-slate-900/40 border-white/5 text-slate-400 hover:border-slate-800"
                      }`}
                    >
                      <span className="text-xs font-mono uppercase font-bold block">{filt.label}</span>
                      <span className="text-[8px] font-mono text-slate-500 leading-normal mt-1">{filt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-cyan-950/15 border border-cyan-500/10 rounded text-[11px] font-sans text-cyan-300/80 leading-normal animate-pulse">
            <span className="font-mono text-[9px] text-cyan-400 block mb-1">METHODOLOGY CONTEXT</span>
            CNN systems normalize vector inputs by resizing frames to 320x320 and computing differential directional offsets (Sobel) to locate octagonal, triangular, or circular templates efficiently.
          </div>
        </div>

        {/* Live Filter Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950/40 border border-white/5 rounded-2xl p-6 space-y-4 backdrop-blur-md">
          <h3 className="text-sm font-mono text-slate-400 tracking-widest uppercase flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            LIVE BUFFER OUTPUT VIEWPORT
          </h3>

          <div className="aspect-video w-full rounded bg-slate-900/40 border border-white/5 overflow-hidden flex items-center justify-center p-4 min-h-[300px]">
            <canvas ref={canvasRef} className="w-[180px] h-[180px] rounded border border-white/10 shadow-lg shadow-black/80" />
          </div>

          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase tracking-widest">
            <span>BUFFER REGRESS: 320X320 PX</span>
            <span>CONVOLUTION: 3X3 SAMPLE OFFSET</span>
          </div>
        </div>

      </div>

      {/* SECTION 2: Standard Road Sign Lexicon Glossary */}
      <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 space-y-6 backdrop-blur-md">
        <div>
          <h2 className="text-sm font-mono text-slate-400 tracking-widest uppercase flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400 font-bold" />
            VIGILANCE ROAD SIGN GLOSSARY
          </h2>
          <p className="text-xs text-slate-550 font-sans">
            Reference definitions of standard regulatory shapes, warning signs, and informatory templates evaluated in driving tests.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List (4 cols) */}
          <div className="lg:col-span-4 max-h-[320px] overflow-y-auto space-y-1.5 pr-2 scrollbar-thin">
            {SIGN_LIBRARY.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveLexiconId(item.id)}
                className={`w-full p-3 rounded border text-left transition-all font-sans flex items-center justify-between gap-3 cursor-pointer ${
                  activeLexiconId === item.id
                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                    : "bg-slate-900/25 border-white/5 text-slate-400 hover:border-slate-800"
                }`}
              >
                <div>
                  <strong className="text-xs font-sans font-bold text-slate-200 block">{item.name}</strong>
                  <span className="text-[10px] text-slate-500 font-mono">CODE: {item.code}</span>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono shrink-0 uppercase border ${
                  item.category === "Regulatory" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                  item.category === "Warning" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                  item.category === "Information" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                  "bg-rose-500/10 text-rose-400 border-rose-500/20"
                }`}>
                  {item.category}
                </span>
              </button>
            ))}
          </div>

          {/* Meaning Details (8 cols) */}
          <div className="lg:col-span-8">
            {activeLexiconItem ? (
              <div className="p-6 bg-slate-950/50 border border-white/5 rounded-2xl h-full space-y-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase h-3">GEOMETRIC DEFINITION</span>
                      <h4 className="text-lg font-sans font-black uppercase text-slate-100 flex items-center gap-2">
                        {activeLexiconItem.name}
                      </h4>
                    </div>
                    <span className="text-xs font-mono text-slate-450">
                      Standard Code: <strong className="text-cyan-400">{activeLexiconItem.code}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 text-xs font-mono">
                    <div className="p-3 bg-slate-900/30 border border-white/5 rounded">
                      <span className="text-[9px] font-mono text-slate-500 block">SHAPE CATEGORY</span>
                      <span className="font-bold text-slate-300 flex items-center gap-1.5 mt-0.5">
                        <Circle className="w-3.5 h-3.5 text-cyan-500" />
                        {activeLexiconItem.shape} Outline
                      </span>
                    </div>
                    <div className="p-3 bg-slate-900/30 border border-white/5 rounded">
                      <span className="text-[9px] font-mono text-slate-500 block">STANDARD COLORS</span>
                      <div className="flex gap-1.5 mt-1">
                        {activeLexiconItem.colors.map((color, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded bg-slate-950 text-[10px] text-slate-400 font-bold border border-white/5 uppercase"
                          >
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">REGULATORY DEFINITION & PURPOSE</span>
                    <p className="text-sm font-sans text-slate-300 leading-relaxed">
                      {activeLexiconItem.meaning}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 text-xs text-slate-500 flex items-center gap-1.5 font-mono">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  CONFORMS TO THE NATIONAL STANDARD GUIDELINE ON ROAD SIGNALS AND SAFETY EQUIPMENT.
                </div>
              </div>
            ) : (
              <div className="p-6 bg-slate-950/40 border border-white/5 rounded-2xl text-center text-slate-500 text-xs h-full flex flex-col items-center justify-center font-mono">
                <HelpCircle className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
                SELECT A LEXICON SIGNAL CARD FROM THE SIDE MENU TO EXAMINE ITS LEGAL DEFINITION.
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
