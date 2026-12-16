// Goldmünze aus Geometrie: geriffelter Rand, erhabener Randring, geprägtes Motiv.
// Das Relief entsteht als Höhenkarte im Canvas und wird zur Normal-Map umgerechnet.
// Vorderseite: Eichenzweig mit Perlrand. Rückseite: Wertziffer „1“.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const COIN_THICKNESS = 0.13;

function heightToNormal(h: Float32Array, w: number, hgt: number, strength: number, wrapX = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = hgt;
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, hgt);
  const at = (x: number, y: number) => {
    if (wrapX) x = (x + w) % w;
    else x = Math.min(w - 1, Math.max(0, x));
    y = Math.min(hgt - 1, Math.max(0, y));
    return h[y * w + x];
  };
  for (let y = 0; y < hgt; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      // Canvas-y zeigt nach unten, Textur-v nach oben (flipY): daher +dy
      let nx = -dx, ny = dy, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

function drawRelief(draw: (g: CanvasRenderingContext2D, s: number) => void, size = 512, blur = 2.2) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, size, size);
  g.filter = `blur(${blur}px)`;
  draw(g, size);
  g.filter = 'none';
  const d = g.getImageData(0, 0, size, size).data;
  const h = new Float32Array(size * size);
  for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255;
  return h;
}

function beadRing(g: CanvasRenderingContext2D, s: number, r: number, n: number, dot: number, v = 200) {
  g.fillStyle = `rgb(${v},${v},${v})`;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.beginPath();
    g.arc(s / 2 + Math.cos(a) * r * s / 2, s / 2 + Math.sin(a) * r * s / 2, dot * s / 2, 0, Math.PI * 2);
    g.fill();
  }
}

function leaf(g: CanvasRenderingContext2D, x: number, y: number, len: number, wid: number, rot: number) {
  // Eichenblatt: gebuchteter Rand aus mehreren Lappen
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(0, 0);
  const lobes = 4;
  for (let i = 0; i < lobes; i++) {
    const t0 = i / lobes, t1 = (i + 1) / lobes;
    const w0 = wid * Math.sin(Math.PI * (t0 * 0.9 + 0.05)), w1 = wid * Math.sin(Math.PI * (t1 * 0.9 + 0.05));
    g.quadraticCurveTo(len * (t0 + 0.6 / lobes), -w0 * 1.25 - wid * 0.15, len * t1, -w1 * 0.75);
  }
  g.quadraticCurveTo(len * 1.04, 0, len, 0.0);
  for (let i = lobes - 1; i >= 0; i--) {
    const t0 = (i + 1) / lobes, t1 = i / lobes;
    const w0 = wid * Math.sin(Math.PI * (t0 * 0.9 + 0.05)), w1 = wid * Math.sin(Math.PI * (t1 * 0.9 + 0.05));
    g.quadraticCurveTo(len * (t1 + 0.4 / lobes), w0 * 1.25 + wid * 0.15, len * t1, w1 * 0.75);
  }
  g.closePath();
  g.fill();
  // Mittelrippe vertieft
  g.strokeStyle = 'rgb(120,120,120)';
  g.lineWidth = wid * 0.12;
  g.beginPath();
  g.moveTo(len * 0.05, 0);
  g.lineTo(len * 0.92, 0);
  g.stroke();
  g.restore();
}

function frontRelief(g: CanvasRenderingContext2D, s: number) {
  // Feld leicht vertieft, Perlrand, feiner Innenring
  g.fillStyle = 'rgb(40,40,40)';
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.47, 0, Math.PI * 2);
  g.fill();
  beadRing(g, s, 0.82, 64, 0.018);
  g.strokeStyle = 'rgb(170,170,170)';
  g.lineWidth = s * 0.006;
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.375, 0, Math.PI * 2);
  g.stroke();
  // Eichenzweig
  g.fillStyle = 'rgb(255,255,255)';
  g.strokeStyle = 'rgb(255,255,255)';
  g.lineCap = 'round';
  g.lineWidth = s * 0.016;
  g.beginPath();
  g.moveTo(s * 0.4, s * 0.72);
  g.quadraticCurveTo(s * 0.47, s * 0.52, s * 0.55, s * 0.36);
  g.stroke();
  leaf(g, s * 0.47, s * 0.52, s * 0.2, s * 0.06, -2.2);
  leaf(g, s * 0.5, s * 0.47, s * 0.22, s * 0.065, -0.55);
  leaf(g, s * 0.53, s * 0.4, s * 0.17, s * 0.05, -1.35);
  // Eichel
  g.fillStyle = 'rgb(235,235,235)';
  g.beginPath();
  g.ellipse(s * 0.39, s * 0.62, s * 0.035, s * 0.05, 0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgb(255,255,255)';
  g.beginPath();
  g.ellipse(s * 0.41, s * 0.585, s * 0.042, s * 0.026, 0.5, 0, Math.PI * 2);
  g.fill();
}

