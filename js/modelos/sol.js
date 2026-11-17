// El sol: el cubo-planeta del logo de One Last Pack (sprites/logo.png).
// Cara de arriba verde, laterales azul claro y azul oscuro, aristas granate,
// contorno crema, un anillo crema fino y la luna gris con su crater rojo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { LOGO, texLienzo, ruido2, roca } from '../sistema/base.js';

export const id = 'sol';
export const nombre = 'Sol: el cubo del logo';
export const nota = 'Colores exactos del logo pixel de One Last Pack.';

// Superficie de estrella: granulado que hierve despacio, en el color de cada cara
function materialCara(color) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uT: { value: 0 }, uSemilla: { value: Math.random() * 50 } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uT; uniform float uSemilla;
      varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 p = vUv * 9.0 + uSemilla;
        float g = n(p + uT * 0.05) * 0.5 + n(p * 2.3 - uT * 0.08) * 0.3 + n(p * 5.1 + uT * 0.12) * 0.2;
        // celdas de granulacion: centros claros, bordes oscuros
        float celda = smoothstep(0.25, 0.75, g);
        vec2 c = abs(vUv - 0.5) * 2.0;
        float borde = 1.0 - pow(max(c.x, c.y), 6.0) * 0.18;
        vec3 col = uColor * (0.86 + celda * 0.3) * borde * 1.25;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function crear() {
  const grupo = new THREE.Group();
  const eje = new THREE.Group();
  eje.rotation.set(0.3, 0, 0.12);
  grupo.add(eje);

  // Cubo: seis caras con su color, aristas granate y contorno crema
  const L = 4;
  const cubo = new THREE.Group();
  eje.add(cubo);
  const caras = [];
  const defs = [
    { c: LOGO.verde, r: [-Math.PI / 2, 0, 0], p: [0, 1, 0] },
    { c: LOGO.verde, r: [Math.PI / 2, 0, 0], p: [0, -1, 0] },
    { c: LOGO.azul, r: [0, -Math.PI / 2, 0], p: [-1, 0, 0] },
    { c: LOGO.azul, r: [0, Math.PI / 2, 0], p: [1, 0, 0] },
    { c: LOGO.azulOsc, r: [0, 0, 0], p: [0, 0, 1] },
    { c: LOGO.azulOsc, r: [0, Math.PI, 0], p: [0, 0, -1] },
  ];
  const plano = new THREE.PlaneGeometry(L, L);
  for (const d of defs) {
    const m = new THREE.Mesh(plano, materialCara(d.c));
    m.rotation.set(...d.r);
    m.position.set(d.p[0] * L / 2, d.p[1] * L / 2, d.p[2] * L / 2);
    cubo.add(m);
    caras.push(m.material);
  }
  // aristas granate: doce barras redondeadas
  const matArista = new THREE.MeshBasicMaterial({ color: LOGO.granate });
  const barra = new RoundedBoxGeometry(0.2, L + 0.2, 0.2, 2, 0.08);
  for (const [ax, ay, az, rx, rz] of [
    [1, 0, 1, 0, 0], [-1, 0, 1, 0, 0], [1, 0, -1, 0, 0], [-1, 0, -1, 0, 0],
    [0, 1, 1, 0, 1], [0, -1, 1, 0, 1], [0, 1, -1, 0, 1], [0, -1, -1, 0, 1],
    [1, 1, 0, 1, 0], [-1, 1, 0, 1, 0], [1, -1, 0, 1, 0], [-1, -1, 0, 1, 0],
  ]) {
    const b = new THREE.Mesh(barra, matArista);
    b.position.set(ax * L / 2, ay * L / 2, az * L / 2);
    if (rz) b.rotation.z = Math.PI / 2;
    if (rx) b.rotation.x = Math.PI / 2;
    cubo.add(b);
  }
  // contorno crema: casco por detras un poco mas grande
  const casco = new THREE.Mesh(
    new RoundedBoxGeometry(L + 0.42, L + 0.42, L + 0.42, 3, 0.22),
    new THREE.MeshBasicMaterial({ color: LOGO.crema, side: THREE.BackSide }),
  );
  cubo.add(casco);

  // Corona: un resplandor suave detras del cubo
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texLienzo(256, 256, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, w * 0.08, w / 2, w / 2, w / 2);
      g.addColorStop(0, 'rgba(200,220,180,0.55)');
      g.addColorStop(0.3, 'rgba(143,168,118,0.2)');
      g.addColorStop(0.65, 'rgba(92,122,148,0.06)');
      g.addColorStop(1, 'rgba(62,88,112,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    }),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.scale.setScalar(L * 4.2);
  grupo.add(halo);

  // Anillo crema fino, como la linea del logo, con un velo de polvo
  const R = L * 1.12;
  const anillo = new THREE.Group();
  anillo.rotation.set(-Math.PI / 2 + 0.55, 0.0, -0.5);
  eje.add(anillo);
  anillo.add(new THREE.Mesh(
    new THREE.RingGeometry(R - 0.07, R + 0.07, 220),
    new THREE.MeshBasicMaterial({ color: LOGO.crema, side: THREE.DoubleSide }),
  ));
  anillo.add(new THREE.Mesh(
    new THREE.RingGeometry(R - 0.55, R + 0.5, 220),
    new THREE.MeshBasicMaterial({
      color: LOGO.crema, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false,
    }),
  ));

  // Luna: piedra gris con el crater rojo del logo y su contorno crema
  const ru = ruido2('luna del logo');
  const texLuna = texLienzo(512, 256, (c, w, h) => {
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = ru(x / 40, y / 40, 5);
        const v = 150 + (n - 0.5) * 70;
        const i = (y * w + x) * 4;
        img.data[i] = v * 1.0; img.data[i + 1] = v * 0.97; img.data[i + 2] = v * 0.92; img.data[i + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    const crater = (cx, cy, r, col) => {
      c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, r, r * 0.9, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,250,240,0.35)'; c.lineWidth = r * 0.18; c.stroke();
    };
    crater(150, 110, 34, LOGO.granate);
    for (const [x, y, r] of [[300, 80, 14], [380, 170, 20], [60, 190, 12], [220, 200, 9], [450, 60, 11]]) crater(x, y, r, LOGO.piedraOsc);
  });
  const luna = new THREE.Group();
  const roca1 = new THREE.Mesh(roca(0.62, 3, 'luna', 0.06, 2), new THREE.MeshStandardMaterial({
    map: texLuna, roughness: 0.95,
  }));
  roca1.castShadow = true; roca1.receiveShadow = true;
  luna.add(roca1);
  luna.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 32, 16),
    new THREE.MeshBasicMaterial({ color: LOGO.crema, side: THREE.BackSide }),
  ));
  anillo.add(luna);

  // Luz: la unica fuente de la escena
  const luz = new THREE.PointLight('#fff6e6', 3.1, 0, 0);
  grupo.add(luz);

  function actualizar(t) {
    cubo.rotation.y = Math.PI / 4 + t * 0.05;
    for (const m of caras) m.uniforms.uT.value = t;
    const a = t * 0.18 + 2.2;
    luna.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    roca1.rotation.y = t * 0.2;
  }
  return { grupo, actualizar, radio: L * 0.9, luz };
}
