/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Database, Filter, Layers, Brain, Award, Sparkles, Navigation, CheckCircle, Server, Terminal, Cpu } from "lucide-react";

export default function MethodologyDoc() {
  const steps = [
    {
      icon: Database,
      title: "Data Collection",
      desc: "Gathering diverse subsets of real-world traffic signs across circular, triangular, and octagonal geometries under various daylight, wetness, shadow, and low-light environmental bounds.",
      badge: "Step 01",
      color: "text-blue-400 bg-blue-500/10"
    },
    {
      icon: Filter,
      title: "Data Preprocessing",
      desc: "Standardizing dataset shapes. We utilize bilinear resizing to 320x320 and coordinate padding. We apply horizontal and vertical Sobel kernel matrix transformations to sharpen borders, and contrast-normalized binarization filters.",
      badge: "Step 02",
      color: "text-amber-400 bg-amber-500/10"
    },
    {
      icon: Layers,
      title: "Model Selection",
      desc: "Evaluating deep convolutional network architectures. We compare ResNet50 (for high-fidelity desktop classifications), MobileNetV3 (optimized for embedded vehicle computing), and YOLOv8-Nano (for real-time single shot detection).",
      badge: "Step 03",
      color: "text-indigo-400 bg-indigo-500/10"
    },
    {
      icon: Brain,
      title: "Model Training",
      desc: "Optimizing weights and convolutional biases using Stochastic Gradient Descent (SGD) or Adam optimizer. Learning rates are tuned adaptively with cosine annealing schedules.",
      badge: "Step 04",
      color: "text-emerald-400 bg-emerald-500/10"
    },
    {
      icon: Award,
      title: "Evaluation",
      desc: "Assessing performance using robust data science metrics: Accuracy, Precision bounds, Recall rate, and F1-score across independent test subsets to guarantee generalizability.",
      badge: "Step 05",
      color: "text-rose-400 bg-rose-500/10"
    },
    {
      icon: Sparkles,
      title: "Optimization",
      desc: "Fine-tuning layers with Imagen-guided Transfer Learning and quantization pruning. This reduces GFLOP consumption, enabling real-time, low-latency, and light-weight embedded execution.",
      badge: "Step 06",
      color: "text-sky-400 bg-sky-500/10"
    },
    {
      icon: Navigation,
      title: "Integration & GIS",
      desc: "Embedding the neural model into a single unified driver warning warning dashboard. It links computer vision detections with GPS coordinates (GIS context) to map local road signals in real-time.",
      badge: "Step 07",
      color: "text-teal-400 bg-teal-500/10"
    },
    {
      icon: CheckCircle,
      title: "Testing Scenarios",
      desc: "Extensive validation of speed classifications and stop signs against live mock vehicle drives inside noisy traffic regions and night-time dark mountain passways.",
      badge: "Step 08",
      color: "text-orange-400 bg-orange-500/10"
    },
    {
      icon: Server,
      title: "Practical Deployment",
      desc: "Deploying our finalized model using lightweight containers. Detections can be hosted on AWS, Cloud Run servers, or compiled into WebAssembly for local offline in-car dashboard computing.",
      badge: "Step 09",
      color: "text-violet-400 bg-violet-500/10"
    }
  ];

  return (
    <div id="methodology-root" className="space-y-8">
      
      {/* Introduction Card */}
      <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 md:p-8 backdrop-blur-md">
        <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400 mb-3">
          Methodology & Deep Learning Lifecycle
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed font-sans max-w-4xl">
          The Intelligent Traffic Sign Recognition System represents a rigorous data science workflow. Because traffic signage plays a vital role in roadway safety, automated classifiers must achieve extreme generalizability across noisy, rainy, and low-light conditions. Our deep CNN pipeline is built on a structured 9-stage engineering architecture to isolate and interpret signals under diverse driving stresses.
        </p>
      </div>

      {/* Grid of Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div
              key={index}
              className="bg-slate-950/40 border border-white/5 hover:border-cyan-500/20 rounded-2xl p-6 space-y-4 transition-all duration-200 backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-xl ${step.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold bg-slate-950 border border-white/10 px-2 py-0.5 rounded text-slate-400">
                  {step.badge}
                </span>
              </div>
              
              <div className="space-y-1.5">
                <h3 className="text-sm font-mono tracking-wider uppercase font-bold text-slate-200">{step.title}</h3>
                <p className="text-xs text-slate-500 font-sans leading-relaxed">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Platform Tech Stack summary */}
      <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 backdrop-blur-md">
        <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          TECHNICAL STACK SPECIFICATIONS
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-sans text-slate-400">
          <div className="p-4 bg-slate-900/30 border border-white/5 rounded space-y-1">
            <span className="text-[9px] font-mono text-slate-500 block">LANGUAGES</span>
            <span className="font-bold text-slate-200 block uppercase">Python & TS-Node</span>
            <span className="text-[10px] text-slate-550 block">Core algorithm & web wrapper</span>
          </div>
          <div className="p-4 bg-slate-900/30 border border-white/5 rounded space-y-1">
            <span className="text-[9px] font-mono text-slate-500 block">DEEP LEARNING</span>
            <span className="font-bold text-slate-200 block uppercase">TensorFlow & PyTorch</span>
            <span className="text-[10px] text-slate-550 block">Neural CNN models training</span>
          </div>
          <div className="p-4 bg-slate-900/30 border border-white/5 rounded space-y-1">
            <span className="text-[9px] font-mono text-slate-500 block">CONVOLUTIONS</span>
            <span className="font-bold text-slate-200 block uppercase">OpenCV API Service</span>
            <span className="text-[10px] text-slate-550 block">Edge detection & augments</span>
          </div>
          <div className="p-4 bg-slate-900/30 border border-white/5 rounded space-y-1">
            <span className="text-[9px] font-mono text-slate-500 block">CLOUD DEPLOY</span>
            <span className="font-bold text-slate-200 block uppercase">GCP & Cloud Run</span>
            <span className="text-[10px] text-slate-550 block">Scale inference serving</span>
          </div>
        </div>
      </div>

    </div>
  );
}
