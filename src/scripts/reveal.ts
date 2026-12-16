/**
 * Blendet markierte Elemente beim Scrollen ein. Inhalte sind ohne JavaScript
 * und bei reduzierter Bewegung sofort sichtbar (siehe global.css).
 * Elemente im Hero warten, bis das Intro fertig ist (Ereignis „intro:done“).
 *
 * Überschriften mit data-reveal="lines" starten mit clip-path: inset(0 0 100% 0).
 * Chromium rechnet den eigenen clip-path des Ziels in den IntersectionObserver
 * ein; ein voll geclipptes Element meldet nie „sichtbar“. Deshalb wird für sie
 * das Elternelement beobachtet.
 */
export function initReveal() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!items.length) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const held = () => document.documentElement.classList.contains('intro-running');
  const byTarget = new Map<Element, HTMLElement[]>();
  for (const el of items) {
    const target = el.dataset.reveal === 'lines' && el.parentElement ? el.parentElement : el;
    const list = byTarget.get(target) ?? [];
    list.push(el);
    byTarget.set(target, list);
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const els = byTarget.get(entry.target) ?? [];
        if (els.some((el) => el.closest('[data-hold-for-intro]')) && held()) continue;
        els.forEach((el) => el.classList.add('is-in'));
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  byTarget.forEach((_, target) => io.observe(target));

  document.addEventListener('intro:done', () => {
    byTarget.forEach((els, target) => {
      if (!els.some((el) => el.closest('[data-hold-for-intro]'))) return;
      const r = target.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) {
        els.forEach((el) => el.classList.add('is-in'));
        io.unobserve(target);
      }
    });
  });
}
