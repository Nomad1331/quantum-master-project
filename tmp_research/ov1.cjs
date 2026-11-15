const fs=require('fs');
let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');

// dynamic beat count
c=c.replace("          <b>{beat ? beat.code : '00'}</b> / 09","          <b>{beat ? beat.code : '00'}</b> / {String(BEATS.length).padStart(2, '0')}");

// hero copy
c=c.replace("A working bench for the Bernstein–Vazirani benchmark: nine\n        instruments, ten presenters, one query.","A working bench for the Bernstein–Vazirani benchmark: eight\n        instruments, ten presenters, one query.");

// live data panel component
c=c.replace("export function Hero({ onStart }: { onStart: () => void }) {",
`export function DataPanel({ view }: { view: StationView }) {
  if (!view.panel) return null;
  return (
    <div className="panel">
      <p className="panel-title">{view.panel.title}</p>
      {view.panel.rows.map((r) => (
        <div className="row" key={r.k}>
          <span>{r.k}</span>
          <b className={r.tone === 'hi' ? 'hi' : r.tone === 'alert' ? 'alert' : r.tone === 'dim' ? 'dim' : undefined}>{r.v}</b>
        </div>
      ))}
    </div>
  );
}

export function Hero({ onStart }: { onStart: () => void }) {`);

fs.writeFileSync('src/shell/Chrome.tsx',c);

let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace(`/* stage-local data panel, bottom right above the ticks */
.panel {
  position: absolute;
  right: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 46px);
  z-index: 6;
  width: 268px;
  border-top: 1px solid var(--rule);
  pointer-events: none;
}

.panel .row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  border-bottom: 1px solid var(--rule-soft);
  font-family: var(--mono);
  font-size: var(--fs-micro);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--mute);
}

.panel .row b {
  color: var(--ink);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}`,
`/* stage-local data panel, bottom right above the ticks */
.panel {
  position: absolute;
  right: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 40px);
  z-index: 6;
  width: 330px;
  border-top: 1px solid var(--rule);
  pointer-events: none;
}

.panel-title {
  margin: 8px 0 2px;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: var(--mute-2);
}

.panel .row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px;
  padding: 6px 0;
  border-bottom: 1px solid var(--rule-soft);
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--mute);
}

.panel .row span { white-space: nowrap; }

.panel .row b {
  color: var(--ink);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  text-align: right;
  white-space: nowrap;
}

.panel .row b.hi { color: var(--quantum); }
.panel .row b.alert { color: var(--alert); }
.panel .row b.dim { color: var(--mute); }`);
fs.writeFileSync('src/styles.css',s);
console.log('ok');
