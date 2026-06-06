/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Sliders, Play, RotateCcw, BarChart3, LineChart as LucideLineChart, PieChart as LucidePieChart, Activity, Zap } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell
} from "recharts";
import {
  DATASET_DISTRIBUTION,
  ENVIRONMENTAL_DISTRIBUTION,
  MODEL_CONFIGS,
  generateTrainingSimulationMetrics
} from "../data/presetSigns";
import { Hyperparams, TrainingMetric, LogLine } from "../types";

export default function AnalyticsHub() {
  // Simulator Parameters
  const [hyperparams, setHyperparams] = useState<Hyperparams>({
    learningRate: 0.001,
    batchSize: 32,
    epochs: 15,
    dropoutRate: 0.3,
    optimizer: "Adam",
    architecture: "ResNet50"
  });

  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [accumulatedMetrics, setAccumulatedMetrics] = useState<TrainingMetric[]>([]);
  const [logs, setLogs] = useState<LogLine[]>([]);
  
  const simulationMetricsRef = useRef<TrainingMetric[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Generate some initial data to display initially
    const initialRaw = generateTrainingSimulationMetrics("ResNet50", 0.001, 32, 0.3, 15);
    setAccumulatedMetrics(initialRaw);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const addLog = (level: "INFO" | "WARNING" | "SUCCESS", message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp: time, level, message }].slice(-50));
  };

  const startTrainingSimulation = () => {
    if (isTraining) return;
    setIsTraining(true);
    setCurrentEpoch(0);
    setAccumulatedMetrics([]);
    setLogs([]);

    const totalEpochs = hyperparams.epochs;
    addLog("INFO", `Initializing deep learning grid for architecture: ${hyperparams.architecture}...`);
    addLog("INFO", `Hyperparameters: LR=${hyperparams.learningRate}, BatchSize=${hyperparams.batchSize}, Optimizer=${hyperparams.optimizer}`);
    addLog("INFO", "Compiling neural model layers & loading train/val datasets...");

    // Generate full dataset of metrics
    const fullCurves = generateTrainingSimulationMetrics(
      hyperparams.architecture,
      hyperparams.learningRate,
      hyperparams.batchSize,
      hyperparams.dropoutRate,
      totalEpochs
    );
    simulationMetricsRef.current = fullCurves;

    let index = 0;
    timerRef.current = setInterval(() => {
      if (index < totalEpochs) {
        const metric = fullCurves[index];
        setAccumulatedMetrics((prev) => [...prev, metric]);
        setCurrentEpoch(metric.epoch);
        
        // Add realistic logs
        addLog(
          "INFO",
          `Epoch ${metric.epoch}/${totalEpochs} - Loss: ${metric.loss.toFixed(4)} | Val Loss: ${metric.valLoss.toFixed(4)} | Acc: ${metric.accuracy.toFixed(1)}% | Val Acc: ${metric.valAccuracy.toFixed(1)}%`
        );

        if (metric.epoch === Math.floor(totalEpochs / 3)) {
          addLog("WARNING", "Learning rate schedule decayed: scaling factor x0.5 activated.");
        }
        if (metric.epoch === Math.floor(totalEpochs * 0.7)) {
          addLog("INFO", "Dropout layers executing: avoiding localized overfitting successfully.");
        }

        index++;
      } else {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsTraining(false);
        const finalAcc = fullCurves[fullCurves.length - 1].valAccuracy;
        addLog("SUCCESS", `TRAINING CONVERGED - Model achieved final validations accuracy: ${finalAcc}%`);
      }
    }, 450);
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsTraining(false);
    setCurrentEpoch(0);
    setLogs([]);
    const initialRaw = generateTrainingSimulationMetrics("ResNet50", 0.001, 32, 0.3, 15);
    setAccumulatedMetrics(initialRaw);
    addLog("INFO", "Telemetry curves reset to baseline benchmarks.");
  };

  const activeConfig = MODEL_CONFIGS[hyperparams.architecture];

  return (
    <div id="analytics-root" className="space-y-8">
      
      {/* SECTION 1: Dynamic Hyperparameter tuning Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Param Sliders Panel (4 cols) */}
        <div className="lg:col-span-4 bg-slate-950/40 border border-white/5 rounded-2xl p-6 flex flex-col justify-between backdrop-blur-md">
          <div>
            <h2 className="text-sm font-mono text-slate-400 tracking-widest uppercase mb-4 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              BACKEND MODEL ENHANCER
            </h2>

            <div className="space-y-4">
              {/* Architecture Selector */}
              <div>
                <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">
                  Convolutional Network Backbone
                </label>
                <select
                  value={hyperparams.architecture}
                  onChange={(e) =>
                    setHyperparams({ ...hyperparams, architecture: e.target.value as any })
                  }
                  disabled={isTraining}
                  className="w-full bg-slate-950 border border-white/5 rounded px-3 py-2 text-xs font-mono text-slate-300 cursor-pointer focus:border-cyan-500"
                >
                  <option value="ResNet50">ResNet50 (Residual Blocks)</option>
                  <option value="MobileNetV3">MobileNetV3 (Edge-Optimized)</option>
                  <option value="YOLOv8-Nano">YOLOv8-Nano (Real-time Target)</option>
                  <option value="CustomCNN-5">Custom CNN (5 Conv Layers)</option>
                </select>
              </div>

              {/* Optimizer */}
              <div>
                <label className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">
                  Gradient descent optimizer
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Adam", "SGD", "RMSprop"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setHyperparams({ ...hyperparams, optimizer: opt as any })}
                      disabled={isTraining}
                      className={`px-2 py-1.5 border rounded text-[9px] font-mono transition-all cursor-pointer ${
                        hyperparams.optimizer === opt
                          ? "bg-cyan-500/10 border-cyan-500 text-cyan-300 font-bold shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                          : "bg-slate-900/40 border-white/5 text-slate-400 hover:border-slate-800"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning Rate */}
              <div>
                <div className="flex justify-between text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  <span>Learning Rate (Alpha)</span>
                  <span className="text-cyan-400 font-bold">{hyperparams.learningRate}</span>
                </div>
                <input
                  type="range"
                  min="0.0001"
                  max="0.01"
                  step="0.0001"
                  value={hyperparams.learningRate}
                  onChange={(e) =>
                    setHyperparams({ ...hyperparams, learningRate: parseFloat(e.target.value) })
                  }
                  disabled={isTraining}
                  className="w-full accent-cyan-500 bg-slate-950 h-1.5 rounded appearance-none cursor-pointer"
                />
              </div>

              {/* Dropout Rate */}
              <div>
                <div className="flex justify-between text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                  <span>Dropout Decay Rate</span>
                  <span className="text-cyan-400 font-bold">{(hyperparams.dropoutRate * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="0.6"
                  step="0.05"
                  value={hyperparams.dropoutRate}
                  onChange={(e) =>
                    setHyperparams({ ...hyperparams, dropoutRate: parseFloat(e.target.value) })
                  }
                  disabled={isTraining}
                  className="w-full accent-cyan-500 bg-slate-950 h-1.5 rounded appearance-none cursor-pointer"
                />
              </div>

              {/* Epoch Count & Batch Size in grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-mono text-slate-500 uppercase block tracking-widest mb-1.5 font-bold">
                    Batch Size
                  </label>
                  <select
                    value={hyperparams.batchSize}
                    onChange={(e) =>
                      setHyperparams({ ...hyperparams, batchSize: parseInt(e.target.value) })
                    }
                    disabled={isTraining}
                    className="w-full bg-slate-950 border border-white/5 rounded px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  >
                    <option value={16}>16 (Stochastic)</option>
                    <option value={32}>32 (Default)</option>
                    <option value={64}>64 (Stable)</option>
                    <option value={128}>128 (Large Batch)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-mono text-slate-500 uppercase block tracking-widest mb-1.5 font-bold">
                    Max Epochs
                  </label>
                  <select
                    value={hyperparams.epochs}
                    onChange={(e) =>
                      setHyperparams({ ...hyperparams, epochs: parseInt(e.target.value) })
                    }
                    disabled={isTraining}
                    className="w-full bg-slate-950 border border-white/5 rounded px-2.5 py-1.5 text-xs text-slate-300 font-mono"
                  >
                    <option value={10}>10 Epochs</option>
                    <option value={15}>15 (Std)</option>
                    <option value={20}>20 Epochs</option>
                    <option value={25}>25 (Asymp)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-6 border-t border-white/5 mt-6 space-y-2">
            <button
              onClick={startTrainingSimulation}
              disabled={isTraining}
              className={`w-full py-3.5 rounded font-sans font-black uppercase tracking-widest text-xs transition-all border cursor-pointer ${
                isTraining
                  ? "bg-slate-900/50 border-white/5 text-slate-600 cursor-not-allowed"
                  : "bg-cyan-500 hover:bg-cyan-400 border-cyan-400 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:-translate-y-0.5"
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-black inline shrink-0 mr-1" />
              SIMULATE COGNITIVE ACCORD
            </button>
            <button
              onClick={handleReset}
              className="w-full py-2.5 border border-white/5 rounded text-slate-400 hover:text-white hover:bg-slate-900 text-xs font-mono uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              RESET TELEMETRY BENCH
            </button>
          </div>
        </div>

        {/* Live Loss / Accuracy Graph Curves (8 cols) */}
        <div className="lg:col-span-8 bg-slate-950/40 border border-white/5 rounded-2xl p-6 space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono text-slate-400 tracking-widest uppercase flex items-center gap-2">
              <LucideLineChart className="w-5 h-5 text-cyan-400" />
              VALIDATION CONVERGENCE HUD
            </h2>
            {isTraining ? (
              <span className="text-xs font-mono text-cyan-400 animate-pulse flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                Fitting Epoch {currentEpoch}/{hyperparams.epochs}
              </span>
            ) : (
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Model Converged</span>
            )}
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={accumulatedMetrics}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis
                  dataKey="epoch"
                  stroke="#475569"
                  fontSize={10}
                  tickLine={false}
                  label={{ value: "Epochs", position: "insideBottom", offset: -2, fill: "#475569", fontSize: 10 }}
                />
                {/* Accuracy bounds (Left axis) */}
                <YAxis
                  yAxisId="left"
                  stroke="#06b6d4"
                  domain={[30, 100]}
                  fontSize={10}
                  tickLine={false}
                  label={{ value: "Accuracy (%)", angle: -90, position: "insideLeft", offset: 10, fill: "#06b6d4", fontSize: 10 }}
                />
                {/* Loss bounds (Right axis) */}
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  domain={[0, 3.0]}
                  fontSize={10}
                  tickLine={false}
                  label={{ value: "Loss", angle: 90, position: "insideRight", offset: 10, fill: "#f59e0b", fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: "#020617", borderColor: "rgba(255, 255, 255, 0.1)", fontSize: 11 }}
                  labelFormatter={(v) => `Epoch: ${v}`}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="accuracy"
                  name="Train Acc %"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="valAccuracy"
                  name="Val Acc %"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="loss"
                  name="Train Loss"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="valLoss"
                  name="Val Loss"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Training Logs Stream */}
          <div className="bg-slate-950 border border-white/5 rounded-lg p-4 font-mono text-[9px] space-y-1.5 h-[100px] overflow-y-auto scrollbar-thin">
            {logs.length === 0 ? (
              <span className="text-slate-600 block uppercase">[LOGS STREAM COLD] TRIGGER ENHANCER SIMULATOR TO PIPELINE STREAM DATA</span>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="flex gap-2.5">
                  <span className="text-slate-650 shrink-0">[{log.timestamp}]</span>
                  <span className={`shrink-0 font-bold tracking-widest ${
                    log.level === "SUCCESS" ? "text-cyan-400" :
                    log.level === "WARNING" ? "text-amber-400" :
                    "text-blue-400"
                  }`}>
                    {log.level}
                  </span>
                  <span className="text-slate-300 uppercase">{log.message}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* SECTION 2: Dataset Distributions & Environment Sensitivity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Dataset breakdown (Bar graph) */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 space-y-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <LucidePieChart className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-mono text-slate-400 tracking-widest uppercase">CLASS QUANTITY LOGS</h3>
          </div>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            The neural dataset contains over <strong className="text-slate-200">5,740</strong> high-resolution annotated images distributed across four core traffic categories.
          </p>

          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DATASET_DISTRIBUTION}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} />
                <YAxis stroke="#475569" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#020617", borderColor: "rgba(255, 255, 255, 0.1)", fontSize: 11 }}
                  formatter={(value: any, name: any, propsOnPlot: any) => [
                    `${value} templates`,
                    propsOnPlot.payload.hex
                  ]}
                />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {DATASET_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensory Weather sensitivity (Bar graph) */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-6 space-y-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-mono text-slate-400 tracking-widest uppercase">STRESS GRADIENTS</h3>
          </div>
          <p className="text-xs text-slate-500 font-sans leading-relaxed">
            Observed validation accuracy limits of the deep CNN model evaluated across diverse weather, mist, and speed blur stresses.
          </p>

          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ENVIRONMENTAL_DISTRIBUTION}
                layout="vertical"
                margin={{ top: 10, right: 10, left: 15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis type="number" domain={[70, 100]} stroke="#475569" fontSize={9} tickLine={false} />
                <YAxis dataKey="condition" type="category" stroke="#475569" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#020617", borderColor: "rgba(255, 255, 255, 0.1)", fontSize: 11 }}
                  formatter={(value: any) => [`${value}% Mean Accuracy`, "Bench Accuracy"]}
                />
                <Bar dataKey="accuracy" fill="#06b6d4" radius={[0, 2, 2, 0]}>
                  {ENVIRONMENTAL_DISTRIBUTION.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.accuracy > 95 ? "#06b6d4" : entry.accuracy > 90 ? "#2563eb" : "#e11d48"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
