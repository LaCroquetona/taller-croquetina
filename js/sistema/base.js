// Utilidades comunes de los modelos: paletas, texturas nitidas, ruido, formas
// y una fuente de pixel de 3x5 para las pantallas.
import * as THREE from 'three';

// Colores del logo pixel de One Last Pack (sprites/logo.png)
export const LOGO = {
  verde: '#8fa876',
  azul: '#5c7a94',
  azulOsc: '#3e5870',
  crema: '#f3e9d2',
  granate: '#6b2518',
  piedra: '#b8b3a8',
  piedraOsc: '#969188',
};

// Sweetie 16, la paleta de One Last Pack y Bitlatro (datos/paleta.lua)
export const SWEETIE = {
  negro: '#1a1c2c', morado: '#5d275d', rojo: '#b13e53', naranja: '#ef7d57',
  amarillo: '#ffcd75', lima: '#a7f070', verde: '#38b764', verdeOsc: '#257179',
  azulOsc: '#29366f', azul: '#3b5dc9', celeste: '#41a6f6', cian: '#73eff7',
  blanco: '#f4f4f4', grisClaro: '#94b0c2', gris: '#566c86', grisOsc: '#333c57',
};

export let ANISO = 8;
export function fijarAnisotropia(n) { ANISO = n; }

// RNG determinista a partir de un texto: mismo nombre, mismo resultado
export function rng(semilla) {
  let h = 1779033703 ^ semilla.length;
  for (let i = 0; i < semilla.length; i++) {
    h = Math.imul(h ^ semilla.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Textura de color con pixeles nitidos al acercarse
export function afinar(tex, pixel = false) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = ANISO;
  if (pixel) tex.magFilter = THREE.NearestFilter;
  return tex;
}

export function lienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Pixel art: fn(u, v) devuelve un color CSS. Se pinta a tamaño real y se
// amplia sin suavizar, asi el filtrado no emborrona el borde de cada pixel.
export function texPixel(w, h, fn, escala = 16) {
  const mini = lienzo(w, h);
  const c = mini.getContext('2d');
  for (let v = 0; v < h; v++) {
    for (let u = 0; u < w; u++) {
      const col = fn(u, v);
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(u, v, 1, 1);
    }
  }
  return ampliar(mini, escala);
}

export function ampliar(origen, escala, recorte) {
  const r = recorte || { x: 0, y: 0, w: origen.width, h: origen.height };
  const l = lienzo(Math.round(r.w * escala), Math.round(r.h * escala));
  const c = l.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(origen, r.x, r.y, r.w, r.h, 0, 0, l.width, l.height);
  return afinar(new THREE.CanvasTexture(l), true);
}

// Textura dibujada con la API 2D (texto, graficas, madera...)
export function texLienzo(w, h, dibujar, pixel = false) {
  const l = lienzo(w, h);
  dibujar(l.getContext('2d'), w, h);
  return afinar(new THREE.CanvasTexture(l), pixel);
}

// Textura viva: se redibuja cuando se pide
export function texViva(w, h, dibujar, pixel = false) {
  const l = lienzo(w, h);
  const c = l.getContext('2d');
  const tex = afinar(new THREE.CanvasTexture(l), pixel);
  return {
    tex,
    pintar(...args) { dibujar(c, w, h, ...args); tex.needsUpdate = true; },
  };
}

// Ruido de valor suave (para relieve y manchas)
export function ruido2(semilla = 'r') {
  const r = rng(semilla);
  const P = new Uint8Array(512);
  const base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) P[i] = base[i & 255];
  const V = Array.from({ length: 256 }, () => r());
  const lerp = (a, b, t) => a + (b - a) * t;
  const s = (t) => t * t * (3 - 2 * t);
  function n(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const h = (a, b) => V[P[(P[a & 255] + b) & 255]];
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), s(xf)), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), s(xf)), s(yf));
  }
  return (x, y, oct = 4) => {
    let a = 0, f = 1, amp = 0.5, tot = 0;
    for (let o = 0; o < oct; o++) { a += n(x * f, y * f) * amp; tot += amp; f *= 2; amp *= 0.5; }
    return a / tot;
  };
}

