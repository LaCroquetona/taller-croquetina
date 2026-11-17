// Cronolife: la bitacora de la agencia. Cronolife es una forma de jugar a
// Spaceflight Simulator con una base de datos detras que guarda misiones,
// tests de piezas y cohetes y donde orbita cada cosa. El modelo es esa
// bitacora: un cuaderno de tapa dura abierto, con el registro de misiones a
// la izquierda, las trayectorias a la derecha y las pestañas de la base de
// datos asomando por el canto. Todos los datos salen del dossier.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, lienzo, afinar, texLienzo, texRelieve, sombras, fundirPorMaterial } from '../sistema/base.js';

export const id = 'cronolife';
export const nombre = 'Cronolife: bitácora';
export const nota = 'Registro de misiones y trayectorias con los datos del dossier.';

const TINTA = '#1f2a44';
const ROJO = '#a3262a';
const MANO = (px) => `italic ${px}px "Atkinson Hyperlegible", Georgia, serif`;
const MONO = (px) => `${px}px "Commit Mono", Consolas, monospace`;

// Textura que se vuelve a pintar cuando llegan las fuentes
function texConFuentes(w, h, dibujar) {
  const l = lienzo(w, h);
  const c = l.getContext('2d');
  const tex = afinar(new THREE.CanvasTexture(l));
  const pintar = () => { c.save(); dibujar(c, w, h); c.restore(); tex.needsUpdate = true; };
  pintar();
  if (document.fonts?.load) {
    Promise.all([MANO(30), MONO(24), 'bold 30px Jost'].map((f) => document.fonts.load(f).catch(() => {})))
      .then(pintar);
  }
  return tex;
}

function papel(c, W, H, semilla, izquierda) {
  const r = rng(semilla);
  c.fillStyle = '#e9e0c9'; c.fillRect(0, 0, W, H);
  // fibras y manchas suaves
  for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(120,95,60,${r() * 0.05})`; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
  for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(150,110,60,${r() * 0.05})`; c.beginPath(); c.arc(r() * W, r() * H, 40 + r() * 90, 0, 7); c.fill(); }
  // retícula de puntos, de bitácora técnica
  c.fillStyle = 'rgba(40,60,100,0.22)';
  for (let y = 60; y < H - 30; y += 32) for (let x = 40; x < W - 30; x += 32) c.fillRect(x, y, 2, 2);
  // sombra del lomo
  const g = c.createLinearGradient(izquierda ? W : 0, 0, izquierda ? W - 110 : 110, 0);
  g.addColorStop(0, 'rgba(70,45,20,0.35)'); g.addColorStop(1, 'rgba(70,45,20,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // el canto, un poco tostado
  const b = c.createLinearGradient(izquierda ? 0 : W, 0, izquierda ? 40 : W - 40, 0);
  b.addColorStop(0, 'rgba(120,80,40,0.18)'); b.addColorStop(1, 'rgba(120,80,40,0)');
  c.fillStyle = b; c.fillRect(0, 0, W, H);
}

function sello(c, x, y, rot) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.globalAlpha = 0.72;
  c.strokeStyle = ROJO; c.fillStyle = ROJO; c.lineWidth = 5;
  c.beginPath(); c.arc(0, 0, 92, 0, 7); c.stroke();
  c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.stroke();
  c.font = 'bold 30px Jost, sans-serif'; c.textAlign = 'center';
  c.fillText('CRONOLIFE', 0, 10);
  c.font = MONO(17);
  c.fillText('CANARIAS · 2005', 0, 44);
  c.fillText('AGENCIA', 0, -30);
  c.restore();
}

