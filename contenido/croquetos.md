---
nombre: CroquetOS
estado: Terminado · v1.0
tipo: Presentación interactiva
tec: Lua · LÖVE 11
codigo: croquetos
---

Mi presentación de marca personal para una práctica de DAM, hecha como un sistema operativo de escritorio en vez de con diapositivas: el escritorio que tendría el Croquetium-16. Arranca como un ordenador de verdad, enseña su propio código mientras "carga" y deja un escritorio con iconos y ventanas. Cada archivo es una parte de la presentación.

```datos
Código: 1.219 líneas de Lua: main.lua (706), contenido.lua, fuentes.lua, iconos.lua y paleta.lua
Motor: LÖVE, el mismo que One Last Pack
Pantalla: virtual de 640 de ancho, escalada sin suavizar; el alto (de 320 a 480) se adapta a la proporción de la pantalla
Imágenes: solo el logo y el icono de la ventana; los iconos se pintan con rectángulos
Entrega: un CroquetOS.exe con el juego dentro
```

## Cómo se usa

Al arrancar sale una BIOS, luego el código del propio sistema subiendo por la pantalla cada vez más rápido con una barra de porcentaje, y al final el logo con "PULSA UNA TECLA". Después, el escritorio:

| Archivo | Qué es |
|---|---|
| LEEME.TXT | quién soy y por qué esto no son diapositivas |
| SOBRE_MI.VID | el vídeo de presentación, reproducido dentro de una ventana |
| MAS_ALLA.DOC | lo que comunico, lo que dejo en los demás y lo que no enseño |
| PROPUESTA.EXE | mi propuesta de valor |
| VALORES.CFG | mis valores |
| AUDIENCIA.DOC | a quién le hablo |
| HISTORIA.TXT | de dónde vengo |
| RED.NET | dónde encontrarme |
| PROYECTOS/ | una carpeta con Croquetium-16, Bitlatro, los cubos, el solitario, Perspectiva.py, el papel y las estrellas |
| TERMINAL | una línea de comandos |

Las flechas pasan de una parte a la siguiente (abren su ventana y cierran las demás), así se puede presentar en orden. Las ventanas se abren con doble clic, se arrastran por la barra de título y se cierran. Al final, APAGAR enseña la pantalla de despedida.

## Cómo está hecho

### Pantalla virtual

Todo se pinta en un lienzo de 640 píxeles de ancho que luego se escala con filtro `nearest`, sin suavizar, para que el pixel se vea duro. El alto no es fijo: se calcula según la proporción de la pantalla, así en un monitor 16:10 o en un proyector raro no quedan bandas negras. El ratón se convierte de coordenadas de pantalla a coordenadas del lienzo para saber qué se toca.

### Contenido separado del código

Todo el texto está en `contenido.lua` como datos: cada parte es una tabla con su nombre de archivo, su icono y una lista de bloques (`{"t", título}`, `{"h", subtítulo}`, `{"p", párrafo}`, `{"l", lista}`, `{"sep"}`). La ventana no sabe qué parte está pintando: recorre los bloques y los coloca con su salto de línea. Cambiar la presentación es tocar ese archivo.

### Ventanas

Las ventanas viven en una lista y la última es la de arriba. Al tocar una, pasa al final de la lista. Cada una tiene su scroll con la rueda y su tipo: documento, carpeta, vídeo o terminal. El vídeo es un `.ogv` que LÖVE reproduce dentro de la ventana y se pausa al cerrarla.

### La terminal

Acepta `AYUDA`, `LS` (lista los archivos y la carpeta de proyectos), `ABRE X`, `QUIEN`, `SIGUIENTE`, `LIMPIA` y `APAGAR`. Busca el archivo por nombre o por id, guarda como mucho 200 líneas y, si no conoce la orden, lo dice.

### El arranque lee su propio código

La animación de carga no es un texto inventado: `cargarCodigo()` lee con `love.filesystem.read` los `.lua` del propio programa y los enseña subiendo por la pantalla con una dirección en hexadecimal delante de cada línea. Lo que se ve cargar es CroquetOS de verdad.

### Fuente e iconos propios

La fuente es de 3×5 píxeles, dibujada en el propio código con `#` y `.`, como la de Bitlatro. Solo tiene mayúsculas: las minúsculas y las tildes usan la mayúscula, y la Ñ tiene su propio dibujo. Los iconos (carpeta, documento, programa, vídeo, red, terminal) son de 24×24 y se pintan con rectángulos de colores, sin imágenes. La paleta son nueve colores sacados del logo, más vivos: azul para el escritorio, crema para las ventanas, naranja croqueta para las barras de título y verde para lo activo.
