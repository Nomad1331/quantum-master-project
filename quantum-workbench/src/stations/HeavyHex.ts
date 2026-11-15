import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, PointerInfo, Station, StationView } from '../engine/types';
import { EAGLE_COORDS, EAGLE_EDGES } from '../data/eagle127';
import { glowSprite, pick, textSprite } from '../engine/pick';

const S = 0.55;

/** measured on ibm_brisbane — Table II of the paper */
/**
 * Beat 04 — the lattice.
 *
 * The node positions and the 144 bonds are the real ibm_brisbane coupling map
 * (Qiskit's shipped backend configuration, coordinates and all). Nothing about
 * the topology here is illustrative: it is the device.
 */
export class HeavyHex implements Station {
  readonly id = 'heavy-hex';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [0.5, 10.4, 10.2],
    look: [0, 0, 0.1],
    fov: 33,
    bias: 0.09,
  };

  private engine: Engine;
  private nodes: THREE.InstancedMesh;
  private cores: THREE.InstancedMesh;
  private adj: number[][] = [];
  private world: THREE.Vector3[] = [];
  private a = 0;
  private b = 0;
  private path: number[] = [];
  private hopT = 0;
  private running = false;
  private packet: THREE.Sprite;
  private pathLine: THREE.LineSegments;
  private callouts: THREE.Sprite[] = [];

  constructor(engine: Engine) {
    this.engine = engine;

    // die — its own dark material: the shared silicon is too reflective here and
    // swamps the lattice
    const dieMat = new THREE.MeshPhysicalMaterial({
      color: 0x090b10,
      metalness: 0.35,
      roughness: 0.55,
      envMapIntensity: 0.35,
    });
    const die = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.34, 8.0), dieMat);
    die.position.y = -0.26;
    this.group.add(die);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.12, 8.4), engine.mat.steel);
    rim.position.y = -0.46;
    this.group.add(rim);

    // bond pads around the die — the detail that says "chip"
    const padGeo = new THREE.BoxGeometry(0.22, 0.02, 0.09);
    for (let i = 0; i < 26; i++) {
      const t = (i / 25 - 0.5) * 8.6;
      for (const z of [-3.85, 3.85]) {
        const p = new THREE.Mesh(padGeo, engine.mat.gold);
        p.position.set(t, -0.06, z);
        this.group.add(p);
      }
    }

    // geometry
    this.adj = Array.from({ length: 127 }, () => []);
    for (const [u, v] of EAGLE_EDGES) {
      this.adj[u].push(v);
      this.adj[v].push(u);
    }
    this.world = EAGLE_COORDS.map(
      ([x, y]) => new THREE.Vector3((x - 8) * S, 0.02, (y - 7) * S),
    );

    // bonds
    const bondPts: number[] = [];
    for (const [u, v] of EAGLE_EDGES) {
      const p = this.world[u];
      const q = this.world[v];
      bondPts.push(p.x, p.y, p.z, q.x, q.y, q.z);
    }
    const bondGeo = new THREE.BufferGeometry();
    bondGeo.setAttribute('position', new THREE.Float32BufferAttribute(bondPts, 3));
    this.group.add(new THREE.LineSegments(bondGeo, engine.mat.wireDim));

    // qubits
    this.nodes = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.05, 12),
      new THREE.MeshBasicMaterial({ toneMapped: false }),
      127,
    );
    this.cores = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.038, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xbfe9ff, toneMapped: false }),
      127,
    );
    const m = new THREE.Matrix4();
    this.world.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      this.nodes.setMatrixAt(i, m);
      m.makeTranslation(p.x, p.y + 0.05, p.z);
      this.cores.setMatrixAt(i, m);
      this.nodes.setColorAt(i, new THREE.Color(0x8b97a6));
    });
    this.group.add(this.nodes, this.cores);

    // the route itself, drawn over the lattice
    const pathGeo = new THREE.BufferGeometry();
    pathGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(127 * 6), 3));
    pathGeo.setDrawRange(0, 0);
    this.pathLine = new THREE.LineSegments(pathGeo, engine.mat.wireThermal);
    this.group.add(this.pathLine);

    // one amber callout per hop: the tax, named at every step of the detour
    for (let i = 0; i < 26; i++) {
      const c = textSprite('+1 SWAP', { color: '#ffc169', worldHeight: 0.115 });
      c.visible = false;
      this.callouts.push(c);
      this.group.add(c);
    }

    this.packet = glowSprite(0xffd08a, 0.6, 0);
    this.group.add(this.packet);



    this.route(6, 120);
  }

  // ---------------------------------------------------------------- graph
  private bfs(from: number, to: number): number[] {
    const prev = new Int16Array(127).fill(-1);
    const seen = new Uint8Array(127);
    const q = [from];
    seen[from] = 1;
    while (q.length) {
      const u = q.shift()!;
      if (u === to) break;
      for (const v of this.adj[u]) {
        if (!seen[v]) {
          seen[v] = 1;
          prev[v] = u;
          q.push(v);
        }
      }
    }
    if (!seen[to]) return [];
    const path = [to];
    let cur = to;
    while (cur !== from) {
      cur = prev[cur];
      if (cur < 0) return [];
      path.push(cur);
    }
    return path.reverse();
  }

  private route(a: number, b: number) {
    this.a = a;
    this.b = b;
    this.path = this.bfs(a, b);
    this.hopT = 0;
    this.callouts.forEach((c) => (c.visible = false));
    for (let i = 0; i < this.path.length - 1 && i < this.callouts.length; i++) {
      const p = this.world[this.path[i]];
      const q = this.world[this.path[i + 1]];
      this.callouts[i].position.set((p.x + q.x) / 2, (p.y + q.y) / 2 + 0.34, (p.z + q.z) / 2);
    }
    this.running = true;
    this.paint();
    this.paintPath();
  }

  private paintPath() {
    const attr = this.pathLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    let k = 0;
    for (let i = 0; i < this.path.length - 1; i++) {
      const p = this.world[this.path[i]];
      const q = this.world[this.path[i + 1]];
      attr.setXYZ(k++, p.x, p.y + 0.01, p.z);
      attr.setXYZ(k++, q.x, q.y + 0.01, q.z);
    }
    attr.needsUpdate = true;
    this.pathLine.geometry.setDrawRange(0, k);
  }

  private paint() {
    const onPath = new Set(this.path);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 127; i++) {
      let col = new THREE.Color(0x55606f);
      if (i === this.a || i === this.b) col = new THREE.Color(0xffffff);
      else if (onPath.has(i)) col = new THREE.Color(0xffae3b);
      this.nodes.setColorAt(i, col);
      const s = i === this.a || i === this.b ? 1.5 : onPath.has(i) ? 1.2 : 1;
      m.makeScale(s, 1, s);
      m.setPosition(this.world[i].x, this.world[i].y, this.world[i].z);
      this.nodes.setMatrixAt(i, m);
    }
    this.nodes.instanceColor!.needsUpdate = true;
    this.nodes.instanceMatrix.needsUpdate = true;
  }

  reset() {
    this.route(6, 120);
  }

  action(id: string) {
    if (id === 'route') {
      // a plausible detour, not the diameter of the whole chip: pick an endpoint
      // a few chevrons away so the SWAP tax reads as a real circuit, not a joke
      const a = Math.floor(Math.random() * 127);
      let best = a;
      let bestD = -1;
      for (let c = 0; c < 127; c++) {
        if (c === a) continue;
        const d = this.bfs(a, c).length - 1;
        if (d <= 9 && d > bestD) {
          bestD = d;
          best = c;
        }
      }
      this.route(a, best);
    }
    if (id === 'clear') {
      this.path = [];
      this.running = false;
      this.paint();
      this.paintPath();
    }
  }

  pointerDown(p: PointerInfo): boolean {
    const hits = pick(p.ndc, this.engine.camera, [this.nodes]);
    if (!hits.length) return false;
    const id = hits[0].instanceId;
    if (id === undefined) return false;
    if (this.pickNext === 'a' || id === this.a) {
      this.a = id;
      this.b = id;
      this.path = [];
      this.running = false;
      this.pickNext = 'b';
      this.paint();
    } else {
      this.route(this.a, id);
      this.pickNext = 'a';
    }
    return true;
  }

  private pickNext: 'a' | 'b' = 'a';

  update(_elapsed: number, dt: number) {
    if (!this.running || this.path.length < 2) {
      (this.packet.material as THREE.SpriteMaterial).opacity = 0;
      return;
    }
    this.hopT += dt;
    const seg = Math.floor(this.hopT / 0.28);
    const total = this.path.length - 1;
    if (seg > total) {
      this.running = false;
      (this.packet.material as THREE.SpriteMaterial).opacity = 0;
      return;
    }
    for (let i = 0; i <= Math.min(seg, this.callouts.length - 1); i++) this.callouts[i].visible = true;
    const t = Math.min(1, (this.hopT - seg * 0.28) / 0.28);
    const from = this.world[this.path[Math.min(seg, total)]];
    const to = this.world[this.path[Math.min(seg + 1, total)]];
    this.packet.position.lerpVectors(from, to, t).add(new THREE.Vector3(0, 0.09, 0));
    (this.packet.material as THREE.SpriteMaterial).opacity = 0.9;
  }

  private get hops() {
    return Math.max(0, this.path.length - 1);
  }

  view(): StationView {
    const hops = this.hops;
    return {
      big: { value: `${hops}`, caption: `bonds the state has to cross`, tone: 'thermal' },
      status: this.running ? 'ROUTING' : 'IDLE',
      metrics: [
        { label: 'Qubits', value: '127' },
        { label: 'Bonds', value: '144' },
        { label: 'Path', value: `${this.a} → ${this.b}` },
        { label: 'SWAPs, both ways', value: `${2 * hops}` },
        { label: 'CNOTs added', value: `${6 * hops}`, tone: 'hi' },
      ],
      panel: {
        title: 'Measured 12-bit circuit on Eagle r3',
        rows: [
          { k: 'logical depth', v: '11 cycles' },
          { k: 'compiled depth', v: '68 cycles', tone: 'hi' },
          { k: 'routing overhead', v: '+518%', tone: 'alert' },
          { k: 'ecr pulses', v: '7 → 19' },
          { k: 'fidelity, 4 → 12 bit', v: '98.2 → 59.3%' },
          { k: 'this route', v: `${hops} hops · ${6 * hops} CNOTs` },
        ],
      },
      note:
        'One SWAP is three CNOTs, and each hop is a SWAP there and back. The panel is the transpiler measurement; the route is a live walk on the same lattice, so the numbers are the same arithmetic.',
      actions: [
        { id: 'route', label: 'Route across the chip', kind: 'primary', kbd: 'Space' },
        { id: 'clear', label: 'Clear' },
      ],
    };
  }

  dispose() {
    // engine materials are shared — only the geometry belongs to this station
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh || (o as THREE.Line).isLine) m.geometry?.dispose();
    });
    for (const c of this.callouts) (c.material as THREE.SpriteMaterial).dispose();
    (this.packet.material as THREE.Material).dispose();
  }
}
