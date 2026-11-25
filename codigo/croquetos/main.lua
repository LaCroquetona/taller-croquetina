-- CroquetOS: mi presentacion de marca personal como si fuera el escritorio
-- del Croquetium-16. Pantalla virtual de 640x360 escalada sin suavizar.
local fuentes = require "src.fuentes"
local iconos = require "src.iconos"
local P = require "src.paleta"
local contenido = require "src.contenido"

local lg = love.graphics
local ANCHO, ALTO = 640, 360
local BARRA = 16

local lienzo, logo
local escala, ox, oy = 1, 0, 0
local estado = "arranque"   -- arranque, escritorio, apagado
local reloj = 0

local escritorio = {}       -- iconos del escritorio
local ventanas = {}         -- la ultima es la de arriba
local seleccion
local ultimoClic = {t = -1, icono = nil}
local arrastre
local parteActual = 0

-- ---------------------------------------------------------------------------
-- utilidades

local function dentro(px, py, x, y, w, h)
    return px >= x and px < x + w and py >= y and py < y + h
end

local function raton()
    local mx, my = love.mouse.getPosition()
    return (mx - ox) / escala, (my - oy) / escala
end

-- el ancho virtual es fijo y el alto se adapta a la pantalla, asi no quedan bordes negros
local function recalcular()
    local w, h = lg.getDimensions()
    local alto = math.floor(ANCHO * h / w + 0.5)
    alto = math.max(320, math.min(480, alto))
    if alto ~= ALTO or not lienzo then
        ALTO = alto
        lienzo = lg.newCanvas(ANCHO, ALTO)
    end
    escala = math.min(w / ANCHO, h / ALTO)
    ox = math.floor((w - ANCHO * escala) / 2)
    oy = math.floor((h - ALTO * escala) / 2)
end

local function texto(cad, x, y, esc, color, alinear, ancho)
    fuentes.texto(cad, x, y, esc or 1, color, alinear, ancho)
end


-- el nombre del sistema: CROQUET en naranja y OS en crema
local function marca(x, y, esc, a, ancho)
    a = a or 1
    local w = fuentes.ancho("CROQUET", esc) + esc + fuentes.ancho("OS", esc)
    if ancho then x = x + math.floor((ancho - w) / 2) end
    texto("CROQUET", x, y, esc, {P.rojo[1], P.rojo[2], P.rojo[3], a})
    texto("OS", x + fuentes.ancho("CROQUET", esc) + esc, y, esc, {P.crema[1], P.crema[2], P.crema[3], a})
end

-- ---------------------------------------------------------------------------
-- ventanas

local function abrirVentana(def)
    for i, v in ipairs(ventanas) do
        if v.id == def.id then
            table.remove(ventanas, i)
            table.insert(ventanas, v)
            return v
        end
    end
    local v = {
        id = def.id,
        titulo = def.nombre,
        tipo = def.tipo or "doc",
        bloques = def.bloques,
        hijos = def.hijos,
        scroll = 0,
        w = def.w or 420,
        h = def.h or 290,
    }
    local n = #ventanas
    v.x = math.floor((ANCHO - v.w) / 2) + (n % 4) * 10 - 15
    v.y = math.floor((ALTO - BARRA - v.h) / 2) + (n % 4) * 8 - 10
    v.x = math.max(4, math.min(ANCHO - v.w - 4, v.x))
    v.y = math.max(2, math.min(ALTO - BARRA - v.h - 2, v.y))
    if def.video and love.filesystem.getInfo(def.video) then
        local ok, vid = pcall(lg.newVideo, def.video)
        if ok then
            v.tipo = "video"
            v.video = vid
            v.video:setFilter("linear", "linear")
            v.video:play()
        end
    end
    if v.tipo == "terminal" then
        v.lineas = {
            "CROQUETOS TERMINAL V1.0",
            "ESCRIBE AYUDA PARA VER LOS COMANDOS.",
            "",
        }
        v.entrada = ""
    end
    table.insert(ventanas, v)
    return v
end

