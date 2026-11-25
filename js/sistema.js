// Entrada: monta el sistema y el panel de informacion de cada cuerpo.
// Rutas: #id enfoca un cuerpo, #id/leer abre su lectura completa y
// #id/codigo su explorador de codigo.
import { SOL, CUERPOS } from './sistema/catalogo.js';
import { cargar } from './contenido.js';
import { abrirLectura, cerrarLectura, lecturaAbierta } from './lectura.js';
import { abrirCodigo, cerrarCodigo, codigoAbierto } from './codigo.js';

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

  const acc = el('div', 'acciones');
  if (datos.secciones.length) {
    const leer = el('button', 'boton boton--leer', 'Leer entero');
    leer.type = 'button';
    leer.addEventListener('click', () => leerEntero(def));
    acc.append(leer);
  }
  if (m.codigo) {
    const ver = el('button', 'boton', 'Ver el código');
    ver.type = 'button';
    ver.addEventListener('click', () => verCodigo(def, m.codigo));
    acc.append(ver);
  }
  if (acc.childNodes.length) cuerpo.append(acc);
  if (datos.secciones.length) {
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
  sistema?.dormir?.(true);
  abrirLectura(def, {
    seccion,
    codigo: (d) => cargar(d.id).then((x) => x.meta.codigo && verCodigo(d, x.meta.codigo)),
    cerrar: () => {
      if (!document.body.classList.contains('en-lista')) sistema?.dormir?.(false);
      if (empujado) { empujado = false; history.back(); }
      else history.replaceState(null, '', '#' + def.id);
    },
  });
}

// el explorador se abre encima de lo que haya (el panel o la lectura)
let empujadoCodigo = false;
function verCodigo(def, id) {
  const antes = location.hash;
  history.pushState({ codigo: def.id }, '', `#${def.id}/codigo`);
  empujadoCodigo = true;
  sistema?.dormir?.(true);
  abrirCodigo(def, id, {
    cerrar: () => {
      if (!lecturaAbierta() && !document.body.classList.contains('en-lista')) sistema?.dormir?.(false);
      if (empujadoCodigo) { empujadoCodigo = false; history.back(); }
      else history.replaceState(null, '', antes || '#' + def.id);
    },
  });
}

addEventListener('popstate', () => {
  const [id, modo] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (codigoAbierto() && modo !== 'codigo') { empujadoCodigo = false; cerrarCodigo(); }
  if (lecturaAbierta() && modo !== 'leer' && modo !== 'codigo') { empujado = false; cerrarLectura(); }
  else if (modo === 'leer' && !lecturaAbierta() && porId(id)) leerEntero(porId(id));
  if (modo === 'codigo' && !codigoAbierto() && porId(id)) abrirRuta(id);
});

// #id/codigo escrito a mano o desde un enlace: se abre sin apilar otra entrada
function abrirRuta(id) {
  cargar(id).then((x) => {
    if (!x.meta.codigo) return;
    history.replaceState(null, '', '#' + id);
    verCodigo(porId(id), x.meta.codigo);
  }).catch((err) => console.error(err));
}

// ---------------------------------------------------------- arranque
// El 3D (Three.js, ~670 KB) se descarga y arranca despues de pintar la
// cabecera: asi el texto sale enseguida y la pagina no espera al 3D.
let sistema = null;
const listo = new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0))).then(async () => {
  try {
    const { Sistema } = await import('./sistema/motor.js');
    const solInst = await SOL.modelo();
    sistema = new Sistema({ lienzo, capa, sol: SOL, solInst, cuerpos: CUERPOS, movil, quieto, alCambiar });
  } catch (err) {
    console.error(err);
    sistema = null;
  }
});

// ---------------------------------------------------------- vista en lista
// La misma informacion sin 3D: sirve para el movil, para quien no quiera
// movimiento y como respaldo si el navegador no tiene WebGL.
const vista = document.getElementById('vista');
const lista = document.getElementById('lista');
let listaPintada = null;

