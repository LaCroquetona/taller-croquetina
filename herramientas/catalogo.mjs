// Genera el catalogo: index.html (la placa y la tabla) y catalogo/<id>.html
// (una entrada por proyecto, con sus lunas dentro). Lo llama generar.mjs.
// Las orbitas y los tamanos salen de js/sistema/catalogo.js, asi la placa
// coincide con el sistema en 3D.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from '../js/lib/marked/marked.esm.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (p) => readFileSync(join(RAIZ, p), 'utf8');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const trozos = (s) => String(s ?? '').split(' · ').filter(Boolean);
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// color de cada proyecto, sacado de su modelo 3D
const COLOR = {
  olp: '#c8423a', bitlatro: '#3a7bd5', croquetium: '#3f9b4c', cronolife: '#c4973f', mp3: '#d6455e', colony: '#3aa6c9',
  argos: '#9a6235', rubik: '#f0b400', origenes: '#8c7a5b', alfil: '#6b7fa3', solitario: '#2f8f6a', zhaghirov: '#7d9b45',
};
// donde cae cada uno en la placa (radianes sobre su orbita), elegido para que no se pisen
const ANGULO = {
  olp: 1.2, bitlatro: 3.9, croquetium: 5.6, cronolife: 2.35, mp3: 0.15, colony: 4.45, argos: 1.75, rubik: 3.05,
  origenes: 5.25, alfil: 0.55, solitario: 2.6, zhaghirov: 4.1,
};

// ---------------------------------------------------------- contenido
function partir(txt) {
  const meta = { enlaces: [] };
  let cuerpo = txt.replace(/\r\n/g, '\n');
  const m = cuerpo.match(/^---\n([\s\S]*?)\n---\n/);
  if (m) {
    for (const linea of m[1].split('\n')) {
      const i = linea.indexOf(':');
      if (i < 0) continue;
      const k = linea.slice(0, i).trim(), v = linea.slice(i + 1).trim();
      if (k === 'enlace') meta.enlaces.push(v.split('|').map((x) => x.trim()));
      else meta[k] = v;
    }
    cuerpo = cuerpo.slice(m[0].length);
  }
  let datos = [];
  cuerpo = cuerpo.replace(/```datos\n([\s\S]*?)```\n?/, (_, t) => {
    datos = t.trim().split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]);
    return '';
  });
  const corte = cuerpo.search(/^## /m);
  return {
    meta, datos,
    resumen: (corte < 0 ? cuerpo : cuerpo.slice(0, corte)).trim(),
    resto: corte < 0 ? '' : cuerpo.slice(corte),
  };
}
const huecos = (t) => t.replace(/\[\[hueco:\s*([^\]]+)\]\]/g, (_, x) => `<span class="hueco">Pendiente: ${esc(x.trim())}</span>`);

