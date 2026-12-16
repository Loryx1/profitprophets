// Ladescreen: Logo, Prozentzahl und Linie folgen dem echten Ladefortschritt
// (Schriften, Seite, 3D-Spielbrett), aber nie schneller als eine ruhige Mindestdauer.
// Bei 100 % läuft eine Messingnaht quer durchs Bild, dann teilt sich das Bild
// waagerecht und gibt die Startseite frei. Beim zweiten Besuch in derselben Sitzung
// geht es schneller, bei reduzierter Bewegung blendet es nur kurz aus.
// Spätestens nach 7 s ist der Ladescreen weg, auch wenn das Brett noch lädt.

export function initLoader() {
  const el = document.querySelector<HTMLElement>('[data-loader]');
  if (!el) return;
  const root = document.documentElement;
  // intro-running hält die Einblendungen im Startbereich und das weiche Scrollen an
  root.classList.add('loader-live', 'at-loader', 'is-loading', 'intro-running');
  // Seite unter dem Ladescreen ist nicht erreichbar (Tab, Vorleser), bis sie aufgeht
  const blocked = Array.from(
    document.querySelectorAll<HTMLElement>('.site-header, .site-footer, main > *:not([data-loader])'),
  );
  blocked.forEach((n) => (n.inert = true));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try {
    seen = !!sessionStorage.getItem('loaderSeen');
  } catch {}

  // Seite während des Ladens nicht scrollen lassen
  const stopScroll = () => (window as any).__lenis?.stop?.();
  stopScroll();
  requestAnimationFrame(stopScroll);

  const pcts = el.querySelectorAll<HTMLElement>('[data-loader-pct]');
  const status = el.querySelector<HTMLElement>('[data-loader-status]');
  const minDur = reduce ? 300 : seen ? 600 : 2200;
  const parts = { fonts: 0, load: document.readyState === 'complete' ? 1 : 0, board: 0 };
  document.fonts?.ready.then(() => (parts.fonts = 1)) ?? (parts.fonts = 1);
  addEventListener('load', () => (parts.load = 1), { once: true });

  // Spielbrett: Versprechen kommt vom Brett-Script (Reihenfolge der Module offen)
  const t0 = performance.now();
  const waitBoard = () => {
    if (window.__boardReady) window.__boardReady.then(() => (parts.board = 1));
    else if (performance.now() - t0 < 7000) setTimeout(waitBoard, 50);
    else parts.board = 1;
  };
  waitBoard();
  setTimeout(() => (parts.board = parts.fonts = parts.load = 1), 7000);

  let shown = 0;
  let last = t0;
  let lastPct = -1;
  const paint = (p: number) => {
    el.style.setProperty('--p', p.toFixed(4));
    const pct = Math.min(100, Math.floor(p * 100 + 0.0001));
    if (pct !== lastPct) {
      lastPct = pct;
      pcts.forEach((n) => (n.textContent = String(pct)));
    }
  };

  const reveal = () => {
    blocked.forEach((n) => (n.inert = false));
    root.classList.remove('at-loader', 'intro-running');
    root.classList.add('is-revealed');
    document.dispatchEvent(new CustomEvent('intro:done'));
    (window as any).__lenis?.start?.();
    if (status) status.textContent = 'Seite geladen.';
  };
  const finish = () => {
    paint(1);
    el.classList.add('is-filled');
    try {
      sessionStorage.setItem('loaderSeen', '1');
    } catch {}
    if (reduce) {
      el.classList.add('is-split');
      reveal();
      setTimeout(() => {
        el.classList.add('is-gone');
        root.classList.remove('is-loading');
      }, 300);
      return;
    }
    // kurz bei 100 % stehen, Naht ziehen, dann teilen
    setTimeout(() => el.classList.add('is-seam'), seen ? 120 : 280);
    setTimeout(
      () => {
        el.classList.add('is-split');
        reveal();
      },
      seen ? 520 : 820,
    );
    setTimeout(
      () => {
        el.classList.add('is-gone');
        root.classList.remove('is-loading');
      },
      seen ? 1650 : 1950,
    );
  };

  const tick = (now: number) => {
    const t = now - t0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // das Brett kriecht beim Warten auf 85 %, damit die Zahl nie steht
    const board = parts.board ? 1 : 0.85 * (1 - Math.exp(-t / 1800));
    const actual = parts.fonts * 0.15 + parts.load * 0.15 + board * 0.7;
    const cap = Math.min(1, t / minDur);
    const goal = Math.min(actual, 1 - Math.pow(1 - cap, 2));
    shown += (goal - shown) * (1 - Math.exp(-dt * (reduce ? 30 : 5)));
    if (goal >= 1 && shown > 0.995) {
      finish();
      return;
    }
    paint(shown);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
