---
nombre: Colony-Craft
estado: En diseño · fase 0
tipo: Juego
tec: Python → Lua → LÖVE
---

Un simulador 2D de empresa espacial: que se sienta sólido como Spaceflight Simulator, que se planifique como Kerbal Space Program y que, en su versión completa, se convierta en un sandbox de gestión con colonias. Está en fase 0: todo lo que hay es diseño, todavía sin código.

```datos
Fase: 0, diseño; sin código todavía
Regla: diseña para el futuro, no implementes el futuro
Siempre: 2D, nada de Unity
Documentos: vision.md, checklist.md, futuro.md e inspiracion.md
```

## La física, decidida antes de programar

- Coordenadas jerárquicas: cada objeto guarda su posición relativa al cuerpo que orbita. Así se evita el "Kraken" de KSP (los errores de precisión de coma flotante lejos del origen) sin tener que mover el origen del mundo.
- Esferas de influencia calculadas con la fórmula de Laplace y órbitas por cónicas encadenadas (patched conics). Al cruzar una esfera de influencia, la nave cambia de cuerpo padre.
- La nave es una lista de objetos `Pieza` que se comporta como un único sólido rígido con la masa sumada.
- Velocity Verlet como integrador del primer corte vertical (la primera versión jugable). Más adelante, órbitas keplerianas "sobre raíles" cuando la nave no acelera.

## El plan por fases

| Fase | Qué |
|---|---|
| 0 | diseño |
| 1 | la física en Python con TDD (pytest y matplotlib para dibujar las órbitas) |
| 2 | pasarla a Lua con tests en busted |
| 3 | el juego en LÖVE |

El primer test que quiero escribir: que la energía se conserva al cruzar una esfera de influencia.

## Qué quiere ser

Cohetes con su técnica de verdad (TWR, Max Q, Isp, etapas, cofia), cadencia de lanzamientos y ventanas, estaciones montadas módulo a módulo y luego especializadas, una economía tipo SpaceX y una capa de I+D con banco de pruebas que va estrechando la fiabilidad de las piezas. De Cronolife hereda el registro automático de misiones. Y para las colonias, dos caminos abiertos: una gestión desde arriba tipo Rimworld o Prison Architect, o una vista lateral tipo The Blockheads u Oxygen Not Included.

## Documentos

`vision.md`, `checklist.md` (la lista maestra, con etiquetas de tiempo e impacto), `futuro.md` e `inspiracion.md`, con lo que investigué de KSP, Spaceflight Simulator, Orbiter y Principia. Relacionado: Planetcraft, una prueba en Godot 4.6 con sprites de piezas de cohete y un planeta, sin lógica todavía.
