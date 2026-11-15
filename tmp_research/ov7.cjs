const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// tighter lattice
a=a.replace("    const cell = Math.max(0.085, 0.14 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.5;",
            "    const cell = Math.max(0.08, 0.125 * Math.pow(4096 / n, 0.16));\n    const gap = cell / 0.72;");

// camera further out
a=a.replace("pos: [0.2, 2.5, 10.4],","pos: [0.2, 2.3, 11.9],");
a=a.replace("look: [0, 0.35, 0],","look: [0, 0.25, 0],");

// labels below the volumes, not above them
a=a.replace(`    const topY = (dims[1] * gap) / 2 + 0.4;
    const ll = textSprite('CLASSICAL \u00b7 N QUERIES', { color: '#ffb347', worldHeight: 0.2 });
    ll.position.set(-spanX, topY, 0);
    this.group.add(ll);
    const lr = textSprite('QUANTUM \u00b7 1 QUERY', { color: '#46e6ff', worldHeight: 0.2 });
    lr.position.set(spanX, topY, 0);`,
`    const topY = -(dims[1] * gap) / 2 - 0.34;
    const ll = textSprite('CLASSICAL \u00b7 N QUERIES', { color: '#ffb347', worldHeight: 0.19 });
    ll.position.set(-spanX, topY, 0);
    this.group.add(ll);
    const lr = textSprite('QUANTUM \u00b7 1 QUERY', { color: '#46e6ff', worldHeight: 0.19 });
    lr.position.set(spanX, topY, 0);`);

// dust: far smaller points
a=a.replace("            gl_PointSize = (2.0 + 3.0 * aAlpha) * (110.0 / max(1.0, -mv.z));",
            "            gl_PointSize = (0.7 + 1.3 * aAlpha) * (52.0 / max(1.0, -mv.z));");
a=a.replace("    for (let k = 0; k < 40; k++) {","    for (let k = 0; k < 26; k++) {");

// sweep the laser across the actual volume width
a=a.replace(`      const stepLen = lane.speed;
      const step = Math.min(lane.total, Math.floor(lane.t / stepLen));
      const front = -1 - ((lane.t % stepLen) / stepLen) * 2;
      const spanXw = lane.dims[0] * lane.gap;
      void spanXw;

      // laser plane
      const g = lane.gate;
      g.visible = true;
      g.scale.set(lane.dims[2] * lane.gap * 1.3, lane.dims[1] * lane.gap * 1.3, 1);
      g.position.set(lane.x + front, 0, 0);
      g.rotation.set(0, Math.PI / 2, 0);`,
`      const stepLen = lane.speed;
      const step = Math.min(lane.total, Math.floor(lane.t / stepLen));
      const half = (lane.dims[0] * lane.gap) / 2;
      const frac = (lane.t % stepLen) / stepLen;
      const sweepX = lane.x + half * (1 - 2 * frac);

      // laser plane
      const g = lane.gate;
      g.visible = true;
      g.scale.set(lane.dims[2] * lane.gap * 1.5, lane.dims[1] * lane.gap * 1.5, 1);
      g.position.set(sweepX, 0, 0);
      g.rotation.set(0, Math.PI / 2, 0);`);

// keep the quantum sheet sweeping once across the volume
a=a.replace(`      if (lane.phase === 1) {
        // the sheet sweeps the volume once; the collapse is a single flash
        const k = Math.min(1, lane.t / 0.62);`,
`      if (lane.phase === 1) {
        // the sheet sweeps the volume once; the collapse is a single flash
        const k = Math.min(1, lane.t / 0.62);
        g.position.set(lane.x + half * (1 - 2 * Math.min(1, lane.t / 0.62)), 0, 0);`);

// short caption so it cannot collide with the 3D label
a=a.replace("caption: `query \u00b7 secret ${bin(this.secret)}`","caption: `1 query \u00b7 ${bin(this.secret)}`");
fs.writeFileSync('src/stations/AnswerSpace.ts',a);

// chandelier: quieter boil-off, camera framed for the whole stack
let c=fs.readFileSync('src/stations/chandelier.ts','utf8');
c=c.replace("          gl_PointSize = (0.8 + 2.2 * uHeat) * (86.0 / max(1.0, -mv.z));",
            "          gl_PointSize = (0.5 + 1.0 * uHeat) * (52.0 / max(1.0, -mv.z));");
c=c.replace("          vA = (0.02 + 0.42 * uHeat) * (0.3 + 0.7 * aSeed);",
            "          vA = (0.015 + 0.20 * uHeat) * (0.3 + 0.7 * aSeed);");
c=c.replace("  const N = 900;","  const N = 620;");
fs.writeFileSync('src/stations/chandelier.ts',c);

let cy=fs.readFileSync('src/stations/Cryostat.ts','utf8');
cy=cy.replace("pos: [0, 1.3, 18.6],","pos: [0, 1.7, 19.8],");
cy=cy.replace("look: [0, 0.62, 0],","look: [0, 0.30, 0],");
fs.writeFileSync('src/stations/Cryostat.ts',cy);

let st=fs.readFileSync('src/stations/Standby.ts','utf8');
st=st.replace("pos: [1.0, 1.0, 19.6],","pos: [1.0, 1.5, 20.4],");
st=st.replace("look: [0, 0.3, 0],","look: [0, 0.1, 0],");
fs.writeFileSync('src/stations/Standby.ts',st);
console.log('ok');
