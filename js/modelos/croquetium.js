// Croquetium-16 hecho en casa: placas apiladas con chips TTL, pistas, cables
// planos y LEDs del bus; al lado una protoboard (donde esta ahora) y un monitor
// de tubo con su teclado.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { LOGO, rng, texLienzo, texViva, texRelieve, rectRedondo, sombras, fundirPorMaterial } from '../sistema/base.js';

export const id = 'croquetium';
export const nombre = 'Croquetium-16: ordenador casero';
export const nota = 'Etiquetas de chips solo las del dossier (74HC157, ROM de la ALU, RAM M y N).';

const ESC = 220; // pixeles de textura por unidad de placa

// Placa con chips: el dibujo de pistas sigue a los chips que lleva encima
function placa(w, d, semilla, chips, rotulos, perforada = false) {
  const r = rng(semilla);
  const g = new THREE.Group();
  const tw = Math.round(w * ESC), th = Math.round(d * ESC);
  const aPx = (x, z) => [(x / w + 0.5) * tw, (z / d + 0.5) * th];
  const tex = texLienzo(tw, th, (c) => {
    if (perforada) {
      c.fillStyle = '#b8874a'; c.fillRect(0, 0, tw, th);
      for (let y = 6; y < th; y += 11) {
        for (let x = 6; x < tw; x += 11) {
          c.fillStyle = '#c98f45'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill();
          c.fillStyle = '#2a1c10'; c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill();
        }
      }
      // cables soldados a mano
      for (let i = 0; i < 26; i++) {
        c.strokeStyle = ['#c0392b', '#2f6fc1', '#e2b93b', '#3f9b4c', '#222', '#eee'][i % 6];
        c.lineWidth = 3; c.lineCap = 'round';
        let x = 6 + 11 * Math.floor(r() * tw / 11), y = 6 + 11 * Math.floor(r() * th / 11);
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) {
          if (k % 2) y = 6 + 11 * Math.floor(r() * th / 11); else x = 6 + 11 * Math.floor(r() * tw / 11);
          c.lineTo(x, y);
        }
        c.stroke();
      }
    } else {
      c.fillStyle = '#17452e'; c.fillRect(0, 0, tw, th);
      // pistas: rutas en angulo recto con chaflanes, entre chips
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 0; i < 140; i++) {
        c.strokeStyle = r() < 0.5 ? '#2c7a4e' : '#276b45';
        c.lineWidth = r() < 0.2 ? 5 : 2.4;
        let x = r() * tw, y = r() * th;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          const largo = 20 + r() * 140, dir = Math.floor(r() * 4);
          const dx = [1, -1, 0, 0][dir] * largo, dy = [0, 0, 1, -1][dir] * largo;
          const ch = 8;
          x += dx; y += dy;
          c.lineTo(x - Math.sign(dx) * ch, y - Math.sign(dy) * ch);
          c.lineTo(x, y);
        }
        c.stroke();
        c.fillStyle = '#c9a54a'; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill();
        c.fillStyle = '#0d2a1c'; c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill();
      }
    }
    // pads de cada chip y su serigrafia
    for (const ch of chips) {
      const [cx, cy] = aPx(ch.x, ch.z);
      const n = ch.pines / 2, paso = 0.025 * ESC, larg = (n - 1) * paso;
      for (let k = 0; k < n; k++) {
        for (const s of [-1, 1]) {
          const px = cx - larg / 2 + k * paso, py = cy + s * 0.075 * ESC;
          c.fillStyle = perforada ? '#d9a35a' : '#c9a54a';
          c.fillRect(px - 2.6, py - 3.5, 5.2, 7);
        }
      }
      c.strokeStyle = 'rgba(240,240,230,0.85)'; c.lineWidth = 1.6;
      c.strokeRect(cx - larg / 2 - 7, cy - 0.11 * ESC, larg + 14, 0.22 * ESC);
    }
    c.fillStyle = 'rgba(245,245,235,0.92)';
    c.font = 'bold 15px "Commit Mono", "Courier New", monospace';
    for (const [t, x, z] of rotulos) { const [px, py] = aPx(x, z); c.fillText(t, px, py); }
  });
  const rel = texRelieve(256, semilla, (x, y, ru) => 0.5 + (ru(x * 40, y * 40, 2) - 0.5) * 0.2);
  const tabla = new THREE.Mesh(
    new RoundedBoxGeometry(w, 0.05, d, 2, 0.015),
    new THREE.MeshPhysicalMaterial({
      map: tex, roughness: perforada ? 0.75 : 0.42, clearcoat: perforada ? 0 : 0.6, clearcoatRoughness: 0.3,
      bumpMap: rel, bumpScale: 0.3,
    }),
  );
  g.add(tabla);

  // chips: cuerpo, muesca y patas
  const cuerpo = new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.55 });
  const metal = new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 1, roughness: 0.3 });
  let nPatas = 0;
  for (const ch of chips) nPatas += ch.pines;
  const patas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.05, 0.02), metal, nPatas);
  const m4 = new THREE.Matrix4();
  let ip = 0;
  for (const ch of chips) {
    const n = ch.pines / 2, largo = n * 0.025 + 0.015;
    const b = new THREE.Mesh(new RoundedBoxGeometry(largo, 0.04, 0.13, 2, 0.008), cuerpo);
    b.position.set(ch.x, 0.06, ch.z);
    g.add(b);
    for (let k = 0; k < n; k++) {
      for (const s of [-1, 1]) {
        m4.makeTranslation(ch.x - (n - 1) * 0.0125 + k * 0.025, 0.045, ch.z + s * 0.072);
        patas.setMatrixAt(ip++, m4);
      }
    }
    if (ch.texto) {
      const et = new THREE.Mesh(
        new THREE.PlaneGeometry(largo * 0.86, 0.075),
        new THREE.MeshBasicMaterial({
          transparent: true,
          map: texLienzo(256, 48, (c, W, H) => {
            c.fillStyle = '#d9d9d2'; c.font = 'bold 30px "Commit Mono", "Courier New", monospace';
            c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch.texto, W / 2, H / 2 + 2);
          }),
        }),
      );
      et.rotation.x = -Math.PI / 2;
      et.position.set(ch.x, 0.0805, ch.z);
      g.add(et);
    }
  }
  g.add(patas);
  return g;
}

