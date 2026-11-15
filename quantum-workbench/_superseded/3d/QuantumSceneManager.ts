import * as THREE from 'three';
import { GoldenChandelierMesh } from './GoldenChandelierMesh';
import { EagleChip127QMesh } from './EagleChip127QMesh';
import { BlochSphereMesh } from './BlochSphereMesh';
import { OpticalFiberMesh } from './OpticalFiberMesh';

export type CameraPreset = 'cryostat' | 'chip' | 'bloch' | 'tamper';

interface CameraTarget {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
}

export class QuantumSceneManager {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;

  // 3D Assemblies
  public chandelier: GoldenChandelierMesh;
  public chip127Q: EagleChip127QMesh;
  public blochSphere: BlochSphereMesh;
  public opticalFiber: OpticalFiberMesh;

  // Lights
  private redWarningLight: THREE.PointLight;

  // Camera Management & Manual Orbit Control
  private currentCameraPreset: CameraPreset = 'cryostat';
  private targetCamera: CameraTarget;
  private currentLookAt: THREE.Vector3;
  private isUserInteracting = false;
  private pointerPrev = { x: 0, y: 0 };
  private orbitSpherical = new THREE.Spherical(17, Math.PI / 2.2, 0);
  private orbitCenter = new THREE.Vector3(0, 0.5, 0);

  private readonly PRESETS: Record<CameraPreset, CameraTarget> = {
    cryostat: {
      position: new THREE.Vector3(0, 2.0, 18.0),
      lookAt: new THREE.Vector3(0, 0.5, 0),
    },
    chip: {
      position: new THREE.Vector3(0, -4.8, 5.2),
      lookAt: new THREE.Vector3(0, -7.5, 0),
    },
    bloch: {
      position: new THREE.Vector3(14.0, 1.2, 7.5),
      lookAt: new THREE.Vector3(14.0, 0, 0),
    },
    tamper: {
      position: new THREE.Vector3(-14.0, 1.2, 8.5),
      lookAt: new THREE.Vector3(-14.0, 0, 0),
    },
  };

