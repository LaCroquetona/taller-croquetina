// La placa de la portada: se puede ampliar, mover y pulsar cada objeto para
// ver su ficha. Sin JavaScript cada objeto es un enlace normal a su entrada.

const svg = document.getElementById('placa-svg');
const marco = svg.parentElement;
const fichas = JSON.parse(document.getElementById('fichas').textContent);
const ficha = document.getElementById('ficha-flotante');
const botonTodo = marco.querySelector('[data-todo]');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const estrecho = matchMedia('(max-width: 860px)');

const ANCHO = 1200, ALTO = 640;
let vista = { x: 0, y: 0, w: ANCHO };
let animacion = 0;
let foco = null;

const proporcion = () => svg.clientWidth / svg.clientHeight || ANCHO / ALTO;
const anchoMax = () => Math.min(ANCHO, ALTO * proporcion());

function ajustar(v) {
  const w = Math.min(anchoMax(), Math.max(160, v.w));
  const h = w / proporcion();
  return {
    w,
    x: Math.min(ANCHO + 120 - w, Math.max(-120, v.x)),
    y: Math.min(ALTO + 80 - h, Math.max(-80, v.y)),
  };
}

function pintar() {
  const h = vista.w / proporcion();
  svg.setAttribute('viewBox', `${vista.x.toFixed(1)} ${vista.y.toFixed(1)} ${vista.w.toFixed(1)} ${h.toFixed(1)}`);
  // las anotaciones se quedan del mismo tamano en pantalla aunque se amplie
  svg.style.setProperty('--k', (vista.w / (svg.clientWidth || ANCHO)).toFixed(3));
  botonTodo.hidden = vista.w > anchoMax() * 0.98 && !foco;
}

function ir(destino, suave = true) {
  cancelAnimationFrame(animacion);
  const fin = ajustar(destino);
  if (quieto || !suave) { vista = fin; pintar(); return; }
  const ini = { ...vista }, t0 = performance.now(), dur = 520;
  const paso = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3;
    vista = { x: ini.x + (fin.x - ini.x) * e, y: ini.y + (fin.y - ini.y) * e, w: ini.w + (fin.w - ini.w) * e };
    pintar();
    if (k < 1) animacion = requestAnimationFrame(paso);
  };
  animacion = requestAnimationFrame(paso);
}

function centrada() {
  const w = anchoMax();
  return { x: (ANCHO - w) / 2, y: (ALTO - w / proporcion()) / 2, w };
}

// cuanto se ve alrededor de un objeto al ampliarlo
function vistaDe(f) {
  const w = estrecho.matches ? 300 : 460;
  const h = w / proporcion();
  // en pantalla ancha la ficha tapa la parte izquierda: el objeto va a la derecha
  const desvio = estrecho.matches ? 0 : w * 0.17;
  return { x: f.x - w / 2 - desvio, y: f.y - h / 2, w };
}

function zoom(factor, cx, cy) {
  const h = vista.w / proporcion();
  cx ??= vista.x + vista.w / 2;
  cy ??= vista.y + h / 2;
  const w = vista.w / factor;
  ir({ x: cx - (cx - vista.x) / factor, y: cy - (cy - vista.y) / factor, w }, false);
}

// ---------------------------------------------------------- ficha del objeto
function el(tag, clase, txt) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt != null) e.textContent = txt;
  return e;
}

function abrir(id, desdeTeclado) {
  const f = fichas[id];
  if (!f) return;
  foco = id;
  svg.dataset.foco = id;
  for (const o of svg.querySelectorAll('.objeto')) o.classList.toggle('enfocado', o.dataset.id === id);
  ficha.style.setProperty('--propio', f.color);
  const h = el('h2');
  h.tabIndex = -1;
  h.append(el('span', 'desig-peq', f.desig), f.nombre);
  const meta = el('p', 'meta', [f.tipo, f.estado].filter(Boolean).join('. '));
  const res = el('p');
  res.innerHTML = f.resumen;
  const abrirA = el('a', 'abrir', 'Abrir la entrada');
  abrirA.href = f.pagina;
  const cerrar = el('button', 'cerrar', '×');
  cerrar.type = 'button';
  cerrar.setAttribute('aria-label', 'Cerrar la ficha y ver toda la placa');
  cerrar.addEventListener('click', () => volver());
  ficha.replaceChildren(cerrar, h, meta, res);
  if (f.lunas.length) {
    const ul = el('ul');
    for (const l of f.lunas) ul.append(el('li', null, l));
    ficha.append(el('p', 'meta', 'Lunas:'), ul);
  }
  ficha.append(abrirA);
  ficha.hidden = false;
  ir(vistaDe(f));
  if (desdeTeclado) h.focus({ preventScroll: true });
}

