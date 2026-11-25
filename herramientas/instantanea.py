"""Instantanea estatica del codigo de los proyectos para el explorador de la web.

Para cada proyecto copia sus archivos a codigo/<id>/, escribe codigo/<id>.json
con el arbol (ruta, tamano, tipo y lenguaje) y empaqueta codigo/<id>.zip.
Los repos de git se copian tal como estan en el ultimo commit (HEAD), asi no
se cuela nada a medio hacer. Nada de pedir cosas a GitHub en directo.

Uso: python herramientas/instantanea.py            (todos)
     python herramientas/instantanea.py bitlatro    (solo uno)
"""
import hashlib
import io
import json
import shutil
import subprocess
import sys
import zipfile
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'codigo'
# las carpetas de cada proyecto en mi PC van en un archivo local que no se publica:
# herramientas/rutas.local.json  ->  {"bitlatro": "...", "croquetium": "...", "croquetos": ".../CroquetOS.exe"}
RUTAS = json.loads((Path(__file__).parent / 'rutas.local.json').read_text(encoding='utf-8'))

PROYECTOS = {
    'bitlatro': {
        'nombre': 'Bitlatro',
        'git': Path(RUTAS['bitlatro']),
        'repo': 'https://github.com/LaCroquetona/Bitlatro',
    },
    'croquetium': {
        'nombre': 'Croquetium-16',
        'git': Path(RUTAS['croquetium']),
        'repo': 'https://github.com/LaCroquetona/croquetium-16',
    },
    'rubik': {
        'nombre': 'Cubo de Rubik',
        'git': RAIZ / 'repos-nuevos' / 'cubo-rubik',
        'repo': 'https://github.com/LaCroquetona/cubo-rubik',
    },
    'solitario': {
        'nombre': 'Solitario en terminal',
        'git': RAIZ / 'repos-nuevos' / 'solitario-terminal',
        'repo': 'https://github.com/LaCroquetona/solitario-terminal',
        # la version de 1o de Bachillerato, tal cual, para comparar
        'extra': {'primera-version/solitario.py': RAIZ / 'fuentes' / 'solitario' / 'solitario.py'},
    },
    'croquetos': {
        'nombre': 'CroquetOS',
        # LOVE pega el juego (un zip) al final del .exe
        'exe': Path(RUTAS['croquetos']),
        # el video pesa 28 MB: va en el zip para que el proyecto funcione, pero no se publica suelto
        'solo_zip': ['video/sobre_mi.ogv'],
        # frases que no se publican: se quitan de la copia, no del .exe
        'quitar': {'src/contenido.lua': [(' Y QUE EL TDAH, MAS QUE UN PROBLEMA, ES MI MOTOR.', '')]},
    },
}

LENGUAJES = {
    '.py': 'python', '.lua': 'lua', '.json': 'json', '.md': 'markdown', '.bat': 'batch',
    '.cro': 'cro', '.dig': 'markup', '.circ': 'markup', '.xml': 'markup', '.html': 'markup',
    '.yml': 'yaml', '.yaml': 'yaml', '.txt': 'texto', '.pan': 'texto', '.csv': 'texto',
    '.gitignore': 'texto', '.gitattributes': 'texto', '': 'texto',
}
IMAGENES = {'.png', '.gif', '.jpg', '.jpeg', '.webp', '.svg'}
MAX_VISOR = 400 * 1024   # por encima, solo se descarga


def leer_git(carpeta):
    """{ruta: bytes} del ultimo commit."""
    rutas = subprocess.run(['git', '-C', str(carpeta), 'ls-tree', '-r', '--name-only', '-z', 'HEAD'],
                           capture_output=True, check=True).stdout.decode('utf-8').split('\0')
    archivos = {}
    for r in filter(None, rutas):
        archivos[r] = subprocess.run(['git', '-C', str(carpeta), 'show', f'HEAD:{r}'],
                                     capture_output=True, check=True).stdout
    commit = subprocess.run(['git', '-C', str(carpeta), 'log', '-1', '--format=%h %ad', '--date=short'],
                            capture_output=True, text=True, check=True).stdout.strip()
    return archivos, commit


