import json
import os
import random
import shutil
import sys
from datetime import datetime


ALGORITMOS = {
    'Aa': "x R' U R' D2 R U' R' D2 R2 x'",
    'Ab': "x R2 D2 R U R' D2 R U' R x'",
    'Eperm': "x' R U' R' D R U R' D' R U R' D R U' R' D' x",
    'Fperm': "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
    'Ga': "R2 U R' U R' U' R U' R2 U' D R' U R D'",
    'Gb': "R' U' R U D' R2 U R' U R U' R U' R2 D",
    'Gc': "R2 U' R U' R U R' U R2 U D' R U' R' D",
    'Gd': "R U R' U' D R2 U' R U' R' U R' U R2 D'",
    'H': "M2 U M2 U2 M2 U M2",
    'Ja': "x R2 F R F' R U2 r' U r U2 x'",
    'Jb': "R U R' F' R U R' U' R' F R2 U' R' U'",
    'Na': "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'",
    'Nb': "R' U R U' R' F' U' F R U R' F R' F' R U' R",
    'Ra': "R U' R' U' R U R D R' U' R D' R' U2 R'",
    'Rb': "R2 F R U R U' R' F' R U2 R' U2 R",
    'T': "R U R' U' R' F R2 U' R' U' R U R' F'",
    'Ua': "M2 U M U2 M' U M2",
    'Ub': "M2 U' M U2 M' U' M2",
    'V': "R' U R' U' y R' F' R2 U' R' U R' F R F y'",
    'Y': "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    'Z': "M' U M2 U M2 U M' U2 M2",
    'sune': "R U R' U R U2 R'",
    'antisune': "R U2 R' U' R U' R'",
    'sexy': "R U R' U'",
    'sledge': "R' F R F'",
}


def crear_rubik(n):
    if n < 1:
        raise ValueError("El tamaño del cubo debe ser mayor que cero.")

    U = []
    D = []
    L = []
    F = []
    R = []
    B = []

    for i in range(n):
        U.append([])
        D.append([])
        L.append([])
        F.append([])
        R.append([])
        B.append([])

        for _ in range(n):
            U[i].append('NA')
            D[i].append('RO')
            L[i].append('AM')
            F[i].append('VE')
            R[i].append('BL')
            B[i].append('AZ')

    cubo = [U, D, L, F, R, B, n]
    return cubo


def coordenadas_celda(cara, fila, columna, n):
    if cara == 'U':
        return (columna, n - 1, fila), (0, 1, 0)
    if cara == 'D':
        return (columna, 0, n - 1 - fila), (0, -1, 0)
    if cara == 'L':
        return (0, n - 1 - fila, columna), (-1, 0, 0)
    if cara == 'F':
        return (columna, n - 1 - fila, n - 1), (0, 0, 1)
    if cara == 'R':
        return (n - 1, n - 1 - fila, n - 1 - columna), (1, 0, 0)
    return (n - 1 - columna, n - 1 - fila, 0), (0, 0, -1)


def coordenadas_a_celda(posicion, normal, n):
    x, y, z = posicion

    if normal == (0, 1, 0):
        return 0, z, x
    if normal == (0, -1, 0):
        return 1, n - 1 - z, x
    if normal == (-1, 0, 0):
        return 2, n - 1 - y, z
    if normal == (0, 0, 1):
        return 3, n - 1 - y, x
    if normal == (1, 0, 0):
        return 4, n - 1 - y, n - 1 - z
    return 5, n - 1 - y, n - 1 - x


def girar_posicion(posicion, eje, sentido, n):
    x, y, z = posicion
    if eje == 0:
        return (x, n - 1 - z, y) if sentido == 1 else (x, z, n - 1 - y)
    if eje == 1:
        return (z, y, n - 1 - x) if sentido == 1 else (n - 1 - z, y, x)
    return (n - 1 - y, x, z) if sentido == 1 else (y, n - 1 - x, z)


