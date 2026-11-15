const fs=require('fs');
let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');

o=o.replace("  private coinFaceMat: THREE.MeshPhysicalMaterial[] = [];","  private coinFaceMat: THREE.MeshPhysicalMaterial[] = [];\n  private engine: Engine;");
o=o.replace("  constructor(engine: Engine) {\n    const mat = engine.mat;","  constructor(engine: Engine) {\n    this.engine = engine;\n    const mat = engine.mat;");

// toss = indefinite spin
o=o.replace(`    if (id === 'flip') {
      if (this.flipping) return;
      this.flipping = true;
      this.flipT = 0;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      // land on a face: whole turns plus zero or one half turn
      this.flipTotal = Math.PI * 6 + this.outcome * Math.PI;
      this.snapTo(new THREE.Vector3(1, 0, 0)); // the toss puts it on the equator
      return;
    }
    if (id === 'measure') {
      if (this.flipping) return;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      if (this.outcome) this.tails++;
      else this.heads++;
      this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      this.coinSpin = this.outcome * Math.PI;
      return;
    }`,
`    if (id === 'flip') {
      // in the air it keeps turning: that is the superposition, and it does not
      // end on its own. Only the catch forces a face.
      this.flipping = true;
      this.flipT = 0;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.snapTo(new THREE.Vector3(1, 0, 0));
      return;
    }
    if (id === 'measure') {
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.heads += this.outcome ? 0 : 1;
      this.tails += this.outcome ? 1 : 0;
      this.flipping = false;
      this.flipT = 0;
      this.coinLift = 0;
      this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      return;
    }`);

// continuous tumble while airborne
o=o.replace(`    if (this.flipping) {
      this.flipT += dt / 1.25;
      const t = Math.min(1, this.flipT);
      const ease = t < 0.86 ? t / 0.86 : 1;
      this.coinSpin = this.flipTotal * (1 - Math.pow(1 - ease, 2.2));
      this.coinLift = Math.sin(Math.min(1, t / 0.86) * Math.PI) * 1.5;
      if (t >= 1) {
        this.flipping = false;
        this.coinLift = 0;
        this.coinSpin = this.outcome * Math.PI;
        if (this.outcome) this.tails++;
        else this.heads++;
        this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      }
    }`,
`    if (this.flipping) {
      this.flipT += dt;
      const rise = Math.min(1, this.flipT / 0.34);
      this.coinLift = 1.35 * (1 - Math.pow(1 - rise, 2)) + Math.sin(this.flipT * 1.6) * 0.07;
      this.coinSpin += dt * 15.5;
    }`);
o=o.replace("  private flipTotal = 0;\n","");

// let the camera orbit unless the pointer is on the sphere itself
o=o.replace(`  pointerDown(p: PointerInfo): boolean {
    this.drag = true;
    this.lastX = p.clientX;
    this.lastY = p.clientY;
    return true;
  }`,
`  pointerDown(p: PointerInfo): boolean {
    // only a press on the globe grabs the vector — everything else is the
    // camera's, so the presenter can always orbit the sphere
    const ray = new THREE.Raycaster();
    ray.setFromCamera(p.ndc, this.engine.camera);
    const sphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), R * 1.15);
    if (!ray.ray.intersectSphere(sphere, new THREE.Vector3())) return false;
    this.drag = true;
    this.lastX = p.clientX;
    this.lastY = p.clientY;
    return true;
  }`);

// gates back on the action row
o=o.replace(`      actions: [
        { id: 'flip', label: this.flipping ? 'In flight' : 'Toss the coin', kind: 'primary', kbd: 'Space', disabled: this.flipping },
        { id: 'measure', label: 'Catch it', disabled: this.flipping },
      ],`,
`      actions: [
        {
          id: 'flip',
          label: this.flipping ? 'In the air' : 'Toss the coin',
          kind: 'primary',
          kbd: 'Space',
        },
        { id: 'measure', label: 'Catch it', disabled: !this.flipping },
        { id: 'h', label: 'Hadamard', kbd: 'H' },
        { id: 'x', label: 'Bit flip', kbd: 'X' },
        { id: 'z', label: 'Phase', kbd: 'Z' },
      ],`);
o=o.replace("      status: this.flipping ? 'IN FLIGHT' : 'COHERENT',","      status: this.flipping ? 'SUPERPOSITION · TUMBLING' : 'COLLAPSED',");
fs.writeFileSync('src/stations/OneQubit.ts',o);
console.log('one-qubit ok');
