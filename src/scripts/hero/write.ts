// Goldlinie im Hero: läuft unter den Einstiegen los, schreibt in der Mitte „Willkommen“
// und führt danach weiter ins Spielbrett. Ein Stift, gleichmäßiges Tempo, keine Pausen.
//
// Aufbau: Einlauf (Pixel) → Stiftzüge des Schriftzugs (Schrift-Einheiten in einer skalierten
// Gruppe) → Auslauf (Pixel). Jeder Zug zeichnet sich per stroke-dashoffset; Dauer und
// Verzögerung ergeben sich aus seiner Länge, damit die Züge nahtlos aneinander anschließen.
// Die CSS-Transition (index.astro) startet mit html.is-revealed. Ohne JS bleibt die
// einfache Linie aus dem Markup stehen.
import { WORD } from './willkommen';

const NS = 'http://www.w3.org/2000/svg';
/** Gesamtdauer des Zeichnens in Sekunden. */
const TOTAL = 3.6;

type Pt = [number, number];

export function initHeroWrite() {
  const hero = document.querySelector<HTMLElement>('.hero');
  const actions = hero?.querySelector<HTMLElement>('.hero__actions');
  if (!hero || !actions) return;

  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('hero__write');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const entry = document.createElementNS(NS, 'path');
  const word = document.createElementNS(NS, 'g');
  const runs = WORD.runs.map((d) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    word.append(p);
    return p;
  });
  const exit = document.createElementNS(NS, 'path');
  svg.append(entry, word, exit);
  hero.append(svg);
  hero.classList.add('has-write');

  const paths = [entry, ...runs, exit];
  for (const p of paths) p.setAttribute('pathLength', '1');

  function layout() {
    const hr = hero!.getBoundingClientRect();
    const top = actions!.getBoundingClientRect().bottom - hr.top + 6;
    const w = hr.width;
    const h = Math.max(140, hr.height - top);
    svg.style.top = `${top}px`;
    svg.style.height = `${h}px`;

    // Schriftzug: Breite nach Bildschirm, mittig, oberes Drittel der Fläche
    const [bx0, by0, bx1, by1] = WORD.box;
    const ww = Math.min(400, Math.max(240, w * 0.62));
    const s = ww / (bx1 - bx0);
    const wh = (by1 - by0) * s;
    const cx = w / 2;
    const tx = cx - ww / 2 - bx0 * s;
    const wordTop = Math.min(Math.max(30, h * 0.18), h - wh - 70);
    const ty = wordTop - by0 * s;
    word.setAttribute('transform', `matrix(${s} 0 0 ${s} ${tx} ${ty})`);
    const toPx = (p: readonly number[]): Pt => [p[0] * s + tx, p[1] * s + ty];
    const unit = (v: readonly number[]): Pt => {
      const l = Math.hypot(v[0], v[1]) || 1;
      return [v[0] / l, v[1] / l];
    };

    // Einlauf: senkrecht aus der Mitte, im flachen Bogen über dem Wort nach links und von oben ins W
    const a = toPx(WORD.start);
    const ad = unit(WORD.startDir);
    const k2 = Math.max(18, a[1] * 0.8);
    entry.setAttribute('d', `M${cx} 0 C${cx} ${a[1] * 0.55} ${a[0] - ad[0] * k2 + (cx - a[0]) * 0.25} ${a[1] - ad[1] * k2} ${a[0]} ${a[1]}`);

    // Auslauf: aus dem n in Schreibrichtung hoch, rechts am Wort vorbei nach unten,
    // dann unter dem Wort im Bogen zur Mitte und senkrecht ins Brett
    const e = toPx(WORD.end);
    const ed = unit(WORD.endDir);
    const wordBottom = WORD.box[3] * s + ty;
    const r: Pt = [e[0] + Math.max(26, ww * 0.08), Math.min(h - 30, wordBottom + 8)];
    const k3 = Math.max(18, ww * 0.06);
    const k4 = (r[1] - e[1]) * 0.6;
    const k5 = Math.max(30, (h - r[1]) * 0.6);
    exit.setAttribute(
      'd',
      `M${e[0]} ${e[1]} C${e[0] + ed[0] * k3} ${e[1] + ed[1] * k3} ${r[0]} ${r[1] - k4} ${r[0]} ${r[1]}` +
        ` C${r[0]} ${r[1] + k5 * 0.8} ${cx} ${h - k5} ${cx} ${h + 2}`,
    );

    // Zeiten nach Länge: der Stift läuft mit gleichem Tempo durch alle Züge
    const lens = paths.map((p, i) => p.getTotalLength() * (i === 0 || i === paths.length - 1 ? 1 : s));
    const sum = lens.reduce((x, y) => x + y, 0);
    let t = 0;
    paths.forEach((p, i) => {
      const dur = (lens[i] / sum) * TOTAL;
      p.style.setProperty('--d', `${t.toFixed(3)}s`);
      p.style.setProperty('--t', `${dur.toFixed(3)}s`);
      t += dur;
    });
  }

  layout();
  let raf = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(layout);
  }).observe(hero);
}