def girar_normal(normal, eje, sentido):
    x, y, z = normal
    if eje == 0:
        return (x, -z, y) if sentido == 1 else (x, z, -y)
    if eje == 1:
        return (z, y, -x) if sentido == 1 else (-z, y, x)
    return (-y, x, z) if sentido == 1 else (y, -x, z)


def girar_capas(cubo, eje, capas, sentido):
    n = cubo[6]
    caras = ('U', 'D', 'L', 'F', 'R', 'B')
    nuevo_cubo = [[['' for _ in range(n)] for _ in range(n)] for _ in range(6)]

    for indice, cara in enumerate(caras):
        for fila in range(n):
            for columna in range(n):
                posicion, normal = coordenadas_celda(cara, fila, columna, n)
                color = cubo[indice][fila][columna]

                if posicion[eje] in capas:
                    posicion = girar_posicion(posicion, eje, sentido, n)
                    normal = girar_normal(normal, eje, sentido)

                cara_nueva, fila_nueva, columna_nueva = coordenadas_a_celda(
                    posicion, normal, n
                )
                nuevo_cubo[cara_nueva][fila_nueva][columna_nueva] = color

    return nuevo_cubo + [n]


def aplicar_movimiento(cubo, movimiento):
    if not movimiento:
        raise ValueError("El movimiento no puede estar vacío.")

    original = movimiento
    sufijo = ''
    for final in ("2'", "'", "2"):
        if movimiento.endswith(final):
            sufijo = final
            movimiento = movimiento[:-len(final)]
            break

    ancho = movimiento.endswith('w')
    if ancho:
        movimiento = movimiento[:-1]

    if not movimiento:
        raise ValueError(f"Movimiento no válido: {original}")

    base = movimiento[-1]
    numero = movimiento[:-1]
    if numero and not numero.isdigit():
        raise ValueError(f"Movimiento no válido: {original}")

    if base in 'udlrfb':
        if ancho or numero:
            raise ValueError(f"Movimiento no válido: {original}")
        ancho = True
        base = base.upper()

    n = cubo[6]
    if base in 'UDLRFB':
        eje, sentido = {
            'U': (1, -1),
            'D': (1, 1),
            'L': (0, 1),
            'R': (0, -1),
            'F': (2, -1),
            'B': (2, 1),
        }[base]
        if ancho:
            cantidad = int(numero) if numero else 2
            if not 2 <= cantidad < n:
                raise ValueError(f"No se pueden girar {cantidad} capas juntas en un cubo de {n} niveles.")
            desde_cara = range(cantidad)
        else:
            profundidad = int(numero) if numero else 1
            if numero and not 1 <= profundidad < n:
                raise ValueError(f"La capa {profundidad} no existe en un cubo de {n} niveles.")
            desde_cara = [profundidad - 1]
        # U, R y F cuentan las capas desde el lado n-1
        if base in 'URF':
            capas = {n - 1 - i for i in desde_cara}
        else:
            capas = set(desde_cara)
    elif base in 'MES' and not numero and not ancho:
        if n < 3:
            raise ValueError("Un cubo de menos de 3 niveles no tiene capas centrales.")
        eje = {'M': 0, 'E': 1, 'S': 2}[base]
        capas = {(n - 1) // 2, n // 2}
        sentido = {'M': 1, 'E': 1, 'S': -1}[base]
    elif base in 'xyz' and not numero and not ancho:
        eje = {'x': 0, 'y': 1, 'z': 2}[base]
        capas = set(range(n))
        sentido = -1
    else:
        raise ValueError(f"Notación no válida: {original}")

    if sufijo == "'":
        sentido *= -1

    veces = 2 if sufijo in ('2', "2'") else 1
    for _ in range(veces):
        cubo = girar_capas(cubo, eje, capas, sentido)
    return cubo


def expandir_movimiento(movimiento):
    if movimiento in ALGORITMOS:
        return ALGORITMOS[movimiento].split()
    return [movimiento]


def esta_resuelto(cubo):
    return all(
        all(color == cara[0][0] for fila in cara for color in fila)
        for cara in cubo[:6]
    )


def invertir_movimiento(movimiento):
    if movimiento.endswith('2'):
        return movimiento
    if movimiento.endswith("'"):
        return movimiento[:-1]
    return movimiento + "'"


POSICIONES_ARRIBA = {
    (0, 0): 'UBL', (0, 1): 'UB', (0, 2): 'UBR',
    (1, 0): 'UL', (1, 2): 'UR',
    (2, 0): 'UFL', (2, 1): 'UF', (2, 2): 'UFR',
}


def aplicar_giros(cubo, giros):
    for giro in giros:
        cubo = aplicar_movimiento(cubo, giro)
    return cubo


def vista_superior(cubo):
    U, D, L, F, R, B, n = cubo
    filas = [[None] + B[0][::-1] + [None]]
    for i in range(3):
        filas.append([L[0][i]] + U[i] + [R[0][2 - i]])
    filas.append([None] + F[0] + [None])
    return filas


def ciclos_de(destinos):
    ciclos = []
    vistos = set()
    for inicio in destinos:
        if inicio in vistos or destinos[inicio] == inicio:
            continue
        ciclo = [inicio]
        vistos.add(inicio)
        siguiente = destinos[inicio]
        while siguiente != inicio:
            ciclo.append(siguiente)
            vistos.add(siguiente)
            siguiente = destinos[siguiente]
        if len(ciclo) == 2:
            ciclos.append(f'{ciclo[0]} <-> {ciclo[1]}')
        else:
            ciclos.append(' -> '.join(ciclo + [ciclo[0]]))
    return ciclos


def analizar_algoritmo(nombre):
    giros = expandir_movimiento(nombre)
    marcado = [[[f'{k}{f}{c}' for c in range(3)] for f in range(3)] for k in range(6)] + [3]

    sin_ajuste = aplicar_giros(marcado, giros)
    arriba_intacta = all(etiqueta[0] == '0' for fila in sin_ajuste[0] for etiqueta in fila)

    ajustes = ([], ['U'], ['U2'], ["U'"]) if arriba_intacta else ([],)
    mejor = None
    for ajuste in ajustes:
        resultado = aplicar_giros(marcado, giros + ajuste)
        movidas = sum(resultado[k][f][c] != marcado[k][f][c]
                      for k in range(6) for f in range(3) for c in range(3))
        if mejor is None or movidas < mejor[0]:
            mejor = (movidas, ajuste, resultado)
    _, ajuste, resultado = mejor

    secuencia = giros + ajuste
    caso = aplicar_giros(crear_rubik(3), [invertir_movimiento(g) for g in reversed(secuencia)])

    esquinas, aristas = {}, {}
    if arriba_intacta:
        for (f, c), nombre_pos in POSICIONES_ARRIBA.items():
            etiqueta = f'0{f}{c}'
            for (f2, c2), destino in POSICIONES_ARRIBA.items():
                if resultado[0][f2][c2] == etiqueta:
                    grupo = esquinas if len(nombre_pos) == 3 else aristas
                    grupo[nombre_pos] = destino
    return caso, ajuste, ciclos_de(esquinas), ciclos_de(aristas), arriba_intacta


def mensajes_vista_previa(nombre):
    if nombre not in ALGORITMOS:
        return [(ROJO, f'No conozco el algoritmo {nombre}. Mira la lista con ?')]
    caso, ajuste, esquinas, aristas, es_pll = analizar_algoritmo(nombre)
    mensajes = [(NEGRITA, f'{nombre}: {ALGORITMOS[nombre]}' + (f' {ajuste[0]}' if ajuste else ''))]
    for fila in vista_superior(caso):
        for trozo in pegatina(3):
            linea = ' '.join(f"\033[38;5;{COLORES[c]}m{trozo}{NORMAL}" if c else '   ' for c in fila)
            mensajes.append((NORMAL, '  ' + linea))
    mensajes.append((GRIS, 'Así está la capa de arriba antes de hacerlo (B arriba, F abajo).'))
    if es_pll:
        if esquinas:
            mensajes.append((NORMAL, 'Esquinas: ' + '   '.join(esquinas)))
        if aristas:
            mensajes.append((NORMAL, 'Aristas:  ' + '   '.join(aristas)))
    if ajuste:
        mensajes.append((GRIS, f'Este algoritmo acaba con la capa girada: termina con {ajuste[0]}.'))
    return mensajes


def mezclar_cubo(cubo, cantidad=20):
    n = cubo[6]
    if n < 2:
        return cubo, []

    movimientos = []
    for cara in 'UDLRFB':
        for profundidad in range(1, n // 2 + 1):
            prefijo = '' if profundidad == 1 else str(profundidad)
            movimientos.append(prefijo + cara)

    mezcla = []
    anterior = None
    for _ in range(cantidad):
        # dos giros seguidos de la misma capa se juntan o se anulan
        movimiento = random.choice([m for m in movimientos if m != anterior])
        anterior = movimiento
        movimiento += random.choice(('', "'", '2'))
        cubo = aplicar_movimiento(cubo, movimiento)
        mezcla.append(movimiento)
    return cubo, mezcla


COLORES = {'AM': 226, 'BL': 255, 'RO': 196, 'VE': 40, 'NA': 208, 'AZ': 27}
TAMANOS_PEGATINA = (1, 3, 5, 7)
ROJO = '\033[91m'
VERDE = '\033[92m'
GRIS = '\033[90m'
NEGRITA = '\033[1m'
NORMAL = '\033[0m'
CARPETA = os.path.dirname(sys.executable if getattr(sys, 'frozen', False) else os.path.abspath(__file__))
ARCHIVO_RESOLUCIONES = os.path.join(CARPETA, 'resoluciones.jsonl')
SIN_AYUDA, AYUDA_BASICA, AYUDA_COMPLETA = 0, 1, 2


def limpiar_pantalla():
    print('\033[H\033[2J\033[3J', end='')


def pegatina(tam):
    return ['▄' * tam] + ['█' * tam] * (tam // 2)


def medidas_cubo(n, tam, etiquetas):
    ancho = 4 * (n * tam + n - 1) + 6
    alto = 3 * n * (tam // 2 + 1) + 2 + (1 if etiquetas else 0)
    return ancho, alto


def dibujar_cubo(cubo, tam, etiquetas):
    U, D, L, F, R, B, n = cubo
    ancho_cara = n * tam + n - 1
    ancho_total, _ = medidas_cubo(n, tam, etiquetas)
    margen = ' ' * (ancho_cara + 2)
    sobra = ' ' * (ancho_total - 2 * ancho_cara - 2)

    def filas_cara(cara):
        lineas = []
        for fila in cara:
            for trozo in pegatina(tam):
                lineas.append(' '.join(f"\033[38;5;{COLORES[c]}m{trozo}{NORMAL}" for c in fila))
        return lineas

    def separacion(letras):
        if not etiquetas:
            return ' ' * ancho_total
        texto = [' '] * ancho_total
        for posicion, letra in letras:
            texto[posicion * (ancho_cara + 2) + ancho_cara // 2] = letra
        return GRIS + ''.join(texto) + NORMAL

    lineas = []
    if etiquetas:
        lineas.append(separacion([(1, 'U')]))
    lineas += [margen + linea + sobra for linea in filas_cara(U)]
    lineas.append(separacion([(0, 'L'), (1, 'F'), (2, 'R'), (3, 'B')]))
    medio = [filas_cara(cara) for cara in (L, F, R, B)]
    lineas += ['  '.join(partes) for partes in zip(*medio)]
    lineas.append(separacion([(1, 'D')]))
    lineas += [margen + linea + sobra for linea in filas_cara(D)]
    return lineas


def lineas_ayuda(n):
    lineas = [
        'GIROS',
        '  U D L R F B    girar una cara',
        "  R'  U2         ' al revés, 2 doble",
        '  x y z          girar el cubo entero',
    ]
    if n >= 3:
        lineas.append('  M E S          capas del centro')
        lineas.append('  r u f  Rw      cara y capa de al lado')
    if n > 3:
        lineas.append('  2R  3Rw        capas internas')
    lineas += [
        '',
        'ALGORITMOS (para el 3x3)',
        '  Aa Ab Eperm Fperm Ga Gb Gc Gd',
        '  H Ja Jb Na Nb Ra Rb T Ua Ub V Y Z',
        '  sune antisune sexy sledge',
        '  ver T          qué hace un algoritmo',
        '',
        'COMANDOS',
        '  mezclar  deshacer  reiniciar',
        '  ?        ocultar la ayuda',
        '  + -      cambiar el tamaño',
        '  menu     salir',
        '',
        'Puedes escribir varios giros seguidos: R U R\' U\'',
    ]
    return lineas


def lineas_basicas():
    return [
        f"{NORMAL}U D L R F B{GRIS} girar una cara    {NORMAL}R'{GRIS} al revés    {NORMAL}R2{GRIS} dos veces{NORMAL}",
        f"{NORMAL}mezclar  deshacer{GRIS}    {NORMAL}?{GRIS} más ayuda{NORMAL}",
    ]


def pintar_ayuda(linea, ancho):
    texto = linea.ljust(ancho)
    if linea and not linea.startswith(' ') and linea.isupper():
        return NEGRITA + texto + NORMAL
    if linea.startswith('Puedes'):
        return GRIS + texto + NORMAL
    return texto


def dibujar_pantalla(cubo, nivel_ayuda, tam_fijo, cabecera, mensajes):
    columnas, filas = shutil.get_terminal_size((100, 30))
    n = cubo[6]
    con_ayuda = nivel_ayuda != SIN_AYUDA
    ayuda = lineas_ayuda(n) if nivel_ayuda == AYUDA_COMPLETA else []
    if nivel_ayuda == AYUDA_BASICA:
        mensajes = [(NORMAL, linea) for linea in lineas_basicas()] + [(NORMAL, '')] + mensajes
    ancho_ayuda = max((len(linea) for linea in ayuda), default=0)
    extra = len(mensajes) + 2 + (1 if cabecera else 0)

    def colocacion(tam):
        ancho, alto = medidas_cubo(n, tam, con_ayuda)
        if not ayuda:
            return 'solo' if ancho <= columnas and alto + extra <= filas else None
        if ancho + 4 + ancho_ayuda <= columnas and max(alto, len(ayuda)) + extra <= filas:
            return 'al lado'
        if ancho <= columnas and alto + len(ayuda) + 1 + extra <= filas:
            return 'debajo'
        return None

    if tam_fijo:
        tam = tam_fijo
    else:
        tam = TAMANOS_PEGATINA[0]
        for posible in reversed(TAMANOS_PEGATINA):
            if colocacion(posible):
                tam = posible
                break
    sitio = colocacion(tam)
    if not sitio:
        sitio = 'debajo' if ayuda else 'solo'
        if not tam_fijo:
            mensajes = mensajes + [(ROJO, 'El cubo no cabe entero: agranda la ventana o aleja con Ctrl -')]

    lineas = dibujar_cubo(cubo, tam, con_ayuda)
    if sitio == 'al lado':
        ancho_cubo, _ = medidas_cubo(n, tam, con_ayuda)
        while len(lineas) < len(ayuda):
            lineas.append(' ' * ancho_cubo)
        ayuda += [''] * (len(lineas) - len(ayuda))
        lineas = [cubo_linea + '    ' + pintar_ayuda(texto, ancho_ayuda)
                  for cubo_linea, texto in zip(lineas, ayuda)]
    elif sitio == 'debajo':
        lineas += [''] + [pintar_ayuda(texto, ancho_ayuda) for texto in ayuda]

    limpiar_pantalla()
    if cabecera:
        print(cabecera)
    print('\n'.join(lineas))
    print()
    for color, texto in mensajes:
        print(color + texto + NORMAL)
    return tam


def contar_giros(pasos):
    return sum(len(expandir_movimiento(m)) for paso in pasos for m in paso.split())


def leer_resoluciones():
    if not os.path.exists(ARCHIVO_RESOLUCIONES):
        return []
    with open(ARCHIVO_RESOLUCIONES, encoding='utf-8') as archivo:
        return [json.loads(linea) for linea in archivo if linea.strip()]


def guardar_resolucion(resolucion):
    with open(ARCHIVO_RESOLUCIONES, 'a', encoding='utf-8') as archivo:
        archivo.write(json.dumps(resolucion, ensure_ascii=False) + '\n')


def resumen(mezcla, pasos, mejor):
    giros = contar_giros(pasos)
    media = giros / len(pasos)
    mensajes = [(VERDE + NEGRITA, f'¡Cubo resuelto en {giros} giros y {len(pasos)} mensajes!')]
    mensajes.append((GRIS, f'Media de {media:.1f} giros por mensaje.'))
    if mejor is None or giros < mejor:
        mensajes.append((VERDE, 'Nuevo récord de giros para este tamaño.'))
    else:
        mensajes.append((GRIS, f'Tu récord en este tamaño: {mejor} giros'))
    mensajes.append((GRIS, 'Mezcla: ' + ' '.join(mezcla)))
    mensajes.append((GRIS, 'Tus mensajes: ' + ' | '.join(pasos)))
    solucion = [invertir_movimiento(movimiento) for movimiento in reversed(mezcla)]
    mensajes.append((GRIS, 'La mezcla al revés: ' + ' '.join(solucion)))
    return mensajes


def menu_inicio():
    limpiar_pantalla()
    cuadros = ' '.join(f"\033[38;5;{COLORES[c]}m██{NORMAL}" for c in COLORES)
    print()
    print('  ' + cuadros)
    print(NEGRITA + '  CUBO DE RUBIK' + NORMAL)
    print(GRIS + '  de 1 a 10 niveles, en la consola' + NORMAL)
    print()

    while True:
        texto = input('  Tamaño del cubo [3]: ').strip()
        if not texto:
            n = 3
            break
        if texto.isdigit() and 1 <= int(texto) <= 10:
            n = int(texto)
            break
        print(ROJO + '  Escribe un número del 1 al 10.' + NORMAL)

    print()
    print('  1) Ayuda completa: notación, algoritmos y comandos')
    print('  2) Ayuda básica: solo los giros de siempre')
    print('  3) Solo el cubo')
    print(GRIS + '  Durante la partida puedes cambiarla con ?' + NORMAL)
    niveles = {'1': AYUDA_COMPLETA, '2': AYUDA_BASICA, '3': SIN_AYUDA}
    while True:
        texto = input('  Modo [2]: ').strip() or '2'
        if texto in niveles:
            return n, niveles[texto]
        print(ROJO + '  Elige 1, 2 o 3.' + NORMAL)


def jugar(n, nivel_ayuda):
    cubo = crear_rubik(n)
    mezcla = []
    pasos = []
    historial = []
    tam_fijo = None
    deshechos = 0
    mensajes = [(GRIS, 'Escribe ? para ver la ayuda.')] if nivel_ayuda == SIN_AYUDA else []

    while True:
        cabecera = None
        if nivel_ayuda == AYUDA_COMPLETA:
            estado = 'resuelto' if esta_resuelto(cubo) else 'sin resolver'
            if mezcla:
                estado += f', llevas {len(pasos)} mensajes y {contar_giros(pasos)} giros'
            cabecera = f'{NEGRITA}CUBO {n}x{n}{NORMAL}  {GRIS}{estado}{NORMAL}'
        tam = dibujar_pantalla(cubo, nivel_ayuda, tam_fijo, cabecera, mensajes)
        orden = input('> ' if nivel_ayuda == SIN_AYUDA else 'Movimiento: ').strip()
        comando = orden.lower()
        mensajes = []

        if comando == 'salir':
            return False
        if comando == 'menu':
            return True
        if comando in ('?', 'ayuda'):
            nivel_ayuda = (nivel_ayuda + 1) % 3
            if nivel_ayuda == SIN_AYUDA:
                mensajes = [(GRIS, 'Escribe ? para ver la ayuda.')]
            continue
        if comando in ('+', '-'):
            indice = TAMANOS_PEGATINA.index(tam) + (1 if comando == '+' else -1)
            indice = max(0, min(indice, len(TAMANOS_PEGATINA) - 1))
            tam_fijo = TAMANOS_PEGATINA[indice]
            continue
        if comando.startswith('ver'):
            partes = orden.split()
            if len(partes) == 2:
                mensajes = mensajes_vista_previa(partes[1])
            else:
                mensajes = [(ROJO, 'Escribe ver y el algoritmo, por ejemplo: ver T')]
            continue
        if comando == 'deshacer':
            if historial:
                cubo, mezcla, pasos = historial.pop()
                deshechos += 1
            else:
                mensajes = [(ROJO, 'No hay nada que deshacer.')]
            continue
        if comando == 'reiniciar':
            historial.append((cubo, mezcla, pasos))
            cubo = crear_rubik(n)
            mezcla = []
            pasos = []
            continue
        if comando == 'mezclar':
            historial.append((cubo, mezcla, pasos))
            if esta_resuelto(cubo):
                mezcla = []
                pasos = []
                deshechos = 0
            cubo, nuevos = mezclar_cubo(cubo)
            mezcla = mezcla + nuevos
            if nuevos:
                mensajes = [(GRIS, 'Mezcla: ' + ' '.join(nuevos))]
            else:
                mensajes = [(ROJO, 'Un cubo de 1 nivel no se puede mezclar.')]
            continue
        if not orden:
            continue

        try:
            cubo_nuevo = cubo
            for movimiento in orden.split():
                for giro in expandir_movimiento(movimiento):
                    cubo_nuevo = aplicar_movimiento(cubo_nuevo, giro)
        except ValueError as error:
            mensajes = [(ROJO, str(error))]
            continue

        historial.append((cubo, mezcla, pasos))
        cubo = cubo_nuevo
        pasos = pasos + [' '.join(orden.split())]
        mensajes = [(GRIS, 'Último: ' + orden)]
        if esta_resuelto(cubo):
            if mezcla:
                try:
                    anteriores = [r['giros'] for r in leer_resoluciones() if r['tamano'] == n]
                    guardar_resolucion({
                        'fecha': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                        'tamano': n,
                        'giros': contar_giros(pasos),
                        'mensajes': len(pasos),
                        'deshechos': deshechos,
                        'mezcla': mezcla,
                        'pasos': pasos,
                    })
                    mensajes = resumen(mezcla, pasos, min(anteriores, default=None))
                except (OSError, ValueError, KeyError) as error:
                    mensajes = resumen(mezcla, pasos, None)
                    mensajes.append((ROJO, f'No se pudo guardar la resolución: {error}'))
            mezcla = []
            pasos = []
            deshechos = 0


def main():
    if os.name == 'nt':
        # sin esto la consola de Windows no pinta los colores
        os.system('')
    while True:
        n, nivel_ayuda = menu_inicio()
        if not jugar(n, nivel_ayuda):
            break
    print('¡Gracias por jugar!')


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        print("\n¡Gracias por jugar!")
