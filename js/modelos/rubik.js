// Cubo de Rubik: un grupo de asteroides. El resolvedor (un 3x3 que se mezcla
// y se deshace capa a capa), el cubo a ciegas con las pegatinas raspadas, un
// 6x6, la ventana del programa de terminal, el mosaico con el logo hecho de
// mini cubos y cubos sueltos mezclados alrededor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, planoRedondo, texLienzo, texRelieve, cargarImagen, sombras } from '../sistema/base.js';

export const id = 'rubik';
export const nombre = 'Cubo de Rubik: grupo de asteroides';
export const nota = 'El 3×3 grande se mezcla y se resuelve girando capas de verdad.';

// U blanco, D amarillo, F verde, B azul, R rojo, L naranja
const COL = { U: '#f2f2ec', D: '#f5cf00', F: '#0a9a4c', B: '#0b4fb4', R: '#c8161d', L: '#ff7300' };
const CARAS = [
  { n: [1, 0, 0], r: [0, Math.PI / 2, 0], c: 'R' }, { n: [-1, 0, 0], r: [0, -Math.PI / 2, 0], c: 'L' },
  { n: [0, 1, 0], r: [-Math.PI / 2, 0, 0], c: 'U' }, { n: [0, -1, 0], r: [Math.PI / 2, 0, 0], c: 'D' },
  { n: [0, 0, 1], r: [0, 0, 0], c: 'F' }, { n: [0, 0, -1], r: [0, Math.PI, 0], c: 'B' },
];
const LADO = 0.95;
const geoCubito = new RoundedBoxGeometry(LADO, LADO, LADO, 2, 0.11);
// los cubos con muchas piezas (6x6, sueltos) usan una version mas barata
const geoCubitoBarato = new RoundedBoxGeometry(LADO, LADO, LADO, 1, 0.09);
const geoPegatina = planoRedondo(0.8, 0.8, 0.13);
const matCuerpo = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.4 });
const matPeg = new THREE.MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.18 });

// Cubo NxN instanciado; color(i, cara) decide cada pegatina
function cuboN(n, color) {
  const g = new THREE.Group();
  const nPeg = 6 * n * n;
  const cuerpos = new THREE.InstancedMesh(geoCubitoBarato, matCuerpo, n * n * n);
  const pegs = new THREE.InstancedMesh(geoPegatina, matPeg, nPeg);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const p = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
  const h = (n - 1) / 2;
  let ic = 0, ip = 0;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    m.makeTranslation(x - h, y - h, z - h);
    cuerpos.setMatrixAt(ic++, m);
    const c = [x - h, y - h, z - h];
    for (const f of CARAS) {
      const eje = f.n.findIndex((v) => v !== 0);
      if (c[eje] !== f.n[eje] * h) continue;
      const d = LADO / 2 + 0.003;
      p.set(c[0] + f.n[0] * d, c[1] + f.n[1] * d, c[2] + f.n[2] * d);
      q.setFromEuler(e.set(...f.r));
      m.compose(p, q, uno);
      pegs.setMatrixAt(ip, m);
      pegs.setColorAt(ip, col.set(color(ip, f.c)));
      ip++;
    }
  }
  cuerpos.count = ic; pegs.count = ip;
  g.add(cuerpos, pegs);
  g.scale.setScalar(1 / n);
  return g;
}

function mezclado(semilla) {
  const r = rng(semilla), bolsa = [];
  for (const c of Object.keys(COL)) for (let i = 0; i < 9; i++) bolsa.push(COL[c]);
  for (let i = bolsa.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]]; }
  return (i) => bolsa[i % bolsa.length];
}

