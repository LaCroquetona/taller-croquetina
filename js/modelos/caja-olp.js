// One Last Pack: la caja sellada del Set 1.
// El dibujo sale del juego (src/caja.lua): mismas medidas en pixeles, mismas
// rayas, banda negra, rombo y colores del Set 1 (datos/sobres.lua).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { SWEETIE as P, texPixel, sombras } from '../sistema/base.js';

export const id = 'olp';
export const nombre = 'One Last Pack: caja del Set 1';
export const nota = 'Diseño portado de src/caja.lua, con los colores del Set 1.';

const W = 50, H = 24, D = 28, LABIO = 10;
const C = { base: P.rojo, rayas: P.naranja, letras: P.amarillo, borde: P.morado };

// Glifos de 3x5 de la fuente del juego (src/fuentes.lua) para "SET 1"
const GLIFOS = {
  S: ['.##', '#..', '.#.', '..#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  ' ': ['...', '...', '...', '...', '...'],
};
function mascara(texto, ancho) {
  const largo = texto.length * 4 - 1;
  const x0 = Math.floor((ancho - largo) / 2);
  return (x, y) => {
    const i = Math.floor((x - x0) / 4), cx = (x - x0) % 4;
    if (x < x0 || i >= texto.length || cx > 2 || y < 0 || y > 4) return false;
    return GLIFOS[texto[i]][y][cx] === '#';
  };
}
const letras = mascara('SET 1', W);

function mezcla(a, b, t) {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return '#' + ca.lerp(cb, t).getHexString();
}
const claro = (c, f) => mezcla(c, '#ffffff', f);
const rombo = (u, v, cu, cv) => Math.floor(Math.abs(u - cu)) + Math.abs(v - cv);

// dibujoTapa de caja.lua: rejilla de rombos a los lados y el rombo grande
function dibujoTapa(u, v, w, h) {
  const mx = (w - 1) / 2, my = (h - 1) / 2;
  const lado = Math.floor(w * 0.18), k = h / 14;
  let col = C.base;
  const ax = Math.abs(u - mx);
  const mod = (n, m) => ((n % m) + m) % m;
  if (ax > lado + 1 && (mod(u + v, 6) === 0 || mod(u - v, 6) === 0)) col = C.rayas;
  if (ax > lado && ax <= lado + 1) col = P.negro;
  const dd = ax * 0.7 + Math.abs(v - my);
  if (dd <= 5.5 * k) col = dd <= 3.5 * k ? (dd <= 1.5 * k ? C.rayas : C.letras) : P.negro;
  if (v === 0 || v === h - 1 || u === 0 || u === w - 1) col = C.rayas;
  return col;
}

// Frente: rayas en diagonal, rombo en el corte de la tapa y banda con el nombre
function frente(u, v, conLetras) {
  let col = (u + v) % 8 < 2 ? C.rayas : C.base;
  if (v === 0) col = claro(C.base, 0.35);
  const d = rombo(u, v, (W - 1) / 2, LABIO);
  if (conLetras && d <= 4) col = d <= 1 ? C.base : d <= 3 ? C.letras : P.negro;
  if (v === 15 || v === 23) col = C.letras;
  if (v >= 16 && v <= 22) col = conLetras && letras(u, v - 17) ? C.letras : P.negro;
  return col;
}

export function crear() {
  const grupo = new THREE.Group();
  const E = 0.04; // tamaño de un pixel del juego
  const film = { roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 };
  const mat = (map) => new THREE.MeshPhysicalMaterial({ map, ...film });

  // Cuerpo
  const tFrente = texPixel(W, H, (u, v) => frente(u, v, true), 28);
  const tLado = texPixel(D, H, (u, v) => frente(u, v, false), 28);
  const tBase = texPixel(W, D, () => mezcla(C.base, '#000000', 0.45), 28);
  const cuerpo = new THREE.Mesh(
    new RoundedBoxGeometry(W * E, H * E, D * E, 3, 0.012),
    [mat(tLado), mat(tLado), mat(tBase), mat(tBase), mat(tFrente), mat(tFrente)],
  );
  grupo.add(cuerpo);

  // Tapa: un poco mas ancha y baja LABIO filas por delante
  const hol = 0.7;
  const tTapa = texPixel(W, D, (u, v) => dibujoTapa(u, v, W, D), 28);
  const tLabioF = texPixel(W, LABIO, (u, v) => frente(u, v, true), 28);
  const tLabioL = texPixel(D, LABIO, (u, v) => frente(u, v, false), 28);
  const tapa = new THREE.Mesh(
    new RoundedBoxGeometry((W + hol) * E, (LABIO + hol / 2) * E, (D + hol) * E, 3, 0.014),
    [mat(tLabioL), mat(tLabioL), mat(tTapa), mat(tBase), mat(tLabioF), mat(tLabioF)],
  );
  tapa.position.y = (H / 2 - LABIO / 2 + hol / 4) * E;
  grupo.add(tapa);

  // La gema del frente, en relieve sobre el corte de la tapa
  const matGema = new THREE.MeshPhysicalMaterial({
    color: C.letras, roughness: 0.18, metalness: 0.35, clearcoat: 1,
    emissive: C.letras, emissiveIntensity: 0.12, flatShading: true,
  });
  for (const s of [1, -1]) {
    const gema = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), matGema);
    gema.scale.set(3.1 * E, 3.1 * E, 0.9 * E);
    gema.position.set(0, (H / 2 - LABIO) * E, s * ((D + hol) / 2) * E);
    grupo.add(gema);
  }

  sombras(grupo);
  const raiz = new THREE.Group();
  raiz.add(grupo);
  raiz.scale.setScalar(1.25);
  grupo.rotation.set(0.32, -0.55, 0.18);

  function actualizar(t) {
    // gira despacio sobre un eje inclinado, como un cuerpo que rota
    grupo.rotation.y = -0.5 + Math.sin(t * 0.18) * 0.35;
    grupo.rotation.x = 0.32 + Math.sin(t * 0.11) * 0.08;
  }
  return { grupo: raiz, actualizar, radio: 1.9 };
}