// Mapa de grises para relieve (bumpMap). No es color: sin sRGB.
export function texRelieve(n, semilla, fn) {
  const l = lienzo(n, n);
  const c = l.getContext('2d');
  const img = c.createImageData(n, n);
  const ru = ruido2(semilla);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const g = Math.max(0, Math.min(255, fn(x / n, y / n, ru) * 255));
      const i = (y * n + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(l);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = ANISO;
  return tex;
}

export function texRuido(n = 128, semilla = 'ruido', grano = 1) {
  const r = rng(semilla);
  return texRelieve(n, semilla, () => 0.5 + (r() - 0.5) * grano);
}

export function rectRedondo(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Plano con esquinas redondeadas y UV de 0 a 1 sobre su caja
export function planoRedondo(w, h, r, seg = 6) {
  const g = new THREE.ShapeGeometry(rectRedondo(w, h, r), seg);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

// Une geometrias no indexadas o indexadas en una sola (posicion, normal, uv)
export function fundir(lista) {
  const partes = lista.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0;
  for (const g of partes) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of partes) {
    if (!g.attributes.normal) g.computeVertexNormals();
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  r.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return r;
}

// Deforma una esfera con ruido: rocas, hielo, asteroides
export function roca(radio, detalle, semilla, fuerza = 0.25, escala = 1.6) {
  const g = new THREE.IcosahedronGeometry(radio, detalle);
  const ru = ruido2(semilla);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = ru(v.x * escala + 9.1 + v.z * 0.7, v.y * escala + 3.3 + v.z * escala, 4);
    const m = ru(v.x * 6 + 1, v.y * 6 + v.z * 6, 2);
    v.multiplyScalar(radio * (1 + (n - 0.5) * 2 * fuerza + (m - 0.5) * fuerza * 0.35));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Funde las mallas estaticas de un grupo que comparten material en una sola
// (menos llamadas de dibujo). No toca instancias ni mallas multimaterial.
export function fundirPorMaterial(raiz) {
  raiz.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert();
  const grupos = new Map();
  const quitar = [];
  raiz.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.userData.vivo) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    if (!grupos.has(o.material)) grupos.set(o.material, []);
    grupos.get(o.material).push(o.geometry.clone().applyMatrix4(m));
    quitar.push(o);
  });
  for (const [mat, geos] of grupos) {
    if (geos.length < 2) { grupos.delete(mat); continue; }
  }
  for (const o of quitar) if (grupos.has(o.material)) o.parent.remove(o);
  for (const [mat, geos] of grupos) raiz.add(new THREE.Mesh(fundir(geos), mat));
  return raiz;
}

export function sombras(obj, proyecta = true) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = proyecta; o.receiveShadow = true; } });
  return obj;
}

// Fuente de pixel de 3x5 (propia) para pantallas y etiquetas pequeñas
const F = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111',
  2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110',
  6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  ' ': '000000000000000', '.': '000000000000010', ':': '000010000010000', '-': '000000111000000',
  '>': '100010001010100', '/': '001001010100100', '%': '101001010100101', '+': '000010111010000',
  '=': '000111000111000', '_': '000000000000111', '[': '110100100100110', ']': '011001001001011',
  "'": '010010000000000', '*': '000101010101000', '#': '101111101111101', '!': '010010010000010',
  '?': '110001010000010', ',': '000000000010100', '(': '010100100100010', ')': '010001001001010',
  '|': '010010010010010', '<': '001010100010001', '$': '011110010011110', '@': '010101111100011',
};
for (const [k, v] of [['Á', 'A'], ['É', 'E'], ['Í', 'I'], ['Ó', 'O'], ['Ú', 'U'], ['Ñ', 'N'], ['Ü', 'U'], ['λ', 'L'], ['Ö', 'O']]) F[k] = F[v];

export function anchoTexto(t, e = 1) { return (t.length * 4 - 1) * e; }

// Escribe en un contexto 2D con pixeles de tamaño e
export function escribir(c, texto, x, y, color, e = 1) {
  c.fillStyle = color;
  let cx = Math.round(x);
  for (const ch of String(texto).toUpperCase()) {
    const g = F[ch] || F['?'];
    for (let i = 0; i < 15; i++) {
      if (g[i] === '1') c.fillRect(cx + (i % 3) * e, Math.round(y) + Math.floor(i / 3) * e, e, e);
    }
    cx += 4 * e;
  }
}

export function cargarImagen(url) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = url;
  });
}

// cubic-bezier como en CSS: devuelve una funcion de 0..1 en 0..1
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (X(t) - x) / d;
    }
    t = Math.min(1, Math.max(0, t));
    return ((ay * t + by) * t + cy) * t;
  };
}

// Movimiento en pantalla (ease-in-out fuerte) y llegada (ease-out fuerte)
export const entraSale = bezier(0.77, 0, 0.175, 1);
export const sale = bezier(0.23, 1, 0.32, 1);
