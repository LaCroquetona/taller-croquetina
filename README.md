# Taller Croquetiña

Mi portfolio: mis proyectos como un sistema solar en 3D. El sol soy yo (el "Sobre mí") y cada planeta es un proyecto; cuanto más grande, más grande es el proyecto. Al acercarte a uno se abre cómo funciona por dentro, su historia y, si tiene, su código para explorar o descargar.

Web: https://lacroquetona.github.io/taller-croquetina/

Si no quieres el 3D, el botón "Ver en lista" o [proyectos.html](https://lacroquetona.github.io/taller-croquetina/proyectos.html) lo enseñan todo en una página normal, que funciona también sin JavaScript.

## Cómo ejecutarla

No hay que instalar nada ni compilar: es HTML, CSS y JavaScript sin framework. Como usa módulos de JavaScript, hay que servirla desde un servidor local; abriendo `index.html` con doble clic no carga.

```
python -m http.server 8000
```

Y abrir http://localhost:8000.

## Controles

| Acción | Ratón y teclado | Táctil |
| --- | --- | --- |
| Girar | Arrastrar | Arrastrar |
| Acercar | Rueda | Pellizco |
| Ir a un proyecto | Clic en su nombre, o Tab y Enter | Tocar su nombre |
| Volver | Esc | Botón "Todo el sistema" |
| Parar el movimiento | Botón "Pausar movimiento" | Igual |

Si el sistema tiene activado reducir el movimiento, la web arranca parada.

## Carpetas

- `index.html`: el sistema en 3D. `proyectos.html`: todo en una página.
- `contenido/`: un Markdown por proyecto con su ficha (estado, tipo, tecnologías y enlaces) y su texto. Es lo único que hay que tocar para cambiar lo que pone la web.
- `js/sistema/`: la escena. `catalogo.js` dice qué cuerpo orbita dónde, `kepler.js` calcula las órbitas y `motor.js` lleva la cámara, las etiquetas y el render.
- `js/modelos/`: el modelo 3D de cada proyecto, hechos con geometría de Three.js y texturas pintadas por código. Se cargan solo cuando hacen falta.
- `js/lectura.js` y `js/contenido.js`: el panel de lectura y el lector de Markdown.
- `js/codigo.js`: el explorador de código (árbol de archivos, visor con colores y descargas).
- `codigo/`: las instantáneas del código de cada proyecto que se puede explorar.
- `herramientas/`: los scripts que generan lo anterior.
- `t/`: la página a la que lleva la tarjeta NFC de One Last Pack.

## Cómo se genera

- `node herramientas/generar.mjs` lee `contenido/*.md` y genera `contenido/indice.json` (para la vista en lista) y `proyectos.html`.
- `python herramientas/instantanea.py` copia el código de los proyectos a `codigo/` con su índice y su zip. Copia el último commit de cada repo, así no se cuela nada a medio hacer, y la web no tiene que pedirle nada a GitHub en directo (sin token solo deja 60 peticiones por hora).

## Publicación

Se publica con GitHub Pages desde la rama `main`: cada push a `main` actualiza la web.

## Créditos

- [Three.js](https://threejs.org) (MIT) para el 3D, [marked](https://marked.js.org) (MIT) para el Markdown y [Prism](https://prismjs.com) (MIT) para colorear el código. Están copiadas en `js/lib`, con sus licencias.
- Fuentes Jost, Atkinson Hyperlegible y Commit Mono, con licencia OFL (en `assets/fuentes`).
- Los modelos, las texturas, el logo y los textos son míos.

Javier Meneses Perez · javier05menesesperez@gmail.com
