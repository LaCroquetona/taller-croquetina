// Origenes: el cinturon de asteroides de los proyectos de infancia y los
// perdidos, y en un punto del cinturon las piezas que se recuerdan: el
// telescopio, un engranaje de Tipex, la peonza, la estructura de churros de
// papel, una pieza de Lego y la perspectiva a mano alzada.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, roca, texLienzo, sombras } from '../sistema/base.js';

export const id = 'origenes';
export const nombre = 'Orígenes: piezas del cinturón';
export const nota = 'Objetos de lo que cuenta el dossier; sin fotos todavía.';

// El cinturon entero: rocas instanciadas en un anillo grueso (se pone en el mundo)
export function cinturon({ a0 = 47, a1 = 54, n = 900 } = {}) {
  const r = rng('cinturon');
  const geos = [roca(1, 1, 'r1', 0.35), roca(1, 1, 'r2', 0.4), roca(1, 1, 'r3', 0.3)];
  const mat = new THREE.MeshStandardMaterial({ color: '#5f5851', roughness: 0.95, flatShading: true });
  const mallas = geos.map((g) => new THREE.InstancedMesh(g, mat, Math.ceil(n / 3)));
  const datos = [];
  for (let i = 0; i < n; i++) {
    const rad = a0 + Math.pow(r(), 0.8) * (a1 - a0);
    datos.push({
      m: mallas[i % 3], k: Math.floor(i / 3), rad, ang: r() * Math.PI * 2, alto: (r() - 0.5) * 2.2,
      tam: 0.05 + Math.pow(r(), 3) * 0.32, vel: 3.2 * Math.pow(rad, -1.5),
      rot: new THREE.Euler(r() * 6, r() * 6, r() * 6), giro: (r() - 0.5) * 0.8,
    });
  }
  const g = new THREE.Group();
  g.add(...mallas);
  for (const m of mallas) { m.receiveShadow = true; m.frustumCulled = false; }
  const d = new THREE.Object3D();
  return {
    grupo: g,
    actualizar(t) {
      for (const p of datos) {
        const a = p.ang + t * p.vel;
        d.position.set(Math.cos(a) * p.rad, p.alto, -Math.sin(a) * p.rad);
        d.rotation.set(p.rot.x + t * p.giro, p.rot.y, p.rot.z + t * p.giro * 0.5);
        d.scale.setScalar(p.tam);
        d.updateMatrix();
        p.m.setMatrixAt(p.k, d.matrix);
      }
      for (const m of mallas) m.instanceMatrix.needsUpdate = true;
    },
  };
}

function telescopio() {
  const g = new THREE.Group();
  const blanco = new THREE.MeshStandardMaterial({ color: '#ecebe6', roughness: 0.4 });
  const negro = new THREE.MeshStandardMaterial({ color: '#1a1a1e', roughness: 0.5 });
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.05, 28), blanco);
  tubo.rotation.z = Math.PI / 2 - 0.5;
  tubo.position.y = 0.6;
  g.add(tubo);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.12, 28, 1, true), negro);
  boca.rotation.copy(tubo.rotation);
  // el tubo apunta arriba a la izquierda: boca arriba, ocular abajo
  boca.position.set(-0.43, 0.83, 0);
  g.add(boca);
  const ocular = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12), negro);
  ocular.position.set(0.36, 0.5, 0.06);
  ocular.rotation.z = -0.4;
  g.add(ocular);
  for (let k = 0; k < 3; k++) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 6), negro);
    const a = k * Math.PI * 2 / 3;
    pata.position.set(Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16);
    pata.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
    g.add(pata);
  }
  return g;
}

function engranaje() {
  const forma = new THREE.Shape();
  const n = 14, r1 = 0.32, r2 = 0.4;
  for (let i = 0; i < n * 2; i++) {
    const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r1 : r2;
    if (i === 0) forma.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    forma.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    forma.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr);
  }
  const hueco = new THREE.Path(); hueco.absarc(0, 0, 0.08, 0, Math.PI * 2, true);
  forma.holes.push(hueco);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: '#f0f0ea', roughness: 0.35 }));
  return m;
}

function peonza() {
  const perfil = [[0, -0.32], [0.03, -0.3], [0.2, -0.05], [0.26, 0.04], [0.24, 0.09], [0.08, 0.12], [0.04, 0.2], [0.04, 0.3], [0, 0.31]].map(([x, y]) => new THREE.Vector2(x, y));
  const tex = texLienzo(256, 64, (c, W, H) => {
    const cols = ['#c0392b', '#f1c40f', '#2f6fc1', '#ecf0f1'];
    for (let y = 0; y < H; y += 8) { c.fillStyle = cols[(y / 8) % 4]; c.fillRect(0, y, W, 8); }
  });
  return new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }));
}

