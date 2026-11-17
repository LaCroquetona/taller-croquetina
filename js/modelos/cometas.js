// Cometas: nucleo y dos colas de particulas (polvo e iones) en el espacio del
// mundo, siempre en contra del sol. Las gafas congeladas en hielo, Zh'aghirov
// de madera y hielo con su estela verde, y el solitario soltando cartas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { rng, roca, texLienzo, texRelieve, rectRedondo, planoRedondo, sombras } from '../sistema/base.js';

// ---------------------------------------------------------------- colas
function cola({ n = 1400, color = '#cfe6ff', color2 = '#ffffff', ritmo = 260, vida = 6, vel = 1.6, abre = 0.35, tam = 0.5, ion = false }) {
  const pos = new Float32Array(n * 3), velo = new Float32Array(n * 3), edad = new Float32Array(n).fill(1e9), tamA = new Float32Array(n);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const aEdad = new THREE.BufferAttribute(new Float32Array(n).fill(1), 1);
  geo.setAttribute('aEdad', aEdad);
  geo.setAttribute('aTam', new THREE.BufferAttribute(tamA, 1));
  const r = rng('cola' + color);
  for (let i = 0; i < n; i++) tamA[i] = tam * (0.5 + r());
  const mat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(color2) }, uEsc: { value: 300 } },
    vertexShader: /* glsl */`
      attribute float aEdad; attribute float aTam; varying float vEdad;
      uniform float uEsc;
      void main(){
        vEdad = aEdad;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = min(48.0, aTam * uEsc * (0.35 + aEdad * 1.4) / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uA, uB; varying float vEdad;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0 || vEdad >= 1.0) discard;
        float a = pow(1.0 - d, 2.0) * pow(1.0 - vEdad, 1.6) * 0.55;
        gl_FragColor = vec4(mix(uB, uA, smoothstep(0.0, 0.35, vEdad)) * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  let siguiente = 0, deuda = 0;
  const dir = new THREE.Vector3(), lat = new THREE.Vector3();
  return {
    puntos,
    actualizar(dt, nucleo, radioNucleo) {
      dir.copy(nucleo).negate().normalize().multiplyScalar(-1); // en contra del sol (en el origen)
      dir.copy(nucleo).normalize();
      deuda += ritmo * dt;
      while (deuda >= 1) {
        deuda--;
        const i = siguiente; siguiente = (siguiente + 1) % n;
        lat.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
        pos[i * 3] = nucleo.x + lat.x * radioNucleo; pos[i * 3 + 1] = nucleo.y + lat.y * radioNucleo; pos[i * 3 + 2] = nucleo.z + lat.z * radioNucleo;
        const v = vel * (ion ? 1.4 + r() * 0.3 : 0.4 + r() * 0.7);
        velo[i * 3] = dir.x * v + lat.x * abre; velo[i * 3 + 1] = dir.y * v + lat.y * abre; velo[i * 3 + 2] = dir.z * v + lat.z * abre;
        edad[i] = 0;
      }
      for (let i = 0; i < n; i++) {
        if (edad[i] > vida) { aEdad.array[i] = 1; continue; }
        edad[i] += dt;
        pos[i * 3] += velo[i * 3] * dt; pos[i * 3 + 1] += velo[i * 3 + 1] * dt; pos[i * 3 + 2] += velo[i * 3 + 2] * dt;
        aEdad.array[i] = edad[i] / vida;
      }
      geo.attributes.position.needsUpdate = true;
      aEdad.needsUpdate = true;
    },
  };
}

function coma(color, escala) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texLienzo(128, 128, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      const col = new THREE.Color(color);
      const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
      g.addColorStop(0, `rgba(${rgb},0.55)`); g.addColorStop(0.4, `rgba(${rgb},0.14)`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    }),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4,
  }));
  s.scale.setScalar(escala);
  return s;
}

// Cometa generico: nucleo + coma + colas, que se colocan en el mundo
function cometa(nucleo, radioNucleo, { polvo, iones, comaColor, comaEsc, gira = true }) {
  const grupo = new THREE.Group();
  grupo.add(nucleo);
  grupo.add(coma(comaColor, comaEsc));
  const colas = [cola(polvo), cola({ ...iones, ion: true })];
  let enEscena = false;
  const mundo = new THREE.Vector3();
  return {
    grupo, radio: radioNucleo * 1.6,
    actualizar(t, ctx) {
      if (!ctx?.escena) return;
      if (!enEscena) { for (const c of colas) ctx.escena.add(c.puntos); enEscena = true; }
      grupo.getWorldPosition(mundo);
      for (const c of colas) c.actualizar(ctx.dt, mundo, radioNucleo * 0.6);
      if (gira) { nucleo.rotation.y = t * 0.12; nucleo.rotation.x = t * 0.05; }
      else { nucleo.rotation.y = Math.sin(t * 0.3) * 0.5; nucleo.rotation.x = Math.sin(t * 0.21) * 0.15; }
    },
    quitar(escena) { for (const c of colas) escena.remove(c.puntos); },
  };
}

// ---------------------------------------------------------------- las gafas en hielo
function gafas() {
  const g = new THREE.Group();
  const negro = new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.35 });
  const aro = (x) => {
    const forma = rectRedondo(0.36, 0.26, 0.11);
    forma.holes.push(rectRedondo(0.31, 0.21, 0.09));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 10 }), negro);
    m.position.set(x, 0, -0.017);
    g.add(m);
    const lente = new THREE.Mesh(planoRedondo(0.31, 0.21, 0.09), new THREE.MeshPhysicalMaterial({
      color: '#8ab4c8', transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1,
    }));
    lente.position.set(x, 0, 0);
    g.add(lente);
  };
  aro(-0.21); aro(0.21);
  const puente = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16, Math.PI), negro);
  puente.position.set(0, 0.05, 0);
  g.add(puente);
  for (const s of [-1, 1]) {
    const patilla = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.025, 0.5, 2, 0.008), negro);
    patilla.position.set(s * 0.38, 0.06, -0.24);
    patilla.rotation.y = s * 0.15;
    g.add(patilla);
  }
  return g;
}

export function crearGafas() {
  const nucleo = new THREE.Group();
  const lentes = gafas();
  lentes.rotation.set(0.12, 0, 0.06);
  lentes.scale.setScalar(1.05);
  nucleo.add(lentes);
  const grietas = texRelieve(256, 'hielo', (x, y, ru) => 0.5 + Math.pow(Math.abs(ru(x * 7, y * 7, 4) - 0.5) * 2, 0.3) * 0.5);
  // hielo translucido: se ven las gafas dentro (la transmision de verdad sale negra contra el espacio)
  const hielo = new THREE.Mesh(roca(0.62, 2, 'hielo gafas', 0.16, 1.3), new THREE.MeshPhysicalMaterial({
    color: '#d6ecff', transparent: true, opacity: 0.2, roughness: 0.1, metalness: 0, flatShading: true,
    bumpMap: grietas, bumpScale: 0.6, clearcoat: 1, clearcoatRoughness: 0.08, depthWrite: false,
    emissive: '#3a6c96', emissiveIntensity: 0.1,
  }));
  hielo.renderOrder = 2;
  hielo.userData.sombra = false;
  const escarcha = new THREE.Mesh(roca(0.635, 2, 'hielo gafas', 0.16, 1.3), new THREE.MeshBasicMaterial({
    color: '#e8f6ff', wireframe: true, transparent: true, opacity: 0.08, depthWrite: false,
  }));
  escarcha.userData.sombra = false;
  nucleo.add(escarcha);
  nucleo.add(hielo);
  sombras(lentes);
  return cometa(nucleo, 0.62, {
    polvo: { color: '#bcd7ee', color2: '#ffffff', ritmo: 200, vida: 7, vel: 1.1, abre: 0.4, tam: 0.55 },
    iones: { color: '#6fb6ff', color2: '#e8f4ff', ritmo: 150, vida: 4, vel: 2.6, abre: 0.08, tam: 0.3 },
    comaColor: '#cfe6ff', comaEsc: 2.2, gira: false,
  });
}

// ---------------------------------------------------------------- Zh'aghirov: madera y hielo
export function crearZhaghirov() {
  const nucleo = new THREE.Group();
  const corteza = texLienzo(512, 512, (c, W, H) => {
    const r = rng('corteza');
    c.fillStyle = '#4a3020'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = `rgba(${20 + r() * 30},${12 + r() * 10},6,${0.5 + r() * 0.4})`;
      c.lineWidth = 2 + r() * 6;
      c.beginPath(); const x = r() * W; c.moveTo(x, 0);
      for (let y = 0; y <= H; y += 32) c.lineTo(x + Math.sin(y * 0.02 + i) * 12, y);
      c.stroke();
    }
    // vetas verdes que brillan
    for (let i = 0; i < 12; i++) {
      c.strokeStyle = 'rgba(120,255,140,0.9)'; c.lineWidth = 3;
      c.beginPath(); let x = r() * W; c.moveTo(x, 0);
      for (let y = 0; y <= H; y += 24) { x += (r() - 0.5) * 18; c.lineTo(x, y); }
      c.stroke();
    }
  });
  corteza.wrapS = corteza.wrapT = THREE.RepeatWrapping;
  const brillo = texLienzo(512, 512, (c, W, H) => {
    const r = rng('corteza');
    for (let i = 0; i < 90; i++) { r(); r(); r(); r(); r(); }
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  });
  void brillo;
  const madera = new THREE.MeshStandardMaterial({
    map: corteza, roughness: 0.85, emissive: '#3dff6a', emissiveMap: corteza, emissiveIntensity: 0.35,
  });
  // tronco retorcido con ramas
  const r = rng('bonsai');
  const rama = (desde, dir, largo, grosor, n) => {
    const pts = [desde.clone()];
    const p = desde.clone(), d = dir.clone();
    for (let i = 0; i < 6; i++) {
      d.add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.5)).normalize();
      p.addScaledVector(d, largo / 6);
      pts.push(p.clone());
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curva, 40, grosor, 10);
    const pos = geo.attributes.position;
    // se estrecha hacia la punta
    for (let i = 0; i < pos.count; i++) {
      const k = Math.floor(i / 11) / 40;
      const c = curva.getPointAt(Math.min(1, k));
      const v = new THREE.Vector3().fromBufferAttribute(pos, i).sub(c).multiplyScalar(1 - k * 0.75).add(c);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    nucleo.add(new THREE.Mesh(geo, madera));
    if (n > 0) for (let k = 0; k < 2; k++) rama(curva.getPointAt(0.4 + r() * 0.5), d.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5)).normalize(), largo * 0.6, grosor * 0.55, n - 1);
  };
  rama(new THREE.Vector3(0, -0.5, 0), new THREE.Vector3(0.1, 1, 0.05).normalize(), 1.1, 0.13, 2);
  // raices
  for (let k = 0; k < 4; k++) rama(new THREE.Vector3(0, -0.45, 0), new THREE.Vector3(Math.cos(k * 1.6), -0.6, Math.sin(k * 1.6)).normalize(), 0.5, 0.06, 0);
  // hielo alrededor: esquirlas
  const hielo = new THREE.MeshPhysicalMaterial({
    color: '#bff2d4', transparent: true, opacity: 0.3, roughness: 0.12, clearcoat: 1, depthWrite: false, flatShading: true,
    emissive: '#1f8a4c', emissiveIntensity: 0.15,
  });
  for (let k = 0; k < 9; k++) {
    const e = new THREE.Mesh(roca(0.18 + r() * 0.16, 1, 'esquirla' + k, 0.3, 1), hielo);
    e.scale.set(0.7, 1.6 + r(), 0.7);
    e.position.set((r() - 0.5) * 0.7, (r() - 0.5) * 0.9, (r() - 0.5) * 0.7);
    e.rotation.set(r() * 3, r() * 3, r() * 3);
    nucleo.add(e);
  }
  sombras(nucleo);
  nucleo.scale.setScalar(0.8);
  return cometa(nucleo, 0.65, {
    polvo: { color: '#2fd36b', color2: '#c9ffd8', ritmo: 240, vida: 7, vel: 1.2, abre: 0.45, tam: 0.6 },
    iones: { color: '#39ff7a', color2: '#e0ffe8', ritmo: 180, vida: 4.5, vel: 2.8, abre: 0.07, tam: 0.35 },
    comaColor: '#5dff8f', comaEsc: 2.2,
  });
}

// ---------------------------------------------------------------- el solitario
export function crearSolitario() {
  const nucleo = new THREE.Group();
  const palos = [['♠', '#1a1c2c'], ['♥', '#b13e53'], ['♦', '#b13e53'], ['♣', '#1a1c2c']];
  const rangos = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const carta = (rango, palo) => texLienzo(160, 224, (c, W, H) => {
    c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, W, H);
    c.fillStyle = palo[1]; c.font = 'bold 34px "Atkinson Hyperlegible", Georgia, serif';
    c.fillText(rango, 12, 40); c.font = '30px "Segoe UI Symbol", "Atkinson Hyperlegible", serif'; c.fillText(palo[0], 12, 74);
    c.font = '96px "Segoe UI Symbol", serif'; c.textAlign = 'center'; c.fillText(palo[0], W / 2, H / 2 + 34);
  });
  const dorso = texLienzo(160, 224, (c, W, H) => {
    c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#29366f'; c.fillRect(10, 10, W - 20, H - 20);
    c.strokeStyle = '#41a6f6'; c.lineWidth = 3;
    for (let i = -H; i < W + H; i += 16) { c.beginPath(); c.moveTo(i, 10); c.lineTo(i + H, H - 10); c.stroke(); c.beginPath(); c.moveTo(i + H, 10); c.lineTo(i, H - 10); c.stroke(); }
  });
  const geo = planoRedondo(0.5, 0.7, 0.04);
  const mallaCarta = (tex) => {
    const g = new THREE.Group();
    const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    const b = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dorso, roughness: 0.5 }));
    b.rotation.y = Math.PI; b.position.z = -0.003;
    g.add(f, b);
    return g;
  };
  // el mazo
  const mazo = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.7, 0.2, 2, 0.04), [
    new THREE.MeshStandardMaterial({ color: '#e9e6dc' }), new THREE.MeshStandardMaterial({ color: '#e9e6dc' }),
    new THREE.MeshStandardMaterial({ color: '#e9e6dc' }), new THREE.MeshStandardMaterial({ color: '#e9e6dc' }),
    new THREE.MeshStandardMaterial({ map: dorso }), new THREE.MeshStandardMaterial({ map: dorso }),
  ]);
  nucleo.add(mazo);
  // las cuatro escaleras terminadas, una por palo, con su rey arriba
  palos.forEach((p, i) => {
    const c = mallaCarta(carta('K', p));
    c.position.set(-0.75 + i * 0.5, 0.65, 0.1 + i * 0.01);
    c.rotation.z = (i - 1.5) * 0.12;
    nucleo.add(c);
  });
  // cartas sueltas que se van soltando
  const r = rng('solitario');
  const sueltas = [];
  for (let i = 0; i < 9; i++) {
    const c = mallaCarta(carta(rangos[Math.floor(r() * 13)], palos[Math.floor(r() * 4)]));
    nucleo.add(c);
    sueltas.push({ c, fase: r() * 6, dist: 0.6 + r() * 0.9, giro: new THREE.Vector3(r(), r(), r()).normalize() });
  }
  sombras(nucleo);
  nucleo.scale.setScalar(0.8);
  const base = cometa(nucleo, 0.6, {
    polvo: { color: '#e9e6dc', color2: '#ffffff', ritmo: 180, vida: 6, vel: 1.0, abre: 0.4, tam: 0.5 },
    iones: { color: '#9fc4ff', color2: '#ffffff', ritmo: 110, vida: 4, vel: 2.4, abre: 0.06, tam: 0.28 },
    comaColor: '#ffffff', comaEsc: 1.8,
  });
  const act = base.actualizar;
  base.actualizar = (t, ctx) => {
    act(t, ctx);
    nucleo.rotation.set(0, 0, 0);
    for (const s of sueltas) {
      const k = ((t * 0.15 + s.fase) % 1);
      s.c.position.set(Math.cos(s.fase) * 0.3, -0.2 - k * s.dist * 2, Math.sin(s.fase) * 0.3);
      s.c.quaternion.setFromAxisAngle(s.giro, t * 0.8 + s.fase);
      s.c.scale.setScalar(1 - k * 0.6);
    }
  };
  return base;
}
