// Pentominos: las doce piezas de liston de madera clara, lijadas, en su cajon
// que se desliza dentro de una funda, y el librito de papel. El tablero de 6x10
// es una ilustracion: la solucion se calculo para este modelo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, texLienzo, texRelieve, fundir, sombras } from '../sistema/base.js';

export const id = 'pentominos';
export const nombre = 'Pentóminos: la caja de madera';
export const nota = 'Tablero de 6×10 de ilustración; dime cuál era el tuyo.';

const SOLUCION = [
  'FIIIIILVVV',
  'FFFLLLLZZV',
  'YFNNNUUUZV',
  'YNNWTUXUZZ',
  'YYWWTXXXPP',
  'YWWTTTXPPP',
];
const U = 0.16; // un cuadrado de liston

function madera(semilla, base, vetas) {
  const r = rng(semilla);
  const map = texLienzo(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      c.strokeStyle = vetas + (0.18 + r() * 0.25).toFixed(2) + ')';
      c.lineWidth = 1 + r() * 2.5;
      c.beginPath();
      const y = r() * h;
      c.moveTo(0, y);
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.03 + i * 1.7) * 4 + (r() - 0.5) * 2);
      c.stroke();
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bump = texRelieve(128, semilla, (x, y, ru) => 0.5 + (ru(x * 3, y * 40, 3) - 0.5) * 0.6);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.62, bumpMap: bump, bumpScale: 0.6 });
}

function pieza(celdas, mat) {
  const partes = celdas.map(([x, y]) => {
    const g = new RoundedBoxGeometry(U * 0.985, U * 0.94, U * 0.985, 3, U * 0.17);
    g.translate(x * U, 0, y * U);
    return g;
  });
  return new THREE.Mesh(fundir(partes), mat);
}

function librito() {
  const g = new THREE.Group();
  const formas = [
    ['.#.', '###', '.#.'], ['##', '#.', '#.', '#.'], ['###', '.#.', '.#.'], ['#.#', '###'],
    ['#..', '##.', '.##'], ['####', '#...'],
  ];
  const pagina = (izq) => texLienzo(300, 400, (c, W, H) => {
    c.fillStyle = '#f3ecdc'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,140,170,0.35)'; c.lineWidth = 1;
    for (let y = 40; y < H; y += 18) { c.beginPath(); c.moveTo(16, y); c.lineTo(W - 16, y); c.stroke(); }
    c.fillStyle = 'rgba(60,50,40,0.85)';
    const lista = izq ? formas.slice(0, 3) : formas.slice(3);
    lista.forEach((f, i) => {
      f.forEach((fila, fy) => [...fila].forEach((p, fx) => {
        if (p === '#') { c.fillRect(40 + fx * 22, 40 + i * 120 + fy * 22, 20, 20); }
      }));
      c.fillRect(150, 60 + i * 120, 100, 3); c.fillRect(150, 76 + i * 120, 80, 3);
    });
  });
  const mat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide });
  const geo = new THREE.BoxGeometry(0.42, 0.006, 0.56);
  const izq = new THREE.Mesh(geo, mat(pagina(true)));
  izq.position.x = -0.21;
  const ladoIzq = new THREE.Group(); ladoIzq.add(izq); ladoIzq.rotation.z = 0.22;
  const der = new THREE.Mesh(geo, mat(pagina(false)));
  der.position.x = 0.21;
  const ladoDer = new THREE.Group(); ladoDer.add(der); ladoDer.rotation.z = -0.22;
  g.add(ladoIzq, ladoDer);
  return g;
}

