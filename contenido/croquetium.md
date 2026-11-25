---
nombre: Croquetium-16
estado: En diseño
tipo: Hardware
tec: TTL · Logisim · Digital
---

Un ordenador de 16 bits con chips TTL, diseñado desde cero. Empezó en 4º de la ESO (~2017) tras ver a Ben Eater y siguió con Nand2Tetris. La pregunta de origen: si alguien en los 50 pudo construir su ordenador, yo también puedo entenderlo.

```datos
Control: Cableado, de un solo ciclo (sin microcódigo)
Instrucción: 16 bits: [_][X][Y][OOOOO][DDDDD][JJJ]
Reloj: 1-5 MHz objetivo
Meta: CPU + VGA + CLI + CROQUETIUM BASIC
```

## Arquitectura

- Los bits de la instrucción mandan directamente sobre el hardware. El bit 15 está sin decidir (candidato: cargar inmediatos).
- Registros A, B, C (solo dirección de salto) y PC. RAM doble: M direccionada por A y N por B, de 65K×16 cada una.
- Doble bus par/impar: las direcciones pares son instrucciones de CPU/ALU; las impares, el bus de periféricos.
- 3 flags: Z, N y P, sin carry ni overflow. Los saltos comparan JJJ con los flags; si coincide, PC ← C.
- El destino DDDDD va en binario puro (N, M, C, B, A): escribe en varios registros a la vez.
- VGA con su propio reloj de píxel y vídeo por tiles de 8 y 4 bits seleccionables.

## Archivos

La ALU en Digital (ALU.dig, exportada a VHDL), Logisim (.circ) y Deeds (ALU_16bit_Test.pbs), con una captura de marzo de 2025. La documentación principal está en Notion.

## Pendiente

El formato del bus impar, cargar inmediatos en A, el análisis de ruta crítica, el shift register del vídeo, el BASIC, el teclado y los cartuchos. Aún no está en protoboard: el modelo de aquí es la versión final soñada, con la protoboard al lado.
