/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Compass, AlertOctagon, Info, Play, Pause, RefreshCw, Layers, Plus } from "lucide-react";
import { MOCK_GIS_SIGNALS } from "../data/presetSigns";

interface GisMarker {
  id: string;
  signType: string;
  lat: number;
  lng: number;
  timestamp: string;
  road: string;
  confidence: number;
  status: "Active" | "Flagged";
}

interface GisMappingProps {
  markers: GisMarker[];
  onAddMarker: (marker: GisMarker) => void;
  onClearMarkers: () => void;
}

export default function GisMapping({ markers, onAddMarker, onClearMarkers }: GisMappingProps) {
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [isSimulatingDrive, setIsSimulatingDrive] = useState<boolean>(false);
  const [vehicleLocation, setVehicleLocation] = useState<{ lat: number; lng: number }>({ lat: 37.7705, lng: -122.4400 });
  const [gpsTrackPoints, setGpsTrackPoints] = useState<{ lat: number; lng: number }[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Bounds for our local San Francisco grid coordinates mapping
  const minLat = 37.7500;
  const maxLat = 37.8100;
  const minLng = -122.4600;
  const maxLng = -122.3900;

  // Render our custom vector map grid onto HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI retina screens
    const width = canvas.width;
    const height = canvas.height;

    // Clear Canvas with nice structural gray background
    ctx.fillStyle = "#020617"; // slate 950
    ctx.fillRect(0, 0, width, height);

    // Draw Grid Coordinate Lines (Lat/Lng ticks)
    ctx.strokeStyle = "rgba(71, 85, 105, 0.12)"; // slate 600
    ctx.lineWidth = 1;
    
    // Draw columns
    const gridCols = 8;
    for (let c = 0; c <= gridCols; c++) {
      const x = (width / gridCols) * c;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();

      // Add longitudes labels
      ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
      ctx.font = "8px monospace";
      const curLng = minLng + ((maxLng - minLng) / gridCols) * c;
      ctx.fillText(curLng.toFixed(4), x + 4, height - 6);
    }

    // Draw rows
    const gridRows = 6;
    for (let r = 0; r <= gridRows; r++) {
      const y = (height / gridRows) * r;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();

      // Add latitudes labels
      ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
      ctx.font = "8px monospace";
      const curLat = maxLat - ((maxLat - minLat) / gridRows) * r;
      ctx.fillText(curLat.toFixed(4), 6, y - 4);
    }

    // Helper to translate GPS to Pixel
    const gpsToPixel = (lat: number, lng: number) => {
      const pxValue = ((lng - minLng) / (maxLng - minLng)) * width;
      const pyValue = height - ((lat - minLat) / (maxLat - minLat)) * height;
      return { x: pxValue, y: pyValue };
    };

    // Draw Major Streets representing Golden Gate context
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 4;

    const streets = [
      // Market St (diagonal highway artery)
      { name: "Market St", points: [{ lat: 37.7520, lng: -122.4550 }, { lat: 37.7850, lng: -122.4050 }] },
      // Howard St linkway
      { name: "Howard St", points: [{ lat: 37.7700, lng: -122.4590 }, { lat: 37.7780, lng: -122.3920 }] },
      // Valencia & Promenade artery
      { name: "Valencia St", points: [{ lat: 37.7500, lng: -122.4220 }, { lat: 37.7950, lng: -122.4220 }] },
      // Pacific Boulevard
      { name: "Taylor St link", points: [{ lat: 37.8080, lng: -122.4150 }, { lat: 37.7550, lng: -122.4150 }] }
    ];

    streets.forEach(street => {
      ctx.beginPath();
      const firstPixel = gpsToPixel(street.points[0].lat, street.points[0].lng);
      ctx.moveTo(firstPixel.x, firstPixel.y);
      for (let i = 1; i < street.points.length; i++) {
        const p = gpsToPixel(street.points[i].lat, street.points[i].lng);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      // Label roadway
      ctx.fillStyle = "rgba(148, 163, 184, 0.2)";
      ctx.font = "9px sans-serif";
      const midPoint = gpsToPixel(
        (street.points[0].lat + street.points[1].lat) / 2,
        (street.points[0].lng + street.points[1].lng) / 2
      );
      ctx.save();
      ctx.translate(midPoint.x, midPoint.y);
      const angle = Math.atan2(
        gpsToPixel(street.points[1].lat, street.points[1].lng).y - gpsToPixel(street.points[0].lat, street.points[0].lng).y,
        gpsToPixel(street.points[1].lat, street.points[1].lng).x - gpsToPixel(street.points[0].lat, street.points[0].lng).x
      );
      ctx.rotate(angle);
      ctx.fillText(street.name, -15, -4);
      ctx.restore();
    });

    // Draw GPS Track Path history
    if (gpsTrackPoints.length > 1) {
      ctx.strokeStyle = "rgba(16, 185, 129, 0.35)"; // emerald
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const startP = gpsToPixel(gpsTrackPoints[0].lat, gpsTrackPoints[0].lng);
      ctx.moveTo(startP.x, startP.y);
      for (let j = 1; j < gpsTrackPoints.length; j++) {
        const nextP = gpsToPixel(gpsTrackPoints[j].lat, gpsTrackPoints[j].lng);
        ctx.lineTo(nextP.x, nextP.y);
      }
      ctx.stroke();
      ctx.setLineDash([]); // clear
    }

    // Draw Vehicle Marker location
    if (isSimulatingDrive) {
      const vPixel = gpsToPixel(vehicleLocation.lat, vehicleLocation.lng);
      // Outer ping glow
      ctx.fillStyle = "rgba(16, 185, 129, 0.22)";
      ctx.beginPath();
      ctx.circle ? ctx.circle(vPixel.x, vPixel.y, 14) : ctx.arc(vPixel.x, vPixel.y, 14, 0, Math.PI * 2);
      ctx.fill();

      // Core arrow/circle representing vehicle GPS
      ctx.fillStyle = "#10B981"; // emerald-500
      ctx.beginPath();
      ctx.arc(vPixel.x, vPixel.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Plot Detections Markers
    markers.forEach((marker) => {
      const { x, y } = gpsToPixel(marker.lat, marker.lng);
      const isSelected = selectedMarkerId === marker.id;

      // Pulse ring for selection
      if (isSelected) {
        ctx.strokeStyle = "rgba(245, 158, 11, 0.6)"; // amber-500
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(245, 158, 11, 0.15)";
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Marker Base Node Pin
      const isWarning = marker.signType.toLowerCase().includes("warning") || marker.signType.toLowerCase().includes("crossing");
      const isRegulatory = marker.signType.toLowerCase().includes("speed") || marker.signType.toLowerCase().includes("no entry");
      const pinColor = isWarning ? "#FBBF24" : isRegulatory ? "#EF4444" : "#EF4444"; // Amber vs Red STOP

      ctx.fillStyle = pinColor;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Add a tiny icon representation inside
      ctx.fillStyle = "#1e293b";
      ctx.font = "8px sans-serif";
      // Lettering depending on type
      let label = "S";
      if (marker.signType.toLowerCase().includes("speed")) label = "5";
      if (marker.signType.toLowerCase().includes("crossing")) label = "P";
      ctx.fillText(label, x - 2.5, y + 3);
    });

  }, [markers, selectedMarkerId, vehicleLocation, isSimulatingDrive, gpsTrackPoints]);

  // Simulate Driving Logic
  useEffect(() => {
    if (isSimulatingDrive) {
      // Clear track points initially if starting afresh
      if (gpsTrackPoints.length === 0) {
        setGpsTrackPoints([vehicleLocation]);
      }

      let latDirection = 0.0016; // diagonal travel parameters
      let lngDirection = 0.0022;

      simTimerRef.current = setInterval(() => {
        setVehicleLocation(prev => {
          let nextLat = prev.lat + (Math.random() * 0.0003 + 0.0001) * Math.sign(latDirection);
          let nextLng = prev.lng + (Math.random() * 0.0004 + 0.0001) * Math.sign(lngDirection);

          // Reverse parameter if boundaries exceeded
          if (nextLat > 37.8000 || nextLat < 37.7550) latDirection *= -1;
          if (nextLng > -122.4000 || nextLng < -122.4500) lngDirection *= -1;

          const updatedLoc = { lat: nextLat, lng: nextLng };
          
          // Store historical locations on track
          setGpsTrackPoints(old => [...old.slice(-30), updatedLoc]);

          // Spot new signs pseudo-randomly dynamically on the street
          if (Math.random() < 0.22) {
            triggerSimSensorDetection(updatedLoc.lat, updatedLoc.lng);
          }

          return updatedLoc;
        });
      }, 1800);
    } else {
      if (simTimerRef.current) {
        clearInterval(simTimerRef.current);
      }
    }

    return () => {
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [isSimulatingDrive]);

  const triggerSimSensorDetection = (vLat: number, vLng: number) => {
    const signs = [
      { name: "Speed Limit 50 km/h", road: "Presidio Linkway Road", category: "Regulatory" as const },
      { name: "Pedestrian Crossing Warning", road: "Van Ness Ave Crossway", category: "Warning" as const },
      { name: "Yield Control", road: "Mission St Ramp", category: "Regulatory" as const },
      { name: "Stop Sign", road: "16th St & Market Cross", category: "Special" as const }
    ];
    const pick = signs[Math.floor(Math.random() * signs.length)];

    // Place slightly offset from vehicle coordinates representing side of street
    const offsetLat = vLat + (Math.random() * 0.0004 - 0.0002);
    const offsetLng = vLng + (Math.random() * 0.0004 - 0.0002);

    onAddMarker({
      id: `gis_sim_${Date.now()}`,
      signType: pick.name,
      lat: offsetLat,
      lng: offsetLng,
      timestamp: new Date().toISOString(),
      road: pick.road,
      confidence: 90 + Math.random() * 9.8,
      status: "Active"
    });
  };

  const handleClear = () => {
    onClearMarkers();
    setGpsTrackPoints([]);
    setSelectedMarkerId(null);
  };

  const selectedMarker = markers.find(m => m.id === selectedMarkerId);

  return (
    <div id="gis-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: GIS Interactive Canvas (7 cols) */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-mono text-slate-400 tracking-widest uppercase flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                ACTIVE TOPOGRAPHICAL GIS GRID
              </h2>
              <p className="text-xs text-slate-500 font-sans">
                Interactive spatial coordinates mapping tracked traffic hazards and controls.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsSimulatingDrive(!isSimulatingDrive)}
                className={`px-3 py-1.5 rounded text-[10px] font-mono tracking-widest uppercase font-black transition-all border cursor-pointer ${
                  isSimulatingDrive
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : "bg-cyan-500 hover:bg-cyan-400 text-black border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:-translate-y-0.5"
                }`}
              >
                {isSimulatingDrive ? (
                  <>
                    <Pause className="w-3.5 h-3.5 inline mr-1" />
                    PAUSE TELEMETRY
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-black inline mr-1" />
                    SIMULATE SENSOR FEED
                  </>
                )}
              </button>
              <button
                onClick={handleClear}
                className="p-1.5 border border-white/5 rounded hover:text-white hover:bg-slate-900 cursor-pointer text-slate-400"
                title="Reset Grid Landmarks"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive HTML5 Canvas Container */}
          <div className="relative border border-white/10 rounded-xl overflow-hidden bg-slate-950 flex justify-center">
            <canvas
              ref={canvasRef}
              width={720}
              height={440}
              onClick={(e) => {
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                // Simple collision detection on markers
                const canvasWidth = canvas.width;
                const canvasHeight = canvas.height;

                // Reverse calculate marker positions
                const match = markers.find(marker => {
                  const mx = ((marker.lng - minLng) / (maxLng - minLng)) * canvasWidth;
                  const my = canvasHeight - ((marker.lat - minLat) / (maxLat - minLat)) * canvasHeight;
                  const dist = Math.hypot(x - mx, y - my);
                  return dist < 12; // 12px radius threshold
                });

                if (match) {
                  setSelectedMarkerId(match.id);
                } else {
                  setSelectedMarkerId(null);
                }
              }}
              className="w-full h-auto cursor-crosshair block max-w-full"
            />

            {/* Float Legend */}
            <div className="absolute top-4 left-4 bg-slate-950/90 border border-white/10 px-3 py-2 rounded text-[9px] font-mono text-slate-400 space-y-1.5 backdrop-blur-sm pointer-events-none">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500 border border-white/15"></span>
                <span>REGULATORY RECOGNITION</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 border border-white/15"></span>
                <span>WARNING RECOGNITION</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded bg-emerald-500 border border-white/15 animate-pulse"></span>
                <span>VEHICLE GPS CARRIER</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Coordinate Detail Ledger (4 cols) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Selected Landmark Details */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 backdrop-blur-md">
          <h3 className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-3">LANDMARK DISPATCH</h3>
          
          {selectedMarker ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/30 border border-white/5 rounded space-y-3">
                <div className="flex items-start justify-between">
                  <h4 className="text-xs font-sans font-black uppercase text-slate-100 leading-tight">
                    {selectedMarker.signType}
                  </h4>
                  <span className="text-[9px] font-mono text-slate-500 shrink-0">
                    ID: {selectedMarker.id.split("_")[1] || selectedMarker.id}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono text-slate-400">
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>GPS Latitude:</span>
                    <strong className="text-slate-200">{selectedMarker.lat.toFixed(6)}</strong>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>GPS Longitude:</span>
                    <strong className="text-slate-200">{selectedMarker.lng.toFixed(6)}</strong>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>Identified Road:</span>
                    <strong className="text-slate-200 text-right max-w-[150px] truncate">{selectedMarker.road}</strong>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>Inference Prob:</span>
                    <strong className="text-cyan-400 font-bold">{selectedMarker.confidence.toFixed(1)}%</strong>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span>Logged Time:</span>
                    <span className="text-slate-300 font-mono text-[10px]">
                      {new Date(selectedMarker.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-cyan-950/15 border border-cyan-500/20 rounded text-[11px] font-sans text-cyan-300 leading-relaxed">
                <span className="font-mono text-[9px] text-cyan-400 block mb-1">GIS GEOGRAPHIC LOCK:</span>
                This spatial node feeds directly into localized safety logs assisting downstream autonomous car path planners.
              </div>
            </div>
          ) : (
            <div className="p-6 bg-slate-900/20 border-2 border-dashed border-white/5 rounded text-center text-slate-500 text-xs font-mono">
              <Layers className="w-8 h-8 text-slate-800 mx-auto mb-2" />
              CLICK A COORDINATE PIN ON THE GRID MAP TO INSPECT LOCATION.
            </div>
          )}
        </div>

        {/* GIS Landmark Log Registry */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <h3 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">LANDMARK LOGGER ({markers.length})</h3>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase tracking-widest animate-pulse">Live</span>
          </div>

          <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
            {markers.length === 0 ? (
              <div className="text-center text-slate-600 py-6 text-xs font-mono">
                NO LANDMARKS STORED YET.
              </div>
            ) : (
              markers.slice().reverse().map((marker) => {
                const isSelected = selectedMarkerId === marker.id;
                const isWarn = marker.signType.toLowerCase().includes("warning") || marker.signType.toLowerCase().includes("crossing");
                const borderLeft = isWarn ? "border-l-2 border-amber-400" : "border-l-2 border-cyan-500";
                return (
                  <button
                    key={marker.id}
                    onClick={() => setSelectedMarkerId(marker.id)}
                    className={`w-full text-left p-2.5 rounded border ${borderLeft} text-xs font-mono transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                        : "bg-slate-900/10 border-white/5 text-slate-400 hover:border-slate-800"
                    }`}
                  >
                    <div className="truncate max-w-[160px]">
                      <strong className="text-slate-200 block truncate font-sans text-xs font-bold leading-normal">{marker.signType}</strong>
                      <span className="text-[9px] text-slate-500 block truncate font-mono mt-0.5">{marker.road}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`font-mono block ${isSelected ? "text-cyan-400 font-bold" : "text-slate-400"}`}>{(marker.confidence).toFixed(0)}%</span>
                      <span className="text-[9px] text-slate-500">{new Date(marker.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