  private animationFrameId: number | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070c);
    this.scene.fog = new THREE.FogExp2(0x05070c, 0.018);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.currentLookAt = new THREE.Vector3(0, 0.5, 0);
    this.targetCamera = {
      position: this.PRESETS.cryostat.position.clone(),
      lookAt: this.PRESETS.cryostat.lookAt.clone(),
    };
    this.camera.position.copy(this.targetCamera.position);
    this.camera.lookAt(this.currentLookAt);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    // Red warning point light for Eve clamp
    this.redWarningLight = new THREE.PointLight(0xff1744, 0, 15);
    this.redWarningLight.position.set(-14.0, 1.5, 0);
    this.scene.add(this.redWarningLight);

    // Build Scene Contents
    this.setupLighting();
    this.setupLaboratoryGrid();

    // Mount Models
    this.chandelier = new GoldenChandelierMesh();
    this.scene.add(this.chandelier.group);

    this.chip127Q = new EagleChip127QMesh();
    this.chip127Q.group.position.set(0, -7.5, 0);
    this.scene.add(this.chip127Q.group);

    this.blochSphere = new BlochSphereMesh();
    this.blochSphere.group.position.set(14.0, 0, 0);
    this.scene.add(this.blochSphere.group);

    this.opticalFiber = new OpticalFiberMesh();
    this.opticalFiber.group.position.set(-14.0, 0, 0);
    this.scene.add(this.opticalFiber.group);

    // Event Listeners
    this.setupInteractivity();
    window.addEventListener('resize', this.onResize);

    // Start 60 FPS Render Loop
    this.animate();
  }

  private setupLighting(): void {
    // Studio Ambient Light
    const ambientLight = new THREE.AmbientLight(0x0a101d, 1.2);
    this.scene.add(ambientLight);

    // Main Key Spot Light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(10, 20, 15);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    // Cryostat Internal Gold Point Light
    const goldLight = new THREE.PointLight(0xffd700, 2.5, 12);
    goldLight.position.set(0, 0, 0);
    this.scene.add(goldLight);

    // Chip Cyan Accent Light
    const cyanLight = new THREE.PointLight(0x00e5ff, 2.0, 10);
    cyanLight.position.set(0, -6.5, 2.0);
    this.scene.add(cyanLight);

    // Bloch Sphere Soft Glow
    const blochLight = new THREE.PointLight(0x00bfff, 2.0, 10);
    blochLight.position.set(14.0, 1.0, 2.0);
    this.scene.add(blochLight);
  }

  private setupLaboratoryGrid(): void {
    // Infinite laboratory floor grid
    const grid = new THREE.GridHelper(80, 80, 0x00e5ff, 0x111c2e);
    grid.position.y = -8.2;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    this.scene.add(grid);
  }

  private setupInteractivity(): void {
    const el = this.renderer.domElement;

    el.addEventListener('pointerdown', (e) => {
      this.isUserInteracting = true;
      this.pointerPrev = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isUserInteracting) return;
      const dx = e.clientX - this.pointerPrev.x;
      const dy = e.clientY - this.pointerPrev.y;
      this.pointerPrev = { x: e.clientX, y: e.clientY };

      // Orbit camera around current lookAt point
      this.orbitSpherical.theta -= dx * 0.006;
      this.orbitSpherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.orbitSpherical.phi - dy * 0.006));

      // Calculate new camera position relative to current lookAt
      const offset = new THREE.Vector3().setFromSpherical(this.orbitSpherical);
      this.camera.position.copy(this.orbitCenter).add(offset);
      this.targetCamera.position.copy(this.camera.position);
    });

    window.addEventListener('pointerup', () => {
      this.isUserInteracting = false;
    });

    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomSpeed = 0.0025;
      this.orbitSpherical.radius = Math.max(2.5, Math.min(35.0, this.orbitSpherical.radius + e.deltaY * zoomSpeed));
      const offset = new THREE.Vector3().setFromSpherical(this.orbitSpherical);
      this.camera.position.copy(this.orbitCenter).add(offset);
      this.targetCamera.position.copy(this.camera.position);
    }, { passive: false });
  }

  private onResize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public setCameraPreset(preset: CameraPreset): void {
    this.currentCameraPreset = preset;
    const target = this.PRESETS[preset];
    this.targetCamera.position.copy(target.position);
    this.targetCamera.lookAt.copy(target.lookAt);
    this.orbitCenter.copy(target.lookAt);

    // Recompute spherical coordinate radius and orientation
    const rel = new THREE.Vector3().subVectors(target.position, target.lookAt);
    this.orbitSpherical.setFromVector3(rel);
  }

  public getCameraPreset(): CameraPreset {
    return this.currentCameraPreset;
  }

  public triggerBVPulse(): void {
    // 1. Microwave pulse travels down the cryostat
    this.chandelier.triggerMicrowavePulse();

    // 2. Transmon excitation on chip after pulse reaches mixing chamber (0.4s)
    setTimeout(() => {
      this.chip127Q.triggerExcitation();
    }, 400);

    // 3. Bloch sphere rotates into superposition and flips phase
    this.blochSphere.pulseHadamard();
    setTimeout(() => {
      this.blochSphere.pulsePhaseKickback(true);
    }, 600);
  }

  public setBitstringMode(is12Bit: boolean): void {
    this.chip127Q.setMode(is12Bit);
  }

  public toggleEve(active: boolean): void {
    this.opticalFiber.setEveActive(active);
    this.redWarningLight.intensity = active ? 3.5 : 0;

    if (active) {
      // Violent wavefunction collapse snaps the Bloch sphere vector to classical pole
      this.blochSphere.snapToCollapse(true);
    } else {
      this.blochSphere.pulseHadamard();
    }
  }

  private animate = (): void => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.1);

    // Update 3D Assemblies
    this.chandelier.update(delta);
    this.chip127Q.update(delta);
    this.blochSphere.update(delta);
    this.opticalFiber.update(delta);

    // Smooth Camera Glide Interpolation (when not manually dragging)
    if (!this.isUserInteracting) {
      this.camera.position.lerp(this.targetCamera.position, delta * 3.5);
      this.currentLookAt.lerp(this.targetCamera.lookAt, delta * 3.5);
      this.camera.lookAt(this.currentLookAt);
    } else {
      this.camera.lookAt(this.orbitCenter);
    }

    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onResize);
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