// Página izquierda: el registro de misiones, la flota y los tests, como tablas
function hojaRegistro() {
  return texConFuentes(1024, 1400, (c, W, H) => {
    papel(c, W, H, 'registro', true);
    c.fillStyle = TINTA; c.strokeStyle = TINTA;
    c.font = 'bold 44px Jost, sans-serif';
    c.fillText('Registro', 70, 120);
    c.font = MANO(28); c.fillStyle = 'rgba(31,42,68,0.75)';
    c.fillText('misiones = narrativa · tests = datos', 70, 166);

    const tabla = (y0, titulo, cab, filas, anchos) => {
      c.fillStyle = ROJO; c.font = 'bold 26px Jost, sans-serif';
      c.fillText(titulo, 70, y0);
      c.strokeStyle = TINTA; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(70, y0 + 18); c.lineTo(W - 70, y0 + 18); c.stroke();
      c.font = MONO(20); c.fillStyle = 'rgba(31,42,68,0.6)';
      let x = 70;
      cab.forEach((t, i) => { c.fillText(t, x, y0 + 52); x += anchos[i]; });
      c.lineWidth = 1; c.beginPath(); c.moveTo(70, y0 + 66); c.lineTo(W - 70, y0 + 66); c.stroke();
      c.font = MONO(23); c.fillStyle = TINTA;
      filas.forEach((f, k) => {
        let x2 = 70; const y = y0 + 104 + k * 48;
        f.forEach((t, i) => { c.fillText(t, x2, y); x2 += anchos[i]; });
        c.strokeStyle = 'rgba(31,42,68,0.18)'; c.beginPath(); c.moveTo(70, y + 16); c.lineTo(W - 70, y + 16); c.stroke();
      });
      return y0 + 104 + filas.length * 48;
    };

    let y = tabla(250, 'MISIONES', ['código', 'vehículo', 'resultado'], [
      ['CRO-001', 'Test-Connect-1.0', 'destruida · 4.400 m/s'],
      ['CRO-002', 'Test-Connect-2.0', 'sobrevive · 3.800 m/s'],
    ], [170, 300, 400]);
    // tachón a mano sobre la primera: la que no volvió
    c.strokeStyle = ROJO; c.lineWidth = 3;
    c.beginPath(); c.moveTo(66, 352); c.bezierCurveTo(300, 344, 600, 360, 940, 348); c.stroke();

    y = tabla(y + 90, 'VEHÍCULOS', ['nombre', 'tipo', 'Δv (m/s)'], [
      ['Tempus-1.0', 'cohete · 532 t', '7.923'],
      ['Obilan-1.0', 'orbitador', '8.694'],
      ['Obilan-1.1', 'orbitador', '8.422'],
      ['Pulsor-2.0', 'satélite', '—'],
      ['Polaris-1.0', 'satélite', '—'],
    ], [250, 330, 260]);

    y = tabla(y + 90, 'TESTS', ['código', 'qué', 'dónde'], [
      ['TEST-001', 'Δv por energía', '~1 M km del Sol'],
    ], [190, 330, 320]);

    c.font = MANO(28); c.fillStyle = 'rgba(31,42,68,0.8)';
    c.fillText('Semver: Nombre-Linaje.Versión[-Variante]', 80, y + 90);
    c.fillText('Obilan-1.0 → 1.1 → 1.0-LR', 110, y + 136);
    sello(c, W - 190, H - 170, -0.22);
  });
}

