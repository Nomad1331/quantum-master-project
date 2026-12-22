import type { ActionSpec, ChartSpec, SelectorSpec, StationView, TooltipSpec } from '../engine/types';
import type { Beat } from '../script/beats';
import { BEATS, ROSTER } from '../script/beats';

function IconFull() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M1 5V1h4M13 5V1H9M1 9v4h4M13 9v4H9" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function TopBar({
  view,
  beat,
  onFullscreen,
  onCue,
}: {
  view: StationView;
  beat: Beat | null;
  onFullscreen: () => void;
  onCue: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <b>BENCH 127</b>
        <span>Quantum Lab · Applied Physics</span>
      </div>
      <div className="topbar-mid">
        <span className={beat ? 'dot' : 'dot off'} />
        <span>IBM Eagle r3 · 127 qubits · calibration 2025</span>
        {view.status && <span style={{ color: 'var(--ink-dim)' }}>· {view.status}</span>}
      </div>
      <div className="topbar-right">
        <span className="counter">
          <b>{beat ? beat.code : '00'}</b> / {String(BEATS.length).padStart(2, '0')}
        </span>
        <button type="button" className="btn" onClick={onCue} aria-pressed={false}>
          Cue <span className="kbd">C</span>
        </button>
        <button
          type="button"
          className="btn"
          onClick={onFullscreen}
          aria-label="Enter fullscreen"
        >
          <IconFull /> <span className="kbd">F</span>
        </button>
      </div>
    </header>
  );
}

