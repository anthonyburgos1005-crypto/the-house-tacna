# THE HOUSE — Tacna, Perú

Sitio web del hostel boutique THE HOUSE, en Pasaje Las Palmeras 1772, Tacna.

Publicada en https://anthonyburgos1005-crypto.github.io/the-house-tacna/

Es una página estática (HTML, CSS y JavaScript, sin dependencias). Basta con abrir `index.html` o publicarla en cualquier hosting estático, por ejemplo GitHub Pages.

## Qué editar

Todo el contenido que cambia con frecuencia está en **`js/contenido.js`**:

- `whatsapp`: número de WhatsApp para las reservas.
- `mensaje`: texto con el que se abre el chat.
- `precios`: tarifa de cada habitación (vacío = no se muestra).
- `resenas`: reseñas auténticas de huéspedes (vacío = no se muestra).
- `redes`: enlaces a Facebook, Instagram o TikTok (vacío = no se muestra).

## Estructura

- `index.html`: la página.
- `css/estilos.css`: estilos.
- `js/app.js`: entrada animada con el logo, menú, escena de la habitación, galería y enlaces de WhatsApp.
- `assets/img`: fotos en WebP, en varios tamaños.
- `assets/logo`: logo en SVG y PNG (horizontal, vertical, claro y favicon).
- `assets/video/recorrido.mp4`: recorrido en video.
- `assets/fonts`: tipografías Rosarivo y Alegreya Sans (licencia SIL Open Font License).

## Antes de publicar

- Confirmar los nombres y las características de las habitaciones.
- Agregar precios, redes sociales y reseñas reales en `js/contenido.js`.
- Si se usa un dominio propio, cambiar la dirección de `canonical`, `og:url` y `og:image` en `index.html`.
