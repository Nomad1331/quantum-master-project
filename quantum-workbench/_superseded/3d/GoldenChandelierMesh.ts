import * as THREE from 'three';

/**
 * Procedural 3D Model: IBM Superconducting Dilution Refrigerator ("The Golden Chandelier")
 * 5 cryogenic temperature stages: 300K -> 50K -> 4K -> 800mK -> 15mK
 * Materials: Gold PBR plating, copper structural posts, and glowing cyan microwave coaxial splines.
 */
export class GoldenChandelierMesh {
  public group: THREE.Group;
  private pulseParticles: THREE.Points[] = [];
  private coaxialCables: THREE.Mesh[] = [];
  private pulseProgress = 0;
  private isPulsing = false;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'GoldenChandelier';
    this.buildCryostat();
  }

  private buildCryostat(): void {
    // PBR Materials
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.92,
      roughness: 0.18,
      envMapIntensity: 1.5,
    });

    const copperMaterial = new THREE.MeshStandardMaterial({
      color: 0xc87d55,
      metalness: 0.88,
      roughness: 0.28,
    });

    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xd8d8d8,
      metalness: 0.95,
      roughness: 0.12,
    });

    const coaxGlowMaterial = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x007799,
      emissiveIntensity: 0.6,
      metalness: 0.5,
      roughness: 0.3,
    });

    // Cryostat Flange Stages (Y levels from top to bottom)
    // 1. Room Temp (300K): Y = 6.0, Radius = 4.2
    // 2. 50K Plate:       Y = 4.0, Radius = 3.6
    // 3. 4K Plate:        Y = 2.0, Radius = 3.0
    // 4. Still (800mK):   Y = 0.0, Radius = 2.4
    // 5. Cold Plate (100mK): Y = -1.8, Radius = 1.9
    // 6. Mixing Chamber (15mK): Y = -3.5, Radius = 1.5 + Canister
    const stages = [
      { y: 6.0, r: 4.2, h: 0.22, name: '300K Flange' },
      { y: 4.0, r: 3.6, h: 0.20, name: '50K Flange' },
      { y: 2.0, r: 3.0, h: 0.18, name: '4K Flange' },
      { y: 0.0, r: 2.4, h: 0.16, name: '800mK Still Plate' },
      { y: -1.8, r: 1.9, h: 0.15, name: '100mK Cold Plate' },
      { y: -3.5, r: 1.5, h: 0.18, name: '15mK Mixing Chamber' },
    ];

    // Build Circular Gold Flange Plates
    stages.forEach((stage, idx) => {
      const discGeo = new THREE.CylinderGeometry(stage.r, stage.r, stage.h, 64);
      const disc = new THREE.Mesh(discGeo, goldMaterial);
      disc.position.y = stage.y;
      disc.castShadow = true;
      disc.receiveShadow = true;
      this.group.add(disc);

      // Flange rim bevel / ring accent
      const rimGeo = new THREE.TorusGeometry(stage.r, 0.04, 16, 64);
      const rim = new THREE.Mesh(rimGeo, chromeMaterial);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = stage.y + stage.h / 2;
      this.group.add(rim);

      // Add structural vertical support posts connecting to next stage down
      if (idx < stages.length - 1) {
        const nextStage = stages[idx + 1];
        const postCount = 6;
        const postRadius = 0.06;
        const postDist = (stage.r + nextStage.r) * 0.42;

        for (let p = 0; p < postCount; p++) {
          const angle = (p / postCount) * Math.PI * 2;
          const px = Math.cos(angle) * postDist;
          const pz = Math.sin(angle) * postDist;
          const postHeight = stage.y - nextStage.y;

          const postGeo = new THREE.CylinderGeometry(postRadius, postRadius, postHeight, 16);
          const post = new THREE.Mesh(postGeo, idx % 2 === 0 ? copperMaterial : chromeMaterial);
          post.position.set(px, (stage.y + nextStage.y) / 2, pz);
          this.group.add(post);
        }
      }
    });

    // Central structural support column
    const centerColGeo = new THREE.CylinderGeometry(0.35, 0.25, 9.8, 32);
    const centerCol = new THREE.Mesh(centerColGeo, chromeMaterial);
    centerCol.position.y = 1.2;
    this.group.add(centerCol);

    // Bottom 15 mK QPU Golden Canister Enclosure (The Eagle Shield)
    const canGeo = new THREE.CylinderGeometry(1.2, 1.0, 1.8, 48);
    const can = new THREE.Mesh(canGeo, goldMaterial);
    can.position.y = -4.5;
    this.group.add(can);

    // Canister bottom cap
    const capGeo = new THREE.CylinderGeometry(1.0, 0.8, 0.3, 48);
    const cap = new THREE.Mesh(capGeo, copperMaterial);
    cap.position.y = -5.5;
    this.group.add(cap);

    // Spiraling Copper/Cyan Microwave Coaxial Feedlines
    // Multiple helical splines running down the stages
    const cableCount = 8;
    for (let c = 0; c < cableCount; c++) {
      const baseAngle = (c / cableCount) * Math.PI * 2;
      const points: THREE.Vector3[] = [];

      for (let s = 0; s <= 50; s++) {
        const t = s / 50;
        const y = 6.0 - t * 10.5; // From top flange to canister
        const radius = 3.8 * (1 - t * 0.72) + Math.sin(t * Math.PI * 4) * 0.15;
        const spiralAngle = baseAngle + t * Math.PI * 3.5;
        const x = Math.cos(spiralAngle) * radius;
        const z = Math.sin(spiralAngle) * radius;
        points.push(new THREE.Vector3(x, y, z));
      }

      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 80, 0.035, 8, false);
      const cableMesh = new THREE.Mesh(tubeGeo, coaxGlowMaterial);
      this.coaxialCables.push(cableMesh);
      this.group.add(cableMesh);
    }

    // Cryogenic attenuation blocks (thermal heat sinks along lines)
    for (let i = 0; i < 4; i++) {
      const heatSinkGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.12, 24);
      const heatSink = new THREE.Mesh(heatSinkGeo, copperMaterial);
      heatSink.position.y = 3.0 - i * 1.8;
      this.group.add(heatSink);
    }

    // Setup Pulse Particles (traveling down the coaxial feedlines)
    this.setupPulseParticles();
  }

  private setupPulseParticles(): void {
    const particleCount = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 6.0;
      positions[i * 3 + 2] = 0;

      colors[i * 3] = 0.0;     // R
      colors[i * 3 + 1] = 0.9; // G (Cyan)
      colors[i * 3 + 2] = 1.0; // B
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.9,
    });

    const particles = new THREE.Points(geometry, material);
    particles.visible = false;
    this.pulseParticles.push(particles);
    this.group.add(particles);
  }

  public triggerMicrowavePulse(): void {
    this.isPulsing = true;
    this.pulseProgress = 0;
    this.pulseParticles.forEach(p => (p.visible = true));
  }

  public update(delta: number): void {
    // Slow cinematic rotation of the entire chandelier
    this.group.rotation.y += delta * 0.12;

    // Pulse animation traveling downwards
    if (this.isPulsing) {
      this.pulseProgress += delta * 1.4;

      if (this.pulseProgress >= 1.0) {
        this.isPulsing = false;
        this.pulseProgress = 0;
        this.pulseParticles.forEach(p => (p.visible = false));
      } else {
        const particles = this.pulseParticles[0];
        const posAttr = particles.geometry.attributes.position as THREE.BufferAttribute;
        const count = posAttr.count;

        for (let i = 0; i < count; i++) {
          const cableIdx = i % this.coaxialCables.length;
          const cableAngle = (cableIdx / this.coaxialCables.length) * Math.PI * 2 + this.group.rotation.y;
          const t = Math.min(1, Math.max(0, this.pulseProgress + (i / count) * 0.1 - 0.05));
          const y = 6.0 - t * 10.5;
          const radius = 3.8 * (1 - t * 0.72);
          const spiralAngle = cableAngle + t * Math.PI * 3.5;

          posAttr.setXYZ(i, Math.cos(spiralAngle) * radius, y, Math.sin(spiralAngle) * radius);
        }
        posAttr.needsUpdate = true;
      }
    }
  }
}
