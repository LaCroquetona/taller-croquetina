// Colony-Craft: una estacion espacial a medio montar. El juego plantea
// "estaciones modulo a modulo" y esta en fase 0 de diseño, asi que hay modulos
// ya construidos y otros que todavia son plano (alambre cian). Un brazo robotico
// va montando el siguiente. Celosia con alas solares que siguen al sol,
// radiadores con aletas, una capsula atracada y luces de posicion.
import * as THREE from 'three';
import { rng, texLienzo, sombras, fundirPorMaterial } from '../sistema/base.js';

export const id = 'colony';
export const nombre = 'Colony-Craft: estación módulo a módulo';
export const nota = 'Fase 0: unos módulos ya existen y otros siguen siendo plano.';

const PLANO = '#6fc3df';

// Casco: paneles de manta térmica blanca con costuras, remaches y pasamanos
function texCasco(semilla, franja) {
  const r = rng(semilla);
  return texLienzo(1024, 512, (c, W, H) => {
    c.fillStyle = '#e4e2dc'; c.fillRect(0, 0, W, H);
    // paneles con un tono distinto cada uno
    const cols = 8, filas = 4;
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
      const v = 214 + Math.floor(r() * 26);
      c.fillStyle = `rgb(${v},${v - 2},${v - 8})`;
      c.fillRect(i * W / cols + 3, j * H / filas + 3, W / cols - 6, H / filas - 6);
      // arrugas de la manta
      c.strokeStyle = 'rgba(0,0,0,0.05)'; c.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const x = i * W / cols + r() * W / cols, y = j * H / filas + r() * H / filas;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y + 10 - r() * 20, x + 40 + r() * 30, y + r() * 10); c.stroke();
      }
    }
    // costuras
    c.fillStyle = 'rgba(60,60,60,0.35)';
    for (let i = 0; i <= cols; i++) c.fillRect(i * W / cols - 1.5, 0, 3, H);
    for (let j = 0; j <= filas; j++) c.fillRect(0, j * H / filas - 1.5, W, 3);
    // remaches
    c.fillStyle = 'rgba(80,80,80,0.5)';
    for (let i = 0; i <= cols; i++) for (let y = 10; y < H; y += 22) { c.beginPath(); c.arc(i * W / cols, y, 2, 0, 7); c.fill(); }
    // pasamanos amarillos
    c.fillStyle = '#d3a23a';
    for (let k = 0; k < 5; k++) { const x = r() * W, y = r() * H; c.fillRect(x, y, 70, 6); c.fillRect(x, y, 6, 14); c.fillRect(x + 64, y, 6, 14); }
    if (franja) { c.fillStyle = franja; c.fillRect(0, H * 0.46, W, 16); }
  });
}

// Modulo cilindrico con extremos troncocónicos y anillos de atraque
function modulo(largo, radio, tex) {
  const g = new THREE.Group();
  const casco = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.1 });
  const gris = new THREE.MeshStandardMaterial({ color: '#b3b6bb', metalness: 0.7, roughness: 0.35 });
  const cil = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, largo, 32, 1, true), casco);
  cil.rotation.z = Math.PI / 2;
  g.add(cil);
  for (const s of [-1, 1]) {
    const cono = new THREE.Mesh(new THREE.CylinderGeometry(radio * 0.62, radio, radio * 0.42, 32, 1, true), gris);
    cono.rotation.z = -s * Math.PI / 2;
    cono.position.x = s * (largo / 2 + radio * 0.21);
    g.add(cono);
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.6, radio * 0.07, 8, 28), gris);
    anillo.rotation.y = Math.PI / 2;
    anillo.position.x = s * (largo / 2 + radio * 0.42);
    g.add(anillo);
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(radio * 0.6, 28), gris);
    tapa.rotation.y = s * Math.PI / 2;
    tapa.position.x = s * (largo / 2 + radio * 0.42);
    g.add(tapa);
  }
  // aros de refuerzo
  for (let k = -1; k <= 1; k++) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(radio + 0.008, 0.014, 6, 32), gris);
    aro.rotation.y = Math.PI / 2;
    aro.position.x = k * largo / 3;
    g.add(aro);
  }
  return g;
}

// El mismo modulo pero en plano: solo aristas y un velo muy suave
function moduloPlano(largo, radio) {
  const g = new THREE.Group();
  const lin = new THREE.LineBasicMaterial({ color: PLANO, transparent: true, opacity: 0.8 });
  const velo = new THREE.MeshBasicMaterial({ color: PLANO, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide });
  const geo = new THREE.CylinderGeometry(radio, radio, largo, 16, 3);
  const m = new THREE.Group();
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), lin), new THREE.Mesh(geo, velo));
  for (let k = 0; k <= 3; k++) {
    const aro = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CircleGeometry(radio, 24)), lin);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = -largo / 2 + k * largo / 3;
    m.add(aro);
  }
  m.rotation.z = Math.PI / 2;
  g.add(m);
  return { grupo: g, lin };
}

