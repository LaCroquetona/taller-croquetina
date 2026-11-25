---
nombre: Colony-Craft
estado: En diseño · fase 0
tipo: Juego
tec: Python → Lua → LÖVE
---

Un simulador 2D de empresa espacial: se siente sólido como SFS, se planifica como KSP y en su versión completa se convierte en un sandbox de gestión.

```datos
Fase: 0: diseño. Sin código aún
Regla: Diseña para el futuro, no implementes el futuro
Siempre: 2D. Nada de Unity
```

## Arquitectura decidida

- Coordenadas jerárquicas relativas al cuerpo padre: evita el "Kraken" de precisión de KSP sin origen flotante.
- Esferas de influencia por la fórmula de Laplace, patched conics y re-parenting al cruzar una SOI.
- La nave es una lista de objetos Pieza: un sólido rígido con la masa agregada.
- Velocity Verlet para el corte vertical; órbitas keplerianas on-rails más adelante.

## Plan

Fase 0 de diseño → fase 1, física en Python con TDD (pytest + matplotlib) → fase 2, a Lua con busted → fase 3, LÖVE2D. El primer test: la energía se conserva al cruzar una SOI.

## Diseño (noviembre de 2026)

Cohetes técnicos (TWR, Max Q, Isp, staging, cofia), cadencia de lanzamientos y ventanas, estaciones módulo a módulo, economía tipo SpaceX, una capa de I+D con banco de pruebas que estrecha la fiabilidad, registro automático estilo Cronolife, automatización de rutas y especialización de estaciones.

## Archivos

docs/vision.md, checklist.md (lista maestra con etiquetas de tiempo e impacto), futuro.md e inspiracion.md (investigación de KSP, SFS, Orbiter y Principia). Relacionado: Planetcraft, en Godot 4.6, con sprites de piezas de cohete y un planeta, sin lógica todavía.
