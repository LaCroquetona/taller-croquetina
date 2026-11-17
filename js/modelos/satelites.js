// Satelites y lunas: las subexplicaciones de cada proyecto.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { LOGO, SWEETIE as P, rng, roca, texLienzo, texViva, escribir, anchoTexto, ruido2, planoRedondo, sombras } from '../sistema/base.js';

// ---------------------------------------------------------------- piezas comunes
const matBus = () => new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.8, roughness: 0.35 });
const matOro = () => new THREE.MeshStandardMaterial({ color: '#c99a3c', metalness: 1, roughness: 0.32 });
let texCeldas = null;
function celdasSolares() {
  if (texCeldas) return texCeldas;
  texCeldas = texLienzo(256, 128, (c, W, H) => {
    c.fillStyle = '#0d1a33'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
      c.fillStyle = (x + y) % 32 ? '#1b3566' : '#183060'; c.fillRect(x + 1, y + 1, 14, 14);
      c.fillStyle = 'rgba(160,190,255,0.25)'; c.fillRect(x + 1, y + 7, 14, 1); c.fillRect(x + 7, y + 1, 1, 14);
    }
  });
  return texCeldas;
}
function panel(w, h) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, h), [
    matBus(), matBus(), new THREE.MeshStandardMaterial({ map: celdasSolares(), metalness: 0.6, roughness: 0.28 }),
    new THREE.MeshStandardMaterial({ color: '#d8d8d8', roughness: 0.6 }), matBus(), matBus(),
  ]));
  return g;
}
// cuerpo de satelite: caja con manta dorada, dos alas de paneles y antena
function cuerpoSat(escala = 1, conPlato = true) {
  const g = new THREE.Group();
  const manta = texLienzo(128, 128, (c, W, H) => {
    const r = rng('manta');
    c.fillStyle = '#b98a2e'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${255},${220 + r() * 30},${120},${r() * 0.35})`; c.fillRect(r() * W, r() * H, 4 + r() * 30, 2 + r() * 6); }
  });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.3, 0.4, 2, 0.02),
    new THREE.MeshStandardMaterial({ map: manta, metalness: 0.9, roughness: 0.3 })));
  for (const s of [-1, 1]) {
    const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), matBus());
    brazo.rotation.z = Math.PI / 2; brazo.position.x = s * 0.28;
    g.add(brazo);
    const p = panel(0.62, 0.28);
    p.position.x = s * 0.7;
    g.add(p);
  }
  if (conPlato) {
    const plato = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.4),
      new THREE.MeshStandardMaterial({ color: '#efefea', roughness: 0.45, side: THREE.DoubleSide }));
    plato.rotation.x = -Math.PI / 2;
    plato.position.z = 0.3;
    g.add(plato);
    const bocina = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.02, 0.12, 8), matBus());
    bocina.rotation.x = Math.PI / 2; bocina.position.z = 0.36;
    g.add(bocina);
  }
  g.scale.setScalar(escala);
  return g;
}

// ---------------------------------------------------------------- luna de roca
export function luna({ semilla = 'luna', radio = 0.45, color = '#a7a29a', oscuro = '#6e6a63' } = {}) {
  const ru = ruido2(semilla);
  const r = rng(semilla);
  const map = texLienzo(512, 256, (c, W, H) => {
    const img = c.createImageData(W, H);
    const a = new THREE.Color(color), b = new THREE.Color(oscuro);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = ru(x / 50, y / 50, 5);
      const i = (y * W + x) * 4, t = Math.min(1, Math.max(0, (n - 0.3) * 1.6));
      img.data[i] = (b.r + (a.r - b.r) * t) * 255; img.data[i + 1] = (b.g + (a.g - b.g) * t) * 255;
      img.data[i + 2] = (b.b + (a.b - b.b) * t) * 255; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    for (let k = 0; k < 26; k++) {
      const x = r() * W, y = 20 + r() * (H - 40), rr = 3 + Math.pow(r(), 3) * 26;
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = rr * 0.2; c.beginPath(); c.arc(x - rr * 0.1, y - rr * 0.1, rr, 0, 7); c.stroke();
    }
  });
  const m = new THREE.Mesh(roca(radio, 3, semilla, 0.09, 1.8), new THREE.MeshStandardMaterial({ map, roughness: 0.95 }));
  sombras(m);
  return { grupo: m, actualizar: (t) => { m.rotation.y = t * 0.15; }, radio };
}

// ---------------------------------------------------------------- satelite con pantalla
function satPantalla(dibujar, { w = 1.2, h = 0.75, res = [480, 300], cada = 0.12, semilla = 'pant' } = {}) {
  const g = new THREE.Group();
  const viva = texViva(res[0], res[1], dibujar, true);
  const marco = new THREE.Mesh(new RoundedBoxGeometry(w + 0.1, h + 0.1, 0.06, 3, 0.03), [
    matBus(), matBus(), matBus(), matBus(),
    new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: viva.tex, emissiveIntensity: 1.25, roughness: 0.25 }),
    new THREE.MeshStandardMaterial({ color: '#2b2e36', roughness: 0.6 }),
  ]);
  g.add(marco);
  const bus = cuerpoSat(0.75, false);
  bus.position.set(0, 0, -0.3);
  g.add(bus);
  sombras(g);
  let ultimo = -1;
  return {
    grupo: g, radio: Math.max(w, h) * 0.9,
    actualizar(t) {
      const paso = Math.floor(t / cada);
      if (paso !== ultimo) { ultimo = paso; viva.pintar(t, semilla); }
      g.rotation.y = Math.sin(t * 0.2) * 0.25;
    },
  };
}

// Mercado de One Last Pack: precio en logaritmos con rachas, burbuja y crash.
// Grafica ilustrativa, no son datos del juego.
export function mercado() {
  const r = rng('mercado ilustrativo');
  const serie = [];
  let lp = Math.log(4), obj = Math.log(4), burbuja = 0;
  for (let i = 0; i < 2000; i++) {
    if (i % 260 === 120) burbuja = 70;                       // empieza una burbuja
    if (burbuja > 0) { obj += 0.018; burbuja--; if (!burbuja) obj -= 0.9; }  // y revienta
    obj += (r() - 0.5) * 0.02;
    lp += (obj - lp) * 0.08 + (r() - 0.5) * 0.06;            // memoria: vuelve al objetivo
    serie.push(lp);
  }
  return satPantalla((c, W, H, t) => {
    c.fillStyle = P.negro; c.fillRect(0, 0, W, H);
    c.fillStyle = P.grisOsc; c.fillRect(0, 0, W, 28);
    escribir(c, 'MERCADO · SET 1', 10, 8, P.amarillo, 3);
    const ini = Math.floor(t * 9) % (serie.length - 160), ven = serie.slice(ini, ini + 160);
    const mn = Math.min(...ven) - 0.15, mx = Math.max(...ven) + 0.15;
    const y = (v) => 40 + (1 - (v - mn) / (mx - mn)) * (H - 70);
    c.strokeStyle = P.grisOsc; c.lineWidth = 1;
    for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(0, 40 + k * (H - 70) / 4); c.lineTo(W, 40 + k * (H - 70) / 4); c.stroke(); }
    c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath();
    ven.forEach((v, i) => { const x = 8 + i * (W - 16) / 159; i ? c.lineTo(x, y(v)) : c.moveTo(x, y(v)); });
    const sube = ven[159] >= ven[150];
    c.strokeStyle = sube ? P.verde : P.rojo; c.stroke();
    c.fillStyle = sube ? P.verde : P.rojo;
    c.fillRect(W - 16, y(ven[159]) - 5, 10, 10);
    escribir(c, 'PRECIO EN LOG', 10, H - 22, P.grisClaro, 2);
    escribir(c, sube ? 'SUBE' : 'BAJA', W - 80, H - 22, sube ? P.lima : P.naranja, 2);
  }, { semilla: 'mercado', cada: 0.11 });
}

// Bichos: el generador de bicho.lua portado (otro RNG: no salen los mismos)
const ELEM = [
  { cielo: P.morado, horizonte: P.rojo, cuerpo: P.naranja, luz: P.amarillo, sombra: P.rojo },
  { cielo: P.azulOsc, horizonte: P.azul, cuerpo: P.celeste, luz: P.cian, sombra: P.azul },
  { cielo: P.verdeOsc, horizonte: P.verde, cuerpo: P.lima, luz: P.blanco, sombra: P.verde },
  { cielo: P.grisOsc, horizonte: P.gris, cuerpo: P.amarillo, luz: P.blanco, sombra: P.naranja },
  { cielo: P.azul, horizonte: P.grisClaro, cuerpo: P.cian, luz: P.blanco, sombra: P.celeste },
  { cielo: P.naranja, horizonte: P.amarillo, cuerpo: P.rojo, luz: P.naranja, sombra: P.morado },
  { cielo: P.rojo, horizonte: P.naranja, cuerpo: P.verde, luz: P.lima, sombra: P.verdeOsc },
];
export function generarBicho(semilla, ancho, alto, e, cerrados) {
  const r = rng('bicho' + semilla);
  const rint = (a, b) => a + Math.floor(r() * (b - a + 1));
  const mitad = ancho / 2;
  const densidad = 0.75 + r() * 0.35, estrecho = 0.45 + r() * 0.6, redondo = 0.3 + r() * 0.7;
  const centro = (alto - 1) * (0.4 + r() * 0.25);
  const rej = () => Array.from({ length: alto + 2 }, () => new Array(ancho + 2).fill(false));
  let ll = rej();
  const get = (g, x, y) => (y >= -1 && y <= alto && x >= -1 && x <= ancho ? g[y + 1][x + 1] : false);
  const set = (g, x, y, v) => { if (y >= -1 && y <= alto && x >= -1 && x <= ancho) g[y + 1][x + 1] = v; };
  for (let y = 2; y <= alto - 3; y++) for (let x = 1; x <= mitad - 1; x++) {
    const dx = (mitad - 1 - x) / (mitad - 1), dy = Math.abs(y - centro) / (alto / 2);
    if (r() < densidad - dx * estrecho - dy * dy * redondo) { set(ll, x, y, true); set(ll, ancho - 1 - x, y, true); }
  }
  for (let k = 0; k < 2; k++) {
    const nu = rej();
    for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && get(ll, x + dx, y + dy)) n++;
      set(nu, x, y, get(ll, x, y) ? n >= 2 : n >= 5 && y > 0 && y < alto - 1 && x > 0 && x < ancho - 1);
    }
    ll = nu;
  }
  let arriba = alto, abajo = 0;
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) if (get(ll, x, y)) { arriba = Math.min(arriba, y); abajo = Math.max(abajo, y); }
  if (arriba > abajo) {
    arriba = Math.floor(alto / 3); abajo = Math.floor(alto * 2 / 3);
    for (let y = arriba; y <= abajo; y++) { set(ll, mitad - 1, y, true); set(ll, mitad, y, true); }
  }
  if (r() < 0.55) {
    const x = rint(Math.max(1, mitad - 5), mitad - 2), largo = rint(2, 3);
    for (let i = 1; i <= largo; i++) { const y = arriba - i + 1, cx = x - (i - 1); if (y >= 1 && cx >= 1) { set(ll, cx, y, true); set(ll, ancho - 1 - cx, y, true); } }
  }
  if (r() < 0.6) {
    const x = rint(Math.max(1, mitad - 6), mitad - 2);
    for (let i = 1; i <= 2; i++) { const y = abajo + i; if (y <= alto - 2) { set(ll, x, y, true); set(ll, ancho - 1 - x, y, true); } }
  }
  const panza = r() < 0.5, ciclope = r() < 0.25;
  const ojoY = Math.floor(arriba + (abajo - arriba) * (0.2 + r() * 0.2));
  const ojoX = ciclope ? mitad - 1 : rint(Math.max(1, mitad - 4), mitad - 2);
  for (const [x, y] of [[ojoX, ojoY], [ojoX, ojoY + 1], [ancho - 1 - ojoX, ojoY], [ancho - 1 - ojoX, ojoY + 1]]) set(ll, x, y, true);
  const px = Array.from({ length: alto }, () => new Array(ancho).fill(null));
  const pin = (x, y, c) => { px[y][x] = c; px[y][ancho - 1 - x] = c; };
  const medio = (arriba + abajo) / 2;
  for (let y = 0; y < alto; y++) for (let x = 0; x < mitad; x++) {
    if (get(ll, x, y)) {
      let c = e.cuerpo;
      if (!get(ll, x, y - 1)) c = e.luz;
      else if (!get(ll, x, y + 1) || !get(ll, x - 1, y)) c = e.sombra;
      else if (panza && y > medio && x >= mitad - 2) c = e.luz;
      else if (r() < 0.06) c = e.sombra;
      pin(x, y, c);
    } else if (get(ll, x, y - 1) || get(ll, x, y + 1) || get(ll, x - 1, y) || get(ll, x + 1, y)) pin(x, y, P.negro);
  }
  pin(ojoX, ojoY, cerrados ? e.cuerpo : P.blanco);
  pin(ojoX, ojoY + 1, P.negro);
  return px;
}
export function bichos() {
  return satPantalla((c, W, H, t) => {
    const n = Math.floor(t / 1.6), e = ELEM[n % ELEM.length];
    const parpadeo = (t % 1.6) > 1.1 && (t % 1.6) < 1.25;
    const S = 22, esc = 10;
    const ox = Math.floor((W - S * esc) / 2), oy = 22;
    // fondo de la carta: cielo y horizonte en franjas
    for (let k = 0; k < 8; k++) {
      c.fillStyle = k < 4 ? e.cielo : e.horizonte;
      c.fillRect(0, k * (H / 8), W, H / 8 + 1);
    }
    c.fillStyle = P.negro; c.fillRect(0, H - 40, W, 40);
    const px = generarBicho(n, S, S, e, parpadeo);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (px[y][x]) { c.fillStyle = px[y][x]; c.fillRect(ox + x * esc, oy + y * esc, esc, esc); }
    escribir(c, 'SEMILLA ' + n, 12, H - 28, P.blanco, 3);
  }, { semilla: 'bichos', cada: 0.08, res: [480, 300] });
}

// Motor de puntuacion de Bitlatro: fichas x multi, evento a evento
export function puntuacion() {
  const ev = [
    ['CARTAS JUGADAS', 10, 4], ['+ 11 FICHAS', 21, 4], ['+ 10 FICHAS', 31, 4], ['CARTAS EN MANO', 31, 4],
    ['ACERO X1.5', 31, 6], ['JOKERS', 31, 6], ['+3 MULTI', 31, 9], ['X2 MULTI', 31, 18], ['FINAL', 31, 18],
  ];
  return satPantalla((c, W, H, t) => {
    const i = Math.floor(t / 0.9) % (ev.length + 2), e = ev[Math.min(i, ev.length - 1)];
    c.fillStyle = P.verdeOsc; c.fillRect(0, 0, W, H);
    c.fillStyle = P.negro; c.fillRect(14, 14, W - 28, 50);
    escribir(c, e[0], W / 2 - anchoTexto(e[0], 4) / 2, 22, P.blanco, 4);
    c.fillStyle = P.celeste; c.fillRect(24, 90, 180, 110);
    c.fillStyle = P.rojo; c.fillRect(W - 204, 90, 180, 110);
    escribir(c, String(e[1]), 114 - anchoTexto(String(e[1]), 8) / 2, 126, P.blanco, 8);
    escribir(c, String(e[2]), W - 114 - anchoTexto(String(e[2]), 8) / 2, 126, P.blanco, 8);
    escribir(c, 'X', W / 2 - 10, 128, P.blanco, 7);
    const total = String(e[1] * e[2]);
    if (i >= ev.length - 1) escribir(c, total, W / 2 - anchoTexto(total, 7) / 2, 230, P.amarillo, 7);
    else escribir(c, 'FICHAS   MULTI', W / 2 - anchoTexto('FICHAS   MULTI', 3) / 2, 238, P.grisClaro, 3);
  }, { semilla: 'puntos', cada: 0.1 });
}

// Escritorio de CroquetOS: los archivos que lleva dentro
export function croquetos() {
  const archivos = ['LEEME.TXT', 'SOBRE_MI.VID', 'MAS_ALLA.DOC', 'PROPUESTA.EXE', 'VALORES.CFG', 'AUDIENCIA.DOC', 'HISTORIA.TXT', 'RED.NET'];
  const s = satPantalla((c, W, H, t) => {
    c.fillStyle = LOGO.azulOsc; c.fillRect(0, 0, W, H);
    c.fillStyle = LOGO.crema; c.fillRect(0, H - 22, W, 22);
    escribir(c, 'CROQUETOS', 8, H - 16, LOGO.granate, 2);
    archivos.forEach((a, k) => {
      const x = 14 + (k % 2) * 120, y = 12 + Math.floor(k / 2) * 62;
      c.fillStyle = k % 3 === 0 ? LOGO.verde : k % 3 === 1 ? LOGO.crema : LOGO.azul;
      c.fillRect(x + 30, y, 28, 30);
      c.fillStyle = LOGO.granate; c.fillRect(x + 30, y, 28, 5);
      escribir(c, a, x, y + 38, LOGO.crema, 2);
    });
    const abierta = Math.floor(t / 2.5) % archivos.length;
    c.fillStyle = LOGO.crema; c.fillRect(260, 40, 200, 180);
    c.fillStyle = LOGO.granate; c.fillRect(260, 40, 200, 22);
    escribir(c, archivos[abierta], 268, 46, LOGO.crema, 2);
    c.fillStyle = LOGO.azulOsc;
    for (let k = 0; k < 7; k++) c.fillRect(272, 76 + k * 18, 120 + ((k * 37 + abierta * 13) % 60), 5);
  }, { w: 1.1, h: 0.62, res: [480, 270], cada: 0.25, semilla: 'cos' });
  return s;
}

// Carta con el shader de One Last Pack: se inclina y brilla segun la rareza
export function cartaHolo() {
  const g = new THREE.Group();
  const cara = texLienzo(160, 224, (c, W, H) => {
    c.fillStyle = '#e8ecf4'; c.fillRect(0, 0, W, H);
    c.fillStyle = P.negro; c.fillRect(6, 6, W - 12, H - 12);
    c.fillStyle = '#f4f4f4'; c.fillRect(10, 10, W - 20, H - 20);
    c.fillStyle = P.azulOsc; c.fillRect(16, 34, W - 32, 100);
    const px = generarBicho(7, 22, 22, ELEM[1], false);
    for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) if (px[y][x]) { c.fillStyle = px[y][x]; c.fillRect(25 + x * 5, 30 + y * 5, 5, 5); }
    escribir(c, 'S1', 16, 16, P.negro, 2);
    escribir(c, 'HOLO', 16, 146, P.negro, 4);
    c.fillStyle = P.grisClaro; c.fillRect(16, 172, W - 32, 3);
    escribir(c, '#', 16, 186, P.gris, 4);
  }, true);
  const mat = new THREE.MeshPhysicalMaterial({
    map: cara, roughness: 0.25, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1,
    iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620],
  });
  const carta = new THREE.Mesh(planoRedondo(0.7, 0.98, 0.05), mat);
  const dorso = new THREE.Mesh(planoRedondo(0.7, 0.98, 0.05), new THREE.MeshStandardMaterial({ color: P.rojo, roughness: 0.5 }));
  dorso.rotation.y = Math.PI; dorso.position.z = -0.004;
  g.add(carta, dorso);
  sombras(g);
  return {
    grupo: g, radio: 0.6,
    actualizar(t) { g.rotation.y = Math.sin(t * 0.7) * 0.6; g.rotation.x = Math.sin(t * 0.45) * 0.35; },
  };
}

// Ojo de Dios: un ojo que no deja de mirar el planeta de cartas
export function ojo() {
  const g = new THREE.Group();
  const iris = texLienzo(256, 128, (c, W, H) => {
    c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.5;
    const gr = c.createRadialGradient(cx, cy, 2, cx, cy, 28);
    gr.addColorStop(0, '#05070c'); gr.addColorStop(0.32, '#05070c'); gr.addColorStop(0.36, P.celeste); gr.addColorStop(0.8, P.azul); gr.addColorStop(1, P.azulOsc);
    c.fillStyle = gr; c.beginPath(); c.ellipse(cx, cy, 28, 28, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(177,62,83,0.35)'; c.lineWidth = 1;
    const r = rng('venas');
    for (let i = 0; i < 18; i++) { c.beginPath(); const y = r() * H; c.moveTo(0, y); c.bezierCurveTo(40, y + 10, 60, y - 10, 90, y + r() * 20 - 10); c.stroke(); }
  });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 24), new THREE.MeshPhysicalMaterial({ map: iris, roughness: 0.2, clearcoat: 1 }));
  bola.rotation.y = -Math.PI / 2;
  const cuerpo = new THREE.Group();
  cuerpo.add(bola);
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 10, 48), matBus());
  cuerpo.add(anillo);
  g.add(cuerpo);
  sombras(g);
  return {
    grupo: g, radio: 0.45,
    actualizar(t, ctx) {
      if (ctx?.padreMundo) { const p = ctx.padreMundo.clone(); cuerpo.lookAt(p); }
      anillo.rotation.x = t * 0.4;
    },
  };
}

// Chip de la ALU: 8 señales de control (SX ZX NX SY ZY NY F NO)
export function alu() {
  const g = new THREE.Group();
  const nombres = ['SX', 'ZX', 'NX', 'SY', 'ZY', 'NY', 'F', 'NO'];
  const chip = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.12, 0.6, 2, 0.02), new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.5 }));
  g.add(chip);
  const patas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: '#d0d4d9', metalness: 1, roughness: 0.3 }), 28);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 28; i++) { m.makeTranslation(-0.63 + (i % 14) * 0.097, -0.06, i < 14 ? 0.33 : -0.33); patas.setMatrixAt(i, m); }
  g.add(patas);
  const viva = texViva(512, 220, (c, W, H, bits) => {
    c.fillStyle = '#141417'; c.fillRect(0, 0, W, H);
    escribir(c, 'ALU · 32 OP', 18, 14, '#d9d9d2', 5);
    nombres.forEach((n, i) => {
      const x = 22 + i * 60, on = (bits >> (7 - i)) & 1;
      c.fillStyle = on ? '#ff5a4a' : '#3a1414'; c.fillRect(x, 92, 40, 40);
      escribir(c, n, x + 20 - anchoTexto(n, 3) / 2, 150, '#d9d9d2', 3);
    });
    escribir(c, 'OPCODE ' + (bits & 31).toString(2).padStart(5, '0'), 18, 186, '#8fa876', 3);
  }, true);
  const tapa = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.56), new THREE.MeshStandardMaterial({
    color: '#000', emissive: '#fff', emissiveMap: viva.tex, emissiveIntensity: 1.2, roughness: 0.5,
  }));
  tapa.rotation.x = -Math.PI / 2; tapa.position.y = 0.062;
  g.add(tapa);
  sombras(g);
  let ultimo = -1;
  return {
    grupo: g, radio: 0.8,
    actualizar(t) {
      const n = Math.floor(t / 0.8);
      if (n !== ultimo) { ultimo = n; viva.pintar((Math.imul(n + 3, 2654435761) >>> 20) & 255); }
      g.rotation.y = t * 0.2;
    },
  };
}

// Camara de ARGOS: Raspberry Pi con la camara NoIR
export function picam() {
  const g = new THREE.Group();
  const placaT = texLienzo(340, 224, (c, W, H) => {
    c.fillStyle = '#17643a'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2c8a52'; c.lineWidth = 2;
    const r = rng('pi');
    for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(r() * W, r() * H); c.lineTo(r() * W, r() * H); c.stroke(); }
    c.fillStyle = '#d4af37'; for (let x = 20; x < 320; x += 12) { c.fillRect(x, 8, 6, 6); c.fillRect(x, 20, 6, 6); }
  });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.03, 0.56, 2, 0.02), [
    new THREE.MeshStandardMaterial({ color: '#17643a' }), new THREE.MeshStandardMaterial({ color: '#17643a' }),
    new THREE.MeshStandardMaterial({ map: placaT, roughness: 0.45 }), new THREE.MeshStandardMaterial({ color: '#17643a' }),
    new THREE.MeshStandardMaterial({ color: '#17643a' }), new THREE.MeshStandardMaterial({ color: '#17643a' }),
  ]));
  const negro = new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.5 });
  const metal = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.9, roughness: 0.3 });
  for (const [x, z, w, h, d, mat] of [[0, 0, 0.18, 0.03, 0.18, negro], [0.3, 0.12, 0.2, 0.14, 0.16, metal], [0.3, -0.12, 0.2, 0.14, 0.16, metal], [-0.3, -0.16, 0.12, 0.1, 0.12, metal]]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.01), mat);
    b.position.set(x, 0.015 + h / 2, z);
    g.add(b);
  }
  const cam = new THREE.Group();
  cam.add(new THREE.Mesh(new RoundedBoxGeometry(0.25, 0.02, 0.25, 2, 0.01), new THREE.MeshStandardMaterial({ color: '#1f6b3f' })));
  const lente = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 24), negro);
  lente.position.y = 0.05;
  cam.add(lente);
  const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), new THREE.MeshPhysicalMaterial({ color: '#2a1030', roughness: 0.05, metalness: 0.5, clearcoat: 1, iridescence: 1 }));
  vidrio.rotation.x = -Math.PI / 2; vidrio.position.y = 0.091;
  cam.add(vidrio);
  cam.position.set(-0.2, 0.32, 0.1);
  cam.rotation.x = 0.4;
  g.add(cam);
  const cinta = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.004), new THREE.MeshStandardMaterial({ color: '#d9c58a' }));
  cinta.position.set(-0.2, 0.16, 0.0); cinta.rotation.x = 0.4;
  g.add(cinta);
  sombras(g);
  return { grupo: g, radio: 0.55, actualizar(t) { g.rotation.y = t * 0.25; g.rotation.z = Math.sin(t * 0.3) * 0.2; } };
}

// Satelite sencillo (OrbiNet y repetidores)
export function satelite({ escala = 0.8, apunta = null } = {}) {
  const g = cuerpoSat(escala, true);
  sombras(g);
  return {
    grupo: g, radio: 0.7 * escala, apunta,
    actualizar(t, ctx) {
      if (ctx?.objetivo) g.lookAt(ctx.objetivo); else g.rotation.y = t * 0.3;
    },
  };
}

// Fases de Cronolife: modulos que aun no existen, en plano holografico
const FORMAS_FASE = {
  orbital: () => [new THREE.TorusGeometry(0.42, 0.1, 10, 28), new THREE.CylinderGeometry(0.1, 0.1, 0.9, 12)],
  tripulada: () => [new THREE.ConeGeometry(0.3, 0.42, 20), new THREE.CylinderGeometry(0.3, 0.3, 0.3, 20)],
  lunar: () => [new THREE.BoxGeometry(0.5, 0.3, 0.5), new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), new THREE.SphereGeometry(0.2, 16, 8)],
  interplanetaria: () => [new THREE.CylinderGeometry(0.14, 0.14, 1.4, 14), new THREE.SphereGeometry(0.24, 16, 10), new THREE.ConeGeometry(0.2, 0.3, 14)],
  colonial: () => [new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24)],
  // vista lateral: habitaciones excavadas unidas por un pozo, como un corte de tierra
  lateral: () => [new THREE.BoxGeometry(1.0, 0.04, 0.3), new THREE.BoxGeometry(0.34, 0.26, 0.3), new THREE.BoxGeometry(0.4, 0.26, 0.3), new THREE.BoxGeometry(0.1, 0.62, 0.3)],
  profunda: () => [new THREE.SphereGeometry(0.4, 20, 8, 0, Math.PI * 2, 0, Math.PI / 3), new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8), new THREE.BoxGeometry(0.18, 0.18, 0.18)],
};
export function fase(tipo) {
  const g = new THREE.Group();
  const geos = FORMAS_FASE[tipo]();
  const lin = new THREE.LineBasicMaterial({ color: P.cian, transparent: true, opacity: 0.85 });
  const velo = new THREE.MeshBasicMaterial({ color: P.cian, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  geos.forEach((geo, i) => {
    const m = new THREE.Group();
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 18), lin), new THREE.Mesh(geo, velo));
    if (tipo === 'orbital' && i === 1) m.rotation.x = Math.PI / 2;
    if (tipo === 'interplanetaria') m.position.y = [0, 0.75, -0.8][i];
    if (tipo === 'interplanetaria' && i === 2) m.rotation.x = Math.PI;
    if (tipo === 'tripulada') m.position.y = [0.36, 0][i];
    if (tipo === 'lateral') m.position.set([0, -0.26, 0.24, 0][i], [0.36, 0.08, -0.26, -0.05][i], 0);
    if (tipo === 'lunar') m.position.y = [0, -0.3, 0.3][i];
    if (tipo === 'profunda') { m.position.y = [0.2, -0.15, -0.5][i]; if (i === 0) m.rotation.x = Math.PI; }
    g.add(m);
  });
  return { grupo: g, radio: 0.55, actualizar(t) { g.rotation.y = t * 0.25; lin.opacity = 0.6 + Math.sin(t * 2) * 0.2; } };
}

// Satelites de Colony-Craft y su enlace: el repetidor apunta a Cronolife
export function repetidor() {
  return satelite({ escala: 0.9 });
}
