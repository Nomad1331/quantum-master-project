const fs=require('fs');
// cold snaps when a stage is picked directly, so the machine matches the label at once
let ch=fs.readFileSync('src/stations/chandelier.ts','utf8');
ch=ch.replace("  setCold(cold: number): void;","  setCold(cold: number, instant?: boolean): void;");
ch=ch.replace(`  const setCold = (v: number) => {
    target = Math.min(1, Math.max(0, v));
  };`,
`  const setCold = (v: number, instant = false) => {
    target = Math.min(1, Math.max(0, v));
    if (instant) cold = target;
  };`);
fs.writeFileSync('src/stations/chandelier.ts',ch);

let c=fs.readFileSync('src/stations/Cryostat.ts','utf8');
c=c.replace("  private apply() {\n    this.chandelier.setCold(this.cold);\n  }",
            "  private apply(instant = true) {\n    this.chandelier.setCold(this.cold, instant);\n  }");
c=c.replace("      this.pumping += dt * 0.62;","      this.pumping += dt * 0.62;");
c=c.replace("      this.stage = Math.min(STAGES.length - 1, Math.floor(eased * STAGES.length));\n      this.apply();","      this.stage = Math.min(STAGES.length - 1, Math.floor(eased * STAGES.length));\n      this.apply(false);");
c=c.replace("this.inset.position.set(3.55, 1.05, 1.15);\n    this.inset.scale.setScalar(0.92);","this.inset.position.set(3.3, 0.95, 1.2);\n    this.inset.scale.setScalar(1.45);");
c=c.replace("text: '⚠ signal drowned by thermal noise (k_B·T ≫ h·f) — decoherence in < 0.001 ns'","text: '⚠ signal drowned by thermal noise  ·  k_B·T >> h·f  ·  decoherence in < 0.001 ns'");
fs.writeFileSync('src/stations/Cryostat.ts',c);
console.log('ok');
