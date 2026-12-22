import React, { useState, useEffect } from 'react';
import type { CameraPreset } from '../3d/QuantumSceneManager';
import {
  Activity,
  Cpu,
  Flame,
  Radio,
  ShieldAlert,
  Zap,
  Sliders,
  Terminal,
} from 'lucide-react';

interface FloatingGlassHUDProps {
  activeCameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  is12Bit: boolean;
  onToggle12Bit: (is12: boolean) => void;
  isEveActive: boolean;
  onToggleEve: (active: boolean) => void;
  onTriggerPulse: () => void;
  lastPulseTime?: number | null;
}

export const FloatingGlassHUD: React.FC<FloatingGlassHUDProps> = ({
  activeCameraPreset,
  onSelectCameraPreset,
  is12Bit,
  onToggle12Bit,
  isEveActive,
  onToggleEve,
  onTriggerPulse,
}) => {
  const [cryoTemp, setCryoTemp] = useState(14.85);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'routing' | 'cryo' | 'security'>('routing');
  const [pulseBanner, setPulseBanner] = useState<string | null>(null);

  // Millikelvin thermal jitter simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setCryoTemp(+(14.80 + Math.random() * 0.12).toFixed(2));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut listener (1, 2, 3, 4, Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '1') onSelectCameraPreset('cryostat');
      if (e.key === '2') onSelectCameraPreset('chip');
      if (e.key === '3') onSelectCameraPreset('bloch');
      if (e.key === '4') onSelectCameraPreset('tamper');
      if (e.key === ' ') {
        e.preventDefault();
        handleTriggerPulse();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelectCameraPreset]);

  const handleTriggerPulse = () => {
    onTriggerPulse();
    setPulseBanner('1-SHOT BV SUPREMACY PULSE EXECUTED: O(1) QUERY CONFIRMED (100% FIDELITY)');
    setTimeout(() => setPulseBanner(null), 3500);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 md:p-6 overflow-hidden">
      {/* =========================================================================
          TOP TELEMETRY BAR
          ========================================================================= */}
      <header className="pointer-events-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-950/70 backdrop-blur-md border border-slate-800/80 rounded-2xl px-5 py-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
                ibm_brisbane
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
                127Q Heavy-Hex
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Quantum Lab Applied Physics • Lead Architect: <span className="text-white font-medium">Nomad1331</span>
            </p>
          </div>
        </div>

        {/* Live Telemetry Chips */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 font-mono text-xs">
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1 border border-slate-800">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-slate-400">CRYO:</span>
            <span className="text-amber-300 font-bold">{cryoTemp} mK</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1 border border-slate-800">
            <Radio className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-slate-400">DEPTH:</span>
            <span className={is12Bit ? 'text-amber-400 font-bold' : 'text-cyan-300 font-bold'}>
              {is12Bit ? '68 (+4 SWAPs)' : '11 (Ideal)'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900/80 px-2.5 py-1 border border-slate-800">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-slate-400">FIDELITY:</span>
            <span className="text-emerald-400 font-bold">{is12Bit ? '71.4%' : '98.8%'}</span>
          </div>

          {isEveActive && (
            <div className="flex items-center gap-1.5 rounded-lg bg-red-950/80 px-2.5 py-1 border border-red-500/50 text-red-400 animate-pulse">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="font-bold">EVE COLLAPSE: QBER 25%</span>
            </div>
          )}

          {/* Drawer Toggle */}
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1 text-slate-200 transition-colors border border-slate-700 text-xs"
          >
            <Sliders className="h-3.5 w-3.5 text-cyan-400" />
            <span>Telemetry</span>
          </button>
        </div>
      </header>

      {/* =========================================================================
          BANNER NOTIFICATION (ON PULSE)
          ========================================================================= */}
      {pulseBanner && (
        <div className="pointer-events-auto self-center mt-2 flex items-center gap-2 bg-cyan-950/90 border border-cyan-400/60 rounded-full px-5 py-2 shadow-xl shadow-cyan-950/50 text-xs font-mono text-cyan-200 animate-bounce">
          <Zap className="h-4 w-4 text-cyan-300 animate-pulse" />
          <span>{pulseBanner}</span>
        </div>
      )}

      {/* =========================================================================
          BOTTOM DOCK: CAMERA DIRECTOR & INTERACTION CONTROLS
          ========================================================================= */}
      <footer className="pointer-events-auto flex flex-col lg:flex-row items-center justify-between gap-4 mt-auto">
        {/* Left: Camera Director Dock */}
        <div className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-1.5 shadow-2xl">
          <button
            onClick={() => onSelectCameraPreset('cryostat')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono transition-all ${
              activeCameraPreset === 'cryostat'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg shadow-amber-950/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <span className="text-[10px] text-slate-500">01</span>
            <span>CRYOSTAT (15 mK)</span>
          </button>

          <button
            onClick={() => onSelectCameraPreset('chip')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono transition-all ${
              activeCameraPreset === 'chip'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-950/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <span className="text-[10px] text-slate-500">02</span>
            <span>127Q CHIP DIE</span>
          </button>

          <button
            onClick={() => onSelectCameraPreset('bloch')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono transition-all ${
              activeCameraPreset === 'bloch'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-lg shadow-blue-950/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <span className="text-[10px] text-slate-500">03</span>
            <span>BLOCH SPHERE</span>
          </button>

          <button
            onClick={() => onSelectCameraPreset('tamper')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-mono transition-all ${
              activeCameraPreset === 'tamper'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow-lg shadow-red-950/30 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
            }`}
          >
            <span className="text-[10px] text-slate-500">04</span>
            <span>TAMPER LINK</span>
          </button>
        </div>

        {/* Center: Live Action Controls */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-2 shadow-2xl">
          {/* Bitstring Switcher */}
          <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800">
            <button
              onClick={() => onToggle12Bit(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-mono transition-all ${
                !is12Bit ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              4-Bit '1011'
            </button>
            <button
              onClick={() => onToggle12Bit(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-mono transition-all ${
                is12Bit ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              12-Bit '110100110101'
            </button>
          </div>

          {/* Big Action: Trigger Supremacy Pulse */}
          <button
            onClick={handleTriggerPulse}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-slate-950 font-mono font-bold text-xs px-4 py-2 transition-all shadow-lg shadow-cyan-500/20"
          >
            <Zap className="h-4 w-4 fill-slate-950" />
            <span>TRIGGER BV PULSE</span>
            <span className="rounded bg-cyan-600/30 px-1 py-0.5 text-[10px] text-slate-950">SPACE</span>
          </button>

          {/* Eve Intercept Toggle */}
          <button
            onClick={() => onToggleEve(!isEveActive)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 font-mono font-bold text-xs transition-all border ${
              isEveActive
                ? 'bg-red-600 hover:bg-red-500 text-white border-red-400 shadow-lg shadow-red-600/30'
                : 'bg-slate-900 hover:bg-red-950/60 text-red-400 border-red-900/60'
            }`}
          >
            <ShieldAlert className="h-4 w-4" />
            <span>{isEveActive ? 'DISENGAGE EVE' : 'INJECT EVE INTERCEPT'}</span>
          </button>
        </div>
      </footer>

      {/* =========================================================================
          RIGHT TELEMETRY SLIDE-OUT DRAWER (BENCHMARKS & LAB DATA)
          ========================================================================= */}
      {drawerOpen && (
        <div className="pointer-events-auto absolute top-20 right-4 bottom-24 w-96 max-w-full bg-slate-950/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 overflow-y-auto animate-in slide-in-from-right duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-cyan-400" />
              <h3 className="font-mono text-xs font-bold uppercase text-white tracking-wider">
                Laboratory Telemetry Hub
              </h3>
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="text-slate-400 hover:text-white text-xs font-mono p-1 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>
          </div>

          {/* Drawer Navigation Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900 p-1 border border-slate-800 text-[11px] font-mono">
            <button
              onClick={() => setDrawerTab('routing')}
              className={`rounded-lg py-1.5 transition-colors ${
                drawerTab === 'routing' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Supremacy
            </button>
            <button
              onClick={() => setDrawerTab('cryo')}
              className={`rounded-lg py-1.5 transition-colors ${
                drawerTab === 'cryo' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              15 mK Cryo
            </button>
            <button
              onClick={() => setDrawerTab('security')}
              className={`rounded-lg py-1.5 transition-colors ${
                drawerTab === 'security' ? 'bg-red-500/20 text-red-300 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Security
            </button>
          </div>

          {/* Tab 1: Algorithmic Supremacy & Routing (Nomad1331 / Benchmark Track / Foundations Track) */}
          {drawerTab === 'routing' && (
            <div className="space-y-4 text-xs font-mono">
              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-cyan-400 font-semibold uppercase">The Keychain Analogy (Foundations Track)</span>
                <p className="text-slate-300 leading-relaxed font-sans text-xs">
                  To find the 12-bit key on classical hardware, you must try up to <span className="text-amber-400 font-mono">2,048 keys</span> sequentially. Quantum Phase Kickback tests every combination simultaneously in <span className="text-cyan-400 font-mono">exactly 1 single query</span>.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-amber-400 font-semibold uppercase">Heavy-Hex SWAP Penalty (Benchmark Track)</span>
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block">4-Bit Depth</span>
                    <span className="text-cyan-400 font-bold text-sm">11 cycles</span>
                    <span className="text-[10px] text-slate-500 block">7 ECR gates</span>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block">12-Bit Depth</span>
                    <span className="text-amber-400 font-bold text-sm">68 cycles</span>
                    <span className="text-[10px] text-slate-500 block">19 ECR gates (+4 SWAP)</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 pt-1 font-sans">
                  Non-adjacent transmon routing introduces 4 intermediate SWAP operations, dropping calibrated hardware fidelity to <span className="text-amber-400 font-mono">71.4%</span>.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/40 p-2.5 border border-slate-800/60 text-[10px] text-slate-500 font-sans">
                IEEE Paper Reference: Solo Architectural Research by Nomad1331 (<span className="font-mono text-slate-400">IEEE Trans. Quantum Eng.</span>).
              </div>
            </div>
          )}

          {/* Tab 2: Cryogenics & Microwave Hardware (Cryogenics Track / Hardware Track) */}
          {drawerTab === 'cryo' && (
            <div className="space-y-4 text-xs font-mono">
              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-amber-400 font-semibold uppercase">Cryostat Stages (Cryogenics Track)</span>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Room Temp Flange</span>
                    <span className="text-slate-200">300 K</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">First Thermal Shield</span>
                    <span className="text-slate-200">50 K</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Liquid Helium Stage</span>
                    <span className="text-slate-200">4.2 K</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-slate-800/60">
                    <span className="text-slate-400">Still Heat Exchanger</span>
                    <span className="text-slate-200">800 mK</span>
                  </div>
                  <div className="flex justify-between py-0.5 font-bold text-amber-300">
                    <span>Eagle Mixing Chamber</span>
                    <span>14.85 mK</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-emerald-400 font-semibold uppercase">Hardware Calibration (Hardware Track)</span>
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">T1 Relaxation:</span>
                    <span className="text-emerald-400 font-bold">240.2 μs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">T2 Dephasing:</span>
                    <span className="text-emerald-400 font-bold">115.4 μs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Drive Frequency:</span>
                    <span className="text-slate-200 font-bold">4.92 GHz</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Security & Interception (Security Co-Lead's Team) */}
          {drawerTab === 'security' && (
            <div className="space-y-4 text-xs font-mono">
              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-red-400 font-semibold uppercase">Tool 1: Hardware Trojan Scanner</span>
                <p className="text-slate-300 text-[11px] font-sans">
                  Scans silicon microchip bus traces for hidden ring oscillators and malicious leakage gates before fabrication.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-amber-400 font-semibold uppercase">Tool 2: Telecom Stream Cipher Breaker</span>
                <p className="text-slate-300 text-[11px] font-sans">
                  Tests LFSR keystream recurrence. Demonstrates quantum Berlekamp-Massey vulnerability against classical pseudo-random ciphers.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800 space-y-2">
                <span className="text-[10px] text-cyan-400 font-semibold uppercase">Tool 3: Quantum Tamper Shield</span>
                <p className="text-slate-300 text-[11px] font-sans">
                  By the No-Cloning Theorem, any third-party measurement probe Eve attaches to the optical bus collapses the photon wavefunction, instantly triggering a QBER jump to <span className="text-red-400 font-bold">25.0%</span> and alerting Alice & Bob.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
