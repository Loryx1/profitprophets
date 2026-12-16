// Lackiertes Keramik-Sparschwein aus Geometrie.
// Der Körper ist vorab in Scherben zerlegt (Voronoi auf der Kugel). Solange das
// Schwein ganz ist, zeigt ein Shader die Grenzen dieser Scherben als Goldrisse,
// die vom Münzschlitz aus über die Glasur wandern. Beim Bruch werden die
// Scherben sichtbar: außen Lack, innen rohe Keramik, Bruchkanten aus Gold.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const S = new THREE.Vector3(1.28, 0.98, 1.02); // Ellipsoid des Körpers
const SHELL = 0.91; // Innenfläche der Scherben (Wandstärke 10 %)
const SEED_COUNT = 22;

// Deterministischer Zufall, damit Risse bei jedem Besuch gleich aussehen
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Gleiche Verwacklung wie im Shader: macht die Risse organisch. */
function jitter(d: THREE.Vector3, out: THREE.Vector3) {
  return out.copy(d).normalize();
}

function makeSeeds() {
  const r = rng(7);
  const seeds: THREE.Vector3[] = [
    // zwei Saaten links und rechts vom Schlitz: der erste Riss läuft quer durch ihn
    new THREE.Vector3(-0.32, 0.95, 0.05).normalize(),
    new THREE.Vector3(0.32, 0.95, -0.05).normalize(),
  ];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const rest = SEED_COUNT - 2;
  for (let i = 0; i < rest; i++) {
    const y = 0.72 - ((i + 0.5) / rest) * 1.66;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i + r() * 0.6;
    seeds.push(new THREE.Vector3(Math.cos(th) * rad, y + (r() - 0.5) * 0.15, Math.sin(th) * rad).normalize());
  }
  return seeds;
}

function nearestSeed(seeds: THREE.Vector3[], d: THREE.Vector3) {
  let best = 0, bestDot = -2;
  for (let i = 0; i < seeds.length; i++) {
    const dd = seeds[i].dot(d);
    if (dd > bestDot) { bestDot = dd; best = i; }
  }
  return best;
}

export type Shard = {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
};

export type Pig = {
  group: THREE.Group;
  /** Kippt/wackelt das ganze Schwein (Spannung). */
  rig: THREE.Group;
  /** Goldrahmen des Münzschlitzes */
  slot: THREE.Object3D;
  setCrack: (progress: number) => void;
  /** Tauscht den ganzen Körper gegen Scherben und gibt deren Startzustand zurück. */
  shatter: () => Shard[];
  dispose: () => void;
};

