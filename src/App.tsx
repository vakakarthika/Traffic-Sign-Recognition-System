/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import DashboardHeader from "./components/DashboardHeader";
import RecognitionSandbox from "./components/RecognitionSandbox";
import GisMapping from "./components/GisMapping";
import AnalyticsHub from "./components/AnalyticsHub";
import SignLibraryAndCV from "./components/SignLibraryAndCV";
import MethodologyDoc from "./components/MethodologyDoc";
import { MOCK_GIS_SIGNALS } from "./data/presetSigns";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("recognition");
  const [gisMarkers, setGisMarkers] = useState<any[]>(MOCK_GIS_SIGNALS);

  const handleAddGisMarker = (newMarker: any) => {
    // Avoid duplicate insertions
    setGisMarkers((prev) => {
      const exists = prev.some((m) => m.signType === newMarker.signType && Math.abs(m.lat - newMarker.lat) < 0.0001);
      if (exists) return prev;
      return [...prev, newMarker];
    });
  };

  const handleClearGisMarkers = () => {
    setGisMarkers([]);
  };

  return (
    <div id="application-container" className="min-h-screen bg-slate-950 relative overflow-hidden text-slate-100 flex flex-col font-sans transition-colors duration-200 selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Immersive UI Radial Accent Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[300px] bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent blur-[120px] pointer-events-none" />

      {/* Header with Navigation */}
      <DashboardHeader activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main Content Workspace */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 relative z-10">
        
        {/* Animated Slide container */}
        <div className="transition-all duration-300 ease-out transform translate-y-0 opacity-100">
          {activeTab === "recognition" && (
            <RecognitionSandbox onAddGisMarker={handleAddGisMarker} />
          )}

          {activeTab === "gis" && (
            <GisMapping
              markers={gisMarkers}
              onAddMarker={handleAddGisMarker}
              onClearMarkers={handleClearGisMarkers}
            />
          )}

          {activeTab === "analytics" && <AnalyticsHub />}

          {activeTab === "lexicon" && <SignLibraryAndCV />}

          {activeTab === "research" && <MethodologyDoc />}
        </div>

      </main>

      {/* Footer conforming to architectural honesty principles */}
      <footer className="bg-slate-950 border-t border-white/5 py-8 text-center text-xs text-slate-500 font-mono tracking-widest relative z-10 font-bold uppercase">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 INTELLIGENT TRAFFIC SIGN RECOGNITION SYSTEM. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-4 text-slate-600">
            <span>DEEP CNN RECOGNITION HUB</span>
            <span>·</span>
            <span>GIS ROAD SIGNAL PIPELINE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
