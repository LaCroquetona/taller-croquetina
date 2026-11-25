// Genera, a partir de contenido/*.md y del orden de js/sistema/catalogo.js:
//   - contenido/indice.json: la lista de cuerpos con su cabecera y su resumen
//     (la usa la vista en lista de la portada)
//   - proyectos.html: todos los proyectos en una pagina que funciona sin
//     JavaScript ni WebGL
// Uso: node herramientas/generar.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from '../js/lib/marked/marked.esm.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (p) => readFileSync(join(RAIZ, p), 'utf8');

// mismo formato que js/contenido.js
function partir(txt) {
  const meta = { enlaces: [] };
  let cuerpo = txt.replace(/\r\n/g, '\n');
  const m = cuerpo.match(/^---\n([\s\S]*?)\n---\n/);
  if (m) {
    for (const linea of m[1].split('\n')) {
      const i = linea.indexOf(':');
      if (i < 0) continue;
      const k = linea.slice(0, i).trim(), v = linea.slice(i + 1).trim();
      if (k === 'enlace') { const [a, b] = v.split('|').map((x) => x.trim()); meta.enlaces.push([a, b]); }
      else meta[k] = v;
    }
    cuerpo = cuerpo.slice(m[0].length);
  }
  const corte = cuerpo.search(/^## /m);
  return {
    meta,
    resumen: (corte < 0 ? cuerpo : cuerpo.slice(0, corte)).trim(),
    resto: corte < 0 ? '' : cuerpo.slice(corte),
    secciones: [...cuerpo.matchAll(/^## (.+)$/gm)].map((x) => x[1].trim()),
  };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = (t) => 'sec-' + t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const huecos = (t) => t.replace(/\[\[hueco:\s*([^\]]+)\]\]/g, (_, x) => `<span class="hueco">Hueco: ${esc(x.trim())}</span>`);

// en la pagina estatica cada proyecto es un h2, asi que sus titulos bajan un nivel
function parser(prefijo, bajar) {
  const md = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        if (lang === 'datos') {
          return '<dl class="datos">' + text.split('\n').filter(Boolean).map((l) => {
            const i = l.indexOf(':');
            return `<dt>${esc(l.slice(0, i).trim())}</dt><dd>${md.parseInline(l.slice(i + 1).trim())}</dd>`;
          }).join('') + '</dl>';
        }
        return `<pre class="bloque"><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(text)}</code></pre>`;
      },
      heading({ tokens, depth, text }) {
        const d = Math.min(6, depth + bajar);
        return `<h${d} id="${prefijo}${slug(text).slice(4)}">${this.parser.parseInline(tokens)}</h${d}>`;
      },
      image({ href, title, text }) {
        return `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
      },
      link({ href, title, tokens }) {
        return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  return md;
}

// ---------------------------------------------------------- orden del catalogo
// (se lee como texto: el catalogo importa Three.js y no se puede cargar en Node)
const cat = leer('js/sistema/catalogo.js');
const cuerpos = [];
for (const m of cat.matchAll(/^( *)(?:\{ )?id: '([\w-]+)',([^\n]*)/gm)) {
  const sangria = m[1].length, id = m[2], resto = m[3];
  const bloque = cat.slice(m.index, m.index + 400);
  if (/oculto: true/.test(bloque.split('\n')[0] + bloque.split('\n')[1])) continue;
  cuerpos.push({ id, satelite: sangria >= 6 });
}
// los satelites de colony se generan con un map en el catalogo
const fases = [...cat.matchAll(/\['(cc-[\w-]+)', '[^']+', '\w+'\]/g)].map((m) => m[1]);
const ordenados = [];
for (const c of cuerpos) {
  ordenados.push(c);
  if (c.id === 'colony') for (const f of fases) ordenados.push({ id: f, satelite: true });
}
let padre = null;
for (const c of ordenados) { if (c.satelite) c.padre = padre; else padre = c.id; }
ordenados.forEach((c) => { if (c.id === 'sobre-mi') { c.padre = null; c.satelite = false; } });

// ---------------------------------------------------------- indice.json
const datos = ordenados.filter((c) => existsSync(join(RAIZ, 'contenido', c.id + '.md'))).map((c) => {
  const p = partir(leer(`contenido/${c.id}.md`));
  const primero = p.resumen.split('\n\n')[0];
  return { ...c, ...p, primero };
});
const plano = new Marked({ gfm: true });
const indice = datos.map((d) => ({
  id: d.id, padre: d.padre || null, nombre: d.meta.nombre, estado: d.meta.estado || null, tipo: d.meta.tipo || null,
  tec: d.meta.tec || null, codigo: d.meta.codigo || null, secciones: d.secciones.length,
  resumen: plano.parseInline(huecos(d.primero)),
}));
writeFileSync(join(RAIZ, 'contenido/indice.json'), JSON.stringify(indice, null, 1) + '\n');

// ---------------------------------------------------------- proyectos.html
const zips = {};
for (const d of datos) if (d.meta.codigo && existsSync(join(RAIZ, 'codigo', d.meta.codigo + '.json'))) {
  zips[d.id] = JSON.parse(leer(`codigo/${d.meta.codigo}.json`)).zip;
}
const peso = (b) => b < 1024 * 1024 ? Math.round(b / 1024) + ' KB' : (b / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';

function meta(d) {
  return [d.meta.tipo, d.meta.tec, d.meta.estado].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('');
}
function enlaces(d) {
  const a = d.meta.enlaces.map(([t, h]) => `<a href="${esc(h)}"${/^https?:/.test(h) ? ' rel="noopener"' : ''}>${esc(t)}</a>`);
  if (zips[d.id]) {
    a.push(`<a href="codigo/${esc(zips[d.id].ruta)}" download>Descargar el código (.zip, ${peso(zips[d.id].bytes)})</a>`);
    a.push(`<a href="index.html#${d.id}/codigo">Explorar el código</a>`);
  }
  return a.length ? `<p class="enlaces">${a.join('')}</p>` : '';
}
function articulo(d, sats) {
  const md = parser(d.id + '-', 1);
  const resumen = md.parse(huecos(d.resumen));
  const resto = d.resto ? md.parse(huecos(d.resto)) : '';
  const lunas = sats.map((s) => {
    const ms = parser(s.id + '-', 3);
    return `<section class="luna" id="${s.id}"><h4>${esc(s.meta.nombre)}</h4>${ms.parse(huecos(s.resumen + '\n\n' + s.resto))}</section>`;
  }).join('');
  const total = d.secciones.length;
  return `
<article class="proyecto" id="${d.id}" aria-labelledby="t-${d.id}">
  <h2 id="t-${d.id}">${esc(d.meta.nombre)}</h2>
  <p class="meta">${meta(d)}</p>
  <div class="prosa">${resumen}</div>
  ${enlaces(d)}
  ${resto || lunas ? `<details class="entero">
    <summary>Leer entero${total ? ` (${total} secciones)` : ''}</summary>
    <div class="prosa">${resto}${lunas ? `<h3 id="${d.id}-en-orbita">En órbita</h3>${lunas}` : ''}</div>
  </details>` : ''}
</article>`;
}

const sobre = datos.find((d) => d.id === 'sobre-mi');
// un satelite con estado propio (CroquetOS) es un proyecto entero: va con los demas
const esProyecto = (d) => d.id !== 'sobre-mi' && (!d.padre || d.meta.estado);
const proyectos = datos.filter(esProyecto);
const satsDe = (id) => datos.filter((d) => d.padre === id && !esProyecto(d));
const mdSobre = parser('sobre-', 1);

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Proyectos · Taller Croquetiña · Javier Meneses Perez</title>
<meta name="description" content="Todos los proyectos de Javier Meneses Perez en una página: One Last Pack, Bitlatro, Croquetium-16 y el resto, con cómo funciona cada uno por dentro.">
<meta name="theme-color" content="#0b0d12">
<link rel="icon" href="assets/tex/logo.png">
<link rel="preload" href="assets/fuentes/jost-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/sistema.css">
</head>
<body class="pagina">
<a class="saltar" href="#proyectos">Saltar a los proyectos</a>
<header class="pagina__cab">
  <p class="marca"><img src="assets/tex/logo.png" alt="" width="40" height="24"><span>Taller Croquetiña</span></p>
  <nav aria-label="Vistas"><a href="index.html">Ver el sistema en 3D</a></nav>
</header>
<main class="pagina__cuerpo">
  <section class="pagina__intro" aria-labelledby="quien">
    <h1 id="quien">${esc(sobre.meta.nombre)}</h1>
    <p class="meta">${meta(sobre)}</p>
    <div class="prosa">${mdSobre.parse(huecos(sobre.resumen))}</div>
    ${enlaces(sobre)}
    <details class="entero"><summary>Más sobre mí</summary><div class="prosa">${mdSobre.parse(huecos(sobre.resto))}</div></details>
  </section>
  <nav class="pagina__indice" id="proyectos" aria-label="Proyectos" tabindex="-1">
    <h2>Proyectos</h2>
    <ol>${proyectos.map((d) => `<li><a href="#${d.id}">${esc(d.meta.nombre)}</a> <span>${esc(d.meta.estado || '')}</span></li>`).join('')}</ol>
  </nav>
  ${proyectos.map((d) => articulo(d, satsDe(d.id))).join('\n')}
</main>
<footer class="pagina__pie">
  <p>Javier Meneses Perez · <a href="mailto:javier05menesesperez@gmail.com">javier05menesesperez@gmail.com</a> · <a href="https://github.com/LaCroquetona" rel="noopener">GitHub LaCroquetona</a></p>
  <p>Esta página se genera con <code>herramientas/generar.mjs</code> a partir de los mismos textos que el sistema en 3D.</p>
</footer>
</body>
</html>
`;
writeFileSync(join(RAIZ, 'proyectos.html'), html);
console.log(`indice.json: ${indice.length} cuerpos · proyectos.html: ${proyectos.length} proyectos, ${Math.round(html.length / 1024)} KB`);
