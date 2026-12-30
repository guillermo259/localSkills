# Landing de localSkills

Se publica en https://lab.ggermo.dev/localskills/

- **Idea:** una skill es una lista de pasos que el agente marca en orden.
- **Momento principal:** elegir una skill y recorrer sus pasos. Los pasos resumen cada archivo.
- **Color:** la tarjeta del lab (azul, hoja blanca, amarillo). **Tipografía:** Bricolage Grotesque para títulos y la del sistema para el texto.
- **Espacios (apple-design):** escala .25 / .5 / 1 / 1.5 / 2.5 / 4 / 7.5 rem. Poco aire dentro de un grupo y mucho entre secciones.
- **Movimiento (emil-design-eng):** solo `transform` y `opacity`, respuesta al pulsar, instantáneo con teclado, reducido si el sistema lo pide.
- **Decisiones frente a la skill awwwards:** sin dependencias, loader, WebGL ni scroll suave.

## Editar y publicar

Los textos están en `build.mjs`. Ejecuta `node build.mjs` y copia `index.html`, `es/`, `style.css`,
`app.js` y `assets/` a `localskills/` en `guillermo259/guillermo259.github.io`.

## Probar

`python3 -m http.server -d landing 8080`
