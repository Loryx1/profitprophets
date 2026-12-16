// Spielbrett in Echtzeit-3D (three.js), helle Fassung.
// Ein bedrucktes Spielbrett mit Landschaft (Wiesen, Höhenlinien, Teich, Haine, Häuser).
// Der Weg besteht aus einzelnen Spielfeldern: 16 Hauptfelder mit Symbol und Namen,
// dazwischen kleine farbige Schrittfelder. Wegform nach der Skizze des Nutzers (09.12.2026).
// Gezeichnet wird nur, wenn sich etwas bewegt (Kamera, Figur, Scheibe, Hover).
import * as THREE from 'three';
import { studioEnvironment, contactShadowTexture } from '../three/studio';
import type { Field } from '../../data/board';

export type BoardScene = {
  ready: Promise<void>;
  /** Dreht die Scheibe, liefert den Index der zugeteilten Figur. */
  spin(): Promise<number>;
  /** Stellt die Figur auf das Startfeld (mit Abstieg). */
  placePiece(piece: number, instant?: boolean): Promise<void>;
  /** Geht Feld für Feld bis `to`. */
  walkTo(to: number): Promise<void>;
  /** Setzt Figur und Kamera sofort auf Feld `i` (Rückkehr von einer Detailseite). */
  jumpTo(i: number): void;
  setMode(mode: 'overview' | 'follow'): void;
  setEntrance(p: number): void;
  setActive(active: boolean): void;
  /** Bildschirmposition (CSS-Pixel relativ zur Leinwand) der Oberseite eines Felds. */
  project(i: number): { x: number; y: number; visible: boolean };
  /** Kamera ruht? */
  settled(): boolean;
  onPick(fn: (hit: { type: 'wheel' } | { type: 'field'; index: number }) => void): void;
  onFrame(fn: () => void): void;
  setClickable(fn: (hit: { type: 'wheel' } | { type: 'field'; index: number }) => boolean): void;
  setNext(i: number | null): void;
  current(): number;
  reset(): void;
};

const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------------------------------------------------------------- Weg
// Skizze des Nutzers in Pixeln: oben herein, ein Schlenker, eine Schleife links um
// den Teich, ein großer Bogen rechts, unten hinaus. K rechnet in Welteinheiten um.
const SKETCH: [number, number][] = [
  [545, 10], [530, 45], [470, 70], [435, 100], [465, 135], [545, 160], [605, 195], [612, 232],
  [570, 258], [470, 262], [370, 268], [305, 292], [278, 340], [292, 395], [340, 425], [392, 405],
  [412, 360], [445, 330], [540, 322], [625, 330], [662, 370], [660, 420], [625, 452], [545, 465],
  [470, 488], [452, 520], [490, 545], [580, 545], [650, 560], [685, 600], [690, 640],
];
const K = 4.4;
const WAY = SKETCH.map(([x, y]) => new THREE.Vector3((x - 480) * K, 0, (y - 325) * K));
const WAY_CURVE = new THREE.CatmullRomCurve3(WAY, false, 'centripetal');
const TRACK_LEN = WAY_CURVE.getLength();
const _p = new THREE.Vector3(), _t = new THREE.Vector3();
/** Punkt und Laufrichtung auf dem Weg: x, z, tx, tz. Vor dem Anfang und nach dem Ende geradeaus weiter. */
function trackAt(s: number): [number, number, number, number] {
  const u = clamp(s / TRACK_LEN);
  WAY_CURVE.getPointAt(u, _p);
  WAY_CURVE.getTangentAt(u, _t);
  const l = Math.hypot(_t.x, _t.z) || 1;
  const tx = _t.x / l, tz = _t.z / l;
  const over = s < 0 ? s : s > TRACK_LEN ? s - TRACK_LEN : 0;
  return [_p.x + tx * over, _p.z + tz * over, tx, tz];
}

const WAY_W = 200; // Breite der Felder
const STEP_H = 6; // Höhe der Schrittfelder über dem Brett
const PH = 11; // Höhe der Hauptfelder: hier steht die Figur
const GAP = 14; // Fuge zwischen zwei Feldern
// Brett: halbe Breite und Tiefe, Stärke, Eckradius
const BX = 1560, BZ = 1600, BT = 30, BR = 130;
// Drehscheibe oben links neben dem Anfang des Wegs
const WR = 210;
const WHEEL = { x: -748, z: -946 };

/** Ein Feld als Kachel, die der Krümmung des Wegs folgt.
 *  Gruppe 0 = Oberseite (UV: u quer, v in Laufrichtung), Gruppe 1 = Fase, Seiten, Stirnflächen. */
function tileGeometry(s0: number, s1: number, w: number, h: number, steps = 12) {
  const hw = w / 2, b = 3;
  const prof: [number, number][] = [[-hw, 0], [-hw, h - b], [-hw + b, h], [hw - b, h], [hw, h - b], [hw, 0]];
  const P = prof.length;
  const pos: number[] = [], uv: number[] = [], top: number[] = [], rest: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const [x, z, tx, tz] = trackAt(s0 + ((s1 - s0) * i) / steps);
    for (const [o, y] of prof) {
      pos.push(x - tz * o, y, z + tx * o);
      uv.push((o + hw) / w, i / steps);
    }
  }
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < P - 1; k++) {
      const a = i * P + k, bb = a + 1, c = a + P, d = c + 1;
      (k === 2 ? top : rest).push(a, bb, c, bb, d, c);
    }
  // Stirnflächen mit eigenen Ecken (harte Kante)
  const cap = (i: number, front: boolean) => {
    const base = pos.length / 3;
    for (let k = 0; k < P; k++) {
      const j = (i * P + k) * 3;
      pos.push(pos[j], pos[j + 1], pos[j + 2]);
      uv.push(0, 0);
    }
    for (let k = 1; k < P - 1; k++) front ? rest.push(base, base + k, base + k + 1) : rest.push(base, base + k + 1, base + k);
  };
  cap(0, false);
  cap(steps, true);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([...top, ...rest]);
  geo.addGroup(0, top.length, 0);
  geo.addGroup(top.length, rest.length, 1);
  geo.computeVertexNormals();
  return geo;
}
/** Flaches Band entlang des Wegs (Leuchtrand für das nächste Feld). */
function stripGeometry(s0: number, s1: number, w: number, y: number, steps = 14) {
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const [x, z, tx, tz] = trackAt(s0 + ((s1 - s0) * i) / steps);
    pos.push(x + (tz * w) / 2, y, z - (tx * w) / 2, x - (tz * w) / 2, y, z + (tx * w) / 2);
  }
  for (let i = 0; i < steps; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}
function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** Fester Zufall: die Landschaft sieht bei jedem Besuch gleich aus. */
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- Texturen
const SERIF = "'Noto Serif Display Variable', Georgia, serif";

function canvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')!] as const;
}
function tex(c: HTMLCanvasElement, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}
/** Text in einen Kreis setzen, ein- oder zweizeilig, Größe automatisch. */
function fitText(g: CanvasRenderingContext2D, text: string, size: number, maxW: number, weight = 500, italic = false) {
  const words = text.split(' ');
  let lines = [text];
  let fs = size;
  const font = (s: number) => `${italic ? 'italic ' : ''}${weight} ${s}px ${SERIF}`;
  g.font = font(fs);
  if (g.measureText(text).width > maxW && words.length > 1) {
    // beste Zweiteilung
    let best = 1, bestW = Infinity;
    for (let k = 1; k < words.length; k++) {
      const w = Math.max(g.measureText(words.slice(0, k).join(' ')).width, g.measureText(words.slice(k).join(' ')).width);
      if (w < bestW) (bestW = w), (best = k);
    }
    lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
  }
  // lange Einzelwörter mit weichem Trennstrich
  if (lines.length === 1 && g.measureText(text).width > maxW && text.length > 12 && text.includes('aufbau')) {
    lines = [text.replace('aufbau', '-'), 'aufbau'];
  }
  while (fs > 18 && Math.max(...lines.map((l) => g.measureText(l).width)) > maxW) {
    fs -= 2;
    g.font = font(fs);
  }
  return { lines, fs };
}
function drawLines(g: CanvasRenderingContext2D, lines: string[], fs: number, cx: number, cy: number) {
  const lh = fs * 1.08;
  const y0 = cy - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => g.fillText(l, cx, y0 + i * lh));
}

type Ctx = CanvasRenderingContext2D;
type Look = { bg: string; ink: string; inkMetal: boolean; frame: string };
const LOOKS: Record<Field['kind'], Look> = {
  start: { bg: '#eadfc8', ink: '#24372e', inkMetal: false, frame: '#a8834d' },
  filler: { bg: '#f9f6ef', ink: '#24372e', inkMetal: false, frame: '#b7a07a' },
  life: { bg: '#24372e', ink: '#dcc08a', inkMetal: true, frame: '#dcc08a' },
  goal: { bg: '#5f7356', ink: '#fbf8f2', inkMetal: false, frame: '#e7cf9c' },
};

function grain(g: Ctx, w: number, h: number, alpha: number, n: number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 0.8})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
  }
}

