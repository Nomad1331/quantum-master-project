import { useCallback, useEffect, useRef, useState } from 'react';
import { Engine } from './engine/Engine';
import type { Station, StationView } from './engine/types';
import { BEATS } from './script/beats';
import { createStation } from './stations';
import { Standby } from './stations/Standby';
import {
  ActionBar,
  BeatTicks,
  CueBar,
  Banner,
  Chart,
  CueCard,
  DataPanel,
  Hero,
  Readout,
  Selector,
  TitleBlock,
  Tooltip,
  ViewSwitch,
  TopBar,
} from './shell/Chrome';

export function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const cache = useRef(new Map<string, Station>());
  const standbyRef = useRef<Standby | null>(null);
  const presetsApplied = useRef(new Set<string>());

  const [ready, setReady] = useState(false);
  const [idx, setIdx] = useState(-1);
  const [view, setView] = useState<StationView>({});
  const [cue, setCue] = useState(false);

  // ---------------------------------------------------------------- boot
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const engine = new Engine(host);
    engineRef.current = engine;
    const standby = new Standby(engine);
    standbyRef.current = standby;
    engine.setStation(standby, true);
    engine.start();
    setReady(true);
    return () => {
      engine.dispose();
      engineRef.current = null;
      cache.current.clear();
    };
  }, []);

  const stationFor = useCallback((id: string): Station | null => {
    const got = cache.current.get(id);
    if (got) return got;
    const engine = engineRef.current;
    if (!engine) return null;
    const made = createStation(id, engine);
    if (made) cache.current.set(id, made);
    return made;
  }, []);

  // deep link: #3 or ?beat=3 opens beat 3 directly, so a presenter can rehearse one beat
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('beat');
    const n = Number(q ?? window.location.hash.replace('#', ''));
    if (Number.isInteger(n) && n >= 1 && n <= BEATS.length) setIdx(n - 1);
  }, []);

  useEffect(() => {
    const want = idx < 0 ? '' : `#${idx + 1}`;
    if (window.location.hash !== want) {
      window.history.replaceState(null, '', want || window.location.pathname);
    }
  }, [idx]);

  // ---------------------------------------------------------------- beat switching
  const go = useCallback((next: number) => {
    setIdx((prev) => {
      const clamped = Math.max(-1, Math.min(BEATS.length - 1, next));
      return clamped === prev ? prev : clamped;
    });
  }, []);

  const advance = useCallback(() => {
    setIdx((prev) => (prev >= BEATS.length - 1 ? -1 : prev + 1));
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !ready) return;
    if (idx < 0) {
      if (standbyRef.current) engine.setStation(standbyRef.current);
      document.documentElement.style.setProperty('--accent', 'var(--quantum)');
      return;
    }
    const beat = BEATS[idx];
    const s = stationFor(beat.id);
    if (s) {
      engine.setStation(s);
      setView(s.view());
      // ?do=stage:5,cold lets a presenter (or a screenshot run) skip straight to a state
      const preset = new URLSearchParams(window.location.search).get('do');
      if (preset && !presetsApplied.current.has(beat.id)) {
        presetsApplied.current.add(beat.id);
        for (const a of preset.split(',').filter(Boolean)) s.action?.(a);
      }
    }
    document.documentElement.style.setProperty('--accent', `var(--${beat.accent})`);
  }, [idx, ready, stationFor]);

  // poll the active station for its readouts
  useEffect(() => {
    const t = window.setInterval(() => {
      const s = engineRef.current?.current;
      if (s) setView(s.view());
    }, 110);
    return () => window.clearInterval(t);
  }, []);

  // ---------------------------------------------------------------- keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'Escape') {
        setCue(false);
        return;
      }
      if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'Enter') {
        e.preventDefault();
        advance();
        return;
      }
      if (k === 'ArrowLeft' || k === 'PageUp') {
        e.preventDefault();
        setIdx((p) => Math.max(-1, p - 1));
        return;
      }
      if (k === 'r' || k === 'R') {
        engineRef.current?.resetOrbit();
        engineRef.current?.current?.reset?.();
        return;
      }
      if (k === 'f' || k === 'F') {
        const d = document as Document & { webkitFullscreenElement?: Element };
        if (document.fullscreenElement || d.webkitFullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.().catch(() => {});
        return;
      }
      if (k === 'c' || k === 'C') {
        setCue((v) => !v);
        return;
      }
      const n = Number(k);
      if (Number.isInteger(n) && n >= 1 && n <= BEATS.length) {
        setIdx(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance]);

  const onAction = useCallback((id: string) => {
    engineRef.current?.current?.action?.(id);
  }, []);

  const beat = idx >= 0 ? BEATS[idx] : null;
  const next = idx + 1 < BEATS.length ? BEATS[idx + 1] : null;

  return (
    <div className="bench">
      <TopBar
        beat={beat}
        view={view}
        onFullscreen={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void document.documentElement.requestFullscreen?.().catch(() => {});
        }}
        onCue={() => setCue((v) => !v)}
      />

      <div className="stage-wrap">
        <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />
        <div className="scrim" />

        {beat && (
          <>
            <TitleBlock beat={beat} view={view} />
            <Readout view={view} />
            <DataPanel view={view} />
            <Banner banner={view.banner} />
            <ViewSwitch views={view.views} onPick={onAction} />
            <Chart spec={view.chart} />
            <Tooltip tip={view.tooltip} />
            {view.selector && <Selector spec={view.selector} onPick={onAction} />}
            <ActionBar actions={view.actions ?? []} onAction={onAction} />
            <BeatTicks current={idx} onJump={go} />
          </>
        )}

        {!beat && <Hero onStart={() => go(0)} />}
        {cue && beat && <CueCard beat={beat} onClose={() => setCue(false)} />}
      </div>

      <CueBar beat={beat} next={next} onOpenCue={() => setCue((v) => !v)} />
    </div>
  );
}

export default App;
