-- todo el texto de CroquetOS
-- bloques: {"t", titulo} {"h", subtitulo} {"p", parrafo} {"l", {lista}} {"sep"}

local contenido = {}

-- las partes de la presentacion, en el orden en que se abren con las flechas
contenido.partes = {
    {
        id = "leeme", nombre = "LEEME.TXT", icono = "documento",
        bloques = {
            {"t", "CROQUETOS V1.0"},
            {"p", "SOY JAVIER MENESES PEREZ Y ESTE ES MI SISTEMA OPERATIVO."},
            {"p", "ESTUDIO DESARROLLO DE APLICACIONES MULTIPLATAFORMA EN MEDAC MALAGA."},
            {"sep"},
            {"p", "EN VEZ DE HACER DIAPOSITIVAS, HE PROGRAMADO ESTE ESCRITORIO EN LUA CON LOVE, EL MISMO MOTOR DE MI JUEGO. CADA ARCHIVO ES UNA PARTE DE QUIEN SOY."},
        },
    },
    {
        id = "video", nombre = "SOBRE_MI.VID", icono = "video", video = "video/sobre_mi.ogv", w = 560, h = 330,
        bloques = {
            {"t", "MI PRESENTACION PROFESIONAL"},
            {"p", "SI NO SE VE EL VIDEO, ESTA EN EL ARCHIVO MARCA_PERSONAL_JAVIER_MENESES_PEREZ.MP4"},
        },
    },
    {
        id = "masalla", nombre = "MAS_ALLA.DOC", icono = "documento",
        bloques = {
            {"t", "QUE HAY MAS ALLA DE MI"},
            {"h", "LO QUE YA COMUNICO"},
            {"p", "MOTIVACION, CREATIVIDAD Y AMBICION: ME LANZO A PROYECTOS QUE PARECEN DEMASIADO GRANDES."},
            {"h", "LO QUE DEJO EN LOS DEMAS"},
            {"p", "GANAS DE CONSTRUIR COSAS. CUANDO CUENTO UN PROYECTO, LA GENTE ACABA CON IDEAS PROPIAS."},
            {"h", "LO QUE NO ESTOY MOSTRANDO"},
            {"p", "LA ASTRONOMIA, LA ESCALADA Y LOS CUBOS. Y QUE EL TDAH, MAS QUE UN PROBLEMA, ES MI MOTOR."},
            {"h", "LO QUE QUIERO REVISAR"},
            {"p", "EMPIEZO MUCHOS PROYECTOS. QUIERO QUE SE ME CONOZCA POR LOS QUE TERMINO, NO POR LOS QUE ABANDONO."},
        },
    },
    {
        id = "propuesta", nombre = "PROPUESTA.EXE", icono = "programa",
        bloques = {
            {"t", "PROPUESTA DE VALOR"},
            {"p", "APORTO GANAS DE ENTENDER COMO FUNCIONA TODO Y DE CONSTRUIRLO: DEL BOCETO AL PROGRAMA QUE FUNCIONA."},
            {"l", {
                "HOY: JAVA, PYTHON, LUA Y SQL. MIS JUEGOS, EN GITHUB.",
                "ELIJO LOS PROBLEMAS DIFICILES Y APRENDO RESOLVIENDOLOS.",
                "APRENDIENDO: ELECTRONICA DIGITAL CON CROQUETIUM-16.",
            }},
        },
    },
    {
        id = "valores", nombre = "VALORES.CFG", icono = "documento",
        bloques = {
            {"t", "VALORES"},
            {"h", "CURIOSIDAD"},
            {"p", "QUIERO APRENDER, Y ESO ME IMPULSA A HACER COSAS COMO CROQUETIUM-16. SI NO ENTIENDO ALGO, LO DESMONTO: ASI EMPECE."},
            {"h", "CONSTANCIA"},
            {"p", "TENGO CONSTANCIA CON LO QUE ME MOTIVA. LA FOTO DE ANDROMEDA ME COSTO VARIOS DIAS Y MUCHAS HORAS DE CAPTURAS."},
            {"h", "CREATIVIDAD"},
            {"p", "ME GUSTA DESTACAR Y PONERME EN EL LUGAR DEL USUARIO PARA QUE VEA ALGO NUEVO."},
            {"h", "AUTONOMIA"},
            {"p", "ME GUSTA HACER LAS COSAS YO MISMO DESDE CERO EN VEZ DE USAR TRABAJO DE OTROS. ASI ENTIENDO MEJOR COMO FUNCIONAN MIS PROYECTOS."},
        },
    },
    {
        id = "audiencia", nombre = "AUDIENCIA.DOC", icono = "documento",
        bloques = {
            {"t", "A QUIEN ME DIRIJO"},
            {"p", "EMPRESAS DE MALAGA DONDE SE INVENTA Y SE CONSTRUYE: HARDWARE Y VIDEOJUEGOS."},
            {"h", "AGPHOTONICS"},
            {"l", {
                "NACIO EN LA UNIVERSIDAD DE MALAGA EN 2023.",
                "DISEÑA CHIPS QUE ENVIAN DATOS CON LUZ, SIN CABLES.",
                "MAS DE 20 INGENIEROS Y LABORATORIOS PROPIOS EN MALAGA TECHPARK.",
            }},
            {"p", "POR QUE ME INTERESA: CON CROQUETIUM-16 INTENTO ENTENDER UN CHIP DESDE DENTRO. ME FALTA ELECTRONICA A NIVEL DE INGENIERIA."},
            {"h", "UNDER THE BED GAMES"},
            {"l", {
                "ESTUDIO DE VIDEOJUEGOS INDEPENDIENTE, FUNDADO EN 2022 POR ANGEL POULAIN.",
                "SU JUEGO TALES FROM CANDLEFORTH SALIO EN PC Y CONSOLAS Y GANO EL PREMIO INDIE GAMES MALAGA 2023.",
            }},
            {"p", "POR QUE ME INTERESA: HAGO JUEGOS COMO BITLATRO. ME FALTA APRENDER UNITY Y TRABAJAR EN UN EQUIPO DE VERDAD."},
        },
    },
    {
        id = "historia", nombre = "HISTORIA.TXT", icono = "documento",
        bloques = {
            {"t", "COMO CUENTO LO QUE HAGO"},
            {"p", "ME GUSTA ENSEÑAR MIS PROYECTOS CON SU PROCESO: COMO HAN IDO MUTANDO, QUE PROBLEMAS ME HE ENCONTRADO Y COMO LOS HE IDO RESOLVIENDO."},
            {"p", "SE VE MUCHO EN MI GITHUB CON BITLATRO, DONDE ESTA TODO LO QUE HA IDO CAMBIANDO EL JUEGO."},
            {"p", "QUIERO SONAR CERCANO Y CURIOSO SIN PERDER LO TECNICO. ENSEÑO CODIGO, BOCETOS Y VIDEOS DEL PROCESO, Y NO COMPARTO NADA PRIVADO DE OTROS NI DATOS SIN COMPROBAR."},
        },
    },
    {
        id = "red", nombre = "RED.NET", icono = "red",
        bloques = {
            {"t", "PRESENCIA DIGITAL"},
            {"h", "HOY"},
            {"l", {
                "LINKEDIN: MI PERFIL PROFESIONAL Y ESTE PROYECTO.",
                "GITHUB LACROQUETONA: EL CODIGO DE MIS PROYECTOS, CON BITLATRO YA PUBLICO.",
                "STEAM: YA CASI SOY PARTE. EN UNOS DIAS TENDRE MI PAGINA DE DESARROLLADOR COMO LA CROQUETONA.",
            }},
            {"h", "OBJETIVOS"},
            {"l", {
                "COMPARTIR UN AVANCE DE MIS PROYECTOS CADA DOS SEMANAS.",
                "QUE MI CV, GITHUB Y LINKEDIN CUENTEN LA MISMA HISTORIA.",
                "EMPEZAR MENOS PROYECTOS QUE NO VAYA A TERMINAR.",
            }},
            {"h", "A QUIEN SIGO"},
            {"p", "AGPHOTONICS Y UNDER THE BED GAMES."},
        },
    },
}

