import fs from 'node:fs';
const { strokes } = JSON.parse(fs.readFileSync('EMSAllure-Willkommen.json'));
const S = strokes.map((s) => s.pts);
const rev = (a) => a.slice().reverse();
const join = (...xs) => xs.reduce((a, b) => { const e = a.at(-1), s = b[0]; const d = Math.hypot(e[0] - s[0], e[1] - s[1]); return a.concat(d < 12 ? b.slice(1) : b); });
// Reihenfolge des Stifts: W von oben (dort kommt die Linie an), Querstrich des W, i-l-l-k, i-Punkt, k-Bein,
// o geschlossen und oben direkt ins m (die Vorlage hat ein offenes o mit Haken, klein gelesen wie „a“), m-m-e-n
const oLoop = S[9].slice(0, 11).concat([[2565, -300], [2548, -335], [2590, -345], [2690, -335]]);
const runs = [S[1], S[0], join(S[2], S[4], S[5], S[6], S[7]), S[3], S[8], join(oLoop, S[11].slice(2), S[12], S[13], S[14])];
// zentripetaler Catmull-Rom, an spitzen Wenden (> 100°) bleibt die Ecke
function smooth(pts) {
  const parts = [[pts[0]]];
  for (let i = 1; i < pts.length; i++) {
    parts.at(-1).push(pts[i]);
    if (i < pts.length - 1) {
      const a = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], b = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]];
      const cos = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
      if (cos < Math.cos((100 * Math.PI) / 180)) parts.push([pts[i]]);
    }
  }
  let d = `M${pts[0].map((v) => Math.round(v)).join(' ')}`;
  for (const p of parts) {
    if (p.length < 2) continue;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const t = (a, b) => Math.max(Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])), 1e-3);
      const t01 = t(p0, p1), t12 = t(p1, p2), t23 = t(p2, p3);
      const c1 = [0, 1].map((k) => p1[k] + ((p2[k] - p0[k]) / (t01 + t12) - (p1[k] - p0[k]) / t01 * 0 ) * 0); // Platzhalter, unten ersetzt
      // Barry-Goldman-Tangenten
      const m1 = [0, 1].map((k) => t12 * ((p1[k] - p0[k]) / t01 - (p2[k] - p0[k]) / (t01 + t12) + (p2[k] - p1[k]) / t12));
      const m2 = [0, 1].map((k) => t12 * ((p2[k] - p1[k]) / t12 - (p3[k] - p1[k]) / (t12 + t23) + (p3[k] - p2[k]) / t23));
      const first = p0 === p1, last = p3 === p2;
      const a1 = first ? [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3] : [p1[0] + m1[0] / 3, p1[1] + m1[1] / 3];
      const a2 = last ? [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3] : [p2[0] - m2[0] / 3, p2[1] - m2[1] / 3];
      d += ` C${[...a1, ...a2, ...p2].map((v) => Math.round(v)).join(' ')}`;
    }
  }
  return d;
}
const ds = runs.map(smooth);
const first = runs[0], last = runs.at(-1);
const meta = {
  start: first[0], startDir: [first[1][0] - first[0][0], first[1][1] - first[0][1]],
  end: last.at(-1), endDir: [last.at(-1)[0] - last.at(-2)[0], last.at(-1)[1] - last.at(-2)[1]],
};
const all = runs.flat(); const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
meta.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
fs.writeFileSync('willkommen.json', JSON.stringify({ ds, meta }, null, 1));
const [x0, y0, x1, y1] = meta.box;
fs.writeFileSync('preview.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - 60} ${y0 - 60} ${x1 - x0 + 120} ${y1 - y0 + 120}" width="1200"><rect x="-1000" y="-2000" width="9000" height="5000" fill="#f6f1e7"/><g fill="none" stroke="#a8834d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${ds.map((d) => `<path d="${d}"/>`).join('')}</g></svg>`);
console.log(JSON.stringify(meta), ds.map((d) => d.length));
