// Genera, a partir de contenido/*.md y del orden de js/sistema/catalogo.js:
//   - contenido/indice.json: la lista de cuerpos con su cabecera y su resumen
//     (la usa la vista en lista del 3D)
//   - el catalogo: index.html y catalogo/<id>.html (herramientas/catalogo.mjs)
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

console.log(`indice.json: ${indice.length} cuerpos`);

// el catalogo (portada y una pagina por proyecto) sale de los mismos datos
await import('./catalogo.mjs');
