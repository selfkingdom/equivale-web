# Estado actual

Última revisión documental: 23 de diciembre de 2026.

| Aspecto | Estado verificado |
|---|---|
| Código | La versión publicada es `5.22.0` (`ae1a51c`), con gasto ejecutado de 2025 en nueve partidas del conversor, publicada el 23 de diciembre de 2026 con aprobación de Jorge ([EQ-015](pendientes.md#eq-015)). Antes, `5.21.0` en el [HTML](../index.html) (`a147eb2`), implementada por Claude Code y publicada el 12 de diciembre de 2026 con aprobación de Jorge ([EQ-014](pendientes.md#eq-014)). Antes, `5.20.1` (`e70b3a8`), el 10 de diciembre de 2026 ([EQ-012](pendientes.md#eq-012), [EQ-013](pendientes.md#eq-013)). La 5.20.1 añade sinónimos al buscador del Comparador. Antes, el HTML declaraba `5.19.0`. La atribución de «Compartir en X» usa `@equivaleweb`. |
| Visibilidad | [Repositorio público](https://github.com/selfkingdom/equivale-web). |
| Funcionalidades implementadas | Conversor y tarjetas para compartir, histórico comparativo, reto diario, contacto y colaboración. Consulta [Arquitectura](arquitectura.md). |
| Pruebas iniciales | Compilación en memoria de cinco bloques JavaScript, comprobación de valores y años duplicados en 824 observaciones y generación v3 del reto del 22 de noviembre de 2026 al 31 de diciembre de 2036. Las comprobaciones pasaron. Interacción en navegador y recepción de envíos externos pendientes de prueba. |
| Producción | El 23 de diciembre de 2026, `equivale.net` sirvió `5.22.0`. Su HTML coincide con `ae1a51c` en `main` tras normalizar los saltos de línea a LF. |

El seguimiento de problemas y verificaciones pendientes está en [Pendientes](pendientes.md). El [historial de versiones](../CHANGELOG.md) conserva la evidencia asociada a cada versión.

Validación de datos [EQ-007](pendientes.md#eq-007): fusionada en `main` el 7 de diciembre de 2026, ejecutada con éxito en GitHub Actions y cerrada. Los errores bloquean y los avisos no, salvo con `--estricto`.