contenido.proyectos = {
    {
        id = "croquetium", nombre = "CROQUETIUM16", icono = "programa",
        bloques = {
            {"t", "CROQUETIUM-16"},
            {"p", "MI ORDENADOR DE 16 BITS CON CHIPS TTL. LO EMPECE EN 4 DE LA ESO DESPUES DE VER A BEN EATER, Y LO SEGUI CON NAND2TETRIS."},
            {"p", "NACE DE UNA PREGUNTA: SI ALGUIEN EN LOS 50 PUDO CONSTRUIR SU ORDENADOR, YO TAMBIEN PUEDO ENTENDERLO."},
            {"p", "ESTA EN FASE DE DISEÑO: ESQUEMAS, ALU DE 32 OPERACIONES Y SU PROPIO FORMATO DE INSTRUCCIONES. CROQUETOS ES COMO ME IMAGINO SU ESCRITORIO."},
        },
    },
    {
        id = "bitlatro", nombre = "BITLATRO", icono = "programa",
        bloques = {
            {"t", "BITLATRO"},
            {"p", "ROGUELIKE DE CARTAS EN TIC-80, ESCRITO EN PYTHON. EL ARTE Y LA MUSICA SON MIOS."},
            {"p", "ESTA EN MI GITHUB: LACROQUETONA/BITLATRO"},
        },
    },
    {
        id = "rubik", nombre = "CUBOS", icono = "documento",
        bloques = {
            {"t", "CUBOS DE RUBIK"},
            {"p", "NO SOY EL MAS RAPIDO, ASI QUE BUSCO LO MAS DIFICIL: A CIEGAS, A UNA MANO, SQUARE-1, GHOST, 6X6."},
            {"p", "RASPE UN CUBO DE LEGO PARA QUE CADA CARA TUVIERA UNA TEXTURA Y RESOLVERLO SOLO CON EL TACTO."},
            {"p", "AHORA LO ESTOY PROGRAMANDO EN PYTHON: UN CUBO DE 2X2 A 10X10 EN CONSOLA Y UN RESOLVEDOR POR FASES."},
        },
    },
    {
        id = "solitario", nombre = "SOLITARIO.PY", icono = "terminal",
        bloques = {
            {"t", "SOLITARIO EN LA TERMINAL"},
            {"p", "MI PRIMER PROGRAMA GRANDE. SOLO SABIA USAR LA TERMINAL Y LISTAS, Y DESCUBRI QUE PYTHON PODIA PINTAR LOS EMOJIS DE LA BARAJA. CON ESO HICE EL SOLITARIO ENTERO."},
        },
    },
    {
        id = "perspectiva", nombre = "PERSPECTIVA.PY", icono = "documento",
        bloques = {
            {"t", "DIBUJO EN PERSPECTIVA CON MATES"},
            {"p", "UN PROGRAMA EN PYTHON QUE, CON LAS ESQUINAS DE UN OBJETO, LA LINEA DE TIERRA Y EL HORIZONTE, DIBUJABA SU PERSPECTIVA."},
            {"p", "TODO A BASE DE CORTAR RECTAS, LO QUE ACABABA DE APRENDER EN MATES, JUNTO CON DIBUJO TECNICO. SE PERDIO, PERO FUE DE LO QUE MAS ME ENSEÑO."},
        },
    },
    {
        id = "papel", nombre = "PAPEL.TXT", icono = "documento",
        bloques = {
            {"t", "PAPEL Y ENGRANAJES"},
            {"p", "EN 1 DE LA ESO ARREGLABA LOS TIPEX DE CLASE A CAMBIO DEL ENGRANAJE CUANDO SE GASTABAN, Y CON EL HACIA PEONZAS DE PAPEL."},
            {"p", "EN 2 CONSTRUI UNA ESTRUCTURA DE CHURROS DE PAPEL, SIN PEGAMENTO, CAPAZ DE AGUANTAR A UNA PERSONA. EL PROYECTO SE CANCELO EN CLASE. YO LO HICE IGUAL."},
        },
    },
    {
        id = "estrellas", nombre = "ESTRELLAS", icono = "documento",
        bloques = {
            {"t", "ASTRONOMIA"},
            {"p", "TRES TELESCOPIOS: UNO DE MI COMUNION, OTRO QUE ME PAGUE TRABAJANDO UN VERANO Y OTRO DE MESA QUE RESCATE DE LA BASURA."},
            {"p", "QUERIA ENTENDER NO SOLO EL MUNDO, SINO LO QUE HAY FUERA."},
        },
    },
}

return contenido
