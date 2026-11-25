// Lo que se cuenta de cada cuerpo vive en contenido/<id>.md. Arriba lleva una
// cabecera entre lineas --- (clave: valor) y luego Markdown normal:
//   - lo que va antes del primer "## " es el resumen que sale en el panel
//   - cada "## " es una seccion de la lectura completa
//   - un bloque ```datos con lineas "Clave: valor" se pinta como lista de datos
//   - [[hueco: texto]] marca algo que falta
// marked solo se descarga la primera vez que hace falta pintar algo.

const cache = new Map();
let md = null;

function escapar(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function slug(texto) {
  return 'sec-' + texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function parser() {
  if (md) return md;
  const { Marked } = await import('./lib/marked/marked.esm.js');
  md = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        if (lang === 'datos') {
          const filas = text.split('\n').filter(Boolean).map((l) => {
            const i = l.indexOf(':');
            return `<dt>${escapar(l.slice(0, i).trim())}</dt><dd>${md.parseInline(l.slice(i + 1).trim())}</dd>`;
          });
          return `<dl class="datos">${filas.join('')}</dl>`;
        }
        const clase = lang ? ` class="language-${escapar(lang)}"` : '';
        return `<pre class="bloque"><code${clase}>${escapar(text)}</code></pre>`;
      },
      heading({ tokens, depth, text }) {
        const id = depth <= 3 ? ` id="${slug(text)}"` : '';
        return `<h${depth}${id}>${this.parser.parseInline(tokens)}</h${depth}>`;
      },
      image({ href, title, text }) {
        const t = title ? ` title="${escapar(title)}"` : '';
        return `<img src="${escapar(href)}" alt="${escapar(text)}"${t} loading="lazy" decoding="async">`;
      },
      link({ href, title, tokens }) {
        const fuera = /^https?:/.test(href) ? ' rel="noopener"' : '';
        const t = title ? ` title="${escapar(title)}"` : '';
        return `<a href="${escapar(href)}"${t}${fuera}>${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  return md;
}

// [[hueco: texto]] -> marca visible de "esto falta"
function huecos(txt) {
  return txt.replace(/\[\[hueco:\s*([^\]]+)\]\]/g, (_, t) => `<span class="hueco">Hueco: ${escapar(t.trim())}</span>`);
}

export function partir(txt) {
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
  const resumen = corte < 0 ? cuerpo : cuerpo.slice(0, corte);
  const resto = corte < 0 ? '' : cuerpo.slice(corte);
  const secciones = [...resto.matchAll(/^(##+) (.+)$/gm)]
    .filter((x) => x[1].length <= 3)
    .map((x) => ({ nivel: x[1].length, titulo: x[2].trim(), id: slug(x[2].trim()) }));
  return { meta, resumen: resumen.trim(), resto, secciones };
}

// Devuelve { meta, secciones, resumen (html), completo() -> html }
export async function cargar(id) {
  if (cache.has(id)) return cache.get(id);
  const p = (async () => {
    const r = await fetch(`contenido/${encodeURIComponent(id)}.md`);
    if (!r.ok) throw new Error(`No se pudo cargar contenido/${id}.md (${r.status})`);
    const partes = partir(await r.text());
    const m = await parser();
    let completo = null;
    return {
      meta: partes.meta,
      secciones: partes.secciones,
      resumen: m.parse(huecos(partes.resumen)),
      completo: () => (completo ??= m.parse(huecos(partes.resumen + '\n\n' + partes.resto))),
    };
  })();
  cache.set(id, p);
  p.catch(() => cache.delete(id));
  return p;
}