function malla(filas, cols, x0, z0, dx, dz, pinesDe, textoDe) {
  const l = [];
  for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
    const i = f * cols + c;
    l.push({ x: x0 + c * dx, z: z0 + f * dz, pines: pinesDe(i), texto: textoDe ? textoDe(i) : null });
  }
  return l;
}

// Cable plano: una tira con las franjas de los hilos, siguiendo una curva
function cinta(puntos, ancho, arriba = new THREE.Vector3(0, 1, 0)) {
  const curva = new THREE.CatmullRomCurve3(puntos);
  const N = 48, pos = [], uv = [], idx = [];
  const tg = new THREE.Vector3(), lado = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    curva.getPointAt(t, p); curva.getTangentAt(t, tg);
    lado.crossVectors(tg, arriba).normalize().multiplyScalar(ancho / 2);
    pos.push(p.x - lado.x, p.y - lado.y, p.z - lado.z, p.x + lado.x, p.y + lado.y, p.z + lado.z);
    uv.push(0, t * 6, 1, t * 6);
    if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const tex = texLienzo(64, 16, (c, W, H) => {
    for (let x = 0; x < W; x += 4) { c.fillStyle = x === 0 ? '#9b2f2f' : (x / 4) % 2 ? '#a9a9a6' : '#bdbdb8'; c.fillRect(x, 0, 4, H); }
  });
  tex.wrapT = THREE.RepeatWrapping;
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide }));
}