/** Symbole der Felder als Linienzeichnung im Feld -1 … 1 (y nach unten). */
function drawIcon(g: Ctx, name: string, cx: number, cy: number, size: number) {
  const k = size / 2;
  g.save();
  g.translate(cx, cy);
  g.scale(k, k);
  g.lineWidth = 0.13;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const B = () => g.beginPath();
  const line = (pts: number[]) => {
    B();
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.stroke();
  };
  const circle = (x: number, y: number, r: number, fill = false) => {
    B();
    g.arc(x, y, r, 0, Math.PI * 2);
    fill ? g.fill() : g.stroke();
  };
  switch (name) {
    case 'flag': {
      line([-0.5, 0.95, -0.5, -0.95]);
      B();
      g.moveTo(-0.5, -0.9);
      g.quadraticCurveTo(0.1, -1.05, 0.75, -0.62);
      g.quadraticCurveTo(0.1, -0.35, -0.5, -0.25);
      g.closePath();
      g.fill();
      break;
    }
    case 'briefcase': {
      B(); g.roundRect(-0.9, -0.42, 1.8, 1.22, 0.14); g.stroke();
      B(); g.roundRect(-0.32, -0.75, 0.64, 0.33, 0.08); g.stroke();
      line([-0.9, 0.08, 0.9, 0.08]);
      circle(0, 0.08, 0.08, true);
      break;
    }
    case 'sprout': {
      for (const y of [0.82, 0.56, 0.3]) {
        B(); g.ellipse(0, y, 0.62, 0.16, 0, 0, Math.PI * 2); g.stroke();
      }
      line([0, 0.14, 0, -0.55]);
      B(); g.moveTo(0, -0.3); g.quadraticCurveTo(-0.62, -0.38, -0.66, -0.92); g.quadraticCurveTo(-0.1, -0.86, 0, -0.3); g.fill();
      B(); g.moveTo(0, -0.5); g.quadraticCurveTo(0.5, -0.56, 0.58, -0.98); g.quadraticCurveTo(0.12, -0.98, 0, -0.5); g.fill();
      break;
    }
    case 'key': {
      circle(-0.48, 0, 0.36);
      line([-0.12, 0, 0.92, 0]);
      line([0.58, 0, 0.58, 0.32]);
      line([0.82, 0, 0.82, 0.24]);
      break;
    }
    case 'mountain': {
      B(); g.moveTo(-1, 0.78); g.lineTo(-0.38, -0.32); g.lineTo(0, 0.22); g.lineTo(0.38, -0.12); g.lineTo(1, 0.78); g.closePath(); g.stroke();
      circle(0.52, -0.66, 0.2, true);
      break;
    }
    case 'compass': {
      circle(0, 0, 0.9);
      B(); g.moveTo(0, -0.66); g.lineTo(0.2, 0); g.lineTo(-0.2, 0); g.closePath(); g.fill();
      B(); g.moveTo(0, 0.66); g.lineTo(0.2, 0); g.lineTo(-0.2, 0); g.closePath(); g.stroke();
      break;
    }
    case 'rings': {
      circle(-0.3, 0.14, 0.5);
      circle(0.3, 0.14, 0.5);
      B(); g.moveTo(-0.3, -0.5); g.lineTo(-0.16, -0.66); g.lineTo(-0.3, -0.84); g.lineTo(-0.44, -0.66); g.closePath(); g.fill();
      break;
    }
    case 'umbrella': {
      B();
      g.moveTo(-0.95, -0.05);
      g.arc(0, -0.05, 0.95, Math.PI, Math.PI * 2);
      for (let i = 0; i < 3; i++) {
        const x0 = 0.95 - i * 0.633;
        g.quadraticCurveTo(x0 - 0.316, -0.3, x0 - 0.633, -0.05);
      }
      g.closePath();
      g.fill();
      B(); g.moveTo(0, -0.05); g.lineTo(0, 0.72); g.arc(0.2, 0.72, 0.2, Math.PI, 0, true); g.stroke();
      break;
    }
    case 'city': {
      B(); g.rect(-0.92, -0.05, 0.5, 0.9); g.stroke();
      B(); g.rect(-0.3, -0.75, 0.56, 1.6); g.stroke();
      B(); g.rect(0.38, -0.32, 0.54, 1.17); g.stroke();
      for (const [x, y] of [[-0.02, -0.45], [-0.02, -0.12], [-0.02, 0.21], [0.65, -0.02], [0.65, 0.3], [-0.67, 0.25]]) {
        B(); g.rect(x - 0.07, y - 0.07, 0.14, 0.14); g.fill();
      }
      break;
    }
    case 'house': {
      B(); g.moveTo(-0.78, 0.88); g.lineTo(-0.78, -0.08); g.lineTo(0, -0.82); g.lineTo(0.78, -0.08); g.lineTo(0.78, 0.88); g.closePath(); g.stroke();
      B(); g.rect(-0.2, 0.32, 0.4, 0.56); g.fill();
      break;
    }
    case 'fork': {
      line([0, 0.95, 0, 0.15]);
      B(); g.moveTo(0, 0.15); g.quadraticCurveTo(0, -0.25, -0.62, -0.62); g.stroke();
      B(); g.moveTo(0, 0.15); g.quadraticCurveTo(0, -0.25, 0.62, -0.62); g.stroke();
      line([-0.28, -0.72, -0.66, -0.66, -0.6, -0.3]);
      line([0.28, -0.72, 0.66, -0.66, 0.6, -0.3]);
      break;
    }
    case 'birds': {
      const bird = (x: number, y: number, sz: number) => {
        B();
        g.moveTo(x - sz, y);
        g.quadraticCurveTo(x - sz * 0.5, y - sz * 0.7, x, y);
        g.quadraticCurveTo(x + sz * 0.5, y - sz * 0.7, x + sz, y);
        g.stroke();
      };
      bird(-0.32, 0.3, 0.52);
      bird(0.42, -0.32, 0.36);
      break;
    }
    case 'hourglass': {
      line([-0.62, -0.9, 0.62, -0.9]);
      line([-0.62, 0.9, 0.62, 0.9]);
      B(); g.moveTo(-0.5, -0.9); g.quadraticCurveTo(-0.5, -0.25, 0, 0); g.quadraticCurveTo(-0.5, 0.25, -0.5, 0.9); g.stroke();
      B(); g.moveTo(0.5, -0.9); g.quadraticCurveTo(0.5, -0.25, 0, 0); g.quadraticCurveTo(0.5, 0.25, 0.5, 0.9); g.stroke();
      B(); g.moveTo(-0.34, 0.84); g.lineTo(0, 0.5); g.lineTo(0.34, 0.84); g.closePath(); g.fill();
      break;
    }
    case 'sunset': {
      line([-1, 0.4, 1, 0.4]);
      B(); g.arc(0, 0.4, 0.46, Math.PI, Math.PI * 2); g.closePath(); g.fill();
      for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) {
        const ang = -Math.PI / 2 + a * 2.2;
        line([Math.cos(ang) * 0.62, 0.4 + Math.sin(ang) * 0.62, Math.cos(ang) * 0.86, 0.4 + Math.sin(ang) * 0.86]);
      }
      line([-0.55, 0.68, 0.55, 0.68]);
      line([-0.3, 0.92, 0.3, 0.92]);
      break;
    }
    case 'anchor': {
      circle(0, -0.74, 0.17);
      line([0, -0.57, 0, 0.9]);
      line([-0.42, -0.3, 0.42, -0.3]);
      B(); g.arc(0, 0.22, 0.68, 0.05 * Math.PI, 0.95 * Math.PI); g.stroke();
      line([-0.86, 0.12, -0.68, 0.32, -0.46, 0.2]);
      line([0.86, 0.12, 0.68, 0.32, 0.46, 0.2]);
      break;
    }
    case 'star': {
      B();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.4 : 0.95;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
      break;
    }
  }
  g.restore();
}

