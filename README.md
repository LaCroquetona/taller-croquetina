# Taller Croquetiña

Mi portfolio, montado como el catálogo de un observatorio. La portada es una placa del cielo donde cada proyecto es un objeto rodeado a lápiz y numerado (TC 1, TC 2... y los cometas C/1 y C/2), y debajo está el catálogo en tabla. Cada proyecto tiene su entrada: qué es, cómo funciona por dentro, su historia, sus lunas (las partes que tienen vida propia) y, si tiene, su código para explorar o descargar.

Web: https://lacroquetona.github.io/taller-croquetina/

Los mismos proyectos están también como un sistema solar en 3D, en [3d.html](https://lacroquetona.github.io/taller-croquetina/3d.html): el sol soy yo (el "Sobre mí") y cada planeta es un proyecto, más grande cuanto más grande es.

## Cómo ejecutarla

No hay que instalar nada ni compilar: es HTML, CSS y JavaScript sin framework. Como usa módulos de JavaScript, hay que servirla desde un servidor local; abriendo `index.html` con doble clic no carga.

```
python -m http.server 8000
```

Y abrir http://localhost:8000.

## Controles

En la placa del catálogo:

| Acción | Ratón y teclado | Táctil |
| --- | --- | --- |
| Ampliar un proyecto | Clic en él, o Tab y Enter | Tocarlo |
| Moverse | Arrastrar | Arrastrar |
| Acercar y alejar | Botones + y −, o Ctrl y la rueda | Pellizco o botones |
| Volver a toda la placa | Esc o "Toda la placa" | Botón "Toda la placa" |

Sin JavaScript cada objeto de la placa es un enlace normal a su entrada.

En el 3D:

| Acción | Ratón y teclado | Táctil |
| --- | --- | --- |
| Girar | Arrastrar | Arrastrar |
| Acercar | Rueda | Pellizco |
| Ir a un proyecto | Clic en su nombre, o Tab y Enter | Tocar su nombre |
| Volver | Esc | Botón "Todo el sistema" |
| Parar el movimiento | Botón "Pausar movimiento" | Igual |

Si el sistema tiene activado reducir el movimiento, la placa no anima el zoom y el 3D arranca parado.

## Carpetas

- `index.html`: el catálogo (la placa y la tabla). `catalogo/`: una página por proyecto. Las dos cosas se generan, no se tocan a mano.
- `3d.html`: el sistema en 3D. `proyectos.html` solo redirige al catálogo, para que no se rompan los enlaces antiguos.
- `css/catalogo.css`: los estilos del catálogo; `css/sistema.css`, los del 3D.
- `js/placa.js`: la placa de la portada (ampliar, mover, la ficha de cada objeto). `js/entrada.js`: el botón del explorador de código en cada entrada.
- `contenido/`: un Markdown por proyecto con su ficha (estado, tipo, tecnologías y enlaces) y su texto. Es lo único que hay que tocar para cambiar lo que pone la web.
- `js/sistema/`: la escena. `catalogo.js` dice qué cuerpo orbita dónde, `kepler.js` calcula las órbitas y `motor.js` lleva la cámara, las etiquetas y el render.
- `js/modelos/`: el modelo 3D de cada proyecto, hechos con geometría de Three.js y texturas pintadas por código. Se cargan solo cuando hacen falta.
- `js/lectura.js` y `js/contenido.js`: el panel de lectura y el lector de Markdown.
- `js/codigo.js`: el explorador de código (árbol de archivos, visor con colores y descargas).
- `codigo/`: las instantáneas del código de cada proyecto que se puede explorar.
- `herramientas/`: los scripts que generan lo anterior.
- `t/`: la página a la que lleva la tarjeta NFC de One Last Pack.

## Cómo se genera

- `node herramientas/generar.mjs` lee `contenido/*.md` y genera `contenido/indice.json` (un índice de todos los cuerpos, por si hace falta fuera de la web). Después llama a `herramientas/catalogo.mjs`, que genera `index.html` y las páginas de `catalogo/`. La placa sale de las órbitas de `js/sistema/catalogo.js`, así que coincide con el 3D; el color de cada proyecto está sacado de su modelo 3D.
- `python herramientas/instantanea.py` copia el código de los proyectos a `codigo/` con su índice y su zip. Copia el último commit de cada repo, así no se cuela nada a medio hacer, y la web no tiene que pedirle nada a GitHub en directo (sin token solo deja 60 peticiones por hora).

## Publicación

Se publica con GitHub Pages desde la rama `main`: cada push a `main` actualiza la web.

## Créditos

- [Three.js](https://threejs.org) (MIT) para el 3D, [marked](https://marked.js.org) (MIT) para el Markdown y [Prism](https://prismjs.com) (MIT) para colorear el código. Están copiadas en `js/lib`, con sus licencias.
- Fuentes Jost, Atkinson Hyperlegible y Commit Mono, con licencia OFL (en `assets/fuentes`).
- Los modelos, las texturas, el logo y los textos son míos.

Javier Meneses Perez · javier05menesesperez@gmail.com
