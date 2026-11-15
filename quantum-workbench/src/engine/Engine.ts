import * as THREE from 'three';
import { buildEnvironment } from './env';
import { createMaterials, type Materials } from './materials';
import type { PointerInfo, Station } from './types';

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * One WebGL context for the whole bench. Stations swap their own group in and
 * out; nothing else about the renderer changes between beats.
 *
 * The camera is an art-directed framing per station plus a user orbit offset on
 * top of it. Dragging orbits, the wheel zooms, and both snap back to the
 * directed frame on R or on a station change — so a presenter can never lose
 * the composition on stage.
 */
export class Engine {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly mat: Materials;
  private renderer: THREE.WebGLRenderer;
  private container: HTMLElement;
  private clock = new THREE.Clock();

  private station: Station | null = null;
  private raf = 0;
  private running = false;

  // camera rig
  private camPos = new THREE.Vector3(0, 1, 16);
  private camLook = new THREE.Vector3(0, 0, 0);
  private camFov = 34;
  private camBias = 0;
  private tgtPos = new THREE.Vector3(0, 1, 16);
  private tgtLook = new THREE.Vector3(0, 0, 0);
  private tgtFov = 34;
  private tgtBias = 0;
  private transition = 1;
  private idle = 0;
  private dispmap = { w: 0, h: 0 };

  // user orbit: applied on top of the station frame
  private orbit = { yaw: 0, pitch: 0, zoom: 1 };
  private orbitTo = { yaw: 0, pitch: 0, zoom: 1 };

  private press = { active: false, consumed: false, moved: 0, x: 0, y: 0 };