/** Oberseite eines Hauptfelds: Rahmen, Symbol, Name. Leichter Schlagschatten unter Symbol und Schrift. */
function fieldTextures(f: Field) {
  const L = LOOKS[f.kind];
  const S = 512;
  const [c, g] = canvas(S);
  const [o, og] = canvas(S);
  g.fillStyle = L.bg;
  g.fillRect(0, 0, S, S);
  const shade = g.createRadialGradient(220, 200, 30, 256, 256, 360);
  shade.addColorStop(0, 'rgba(255,255,255,0.08)');
  shade.addColorStop(1, 'rgba(0,0,0,0.08)');
  g.fillStyle = shade;
  g.fillRect(0, 0, S, S);
  grain(g, S, S, 0.05, 2600);
  // ORM: G = Rauheit, B = Metall
  og.fillStyle = f.kind === 'filler' ? 'rgb(0,110,0)' : 'rgb(0,72,0)';
  og.fillRect(0, 0, S, S);
  const inkOrm = L.inkMetal ? 'rgb(0,70,255)' : 'rgb(0,60,0)';
  const both = (fn: (x: Ctx, orm: boolean) => void) => {
    fn(g, false);
    fn(og, true);
  };
  const dark = f.kind === 'life' || f.kind === 'goal';
  const shadow = (x: Ctx, on: boolean) => {
    x.shadowColor = on ? (dark ? 'rgba(0,0,0,0.5)' : 'rgba(36,55,46,0.3)') : 'transparent';
    x.shadowBlur = on ? 8 : 0;
    x.shadowOffsetY = on ? 3 : 0;
  };
  both((x, orm) => {
    x.strokeStyle = orm ? inkOrm : L.frame;
    x.lineWidth = 5;
    x.beginPath();
    x.roundRect(26, 26, S - 52, S - 52, 22);
    x.stroke();
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(40, 40, S - 80, S - 80, 14);
    x.stroke();
  });
  both((x, orm) => {
    x.fillStyle = x.strokeStyle = orm ? inkOrm : L.ink;
    shadow(x, !orm);
    drawIcon(x, f.icon, 256, 196, 190);
  });
  const size = f.kind === 'life' ? 60 : f.kind === 'filler' ? 66 : 84;
  g.textAlign = og.textAlign = 'center';
  g.textBaseline = og.textBaseline = 'middle';
  const { lines, fs } = fitText(g, f.label, size, 400, 560);
  og.font = g.font;
  both((x, orm) => {
    x.fillStyle = orm ? inkOrm : L.ink;
    shadow(x, !orm);
    drawLines(x, lines, fs, 256, lines.length > 1 ? 380 : 386);
  });
  return { map: tex(c), orm: tex(o, false) };
}

/** Oberseite der Schrittfelder: Papier mit feiner Rahmenlinie und Raute, wird je Feld eingefärbt. */
function stepTexture() {
  const S = 256;
  const [c, g] = canvas(S);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, S, S);
  grain(g, S, S, 0.06, 900);
  g.strokeStyle = 'rgba(36,55,46,0.22)';
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(16, 16, S - 32, S - 32, 14);
  g.stroke();
  g.fillStyle = 'rgba(36,55,46,0.18)';
  g.beginPath();
  g.moveTo(128, 106);
  g.lineTo(150, 128);
  g.lineTo(128, 150);
  g.lineTo(106, 128);
  g.closePath();
  g.fill();
  return tex(c);
}

/** Hauswand: Tür und zwei Fenster. */
function houseTexture() {
  const [c, g] = canvas(128);
  g.fillStyle = '#f4eee3';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#3a5244';
  g.fillRect(52, 70, 24, 58);
  g.fillStyle = 'rgba(58,82,68,0.8)';
  g.fillRect(16, 44, 22, 22);
  g.fillRect(90, 44, 22, 22);
  return tex(c, true, 4);
}

