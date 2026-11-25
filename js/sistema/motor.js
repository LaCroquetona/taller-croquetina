// Motor del sistema: una sola escena con el sol, los proyectos en orbita y
// sus satelites. Vista general desde arriba, vuelo de camara hasta cada
// cuerpo y seguimiento mientras orbita.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Orbita } from './kepler.js';
import { rng, texLienzo, entraSale, fijarAnisotropia } from './base.js';
import { cinturon } from '../modelos/origenes.js';

const K_PLANETAS = 1.75;         // T = k · a^1.5 (segundos)
const RELLENO = 0.26;            // cuanto pesa el entorno frente al sol
const DUR_VUELO = 1.7;
const VISTA = 1.7;             // aumento maximo de los planetas en la vista general (de lejos)

export class Sistema {
  constructor({ lienzo, capa, sol, solInst, cuerpos, movil = false, quieto = false, alCambiar = () => {} }) {
    this.solInst = solInst;
    this.lienzo = lienzo; this.capa = capa; this.movil = movil; this.quieto = quieto;
    this.alCambiar = alCambiar;
    this.lista = []; this.mapa = new Map();
    this.foco = null; this.vuelo = null; this.pausado = quieto;
    this.tModelo = 0;
    this.tOrbita = (Date.now() / 1000) % 1e6;
    this.desp = new THREE.Vector2(); this.despObj = new THREE.Vector2();

    const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.25 : 1.5));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = !movil;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    fijarAnisotropia(Math.min(8, r.capabilities.getMaxAnisotropy()));
    this.renderer = r;

    const escena = new THREE.Scene();
    escena.background = new THREE.Color('#020308');
    this.escena = escena;

    this.camara = new THREE.PerspectiveCamera(movil ? 52 : 40, 1, 0.05, 2000);
    this.control = new OrbitControls(this.camara, lienzo);
    Object.assign(this.control, { enableDamping: true, dampingFactor: 0.07, enablePan: false, rotateSpeed: 0.6, zoomSpeed: 0.8 });
    this.zoomObj = null; this.giroPend = 0; this.tTope = 0; this.ejeY = new THREE.Vector3(0, 1, 0);
    this.ancla = new THREE.Vector3(); this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    // en la vista general se puede arrastrar el mapa (boton derecho o mayus + arrastrar)
    Object.assign(this.control, { screenSpacePanning: false, panSpeed: 0.9 });

    this.cielo();
    this.cint = cinturon({ a0: 98, a1: 113, n: movil ? 350 : 700 });
    escena.add(this.cint.grupo);

    // el sol
    this.sol = this.crearCuerpo(sol, null, true);
    // la luz del sol no hace sombras: una luz puntual las pinta seis veces por
    // fotograma. Las hace una direccional que apunta solo a lo que se mira.
    const luz = this.sol.inst.luz;
    luz.castShadow = false;
    this.luz = luz;
    this.luzBase = luz.intensity;
    const dir = new THREE.DirectionalLight('#fff6e6', 0);
    dir.castShadow = false;
    dir.shadow.mapSize.set(2048, 2048);
    dir.shadow.bias = -0.0008;
    dir.shadow.normalBias = 0.03;
    escena.add(dir, dir.target);
    this.luzFoco = dir;
    this.calidad = 2;

    for (const def of cuerpos) this.crearCuerpo(def, null);
    // enlaces (el repetidor de Colony-Craft hacia Cronolife)
    for (const rec of this.lista) if (rec.def.enlace) this.crearEnlace(rec, this.mapa.get(rec.def.enlace));

    // postproceso: brillo del sol, pantallas y LEDs
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(escena, this.camara));
    // en movil, menos brillo y mas corto: es lo que mas cuesta de la GPU
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), movil ? 0.35 : 0.55, movil ? 0.3 : 0.5, 0.95);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.ray = new THREE.Raycaster();
    this.puntero = new THREE.Vector2();
    this.eventos();
    this.medir();
    new ResizeObserver(() => this.medir()).observe(lienzo);

    this.poseGeneral(this.camara.position, this.control.target);
    this.control.update();
    this.limites();
    this.modoEtiquetas();

    this.reloj = new THREE.Clock();
    this.ctx = { dt: 0, escena, padreMundo: new THREE.Vector3(), objetivo: null, camara: this.camara.position };
    this.iniciar();
  }

  // Los shaders se compilan con compileAsync: el navegador los compila en
  // paralelo (KHR_parallel_shader_compile) y la pagina no se congela.
  async iniciar() {
    // El entorno de reflejos va antes de compilar: si llegara despues, cambiaria
    // el programa de todos los materiales y se recompilarian de golpe. En movil no hay.
    if (!this.movil) this.entorno();
    try { await this.renderer.compileAsync(this.escena, this.camara); } catch (err) { console.error(err); }
    this.renderer.setAnimationLoop(() => this.paso());
    // en movil cada planeta se carga al acercarse (en paso()); en escritorio, todos al empezar
    if (!this.movil) setTimeout(() => this.cargarPlanetas(), 50);
  }

  entorno() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }

  // ------------------------------------------------------------ cielo
  cielo() {
    const r = rng('cielo del taller');
    const N = this.movil ? 2200 : 4200;
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const banda = new THREE.Vector3(0.3, 0.9, -0.3).normalize();
    const v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      v.randomDirection();
      // dos tercios se concentran cerca del plano de la galaxia
      if (i % 3) { v.addScaledVector(banda, -v.dot(banda) * (0.75 + r() * 0.25)).normalize(); }
      v.multiplyScalar(900);
      pos.set([v.x, v.y, v.z], i * 3);
      const b = 0.18 + Math.pow(r(), 5) * 0.9, calido = r();
      col.set([b * (0.9 + calido * 0.1), b * 0.95, b * (0.85 + (1 - calido) * 0.25)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.escena.add(new THREE.Points(g, new THREE.PointsMaterial({ size: this.movil ? 1.4 : 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false })));

    // Andromeda: una mancha tenue y alargada
    const and = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texLienzo(256, 128, (c, W, H) => {
        c.translate(W / 2, H / 2); c.rotate(-0.5); c.scale(1, 0.32);
        const gr = c.createRadialGradient(0, 0, 0, 0, 0, W / 2);
        gr.addColorStop(0, 'rgba(255,244,225,0.9)'); gr.addColorStop(0.08, 'rgba(240,226,205,0.45)');
        gr.addColorStop(0.45, 'rgba(170,175,200,0.12)'); gr.addColorStop(1, 'rgba(120,130,170,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(0, 0, W / 2, 0, 7); c.fill();
      }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    and.position.set(-430, 260, -640);
    and.scale.set(70, 35, 1);
    this.escena.add(and);
  }

  // ------------------------------------------------------------ cuerpos
  crearCuerpo(def, padre, esSol = false) {
    // el sol se crea ya; los demas empiezan vacios y su modelo llega con cargarModelo()
    const inst = esSol ? this.solInst : { grupo: new THREE.Group(), actualizar() {} };
    // en movil los planetas esperan como una esfera sencilla hasta que te acercas
    if (!esSol && !padre && this.movil) {
      this.matEspera ??= new THREE.MeshStandardMaterial({ color: '#77706a', roughness: 0.9, flatShading: true });
      inst.grupo.add(new THREE.Mesh(new THREE.IcosahedronGeometry((def.radio || 1) * 0.6, 1), this.matEspera));
    }
    const nodo = new THREE.Group();
    nodo.add(inst.grupo);
    this.escena.add(nodo);
    this.prepararModelo(inst);
    const rec = { def, padre, inst, nodo, pos: new THREE.Vector3(), sats: [], esSol, radio: def.radio || inst.radio || 1, yaw: null, escala: 1, cargando: esSol ? Promise.resolve() : null };
    if (!esSol) {
      rec.orb = new Orbita({ ...def.orbita, k: K_PLANETAS });
      const marco = new THREE.Group();
      const linea = new THREE.LineLoop(rec.orb.linea(padre ? 160 : 512), new THREE.LineBasicMaterial({
        color: def.cometa ? '#4d5f6e' : '#3a4a5a', transparent: true, opacity: padre ? 0.0 : 0.55, depthWrite: false,
      }));
      marco.add(linea);
      this.escena.add(marco);
      rec.marco = marco; rec.linea = linea;
    }
    // esfera invisible para elegirlo con el raton
    const proxy = new THREE.Mesh(new THREE.SphereGeometry(rec.radio * 1.15, 12, 8), new THREE.MeshBasicMaterial());
    proxy.visible = false;
    proxy.userData.rec = rec;
    nodo.add(proxy);
    rec.proxy = proxy;
    // etiqueta: es un boton, asi se llega con el teclado
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'etiqueta' + (padre ? ' etiqueta--sat' : '') + (esSol ? ' etiqueta--sol' : '');
    b.innerHTML = `<span class="etiqueta__nombre"></span>`;
    b.firstChild.textContent = esSol ? 'Sobre mí' : def.nombre;
    b.setAttribute('aria-label', esSol ? 'Sobre mí: Javier Meneses Perez' : `${def.nombre}${def.estado ? ', ' + def.estado : ''}`);
    b.addEventListener('click', () => this.enfocar(def.id));
    b.addEventListener('pointerenter', () => this.resaltar(rec));
    b.addEventListener('pointerleave', () => this.resaltar(null));
    b.addEventListener('focus', () => this.resaltar(rec));
    b.addEventListener('blur', () => this.resaltar(null));
    this.capa.append(b);
    rec.etiqueta = b;
    this.lista.push(rec);
    this.mapa.set(def.id, rec);
    if (def.satelites) rec.sats = def.satelites.map((s) => this.crearCuerpo(s, rec));
    // hasta donde llega el cuerpo con sus satelites (para encuadrar la sombra)
    rec.alcance = Math.max(rec.radio * 1.5, ...rec.sats.map((s) => s.orb.a * (1 + s.orb.e) + s.radio));
    return rec;
  }

  prepararModelo(inst) {
    inst.grupo.traverse((o) => {
      if (!o.material) return;
      for (const m of [].concat(o.material)) if ('envMapIntensity' in m) m.envMapIntensity = RELLENO;
    });
  }

  // importa el modulo del modelo la primera vez que hace falta y lo cambia por el hueco vacio
  cargarModelo(rec) {
    rec.cargando ??= Promise.resolve(rec.def.modelo()).then(async (inst) => {
      this.prepararModelo(inst);
      try { await this.renderer.compileAsync(inst.grupo, this.camara, this.escena); } catch { /* se compila al pintar */ }
      rec.nodo.remove(rec.inst.grupo);
      rec.nodo.add(inst.grupo);
      rec.inst = inst;
      if (this.foco && !this.movil) this.sombrasPara(this.foco);
      // entra creciendo un poco, para que no aparezca de golpe
      // (el modelo puede traer su propia escala: se respeta)
      if (!this.quieto) { rec.escalaModelo = inst.grupo.scale.clone(); inst.grupo.scale.multiplyScalar(0.85); rec.entrada = 0; }
    }).catch((err) => { console.error(err); rec.cargando = null; });
    return rec.cargando;
  }

  // al arrancar: los planetas de uno en uno, del centro hacia fuera, cuando el navegador esta libre
  cargarPlanetas() {
    const cola = this.lista.filter((r) => !r.padre && !r.esSol).sort((a, b) => a.orb.a - b.orb.a);
    const libre = window.requestIdleCallback || ((f) => setTimeout(f, 16));
    const siguiente = () => {
      const r = cola.shift();
      if (!r) return;
      this.cargarModelo(r).then(() => libre(siguiente, { timeout: 500 }));
    };
    libre(siguiente, { timeout: 500 });
  }

  crearEnlace(desde, hasta) {
    if (!hasta) return;
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const linea = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: '#8fa876', dashSize: 0.4, gapSize: 0.5, transparent: true, opacity: 0.35, depthWrite: false }));
    linea.frustumCulled = false;
    this.escena.add(linea);
    const mat = new THREE.SpriteMaterial({
      map: texLienzo(64, 64, (c, w) => {
        const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
        g.addColorStop(0, 'rgba(230,255,210,1)'); g.addColorStop(0.3, 'rgba(160,220,140,0.6)'); g.addColorStop(1, 'rgba(143,168,118,0)');
        c.fillStyle = g; c.fillRect(0, 0, w, w);
      }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const pulsos = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(mat); s.scale.setScalar(0.45); this.escena.add(s); return s; });
    desde.enlace = { hasta, linea, pulsos };
  }

  // ------------------------------------------------------------ vistas
  poseGeneral(cam, obj) {
    obj.set(0, 0, 0);
    if (this.movil && innerHeight > innerWidth) cam.set(0, 330, 250);
    else cam.set(0, 140, 205);
  }

  poseFoco(rec, cam, obj) {
    obj.copy(rec.pos);
    // de cerca el planeta vuelve a su tamaño real: la distancia se mide con ese
    const d = rec.esSol ? 16 : rec.radio * (rec.padre ? 4.2 : 3.4) + 0.8;
    const dir = rec.esSol ? new THREE.Vector3(1, 0, 1) : rec.pos.clone().negate();
    dir.y = 0;
    if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
    dir.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.7);
    dir.y = rec.esSol ? 0.55 : 0.42;
    cam.copy(rec.pos).addScaledVector(dir.normalize(), d * (this.movil ? 1.25 : 1));
  }

  enfocar(id) {
    const rec = id === this.sol.def.id ? this.sol : this.mapa.get(id);
    if (!rec || rec === this.foco) return;
    for (const r of [rec, ...rec.sats, ...(rec.padre ? [rec.padre, ...rec.padre.sats] : [])]) this.cargarModelo(r);
    this.foco = rec;
    this.empezarVuelo();
    this.sombrasPara(rec);
    this.modoEtiquetas();
    this.alCambiar(rec);
  }

  volver() {
    if (!this.foco) return;
    const padre = this.foco.padre;
    if (padre) { this.foco = null; this.enfocar(padre.def.id); return; }
    this.foco = null;
    this.empezarVuelo();
    this.sombrasPara(null);
    this.modoEtiquetas();
    this.alCambiar(null);
  }

  empezarVuelo() {
    this.control.enabled = false;
    this.zoomObj = null; this.giroPend = 0; this.tTope = 0;
    this.vuelo = { t: 0, cam: this.camara.position.clone(), obj: this.control.target.clone() };
    this.limites();
  }

  limites() {
    const c = this.control;
    if (this.foco) {
      const rr = this.foco.esSol ? 6 : this.foco.radio;
      c.minDistance = rr * 1.3; c.maxDistance = rr * 16;
    } else { c.minDistance = 30; c.maxDistance = 420; }
    c.enablePan = !this.foco;
  }

  // sombras solo para lo que se mira: el sol tiene la luz dentro
  sombrasPara(rec) {
    if (this.movil) return;
    for (const r of this.lista) {
      const activo = rec && !rec.esSol && (r === rec || r.padre === rec || r === rec.padre || r.padre === rec.padre);
      r.inst.grupo.traverse((o) => { if (o.isMesh || o.isInstancedMesh) o.castShadow = !!activo && o.userData.sombra !== false; });
    }
    const on = !!rec && !rec.esSol && this.calidad > 0;
    this.luzFoco.castShadow = on;
    this.luzFoco.intensity = on ? this.luzBase * 0.75 : 0;
    this.luz.intensity = on ? this.luzBase * 0.3 : this.luzBase;
  }

  // encuadra la sombra direccional sobre el cuerpo mirado y sus satelites
  pasoSombra() {
    const f = this.foco;
    if (!f || !this.luzFoco.castShadow) return;
    const base = f.padre || f;
    const rr = base.alcance + 1;
    const d = base.pos.clone().normalize();
    this.luzFoco.target.position.copy(base.pos);
    this.luzFoco.position.copy(base.pos).addScaledVector(d, -rr * 3);
    const c = this.luzFoco.shadow.camera;
    c.left = c.bottom = -rr; c.right = c.top = rr;
    c.near = 0.1; c.far = rr * 6;
    c.updateProjectionMatrix();
  }

  // si el equipo no llega, se baja la calidad: primero la resolucion, luego brillo y sombras
  vigilarRitmo() {
    const ahora = performance.now();
    if (this.tPrev && !document.hidden) {
      const d = ahora - this.tPrev;
      this.media = this.media ? this.media * 0.95 + d * 0.05 : d;
      this.cuadros = (this.cuadros || 0) + 1;
      if (this.cuadros > 120 && this.media > 30 && this.calidad > 0) {
        this.calidad--;
        this.cuadros = 0;
        if (this.calidad === 1) {
          this.renderer.setPixelRatio(1);
          this.medir();
        } else {
          this.bloom.enabled = false;
          this.sombrasPara(null);
          if (this.foco) this.sombrasPara(this.foco);
        }
      }
    }
    this.tPrev = ahora;
  }

  resaltar(rec) {
    for (const r of this.lista) {
      if (!r.linea) continue;
      const on = r === rec || r === this.foco;
      r.linea.material.color.set(on ? '#8fa876' : r.def.cometa ? '#4d5f6e' : '#3a4a5a');
      r.linea.material.opacity = r.padre ? (r.padre === this.foco || r.padre === this.foco?.padre ? (on ? 0.9 : 0.4) : 0) : (on ? 0.95 : this.foco ? 0.18 : 0.55);
    }
    this.lienzo.style.cursor = rec ? 'pointer' : '';
  }

  // que etiquetas existen ahora: general = cuerpos; foco = sus satelites
  modoEtiquetas() {
    const f = this.foco;
    for (const r of this.lista) {
      let ver;
      if (!f) ver = !r.padre;
      else {
        const base = f.padre || f;
        ver = r.padre === base || (r === base && f !== base);
      }
      r.etiqueta.hidden = !ver;
    }
    this.resaltar(null);
  }

  // ------------------------------------------------------------ entrada
  eventos() {
    let abajo = null;
    this.lienzo.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; });
    this.lienzo.addEventListener('pointerup', (e) => {
      if (!abajo) return;
      const mov = Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]);
      abajo = null;
      if (mov > 6) return;
      const rec = this.elegir(e);
      if (rec) this.enfocar(rec.esSol ? rec.def.id : rec.def.id);
    });
    this.lienzo.addEventListener('pointermove', (e) => {
      if (abajo || e.pointerType === 'touch') return;
      this.resaltar(this.elegir(e));
    });

    // Rueda y trackpad. OrbitControls da un salto fijo por evento, y un trackpad
    // manda decenas de eventos por gesto: el zoom se iba de golpe al tope y ahi
    // se quedaba. Aqui el zoom es proporcional al desplazamiento y suave, el
    // pellizco (ctrl + rueda) tambien vale, el desplazamiento horizontal gira, y
    // funciona encima de las etiquetas. Alejarse del todo de un cuerpo vuelve atras.
    addEventListener('wheel', (e) => {
      const t = e.target;
      if (t !== this.lienzo && !t.closest?.('.capa-etiquetas')) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.vuelo) return;
      const px = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.h : 1;
      const dy = e.deltaY * px, dx = e.deltaX * px;
      const c = this.control;
      const dist = this.zoomObj ?? this.camara.position.distanceTo(c.target);
      // en la vista general el zoom va hacia donde apunta el raton, como un mapa
      if (dy && !this.foco) {
        const rect = this.lienzo.getBoundingClientRect();
        this.puntero.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        this.ray.setFromCamera(this.puntero, this.camara);
        const hit = this.ray.ray.intersectPlane(this.plano, this.ancla);
        if (!hit) this.ancla.copy(c.target);
      } else this.ancla.copy(c.target);
      if (dy) {
        let d = dist * Math.exp(dy * (e.ctrlKey ? 0.012 : 0.0016));
        if (this.foco && dy > 0 && dist >= c.maxDistance * 0.999 && this.tTope && performance.now() - this.tTope > 250) {
          this.tTope = 0; this.zoomObj = null; this.volver(); return;
        }
        d = Math.min(c.maxDistance, Math.max(c.minDistance, d));
        if (d >= c.maxDistance * 0.999) this.tTope ||= performance.now(); else this.tTope = 0;
        this.zoomObj = d;
      }
      if (dx && !e.ctrlKey) this.giroPend += -dx * 0.004;
    }, { passive: false, capture: true });
  }

  // aplica el zoom y el giro pendientes antes de que OrbitControls actualice
  pasoZoom(dt) {
    const cam = this.camara, obj = this.control.target;
    if (this.giroPend) {
      const g = this.giroPend * Math.min(1, dt * 14);
      this.giroPend -= g;
      if (Math.abs(this.giroPend) < 1e-4) this.giroPend = 0;
      cam.position.sub(obj).applyAxisAngle(this.ejeY, g).add(obj);
    }
    if (this.zoomObj != null) {
      const d = cam.position.distanceTo(obj);
      const n = d + (this.zoomObj - d) * (this.quieto ? 1 : 1 - Math.exp(-dt * 14));
      const k = n / d;
      if (this.foco) cam.position.sub(obj).multiplyScalar(k).add(obj);
      else {
        // camara y objetivo se acercan juntos al punto bajo el raton
        const a = this.ancla;
        cam.position.sub(a).multiplyScalar(k).add(a);
        obj.sub(a).multiplyScalar(k).add(a);
      }
      if (Math.abs(n - this.zoomObj) < this.zoomObj * 0.002) this.zoomObj = null;
    }
    // que el objetivo no se escape del sistema
    if (!this.foco && obj.length() > 150) {
      const sobra = obj.clone().setLength(obj.length() - 150);
      obj.sub(sobra); cam.position.sub(sobra);
    }
  }

  // teclado: flechas giran, + y - acercan, Inicio vuelve a la vista general
  teclado(e) {
    if (this.vuelo || e.target.closest?.('input, textarea, select, [contenteditable], #panel')) return false;
    const c = this.control;
    const dist = this.zoomObj ?? this.camara.position.distanceTo(c.target);
    this.ancla.copy(c.target);
    switch (e.key) {
      case 'ArrowLeft': this.giroPend += 0.25; return true;
      case 'ArrowRight': this.giroPend -= 0.25; return true;
      case '+': case '=': this.zoomObj = Math.max(c.minDistance, dist * 0.8); return true;
      case '-': case '_': this.zoomObj = Math.min(c.maxDistance, dist * 1.25); return true;
      case 'Home': while (this.foco) this.volver(); return true;
      default: return false;
    }
  }

  elegir(e) {
    const rect = this.lienzo.getBoundingClientRect();
    this.puntero.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.puntero, this.camara);
    const cand = this.lista.filter((r) => !r.etiqueta.hidden || r === this.foco).map((r) => r.proxy);
    const hit = this.ray.intersectObjects(cand, false)[0];
    return hit ? hit.object.userData.rec : null;
  }

  medir() {
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight;
    // con el lienzo a 0 (pestaña oculta, aun sin maquetar) WebGL se queja en cada fotograma
    if (!w || !h) { this.w = 0; this.h = 0; return; }
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(Math.max(1, Math.floor(w / (this.movil ? 3 : 2))), Math.max(1, Math.floor(h / (this.movil ? 3 : 2))));
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
    this.w = w; this.h = h;
  }

  setPausa(v) { this.pausado = v; }

  // con la lectura abierta encima no se ve nada: se deja de dibujar
  dormir(v) {
    if (v === this.dormido) return;
    this.dormido = v;
    this.renderer.setAnimationLoop(v ? null : () => this.paso());
    if (!v) this.reloj.getDelta();
  }

  // ------------------------------------------------------------ bucle
  paso() {
    const dt = Math.min(this.reloj.getDelta(), 1 / 20);
    if (!this.pausado) { this.tModelo += dt; this.tOrbita += dt; }
    const ctx = this.ctx;
    ctx.dt = this.pausado ? 0 : dt;

    // posiciones: primero los padres (la lista ya va en ese orden)
    const tmp = new THREE.Vector3();
    this.distVista = this.camara.position.distanceTo(this.control.target);
    this.sol.inst.actualizar(this.tModelo, ctx);
    for (const r of this.lista) {
      if (r.esSol) continue;
      r.orb.posicion(this.tOrbita, tmp);
      if (r.padre) {
        // los satelites orbitan a la escala de vista de su planeta
        r.escala = r.padre.escala;
        r.pos.copy(r.padre.pos).addScaledVector(tmp, r.escala);
        r.marco.scale.setScalar(r.escala);
      } else {
        if (this.movil && !r.cargando && this.camara.position.distanceTo(r.pos) < r.alcance * 12) this.cargarModelo(r);
        // vista general: cada planeta mas grande para que se lea; de cerca, su tamaño
        // de cerca todos vuelven a su tamaño real, asi los vecinos no se meten en el encuadre
        // el aumento depende de lo lejos que este la camara: de lejos se leen, al
        // acercarse en la vista general vuelven poco a poco a su tamaño
        const quiere = this.foco ? 1 : 1 + (VISTA - 1) * Math.min(1, Math.max(0, (this.distVista - 70) / 170));
        r.escala += (quiere - r.escala) * (this.quieto ? 1 : 1 - Math.exp(-dt * 3));
        r.pos.copy(tmp);
      }
      r.nodo.position.copy(r.pos);
      r.nodo.scale.setScalar(r.escala);
      r.marco.position.copy(r.padre ? r.padre.pos : this.sol.pos);
      // los satelites solo se dibujan cerca de su planeta
      if (r.padre) {
        const cerca = this.camara.position.distanceTo(r.padre.pos) < r.padre.alcance * 9;
        r.nodo.visible = cerca;
        if (cerca && !r.cargando) this.cargarModelo(r);
        r.etiqueta.dataset.lejos = cerca ? '' : '1';
      }
      // los que tienen cara (pantallas, cajas, libros) se giran despacio hacia la camara
      if (r.def.mira) {
        const c = this.camara.position;
        const obj = Math.atan2(c.x - r.pos.x, c.z - r.pos.z);
        if (r.yaw === null) r.yaw = obj;
        let d = obj - r.yaw;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        r.yaw += d * (1 - Math.exp(-dt * 2.5));
        r.nodo.rotation.y = r.yaw;
      }
    }
    for (const r of this.lista) {
      if (r.esSol) continue;
      if (r.entrada !== undefined) {
        // 0,85 -> 1 en ~350 ms con salida suave
        r.entrada = Math.min(1, r.entrada + dt / 0.35);
        r.inst.grupo.scale.copy(r.escalaModelo).multiplyScalar(0.85 + 0.15 * (1 - Math.pow(1 - r.entrada, 3)));
        if (r.entrada === 1) delete r.entrada;
      }
      ctx.padreMundo.copy(r.padre ? r.padre.pos : this.sol.pos);
      ctx.objetivo = r.enlace ? r.enlace.hasta.pos : null;
      r.inst.actualizar(this.tModelo, ctx);
      if (r.enlace) this.pasoEnlace(r);
    }
    this.cint.actualizar(this.tOrbita);

    this.pasoCamara(dt);
    this.pasoSombra();
    this.pasoEtiquetas();
    if (!this.w) { this.medir(); return; }
    this.composer.render();
    this.vigilarRitmo();
  }

  pasoEnlace(r) {
    const { hasta, linea, pulsos } = r.enlace;
    const p = linea.geometry.attributes.position;
    p.setXYZ(0, r.pos.x, r.pos.y, r.pos.z); p.setXYZ(1, hasta.pos.x, hasta.pos.y, hasta.pos.z);
    p.needsUpdate = true;
    linea.computeLineDistances();
    pulsos.forEach((s, i) => {
      const k = ((this.tModelo * 0.12) + i / pulsos.length) % 1;
      s.position.lerpVectors(r.pos, hasta.pos, k);
      s.material.opacity = 1;
    });
  }

  pasoCamara(dt) {
    const cam = this.camara, ctl = this.control;
    const destCam = new THREE.Vector3(), destObj = new THREE.Vector3();
    if (this.foco) this.poseFoco(this.foco, destCam, destObj); else this.poseGeneral(destCam, destObj);

    if (this.vuelo) {
      this.vuelo.t += this.quieto ? DUR_VUELO : dt;
      const k = Math.min(1, this.vuelo.t / DUR_VUELO), s = entraSale(k);
      cam.position.lerpVectors(this.vuelo.cam, destCam, s);
      ctl.target.lerpVectors(this.vuelo.obj, destObj, s);
      // un arco: sube un poco a mitad de camino
      const salto = this.vuelo.cam.distanceTo(destCam);
      cam.position.y += Math.sin(Math.PI * s) * Math.min(18, salto * 0.18);
      cam.lookAt(ctl.target);
      if (k >= 1) { this.vuelo = null; ctl.enabled = true; ctl.update(); }
    } else if (this.foco) {
      // seguir al cuerpo mientras orbita, sin quitarle la camara al usuario
      const delta = destObj.clone().sub(ctl.target);
      cam.position.add(delta);
      ctl.target.add(delta);
      this.pasoZoom(dt);
      ctl.update();
    } else {
      this.pasoZoom(dt);
      ctl.update();
    }

    // desplazar el encuadre para dejar sitio al panel
    const panel = !!this.foco;
    if (this.movil) this.despObj.set(0, panel ? this.h * 0.22 : 0);
    else this.despObj.set(panel ? this.w * 0.16 : 0, 0);
    this.desp.lerp(this.despObj, this.quieto ? 1 : 1 - Math.pow(0.002, dt));
    if (Math.abs(this.desp.x) + Math.abs(this.desp.y) > 0.5) cam.setViewOffset(this.w, this.h, this.desp.x, this.desp.y, this.w, this.h);
    else cam.clearViewOffset();
  }

  pasoEtiquetas() {
    const v = new THREE.Vector3();
    const puestas = [];
    for (const r of this.lista) {
      const b = r.etiqueta;
      if (b.hidden) continue;
      v.copy(r.pos);
      v.y += r.esSol ? 6.2 : r.radio * 1.05 * r.escala;
      v.project(this.camara);
      const fuera = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 || b.dataset.lejos === '1';
      b.style.opacity = fuera ? '0' : '';
      b.style.pointerEvents = fuera ? 'none' : '';
      if (fuera) continue;
      // medida de la pastilla (se guarda: cambia poco)
      if (!r.anchoEt) { const n = b.firstChild; r.anchoEt = n.offsetWidth || 80; r.altoEt = n.offsetHeight || 22; }
      const w = r.anchoEt, h = r.altoEt;
      let x = (v.x * 0.5 + 0.5) * this.w, y = (-v.y * 0.5 + 0.5) * this.h;
      // dentro de la pantalla
      x = Math.min(this.w - w / 2 - 8, Math.max(w / 2 + 8, x));
      // si pisa otra etiqueta, se aparta hacia abajo
      for (let k = 0; k < 4; k++) {
        const choca = puestas.find((p) => Math.abs(p.x - x) < (p.w + w) / 2 + 4 && Math.abs(p.y - y) < (p.h + h) / 2 + 2);
        if (!choca) break;
        y = choca.y + (choca.h + h) / 2 + 3;
      }
      puestas.push({ x, y, w, h });
      b.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }
}