function volver() {
  const antes = foco;
  foco = null;
  delete svg.dataset.foco;
  for (const o of svg.querySelectorAll('.enfocado')) o.classList.remove('enfocado');
  ficha.hidden = true;
  ir(centrada());
  if (antes) svg.querySelector(`.objeto[data-id="${antes}"]`)?.focus({ preventScroll: true });
}

// ---------------------------------------------------------- arrastrar y pellizcar
const punteros = new Map();
let arrastrado = false, distancia0 = 0, vista0 = null;

function aPlaca(px, py) {
  const r = svg.getBoundingClientRect();
  return { x: vista.x + ((px - r.left) / r.width) * vista.w, y: vista.y + ((py - r.top) / r.height) * (vista.w / proporcion()) };
}

svg.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  arrastrado = false;
  if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    distancia0 = Math.hypot(a.x - b.x, a.y - b.y);
    vista0 = { ...vista };
  }
});
svg.addEventListener('pointermove', (e) => {
  const p = punteros.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (!arrastrado && Math.hypot(p.x - p.x0, p.y - p.y0) > 6) {
    arrastrado = true;
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('arrastrando');
  }
  if (!arrastrado) return;
  cancelAnimationFrame(animacion);
  if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    const factor = Math.hypot(a.x - b.x, a.y - b.y) / distancia0;
    const medio = aPlaca((a.x + b.x) / 2, (a.y + b.y) / 2);
    const w = vista0.w / factor;
    vista = ajustar({ x: medio.x - (medio.x - vista0.x) * (w / vista0.w), y: medio.y - (medio.y - vista0.y) * (w / vista0.w), w });
  } else {
    const escala = vista.w / svg.getBoundingClientRect().width;
    vista = ajustar({ x: vista.x - dx * escala, y: vista.y - dy * escala, w: vista.w });
  }
  pintar();
});
const soltar = (e) => {
  punteros.delete(e.pointerId);
  if (!punteros.size) svg.classList.remove('arrastrando');
};
svg.addEventListener('pointerup', soltar);
svg.addEventListener('pointercancel', soltar);

// la rueda solo amplia con Ctrl (o el pellizco del touchpad): si no, la pagina no bajaria
svg.addEventListener('wheel', (e) => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const p = aPlaca(e.clientX, e.clientY);
  zoom(Math.exp(-e.deltaY * 0.01), p.x, p.y);
}, { passive: false });

svg.addEventListener('click', (e) => {
  const o = e.target.closest('.objeto');
  if (!o) return;
  e.preventDefault();
  if (arrastrado) return;
  abrir(o.dataset.id, e.detail === 0);
});

for (const b of marco.querySelectorAll('[data-zoom]')) {
  b.addEventListener('click', () => zoom(b.dataset.zoom === '1' ? 1.5 : 1 / 1.5));
}
botonTodo.addEventListener('click', () => volver());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (foco || !botonTodo.hidden)) volver();
});

// la fila de la tabla y su objeto se marcan juntos
for (const n of document.querySelectorAll('[data-id]')) {
  const pareja = () => document.querySelectorAll(`[data-id="${n.dataset.id}"]`);
  n.addEventListener('pointerenter', () => pareja().forEach((p) => p.classList.add('activo')));
  n.addEventListener('pointerleave', () => pareja().forEach((p) => p.classList.remove('activo')));
}

const ayuda = document.querySelector('.placa__ayuda');
if (ayuda && matchMedia('(pointer: coarse)').matches) ayuda.textContent = 'Toca un objeto para ampliarlo. Arrastra o pellizca para moverte.';

vista = centrada();
pintar();
new ResizeObserver(() => { vista = foco ? ajustar(vistaDe(fichas[foco])) : centrada(); pintar(); }).observe(svg);
