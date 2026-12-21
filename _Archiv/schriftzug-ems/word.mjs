import fs from 'node:fs';
const [font = 'EMSAllure', word = 'Willkommen'] = process.argv.slice(2);
const svg = fs.readFileSync(`node_modules/hersheytext/svg_fonts/${font}.svg`, 'utf8');
const glyphs = {};
for (const m of svg.matchAll(/<glyph unicode="([^"]+)"[^>]*?horiz-adv-x="([\d.]+)"(?:[^>]*?d="([^"]*)")?/g)) glyphs[m[1]] = { adv: +m[2], d: m[3] || '' };
let x = 0; const strokes = [];
for (const ch of word) {
  const g = glyphs[ch];
  for (const sub of g.d.split('M').map((s) => s.trim()).filter(Boolean)) {
    const nums = sub.replace(/L/g, ' ').trim().split(/\s+/).map(Number);
    const pts = [];
    for (let i = 0; i < nums.length; i += 2) pts.push([+(x + nums[i]).toFixed(1), +(-nums[i + 1]).toFixed(1)]);
    strokes.push({ ch, pts });
  }
  x += g.adv;
}
fs.writeFileSync(`${font}-${word}.json`, JSON.stringify({ width: x, strokes }));
const all = strokes.flatMap((s) => s.pts);
const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
const pad = 40;
const paths = strokes.map((s, i) => `<path d="M${s.pts.map((p) => p.join(' ')).join(' L')}" stroke="hsl(${i * 37} 70% 40%)"/><circle cx="${s.pts[0][0]}" cy="${s.pts[0][1]}" r="8" fill="red"/>`).join('');
fs.writeFileSync(`${font}-${word}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - pad} ${y0 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}" width="1200"><rect x="${x0 - pad}" y="${y0 - pad}" width="100%" height="100%" fill="#fff"/><g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`);
console.log(font, 'strokes', strokes.length, strokes.map((s) => s.ch + s.pts.length).join(' '), 'bbox', x0, x1, y0, y1);