export function TitleBlock({ beat, view }: { beat: Beat; view: StationView }) {
  return (
    <div className="titleblock">
      <p className="eyebrow">
        <i style={{ background: `var(--${beat.accent})` }} />
        {beat.eyebrow}
      </p>
      <h1>{beat.title}</h1>
      <p className="lead">{beat.lead}</p>
      {view.metrics && view.metrics.length > 0 && (
        <dl className="metrics">
          {view.metrics.map((m) => (
            <div className="metric" key={m.label}>
              <dt>{m.label}</dt>
              <dd className={m.tone === 'hi' ? 'hi' : m.tone === 'dim' ? 'dim' : undefined}>{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {view.core && (
        <div className={'core ' + view.core.tone}>
          <p className="core-title">{view.core.title}</p>
          <div className="core-body">
            <svg width="54" height="46" viewBox="0 0 54 46" aria-hidden="true">
              <rect x="9" y="10" width="15" height="26" rx="1" className="core-pad" />
              <rect x="30" y="10" width="15" height="26" rx="1" className="core-pad" />
              <rect x="24" y="18" width="6" height="10" className="core-junction" />
              {view.core.halo && <ellipse cx="27" cy="23" rx="24" ry="14" className="core-halo" />}
            </svg>
            <div>
              <div className="core-state">{view.core.state}</div>
              <div className="core-sub">{view.core.sub}</div>
            </div>
          </div>
        </div>
      )}
      {!view.core && view.note && <p className="note">{view.note}</p>}
    </div>
  );
}

export function ActionBar({
  actions,
  onAction,
}: {
  actions: ActionSpec[];
  onAction: (id: string) => void;
}) {
  if (!actions.length) return null;
  return (
    <div className="actionbar">
      {actions.map((a, i) => (
        <span className="cluster" key={a.id}>
          {i > 0 && a.kind !== 'primary' && actions[i - 1]?.kind === 'primary' ? <span className="sep" /> : null}
          <button
            type="button"
            className={
              'btn' +
              (a.kind === 'primary' ? ' btn--primary' : a.kind === 'danger' ? ' btn--danger' : '')
            }
            onClick={() => onAction(a.id)}
            aria-pressed={a.pressed ? true : undefined}
            disabled={a.disabled}
          >
            {a.label}
            {a.kbd && <span className="kbd">{a.kbd}</span>}
          </button>
        </span>
      ))}
    </div>
  );
}

export function ViewSwitch({
  views,
  onPick,
}: {
  views: StationView['views'];
  onPick: (id: string) => void;
}) {
  if (!views || !views.length) return null;
  return (
    <div className="viewswitch">
      <span className="viewswitch-label">Camera</span>
      {views.map((v) => (
        <button
          type="button"
          key={v.id}
          className={'viewbtn' + (v.active ? ' active' : '')}
          onClick={() => onPick(v.id)}
          aria-pressed={v.active}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}

export function BeatTicks({ current, onJump }: { current: number; onJump: (i: number) => void }) {
  return (
    <nav className="beatticks" aria-label="Beats">
      {BEATS.map((b, i) => (
        <button
          type="button"
          key={b.id}
          className={'tick' + (i === current ? ' active' : i < current ? ' done' : '')}
          onClick={() => onJump(i)}
          aria-current={i === current ? 'step' : undefined}
          title={b.name}
        >
          <i />
          {b.code}
        </button>
      ))}
    </nav>
  );
}

export function CueBar({
  beat,
  next,
  onOpenCue,
}: {
  beat: Beat | null;
  next: Beat | null;
  onOpenCue: () => void;
}) {
  return (
    <footer className="cuebar">
      <span className="line">
        {beat ? (
          <>
            <b>{beat.presenter}</b> · {beat.cue}
          </>
        ) : (
          <>
            <b>Standby</b> · the bench is warm. Press space to open the talk.
          </>
        )}
      </span>
      <button type="button" className="btn" onClick={onOpenCue} style={{ height: 24, padding: '0 8px' }}>
        cue
      </button>
      <span className="next">
        {next ? (
          <>
            next <b>{next.code}</b> {next.name} <span className="kbd">Space</span>
          </>
        ) : (
          <>
            end <span className="kbd">Space</span>
          </>
        )}
      </span>
    </footer>
  );
}

export function CueCard({ beat, onClose }: { beat: Beat; onClose: () => void }) {
  return (
    <aside className="cuecard">
      <h3>Cue card · {beat.code}</h3>
      <p>{beat.cue}</p>
      <p style={{ marginTop: 10, color: 'var(--mute)' }}>
        Press the control before you finish the sentence — the screen is the punchline, not the slide.
      </p>
      <div className="who">{beat.presenter}</div>
      <button
        type="button"
        className="btn"
        onClick={onClose}
        style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
      >
        Close
      </button>
    </aside>
  );
}

export function Readout({ view }: { view: StationView }) {
  if (!view.big) return null;
  const tone = view.big.tone ? ` ${view.big.tone}` : '';
  return (
    <div className={'readout' + tone}>
      <div className="big">{view.big.value}</div>
      <div className="cap">{view.big.caption}</div>
    </div>
  );
}

export function Selector({
  spec,
  onPick,
}: {
  spec: SelectorSpec;
  onPick: (id: string) => void;
}) {
  return (
    <div className="selector">
      <p className="selector-label">{spec.label}</p>
      <div className="selector-items">
        {spec.items.map((it) => (
          <button
            type="button"
            key={it.id}
            className={'seg' + (it.active ? ' active' : '')}
            onClick={() => onPick(it.id)}
            aria-pressed={it.active}
          >
            <span className="seg-label">{it.label}</span>
            {it.sub && <span className="seg-sub">{it.sub}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DataPanel({ view }: { view: StationView }) {
  if (!view.panel) return null;
  return (
    <div className="panel">
      <p className="panel-title">{view.panel.title}</p>
      {view.panel.rows.map((r) =>
        r.wide ? (
          <div className="row wide" key={r.k}>
            <span>{r.k}</span>
            <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : undefined}>{r.v}</b>
          </div>
        ) : (
          <div className="row" key={r.k}>
            <span>{r.k}</span>
            <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : r.tone === 'dim' ? 'dim' : undefined}>{r.v}</b>
          </div>
        ),
      )}
    </div>
  );
}

export function Banner({ banner }: { banner: StationView['banner'] }) {
  if (!banner) return null;
  return (
    <div className={'banner ' + (banner.tone ?? 'alert')}>
      <span className="banner-mark" />
      {banner.text}
    </div>
  );
}

export function Tooltip({ tip }: { tip: TooltipSpec | null | undefined }) {
  if (!tip) return null;
  return (
    <div className="tooltip" style={{ left: tip.x, top: tip.y }}>
      {tip.text}
    </div>
  );
}

export function Chart({ spec }: { spec: ChartSpec | undefined }) {
  if (!spec) return null;
  const W = 320;
  const H = 118;
  const padL = 30;
  const padR = 12;
  const padT = 14;
  const padB = 22;
  const n = spec.measured.length;
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, n - 1);
  const y = (v: number) => H - padB - ((v - spec.min) / Math.max(1, spec.max - spec.min)) * (H - padT - padB);
  const path = (vals: number[]) =>
    vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const series = spec.activeSeries === 'ideal' ? spec.ideal : spec.measured;
  const mv = series[spec.active] ?? series[n - 1];
  return (
    <div className="chart">
      <p className="chart-title">{spec.title}</p>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title}>
        {[0, 0.5, 1].map((f) => {
          const v = spec.min + (spec.max - spec.min) * f;
          return (
            <g key={f}>
              <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} className="chart-grid" />
              <text x={padL - 6} y={y(v) + 3.5} className="chart-tick" textAnchor="end">
                {v.toFixed(0)}
              </text>
            </g>
          );
        })}
        <path d={path(spec.ideal)} className={'chart-line ideal' + (spec.activeSeries === 'ideal' ? ' on' : '')} />
        <path d={path(spec.measured)} className={'chart-line real' + (spec.activeSeries === 'measured' ? ' on' : '')} />
        {spec.labels.map((lb, i) => (
          <text key={lb} x={x(i)} y={H - 7} className="chart-tick" textAnchor="middle">
            {lb}
          </text>
        ))}
        <circle cx={x(0)} cy={y(spec.ideal[0])} r={3} className="chart-dot ideal" />
        {spec.measured.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={2.6} className="chart-dot real" />
        ))}
        {/* the marker slides because it is moved by a transform, not by cx/cy */}
        <g
          style={{
            transform: `translate(${x(spec.active)}px, ${y(mv)}px)`,
            transition: 'transform 620ms cubic-bezier(0.22, 0.61, 0.36, 1)',
          }}
        >
          <circle r={5.4} className="chart-marker" />
          <circle r={2.4} className="chart-marker-core" />
        </g>
      </svg>
      <div className="chart-legend">
        <span className={spec.activeSeries === 'ideal' ? 'on ideal' : 'ideal'}>
          <i /> simulator 100%
        </span>
        <span className={spec.activeSeries === 'measured' ? 'on real' : 'real'}>
          <i /> measured
        </span>
      </div>
      <p className="chart-caption">{spec.caption}</p>
    </div>
  );
}

export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <div
      className="hero"
      role="button"
      tabIndex={0}
      onClick={onStart}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onStart();
      }}
    >
      <p className="eyebrow">
        <i />
        Physical benchmark · IBM Eagle 127Q · Quantum Lab
      </p>
      <h1>Quantum speedup meets real hardware</h1>
      <p className="sub">
        A working bench for the Bernstein–Vazirani benchmark: eight instruments, ten presenters, one
        query. Every number traces back to our own Qiskit work, and each one says on screen when it
        is a model rather than a run.
      </p>
      <div className="row">
        <span className="start">Click anywhere, or press space</span>
      </div>
      <div className="row" style={{ marginTop: 34 }}>
        {ROSTER.map((r) => (
          <div className="roster" key={r.team}>
            <span>
              {r.team}
              <b>{r.names}</b>
            </span>
          </div>
        ))}
      </div>
      <p className="credit" style={{ position: 'static', marginTop: 22 }}>
        Dilution refrigerator model: “3D Printable Dilution Fridge” by Onri Jay Benally (OJB-Quantum), CC BY
        4.0 · decimated for the web. Everything else is procedural.
      </p>
    </div>
  );
}
