// Steuerung des Spielbretts: Rad drehen, Figur bekommen, Feld für Feld gehen,
// Infofenster neben dem aktuellen Feld. Die 3D-Szene wird sofort im Hintergrund
// geladen (der Ladescreen wartet darauf), gezeichnet wird nur, solange das Brett
// sichtbar ist. Ohne WebGL bleibt die Liste aller Stationen stehen.
import { fields, pieces, FORK, nextOf, prevOf, isGoal, STEPS, stepNo } from '../../data/board';
import type { BoardScene } from './scene';

declare global {
  interface Window {
    __boardReady?: Promise<void>;
  }
}

type Hit = { type: 'wheel' } | { type: 'field'; index: number };

export function initBoard() {
  const root = document.querySelector<HTMLElement>('[data-board]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('[data-board-stage]')!;
  const hint = root.querySelector<HTMLElement>('[data-board-hint]')!;
  const live = root.querySelector<HTMLElement>('[data-board-live]')!;
  const spinBtn = root.querySelector<HTMLButtonElement>('[data-board-spin]')!;
  const nav = root.querySelector<HTMLElement>('[data-board-nav]')!;
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-board-prev]')!;
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-board-next]')!;
  const nextLabel = nextBtn.querySelector<HTMLElement>('[data-label]')!;
  const viewBtn = root.querySelector<HTMLButtonElement>('[data-board-view]')!;
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-board-reset]')!;
  const count = root.querySelector<HTMLElement>('[data-board-count]')!;
  const info = root.querySelector<HTMLElement>('[data-board-info]')!;
  const infoTitle = info.querySelector<HTMLElement>('[data-info-title]')!;
  const infoMoment = info.querySelector<HTMLElement>('[data-info-moment]')!;
  const infoText = info.querySelector<HTMLElement>('[data-info-text]')!;
  const infoMore = info.querySelector<HTMLAnchorElement>('[data-info-more]')!;
  const infoMoreLabel = infoMore.querySelector<HTMLElement>('[data-label]')!;
  const infoChoice = info.querySelector<HTMLElement>('[data-info-choice]')!;
  const leader = root.querySelector<SVGLineElement>('[data-board-leader] line')!;
  const leaderDot = root.querySelector<SVGCircleElement>('[data-board-leader] circle')!;
  const leaderSvg = root.querySelector<SVGSVGElement>('[data-board-leader]')!;

  // Liste ist ohne JavaScript offen; im Spiel klappt sie zu und dient als Abkürzung
  const list = root.querySelector<HTMLDetailsElement>('[data-board-list]');
  if (list) list.open = false;

  let scene: BoardScene | null = null;
  let state: 'loading' | 'idle' | 'spinning' | 'walking' | 'playing' = 'loading';
  let overview = false;
  let shown = -1; // Feld, dessen Infofenster gerade offen ist
  let piece = -1;

  const setHint = (t: string) => (hint.textContent = t);
  const announce = (t: string) => {
    live.textContent = '';
    requestAnimationFrame(() => (live.textContent = t));
  };

  // ---------------------------------------------------------------- Laden
  const ready = (async () => {
    const { createBoardScene } = await import('./scene');
    scene = createBoardScene(stage, fields);
    if (!scene) throw new Error('kein WebGL');
    if (location.search.includes('debug3d')) (window as any).__boardScene = scene;
    await scene.ready;
  })();
  window.__boardReady = ready.catch(() => undefined);

  ready
    .then(() => {
      root.classList.add('is-live');
      state = 'idle';
      spinBtn.disabled = false;
      wire();
      restore();
    })
    .catch(() => {
      root.classList.add('is-fallback');
      if (list) list.open = true;
    });

  // ---------------------------------------------------------------- Ablauf
  function wire() {
    const s = scene!;
    s.setClickable((h: Hit) => {
      if (h.type === 'wheel') return state === 'idle';
      const c = s.current();
      if (state !== 'playing' || h.index === c) return false;
      // vorwärts nur auf die nächsten Felder, zurück auf jedes Feld des eigenen Wegs
      if (nextOf(c).includes(h.index)) return true;
      if (isGoal(h.index)) return false;
      return isGoal(c) ? h.index <= FORK : h.index < c;
    });
    s.onPick((h: Hit) => {
      if (h.type === 'wheel') spin();
      else go(h.index);
    });
    s.onFrame(place);

    spinBtn.addEventListener('click', spin);
    const forward = () => {
      const nx = nextOf(s.current());
      if (nx.length === 1) go(nx[0]);
    };
    const back = () => {
      const p = prevOf(s.current());
      if (p !== null) go(p);
    };
    nextBtn.addEventListener('click', forward);
    prevBtn.addEventListener('click', back);
    infoChoice.querySelectorAll<HTMLButtonElement>('[data-choose]').forEach((b) =>
      b.addEventListener('click', () => go(fields.findIndex((f) => f.branch === b.dataset.choose))),
    );
    viewBtn.addEventListener('click', () => {
      overview = !overview;
      viewBtn.setAttribute('aria-pressed', String(overview));
      viewBtn.querySelector('[data-label]')!.textContent = overview ? 'Zurück zur Figur' : 'Ganzes Brett';
      s.setMode(overview ? 'overview' : 'follow');
      if (overview) hideInfo();
      else showInfo(s.current());
    });
    resetBtn.addEventListener('click', reset);
    root.addEventListener('keydown', (e) => {
      if (state !== 'playing' || (e.target as HTMLElement).closest('a')) return;
      if (e.key === 'ArrowRight') (e.preventDefault(), forward());
      if (e.key === 'ArrowLeft') (e.preventDefault(), back());
    });

    // nur zeichnen, solange das Brett sichtbar ist
    new IntersectionObserver(([en]) => s.setActive(en.isIntersecting), { rootMargin: '120px 0px' }).observe(root);
    // Einfahrt der Kamera beim Hereinscrollen
    const onScroll = () => {
      const r = root.getBoundingClientRect();
      s.setEntrance(1 - r.top / innerHeight);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Sanft einrasten: steht das Brett beim Anhalten fast ganz im Bild, wird es ausgerichtet,
    // damit Kopf und Bedienleiste vollständig sichtbar sind.
    let snapT = 0;
    let lastY = scrollY;
    addEventListener(
      'scroll',
      () => {
        clearTimeout(snapT);
        const dir = Math.sign(scrollY - lastY);
        lastY = scrollY;
        snapT = window.setTimeout(() => {
          const top = root.getBoundingClientRect().top;
          if (top === 0 || Math.abs(top) > innerHeight * 0.28) return;
          // nur einrasten, wenn die Bewegung zum Brett hin ging oder es fast passt
          if (Math.abs(top) > 40 && Math.sign(top) !== dir && dir !== 0) return;
          const lenis = (window as any).__lenis;
          if (lenis) lenis.scrollTo(scrollY + top, { duration: 0.7 });
          else window.scrollTo({ top: scrollY + top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }, 160);
      },
      { passive: true },
    );
  }

  // ---------------------------------------------------------------- Spielstand
  // Wer über „Mehr erfahren“ eine Detailseite öffnet, findet seine Figur beim Zurückkommen wieder.
  const KEY = 'spielbrett';
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ piece, current: scene?.current() ?? 0 }));
    } catch {}
  };
  function restore() {
    let st: { piece: number; current: number } | null = null;
    try {
      st = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    } catch {}
    if (!st || !scene || !(st.piece >= 0 && st.piece < pieces.length)) return;
    piece = st.piece;
    spinBtn.hidden = true;
    nav.hidden = false;
    root.style.setProperty('--title-h', `${root.querySelector<HTMLElement>('.board__title')!.offsetHeight + 10}px`);
    root.classList.add('is-playing');
    overview = false;
    scene.setMode('follow');
    scene.placePiece(piece, true);
    scene.jumpTo(Math.min(Math.max(0, st.current | 0), fields.length - 1));
    state = 'playing';
    update();
    showInfo(scene.current());
  }

  async function spin() {
    if (state !== 'idle' || !scene) return;
    state = 'spinning';
    spinBtn.disabled = true;
    setHint('Die Scheibe dreht sich …');
    piece = await scene.spin();
    const name = pieces[piece].name;
    setHint(`Ihre Figur: ${name}. Sie steht auf dem Startfeld.`);
    announce(`Ihre Figur ist ${name}.`);
    spinBtn.hidden = true;
    nav.hidden = false;
    root.style.setProperty('--title-h', `${root.querySelector<HTMLElement>('.board__title')!.offsetHeight + 10}px`);
    root.classList.add('is-playing');
    overview = false;
    scene.setMode('follow');
    await scene.placePiece(piece);
    save();
    state = 'playing';
    update();
    showInfo(0);
    nextBtn.focus({ preventScroll: true });
  }

  async function go(i: number) {
    if (state !== 'playing' || !scene) return;
    if (i < 0 || i >= fields.length || i === scene.current()) return;
    if (overview) {
      overview = false;
      viewBtn.setAttribute('aria-pressed', 'false');
      viewBtn.querySelector('[data-label]')!.textContent = 'Ganzes Brett';
      scene.setMode('follow');
    }
    state = 'walking';
    hideInfo();
    scene.setNext(null);
    update();
    await scene.walkTo(i);
    save();
    state = 'playing';
    update();
    showInfo(i);
  }

  function reset() {
    if (!scene || state === 'walking' || state === 'spinning') return;
    hideInfo();
    scene.reset();
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
    overview = false;
    viewBtn.setAttribute('aria-pressed', 'false');
    viewBtn.querySelector('[data-label]')!.textContent = 'Ganzes Brett';
    state = 'idle';
    root.classList.remove('is-playing');
    nav.hidden = true;
    spinBtn.hidden = false;
    spinBtn.disabled = false;
    setHint('Drehen Sie am Rad. Es teilt Ihnen eine von vier Figuren zu.');
    spinBtn.focus({ preventScroll: true });
  }

  function update() {
    const s = scene!;
    const c = s.current();
    const busy = state === 'walking';
    const nx = nextOf(c);
    prevBtn.disabled = busy || c === 0;
    nextBtn.disabled = busy || nx.length !== 1;
    count.textContent = `Feld ${stepNo(c)} von ${STEPS}`;
    nextLabel.textContent = c === 0 ? 'Los geht’s' : c === FORK ? 'Weg wählen' : isGoal(c) ? 'Am Ziel' : 'Nächstes Feld';
    if (state === 'playing') {
      s.setNext(nx.length ? nx : null);
      setHint(
        c === FORK
          ? 'Werden Sie Kunde oder Bewerber? Wählen Sie einen der beiden Wege.'
          : isGoal(c)
            ? 'Sie sind am Ziel. Drehen Sie neu oder sehen Sie sich das ganze Brett an.'
            : 'Wählen Sie das leuchtende Feld oder „Nächstes Feld“.',
      );
    }
  }

  // ---------------------------------------------------------------- Infofenster
  function showInfo(i: number) {
    const f = fields[i];
    infoTitle.textContent = f.title;
    infoMoment.textContent = f.moment ?? '';
    infoMoment.hidden = !f.moment;
    infoText.textContent = f.text;
    info.dataset.kind = f.kind;
    infoChoice.hidden = i !== FORK;
    if (f.href) {
      infoMore.hidden = false;
      infoMore.href = f.href;
      infoMoreLabel.textContent = f.cta ?? 'Mehr erfahren';
    } else {
      infoMore.hidden = true;
    }
    shown = i;
    info.hidden = false;
    leaderSvg.classList.add('is-on');
    place();
    // nächstes Bild: einblenden
    requestAnimationFrame(() => info.classList.add('is-open'));
    announce(`Feld ${stepNo(i)} von ${STEPS}: ${f.title}. ${f.text}`);
  }
  function hideInfo() {
    shown = -1;
    info.classList.remove('is-open');
    leaderSvg.classList.remove('is-on');
    info.hidden = true;
  }

  function place() {
    if (shown < 0 || !scene) return;
    const p = scene.project(shown);
    const W = root.clientWidth;
    const Hh = root.clientHeight;
    const mobile = W < 720;
    const iw = info.offsetWidth;
    const ih = info.offsetHeight;
    let left: number, top: number, ax: number, ay: number;
    if (mobile) {
      left = (W - iw) / 2;
      const controlsTop = root.querySelector<HTMLElement>('.board__controls')!.offsetTop;
      top = controlsTop - ih - 14;
      ax = W / 2;
      ay = top;
    } else {
      const gap = 110;
      const toLeft = p.x > W * 0.46;
      left = toLeft ? p.x - gap - iw : p.x + gap;
      left = Math.max(16, Math.min(W - iw - 16, left));
      top = Math.max(110, Math.min(Hh - ih - 120, p.y - ih * 0.45));
      ax = toLeft ? left + iw : left;
      ay = Math.max(top + 24, Math.min(top + ih - 24, p.y));
      info.dataset.side = toLeft ? 'left' : 'right';
    }
    info.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
    leader.setAttribute('x1', String(p.x));
    leader.setAttribute('y1', String(p.y));
    leader.setAttribute('x2', String(ax));
    leader.setAttribute('y2', String(ay));
    leaderDot.setAttribute('cx', String(p.x));
    leaderDot.setAttribute('cy', String(p.y));
    leaderSvg.style.opacity = p.visible ? '' : '0';
  }
  addEventListener('resize', () => place());
}
