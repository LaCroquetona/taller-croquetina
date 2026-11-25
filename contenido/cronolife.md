---
nombre: Cronolife
estado: En marcha · era Fundacional
tipo: Simulación narrativa
tec: Spaceflight Simulator 1.6 · Notion
---

Una agencia espacial privada que me he inventado, jugada en Spaceflight Simulator 1.6 y documentada entera en Notion como si fuera real: vehículos con su ficha técnica, misiones con su informe, ensayos de laboratorio con su protocolo y un programa de satélites con sus hitos. En la historia, Crono Life se funda en 2005 en Canarias, es la primera agencia que sale al espacio después del Apolo y su mandato es encontrar un segundo hogar para la humanidad: la órbita, la Luna y Marte.

```datos
Simulador: Spaceflight Simulator 1.6 en modo Realista, escala 1:1, atmósferas ×3,33
Documentación: Notion, con bases de datos de flota, misiones, ensayos, módulos y programas
Era actual: Fundacional (pruebas suborbitales)
Programa activo: OrbiNet, una red de satélites de comunicaciones propia
Vuelos: CRO-001 (fallo) y CRO-002 (éxito)
Ensayos: CASE-001 (éxito), CASE-002 (parcial), CASE-003 (anulado)
Mods: Electricity, More Parts, Utility Pack, Procedural Parts y un texture pack propio con los logos
```

## Las reglas

- Las misiones (CRO-001, CRO-002...) son la historia. Los ensayos (TEST-001, CASE-001...) son la única fuente de datos numéricos, y se hacen en un mundo aparte que hace de laboratorio. Los datos de una misión nunca se copian a la ficha de un vehículo.
- Permadeath para los astronautas: si muere uno, hacen falta 10 vuelos con éxito antes de admitir a otro.
- Las misiones sin tripulación se pueden repetir.
- Se pueden editar piezas, pero sin trampas. Y no hay economía.
- El sistema solar es el de serie; los paquetes de planetas solo a partir de la era Interplanetaria.

## Las eras

| Era | Se desbloquea con | Estado |
|---|---|---|
| Fundacional | pruebas suborbitales | en curso |
| Orbital | el primer objeto en órbita estable | |
| Tripulada | el primer humano en órbita | |
| Lunar | el primer aterrizaje en la Luna | |
| Interplanetaria | la primera sonda más allá de la Luna | |
| Colonial | la primera base permanente fuera de la Tierra | |
| Profunda | misiones tripuladas a otros planetas | |

## Medir el Δv: el protocolo TEST-001

Para saber cuánto Δv tiene de verdad un vehículo, lo pongo en una órbita circular alrededor del Sol a unos 100.000 km, lejos de cualquier planeta, y lo enciendo en prograde hasta agotar el combustible. Tan lejos, el encendido es casi instantáneo comparado con lo que tarda la órbita. El Δv sale de la energía orbital antes y después:

`Δv = √(vᵢ² + 2ΔE) − vᵢ`, con `E = −μ / 2a`

Y lo compruebo con la ecuación de Tsiolkovsky. En el CASE-001, Tempus-1.0 pasa de 532 t a 66,72 t: `ln(532 / 66,72) = 2,076`, que con 7.923 m/s da un impulso específico de unos 389 s, coherente con un motor químico real. El hecho de que la hidracina siguiera intacta me confirmó que el motor principal no la usa: es solo para el RCS.

El CASE-002, con Obilan-1.0, salió parcial. El vehículo no es simétrico (el tanque de hidracina va a un lado), así que giraba durante el encendido y el RCS se gastó el 74 % de la hidracina corrigiéndolo. Ese propelente cuenta en la masa perdida pero no empuja hacia delante, así que Tsiolkovsky ya no cuadra y el dato (8.693 m/s) queda como cota inferior. De ahí salieron dos lecciones que ahora están en el protocolo: un vehículo asimétrico no sirve para medir, y los motores pequeños en espejo se sobrecalientan entre ellos al acelerar el tiempo ×3 (un fallo del simulador).

## Las misiones

### CRO-001: fallo

El objetivo era medir hasta dónde llega la señal de la antena de Canarias. Tempus-1.0 cortó a 105 km y 3.300 m/s, Obilan-1.0 subió el apogeo hasta 161 km, y la sonda Test-Connect-1.0 se destruyó al reentrar a 4.400 m/s. Dos fallos: los laterales no tenían escudo térmico y la sonda giraba sin control porque no tenía con qué orientarse. No se pudo medir nada de la señal.

### CRO-002: éxito

Con la Test-Connect-2.0: blindaje lateral, dos RCS ocultos y menos combustible. Esta vez con un perfil más inclinado, que sacrifica altura (apogeo de 118 km) a cambio de distancia. Tempus-1.0 volvió a cortar a 3.300 m/s, lo que confirma que su velocidad de corte es estable. La sonda sobrevivió a la reentrada a 3.800 m/s, abrió el paracaídas a 1 km y amerizó a unos 1.000 km de Canarias. La señal se mantuvo todo el vuelo salvo durante la reentrada, por el plasma, que es lo esperado. Conclusión: la ventana de Canarias llega a 1.000 km como mínimo.

## OrbiNet

La red de comunicaciones propia de la agencia, para no depender de ningún país. Solo hay una antena de control, en Canarias, así que cada satélite se controla por ventanas: se lanza, se estabiliza, se pierde la señal al salir del alcance y se recupera en la siguiente pasada. Cada satélite más en la red reduce el tiempo a ciegas.

| Capa | Altura | Satélite | Estado |
|---|---|---|---|
| Orbital Zero | 120 km | Pulsor-1.0 | prototipo |
| Primer Orbital | por fijar | Pulsor-2.0 | concepto |
| Segundo Orbital | por fijar | Polaris-1.0 | concepto |
| Tercero y cuarto | por fijar | | puente hasta la Luna |

## La flota

Los vehículos se versionan como el software: `Nombre-Linaje.Versión[-Variante]`. Un rediseño grande es un linaje nuevo (Pulsor-2.0), una mejora que no rompe nada es una versión (Obilan-1.1) y una bifurcación con otro propósito lleva un sufijo (Obilan-1.0-LR). En Notion cada vehículo apunta al que deriva, así se puede seguir su árbol.

| Vehículo | Tipo | Estado | Datos |
|---|---|---|---|
| Tempus-1.0 | cohete | operativo | 532 t, Δv de 7.923 m/s, 301 s de encendido |
| Obilan-1.0 | orbitador | operativo | 71 t, Δv de 8.693 m/s (cota inferior), 838 s de encendido |
| Obilan-1.1 | orbitador | concepto | el tanque de hidracina centrado |
| Test-Connect-1.0 | sonda | retirada | destruida en CRO-001 |
| Test-Connect-2.0 | sonda | operativa | sobrevive a 3.800 m/s |
| Pulsor-1.0, Pulsor-2.0, Polaris-1.0 | satélites | prototipo y conceptos | OrbiNet |

Las antenas también tienen nombre formal: `IC-S-U3H-1` es funcional (IC), pequeña (S), sin soporte (U), de 3 brazos, con plato corto (H) y 1 punto de montaje. Antes se llamaba AV-G5.

## Lo siguiente

Construir Obilan-1.1 y medirla limpia (CASE-004), probar el conjunto Tempus + Obilan (CASE-003), desplegar el primer Pulsor-1.0 y completar la capa Orbital Zero. Y arreglar que la Test-Connect-2.0, con su base plana, no se orienta sola al reentrar.

[[hueco: fotos o blueprints de los vehículos para esta página]]