function pintarLista() {
  listaPintada ??= fetch('contenido/indice.json').then((r) => {
    if (!r.ok) throw new Error('contenido/indice.json: ' + r.status);
    return r.json();
  }).then((indice) => {
    const dentro = el('div', 'lista__dentro');
    const h = el('h2', null, 'Proyectos');
    h.id = 'lista-titulo';
    h.tabIndex = -1;
    const otra = el('p');
    const a = el('a', null, 'Todo en una página, sin 3D');
    a.href = 'proyectos.html';
    otra.append(a);
    const ul = el('ul');
    const esProyecto = (d) => !d.padre || d.estado;
    for (const d of indice.filter(esProyecto)) {
      const def = porId(d.id);
      if (!def) continue;
      const li = el('li');
      const h3 = el('h3', null, d.id === 'sobre-mi' ? 'Sobre mí: ' + d.nombre : d.nombre);
      const meta = el('p', 'meta');
      for (const x of [d.tipo, d.tec, d.estado]) if (x) meta.append(el('span', null, x));
      const res = el('p');
      res.innerHTML = d.resumen;
      const acc = el('div', 'acciones');
      const ficha = el('button', 'boton boton--leer', d.secciones ? 'Leer entero' : 'Ver ficha');
      ficha.type = 'button';
      ficha.addEventListener('click', () => (d.secciones ? leerEntero(def) : sistema?.enfocar(d.id)));
      acc.append(ficha);
      if (d.codigo) {
        const c = el('button', 'boton', 'Ver el código');
        c.type = 'button';
        c.addEventListener('click', () => verCodigo(def, d.codigo));
        acc.append(c);
      }
      li.append(h3, meta, res, acc);
      const sats = indice.filter((x) => x.padre === d.id && !esProyecto(x));
      if (sats.length) {
        const p = el('p', 'sats', 'En órbita: ');
        sats.forEach((x, i) => {
          const b = el('button', null, x.nombre);
          b.type = 'button';
          b.addEventListener('click', () => sistema?.enfocar(x.id));
          p.append(b, i < sats.length - 1 ? ' · ' : '');
        });
        li.append(p);
      }
      ul.append(li);
    }
    dentro.append(h, otra, ul);
    lista.replaceChildren(dentro);
  });
  return listaPintada;
}

function modoLista(v, guardar = true) {
  document.body.classList.toggle('en-lista', v);
  lista.hidden = !v;
  vista.setAttribute('aria-pressed', String(v));
  vista.textContent = v ? 'Ver en 3D' : 'Ver en lista';
  sistema?.dormir?.(v);
  if (v) {
    pintarLista().then(() => lista.querySelector('h2')?.focus({ preventScroll: true }))
      .catch((err) => { console.error(err); lista.replaceChildren(el('p', 'aviso-error', 'No se ha podido cargar la lista. Prueba con la página en lista: proyectos.html')); });
  }
  if (guardar) try { localStorage.setItem('taller-vista', v ? 'lista' : '3d'); } catch { /* sin almacenamiento */ }
}
vista.addEventListener('click', () => modoLista(vista.getAttribute('aria-pressed') !== 'true'));

// Sin WebGL: la lista, y el panel funciona igual sin moverse por el espacio
function sinWebGL() {
  lienzo.remove();
  sistema = {
    volver: () => alCambiar(null),
    enfocar: (id) => { const d = porId(id); if (d) alCambiar({ def: d, padre: PADRE.has(id) ? { def: PADRE.get(id) } : null }); },
  };
  pausa.hidden = true;
  vista.hidden = true;
  document.getElementById('ayuda').hidden = true;
  modoLista(true, false);
}

addEventListener('keydown', (e) => {
  if (lecturaAbierta() || codigoAbierto()) return;
  if (document.body.classList.contains('en-lista')) { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); sistema.volver(); } return; }
  if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); sistema.volver(); }
  else if (!e.altKey && !e.ctrlKey && !e.metaKey && sistema?.teclado?.(e)) e.preventDefault();
});

function pintarPausa(v) {
  pausa.setAttribute('aria-pressed', String(v));
  pausa.textContent = v ? 'Reanudar movimiento' : 'Pausar movimiento';
}
pintarPausa(quieto);
pausa.addEventListener('click', () => {
  const v = pausa.getAttribute('aria-pressed') !== 'true';
  pintarPausa(v);
  sistema?.setPausa?.(v);
});

listo.then(() => {
  if (!sistema) { sinWebGL(); return; }
  if (pausa.getAttribute('aria-pressed') === 'true') sistema.setPausa(true);
  if (document.body.classList.contains('en-lista')) sistema?.dormir?.(true);
  else {
    let pref = null;
    try { pref = localStorage.getItem('taller-vista'); } catch { /* sin almacenamiento */ }
    if (pref === 'lista') modoLista(true, false);
  }
  // enlace directo: index.html#bitlatro, #bitlatro/leer o #bitlatro/codigo
  const [hId, hModo] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (hId && porId(hId)) {
    sistema.enfocar(hId);
    if (hModo === 'leer') leerEntero(porId(hId));
    if (hModo === 'codigo') abrirRuta(hId);
  }
  window.taller = sistema;
});

