---
nombre: Solitario en terminal
estado: Terminado · v1.0
tipo: Juego
tec: Python
codigo: solitario
enlace: Repositorio en GitHub | https://github.com/LaCroquetona/solitario-terminal
---

Un solitario Klondike que se juega en la consola. Fue mi primer programa grande, en 1º de Bachillerato, cuando solo sabía usar la terminal y las listas de Python. Descubrí que Python podía pintar las cartas de la baraja Unicode (🂡 🂱 🃁 🃑) y con eso me puse a hacer el solitario entero.

```datos
Lenguaje: Python 3, sin librerías externas (solo random y os)
Primera versión: 106 líneas, de 1º de Bachillerato
Versión 1.0: 164 líneas, publicada en GitHub con un .exe para Windows
Cartas: los caracteres de la baraja de Unicode, con colores ANSI
```

## Cómo está hecho

Todo son listas, porque era lo que sabía usar:

- Cada carta es una lista `[palo, valor, símbolo, boca abajo]`, por ejemplo `['H', 12, '🂽', 1]`. La baraja entera está escrita a mano: 52 listas.
- El tablero (`game`) son 7 listas, una por columna.
- Las fundaciones (`Orden`) son 4 listas que empiezan con una carta falsa de valor 0 de cada palo. Así la siguiente que entra siempre es el valor anterior + 1 y el As no necesita un caso aparte.
- El cursor es otra lista de 7 huecos con un `☞` en uno. Moverlo es rotar la lista: `w` saca el primer elemento y lo pone al final, `s` al revés.

`PrepareGame` reparte en escalera recorriendo las columnas con dos bucles: 1 carta en la primera y 7 en la última. Lo que sobra es el mazo. `PrintGame` pinta las fundaciones arriba y luego cada columna en una fila, con las cartas boca abajo como 🂠, los corazones y diamantes en rojo con códigos ANSI y la columna elegida en verde. La última carta de cada columna se pone boca arriba al pintarla.

Para mover, `CheckCards` busca en la columna de origen una carta boca arriba que encaje en la de destino (valor uno menos y color contrario), y esa carta se mueve con todo lo que tiene encima, cortando la lista con `game[origen][corte:]`.

## La primera versión

La de 1º de Bachillerato, de 106 líneas, ya repartía, pintaba el tablero en color, movía el cursor, movía grupos de cartas entre columnas comprobando valor y color y mandaba cartas a las fundaciones. Le faltaba robar del mazo, el descarte, la regla de que en una columna vacía solo entra un Rey y detectar la victoria. También tenía líneas de prueba sueltas, como imprimir la carta que se movía.

## La versión 1.0

La que está en GitHub completa lo que faltaba sin cambiar la forma de programarlo:

- `Robar`: saca una carta del mazo al descarte y, si el mazo está vacío, el descarte vuelve al mazo dado la vuelta.
- `PuedeIr` junta en una función la regla de colocar: valor uno menos y color contrario, o un Rey en una columna vacía.
- `AFundacion` y `Victoria`: se gana cuando las cuatro fundaciones llegan al Rey (14 cartas contando la falsa).
- Se limpia la pantalla en cada turno y los errores salen como mensaje en vez de romper el juego.
- Un `.bat` para abrirlo con doble clic y una GitHub Action que genera `Solitario.exe` con PyInstaller cada vez que subo una etiqueta de versión.

## Controles

| Tecla | Qué hace |
|---|---|
| `w` / `s` | mover el cursor entre columnas |
| `d` | elegir columna de origen y luego la de destino (otra vez en la misma la suelta) |
| `a` | mandar la carta de arriba a su fundación |
| `r` | robar del mazo |
| `e` | coger la carta del descarte para moverla con `d` o `a` |
| `q` | salir |

Cada tecla se escribe y se confirma con Enter. Las cartas se ven mejor en Windows Terminal.