// estructura de churros de papel enrollado, sin pegamento
function churros() {
  const g = new THREE.Group();
  const papel = new THREE.MeshStandardMaterial({ color: '#efeadf', roughness: 0.85 });
  const barra = (a, b) => {
    const v = new THREE.Vector3().subVectors(b, a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, v.length(), 8), papel);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
    g.add(m);
  };
  const s = 0.35, h = 0.5;
  const base = [[-s, 0, -s], [s, 0, -s], [s, 0, s], [-s, 0, s]].map((p) => new THREE.Vector3(...p));
  const arriba = base.map((p) => p.clone().multiplyScalar(0.7).setY(h));
  const cima = new THREE.Vector3(0, h * 1.7, 0);
  for (let i = 0; i < 4; i++) {
    barra(base[i], base[(i + 1) % 4]); barra(arriba[i], arriba[(i + 1) % 4]);
    barra(base[i], arriba[i]); barra(base[i], arriba[(i + 1) % 4]); barra(arriba[i], cima);
  }
  return g;
}

function lego() {
  const g = new THREE.Group();
  const rojo = new THREE.MeshStandardMaterial({ color: '#c91a09', roughness: 0.25 });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.38, 0.32, 2, 0.012), rojo));
  for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.06, 20), rojo);
    b.position.set(-0.24 + x * 0.16, 0.22, -0.08 + z * 0.16);
    g.add(b);
  }
  return g;
}

// perspectiva: un cubo en alambre con sus lineas de fuga hacia el horizonte
function perspectiva() {
  const g = new THREE.Group();
  const lin = new THREE.LineBasicMaterial({ color: '#f3e9d2', transparent: true, opacity: 0.85 });
  const cubo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.4, 0.4, 0.4)), lin);
  g.add(cubo);
  const fuga = [new THREE.Vector3(-1.2, 0.5, -0.6), new THREE.Vector3(1.2, 0.5, -0.6)];
  const pts = [];
  for (const f of fuga) for (const [x, y, z] of [[-0.2, 0.2, 0.2], [0.2, 0.2, 0.2], [-0.2, -0.2, 0.2], [0.2, -0.2, 0.2]]) pts.push(new THREE.Vector3(x, y, z), f);
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#8fa876', transparent: true, opacity: 0.45 })));
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.4, 0.5, -0.6), new THREE.Vector3(1.4, 0.5, -0.6)]), lin));
  return g;
}

export function crear() {
  const grupo = new THREE.Group();
  const r = rng('origenes');
  const piezas = [
    [telescopio(), [0, -0.2, 0], 1.0],
    [engranaje(), [1.3, 0.5, 0.3], 0.9],
    [peonza(), [-1.2, 0.4, 0.5], 0.9],
    [churros(), [0.6, -0.5, -1.2], 1.0],
    [lego(), [-0.7, -0.6, -1.0], 0.6],
    [perspectiva(), [0.2, 1.3, -0.4], 0.9],
  ];
  const giros = [];
  for (const [o, p, s] of piezas) {
    o.position.set(...p);
    o.scale.setScalar(s);
    o.rotation.set(r() * 0.6, r() * 6, r() * 0.6);
    grupo.add(o);
    giros.push({ o, eje: new THREE.Vector3(r() - 0.5, 1, r() - 0.5).normalize(), v: (0.1 + r() * 0.2) * (r() < 0.5 ? -1 : 1) });
  }
  // unas rocas pequeñas que acompañan
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(roca(0.06 + r() * 0.12, 1, 'acomp' + i, 0.35), new THREE.MeshStandardMaterial({ color: '#8b8278', roughness: 0.95, flatShading: true }));
    m.position.set((r() - 0.5) * 3.4, (r() - 0.5) * 2, (r() - 0.5) * 3);
    grupo.add(m);
  }
  sombras(grupo);
  let antes = 0;
  function actualizar(t) {
    const dt = Math.min(0.1, Math.max(0, t - antes)); antes = t;
    for (const g of giros) g.o.rotateOnAxis(g.eje, g.v * dt);
    giros[2].o.rotation.y += dt * 6; // la peonza gira de verdad
  }
  return { grupo, actualizar, radio: 2.2 };
}