export function createPig(env: THREE.Texture): Pig {
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  const lacquerParams = {
    color: new THREE.Color('#6d1528'),
    roughness: 0.34,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    envMap: env,
    envMapIntensity: 1.15,
  };
  const lacquer = track(new THREE.MeshPhysicalMaterial(lacquerParams));
  const inner = track(new THREE.MeshStandardMaterial({ color: '#cdb59a', roughness: 0.92, envMap: env, envMapIntensity: 0.9 }));
  const goldEdge = track(new THREE.MeshStandardMaterial({ color: '#d4ab61', metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1.3 }));
  const dark = track(new THREE.MeshPhysicalMaterial({ color: '#16050a', roughness: 0.4, clearcoat: 0.6, envMap: env }));
  const goldTrim = track(new THREE.MeshStandardMaterial({ color: '#d4ab61', metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: 1.4 }));

  const seeds = makeSeeds();
  const slotDir = new THREE.Vector3(0, 1, 0);

  // ---------- Körper mit Riss-Shader ----------
  const crackUniforms = {
    uProgress: { value: 0 },
    uSeeds: { value: seeds },
    uSlot: { value: slotDir },
    uGold: { value: new THREE.Color('#e0b86c') },
  };
  const crackMat = track(new THREE.MeshPhysicalMaterial(lacquerParams));
  crackMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, crackUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aDir;\nvarying vec3 vDir;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDir = aDir;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDir;
        uniform float uProgress;
        uniform vec3 uSeeds[${SEED_COUNT}];
        uniform vec3 uSlot;
        uniform vec3 uGold;
        float crackMask() {
          vec3 d = normalize(vDir);
          vec3 j = normalize(d + 0.012 * vec3(sin(d.y * 23.0 + d.z * 7.0), sin(d.z * 19.0 + d.x * 11.0), sin(d.x * 21.0 + d.y * 5.0)));
          float b1 = -2.0, b2 = -2.0;
          for (int i = 0; i < ${SEED_COUNT}; i++) {
            float t = dot(j, uSeeds[i]);
            if (t > b1) { b2 = b1; b1 = t; } else if (t > b2) { b2 = t; }
          }
          float e = b1 - b2;
          float aa = fwidth(e) * 1.2;
          float line = 1.0 - smoothstep(0.005 - aa, 0.005 + aa, e);
          float arrival = acos(clamp(dot(d, uSlot), -1.0, 1.0));
          float reveal = smoothstep(uProgress, uProgress - 0.12, arrival);
          return line * reveal;
        }`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        float crack = crackMask();
        diffuseColor.rgb = mix(diffuseColor.rgb, uGold, crack);
        metalnessFactor = mix(metalnessFactor, 1.0, crack);
        roughnessFactor = mix(roughnessFactor, 0.25, crack);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGold * crackMask() * 0.18;`,
      );
  };

  const raw = new THREE.SphereGeometry(1, 128, 96);
  raw.deleteAttribute('uv');
  raw.deleteAttribute('normal');
  const sphere = track(mergeVertices(raw, 1e-5));
  raw.dispose();
  const unitPos = sphere.getAttribute('position') as THREE.BufferAttribute;
  const index = sphere.getIndex()!;
  const vCount = unitPos.count;

  // Flächen den Scherben zuordnen, dann Randpunkte exakt auf die Grenzlinie
  // zwischen zwei Scherben legen (Großkreis): glatte statt treppiger Bruchkanten.
  const faceCount = index.count / 3;
  const faceShard = new Int16Array(faceCount);
  {
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let f = 0; f < faceCount; f++) {
      a.fromBufferAttribute(unitPos, index.getX(f * 3));
      b.fromBufferAttribute(unitPos, index.getX(f * 3 + 1));
      c.fromBufferAttribute(unitPos, index.getX(f * 3 + 2));
      faceShard[f] = nearestSeed(seeds, a.add(b).add(c).normalize());
    }
    const owners: Set<number>[] = Array.from({ length: vCount }, () => new Set());
    for (let f = 0; f < faceCount; f++) for (let k = 0; k < 3; k++) owners[index.getX(f * 3 + k)].add(faceShard[f]);
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < vCount; i++) {
      const own = [...owners[i]];
      if (own.length < 2) continue;
      p.fromBufferAttribute(unitPos, i);
      // die beiden Scherben mit dem höchsten Skalarprodukt bestimmen die Grenze
      own.sort((x, y) => seeds[y].dot(p) - seeds[x].dot(p));
      n.subVectors(seeds[own[0]], seeds[own[1]]).normalize();
      p.addScaledVector(n, -p.dot(n));
      if (own.length > 2) {
        const n2 = new THREE.Vector3().subVectors(seeds[own[0]], seeds[own[2]]).normalize();
        const dir = new THREE.Vector3().crossVectors(n, n2).normalize();
        if (dir.dot(p) < 0) dir.negate();
        p.copy(dir);
      }
      p.normalize();
      unitPos.setXYZ(i, p.x, p.y, p.z);
    }
  }

  const bodyGeo = track(new THREE.BufferGeometry());
  {
    const pos = new Float32Array(vCount * 3);
    const nor = new Float32Array(vCount * 3);
    const dir = new Float32Array(vCount * 3);
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < vCount; i++) {
      p.fromBufferAttribute(unitPos, i);
      dir.set([p.x, p.y, p.z], i * 3);
      pos.set([p.x * S.x, p.y * S.y, p.z * S.z], i * 3);
      n.set(p.x / S.x, p.y / S.y, p.z / S.z).normalize();
      nor.set([n.x, n.y, n.z], i * 3);
    }
    bodyGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    bodyGeo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    bodyGeo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    bodyGeo.setIndex(index);
  }

  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  const body = new THREE.Mesh(bodyGeo, crackMat);
  rig.add(body);

  // ---------- Anbauteile ----------
  type Part = { mesh: THREE.Object3D; anchor: THREE.Vector3 };
  const parts: Part[] = [];
  const addPart = (mesh: THREE.Object3D, anchor?: THREE.Vector3) => {
    rig.add(mesh);
    parts.push({ mesh, anchor: anchor ?? mesh.position.clone() });
    return mesh;
  };

  // Rüssel (gedrechselte Scheibe, zeigt nach +x)
  const snoutGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.31, 0.0), new THREE.Vector2(0.355, 0.05),
        new THREE.Vector2(0.365, 0.15), new THREE.Vector2(0.345, 0.24), new THREE.Vector2(0.29, 0.285),
        new THREE.Vector2(0.14, 0.3), new THREE.Vector2(0.0, 0.302),
      ],
      48,
    ),
  );
  snoutGeo.rotateZ(-Math.PI / 2);
  const snout = new THREE.Mesh(snoutGeo, lacquer);
  snout.position.set(1.08, -0.05, 0);
  snout.scale.set(1, 0.9, 1);
  addPart(snout, new THREE.Vector3(1.2, -0.06, 0));
  const nostrilGeo = track(new THREE.SphereGeometry(1, 20, 14));
  for (const z of [-0.1, 0.1]) {
    const n = new THREE.Mesh(nostrilGeo, dark);
    n.scale.set(0.035, 0.08, 0.05);
    n.position.set(1.375, -0.06, z * 1.1);
    addPart(n, new THREE.Vector3(1.2, -0.06, 0));
  }

  // Ohren
  // Ohren: weiche, nach vorn geklappte Lappen (gerundetes Dreieck, extrudiert)
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.2, 0);
  earShape.quadraticCurveTo(-0.2, 0.2, -0.05, 0.34);
  earShape.quadraticCurveTo(0.02, 0.4, 0.07, 0.33);
  earShape.quadraticCurveTo(0.2, 0.16, 0.2, 0);
  earShape.quadraticCurveTo(0, -0.05, -0.2, 0);
  const earGeo = track(new THREE.ExtrudeGeometry(earShape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 6, curveSegments: 16 }));
  earGeo.translate(0, 0, -0.015);
  for (const z of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, lacquer);
    ear.position.set(0.66, 0.8, 0.42 * z);
    ear.rotation.set(0, z > 0 ? -0.35 : 0.35, 0);
    ear.rotateX(z * -0.25);
    ear.rotateZ(-0.75);
    addPart(ear);
  }

  // Beine
  const legGeo = track(new THREE.CapsuleGeometry(0.19, 0.14, 8, 28));
  for (const x of [-0.6, 0.58]) {
    for (const z of [-0.44, 0.44]) {
      const leg = new THREE.Mesh(legGeo, lacquer);
      leg.position.set(x, -0.86, z);
      addPart(leg, new THREE.Vector3(x, -0.75, z));
    }
  }

  // Ringelschwanz
  const tailGeo = track(new THREE.TorusGeometry(0.1, 0.03, 12, 40, Math.PI * 1.6));
  const tail = new THREE.Mesh(tailGeo, lacquer);
  tail.position.set(-1.33, 0.18, 0);
  tail.rotation.set(0, Math.PI / 2, 0.6);
  addPart(tail, new THREE.Vector3(-1.25, 0.15, 0));

  // Augen: ruhig geschlossene Lidbögen, liegen auf der Oberfläche
  const lidGeo = track(new THREE.TorusGeometry(0.055, 0.011, 8, 24, Math.PI));
  for (const z of [-1, 1]) {
    const dirN = new THREE.Vector3(0.62, 0.42, 0.62 * z).normalize();
    const p = new THREE.Vector3(dirN.x * S.x, dirN.y * S.y, dirN.z * S.z);
    const nrm = new THREE.Vector3(dirN.x / S.x, dirN.y / S.y, dirN.z / S.z).normalize();
    const lid = new THREE.Mesh(lidGeo, dark);
    lid.position.copy(p).addScaledVector(nrm, 0.004);
    lid.lookAt(lid.position.clone().add(nrm));
    lid.rotateZ(Math.PI);
    addPart(lid);
  }

  // Münzschlitz mit Goldrahmen
  const outer = new THREE.Shape();
  const rr = (s: THREE.Shape | THREE.Path, w: number, h: number, r: number) => {
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  };
  rr(outer, 0.56, 0.15, 0.07);
  const hole = new THREE.Path();
  rr(hole, 0.46, 0.06, 0.03);
  outer.holes.push(hole);
  const frameGeo = track(new THREE.ExtrudeGeometry(outer, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 12 }));
  frameGeo.rotateX(-Math.PI / 2);
  const frame = new THREE.Mesh(frameGeo, goldTrim);
  frame.position.set(0, S.y - 0.025, 0);
  addPart(frame, new THREE.Vector3(0, 1, 0));
  const slotGeo = track(new THREE.BoxGeometry(0.46, 0.05, 0.06));
  const slot = new THREE.Mesh(slotGeo, dark);
  slot.position.set(0, S.y - 0.005, 0);
  addPart(slot, new THREE.Vector3(0, 1, 0));

  // ---------- Scherben vorbereiten ----------
  const jd = new THREE.Vector3();
  // Kanten → angrenzende Flächen, um Bruchkanten zu finden
  const edgeFaces = new Map<string, number[]>();
  const ek = (i: number, j: number) => (i < j ? `${i}_${j}` : `${j}_${i}`);
  for (let f = 0; f < faceCount; f++) {
    const ids = [index.getX(f * 3), index.getX(f * 3 + 1), index.getX(f * 3 + 2)];
    for (let k = 0; k < 3; k++) {
      const key = ek(ids[k], ids[(k + 1) % 3]);
      const list = edgeFaces.get(key);
      if (list) list.push(f); else edgeFaces.set(key, [f]);
    }
  }

  const outerPos = (i: number, out: THREE.Vector3) => out.fromBufferAttribute(unitPos, i).multiply(S);
  const innerPos = (i: number, out: THREE.Vector3) => out.fromBufferAttribute(unitPos, i).multiply(S).multiplyScalar(SHELL);
  const outerNrm = (i: number, out: THREE.Vector3) => {
    out.fromBufferAttribute(unitPos, i);
    return out.set(out.x / S.x, out.y / S.y, out.z / S.z).normalize();
  };

  type Build = { pos: number[]; nor: number[]; groups: [number, number, number][] };
  const builds: Build[] = Array.from({ length: SEED_COUNT }, () => ({ pos: [], nor: [], groups: [] }));
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3(), na = new THREE.Vector3(), nb = new THREE.Vector3(), nc = new THREE.Vector3();
  // 1) Außenflächen
  for (let f = 0; f < faceCount; f++) {
    const B = builds[faceShard[f]];
    const ids = [index.getX(f * 3), index.getX(f * 3 + 1), index.getX(f * 3 + 2)];
    outerPos(ids[0], pa); outerPos(ids[1], pb); outerPos(ids[2], pc);
    outerNrm(ids[0], na); outerNrm(ids[1], nb); outerNrm(ids[2], nc);
    B.pos.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z, pc.x, pc.y, pc.z);
    B.nor.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
  }
  builds.forEach((B) => B.groups.push([0, B.pos.length / 3, 0]));
  // 2) Innenflächen (umgekehrte Reihenfolge, Normalen nach innen)
  const startInner = builds.map((B) => B.pos.length / 3);
  for (let f = 0; f < faceCount; f++) {
    const B = builds[faceShard[f]];
    const ids = [index.getX(f * 3), index.getX(f * 3 + 1), index.getX(f * 3 + 2)];
    innerPos(ids[0], pa); innerPos(ids[2], pb); innerPos(ids[1], pc);
    outerNrm(ids[0], na).negate(); outerNrm(ids[2], nb).negate(); outerNrm(ids[1], nc).negate();
    B.pos.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z, pc.x, pc.y, pc.z);
    B.nor.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
  }
  builds.forEach((B, s) => B.groups.push([startInner[s], B.pos.length / 3 - startInner[s], 1]));
  // 3) Bruchkanten (Gold): Vierecke zwischen Außen- und Innenkante
  const startWall = builds.map((B) => B.pos.length / 3);
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3(), toward = new THREE.Vector3();
  const ia = new THREE.Vector3(), ib = new THREE.Vector3();
  for (let f = 0; f < faceCount; f++) {
    const s = faceShard[f];
    const ids = [index.getX(f * 3), index.getX(f * 3 + 1), index.getX(f * 3 + 2)];
    for (let k = 0; k < 3; k++) {
      const i0 = ids[k], i1 = ids[(k + 1) % 3], i2 = ids[(k + 2) % 3];
      const list = edgeFaces.get(ek(i0, i1))!;
      const other = list.find((x) => x !== f);
      if (other === undefined || faceShard[other] === s) continue;
      outerPos(i0, pa); outerPos(i1, pb); innerPos(i0, ia); innerPos(i1, ib);
      // Normale der Wand muss vom Scherbeninneren weg zeigen (weg vom dritten Punkt)
      outerPos(i2, pc);
      e1.subVectors(pb, pa); e2.subVectors(ia, pa); fn.crossVectors(e1, e2).normalize();
      toward.subVectors(pc, pa);
      const flip = fn.dot(toward) > 0;
      const quad = flip ? [pa, ib, pb, pa, ia, ib] : [pa, pb, ib, pa, ib, ia];
      if (flip) fn.negate();
      const B = builds[s];
      for (const v of quad) {
        B.pos.push(v.x, v.y, v.z);
        B.nor.push(fn.x, fn.y, fn.z);
      }
    }
  }
  builds.forEach((B, s) => B.groups.push([startWall[s], B.pos.length / 3 - startWall[s], 2]));

  const shardMeshes: THREE.Mesh[] = [];
  const shardMats = [lacquer, inner, goldEdge];
  builds.forEach((B, s) => {
    if (!B.pos.length) return;
    const g = track(new THREE.BufferGeometry());
    const arr = new Float32Array(B.pos);
    // Schwerpunkt als Drehpunkt
    const centroid = new THREE.Vector3();
    const n = arr.length / 3;
    for (let i = 0; i < n; i++) centroid.x += arr[i * 3], centroid.y += arr[i * 3 + 1], centroid.z += arr[i * 3 + 2];
    centroid.divideScalar(n);
    for (let i = 0; i < n; i++) arr[i * 3] -= centroid.x, arr[i * 3 + 1] -= centroid.y, arr[i * 3 + 2] -= centroid.z;
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(B.nor), 3));
    B.groups.forEach(([start, count, mat]) => g.addGroup(start, count, mat));
    const m = new THREE.Mesh(g, shardMats);
    m.position.copy(centroid);
    m.visible = false;
    m.userData.seed = s;
    rig.add(m);
    shardMeshes.push(m);
  });

  return {
    group,
    rig,
    slot: frame,
    setCrack(progress: number) {
      crackUniforms.uProgress.value = progress;
    },
    shatter() {
      body.visible = false;
      const tmp = new THREE.Vector3();
      // Anbauteile hängen sich an die nächste Scherbe
      for (const p of parts) {
        const seed = nearestSeed(seeds, jitter(tmp.set(p.anchor.x / S.x, p.anchor.y / S.y, p.anchor.z / S.z).normalize(), jd));
        const host = shardMeshes.find((m) => m.userData.seed === seed) ?? shardMeshes[0];
        host.attach(p.mesh);
      }
      return shardMeshes.map((m) => {
        m.visible = true;
        const out = m.position.clone().normalize();
        const speed = 3.2 + Math.random() * 2.6;
        return {
          mesh: m,
          origin: m.position.clone(),
          velocity: out.multiplyScalar(speed).add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 2.4 + Math.random() * 2.2, 0.6 + Math.random() * 1.4)),
          spin: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12),
        };
      });
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
