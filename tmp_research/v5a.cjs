const fs=require('fs');

// ---- engine: re-apply the current station's framing
let e=fs.readFileSync('src/engine/Engine.ts','utf8');
e=e.replace("  resetOrbit() {",
`  /** re-read the active station's framing, e.g. after it switches to a close-up */
  refocus() {
    const s = this.station;
    if (!s) return;
    const c = s.cam;
    this.tgtPos.set(c.pos[0], c.pos[1], c.pos[2]);
    this.tgtLook.set(c.look[0], c.look[1], c.look[2]);
    this.tgtFov = c.fov;
    this.tgtBias = c.bias;
    this.resetOrbit();
    this.transition = 0;
  }

  resetOrbit() {`);
fs.writeFileSync('src/engine/Engine.ts',e);

// ---- types: a camera switch
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace("  /** the chip inset readout, drawn as HUD rather than floating in the scene */",
`  /** camera presets inside one station */
  views?: { id: string; label: string; active: boolean }[];
  /** the chip inset readout, drawn as HUD rather than floating in the scene */`);
fs.writeFileSync('src/engine/types.ts',t);

// ---- chrome: the switch
let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
c=c.replace("export function BeatTicks(",
`export function ViewSwitch({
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

export function BeatTicks(`);
fs.writeFileSync('src/shell/Chrome.tsx',c);

let a=fs.readFileSync('src/App.tsx','utf8');
a=a.replace("  TitleBlock,\n  Tooltip,","  TitleBlock,\n  Tooltip,\n  ViewSwitch,");
a=a.replace("            <Banner banner={view.banner} />","            <Banner banner={view.banner} />\n            <ViewSwitch views={view.views} onPick={onAction} />");
fs.writeFileSync('src/App.tsx',a);

let s=fs.readFileSync('src/styles.css','utf8');
s += `

/* ------------------------------------------------------------------ camera switch */

.viewswitch {
  position: absolute;
  left: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 118px);
  z-index: 7;
  display: flex;
  align-items: center;
  gap: 7px;
}

.viewswitch-label {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mute-2);
  margin-right: 3px;
}

.viewbtn {
  appearance: none;
  border: 1px solid var(--rule);
  background: rgba(10, 12, 16, 0.7);
  color: var(--mute);
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  padding: 5px 11px;
  border-radius: 2px;
  cursor: pointer;
  transition: background 130ms ease, color 130ms ease, border-color 130ms ease;
}

.viewbtn:hover { color: var(--ink); border-color: rgba(255, 255, 255, 0.28); }
.viewbtn.active {
  color: var(--ink);
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 18%, transparent);
}
`;
fs.writeFileSync('src/styles.css',s);

// ---- coin to the left of the globe
let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');
o=o.replace("this.coin.position.set(3.45, -0.5, 0.5);","this.coin.position.set(-3.45, -0.5, 0.5);");
fs.writeFileSync('src/stations/OneQubit.ts',o);
console.log('ok');
