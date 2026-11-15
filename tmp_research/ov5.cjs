const fs=require('fs');
let c=fs.readFileSync('src/stations/Cliff.ts','utf8');

c=c.replace("  private tier = 4;","  private tier = 4;\n  private mode: 'ideal' | 'real' = 'real';");

c=c.replace(`  private setTier(n: number) {
    this.tier = n;
    const t = TIERS.find((x) => x.n === n) ?? TIERS[4];
    const wrong = SHOTS - t.ok;`,
`  private setTier(n: number) {
    this.tier = n;
    const t = TIERS.find((x) => x.n === n) ?? TIERS[4];
    const wrong = this.mode === 'ideal' ? 0 : SHOTS - t.ok;`);

c=c.replace(`  action(id: string) {
    if (id.startsWith('tier:')) this.setTier(Number(id.slice(5)));
  }`,
`  action(id: string) {
    if (id.startsWith('tier:')) this.setTier(Number(id.slice(5)));
    if (id === 'mode:ideal') {
      this.mode = 'ideal';
      this.setTier(this.tier);
    }
    if (id === 'mode:real') {
      this.mode = 'real';
      this.setTier(this.tier);
    }
  }`);

c=c.replace(`      big: { value: \`\${t.fid.toFixed(1)}%\`, caption: \`ground-truth fidelity \u00b7 N = \${t.n}\`, tone: 'alert' },`,
`      big: {
        value: this.mode === 'ideal' ? '100.0%' : \`\${t.fid.toFixed(1)}%\`,
        caption:
          this.mode === 'ideal'
            ? \`ideal simulator \u00b7 N = \${t.n} \u00b7 1,024 of 1,024\`
            : \`ground-truth fidelity \u00b7 N = \${t.n}\`,
        tone: this.mode === 'ideal' ? 'quantum' : 'alert',
      },`);

c=c.replace(`        { label: 'Correct shots', value: \`\${t.ok} / 1,024\`, tone: 'hi' },
        { label: 'Missed shots', value: \`\${SHOTS - t.ok}\` },
        { label: 'Ideal, for contrast', value: '1,024 / 1,024', tone: 'dim' },`,
`        {
          label: this.mode === 'ideal' ? 'Correct shots' : 'Correct shots',
          value: this.mode === 'ideal' ? '1,024 / 1,024' : \`\${t.ok} / 1,024\`,
          tone: 'hi',
        },
        { label: 'Missed shots', value: this.mode === 'ideal' ? '0' : \`\${SHOTS - t.ok}\` },
        { label: 'Error rate', value: this.mode === 'ideal' ? '0.0%' : \`\${(100 - t.fid).toFixed(1)}%\`, tone: this.mode === 'ideal' ? 'dim' : undefined },`);

c=c.replace(`      actions: [],`,
`      actions: [
        {
          id: 'mode:ideal',
          label: 'Simulator',
          pressed: this.mode === 'ideal',
          kbd: 'Space',
        },
        { id: 'mode:real', label: 'Real noise', pressed: this.mode === 'real' },
      ],`);

fs.writeFileSync('src/stations/Cliff.ts',c);
console.log(c.includes("mode:ideal")?'cliff ok':'FAIL');
