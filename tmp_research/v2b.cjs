const fs=require('fs');
let a=fs.readFileSync('src/stations/AnswerSpace.ts','utf8');

// straight to the camera: the highlight box and the raycaster now agree
a=a.replace("      mesh.rotation.set(0.1, -0.38, 0.03);","      mesh.rotation.set(0, 0, 0);");

// green quantum sheet
a=a.replace("        color: phase === 0 ? 0xffb347 : 0x46e6ff,","        color: phase === 0 ? 0xffb347 : 0x39ff14,");

// per-lane cursor
a=a.replace("  mode: 'idle' | 'running' | 'done';\n  step: number;","  mode: 'idle' | 'running' | 'done';\n  cursor: number;\n  step: number;");
a=a.replace("        mode: 'idle',\n        step: 0,","        mode: 'idle',\n        cursor: 0,\n        step: 0,");

// action: sequential classical
a=a.replace(`    if (id === 'run-classical') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.step = 0;
      l.t = 0;
      l.total = this.bits;
      l.speed = 0.34;
      this.paint(l);
      return;
    }
    if (id === 'fast') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.step = 0;
      l.t = 0;
      l.total = this.bits;
      l.speed = 0.075;
      this.paint(l);
      return;
    }`,
`    if (id === 'run-classical') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.cursor = 0;
      l.t = 0;
      l.total = l.n;
      l.speed = 1 / 190; // cubes per second: slow enough to feel the grind
      this.paint(l);
      return;
    }
    if (id === 'fast') {
      const l = this.left;
      l.alive.fill(1);
      l.mode = 'running';
      l.cursor = 0;
      l.t = 0;
      l.total = l.n;
      l.speed = 1 / 4096;
      this.paint(l);
      return;
    }
    if (id === 'reveal') {
      const l = this.left;
      l.mode = 'running';
      l.cursor = l.n;
      l.t = 0;
      l.total = l.n;
      l.speed = 1 / 4096;
      for (let i = 0; i < l.n; i++) l.alive[i] = i === l.answer ? 1 : 0;
      this.paint(l);
      l.mode = 'done';
      return;
    }`);

// quantum action keeps its single pass
a=a.replace(`    if (id === 'run-quantum') {
      const r = this.right;
      r.alive.fill(1);
      r.mode = 'running';
      r.step = 0;
      r.t = 0;
      r.total = 1;
      r.speed = 0.9;
      this.paint(r);
      return;
    }`,
`    if (id === 'run-quantum') {
      const r = this.right;
      r.alive.fill(1);
      r.mode = 'running';
      r.cursor = 0;
      r.t = 0;
      r.total = 1;
      r.speed = 0.9;
      this.paint(r);
      return;
    }`);

// hover: keep the client position for the tooltip
a=a.replace("  private hoverCell = -1;","  private hoverCell = -1;\n  private hoverXY = { x: 0, y: 0 };");
a=a.replace("  pointerMove(p: PointerInfo) {\n    const c = this.engine.camera;","  pointerMove(p: PointerInfo) {\n    this.hoverXY = { x: p.clientX, y: p.clientY };\n    const c = this.engine.camera;");

// metrics: the binary now lives on the pointer
a=a.replace(`        {
          label: 'Cursor',
          value: this.hoverCell >= 0 ? bin(this.hoverCell) : '\u00b7 \u00b7 \u00b7 \u00b7',
          tone: this.hoverCell >= 0 ? 'hi' : 'dim',
        },
`, '');
a=a.replace("      actions: [\n        { id: 'run-classical', label: 'Run classical', kbd: 'Space', disabled: this.left.mode === 'running' },\n        { id: 'fast', label: 'Fast forward', disabled: this.left.mode === 'running' },\n        { id: 'run-quantum', label: 'Run quantum', kind: 'primary', disabled: this.right.mode === 'running' },\n      ],",
`      tooltip:
        this.hoverCell >= 0
          ? { text: \`[ \${bin(this.hoverCell)} ]\`, x: this.hoverXY.x, y: this.hoverXY.y }
          : null,
      actions: [
        { id: 'run-classical', label: 'Run classical', kbd: 'Space', disabled: this.left.mode === 'running' },
        { id: 'fast', label: 'Fast forward', disabled: this.left.mode === 'running' },
        { id: 'run-quantum', label: 'Run quantum', kind: 'primary', disabled: this.right.mode === 'running' },
      ],`);
fs.writeFileSync('src/stations/AnswerSpace.ts',a);
console.log('a1 ok');
