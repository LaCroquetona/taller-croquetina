// Bitlatro: un planeta hecho de cartas. Una corteza de cartas (jokers, cartas
// normales y dorsos de las barajas) sobre un nucleo que se arremolina, y un
// anillo de cartas sueltas en orbita. Pixeles a tamaño real de TIC-80.
import * as THREE from 'three';
import { SWEETIE as P, rng, lienzo, ampliar, rectRedondo, planoRedondo, cargarImagen, escribir } from '../sistema/base.js';

export const id = 'bitlatro';
export const nombre = 'Bitlatro: planeta de cartas';
export const nota = 'Jokers y dorsos sacados de tu hoja de sprites, devueltos a 128×128.';

const CW = 14, CH = 22;            // carta en pixeles de TIC-80
const COLS = 16, FILAS = 6;        // atlas
const AN = 0.36, AL = AN * CH / CW, GR = 0.012, RADIO = 0.075;

const PALOS = [
  { c: P.rojo, f: ['.rrr.rrr.', 'rrrrrrrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'] },
  { c: P.naranja, f: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'] },
  { c: P.celeste, f: ['...rrr...', '..rrrrr..', '..rrrrr..', '...rrr...', '.rr.r.rr.', 'rrrrrrrrr', 'rrrrrrrrr', '.rr.r.rr.', '...rrr...'] },
  { c: P.grisOsc, f: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrr.', 'rrrrrrrrr', 'rrrrrrrrr', '.rr.r.rr.', '....r....', '...rrr...'] },
];
const RANGOS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// celdas del atlas: 0..51 cartas normales, 52..75 jokers, 76..81 dorsos
const N_NORMALES = 52, N_JOKERS = 24, N_DORSOS = 6;
const J0 = N_NORMALES, D0 = J0 + N_JOKERS;

function rectCelda(i) {
  const col = i % COLS, fila = Math.floor(i / COLS);
  return [col / COLS, 1 - (fila + 1) / FILAS, 1 / COLS, 1 / FILAS];
}

// Dibuja el atlas a tamaño real desde la hoja de 128x128
function pintarAtlas(hoja) {
  const at = lienzo(COLS * CW, FILAS * CH);
  const c = at.getContext('2d');
  c.imageSmoothingEnabled = false;
  const celda = (i) => [(i % COLS) * CW, Math.floor(i / COLS) * CH];
  const plantilla = [1, 25];       // carta en blanco de la hoja

  // cartas normales: plantilla, rango arriba a la izquierda y el palo grande
  for (let p = 0; p < 4; p++) {
    for (let r = 0; r < 13; r++) {
      const [x, y] = celda(p * 13 + r);
      c.drawImage(hoja, plantilla[0], plantilla[1], CW, CH, x, y, CW, CH);
      const palo = PALOS[p];
      escribir(c, RANGOS[r], x + 2, y + 2, palo.c, 1);
      palo.f.forEach((fila, fy) => [...fila].forEach((px, fx) => {
        if (px === 'r') { c.fillStyle = palo.c; c.fillRect(x + 3 + fx, y + 10 + fy, 1, 1); }
      }));
    }
  }
  // jokers: arte de 14x16 sobre la plantilla
  const columnas = [1, 17, 33, 49, 65, 81, 97, 114];
  let j = 0;
  for (const fy of [64, 80, 96]) {
    for (const fx of columnas) {
      const [x, y] = celda(J0 + j++);
      c.drawImage(hoja, plantilla[0], plantilla[1], CW, CH, x, y, CW, CH);
      c.drawImage(hoja, fx, fy, CW, 16, x, y + 3, CW, 16);
    }
  }
  // dorsos de las barajas
  [1, 17, 33, 49, 65, 81].forEach((fx, k) => {
    const [x, y] = celda(D0 + k);
    c.drawImage(hoja, fx, 1, CW, CH, x, y, CW, CH);
  });
  // el verde de fondo de la hoja fuera de la silueta de la carta: transparente
  const img = c.getImageData(0, 0, at.width, at.height);
  const molde = c.createImageData(CW, CH);
  const tmp = lienzo(CW, CH).getContext('2d');
  tmp.drawImage(hoja, plantilla[0], plantilla[1], CW, CH, 0, 0, CW, CH);
  const pl = tmp.getImageData(0, 0, CW, CH).data;
  for (let k = 0; k < COLS * FILAS; k++) {
    const [x0, y0] = celda(k);
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const q = (y * CW + x) * 4;
        const fondo = pl[q] === 0x38 && pl[q + 1] === 0xb7 && pl[q + 2] === 0x64;
        if (fondo) img.data[((y0 + y) * at.width + x0 + x) * 4 + 3] = 0;
      }
    }
  }
  void molde;
  c.putImageData(img, 0, 0);
  return at;
}

function materialAtlas(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, alphaTest: 0.5, side: THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec4 uvRect;\n' + s.vertexShader.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\n  vMapUv = uvRect.xy + vMapUv * uvRect.zw;',
    );
  };
  return m;
}

