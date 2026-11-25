---
nombre: Reproductor MP3
estado: En marcha · v1
tipo: Hardware
tec: ESP32 · OLED · impresión 3D
---

Un reproductor MP3 tipo llavero con forma de mini consola portátil, que estoy fabricando como regalo. Además de música lleva minijuegos.

```datos
Placa: ESP32 WROOM-32
Pantalla: OLED de 1,3" por I2C
Carcasa: impresa en 3D
Audio: salida jack y Bluetooth
Canciones: en una microSD, cargadas por WiFi
Estado: v1 con 7 juegos, falta probarla en el ESP32
```

## Qué lleva

La parte del MP3 la programo yo. Alrededor hay varios estilos de menú, una mascota que escucha en la pantalla de música y mi logo al arrancar.

Los juegos: solitario y otros de cartas, un runner, plataformas con unos 10 niveles y hundir la flota.

## Cartas por capas

Las cartas no son 52 imágenes: cada una se monta al dibujarla con tres capas, el fondo, el palo y el número.

## Lo que falta

Probar la v1 en el ESP32 de verdad.

[[hueco: fotos de la carcasa o de la pantalla]]