export function crear() {
  const raiz = new THREE.Group();
  const grupo = new THREE.Group();
  raiz.add(grupo);
  const r = rng('pentominos');

  // celdas de cada pieza segun la solucion
  const piezas = {};
  SOLUCION.forEach((fila, y) => [...fila].forEach((k, x) => { (piezas[k] ||= []).push([x, y]); }));

  // Cajon: fondo y paredes
  const pino = madera('caja', '#d9b98c', 'rgba(150,100,55,');
  const W = 10 * U, D = 6 * U, PARED = 0.05, ALTO = U * 1.1;
  const cajon = new THREE.Group();
  const fondo = new THREE.Mesh(new RoundedBoxGeometry(W + PARED * 2, 0.04, D + PARED * 2, 2, 0.01), pino);
  fondo.position.y = -U / 2 - 0.02;
  cajon.add(fondo);
  for (const [sx, sz, w, d] of [[0, -1, W + PARED * 2, PARED], [0, 1, W + PARED * 2, PARED], [-1, 0, PARED, D], [1, 0, PARED, D]]) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(w, ALTO, d, 2, 0.012), pino);
    p.position.set(sx * (W / 2 + PARED / 2), -U / 2 + ALTO / 2 - 0.02, sz * (D / 2 + PARED / 2));
    cajon.add(p);
  }
  // tirador
  const tirador = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16), madera('tirador', '#b88f5c', 'rgba(110,70,35,'));
  tirador.rotation.z = Math.PI / 2;
  tirador.position.set(W / 2 + PARED + 0.025, -0.01, 0);
  cajon.add(tirador);

  // Piezas: madera clara, cada una con un tono un poco distinto
  const fuera = new Set(['X', 'F', 'W']);
  const flotan = [];
  for (const [k, celdas] of Object.entries(piezas)) {
    const tono = 220 + Math.floor(r() * 18);
    const mat = madera('pieza' + k, `rgb(${tono},${tono - 26},${tono - 70})`, 'rgba(170,120,70,');
    const m = pieza(celdas, mat);
    m.position.set(-W / 2 + U / 2, 0, -D / 2 + U / 2);
    if (fuera.has(k)) {
      const g = new THREE.Group();
      g.add(m);
      cajon.add(g);
      flotan.push({ g, alto: 0.32 + flotan.length * 0.12, giro: (r() - 0.5) * 0.6, fase: r() * 6 });
    } else {
      cajon.add(m);
    }
  }
  grupo.add(cajon);

  // Funda: el otro cajon por fuera, abierta por un lado
  const funda = new THREE.Group();
  const LF = W + PARED * 2 + 0.06, AF = ALTO + 0.1, DF = D + PARED * 2 + 0.06;
  for (const [y, h] of [[AF / 2, 0.04], [-AF / 2, 0.04]]) {
    const t = new THREE.Mesh(new RoundedBoxGeometry(LF, h, DF + 0.08, 2, 0.012), pino);
    t.position.y = y - 0.04;
    funda.add(t);
  }
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new RoundedBoxGeometry(LF, AF, 0.04, 2, 0.012), pino);
    t.position.set(0, -0.04, s * (DF / 2 + 0.02));
    funda.add(t);
  }
  const tope = new THREE.Mesh(new RoundedBoxGeometry(0.04, AF, DF + 0.08, 2, 0.012), pino);
  tope.position.set(-LF / 2 - 0.02, -0.04, 0);
  funda.add(tope);
  funda.position.x = -0.95;
  grupo.add(funda);

  const libro = librito();
  libro.position.set(0.65, -0.12, 0.95);
  libro.rotation.y = -0.4;
  grupo.add(libro);

  sombras(grupo);
  grupo.scale.setScalar(1.35);
  raiz.rotation.set(0.5, 0.3, -0.06);

  function actualizar(t) {
    // el cajon sale y entra despacio
    const s = (Math.sin(t * 0.35) + 1) / 2;
    cajon.position.x = -0.95 + 0.25 + s * 0.75;
    for (const f of flotan) {
      const sube = s * f.alto;
      f.g.position.y = sube + Math.sin(t * 0.8 + f.fase) * 0.015 * s;
      f.g.rotation.y = f.giro * s;
    }
    raiz.rotation.y = -0.35 + Math.sin(t * 0.15) * 0.3;
  }
  return { grupo: raiz, actualizar, radio: 1.7 };
}
