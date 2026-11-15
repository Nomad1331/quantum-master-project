const fs=require('fs');

// ---- chart spec: two series, always visible
let t=fs.readFileSync('src/engine/types.ts','utf8');
t=t.replace(`export interface ChartSpec {
  title: string;
  caption: string;
  min: number;
  max: number;
  points: { label: string; value: number }[];
  active: number;
}`,
`export interface ChartSpec {
  title: string;
  caption: string;
  min: number;
  max: number;
  labels: string[];
  /** the measured path and the ideal one are always both on screen */
  measured: number[];
  ideal: number[];
  active: number;
  activeSeries: 'measured' | 'ideal';
}`);
fs.writeFileSync('src/engine/types.ts',t);

// ---- chart component: bigger, two series, marker slides
let c=fs.readFileSync('src/shell/Chrome.tsx','utf8');
const start=c.indexOf('export function Chart(');
const end=c.indexOf('export function Hero(');
const next=`export function Chart({ spec }: { spec: ChartSpec | undefined }) {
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
    vals.map((v, i) => \`\${i ? 'L' : 'M'}\${x(i).toFixed(1)},\${y(v).toFixed(1)}\`).join(' ');
  const series = spec.activeSeries === 'ideal' ? spec.ideal : spec.measured;
  const mv = series[spec.active] ?? series[n - 1];
  return (
    <div className="chart">
      <p className="chart-title">{spec.title}</p>
      <svg width={W} height={H} viewBox={\`0 0 \${W} \${H}\`} role="img" aria-label={spec.title}>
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
            transform: \`translate(\${x(spec.active)}px, \${y(mv)}px)\`,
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

`;
c = c.slice(0,start) + next + c.slice(end);
fs.writeFileSync('src/shell/Chrome.tsx',c);

// ---- styles
let s=fs.readFileSync('src/styles.css','utf8');
s=s.replace(`.chart {
  position: absolute;
  right: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 40px);
  z-index: 6;
  width: 268px;
  pointer-events: none;
  border-top: 1px solid var(--rule);
  padding-top: 8px;
}`,
`.chart {
  position: absolute;
  right: var(--gutter);
  bottom: calc(clamp(18px, 2.6vh, 30px) + 40px);
  z-index: 6;
  width: 320px;
  pointer-events: none;
  border-top: 1px solid var(--rule);
  padding-top: 9px;
  background: linear-gradient(180deg, rgba(7, 8, 10, 0) 0%, rgba(7, 8, 10, 0.55) 100%);
}`);
s=s.replace(`.chart-axis { stroke: rgba(255, 255, 255, 0.1); stroke-width: 1; }
.chart-line { fill: none; stroke: var(--alert); stroke-width: 1.4; opacity: 0.75; }
.chart-dot { fill: #ff3159; opacity: 0.55; transition: r 160ms ease; }
.chart-dot.active { fill: #ffffff; opacity: 1; }
.chart-drop { stroke: rgba(255, 255, 255, 0.28); stroke-width: 1; stroke-dasharray: 2 3; }
.chart-value {
  fill: #ffffff;
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.05em;
}`,
`.chart-grid { stroke: rgba(255, 255, 255, 0.07); stroke-width: 1; }
.chart-tick {
  fill: #6f7a89;
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.06em;
}
.chart-line { fill: none; stroke-width: 1.6; }
.chart-line.ideal { stroke: #3fe4ff; opacity: 0.22; }
.chart-line.ideal.on { opacity: 0.95; }
.chart-line.real { stroke: var(--alert); opacity: 0.24; }
.chart-line.real.on { opacity: 0.95; }
.chart-dot { opacity: 0.4; }
.chart-dot.ideal { fill: #3fe4ff; }
.chart-dot.real { fill: var(--alert); }
.chart-marker { fill: none; stroke: #ffffff; stroke-width: 1.6; }
.chart-marker-core { fill: #ffffff; }

.chart-legend {
  display: flex;
  gap: 14px;
  margin-top: 3px;
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--mute-2);
}

.chart-legend span { display: flex; align-items: center; gap: 5px; }
.chart-legend i { width: 12px; height: 2px; display: block; background: currentColor; opacity: 0.4; }
.chart-legend .on { color: var(--ink); }
.chart-legend .on i { opacity: 1; }
.chart-legend .ideal i { background: #3fe4ff; }
.chart-legend .real i { background: var(--alert); }`);
fs.writeFileSync('src/styles.css',s);
console.log('chart ok');
