/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GisLocation {
  lat: number;
  lng: number;
  roadName: string;
}

export interface TrafficSignDetection {
  signType: string;
  category: "Regulatory" | "Warning" | "Information" | "Special";
  confidence: number;
  textSeen: string;
  description: string;
  gisLocation: GisLocation;
  safetyInstructions: string;
  boundingBox?: number[]; // [ymin, xmin, ymax, xmax] as percentage 0-100 relative to image dimensions
}

export interface RecognitionResponse {
  detections: TrafficSignDetection[];
  inferenceTimeMs: number;
}

export interface TrafficSignPreset {
  id: string;
  name: string;
  category: "Regulatory" | "Warning" | "Information" | "Special";
  imageUrl: string;
  description: string;
  // Standard attributes to fallback or mock if needed
  textSeen: string;
  gisLocation: GisLocation;
}

export interface Hyperparams {
  learningRate: number;
  batchSize: number;
  epochs: number;
  dropoutRate: number;
  optimizer: "Adam" | "SGD" | "RMSprop";
  architecture: "ResNet50" | "MobileNetV3" | "CustomCNN-5" | "YOLOv8-Nano";
}

export interface LogLine {
  timestamp: string;
  level: "INFO" | "WARNING" | "SUCCESS";
  message: string;
}

export interface TrainingMetric {
  epoch: number;
  loss: number;
  valLoss: number;
  accuracy: number;
  valAccuracy: number;
  precision: number;
  recall: number;
}

export interface SignalLibraryItem {
  id: string;
  code: string;
  name: string;
  category: "Regulatory" | "Warning" | "Information" | "Special";
  shape: "Circular" | "Triangular" | "Rectangular" | "Octagonal";
  colors: string[];
  meaning: string;
  iconType: string; // SVG identification
}
