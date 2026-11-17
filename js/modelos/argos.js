// ARGOS λ: un planeta hormiguero. Tierra con un corte en cuña que deja ver
// las galerias y camaras tras el film rojo del nido, y hormigas caminando por
// la superficie.
import * as THREE from 'three';
import { rng, ruido2, texLienzo, texRelieve, fundir, sombras } from '../sistema/base.js';

export const id = 'argos';
export const nombre = 'ARGOS λ: planeta hormiguero';
export const nota = 'Corte del nido tras el film rojo, como en el hormiguero real.';

const R = 1.3;
const CUNA = Math.PI / 2; // lo que se ha cortado

function texSuelo() {
  const ru = ruido2('suelo argos');
  return texLienzo(1024, 512, (c, W, H) => {
    const img = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = ru(x / 60, y / 60, 5), m = ru(x / 9 + 50, y / 9, 2);
      const i = (y * W + x) * 4;
      const k = 0.7 + n * 0.5 + (m - 0.5) * 0.15;
      img.data[i] = 150 * k; img.data[i + 1] = 108 * k; img.data[i + 2] = 70 * k; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // piedrecitas sueltas (las entradas de verdad son montoncitos en 3D)
    const r = rng('piedras');
    for (let i = 0; i < 260; i++) {
      const v = 120 + r() * 80;
      c.fillStyle = `rgba(${v},${v * 0.8},${v * 0.6},0.7)`;
      c.beginPath(); c.ellipse(r() * W, r() * H, 1.5 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); c.fill();
    }
  });
}

// Corte: camaras unidas por tuneles, con huevos, larvas y hormigas
function texCorte(semilla) {
  const r = rng(semilla);
  const ru = ruido2(semilla);
  return texLienzo(512, 512, (c, W, H) => {
    const img = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = ru(x / 40, y / 40, 4), capa = Math.sin(y / 22 + n * 4) * 0.08;
      const i = (y * W + x) * 4, k = 0.62 + n * 0.35 + capa;
      img.data[i] = 128 * k; img.data[i + 1] = 88 * k; img.data[i + 2] = 56 * k; img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // el corte es medio disco: el centro del planeta cae abajo en el medio
    const camaras = [];
    for (let i = 0; i < 10; i++) {
      const rad = 0.18 + r() * 0.72, ang = (r() - 0.5) * Math.PI * 0.85;
      camaras.push([W / 2 + Math.sin(ang) * rad * W / 2, H - Math.cos(ang) * rad * H, 22 + r() * 26, 12 + r() * 10]);
    }
    camaras.sort((m, n) => m[1] - n[1]);
    c.strokeStyle = '#2a1a10'; c.lineCap = 'round'; c.lineWidth = 11;
    for (let i = 1; i < camaras.length; i++) {
      const a = camaras[i - 1], b = camaras[i];
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 + 30, (a[1] + b[1]) / 2 - 20, b[0], b[1]); c.stroke();
    }
    for (const [x, y, w, h] of camaras) {
      c.fillStyle = '#24160c'; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill();
      for (let k = 0; k < 6; k++) { c.fillStyle = r() < 0.5 ? '#f3ead2' : '#e2d3a8'; c.beginPath(); c.ellipse(x + (r() - 0.5) * w, y + h * 0.4 - r() * 4, 3.5, 2.4, 0, 0, 7); c.fill(); }
      for (let k = 0; k < 3; k++) {
        const ax = x + (r() - 0.5) * w * 1.2, ay = y + (r() - 0.5) * h;
        c.fillStyle = '#0d0806';
        c.beginPath(); c.ellipse(ax, ay, 5, 3, 0.3, 0, 7); c.fill();
        c.beginPath(); c.ellipse(ax + 7, ay + 1, 3, 2.5, 0.3, 0, 7); c.fill();
        c.beginPath(); c.ellipse(ax + 12, ay + 2, 3, 2.6, 0.3, 0, 7); c.fill();
      }
    }
  });
}

