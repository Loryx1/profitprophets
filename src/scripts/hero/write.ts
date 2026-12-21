// Goldlinie im Hero: läuft unter den Einstiegen los, geht in der Mitte in den Schriftzug
// „Willkommen“ über (Great Vibes) und führt danach weiter ins Spielbrett.
//
// Aufbau: Einlauf (Haarlinie, Pixel) → Schriftzug: der gefüllte Umriss wird von einer Maske
// freigelegt, deren Striche dem Schreibweg folgen (Schrift-Einheiten, skalierte Gruppe) →
// Auslauf (Haarlinie). Ein einziger Zeittakt (requestAnimationFrame) treibt alle Striche:
// der Stift läuft mit gleichem Tempo, beginnt und endet weich, ohne Lücken zwischen den Zügen.
// Start nach dem Ladescreen (html.is-revealed). Ohne JS bleibt die einfache Linie im Markup,
// bei reduzierter Bewegung steht alles sofort.
import { WORD } from './willkommen';

const NS = 'http://www.w3.org/2000/svg';
/** Dauer des ganzen Zugs in Sekunden. */
const TOTAL = 4.2;
/** Wartezeit nach dem Aufteilen des Ladescreens. */
const DELAY = 0.75;
/** Anteil der Zeit für weiches Anlaufen und Auslaufen. */
const RAMP = 0.12;

type Pt = [number, number];

const el = <K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
};

/** Weg über die Zeit: gleichmäßig, mit sanftem Anlauf und Auslauf (stetige Geschwindigkeit). */
function travel(t: number) {
  const r = RAMP;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < r) return (t * t) / (2 * r * (1 - r));
  if (t > 1 - r) return 1 - ((1 - t) * (1 - t)) / (2 * r * (1 - r));
  return (t - r / 2) / (1 - r);
}

