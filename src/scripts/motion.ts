// Globale Bewegung: weiches Scrollen (Lenis) + GSAP ScrollTrigger.
// Alle Effekte hängen an data-Attributen im HTML. Ohne JS und bei
// „Bewegung reduzieren“ bleibt alles sichtbar und statisch.
//
//   [data-pin-hero]      Hero bleibt stehen und tritt zurück, Seidenpapier gleitet drüber
//   [data-speed="0.2"]   Parallax (positiv = langsamer als die Seite)
//   [data-words]         Text leuchtet Wort für Wort beim Scrollen auf
//   [data-topics]        Themen-Bühne: aktives Thema wechselt beim Scrollen
//   [data-drop]          Foto wird beim Scrollen auf die Seite gelegt
//   [data-line-fill]     Linie zeichnet sich mit dem Scrollen
//   [data-entry]         Eintrag wird aktiv, wenn er die Bildmitte erreicht
//   [data-grow]          Überschrift wächst beim Hereinscrollen auf volle Größe
//   [data-progress]      Lesefortschritt (Haarlinie unter dem Kopf)
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function initLenis() {
  const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // Intro: Scrollen erst nach dem Intro
  if (document.documentElement.classList.contains('intro-running')) {
    lenis.stop();
    document.addEventListener('intro:done', () => lenis.start(), { once: true });
  }
  document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.hash.length < 2) return;
      const target = document.querySelector<HTMLElement>(url.hash);
      if (!target) return;
      e.preventDefault();
      // Lenis zieht scroll-padding-top selbst ab; „exakt“ heißt: Oberkante bündig
      if (a.hasAttribute('data-scroll-exact')) lenis.scrollTo(target.getBoundingClientRect().top + scrollY);
      else lenis.scrollTo(target, { offset: -80 });
      history.replaceState(null, '', url.hash);
    });
  });
  (window as any).__lenis = lenis;
  return lenis;
}

function initProgress() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  if (!bar) return;
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-pin-hero]');
  if (!hero) return;
  const inner = hero.querySelector<HTMLElement>('[data-hero-inner]');
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false });
  if (inner) {
    gsap.to(inner, {
      scale: 0.93,
      opacity: 0.25,
      y: () => innerHeight * 0.06,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }
}

function initParallax() {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 64rem)', () => {
    document.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
      const speed = Number(el.dataset.speed);
      gsap.to(el, {
        yPercent: -speed * 100,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
  });
}

function initWords() {
  document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
    const text = (el.textContent ?? '').trim();
    const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    el.innerHTML =
      `<span class="visually-hidden">${esc(text)}</span>` +
      `<span aria-hidden="true">${text.split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`;
    gsap.fromTo(
      el.querySelectorAll('.w'),
      { opacity: 0.14 },
      { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: 0.5 } },
    );
  });
}

function initTopics() {
  const root = document.querySelector<HTMLElement>('[data-topics]');
  if (!root) return;
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-topic-row]'));
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-topic-slide]'));
  const set = (i: number) => {
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
  };
  set(0);
  rows.forEach((row, i) => {
    ScrollTrigger.create({
      trigger: row,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && set(i),
    });
  });
}

function initDrops() {
  document.querySelectorAll<HTMLElement>('[data-drop]').forEach((el, i) => {
    const dir = i % 2 ? 1 : -1;
    const corners = el.querySelector('.mount__corners');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
    });
    tl.fromTo(el, { yPercent: -18, rotate: dir * 9, scale: 1.12, opacity: 0 }, { yPercent: 0, rotate: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 1 });
    if (corners) tl.fromTo(corners, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, ease: 'power3.out', duration: 0.25 }, 0.78);
  });
}

function initLines() {
  document.querySelectorAll<HTMLElement>('[data-line-fill]').forEach((el) => {
    const track = el.parentElement!;
    gsap.fromTo(el, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: track, start: 'top 50%', end: 'bottom 50%', scrub: true } });
  });
  document.querySelectorAll<HTMLElement>('[data-entry]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top 55%', onEnter: () => el.classList.add('is-active'), onLeaveBack: () => el.classList.remove('is-active') });
  });
}

function initGrow() {
  document.querySelectorAll<HTMLElement>('[data-grow]').forEach((el) => {
    gsap.fromTo(el, { scale: 0.82, opacity: 0.2, transformOrigin: '0% 100%' }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: true } });
  });
}

export function initMotion() {
  if (reduce()) {
    document.querySelectorAll<HTMLElement>('[data-entry]').forEach((el) => el.classList.add('is-active'));
    document.querySelector('[data-topic-row]')?.classList.add('is-active');
    document.querySelector('[data-topic-slide]')?.classList.add('is-active');
    return;
  }
  document.documentElement.classList.add('has-motion');
  initLenis();
  initProgress();
  initHero();
  initParallax();
  initWords();
  initTopics();
  initDrops();
  initLines();
  initGrow();
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
