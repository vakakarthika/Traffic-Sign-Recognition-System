/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TrafficSignPreset, SignalLibraryItem, TrainingMetric } from "../types";

// SVG definitions for standard traffic signs that we will render in the UI
// and use as high-resolution presets.
export const PRESET_SIGNS: (TrafficSignPreset & { svgMarkup: string })[] = [
  {
    id: "stop_oct",
    name: "Stop Sign",
    category: "Special",
    imageUrl: "", // We will generate from SVG dynamically
    description: "Octagonal red sign requiring drivers to come to a complete stop and ensure the intersection is clear before proceeding.",
    textSeen: "STOP",
    gisLocation: { lat: 37.774929, lng: -122.419416, roadName: "Market St & 8th St" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <polygon points="30,5 70,5 95,30 95,70 70,95 30,95 5,70 5,30" fill="#EF4444" stroke="#FFFFFF" stroke-width="3"/>
      <polygon points="32,8 68,8 92,32 92,68 68,92 32,92 8,68 8,32" fill="none" stroke="#FFFFFF" stroke-width="2"/>
      <text x="50" y="58" font-family="system-ui, sans-serif" font-weight="900" font-size="20" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">STOP</text>
    </svg>`
  },
  {
    id: "speed_50",
    name: "Speed Limit 50 km/h",
    category: "Regulatory",
    imageUrl: "",
    description: "Circular white regulatory sign with a bold red border indicating a maximum legal speed limit of 50 km/h.",
    textSeen: "50",
    gisLocation: { lat: 37.783124, lng: -122.401243, roadName: "Howard St Expressway" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <circle cx="50" cy="50" r="45" fill="#FFFFFF" stroke="#EF4444" stroke-width="9"/>
      <text x="50" y="59" font-family="system-ui, sans-serif" font-weight="900" font-size="28" fill="#111827" text-anchor="middle">50</text>
      <text x="50" y="80" font-family="system-ui, sans-serif" font-weight="700" font-size="8" fill="#4B5563" text-anchor="middle">MAXIMUM</text>
    </svg>`
  },
  {
    id: "no_entry",
    name: "No Entry",
    category: "Regulatory",
    imageUrl: "",
    description: "Circular red sign with an horizontal white bar indicating that entry is restricted for all vehicular traffic.",
    textSeen: "",
    gisLocation: { lat: 37.769421, lng: -122.448122, roadName: "Haight St Bus Terminal" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <circle cx="50" cy="50" r="45" fill="#EF4444" />
      <rect x="15" y="42" width="70" height="16" fill="#FFFFFF" rx="4" />
    </svg>`
  },
  {
    id: "ped_crossing",
    name: "Pedestrian Crossing",
    category: "Warning",
    imageUrl: "",
    description: "Triangular amber sign warning drivers of upcoming pedestrian crossing activity and crosswalks.",
    textSeen: "",
    gisLocation: { lat: 37.801244, lng: -122.408192, roadName: "Embarcadero Promenade" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <polygon points="50,5 95,85 5,85" fill="#FBBF24" stroke="#111827" stroke-width="4" stroke-linejoin="round"/>
      <!-- Pedestrian Symbol -->
      <circle cx="50" cy="35" r="5" fill="#111827"/>
      <path d="M50,40 L50,58 M50,45 L41,52 M50,45 L59,52 M50,58 L44,72 M50,58 L56,72" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="35" y="74" width="30" height="4" fill="#111827"/>
      <rect x="30" y="79" width="40" height="3" fill="#111827"/>
    </svg>`
  },
  {
    id: "yield_sign",
    name: "Yield Sign",
    category: "Regulatory",
    imageUrl: "",
    description: "Inverted triangular sign instructing drivers to prepare to stop if necessary to let other vehicles with the right-of-way proceed.",
    textSeen: "YIELD",
    gisLocation: { lat: 37.759929, lng: -122.434192, roadName: "Valencia Interchange Entrance" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <polygon points="5,15 95,15 50,92" fill="#FFFFFF" stroke="#EF4444" stroke-width="9" stroke-linejoin="round"/>
      <text x="50" y="42" font-family="system-ui, sans-serif" font-weight="900" font-size="12" fill="#EF4444" text-anchor="middle">YIELD</text>
    </svg>`
  },
  {
    id: "sharp_turn",
    name: "Sharp Double Bend warning",
    category: "Warning",
    imageUrl: "",
    description: "Amber diamond-shaped sign warning drivers of successive curves, first to the left then to the right.",
    textSeen: "",
    gisLocation: { lat: 37.754124, lng: -122.447912, roadName: "Twin Peaks Mountain Parkway" },
    svgMarkup: `<svg viewBox="0 0 100 100" class="w-full h-full">
      <rect x="15" y="15" width="70" height="70" transform="rotate(45 50 50)" fill="#FBBF24" stroke="#111827" stroke-width="4" rx="4"/>
      <!-- S turn Arrow -->
      <path d="M 40,70 L 40,55 A 10,10 0 0 1 50,45 L 50,38 A 10,10 0 0 0 40,28 L 40,25 M 34,31 L 40,25 L 46,31" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  }
];

export const STATIC_VISUALITY = {
  circular_dist: 42,
  triangular_dist: 35,
  octagonal_dist: 8,
  rectangular_dist: 15,
};

export const DATASET_DISTRIBUTION = [
  { name: "Regulatory (Circular)", count: 2450, color: "#3B82F6", hex: "Regulatory circular signs (limit, restrict)" },
  { name: "Warning (Triangular)", count: 1890, color: "#FBBF24", hex: "Warning yellow/danger layout" },
  { name: "Information (Rectangular)", count: 980, color: "#10B981", hex: "Informatory directions/services" },
  { name: "Special (Octagonal/Unique)", count: 420, color: "#EF4444", hex: "Stop yield critical junctions" }
];

export const ENVIRONMENTAL_DISTRIBUTION = [
  { condition: "Normal Daylight", samples: 3120, accuracy: 98.4 },
  { condition: "Heavy Rain / Wet", samples: 1150, accuracy: 94.2 },
  { condition: "Night-time / Low-light", samples: 850, accuracy: 91.5 },
  { condition: "Fog / Extreme Mist", samples: 410, accuracy: 88.3 },
  { condition: "Motion Blur / High Speed", samples: 210, accuracy: 86.9 }
];

export const MODEL_CONFIGS = {
  "ResNet50": {
    flops: "3.8 GFLOPS",
    parameters: "25.6M",
    baseAccuracy: 98.7,
    inferenceTime: "24ms"
  },
  "MobileNetV3": {
    flops: "0.22 GFLOPS",
    parameters: "5.4M",
    baseAccuracy: 95.8,
    inferenceTime: "8ms"
  },
  "CustomCNN-5": {
    flops: "0.85 GFLOPS",
    parameters: "3.2M",
    baseAccuracy: 91.2,
    inferenceTime: "12ms"
  },
  "YOLOv8-Nano": {
    flops: "1.2 GFLOPS",
    parameters: "4.1M",
    baseAccuracy: 97.5,
    inferenceTime: "15ms"
  }
};

// Generates step-by-step evaluation metrics given custom hyperparams to simulate model training.
export function generateTrainingSimulationMetrics(
  architecture: string,
  learningRate: number,
  batchSize: number,
  dropoutRate: number,
  epochs: number
): TrainingMetric[] {
  const metrics: TrainingMetric[] = [];
  
  // Calculate final target accomplishments based on hyperparameters
  let baseAccuracy = 90;
  if (architecture === "ResNet50") baseAccuracy = 97.5;
  if (architecture === "MobileNetV3") baseAccuracy = 94.0;
  if (architecture === "YOLOv8-Nano") baseAccuracy = 96.0;
  if (architecture === "CustomCNN-5") baseAccuracy = 88.0;

  // Impact of Learning Rate (optimal is around 0.001)
  const lrDiff = Math.abs(learningRate - 0.001);
  const lrPenalty = lrDiff > 0.01 ? 12 : lrDiff * 200;
  baseAccuracy -= lrPenalty;

  // Impact of Dropout Rate (optimal is around 0.3 - 0.4)
  const dropDiff = Math.abs(dropoutRate - 0.35);
  baseAccuracy -= dropDiff * 15;

  // Impact of Batch size
  if (batchSize < 16) baseAccuracy -= 2; // too small, noisy
  if (batchSize > 128) baseAccuracy -= 4; // too large, flat generalizability

  baseAccuracy = Math.min(Math.max(baseAccuracy, 45), 99.6);

  // Generate curves
  for (let i = 1; i <= epochs; i++) {
    const progress = i / epochs;
    // Exponential decays and learning schedules
    const currentAcc = 40 + (baseAccuracy - 45) * (1 - Math.exp(-4 * progress)) + (Math.random() * 1.5 - 0.75);
    const valAcc = currentAcc - (3 * (1 - progress) + (dropoutRate < 0.2 ? 4 : 0) + (Math.random() * 2 - 1));
    
    const loss = 2.5 * Math.exp(-3.5 * progress) + (Math.random() * 0.08 - 0.04);
    const valLoss = loss + 0.12 * (1 - progress) + (dropoutRate < 0.2 ? 0.35 * progress : 0) + (Math.random() * 0.05);

    const precision = currentAcc - (Math.random() * 1.2);
    const recall = valAcc - (Math.random() * 1.5);

    metrics.push({
      epoch: i,
      loss: Math.max(0.01, parseFloat(loss.toFixed(4))),
      valLoss: Math.max(0.01, parseFloat(valLoss.toFixed(4))),
      accuracy: Math.min(100, Math.max(0, parseFloat(currentAcc.toFixed(2)))),
      valAccuracy: Math.min(100, Math.max(0, parseFloat(valAcc.toFixed(2)))),
      precision: Math.min(100, Math.max(0, parseFloat(precision.toFixed(2)))),
      recall: Math.min(100, Math.max(0, parseFloat(recall.toFixed(2))))
    });
  }

  return metrics;
}

export const SIGN_LIBRARY: SignalLibraryItem[] = [
  {
    id: "reg_stop",
    code: "R-1",
    name: "Stop Control",
    category: "Special",
    shape: "Octagonal",
    colors: ["Red", "White"],
    meaning: "Vehicles must stop fully before crossing the limit line and must yield right of way to any crossing traffic.",
    iconType: "stop"
  },
  {
    id: "reg_speed_100",
    code: "R-2-100",
    name: "Speed Limit 100",
    category: "Regulatory",
    shape: "Circular",
    colors: ["White", "Red", "Black"],
    meaning: "Permits vehicular travel up to a maximum velocity of 100 kilometers per hour under safe conditions.",
    iconType: "speed"
  },
  {
    id: "reg_yield",
    code: "R-3",
    name: "Yield Control",
    category: "Regulatory",
    shape: "Triangular",
    colors: ["White", "Red"],
    meaning: "Assigns right of way to crossing roads. Approaching vehicles must slow down or stop to let oncoming flow pass.",
    iconType: "yield"
  },
  {
    id: "warn_curve",
    code: "W-1-1",
    name: "Sharp Curve Ahead",
    category: "Warning",
    shape: "Triangular",
    colors: ["Yellow", "Black"],
    meaning: "Warns of a sharp physical bend or curve to the left/right in the road structure. Reduce velocity proactively.",
    iconType: "curve"
  },
  {
    id: "warn_slippery",
    code: "W-3-4",
    name: "Slippery Road Warning",
    category: "Warning",
    shape: "Triangular",
    colors: ["Yellow", "Black"],
    meaning: "Warns that environmental conditions (rain, snow, dew) make the asphalt surface highly slippery. Drive with maximum caution.",
    iconType: "slip"
  },
  {
    id: "info_parking",
    code: "I-4",
    name: "Permitted Parking Area",
    category: "Information",
    shape: "Rectangular",
    colors: ["Blue", "White"],
    meaning: "Informs drivers of a designated physical zone where parking vehicles is legally permitted.",
    iconType: "parking"
  },
  {
    id: "info_hospital",
    code: "I-12",
    name: "Hospital Emergency Zone",
    category: "Information",
    shape: "Rectangular",
    colors: ["Blue", "White", "Red"],
    meaning: "Informs drivers of a nearby medical facility; drivers should control noise pollution and look for priority vehicles.",
    iconType: "hospital"
  }
];

export const MOCK_GIS_SIGNALS = [
  { id: "gis_1", signType: "Stop Sign", lat: 37.773512, lng: -122.418291, timestamp: "2026-05-30T15:10:00Z", road: "Market St & 9th St", confidence: 99.1, status: "Active" },
  { id: "gis_2", signType: "Speed Limit 50", lat: 37.780192, lng: -122.404812, timestamp: "2026-05-30T15:12:30Z", road: "Mission St Linkway", confidence: 97.4, status: "Active" },
  { id: "gis_3", signType: "No Entry", lat: 37.768122, lng: -122.439124, timestamp: "2026-05-30T15:15:45Z", road: "Church St exit path", confidence: 98.8, status: "Active" },
  { id: "gis_4", signType: "Pedestrian Crossing", lat: 37.799411, lng: -122.411202, timestamp: "2026-05-30T15:20:12Z", road: "Taylor St Promenade", confidence: 95.3, status: "Flagged" }
];
