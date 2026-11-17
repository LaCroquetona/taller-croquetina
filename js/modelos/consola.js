// MP3 casero: mini consola portatil de llavero, carcasa impresa en 3D y
// pantalla OLED monocroma de 128x64.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { LOGO, rng, ampliar, planoRedondo, texLienzo, sombras } from '../sistema/base.js';

export const id = 'consola';
export const nombre = 'MP3 casero: mini consola';
export const nota = 'Diseño propio de consola portátil, en rojo.';
const ROJO = '#c3262c';

const GLIFOS = {
  M: ['#.#', '###', '###', '#.#', '#.#'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
};

function oled() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#d6ecff';
  // "MP3" con la fuente de 3x5, al doble
  'MP3'.split('').forEach((l, i) => GLIFOS[l].forEach((fila, fy) => fila.split('').forEach((p, fx) => {
    if (p === '#') x.fillRect(6 + i * 8 + fx * 2, 5 + fy * 2, 2, 2);
  })));
  // triangulo de reproducir
  for (let i = 0; i < 7; i++) x.fillRect(112 + i, 5 + i * 0.5 | 0, 1, 10 - i);
  // barras del espectro
  const r = rng('mp3');
  for (let i = 0; i < 16; i++) {
    const h = 4 + Math.floor(r() * 22);
    x.fillRect(8 + i * 7, 46 - h, 5, h);
  }
  // barra de progreso
  x.fillRect(8, 54, 112, 1);
  x.fillRect(8, 53, 46, 3);
  x.fillRect(52, 51, 3, 7);
  return ampliar(c, 4);
}

export function crear() {
  const grupo = new THREE.Group();
  const AN = 0.92, AL = 1.5, GR = 0.26, Z = GR / 2;

  // Carcasa con las capas de la impresora 3D
  const capas = texLienzo(4, 64, (c) => {
    for (let y = 0; y < 64; y++) { c.fillStyle = y % 4 < 2 ? '#8a8a8a' : '#767676'; c.fillRect(0, y, 4, 1); }
  });
  capas.colorSpace = THREE.NoColorSpace;
  capas.wrapS = capas.wrapT = THREE.RepeatWrapping;
  capas.repeat.set(1, 9);
  grupo.add(new THREE.Mesh(
    new RoundedBoxGeometry(AN, AL, GR, 6, 0.075),
    new THREE.MeshStandardMaterial({ color: ROJO, roughness: 0.62, bumpMap: capas, bumpScale: 0.5 }),
  ));

  // Ventana de la pantalla y el OLED dentro
  const brillo = { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 };
  const ventana = new THREE.Mesh(planoRedondo(0.76, 0.56, 0.05),
    new THREE.MeshPhysicalMaterial({ color: '#07080a', ...brillo }));
  ventana.position.set(0, 0.36, Z + 0.002);
  grupo.add(ventana);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.26),
    new THREE.MeshPhysicalMaterial({
      color: '#000', emissive: '#ffffff', emissiveMap: oled(), emissiveIntensity: 1.3, ...brillo,
    }));
  pantalla.position.set(0, 0.37, Z + 0.004);
  grupo.add(pantalla);

  // Cruceta
  const oscuro = new THREE.MeshStandardMaterial({ color: '#24262c', roughness: 0.55 });
  for (const rz of [0, Math.PI / 2]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.088, 0.06, 2, 0.02), oscuro);
    b.position.set(-0.21, -0.26, Z + 0.012);
    b.rotation.z = rz;
    grupo.add(b);
  }
  // Botones de accion
  const rojo = new THREE.MeshStandardMaterial({ color: '#f0e9da', roughness: 0.4 });
  for (const [x, y] of [[0.17, -0.32], [0.31, -0.2]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.05, 28), rojo);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, y, Z + 0.016);
    grupo.add(b);
  }
  // Pastillas de inicio y seleccion
  for (const x of [-0.08, 0.08]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.07, 4, 10), oscuro);
    b.rotation.z = Math.PI / 2 - 0.45;
    b.position.set(x, -0.52, Z + 0.004);
    grupo.add(b);
  }
  // Altavoz
  const agujero = new THREE.CircleGeometry(0.013, 12);
  const altavoz = new THREE.InstancedMesh(agujero, new THREE.MeshBasicMaterial({ color: '#0a0a0c' }), 12);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 12; i++) {
    m.makeTranslation(0.2 + (i % 4) * 0.045, -0.56 - Math.floor(i / 4) * 0.045, Z + 0.0015);
    altavoz.setMatrixAt(i, m);
  }
  grupo.add(altavoz);

  // Anilla de llavero, con su oreja en la esquina
  const metal = new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: 0.25, metalness: 1 });
  const oreja = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 10, 24), new THREE.MeshStandardMaterial({ color: ROJO, roughness: 0.62 }));
  oreja.position.set(-0.34, AL / 2 + 0.02, 0);
  grupo.add(oreja);
  const anilla = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 10, 48), metal);
  anilla.position.set(-0.34, AL / 2 + 0.17, 0);
  anilla.rotation.y = Math.PI / 2 - 0.3;
  grupo.add(anilla);

  // Jack abajo y ranura de la microSD al lado
  const negro = new THREE.MeshStandardMaterial({ color: '#08080a', roughness: 0.5 });
  const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), negro);
  jack.position.set(0.24, -AL / 2 - 0.001, 0);
  grupo.add(jack);
  const sd = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.16, 0.03), negro);
  sd.position.set(AN / 2, 0.1, 0);
  grupo.add(sd);

  sombras(grupo);
  const raiz = new THREE.Group();
  raiz.add(grupo);
  raiz.scale.setScalar(1.25);
  grupo.rotation.set(-0.1, 0.5, 0.12);

  function actualizar(t) {
    grupo.rotation.y = 0.35 * Math.sin(t * 0.3);
  }
  return { grupo: raiz, actualizar, radio: 1.15 };
}
