// Explorador de codigo: arbol de archivos, visor con resaltado, imagenes y
// descargas. Lee la instantanea que genera herramientas/instantanea.py
// (codigo/<id>.json + codigo/<id>/...). El indice, cada archivo y Prism se
// descargan solo cuando hacen falta.

const FLECHA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const indices = new Map();
let prism = null;
let capa, titulo, sub, arbol, visor, zipA, abierto = null, antesFoco = null, alCerrar = () => {};

function el(tag, clase, txt) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt != null) e.textContent = txt;
  return e;
}

export function peso(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024 * 1024) return (b / 1024).toFixed(b < 10240 ? 1 : 0).replace('.', ',') + ' KB';
  return (b / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
}

const url = (id, ruta) => `codigo/${id}/` + ruta.split('/').map(encodeURIComponent).join('/');

function cargarPrism() {
  prism ??= new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = 'js/lib/prism/prism.js';
    s.onload = () => ok(window.Prism);
    s.onerror = () => mal(new Error('No se pudo cargar el resaltado'));
    document.head.append(s);
  });
  return prism;
}

async function indice(id) {
  if (!indices.has(id)) {
    const p = fetch(`codigo/${id}.json`).then((r) => { if (!r.ok) throw new Error(`codigo/${id}.json: ${r.status}`); return r.json(); });
    indices.set(id, p);
    p.catch(() => indices.delete(id));
  }
  return indices.get(id);
}

function montar() {
  capa = el('div', 'codigo');
  capa.hidden = true;
  capa.setAttribute('role', 'dialog');
  capa.setAttribute('aria-modal', 'true');
  capa.setAttribute('aria-labelledby', 'codigo-titulo');

  const barra = el('div', 'codigo__barra');
  const volver = el('button', 'boton volver');
  volver.type = 'button';
  volver.innerHTML = FLECHA;
  volver.append('Volver');
  volver.addEventListener('click', () => cerrarCodigo());
  const cab = el('div', 'codigo__cab');
  titulo = el('h1');
  titulo.id = 'codigo-titulo';
  titulo.tabIndex = -1;
  sub = el('p', 'codigo__sub');
  cab.append(titulo, sub);
  zipA = el('a', 'boton boton--leer codigo__zip');
  barra.append(volver, cab, zipA);

  const cuerpo = el('div', 'codigo__cuerpo');
  arbol = el('nav', 'codigo__arbol');
  arbol.setAttribute('aria-label', 'Archivos');
  visor = el('section', 'codigo__visor');
  visor.setAttribute('aria-live', 'polite');
  cuerpo.append(arbol, visor);
  capa.append(barra, cuerpo);
  document.body.append(capa);

  capa.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarCodigo(); }
  });
}

// lista plana de rutas -> arbol anidado (carpetas primero)
function anidar(archivos) {
  const raiz = { carpetas: new Map(), archivos: [] };
  for (const a of archivos) {
    const partes = a.ruta.split('/');
    let nodo = raiz;
    for (const p of partes.slice(0, -1)) {
      if (!nodo.carpetas.has(p)) nodo.carpetas.set(p, { carpetas: new Map(), archivos: [] });
      nodo = nodo.carpetas.get(p);
    }
    nodo.archivos.push({ ...a, nombre: partes.at(-1) });
  }
  return raiz;
}

function pintarArbol(nodo, id, nivel = 0) {
  const ul = el('ul');
  if (nivel === 0) ul.setAttribute('role', 'list');
  for (const [nombre, hijo] of [...nodo.carpetas].sort((a, b) => a[0].localeCompare(b[0]))) {
    const li = el('li');
    const det = el('details');
    det.open = nivel === 0 && nodo.carpetas.size <= 4;
    det.append(el('summary', 'codigo__carpeta', nombre + '/'), pintarArbol(hijo, id, nivel + 1));
    li.append(det);
    ul.append(li);
  }
  for (const a of nodo.archivos.sort((x, y) => x.nombre.localeCompare(y.nombre))) {
    const li = el('li');
    const b = el('button', 'codigo__archivo');
    b.type = 'button';
    b.dataset.ruta = a.ruta;
    b.append(el('span', null, a.nombre), el('span', 'codigo__peso', peso(a.bytes)));
    b.addEventListener('click', () => verArchivo(id, a));
    li.append(b);
    ul.append(li);
  }
  return ul;
}

