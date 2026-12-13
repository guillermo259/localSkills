# Astro

- Reconoce el modo estático o SSR, el adaptador y las integraciones de astro.config.*. Verifica la versión de Astro, renderizadores y componentes de terceros en el lock correspondiente.
- Trata las [rutas de archivo](https://docs.astro.build/en/guides/routing/), endpoints, middleware, acciones, colecciones, páginas dinámicas y sus getStaticPaths como entradas según la versión. Rastrea import.meta.glob, contenido MDX y componentes registrados en integraciones antes de declarar un archivo huérfano.
- Distingue el coste de construir páginas del JavaScript enviado al visitante. En [islas interactivas](https://docs.astro.build/en/guides/framework-components/) revisa las directivas client, dependencias comunes e hidratación de elementos fuera de pantalla. Un componente renderizado en el servidor también puede necesitar su integración.
- Comprueba la misma ruta generada antes y después. Compara bytes de JavaScript transferidos, momento de interacción y carga de recursos. Si propones retrasar la hidratación de un elemento, prueba teclado, primera interacción y visibilidad sin JavaScript.
