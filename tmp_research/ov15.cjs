const fs=require('fs');
let e=fs.readFileSync('src/stations/Eavesdropper.ts','utf8');

e=e.replace("  private accrual = 0;","  private eveSince = 0;");
e=e.replace(`    // one interception per photon that crosses the clamp. The crossing rate is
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

`, '');
e=e.replace("    this.accrual = 0;\n    this.sparkLife.fill(0);","    this.sparkLife.fill(0);");
e=e.replace("      this.accrual = 0;\n      if (this.eveActive) this.burst();","      this.eveSince = performance.now();\n      if (this.eveActive) this.burst();");
e=e.replace("      this.clamped = 0;\n      this.accrual = 0;\n    }","      this.clamped = 0;\n      this.eveSince = performance.now();\n    }");

// derive the tally from elapsed intercept time: one photon crosses per 1/(PULSES*SPEED) s
e=e.replace(`  view(): StationView {
    const qber = this.sent ? (this.errors / this.sent) * 100 : 0;`,
`  view(): StationView {
    if (this.eveActive && this.eveSince) {
      const rate = PULSES * SPEED;
      const want = Math.floor(((performance.now() - this.eveSince) / 1000) * rate);
      while (this.sent < want) {
        this.sent += 1;
        this.clamped += 1;
        if (Math.random() < 0.25) this.errors += 1;
      }
    }
    const qber = this.sent ? (this.errors / this.sent) * 100 : 0;`);
fs.writeFileSync('src/stations/Eavesdropper.ts',e);
console.log(e.includes('eveSince')?'ok':'FAIL');
