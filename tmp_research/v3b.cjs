const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');

// charts: both series, always
c=c.replace(`      chart: {
        title: 'Ground-truth fidelity',
        caption: '1,024 shots per tier \u00b7 measured',
        min: 55,
        max: 100,
        points: TIERS.map((x) => ({ label: String(x.n), value: this.mode === 'ideal' ? 100 : x.fid })),
        active: Math.max(0, TIERS.findIndex((x) => x.n === this.tier)),
      },`,
`      chart: {
        title: 'Ground-truth fidelity',
        caption: '1,024 shots per tier',
        min: 50,
        max: 100,
        labels: TIERS.map((x) => `${x.n}q`),
        measured: TIERS.map((x) => x.fid),
        ideal: TIERS.map(() => 100),
        active: Math.max(0, TIERS.findIndex((x) => x.n === this.tier)),
        activeSeries: this.mode === 'ideal' ? 'ideal' : 'measured',
      },`);

// tether bug: drawRange counts vertices, so the writes must be compact
c=c.replace(`      if (o > 0.03) {
        const j = i * 6;
        this.tetherPos[j] = p.x;
        this.tetherPos[j + 1] = p.y;
        this.tetherPos[j + 2] = p.z;
        this.tetherPos[j + 3] = p.x;
        this.tetherPos[j + 4] = p.y + o * (0.9 + (i % 7) * 0.16);
        this.tetherPos[j + 5] = p.z + o * 0.18;
        draw += 2;
      }`,
`      if (o > 0.02) {
        // packed from the front of the buffer: drawRange is a vertex count, so
        // writing at i*6 left every dot above the cut invisible
        const j = draw * 3;
        this.tetherPos[j] = p.x;
        this.tetherPos[j + 1] = p.y;
        this.tetherPos[j + 2] = p.z;
        this.tetherPos[j + 3] = p.x;
        this.tetherPos[j + 4] = p.y + o * (0.9 + (i % 7) * 0.16);
        this.tetherPos[j + 5] = p.z + o * 0.18;
        draw += 2;
      }`);
fs.writeFileSync('src/stations/Cliff.ts',c);
console.log('cliff ok');
