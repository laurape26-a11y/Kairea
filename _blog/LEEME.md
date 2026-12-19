# Blog de Kairea: cómo funciona

- Los textos están en `entradas/`, un archivo por artículo. Esta carpeta no se ve en la web.
- Cada archivo lleva su `fecha`. Todas las mañanas GitHub mira si hay alguna que toque y la publica sola.
- Para cambiar un texto o una fecha, edita el archivo de `entradas/`, no el de `blog/`: ese se vuelve a generar.
- Si corriges a fondo algo ya publicado, añade una línea `actualizado: AAAA-MM-DD` debajo de `fecha`.
- Enlace a otra entrada: `[[nombre-del-archivo|texto]]`. Hasta que esa entrada se publique sale como texto normal.
- Imágenes en `img/`: `blog-NOMBRE.jpg` y `blog-NOMBRE.webp` (1200 x 630) y `blog-NOMBRE-foto.webp` (1200 x 900, opcional).
- Publicar sin esperar: pestaña Actions > Publicar blog > Run workflow.
