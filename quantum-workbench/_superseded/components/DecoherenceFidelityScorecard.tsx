import React, { useState } from "react";
import { Sliders, BarChart3, CheckCheck, AlertCircle } from "lucide-react";

export const DecoherenceFidelityScorecard: React.FC = () => {
  const [t1, setT1] = useState<number>(240); // µs
  const [t2, setT2] = useState<number>(115); // µs
  const [gateTime, setGateTime] = useState<number>(300); // ns

  // Calculate dynamic fidelity estimate based on depth 68 on Eagle 127Q
  // Circuit time = 68 depth * gateTime (ns)
  const totalCircuitTimeUs = (68 * gateTime) / 1000; // ~20.4 µs
  // Decay factor roughly exp(-t/T1 - t/T2)
  const decayFactor = Math.exp(-totalCircuitTimeUs / t1 - totalCircuitTimeUs / t2);
  const estimatedFidelity = Math.min(100, Math.max(45, +(decayFactor * 84).toFixed(1)));

  return (
    <div className="rounded-lg border border-obsidian-700 bg-obsidian-850 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 2.3: EMPIRICAL DECOHERENCE & FIDELITY SCORECARD
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Physical noise modeling: $T_1$ thermal relaxation and $T_2$ Ramsey dephasing decay vs gate execution time
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
          <span>COHERENCE BUDGET:</span>
          <span className="text-qcyan-400 font-bold">{totalCircuitTimeUs.toFixed(1)} µs</span>
          <span className="text-slate-500">/ 115 µs window</span>
        </div>
      </div>

      {/* Main Grid: Noise Sliders + Measurement Histogram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-5">
        {/* Left: Physical Parameter Sliders (5 Cols) */}
        <div className="lg:col-span-5 rounded border border-obsidian-700 bg-obsidian-900 p-4 flex flex-col justify-between">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-300 mb-4">
            <Sliders className="h-4 w-4 text-qcyan-400" />
            SUPERCONDUCTING HARDWARE NOISE MODEL
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* T1 Slider */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-slate-400">Energy Relaxation ($T_1$):</span>
                <span className="text-slate-100 font-bold">{t1} µs</span>
              </div>
              <input
                type="range"
                min="100"
                max="400"
                step="5"
                value={t1}
                onChange={(e) => setT1(Number(e.target.value))}
                className="w-full h-1.5 bg-obsidian-700 rounded-lg appearance-none cursor-pointer accent-qcyan-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>100 µs (Noisy)</span>
                <span>Typical Eagle Brisbane: 240 µs</span>
                <span>400 µs (Ideal)</span>
              </div>
            </div>

            {/* T2 Slider */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-slate-400">Phase Dephasing ($T_2$):</span>
                <span className="text-slate-100 font-bold">{t2} µs</span>
              </div>
              <input
                type="range"
                min="50"
                max="250"
                step="5"
                value={t2}
                onChange={(e) => setT2(Number(e.target.value))}
                className="w-full h-1.5 bg-obsidian-700 rounded-lg appearance-none cursor-pointer accent-qamber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>50 µs</span>
                <span>Typical Eagle Brisbane: 115 µs</span>
                <span>250 µs</span>
              </div>
            </div>

            {/* ECR Gate Time Slider */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-slate-400">ECR 2-Qubit Gate Duration:</span>
                <span className="text-slate-100 font-bold">{gateTime} ns</span>
              </div>
              <input
                type="range"
                min="200"
                max="500"
                step="10"
                value={gateTime}
                onChange={(e) => setGateTime(Number(e.target.value))}
                className="w-full h-1.5 bg-obsidian-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>200 ns</span>
                <span>Calibrated Pulse: 300 ns</span>
                <span>500 ns</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-obsidian-750 text-[11px] font-mono text-slate-400">
            Total Depth-68 execution duration ={" "}
            <span className="text-qcyan-400 font-semibold">{totalCircuitTimeUs.toFixed(1)} microseconds</span>. At 15 mK, longer pulse sequences accumulate stochastic phase errors.
          </div>
        </div>

        {/* Right: Simulated Measurement Histogram (7 Cols) */}
        <div className="lg:col-span-7 rounded border border-obsidian-700 bg-obsidian-900 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs text-slate-300 font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              10,000-SHOT MEASUREMENT PROBABILITY DISTRIBUTION (12-BIT)
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              TARGET STATE: <span className="text-qcyan-400 font-bold">110100110101</span>
            </span>
          </div>

          {/* Histogram Bars */}
          <div className="space-y-4 my-2">
            {/* Ideal Simulator Bar */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <CheckCheck className="h-3.5 w-3.5 text-qcyan-400" />
                  Ideal AerSimulator (Depth 11):
                </span>
                <span className="text-qcyan-400 font-bold">100.0% (10,000 / 10,000 shots)</span>
              </div>
              <div className="w-full bg-obsidian-800 rounded h-6 border border-obsidian-700 overflow-hidden flex items-center px-2">
                <div className="bg-qcyan-500 h-4 rounded text-[10px] font-mono text-black font-bold flex items-center justify-end px-2" style={{ width: "100%" }}>
                  100% FIDELITY
                </div>
              </div>
            </div>

            {/* Eagle 127Q Hardware Simulation Bar */}
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 text-qamber-400" />
                  IBM Eagle 127Q ibm_brisbane (Depth 68):
                </span>
                <span className="text-qamber-400 font-bold">
                  {estimatedFidelity}% ({(estimatedFidelity * 100).toFixed(0)} / 10,000 shots)
                </span>
              </div>
              <div className="w-full bg-obsidian-800 rounded h-6 border border-obsidian-700 overflow-hidden flex items-center">
                <div
                  className="bg-qamber-500 h-4 rounded-l text-[10px] font-mono text-black font-bold flex items-center justify-end px-2 transition-all duration-300"
                  style={{ width: `${estimatedFidelity}%` }}
                >
                  TARGET PEAK
                </div>
                <div
                  className="bg-rose-500/40 h-4 rounded-r text-[9px] font-mono text-rose-300 flex items-center px-2 transition-all duration-300"
                  style={{ width: `${100 - estimatedFidelity}%` }}
                >
                  {(100 - estimatedFidelity).toFixed(1)}% NOISE LEAKAGE
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] font-mono text-slate-500 mt-2">
            Remaining shots leak into orthogonal states (`110100110100`, `110100110001`, etc.) due to ECR gate pulse errors and transmon dephasing during Heavy-Hex SWAP routing.
          </p>

          {/* Master Comparison Table */}
          <div className="mt-4 pt-3 border-t border-obsidian-750">
            <div className="text-[11px] font-mono text-slate-400 mb-2 font-semibold">
              OFFICIAL ISE BENCHMARK SCORECARD TABLE:
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-obsidian-700 text-slate-400">
                    <th className="pb-1.5 font-medium">BENCHMARK TEST</th>
                    <th className="pb-1.5 font-medium">LOGICAL CNOTs</th>
                    <th className="pb-1.5 font-medium">NATIVE ECR PULSES</th>
                    <th className="pb-1.5 font-medium">CIRCUIT DEPTH</th>
                    <th className="pb-1.5 font-medium">MEASURED FIDELITY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-750 text-slate-300">
                  <tr>
                    <td className="py-1 text-qcyan-400">4-Bit (Ideal Simulator)</td>
                    <td className="py-1">3</td>
                    <td className="py-1">-</td>
                    <td className="py-1">11</td>
                    <td className="py-1 text-qcyan-400 font-bold">100.0%</td>
                  </tr>
                  <tr>
                    <td className="py-1 text-slate-100">4-Bit (IBM Brisbane)</td>
                    <td className="py-1">3</td>
                    <td className="py-1">3</td>
                    <td className="py-1">13</td>
                    <td className="py-1 text-emerald-400 font-bold">96.8%</td>
                  </tr>
                  <tr>
                    <td className="py-1 text-qcyan-400">12-Bit (Ideal Simulator)</td>
                    <td className="py-1">7</td>
                    <td className="py-1">-</td>
                    <td className="py-1">11</td>
                    <td className="py-1 text-qcyan-400 font-bold">100.0%</td>
                  </tr>
                  <tr className="bg-qamber-500/10">
                    <td className="py-1 text-qamber-400 font-bold">12-Bit (IBM Brisbane)</td>
                    <td className="py-1 text-qamber-300">7</td>
                    <td className="py-1 text-qamber-300 font-bold">19 (4 SWAPs)</td>
                    <td className="py-1 text-qamber-300 font-bold">68</td>
                    <td className="py-1 text-qamber-400 font-bold">71.4%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
