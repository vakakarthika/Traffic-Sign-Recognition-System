/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ShieldCheck, MapPin, BarChart3, BookOpen, Compass } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function DashboardHeader({ activeTab, setActiveTab }: HeaderProps) {
  const navItems = [
    { id: "recognition", label: "Recognition Sandbox", icon: ShieldCheck },
    { id: "gis", label: "GIS Mapping Module", icon: MapPin },
    { id: "analytics", label: "Analytics & Trainer", icon: BarChart3 },
    { id: "lexicon", label: "Lexicon & CV Preprocessing", icon: Compass },
    { id: "research", label: "Methodology & Research", icon: BookOpen },
  ];

  return (
    <header className="bg-slate-950/70 border-b border-white/5 text-white sticky top-0 z-50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between py-5 gap-4">
          {/* Logo & Project Title */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.6)] shrink-0">
              <span className="font-mono text-base font-black text-slate-950">TSR</span>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-sans font-bold tracking-tighter uppercase text-slate-100 flex items-center gap-2">
                SgSignSense <span className="text-cyan-400 font-normal text-sm md:text-base tracking-widest bg-cyan-950/50 border border-cyan-500/20 px-2 py-0.5 rounded">AI v4.2</span>
              </h1>
              <p className="text-[11px] md:text-xs text-slate-400 font-mono tracking-wide uppercase">
                INTELLIGENT TRAFFIC SIGN RECOGNITION SYSTEM · GEO-ANALYTICS NETWORK
              </p>
            </div>
          </div>

          {/* Core Info */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 text-xs font-mono flex items-center gap-1.5 shadow-[0_0_10px_rgba(6,182,212,0.1)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              SYSTEM LIVE · ENCRYPTED LINK
            </div>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="flex overflow-x-auto scrollbar-none border-t border-white/5 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          <nav className="flex space-x-1 md:space-x-2 py-2" aria-label="Tabs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded text-xs md:text-sm font-sans font-semibold tracking-wider uppercase transition-all duration-200 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] font-black"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent hover:border-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