// ---------------------------------------------------------------- hormigas
// Obrera mirando a +X con el suelo en y = 0. Cuerpo en tres partes con la
// cintura fina (peciolo con su nodo), cabeza ancha con mandibulas, antenas
// acodadas y patas largas y finas de dos tramos. Patas y antenas en marron mas
// claro (color por vertice). "pata" marca el tripode para andar en el shader.
function geoHormiga() {
  const partes = [], tripode = [], tonos = [];
  const add = (g, t = 0, tono = 0) => { partes.push(g); tripode.push(t); tonos.push(tono); };
  const elip = (rx, ry, rz, x, y, rotZ = 0, z = 0) => {
    const g = new THREE.SphereGeometry(1, 12, 8);
    g.scale(rx, ry, rz); g.rotateZ(rotZ); g.translate(x, y, z);
    return g;
  };
  const arriba = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const tramo = (a, b, r0, r1) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const g = new THREE.CylinderGeometry(r1, r0, d.length(), 6, 1);
    g.applyQuaternion(q.setFromUnitVectors(arriba, d.normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return g;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  add(elip(0.085, 0.058, 0.066, -0.13, 0.085, 0.28));       // gaster, algo caido hacia atras
  add(elip(0.012, 0.012, 0.012, -0.045, 0.072), 0, 1);      // cintura
  add(elip(0.011, 0.022, 0.017, -0.03, 0.084, 0.15));       // nodo del peciolo
  add(elip(0.022, 0.026, 0.024, 0.0, 0.08));                // propodeo
  add(elip(0.04, 0.03, 0.028, 0.04, 0.088, -0.2));          // pronoto
  add(elip(0.01, 0.01, 0.01, 0.075, 0.094), 0, 1);          // cuello
  add(elip(0.05, 0.042, 0.054, 0.118, 0.1, -0.15));         // cabeza
  for (const s of [-1, 1]) {
    add(elip(0.009, 0.011, 0.006, 0.122, 0.112, 0, s * 0.05), 0, 2); // ojo
    // mandibulas en tijera
    add(tramo(V(0.158, 0.084, s * 0.03), V(0.19, 0.078, s * 0.008), 0.009, 0.003), 0, 1);
    // antena acodada: escapo hacia atras y arriba, funiculo hacia delante
    const base = V(0.15, 0.118, s * 0.022), codo = V(0.13, 0.19, s * 0.075), punta = V(0.24, 0.17, s * 0.11);
    add(tramo(base, codo, 0.0045, 0.004), 0, 1);
    add(tramo(codo, punta, 0.0035, 0.0045), 0, 1);
    // patas: atras (-1), medio (0), delante (+1); la de atras es la mas larga
    for (const k of [-1, 0, 1]) {
      const t = ((k === 0) === (s > 0)) ? 1 : -1;
      const ancla = V(0.035 + k * 0.022, 0.072, s * 0.018);
      const largo = k === -1 ? 1.25 : k === 0 ? 1.05 : 0.95;
      const rodilla = V(ancla.x + k * 0.05 * largo, 0.13, s * 0.08 * largo);
      const pie = V(ancla.x + k * 0.13 * largo + (k === 0 ? -0.015 : 0), 0.0, s * 0.16 * largo);
      add(tramo(ancla, rodilla, 0.0065, 0.0045), t, 1);
      add(tramo(rodilla, pie, 0.0045, 0.0022), t, 1);
    }
  }
  const geo = fundir(partes);
  const n = geo.attributes.position.count;
  const pata = new Float32Array(n), color = new Float32Array(n * 3);
  const COL = [new THREE.Color('#1a0e08'), new THREE.Color('#4a2a17'), new THREE.Color('#050404')];
  let o = 0;
  partes.forEach((g, i) => {
    const m = g.index ? g.index.count : g.attributes.position.count;
    pata.fill(tripode[i], o, o + m);
    const c = COL[tonos[i]];
    for (let j = o; j < o + m; j++) { color[j * 3] = c.r; color[j * 3 + 1] = c.g; color[j * 3 + 2] = c.b; }
    o += m;
  });
  geo.setAttribute('pata', new THREE.BufferAttribute(pata, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return geo;
}

// Negro brillante de cuticula; las patas se mueven por tripodes alternos
function matHormiga(uT) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float pata;\nuniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (pata != 0.0) {
          float fase = uT * 16.0 + float(gl_InstanceID) * 2.3;
          float bajo = clamp(1.0 - transformed.y / 0.13, 0.0, 1.0);
          transformed.x += pata * sin(fase) * 0.028 * bajo;
          transformed.y += max(0.0, pata * cos(fase)) * 0.016 * bajo;
        }`);
  };
  return m;
}

// Senda de feromona de la entrada (a) a la comida (b), con una curva suave.
// Devuelve el punto sobre la esfera unidad para u en [0, 1].
function senda(a, b, curva) {
  const A = a.clone().normalize(), B = b.clone().normalize();
  const eje = new THREE.Vector3().crossVectors(A, B).normalize();
  const ang = A.angleTo(B), q = new THREE.Quaternion();
  return (u, out) => {
    out.copy(A).applyQuaternion(q.setFromAxisAngle(eje, ang * u));
    return out.addScaledVector(eje, Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI) * curva).normalize();
  };
}

export function crear() {
  const grupo = new THREE.Group();
  const relieve = texRelieve(512, 'argos relieve', (x, y, ru) => ru(x * 12, y * 12, 5));
  const suelo = new THREE.MeshStandardMaterial({ map: texSuelo(), roughness: 0.95, bumpMap: relieve, bumpScale: 3 });

  // esfera sin la cuña
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64, CUNA, Math.PI * 2 - CUNA), suelo);
  grupo.add(esfera);
  // las dos caras del corte (medios discos) con las galerias
  for (const [k, ang] of [[0, 0], [1, CUNA]]) {
    const forma = new THREE.Shape();
    forma.moveTo(0, -R);
    forma.absarc(0, 0, R, -Math.PI / 2, Math.PI / 2, false);
    forma.lineTo(0, -R);
    const geo = new THREE.ShapeGeometry(forma, 48);
    const uv = geo.attributes.uv, p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getY(i) / R + 1) / 2, p.getX(i) / R);
    const cara = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texCorte('corte' + k), roughness: 0.95, side: THREE.DoubleSide }));
    cara.rotation.y = ang - Math.PI / 2;
    if (k) cara.rotation.y += Math.PI;
    grupo.add(cara);
    const film = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
      color: '#d0181e', transparent: true, opacity: 0.2, roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false,
    }));
    film.rotation.copy(cara.rotation);
    film.position.set(-0.012, 0, 0.012);
    grupo.add(film);
  }

  // Las hormigas no van al azar: van en fila por sendas, de la entrada a la
  // comida y de vuelta. Todo fuera de la cuña (x < 0 con z > 0 esta cortado).
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const SENDAS = [
    { a: V(0.55, 0.55, -0.6), b: V(0.75, -0.45, 0.35), curva: 0.09, n: 16 },
    { a: V(0.2, 0.92, -0.25), b: V(-0.55, 0.35, -0.75), curva: -0.07, n: 12 },
    { a: V(0.9, 0.15, -0.35), b: V(0.25, -0.75, -0.6), curva: 0.06, n: 10 },
  ].map((s) => ({ ...s, f: senda(s.a, s.b, s.curva) }));
  const N = SENDAS.reduce((m, s) => m + s.n, 0);

  // montoncito de tierra con la entrada al principio de cada senda, comida al final
  const tierra = new THREE.MeshStandardMaterial({ color: '#b08458', roughness: 1 });
  const hueco = new THREE.MeshBasicMaterial({ color: '#120a05' });
  const miga = new THREE.MeshStandardMaterial({ color: '#e8d6a8', roughness: 0.8 });
  const sube = V(0, 1, 0), frente = V(0, 0, 1), qq = new THREE.Quaternion();
  for (const s of SENDAS) {
    const n = s.a.clone().normalize();
    const monte = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.035, 18, 1, true), tierra);
    monte.position.copy(n).multiplyScalar(R + 0.012);
    monte.quaternion.copy(qq.setFromUnitVectors(sube, n));
    grupo.add(monte);
    const boca = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), hueco);
    boca.position.copy(n).multiplyScalar(R + 0.029);
    boca.quaternion.copy(qq.setFromUnitVectors(frente, n));
    grupo.add(boca);
    const nb = s.b.clone().normalize();
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035, 0), miga);
    m.position.copy(nb).multiplyScalar(R + 0.022);
    m.scale.set(1.2, 0.7, 1);
    m.quaternion.copy(qq.setFromUnitVectors(sube, nb));
    grupo.add(m);
  }

  const uT = { value: 0 };
  const hormigas = new THREE.InstancedMesh(geoHormiga(), matHormiga(uT), N);
  hormigas.castShadow = true;
  grupo.add(hormigas);
  // cada hormiga: su senda, su sitio en la fila, ida o vuelta y su carril
  const r = rng('hormigas');
  const bichos = [];
  for (const s of SENDAS) for (let k = 0; k < s.n; k++) {
    bichos.push({ s, off: k / s.n + r() * 0.03, ida: k % 2 === 0, carril: (k % 2 ? 1 : -1) * (0.012 + r() * 0.01), vel: 0.035 + r() * 0.012, tam: 0.3 + r() * 0.06 });
  }
  const d = new THREE.Object3D(), p = new THREE.Vector3(), sig = new THREE.Vector3(), lado = new THREE.Vector3();

  sombras(grupo);
  const raiz = new THREE.Group();
  raiz.add(grupo);
  grupo.rotation.set(0.18, Math.PI / 4, 0.06);

  function actualizar(t) {
    grupo.rotation.y = Math.PI / 4 + Math.sin(t * 0.15) * 0.3;
    uT.value = t;
    bichos.forEach((b, i) => {
      let u = (b.off + t * b.vel) % 1;
      if (!b.ida) u = 1 - u;
      b.s.f(u, p); b.s.f(u + (b.ida ? 0.01 : -0.01), sig);
      // carril a un lado de la senda: las de ida y las de vuelta se cruzan
      lado.subVectors(sig, p).cross(p).normalize();
      p.addScaledVector(lado, b.carril).normalize();
      sig.addScaledVector(lado, b.carril).normalize();
      // salen y entran del nido creciendo, en vez de aparecer de golpe
      const borde = Math.min(u, 1 - u);
      d.position.copy(p).multiplyScalar(R + 0.002);
      d.up.copy(p);
      d.lookAt(sig.multiplyScalar(R + 0.002));
      d.rotateY(-Math.PI / 2);
      d.scale.setScalar(b.tam * Math.min(1, borde / 0.04));
      d.updateMatrix();
      hormigas.setMatrixAt(i, d.matrix);
    });
    hormigas.instanceMatrix.needsUpdate = true;
  }
  return { grupo: raiz, actualizar, radio: R * 1.1 };
}
