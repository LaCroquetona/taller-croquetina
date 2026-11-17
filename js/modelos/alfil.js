// ALFIL TCG: una carta sola, lejos, olvidada. Escarcha encima y un alfil en
// el dorso. El diseño del dorso real esta pendiente.
import * as THREE from 'three';
import { rng, texLienzo, rectRedondo, planoRedondo, sombras } from '../sistema/base.js';

export const id = 'alfil';
export const nombre = 'ALFIL TCG: la carta olvidada';
export const nota = 'Dorso provisional: falta el diseño real de las cartas.';

function silueta(c, x, y, s, color) {
  c.fillStyle = color;
  c.beginPath(); c.arc(x, y - 1.55 * s, 0.12 * s, 0, 7); c.fill();          // bolita
  c.beginPath(); c.ellipse(x, y - 1.05 * s, 0.32 * s, 0.45 * s, 0, 0, 7); c.fill(); // mitra
  c.fillRect(x - 0.24 * s, y - 0.68 * s, 0.48 * s, 0.1 * s);                // cuello
  c.beginPath(); c.moveTo(x - 0.2 * s, y - 0.6 * s); c.lineTo(x + 0.2 * s, y - 0.6 * s); c.lineTo(x + 0.36 * s, y - 0.1 * s); c.lineTo(x - 0.36 * s, y - 0.1 * s); c.fill();
  c.fillRect(x - 0.5 * s, y - 0.12 * s, 1.0 * s, 0.18 * s);                  // base
  c.globalCompositeOperation = 'destination-out';
  c.lineWidth = 0.07 * s; c.beginPath(); c.moveTo(x + 0.06 * s, y - 1.3 * s); c.lineTo(x - 0.16 * s, y - 0.92 * s); c.stroke();
  c.globalCompositeOperation = 'source-over';
}

function escarcha(c, W, H, semilla) {
  const r = rng(semilla);
  for (let i = 0; i < 120; i++) {
    const x = r() * W, y = r() * H, l = 6 + r() * 26;
    c.strokeStyle = `rgba(230,244,255,${0.15 + r() * 0.35})`; c.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + r() * 0.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  }
  const g = c.createRadialGradient(W * 0.3, H * 0.8, 10, W * 0.3, H * 0.8, W);
  g.addColorStop(0, 'rgba(220,236,250,0.4)'); g.addColorStop(1, 'rgba(220,236,250,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

export function crear() {
  const grupo = new THREE.Group();
  const AN = 1.0, AL = 1.4;
  const cara = texLienzo(500, 700, (c, W, H) => {
    c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2b2a33'; c.fillRect(22, 22, W - 44, H - 44);
    c.fillStyle = '#d6cfbc'; c.fillRect(40, 110, W - 80, 300);
    silueta(c, W / 2, 380, 120, '#2b2a33');
    c.fillStyle = '#e8e4d8'; c.font = '600 46px Jost, "Segoe UI", sans-serif'; c.textAlign = 'center';
    c.fillText('ALFIL', W / 2, 80);
    c.fillStyle = 'rgba(232,228,216,0.35)';
    for (let k = 0; k < 4; k++) c.fillRect(60, 460 + k * 46, W - 120 - k * 40, 14);
    escarcha(c, W, H, 'cara');
  });
  const dorso = texLienzo(500, 700, (c, W, H) => {
    c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3a2f4a'; c.fillRect(22, 22, W - 44, H - 44);
    // tablero de ajedrez en diagonal
    c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 4);
    for (let y = -8; y < 8; y++) for (let x = -8; x < 8; x++) { if ((x + y) & 1) { c.fillStyle = 'rgba(232,228,216,0.12)'; c.fillRect(x * 40, y * 40, 40, 40); } }
    c.restore();
    c.fillStyle = '#e8e4d8'; c.beginPath(); c.arc(W / 2, H / 2, 140, 0, 7); c.fill();
    silueta(c, W / 2, H / 2 + 95, 90, '#3a2f4a');
    escarcha(c, W, H, 'dorso');
  });
  const geo = planoRedondo(AN, AL, 0.06);
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: cara, roughness: 0.6 }));
  f.position.z = 0.006;
  const b = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dorso, roughness: 0.6 }));
  b.rotation.y = Math.PI; b.position.z = -0.006;
  const canto = new THREE.Mesh(new THREE.ExtrudeGeometry(rectRedondo(AN, AL, 0.06), { depth: 0.012, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color: '#d9d4c6' }));
  canto.position.z = -0.006;
  grupo.add(f, b, canto);
  // polvo y escarcha flotando alrededor
  const r = rng('polvo alfil');
  const pos = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i++) pos.set([(r() - 0.5) * 2.6, (r() - 0.5) * 2.8, (r() - 0.5) * 1.4], i * 3);
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const polvo = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#cfe3f5', size: 0.025, transparent: true, opacity: 0.7, depthWrite: false }));
  grupo.add(polvo);
  sombras(grupo);
  grupo.rotation.set(0.15, 0.4, 0.22);

  function actualizar(t) {
    grupo.rotation.y = 0.4 + t * 0.09;
    grupo.rotation.z = 0.22 + Math.sin(t * 0.2) * 0.05;
    polvo.rotation.y = -t * 0.05;
  }
  return { grupo, actualizar, radio: 1.0 };
}
