// La coleccion: un cofre del tesoro de tablas y flejes que se abre solo y deja
// ver las cartas dentro. Contenido real pendiente.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, texLienzo, texRelieve, planoRedondo, sombras } from '../sistema/base.js';

export const id = 'coleccion';
export const nombre = 'Colección: el cofre';
export const nota = 'Sin contenido real todavía: las cartas de dentro son genéricas.';

function tablas() {
  const r = rng('tablas cofre');
  const map = texLienzo(512, 512, (c, W, H) => {
    for (let y = 0; y < H; y += 64) {
      const tono = 95 + r() * 30;
      c.fillStyle = `rgb(${tono + 30},${tono - 5},${tono - 45})`; c.fillRect(0, y, W, 64);
      for (let i = 0; i < 14; i++) {
        c.strokeStyle = `rgba(50,25,10,${0.2 + r() * 0.3})`; c.lineWidth = 1 + r() * 2;
        c.beginPath(); const yy = y + r() * 64; c.moveTo(0, yy);
        for (let x = 0; x <= W; x += 32) c.lineTo(x, yy + Math.sin(x * 0.03 + i) * 3);
        c.stroke();
      }
      c.fillStyle = 'rgba(25,12,5,0.8)'; c.fillRect(0, y, W, 3);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({
    map, roughness: 0.75, bumpMap: texRelieve(128, 'tabla', (x, y, ru) => 0.5 + (ru(x * 2, y * 30, 3) - 0.5) * 0.7), bumpScale: 1.4,
  });
}

export function crear() {
  const raiz = new THREE.Group();
  const madera = tablas();
  const hierro = new THREE.MeshStandardMaterial({ color: '#3b3a3c', metalness: 0.85, roughness: 0.45 });
  const oro = new THREE.MeshStandardMaterial({ color: '#d9a93a', metalness: 1, roughness: 0.25 });
  const W = 1.6, D = 1.0, H = 0.75;

  // caja abierta por arriba
  const caja = new THREE.Group();
  const fondo = new THREE.Mesh(new RoundedBoxGeometry(W, 0.08, D, 2, 0.02), madera);
  fondo.position.y = 0.04;
  caja.add(fondo);
  for (const [x, z, w, d] of [[0, D / 2 - 0.04, W, 0.08], [0, -D / 2 + 0.04, W, 0.08], [W / 2 - 0.04, 0, 0.08, D], [-W / 2 + 0.04, 0, 0.08, D]]) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(w, H, d, 2, 0.02), madera);
    p.position.set(x, H / 2, z);
    caja.add(p);
  }
  // flejes
  for (const x of [-0.55, 0.55]) {
    const f = new THREE.Mesh(new RoundedBoxGeometry(0.1, H + 0.02, D + 0.04, 2, 0.015), hierro);
    f.position.set(x, H / 2, 0);
    caja.add(f);
  }
  for (const y of [0.12, H - 0.08]) {
    const f = new THREE.Mesh(new RoundedBoxGeometry(W + 0.03, 0.07, D + 0.03, 2, 0.015), hierro);
    f.position.y = y;
    caja.add(f);
  }
  // cerradura
  const cerradura = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.22, 0.05, 2, 0.02), oro);
  cerradura.position.set(0, H - 0.12, D / 2 + 0.03);
  caja.add(cerradura);
  const ojo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), new THREE.MeshBasicMaterial({ color: '#0a0806' }));
  ojo.rotation.x = Math.PI / 2; ojo.position.set(0, H - 0.13, D / 2 + 0.056);
  caja.add(ojo);

  // cartas de dentro, de pie y un poco inclinadas
  const r = rng('cartas cofre');
  const colores = ['#b13e53', '#3b5dc9', '#ffcd75', '#38b764', '#ef7d57', '#41a6f6'];
  const geoC = planoRedondo(0.3, 0.42, 0.02);
  for (let i = 0; i < 18; i++) {
    const tex = texLienzo(96, 134, (c, w, h) => {
      c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h);
      c.fillStyle = colores[i % colores.length]; c.fillRect(6, 6, w - 12, h * 0.58);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(8, h * 0.7, w - 16, 5); c.fillRect(8, h * 0.8, w - 30, 5);
    });
    const m = new THREE.Mesh(geoC, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, side: THREE.DoubleSide }));
    m.position.set(-0.6 + (i % 9) * 0.15, 0.3 + r() * 0.15, i < 9 ? 0.18 : -0.18);
    m.rotation.set(-0.15 + r() * 0.3, (r() - 0.5) * 0.3, (r() - 0.5) * 0.4);
    caja.add(m);
  }
  // brillo dorado que sale al abrir
  const luzDentro = new THREE.PointLight('#ffcf6a', 0, 3, 2);
  luzDentro.position.set(0, H, 0);
  caja.add(luzDentro);
  raiz.add(caja);

  // tapa abombada con bisagra atras
  const tapa = new THREE.Group();
  const maderaTapa = madera.clone();
  maderaTapa.side = THREE.DoubleSide;
  const curva = new THREE.Mesh(new THREE.CylinderGeometry(D / 2, D / 2, W, 32, 1, false, 0, Math.PI), maderaTapa);
  curva.rotation.z = Math.PI / 2;
  curva.position.z = D / 2;
  tapa.add(curva);
  for (const s of [-1, 1]) {
    const lado = new THREE.Mesh(new THREE.CircleGeometry(D / 2, 32, 0, Math.PI), maderaTapa);
    lado.rotation.y = s * Math.PI / 2;
    lado.position.set(s * W / 2, 0, D / 2);
    tapa.add(lado);
  }
  for (const x of [-0.55, 0.55]) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(D / 2 + 0.01, 0.035, 8, 32, Math.PI), hierro);
    f.rotation.y = Math.PI / 2;
    f.position.set(x, 0, D / 2);
    tapa.add(f);
  }
  tapa.position.set(0, H, -D / 2);
  raiz.add(tapa);

  sombras(raiz);
  raiz.position.y = -0.5;
  const pivote = new THREE.Group();
  pivote.add(raiz);
  pivote.rotation.set(0.35, -0.5, 0.06);
  pivote.scale.setScalar(1.05);

  function actualizar(t) {
    // se abre, se queda abierto un rato y se cierra
    const ciclo = t % 12;
    let a = 0;
    if (ciclo < 2) a = ciclo / 2; else if (ciclo < 8) a = 1; else if (ciclo < 10) a = 1 - (ciclo - 8) / 2;
    const s = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
    tapa.rotation.x = -s * 1.7;
    luzDentro.intensity = s * 1.4;
    pivote.rotation.y = -0.4 + Math.sin(t * 0.15) * 0.25;
  }
  return { grupo: pivote, actualizar, radio: 1.3 };
}
