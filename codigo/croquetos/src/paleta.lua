-- colores de CroquetOS: los del logo, pero mas vivos
local function hex(h)
    return {
        tonumber(h:sub(1, 2), 16) / 255,
        tonumber(h:sub(3, 4), 16) / 255,
        tonumber(h:sub(5, 6), 16) / 255,
    }
end

return {
    noche = hex("10182A"),   -- fondo del arranque
    azul = hex("2F5FA7"),    -- escritorio
    azul2 = hex("4F86D9"),   -- tramas y bordes
    crema = hex("FFF3DA"),   -- ventanas
    crema2 = hex("F1DDB4"),  -- sombras de las ventanas
    verde = hex("79C850"),   -- lo que esta activo
    rojo = hex("F28C28"),    -- barras de titulo: naranja croqueta
    gris = hex("B9C2D0"),
    tinta = hex("1B1B22"),   -- texto sobre crema
}
