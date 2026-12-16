// Studio-Umgebung für Reflexe auf Gold und Lack: dunkler, warmer Raum mit
// wenigen großen Softboxen. Gold braucht dunkle Flächen, sonst wirkt es gelb.
import * as THREE from 'three';

export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(10, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `varying vec3 vP;
          void main(){
            float h = normalize(vP).y;
            vec3 top = vec3(0.16, 0.14, 0.13);
            vec3 hor = vec3(0.07, 0.06, 0.06);
            vec3 flo = vec3(0.025, 0.022, 0.02);
            vec3 c = h > 0.0 ? mix(hor, top, smoothstep(0.0, 0.8, h)) : mix(hor, flo, smoothstep(0.0, 0.4, -h));
            gl_FragColor = vec4(c, 1.0);
          }`,
      }),
    ),
  );
  const box = (w: number, h: number, intensity: number, pos: [number, number, number], rot: [number, number, number], color = 0xfff1de) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    (m.material as THREE.MeshBasicMaterial).color.multiplyScalar(intensity);
    m.position.set(...pos);
    m.rotation.set(...rot);
    env.add(m);
  };
  // Hauptlicht oben links, langes Streiflicht rechts, schwache Kante von hinten
  box(6, 3.2, 7, [-3.5, 5, 3], [Math.PI / 2.3, 0, 0.35]);
  box(0.9, 7, 4.5, [6.5, 0.8, 1.5], [0, -Math.PI / 2.3, 0]);
  box(4, 1, 2.2, [0, 1.2, -7], [0, 0, 0], 0xffe2c0);
  box(3, 0.5, 1.6, [-5, -1.5, 5], [0, Math.PI / 3, 0], 0xf2d2b0);
  // große, weiche Front-Fläche: Münzen, die zur Kamera zeigen, spiegeln Licht statt Dunkel
  box(7, 4, 1.35, [0.8, 1.2, 8], [0, Math.PI, 0], 0xfff0dc);
  box(2.5, 6, 2.4, [-4.5, 0.5, 6.5], [0, Math.PI * 0.8, 0], 0xffe9cc);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  return tex;
}

/** Weicher Kontaktschatten als Textur (radialer Verlauf). */
export function contactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.75)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.35)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
