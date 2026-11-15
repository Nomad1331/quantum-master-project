const fs=require('fs');
let e=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');
e=e.replace("  private clamped = 0;","  private clamped = 0;\n  private accrual = 0;");

e=e.replace(`        if (this.eveActive) {
          this.sent += 1;
          this.clamped += 1;
          const wrongBasis = Math.random() < 0.5;
          const flipped = wrongBasis && Math.random() < 0.5;
          p.hit = true;
          if (flipped) this.errors += 1;
        }`,
`        if (this.eveActive) p.hit = true;`);

e=e.replace(`    const alpha = this.sparkGeo.getAttribute('aAlpha') as THREE.BufferAttribute;`,
`    // one interception per photon that crosses the clamp. The crossing rate is
    // PULSES * SPEED per second, so accrue it from dt instead of sampling frame
    // boundaries — the count is then identical at any frame rate.
    if (this.eveActive) {
      this.accrual += dt * PULSES * SPEED;
      while (this.accrual >= 1) {
        this.accrual -= 1;
        this.sent += 1;
        this.clamped += 1;
        const wrongBasis = Math.random() < 0.5;
        const flipped = wrongBasis && Math.random() < 0.5;
        if (flipped) this.errors += 1;
      }
    }

    const alpha = this.sparkGeo.getAttribute('aAlpha') as THREE.BufferAttribute;`);

e=e.replace(`    this.clamped = 0;
    this.sparkLife.fill(0);`,`    this.clamped = 0;
    this.accrual = 0;
    this.sparkLife.fill(0);`);

e=e.replace(`      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
      if (this.eveActive) this.burst();`,`      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
      this.accrual = 0;
      if (this.eveActive) this.burst();`);

e=e.replace(`    if (id === 'clear') {
      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
    }`,`    if (id === 'clear') {
      this.sent = 0;
      this.errors = 0;
      this.clamped = 0;
      this.accrual = 0;
    }`);
fs.writeFileSync('src/stations/Eavesdropper.ts',e);
console.log(e.includes('accrual')?'ok':'FAIL');
