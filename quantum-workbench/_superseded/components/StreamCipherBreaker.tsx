import React, { useState, useEffect } from "react";
import { KeyRound, Radio, RefreshCw, Unlock, ShieldCheck } from "lucide-react";

export const StreamCipherBreaker: React.FC = () => {
  // 8-bit LFSR register
  const [register, setRegister] = useState<number[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  const [taps] = useState<number[]>([0, 2, 3, 5]); // Feedback tap positions
  const [isCracking, setIsCracking] = useState<boolean>(false);
  const [isCracked, setIsCracked] = useState<boolean>(true);
  const [outputStream, setOutputStream] = useState<number[]>([1, 1, 0, 1, 0, 0, 1, 1]);

  // Animated clock cycle stepping through LFSR states
  useEffect(() => {
    const timer = setInterval(() => {
      setRegister((prev) => {
        // Calculate XOR feedback of tap bits
        const feedback = taps.reduce((acc, tapIdx) => acc ^ prev[tapIdx], 0);
        const next = [feedback, ...prev.slice(0, 7)];
        setOutputStream((stream) => [...stream.slice(-15), prev[7]]);
        return next;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [taps]);

  const crackCipher = () => {
    setIsCracking(true);
    setIsCracked(false);

    // Quantum BV attack cracks in 1 shot
    setTimeout(() => {
      setIsCracked(true);
      setIsCracking(false);
    }, 400);
  };

  return (
    <div className="rounded-lg border border-obsidian-700 bg-obsidian-850 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-qcyan-400" />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 3.2: TELECOM STREAM CIPHER CRYPTANALYSIS (LFSR)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simulating linear feedback shift registers (GSM A5/1 & Bluetooth E0) and Bernstein–Vazirani linear tap recovery
          </p>
        </div>

        <button
          onClick={crackCipher}
          disabled={isCracking}
          className="px-4 py-1.5 rounded border border-qcyan-500/60 bg-qcyan-500/20 hover:bg-qcyan-500/30 text-qcyan-300 text-xs font-mono font-medium shadow-[0_0_15px_rgba(0,229,255,0.2)] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Unlock className="h-3.5 w-3.5 text-qcyan-400" />
          {isCracking ? "SOLVING POLYNOMIAL..." : "CRACK FEEDBACK MASK (1-SHOT)"}
        </button>
      </div>

      {/* Interactive LFSR Circuit Simulator */}
      <div className="my-5 p-4 rounded border border-obsidian-700 bg-obsidian-900">
        <div className="flex items-center justify-between mb-3 font-mono text-xs text-slate-300">
          <span className="flex items-center gap-1.5 font-semibold">
            <Radio className="h-4 w-4 text-qcyan-400" />
            LIVE 8-BIT SHIFT REGISTER CELLS (ACTIVE PSEUDO-RANDOM KEYSTREAM)
          </span>
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <RefreshCw className="h-3 w-3 animate-spin text-qcyan-400" /> CLOCK: 2.2 Hz
          </span>
        </div>

        {/* Register Cells Visual */}
        <div className="flex flex-wrap items-center justify-center gap-2 my-4 font-mono">
          {register.map((val, idx) => {
            const isTap = taps.includes(idx);
            return (
              <div key={idx} className="flex flex-col items-center">
                <div
                  className={`h-11 w-11 rounded border flex items-center justify-center font-bold text-base transition-all ${
                    isTap
                      ? "border-qcyan-500 bg-qcyan-500/20 text-qcyan-300 shadow-[0_0_10px_rgba(0,229,255,0.2)]"
                      : "border-obsidian-700 bg-obsidian-800 text-slate-300"
                  }`}
                >
                  {val}
                </div>
                <div className="flex items-center gap-0.5 mt-1">
                  <span className="text-[10px] text-slate-500">R{idx}</span>
                  {isTap && <span className="text-[9px] text-qcyan-400 font-bold">*TAP</span>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Keystream Bits */}
        <div className="p-2.5 rounded border border-obsidian-750 bg-obsidian-950/80 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-slate-500 text-[11px]">GENERATED KEYSTREAM CIPHERTEXT (XOR PAYLOAD):</span>
          <div className="flex items-center gap-1 text-qcyan-400 tracking-wider font-bold">
            {outputStream.map((bit, i) => (
              <span key={i} className="animate-pulse">
                {bit}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Cryptanalysis Scoreboard: Classical Matrix vs Quantum 1-Shot */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
        {/* Classical Card */}
        <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4">
          <div className="flex items-center justify-between text-slate-400 mb-2 font-semibold">
            <span>CLASSICAL BERLEKAMP–MASSEY ATTACK</span>
            <span className="text-rose-400">$O(N^2)$ MATRIX INVERSION</span>
          </div>
          <p className="text-slate-400 text-[11px] mb-3">
            Classical cryptanalysis requires intercepting $2N$ sequential output bits, constructing a Hankel matrix, and solving non-linear systems.
          </p>
          <div className="p-2.5 rounded bg-obsidian-800 border border-obsidian-700 text-slate-300 text-[11px]">
            Classical Time Complexity: ~256 operations (64-bit telecom: Millions of matrix ops).
          </div>
        </div>

        {/* Quantum BV Attack Card */}
        <div className="rounded border border-qcyan-500/40 bg-qcyan-500/5 p-4 shadow-[0_0_20px_rgba(0,229,255,0.06)]">
          <div className="flex items-center justify-between text-qcyan-300 mb-2 font-semibold">
            <span className="flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-qcyan-400" />
              QUANTUM LINEAR FEEDBACK RESOLUTION
            </span>
            <span className="text-emerald-400 font-bold">1 QUERY ($O(1)$)</span>
          </div>
          <p className="text-slate-300 text-[11px] mb-3">
            Because LFSR state transition is linear (s · x), Bernstein–Vazirani reconstructs the exact tap polynomial in a single shot.
          </p>
          <div className="p-2.5 rounded bg-obsidian-900 border border-qcyan-500/30 text-qcyan-300 text-[11px]">
            {isCracked ? (
              <span className="font-bold flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                EXTRACTED TAPS: T = [R0, R2, R3, R5] (POLYNOMIAL $x^8+x^5+x^3+x^2+1$)
              </span>
            ) : (
              "CRACKING REVERSED CONNECTION VECTOR..."
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
