// trace-<font>.json → src/scripts/hero/willkommen.ts
import fs from 'node:fs';
const [inFile = 'trace-great-vibes.json', outFile] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const r1 = (v) => Math.round(v);
function cr(pts) {
  // Catmull-Rom (zentripetal) → kubische Bézier
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const t = (a, b) => Math.max(Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])), 1e-3);
    const t01 = t(p0, p1), t12 = t(p1, p2), t23 = t(p2, p3);
    const m1 = [0, 1].map((k) => t12 * ((p1[k] - p0[k]) / t01 - (p2[k] - p0[k]) / (t01 + t12) + (p2[k] - p1[k]) / t12));
    const m2 = [0, 1].map((k) => t12 * ((p2[k] - p1[k]) / t12 - (p3[k] - p1[k]) / (t12 + t23) + (p3[k] - p2[k]) / t23));
    const a1 = p0 === p1 ? [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3] : [p1[0] + m1[0] / 3, p1[1] + m1[1] / 3];
    const a2 = p3 === p2 ? [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3] : [p2[0] - m2[0] / 3, p2[1] - m2[1] / 3];
    d += `C${[...a1, ...a2, ...p2].map(r1).join(' ')}`;
  }
  return d;
}
// kurze Züge nur behalten, wenn sie breit sind (i-Punkt), sonst sind es Reste der Ausdünnung
const keep = (r) => r.length >= 4 || Math.max(...r.map((q) => q[2])) >= 40;
const runs = T.runs.filter(keep).map((r) => {
  // jeden 2. Punkt behalten (Kurve bleibt glatt), Abschnitte zu je ~16 Punkten mit eigener Breite
  const pts = r.filter((_, i) => i % 2 === 0 || i === r.length - 1);
  const chunks = [];
  // Punkt (i): kurzer waagrechter Strich durch die Mitte, damit die runde Kappe sicher zeichnet
  const span = Math.hypot(r.at(-1)[0] - r[0][0], r.at(-1)[1] - r[0][1]);
  if (span < 14) {
    const mx = r.reduce((a, q) => a + q[0], 0) / r.length, my = r.reduce((a, q) => a + q[1], 0) / r.length;
    return [{ d: `M${r1(mx - 8)} ${r1(my)}L${r1(mx + 8)} ${r1(my)}`, w: Math.max(...r.map((q) => q[2])) + 16 }];
  }
  for (let i = 0; i < pts.length - 1; i += 16) {
    const c = pts.slice(i, Math.min(pts.length, i + 17));
    if (c.length < 2) continue;
    chunks.push({ d: cr(c.map((q) => [q[0], q[1]])), w: Math.max(...c.map((q) => q[2])) + 16 });
  }
  return chunks;
});
const first = T.runs.find((r) => r.length >= 10), last = T.runs.filter((r) => r.length >= 10).at(-1);
const dir = (a, b) => [r1(b[0] - a[0]), r1(b[1] - a[1])];
const WORD = {
  fill: T.fill.replace(/-?\d+\.\d+/g, (v) => String(Math.round(+v))),
  box: T.box.map(r1),
  runs,
  start: first[0].slice(0, 2),
  startDir: dir(first[0], first[Math.min(4, first.length - 1)]),
  end: last.at(-1).slice(0, 2),
  endDir: dir(last[Math.max(0, last.length - 5)], last.at(-1)),
};
const src = `// Schriftzug „${T.word}“ für die Goldlinie im Hero. Koordinaten in Schrift-Einheiten (1000 je Geviert, y nach unten).
// Schrift: Great Vibes (Robert Leuschke, TypeSETit), SIL Open Font License 1.1, https://openfontlicense.org
// fill: Umriss des Worts. runs: Stiftzüge in Schreibreihenfolge, je Zug Abschnitte mit Breite w,
// die als Maske den Umriss freilegen. Zwischen den Zügen hebt der Stift ab.
// Erzeugt mit tools/schriftzug/ (siehe README dort), nicht von Hand ändern.
export const WORD = ${JSON.stringify(WORD)} as const;
`;
fs.writeFileSync(outFile, src);
console.log('runs', runs.length, 'chunks', runs.reduce((a, r) => a + r.length, 0), 'bytes', src.length, WORD.start, WORD.startDir, WORD.end, WORD.endDir, WORD.box);
