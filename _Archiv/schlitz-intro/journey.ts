// Münzen-Reise: Eine Goldmünze begleitet den Besucher durch die Kapitel der Startseite.
// Plätze werden im HTML mit [data-coin="<pose>"] markiert (leere Flächen im Layout).
// Mit [data-coin-range] wird die Münze über die ganze Höhe des Elements in der
// Bildmitte gehalten (z. B. rollt sie die Ablauf-Linie entlang).
//
//   hero     steht, dreht sich langsam um die Hochachse (zeigt Prägung und Riffelrand)
//   ethos    liegt schräg im leeren Raum neben der Überschrift
//   topics   wendet sich bei jedem neuen Thema (Kopf oder Zahl)
//   process  rollt die Linie entlang
//   park     rollt aus dem Bild (Team und Kundenstimmen gehören den Menschen)
//   closing  landet neben der Einladung und kreiselt aus
import * as THREE from 'three';
import type { Stage } from './stage';
import { createCoinKit } from './coin';

type Pose = { size: number; tilt: number; turn: number; own: number; bob: number; roll: number; offX: number };

const POSES: Record<string, Pose> = {
  hero: { size: 58, tilt: 0.1, turn: 0.45, own: 0, bob: 6, roll: 0, offX: 0 },
  ethos: { size: 62, tilt: 1.0, turn: 0, own: 0.45, bob: 4, roll: 0, offX: 0 },
  topics: { size: 54, tilt: 0.12, turn: 0, own: 0, bob: 3, roll: 0, offX: 0 },
  process: { size: 20, tilt: 0, turn: 0, own: 0, bob: 0, roll: 1, offX: 0 },
  park: { size: 40, tilt: 0.3, turn: 0, own: 0, bob: 0, roll: 0, offX: 1 },
  closing: { size: 48, tilt: 1.15, turn: 0, own: 1.4, bob: 0, roll: 0, offX: 0 },
};
const KEYS: (keyof Pose)[] = ['size', 'tilt', 'turn', 'own', 'bob', 'roll', 'offX'];

const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

type Anchor = { el: HTMLElement; pose: Pose; name: string; range: boolean };

declare global {
  interface Window {
    __coinTopic?: number;
  }
}

