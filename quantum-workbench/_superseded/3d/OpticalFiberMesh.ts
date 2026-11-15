import * as THREE from 'three';

/**
 * Procedural 3D Model: Optical Quantum Bus & Wavefunction Collapse Interception Probe
 * Demonstrates QKD / quantum communication channel integrity:
 * When Eve eavesdrops, measuring the channel instantly collapses the wavefunction,
 * exploding into chaotic red sparks and triggering QBER threshold alarm.
 */
export class OpticalFiberMesh {
  public group: THREE.Group;
  private fiberCore: THREE.Mesh;
  private eveProbeArm: THREE.Group;
  private photonStream: THREE.Points;
  private collapseSparks: THREE.Points;
  private sparkVelocities: THREE.Vector3[] = [];
  private shockwaveRing: THREE.Mesh;
  private isEveActive = false;
  private armTargetY = 2.4; // Standby height
  private armCurrentY = 2.4;
  private sparkLifetime = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'OpticalFiberBus';
    this.eveProbeArm = new THREE.Group();
    this.fiberCore = new THREE.Mesh();
    this.photonStream = new THREE.Points();
    this.collapseSparks = new THREE.Points();
    this.shockwaveRing = new THREE.Mesh();

    this.buildTransmitters();
    this.buildFiber();
    this.buildEveProbe();
    this.buildPhotonStream();
    this.buildCollapseSparks();
    this.buildShockwave();
  }

  private buildTransmitters(): void {
    const stationMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.25,
    });

    const aliceMat = new THREE.MeshStandardMaterial({
      color: 0x00e676,
      emissive: 0x00c853,
      emissiveIntensity: 0.8,
    });

    const bobMat = new THREE.MeshStandardMaterial({
      color: 0x2979ff,
      emissive: 0x0055ff,
      emissiveIntensity: 0.8,
    });

    // Alice Node (Left, X = -6.0)
    const aliceBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), stationMat);
    aliceBox.position.set(-6.0, 0, 0);
    const aliceLens = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 24), aliceMat);
    aliceLens.rotation.z = Math.PI / 2;
    aliceLens.position.set(-5.3, 0, 0);
    this.group.add(aliceBox);
    this.group.add(aliceLens);

    // Bob Node (Right, X = +6.0)
    const bobBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), stationMat);
    bobBox.position.set(6.0, 0, 0);
    const bobLens = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 24), bobMat);
    bobLens.rotation.z = Math.PI / 2;
    bobLens.position.set(5.3, 0, 0);
    this.group.add(bobBox);
    this.group.add(bobLens);
  }

  private buildFiber(): void {
    // Translucent Cladding Tube
    const fiberGeo = new THREE.CylinderGeometry(0.18, 0.18, 10.6, 32);
    fiberGeo.rotateZ(Math.PI / 2);

    const fiberMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.25,
      metalness: 0.1,
      roughness: 0.1,
    });

    this.fiberCore = new THREE.Mesh(fiberGeo, fiberMat);
    this.group.add(this.fiberCore);
  }

  private buildEveProbe(): void {
    // Mechanical Eavesdropping Probe
    const probeMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.85,
      roughness: 0.2,
    });

    const warningMat = new THREE.MeshStandardMaterial({
      color: 0xff3b30,
      emissive: 0xd50000,
      emissiveIntensity: 1.0,
    });

    // Vertical mounting piston
    const pistonGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.6, 16);
    const piston = new THREE.Mesh(pistonGeo, probeMat);
    piston.position.y = 0.8;
    this.eveProbeArm.add(piston);

    // Clamp head
    const headGeo = new THREE.BoxGeometry(0.7, 0.4, 0.5);
    const head = new THREE.Mesh(headGeo, probeMat);
    this.eveProbeArm.add(head);

    // Dual robotic clamp jaws
    const jawGeo = new THREE.BoxGeometry(0.12, 0.45, 0.4);
    const leftJaw = new THREE.Mesh(jawGeo, warningMat);
    leftJaw.position.set(-0.25, -0.3, 0);
    this.eveProbeArm.add(leftJaw);

    const rightJaw = new THREE.Mesh(jawGeo, warningMat);
    rightJaw.position.set(0.25, -0.3, 0);
    this.eveProbeArm.add(rightJaw);

    this.eveProbeArm.position.set(0, this.armCurrentY, 0);
    this.group.add(this.eveProbeArm);
  }

  private buildPhotonStream(): void {
    const count = 180;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = -5.0 + (i / count) * 10.0; // Along X
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      // Coherent cyan photons
      colors[i * 3] = 0.0;
      colors[i * 3 + 1] = 0.9;
      colors[i * 3 + 2] = 1.0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
    });

    this.photonStream = new THREE.Points(geometry, material);
    this.group.add(this.photonStream);
  }

  private buildCollapseSparks(): void {
    const sparkCount = 150;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(sparkCount * 3);

    for (let i = 0; i < sparkCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      // Random radial velocity
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 4.0,
        Math.random() * 3.5,
        (Math.random() - 0.5) * 4.0
      );
      this.sparkVelocities.push(vel);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.1,
      color: 0xff3b30,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
    });

    this.collapseSparks = new THREE.Points(geometry, material);
    this.group.add(this.collapseSparks);
  }

  private buildShockwave(): void {
    const ringGeo = new THREE.RingGeometry(0.1, 0.25, 32);
    ringGeo.rotateX(Math.PI / 2);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff1744,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });

    this.shockwaveRing = new THREE.Mesh(ringGeo, ringMat);
    this.group.add(this.shockwaveRing);
  }

  public setEveActive(active: boolean): void {
    this.isEveActive = active;
    this.armTargetY = active ? 0.35 : 2.4; // Descend to clamp or ascend

    if (active) {
      // Trigger collapse explosion
      this.sparkLifetime = 1.0;
      const sparkMat = this.collapseSparks.material as THREE.PointsMaterial;
      sparkMat.opacity = 1.0;

      // Reset sparks to probe contact point
      const posAttr = this.collapseSparks.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(i, 0, 0, 0);
      }
      posAttr.needsUpdate = true;

      // Trigger shockwave
      this.shockwaveRing.scale.set(1, 1, 1);
      (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = 0.9;
    }
  }

  public update(delta: number): void {
    // Interpolate probe arm movement
    this.armCurrentY = THREE.MathUtils.lerp(this.armCurrentY, this.armTargetY, delta * 6.0);
    this.eveProbeArm.position.y = this.armCurrentY;

    // Animate photon stream along fiber
    const posAttr = this.photonStream.geometry.attributes.position as THREE.BufferAttribute;
    const colorAttr = this.photonStream.geometry.attributes.color as THREE.BufferAttribute;
    const count = posAttr.count;

    for (let i = 0; i < count; i++) {
      let x = posAttr.getX(i) + delta * 6.5;
      if (x > 5.0) x = -5.0; // Loop Alice -> Bob

      let y = 0;
      let z = 0;

      // If Eve is active and photon passes clamp (X > 0), wave collapses into turbulent chaos!
      if (this.isEveActive && x > 0) {
        y = Math.sin(x * 12 + Date.now() * 0.01) * 0.12;
        z = Math.cos(x * 10 + Date.now() * 0.01) * 0.12;

        // Turn red/corrupted
        colorAttr.setXYZ(i, 1.0, 0.1, 0.1);
      } else {
        // Coherent cyan
        colorAttr.setXYZ(i, 0.0, 0.9, 1.0);
      }

      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;

    // Animate collapse sparks
    if (this.sparkLifetime > 0) {
      this.sparkLifetime -= delta * 1.5;
      const sparkPosAttr = this.collapseSparks.geometry.attributes.position as THREE.BufferAttribute;
      const sparkMat = this.collapseSparks.material as THREE.PointsMaterial;
      sparkMat.opacity = Math.max(0, this.sparkLifetime);

      for (let i = 0; i < sparkPosAttr.count; i++) {
        const vel = this.sparkVelocities[i];
        const px = sparkPosAttr.getX(i) + vel.x * delta;
        const py = sparkPosAttr.getY(i) + vel.y * delta - 4.0 * delta * delta; // Gravity
        const pz = sparkPosAttr.getZ(i) + vel.z * delta;
        sparkPosAttr.setXYZ(i, px, py, pz);
      }
      sparkPosAttr.needsUpdate = true;

      // Animate shockwave expanding
      const swScale = (1.0 - this.sparkLifetime) * 12.0;
      this.shockwaveRing.scale.set(swScale, swScale, 1);
      (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, this.sparkLifetime * 0.8);
    }
  }
}