// El resolvedor: 27 cubitos de verdad que giran por capas
function resolvedor() {
  const cubo = new THREE.Group();
  const cubitos = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const c = new THREE.Group();
    c.add(new THREE.Mesh(geoCubito, matCuerpo));
    for (const f of CARAS) {
      const eje = f.n.findIndex((v) => v !== 0);
      if ([x, y, z][eje] !== f.n[eje]) continue;
      const s = new THREE.Mesh(geoPegatina, new THREE.MeshPhysicalMaterial({ color: COL[f.c], roughness: 0.28, clearcoat: 0.6 }));
      s.position.set(f.n[0] * (LADO / 2 + 0.003), f.n[1] * (LADO / 2 + 0.003), f.n[2] * (LADO / 2 + 0.003));
      s.rotation.set(...f.r);
      c.add(s);
    }
    c.position.set(x, y, z);
    cubo.add(c);
    cubitos.push(c);
  }
  const pivote = new THREE.Group();
  cubo.add(pivote);
  cubo.scale.setScalar(1 / 3);

  // mezcla de 14 giros y la vuelta atras
  const r = rng('resolvedor');
  const mezcla = [];
  let ejeAnt = -1;
  for (let i = 0; i < 14; i++) {
    let eje; do { eje = Math.floor(r() * 3); } while (eje === ejeAnt);
    ejeAnt = eje;
    mezcla.push({ eje, capa: r() < 0.5 ? -1 : 1, dir: r() < 0.5 ? -1 : 1 });
  }
  const guion = [...mezcla, { pausa: 1.2 }, ...mezcla.slice().reverse().map((g) => ({ ...g, dir: -g.dir })), { pausa: 2.2 }];
  const DUR = 0.42;
  const ejes = ['x', 'y', 'z'];
  let paso = -1, inicio = 0, enCurso = null;
  const eu = new THREE.Euler();

  function asentar() {
    pivote.updateMatrixWorld();
    for (const c of [...pivote.children]) {
      cubo.attach(c);
      c.position.set(Math.round(c.position.x), Math.round(c.position.y), Math.round(c.position.z));
      eu.setFromQuaternion(c.quaternion);
      const q = Math.PI / 2;
      c.rotation.set(Math.round(eu.x / q) * q, Math.round(eu.y / q) * q, Math.round(eu.z / q) * q);
    }
    pivote.rotation.set(0, 0, 0);
  }

  function actualizar(t) {
    if (!enCurso || t - inicio >= (enCurso.pausa || DUR)) {
      if (enCurso && !enCurso.pausa) { pivote.rotation[ejes[enCurso.eje]] = enCurso.dir * Math.PI / 2; asentar(); }
      paso = (paso + 1) % guion.length;
      enCurso = guion[paso];
      inicio = t;
      if (!enCurso.pausa) {
        const e = ejes[enCurso.eje];
        for (const c of cubitos) if (Math.round(c.position[e]) === enCurso.capa) pivote.attach(c);
      }
    }
    if (!enCurso.pausa) {
      const k = Math.min(1, (t - inicio) / DUR);
      const s = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pivote.rotation[ejes[enCurso.eje]] = enCurso.dir * s * Math.PI / 2;
    }
  }
  return { grupo: cubo, actualizar };
}

// Cubo a ciegas: todas las pegatinas iguales, raspadas con un dibujo distinto
// por color para resolverlo al tacto
function aCiegas() {
  const patrones = {
    U: (c, w) => { c.fillRect(w * 0.45, w * 0.15, w * 0.1, w * 0.7); },
    D: (c, w) => { c.fillRect(w * 0.15, w * 0.45, w * 0.7, w * 0.1); c.fillRect(w * 0.45, w * 0.15, w * 0.1, w * 0.7); },
    F: (c, w) => { for (const k of [0.3, 0.5, 0.7]) for (const j of [0.3, 0.5, 0.7]) { c.beginPath(); c.arc(w * k, w * j, w * 0.05, 0, 7); c.fill(); } },
    B: (c, w) => { for (let k = 0.2; k < 0.85; k += 0.15) c.fillRect(w * 0.15, w * k, w * 0.7, w * 0.05); },
    R: (c, w) => { c.beginPath(); c.arc(w / 2, w / 2, w * 0.25, 0, 7); c.lineWidth = w * 0.08; c.stroke(); },
    L: (c, w) => { c.lineWidth = w * 0.08; c.beginPath(); c.moveTo(w * 0.2, w * 0.2); c.lineTo(w * 0.8, w * 0.8); c.moveTo(w * 0.8, w * 0.2); c.lineTo(w * 0.2, w * 0.8); c.stroke(); },
  };
  const g = new THREE.Group();
  const mats = {};
  for (const k of Object.keys(patrones)) {
    const rel = texRelieve(128, 'ciegas' + k, () => 1);
    const c = rel.image.getContext('2d');
    c.fillStyle = '#202020'; c.strokeStyle = '#202020';
    patrones[k](c, 128);
    rel.needsUpdate = true;
    mats[k] = new THREE.MeshStandardMaterial({ color: '#8c8f93', roughness: 0.7, bumpMap: rel, bumpScale: 2.5 });
  }
  const r = rng('a ciegas');
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const b = new THREE.Mesh(geoCubito, matCuerpo);
    b.position.set(x, y, z);
    g.add(b);
    for (const f of CARAS) {
      const eje = f.n.findIndex((v) => v !== 0);
      if ([x, y, z][eje] !== f.n[eje]) continue;
      const k = Object.keys(patrones)[Math.floor(r() * 6)];
      const s = new THREE.Mesh(geoPegatina, mats[k]);
      s.position.set(x + f.n[0] * (LADO / 2 + 0.003), y + f.n[1] * (LADO / 2 + 0.003), z + f.n[2] * (LADO / 2 + 0.003));
      s.rotation.set(...f.r);
      g.add(s);
    }
  }
  g.scale.setScalar(1 / 3);
  return g;
}

