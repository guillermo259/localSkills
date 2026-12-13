# React

- Localiza montajes, rutas declarativas, componentes lazy, registros por nombre, proveedores, portales y entradas de bibliotecas. Revisa package.json exports, tipos públicos, imports por efectos secundarios, estilos, Storybook y pruebas. Una exportación sin consumidor interno puede formar parte de la API publicada.
- Comprueba la resolución de React y React DOM por consumidor. Revisa compatibilidad de pares antes de proponer deduplicar versiones. Una biblioteca puede requerir React como peer aunque el runtime JSX evite un import explícito.
- Para lógica repetida, separa transformaciones puras de suscripciones y estado. Extrae un hook solo si el ciclo de vida y limpieza coinciden. Conserva el orden de hooks y la independencia de las instancias.
- Reproduce una interacción con datos fijos. Usa el [Profiler de React](https://react.dev/reference/react/Profiler) o una traza disponible para comparar commits, duración y trabajo repetido. Distingue el efecto de Strict Mode en desarrollo. Propón memoización cuando exista coste medido y verifica que la interfaz siga respondiendo a cambios de estado.
