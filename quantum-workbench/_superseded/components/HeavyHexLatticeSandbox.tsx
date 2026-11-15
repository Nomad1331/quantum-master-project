import React, { useState } from "react";
import { GitCommit, Layers, AlertTriangle, Activity } from "lucide-react";

export const HeavyHexLatticeSandbox: React.FC = () => {
  const [selectedBits, setSelectedBits] = useState<"4bit" | "12bit">("12bit");
  const [mode, setMode] = useState<"ideal" | "brisbane">("brisbane");

  // Verified empirical data from transpilation_benchmark_127qubit.py
  const stats = {
    "4bit": {
      ideal: { depth: 11, cnot: 3, ecr: 0, swap: 0, fidelity: 100 },
      brisbane: { depth: 13, cnot: 3, ecr: 3, swap: 0, fidelity: 96.8 },
    },
    "12bit": {
      ideal: { depth: 11, cnot: 7, ecr: 0, swap: 0, fidelity: 100 },
      brisbane: { depth: 68, cnot: 7, ecr: 19, swap: 4, fidelity: 71.4 },
    },
  }[selectedBits][mode];

  return (
    <div className="rounded-lg border border-obsidian-700 bg-obsidian-850 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-qamber-400" />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 2.2: IBM EAGLE 127Q HEAVY-HEX TOPOLOGY SANDBOX
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Visualizing the Heavy-Hexagonal routing bottleneck and SWAP gate tax on physical superconducting QPUs
          </p>
        </div>

        {/* Configuration Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Bit Selection */}
          <div className="flex items-center rounded border border-obsidian-700 bg-obsidian-900 p-0.5">
            <button
              onClick={() => setSelectedBits("4bit")}
              className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                selectedBits === "4bit"
                  ? "bg-qcyan-500/20 text-qcyan-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              4-BIT KEY
            </button>
            <button
              onClick={() => setSelectedBits("12bit")}
              className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                selectedBits === "12bit"
                  ? "bg-qcyan-500/20 text-qcyan-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              12-BIT KEY
            </button>
          </div>

          {/* Compilation Mode Toggle */}
          <div className="flex items-center rounded border border-obsidian-700 bg-obsidian-900 p-0.5">
            <button
              onClick={() => setMode("ideal")}
              className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                mode === "ideal"
                  ? "bg-slate-700 text-slate-100 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              IDEAL ALL-TO-ALL
            </button>
            <button
              onClick={() => setMode("brisbane")}
              className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                mode === "brisbane"
                  ? "bg-qamber-500/20 text-qamber-400 font-semibold border border-qamber-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              EAGLE 127Q (BRISBANE)
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Lattice Map + Hardware Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-5">
        {/* Left: Heavy-Hex Lattice Visualizer (7 Cols) */}
        <div className="lg:col-span-7 rounded border border-obsidian-700 bg-obsidian-900 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs text-slate-300 font-semibold flex items-center gap-2">
              <GitCommit className="h-4 w-4 text-qcyan-400" />
              HEAVY-HEXAGONAL COUPLING LATTICE MAP (SUB-GRAPH)
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              TARGET: <span className="text-qcyan-400 font-semibold">ibm_brisbane</span>
            </span>
          </div>

          {/* Interactive SVG Lattice Graphic */}
          <div className="relative w-full aspect-[16/9] rounded border border-obsidian-750 bg-obsidian-950/70 p-3 flex items-center justify-center overflow-hidden">
            <svg viewBox="0 0 520 260" className="w-full h-full">
              <defs>
                <linearGradient id="swap-bridge" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00E5FF" />
                  <stop offset="50%" stopColor="#FFB300" />
                  <stop offset="100%" stopColor="#00E5FF" />
                </linearGradient>
              </defs>

              {/* Honeycomb lattice background edges */}
              <g stroke="#1C202E" strokeWidth="2" strokeDasharray="3,3">
                {/* Hexagon 1 */}
                <polygon points="60,60 110,35 160,60 160,115 110,140 60,115" fill="none" />
                {/* Hexagon 2 */}
                <polygon points="160,60 210,35 260,60 260,115 210,140 160,115" fill="none" />
                {/* Hexagon 3 */}
                <polygon points="260,60 310,35 360,60 360,115 310,140 260,115" fill="none" />
                {/* Hexagon 4 */}
                <polygon points="360,60 410,35 460,60 460,115 410,140 360,115" fill="none" />

                {/* Hexagon Lower Row */}
                <polygon points="110,140 160,115 210,140 210,195 160,220 110,195" fill="none" />
                <polygon points="210,140 260,115 310,140 310,195 260,220 210,195" fill="none" />
                <polygon points="310,140 360,115 410,140 410,195 360,220 310,195" fill="none" />
              </g>

              {/* Active Coupling Lines & SWAP routing paths */}
              {mode === "brisbane" && selectedBits === "12bit" && (
                <g stroke="url(#swap-bridge)" strokeWidth="3.5" className="animate-pulse">
                  {/* Routed multi-hop path showing SWAP insertions across Brisbane Heavy-Hex */}
                  <line x1="60" y1="60" x2="110" y2="35" />
                  <line x1="110" y1="35" x2="160" y2="60" />
                  <line x1="160" y1="60" x2="210" y2="140" />
                  <line x1="210" y1="140" x2="260" y2="115" />
                  <line x1="260" y1="115" x2="310" y2="140" />
                  <line x1="310" y1="140" x2="360" y2="115" />
                  <line x1="360" y1="115" x2="410" y2="140" />
                </g>
              )}

              {/* 4-bit adjacent routing */}
              {selectedBits === "4bit" && (
                <g stroke="#00E5FF" strokeWidth="3">
                  <line x1="160" y1="60" x2="210" y2="35" />
                  <line x1="210" y1="35" x2="260" y2="60" />
                  <line x1="260" y1="60" x2="210" y2="140" />
                </g>
              )}

              {/* Lattice Qubit Nodes */}
              {[
                { x: 60, y: 60, id: 0, active: selectedBits === "12bit" },
                { x: 110, y: 35, id: 1, active: selectedBits === "12bit" },
                { x: 160, y: 60, id: 2, active: true },
                { x: 210, y: 35, id: 3, active: true },
                { x: 260, y: 60, id: 4, active: true },
                { x: 210, y: 140, id: 5, active: true },
                { x: 260, y: 115, id: 6, active: selectedBits === "12bit", isSwap: mode === "brisbane" },
                { x: 310, y: 140, id: 7, active: selectedBits === "12bit", isSwap: mode === "brisbane" },
                { x: 360, y: 115, id: 8, active: selectedBits === "12bit" },
                { x: 410, y: 140, id: 9, active: selectedBits === "12bit" },
                { x: 160, y: 220, id: 10, active: false },
                { x: 260, y: 220, id: 11, active: false },
              ].map((node) => (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.active ? 8 : 5}
                    fill={
                      node.isSwap
                        ? "#FFB300"
                        : node.active
                        ? "#00E5FF"
                        : "#1C202E"
                    }
                    stroke={node.active ? "#FFFFFF" : "#0D0F14"}
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 12}
                    textAnchor="middle"
                    fill={node.active ? "#F1F5F9" : "#475569"}
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    Q{node.id}
                  </text>
                  {node.isSwap && (
                    <text
                      x={node.x}
                      y={node.y + 20}
                      textAnchor="middle"
                      fill="#FFB300"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      SWAP
                    </text>
                  )}
                </g>
              ))}
            </svg>

            {/* Overlay Status Badge */}
            <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/80 border border-obsidian-750 font-mono text-[10px] text-slate-300">
              {mode === "brisbane" && selectedBits === "12bit" ? (
                <span className="text-qamber-400 flex items-center gap-1 font-semibold">
                  <AlertTriangle className="h-3 w-3" />
                  HEAVY-HEX COMPILER TAX: +4 SWAP GATES INJECTED
                </span>
              ) : (
                <span className="text-qcyan-400">DIRECT PHYSICAL COUPLING (ZERO SWAPS)</span>
              )}
            </div>
          </div>

          <p className="text-[11px] font-mono text-slate-500 mt-3">
            In Eagle 127Q, physical qubits only talk to immediate neighbors. Non-local entanglements require intermediate SWAP gates that multiply circuit depth.
          </p>
        </div>

        {/* Right: Empirical Telemetry Scorecard (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          {/* Circuit Depth Meter */}
          <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-qcyan-400" />
                COMPILED CIRCUIT DEPTH
              </span>
              <span className={`font-bold ${stats.depth > 20 ? "text-qamber-400" : "text-qcyan-400"}`}>
                {stats.depth} GATES
              </span>
            </div>

            <div className="w-full bg-obsidian-800 rounded-full h-3 border border-obsidian-700 overflow-hidden mb-2">
              <div
                className={`h-3 rounded-full transition-all duration-300 ${
                  stats.depth > 20 ? "bg-qamber-500" : "bg-qcyan-500"
                }`}
                style={{ width: `${Math.min(100, (stats.depth / 75) * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>Ideal Depth: 11</span>
              <span>Hardware Expansion: {selectedBits === "12bit" && mode === "brisbane" ? "6.18x Depth Tax" : "1.18x (Minimal)"}</span>
            </div>
          </div>

          {/* Gate Decomposition Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded border border-obsidian-700 bg-obsidian-900 p-3 font-mono">
              <div className="text-[11px] text-slate-400 mb-1">LOGICAL CNOTs:</div>
              <div className="text-xl font-bold text-slate-100">{stats.cnot}</div>
              <div className="text-[10px] text-slate-500 mt-1">Algorithm Requirement</div>
            </div>

            <div className="rounded border border-qamber-500/30 bg-qamber-500/5 p-3 font-mono">
              <div className="text-[11px] text-qamber-400 mb-1">NATIVE ECR PULSES:</div>
              <div className="text-xl font-bold text-qamber-300">{stats.ecr || stats.cnot}</div>
              <div className="text-[10px] text-slate-500 mt-1">
                {stats.swap > 0 ? `Includes ${stats.swap} SWAP Routing` : "Physical 2Q Gates"}
              </div>
            </div>
          </div>

          {/* Measured State Fidelity */}
          <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4 font-mono">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                SIMULATED OUTPUT FIDELITY
              </span>
              <span className={`font-bold ${stats.fidelity < 80 ? "text-qamber-400" : "text-emerald-400"}`}>
                {stats.fidelity.toFixed(1)}%
              </span>
            </div>

            <div className="w-full bg-obsidian-800 rounded-full h-2.5 border border-obsidian-700 overflow-hidden mb-2">
              <div
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  stats.fidelity < 80 ? "bg-qamber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${stats.fidelity}%` }}
              />
            </div>

            <div className="text-[11px] text-slate-400 mt-2">
              {stats.fidelity < 80 ? (
                <span className="text-qamber-400">
                  ⚠️ Depth 68 allows $T_1/T_2$ noise decay during execution, lowering final fidelity to 71.4%.
                </span>
              ) : (
                <span className="text-emerald-400">
                  ✓ Minimal gate depth preserves coherence within the 115 µs dephasing window.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
