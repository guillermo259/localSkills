# Uso y duplicación

## Cómo leer el inventario

- El inventario usa referencias literales agregadas de toda la raíz. Una coincidencia en otra aplicación puede ocultar un paquete sobrante. Repite por aplicación y comprueba después consumidores y herramientas compartidas en la raíz.
- En JS comprueba cadenas, subrutas, nombres de comandos y binarios reconocibles. Omite algunos paquetes convencionales, opcionales, pares y tipos. En PHP cruza espacios de nombres PSR de composer.lock con referencias textuales. Los paquetes sin metadatos suficientes o con registro implícito requieren revisión manual. Audita igualmente las entradas omitidas si son relevantes.
- Revisa `omisiones_adicionales`. Se excluyen, entre otros, enlaces, dependencias instaladas, salidas comunes, archivos de entorno, wp-config.php, archivos de código mayores de 1 MiB y JSON de manifiestos o locks mayores de 32 MiB. Hay límites de volumen y líneas. No interpreta reglas de gitignore. Acota la raíz si hay datos ajenos al encargo.
- Los pares `a` y `b` indican ruta, línea inicial y final. Por defecto busca ventanas de seis líneas no vacías y al menos 90 caracteres, ignorando sangría y líneas vacías. `--min-lines 8 --limit 30` permite ajustar la señal. Los rangos pueden incluir comentarios y diferencias de espacios significativas. Revisa el contenido y descarta resultados generados o triviales.

## Comprobar uso real

1. Reconstruye el grafo desde entradas reales, incluidas configuración, comandos, CI, pruebas, ejemplos publicados y otros paquetes del workspace. Busca importaciones dinámicas, alias, glob, reexportaciones, registros por nombre, plantillas y efectos secundarios. Distingue instalado, importado y alcanzable. Un ciclo de módulos puede estar aislado aunque sus integrantes se importen entre sí.
2. Si el proyecto es confiable y tiene herramientas configuradas, usa las ya instaladas en modo informativo. En JS contrasta [Knip](https://knip.dev/features/production-mode) completo con su modo de producción, revisa entradas y plugins. Complementa con diagnósticos de TypeScript o ESLint. Para PHP usa los informes de PHPStan, Psalm o Composer Unused si existen. Las herramientas pueden cargar configuración ejecutable. No descargues utilidades mediante npx ni ejecutes reparaciones automáticas para obtener un informe.
3. Revisa símbolos privados y ramas inalcanzables con el analizador y sus puntos de llamada. Para API públicas o extensiones, verifica contratos y consumidores externos. Si solo hay evidencia textual, presenta un candidato con una comprobación específica. Dos búsquedas de texto equivalentes cuentan como una sola señal.
4. Distingue mover un paquete a desarrollo de retirarlo. Comprueba quién construye el artefacto y qué instala producción. Para una dependencia transitiva busca su origen. Ante una retirada solicitada y justificada usa el gestor correcto en el paquete propietario, revisa cambios indirectos del lock y valida la aplicación.

## Decidir si conviene unificar

Complementa con informes existentes de jscpd o comparación estructural para código con nombres distintos. Compara entradas, salidas, errores, permisos, efectos secundarios y motivos de cambio. Si las reglas coinciden, propone extraer la parte estable con una prueba de equivalencia que cubra ambas rutas. Mantén separadas implementaciones con contratos distintos aunque hoy compartan líneas. No sumes bloques solapados como ahorro independiente.
