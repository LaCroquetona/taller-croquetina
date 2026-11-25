-- iconos de 24x24 pintados con rectangulos, sin imagenes
local P = require "src.paleta"
local lg = love.graphics

local iconos = {}

local function r(c, x, y, w, h)
    lg.setColor(c)
    lg.rectangle("fill", x, y, w, h)
end

local function marco(c, x, y, w, h)
    r(c, x, y, w, 1)
    r(c, x, y + h - 1, w, 1)
    r(c, x, y, 1, h)
    r(c, x + w - 1, y, 1, h)
end

function iconos.carpeta(x, y)
    r(P.crema2, x + 2, y + 5, 9, 3)
    r(P.crema, x + 2, y + 7, 20, 14)
    marco(P.rojo, x + 2, y + 7, 20, 14)
    r(P.rojo, x + 2, y + 5, 9, 1)
    r(P.rojo, x + 2, y + 5, 1, 3)
    r(P.rojo, x + 10, y + 5, 1, 3)
    r(P.crema2, x + 3, y + 18, 18, 2)
end

function iconos.documento(x, y)
    r(P.crema, x + 5, y + 2, 14, 20)
    marco(P.rojo, x + 5, y + 2, 14, 20)
    r(P.rojo, x + 15, y + 2, 4, 4)
    r(P.crema2, x + 16, y + 3, 2, 2)
    for i = 0, 4 do
        r(P.azul2, x + 8, y + 8 + i * 3, i == 4 and 5 or 8, 1)
    end
end

function iconos.programa(x, y)
    r(P.crema, x + 2, y + 4, 20, 16)
    marco(P.rojo, x + 2, y + 4, 20, 16)
    r(P.rojo, x + 2, y + 4, 20, 4)
    r(P.crema, x + 18, y + 5, 2, 2)
    r(P.verde, x + 5, y + 10, 6, 7)
    r(P.azul2, x + 13, y + 10, 6, 2)
    r(P.azul2, x + 13, y + 14, 4, 2)
end

function iconos.video(x, y)
    r(P.noche, x + 2, y + 5, 20, 14)
    marco(P.rojo, x + 2, y + 5, 20, 14)
    for i = 0, 4 do
        r(P.crema, x + 4 + i * 4, y + 6, 2, 1)
        r(P.crema, x + 4 + i * 4, y + 17, 2, 1)
    end
    lg.setColor(P.verde)
    lg.polygon("fill", x + 10, y + 9, x + 10, y + 15, x + 15, y + 12)
end

function iconos.terminal(x, y)
    r(P.noche, x + 2, y + 4, 20, 16)
    marco(P.crema, x + 2, y + 4, 20, 16)
    r(P.verde, x + 5, y + 8, 1, 1)
    r(P.verde, x + 6, y + 9, 1, 1)
    r(P.verde, x + 7, y + 10, 1, 1)
    r(P.verde, x + 6, y + 11, 1, 1)
    r(P.verde, x + 5, y + 12, 1, 1)
    r(P.verde, x + 9, y + 12, 5, 1)
end

function iconos.red(x, y)
    lg.setColor(P.crema)
    lg.circle("fill", x + 12, y + 12, 9)
    lg.setColor(P.rojo)
    lg.setLineWidth(1)
    lg.circle("line", x + 12, y + 12, 9)
    lg.line(x + 3, y + 12, x + 21, y + 12)
    lg.line(x + 12, y + 3, x + 12, y + 21)
    lg.ellipse("line", x + 12, y + 12, 4, 9)
end

function iconos.dibujar(tipo, x, y)
    local f = iconos[tipo] or iconos.documento
    f(math.floor(x), math.floor(y))
    lg.setColor(1, 1, 1)
end

return iconos