// las paginas de catalogo/ llevan <base href="../">, asi que las anclas
// tienen que llevar la ruta de la propia pagina
function parser(pagina, prefijo = '', bajar = 0) {
  const md = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const d = Math.min(6, depth + bajar);
        return `<h${d} id="${prefijo}${slug(text)}">${this.parser.parseInline(tokens)}</h${d}>`;
      },
      image({ href, title, text }) {
        return `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
      },
      link({ href, title, tokens }) {
        const destino = href.startsWith('#') ? pagina + href : href;
        return `<a href="${esc(destino)}"${title ? ` title="${esc(title)}"` : ''}${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${this.parser.parseInline(tokens)}</a>`;
      },
      code({ text, lang }) {
        return `<pre class="bloque"><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(text)}</code></pre>`;
      },
    },
  });
  return md;
}
const enLinea = new Marked({ gfm: true });
// en los datos una ~ es "mas o menos", no tachado
const dato = (v) => enLinea.parseInline(String(v).replace(/~/g, '\\~'));

// ---------------------------------------------------------- cuerpos y orbitas
const cat = leer('js/sistema/catalogo.js');
function numeros(txt) {
  const o = {};
  for (const m of txt.matchAll(/(\w+):\s*(-?[\d.]+)/g)) o[m[1]] = Number(m[2]);
  return o;
}
const cuerpos = [];
let padre = null;
for (const m of cat.matchAll(/^( *)(?:\{ )?id: '([\w-]+)', radio: ([\d.]+)([^\n]*)/gm)) {
  const satelite = m[1].length >= 6, linea = m[4];
  const resto = cat.slice(m.index, m.index + 600);
  if (m[2] === 'sobre-mi') continue;
  if (/oculto: true/.test(linea)) { if (!satelite) padre = null; continue; }
  const orb = resto.match(/orbita: \{([^}]*)\}/);
  const c = { id: m[2], radio: Number(m[3]), satelite, cometa: /cometa: true/.test(linea), o: orb ? numeros(orb[1]) : {} };
  if (satelite) { if (!padre) continue; c.padre = padre; } else padre = c;
  cuerpos.push(c);
}
// las lunas de Colony-Craft se generan con un map en el catalogo
const colony = cuerpos.find((c) => c.id === 'colony');
[...cat.matchAll(/\['(cc-[\w-]+)', '[^']+', '\w+'\]/g)].forEach((m, k) => {
  cuerpos.push({ id: m[1], radio: 0.5, satelite: true, padre: colony, o: { a: 4.4 + k * 1.15 } });
});

const conTexto = (c) => existsSync(join(RAIZ, 'contenido', c.id + '.md'));
for (const c of cuerpos) if (conTexto(c)) Object.assign(c, partir(leer(`contenido/${c.id}.md`)));
const sol = { id: 'sobre-mi', ...partir(leer('contenido/sobre-mi.md')) };

const planetas = cuerpos.filter((c) => !c.satelite && !c.cometa && c.meta).sort((a, b) => a.o.a - b.o.a);
const cometas = cuerpos.filter((c) => c.cometa && c.meta);
planetas.forEach((c, i) => { c.desig = `TC ${i + 1}`; });
cometas.forEach((c, i) => { c.desig = `C/${i + 1}`; });
const principales = [...planetas, ...cometas];
for (const p of principales) {
  p.lunas = cuerpos.filter((c) => c.padre === p && c.meta);
  p.lunas.forEach((l, i) => { l.desig = p.desig + 'abcdefghij'[i]; });
  p.color = COLOR[p.id] || '#8a96a0';
  p.pagina = `catalogo/${p.id}.html`;
}
sol.desig = 'Sol';
sol.pagina = 'catalogo/sobre-mi.html';
sol.color = '#e8b341';

// ---------------------------------------------------------- la placa
const W = 1200, H = 640, CX = 600, CY = 330, ESC = 4.35, INCL = 0.46;
function rng(semilla) {
  let s = semilla >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function proy(x, y, giro) {
  return [CX + (x * Math.cos(giro) - y * Math.sin(giro)) * ESC, CY + (x * Math.sin(giro) + y * Math.cos(giro)) * ESC * INCL];
}
const f1 = (v) => v.toFixed(1);
function trazaOrbita(c) {
  const { a, e = 0, peri = 0 } = c.o, b = a * Math.sqrt(1 - e * e);
  const pts = [];
  for (let k = 0; k <= 160; k++) {
    const t = (k / 160) * Math.PI * 2;
    pts.push(proy(-a * e + a * Math.cos(t), b * Math.sin(t), peri));
  }
  return 'M' + pts.map((p) => p.map(f1).join(' ')).join('L');
}
function posicion(c, i) {
  const { a, e = 0, peri = 0 } = c.o, b = a * Math.sqrt(1 - e * e);
  const t = ANGULO[c.id] ?? i * 2.39996;
  return proy(-a * e + a * Math.cos(t), b * Math.sin(t), peri);
}
// un aro a lapiz: no cierra del todo y el radio tiembla un poco
function aro(x, y, r, semilla) {
  const az = rng(semilla);
  const ini = az() * Math.PI * 2;
  let d = '';
  for (let k = 0; k <= 28; k++) {
    const t = ini + (k / 28) * (Math.PI * 2 + 0.5);
    const rr = r * (1 + (az() - 0.5) * 0.09) + k * 0.06;
    d += (k ? 'L' : 'M') + f1(x + Math.cos(t) * rr) + ' ' + f1(y + Math.sin(t) * rr * 0.96);
  }
  return d;
}
const radioPx = (c) => 2.4 + c.radio * 2.1;
principales.forEach((c, i) => { [c.x, c.y] = posicion(c, i); });

function placa({ interactiva = true, foco = null, vista = `0 0 ${W} ${H}` } = {}) {
  const az = rng(7);
  let fondo = '';
  for (let k = 0; k < 900; k++) {
    const r = az() ** 3 * 1.5 + 0.25;
    fondo += `<circle cx="${f1(az() * W)}" cy="${f1(az() * H)}" r="${r.toFixed(2)}" opacity="${(0.25 + az() * 0.6).toFixed(2)}"/>`;
  }
  const orbitas = principales.map((c) => `<path d="${trazaOrbita(c)}"${c.cometa ? ' stroke-dasharray="2 5"' : ''}/>`).join('');
  const objetos = principales.map((c, i) => {
    const { x, y } = c, r = radioPx(c);
    let lunas = '';
    if (!foco || foco === c.id) c.lunas.forEach((l, k) => {
      const t = -Math.PI / 2 + 0.35 + (k * Math.PI * 2) / c.lunas.length, d = r + 9 + (l.o.a || 4) * 3.2;
      const lx = x + Math.cos(t) * d, ly = y + Math.sin(t) * d * 0.62;
      lunas += `<ellipse class="luna-orbita" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(d)}" ry="${f1(d * 0.62)}"/>`
        + `<circle class="luna" cx="${f1(lx)}" cy="${f1(ly)}" r="${f1(1.1 + l.radio * 1.2)}"/>`
        + `<text class="luna-nombre" x="${f1(lx + (lx < x ? -4 : 4))}" y="${f1(ly - 3)}"${lx < x ? ' text-anchor="end"' : ''}>${esc(l.desig)} ${esc(l.meta.nombre)}</text>`;
    });
    const cola = c.cometa ? (() => {
      const dx = x - CX, dy = y - CY, l = Math.hypot(dx, dy);
      return `<path d="M${f1(x)} ${f1(y)}L${f1(x + dx / l * 38)} ${f1(y + dy / l * 38)}" stroke="${c.color}" stroke-width="${f1(r * 0.9)}" stroke-linecap="round" opacity=".45"/>`;
    })() : '';
    const R = r + 11, lado = x > CX + 200 ? -1 : 1;
    const anota = foco && foco !== c.id ? '' : `<path class="aro" d="${aro(x, y, R, i * 31 + 5)}"/>
<text class="nota" x="${f1(x + lado * (R + 6))}" y="${f1(y - R * 0.55)}" text-anchor="${lado < 0 ? 'end' : 'start'}"><tspan class="num">${esc(c.desig)}</tspan><tspan class="nombre"> ${esc(c.meta.nombre)}</tspan></text>`;
    const g = `${lunas}${cola}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.6)}" fill="url(#halo)"/><circle class="astro" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c.color}"/>${anota}`;
    return interactiva
      ? `<a class="objeto" href="${c.pagina}" data-id="${c.id}" style="--propio:${c.color}" aria-label="${esc(c.desig)}, ${esc(c.meta.nombre)}">${g}</a>`
      : `<g class="objeto" style="--propio:${c.color}">${g}</g>`;
  }).join('\n');
  const centro = `<circle cx="${CX}" cy="${CY}" r="38" fill="url(#halo)"/><circle cx="${CX}" cy="${CY}" r="13" fill="var(--sol)"/>`
    + (foco ? '' : `<a class="objeto sol" href="${sol.pagina}" data-id="sobre-mi" aria-label="El sol: sobre mí"><circle cx="${CX}" cy="${CY}" r="16" fill="transparent"/><path class="aro" d="${aro(CX, CY, 26, 3)}"/><text class="nota" x="${CX - 30}" y="${CY - 28}" text-anchor="end"><tspan class="nombre">Sol: sobre mí</tspan></text></a>`);
  return `<svg viewBox="${vista}" ${interactiva ? 'id="placa-svg" ' : ''}role="${interactiva ? 'group' : 'img'}" aria-label="Placa del taller: el sol en el centro y cada proyecto en su órbita, rodeado y numerado a lápiz">
<defs>
<radialGradient id="halo"><stop offset="0" style="stop-color:var(--halo)" stop-opacity=".55"/><stop offset=".5" style="stop-color:var(--halo)" stop-opacity=".14"/><stop offset="1" style="stop-color:var(--halo)" stop-opacity="0"/></radialGradient>
<radialGradient id="gas1"><stop offset="0" style="stop-color:var(--gas1)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--gas1)" stop-opacity="0"/></radialGradient>
<radialGradient id="gas2"><stop offset="0" style="stop-color:var(--gas2)" stop-opacity=".42"/><stop offset="1" style="stop-color:var(--gas2)" stop-opacity="0"/></radialGradient>
</defs>
<g class="placa__fondo"><rect x="-1200" y="-1200" width="3600" height="3040" fill="var(--cielo)"/>
<ellipse cx="300" cy="180" rx="380" ry="200" fill="url(#gas1)"/><ellipse cx="930" cy="470" rx="420" ry="230" fill="url(#gas2)"/></g>
<g class="estrellas">${fondo}</g>
<g class="orbitas">${orbitas}</g>
${centro}
${objetos}
</svg>`;
}

