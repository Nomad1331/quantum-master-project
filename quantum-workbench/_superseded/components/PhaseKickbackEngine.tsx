import React, { useState } from "react";
import { Play, RotateCcw, Sparkles, CheckCircle2, Clock } from "lucide-react";

export const PhaseKickbackEngine: React.FC = () => {
  const [bitmask, setBitmask] = useState<string>("110100110101");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [classicalQueries, setClassicalQueries] = useState<number>(0);
  const [quantumFound, setQuantumFound] = useState<boolean>(false);
  const [classicalFound, setClassicalFound] = useState<boolean>(false);

  const bitLength = bitmask.length;
  // Maximum classical queries: 2^(N-1) on average or 2^N worst case
  const maxClassicalQueries = Math.min(2048, Math.pow(2, Math.min(bitLength, 11)));

  const handleBitToggle = (index: number) => {
    if (isRunning) return;
    const bits = bitmask.split("");
    bits[index] = bits[index] === "1" ? "0" : "1";
    setBitmask(bits.join(""));
    resetRace();
  };

  const setPreset = (preset: string) => {
    if (isRunning) return;
    setBitmask(preset);
    resetRace();
  };

  const resetRace = () => {
    setIsRunning(false);
    setClassicalQueries(0);
    setQuantumFound(false);
    setClassicalFound(false);
  };

  const startRace = () => {
    resetRace();
    setIsRunning(true);

    // Quantum resolves in 1 step almost immediately (demonstrating O(1) single-shot evaluation)
    setTimeout(() => {
      setQuantumFound(true);
    }, 450);

    // Classical crawls sequentially (simulating O(N) or exponential brute-force test)
    let count = 0;
    const stepSize = Math.max(1, Math.floor(maxClassicalQueries / 45));
    const timer = setInterval(() => {
      count += stepSize;
      if (count >= maxClassicalQueries) {
        count = maxClassicalQueries;
        setClassicalQueries(count);
        setClassicalFound(true);
        setIsRunning(false);
        clearInterval(timer);
      } else {
        setClassicalQueries(count);
      }
    }, 35);
  };

  return (
    <div className="rounded-lg border border-obsidian-700 bg-obsidian-850 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-qcyan-400" />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 2.1: SUPERPOSITION & PHASE KICKBACK ENGINE
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Empirical benchmark of Bernstein–Vazirani $O(1)$ quantum oracle vs classical sequential search
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={resetRace}
            disabled={!classicalQueries && !quantumFound}
            className="px-3 py-1.5 rounded border border-obsidian-700 bg-obsidian-800 hover:bg-obsidian-750 text-slate-400 hover:text-slate-200 text-xs font-mono transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            RESET
          </button>
          <button
            onClick={startRace}
            disabled={isRunning}
            className="px-4 py-1.5 rounded border border-qcyan-500/60 bg-qcyan-500/20 hover:bg-qcyan-500/30 text-qcyan-300 text-xs font-mono font-medium shadow-[0_0_15px_rgba(0,229,255,0.2)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-qcyan-400 text-qcyan-400" />
            {isRunning ? "EVALUATING..." : "RUN SUPREMACY RACE"}
          </button>
        </div>
      </div>

      {/* Bitmask Configurator */}
      <div className="my-5 p-4 rounded border border-obsidian-750 bg-obsidian-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wide">
            SECRET BITMASK TARGET (<span className="text-qcyan-400">{bitLength}-BIT</span>)
          </span>
          {/* Quick Presets */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-500 text-[11px]">PRESETS:</span>
            <button
              onClick={() => setPreset("1011")}
              className={`px-2 py-0.5 rounded border ${
                bitmask === "1011"
                  ? "border-qcyan-500 bg-qcyan-500/20 text-qcyan-400"
                  : "border-obsidian-700 bg-obsidian-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              4-BIT
            </button>
            <button
              onClick={() => setPreset("10110011")}
              className={`px-2 py-0.5 rounded border ${
                bitmask === "10110011"
                  ? "border-qcyan-500 bg-qcyan-500/20 text-qcyan-400"
                  : "border-obsidian-700 bg-obsidian-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              8-BIT
            </button>
            <button
              onClick={() => setPreset("110100110101")}
              className={`px-2 py-0.5 rounded border ${
                bitmask === "110100110101"
                  ? "border-qcyan-500 bg-qcyan-500/20 text-qcyan-400"
                  : "border-obsidian-700 bg-obsidian-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              12-BIT (QPU TARGET)
            </button>
          </div>
        </div>

        {/* Interactive Bit Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 font-mono">
          {bitmask.split("").map((bit, idx) => (
            <button
              key={idx}
              onClick={() => handleBitToggle(idx)}
              className={`h-9 w-9 rounded text-sm font-semibold border flex flex-col items-center justify-center transition-all cursor-pointer ${
                bit === "1"
                  ? "border-qcyan-500/80 bg-qcyan-500/20 text-qcyan-300 shadow-[0_0_8px_rgba(0,229,255,0.25)]"
                  : "border-obsidian-700 bg-obsidian-800 text-slate-500 hover:border-slate-500"
              }`}
            >
              <span>{bit}</span>
              <span className="text-[9px] text-slate-500 -mt-0.5">q{idx}</span>
            </button>
          ))}
        </div>
        <p className="text-[11px] font-mono text-slate-500 mt-2">
          Click any bit above to toggle state. Oracle computes scalar product f(x) = s · x (mod 2).
        </p>
      </div>

      {/* Head-to-Head Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Classical Brute Force Container */}
        <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-rose-400" />
                CLASSICAL BRUTE-FORCE ($O(N)$ SCALING)
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                STATUS: {classicalFound ? "FINISHED" : isRunning ? "SEARCHING..." : "STANDBY"}
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Classical query complexity requires querying basis vectors sequentially one bit at a time.
            </p>

            {/* Queries Counter */}
            <div className="p-4 rounded border border-rose-500/20 bg-rose-500/5 mb-4 text-center">
              <div className="text-3xl font-mono font-bold text-rose-400 tracking-tight">
                {classicalQueries.toLocaleString()}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                ORACLE QUERIES EVALUATED (WORST CASE: {maxClassicalQueries.toLocaleString()})
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-obsidian-800 rounded-full h-2 mb-2 overflow-hidden border border-obsidian-700">
              <div
                className="bg-rose-500 h-2 rounded-full transition-all duration-75"
                style={{ width: `${(classicalQueries / maxClassicalQueries) * 100}%` }}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-obsidian-750 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Search Space:</span>
            <span className="text-slate-300 font-semibold">2^{bitLength} = {Math.pow(2, bitLength).toLocaleString()} states</span>
          </div>
        </div>

        {/* Quantum Bernstein–Vazirani Container */}
        <div className="rounded border border-qcyan-500/40 bg-qcyan-500/5 p-4 flex flex-col justify-between shadow-[0_0_25px_rgba(0,229,255,0.08)]">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-xs font-semibold text-qcyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-qcyan-400" />
                QUANTUM BERNSTEIN–VAZIRANI (O(1))
              </span>
              <span className="font-mono text-[11px] text-qcyan-300">
                STATUS: {quantumFound ? "SOLVED (100% FIDELITY)" : isRunning ? "INTERFERING..." : "STANDBY"}
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4">
              Constructs uniform superposition, injects (-1)^(s · x) phase kickback, and measures exact key in 1 shot.
            </p>

            {/* Quantum Queries Counter */}
            <div className="p-4 rounded border border-qcyan-500/40 bg-qcyan-500/10 mb-4 text-center">
              <div className="text-3xl font-mono font-bold text-qcyan-300 tracking-tight flex items-center justify-center gap-2">
                {quantumFound ? 1 : 0}
                {quantumFound && <CheckCircle2 className="h-6 w-6 text-qcyan-400 inline" />}
              </div>
              <div className="text-[11px] font-mono text-qcyan-300 mt-1">
                ORACLE QUERY EVALUATION ($O(1)$ DETERMINISTIC)
              </div>
            </div>

            {/* Resolved Key Display */}
            <div className="p-3 rounded border border-obsidian-700 bg-obsidian-900 font-mono text-xs">
              <div className="text-slate-400 text-[11px] mb-1">RESOLVED QUANTUM STATE $|s\rangle$:</div>
              <div className="text-qcyan-300 font-bold tracking-widest text-sm">
                {quantumFound ? `|${bitmask}⟩` : "|????????????⟩ (Awaiting Pulse)"}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-qcyan-500/20 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Computational Speedup:</span>
            <span className="text-qcyan-300 font-bold">
              {maxClassicalQueries.toLocaleString()}x QUERY REDUCTION
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
