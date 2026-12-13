# Avisos y versiones

## Determinar la cobertura

Empieza por el lock y los informes que el usuario proporcionó o que generó CI para la misma revisión. Registra fecha, origen, gestor, ámbitos omitidos y si el artefacto corresponde al commit analizado. Cuando esté disponible un informe de [Aikido](https://help.aikido.dev/ai-and-dev-tools/ide-plugins-overview/features/open-source-dependency-scanning-sca-in-ide), conserva el identificador y agrupa avisos equivalentes por paquete, versión y aviso. Para alertas ya emitidas sobre código o configuración, resume el control recomendado y la prueba de regresión. Oculta valores sensibles.

Si la consulta de metadatos al registro está permitida y hace falta actualizar la información, valida antes el gestor, su versión, el registro de confianza y el alcance del lock. Los gestores pueden enviar nombres y versiones de paquetes. Respeta el modo sin red y la privacidad de dependencias internas. Evita transmitir código, credenciales, inventarios privados o informes a servicios externos. Si no hay una fuente actual autorizada, usa la evidencia local e indica que la vigencia queda pendiente.

| Evidencia local | Consulta nativa de solo diagnóstico desde la raíz del lock |
|---|---|
| npm, package-lock.json o npm-shrinkwrap.json | [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/) con `npm audit --json --ignore-scripts` |
| pnpm-lock.yaml | [pnpm audit](https://pnpm.io/cli/audit) con `pnpm audit --json` |
| yarn.lock y Yarn moderno | [Yarn](https://yarnpkg.com/cli/npm/audit) con `yarn npm audit --all --recursive --json` |
| yarn.lock y Yarn Classic | [Yarn 1](https://classic.yarnpkg.com/lang/en/docs/cli/audit/) con `yarn audit --json` |
| composer.lock | [Composer](https://getcomposer.org/doc/03-cli.md#audit) con `composer --no-plugins --no-scripts audit --locked --format=json` |

Si el gestor es otro, consulta la ayuda de su versión instalada o el informe de CI. Resuelve locks contradictorios con el campo packageManager y la configuración de CI. Evita regenerar locks o ejecutar instalaciones, actualizaciones o reparaciones automáticas durante el diagnóstico. Un estado de salida distinto de cero puede señalar avisos. Distingue esos casos de un informe incompleto, un error del registro o una opción incompatible.

## Interpretar los datos

Para un informe JSON existente de npm con auditReportVersion 2 o de Composer con advisories, puedes resumirlo localmente.

```sh
python3 -I "/ruta/a/auditoria-web/scripts/alertas.py" "/ruta/al/informe.json"
```

El resumen identifica avisos, relaciones indirectas de npm y paquetes abandonados de Composer. Revisa el original para rangos, soluciones, exclusiones, otras políticas y errores. Otros formatos, incluida la salida JSON por líneas, se leen directamente. Un resumen vacío no certifica cobertura.

1. Contrasta cada aviso con el nombre y ecosistema exactos, las versiones resueltas y el intervalo afectado. Cita la fuente primaria, identificador, fecha consultada y primera versión corregida compatible si consta. Si solo tienes un rango en el manifiesto, deja la afectación pendiente. Usa la fuente local cuando el usuario pida una evaluación sin red.
2. Separa dependencias directas, transitivas y de desarrollo. Reconstruye la cadena desde el lock. Un paquete señalado mediante otro en `via` puede ser parte del mismo problema. No sumes un aviso por cada eslabón. Un paquete abandonado u obsoleto merece seguimiento de mantenimiento independiente.
3. Distingue la coincidencia de versión del uso en producción. Documenta evidencia de inclusión en la compilación, servidor, cliente o CI y cualquier incertidumbre. Una herramienta de desarrollo puede afectar al proceso de compilación. Evita inferir una exposición activa solo por la gravedad declarada.
4. Propón la menor actualización compatible o la mitigación publicada por el proveedor. Para una transitiva evalúa primero el paquete padre. Verifica de nuevo el árbol resuelto, el aviso, la compilación y el flujo funcional afectado. Si falta una solución publicada, indícalo sin inventar una versión.
