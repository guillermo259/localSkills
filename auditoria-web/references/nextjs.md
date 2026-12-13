# Next.js

- Identifica el router, la versión de Next y el despliegue. Revisa ambos árboles si app y pages conviven, también dentro de src. Contrasta los avisos con las versiones efectivas de Next, React y los componentes relacionados que figuren en el informe.
- Recorre las [convenciones](https://nextjs.org/docs/app/api-reference/file-conventions) de cada versión. Cuenta page, layout, loading, error, not-found, route, metadatos, rutas dinámicas, rutas API, _app, _document, middleware o proxy e instrumentation. Revisa exportaciones consumidas por el framework, acciones, alias y next/dynamic.
- Delimita el código que entra al navegador desde los límites de cliente. Si una dependencia pesa mucho, determina qué ruta la incorpora y si se puede aplazar o reducir su importación. Evita mover al cliente operaciones o datos reservados al servidor.
- Usa el [análisis de paquetes](https://nextjs.org/docs/app/guides/package-bundling) disponible para la versión y el compilador. Compara JavaScript inicial por ruta, peticiones y tiempo de respuesta con la misma caché. Valida navegación directa e interna, hidratación y comportamiento de datos privados y públicos.