// ---------------------------------------------------------- piezas comunes
const ORBITA_MINI = `<svg class="orbita-mini" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="13" ry="6" fill="none" stroke="currentColor" stroke-opacity=".5"/><circle cx="16" cy="16" r="4.5" fill="#ffd27a"/><g transform="translate(16 16) scale(1 .46)"><g class="orbita-mini__giro"><circle cx="13" cy="0" r="4.6" fill="#ff8a5c"/></g></g></svg>`;
const cabecera = (actual) => `<header class="barra">
  <a class="marca" href="index.html"><img src="assets/tex/logo.png" alt="" width="40" height="24">Taller Croquetiña</a>
  <nav aria-label="Secciones">
    <a href="index.html#catalogo"${actual === 'catalogo' ? ' aria-current="page"' : ''}>Catálogo</a>
    <a href="${sol.pagina}"${actual === 'sobre-mi' ? ' aria-current="page"' : ''}>Sobre mí</a>
    <a class="tres-d" href="3d.html">${ORBITA_MINI}<span>Ver en 3D</span></a>
  </nav>
</header>`;
const pie = `<footer class="pie">
  <span>Javier Meneses Perez, Málaga</span>
  <span class="pie__enlaces"><a href="mailto:javier05menesesperez@gmail.com">javier05menesesperez@gmail.com</a><a href="https://github.com/LaCroquetona" rel="noopener">GitHub</a><a href="https://www.linkedin.com/in/javier-meneses-perez" rel="noopener">LinkedIn</a></span>
</footer>`;
function pagina({ titulo, descripcion, cuerpo, base = false, propia = '', scripts = '' }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${base ? '<base href="../">\n' : ''}<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#0f2a36">
<link rel="icon" href="assets/tex/logo.png">
<link rel="stylesheet" href="css/catalogo.css">
</head>
<body>
<a class="saltar" href="${propia}#contenido">Saltar al contenido</a>
${cuerpo}
${scripts}
</body>
</html>
`;
}
const primeraFrase = (t) => {
  const f = t.split('\n\n')[0].split(/(?<=\.)\s/)[0];
  return f.length > 170 ? f.slice(0, 168).replace(/\s\S*$/, '') + '...' : f;
};
const estadoHtml = (e) => { const [a, ...b] = trozos(e); return `${esc(a)}${b.length ? `<span>${esc(b.join(', '))}</span>` : ''}`; };

// ---------------------------------------------------------- portada
const fila = (c) => `<tr class="fila" data-id="${c.id}" style="--propio:${c.color}">
  <td class="n"><i class="chip" aria-hidden="true"></i>${esc(c.desig)}</td>
  <td class="obj"><a href="${c.pagina}">${esc(c.meta.nombre)}</a><p>${enLinea.parseInline(huecos(primeraFrase(c.resumen)))}</p></td>
  <td class="peq">${esc(trozos(c.meta.tipo).join(', '))}</td>
  <td class="peq">${estadoHtml(c.meta.estado)}</td>
  <td class="peq">${esc(trozos(c.meta.tec).join(', '))}</td>
</tr>`;
const filaLuna = (p, l) => `<tr class="fila fila--luna" data-padre="${p.id}" style="--propio:${p.color}">
  <td class="n"><i class="chip chip--luna" aria-hidden="true"></i>${esc(l.desig)}</td>
  <td class="obj"><a href="${p.pagina}#${l.id}">${esc(l.meta.nombre)}</a><p>${enLinea.parseInline(huecos(primeraFrase(l.resumen)))}</p></td>
  <td class="peq">${l.meta.tipo ? esc(trozos(l.meta.tipo).join(', ')) : `Luna de ${esc(p.meta.nombre)}`}</td>
  <td class="peq">${l.meta.estado ? estadoHtml(l.meta.estado) : ''}</td>
  <td class="peq">${esc(trozos(l.meta.tec).join(', '))}</td>
</tr>`;
const conLunas = (c) => fila(c) + c.lunas.map((l) => '\n' + filaLuna(c, l)).join('');
const fichas = Object.fromEntries([sol, ...principales].map((c) => [c.id, {
  desig: c.desig, nombre: c.meta.nombre, pagina: c.pagina, color: c.color,
  tipo: trozos(c.meta.tipo).join(', '), estado: trozos(c.meta.estado).join(', '),
  resumen: enLinea.parseInline(huecos(primeraFrase(c.resumen))),
  lunas: (c.lunas || []).map((l) => `${l.desig} ${l.meta.nombre}`),
  x: c.x ?? CX, y: c.y ?? CY,
}]));

function seccion(md, titulo) {
  const i = md.indexOf(`## ${titulo}\n`);
  if (i < 0) return '';
  const resto = md.slice(i + titulo.length + 4);
  const fin = resto.search(/^## /m);
  return (fin < 0 ? resto : resto.slice(0, fin)).trim();
}
const tecnologias = seccion(sol.resto, 'Tecnologías').split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).slice(1)
  .map((l) => l.split('|').slice(1, -1).map((x) => x.trim()));
