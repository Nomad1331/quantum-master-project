import React, { useState } from "react";
import { ShieldAlert, Radio, AlertOctagon, Zap, Eye, EyeOff } from "lucide-react";

export const QuantumTamperShield: React.FC = () => {
  const [eveIntercept, setEveIntercept] = useState<boolean>(false);

  // When Eve is intercepting, QBER spikes from 0% to 28.5%
  const qber = eveIntercept ? 28.5 : 0.0;
  const fidelity = eveIntercept ? 71.5 : 100.0;

  return (
    <div
      className={`rounded-lg border p-5 md:p-6 shadow-xl transition-all duration-500 ${
        eveIntercept
          ? "border-rose-500/80 bg-rose-950/20 shadow-[0_0_40px_rgba(244,63,94,0.18)]"
          : "border-obsidian-700 bg-obsidian-850"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                eveIntercept ? "bg-rose-500 animate-ping" : "bg-emerald-400"
              }`}
            />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 3.3: QUANTUM TAMPER-PROOF CHANNEL & WAVEFUNCTION SHIELD
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Demonstrating No-Cloning theorem: eavesdropping measurement destroys superposition, triggering instant link purge
          </p>
        </div>

        {/* The Big Hacker / Eve Toggle Switch */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400 text-[11px] hidden sm:inline">EAVESDROPPER PROBE:</span>
          <button
            onClick={() => setEveIntercept(!eveIntercept)}
            className={`px-4 py-2 rounded border font-bold flex items-center gap-2 transition-all cursor-pointer ${
              eveIntercept
                ? "border-rose-500 bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)]"
                : "border-obsidian-700 bg-obsidian-800 text-slate-300 hover:border-slate-500"
            }`}
          >
            {eveIntercept ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {eveIntercept ? "EVE INTERCEPTING [ON]" : "INJECT HACKER (EVE)"}
          </button>
        </div>
      </div>

      {/* Optical Fiber Transmission Visualizer */}
      <div className="my-5 p-5 rounded border border-obsidian-700 bg-obsidian-900 relative overflow-hidden">
        {/* Alice -> Bob Transmission Flow */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          {/* Alice (Sender) */}
          <div className="flex flex-col items-center p-3 rounded border border-qcyan-500/30 bg-qcyan-500/5 min-w-[130px] font-mono text-xs">
            <Radio className="h-5 w-5 text-qcyan-400 mb-1" />
            <span className="font-bold text-slate-200">ALICE (SENDER)</span>
            <span className="text-[10px] text-qcyan-300 mt-1">Single-Photon Laser</span>
            <span className="text-[9px] text-slate-500 mt-0.5">State: $|+\rangle$ or $|-\rangle$</span>
          </div>

          {/* Optical Fiber Bus with Mid-Way Eavesdropper Probe */}
          <div className="flex-1 w-full flex flex-col items-center relative px-4">
            {/* The Fiber Optic Line */}
            <div className="w-full relative flex items-center justify-center my-4">
              <div
                className={`w-full h-2 rounded-full transition-all duration-300 ${
                  eveIntercept
                    ? "bg-gradient-to-r from-qcyan-400 via-rose-500 to-rose-600 shadow-[0_0_15px_rgba(244,63,94,0.5)]"
                    : "bg-gradient-to-r from-qcyan-400 via-qcyan-300 to-qcyan-500 shadow-[0_0_15px_rgba(0,229,255,0.4)]"
                }`}
              />

              {/* Eve's Interception Probe in the Middle */}
              <div
                className={`absolute p-2.5 rounded-full border flex items-center justify-center transition-all ${
                  eveIntercept
                    ? "border-rose-400 bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.8)] scale-110"
                    : "border-obsidian-700 bg-obsidian-850 text-slate-500"
                }`}
              >
                <Zap className="h-4 w-4" />
              </div>
            </div>

            {/* Fiber Status Text */}
            <div className="font-mono text-[11px] text-center">
              {eveIntercept ? (
                <span className="text-rose-400 font-bold tracking-wider animate-pulse flex items-center justify-center gap-1">
                  <AlertOctagon className="h-3.5 w-3.5" />
                  EVE MEASUREMENT COLLAPSED WAVEFUNCTION TO RANDOM EIGENSTATE
                </span>
              ) : (
                <span className="text-qcyan-400 tracking-wider">
                  COHERENT SUPERPOSITION TRANSMISSION (0% PERTURBATION)
                </span>
              )}
            </div>
          </div>

          {/* Bob (Receiver) */}
          <div className="flex flex-col items-center p-3 rounded border border-emerald-500/30 bg-emerald-500/5 min-w-[130px] font-mono text-xs">
            <Radio className="h-5 w-5 text-emerald-400 mb-1" />
            <span className="font-bold text-slate-200">BOB (RECEIVER)</span>
            <span className="text-[10px] text-emerald-400 mt-1">Conjugate Detector</span>
            <span className="text-[9px] text-slate-500 mt-0.5">Basis Sift: Checked</span>
          </div>
        </div>

        {/* Alarm Banner if Intercepted */}
        {eveIntercept && (
          <div className="mt-5 p-3 rounded border border-rose-500 bg-rose-500/20 font-mono text-xs flex flex-col sm:flex-row items-center justify-between gap-2 text-rose-200 animate-pulse">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" />
              <span className="font-bold tracking-wider">
                SECURITY BREACH DETECTED // NO-CLONING THEOREM ENFORCED // KEY STREAM PURGED
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500 text-white font-bold">
              LINK ABORTED
            </span>
          </div>
        )}
      </div>

      {/* Real-Time Telemetry: QBER & Fidelity Gauge */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
        {/* QBER Metric */}
        <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 font-semibold">QUANTUM BIT ERROR RATE (QBER):</span>
            <span
              className={`font-bold text-base ${
                eveIntercept ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {qber.toFixed(1)}% {eveIntercept && "(Threshold: >11.0%)"}
            </span>
          </div>

          <div className="w-full bg-obsidian-800 rounded-full h-3 border border-obsidian-700 overflow-hidden mb-2">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                eveIntercept ? "bg-rose-500" : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(100, Math.max(2, (qber / 30) * 100))}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 mt-1">
            Under quantum mechanics, an eavesdropper measuring a non-orthogonal state inevitably introduces a ~25% error rate, triggering an automated abort.
          </p>
        </div>

        {/* Channel Fidelity Metric */}
        <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 font-semibold">STATE PURITY / TRANSMISSION FIDELITY:</span>
            <span
              className={`font-bold text-base ${
                eveIntercept ? "text-rose-400" : "text-qcyan-400"
              }`}
            >
              {fidelity.toFixed(1)}%
            </span>
          </div>

          <div className="w-full bg-obsidian-800 rounded-full h-3 border border-obsidian-700 overflow-hidden mb-2">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                eveIntercept ? "bg-rose-500" : "bg-qcyan-400"
              }`}
              style={{ width: `${fidelity}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 mt-1">
            {eveIntercept ? (
              <span className="text-rose-400 font-semibold">
                ⚠️ Wavefunction collapsed into definite classical states. Entanglement broken.
              </span>
            ) : (
              <span className="text-emerald-400">
                ✓ Purity 1.000: Unbroken coherent superposition along the entire optical bus.
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
