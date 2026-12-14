<p align="center"><img src="logo-kickon.png" alt="KickOn" width="320"></p>

# KickOn: prototipo de alta fidelidad

Prototipo navegable de KickOn, un servicio que garantiza partidos de fútbol 7 entre amigos: el partido se juega, con campo y con los catorce.

Tiene dos vistas con estado compartido:

- **Vista del organizador (app móvil):** siete pasos, desde ver los polideportivos cercanos y elegir día y hora libre hasta compartir el enlace por WhatsApp, seguir los pagos con el semáforo, completar con el banquillo de confianza, cerrar el partido garantizado y valorarlo.
- **Panel de la instalación (web):** agenda semanal de 18:00 a 22:00 para bloquear huecos, ver las reservas de KickOn y publicar la disponibilidad.

Los nombres y precios son de ejemplo. Las fotos de los campos son de ejemplo, de Pexels (licencia gratuita), y no muestran las instalaciones reales.

Práctica de Ingeniería de Servicios, Universidad Rey Juan Carlos.

## Abrirlo

La web se publica con GitHub Pages. En local basta con abrir `index.html` en un servidor estático. Con `node build.js` se genera `dist/index.html`, una versión en un único archivo.
