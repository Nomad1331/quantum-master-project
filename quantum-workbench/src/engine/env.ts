import * as THREE from 'three';

/**
 * A procedural studio environment, baked into an equirectangular map and run
 * through PMREM. No asset download: at presentation time the machine may be
 * offline, and polished gold with no environment reads as olive plastic.
 *
 * The layout is a product-photography set: a tall soft key on the upper left,
 * a warm bounce on the right, a dim floor, one hard rim strip at the top.
 */
export function buildEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  // base: near-black room with a slight vertical lift toward the ceiling
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#48525f');
  base.addColorStop(0.3, '#232932');
  base.addColorStop(0.55, '#11151b');
  base.addColorStop(0.8, '#0b0d11');
  base.addColorStop(1, '#1a1d22');
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  const soft = (x: number, y: number, r: number, rgb: string, strength: number) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${rgb},${strength})`);
    grad.addColorStop(0.45, `rgba(${rgb},${strength * 0.5})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };

  // key softbox — upper left, tall
  soft(250, 120, 300, '255,252,245', 0.95);
  // secondary fill — upper right, cooler and weaker
  soft(790, 150, 260, '190,214,255', 0.34);
  // warm bounce off the "table", right side
  soft(980, 380, 240, '255,176,96', 0.5);
  // faint left rim
  soft(40, 300, 180, '140,190,255', 0.2);

  // one hard strip light near the top — gives long specular streaks on the plates
  const strip = g.createLinearGradient(0, 30, 0, 46);
  strip.addColorStop(0, 'rgba(255,255,255,0)');
  strip.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  strip.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = strip;
  g.fillRect(120, 28, 760, 20);

  // A ring of soft lights around the horizon. Metals are pure specular: with a
  // dark horizon, a horizontal gold plate reflects black and reads as a ring.
  // These bars are what make the plate faces read as gold from above.
  const horizonBars: Array<[number, number, number]> = [
    [0.13, 150, 0.5],
    [0.36, 90, 0.34],
    [0.55, 120, 0.28],
    [0.78, 70, 0.3],
    [0.93, 110, 0.22],
  ];
  for (const [fx, w, strength] of horizonBars) {
    const cx = fx * W;
    const bar = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    bar.addColorStop(0, 'rgba(255,248,236,0)');
    bar.addColorStop(0.5, `rgba(255,248,236,${strength})`);
    bar.addColorStop(1, 'rgba(255,248,236,0)');
    g.fillStyle = bar;
    g.fillRect(cx - w / 2, H * 0.3, w, H * 0.36);
  }

  const tex = new THREE.Texture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}
