const fs=require('fs');
let t=fs.readFileSync('src/stations/Trojan.ts','utf8');

t=t.replace("  private mode: 'idle' | 'classical' | 'quantum' | 'found' | 'inconclusive' = 'idle';",
            "  private mode: 'idle' | 'classical' | 'quantum' | 'found' = 'idle';");

t=t.replace(`    if (this.mode === 'classical') {
      // one pin, 256 patterns: it ends, and it still has no verdict
      this.patternsRun = Math.min(PATTERNS, Math.floor(this.t * 30));
      const pass = Math.floor(this.patternsRun / 32);
      const k = pass % 2 === 0 ? (this.t * 1.1) % 1 : 1 - ((this.t * 1.1) % 1);
      this.probe.position.x = -2.4 + k * 4.8;
      this.probe.position.z = Math.sin(this.t * 0.9) * 1.2;
      if (this.patternsRun >= PATTERNS) {
        this.mode = 'inconclusive';
        this.probe.visible = false;
      }
    }`,
`    if (this.mode === 'classical') {
      // one pin, walking the bus line by line: 32 patterns on Bus 0, then Bus 1,
      // and so on. It gets there — 256 patterns later.
      this.patternsRun = Math.min(PATTERNS, Math.floor(this.t * 26));
      const line = Math.min(TRACES - 1, Math.floor(this.patternsRun / 32));
      const z = (line - (TRACES - 1) / 2) * 0.4;
      this.probe.position.x = -1.9 + ((this.patternsRun % 32) / 31) * 3.8;
      this.probe.position.z = z;
      if (this.patternsRun >= PATTERNS) {
        this.mode = 'found';
        this.found = this.trojanTrace;
        const tr = this.traces[this.found];
        if (tr) (tr.material as THREE.MeshStandardMaterial).color.setHex(COL_HOT);
        this.group.getObjectByName('trojan')!.visible = true;
        this.probe.visible = false;
        this.spark.position.set(0, 0.3, (this.found - (TRACES - 1) / 2) * 0.4);
      }
    }`);

t=t.replace(`    const busy = this.mode === 'classical' || this.mode === 'quantum';
    const verdict =
      this.mode === 'found'
        ? \`LINE #\${this.found + 1}\`
        : this.mode === 'inconclusive'
          ? 'NO VERDICT'
          : this.planted
            ? 'ARMED'
            : 'CLEAN';`,
`    const busy = this.mode === 'classical' || this.mode === 'quantum';
    const verdict =
      this.mode === 'found' ? \`LINE \${this.found + 1}\` : this.planted ? 'ARMED' : 'CLEAN';`);

t=t.replace(`      big: {
        value: verdict,
        caption:
          this.mode === 'found'
            ? 'trojan confirmed \u00b7 1 cycle'
            : this.mode === 'inconclusive'
              ? '256 patterns, no localisation'
              : 'verdict',
        tone: this.mode === 'found' ? 'alert' : 'thermal',
      },`,
`      big: {
        value: verdict === 'LINE ' + (this.found + 1) && this.mode === 'found'
          ? \`BUS \${this.found + 1}\`
          : verdict,
        caption:
          this.mode === 'found'
            ? \`TROJAN DETECTED ON BUS LINE \${this.found + 1} IN \${
                this.patternsRun > 0 ? '256 PATTERNS' : '1 CYCLE'
              }\`
            : 'verdict',
        tone: this.mode === 'found' ? 'alert' : 'thermal',
      },`);

t=t.replace(`          { k: 'verdict', v: this.mode === 'inconclusive' ? 'inconclusive' : this.mode === 'found' ? \`bus #\${this.found + 1}\` : '\u2014' },`,
`          { k: 'verdict', v: this.mode === 'found' ? \`bus #\${this.found + 1}\` : '\u2014' },`);

t=t.replace(`      note:
        'Click any bus line to plant the backdoor on it. Exhaustive testing runs every input pattern and still cannot say which line carries the extra gates \u2014 a trojan only fires on a rare pattern. Eight parallel phase sensors read the whole bus at once.',`,
`      note:
        'Click any bus line to plant the backdoor on it. The single pin tests one line at a time and needs 256 patterns to get there; the eight parallel phase sensors read the whole bus in one cycle. Same verdict, 256 times the work.',`);
fs.writeFileSync('src/stations/Trojan.ts',t);
console.log('trojan ok');
