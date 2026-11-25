function love.conf(t)
    t.identity = "croquetos"
    t.window.title = "CroquetOS"
    t.window.icon = "img/icono.png"
    t.window.width = 1280
    t.window.height = 720
    t.window.resizable = true
    t.window.fullscreen = true
    t.window.fullscreentype = "desktop"
    t.window.minwidth = 640
    t.window.minheight = 360
    t.window.highdpi = true
    t.window.usedpiscale = false
    t.modules.joystick = false
    t.modules.physics = false
end