// Tres mallas instanciadas por grupo de cartas: cara, dorso y canto
function mazo(n, tex, caras, dorsos) {
  const geoCara = planoRedondo(AN - 0.004, AL - 0.004, RADIO);
  geoCara.translate(0, 0, GR / 2 + 0.0006);
  const geoDorso = planoRedondo(AN - 0.004, AL - 0.004, RADIO);
  geoDorso.rotateY(Math.PI);
  geoDorso.translate(0, 0, -GR / 2 - 0.0006);
  const ucara = new Float32Array(n * 4), udorso = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { ucara.set(rectCelda(caras[i]), i * 4); udorso.set(rectCelda(dorsos[i]), i * 4); }
  geoCara.setAttribute('uvRect', new THREE.InstancedBufferAttribute(ucara, 4));
  geoDorso.setAttribute('uvRect', new THREE.InstancedBufferAttribute(udorso, 4));
  const canto = new THREE.ExtrudeGeometry(rectRedondo(AN, AL, RADIO), { depth: GR, bevelEnabled: false, curveSegments: 4 });
  canto.translate(0, 0, -GR / 2);
  const mat = materialAtlas(tex);
  const m = [
    new THREE.InstancedMesh(geoCara, mat, n),
    new THREE.InstancedMesh(geoDorso, mat, n),
    new THREE.InstancedMesh(canto, new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.8 }), n),
  ];
  for (const x of m) { x.castShadow = true; x.receiveShadow = true; }
  return m;
}

// Nucleo: remolino oscuro en colores de la paleta, como el fondo de la partida
function nucleo(radio) {
  return new THREE.Mesh(new THREE.SphereGeometry(radio, 64, 32), new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uA: { value: new THREE.Color(P.azulOsc) }, uB: { value: new THREE.Color(P.rojo) }, uC: { value: new THREE.Color(P.verdeOsc) },
    },
    vertexShader: /* glsl */`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uT; uniform vec3 uA, uB, uC; varying vec3 vP;
      void main(){
        float ang = atan(vP.z, vP.x) + vP.y * 3.0;
        float r = length(vP.xz);
        float s = sin(ang * 3.0 + uT * 0.6 + r * 6.0) * 0.5 + 0.5;
        float s2 = sin(ang * 5.0 - uT * 0.4 + vP.y * 8.0) * 0.5 + 0.5;
        vec3 col = mix(uA, uC, s);
        col = mix(col, uB, smoothstep(0.75, 1.0, s2) * 0.6);
        // bandas de pixel: el remolino tambien va en escalones
        col = floor(col * 10.0) / 10.0;
        gl_FragColor = vec4(col * 0.75, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
}

export function crear() {
  const grupo = new THREE.Group();
  const r = rng('bitlatro mazo');

  // atlas: se rellena cuando carga la hoja
  const atlas = lienzo(COLS * CW * 8, FILAS * CH * 8);
  const tex = ampliar(atlas, 1);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  cargarImagen('assets/tex/bitlatro/jokers-128.png').then((hoja) => {
    const at = pintarAtlas(hoja);
    const t = ampliar(at, 8);
    tex.image = t.image;
    tex.needsUpdate = true;
  });

  const elegirCara = () => {
    const x = r();
    if (x < 0.42) return J0 + Math.floor(r() * N_JOKERS);
    if (x < 0.62) return D0 + Math.floor(r() * N_DORSOS);
    return Math.floor(r() * N_NORMALES);
  };
  const dorsoDe = () => D0 + Math.floor(r() * N_DORSOS);

  // Corteza: cartas tangentes a la esfera, solapadas como escamas
  const R = 1.55, N = 170;
  const caras = [], dorsos = [];
  for (let i = 0; i < N; i++) { caras.push(elegirCara()); dorsos.push(dorsoDe()); }
  const corteza = new THREE.Group();
  const mc = mazo(N, tex, caras, dorsos);
  const d = new THREE.Object3D(), v = new THREE.Vector3();
  const oro = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - y * y), a = i * oro;
    v.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
    d.position.copy(v).multiplyScalar(R + (r() - 0.5) * 0.06);
    d.lookAt(v.x * 9, v.y * 9, v.z * 9);
    d.rotateZ(r() * Math.PI * 2);
    d.rotateX((r() - 0.5) * 0.5);
    d.rotateY((r() - 0.5) * 0.5);
    d.updateMatrix();
    for (const m of mc) m.setMatrixAt(i, d.matrix);
  }
  corteza.add(...mc, nucleo(R - 0.05));
  grupo.add(corteza);

  // Anillo: cartas sueltas en orbita, cada una dando vueltas sobre si misma
  const NA = 110;
  const cA = [], dA = [];
  for (let i = 0; i < NA; i++) { cA.push(elegirCara()); dA.push(dorsoDe()); }
  const ma = mazo(NA, tex, cA, dA);
  const plano = new THREE.Group();
  plano.rotation.set(0.42, 0, -0.22);
  plano.add(...ma);
  grupo.add(plano);
  const sueltas = Array.from({ length: NA }, () => {
    const rad = 2.35 + Math.pow(r(), 0.8) * 1.5;
    return {
      rad, ang: r() * Math.PI * 2, alto: (r() - 0.5) * 0.18,
      vel: 0.9 * Math.pow(rad, -1.5),
      eje: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      giro: (0.3 + r() * 0.9) * (r() < 0.5 ? -1 : 1),
      q0: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)),
    };
  });
  const q = new THREE.Quaternion();

  function actualizar(t) {
    corteza.rotation.y = t * 0.06;
    corteza.children[3].material.uniforms.uT.value = t;
    for (let i = 0; i < NA; i++) {
      const s = sueltas[i];
      const a = s.ang + t * s.vel;
      d.position.set(Math.cos(a) * s.rad, s.alto, Math.sin(a) * s.rad);
      q.setFromAxisAngle(s.eje, t * s.giro);
      d.quaternion.copy(s.q0).premultiply(q);
      d.updateMatrix();
      for (const m of ma) m.setMatrixAt(i, d.matrix);
    }
    for (const m of ma) m.instanceMatrix.needsUpdate = true;
  }
  return { grupo, actualizar, radio: 2.2 };
}
