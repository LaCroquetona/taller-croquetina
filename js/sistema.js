// Entrada: monta el sistema y el panel de informacion de cada cuerpo.
import { Sistema } from './sistema/motor.js';
import { SOL, CUERPOS, PENTOMINOS, TETROMINOS } from './sistema/catalogo.js';

const lienzo = document.getElementById('lienzo');
const capa = document.getElementById('cuerpos');
const panel = document.getElementById('panel');
const pausa = document.getElementById('pausa');
const movil = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FLECHA_IZQ = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FLECHA_DER = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}

// texto o hueco
function trozo(x) {
  if (x && typeof x === 'object' && x.hueco) return el('span', 'hueco', 'Hueco: ' + x.hueco);
  return document.createTextNode(x);
}

function figura(nombre, filas, color) {
  const c = 12, w = Math.max(...filas.map((f) => f.length)) * c, h = filas.length * c;
  const f = el('figure');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('aria-hidden', 'true');
  filas.forEach((fila, y) => [...fila].forEach((p, x) => {
    if (p !== '#') return;
    const r = document.createElementNS(ns, 'rect');
    Object.entries({ x: x * c + 0.5, y: y * c + 0.5, width: c - 1, height: c - 1, rx: 2.5, fill: color }).forEach(([k, v]) => r.setAttribute(k, v));
    svg.append(r);
  }));
  f.append(svg, el('figcaption', null, nombre));
  return f;
}

function pintarPanel(def, padre) {
  panel.replaceChildren();
  const volver = el('button', 'boton volver');
  volver.type = 'button';
  volver.innerHTML = FLECHA_IZQ;
  volver.append(padre ? padre.nombre : 'Todo el sistema');
  volver.addEventListener('click', () => sistema.volver());
  panel.append(volver);

  const h2 = el('h2', null, def.nombre);
  h2.id = 'panel-titulo';
  h2.tabIndex = -1;
  panel.append(h2);
  const meta = el('p', 'meta');
  for (const x of [def.tipo, def.tec !== '—' ? def.tec : null, def.estado]) if (x) meta.append(el('span', null, x));
  if (meta.childNodes.length) panel.append(meta);

  const info = def.info || {};
  if (info.entrada) panel.append(el('p', 'entrada', info.entrada));
  if (info.datos?.length) {
    const dl = el('dl', 'datos');
    for (const [k, v] of info.datos) dl.append(el('dt', null, k), el('dd', null, v));
    panel.append(dl);
  }
  for (const s of info.secciones || []) {
    const sec = el('section');
    if (s.t) sec.append(el('h3', null, s.t));
    for (const p of s.p || []) { const e = el('p'); e.append(trozo(p)); sec.append(e); }
    if (s.l) { const ul = el('ul'); for (const x of s.l) { const li = el('li'); li.append(trozo(x)); ul.append(li); } sec.append(ul); }
    if (s.figuras) {
      const a = el('div', 'figuras');
      for (const [k, v] of Object.entries(PENTOMINOS)) a.append(figura(k, v, '#d9bd92'));
      sec.append(a, el('h4', null, 'Tetróminos'));
      const b = el('div', 'figuras');
      for (const [k, v] of Object.entries(TETROMINOS)) b.append(figura(k, v, '#8fa876'));
      sec.append(b);
    }
    panel.append(sec);
  }
  if (def.enlaces?.length) {
    const d = el('div', 'enlaces');
    for (const [t, href] of def.enlaces) { const a = el('a', null, t); a.href = href; a.rel = 'noopener'; d.append(a); }
    panel.append(d);
  }
  if (def.satelites?.length) {
    const nav = el('nav', 'orbitan');
    nav.setAttribute('aria-label', 'En órbita de ' + def.nombre);
    nav.append(el('h3', null, 'En órbita'));
    const ul = el('ul');
    for (const s of def.satelites) {
      const li = el('li'), b = el('button', 'boton');
      b.type = 'button';
      b.innerHTML = FLECHA_DER;
      b.append(s.nombre);
      b.addEventListener('click', () => sistema.enfocar(s.id));
      li.append(b); ul.append(li);
    }
    nav.append(ul);
    panel.append(nav);
  }
}

function alCambiar(rec) {
  if (!rec) {
    panel.hidden = true;
    document.body.classList.remove('con-panel');
    return;
  }
  pintarPanel(rec.def, rec.padre?.def);
  panel.scrollTop = 0;
  panel.hidden = false;
  document.body.classList.add('con-panel');
  panel.querySelector('h2').focus({ preventScroll: true });
}

let sistema;
try {
  sistema = new Sistema({ lienzo, capa, sol: SOL, cuerpos: CUERPOS, movil, quieto, alCambiar });
} catch (err) {
  console.error(err);
  indicePlano();
}

// Sin WebGL: una lista con todo y el mismo panel
function indicePlano() {
  lienzo.remove();
  const nav = el('nav', 'indice-plano');
  nav.setAttribute('aria-label', 'Proyectos');
  nav.append(el('p', 'aviso', 'Tu navegador no puede dibujar el sistema en 3D. Aquí tienes los proyectos en lista.'));
  const ul = el('ul');
  const todos = [SOL, ...CUERPOS.flatMap((c) => [c, ...(c.satelites || [])])];
  const padreDe = new Map(CUERPOS.flatMap((c) => (c.satelites || []).map((s) => [s.id, c])));
  for (const d of todos) {
    const li = el('li'), b = el('button', 'boton', d === SOL ? 'Sobre mí' : d.nombre);
    b.type = 'button';
    b.addEventListener('click', () => alCambiar({ def: d, padre: padreDe.has(d.id) ? { def: padreDe.get(d.id) } : null }));
    li.append(b); ul.append(li);
  }
  nav.append(ul);
  document.querySelector('main').append(nav);
  sistema = { volver: () => alCambiar(null), enfocar: (id) => { const d = todos.find((x) => x.id === id); alCambiar({ def: d, padre: padreDe.has(id) ? { def: padreDe.get(id) } : null }); } };
  pausa.hidden = true;
  document.getElementById('ayuda').hidden = true;
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); sistema.volver(); }
  else if (!e.altKey && !e.ctrlKey && !e.metaKey && sistema.teclado?.(e)) e.preventDefault();
});

function pintarPausa(v) {
  pausa.setAttribute('aria-pressed', String(v));
  pausa.textContent = v ? 'Reanudar movimiento' : 'Pausar movimiento';
}
pintarPausa(quieto);
pausa.addEventListener('click', () => {
  const v = pausa.getAttribute('aria-pressed') !== 'true';
  pintarPausa(v);
  sistema.setPausa?.(v);
});

// enlace directo a un cuerpo: index.html#bitlatro
const hash = decodeURIComponent(location.hash.slice(1));
if (hash && sistema?.enfocar) setTimeout(() => sistema.enfocar(hash), 300);

// para revisar desde la consola
window.taller = sistema;
