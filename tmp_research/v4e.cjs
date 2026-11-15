const fs=require('fs');
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace("  /** a full-width status strip under the top bar */",
`  /** the chip inset readout, drawn as HUD rather than floating in the scene */
  core?: {
    title: string;
    state: string;
    sub: string;
    tone: 'quantum' | 'alert' | 'thermal' | 'dim';
    halo: boolean;
  };
  /** a full-width status strip under the top bar */`);
fs.writeFileSync('src/engine/types.ts',t);

let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
c=c.replace("      {view.note && <p className=\"note\">{view.note}</p>}",
`      {view.core && (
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
      {!view.core && view.note && <p className="note">{view.note}</p>}`);
fs.writeFileSync('src/shell/Chrome.tsx',c);

let s=fs.readFileSync('src/styles.css','utf8');
s += `

/* ------------------------------------------------------------------ chip inset */

.core {
  margin-top: 12px;
  border: 1px solid var(--rule);
  border-radius: 2px;
  padding: 10px 12px 11px;
  background: rgba(12, 15, 20, 0.75);
  pointer-events: none;
}

.core-title {
  margin: 0 0 9px;
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--mute-2);
}

.core-body { display: flex; align-items: center; gap: 12px; }

.core-pad { fill: #ffcf85; opacity: 0.85; }
.core-junction { fill: #ffffff; opacity: 0.9; }
.core-halo {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  opacity: 0.55;
  transform-origin: 27px 23px;
  animation: coreRing 1.6s ease-in-out infinite;
}

@keyframes coreRing {
  0%, 100% { transform: scale(0.92); opacity: 0.28; }
  50% { transform: scale(1.06); opacity: 0.7; }
}

.core-state {
  font-family: var(--mono);
  font-size: 26px;
  line-height: 1;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.core-sub {
  margin-top: 5px;
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--mute);
}

.core.quantum .core-state { color: var(--quantum); }
.core.alert .core-state { color: var(--alert); }
.core.thermal .core-state { color: var(--thermal); }
.core.dim .core-state { color: var(--mute); }
.core.quantum { color: var(--quantum); }
.core.alert { color: var(--alert); }
.core.thermal { color: var(--thermal); }
.core.dim { color: #3d4552; }
.core.dim .core-pad { opacity: 0.3; }
`;
fs.writeFileSync('src/styles.css',s);
console.log('ok');