def leer_exe(exe):
    with zipfile.ZipFile(exe) as z:
        return {i.filename: z.read(i) for i in z.infolist() if not i.is_dir()}, None


def tipo_de(ruta, datos):
    ext = Path(ruta).suffix.lower() or ('.' + Path(ruta).name.lstrip('.') if Path(ruta).name.startswith('.') else '')
    if ext in IMAGENES:
        return 'imagen', None
    if ext in LENGUAJES:
        try:
            datos.decode('utf-8')
            return 'texto', LENGUAJES[ext]
        except UnicodeDecodeError:
            return 'binario', None
    try:
        datos.decode('utf-8')
        return 'texto', 'texto'
    except UnicodeDecodeError:
        return 'binario', None


def hacer(pid, cfg):
    if 'git' in cfg:
        archivos, commit = leer_git(cfg['git'])
    else:
        archivos, commit = leer_exe(cfg['exe'])
    for ruta, cambios in cfg.get('quitar', {}).items():
        texto = archivos[ruta].decode('utf-8')
        for viejo, nuevo in cambios:
            assert viejo in texto, f'{ruta}: no encuentro {viejo!r}'
            texto = texto.replace(viejo, nuevo)
        archivos[ruta] = texto.encode('utf-8')
    for destino, origen in cfg.get('extra', {}).items():
        archivos[destino] = Path(origen).read_bytes()

    carpeta = SALIDA / pid
    if carpeta.exists():
        shutil.rmtree(carpeta)
    carpeta.mkdir(parents=True)

    solo_zip = set(cfg.get('solo_zip', []))
    lista = []
    for ruta in sorted(archivos, key=lambda r: (r.count('/') == 0, r.lower())):
        datos = archivos[ruta]
        tipo, lenguaje = tipo_de(ruta, datos)
        if ruta in solo_zip:
            lista.append({'ruta': ruta, 'bytes': len(datos), 'tipo': 'solo-zip'})
            continue
        destino = carpeta / ruta
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(datos)
        entrada = {'ruta': ruta, 'bytes': len(datos), 'tipo': tipo}
        if tipo == 'texto':
            entrada['lenguaje'] = lenguaje
            entrada['lineas'] = datos.count(b'\n') + (0 if datos.endswith(b'\n') or not datos else 1)
            if len(datos) > MAX_VISOR:
                entrada['grande'] = True
        lista.append(entrada)

    # zip completo, con una carpeta raiz y fechas fijas para que no cambie si el codigo no cambia
    raiz_zip = cfg['nombre'].replace(' ', '-')
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for ruta in sorted(archivos):
            info = zipfile.ZipInfo(f'{raiz_zip}/{ruta}', date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, archivos[ruta])
    (SALIDA / f'{pid}.zip').write_bytes(buf.getvalue())

    indice = {
        'id': pid,
        'nombre': cfg['nombre'],
        'repo': cfg.get('repo'),
        'commit': commit,
        'generado': date.today().isoformat(),
        'zip': {'ruta': f'{pid}.zip', 'bytes': len(buf.getvalue()),
                'sha256': hashlib.sha256(buf.getvalue()).hexdigest()},
        'archivos': lista,
    }
    (SALIDA / f'{pid}.json').write_text(json.dumps(indice, ensure_ascii=False, indent=1), encoding='utf-8')
    publicado = sum(e['bytes'] for e in lista if e['tipo'] != 'solo-zip')
    print(f'{pid:11} {len(lista):3} archivos  {publicado / 1024:8.0f} KB sueltos  zip {len(buf.getvalue()) / 1024:7.0f} KB  {commit or ""}')


def main():
    pedidos = sys.argv[1:] or list(PROYECTOS)
    SALIDA.mkdir(exist_ok=True)
    for pid in pedidos:
        hacer(pid, PROYECTOS[pid])


if __name__ == '__main__':
    main()
