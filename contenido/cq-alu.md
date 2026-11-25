---
nombre: ALU de 32 operaciones
---

La ALU de Croquetium-16: 16 bits y 32 operaciones. Una ROM traduce los 5 bits de la operación a 8 señales de control (SX, ZX, NX, SY, ZY, NY, F y NO) y una puerta aparte detecta las cuatro operaciones que dividen el resultado entre 2.

- Doblar una entrada no necesita sumador: es cablear cada bit una posición a la izquierda y un 74HC157 para elegir si se dobla.
- Dividir entre 2 es lo mismo hacia la derecha, a la salida, con cuatro 74HC157.
- Estimación: de 40 a 50 chips para la ALU entera.

Las luces de la pantalla de este modelo cambian de operación al azar para enseñar las señales. La tabla completa está en la página de Croquetium-16.