function backRelief(g: CanvasRenderingContext2D, s: number) {
  g.fillStyle = 'rgb(40,40,40)';
  g.beginPath();
  g.arc(s / 2, s / 2, s * 0.47, 0, Math.PI * 2);
  g.fill();
  beadRing(g, s, 0.82, 64, 0.018);
  g.fillStyle = 'rgb(255,255,255)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${s * 0.46}px Georgia, 'Times New Roman', serif`;
  g.fillText('1', s / 2, s * 0.49);
  g.fillStyle = 'rgb(200,200,200)';
  g.fillRect(s * 0.37, s * 0.69, s * 0.26, s * 0.012);
}

function reedingNormal() {
  const w = 1024, h = 4;
  const height = new Float32Array(w * h);
  for (let x = 0; x < w; x++) {
    const v = 0.5 + 0.5 * Math.cos((x / w) * Math.PI * 2 * 150);
    for (let y = 0; y < h; y++) height[y * w + x] = v;
  }
  return heightToNormal(height, w, h, 3.2, true);
}

export type CoinKit = {
  geometry: THREE.BufferGeometry;
  materials: THREE.Material[];
  dispose: () => void;
};

let shared: CoinKit | null = null;

/** Münze mit Radius 1, Achse = +Y (Vorderseite zeigt nach +Y). Wird einmal gebaut und geteilt. */
export function createCoinKit(env: THREE.Texture): CoinKit {
  if (shared) return shared;
  shared = buildCoinKit(env);
  return shared;
}

function buildCoinKit(env: THREE.Texture): CoinKit {
  const t = COIN_THICKNESS;
  const side = new THREE.CylinderGeometry(1, 1, t, 96, 1, true);
  const top = new THREE.CircleGeometry(0.985, 96);
  top.rotateX(-Math.PI / 2);
  top.translate(0, t / 2, 0);
  const bottom = new THREE.CircleGeometry(0.985, 96);
  bottom.rotateX(Math.PI / 2);
  bottom.translate(0, -t / 2, 0);
  // Rand-Wulst außen (gerundete Kante) und erhabener Ring auf beiden Seiten
  const edgeTop = new THREE.TorusGeometry(0.985, 0.022, 8, 96);
  edgeTop.rotateX(Math.PI / 2);
  edgeTop.translate(0, t / 2, 0);
  const edgeBottom = edgeTop.clone();
  edgeBottom.translate(0, -t, 0);
  const ringTop = new THREE.TorusGeometry(0.9, 0.035, 10, 96);
  ringTop.rotateX(Math.PI / 2);
  ringTop.translate(0, t / 2 + 0.005, 0);
  const ringBottom = ringTop.clone();
  ringBottom.translate(0, -t - 0.01, 0);
  const rims = mergeGeometries([edgeTop, edgeBottom, ringTop, ringBottom]);
  const geometry = mergeGeometries([side, top, bottom, rims!], true)!;

  const front = heightToNormal(drawRelief(frontRelief, 384, 1.7), 384, 384, 4.5);
  const back = heightToNormal(drawRelief(backRelief, 384, 1.7), 384, 384, 4.5);
  const reed = reedingNormal();

  const gold = new THREE.Color('#d8b067');
  const base = { color: gold, metalness: 1, envMap: env, envMapIntensity: 1.25 };
  const materials = [
    new THREE.MeshStandardMaterial({ ...base, roughness: 0.34, normalMap: reed, normalScale: new THREE.Vector2(1, 1) }),
    new THREE.MeshStandardMaterial({ ...base, roughness: 0.26, normalMap: front, normalScale: new THREE.Vector2(1.1, 1.1) }),
    new THREE.MeshStandardMaterial({ ...base, roughness: 0.26, normalMap: back, normalScale: new THREE.Vector2(1.1, 1.1) }),
    new THREE.MeshStandardMaterial({ ...base, roughness: 0.2 }),
  ];
  [side, top, bottom, edgeTop, edgeBottom, ringTop, ringBottom, rims!].forEach((g) => g.dispose());
  return {
    geometry,
    materials,
    dispose() {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      [front, back, reed].forEach((tx) => tx.dispose());
    },
  };
}