local function cerrarVentana(v)
    for i, w in ipairs(ventanas) do
        if w == v then
            if w.video then w.video:pause() end
            table.remove(ventanas, i)
            return
        end
    end
end

local function ventanaArriba()
    return ventanas[#ventanas]
end

-- presentacion: abre la parte n y cierra el resto
local function irAParte(n)
    if n < 1 then n = 1 end
    if n > #contenido.partes then
        for i = #ventanas, 1, -1 do cerrarVentana(ventanas[i]) end
        estado = "apagado"
        reloj = 0
        return
    end
    for i = #ventanas, 1, -1 do cerrarVentana(ventanas[i]) end
    parteActual = n
    abrirVentana(contenido.partes[n])
end

-- ---------------------------------------------------------------------------
-- terminal

local function buscarArchivo(nombre)
    nombre = nombre:upper()
    for _, p in ipairs(contenido.partes) do
        if p.nombre == nombre or p.id:upper() == nombre then return p end
    end
    for _, p in ipairs(contenido.proyectos) do
        if p.nombre == nombre or p.id:upper() == nombre then return p end
    end
end

local function ejecutar(v, linea)
    local out = v.lineas
    table.insert(out, "> " .. linea)
    local cmd, arg = linea:upper():match("^%s*(%S*)%s*(.-)%s*$")
    if cmd == "AYUDA" then
        table.insert(out, "LS          LISTA LOS ARCHIVOS")
        table.insert(out, "ABRE X      ABRE EL ARCHIVO X")
        table.insert(out, "QUIEN       QUIEN HAY DETRAS")
        table.insert(out, "SIGUIENTE   SIGUIENTE PARTE")
        table.insert(out, "LIMPIA      BORRA LA PANTALLA")
        table.insert(out, "APAGAR      FIN DE LA PRESENTACION")
    elseif cmd == "LS" then
        for _, p in ipairs(contenido.partes) do table.insert(out, "  " .. p.nombre) end
        table.insert(out, "  PROYECTOS/")
        for _, p in ipairs(contenido.proyectos) do table.insert(out, "    " .. p.nombre) end
    elseif cmd == "ABRE" then
        if arg == "PROYECTOS" or arg == "PROYECTOS/" then
            escritorio.abrirProyectos()
        else
            local p = buscarArchivo(arg)
            if p then
                abrirVentana(p)
                table.insert(out, "ABRIENDO " .. p.nombre)
            else
                table.insert(out, "NO ENCUENTRO " .. arg)
            end
        end
    elseif cmd == "QUIEN" then
        table.insert(out, "JAVIER MENESES PEREZ")
        table.insert(out, "ESTUDIANTE DE DAM. APRENDO CONSTRUYENDO.")
        table.insert(out, "GITHUB: LACROQUETONA")
    elseif cmd == "SIGUIENTE" then
        irAParte(parteActual + 1)
    elseif cmd == "LIMPIA" then
        v.lineas = {}
    elseif cmd == "APAGAR" then
        irAParte(#contenido.partes + 1)
    elseif cmd ~= "" then
        table.insert(out, "NO CONOZCO " .. cmd .. ". PRUEBA AYUDA.")
    end
    while #v.lineas > 200 do table.remove(v.lineas, 1) end
end

-- ---------------------------------------------------------------------------
-- escritorio

function escritorio.abrirProyectos()
    local hijos = {}
    for _, p in ipairs(contenido.proyectos) do table.insert(hijos, p) end
    abrirVentana({id = "proyectos", nombre = "PROYECTOS/", tipo = "carpeta", hijos = hijos, w = 360, h = 200})
end

local function montarEscritorio()
    local lista = {}
    for i, p in ipairs(contenido.partes) do
        table.insert(lista, {def = p, nombre = p.nombre, icono = p.icono, parte = i})
    end
    table.insert(lista, {nombre = "PROYECTOS", icono = "carpeta", accion = escritorio.abrirProyectos})
    table.insert(lista, {nombre = "TERMINAL", icono = "terminal",
        accion = function() abrirVentana({id = "terminal", nombre = "TERMINAL", tipo = "terminal", w = 380, h = 220}) end})
    for i, ic in ipairs(lista) do
        local col = math.floor((i - 1) / 5)
        local fila = (i - 1) % 5
        ic.x = 10 + col * 70
        ic.y = 10 + fila * 62
        ic.w, ic.h = 60, 50
    end
    escritorio.iconos = lista
end

local function abrirIcono(ic)
    if ic.accion then
        ic.accion()
    elseif ic.def then
        if ic.parte then parteActual = ic.parte end
        abrirVentana(ic.def)
    end
end

-- ---------------------------------------------------------------------------
-- pintar

local function trama(x, y, w, h, c1, c2)
    lg.setColor(c1)
    lg.rectangle("fill", x, y, w, h)
    lg.setColor(c2)
    for yy = y, y + h - 1, 2 do
        for xx = x + (yy % 4 == 0 and 0 or 1), x + w - 1, 4 do
            lg.points(xx + 0.5, yy + 0.5)
        end
    end
end

local function pintarBloques(v, x, y, ancho)
    local cy = y
    for _, b in ipairs(v.bloques or {}) do
        local tipo = b[1]
        if tipo == "t" then
            local _, ls = fuentes.envolver(b[2], ancho / 3)
            for _, l in ipairs(ls) do
                texto(l, x, cy, 3, P.azul)
                cy = cy + 21
            end
            cy = cy + 4
        elseif tipo == "h" then
            cy = cy + 4
            texto(b[2], x, cy, 2, P.azul)
            lg.setColor(P.rojo)
            lg.rectangle("fill", x, cy + 12, fuentes.ancho(b[2], 2), 1)
            cy = cy + 18
        elseif tipo == "p" then
            local _, ls = fuentes.envolver(b[2], ancho / 2)
            for _, l in ipairs(ls) do
                texto(l, x, cy, 2, P.tinta)
                cy = cy + 14
            end
            cy = cy + 6
        elseif tipo == "l" then
            for _, item in ipairs(b[2]) do
                lg.setColor(P.verde)
                lg.rectangle("fill", x, cy + 3, 4, 4)
                local _, ls = fuentes.envolver(item, (ancho - 10) / 2)
                for _, l in ipairs(ls) do
                    texto(l, x + 10, cy, 2, P.tinta)
                    cy = cy + 14
                end
            end
            cy = cy + 6
        elseif tipo == "sep" then
            lg.setColor(P.crema2)
            lg.rectangle("fill", x, cy + 2, ancho, 2)
            cy = cy + 10
        end
    end
    return cy - y
end

local function pintarVentana(v, activa)
    -- sombra
    lg.setColor(0, 0, 0, 0.35)
    lg.rectangle("fill", v.x + 4, v.y + 4, v.w, v.h)
    -- cuerpo
    lg.setColor(v.tipo == "terminal" and P.noche or P.crema)
    lg.rectangle("fill", v.x, v.y, v.w, v.h)
    lg.setColor(P.rojo)
    lg.setLineWidth(1)
    lg.rectangle("line", v.x + 0.5, v.y + 0.5, v.w - 1, v.h - 1)
    -- titulo
    lg.setColor(activa and P.rojo or P.azul2)
    lg.rectangle("fill", v.x, v.y, v.w, 14)
    for i = 0, 2 do
        lg.setColor(P.crema[1], P.crema[2], P.crema[3], 0.25)
        lg.rectangle("fill", v.x + 4, v.y + 4 + i * 3, 10, 1)
    end
    texto(v.titulo, v.x + 18, v.y + 5, 1, P.tinta)
    -- cerrar
    lg.setColor(P.crema)
    lg.rectangle("fill", v.x + v.w - 13, v.y + 2, 10, 10)
    texto("X", v.x + v.w - 10, v.y + 5, 1, P.rojo)

    local cx, cy, cw, ch = v.x + 10, v.y + 22, v.w - 20, v.h - 30
    -- el recorte va en coordenadas del lienzo, no de la ventana real
    lg.setScissor(v.x + 1, v.y + 15, v.w - 2, v.h - 16)

    if v.tipo == "doc" then
        local alto = pintarBloques(v, cx, cy - v.scroll, cw - 6)
        v.altoContenido = alto
        if alto > ch then
            local barra = ch * ch / alto
            local pos = (v.scroll / (alto - ch)) * (ch - barra)
            lg.setColor(P.crema2)
            lg.rectangle("fill", v.x + v.w - 6, cy, 3, ch)
            lg.setColor(P.rojo)
            lg.rectangle("fill", v.x + v.w - 6, cy + pos, 3, barra)
        end
    elseif v.tipo == "video" then
        local vw, vh = v.video:getDimensions()
        local e = math.min(cw / vw, (ch - 14) / vh)
        lg.setColor(1, 1, 1)
        lg.draw(v.video, cx + (cw - vw * e) / 2, cy, 0, e, e)
        local txt = v.video:isPlaying() and "ESPACIO: PAUSA" or "ESPACIO: REPRODUCIR"
        texto(txt, cx, v.y + v.h - 10, 1, P.tinta)
    elseif v.tipo == "carpeta" then
        v.celdas = {}
        for i, h in ipairs(v.hijos) do
            local col = (i - 1) % 5
            local fila = math.floor((i - 1) / 5)
            local x = cx + col * 68
            local y = cy + fila * 60
            local sel = seleccion == h
            if sel then
                lg.setColor(P.verde[1], P.verde[2], P.verde[3], 0.5)
                lg.rectangle("fill", x, y, 62, 50)
            end
            iconos.dibujar(h.icono, x + 19, y + 2)
            texto(h.nombre, x, y + 32, 1, P.tinta, "center", 62)
            table.insert(v.celdas, {x = x, y = y, w = 62, h = 50, def = h})
        end
    elseif v.tipo == "terminal" then
        local maxLineas = math.floor((ch - 8) / 8)
        local desde = math.max(1, #v.lineas - maxLineas + 2)
        local y = cy
        for i = desde, #v.lineas do
            texto(v.lineas[i], cx, y, 1, P.verde)
            y = y + 8
        end
        local cursor = (math.floor(love.timer.getTime() * 2) % 2 == 0) and "_" or ""
        texto("> " .. v.entrada .. cursor, cx, y, 1, P.crema)
    end
    lg.setScissor()
end

local function pintarEscritorio()
    trama(0, 0, ANCHO, ALTO, P.azul, P.azul2)
    -- logo grande y suave en el centro
    lg.setColor(1, 1, 1, 0.18)
    lg.draw(logo, ANCHO / 2 - logo:getWidth() * 3 / 2 + 40, ALTO / 2 - logo:getHeight() * 3 / 2 - 20, 0, 3, 3)
    marca(80, ALTO / 2 + 40, 2, 0.35, ANCHO)

    for _, ic in ipairs(escritorio.iconos) do
        if seleccion == ic then
            lg.setColor(P.verde[1], P.verde[2], P.verde[3], 0.5)
            lg.rectangle("fill", ic.x, ic.y, ic.w, ic.h)
        end
        iconos.dibujar(ic.icono, ic.x + 18, ic.y + 2)
        lg.setColor(P.noche)
        lg.rectangle("fill", ic.x + (ic.w - fuentes.ancho(ic.nombre) - 4) / 2, ic.y + 30, fuentes.ancho(ic.nombre) + 4, 9)
        texto(ic.nombre, ic.x, ic.y + 32, 1, P.crema, "center", ic.w)
    end

    for i, v in ipairs(ventanas) do pintarVentana(v, i == #ventanas) end

    -- barra de tareas
    lg.setColor(P.noche)
    lg.rectangle("fill", 0, ALTO - BARRA, ANCHO, BARRA)
    lg.setColor(P.rojo)
    lg.rectangle("fill", 0, ALTO - BARRA, ANCHO, 1)
    lg.setColor(1, 1, 1)
    lg.draw(logo, 3, ALTO - BARRA + 2, 0, 12 / logo:getHeight() * 0.9, 12 / logo:getHeight() * 0.9)
    marca(26, ALTO - BARRA + 6, 1)
    local x = 80
    for i, v in ipairs(ventanas) do
        local w = math.min(90, fuentes.ancho(v.titulo) + 10)
        lg.setColor(i == #ventanas and P.rojo or P.azul)
        lg.rectangle("fill", x, ALTO - BARRA + 3, w, 11)
        texto(v.titulo, x + 5, ALTO - BARRA + 6, 1, P.crema)
        x = x + w + 3
    end
    if parteActual > 0 then
        texto(parteActual .. "/" .. #contenido.partes, ANCHO - 70, ALTO - BARRA + 6, 1, P.verde)
    end
    texto(os.date("%H:%M"), ANCHO - 30, ALTO - BARRA + 6, 1, P.crema)
end

local LINEAS_ARRANQUE = {
    "CROQUETIUM-16 BIOS",
    "CPU 16 BITS ....... OK",
    "MEMORIA ........... OK",
    "CARGANDO CROQUETOS",
}
local T_BIOS = 0.45                       -- segundos por linea de la BIOS
local T_CODIGO = 3.2                      -- lo que dura el codigo pasando
local codigo = {}                         -- el codigo de verdad de CroquetOS

local function finBios() return #LINEAS_ARRANQUE * T_BIOS end
local function finCodigo() return finBios() + T_CODIGO end

-- lee los .lua del propio sistema para ensenarlos al arrancar
local function cargarCodigo()
    local archivos = {"main.lua", "src/contenido.lua", "src/iconos.lua", "src/fuentes.lua", "src/paleta.lua"}
    for _, a in ipairs(archivos) do
        local txt = love.filesystem.read(a)
        if txt then
            table.insert(codigo, "-- " .. a:upper())
            for l in txt:gmatch("[^\n]+") do
                l = fuentes.limpiar(l:gsub("\t", "    "))
                if l:match("%S") then table.insert(codigo, l) end
            end
        end
    end
end

local function pintarArranque()
    lg.setColor(P.noche)
    lg.rectangle("fill", 0, 0, ANCHO, ALTO)
    if reloj < finBios() then
        local n = math.min(#LINEAS_ARRANQUE, math.floor(reloj / T_BIOS) + 1)
        for i = 1, n do
            texto(LINEAS_ARRANQUE[i], 40, 40 + (i - 1) * 20, 2, P.verde)
        end
        return
    end
    if reloj < finCodigo() then
        -- el codigo sube cada vez mas rapido, como si cargara de todo
        local t = (reloj - finBios()) / T_CODIGO
        local avance = math.floor(t * math.min(#codigo, 140))
        local filas = 24
        for i = 0, filas - 1 do
            local idx = avance - filas + i + 1
            if idx >= 1 and idx <= #codigo then
                local c = codigo[idx]
                local col = c:sub(1, 2) == "--" and P.gris or P.verde
                local a = 0.25 + 0.55 * (i / filas)
                texto(string.format("%05X  ", idx * 16) .. c, 20, 14 + i * 13, 1, {col[1], col[2], col[3], a})
            end
        end
        local pct = math.min(100, math.floor(t * 100))
        lg.setColor(P.noche)
        lg.rectangle("fill", ANCHO - 120, ALTO - 22, 112, 14)
        lg.setColor(P.verde)
        lg.rectangle("line", ANCHO - 118.5, ALTO - 20.5, 108, 10)
        lg.rectangle("fill", ANCHO - 117, ALTO - 19, 105 * t, 7)
        texto(pct .. "%", ANCHO - 150, ALTO - 18, 1, P.crema)
        return
    end
    local t = reloj - finCodigo()
    local a = math.min(1, t * 1.5)
    lg.setColor(1, 1, 1, a)
    lg.draw(logo, ANCHO / 2 - logo:getWidth() * 2, 70, 0, 4, 4)
    marca(0, 220, 5, a, ANCHO)
    texto("CREADO POR JAVIER MENESES PEREZ", 0, 258, 2, {P.verde[1], P.verde[2], P.verde[3], a}, "center", ANCHO)
    texto("LA CROQUETONA", 0, 275, 2, {P.rojo[1], P.rojo[2], P.rojo[3], a}, "center", ANCHO)
    if t > 1 and math.floor(reloj * 2) % 2 == 0 then
        texto("PULSA UNA TECLA", 0, 310, 1, P.gris, "center", ANCHO)
    end
end

local function pintarApagado()
    lg.setColor(P.noche)
    lg.rectangle("fill", 0, 0, ANCHO, ALTO)
    local a = math.min(1, reloj)
    lg.setColor(1, 1, 1, a)
    lg.draw(logo, ANCHO / 2 - logo:getWidth() * 1.5, 80, 0, 3, 3)
    texto("GRACIAS", 0, 190, 5, {P.crema[1], P.crema[2], P.crema[3], a}, "center", ANCHO)
    texto("JAVIER MENESES PEREZ", 0, 230, 2, {P.verde[1], P.verde[2], P.verde[3], a}, "center", ANCHO)
    texto("LA CROQUETONA", 0, 248, 1, {P.rojo[1], P.rojo[2], P.rojo[3], a}, "center", ANCHO)
    texto("GITHUB.COM/LACROQUETONA", 0, 262, 1, {P.gris[1], P.gris[2], P.gris[3], a}, "center", ANCHO)
end

-- ---------------------------------------------------------------------------
-- love

function love.load()
    lg.setDefaultFilter("nearest", "nearest")
    lg.setLineStyle("rough")
    fuentes.preparar()
    logo = lg.newImage("img/logo.png")
    montarEscritorio()
    cargarCodigo()
    recalcular()
    love.keyboard.setKeyRepeat(true)
end

function love.resize()
    recalcular()
end

local ultimaW, ultimaH = 0, 0
function love.update(dt)
    reloj = reloj + dt
    local w, h = lg.getDimensions()
    if w ~= ultimaW or h ~= ultimaH then
        ultimaW, ultimaH = w, h
        recalcular()
    end
    if arrastre then
        local mx, my = raton()
        arrastre.v.x = math.floor(mx - arrastre.dx)
        arrastre.v.y = math.floor(math.max(0, math.min(ALTO - BARRA - 14, my - arrastre.dy)))
    end
end

function love.draw()
    lg.setCanvas(lienzo)
    lg.clear(P.noche)
    if estado == "arranque" then
        pintarArranque()
    elseif estado == "escritorio" then
        pintarEscritorio()
    else
        pintarApagado()
    end
    lg.setCanvas()
    lg.clear(0, 0, 0)
    lg.setColor(1, 1, 1)
    lg.draw(lienzo, ox, oy, 0, escala, escala)

    -- el video se ve a pantalla completa, no dentro de una ventana
    local v = ventanaArriba()
    if estado == "escritorio" and v and v.video then
        local sw, sh = lg.getDimensions()
        local vw, vh = v.video:getDimensions()
        local e = math.min(sw / vw, sh / vh)
        lg.clear(0, 0, 0)
        lg.setColor(1, 1, 1)
        lg.draw(v.video, math.floor((sw - vw * e) / 2), math.floor((sh - vh * e) / 2), 0, e, e)
        if not v.video:isPlaying() then
            local esc = math.max(2, math.floor(sh / 180))
            fuentes.texto("ESPACIO: REPRODUCIR", 0, sh - 12 * esc, esc, P.crema, "center", sw)
        end
    end
end

local function entrarEscritorio()
    estado = "escritorio"
    irAParte(1)
end

local function scrollVentana(v, d)
    if v and v.tipo == "doc" and v.altoContenido then
        local maxS = math.max(0, v.altoContenido - (v.h - 30))
        v.scroll = math.max(0, math.min(maxS, v.scroll + d))
    end
end

function love.keypressed(k)
    if k == "f11" then
        love.window.setFullscreen(not love.window.getFullscreen())
        recalcular()
        return
    end
    if estado == "arranque" then
        if reloj > finCodigo() + 0.5 then entrarEscritorio() else reloj = finCodigo() end
        return
    end
    if estado == "apagado" then
        if k == "left" then
            estado = "escritorio"
            irAParte(#contenido.partes)
        elseif k == "escape" then
            love.event.quit()
        end
        return
    end
    local v = ventanaArriba()
    if v and v.tipo == "terminal" then
        if k == "return" then
            ejecutar(v, v.entrada)
            v.entrada = ""
        elseif k == "backspace" then
            v.entrada = v.entrada:sub(1, -2)
        elseif k == "escape" then
            cerrarVentana(v)
        end
        return
    end
    if k == "right" or k == "pagedown" then
        irAParte(parteActual + 1)
    elseif k == "left" or k == "pageup" then
        irAParte(parteActual - 1)
    elseif k == "escape" then
        if v then cerrarVentana(v) end
    elseif k == "down" then
        scrollVentana(v, 20)
    elseif k == "up" then
        scrollVentana(v, -20)
    elseif k == "space" and v and v.video then
        if v.video:isPlaying() then v.video:pause() else v.video:play() end
    end
end

function love.textinput(t)
    local v = ventanaArriba()
    if estado == "escritorio" and v and v.tipo == "terminal" then
        local limpio = fuentes.limpiar(t)
        if #v.entrada < 40 then v.entrada = v.entrada .. limpio:upper() end
    end
end

function love.wheelmoved(_, dy)
    if estado ~= "escritorio" then return end
    local mx, my = raton()
    for i = #ventanas, 1, -1 do
        local v = ventanas[i]
        if dentro(mx, my, v.x, v.y, v.w, v.h) then
            scrollVentana(v, -dy * 20)
            return
        end
    end
end

local function dobleClic(cosa)
    local t = love.timer.getTime()
    local es = ultimoClic.icono == cosa and t - ultimoClic.t < 0.4
    ultimoClic.t, ultimoClic.icono = t, cosa
    return es
end

function love.mousepressed(px, py, boton)
    if boton ~= 1 then return end
    if estado == "arranque" then
        love.keypressed("return")
        return
    end
    if estado == "apagado" then return end
    local mx, my = (px - ox) / escala, (py - oy) / escala

    local arriba = ventanaArriba()
    if arriba and arriba.video then
        if arriba.video:isPlaying() then arriba.video:pause() else arriba.video:play() end
        return
    end

    -- ventanas, de arriba abajo
    for i = #ventanas, 1, -1 do
        local v = ventanas[i]
        if dentro(mx, my, v.x, v.y, v.w, v.h) then
            table.remove(ventanas, i)
            table.insert(ventanas, v)
            if dentro(mx, my, v.x + v.w - 13, v.y + 2, 10, 10) then
                cerrarVentana(v)
            elseif my < v.y + 14 then
                arrastre = {v = v, dx = mx - v.x, dy = my - v.y}
            elseif v.tipo == "carpeta" and v.celdas then
                for _, c in ipairs(v.celdas) do
                    if dentro(mx, my, c.x, c.y, c.w, c.h) then
                        seleccion = c.def
                        if dobleClic(c.def) then abrirVentana(c.def) end
                    end
                end
            elseif v.video then
                if v.video:isPlaying() then v.video:pause() else v.video:play() end
            end
            return
        end
    end

    -- iconos del escritorio
    seleccion = nil
    for _, ic in ipairs(escritorio.iconos) do
        if dentro(mx, my, ic.x, ic.y, ic.w, ic.h) then
            seleccion = ic
            if dobleClic(ic) then abrirIcono(ic) end
            return
        end
    end

    -- barra de tareas: traer ventana delante
    if my >= ALTO - BARRA then
        local x = 80
        for i, v in ipairs(ventanas) do
            local w = math.min(90, fuentes.ancho(v.titulo) + 10)
            if mx >= x and mx < x + w then
                table.remove(ventanas, i)
                table.insert(ventanas, v)
                return
            end
            x = x + w + 3
        end
    end
end

function love.mousereleased()
    arrastre = nil
end
