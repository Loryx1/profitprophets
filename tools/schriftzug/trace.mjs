// Schreibweg aus einer Schreibschrift gewinnen:
// Wort setzen (opentype.js) → im Browser rastern → auf eine Mittellinie ausdünnen (Zhang-Suen)
// → Graph aus Linienstücken → Stiftweg von links nach rechts (an Kreuzungen geradeaus)
// → geglättete Züge mit Strichbreite. Ausgabe: <name>.json und Vorschau <name>.svg
//
// node trace.mjs <fontsource-name> <Wort> [Ausgabename]
import fs from 'node:fs';
import opentype from 'opentype.js';
import { chromium } from 'playwright-core';

const [fontName = 'great-vibes', word = 'Willkommen', outName = `trace-${fontName}`] = process.argv.slice(2);
const file = `node_modules/@fontsource/${fontName}/files/${fontName}-latin-400-normal.woff`;
const font = opentype.parse(Uint8Array.from(fs.readFileSync(file)).buffer);
const path = font.getPath(word, 0, 0, font.unitsPerEm, { kerning: true });
const fill = path.toPathData(2);
const bb = path.getBoundingBox();

const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage();
const res = await p.evaluate(
  ({ fill, bb }) => {
    const S = 0.6; // Pixel je Schrift-Einheit
    const pad = 12;
    const W = Math.ceil((bb.x2 - bb.x1) * S) + pad * 2;
    const H = Math.ceil((bb.y2 - bb.y1) * S) + pad * 2;
    const cv = new OffscreenCanvas(W, H);
    const cx = cv.getContext('2d');
    cx.setTransform(S, 0, 0, S, pad - bb.x1 * S, pad - bb.y1 * S);
    cx.fill(new Path2D(fill));
    const img = cx.getImageData(0, 0, W, H).data;
    const N = W * H;
    const on = new Uint8Array(N);
    for (let i = 0; i < N; i++) on[i] = img[i * 4 + 3] > 110 ? 1 : 0;
    const toUnit = (x, y) => [(x - pad) / S + bb.x1, (y - pad) / S + bb.y1];

    // Abstand zum Rand (Chamfer 3-4), für die Strichbreite
    const dist = new Float32Array(N);
    for (let i = 0; i < N; i++) dist[i] = on[i] ? 1e9 : 0;
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (!on[i]) continue;
        dist[i] = Math.min(dist[i], dist[i - 1] + 3, dist[i - W] + 3, dist[i - W - 1] + 4, dist[i - W + 1] + 4);
      }
    for (let y = H - 2; y > 0; y--)
      for (let x = W - 2; x > 0; x--) {
        const i = y * W + x;
        if (!on[i]) continue;
        dist[i] = Math.min(dist[i], dist[i + 1] + 3, dist[i + W] + 3, dist[i + W + 1] + 4, dist[i + W - 1] + 4);
      }
    for (let i = 0; i < N; i++) dist[i] /= 3;

    // Zhang-Suen-Ausdünnung
    const sk = on.slice();
    const nb = (i) => [sk[i - W], sk[i - W + 1], sk[i + 1], sk[i + W + 1], sk[i + W], sk[i + W - 1], sk[i - 1], sk[i - W - 1]];
    let changed = true;
    while (changed) {
      changed = false;
      for (const step of [0, 1]) {
        const del = [];
        for (let y = 1; y < H - 1; y++)
          for (let x = 1; x < W - 1; x++) {
            const i = y * W + x;
            if (!sk[i]) continue;
            const n = nb(i);
            const B = n.reduce((a, v) => a + v, 0);
            if (B < 2 || B > 6) continue;
            let A = 0;
            for (let k = 0; k < 8; k++) if (!n[k] && n[(k + 1) % 8]) A++;
            if (A !== 1) continue;
            if (step === 0 ? n[0] * n[2] * n[4] || n[2] * n[4] * n[6] : n[0] * n[2] * n[6] || n[0] * n[4] * n[6]) continue;
            del.push(i);
          }
        for (const i of del) sk[i] = 0;
        if (del.length) changed = true;
      }
    }
    // Treppen ausdünnen: Pixel entfernen, deren Wegfall nichts trennt (macht echte 8er-Linien)
    for (let pass = 0; pass < 2; pass++)
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          if (!sk[i]) continue;
          const n = nb(i);
          // Ecke einer Treppe: zwei orthogonale Nachbarn, die sich diagonal berühren
          if ((n[0] && n[2] && !n[4] && !n[6] && !n[5]) || (n[2] && n[4] && !n[0] && !n[6] && !n[7]) || (n[4] && n[6] && !n[0] && !n[2] && !n[1]) || (n[6] && n[0] && !n[2] && !n[4] && !n[3])) {
            if (n.reduce((a, v) => a + v, 0) === 2) sk[i] = 0;
          }
        }

    const OFF = [-W, -W + 1, 1, W + 1, W, W - 1, -1, -W - 1];
    const nbrs = (i) => OFF.map((o) => i + o).filter((j) => sk[j]);
    const deg = new Uint8Array(N);
    const px = [];
    for (let i = 0; i < N; i++) if (sk[i]) (deg[i] = nbrs(i).length), px.push(i);

    // Knoten: Enden (1 Nachbar) und Kreuzungen (≥ 3), benachbarte Kreuzungspixel zu einem Knoten
    const node = new Int32Array(N).fill(-1);
    const nodes = [];
    for (const i of px) {
      if (node[i] >= 0 || deg[i] === 2) continue;
      const id = nodes.length;
      const members = [i];
      node[i] = id;
      if (deg[i] >= 3) {
        for (let k = 0; k < members.length; k++)
          for (const j of nbrs(members[k])) if (deg[j] >= 3 && node[j] < 0) (node[j] = id), members.push(j);
      }
      const mx = members.reduce((a, m) => a + (m % W), 0) / members.length;
      const my = members.reduce((a, m) => a + Math.floor(m / W), 0) / members.length;
      nodes.push({ id, members, x: mx, y: my, end: deg[i] === 1 });
    }
    // reine Ringe ohne Knoten
    const seen = new Uint8Array(N);
    const edges = [];
    function walk(startNode, first) {
      const pts = [startNode.members[0] === first ? first : null, first].filter((v) => v !== null);
      let prev = pts.length > 1 ? pts[0] : -1;
      let cur = first;
      if (node[cur] >= 0 && node[cur] !== startNode.id) return { pts: [nodes[startNode.id].members[0], cur], to: node[cur] };
      while (true) {
        seen[cur] = 1;
        const nx = nbrs(cur).filter((j) => j !== prev && !pts.includes(j));
        const toNode = nx.find((j) => node[j] >= 0 && (node[j] !== startNode.id || pts.length > 3));
        if (toNode !== undefined) {
          pts.push(toNode);
          return { pts, to: node[toNode] };
        }
        const nxt = nx.find((j) => !seen[j] && node[j] < 0);
        if (nxt === undefined) return { pts, to: -1 };
        prev = cur;
        cur = nxt;
        pts.push(cur);
      }
    }
    for (const n of nodes)
      for (const m of n.members)
        for (const j of nbrs(m)) {
          if (node[j] === n.id) continue;
          if (node[j] >= 0) {
            // direkt benachbarte Knoten
            if (n.id < node[j] && !edges.some((e) => (e.a === n.id && e.b === node[j]) || (e.b === n.id && e.a === node[j])))
              edges.push({ a: n.id, b: node[j], pts: [m, j] });
            continue;
          }
          if (seen[j]) continue;
          const r = walk(n, j);
          edges.push({ a: n.id, b: r.to < 0 ? n.id : r.to, pts: [m, ...r.pts] });
        }
    for (const i of px)
      if (!seen[i] && node[i] < 0) {
        const id = nodes.length;
        node[i] = id;
        nodes.push({ id, members: [i], x: i % W, y: Math.floor(i / W), end: false });
        const r = walk(nodes[id], nbrs(i)[0]);
        edges.push({ a: id, b: id, pts: [i, ...r.pts] });
      }

    // Ausläufer kürzen: kurze Enden an Kreuzungen sind Artefakte der Ausdünnung
    const degOf = (id) => edges.filter((e) => !e.dead && (e.a === id || e.b === id)).reduce((a, e) => a + (e.a === e.b ? 2 : 1), 0);
    for (let round = 0; round < 4; round++) {
      for (const e of edges) {
        if (e.dead) continue;
        const ea = nodes[e.a].end, eb = nodes[e.b].end;
        if (ea === eb) continue;
        const j = ea ? e.b : e.a;
        const jm = nodes[j].members[0];
        if (e.pts.length < Math.max(6, dist[jm] * 1.6) && degOf(j) >= 3) e.dead = true;
      }
      // Knoten mit nur zwei Kanten zusammenführen
      for (const n of nodes) {
        const es = edges.filter((e) => !e.dead && (e.a === n.id || e.b === n.id));
        if (es.length !== 2 || es[0] === es[1] || es.some((e) => e.a === e.b)) continue;
        const [e1, e2] = es;
        const p1 = e1.b === n.id ? e1.pts : e1.pts.slice().reverse();
        const p2 = e2.a === n.id ? e2.pts : e2.pts.slice().reverse();
        const a = e1.b === n.id ? e1.a : e1.b;
        const c = e2.a === n.id ? e2.b : e2.a;
        e1.dead = e2.dead = true;
        edges.push({ a, b: c, pts: p1.concat(p2.slice(1)) });
      }
    }
    const live = edges.filter((e) => !e.dead && e.pts.length > 1);
    const xy = (i) => [i % W, Math.floor(i / W)];
    const dirAt = (pts, fromStart) => {
      const k = Math.min(pts.length - 1, 14);
      const [a, b] = fromStart ? [xy(pts[0]), xy(pts[k])] : [xy(pts[pts.length - 1 - k]), xy(pts[pts.length - 1])];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };

    // Stiftweg: links beginnen, an Knoten die Kante mit der kleinsten Richtungsänderung
    const used = new Set();
    const runs = [];
    let pen = null;
    // winzige Kanten (Reste der Ausdünnung) nicht als eigene Züge zeichnen
    for (const e of live) if (e.pts.length < 5 && !(nodes[e.a].end && nodes[e.b].end)) used.add(e);
    while (live.some((e) => !used.has(e))) {
      const free = live.filter((e) => !used.has(e));
      // Start: erster Zug ganz links (Strichanfang bevorzugt), danach das nächste freie Ende beim Stift
      let best = null;
      for (const e of free)
        for (const side of [0, 1]) {
          const n = nodes[side ? e.b : e.a];
          const score = pen ? Math.hypot(n.x - pen[0], (n.y - pen[1]) * 1.5) + Math.max(0, pen[0] - n.x) * 2 - (n.end ? 15 : 0) : n.x - (n.end ? 40 : 0);
          if (!best || score < best.score) best = { e, side, score };
        }
      const e = best.e;
      const pts = best.side ? e.pts.slice().reverse() : e.pts.slice();
      let at = best.side ? e.a : e.b;
      let run = [...pts];
      used.add(e);
      // Spitzen (Kante endet frei): hin zur Spitze, dann ohne Zeit zurück zur Abzweigung und weiter
      const isSpur = (f, from) => nodes[f.a === from ? f.b : f.a].end;
      let din = dirAt(run, false);
      while (true) {
        const cand = [];
        for (const f of live) {
          if (used.has(f) || (f.a !== at && f.b !== at)) continue;
          const fwd = f.a === at;
          const fp = fwd ? f.pts : f.pts.slice().reverse();
          const d = dirAt(fp, true);
          cand.push({ f, fp, turn: 1 - (din[0] * d[0] + din[1] * d[1]), next: fwd ? f.b : f.a, spur: isSpur(f, at) });
        }
        if (!cand.length) break;
        cand.sort((p, q) => p.turn - q.turn);
        const cont = cand.filter((c) => !c.spur);
        const spurs = cand.filter((c) => c.spur && c.turn < 1.2);
        if (cont.length && spurs.length) {
          // Spitze zeichnen, Zug endet dort; neuer Zug beginnt an der Abzweigung
          const sp = spurs[0];
          used.add(sp.f);
          run.push(...sp.fp.slice(1));
          runs.push(run);
          const back = dirAt(sp.fp, true);
          din = [-back[0], -back[1]];
          run = [sp.fp[0]];
          continue;
        }
        const pick = cand[0];
        used.add(pick.f);
        run.push(...pick.fp.slice(1));
        at = pick.next;
        din = dirAt(run, false);
      }
      pen = xy(run[run.length - 1]);
      runs.push(run);
    }

    // kurze Reststücke dort einsortieren, wo der Stift sie streift (statt am Ende nachzuliefern)
    const main = [];
    const small = [];
    runs.forEach((r) => (r.length < 5 ? null : r.length < 260 && main.length > 2 ? small : main).push(r));
    for (const r of small) {
      const [sx, sy] = xy(r[0]);
      let bi = 0, bd = Infinity;
      main.forEach((m, k) => {
        for (let q = 0; q < m.length; q += 3) {
          const [x, y] = xy(m[q]);
          const d = Math.hypot(x - sx, y - sy);
          if (d < bd) (bd = d), (bi = k);
        }
      });
      main.splice(bi + 1, 0, r);
    }

    // Züge glätten und in Schrift-Einheiten umrechnen; Breite je Punkt aus dem Randabstand
    return main.map((r) => {
      let pts = r.map(xy);
      const w = r.map((i) => dist[i]);
      for (let it = 0; it < 4; it++)
        pts = pts.map((q, i) => {
          if (i === 0 || i === pts.length - 1) return q;
          const a = pts[Math.max(0, i - 2)], c = pts[Math.min(pts.length - 1, i + 2)], b0 = pts[i - 1], b1 = pts[i + 1];
          return [(a[0] + b0[0] + q[0] * 2 + b1[0] + c[0]) / 6, (a[1] + b0[1] + q[1] * 2 + b1[1] + c[1]) / 6];
        });
      // alle ~3 Pixel ein Punkt, Breite = größter Randabstand seit dem letzten Punkt
      const out = [{ q: pts[0], w: w[0] }];
      let wm = 0;
      pts.forEach((q, i) => {
        wm = Math.max(wm, w[i]);
        const last = out[out.length - 1].q;
        if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= 3 || i === pts.length - 1) out.push({ q, w: wm }), (wm = 0);
      });
      return out.map(({ q, w }) => [...toUnit(q[0], q[1]).map((v) => Math.round(v * 10) / 10), Math.round((w * 2) / S)]);
    });
  },
  { fill, bb },
);
await b.close();

fs.writeFileSync(`${outName}.json`, JSON.stringify({ font: fontName, word, fill, box: [bb.x1, bb.y1, bb.x2, bb.y2], runs: res }));
const lines = res
  .map((r, i) => {
    const d = 'M' + r.map((q) => q[0] + ' ' + q[1]).join(' L');
    const [sx, sy] = r[0];
    return `<path d="${d}" stroke="hsl(${(i * 67) % 360} 85% 42%)"/><circle cx="${sx}" cy="${sy}" r="14" fill="red"/><text x="${sx + 12}" y="${sy - 12}" font-size="60" fill="red">${i}</text>`;
  })
  .join('');
fs.writeFileSync(
  `${outName}.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.x1 - 60} ${bb.y1 - 60} ${bb.x2 - bb.x1 + 120} ${bb.y2 - bb.y1 + 120}" width="1600"><rect x="-9999" y="-9999" width="99999" height="99999" fill="#fff"/><path d="${fill}" fill="#c9b48c" opacity="0.5"/><g fill="none" stroke-width="5">${lines}</g></svg>`,
);
console.log('runs', res.length, res.map((r) => `${r.length}/${Math.max(...r.map((q) => q[2]))}`).join(' '));
