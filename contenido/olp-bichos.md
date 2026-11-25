---
nombre: Bichos procedurales
---

Cada carta lleva un bicho simétrico, como los space invaders, sacado de una semilla.

- El RNG propio elige densidad, estrechez, redondez y dónde cae el centro de masa (cabezón o panzudo).
- Dos pasadas de suavizado rellenan huecos y quitan píxeles sueltos.
- Luego salen cuernos, patas, ojos (a veces uno solo) y panza.
- Hay una versión con los ojos cerrados para que parpadee.

La pantalla usa bicho.lua portado a JavaScript. Usa otro generador de números, así que la misma semilla no da el mismo bicho que en el juego.
