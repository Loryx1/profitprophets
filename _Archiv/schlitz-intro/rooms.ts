// Prototyp B „Durch den Schlitz“: Räume statt Abschnitte.
// Alle Räume liegen gestapelt in einem gepinnten Behälter. Scrollen zoomt in den
// aktuellen Raum hinein, während der nächste durch eine schlitzförmige Öffnung
// (gerundetes Rechteck) aufgeht. In einzelnen Räumen läuft eigene Bewegung:
// Haltung (Wörter leuchten auf), Themen (Walze), Ablauf (Schritte).
// Ohne Bewegung: Räume stehen normal untereinander.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SHUT = 'inset(50% 50% 50% 50% round 999px)';
const OPEN = 'inset(0% 0% 0% 0% round 0px)';

const ease = (t: number) => t * t * t;
/** 0 = zu, 0.2 = Schlitz, 1 = ganz offen */
function slotClip(p: number) {
  if (p <= 0) return SHUT;
  if (p >= 1) return OPEN;
  let y: number, x: number;
  if (p < 0.2) {
    const u = 1 - Math.pow(1 - p / 0.2, 2);
    y = 50 - 3 * u;
    x = 50 - 18 * u;
  } else {
    const u = ease((p - 0.2) / 0.8);
    y = 47 * (1 - u);
    x = 32 * (1 - u);
  }
  const r = p < 0.75 ? 999 : 999 * (1 - (p - 0.75) / 0.25) ** 3;
  return `inset(${y.toFixed(2)}% ${x.toFixed(2)}% ${y.toFixed(2)}% ${x.toFixed(2)}% round ${r.toFixed(0)}px)`;
}

export function initRooms() {
  const root = document.querySelector<HTMLElement>('[data-rooms]');
  if (!root) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rooms = Array.from(root.querySelectorAll<HTMLElement>('[data-room]'));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-room-dot]'));
  const dotNav = root.querySelector<HTMLElement>('[data-room-dots]');
  const header = () => document.querySelector<HTMLElement>('[data-header]')?.offsetHeight ?? 76;

  root.classList.add('is-staged');
  rooms.forEach((r, i) => {
    r.style.zIndex = String(i + 1);
    gsap.set(r, { clipPath: i === 0 ? OPEN : SHUT });
  });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  const starts: number[] = [];
  const hold = (i: number) => [0.9, 0.9, 2.2, 3.4, 2.8, 1, 1][i] ?? 1;

  rooms.forEach((room, i) => {
    starts.push(tl.duration());
    const inner = room.querySelector<HTMLElement>('.room__inner');
    // eigene Bewegung im Raum
    if (room.querySelector('[data-room-words]')) {
      const words = Array.from(room.querySelectorAll<HTMLElement>('.rw'));
      const p = { v: 0 };
      tl.to(p, {
        v: words.length,
        duration: hold(i),
        onUpdate: () => words.forEach((w, k) => w.classList.toggle('is-lit', k < p.v)),
      });
    } else if (room.querySelector('[data-reel]')) {
      const list = room.querySelector<HTMLElement>('[data-reel-list]')!;
      const items = Array.from(room.querySelectorAll<HTMLElement>('[data-reel-item]'));
      const sums = Array.from(room.querySelectorAll<HTMLElement>('[data-reel-summary]'));
      const p = { v: 0 };
      const apply = () => {
        const h = items[0].offsetHeight;
        list.style.transform = `translateY(${-(p.v + 0.5) * h}px)`;
        const a = Math.round(p.v);
        items.forEach((it, k) => it.classList.toggle('is-active', k === a));
        sums.forEach((s, k) => s.classList.toggle('is-active', k === a));
      };
      apply();
      tl.to(p, { v: items.length - 1, duration: hold(i), ease: 'none', onUpdate: apply });
    } else if (room.querySelector('[data-step-list]')) {
      const steps = Array.from(room.querySelectorAll<HTMLElement>('[data-step]'));
      const bar = room.querySelector<HTMLElement>('[data-step-bar]');
      const p = { v: 0 };
      tl.to(p, {
        v: steps.length - 1,
        duration: hold(i),
        onUpdate: () => {
          const a = Math.round(p.v);
          steps.forEach((s, k) => s.classList.toggle('is-active', k === a));
          if (bar) bar.style.scale = `${(p.v + 1) / steps.length} 1`;
        },
      });
    } else {
      tl.to({}, { duration: hold(i) });
    }

    const next = rooms[i + 1];
    if (!next) return;
    const nextInner = next.querySelector<HTMLElement>('.room__inner');
    const at = tl.duration();
    // Hineinzoomen: der aktuelle Raum wächst über den Bildschirm hinaus,
    // der nächste öffnet sich aus dem Schlitz.
    // Öffnung als ein einziger Verlauf: erst Schlitz (breit, flach), dann ganz auf
    const op = { p: 0 };
    tl.to(op, {
      p: 1,
      duration: 1.05,
      ease: 'none',
      onUpdate: () => next.style.setProperty('clip-path', slotClip(op.p)),
    }, at);
    if (inner) tl.to(inner, { scale: 1.9, opacity: 0, duration: 1, ease: 'power2.in' }, at);
    if (nextInner) tl.fromTo(nextInner, { scale: 0.72 }, { scale: 1, duration: 1.05, ease: 'power2.out' }, at);
  });

  const total = tl.duration();
  const st = ScrollTrigger.create({
    trigger: root,
    start: () => `top ${header()}px`,
    end: () => `+=${total * innerHeight * 0.55}`,
    pin: true,
    scrub: 0.5,
    animation: tl,
    invalidateOnRefresh: true,
    onToggle: (self) => dotNav?.classList.toggle('is-visible', self.isActive),
    onUpdate: () => {
      const t = tl.time();
      let cur = 0;
      starts.forEach((s, k) => {
        if (t >= s - 0.4) cur = k;
      });
      dots.forEach((d, k) => d.classList.toggle('is-active', k === cur));
    },
  });

  dots.forEach((d, k) => {
    d.addEventListener('click', () => {
      const y = st.start + (starts[k] / total) * (st.end - st.start) + 2;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
}
