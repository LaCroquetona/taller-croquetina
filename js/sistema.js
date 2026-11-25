// Entrada: monta el sistema y el panel de informacion de cada cuerpo.
// Rutas: #id enfoca un cuerpo, #id/leer abre su lectura completa.
import { Sistema } from './sistema/motor.js';
import { SOL, CUERPOS } from './sistema/catalogo.js';
import { cargar } from './contenido.js';
import { abrirLectura, cerrarLectura, lecturaAbierta } from './lectura.js';

const lienzo = document.getElementById('lienzo');
const capa = document.getElementById('cuerpos');
const panel = document.getElementById('panel');
const pausa = document.getElementById('pausa');
const movil = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

const FLECHA_IZQ = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const FLECHA_DER = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const TODOS = [SOL, ...CUERPOS.flatMap((c) => [c, ...(c.satelites || [])])];
const PADRE = new Map(CUERPOS.flatMap((c) => (c.satelites || []).map((s) => [s.id, c])));
const porId = (id) => TODOS.find((d) => d.id === id);

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto != null) e.textContent = texto;
  return e;
}

let turno = 0;
async function pintarPanel(def, padre) {
  const mio = ++turno;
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
  const meta = el('p', 'meta');
  if (def.estado) meta.append(el('span', null, def.estado));
  const cuerpo = el('div', 'panel__cuerpo');
  cuerpo.append(el('p', 'cargando', 'Cargando…'));
  panel.append(h2, meta, cuerpo);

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

  let datos;
  try {
    datos = await cargar(def.id);
  } catch (err) {
    console.error(err);
    if (mio === turno) cuerpo.replaceChildren(el('p', 'aviso-error', 'No se ha podido cargar este texto. Prueba a recargar la página.'));
    return;
  }
  if (mio !== turno) return;

  const m = datos.meta;
  meta.replaceChildren();
  for (const x of [m.tipo, m.tec, m.estado || def.estado]) if (x) meta.append(el('span', null, x));
  cuerpo.innerHTML = datos.resumen;

  if (datos.secciones.length) {
    const acc = el('div', 'acciones');
    const leer = el('button', 'boton boton--leer', 'Leer entero');
    leer.type = 'button';
    leer.addEventListener('click', () => leerEntero(def));
    acc.append(leer);
    cuerpo.append(acc);
    const sec = el('nav', 'temas');
    sec.setAttribute('aria-label', 'Secciones de ' + def.nombre);
    const ul = el('ul');
    for (const s of datos.secciones.filter((x) => x.nivel === 2)) {
      const li = el('li'), a = el('a', null, s.titulo);
      a.href = `#${def.id}/leer`;
      a.addEventListener('click', (e) => { e.preventDefault(); leerEntero(def, s.id); });
      li.append(a); ul.append(li);
    }
    sec.append(ul);
    cuerpo.append(sec);
  }
  if (m.enlaces.length) {
    const d = el('div', 'enlaces');
    for (const [t, href] of m.enlaces) { const a = el('a', null, t); a.href = href; if (/^https?:/.test(href)) a.rel = 'noopener'; d.append(a); }
    cuerpo.append(d);
  }
}

function alCambiar(rec) {
  if (!rec) {
    panel.hidden = true;
    document.body.classList.remove('con-panel');
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    return;
  }
  pintarPanel(rec.def, rec.padre?.def);
  panel.scrollTop = 0;
  panel.hidden = false;
  document.body.classList.add('con-panel');
  panel.querySelector('h2').focus({ preventScroll: true });
  if (!location.hash.startsWith('#' + rec.def.id)) history.replaceState(null, '', '#' + rec.def.id);
}

// ---------------------------------------------------------- lectura
let empujado = false;
function leerEntero(def, seccion = null) {
  if (location.hash !== `#${def.id}/leer`) { history.pushState({ leer: def.id }, '', `#${def.id}/leer`); empujado = true; }
  sistema.dormir?.(true);
  abrirLectura(def, {
    seccion,
    cerrar: () => {
      sistema.dormir?.(false);
      if (empujado) { empujado = false; history.back(); }
      else history.replaceState(null, '', '#' + def.id);
    },
  });
}

addEventListener('popstate', () => {
  const [id, modo] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (lecturaAbierta() && modo !== 'leer') { empujado = false; cerrarLectura(); }
  else if (modo === 'leer' && !lecturaAbierta() && porId(id)) leerEntero(porId(id));
});

// ---------------------------------------------------------- arranque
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
  for (const d of TODOS) {
    const li = el('li'), b = el('button', 'boton', d === SOL ? 'Sobre mí' : d.nombre);
    b.type = 'button';
    b.addEventListener('click', () => sistema.enfocar(d.id));
    li.append(b); ul.append(li);
  }
  nav.append(ul);
  document.querySelector('main').append(nav);
  sistema = {
    volver: () => alCambiar(null),
    enfocar: (id) => { const d = porId(id); if (d) alCambiar({ def: d, padre: PADRE.has(id) ? { def: PADRE.get(id) } : null }); },
  };
  pausa.hidden = true;
  document.getElementById('ayuda').hidden = true;
}

addEventListener('keydown', (e) => {
  if (lecturaAbierta()) return;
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

// enlace directo: index.html#bitlatro o index.html#bitlatro/leer
const [hId, hModo] = decodeURIComponent(location.hash.slice(1)).split('/');
if (hId && porId(hId)) {
  setTimeout(() => {
    sistema.enfocar(hId);
    if (hModo === 'leer') leerEntero(porId(hId));
  }, 300);
}

// para revisar desde la consola
window.taller = sistema;
