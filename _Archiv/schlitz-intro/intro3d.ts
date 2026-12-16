// Intro in Echtzeit-3D. Choreografie (ms):
//   Lead     Schwein   0–650 erscheint, 650–1850 Spannung (Wackeln, Hüpfen, Wachsen),
//                      Goldrisse wandern ab 1050 in Schüben vom Schlitz aus über die Glasur
//   Lead     Bruch     1850 Scherben mit Goldkanten fliegen, Münzen platzen heraus
//   Support  Seite     ab 1900 blendet der Schleier aus, der Hero wird bedienbar
//   Carry    1 Münze   fliegt aus dem Schwein an ihren Platz im Hero (Münzen-Reise übernimmt)
//   Deko     Schatten  blendet mit dem Bruch aus
import * as THREE from 'three';
import type { Stage } from './stage';
import { createPig } from './pig';
import { createCoinKit } from './coin';
import { contactShadowTexture } from './studio';

const APPEAR = 650;
const BREAK = 1850;
const MAX_AFTER = 2600;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export type IntroHooks = { reveal: () => void; done: () => void };

export function playIntro(stage: Stage, hooks: IntroHooks) {
  let cancelled = false;
  const controller = { skip: () => { cancelled = true; hooks.reveal(); document.dispatchEvent(new CustomEvent('coin:handoff', { detail: null })); hooks.done(); } };
  // Aufbau in Etappen, damit der Hauptthread nicht blockiert; Shader vorab kompilieren
  const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
  (async () => {
    await nextFrame();
    if (cancelled) return;
    const run = build(stage, hooks);
    await nextFrame();
    if (cancelled) return run.dispose();
    const slow = await Promise.race([
      stage.renderer.compileAsync(stage.scene, stage.camera).then(() => false, () => false),
      new Promise<boolean>((r) => setTimeout(() => r(true), 2500)),
    ]);
    if (slow && !cancelled) {
      run.dispose();
      controller.skip();
      return;
    }
    if (cancelled) return run.dispose();
    controller.skip = run.skip;
    run.start();
  })();
  return controller;
}

