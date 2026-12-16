// Der Weg nach dem Spielbrett: eine Messinglinie läuft in weiten Bögen durch alle
// Abschnitte bis zum Gesprächsangebot und zeichnet sich beim Scrollen.
// Abschnitte setzen ihren Bogenpunkt mit data-flow-anchor="l" oder "r",
// das Ende markiert [data-flow-end]. Ohne Bewegung ist die Linie sofort ganz da.

export function initFlow() {
  const flow = document.querySelector<HTMLElement>('[data-flow]');
  const svg = flow?.querySelector<SVGSVGElement>('[data-flow-line]');
  if (!flow || !svg) return;
  const track = svg.querySelector<SVGPathElement>('.flow__track')!;
  const draw = svg.querySelector<SVGPathElement>('.flow__draw')!;
  const anchors = Array.from(flow.querySelectorAll<HTMLElement>('[data-flow-anchor]'));
  const endEl = flow.querySelector<HTMLElement>('[data-flow-end]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let len = 0;
  let pts: { x: number; y: number }[] = [];

  function build() {
    const fr = flow!.getBoundingClientRect();
    const W = fr.width;
    const H = flow!.offsetHeight;
    svg!.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg!.style.height = `${H}px`;
    const narrow = W < 832;
    const inner = flow!.querySelector<HTMLElement>('.part__inner');
    const cw = inner ? inner.offsetWidth : W * 0.8;
    const margin = Math.max(24, (W - cw) / 2);
    const edge = narrow ? 12 : margin * 0.5;
    const xFor = (side: string) => (side === 'l' ? edge : W - edge);
    // Innerhalb eines Abschnitts läuft die Linie senkrecht am Rand, die Bögen
    // liegen in den Abständen zwischen den Abschnitten (dort steht kein Text).
    pts = [{ x: narrow ? 14 : W / 2, y: 0 }];
    for (const a of anchors) {
      const r = a.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(a).paddingTop) || 96;
      const x = xFor(a.dataset.flowAnchor || 'l');
      const top = r.top - fr.top;
      pts.push({ x, y: top + pad * 0.55 }, { x, y: top + r.height - pad * 0.55 });
    }
    if (endEl) {
      const r = endEl.getBoundingClientRect();
      pts.push({ x: r.left - fr.left + r.width / 2, y: r.top - fr.top + r.height / 2 });
    }
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (Math.abs(a.x - b.x) < 1) {
        d += ` L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        continue;
      }
      const my = (a.y + b.y) / 2;
      d += ` C${a.x.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }
    track.setAttribute('d', d);
    draw.setAttribute('d', d);
    len = draw.getTotalLength();
    draw.style.strokeDasharray = `${len} ${len}`;
    update();
  }

  // Länge, bei der die Linie die Höhe y erreicht (Binärsuche, Linie läuft nur nach unten)
  function lengthAtY(y: number) {
    let lo = 0, hi = len;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (draw.getPointAtLength(mid).y < y) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  let queued = false;
  function update() {
    queued = false;
    if (reduce) {
      draw.style.strokeDashoffset = '0';
      return;
    }
    const top = flow!.getBoundingClientRect().top;
    const y = innerHeight * 0.62 - top; // Spitze der Linie etwas unter der Bildmitte
    const l = y <= 0 ? 0 : y >= flow!.offsetHeight ? len : lengthAtY(y);
    draw.style.strokeDashoffset = String(len - l);
  }
  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(() => build()).observe(flow);
  document.fonts?.ready.then(build);
  build();
}