function celosia(largo) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#c3c6cc', metalness: 0.8, roughness: 0.35 });
  const a = 0.13;
  for (const [y, z] of [[a, a], [a, -a], [-a, a], [-a, -a]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.026, 0.026), mat);
    b.position.set(0, y, z);
    g.add(b);
  }
  const n = Math.round(largo / 0.26);
  for (let i = 0; i <= n; i++) {
    const x = -largo / 2 + i * largo / n;
    for (const [y, z, rx] of [[a, 0, 0], [-a, 0, 0], [0, a, Math.PI / 2], [0, -a, Math.PI / 2]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, a * 2), mat);
      b.position.set(x, y, z);
      b.rotation.x = rx;
      g.add(b);
    }
    if (i < n) for (const z of [a, -a]) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.011, Math.hypot(largo / n, a * 2), 0.011), mat);
      d.position.set(x + largo / n / 2, 0, z);
      d.rotation.z = (z > 0 ? 1 : -1) * Math.atan2(largo / n, a * 2);
      g.add(d);
    }
  }
  return g;
}

let matCeldas = null;
function alaSolar() {
  matCeldas ||= new THREE.MeshStandardMaterial({
    map: texLienzo(256, 1024, (c, W, H) => {
      c.fillStyle = '#9aa0a8'; c.fillRect(0, 0, W, H);
      for (let y = 8; y < H - 8; y += 24) for (let x = 8; x < W - 8; x += 24) {
        c.fillStyle = '#132a57'; c.fillRect(x, y, 22, 22);
        c.fillStyle = 'rgba(150,190,255,0.22)'; c.fillRect(x, y + 10, 22, 1); c.fillRect(x + 10, y, 1, 22);
      }
      c.fillStyle = '#c9a24a'; for (let y = 0; y < H; y += 192) c.fillRect(0, y, W, 4);
    }),
    metalness: 0.5, roughness: 0.28,
  });
  const dorso = new THREE.MeshStandardMaterial({ color: '#c7a254', metalness: 0.6, roughness: 0.4 });
  const borde = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.7, roughness: 0.35 });
  const g = new THREE.Group();
  // dos mantas separadas por el mástil, como un ala de verdad
  for (const x of [-0.24, 0.24]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 2.4), [borde, borde, matCeldas, dorso, borde, borde]);
    p.position.set(x, 0, 1.45);
    g.add(p);
  }
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.6, 6), borde);
  mastil.rotation.x = Math.PI / 2; mastil.position.z = 1.4;
  g.add(mastil);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.08), borde);
  caja.position.z = 2.66;
  g.add(caja);
  return g;
}

function radiador() {
  const tex = texLienzo(128, 256, (c, W, H) => {
    c.fillStyle = '#f2f1ec'; c.fillRect(0, 0, W, H);
    for (let x = 4; x < W; x += 16) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, 0, 3, H); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 0, W, 4); c.fillRect(0, H - 4, W, 4);
  });
  return new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.014, 1.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }));
}

