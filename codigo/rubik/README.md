# Cubo de Rubik en consola

Cubo de Rubik de 1 a 10 niveles para jugar desde la terminal, hecho en Python sin librerías externas.

![Cubo 3x3 con la ayuda en pantalla](img/captura.png)

## Descargar

En [Releases](../../releases) está `CuboRubik.exe` para Windows: se abre sin instalar nada (mejor en Windows Terminal). También puedes abrir `Cubo de Rubik.bat` si tienes Python.

## Cómo se juega

```
python cubo_rubik.py
```

Eliges el tamaño y el modo: con la ayuda en pantalla o solo el cubo. La ayuda se puede poner y quitar en cualquier momento con `?`.

Hace falta una terminal con colores y caracteres Unicode (Windows Terminal, la de VS Code, cualquiera de Linux o Mac).

## Notación

| Escribe | Qué hace |
|---|---|
| `U D L R F B` | gira una cara |
| `R'` `U2` | al revés / dos veces |
| `x y z` | gira el cubo entero |
| `M E S` | capas del centro |
| `r u f` o `Rw` | cara y capa de al lado |
| `2R` `3Rw` | capas internas en cubos grandes |

Se pueden escribir varios giros seguidos: `R U R' U'`.

## Algoritmos

Las 21 PLL (`Aa Ab Eperm Fperm Ga Gb Gc Gd H Ja Jb Na Nb Ra Rb T Ua Ub V Y Z`) y algunos básicos (`sune antisune sexy sledge`). Están pensados para el 3x3.

## Comandos

`mezclar`, `deshacer`, `reiniciar`, `?` para la ayuda, `+` y `-` para el tamaño, `menu` y `salir`.

No hay cronómetro: la idea es ir con calma y optimizar. Al resolver un cubo mezclado te dice en cuántos giros y en cuántos mensajes lo has hecho, la media de giros por mensaje y tu récord de giros.

Cada resolución se guarda en `resoluciones.jsonl` (una por línea, con fecha, tamaño, giros, mensajes, mezcla y lo que escribiste en cada mensaje).

## Autor

Hecho por **Javier Meneses Perez**.
