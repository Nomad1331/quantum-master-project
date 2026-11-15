const fs=require('fs');
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace(`export interface StationView {`,
`export interface ChartSpec {
  title: string;
  caption: string;
  min: number;
  max: number;
  points: { label: string; value: number }[];
  active: number;
}

export interface TooltipSpec {
  text: string;
  /** client coordinates, so the label sits on the pointer */
  x: number;
  y: number;
}

export interface StationView {`);
t=t.replace(`  note?: string;
  actions?: ActionSpec[];`,
`  note?: string;
  /** a benchmark curve, bottom right */
  chart?: ChartSpec;
  /** a label pinned to the pointer */
  tooltip?: TooltipSpec | null;
  actions?: ActionSpec[];`);
fs.writeFileSync('src/engine/types.ts',t);

let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
c=c.replace("import type { ActionSpec, SelectorSpec, StationView } from '../engine/types';",
            "import type { ActionSpec, ChartSpec, SelectorSpec, StationView, TooltipSpec } from '../engine/types';");
c=c.replace("export function Hero({ onStart }: { onStart: () => void }) {",
`export function Tooltip({ tip }: { tip: TooltipSpec | null | undefined }) {
  if (!tip) return null;
  return (
    <div className="tooltip" style={{ left: tip.x, top: tip.y }}>
      {tip.text}
    </div>
  );
}

export function Chart({ spec }: { spec: ChartSpec | undefined }) {
  if (!spec) return null;
  const W = 268;
  const H = 92;
  const pad = 10;
  const n = spec.points.length;
  const x = (i: number) => pad + (i * (W - pad * 2)) / Math.max(1, n - 1);
  const y = (v: number) =>
    H - pad - ((v - spec.min) / Math.max(1, spec.max - spec.min)) * (H - pad * 2);
  const path = spec.points.map((p, i) => \`\${i ? 'L' : 'M'}\${x(i).toFixed(1)},\${y(p.value).toFixed(1)}\`).join(' ');
  const a = spec.points[spec.active] ?? spec.points[n - 1];
  return (
    <div className="chart">
      <p className="chart-title">{spec.title}</p>
      <svg width={W} height={H} viewBox={\`0 0 \${W} \${H}\`} role="img" aria-label={spec.title}>
        <line x1={pad} y1={y(spec.max)} x2={W - pad} y2={y(spec.max)} className="chart-axis" />
        <line x1={pad} y1={y(spec.min)} x2={W - pad} y2={y(spec.min)} className="chart-axis" />
        <path d={path} className="chart-line" />
        {spec.points.map((p, i) => (
          <circle
            key={p.label}
            cx={x(i)}
            cy={y(p.value)}
            r={i === spec.active ? 4.2 : 2.4}
            className={i === spec.active ? 'chart-dot active' : 'chart-dot'}
          />
        ))}
        <line
          x1={x(spec.active)}
          y1={y(a.value)}
          x2={x(spec.active)}
          y2={H - pad}
          className="chart-drop"
        />
        <text x={x(spec.active)} y={y(a.value) - 8} className="chart-value" textAnchor="middle">
          {a.value.toFixed(1)}%
        </text>
      </svg>
      <p className="chart-caption">{spec.caption}</p>
    </div>
  );
}

export function Hero({ onStart }: { onStart: () => void }) {`);
fs.writeFileSync('src/shell/Chrome.tsx',c);

let s=fs.readFileSync('src/styles.css','utf8');
s += `

/* ------------------------------------------------------------------ tooltip */

.tooltip {
  position: absolute;
  z-index: 20;
  transform: translate(-50%, -160%);
  pointer-events: none;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.14em;
  color: #eaf6ff;
  background: rgba(6, 10, 14, 0.92);
  border: 1px solid rgba(120, 235, 255, 0.45);
  border-radius: 2px;
  padding: 5px 9px;
  white-space: nowrap;
  box-shadow: 0 0 22px rgba(63, 228, 255, 0.22);
}

/* ------------------------------------------------------------------ chart */

.chart {
  position: absolute;
  right: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 40px);
  z-index: 6;
  width: 268px;
  pointer-events: none;
  border-top: 1px solid var(--rule);
  padding-top: 8px;
}

.chart-title {
  margin: 0 0 4px;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mute-2);
}

.chart-caption {
  margin: 2px 0 0;
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--mute-2);
}

.chart-axis { stroke: rgba(255, 255, 255, 0.1); stroke-width: 1; }
.chart-line { fill: none; stroke: var(--alert); stroke-width: 1.4; opacity: 0.75; }
.chart-dot { fill: #ff3159; opacity: 0.55; transition: r 160ms ease; }
.chart-dot.active { fill: #ffffff; opacity: 1; }
.chart-drop { stroke: rgba(255, 255, 255, 0.28); stroke-width: 1; stroke-dasharray: 2 3; }
.chart-value {
  fill: #ffffff;
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.05em;
}
`;
fs.writeFileSync('src/styles.css',s);

let a=fs.readFileSync('src/App.tsx','utf8');
a=a.replace("  CueCard,\n  DataPanel,","  Chart,\n  CueCard,\n  DataPanel,");
a=a.replace("  TitleBlock,\n  TopBar,","  TitleBlock,\n  Tooltip,\n  TopBar,");
a=a.replace("            <DataPanel view={view} />","            <DataPanel view={view} />\n            <Chart spec={view.chart} />\n            <Tooltip tip={view.tooltip} />");
fs.writeFileSync('src/App.tsx',a);
console.log('ok');
