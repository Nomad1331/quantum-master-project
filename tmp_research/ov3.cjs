const fs=require('fs');
let s=fs.readFileSync('src/stations/HeavyHex.ts','utf8');

// callout pool
s=s.replace("  private pathLine: THREE.LineSegments;",
`  private pathLine: THREE.LineSegments;
  private callouts: THREE.Sprite[] = [];`);

s=s.replace(`    this.packet = glowSprite(0xffd08a, 0.6, 0);`,
`    // one amber callout per hop: the tax, named at every step of the detour
    for (let i = 0; i < 26; i++) {
      const c = textSprite('+1 SWAP', { color: '#ffc169', worldHeight: 0.115 });
      c.visible = false;
      this.callouts.push(c);
      this.group.add(c);
    }

    this.packet = glowSprite(0xffd08a, 0.6, 0);`);

// reset callouts on route
s=s.replace(`    this.path = this.bfs(a, b);
    this.hopT = 0;`,
`    this.path = this.bfs(a, b);
    this.hopT = 0;
    this.callouts.forEach((c) => (c.visible = false));
    for (let i = 0; i < this.path.length - 1 && i < this.callouts.length; i++) {
      const p = this.world[this.path[i]];
      const q = this.world[this.path[i + 1]];
      this.callouts[i].position.set((p.x + q.x) / 2, (p.y + q.y) / 2 + 0.34, (p.z + q.z) / 2);
    }`);

// reveal callouts as the packet reaches each hop
s=s.replace(`    const t = Math.min(1, (this.hopT - seg * 0.28) / 0.28);`,
`    for (let i = 0; i <= Math.min(seg, this.callouts.length - 1); i++) this.callouts[i].visible = true;
    const t = Math.min(1, (this.hopT - seg * 0.28) / 0.28);`);

// panel + corrected fidelity wording
s=s.replace(`      note: \`Measured transpile on Eagle r3: 4-bit depth \${tier.depth[0]}\u2192\${tier.depth[1]} \u00b7 8-bit 9\u219245 \u00b7 12-bit 11\u219268, needing 19 native ECR pulses for 7 logical CNOTs. One SWAP is three CNOTs, so a six-bond detour costs eighteen of them.\`,`,
`      panel: {
        title: 'Measured 12-bit circuit on Eagle r3',
        rows: [
          { k: 'logical depth', v: '11 cycles' },
          { k: 'compiled depth', v: '68 cycles', tone: 'hi' },
          { k: 'routing overhead', v: '+518%', tone: 'alert' },
          { k: 'ecr pulses', v: '7 \u2192 19' },
          { k: 'fidelity, 4 \u2192 12 bit', v: '98.2 \u2192 59.3%' },
          { k: 'this route', v: \`\${hops} hops \u00b7 \${6 * hops} CNOTs\` },
        ],
      },
      note:
        'One SWAP is three CNOTs, and each hop is a SWAP there and back. The panel is the transpiler measurement; the route is a live walk on the same lattice, so the numbers are the same arithmetic.',`);

// dispose callouts
s=s.replace(`    (this.packet.material as THREE.Material).dispose();`,
`    for (const c of this.callouts) (c.material as THREE.SpriteMaterial).dispose();
    (this.packet.material as THREE.Material).dispose();`);

// the unused tier var
s=s.replace("    const tier = MEASURED.find((t) => t.n === 12)!;\n","");
fs.writeFileSync('src/stations/HeavyHex.ts',s);
console.log(s.includes('callouts')?'heavyhex ok':'FAIL');