const cv = sol.meta.enlaces.find(([t]) => /CV/.test(t))?.[1];
const soloSol = sol.resumen.split('\n\n')[0].replace(/ Este sistema solar es mi taller[^.]*\./, '');
const portada = pagina({
  titulo: 'Taller Croquetiña, el catálogo de Javier Meneses Perez',
  descripcion: 'Portfolio de Javier Meneses Perez, estudiante de DAM: juegos, un ordenador TTL de 16 bits y herramientas propias, cada uno con cómo funciona por dentro y su código.',
  cuerpo: `${cabecera('catalogo')}
<main id="contenido">
  <section class="presentacion" aria-labelledby="t-quien">
    <div class="presentacion__quien">
      <h1 id="t-quien">Javier Meneses Perez</h1>
      <p class="presentacion__rol">Estudiante de DAM en Málaga. Busco empresa para las prácticas.</p>
      <p>${enLinea.parseInline(soloSol.replace(/^Soy Javier Meneses Perez, estudio Desarrollo de Aplicaciones Multiplataforma en MEDAC Málaga y busco empresa para las prácticas\. /, ''))}</p>
      <p>${enLinea.parseInline(seccion(sol.resto, 'Lo que me interesa'))} ${enLinea.parseInline(seccion(sol.resto, 'Ahora mismo aprendiendo').replace(/^Cómo/, 'Ahora aprendo cómo'))}</p>
      <p class="acciones">
        <a class="accion accion--fuerte" href="mailto:javier05menesesperez@gmail.com?subject=Contacto%20desde%20el%20Taller">Escríbeme</a>
        ${cv ? `<a class="accion" href="${cv}" download>Descargar el CV</a>` : ''}
        <a class="accion" href="https://www.linkedin.com/in/javier-meneses-perez" rel="noopener">LinkedIn</a>
        <a class="accion" href="https://github.com/LaCroquetona" rel="noopener">GitHub</a>
      </p>
    </div>
    <dl class="presentacion__tec" aria-label="Tecnologías">
      ${tecnologias.map(([q, c]) => `<dt>${esc(q)}</dt><dd>${enLinea.parseInline(c)}</dd>`).join('')}
      <dt>Formación</dt><dd>CFGS DAM en MEDAC Málaga; inglés B2, con 9 meses en Irlanda; <a href="${sol.pagina}#certificados">5 certificados</a></dd>
    </dl>
  </section>
  <section class="intro" aria-labelledby="t-cat-placa">
    <h2 id="t-cat-placa">El catálogo del taller</h2>
    <p>Cada objeto marcado en la placa es algo que he construido. Pulsa uno para ampliarlo; su entrada cuenta cómo funciona por dentro y, si tiene, enseña el código.</p>
  </section>
  <figure class="placa" id="placa">
    <div class="placa__marco">
      ${placa()}
      <div class="placa__mandos">
        <button type="button" class="mando" data-zoom="1" aria-label="Acercar">+</button>
        <button type="button" class="mando" data-zoom="-1" aria-label="Alejar">−</button>
        <button type="button" class="mando mando--todo" data-todo hidden>Toda la placa</button>
      </div>
      <aside class="ficha-flotante" id="ficha-flotante" aria-live="polite" hidden></aside>
    </div>
    <a class="placa__3d" href="3d.html">${ORBITA_MINI}<span>Ver el sistema en 3D</span></a>
    <figcaption><span><b>Placa I.</b> El taller en oblicuo. El tamaño de cada objeto es lo grande que es el proyecto; los cometas son lo personal.</span><span class="placa__ayuda">Pulsa un objeto para ampliarlo. Arrastra para moverte.</span></figcaption>
  </figure>
  <section class="catalogo" id="catalogo" aria-labelledby="t-cat">
    <h2 id="t-cat">Catálogo</h2>
    <p>Los planetas, del más cercano al sol al más lejano, cada uno con sus lunas debajo: las partes que tienen vida propia. Al final, los cometas.</p>
    <table class="tabla">
      <thead><tr><th scope="col">Nº</th><th scope="col">Objeto</th><th scope="col">Tipo</th><th scope="col">Estado</th><th scope="col">Tecnologías</th></tr></thead>
      <tbody>
${planetas.map(conLunas).join('\n')}
<tr class="separa"><td colspan="5">Cometas</td></tr>
${cometas.map(conLunas).join('\n')}
      </tbody>
    </table>
  </section>
  <p class="ver-sobre"><a href="${sol.pagina}">Sobre mí entero</a>: cómo trabajo, formación, certificados y lo que hago fuera de la pantalla.</p>
</main>
${pie}`,
  scripts: `<script type="application/json" id="fichas">${JSON.stringify(fichas).replace(/</g, '\\u003c')}</script>
<script type="module" src="js/placa.js"></script>`,
});
writeFileSync(join(RAIZ, 'index.html'), portada);

