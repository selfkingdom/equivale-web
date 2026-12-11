# Estado actual

Última revisión documental: 11 de diciembre de 2026.

| Aspecto | Estado verificado |
|---|---|
| Código | La rama local `claude/EQ-014-comparador` declara `5.21.0` en el [HTML](../index.html): implementada por Claude Code, probada en local, pendiente de aprobación de Jorge y no publicada ([EQ-014](pendientes.md#eq-014)). La versión publicada es `5.20.1` (`e70b3a8`), el 10 de diciembre de 2026 con aprobación de Jorge ([EQ-012](pendientes.md#eq-012), [EQ-013](pendientes.md#eq-013)). La 5.20.1 añade sinónimos al buscador del Comparador. Antes, el HTML declaraba `5.19.0`. La atribución de «Compartir en X» usa `@equivaleweb`. |
| Visibilidad | [Repositorio público](https://github.com/selfkingdom/equivale-web). |
| Funcionalidades implementadas | Conversor y tarjetas para compartir, histórico comparativo, reto diario, contacto y colaboración. Consulta [Arquitectura](arquitectura.md). |
| Pruebas iniciales | Compilación en memoria de cinco bloques JavaScript, comprobación de valores y años duplicados en 824 observaciones y generación v3 del reto del 22 de noviembre de 2026 al 31 de diciembre de 2036. Las comprobaciones pasaron. Interacción en navegador y recepción de envíos externos pendientes de prueba. |
| Producción | `equivale.net` sirve el HTML de `main` en `e70b3a8` (`5.20.1`), comparado sin diferencias (normalizado a LF) el 10 de diciembre de 2026. |

El seguimiento de problemas y verificaciones pendientes está en [Pendientes](pendientes.md). El [historial de versiones](../CHANGELOG.md) conserva la evidencia asociada a cada versión.

Validación de datos [EQ-007](pendientes.md#eq-007): fusionada en `main` el 7 de diciembre de 2026, ejecutada con éxito en GitHub Actions y cerrada. Los errores bloquean y los avisos no, salvo con `--estricto`.