function build(stage: Stage, hooks: IntroHooks) {
  const { scene, env, size } = stage;
  const small = size.w < 700;
  const pigLen = Math.min(small ? size.w * 0.62 : size.w * 0.3, 380);
  const unit = pigLen / 2.6;

  const root = new THREE.Group();
  scene.add(root);
  const pig = createPig(env);
  pig.group.scale.setScalar(unit);
  pig.group.position.set(0, -unit * 0.1, 0);
  pig.rig.rotation.set(0.16, -0.62, 0);
  root.add(pig.group);

  const shadowTex = contactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.19;
  pig.group.add(shadow);

  const kit = createCoinKit(env);
  const COUNT = small ? 30 : 54;
  const coins = new THREE.InstancedMesh(kit.geometry, kit.materials, COUNT);
  coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  coins.visible = false;
  coins.frustumCulled = false;
  root.add(coins);

  type C = { p: THREE.Vector3; v: THREE.Vector3; q: THREE.Quaternion; w: THREE.Vector3; r: number; p0: THREE.Vector3; q0: THREE.Quaternion };
  const state: C[] = [];
  const dummy = new THREE.Object3D();
  const tmpQ = new THREE.Quaternion();
  const axis = new THREE.Vector3();

  let shards: ReturnType<typeof pig.shatter> | null = null;
  let t0 = performance.now();
  let broken = false;
  let revealed = false;
  let finished = false;

  stage.canvas.style.opacity = '0';
  // Für das Vorkompilieren alles kurz sichtbar schalten (gerendert wird dabei nichts)
  const hidden: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (!o.visible) {
      hidden.push(o);
      o.visible = true;
    }
  });

  const burst = () => {
    broken = true;
    shards = pig.shatter();
    const center = new THREE.Vector3();
    pig.rig.getWorldPosition(center);
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const up = 0.45 + Math.random() * 0.55;
      const speed = (small ? 620 : 820) + Math.random() * (small ? 680 : 1000);
      const dir = new THREE.Vector3(Math.cos(a) * (1.15 - up * 0.6), up, 0.35 + Math.random() * 0.5).normalize();
      const p0 = center.clone().add(new THREE.Vector3((Math.random() - 0.5) * unit * 1.2, (Math.random() - 0.2) * unit * 0.7, (Math.random() - 0.5) * unit * 0.5));
      const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6));
      state.push({
        p: p0.clone(),
        p0,
        v: dir.multiplyScalar(speed),
        q: q0.clone(),
        q0,
        w: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(7 + Math.random() * 13),
        r: (small ? 12 : 16) + Math.random() * (small ? 6 : 10),
      });
    }
    coins.visible = true;
    shadow.material.opacity = 0;
    // eine Münze fliegt an ihren Platz im Hero (Münzen-Reise übernimmt)
    document.dispatchEvent(new CustomEvent('coin:handoff', { detail: { x: center.x, y: center.y + unit * 0.9 } }));
  };

  const cleanup = () => {
    if (finished) return;
    finished = true;
    remove();
    scene.remove(root);
    pig.dispose();
    shadowTex.dispose();
    shadowMat.dispose();
    coins.dispose();
    hooks.done();
  };

  let remove = () => {};
  // Tauchfahrt: Münze fällt in den Schlitz, Schwein dreht den Schlitz zur Kamera,
  // die Kamera taucht durch den Schlitz in die Seite.
  const slotObj = pig.slot;
  const diveCoin = new THREE.Mesh(kit.geometry, kit.materials);
  diveCoin.visible = false;
  root.add(diveCoin);
  const sw = new THREE.Vector3();
  const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const tick = (_dt: number, now: number) => {
    const t = now - t0;
    const g = pig.group;
    const a = easeOut(clamp01(t / 600));
    const turn = easeInOut(clamp01((t - 600) / 900));
    const dive = clamp01((t - 1450) / 1050);
    const de = dive * dive * dive;
    const center = easeInOut(clamp01((t - 1250) / 700));
    const bump = t > 1300 && t < 1500 ? Math.sin(((t - 1300) / 200) * Math.PI) * 0.035 : 0;
    pig.rig.rotation.set(0.16 + turn * 1.14, -0.62 * (1 - turn), 0);
    pig.rig.scale.setScalar(1 - bump);
    const sc = unit * (0.86 + 0.14 * a) * Math.exp(Math.log(34) * de);
    g.scale.setScalar(sc);
    g.position.set(0, -unit * 0.1 - (1 - a) * 26, 0);
    g.updateMatrixWorld(true);
    slotObj.getWorldPosition(sw);
    g.position.set(g.position.x - sw.x * center, g.position.y - sw.y * center, -sw.z * center);
    shadow.material.opacity = 0.9 * (1 - turn);
    // Münze fällt von oben in den Schlitz
    const cf = clamp01((t - 300) / 1000);
    if (cf > 0 && cf < 1) {
      g.updateMatrixWorld(true);
      slotObj.getWorldPosition(sw);
      diveCoin.visible = true;
      const r = unit * 0.16;
      diveCoin.scale.set(r, r, r);
      diveCoin.position.set(sw.x, sw.y + (1 - cf * cf) * (size.h * 0.55) + r * 0.3, sw.z + 1);
      diveCoin.rotation.set(Math.PI / 2, cf * 9, 0);
    } else diveCoin.visible = false;
    // Wenn der Schlitz groß genug ist: die Seite geht aus demselben Schlitz auf
    if (!revealed && t > 2080) {
      revealed = true;
      const veil = document.querySelector<HTMLElement>('[data-intro]');
      if (veil) {
        veil.style.transition = 'none';
        veil.style.opacity = '0';
      }
      hooks.reveal();
      stage.canvas.style.opacity = '0';
      document.body.animate(
        [
          { clipPath: 'inset(46% 33% 46% 33% round 999px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
        ],
        { duration: 820, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
      );
    }
    if (t > 2950) {
      stage.canvas.getAnimations().forEach((x) => x.cancel());
      stage.canvas.style.opacity = '1';
      cleanup();
    }
  };

  return {
    start() {
      hidden.forEach((o) => (o.visible = false));
      t0 = performance.now();
      stage.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
      remove = stage.add(tick);
    },
    dispose() {
      finished = true;
      scene.remove(root);
      pig.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      coins.dispose();
    },
    skip() {
      if (!revealed) {
        revealed = true;
        hooks.reveal();
      }
      if (!broken) document.dispatchEvent(new CustomEvent('coin:handoff', { detail: null }));
      stage.canvas.getAnimations().forEach((a) => a.cancel());
      cleanup();
    },
  };
}