function monitor() {
  const g = new THREE.Group();
  const relieve = texRelieve(128, 'plastico', (x, y, ru) => 0.5 + (ru(x * 30, y * 30, 3) - 0.5) * 0.5);
  relieve.repeat.set(4, 4);
  const beige = new THREE.MeshStandardMaterial({ color: '#d4ccb6', roughness: 0.78, bumpMap: relieve, bumpScale: 0.5 });
  const beigeOsc = new THREE.MeshStandardMaterial({ color: '#b5ad97', roughness: 0.8 });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.05, 1.1, 5, 0.07), beige));
  const trasera = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.75, 0.5, 4, 0.08), beige);
  trasera.position.z = -0.7;
  g.add(trasera);
  const marcoF = rectRedondo(1.08, 0.86, 0.08);
  marcoF.holes.push(rectRedondo(0.86, 0.66, 0.06));
  const marco = new THREE.Mesh(new THREE.ExtrudeGeometry(marcoF, {
    depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8,
  }), beigeOsc);
  marco.position.set(0, 0.02, 0.54);
  g.add(marco);
  const pantalla = texViva(512, 384, (c, W, H, cursor) => {
    c.fillStyle = '#06110a'; c.fillRect(0, 0, W, H);
    c.font = 'bold 30px "Commit Mono", "Courier New", monospace';
    c.textBaseline = 'top'; c.fillStyle = '#c9f7d2';
    ['CROQUETIUM-16', '16 BITS · TTL', '', 'ALU  32 OP', 'FLAGS Z N P', 'RAM  M[A] N[B]'].forEach((l, i) => c.fillText(l, 30, 28 + i * 42));
    c.fillText(cursor ? '> █' : '>', 30, 28 + 6 * 42);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
  });
  pantalla.pintar(true);
  const cg = new THREE.PlaneGeometry(0.88, 0.68, 24, 18);
  const p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 0.44, y = p.getY(i) / 0.34;
    p.setZ(i, 0.035 * (1 - x * x) * (1 - y * y));
  }
  cg.computeVertexNormals();
  const cristal = new THREE.Mesh(cg, new THREE.MeshPhysicalMaterial({
    color: '#000', emissive: '#ffffff', emissiveMap: pantalla.tex, emissiveIntensity: 1.35,
    roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04,
  }));
  cristal.position.set(0, 0.02, 0.55);
  g.add(cristal);
  const peana = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.08, 0.8, 3, 0.03), beigeOsc);
  peana.position.y = -0.57;
  g.add(peana);
  return { g, pantalla };
}

function teclado() {
  const g = new THREE.Group();
  const beige = new THREE.MeshStandardMaterial({ color: '#d4ccb6', roughness: 0.78 });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.07, 0.48, 3, 0.025), beige));
  const FIL = 4, COL = 15;
  const teclas = new THREE.InstancedMesh(new RoundedBoxGeometry(0.072, 0.045, 0.072, 2, 0.012),
    new THREE.MeshStandardMaterial({ roughness: 0.6 }), FIL * COL);
  const m = new THREE.Matrix4(), col = new THREE.Color();
  let n = 0;
  for (let f = 0; f < FIL; f++) for (let c = 0; c < COL; c++) {
    m.makeTranslation((c - (COL - 1) / 2) * 0.086 + (f % 2) * 0.016, 0.05, (f - 1.5) * 0.09);
    teclas.setMatrixAt(n, m);
    const mod = c === 0 || c === COL - 1;
    teclas.setColorAt(n++, col.set(mod ? '#8d8676' : '#ede7d7'));
  }
  g.add(teclas);
  return g;
}

function protoboard(r) {
  const g = new THREE.Group();
  const tex = texLienzo(700, 240, (c, W, H) => {
    c.fillStyle = '#f1efe8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d9d6cc'; c.fillRect(0, H / 2 - 7, W, 14);
    c.fillStyle = '#c0392b'; c.fillRect(10, 8, W - 20, 2);
    c.fillStyle = '#2f6fc1'; c.fillRect(10, 26, W - 20, 2);
    c.fillStyle = '#c0392b'; c.fillRect(10, H - 10, W - 20, 2);
    c.fillStyle = '#2f6fc1'; c.fillRect(10, H - 28, W - 20, 2);
    c.fillStyle = '#3a3a3a';
    for (let x = 14; x < W - 10; x += 11) {
      for (const y of [15, 19]) c.fillRect(x, y - 2, 4, 4);
      for (const y of [H - 21, H - 17]) c.fillRect(x, y - 2, 4, 4);
      for (let k = 0; k < 5; k++) { c.fillRect(x, 50 + k * 13, 4, 4); c.fillRect(x, H - 54 - k * 13, 4, 4); }
    }
  });
  g.add(new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.08, 0.55, 2, 0.02), [
    new THREE.MeshStandardMaterial({ color: '#efede6', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#efede6', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#efede6', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#efede6', roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: '#efede6', roughness: 0.7 }),
  ]));
  const negro = new THREE.MeshStandardMaterial({ color: '#141417', roughness: 0.55 });
  for (const x of [-0.45, 0.1]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.04, 0.13, 2, 0.008), negro);
    b.position.set(x, 0.07, 0);
    g.add(b);
  }
  // cables de puente
  const colores = ['#c0392b', '#e2b93b', '#2f6fc1', '#3f9b4c', '#ef7d57'];
  for (let i = 0; i < 9; i++) {
    const x0 = -0.7 + r() * 1.4, x1 = x0 + (r() - 0.5) * 0.7;
    const z0 = (r() < 0.5 ? -1 : 1) * (0.1 + r() * 0.12), z1 = (r() < 0.5 ? -1 : 1) * (0.1 + r() * 0.12);
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, 0.04, z0), new THREE.Vector3(x0, 0.16 + r() * 0.1, z0),
      new THREE.Vector3((x0 + x1) / 2, 0.22 + r() * 0.12, (z0 + z1) / 2),
      new THREE.Vector3(x1, 0.16 + r() * 0.1, z1), new THREE.Vector3(x1, 0.04, z1),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.011, 6),
      new THREE.MeshStandardMaterial({ color: colores[i % colores.length], roughness: 0.45 })));
  }
  return g;
}