// Ventana del programa de terminal: la red del cubo y la notacion
function terminal() {
  const g = new THREE.Group();
  const r = rng('terminal');
  const tex = texLienzo(640, 420, (c, W, H) => {
    c.fillStyle = '#0c0d10'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#23262e'; c.fillRect(0, 0, W, 30);
    for (const [i, col] of [['#ff5f56', 0], ['#ffbd2e', 1], ['#27c93f', 2]].map((a) => [a[1], a[0]])) {
      c.fillStyle = col; c.beginPath(); c.arc(20 + i * 22, 15, 6, 0, 7); c.fill();
    }
    c.fillStyle = '#9aa0aa'; c.font = '16px "Commit Mono", monospace'; c.fillText('cubo.py', 290, 20);
    // red del cubo en cruz, 3x3 por cara, como en la consola
    const cs = 16, ox = 40, oy = 60;
    const red = [['U', 1, 0], ['L', 0, 1], ['F', 1, 1], ['R', 2, 1], ['B', 3, 1], ['D', 1, 2]];
    const cols = Object.values(COL);
    for (const [, fx, fy] of red) {
      for (let i = 0; i < 9; i++) {
        c.fillStyle = cols[Math.floor(r() * 6)];
        c.fillRect(ox + fx * (cs * 3 + 6) + (i % 3) * cs + 1, oy + fy * (cs * 3 + 6) + Math.floor(i / 3) * cs + 1, cs - 2, cs - 2);
      }
    }
    c.fillStyle = '#c9d1d9'; c.font = '19px "Commit Mono", monospace';
    const lineas = ['> mezcla', "  R U R' U' F2 M E S", '> 3Rw 2R x y', '', 'tamaño: 3   giros: _'];
    lineas.forEach((l, i) => c.fillText(l, 280, 76 + i * 30));
    c.fillStyle = '#7ee787'; c.fillText('>', 280, 76 + 5 * 30); c.fillRect(298, 62 + 5 * 30, 10, 18);
  });
  const panel = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.05, 0.06, 3, 0.03), [
    new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, emissiveIntensity: 1.1, roughness: 0.3 }),
    new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 }),
  ]);
  g.add(panel);
  return g;
}

