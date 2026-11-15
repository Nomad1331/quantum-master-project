import * as THREE from 'three';

/**
 * Procedural 3D Model: Luminous Quantum Bloch Sphere
 * Demonstrates single-qubit state vector |ψ⟩ dynamics:
 * |0⟩ (North pole), |1⟩ (South pole), |+⟩ (Equatorial superposition), and Phase Kickback azimuthal rotation.
 */
export class BlochSphereMesh {
  public group: THREE.Group;
  private stateVectorGroup: THREE.Group;
  private arrowShaft: THREE.Mesh;
  private arrowHead: THREE.Mesh;
  private particleCloud: THREE.Points;
  private targetTheta = 0; // Polar angle (0 = |0>, PI/2 = |+>, PI = |1>)
  private targetPhi = 0;   // Azimuthal angle (Phase kickback)
  private currentTheta = 0;
  private currentPhi = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'BlochSphere';
    this.stateVectorGroup = new THREE.Group();
    this.arrowShaft = new THREE.Mesh();
    this.arrowHead = new THREE.Mesh();
    this.particleCloud = new THREE.Points();

    this.buildSphere();
    this.buildAxesAndRings();
    this.buildStateVector();
    this.buildProbabilityCloud();
  }

  private buildSphere(): void {
    // Translucent glass sphere shell
    const sphereGeo = new THREE.SphereGeometry(3.0, 48, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      metalness: 0.2,
      wireframe: false,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    this.group.add(sphere);

    // Subtle inner glowing sphere core
    const innerGeo = new THREE.SphereGeometry(2.95, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x004466,
      transparent: true,
      opacity: 0.1,
      wireframe: true,
    });
    this.group.add(new THREE.Mesh(innerGeo, innerMat));
  }

  private buildAxesAndRings(): void {
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.45,
    });

    // Equator Ring (Superposition Plane)
    const eqCurve = new THREE.EllipseCurve(0, 0, 3.0, 3.0, 0, 2 * Math.PI, false, 0);
    const eqPoints = eqCurve.getPoints(64);
    const eqGeo = new THREE.BufferGeometry().setFromPoints(eqPoints);
    const eqRing = new THREE.LineLoop(eqGeo, ringMat);
    eqRing.rotation.x = Math.PI / 2;
    this.group.add(eqRing);

    // Meridian Ring 1 (XZ plane)
    const mer1Ring = new THREE.LineLoop(eqGeo, ringMat);
    this.group.add(mer1Ring);

    // Meridian Ring 2 (YZ plane)
    const mer2Ring = new THREE.LineLoop(eqGeo, ringMat);
    mer2Ring.rotation.y = Math.PI / 2;
    this.group.add(mer2Ring);

    // Coordinate Axes (X, Y, Z)
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.6,
    });

    const axisPoints = [
      // X-Axis (-3.8 to +3.8)
      new THREE.Vector3(-3.8, 0, 0), new THREE.Vector3(3.8, 0, 0),
      // Y-Axis (-3.8 to +3.8)
      new THREE.Vector3(0, 0, -3.8), new THREE.Vector3(0, 0, 3.8),
      // Z-Axis (-3.8 to +3.8)
      new THREE.Vector3(0, -3.8, 0), new THREE.Vector3(0, 3.8, 0),
    ];

    const axisGeo = new THREE.BufferGeometry().setFromPoints(axisPoints);
    const axes = new THREE.LineSegments(axisGeo, axisMat);
    this.group.add(axes);

    // Pole Marker Points (|0> North, |1> South)
    const markerMatNorth = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00a3cc,
      emissiveIntensity: 0.9,
    });
    const markerMatSouth = new THREE.MeshStandardMaterial({
      color: 0xff3b30,
      emissive: 0xcc0000,
      emissiveIntensity: 0.8,
    });

    const northMarker = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), markerMatNorth);
    northMarker.position.set(0, 3.0, 0);
    this.group.add(northMarker);

    const southMarker = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), markerMatSouth);
    southMarker.position.set(0, -3.0, 0);
    this.group.add(southMarker);
  }

  private buildStateVector(): void {
    // State Vector Arrow (|ψ⟩)
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00bfff,
      emissiveIntensity: 1.2,
      metalness: 0.6,
      roughness: 0.2,
    });

    // Shaft (Length 2.6)
    const shaftGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.6, 16);
    shaftGeo.translate(0, 1.3, 0); // Origin at base
    this.arrowShaft = new THREE.Mesh(shaftGeo, arrowMat);
    this.stateVectorGroup.add(this.arrowShaft);

    // Arrow Head Cone
    const headGeo = new THREE.ConeGeometry(0.14, 0.45, 16);
    headGeo.translate(0, 2.8, 0);
    this.arrowHead = new THREE.Mesh(headGeo, arrowMat);
    this.stateVectorGroup.add(this.arrowHead);

    this.group.add(this.stateVectorGroup);
  }

  private buildProbabilityCloud(): void {
    const count = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.PI / 2 + (Math.random() - 0.5) * 0.4;
      const phi = Math.random() * Math.PI * 2;
      const r = 2.9 + (Math.random() - 0.5) * 0.15;

      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.cos(theta);
      positions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size: 0.07,
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    this.particleCloud = new THREE.Points(geometry, material);
    this.group.add(this.particleCloud);
  }

  public setAngles(theta: number, phi: number): void {
    this.targetTheta = theta;
    this.targetPhi = phi;
  }

  public pulseHadamard(): void {
    // Rotate to equator (Superposition |+>)
    this.targetTheta = Math.PI / 2;
    this.targetPhi = 0;
  }

  public pulsePhaseKickback(bitMatch: boolean): void {
    // If bit matched (s · x = 1), rotate azimuthal phase by π (Phase Flip (-1))
    this.targetTheta = Math.PI / 2;
    this.targetPhi = bitMatch ? Math.PI : 0;
  }

  public resetToZero(): void {
    this.targetTheta = 0;
    this.targetPhi = 0;
  }

  public snapToCollapse(outcomeOne: boolean): void {
    // Wavefunction collapse to classical pole
    this.targetTheta = outcomeOne ? Math.PI : 0;
    this.targetPhi = 0;
  }

  public update(delta: number): void {
    // Smooth spherical interpolation of state vector
    this.currentTheta = THREE.MathUtils.lerp(this.currentTheta, this.targetTheta, delta * 5.0);
    this.currentPhi = THREE.MathUtils.lerp(this.currentPhi, this.targetPhi, delta * 5.0);

    // Convert polar spherical angles to Euler rotation
    this.stateVectorGroup.rotation.z = -this.currentTheta;
    this.stateVectorGroup.rotation.y = this.currentPhi;

    // Slowly rotate probability particle cloud around Z axis
    this.particleCloud.rotation.y += delta * 0.15;
  }
}
