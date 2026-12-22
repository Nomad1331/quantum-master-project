import React, { useState, useEffect } from "react";
import { Cpu, Thermometer, Radio, Shield, Maximize2, Minimize2, Circle } from "lucide-react";

interface TelemetryHeaderProps {
  activeTab: "team1" | "team2";
  onTabChange: (tab: "team1" | "team2") => void;
}

export const TelemetryHeader: React.FC<TelemetryHeaderProps> = ({ activeTab, onTabChange }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cryoTemp, setCryoTemp] = useState(14.85);

  // Subtle real-time cryogenic thermal jitter (14.82 mK - 14.88 mK)
  useEffect(() => {
    const interval = setInterval(() => {
      setCryoTemp(+(14.85 + (Math.random() * 0.06 - 0.03)).toFixed(2));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <header className="border-b border-obsidian-700 bg-obsidian-900/90 backdrop-blur sticky top-0 z-50 px-4 lg:px-8 py-3 select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Left: Brand & Telemetry Badge */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded border border-qcyan-500/40 bg-qcyan-500/10 flex items-center justify-center shrink-0">
            <Cpu className="h-5 w-5 text-qcyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold tracking-wider text-slate-100 uppercase">
                QUANTUM WORKBENCH // EXTC LAB
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <Circle className="h-1.5 w-1.5 fill-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              IBM Eagle 127Q Transpilation & Applied Cryptanalysis Suite
            </p>
          </div>
        </div>

        {/* Center: Live Hardware Telemetry Strip */}
        <div className="hidden lg:flex items-center gap-6 px-4 py-1.5 rounded border border-obsidian-700 bg-obsidian-850/80 font-mono text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <Radio className="h-3.5 w-3.5 text-qcyan-400" />
            <span>QPU:</span>
            <span className="text-slate-100 font-semibold">ibm_brisbane (127Q)</span>
          </div>
          <div className="h-3 w-px bg-obsidian-700" />
          <div className="flex items-center gap-2 text-slate-400">
            <Thermometer className="h-3.5 w-3.5 text-qamber-400" />
            <span>CRYOSTAT:</span>
            <span className="text-qamber-400 font-semibold">{cryoTemp} mK</span>
          </div>
          <div className="h-3 w-px bg-obsidian-700" />
          <div className="flex items-center gap-2 text-slate-400">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span>MODE:</span>
            <span className="text-emerald-400">LOCAL OFFLINE</span>
          </div>
        </div>

        {/* Right: Fullscreen Stage Button */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-obsidian-700 bg-obsidian-800 hover:bg-obsidian-700 hover:border-slate-500 text-slate-300 text-xs font-mono transition-all"
            title="Toggle Stage Fullscreen Mode"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? "EXIT STAGE" : "STAGE MODE"}</span>
          </button>
        </div>
      </div>

      {/* Navigation Switcher Tabs (Equal Edges & Taste-Skill System) */}
      <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-obsidian-750 flex items-center gap-2 overflow-x-auto">
        <button
          onClick={() => onTabChange("team1")}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-mono font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "team1"
              ? "bg-qcyan-500/15 text-qcyan-400 border border-qcyan-500/50 shadow-[0_0_15px_rgba(0,229,255,0.15)]"
              : "text-slate-400 hover:text-slate-200 hover:bg-obsidian-800 border border-transparent"
          }`}
        >
          <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-qcyan-400 border border-qcyan-500/30">
            01
          </span>
          <span>EAGLE 127Q BENCHMARK & DECOHERENCE</span>
          <span className="text-[10px] text-slate-500 hidden sm:inline">(Hardware & Benchmark Track)</span>
        </button>

        <button
          onClick={() => onTabChange("team2")}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-mono font-medium transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "team2"
              ? "bg-qamber-500/15 text-qamber-400 border border-qamber-500/50 shadow-[0_0_15px_rgba(255,179,0,0.15)]"
              : "text-slate-400 hover:text-slate-200 hover:bg-obsidian-800 border border-transparent"
          }`}
        >
          <span className="px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-qamber-400 border border-qamber-500/30">
            02
          </span>
          <span>HARDWARE SECURITY & CRYPTANALYSIS</span>
          <span className="text-[10px] text-slate-500 hidden sm:inline">(Security Co-Lead's Team)</span>
        </button>
      </div>
    </header>
  );
};
