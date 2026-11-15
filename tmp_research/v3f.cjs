const fs=require('fs');
let o=fs.readFileSync('src/stations/OneQubit.ts','utf8');

// room between the coin and the globe
o=o.replace("pos: [0.2, 1.5, 10.6],","pos: [0.15, 1.45, 11.6],");
o=o.replace("this.coin.position.set(2.5, -0.05, 0.55);","this.coin.position.set(3.45, -0.5, 0.5);");
o=o.replace("this.coin.position.y = -0.05 + this.coinLift;","this.coin.position.y = -0.5 + this.coinLift;");

// tween target for the spin
o=o.replace("  private coinSpin = 0;","  private coinSpin = 0;\n  private coinSpinTo = 0;");

// toss = free spin
o=o.replace(`      this.flipping = true;
      this.flipT = 0;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.snapTo(new THREE.Vector3(1, 0, 0));
      return;`,
`      this.flipping = true;
      this.flipT = 0;
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.snapTo(new THREE.Vector3(1, 0, 0));
      return;`);

// catch: settle smoothly on the nearest face
o=o.replace(`    if (id === 'measure') {
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.heads += this.outcome ? 0 : 1;
      this.tails += this.outcome ? 1 : 0;
      this.flipping = false;
      this.flipT = 0;
      this.coinLift = 0;
      this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      return;
    }`,
`    if (id === 'measure') {
      this.outcome = Math.random() < 0.5 ? 1 : 0;
      this.heads += this.outcome ? 0 : 1;
      this.tails += this.outcome ? 1 : 0;
      this.flipping = false;
      this.flipT = 0;
      this.coinLift = 0;
      // land on the nearest angle that puts a face square to the camera
      const face = this.outcome * Math.PI;
      const turns = Math.round((this.coinSpin - face) / (2 * Math.PI));
      this.coinSpinTo = turns * 2 * Math.PI + face;
      this.snapTo(new THREE.Vector3(0, this.outcome ? -1 : 1, 0));
      return;
    }`);

// gates drive the coin too
o=o.replace("    if (id === 'h') this.rotate(new THREE.Vector3(1, 1, 0), Math.PI);",
`    if (id === 'h') {
      this.rotate(new THREE.Vector3(1, 1, 0), Math.PI);
      // H is the superposition gate, so the coin starts tumbling with it
      this.flipping = true;
      this.flipT = 0;
      return;
    }`);
o=o.replace("    if (id === 'x') this.rotate(new THREE.Vector3(1, 0, 0), Math.PI);",
`    if (id === 'x') {
      this.rotate(new THREE.Vector3(1, 0, 0), Math.PI);
      // a bit flip is a half turn: the coin shows the other face
      this.flipping = false;
      this.coinSpinTo += Math.PI;
      this.outcome = this.outcome ? 0 : 1;
      return;
    }`);
o=o.replace("    if (id === 'z') this.rotate(new THREE.Vector3(0, 1, 0), Math.PI);",
`    if (id === 'z') {
      this.rotate(new THREE.Vector3(0, 1, 0), Math.PI);
      // phase only: a full turn, so the same face comes back
      this.flipping = false;
      this.coinSpinTo += 2 * Math.PI;
      return;
    }`);

// smooth settle
o=o.replace(`    if (this.flipping) {
      this.flipT += dt;
      const rise = Math.min(1, this.flipT / 0.34);
      this.coinLift = 1.35 * (1 - Math.pow(1 - rise, 2)) + Math.sin(this.flipT * 1.6) * 0.07;
      this.coinSpin += dt * 15.5;
    }`,
`    if (this.flipping) {
      this.flipT += dt;
      const rise = Math.min(1, this.flipT / 0.34);
      this.coinLift = 1.35 * (1 - Math.pow(1 - rise, 2)) + Math.sin(this.flipT * 1.6) * 0.07;
      this.coinSpin += dt * 15.5;
    } else {
      // ease onto the face instead of snapping to it
      this.coinSpin += (this.coinSpinTo - this.coinSpin) * Math.min(1, dt * 7.5);
    }`);
o=o.replace("    this.coinLift = 0;\n    this.coinSpin = 0;\n    this.heads = 0;","    this.coinLift = 0;\n    this.coinSpin = 0;\n    this.coinSpinTo = 0;\n    this.heads = 0;");
fs.writeFileSync('src/stations/OneQubit.ts',o);
console.log('coin ok');