export function crear() {
  const raiz = new THREE.Group();
  const grupo = new THREE.Group();
  raiz.add(grupo);
  const r = rng('croquetium');

  // Base de madera oscura
  const vetas = texLienzo(512, 256, (c, W, H) => {
    c.fillStyle = '#4a2f1f'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      c.strokeStyle = `rgba(${30 + r() * 30},${18 + r() * 14},${10},${0.25 + r() * 0.3})`;
      c.lineWidth = 1 + r() * 3;
      c.beginPath();
      const y = r() * H;
      c.moveTo(0, y);
      for (let x = 0; x <= W; x += 32) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 + (r() - 0.5) * 3);
      c.stroke();
    }
  });
  const base = new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.14, 2.5, 3, 0.04),
    new THREE.MeshStandardMaterial({ map: vetas, roughness: 0.6 }));
  base.position.y = -0.07;
  grupo.add(base);

  // Pila de placas sobre separadores de laton
  const laton = new THREE.MeshStandardMaterial({ color: '#c8a24a', metalness: 1, roughness: 0.3 });
  const pila = new THREE.Group();
  pila.position.set(-0.55, 0, 0.05);
  grupo.add(pila);
  const W = 2.1, D = 1.55;
  const niveles = [
    {
      y: 0.32, semilla: 'placa cpu', rot: [['CPU · CONTROL', -0.95, -0.66], ['REG A  B  C', -0.95, 0.12], ['PC', 0.55, 0.12]],
      chips: malla(4, 5, -0.8, -0.5, 0.4, 0.32, (i) => [14, 16, 16, 20][i % 4], (i) => (i === 2 ? '74HC157' : i === 7 ? '74HC157' : null)),
    },
    {
      y: 0.72, semilla: 'placa alu', rot: [['ALU · 32 OP', -0.95, -0.66], ['ROM', 0.35, -0.66], ['FLAGS Z N P', -0.95, 0.56]],
      chips: [
        ...malla(3, 4, -0.82, -0.42, 0.38, 0.36, () => 16, (i) => (i === 5 ? '74HC157' : null)),
        { x: 0.68, z: -0.42, pines: 28, texto: 'ROM ALU' },
        { x: 0.68, z: 0.0, pines: 20 }, { x: 0.68, z: 0.34, pines: 14 },
      ],
    },
    {
      y: 1.12, semilla: 'placa ram', rot: [['RAM M[A]', -0.95, -0.66], ['RAM N[B]', 0.1, -0.66], ['BUS PAR · IMPAR', -0.95, 0.62]],
      chips: [
        { x: -0.5, z: -0.35, pines: 32, texto: 'RAM M' }, { x: 0.45, z: -0.35, pines: 32, texto: 'RAM N' },
        ...malla(2, 5, -0.8, 0.08, 0.4, 0.3, () => 20),
      ],
    },
  ];
  for (const nv of niveles) {
    const p = placa(W, D, nv.semilla, nv.chips, nv.rot);
    p.position.y = nv.y;
    pila.add(p);
  }
  const perf = placa(W, D, 'perforada', malla(2, 3, -0.6, -0.3, 0.6, 0.5, () => 14), [['RELOJ · VGA', -0.95, 0.66]], true);
  perf.position.y = 0.0 + 0.06;
  pila.add(perf);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.12, 6), laton);
    s.position.set(sx * (W / 2 - 0.07), 0.6, sz * (D / 2 - 0.07));
    pila.add(s);
  }
  // reloj de cuarzo
  const cuarzo = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.09, 4, 12), new THREE.MeshStandardMaterial({ color: '#d8dade', metalness: 1, roughness: 0.25 }));
  cuarzo.rotation.z = Math.PI / 2;
  cuarzo.position.set(0.7, 0.32 + 0.06, 0.55);
  pila.add(cuarzo);

  // LEDs del bus: 16 en la placa de arriba
  const leds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#ffffff' }), 32);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 32; i++) {
    const fila = Math.floor(i / 16), k = i % 16;
    m4.makeTranslation(-0.85 + k * 0.105, 1.12 + 0.03, 0.62 - fila * 0.09 + (fila ? 0 : 0));
    leds.setMatrixAt(i, m4);
    leds.setColorAt(i, new THREE.Color(0.1, 0.02, 0.02));
  }
  leds.position.copy(pila.position);
  grupo.add(leds);

  // Cables planos entre placas y hacia el monitor
  grupo.add(cinta([new THREE.Vector3(0.45, 1.14, -0.72), new THREE.Vector3(0.5, 1.3, -0.95), new THREE.Vector3(0.75, 1.05, -1.0), new THREE.Vector3(1.05, 0.8, -0.6)], 0.16));
  grupo.add(cinta([new THREE.Vector3(-1.62, 0.36, -0.3), new THREE.Vector3(-1.82, 0.55, -0.3), new THREE.Vector3(-1.82, 0.85, -0.3), new THREE.Vector3(-1.62, 1.14, -0.3)], 0.14, new THREE.Vector3(0, 0, 1)));
  grupo.add(cinta([new THREE.Vector3(-1.62, 0.08, 0.3), new THREE.Vector3(-1.8, 0.2, 0.3), new THREE.Vector3(-1.8, 0.62, 0.3), new THREE.Vector3(-1.62, 0.74, 0.3)], 0.14, new THREE.Vector3(0, 0, 1)));

  // Monitor de tubo detras, teclado delante y la protoboard al lado
  const mon = monitor();
  mon.g.position.set(1.15, 0.62, -0.55);
  mon.g.rotation.y = -0.35;
  mon.g.scale.setScalar(0.85);
  grupo.add(mon.g);
  const tec = teclado();
  tec.position.set(0.25, 0.04, 1.5);
  tec.rotation.set(0.06, -0.08, 0);
  grupo.add(tec);
  const pb = protoboard(r);
  pb.position.set(1.05, 0.04, 0.75);
  pb.rotation.y = 0.25;
  pb.scale.setScalar(0.8);
  grupo.add(pb);

  fundirPorMaterial(pila);
  sombras(grupo);
  leds.castShadow = false;
  grupo.position.set(0, -0.55, -0.1);
  grupo.scale.setScalar(0.85);
  raiz.rotation.set(0.25, -0.6, 0.05);

  const col = new THREE.Color();
  let ultimo = -1;
  function actualizar(t) {
    raiz.rotation.y = -0.45 + Math.sin(t * 0.15) * 0.3;
    const paso = Math.floor(t * 6);
    if (paso !== ultimo) {
      ultimo = paso;
      const pc = paso & 0xffff;
      // bus: un valor pseudoaleatorio que cambia en cada ciclo
      let bus = (Math.imul(paso + 7, 2654435761) >>> 16) & 0xffff;
      for (let i = 0; i < 32; i++) {
        const bit = i < 16 ? (pc >> (15 - i)) & 1 : (bus >> (31 - i)) & 1;
        if (i < 16) col.setRGB(bit ? 3.2 : 0.12, bit ? 0.35 : 0.02, bit ? 0.25 : 0.02);
        else col.setRGB(bit ? 0.4 : 0.02, bit ? 2.6 : 0.08, bit ? 0.6 : 0.03);
        leds.setColorAt(i, col);
      }
      leds.instanceColor.needsUpdate = true;
      mon.pantalla.pintar(paso % 6 < 3);
    }
  }
  return { grupo: raiz, actualizar, radio: 2.0 };
}
