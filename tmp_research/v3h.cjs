const fs=require('fs');
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace("  /** a label pinned to the pointer */","  /** a full-width status strip under the top bar */\n  banner?: { text: string; tone?: 'alert' | 'quantum' | 'thermal' };\n  /** a label pinned to the pointer */");
fs.writeFileSync('src/engine/types.ts',t);

let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
c=c.replace("export function Tooltip({ tip }: { tip: TooltipSpec | null | undefined }) {",
`export function Banner({ banner }: { banner: StationView['banner'] }) {
  if (!banner) return null;
  return (
    <div className={'banner ' + (banner.tone ?? 'alert')}>
      <span className="banner-mark" />
      {banner.text}
    </div>
  );
}

export function Tooltip({ tip }: { tip: TooltipSpec | null | undefined }) {`);
fs.writeFileSync('src/shell/Chrome.tsx',c);

let a=fs.readFileSync('src/App.tsx','utf8');
a=a.replace("  Chart,\n  CueCard,","  Banner,\n  Chart,\n  CueCard,");
a=a.replace("            <Chart spec={view.chart} />","            <Banner banner={view.banner} />\n            <Chart spec={view.chart} />");
fs.writeFileSync('src/App.tsx',a);

let s=fs.readFileSync('src/styles.css','utf8');
s += `

/* ------------------------------------------------------------------ banner */

.banner {
  position: absolute;
  left: 50%;
  top: 18px;
  transform: translateX(-50%);
  z-index: 8;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  border: 1px solid currentColor;
  border-radius: 2px;
  font-family: var(--mono);
  font-size: 11.5px;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  white-space: nowrap;
  background: rgba(7, 8, 10, 0.86);
  pointer-events: none;
}

.banner.alert { color: var(--alert); box-shadow: 0 0 26px rgba(255, 49, 89, 0.28); }
.banner.quantum { color: var(--quantum); box-shadow: 0 0 26px rgba(63, 228, 255, 0.24); }
.banner.thermal { color: var(--thermal); box-shadow: 0 0 26px rgba(255, 174, 59, 0.24); }

.banner-mark {
  width: 6px;
  height: 6px;
  display: block;
  background: currentColor;
  border-radius: 50%;
  box-shadow: 0 0 9px currentColor;
  animation: bannerPulse 1.1s ease-in-out infinite;
}

@keyframes bannerPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}
`;
fs.writeFileSync('src/styles.css',s);
console.log('ok');