let turno = 0;
async function verArchivo(id, a) {
  const mio = ++turno;
  for (const b of arbol.querySelectorAll('[aria-current]')) b.removeAttribute('aria-current');
  arbol.querySelector(`[data-ruta="${CSS.escape(a.ruta)}"]`)?.setAttribute('aria-current', 'true');

  const cab = el('div', 'codigo__fichero');
  const nombre = el('h2', null, a.ruta);
  const datos = el('p', 'codigo__sub', [peso(a.bytes), a.lineas ? `${a.lineas} líneas` : null, a.lenguaje && a.lenguaje !== 'texto' ? a.lenguaje : null].filter(Boolean).join(' · '));
  cab.append(nombre, datos);
  if (a.tipo !== 'solo-zip') {
    const d = el('a', 'boton', 'Descargar');
    d.href = url(id, a.ruta);
    d.download = a.ruta.split('/').at(-1);
    cab.append(d);
  }
  visor.replaceChildren(cab);

  if (a.tipo === 'imagen') {
    const img = el('img', 'codigo__imagen');
    img.src = url(id, a.ruta);
    img.alt = `Imagen ${a.ruta} del proyecto`;
    img.decoding = 'async';
    visor.append(img);
    return;
  }
  if (a.tipo === 'solo-zip') {
    visor.append(el('p', 'codigo__nota', `Este archivo pesa ${peso(a.bytes)} y solo va dentro del zip del proyecto, para que funcione al descargarlo.`));
    return;
  }
  if (a.tipo === 'binario' || a.grande) {
    visor.append(el('p', 'codigo__nota', a.grande ? 'Este archivo es demasiado grande para verlo aquí. Se puede descargar.' : 'Es un archivo binario: no se puede leer como texto. Se puede descargar.'));
    return;
  }

  const espera = el('p', 'codigo__nota', 'Cargando…');
  visor.append(espera);
  let texto;
  try {
    const r = await fetch(url(id, a.ruta));
    if (!r.ok) throw new Error(r.status);
    texto = await r.text();
  } catch (err) {
    console.error(err);
    if (mio === turno) espera.textContent = 'No se ha podido cargar el archivo.';
    return;
  }
  if (mio !== turno) return;

  const n = texto.split('\n').length - (texto.endsWith('\n') ? 1 : 0);
  const caja = el('div', 'codigo__texto');
  const lineas = el('pre', 'codigo__lineas');
  lineas.setAttribute('aria-hidden', 'true');
  lineas.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
  const pre = el('pre');
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', `Contenido de ${a.ruta}`);
  const code = el('code');
  code.textContent = texto;
  pre.append(code);
  caja.append(lineas, pre);
  espera.replaceWith(caja);

  const lang = a.lenguaje;
  if (lang && lang !== 'texto') {
    try {
      const P = await cargarPrism();
      if (mio !== turno || !P.languages[lang]) return;
      code.className = 'language-' + lang;
      code.innerHTML = P.highlight(texto, P.languages[lang], lang);
    } catch (err) {
      console.error(err);
    }
  }
}

function inertes(v) {
  for (const e of document.body.children) if (e !== capa && e.tagName !== 'SCRIPT') e.inert = v;
}

// def: cuerpo del catalogo; id: el de la instantanea (meta.codigo del .md)
export async function abrirCodigo(def, id, { cerrar = () => {} } = {}) {
  if (!capa) montar();
  if (!abierto) antesFoco = document.activeElement;
  abierto = { def, id };
  alCerrar = cerrar;
  titulo.textContent = 'Código de ' + def.nombre;
  sub.textContent = 'Cargando…';
  arbol.replaceChildren();
  visor.replaceChildren();
  zipA.hidden = true;
  capa.hidden = false;
  document.body.classList.add('leyendo');
  inertes(true);
  titulo.focus({ preventScroll: true });

  let ind;
  try {
    ind = await indice(id);
  } catch (err) {
    console.error(err);
    sub.textContent = 'No se ha podido cargar la lista de archivos.';
    return;
  }
  if (abierto?.id !== id) return;
  const total = ind.archivos.length;
  sub.textContent = [`${total} archivos`, ind.commit ? `instantánea del commit ${ind.commit}` : `instantánea del ${ind.generado}`].join(' · ');
  zipA.hidden = false;
  zipA.href = 'codigo/' + ind.zip.ruta;
  zipA.download = ind.zip.ruta;
  zipA.textContent = `Descargar todo (.zip, ${peso(ind.zip.bytes)})`;
  arbol.append(pintarArbol(anidar(ind.archivos), id));
  if (ind.repo) {
    const r = el('a', 'codigo__repo', 'Ver en GitHub');
    r.href = ind.repo;
    r.rel = 'noopener';
    arbol.append(r);
  }
  // abre el README si hay, si no el primer archivo de texto
  const primero = ind.archivos.find((a) => /^readme(\.es)?\.md$/i.test(a.ruta)) || ind.archivos.find((a) => a.tipo === 'texto');
  if (primero) verArchivo(id, primero);
}

export function codigoAbierto() { return abierto; }

export function cerrarCodigo() {
  if (!abierto) return;
  const a = abierto;
  abierto = null;
  capa.hidden = true;
  const lectura = document.querySelector('#lectura:not([hidden])');
  if (lectura) {
    // vuelve a la lectura: lo de debajo sigue inerte
    for (const e of document.body.children) if (e !== capa && e.tagName !== 'SCRIPT') e.inert = e !== lectura;
  } else {
    inertes(false);
    document.body.classList.remove('leyendo');
  }
  if (antesFoco?.isConnected) antesFoco.focus({ preventScroll: true });
  alCerrar(a.def);
}