// Mosaico: el logo del cubo-planeta con mini cubos de 3x3
function mosaico(alListo) {
  const g = new THREE.Group();
  cargarImagen('assets/tex/logo.png').then((img) => {
    const w = img.width, h = img.height;
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.canvas.width = w; c.canvas.height = h;
    c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, w, h).data;
    const mapa = {
      '8fa876': COL.F, '5c7a94': COL.B, '3e5870': COL.B, 'f3e9d2': COL.D, '6b2518': COL.R,
      b8b3a8: COL.U, '969188': COL.L,
    };
    const CX = Math.ceil(w / 3), CY = Math.ceil(h / 3);
    const cuerpos = new THREE.InstancedMesh(new THREE.BoxGeometry(2.9, 2.9, 2.9), matCuerpo, CX * CY);
    const pegs = new THREE.InstancedMesh(planoRedondo(0.86, 0.86, 0.13), matPeg, CX * CY * 9);
    const m = new THREE.Matrix4(), col = new THREE.Color();
    let i = 0, k = 0;
    for (let cy = 0; cy < CY; cy++) for (let cx = 0; cx < CX; cx++) {
      m.makeTranslation(cx * 3 + 1 - CX * 1.5, -(cy * 3 + 1) + CY * 1.5, 0);
      cuerpos.setMatrixAt(i++, m);
      for (let py = 0; py < 3; py++) for (let px = 0; px < 3; px++) {
        const x = cx * 3 + px, y = cy * 3 + py;
        if (!(x < w && y < h && d[(y * w + x) * 4 + 3] > 0)) continue;  // fondo: cubo negro sin pegatina
        const o = (y * w + x) * 4;
        const hex = [d[o], d[o + 1], d[o + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
        m.makeTranslation(x - CX * 1.5 + 0.5, -y + CY * 1.5 - 0.5, 1.452);
        pegs.setMatrixAt(k, m);
        pegs.setColorAt(k++, col.set(mapa[hex] || COL.U));
      }
    }
    pegs.count = k;
    sombras(cuerpos); sombras(pegs);
    g.add(cuerpos, pegs);
    g.scale.setScalar(2.6 / (CX * 3));
    alListo?.();
  });
  return g;
}

export function crear() {
  const grupo = new THREE.Group();
  const r = rng('rubik grupo');

  const res = resolvedor();
  res.grupo.scale.setScalar(1.15 / 3);
  res.grupo.position.set(0, 0.1, 0);
  grupo.add(res.grupo);

  const ciegas = aCiegas();
  ciegas.scale.setScalar(0.7 / 3);
  ciegas.position.set(-1.7, 0.6, 0.6);
  grupo.add(ciegas);

  const seis = cuboN(6, mezclado('seis'));
  seis.scale.setScalar(0.95 / 6);
  seis.position.set(1.8, -0.4, -0.5);
  grupo.add(seis);

  const term = terminal();
  term.position.set(0.3, 1.45, -1.4);
  term.rotation.set(-0.15, 0.25, 0.04);
  term.scale.setScalar(0.9);
  grupo.add(term);

  const mos = mosaico();
  mos.position.set(-0.9, -1.3, -1.6);
  mos.rotation.set(-0.35, 0.45, 0.08);
  grupo.add(mos);

  // cubos sueltos alrededor
  const sueltos = [];
  for (let i = 0; i < 12; i++) {
    const c = cuboN(3, mezclado('suelto' + i));
    const s = 0.14 + r() * 0.22;
    c.scale.setScalar(s / 3);
    const a = r() * Math.PI * 2, dist = 2.3 + r() * 1.5;
    c.position.set(Math.cos(a) * dist, (r() - 0.5) * 1.6, Math.sin(a) * dist);
    c.rotation.set(r() * 6, r() * 6, r() * 6);
    grupo.add(c);
    sueltos.push({ c, eje: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), v: (0.2 + r() * 0.5) * (r() < 0.5 ? -1 : 1) });
  }
  sombras(grupo);

  const piezas = [
    { o: ciegas, eje: new THREE.Vector3(0.3, 1, 0.2).normalize(), v: 0.18 },
    { o: seis, eje: new THREE.Vector3(-0.4, 1, 0.3).normalize(), v: -0.12 },
  ];
  let antes = 0;
  function actualizar(t) {
    const dt = Math.min(0.1, Math.max(0, t - antes)); antes = t;
    res.actualizar(t);
    res.grupo.rotation.y = t * 0.15;
    res.grupo.rotation.x = 0.4;
    for (const p of [...piezas, ...sueltos.map((s) => ({ o: s.c, eje: s.eje, v: s.v }))]) p.o.rotateOnAxis(p.eje, p.v * dt);
    term.position.y = 1.45 + Math.sin(t * 0.5) * 0.05;
    grupo.rotation.y = t * 0.02;
  }
  return { grupo, actualizar, radio: 3.0 };
}
