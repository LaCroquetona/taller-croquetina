---
nombre: Cubo de Rubik
estado: Programa terminado (v1.0) · resolvedor en marcha
tipo: Programa y cubos
tec: Python, sin librerías externas
codigo: rubik
enlace: Repositorio en GitHub | https://github.com/LaCroquetona/cubo-rubik
---

Un cubo de Rubik de 1 a 10 capas que se juega en la terminal, hecho en Python sin librerías externas. Y alrededor, todo lo que tiene que ver con cubos: resolverlos a ciegas, a una mano, el 6×6, un resolvedor propio y la idea de un mosaico.

```datos
Código: un archivo, cubo_rubik.py, de ~700 líneas
Tamaños: de 1×1 a 10×10
Algoritmos: las 21 PLL más sune, antisune, sexy y sledge
Registro: cada resolución en resoluciones.jsonl
Descarga: CuboRubik.exe para Windows en Releases, generado por una GitHub Action
```

## Cómo funciona

### El modelo: posición y normal

Guardar el cubo como 6 caras de N×N es fácil; girarlo es lo difícil. Si escribes a mano qué pegatina va a dónde en cada giro, sirve para el 3×3 y poco más. Así que lo hice al revés: cada pegatina se convierte en un punto del espacio y en la dirección hacia donde mira.

- `coordenadas_celda` pasa una pegatina (cara, fila, columna) a una posición 3D `(x, y, z)` con coordenadas de 0 a N-1, y a una normal: el vector que sale de la cara, por ejemplo `(0, 1, 0)` para la de arriba.
- Un giro es una rotación de 90° alrededor de un eje. `girar_posicion` rota el punto dentro del cubo y `girar_normal` rota el vector.
- `girar_capas` recorre todas las pegatinas, gira solo las que tienen la coordenada del eje dentro de las capas que se mueven y con `coordenadas_a_celda` las devuelve a su cara, fila y columna.

Con eso, girar la cara R de un 3×3 o la tercera capa de un 10×10 es el mismo código. No hay ni una tabla de giros escrita a mano.

### La notación

Acepta la notación completa: caras (`U D L R F B`), primas y dobles (`R'`, `U2`), rotaciones del cubo entero (`x y z`), capas del centro (`M E S`), giros anchos (`r`, `Rw`, `3Rw`) y capas internas de los cubos grandes (`2R`). Se pueden escribir varios giros seguidos en un mensaje: `R U R' U'`. Todo se traduce a la misma llamada: un eje, unas capas y un sentido.

### Analizar un algoritmo

Si escribes el nombre de un algoritmo (por ejemplo `Ja`), antes de hacerlo te enseña en qué caso se usa y qué hace. Para eso usa un cubo "marcado", donde cada pegatina lleva su propia etiqueta en vez de un color, le aplica el algoritmo y mira dónde ha acabado cada etiqueta:

- Si la cara de arriba sigue siendo toda de arriba, es una PLL. Prueba a terminar con `U`, `U2` o `U'` para encontrar el ajuste que deja más piezas en su sitio y te dice si el algoritmo acaba con la capa girada.
- Saca los ciclos de esquinas y de aristas (`UFR -> UBR -> UBL -> UFR`, o `UF <-> UB` si es un intercambio).
- Aplica el algoritmo al revés sobre un cubo resuelto para dibujar desde arriba cómo está la capa antes de hacerlo.

### Sin cronómetro

No tiene cronómetro a propósito: la idea es ir con calma y optimizar. Al resolver un cubo mezclado te dice en cuántos giros y en cuántos mensajes lo has hecho, la media de giros por mensaje y tu récord. Cada resolución se guarda como una línea JSON en `resoluciones.jsonl`, con la fecha, el tamaño, los giros, los mensajes, la mezcla y todo lo que escribiste. También hay `deshacer`, `reiniciar`, `mezclar` y una ayuda que se pone y se quita con `?`.

### La pantalla

El cubo se dibuja desplegado en cruz con colores de 256 tonos de la terminal. El tamaño de cada pegatina (1, 3, 5 o 7 caracteres) se elige solo según lo que quepa en la ventana, así un 10×10 entra en pantalla y un 3×3 se ve grande.

## El resolvedor

La segunda parte, en marcha: un resolvedor propio por fases, como resuelvo yo (cruz, F2L, cruz de arriba, OLL reducida y PLL), que detecta qué estructura está ya formada si algo se rompe en vez de empezar de cero.

[[hueco: estado actual del resolvedor (qué fases funcionan ya)]]

## Fuera de la pantalla

- Resuelvo a ciegas, y tengo un cubo de Lego raspado para resolverlo al tacto.
- También a una mano, el Square-1, el Ghost y el 6×6.

## El mosaico

Una idea pendiente: un dibujo de más o menos 1 × 1 m hecho con mini cubos de 3×3. Estoy buscando un proveedor barato al por mayor.

[[hueco: planos o archivos del cubo para descargar, si los hay]]
