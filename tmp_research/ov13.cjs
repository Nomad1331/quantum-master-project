const fs=require('fs');
let e=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');

// sparks: projector-sized, not screen-filling
e=e.replace("            gl_PointSize = (2.0 + 4.0 * aAlpha) * (110.0 / max(1.0, -mv.z));",
            "            gl_PointSize = (0.7 + 1.5 * aAlpha) * (42.0 / max(1.0, -mv.z));");

// count one interception per full lap: frame-rate independent, and every lap
// crosses the midpoint exactly once
e=e.replace(`      if (p.t >= 1) {
        p.t -= 1;
        p.basis = Math.random() < 0.5 ? 0 : 1;
        p.hit = false;
      }
      if (this.eveActive && before < 0.5 && p.t >= 0.5) {
        this.sent += 1;
        const wrongBasis = Math.random() < 0.5;
        const flipped = wrongBasis && Math.random() < 0.5;
        this.clamped += 1;
        p.hit = true;
        if (flipped) this.errors += 1;
      }`,
`      if (p.t >= 1) {
        p.t -= 1;
        p.basis = Math.random() < 0.5 ? 0 : 1;
        p.hit = false;
        if (this.eveActive) {
          this.sent += 1;
          this.clamped += 1;
          const wrongBasis = Math.random() < 0.5;
          const flipped = wrongBasis && Math.random() < 0.5;
          p.hit = true;
          if (flipped) this.errors += 1;
        }
      }
      void before;`);
fs.writeFileSync('src/stations/Eavesdropper.ts',e);
console.log('ok');