export function crear() {
  const raiz = new THREE.Group();
  const grupo = new THREE.Group();
  raiz.add(grupo);
  const gris = new THREE.MeshStandardMaterial({ color: '#b3b6bb', metalness: 0.7, roughness: 0.35 });
  // como en la ISS, los modulos van en cruz con la celosia, no paralelos a ella
  const pila = new THREE.Group();
  pila.rotation.y = Math.PI / 2;
  grupo.add(pila);

  // nodo central con sus puertos
  const nodo = new THREE.Mesh(new THREE.SphereGeometry(0.33, 28, 18), new THREE.MeshStandardMaterial({ map: texCasco('nodo'), roughness: 0.6 }));
  pila.add(nodo);
  for (const [x, y, z, rx, rz] of [[0, 0.36, 0, 0, 0], [0, -0.36, 0, 0, 0], [0, 0, 0.36, Math.PI / 2, 0], [0, 0, -0.36, Math.PI / 2, 0]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 24), gris);
    p.position.set(x, y, z); p.rotation.set(rx, 0, rz);
    pila.add(p);
  }

  // modulos ya construidos: laboratorio (franja roja) y habitat
  const lab = modulo(1.4, 0.3, texCasco('lab', '#a3262a'));
  lab.position.x = -1.08;
  pila.add(lab);
  const hab = modulo(1.0, 0.27, texCasco('hab'));
  hab.position.x = 0.9;
  pila.add(hab);
  // modulo corto hacia delante
  const esclusa = modulo(0.5, 0.2, texCasco('esclusa', '#3b5a8c'));
  esclusa.rotation.y = Math.PI / 2;
  esclusa.position.z = 0.7;
  pila.add(esclusa);

  // los que aun son plano: detras del nodo y al final del habitat
  const planos = [];
  const p1 = moduloPlano(1.2, 0.28);
  p1.grupo.rotation.y = Math.PI / 2;
  p1.grupo.position.z = -1.02;
  const p2 = moduloPlano(0.9, 0.24);
  p2.grupo.position.x = 2.06;
  for (const p of [p1, p2]) { pila.add(p.grupo); planos.push(p); }

  // capsula atracada abajo
  const capsula = new THREE.Group();
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.25, 0.36, 24), new THREE.MeshStandardMaterial({ map: texCasco('capsula'), roughness: 0.5 }));
  capsula.add(cono);
  const escudo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 6, 0, Math.PI * 2, 0, 0.5), new THREE.MeshStandardMaterial({ color: '#3a2c22', roughness: 0.85 }));
  escudo.rotation.x = Math.PI; escudo.position.y = -0.13;
  capsula.add(escudo);
  capsula.position.set(0, -0.62, 0);
  capsula.rotation.x = Math.PI;
  pila.add(capsula);

  // celosia por encima, con las alas en los extremos
  const cel = fundirPorMaterial(celosia(4.8));
  cel.position.set(0, 0.64, 0);
  grupo.add(cel);
  const soporte = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), gris);
  soporte.position.set(0, 0.5, 0);
  grupo.add(soporte);
  const alas = [];
  for (const x of [-2.2, -1.25, 1.25, 2.2]) {
    const giro = new THREE.Group();
    giro.position.set(x, 0.64, 0);
    for (const s of [1, -1]) {
      const a = alaSolar();
      a.rotation.y = s > 0 ? 0 : Math.PI;
      giro.add(a);
    }
    const junta = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 12), gris);
    junta.rotation.x = Math.PI / 2;
    giro.add(junta);
    grupo.add(giro);
    alas.push(giro);
  }
  // radiadores en el centro de la celosia
  for (const s of [-1, 1]) {
    const rad = radiador();
    rad.position.set(s * 0.72, 0.64 + 0.5, 0);
    rad.rotation.set(Math.PI / 2, 0, 0);
    grupo.add(rad);
  }

  // brazo robotico que va montando el modulo en plano de detras
  const brazo = new THREE.Group();
  const blanco = new THREE.MeshStandardMaterial({ color: '#efeee9', roughness: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), gris);
  brazo.add(base);
  const hombro = new THREE.Group(); hombro.position.y = 0.04; brazo.add(hombro);
  const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.7, 10), blanco);
  seg1.position.y = 0.35; hombro.add(seg1);
  const codo = new THREE.Group(); codo.position.y = 0.7; hombro.add(codo);
  codo.add(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), gris));
  const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 10), blanco);
  seg2.position.y = 0.31; codo.add(seg2);
  const mano = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.08, 10), gris);
  mano.position.y = 0.64; codo.add(mano);
  brazo.position.set(-0.6, 0.78, -0.12);
  grupo.add(brazo);

  // luces de posicion
  const luces = [];
  for (const [x, y, z, col] of [[-2.4, 0.64, 0, '#ff3b3b'], [2.4, 0.64, 0, '#3bff6a'], [0, 0.42, 0.12, '#ffffff']]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), new THREE.MeshBasicMaterial({ color: col }));
    l.position.set(x, y, z);
    l.userData.sombra = false;
    grupo.add(l);
    luces.push(l);
  }

  sombras(grupo);
  for (const l of luces) l.castShadow = false;
  for (const p of planos) p.grupo.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  grupo.scale.setScalar(0.6);
  raiz.rotation.set(0.35, 0.4, 0.12);

  const sol = new THREE.Vector3(), local = new THREE.Vector3();
  function actualizar(t) {
    raiz.rotation.y = 0.4 + t * 0.03;
    // las alas giran sobre la celosia para mirar al sol (en el origen)
    grupo.worldToLocal(local.copy(sol));
    const ang = Math.atan2(local.z, local.y - 0.64);
    for (const a of alas) a.rotation.x = ang;
    // el brazo se mueve despacio hacia el modulo que falta
    hombro.rotation.x = -0.9 + Math.sin(t * 0.35) * 0.18;
    hombro.rotation.y = Math.sin(t * 0.2) * 0.25;
    codo.rotation.x = -1.2 + Math.sin(t * 0.35 + 1) * 0.25;
    for (const p of planos) p.lin.opacity = 0.55 + Math.sin(t * 1.6) * 0.25;
    luces[0].visible = (t % 1.6) < 0.12;
    luces[1].visible = (t % 1.6) > 0.8 && (t % 1.6) < 0.92;
    luces[2].visible = (t % 2.4) < 0.08;
  }
  return { grupo: raiz, actualizar, radio: 1.7 };
}
