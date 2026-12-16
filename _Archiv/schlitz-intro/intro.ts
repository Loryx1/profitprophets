/**
 * Steuerung des Intros: Schleier, Überspringen, Laden der 3D-Szene.
 * Läuft nur, wenn <html> die Klasse `intro-running` trägt (siehe Base.astro).
 * Jede Taste, jeder Klick, jedes Scrollen oder der Button überspringt.
 * Lädt die 3D-Szene nicht innerhalb von 2,5 s, wird das Intro übersprungen.
 */
export function runIntro() {
  const root = document.documentElement;
  if (!root.classList.contains('intro-running')) return;

  const intro = document.querySelector<HTMLElement>('[data-intro]');
  const skipBtn = document.querySelector<HTMLButtonElement>('[data-intro-skip]');
  if (!intro) {
    root.classList.remove('intro-running');
    return;
  }
  intro.classList.add('is-active');
  skipBtn?.classList.add('is-active');
  root.classList.add('stage-front');

  let controller: { skip: () => void } | null = null;
  let revealed = false;
  let finished = false;

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {}
    intro.classList.add('is-leaving');
    intro.style.pointerEvents = 'none';
    if (skipBtn) skipBtn.style.opacity = '0';
    root.classList.remove('intro-running');
    document.dispatchEvent(new CustomEvent('intro:done'));
  };

  const done = () => {
    if (finished) return;
    finished = true;
    reveal();
    intro.classList.add('is-gone');
    skipBtn?.remove();
    root.classList.remove('stage-front');
    removeListeners();
  };

  const skip = () => {
    if (finished) return;
    if (controller) controller.skip();
    else {
      document.dispatchEvent(new CustomEvent('coin:handoff', { detail: null }));
      done();
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    skip();
  };
  const listeners: [EventTarget, string, EventListener][] = [
    [skipBtn ?? intro, 'click', skip],
    [intro, 'click', skip],
    [window, 'keydown', onKey as EventListener],
    [window, 'wheel', skip],
    [window, 'touchstart', skip],
  ];
  listeners.forEach(([t, ev, fn]) => t.addEventListener(ev, fn, { passive: true }));
  const removeListeners = () => listeners.forEach(([t, ev, fn]) => t.removeEventListener(ev, fn));

  const timeout = window.setTimeout(() => !controller && skip(), 2500);

  Promise.all([import('./three/stage'), import('./three/intro3d')])
    .then(([{ getStage }, { playIntro }]) => {
      clearTimeout(timeout);
      if (finished) return;
      const stage = getStage();
      if (!stage) return skip();
      controller = playIntro(stage, { reveal, done });
    })
    .catch(() => skip());
}