// ---------------------------------------------------------- entradas
mkdirSync(join(RAIZ, 'catalogo'), { recursive: true });
const zips = {};
for (const c of [...principales, ...cuerpos]) {
  const id = c.meta?.codigo;
  if (id && existsSync(join(RAIZ, `codigo/${id}.json`))) zips[id] = JSON.parse(leer(`codigo/${id}.json`)).zip;
}
const peso = (b) => b < 1024 * 1024 ? Math.round(b / 1024) + ' KB' : (b / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';

function botones(c) {
  const a = c.meta.enlaces.map(([t, h]) => `<a class="accion" href="${esc(h)}"${/^https?:/.test(h) ? ' rel="noopener"' : ''}>${esc(t)}</a>`);
  const id = c.meta.codigo;
  if (id && zips[id]) {
    a.push(`<button type="button" class="accion accion--codigo" data-codigo="${esc(id)}" data-nombre="${esc(c.meta.nombre)}" hidden>Explorar el código</button>`);
    a.push(`<a class="accion" href="codigo/${esc(zips[id].ruta)}" download>Descargar el código (.zip, ${peso(zips[id].bytes)})</a>`);
  }
  return a.length ? `<p class="acciones">${a.join('')}</p>` : '';
}

function entrada(c, anterior, siguiente) {
  const esSol = c === sol;
  const md = parser(c.pagina);
  const campos = esSol ? [] : [['Tipo', trozos(c.meta.tipo).join(', ')], ['Estado', trozos(c.meta.estado).join(', ')], ['Tecnologías', trozos(c.meta.tec).join(', ')]];
  for (const [k, v] of c.datos) campos.push([k, trozos(v).join(', ')]);
  const secciones = [...c.resto.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  let lunasHtml = '';
  if (c.lunas?.length) {
    secciones.push('Lunas');
    lunasHtml = `<h2 id="lunas">Lunas</h2>\n` + c.lunas.map((l) => {
      const mdl = parser(c.pagina, l.id + '-', 2);
      const ln = [['Tipo', trozos(l.meta.tipo).join(', ')], ['Estado', trozos(l.meta.estado).join(', ')], ['Tecnologías', trozos(l.meta.tec).join(', ')], ...l.datos].filter(([, v]) => v);
      return `<section class="luna-texto" id="${l.id}" aria-labelledby="t-${l.id}">
<h3 id="t-${l.id}"><span class="desig-peq">${esc(l.desig)}</span> ${esc(l.meta.nombre)}</h3>
${ln.length ? `<dl class="campos campos--luna">${ln.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${dato(v)}</dd>`).join('')}</dl>` : ''}
${mdl.parse(huecos(l.resumen))}
${mdl.parse(huecos(l.resto))}
${botones(l)}
</section>`;
    }).join('\n');
  }
  const ficha = (c.x != null) ? (() => {
    const vista = `${(c.x - 150).toFixed(0)} ${(c.y - 140).toFixed(0)} 420 260`;
    return `<figure class="localizacion">${placa({ interactiva: false, foco: c.id, vista })}
      <figcaption>Carta de localización: ${c.cometa ? 'un cometa, con su órbita alargada' : `el planeta número ${planetas.indexOf(c) + 1} contando desde el sol`}.</figcaption></figure>`;
  })() : `<figure class="localizacion">${placa({ interactiva: false, foco: 'nadie', vista: `${CX - 210} ${CY - 130} 420 260` })}<figcaption>Carta de localización: el centro del sistema.</figcaption></figure>`;
  const asociados = c.lunas?.length ? `<section class="asociados" aria-labelledby="t-asoc"><h2 id="t-asoc">Lunas</h2>
      <ul>${c.lunas.map((l) => `<li><a href="${c.pagina}#${l.id}"><b>${esc(l.desig)}</b>${esc(l.meta.nombre)}</a></li>`).join('')}</ul></section>` : '';
  const vecino = (v, cual) => v ? `<a class="${cual}" href="${v.pagina}"><span>${cual === 'ant' ? 'Anterior' : 'Siguiente'}</span><b>${esc(v.desig === 'Sol' ? 'Sol' : v.desig)}, ${esc(v === sol ? 'sobre mí' : v.meta.nombre)}</b></a>` : '<span></span>';
  const titulo = esSol ? 'Sobre mí' : c.meta.nombre;
  return pagina({
    base: true,
    propia: c.pagina,
    titulo: `${esSol ? 'Sobre mí' : `${c.desig}, ${c.meta.nombre}`}. Taller Croquetiña`,
    descripcion: primeraFrase(c.resumen).replace(/[*_`]/g, ''),
    cuerpo: `${cabecera(esSol ? 'sobre-mi' : '')}
<main id="contenido">
  <article class="entrada" style="--propio:${c.color}">
    <header class="ficha">
      <div>
        <p class="desig" aria-hidden="true">${esc(c.desig)}</p>
        <h1><span class="oculto">${esc(c.desig)}, </span>${esc(esSol ? c.meta.nombre : titulo)}</h1>
        <div class="resumen">${md.parse(huecos(c.resumen))}</div>
        ${campos.length ? `<dl class="campos">${campos.filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${dato(v)}</dd>`).join('')}</dl>` : ''}
        ${botones(c)}
      </div>
      <div class="ficha__lado">
        ${ficha}
        ${asociados}
      </div>
    </header>
    <div class="cuerpo">
      ${secciones.length ? `<nav class="indice" aria-labelledby="t-ind"><h2 id="t-ind">En esta entrada</h2>
        <ol>${secciones.map((s) => `<li><a href="${c.pagina}#${s === 'Lunas' ? 'lunas' : slug(s)}">${esc(s)}</a></li>`).join('')}</ol></nav>` : '<span></span>'}
      <div class="texto">
${md.parse(huecos(c.resto))}
${lunasHtml}
      </div>
    </div>
    <nav class="vecinos" aria-label="Otras entradas">${vecino(anterior, 'ant')}${vecino(siguiente, 'sig')}</nav>
  </article>
</main>
${pie}`,
    scripts: '<script type="module" src="js/entrada.js"></script>',
  });
}

const orden = [sol, ...principales];
orden.forEach((c, i) => {
  writeFileSync(join(RAIZ, c.pagina), entrada(c, orden[i - 1], orden[i + 1]));
});
console.log(`catalogo: index.html y ${orden.length} entradas (${planetas.length} planetas, ${cometas.length} cometas)`);