export function initHeroWrite() {
  const hero = document.querySelector<HTMLElement>('.hero');
  const actions = hero?.querySelector<HTMLElement>('.hero__actions');
  if (!hero || !actions) return;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [bx0, by0, bx1, by1] = WORD.box;
  const svg = el('svg', { class: 'hero__write', 'aria-hidden': 'true', focusable: 'false' });
  const mask = el('mask', {
    id: 'hero-write-mask',
    maskUnits: 'userSpaceOnUse',
    maskContentUnits: 'userSpaceOnUse',
    x: bx0 - 200,
    y: by0 - 200,
    width: bx1 - bx0 + 400,
    height: by1 - by0 + 400,
  });
  const word = el('g');
  const fill = el('path', { d: WORD.fill, class: 'hero__write-word', mask: 'url(#hero-write-mask)' });
  const entry = el('path', { class: 'hero__write-line' });
  const exit = el('path', { class: 'hero__write-line' });

  // Maskenstriche in Schreibreihenfolge; first = erster Abschnitt eines Zugs (Stift setzt an)
  const strokes: SVGPathElement[] = [];
  for (const run of WORD.runs)
    for (const c of run) {
      const p = el('path', { d: c.d, 'stroke-width': c.w });
      mask.append(p);
      strokes.push(p);
    }
  const defs = el('defs');
  defs.append(mask);
  word.append(fill);
  svg.append(defs, entry, word, exit);
  hero.append(svg);
  hero.classList.add('has-write');

  const all = [entry, ...strokes, exit];
  for (const p of all) {
    p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1 2';
    p.style.strokeDashoffset = reduce ? '0' : '1';
  }

  // Länge je Strich in Pixeln, Startpunkt auf dem gemeinsamen Weg
  let starts: number[] = [];
  let lens: number[] = [];
  let sum = 1;
  const local = strokes.map((p) => p.getTotalLength());

  function layout() {
    const hr = hero!.getBoundingClientRect();
    const top = actions!.getBoundingClientRect().bottom - hr.top + 2;
    const w = hr.width;
    const h = Math.max(150, hr.height - top);
    svg.style.top = `${top}px`;
    svg.style.height = `${h}px`;

    // Schriftzug: Breite nach Bildschirm, mittig, im oberen Teil der Fläche
    const ww = Math.min(400, Math.max(250, w * 0.66));
    const s = ww / (bx1 - bx0);
    const wh = (by1 - by0) * s;
    const cx = w / 2;
    const tx = cx - ww / 2 - bx0 * s;
    const wordTop = Math.min(Math.max(18, h * 0.09), h - wh - 70);
    const ty = wordTop - by0 * s;
    word.setAttribute('transform', `matrix(${s} 0 0 ${s} ${tx} ${ty})`);
    const toPx = (p: readonly number[]): Pt => [p[0] * s + tx, p[1] * s + ty];
    const unit = (v: readonly number[]): Pt => {
      const l = Math.hypot(v[0], v[1]) || 1;
      return [v[0] / l, v[1] / l];
    };

    // Einlauf: senkrecht aus der Mitte, im Bogen über dem Wort nach links und von oben in den Anfang des W
    const a = toPx(WORD.start);
    const ad = unit(WORD.startDir);
    const k = Math.max(40, ww * 0.2);
    const up = wordTop - 4; // Bogenhöhe über dem Wort
    entry.setAttribute(
      'd',
      `M${cx} 0 C${cx} ${up * 0.7} ${cx - ww * 0.18} ${up} ${a[0] + ww * 0.05} ${up + 2}` +
        ` S${a[0] - ad[0] * k - ww * 0.06} ${a[1] - ad[1] * k} ${a[0]} ${a[1]}`,
    );

    // Auslauf: aus dem n in Schreibrichtung, rechts am Wort vorbei nach unten,
    // unter dem Wort im Bogen zur Mitte und senkrecht ins Brett
    const e = toPx(WORD.end);
    const ed = unit(WORD.endDir);
    const wordBottom = by1 * s + ty;
    const r: Pt = [Math.min(w - 16, e[0] + Math.max(22, ww * 0.07)), Math.min(h - 34, wordBottom + 10)];
    const k3 = Math.max(16, ww * 0.06);
    const k4 = (r[1] - e[1]) * 0.6;
    const k5 = Math.max(30, (h - r[1]) * 0.6);
    exit.setAttribute(
      'd',
      `M${e[0]} ${e[1]} C${e[0] + ed[0] * k3} ${e[1] + ed[1] * k3} ${r[0]} ${r[1] - k4} ${r[0]} ${r[1]}` +
        ` C${r[0]} ${r[1] + k5 * 0.8} ${cx} ${h - k5} ${cx} ${h + 2}`,
    );

    lens = [entry.getTotalLength(), ...local.map((l) => l * s), exit.getTotalLength()];
    starts = [];
    let acc = 0;
    for (const l of lens) starts.push(acc), (acc += l);
    sum = acc;
    if (done) for (const p of all) p.style.strokeDashoffset = '0';
  }

  let done = reduce;
  let t0 = 0;
  const shown = new Float32Array(all.length).fill(reduce ? 1 : 0);
  function frame(now: number) {
    const u = travel((now - t0) / 1000 / TOTAL) * sum;
    for (let i = 0; i < all.length; i++) {
      const v = Math.min(1, Math.max(0, (u - starts[i]) / (lens[i] || 1)));
      if (v !== shown[i]) {
        shown[i] = v;
        all[i].style.strokeDashoffset = String(1 - v);
      }
    }
    if (u < sum) requestAnimationFrame(frame);
    else {
      done = true;
      root.classList.remove('hero-writing');
    }
  }
  function start() {
    if (done || t0) return;
    root.classList.add('hero-writing');
    setTimeout(() => {
      t0 = performance.now();
      requestAnimationFrame(frame);
    }, DELAY * 1000);
  }

  layout();
  let raf = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(layout);
  }).observe(hero);

  if (reduce) return;
  if (root.classList.contains('is-revealed')) start();
  else {
    const mo = new MutationObserver(() => {
      if (root.classList.contains('is-revealed')) {
        mo.disconnect();
        start();
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
}
