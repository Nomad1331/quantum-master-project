import * as THREE from 'three';
import type { Engine } from '../engine/Engine';
import type { CamTarget, Station, StationView } from '../engine/types';
import { createChandelier, type Chandelier } from './chandelier';

/** The screen the projector sits on before the talk starts. */
export class Standby implements Station {
  readonly id = 'standby';
  readonly group = new THREE.Group();
  cam: CamTarget = {
    pos: [1.0, 1.5, 20.4],
    look: [0, 0.1, 0],
    fov: 32,
    bias: 0.27,
  };

  private chandelier: Chandelier;
  private spin = 0;

  constructor(engine: Engine) {
    this.chandelier = createChandelier(engine.mat);
    this.chandelier.group.rotation.y = -0.5;
    this.chandelier.setCold(0.28);
    this.group.add(this.chandelier.group);
  }

  view(): StationView {
    return {};
  }

  update(elapsed: number, dt: number) {
    this.spin += dt * 0.045;
    this.chandelier.group.rotation.y = -0.5 + Math.sin(this.spin) * 0.55;
    this.chandelier.group.position.y = Math.sin(this.spin * 1.6) * 0.06;
    this.chandelier.update(elapsed, dt);
  }

  dispose() {
    this.chandelier.dispose();
  }
}