// Página derecha: trayectorias y el Δv por energía orbital
function hojaTrayectoria() {
  return texConFuentes(1024, 1400, (c, W, H) => {
    papel(c, W, H, 'trayectoria', false);
    c.fillStyle = TINTA; c.strokeStyle = TINTA; c.lineCap = 'round';
    c.font = 'bold 44px Jost, sans-serif';
    c.fillText('Trayectorias', 90, 120);
    c.font = MANO(28); c.fillStyle = 'rgba(31,42,68,0.75)';
    c.fillText('dónde orbita cada cosa', 90, 166);

    // planeta, órbita de aparcamiento, órbita destino y la transferencia
    const cx = 470, cy = 560;
    c.fillStyle = 'rgba(31,42,68,0.12)'; c.beginPath(); c.arc(cx, cy, 70, 0, 7); c.fill();
    c.lineWidth = 3; c.strokeStyle = TINTA; c.beginPath(); c.arc(cx, cy, 70, 0, 7); c.stroke();
    c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, 150, 0, 7); c.stroke();
    c.setLineDash([3, 9]); c.beginPath(); c.arc(cx, cy, 330, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = ROJO; c.lineWidth = 3.5;
    c.beginPath(); c.ellipse(cx + 90, cy, 240, 205, 0, Math.PI, 0); c.stroke();
    c.setLineDash([12, 10]); c.beginPath(); c.ellipse(cx + 90, cy, 240, 205, 0, 0, Math.PI); c.stroke(); c.setLineDash([]);
    const quema = (x, y, txt, dx) => {
      c.fillStyle = ROJO; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
      c.font = MANO(28); c.fillText(txt, x + dx, y + 8);
    };
    quema(cx - 150, cy, 'Δv₁', -70);
    quema(cx + 330, cy, 'Δv₂', 20);
    c.strokeStyle = TINTA; c.lineWidth = 2;
    for (const a of [0.6, 2.4, 4.2]) {
      const x = cx + Math.cos(a) * 150, y = cy + Math.sin(a) * 150;
      c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2);
      c.beginPath(); c.moveTo(-9, -6); c.lineTo(0, 0); c.lineTo(-9, 6); c.stroke(); c.restore();
    }
    c.fillStyle = TINTA; c.font = MANO(26);
    c.fillText('órbita de aparcamiento', cx - 150, cy + 200);
    c.fillText('transferencia', cx + 130, cy - 230);

    // la fórmula, enmarcada
    c.font = MONO(30); c.fillStyle = TINTA;
    c.fillText('Δv = √(vᵢ² + 2ΔE) − vᵢ', 110, 1010);
    c.fillText('E  = −μ / 2a', 110, 1060);
    c.lineWidth = 2; c.strokeRect(86, 966, 600, 120);
    c.font = MANO(27); c.fillStyle = 'rgba(31,42,68,0.8)';
    c.fillText('energía orbital: el encendido, puntual', 110, 1140);

    // perfil de Tempus-1.0, a lápiz
    const x0 = 820, y0 = 1260;
    c.strokeStyle = 'rgba(31,42,68,0.85)'; c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x0 - 26, y0); c.lineTo(x0 - 26, y0 - 230); c.lineTo(x0 - 18, y0 - 250); c.lineTo(x0 - 18, y0 - 360);
    c.quadraticCurveTo(x0, y0 - 430, x0 + 18, y0 - 360); c.lineTo(x0 + 18, y0 - 250); c.lineTo(x0 + 26, y0 - 230); c.lineTo(x0 + 26, y0);
    c.stroke();
    c.beginPath(); c.moveTo(x0 - 26, y0 - 230); c.lineTo(x0 + 26, y0 - 230); c.moveTo(x0 - 18, y0 - 300); c.lineTo(x0 + 18, y0 - 300); c.stroke();
    c.beginPath(); c.moveTo(x0 - 26, y0 - 40); c.lineTo(x0 - 50, y0 + 6); c.lineTo(x0 - 26, y0 - 4); c.moveTo(x0 + 26, y0 - 40); c.lineTo(x0 + 50, y0 + 6); c.lineTo(x0 + 26, y0 - 4); c.stroke();
    c.font = MANO(26); c.fillStyle = TINTA;
    c.fillText('Tempus-1.0', x0 - 200, y0 - 380);
    c.fillText('532 t', x0 - 140, y0 - 340);
  });
}

// Página curvada como en un libro abierto: sube desde el canto y cae hacia el lomo
function pagina(w, h, tex, izquierda) {
  const g = new THREE.PlaneGeometry(w, h, 40, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5;
    const d = izquierda ? u : 1 - u; // 0 en el canto, 1 en el lomo
    const z = 0.004 + Math.sin(Math.min(1, d * 1.15) * Math.PI * 0.5) * 0.045 - Math.pow(Math.max(0, d - 0.8) / 0.2, 2) * 0.05;
    p.setZ(i, z);
  }
  g.computeVertexNormals();
  g.rotateX(-Math.PI / 2);
  g.translate(izquierda ? -w / 2 : w / 2, 0, 0);
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
}

