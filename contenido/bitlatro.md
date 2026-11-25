---
nombre: Bitlatro
estado: Publicado · v0.5.1
tipo: Juego (fan)
tec: Python · TIC-80 PRO
enlace: Repositorio | https://github.com/LaCroquetona/Bitlatro
---

Una versión compacta y fiel de Balatro para la consola fantasía TIC-80 (240×136, 16 colores), escrita en Python con pocketpy. Proyecto fan sin ánimo de lucro.

```datos
Código: Un solo script: 3.833 líneas, ~140 KB, 25 secciones comentadas con índice
Documentación: 91 KB de documentación técnica
Licencia: MIT · README y CHANGELOG en español e inglés
Arte y música: 100 % suyos
```

## Qué tiene

- 8 barajas y 93 jokers reales: 75 fieles y 18 provisionales.
- 12 manos, con Repóker, Full de color y Color de cinco.
- 12 planetas, 8 mejoras de carta, foil y holo, 4 sellos.
- Tienda con rerolls y sobres normal, jumbo y mega; ciegas pequeña, grande y jefe; antes más allá del 8; cash out con intereses.

## Cómo funciona por dentro

- Máquina de estados en TIC() con 6 pantallas: menú, juego, visor del mazo, tienda, ciega y game over.
- Jokers por familias: cada joker se declara como (nombre, familia, parámetros) en JDEFS. ("Greedy Joker", F_SMUL, 3, 3) es +3 mult por cada diamante. Un joker nuevo que encaje es una línea.
- Partículas por tipo de efecto (fichas, mult, ×mult y dinero) y temblor amortiguado. Tooltips con la descripción de los 93 jokers.

## Historia

- Junio de 2025: prototipo "Balaro" en Lua que solo detectaba manos.
- Abril de 2026: empieza de cero en Python. Mayo: el motor de puntuación. Junio: la partida completa y los planetas.
- v0.5.0 (8/10/2026): reescritura legible al pasar a TIC-80 PRO. Antes todo tenía que caber en 64 KB: nombres cortos, sangría de 1 espacio y sin comentarios.
- v0.5.1 (15/10). Una auditoría contra la wiki quitó 30 jokers inventados. Dos ports a Lua se descartaron.

## Autoría

Como lo cuenta su README: el código inicial y la estructura son suyos; a partir de ahí usó IA (Claude) como asistente para ampliarlo, revisarlo y documentarlo. El arte y la música son 100 % suyos.

## Lo siguiente

Los 18 jokers provisionales, ciegas jefe, vales, tarots y espectrales, saltar ciegas, fondo animado, guardar partida y componer la música.