/** Feines Papierrelief für das Brett. */
function paperBump() {
  const [c, g] = canvas(256);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  grain(g, 256, 256, 0.18, 9000);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Druck auf dem Brett: Wiesen, Äcker, Höhenlinien, Wegbett, Teich, Windrose, Rahmen. */
function boardTexture(S: number, pond: { x: number; z: number; r: number }, rose: { x: number; z: number; r: number }, rnd: () => number) {
  const W = S, H = Math.round((S * BZ) / BX);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const sc = W / (2 * BX); // Pixel je Welteinheit
  const px = (x: number) => (x + BX) * sc;
  const pz = (z: number) => (z + BZ) * sc;
  // Grund: Elfenbein, zum Rand hin leicht salbeifarben
  g.fillStyle = '#f3eee2';
  g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(255,255,255,0.35)');
  vg.addColorStop(1, 'rgba(170,185,150,0.24)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  // Wiesen in Salbei, Nebelblau und Sand
  const tints = ['rgba(190,206,172,0.55)', 'rgba(198,213,218,0.52)', 'rgba(230,208,172,0.55)', 'rgba(172,192,156,0.45)'];
  for (let i = 0; i < 48; i++) {
    const x = rnd() * W, y = rnd() * H, r = (140 + rnd() * 380) * sc;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, tints[i % 4]);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // Äcker mit Furchen
  for (let i = 0; i < 10; i++) {
    const x = rnd() * W, y = rnd() * H, w = (180 + rnd() * 220) * sc, h = (120 + rnd() * 160) * sc;
    g.save();
    g.translate(x, y);
    g.rotate(rnd() * Math.PI);
    g.fillStyle = i % 2 ? 'rgba(212,223,198,0.55)' : 'rgba(236,224,200,0.6)';
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 10 * sc);
    g.fill();
    g.strokeStyle = 'rgba(95,115,86,0.17)';
    g.lineWidth = Math.max(1, 1.6 * sc);
    for (let yy = -h / 2 + 10 * sc; yy < h / 2 - 4 * sc; yy += 14 * sc) {
      g.beginPath();
      g.moveTo(-w / 2 + 8 * sc, yy);
      g.lineTo(w / 2 - 8 * sc, yy);
      g.stroke();
    }
    g.restore();
  }
  // Hügel als Höhenlinien
  g.strokeStyle = 'rgba(95,115,86,0.3)';
  g.lineWidth = Math.max(1.2, 1.8 * sc);
  for (let hI = 0; hI < 8; hI++) {
    const cx = rnd() * W, cy = rnd() * H, base = (130 + rnd() * 150) * sc;
    const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    for (let kk = 1; kk <= 5; kk++) {
      const rr = base * kk * 0.42;
      g.beginPath();
      for (let a = 0; a <= 72; a++) {
        const t = (a / 72) * Math.PI * 2;
        const wob = 1 + 0.16 * Math.sin(3 * t + ph[0]) + 0.1 * Math.sin(5 * t + ph[1]) + 0.06 * Math.sin(7 * t + ph[2]);
        const x = cx + Math.cos(t) * rr * wob * 1.25, y = cy + Math.sin(t) * rr * wob;
        a ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      g.stroke();
    }
  }
  // Wegbett unter den Feldern
  const bed = (w: number, style: string) => {
    g.strokeStyle = style;
    g.lineWidth = w * sc;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    for (let s = -160; s <= TRACK_LEN + 160; s += 20) {
      const [x, z] = trackAt(s);
      s > -160 ? g.lineTo(px(x), pz(z)) : g.moveTo(px(x), pz(z));
    }
    g.stroke();
  };
  bed(WAY_W + 90, 'rgba(150,165,132,0.16)');
  bed(WAY_W + 36, 'rgba(110,128,98,0.2)');
  // Teich mit Uferzone
  {
    const x = px(pond.x), y = pz(pond.z), r = pond.r * sc;
    const gr = g.createRadialGradient(x, y, r * 0.3, x, y, r * 1.45);
    gr.addColorStop(0, '#bccdd2');
    gr.addColorStop(0.68, '#cfdcdf');
    gr.addColorStop(1, 'rgba(220,227,230,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r * 1.45, 0, Math.PI * 2);
    g.fill();
  }
  // Windrose
  {
    const x = px(rose.x), y = pz(rose.z), r = rose.r * sc;
    g.strokeStyle = 'rgba(168,131,77,0.75)';
    g.lineWidth = 2.5 * sc;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1.2 * sc;
    g.beginPath();
    g.arc(x, y, r * 0.86, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const l = i % 9 === 0 ? r * 0.12 : r * 0.05;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86);
      g.lineTo(x + Math.cos(a) * (r * 0.86 - l), y + Math.sin(a) * (r * 0.86 - l));
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const big = i % 2 === 0;
      const len = big ? r * 0.78 : r * 0.46, wd = big ? r * 0.12 : r * 0.08;
      const ax = Math.cos(a), ay = Math.sin(a), nx = -ay, ny = ax;
      for (const side of [1, -1]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + ax * len, y + ay * len);
        g.lineTo(x + ax * 0.28 * len + nx * wd * side, y + ay * 0.28 * len + ny * wd * side);
        g.closePath();
        g.fillStyle = side > 0 ? (big ? '#24372e' : '#5f7356') : big ? '#a8834d' : '#c7aa78';
        g.fill();
      }
    }
    g.fillStyle = '#24372e';
    g.font = `500 ${Math.round(r * 0.26)}px ${SERIF}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('N', x, y - r * 1.16);
  }
  // Rahmen mit Eckrauten
  const frame = (inset: number, rad: number, lw: number, style: string) => {
    g.strokeStyle = style;
    g.lineWidth = lw * sc;
    g.beginPath();
    g.roundRect(inset * sc, inset * sc, W - 2 * inset * sc, H - 2 * inset * sc, rad * sc);
    g.stroke();
  };
  frame(48, 90, 4, 'rgba(168,131,77,0.85)');
  frame(64, 76, 1.5, 'rgba(36,55,46,0.35)');
  g.fillStyle = '#a8834d';
  for (const [cx, cy] of [[110, 110], [2 * BX - 110, 110], [110, 2 * BZ - 110], [2 * BX - 110, 2 * BZ - 110]]) {
    const x = cx * sc, y = cy * sc, d = 16 * sc;
    g.beginPath();
    g.moveTo(x, y - d);
    g.lineTo(x + d, y);
    g.lineTo(x, y + d);
    g.lineTo(x - d, y);
    g.closePath();
    g.fill();
  }
  grain(g, W, H, 0.035, Math.round((W * H) / 300));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- Figuren
type Profile = { pts: [number, number][]; segs: number; flat?: boolean };
const BASE: [number, number][] = [
  [0, 0], [30, 0], [31.5, 1.5], [31.5, 7], [29, 9.5], [24, 11], [21, 13.5], [21, 16], [17, 18],
];
const PROFILES: Profile[] = [
  // Messing: schlanker Schaft, Kragen, Kugel
  { pts: [...BASE, [12.5, 30], [9.5, 52], [9, 60], [16, 63], [16.5, 66], [10, 68.5], [9, 70], ...sphere(0, 86, 16.5, 12)], segs: 72 },
  // Onyx: gerader Schaft, flache Krone mit Schale
  { pts: [...BASE, [13, 30], [11, 56], [11, 66], [15, 72], [22, 82], [23, 86], [20, 88], [12, 86.5], [0, 85.5]], segs: 72 },
  // Porzellan: Tropfen
  { pts: [...BASE, [14, 26], [11.5, 44], [10, 55], [12, 60], ...ellipse(0, 80, 15.5, 23, 14)], segs: 72 },
  // Bordeaux: facettiert, spitzer Kopf
  { pts: [...BASE, [13.5, 28], [10.5, 50], [10, 58], [17, 61], [17, 64], [11, 66], [15, 74], [16, 82], [11, 94], [4, 101], [0, 103]], segs: 8, flat: true },
];
function sphere(cx: number, cy: number, r: number, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 1; k <= n; k++) {
    const a = -Math.PI / 2 + 0.35 + ((Math.PI - 0.35) * k) / n;
    out.push([Math.max(0, cx + r * Math.cos(a)), cy + r * Math.sin(a)]);
  }
  out[out.length - 1] = [0, cy + r];
  return out;
}
function ellipse(cx: number, cy: number, rx: number, ry: number, n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 1; k <= n; k++) {
    const a = -Math.PI / 2 + 0.55 + ((Math.PI - 0.55) * k) / n;
    out.push([Math.max(0, cx + rx * Math.cos(a)), cy + ry * Math.sin(a)]);
  }
  out[out.length - 1] = [0, cy + ry];
  return out;
}
export const PIECE_PROFILES = PROFILES.map((p) => p.pts);

function pieceMaterials(): THREE.Material[] {
  return [
    // Messing, Tanne, Porzellan, Nebelblau
    new THREE.MeshPhysicalMaterial({ color: 0xd2ad6c, metalness: 1, roughness: 0.2 }),
    new THREE.MeshPhysicalMaterial({ color: 0x1d3529, metalness: 0.05, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04 }),
    new THREE.MeshPhysicalMaterial({ color: 0xf6f1e8, metalness: 0, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.08, sheen: 0.3, sheenColor: new THREE.Color(0xfff8ee) }),
    new THREE.MeshPhysicalMaterial({ color: 0x55707f, metalness: 0.1, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.05 }),
  ];
}

function pieceMesh(i: number, mats: THREE.Material[], gold: THREE.Material) {
  const p = PROFILES[i];
  let geo: THREE.BufferGeometry = new THREE.LatheGeometry(p.pts.map(([x, y]) => new THREE.Vector2(x, y)), p.segs);
  if (p.flat) {
    geo = geo.toNonIndexed();
    geo.computeVertexNormals();
  }
  const group = new THREE.Group();
  const body = new THREE.Mesh(geo, mats[i]);
  body.castShadow = true;
  group.add(body);
  if (i === 3 || i === 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(i === 3 ? 17.2 : 21.4, 1.3, 12, 64), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = i === 3 ? 62.5 : 14.2;
    group.add(ring);
  }
  return group;
}

// ---------------------------------------------------------------- Szene
export function createBoardScene(host: HTMLElement, fields: Field[]): BoardScene | null {
  const cvs = document.createElement('canvas');
  cvs.className = 'board__canvas';
  cvs.setAttribute('aria-hidden', 'true');
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;
  host.appendChild(cvs);
  const small = innerWidth < 720;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const BG = 0xeee9de;
  renderer.setClearColor(BG, 1);
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  // Nebel lässt den Boden weich in den Hintergrund laufen (Abstand folgt der Kamera)
  const fog = new THREE.Fog(BG, 4000, 12000);
  scene.fog = fog;
  const env = studioEnvironment(renderer);
  scene.environment = env;
  scene.environmentIntensity = 0.85;
  const camera = new THREE.PerspectiveCamera(30, 1, 20, 30000);

  // Licht: warmes Tageslicht mit weichem Schatten, helle Himmelsaufhellung
  const key = new THREE.DirectionalLight(0xfff3e2, 2.1);
  key.position.set(-900, 1800, 700);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  const sc = key.shadow.camera as THREE.OrthographicCamera;
  sc.left = -2000; sc.right = 2000; sc.top = 2000; sc.bottom = -2000; sc.near = 200; sc.far = 5200;
  key.shadow.radius = 7;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.8;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe8f0, 0.35);
  rim.position.set(1100, 600, -1400);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb9c4ae, 0.75));

  // ---- Materialien
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a46a, metalness: 1, roughness: 0.26 });
  const goldSatin = new THREE.MeshPhysicalMaterial({ color: 0xbf9c63, metalness: 1, roughness: 0.4 });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x22352b, metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06 });
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.2 });
  const sand = new THREE.MeshPhysicalMaterial({ color: 0xe4d4ba, roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.2 });
  const sageMat = new THREE.MeshPhysicalMaterial({ color: 0x5f7356, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.08 });
  const disposables: { dispose(): void }[] = [];
  const rnd = mulberry32(20261209);

  // ---- Tisch und Brett
  const board = new THREE.Group();
  scene.add(board);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40000, 40000),
    new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: 1, metalness: 0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -BT - 12.2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Teich in der Schleife: so groß, wie der Weg Platz lässt
  const pond = { x: -642, z: 128, r: 120 };
  {
    let md = Infinity;
    for (let s = 0; s <= TRACK_LEN; s += 10) {
      const [x, z] = trackAt(s);
      md = Math.min(md, Math.hypot(x - pond.x, z - pond.z));
    }
    pond.r = Math.max(70, md - WAY_W / 2 - 50);
  }
  const rose = { x: -BX + 330, z: BZ - 330, r: 170 };

  const boardTex = boardTexture(small ? 2048 : 3072, pond, rose, rnd);
  boardTex.repeat.set(1 / (2 * BX), 1 / (2 * BZ));
  boardTex.offset.set(0.5, 0.5);
  const bump = paperBump();
  bump.repeat.set(18 / (2 * BX), 18 / (2 * BZ));
  disposables.push(boardTex, bump);
  const slabGeo = new THREE.ExtrudeGeometry(roundedRect(-BX, -BZ, 2 * BX, 2 * BZ, BR), {
    depth: BT,
    bevelEnabled: true,
    bevelSize: 6,
    bevelThickness: 6,
    bevelSegments: 3,
    curveSegments: 20,
  });
  slabGeo.rotateX(-Math.PI / 2);
  slabGeo.translate(0, -BT - 6, 0);
  const slab = new THREE.Mesh(slabGeo, [
    new THREE.MeshStandardMaterial({ map: boardTex, bumpMap: bump, bumpScale: 0.5, roughness: 0.86, metalness: 0 }),
    lacquer,
  ]);
  slab.receiveShadow = true;
  slab.castShadow = true;
  board.add(slab);
  // Messingkante am Brettrand
  {
    const pts = roundedRect(-BX + 16, -BZ + 16, 2 * BX - 32, 2 * BZ - 32, BR - 16)
      .getSpacedPoints(480)
      .map((q) => new THREE.Vector3(q.x, 0.6, -q.y));
    pts.pop();
    board.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 600, 2.2, 6, true), goldSatin));
  }
  // Wasser mit Sandufer
  {
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(pond.r, 72),
      new THREE.MeshPhysicalMaterial({ color: 0xa7bec5, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(pond.x, 0.6, pond.z);
    water.receiveShadow = true;
    board.add(water);
    const shore = new THREE.Mesh(new THREE.TorusGeometry(pond.r + 2, 5, 10, 96), sand);
    shore.rotation.x = Math.PI / 2;
    shore.scale.z = 0.5;
    shore.position.set(pond.x, 1, pond.z);
    shore.receiveShadow = true;
    board.add(shore);
  }

  // ---- Weg: Hauptfelder mit Symbol, dazwischen Schrittfelder
  const n = fields.length;
  const m = Math.max(2, Math.round(TRACK_LEN / ((n - 1) * 215))); // Abstand in Feldern zwischen zwei Hauptfeldern
  const T = (n - 1) * m + 1;
  const step = TRACK_LEN / (T - 1);
  const half = (step - GAP) / 2;
  const fieldS = fields.map((_, i) => i * m * step);
  const fieldPos = fieldS.map((s) => {
    const [x, z] = trackAt(s);
    return new THREE.Vector3(x, 0, z);
  });
  /** Höhe der Feldoberseite an Stelle s (0 = Fuge). */
  const tileTop = (s: number) => {
    const j = Math.round(s / step);
    if (Math.abs(s - j * step) > half) return 0;
    return j % m === 0 ? PH : STEP_H;
  };
  const fieldMeshes: THREE.Group[] = [];
  const fieldTopMats: THREE.MeshPhysicalMaterial[] = [];
  const hitTargets: THREE.Object3D[] = [];
  const sideMat = (f: Field) => (f.kind === 'filler' ? porcelain : f.kind === 'life' ? lacquer : f.kind === 'start' ? sand : sageMat);
  fields.forEach((f, i) => {
    const g = new THREE.Group();
    const { map, orm } = fieldTextures(f);
    disposables.push(map, orm);
    const topMat = new THREE.MeshPhysicalMaterial({
      map,
      metalnessMap: orm,
      roughnessMap: orm,
      metalness: 1,
      roughness: 1,
      color: 0xffffff,
      clearcoat: f.kind === 'filler' ? 0.2 : 0.4,
      clearcoatRoughness: 0.08,
    });
    const tile = new THREE.Mesh(tileGeometry(fieldS[i] - half, fieldS[i] + half, WAY_W, PH), [topMat, sideMat(f)]);
    tile.castShadow = true;
    tile.receiveShadow = true;
    tile.userData.index = i;
    g.add(tile);
    g.userData = { index: i, lift: 0 };
    hitTargets.push(tile);
    board.add(g);
    fieldMeshes.push(g);
    fieldTopMats.push(topMat);
  });
  {
    const stepTex = stepTexture();
    disposables.push(stepTex);
    // Salbei hell, Sand, Nebelblau, Salbei mittel
    const tones = [0xd5dfc8, 0xecdcbf, 0xcfdce1, 0xc3d0b5];
    const tops = tones.map((c) => new THREE.MeshPhysicalMaterial({ map: stepTex, color: c, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.18 }));
    const sides = tones.map((c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.88), roughness: 0.6 }));
    let k = 0;
    for (let j = 0; j < T; j++) {
      if (j % m === 0) continue;
      const s = j * step;
      const tile = new THREE.Mesh(tileGeometry(s - half, s + half, WAY_W - 18, STEP_H, 8), [tops[k % 4], sides[k % 4]]);
      tile.castShadow = true;
      tile.receiveShadow = true;
      board.add(tile);
      k++;
    }
  }

  // Leuchtrand für das nächste Feld (liegt unter den Feldern, sichtbar in Fugen und an den Seiten)
  const haloGeos = fieldS.map((s) => stripGeometry(s - half - 18, s + half + 18, WAY_W + 36, 0.9));
  const nextRing = new THREE.Mesh(
    haloGeos[0],
    new THREE.MeshBasicMaterial({ color: 0xd2ad6a, transparent: true, opacity: 0, depthWrite: false }),
  );
  let haloFor = 0;
  board.add(nextRing);
  let nextIndex: number | null = null;

  // ---- Landschaft: Haine, Häuser, Schilf am Teich
  const placed: [number, number, number][] = [];
  const pathPts: [number, number][] = [];
  for (let s = -140; s <= TRACK_LEN + 140; s += 30) {
    const [x, z] = trackAt(s);
    pathPts.push([x, z]);
  }
  const free = (x: number, z: number, r: number) => {
    if (Math.abs(x) > BX - 80 - r || Math.abs(z) > BZ - 80 - r) return false;
    for (const [qx, qz] of pathPts) if (Math.hypot(qx - x, qz - z) < WAY_W / 2 + 34 + r) return false;
    if (Math.hypot(x - WHEEL.x, z - WHEEL.z) < WR + 50 + r) return false;
    if (Math.hypot(x - pond.x, z - pond.z) < pond.r + 24 + r) return false;
    if (Math.hypot(x - rose.x, z - rose.z) < rose.r + 30 + r) return false;
    for (const [qx, qz, qr] of placed) if (Math.hypot(qx - x, qz - z) < qr + r + 6) return false;
    return true;
  };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), upY = new THREE.Vector3(0, 1, 0);
  const place = (x: number, z: number, rot: number, sz: number) => m4.compose(v3.set(x, 0, z), q4.setFromAxisAngle(upY, rot), s3.setScalar(sz));
  const flat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, flatShading: true });
  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, count: number) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
    im.count = count;
    im.castShadow = true;
    im.receiveShadow = true;
    board.add(im);
    return im;
  };

  // Häuser: an „Umzug“, „Zu zweit“, „Zuhause“ und „Kinder ziehen aus“ steht eins am Weg, dazu kleine Weiler
  const houses: [number, number, number, number][] = [];
  const tryHouse = (x: number, z: number, rot: number) => {
    const sz = 0.85 + rnd() * 0.3;
    if (!free(x, z, 52 * sz)) return false;
    placed.push([x, z, 52 * sz]);
    houses.push([x, z, rot, sz]);
    return true;
  };
  fields.forEach((f, i) => {
    if (!['key', 'rings', 'house', 'birds'].includes(f.icon)) return;
    const [x, z, tx, tz] = trackAt(fieldS[i]);
    const d = WAY_W / 2 + 100;
    for (const side of [1, -1]) if (tryHouse(x - tz * d * side, z + tx * d * side, Math.atan2(tx, tz))) break;
  });
  for (let cI = 0; cI < 3; cI++) {
    let cx = 0, cz = 0, ok = false;
    for (let t = 0; t < 300 && !ok; t++) {
      cx = (rnd() * 2 - 1) * BX;
      cz = (rnd() * 2 - 1) * BZ;
      ok = free(cx, cz, 130);
    }
    if (!ok) continue;
    for (let h = 0; h < 4; h++) tryHouse(cx + (rnd() - 0.5) * 260, cz + (rnd() - 0.5) * 260, ((rnd() * 4) | 0) * (Math.PI / 2) + (rnd() - 0.5) * 0.3);
  }
  {
    const wallTex = houseTexture();
    disposables.push(wallTex);
    const walls = inst(new THREE.BoxGeometry(72, 50, 58).translate(0, 25, 0), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.75 }), houses.length);
    const roofShape = new THREE.Shape([new THREE.Vector2(-42, 0), new THREE.Vector2(42, 0), new THREE.Vector2(0, 36)]);
    const roofs = inst(new THREE.ExtrudeGeometry(roofShape, { depth: 68, bevelEnabled: false }).translate(0, 50, -34), flat(0xffffff), houses.length);
    const roofTones = [0x2d4337, 0x5f7356, 0x8c6f55, 0x3a5244].map((c) => new THREE.Color(c));
    houses.forEach(([x, z, r, sz], i) => {
      place(x, z, r, sz);
      walls.setMatrixAt(i, m4);
      roofs.setMatrixAt(i, m4);
      roofs.setColorAt(i, roofTones[i % 4]);
    });
  }

  // Bäume in Hainen und einzeln
  {
    const trees: [number, number, number, number][] = [];
    const nTrees = small ? 64 : 96;
    const groves: [number, number][] = [];
    for (let t = 0; t < 500 && groves.length < 11; t++) {
      const x = (rnd() * 2 - 1) * BX, z = (rnd() * 2 - 1) * BZ;
      if (free(x, z, 60)) groves.push([x, z]);
    }
    for (let t = 0; t < 5000 && trees.length < nTrees; t++) {
      const gI = t % (groves.length + 1);
      let x: number, z: number;
      if (gI < groves.length) {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 230;
        x = groves[gI][0] + Math.cos(a) * r;
        z = groves[gI][1] + Math.sin(a) * r;
      } else {
        x = (rnd() * 2 - 1) * BX;
        z = (rnd() * 2 - 1) * BZ;
      }
      const sz = 0.7 + rnd() * 0.6;
      if (!free(x, z, 30 * sz)) continue;
      placed.push([x, z, 30 * sz]);
      trees.push([x, z, sz, rnd() < 0.5 ? 0 : 1]);
    }
    const foliage = [0x3d5a48, 0x56704f, 0x748a66, 0x4a6650, 0x8a9e7a].map((c) => new THREE.Color(c));
    const conifers = trees.filter((t) => t[3] === 0), rounds = trees.filter((t) => t[3] === 1);
    const trunks = inst(new THREE.CylinderGeometry(4.5, 6, 24, 7).translate(0, 12, 0), flat(0x7a6650), trees.length);
    const cones = inst(new THREE.ConeGeometry(30, 84, 8).translate(0, 62, 0), flat(0xffffff), conifers.length);
    const balls = inst(new THREE.IcosahedronGeometry(33, 1).translate(0, 58, 0), flat(0xffffff), rounds.length);
    trees.forEach(([x, z, sz], i) => {
      place(x, z, 0, sz);
      trunks.setMatrixAt(i, m4);
    });
    conifers.forEach(([x, z, sz], i) => {
      place(x, z, rnd() * 6, sz);
      cones.setMatrixAt(i, m4);
      cones.setColorAt(i, foliage[(rnd() * 5) | 0]);
    });
    rounds.forEach(([x, z, sz], i) => {
      place(x, z, rnd() * 6, sz);
      balls.setMatrixAt(i, m4);
      balls.setColorAt(i, foliage[(rnd() * 5) | 0]);
    });
  }
  // Schilf am Teich
  {
    const reeds = inst(new THREE.CylinderGeometry(1.2, 1.8, 34, 5).translate(0, 17, 0), flat(0x6f8463), 26);
    for (let i = 0; i < 26; i++) {
      const a = (i < 13 ? 2.3 : 5.0) + (rnd() - 0.5) * 0.9;
      const r = pond.r + 6 + rnd() * 14;
      place(pond.x + Math.cos(a) * r, pond.z + Math.sin(a) * r, 0, 0.7 + rnd() * 0.6);
      reeds.setMatrixAt(i, m4);
    }
  }

  // ---- Drehscheibe
  const wheel = new THREE.Group();
  wheel.position.set(WHEEL.x, 0, WHEEL.z);
  board.add(wheel);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(WR + 18, WR + 22, 16, 128), lacquer);
  plinth.position.y = 8;
  plinth.castShadow = plinth.receiveShadow = true;
  wheel.add(plinth);
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(WR + 18, 1.6, 10, 160), gold);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 16;
  wheel.add(plinthRing);
  const disc = new THREE.Group();
  disc.position.y = 16;
  wheel.add(disc);
  const SEG = 4; // ein Feld je Figur
  const segA = (Math.PI * 2) / SEG;
  const { map: wMap, orm: wOrm } = wheelTextures(SEG);
  disposables.push(wMap, wOrm);
  const discSide = new THREE.Mesh(new THREE.CylinderGeometry(WR, WR, 22, 128, 1, true), lacquer);
  discSide.position.y = 11;
  discSide.castShadow = true;
  disc.add(discSide);
  const discTop = new THREE.Mesh(
    new THREE.CircleGeometry(WR, 128),
    new THREE.MeshPhysicalMaterial({ map: wMap, metalnessMap: wOrm, roughnessMap: wOrm, metalness: 1, roughness: 1, clearcoat: 0.8, clearcoatRoughness: 0.05 }),
  );
  discTop.rotation.x = -Math.PI / 2;
  discTop.position.y = 22.01;
  discTop.receiveShadow = true;
  disc.add(discTop);
  const discRim = new THREE.Mesh(new THREE.TorusGeometry(WR - 1, 3.2, 12, 160), gold);
  discRim.rotation.x = Math.PI / 2;
  discRim.position.y = 22;
  disc.add(discRim);
  // Nabe
  const hub = new THREE.Mesh(new THREE.SphereGeometry(36, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), lacquer);
  hub.scale.y = 0.42;
  hub.position.y = 22;
  hub.castShadow = true;
  disc.add(hub);
  const hubRing = new THREE.Mesh(new THREE.TorusGeometry(42, 1.4, 10, 96), gold);
  hubRing.rotation.x = Math.PI / 2;
  hubRing.position.y = 22.5;
  disc.add(hubRing);
  // Zeiger an der hinteren Kante
  const pointer = new THREE.Group();
  pointer.position.set(0, 38, -(WR + 30));
  wheel.add(pointer);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(9, 12, 40, 32), lacquer);
  post.position.y = -12;
  post.castShadow = true;
  pointer.add(post);
  const blade = new THREE.Shape();
  blade.moveTo(-12, 0);
  blade.lineTo(12, 0);
  blade.lineTo(0, 70);
  blade.closePath();
  const bladeMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(blade, { depth: 4, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 2 }), gold);
  bladeMesh.rotation.x = Math.PI / 2;
  bladeMesh.position.y = 6;
  bladeMesh.castShadow = true;
  pointer.add(bladeMesh);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), lacquer);
  cap.position.y = 8;
  pointer.add(cap);
  hitTargets.push(discTop, discSide, hub);

  // ---- Figuren
  const pMats = pieceMaterials();
  const pieceGold = gold.clone();
  const pieces = [0, 1, 2, 3].map((i) => pieceMesh(i, pMats, pieceGold));
  const pieceHolder = new THREE.Group();
  pieceHolder.visible = false;
  board.add(pieceHolder);
  const shadowTex = contactShadowTexture();
  const pieceShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  pieceShadow.rotation.x = -Math.PI / 2;
  pieceShadow.visible = false;
  board.add(pieceShadow);
  let pieceIdx = -1;

  // ---------------------------------------------------------------- Zustand
  const size = { w: 1, h: 1 };
  let mode: 'overview' | 'follow' = 'overview';
  let entrance = 1;
  let active = false;
  let dirty = true;
  let cur = 0; // aktuelles Feld der Figur
  let pickFn: (hit: any) => void = () => {};
  let clickableFn: (hit: any) => boolean = () => false;
  const frameFns: (() => void)[] = [];

  // Kamera als weiche Größen
  const cam = { tx: 0, tz: 0, az: 0, el: 0.95, d: 3000 };
  const camGoal = { ...cam };
  let camInit = false;
  const portrait = () => size.w / size.h < 0.9;

  // Übersicht: Brett numerisch so einpassen, dass oben Platz für die Überschrift
  // und unten für die Bedienleiste bleibt.
  const fitCam = new THREE.PerspectiveCamera(30, 1, 20, 20000);
  const cornersPath: THREE.Vector3[] = [];
  for (let s = -half; s <= TRACK_LEN + half; s += 80) {
    const [x, z, tx, tz] = trackAt(s);
    const o = WAY_W / 2 + 10;
    cornersPath.push(new THREE.Vector3(x - tz * o, 0, z + tx * o), new THREE.Vector3(x + tz * o, 0, z - tx * o), new THREE.Vector3(x, 30, z));
  }
  for (const a of [0, 1, 2, 3]) {
    const ang = (a * Math.PI) / 2;
    cornersPath.push(new THREE.Vector3(WHEEL.x + Math.cos(ang) * (WR + 30), 40, WHEEL.z + Math.sin(ang) * (WR + 30)));
  }
  const cp = new THREE.Vector3();
  function overviewGoal() {
    const p = portrait();
    const el = p ? 1.2 : 1.1;
    // Kamera vorn: der Weg läuft wie in der Skizze von oben nach unten.
    // Eingepasst wird der Weg mit Drehscheibe, das Brett läuft an den Seiten weiter.
    const az = Math.PI / 2;
    const topRes = p ? 0.24 : 0.07;
    const botRes = Math.min(0.2, 120 / size.h);
    const yHi = 1 - 2 * topRes, yLo = -1 + 2 * botRes;
    const xLim = p ? 0.98 : 0.92;
    const corners = cornersPath;
    fitCam.aspect = size.w / size.h;
    fitCam.updateProjectionMatrix();
    let tx = 0, tz = 0, d = 9000;
    const fx = -Math.cos(az), fz = -Math.sin(az);
    for (let it = 0; it < 90; it++) {
      fitCam.position.set(tx + Math.cos(az) * Math.cos(el) * d, Math.sin(el) * d, tz + Math.sin(az) * Math.cos(el) * d);
      fitCam.lookAt(tx, 0, tz);
      fitCam.updateMatrixWorld();
      let minX = 9, maxX = -9, minY = 9, maxY = -9;
      let behind = false;
      for (const c of corners) {
        cp.copy(c).project(fitCam);
        if (cp.z > 1 || cp.z < -1) behind = true;
        minX = Math.min(minX, cp.x); maxX = Math.max(maxX, cp.x);
        minY = Math.min(minY, cp.y); maxY = Math.max(maxY, cp.y);
      }
      if (behind) {
        d *= 1.6;
        continue;
      }
      const s = Math.max((maxX - minX) / (2 * xLim), (maxY - minY) / (yHi - yLo));
      if (!isFinite(s)) break;
      d *= Math.pow(clamp(s, 0.5, 2), 0.85);
      const dy = (minY + maxY) / 2 - (yHi + yLo) / 2;
      tx += fx * dy * d * 0.35;
      tz += fz * dy * d * 0.35;
      // auch seitlich mittig
      const dx = (minX + maxX) / 2;
      tx += Math.sin(az) * dx * d * 0.25 * fitCam.aspect;
      tz -= Math.cos(az) * dx * d * 0.25 * fitCam.aspect;
    }
    return { tx, tz, az, el, d };
  }
  function followGoal(i: number) {
    const s = fieldS[i];
    const [x, z, tx, tz] = trackAt(s);
    // Kamera hinter der Figur, der Weg läuft ins Bild hinein
    const az = Math.atan2(-tz, -tx);
    if (portrait()) return { tx: x - tx * 50, tz: z - tz * 50, az: unwrap(az), el: 1.12, d: 1700 };
    // Feld links der Mitte, rechts bleibt Platz für das Infofenster
    const rx = -tz, rz = tx;
    const side = 170;
    return { tx: x + tx * 60 + rx * side, tz: z + tz * 60 + rz * side, az: unwrap(az), el: 0.9, d: size.w > 1600 ? 1250 : 1350 };
  }
  // Azimut ohne Sprünge
  function unwrap(a: number) {
    const ref = camGoal.az;
    while (a - ref > Math.PI) a -= Math.PI * 2;
    while (a - ref < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function setGoal() {
    const g = mode === 'follow' && pieceIdx >= 0 ? followGoal(cur) : overviewGoal();
    if (mode === 'overview') g.az = unwrapAround(g.az, camGoal.az);
    Object.assign(camGoal, g);
    if (!camInit || RM()) {
      Object.assign(cam, camGoal);
      camInit = true;
    }
    dirty = true;
  }
  function unwrapAround(a: number, ref: number) {
    while (a - ref > Math.PI) a -= Math.PI * 2;
    while (a - ref < -Math.PI) a += Math.PI * 2;
    return a;
  }
  const look = new THREE.Vector3();
  function applyCamera() {
    // Einfahrt: von hoch oben auf die Grundstellung
    const e = easeInOut(entrance);
    const el = cam.el + (1.42 - cam.el) * (1 - e);
    const d = cam.d * (1 + 0.35 * (1 - e));
    const az = cam.az - 0.35 * (1 - e);
    look.set(cam.tx, 0, cam.tz);
    camera.position.set(cam.tx + Math.cos(az) * Math.cos(el) * d, Math.sin(el) * d, cam.tz + Math.sin(az) * Math.cos(el) * d);
    camera.lookAt(look);
    fog.near = d * 1.4;
    fog.far = d * 3.6;
  }

  function resize() {
    const r = host.getBoundingClientRect();
    size.w = Math.max(1, r.width);
    size.h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, size.w < 720 ? 1.75 : 2));
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    camera.updateProjectionMatrix();
    setGoal();
    dirty = true;
  }
  if (location.search.includes("debug3d")) (window as any).__board = { cam, camGoal, camera, size, overviewGoal, cornersPath };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // ---------------------------------------------------------------- Picking
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hover: any = null;
  let pointerXY: { x: number; y: number } | null = null;
  function hitAt(x: number, y: number) {
    ndc.set((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(hitTargets, false);
    for (const h of hits) {
      const o = h.object;
      if (o === discTop || o === discSide || o === hub) return { type: 'wheel' as const };
      if (typeof o.userData.index === 'number') return { type: 'field' as const, index: o.userData.index as number };
    }
    return null;
  }
  cvs.addEventListener('pointermove', (e) => {
    const r = cvs.getBoundingClientRect();
    pointerXY = { x: e.clientX - r.left, y: e.clientY - r.top };
  });
  cvs.addEventListener('pointerleave', () => {
    pointerXY = null;
  });
  let downAt: { x: number; y: number; t: number } | null = null;
  cvs.addEventListener('pointerdown', (e) => {
    downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  cvs.addEventListener('click', (e) => {
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) return;
    const r = cvs.getBoundingClientRect();
    const h = hitAt(e.clientX - r.left, e.clientY - r.top);
    if (h && clickableFn(h)) pickFn(h);
  });

  // ---------------------------------------------------------------- Animationen
  type Anim = { t0: number; dur: number; step: (k: number) => void; done: () => void };
  const anims: Anim[] = [];
  const run = (dur: number, step: (k: number) => void) =>
    new Promise<void>((resolve) => {
      if (RM()) {
        step(1);
        dirty = true;
        resolve();
        return;
      }
      anims.push({ t0: performance.now(), dur, step, done: resolve });
      dirty = true;
    });

  // Scheibe
  let discAngle = 0;
  let lastTick = 0;
  let pointerKick = 0, pointerVel = 0;
  let spinning = false;
  async function spin(): Promise<number> {
    if (spinning) return -1;
    spinning = true;
    const k = Math.floor(Math.random() * SEG);
    const jitter = (Math.random() - 0.5) * segA * 0.5;
    const from = discAngle;
    let target = k * segA + jitter;
    const turns = 4 + Math.floor(Math.random() * 2);
    while (target < from + turns * Math.PI * 2) target += Math.PI * 2;
    await run(4600, (t) => {
      // sanftes Anrollen, langes Auslaufen
      const e = t < 0.08 ? (t / 0.08) ** 2 * 0.035 : 0.035 + 0.965 * (1 - Math.pow(1 - (t - 0.08) / 0.92, 3.4));
      discAngle = from + (target - from) * e;
    });
    discAngle = target;
    spinning = false;
    return k % 4;
  }

  async function placePiece(i: number, instant = false) {
    pieceIdx = i;
    pieceHolder.clear();
    pieceHolder.add(pieces[i]);
    pieceHolder.visible = true;
    pieceShadow.visible = true;
    cur = 0;
    if (mode === 'follow') setGoal();
    const p = fieldPos[0];
    const [, , tx, tz] = trackAt(0);
    if (instant || RM()) {
      pieceHolder.position.set(p.x, PH, p.z);
      setPieceShadow(0);
      dirty = true;
      return;
    }
    await run(900, (t) => {
      const e = easeOut(t);
      pieceHolder.position.set(p.x, PH + (1 - e) * 260, p.z);
      pieceHolder.rotation.y = Math.atan2(-tz, tx) + (1 - e) * 2.4;
      setPieceShadow((1 - e) * 260);
      pieceHolder.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m) {
          m.transparent = t < 1;
          m.opacity = Math.min(1, t * 3);
        }
      });
    });
    pieceHolder.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) (m.transparent = false), (m.opacity = 1);
    });
  }
  function setPieceShadow(height: number, base = PH) {
    const s = 1 + height / 160;
    pieceShadow.position.set(pieceHolder.position.x, base + 0.8, pieceHolder.position.z);
    pieceShadow.scale.setScalar(s);
    (pieceShadow.material as THREE.MeshBasicMaterial).opacity = 0.55 / (s * s);
  }

  async function hop(from: number, to: number, dur: number) {
    const s0 = fieldS[from], s1 = fieldS[to];
    await run(dur, (t) => {
      const e = easeInOut(t);
      const s = s0 + (s1 - s0) * e;
      const [x, z, tx, tz] = trackAt(s);
      const dir = Math.sign(s1 - s0) || 1;
      const yaw = Math.atan2(-tz * dir, tx * dir);
      pieceHolder.rotation.y = unwrapAround(yaw, pieceHolder.rotation.y) * 1;
      const h = Math.sin(Math.PI * t) * 54;
      pieceHolder.position.set(x, PH + h, z);
      pieceHolder.rotation.z = 0;
      pieceHolder.rotation.x = Math.sin(Math.PI * t) * 0.08;
      setPieceShadow(h, tileTop(s));
    });
    pieceHolder.rotation.x = 0;
    cur = to;
    if (mode === 'follow') setGoal();
  }
  function jumpTo(i: number) {
    if (pieceIdx < 0) return;
    cur = clamp(i, 0, n - 1);
    const p = fieldPos[cur];
    const [, , tx, tz] = trackAt(fieldS[cur]);
    pieceHolder.position.set(p.x, PH, p.z);
    pieceHolder.rotation.set(0, Math.atan2(-tz, tx), 0);
    setPieceShadow(0);
    setGoal();
    Object.assign(cam, camGoal);
    dirty = true;
  }
  let walking = false;
  async function walkTo(to: number) {
    if (walking || pieceIdx < 0) return;
    walking = true;
    to = clamp(to, 0, n - 1);
    const steps = Math.abs(to - cur);
    const dur = steps > 1 ? 420 : 620;
    while (cur !== to) {
      const nxt = cur + Math.sign(to - cur);
      // Kamera schon mitnehmen
      if (mode === 'follow') {
        Object.assign(camGoal, followGoal(nxt));
        dirty = true;
      }
      await hop(cur, nxt, dur);
    }
    walking = false;
  }

  // ---------------------------------------------------------------- Schleife
  let last = performance.now();
  let fc = 0;
  const tmp = new THREE.Vector3();
  function frame(now: number) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    let moving = false;
    let breathing = false;

    // Animationen
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i];
      const t = clamp((now - a.t0) / a.dur);
      a.step(t);
      if (t >= 1) {
        anims.splice(i, 1);
        a.done();
      }
      moving = true;
    }

    // Kamera folgt weich
    const k = RM() ? 1 : 1 - Math.exp(-dt * 3.2);
    let camMove = 0;
    (Object.keys(cam) as (keyof typeof cam)[]).forEach((key) => {
      const dv = camGoal[key] - cam[key];
      cam[key] += dv * k;
      camMove = Math.max(camMove, Math.abs(dv) * (key === 'az' || key === 'el' ? 600 : 1));
    });
    if (camMove > 0.25) moving = true;

    // Scheibe und Zeiger
    disc.rotation.y = discAngle;
    const tick = Math.floor(discAngle / segA + 0.5);
    if (tick !== lastTick) {
      pointerVel -= 9 * Math.sign(tick - lastTick);
      lastTick = tick;
    }
    pointerVel += (-pointerKick * 260 - pointerVel * 16) * dt;
    pointerKick += pointerVel * dt;
    pointer.rotation.y = clamp(pointerKick, -0.55, 0.55);
    if (Math.abs(pointerKick) > 0.002 || Math.abs(pointerVel) > 0.01) moving = true;

    // Hover
    if (pointerXY) {
      const h = hitAt(pointerXY.x, pointerXY.y);
      const ok = h && clickableFn(h);
      const key = ok ? JSON.stringify(h) : null;
      if (key !== JSON.stringify(hover)) {
        hover = ok ? h : null;
        cvs.style.cursor = ok ? 'pointer' : '';
      }
    } else if (hover) {
      hover = null;
      cvs.style.cursor = '';
    }
    fieldMeshes.forEach((g, i) => {
      const target = hover && hover.type === 'field' && hover.index === i ? 7 : 0;
      const d = target - g.userData.lift;
      if (Math.abs(d) > 0.05) {
        g.userData.lift += d * (1 - Math.exp(-dt * 14));
        g.position.y = g.userData.lift;
        if (i === cur && pieceHolder.visible && !anims.length) pieceHolder.position.y = PH + g.userData.lift;
        moving = true;
      }
    });

    // Leuchtrand am nächsten Feld atmet
    const ringMat = nextRing.material as THREE.MeshBasicMaterial;
    if (nextIndex !== null && !walking) {
      if (haloFor !== nextIndex) {
        nextRing.geometry = haloGeos[nextIndex];
        haloFor = nextIndex;
      }
      const ph = RM() ? 0.5 : (Math.sin(now / 520) + 1) / 2;
      const goal = 0.45 + ph * 0.45;
      ringMat.opacity += (goal - ringMat.opacity) * (1 - Math.exp(-dt * 8));
      breathing = !RM();
    } else if (ringMat.opacity > 0.01) {
      ringMat.opacity *= Math.exp(-dt * 10);
      moving = true;
    } else ringMat.opacity = 0;

    // nur das Atmen des Rings: halbe Bildrate reicht
    fc++;
    if (moving || dirty || (breathing && fc % 2 === 0)) {
      applyCamera();
      renderer.render(scene, camera);
      frameFns.forEach((f) => f());
      dirty = false;
    }
  }

  // Waren die Schriften beim Aufbau schon da, entfällt das Neuzeichnen
  const fontsAtBuild = !!document.fonts?.check?.(`500 64px ${SERIF}`);
  const pause = () => new Promise<void>((r) => setTimeout(r, 0));

  const ready = (async () => {
    // Schriften für die Gravuren abwarten (höchstens kurz)
    try {
      await Promise.race([
        Promise.all([document.fonts.load(`500 64px ${SERIF}`), document.fonts.load(`italic 480 64px ${SERIF}`)]),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
    } catch {}
    applyCamera();
    await pause();
    try {
      await Promise.race([renderer.compileAsync(scene, camera), new Promise((r) => setTimeout(r, 3000))]);
    } catch {}
    await pause();
    renderer.render(scene, camera);
  })();

  // Texturen der Felder erst nach dem Laden der Schriften neu zeichnen
  // in kleinen Schritten, damit die Seite nicht hängt
  if (!fontsAtBuild) document.fonts?.ready.then(async () => {
    for (let i = 0; i < fieldMeshes.length; i++) {
      await pause();
      const mat = fieldTopMats[i];
      const { map, orm } = fieldTextures(fields[i]);
      mat.map?.dispose();
      mat.metalnessMap?.dispose();
      mat.map = map;
      mat.metalnessMap = mat.roughnessMap = orm;
      mat.needsUpdate = true;
    }
    dirty = true;
  });

  return {
    ready,
    spin,
    placePiece,
    walkTo,
    jumpTo,
    setMode(m) {
      mode = m;
      setGoal();
    },
    setEntrance(p) {
      p = clamp(p);
      if (Math.abs(p - entrance) > 0.0005) {
        entrance = p;
        dirty = true;
      }
    },
    setActive(a) {
      if (a === active) return;
      active = a;
      last = performance.now();
      renderer.setAnimationLoop(a ? frame : null);
      dirty = true;
    },
    project(i) {
      tmp.set(fieldPos[i].x, PH + 6, fieldPos[i].z).project(camera);
      return { x: (tmp.x + 1) * 0.5 * size.w, y: (1 - tmp.y) * 0.5 * size.h, visible: tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1 };
    },
    settled() {
      return !anims.length && Math.abs(camGoal.tx - cam.tx) < 2 && Math.abs(camGoal.tz - cam.tz) < 2 && Math.abs(camGoal.d - cam.d) < 3 && Math.abs(camGoal.az - cam.az) < 0.004 && entrance > 0.995;
    },
    onPick(fn) {
      pickFn = fn;
    },
    onFrame(fn) {
      frameFns.push(fn);
    },
    setClickable(fn) {
      clickableFn = fn;
    },
    setNext(i) {
      nextIndex = i;
      dirty = true;
    },
    current: () => cur,
    reset() {
      pieceHolder.visible = false;
      pieceShadow.visible = false;
      pieceIdx = -1;
      cur = 0;
      nextIndex = null;
      mode = 'overview';
      setGoal();
    },
  };

  // ---------------------------------------------------------------- Scheibentextur
  function wheelTextures(seg: number) {
    const S = 1024, C = S / 2, RR = C - 4;
    const [c, g] = canvas(S);
    const [o, og] = canvas(S);
    og.fillStyle = 'rgb(0,40,0)';
    og.fillRect(0, 0, S, S);
    const a0 = -Math.PI / 2;
    // je Figur ein Feld: Tanne, Elfenbein, Salbei, Sand
    const fills = ['#24372e', '#f6f1e7', '#7f9171', '#ecdfca'];
    const dark = [true, false, true, false];
    const pieceInk = ['#d6b273', '#1d3529', '#f8f4ec', '#55707f'];
    for (let k = 0; k < seg; k++) {
      const s0 = a0 + (k - 0.5) * ((Math.PI * 2) / seg);
      const s1 = s0 + (Math.PI * 2) / seg;
      g.beginPath();
      g.moveTo(C, C);
      g.arc(C, C, RR, s0, s1);
      g.closePath();
      g.fillStyle = fills[k % 4];
      g.fill();
      // Rauheit: helle Felder etwas matter
      og.beginPath();
      og.moveTo(C, C);
      og.arc(C, C, RR, s0, s1);
      og.closePath();
      og.fillStyle = dark[k % 4] ? 'rgb(0,40,0)' : 'rgb(0,80,0)';
      og.fill();
      // Figur als Silhouette, Kopf nach außen
      const mid = a0 + k * ((Math.PI * 2) / seg);
      const fi = k % 4;
      const draw = (x: CanvasRenderingContext2D, orm: boolean) => {
        x.save();
        x.translate(C + Math.cos(mid) * RR * 0.58, C + Math.sin(mid) * RR * 0.58);
        x.rotate(mid + Math.PI / 2);
        const sc = 2.7;
        const pts = PIECE_PROFILES[fi];
        const oy = (Math.max(...pts.map((p) => p[1])) * sc) / 2;
        x.beginPath();
        pts.forEach(([px, py], j) => (j ? x.lineTo(px * sc, -py * sc + oy) : x.moveTo(px * sc, -py * sc + oy)));
        for (let j = pts.length - 1; j >= 0; j--) x.lineTo(-pts[j][0] * sc, -pts[j][1] * sc + oy);
        x.closePath();
        if (orm) {
          x.fillStyle = fi === 0 ? 'rgb(0,45,255)' : fi === 3 ? 'rgb(0,60,30)' : fi === 1 ? 'rgb(0,20,0)' : 'rgb(0,70,0)';
          x.fill();
        } else {
          x.fillStyle = pieceInk[fi];
          x.fill();
          x.lineWidth = 2;
          x.strokeStyle = dark[k % 4] ? 'rgba(214,178,115,0.55)' : 'rgba(34,30,27,0.35)';
          x.stroke();
        }
        x.restore();
      };
      draw(g, false);
      draw(og, true);
      // Name
      g.save();
      g.translate(C + Math.cos(mid) * RR * 0.86, C + Math.sin(mid) * RR * 0.86);
      g.rotate(mid + Math.PI / 2);
      g.font = `italic 460 40px ${SERIF}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = dark[k % 4] ? '#eee6d6' : '#33443a';
      g.fillText(['Messing', 'Tanne', 'Porzellan', 'Nebelblau'][fi], 0, 0);
      g.restore();
    }
    // Goldlinien zwischen den Segmenten und Ringe
    const goldLines = (x: CanvasRenderingContext2D, style: string) => {
      x.strokeStyle = style;
      x.lineWidth = 5;
      for (let k = 0; k < seg; k++) {
        const a = a0 + (k + 0.5) * ((Math.PI * 2) / seg);
        x.beginPath();
        x.moveTo(C + Math.cos(a) * 120, C + Math.sin(a) * 120);
        x.lineTo(C + Math.cos(a) * RR, C + Math.sin(a) * RR);
        x.stroke();
      }
      [RR - 6, RR * 0.74, 120].forEach((r, j) => {
        x.lineWidth = j === 0 ? 10 : 3;
        x.beginPath();
        x.arc(C, C, r, 0, Math.PI * 2);
        x.stroke();
      });
    };
    goldLines(g, '#cfa865');
    goldLines(og, 'rgb(0,60,255)');
    // innerer Spiegel um die Nabe
    g.beginPath();
    g.arc(C, C, 118, 0, Math.PI * 2);
    g.fillStyle = '#24372e';
    g.fill();
    return { map: tex(c, true, 12), orm: tex(o, false, 12) };
  }
}