// Canto del bloque de hojas con las rayitas de las páginas
function cantoHojas() {
  const tex = texLienzo(256, 64, (c, w, h) => {
    c.fillStyle = '#ddd2b6'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(110,85,50,${0.08 + (y % 6 === 0 ? 0.1 : 0)})`; c.fillRect(0, y, w, 1); }
  });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
}

// Pestañas de la base de datos: asoman por el canto derecho
function pestana(texto, color) {
  const tex = texConFuentes(256, 96, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, w, 10);
    c.fillStyle = '#f6efdc'; c.font = 'bold 30px Jost, sans-serif'; c.textAlign = 'center';
    c.fillText(texto, w / 2 + 34, 60);
  });
  const liso = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
  const cara = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  return new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.13), [liso, liso, cara, cara, liso, liso]);
}

export function crear() {
  const raiz = new THREE.Group();
  const libro = new THREE.Group();
  raiz.add(libro);
  const W = 1.1, H = 1.5, GROSOR = 0.09;

  // tapa dura de tela azul marino con cantoneras de latón
  const tela = texLienzo(512, 512, (c, w, h) => {
    const r = rng('tela');
    c.fillStyle = '#1d2a45'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.02})`; c.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 2) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`; c.fillRect(x, 0, 1, h); }
  });
  const relTela = texRelieve(256, 'tela', (x, y, ru) => 0.5 + (ru(x * 40, y * 40, 2) - 0.5) * 0.5);
  const matTela = new THREE.MeshStandardMaterial({ map: tela, roughness: 0.85, bumpMap: relTela, bumpScale: 0.6 });
  const laton = new THREE.MeshStandardMaterial({ color: '#b99146', metalness: 0.85, roughness: 0.35 });
  const canto = cantoHojas();
  const blanco = new THREE.MeshStandardMaterial({ color: '#e6dcc4', roughness: 0.95 });
  const abre = 0.14;

  for (const s of [-1, 1]) {
    const lado = new THREE.Group();
    lado.rotation.z = s * abre;
    const tapa = new THREE.Mesh(new RoundedBoxGeometry(W + 0.07, 0.03, H + 0.08, 2, 0.012), matTela);
    tapa.position.set(s * (W + 0.07) / 2, -GROSOR - 0.015, 0);
    lado.add(tapa);
    for (const z of [-1, 1]) {
      const esq = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.12), laton);
      esq.position.set(s * (W + 0.04), -GROSOR - 0.015, z * (H / 2 + 0.02));
      esq.rotation.y = Math.PI / 4;
      lado.add(esq);
    }
    // bloque de hojas con el canto rayado
    const bloque = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, GROSOR, H - 0.02), [canto, canto, blanco, blanco, canto, canto]);
    bloque.position.set(s * (W / 2), -GROSOR / 2, 0);
    lado.add(bloque);
    lado.add(pagina(W - 0.03, H - 0.03, s < 0 ? hojaRegistro() : hojaTrayectoria(), s < 0));
    libro.add(lado);
  }

  // pestañas de la base de datos asomando por el canto derecho
  const grupoPest = new THREE.Group();
  grupoPest.rotation.z = abre;
  [['MISIONES', '#a3262a'], ['TESTS', '#3c6e57'], ['VEHÍCULOS', '#c7892e'], ['ANTENAS', '#3b5a8c']].forEach(([t, col], k) => {
    const m = pestana(t, col);
    m.position.set(W + 0.03, -0.015 - k * 0.02, -H / 2 + 0.22 + k * 0.17);
    grupoPest.add(m);
  });
  libro.add(grupoPest);

  // lomo redondo
  const lomo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, H + 0.08, 18, 1, true, Math.PI, Math.PI), matTela);
  lomo.rotation.x = Math.PI / 2;
  lomo.position.y = -GROSOR - 0.02;
  libro.add(lomo);

  // cinta de punto de libro que cae por abajo
  const geoCinta = new THREE.PlaneGeometry(0.035, 0.6, 1, 8);
  const pc = geoCinta.attributes.position;
  for (let i = 0; i < pc.count; i++) { const y = pc.getY(i); pc.setZ(i, -Math.max(0, -y) * 0.45); }
  geoCinta.computeVertexNormals();
  const cinta = new THREE.Mesh(geoCinta, new THREE.MeshStandardMaterial({ color: '#8f1d26', roughness: 0.65, side: THREE.DoubleSide }));
  cinta.rotation.x = -Math.PI / 2;
  cinta.position.set(0.04, 0.03, H / 2 + 0.28);
  libro.add(cinta);

  // portaminas apoyado en la página derecha
  const lapiz = new THREE.Group();
  const azul = new THREE.MeshStandardMaterial({ color: '#2b3e66', metalness: 0.3, roughness: 0.4 });
  const metal = new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: 0.9, roughness: 0.25 });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 12), azul);
  const agarre = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.019, 0.16, 12), metal);
  agarre.position.y = -0.46;
  const punta = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.07, 12), metal);
  punta.position.y = -0.575; punta.rotation.x = Math.PI;
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.3, 0.012), metal);
  clip.position.set(0, 0.22, 0.026);
  const pulsador = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), metal);
  pulsador.position.y = 0.42;
  lapiz.add(cuerpo, agarre, punta, clip, pulsador);
  lapiz.rotation.set(Math.PI / 2, 0, 0.75);
  lapiz.position.set(0.62, 0.075, 0.18);
  libro.add(lapiz);

  sombras(libro);
  raiz.rotation.set(0.95, 0, -0.1);
  raiz.scale.setScalar(1.15);

  function actualizar(t) {
    raiz.rotation.y = Math.sin(t * 0.18) * 0.22;
    raiz.rotation.x = 0.88 + Math.sin(t * 0.27) * 0.05;
  }
  return { grupo: raiz, actualizar, radio: 1.3 };
}
