---
nombre: Cubo de Rubik
estado: En marcha
tipo: Programa y cubos
tec: Python puro
---

Un cubo de Rubik en la terminal, en Python sin librerías externas, y alrededor todo lo que tiene que ver con cubos: el resolvedor, el cubo a ciegas, el 6×6 y el mosaico.

```datos
Código: 721 líneas
Tamaños: De 1 a 10 capas
Registro: resoluciones.jsonl
```

## Cómo funciona

- Cada pegatina tiene posición 3D y normal. Un giro rota posiciones y normales de las capas afectadas (girar_posicion, girar_normal, girar_capas), así vale para cualquier N.
- Notación completa: caras, primas y dobles, rotaciones x, y, z, capas centrales M, E, S, giros anchos (r, Rw, 3Rw) y capas internas (2R).
- 21 PLL más sune, antisune, sexy y sledge, con análisis de ciclos del algoritmo y vista previa.
- Sin cronómetro a propósito: cuenta giros y mensajes y guarda el récord de giros. Cada resolución va a resoluciones.jsonl con fecha, tamaño, giros, mezcla y lo que escribiste.

## El resolvedor

La segunda parte, en marcha: un resolvedor propio por fases (cruz, F2L, cruz superior, OLL reducida y PLL) que detecta qué estructura está formada si algo se rompe. El 3×3 grande de aquí se mezcla y se deshace capa a capa.

## Fuera de la pantalla

- Resuelve a ciegas con un cubo de Lego raspado para resolverlo al tacto: es el cubo gris con las pegatinas en relieve.
- A una mano, Square-1, Ghost y 6×6.

## El mosaico

Una idea: un dibujo de ~1 × 1 m hecho con mini cubos de 3×3. Está buscando proveedor barato al por mayor. El de aquí dibuja el logo del taller.

## Planos para descargar

[[hueco: planos o archivos del cubo para que la gente se los descargue]]
