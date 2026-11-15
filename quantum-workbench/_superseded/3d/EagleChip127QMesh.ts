import * as THREE from 'three';

/**
 * Procedural 3D Model: IBM Eagle 127-Qubit Silicon Die (Heavy-Hexagonal Lattice)
 * Demonstrates the Heavy-Hex layout, coupling traces, and the SWAP routing tax (11 -> 68 depth)
 * when executing Bernstein-Vazirani on non-adjacent qubits.
 */
export class EagleChip127QMesh {
  public group: THREE.Group;
  private qubitMeshes: THREE.Mesh[] = [];
  private couplingLines: THREE.LineSegments | null = null;
  private swapPackets: THREE.Mesh[] = [];
  private is12BitMode = false;
  private packetTime = 0;

  // Real Heavy-Hex Transmon Coordinates (Procedurally distributed for 127 Qubits)
  private qubitPositions: { x: number; z: number; isBridge: boolean; id: number }[] = [];

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'EagleChip127Q';
    this.generateLattice();
    this.buildSiliconDie();
    this.buildTransmons();
    this.buildCouplingBridges();
    this.setupSwapPackets();
  }

  private generateLattice(): void {
    // Generate 127 Qubit positions following the IBM Eagle Heavy-Hex layout
    // Arranged in alternating rows of hex vertices and bridging transmons
    let id = 0;
    const hexRadius = 0.55;
    const cols = 15;
    const rows = 11;

    for (let r = 0; r < rows && id < 127; r++) {
      const isBridgeRow = r % 2 === 1;
      const yOffset = (r - rows / 2) * (hexRadius * 0.86);

      for (let c = 0; c < cols && id < 127; c++) {
        // Heavy-hex sparsity: not all grid points are populated
        if (isBridgeRow && c % 2 !== 1) continue;
        if (!isBridgeRow && c % 4 === 3) continue;

        const xOffset = (c - cols / 2) * (hexRadius * 0.75);
        this.qubitPositions.push({
          x: xOffset,
          z: yOffset,
          isBridge: isBridgeRow,
          id: id++,
        });
      }
    }
  }

  private buildSiliconDie(): void {
    // Dark Silicon Substrate Slab
    const siliconMat = new THREE.MeshStandardMaterial({
      color: 0x0a0f16,
      metalness: 0.85,
      roughness: 0.22,
    });

    const dieGeo = new THREE.BoxGeometry(11.0, 0.25, 8.5);
    const die = new THREE.Mesh(dieGeo, siliconMat);
    die.position.y = -0.15;
    die.receiveShadow = true;
    this.group.add(die);

    // Beveled Chrome/Gold Ground Plane Frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37, // Gold packaging frame
      metalness: 0.95,
      roughness: 0.15,
    });
    const frameGeo = new THREE.BoxGeometry(11.4, 0.15, 8.9);
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.y = -0.25;
    this.group.add(frame);

    // Peripheral Wirebond Contact Pads (Gold bonding pads on 4 edges)
    const padMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.2,
    });

    for (let i = -5.0; i <= 5.0; i += 0.45) {
      // Top and bottom edge pads
      const pad1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.35), padMat);
      pad1.position.set(i, 0.02, 3.9);
      this.group.add(pad1);

      const pad2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.35), padMat);
      pad2.position.set(i, 0.02, -3.9);
      this.group.add(pad2);
    }
  }

  private buildTransmons(): void {
    // Transmon Qubit Geometry: Dual-pad pocket capacitor + Josephson junction cross
    const transmonMatStandard = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.7,
      roughness: 0.3,
    });

    const transmonMatCore = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00a3cc,
      emissiveIntensity: 0.8,
      metalness: 0.4,
      roughness: 0.2,
    });

    this.qubitPositions.forEach((pos) => {
      const qGroup = new THREE.Group();
      qGroup.position.set(pos.x, 0.02, pos.z);

      // Capacitive pocket pad (square cutout)
      const padGeo = new THREE.BoxGeometry(0.26, 0.02, 0.26);
      const padMesh = new THREE.Mesh(padGeo, transmonMatStandard);
      qGroup.add(padMesh);

      // Superconducting core / Transmon island
      const coreGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16);
      const coreMesh = new THREE.Mesh(coreGeo, transmonMatCore.clone());
      coreMesh.position.y = 0.02;
      qGroup.add(coreMesh);

      this.qubitMeshes.push(coreMesh);
      this.group.add(qGroup);
    });
  }

  private buildCouplingBridges(): void {
    // Connect nearest-neighbor transmons according to heavy-hex rules
    const linePositions: number[] = [];
    const threshold = 0.95;

    for (let i = 0; i < this.qubitPositions.length; i++) {
      for (let j = i + 1; j < this.qubitPositions.length; j++) {
        const p1 = this.qubitPositions[i];
        const p2 = this.qubitPositions[j];
        const dist = Math.hypot(p1.x - p2.x, p1.z - p2.z);

        if (dist <= threshold) {
          linePositions.push(p1.x, 0.02, p1.z);
          linePositions.push(p2.x, 0.02, p2.z);
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    const material = new THREE.LineBasicMaterial({
      color: 0x005577,
      transparent: true,
      opacity: 0.6,
      linewidth: 1,
    });

    this.couplingLines = new THREE.LineSegments(geometry, material);
    this.group.add(this.couplingLines);
  }

  private setupSwapPackets(): void {
    // 4 Glowing Amber SWAP packets for non-adjacent routing in 12-bit mode
    const swapMat = new THREE.MeshStandardMaterial({
      color: 0xffb300,
      emissive: 0xff6f00,
      emissiveIntensity: 1.5,
    });

    for (let i = 0; i < 4; i++) {
      const packet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), swapMat);
      packet.visible = false;
      this.swapPackets.push(packet);
      this.group.add(packet);
    }
  }

  public setMode(is12Bit: boolean): void {
    this.is12BitMode = is12Bit;

    // In 12-bit mode, intermediate routing transmons turn amber (SWAP penalty)
    this.qubitMeshes.forEach((mesh, idx) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (is12Bit) {
        if (idx >= 12 && idx <= 32 && idx % 3 === 0) {
          // Routing bottleneck qubits
          mat.color.setHex(0xff9100);
          mat.emissive.setHex(0xff5500);
          mat.emissiveIntensity = 1.2;
        } else if (idx < 12) {
          mat.color.setHex(0x00e5ff);
          mat.emissive.setHex(0x0099bb);
          mat.emissiveIntensity = 0.9;
        } else {
          mat.color.setHex(0x1e3a5f);
          mat.emissive.setHex(0x002244);
          mat.emissiveIntensity = 0.3;
        }
      } else {
        // 4-bit mode: Compact, clean cyan direct layout
        if (idx < 4) {
          mat.color.setHex(0x00e5ff);
          mat.emissive.setHex(0x00a3cc);
          mat.emissiveIntensity = 1.0;
        } else {
          mat.color.setHex(0x1e293b);
          mat.emissive.setHex(0x0a192f);
          mat.emissiveIntensity = 0.2;
        }
      }
    });

    this.swapPackets.forEach((p) => (p.visible = is12Bit));
  }

  public triggerExcitation(): void {
    // Pulse animation across transmons
    this.qubitMeshes.forEach((mesh, idx) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const originalIntensity = mat.emissiveIntensity;
      mat.emissiveIntensity = 2.5;

      setTimeout(() => {
        mat.emissiveIntensity = originalIntensity;
      }, 300 + (idx % 12) * 40);
    });
  }

  public update(delta: number): void {
    if (this.is12BitMode) {
      this.packetTime += delta * 2.5;

      // Animate SWAP packets hopping between intermediate transmon pairs
      const pathNodes = [
        { x: -1.2, z: -0.8 },
        { x: -0.4, z: -0.2 },
        { x: 0.4, z: 0.3 },
        { x: 1.2, z: 0.9 },
        { x: 2.0, z: 1.4 },
      ];

      this.swapPackets.forEach((packet, idx) => {
        const t = (this.packetTime + idx * 0.25) % 1.0;
        const nodeIdx = Math.floor(t * (pathNodes.length - 1));
        const nextNode = pathNodes[nodeIdx + 1] || pathNodes[nodeIdx];
        const subT = (t * (pathNodes.length - 1)) % 1.0;

        const px = THREE.MathUtils.lerp(pathNodes[nodeIdx].x, nextNode.x, subT);
        const pz = THREE.MathUtils.lerp(pathNodes[nodeIdx].z, nextNode.z, subT);
        const py = 0.08 + Math.sin(subT * Math.PI) * 0.18; // Hop curve

        packet.position.set(px, py, pz);
      });
    }
  }
}
