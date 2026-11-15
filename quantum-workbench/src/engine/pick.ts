import * as THREE from 'three';

const ray = new THREE.Raycaster();

/** Raycast a pointer in NDC against a set of objects (recursive). */
export function pick(
  ndc: THREE.Vector2,
  camera: THREE.Camera,
  objects: THREE.Object3D[],
): THREE.Intersection[] {
  ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(objects, true);
}

/**
 * Soft contact shadow: a radial-gradient disc laid under an object. Cheaper and
 * cleaner than a shadow map on a projector, and it stops the subject floating.
 */
export function contactShadow(radius: number, opacity = 0.55): THREE.Mesh {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.42, `rgba(0,0,0,${opacity * 0.62})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 1,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}

/** additive glow sprite — the cheap, correct way to fake emissive bloom */
export function glowSprite(color: number, size: number, opacity = 0.7): THREE.Sprite {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  const r = (color >> 16) & 255;
  const gr = (color >> 8) & 255;
  const b = color & 255;
  grad.addColorStop(0, `rgba(${r},${gr},${b},1)`);
  grad.addColorStop(0.3, `rgba(${r},${gr},${b},0.55)`);
  grad.addColorStop(1, `rgba(${r},${gr},${b},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** frame-rate independent easing factor */
export const damp = (dt: number, rate: number) => 1 - Math.exp(-rate * dt);

/**
 * A crisp label in world space. Used sparingly — only where a 3D object has to
 * name itself on a projector and a DOM label would drift out of place.
 */
export function textSprite(
  text: string,
  opts: { color?: string; worldHeight?: number; weight?: number; track?: number } = {},
): THREE.Sprite {
  const color = opts.color ?? '#c9d3e0';
  const worldHeight = opts.worldHeight ?? 0.26;
  const fontPx = 64;
  const track = opts.track ?? 6;
  const font = `${opts.weight ?? 500} ${fontPx}px "IBM Plex Mono", ui-monospace, monospace`;

  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  g.font = font;
  const chars = [...text];
  const width = Math.ceil(chars.reduce((a, ch) => a + g.measureText(ch).width + track, 0)) + 40;
  c.width = width;
  c.height = fontPx * 1.9;
  const g2 = c.getContext('2d')!;
  g2.font = font;
  g2.textBaseline = 'middle';
  g2.fillStyle = color;
  let x = 20;
  for (const ch of chars) {
    g2.fillText(ch, x, c.height / 2);
    x += g2.measureText(ch).width + track;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(mat);
  const aspect = c.width / c.height;
  sprite.scale.set(worldHeight * aspect, worldHeight, 1);
  sprite.renderOrder = 10;
  return sprite;
}