export function startJourney(stage: Stage, opts: { waitForHandoff: boolean }) {
  const anchors: Anchor[] = Array.from(document.querySelectorAll<HTMLElement>('[data-coin]'))
    .map((el) => ({ el, name: el.dataset.coin!, pose: POSES[el.dataset.coin!] ?? POSES.hero, range: el.hasAttribute('data-coin-range') }))
    .filter((a) => a.pose);
  if (!anchors.length) return;

  const kit = createCoinKit(stage.env);
  const coin = new THREE.Mesh(kit.geometry, kit.materials);
  coin.visible = !opts.waitForHandoff;
  stage.scene.add(coin);

  const cur = new THREE.Vector3();
  let curSize = 0;
  let initialised = false;
  let turn = 0, own = 0, roll = 0, flip = 0, flipVel = 0;
  let lastScroll = scrollY;
  let handoff: { from: THREE.Vector3; t: number } | null = null;
  let appear = opts.waitForHandoff ? 0 : 0.001;

  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qd = new THREE.Quaternion();
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const pose: Pose = { ...POSES.hero };
  const target = new THREE.Vector3();

  const onHandoff = (e: Event) => {
    const d = (e as CustomEvent).detail as { x: number; y: number } | null;
    coin.visible = true;
    if (d) {
      handoff = { from: new THREE.Vector3(d.x, d.y, 0), t: 0 };
      appear = 1;
    } else {
      appear = 0.001;
    }
  };
  document.addEventListener('coin:handoff', onHandoff);

  const visible = (a: Anchor) => a.el.offsetParent !== null || getComputedStyle(a.el).position === 'fixed';

  // Plätze nur messen, wenn gescrollt wurde oder die Größe sich ändert (spart Layout-Arbeit)
  type M = { a: Anchor; y0: number; y1: number; x: number; cy: number };
  let list: M[] = [];
  let measuredAt = -1;
  let measuredScroll = NaN;
  const measure = (now: number) => {
    const { w } = stage.size;
    list = anchors.filter(visible).map((a) => {
      const r = a.el.getBoundingClientRect();
      const cy = r.top + r.height / 2;
      return { a, y0: a.range ? r.top : cy, y1: a.range ? r.bottom : cy, x: a.pose.offX ? w + 140 : r.left + r.width / 2, cy };
    });
    measuredAt = now;
    measuredScroll = scrollY;
  };
  addEventListener('resize', () => (measuredAt = -1));
  let frame = 0;

  stage.add((dt, now) => {
    if (!coin.visible) return false;
    const { w, h } = stage.size;
    const mobile = w < 700;
    const vp = h / 2;
    const scrolled = scrollY !== measuredScroll;
    if (scrolled || measuredAt < 0 || now - measuredAt > 400) measure(now);
    if (!list.length) return false;

    // Abschnitt bestimmen
    let i = 0;
    while (i < list.length - 1 && list[i + 1].y0 <= vp) i++;
    const A = list[i];
    const B = list[i + 1];
    const dockY = (L: typeof A) => (L.a.range ? Math.min(Math.max(vp, L.y0), L.y1) : L.cy);
    let e = 0;
    let ax = A.x, ay = dockY(A), bx = ax, by = ay;
    if (B && vp > A.y1) {
      const s = (vp - A.y1) / Math.max(1, B.y0 - A.y1);
      e = smooth(0.12, 0.88, s);
      bx = B.x;
      by = B.cy;
      if (B.a.range) by = B.y0;
      if (A.a.range) ay = A.y1;
    }
    for (const k of KEYS) pose[k] = A.a.pose[k] + ((B ? B.a.pose[k] : A.a.pose[k]) - A.a.pose[k]) * e;
    const sx = ax + (bx - ax) * e;
    const sy = ay + (by - ay) * e;
    const scale = mobile ? 0.62 : 1;
    target.set(sx - w / 2, h / 2 - sy + Math.sin(now / 900) * pose.bob, 0);

    // Glättung: die Münze folgt mit leichter Trägheit
    const k = 1 - Math.exp(-dt * 9);
    if (!initialised) {
      cur.copy(target);
      curSize = pose.size * scale;
      initialised = true;
    }
    if (handoff) {
      handoff.t += dt / 1.1;
      const t = Math.min(1, handoff.t);
      const te = 1 - Math.pow(1 - t, 3);
      const ctrl = new THREE.Vector3((handoff.from.x + target.x) / 2, Math.max(handoff.from.y, target.y) + h * 0.28, 0);
      const u = 1 - te;
      cur.set(
        u * u * handoff.from.x + 2 * u * te * ctrl.x + te * te * target.x,
        u * u * handoff.from.y + 2 * u * te * ctrl.y + te * te * target.y,
        0,
      );
      own += dt * 22 * (1 - te);
      curSize = (14 + (pose.size * scale - 14) * te);
      if (t >= 1) handoff = null;
    } else {
      cur.lerp(target, k);
      curSize += (pose.size * scale - curSize) * k;
    }

    // Drehungen
    const dScroll = scrollY - lastScroll;
    lastScroll = scrollY;
    if (pose.turn > 0.05) turn += pose.turn * dt;
    else turn += (Math.round(turn / Math.PI) * Math.PI - turn) * (1 - Math.exp(-dt * 3));
    own += pose.own * dt;
    roll += (dScroll / Math.max(8, curSize)) * pose.roll;
    const flipTarget = Math.PI * (window.__coinTopic ?? 0);
    // gedämpfte Feder für das Wenden
    flipVel += ((flipTarget - flip) * 90 - flipVel * 14) * dt;
    flip += flipVel * dt;

    if (appear > 0 && appear < 1) appear = Math.min(1, appear + dt * 2.2);
    const ap = appear >= 1 ? 1 : 1 - Math.pow(1 - appear, 3);

    qa.setFromAxisAngle(Z, -roll);
    qb.setFromAxisAngle(Y, turn);
    qc.setFromAxisAngle(X, Math.PI / 2 + pose.tilt + flip);
    qd.setFromAxisAngle(Y, own);
    coin.quaternion.copy(qa).multiply(qb).multiply(qc).multiply(qd);
    coin.position.copy(cur);
    const sz = curSize * ap;
    coin.scale.set(sz, sz, sz);

    // Zeichnen nur, wenn nötig: beim Scrollen und Bewegen voll, im Ruhezustand
    // (nur langsames Drehen) mit halber Bildrate, außerhalb des Bildes gar nicht.
    frame++;
    const onScreen = Math.abs(cur.x) < w / 2 + sz * 1.5 && Math.abs(cur.y) < h / 2 + sz * 1.5;
    const moving = scrolled || !!handoff || cur.distanceTo(target) > 0.4 || Math.abs(flipVel) > 0.01 || appear < 1;
    if (!onScreen) return moving && frame % 4 === 0;
    if (moving) return true;
    return (pose.turn > 0.02 || pose.own > 0.02) && frame % 2 === 0;
  });

  return {
    dispose() {
      document.removeEventListener('coin:handoff', onHandoff);
      stage.scene.remove(coin);
      kit.dispose();
    },
  };
}