  constructor(container: HTMLElement) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x07080a, 1);
    this.renderer.domElement.className = 'stage-canvas';
    this.renderer.domElement.style.cursor = 'grab';
    container.appendChild(this.renderer.domElement);

    this.mat = createMaterials();
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07080a);
    this.scene.environment = buildEnvironment(this.renderer);
    this.scene.environmentIntensity = 1;

    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 400);
    this.camera.position.copy(this.camPos);

    this.setupLights();
    this.attachEvents();
    this.resize();
  }

  private setupLights() {
    // The environment map does the material work; these shape the silhouettes.
    const key = new THREE.DirectionalLight(0xfff2dc, 2.4);
    key.position.set(6, 12, 9);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x9fd4ff, 1.1);
    rim.position.set(-9, 3, -8);
    this.scene.add(rim);

    const ambient = new THREE.AmbientLight(0x2a3240, 0.55);
    this.scene.add(ambient);

    const bounce = new THREE.DirectionalLight(0xffc98a, 0.25);
    bounce.position.set(0, -6, 4);
    this.scene.add(bounce);
  }

  // ---------------------------------------------------------------- stations

  setStation(next: Station, instant = false) {
    if (this.station) {
      this.station.group.visible = false;
      this.station.exit?.();
    }
    this.station = next;
    if (!this.scene.children.includes(next.group)) this.scene.add(next.group);
    next.group.visible = true;
    const c = next.cam;
    this.tgtPos.set(c.pos[0], c.pos[1], c.pos[2]);
    this.tgtLook.set(c.look[0], c.look[1], c.look[2]);
    this.tgtFov = c.fov;
    this.tgtBias = c.bias;
    this.resetOrbit();
    if (instant) {
      this.camPos.copy(this.tgtPos);
      this.camLook.copy(this.tgtLook);
      this.camFov = this.tgtFov;
      this.camBias = this.tgtBias;
      this.transition = 1;
    } else {
      this.transition = 0;
    }
    next.enter?.();
  }

  get current(): Station | null {
    return this.station;
  }

  /** re-read the active station's framing, e.g. after it switches to a close-up */
  refocus() {
    const s = this.station;
    if (!s) return;
    const c = s.cam;
    this.tgtPos.set(c.pos[0], c.pos[1], c.pos[2]);
    this.tgtLook.set(c.look[0], c.look[1], c.look[2]);
    this.tgtFov = c.fov;
    this.tgtBias = c.bias;
    this.resetOrbit();
    this.transition = 0;
  }

  resetOrbit() {
    this.orbitTo.yaw = 0;
    this.orbitTo.pitch = 0;
    this.orbitTo.zoom = 1;
  }

  get orbitIsHome() {
    return Math.abs(this.orbitTo.yaw) < 0.01 && Math.abs(this.orbitTo.pitch) < 0.01 && Math.abs(this.orbitTo.zoom - 1) < 0.01;
  }

  // ---------------------------------------------------------------- events

  private ndcFrom(e: PointerEvent | WheelEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1,
    );
  }

  private info(e: PointerEvent): PointerInfo {
    return { ndc: this.ndcFrom(e), clientX: e.clientX, clientY: e.clientY, shift: e.shiftKey };
  }

  private onPointerDown = (e: PointerEvent) => {
    this.idle = 0;
    const consumed = this.station?.pointerDown?.(this.info(e)) === true;
    this.press = { active: true, consumed, moved: 0, x: e.clientX, y: e.clientY };
    if (!consumed) this.renderer.domElement.style.cursor = 'grabbing';
  };

  private onPointerMove = (e: PointerEvent) => {
    this.station?.pointerMove?.(this.info(e));
    if (!this.press.active) {
      this.renderer.domElement.style.cursor = 'grab';
      return;
    }
    if (this.press.consumed) return;
    const dx = e.clientX - this.press.x;
    const dy = e.clientY - this.press.y;
    this.press.moved += Math.abs(dx) + Math.abs(dy);
    this.press.x = e.clientX;
    this.press.y = e.clientY;
    if (this.press.moved > 4) {
      this.orbitTo.yaw -= dx * 0.0052;
      this.orbitTo.pitch = clamp(this.orbitTo.pitch - dy * 0.0042, -0.85, 0.85);
      this.idle = 0;
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const wasClick = this.press.active && this.press.moved < 6;
    const consumed = this.press.consumed;
    this.press.active = false;
    this.press.consumed = false;
    this.renderer.domElement.style.cursor = 'grab';
    this.station?.pointerUp?.(this.info(e));
    if (wasClick && !consumed) this.station?.click?.(this.info(e));
  };

  private onWheel = (e: WheelEvent) => {
    this.idle = 0;
    if (this.station?.wheel) {
      this.station.wheel(e.deltaY);
      return;
    }
    this.orbitTo.zoom = clamp(this.orbitTo.zoom * (1 + e.deltaY * 0.0011), 0.42, 2.3);
  };

  private onResize = () => this.resize();

  private attachEvents() {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('resize', this.onResize);
  }

  resize() {
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    this.dispmap = { w, h };
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyViewOffset();
    this.camera.updateProjectionMatrix();
  }

  private applyViewOffset() {
    const { w, h } = this.dispmap;
    if (!w || !h) return;
    if (Math.abs(this.camBias) < 0.001) this.camera.clearViewOffset();
    else this.camera.setViewOffset(w, h, -this.camBias * w, 0, w, h);
  }

  // ---------------------------------------------------------------- loop

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    const tick = () => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const t = this.clock.elapsedTime;
      this.station?.update?.(t, dt);
      this.updateCamera(dt);
      this.renderer.render(this.scene, this.camera);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private updateCamera(dt: number) {
    if (this.transition < 1) {
      this.transition = Math.min(1, this.transition + dt / 0.72);
      const k = ease(this.transition);
      const p = new THREE.Vector3().copy(this.camPos).lerp(this.tgtPos, k);
      const l = new THREE.Vector3().copy(this.camLook).lerp(this.tgtLook, k);
      this.camPos.copy(p);
      this.camLook.copy(l);
      this.camFov += (this.tgtFov - this.camFov) * k;
      this.camBias += (this.tgtBias - this.camBias) * k;
    } else {
      this.idle += dt;
      // a breath, not a drift: keeps the composition locked for the projector
      const breathe = Math.sin(this.idle * 0.5) * 0.045;
      this.camPos.copy(this.tgtPos).add(new THREE.Vector3(0, breathe, 0));
      this.camLook.copy(this.tgtLook);
      this.camFov += (this.tgtFov - this.camFov) * Math.min(1, dt * 4);
      this.camBias += (this.tgtBias - this.camBias) * Math.min(1, dt * 4);
    }

    // user orbit, eased back toward the directed frame
    const k = Math.min(1, dt * 5.5);
    this.orbit.yaw += (this.orbitTo.yaw - this.orbit.yaw) * k;
    this.orbit.pitch += (this.orbitTo.pitch - this.orbit.pitch) * k;
    this.orbit.zoom += (this.orbitTo.zoom - this.orbit.zoom) * k;

    const off = new THREE.Vector3().subVectors(this.camPos, this.camLook);
    if (Math.abs(this.orbit.yaw) > 1e-4 || Math.abs(this.orbit.pitch) > 1e-4 || Math.abs(this.orbit.zoom - 1) > 1e-4) {
      const sph = new THREE.Spherical().setFromVector3(off);
      sph.theta += this.orbit.yaw;
      sph.phi = clamp(sph.phi + this.orbit.pitch, 0.12, Math.PI - 0.12);
      sph.radius *= this.orbit.zoom;
      off.setFromSpherical(sph);
    }

    this.camera.position.copy(this.camLook).add(off);
    this.camera.lookAt(this.camLook);
    if (Math.abs(this.camera.fov - this.camFov) > 0.001) {
      this.camera.fov = this.camFov;
      this.applyViewOffset();
      this.camera.updateProjectionMatrix();
    } else {
      this.applyViewOffset();
    }
  }

  // ---------------------------------------------------------------- helpers

  /** world → screen (0..1), for the few DOM labels that track a 3D point */
  project(v: THREE.Vector3): THREE.Vector3 {
    return v.clone().project(this.camera);
  }

  dispose() {
    this.stop();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('resize', this.onResize);
    this.station?.dispose?.();
    this.mat.dispose();
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }

  get size() {
    return this.dispmap;
  }
}
