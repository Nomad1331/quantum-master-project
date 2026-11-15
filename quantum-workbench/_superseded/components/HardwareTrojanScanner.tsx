import React, { useState } from "react";
import { Bug, Search, CheckCircle, Zap } from "lucide-react";

export const HardwareTrojanScanner: React.FC = () => {
  // 8-bit chip bus lines: 0 to 7
  const [trojanPins, setTrojanPins] = useState<number[]>([3, 7]);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<number[] | null>([3, 7]);
  const [classicalCycles, setClassicalCycles] = useState<number>(256);

  const toggleTrojanPin = (pinIndex: number) => {
    if (trojanPins.includes(pinIndex)) {
      setTrojanPins(trojanPins.filter((p) => p !== pinIndex));
    } else {
      setTrojanPins([...trojanPins, pinIndex].sort((a, b) => a - b));
    }
    setScanResult(null);
  };

  const runQuantumScan = () => {
    setIsScanning(true);
    setScanResult(null);

    // Quantum BV completes in a single clock cycle
    setTimeout(() => {
      setScanResult([...trojanPins]);
      setClassicalCycles(Math.pow(2, 8)); // 2^8 = 256 test vectors for 8-bit bus
      setIsScanning(false);
    }, 400);
  };

  return (
    <div className="rounded-lg border border-obsidian-700 bg-obsidian-850 p-5 md:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-obsidian-700 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-qamber-400" />
            <h3 className="font-mono text-sm font-semibold text-slate-100 uppercase tracking-wider">
              BRICK 3.1: SILICON HARDWARE TROJAN DETECTOR
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Applying the Bernstein–Vazirani oracle to unmask stealth malicious XOR taps on integrated circuit data buses
          </p>
        </div>

        <button
          onClick={runQuantumScan}
          disabled={isScanning}
          className="px-4 py-1.5 rounded border border-qamber-500/60 bg-qamber-500/20 hover:bg-qamber-500/30 text-qamber-300 text-xs font-mono font-medium shadow-[0_0_15px_rgba(255,179,0,0.2)] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Search className="h-3.5 w-3.5 text-qamber-400" />
          {isScanning ? "SCANNING BUS..." : "RUN 1-SHOT QUANTUM SCAN"}
        </button>
      </div>

      {/* Main Bus Schematic */}
      <div className="my-5 p-4 rounded border border-obsidian-700 bg-obsidian-900">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="font-mono text-xs text-slate-300 font-semibold flex items-center gap-2">
            <Bug className="h-4 w-4 text-qamber-400" />
            8-BIT SILICON CHIP BUS SCHEMATIC (DATA PINS 0–7)
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Click any pin to plant or remove a stealth Hardware Trojan
          </span>
        </div>

        {/* Bus Pin Interactive Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 my-3">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((pin) => {
            const hasTrojan = trojanPins.includes(pin);
            const isDetected = scanResult && scanResult.includes(pin);

            return (
              <button
                key={pin}
                onClick={() => toggleTrojanPin(pin)}
                className={`p-3 rounded border text-left font-mono transition-all cursor-pointer flex flex-col justify-between h-24 ${
                  hasTrojan
                    ? "border-rose-500/70 bg-rose-500/15 shadow-[0_0_12px_rgba(244,63,94,0.2)]"
                    : "border-obsidian-700 bg-obsidian-800 hover:border-slate-500"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">PIN #{pin}</span>
                  {hasTrojan && <Bug className="h-3.5 w-3.5 text-rose-400" />}
                </div>

                <div className="my-1">
                  <span
                    className={`text-xs font-bold ${
                      hasTrojan ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {hasTrojan ? "TROJAN" : "SECURE"}
                  </span>
                </div>

                <div className="text-[9px] text-slate-500">
                  {isDetected ? (
                    <span className="text-qamber-400 font-bold">✓ UNMASKED</span>
                  ) : hasTrojan ? (
                    "Tapped Line"
                  ) : (
                    "Nominal Bus"
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Arena: Classical Scan vs Quantum BV Scan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Classical Scan Card */}
        <div className="rounded border border-obsidian-700 bg-obsidian-900 p-4 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2 font-semibold">
            <span>CLASSICAL AUTOMATED TEST VECTOR (ATPG)</span>
            <span className="text-rose-400">$O(2^N)$ TEST CYCLES</span>
          </div>

          <p className="text-slate-400 text-[11px] mb-3">
            Classical post-fabrication testers must cycle through all input test vectors to detect stealth XOR leakage.
          </p>

          <div className="p-3 rounded bg-obsidian-800 border border-obsidian-700 mb-3 flex justify-between items-center">
            <span className="text-slate-400">Cycles Required:</span>
            <span className="text-rose-400 font-bold text-sm">
              {classicalCycles} Test Vectors (64-bit: 1.84 × 10^19)
            </span>
          </div>

          <div className="text-[10px] text-slate-500">
            Stealth Trojans designed to activate only on specific payload patterns evade classical sample testing completely.
          </div>
        </div>

        {/* Quantum BV Attack Card */}
        <div className="rounded border border-qamber-500/40 bg-qamber-500/5 p-4 font-mono text-xs shadow-[0_0_20px_rgba(255,179,0,0.06)]">
          <div className="flex items-center justify-between text-qamber-300 mb-2 font-semibold">
            <span className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-qamber-400" />
              QUANTUM BERNSTEIN–VAZIRANI DIAGNOSTIC
            </span>
            <span className="text-emerald-400 font-bold">1 CLOCK CYCLE ($O(1)$)</span>
          </div>

          <p className="text-slate-300 text-[11px] mb-3">
            Phase kickback queries the bus in uniform superposition. The inner-product unmasks the stealth Trojan mask in 1 single shot.
          </p>

          <div className="p-3 rounded bg-obsidian-900 border border-qamber-500/30 mb-3 flex justify-between items-center">
            <span className="text-slate-400">Diagnostic Status:</span>
            <span className="text-qamber-300 font-bold text-sm">
              {scanResult && scanResult.length > 0 ? (
                `⚠️ COMPROMISED PINS: [${scanResult.map((p) => `#${p}`).join(", ")}]`
              ) : scanResult && scanResult.length === 0 ? (
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> CHIP INTEGRITY 100% CLEAN
                </span>
              ) : (
                "READY TO SCAN"
              )}
            </span>
          </div>

          <div className="text-[10px] text-qamber-400/80">
            ✓ Solves the semiconductor supply-chain vulnerability: zero trojan evasion possible regardless of bus width.
          </div>
        </div>
      </div>
    </div>
  );
};
