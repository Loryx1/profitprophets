// Eine gemeinsame 3D-Bühne für Intro und Münzen-Reise: feste, durchsichtige
// Leinwand über der Seite, Kamera so eingestellt, dass 1 Welteinheit = 1 CSS-Pixel
// in der Bildebene z = 0 (Ursprung = Bildschirmmitte, y nach oben).
import * as THREE from 'three';
import { studioEnvironment } from './studio';

/** Rückgabe false = dieses Bild muss nicht neu gezeichnet werden. */
type Tick = (dt: number, now: number) => boolean | void;

export type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  env: THREE.Texture;
  canvas: HTMLCanvasElement;
  size: { w: number; h: number };
  add: (fn: Tick) => () => void;
  /** Bildschirmpunkt (CSS-Pixel, oben links) → Weltkoordinate in z = 0 */
  toWorld: (x: number, y: number) => THREE.Vector3;
};

let stage: Stage | null = null;

export function getStage(): Stage | null {
  if (stage) return stage;
  const canvas = document.createElement('canvas');
  canvas.className = 'stage3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  document.body.appendChild(canvas);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 20000);
  const size = { w: 0, h: 0 };

  const resize = () => {
    size.w = innerWidth;
    size.h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, size.w < 700 ? 1.75 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.position.set(0, 0, size.h / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.near = camera.position.z / 10;
    camera.far = camera.position.z * 10;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  const ticks = new Set<Tick>();
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 20));
    last = now;
    if (!ticks.size) return;
    let draw = false;
    ticks.forEach((fn) => {
      if (fn(dt, now) !== false) draw = true;
    });
    if (draw) renderer.render(scene, camera);
  });

  stage = {
    renderer,
    scene,
    camera,
    env,
    canvas,
    size,
    add(fn) {
      ticks.add(fn);
      return () => {
        ticks.delete(fn);
        // letztes Bild nicht stehen lassen
        if (!ticks.size) renderer.render(scene, camera);
      };
    },
    toWorld(x, y) {
      return new THREE.Vector3(x - size.w / 2, size.h / 2 - y, 0);
    },
  };
  if (new URLSearchParams(location.search).has('debug3d')) (window as unknown as { __stage: Stage }).__stage = stage;
  return stage;
}
