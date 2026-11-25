// Lectura completa de un proyecto: ocupa toda la pantalla dentro de la misma
// pagina, con indice de secciones. Mientras esta abierta, lo de debajo queda
// inerte (ni foco ni lector de pantalla) y el 3D deja de dibujar.
import { cargar } from './contenido.js';

const FLECHA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let capa, titulo, meta, texto, indice, indiceMovil, volverBtn, codigoBtn;
let abierto = null;
let alCerrar = () => {};
let alAbrirCodigo = null;
let vigia = null;
let antesFoco = null;

function el(tag, clase, txt) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt != null) e.textContent = txt;
  return e;
}

function montar() {
  capa = el('div', 'lectura');
  capa.id = 'lectura';
  capa.hidden = true;
  capa.setAttribute('role', 'dialog');
  capa.setAttribute('aria-modal', 'true');
  capa.setAttribute('aria-labelledby', 'lectura-titulo');

  const barra = el('div', 'lectura__barra');
  volverBtn = el('button', 'boton volver');
  volverBtn.type = 'button';
  volverBtn.innerHTML = FLECHA;
  volverBtn.append('Volver al sistema');
  volverBtn.addEventListener('click', () => cerrarLectura());
  codigoBtn = el('button', 'boton', 'Ver el código');
  codigoBtn.type = 'button';
  codigoBtn.hidden = true;
  codigoBtn.addEventListener('click', () => alAbrirCodigo?.(abierto));
  barra.append(volverBtn, codigoBtn);

  const cuerpo = el('div', 'lectura__cuerpo');
  indice = el('nav', 'lectura__indice');
  indice.setAttribute('aria-label', 'Secciones');
  indiceMovil = el('details', 'lectura__indice-movil');
  const art = el('article', 'lectura__texto');
  const cab = el('header', 'lectura__cab');
  titulo = el('h1');
  titulo.id = 'lectura-titulo';
  titulo.tabIndex = -1;
  meta = el('p', 'meta');
  cab.append(titulo, meta);
  texto = el('div', 'prosa');
  art.append(cab, indiceMovil, texto);
  cuerpo.append(indice, art);
  capa.append(barra, cuerpo);
  document.body.append(capa);

  capa.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarLectura(); }
  });
  // los enlaces del indice mueven el scroll dentro de la capa, sin tocar la URL
  capa.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-ir]');
    if (!a) return;
    e.preventDefault();
    irA(a.dataset.ir);
    if (indiceMovil.open) indiceMovil.open = false;
  });
}

function irA(id) {
  const destino = texto.querySelector('#' + CSS.escape(id));
  if (!destino) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  destino.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  destino.tabIndex = -1;
  destino.focus({ preventScroll: true });
}

function listaIndice(secciones) {
  const ol = el('ol');
  for (const s of secciones) {
    const li = el('li');
    if (s.nivel === 3) li.className = 'sub';
    const a = el('a', null, s.titulo);
    a.href = '#' + s.id;
    a.dataset.ir = s.id;
    li.append(a);
    ol.append(li);
  }
  return ol;
}

function marcarActual(secciones) {
  vigia?.disconnect();
  const enlaces = new Map([...indice.querySelectorAll('a[data-ir]')].map((a) => [a.dataset.ir, a]));
  const visibles = new Set();
  vigia = new IntersectionObserver((entradas) => {
    for (const e of entradas) e.isIntersecting ? visibles.add(e.target.id) : visibles.delete(e.target.id);
    const actual = secciones.find((s) => visibles.has(s.id));
    if (!actual) return;
    for (const [id, a] of enlaces) a.toggleAttribute('aria-current', id === actual.id);
  }, { root: capa.querySelector('.lectura__cuerpo'), rootMargin: '0px 0px -70% 0px' });
  for (const s of secciones) { const h = texto.querySelector('#' + CSS.escape(s.id)); if (h) vigia.observe(h); }
}

function inertes(v) {
  for (const e of document.body.children) if (e !== capa && e.tagName !== 'SCRIPT') e.inert = v;
}

// def: el cuerpo del catalogo (id, nombre, estado)
export async function abrirLectura(def, { seccion = null, cerrar = () => {}, codigo = null } = {}) {
  if (!capa) montar();
  alCerrar = cerrar;
  alAbrirCodigo = codigo;
  if (!abierto) antesFoco = document.activeElement;
  abierto = def;

  titulo.textContent = def.nombre;
  meta.replaceChildren();
  texto.replaceChildren(el('p', 'cargando', 'Cargando…'));
  indice.replaceChildren();
  indiceMovil.replaceChildren();
  capa.hidden = false;
  document.body.classList.add('leyendo');
  inertes(true);
  capa.querySelector('.lectura__cuerpo').scrollTop = 0;
  titulo.focus({ preventScroll: true });

  let datos;
  try {
    datos = await cargar(def.id);
  } catch (err) {
    console.error(err);
    texto.replaceChildren(el('p', 'aviso-error', 'No se ha podido cargar este texto. Prueba a recargar la página.'));
    return;
  }
  if (abierto !== def) return;

  const m = datos.meta;
  for (const x of [m.tipo, m.tec, m.estado || def.estado]) if (x) meta.append(el('span', null, x));
  texto.innerHTML = datos.completo();
  if (m.enlaces.length) {
    const d = el('p', 'enlaces');
    for (const [t, href] of m.enlaces) { const a = el('a', null, t); a.href = href; if (/^https?:/.test(href)) a.rel = 'noopener'; d.append(a); }
    texto.prepend(d);
  }
  codigoBtn.hidden = !(m.codigo && codigo);
  if (datos.secciones.length) {
    indice.append(el('p', 'lectura__indice-titulo', 'En esta página'), listaIndice(datos.secciones));
    const sum = el('summary', null, `Secciones (${datos.secciones.filter((s) => s.nivel === 2).length})`);
    indiceMovil.append(sum, listaIndice(datos.secciones));
    indiceMovil.hidden = false;
    marcarActual(datos.secciones);
  } else {
    indiceMovil.hidden = true;
  }
  if (seccion) requestAnimationFrame(() => irA(seccion));
}

export function lecturaAbierta() { return abierto; }

export function cerrarLectura() {
  if (!abierto) return;
  const def = abierto;
  abierto = null;
  vigia?.disconnect();
  capa.hidden = true;
  document.body.classList.remove('leyendo');
  inertes(false);
  if (antesFoco?.isConnected) antesFoco.focus({ preventScroll: true });
  alCerrar(def);
}
