# Estado actual

Última revisión documental: 10 de diciembre de 2026.

| Aspecto | Estado verificado |
|---|---|
| Código | La rama local `claude/EQ-012-comparador-buscador` declara `5.20.0` en el [HTML](../index.html), sin commit, sin aprobar y sin publicar ([EQ-012](pendientes.md#eq-012), [EQ-013](pendientes.md#eq-013)). Antes, el HTML declaraba `5.19.0`. `main` está en `4243f2e`, que fusiona el validador de datos ([PR #1](https://github.com/selfkingdom/equivale-web/pull/1)) sin cambiar el HTML. La atribución de «Compartir en X» usa `@equivaleweb`. |
| Visibilidad | [Repositorio público](https://github.com/selfkingdom/equivale-web). |
| Funcionalidades implementadas | Conversor y tarjetas para compartir, histórico comparativo, reto diario, contacto y colaboración. Consulta [Arquitectura](arquitectura.md). |
| Pruebas iniciales | Compilación en memoria de cinco bloques JavaScript, comprobación de valores y años duplicados en 824 observaciones y generación v3 del reto del 22 de noviembre de 2026 al 31 de diciembre de 2036. Las comprobaciones pasaron. Interacción en navegador y recepción de envíos externos pendientes de prueba. |
| Producción | `equivale.net` sirve el HTML de `main` en `4243f2e` (`5.19.0`), comparado sin diferencias de fin de línea el 7 de diciembre de 2026 (`Last-Modified: Mon, 07 Dec 2026 07:24:37 GMT`), tras la [ejecución de Pages](https://github.com/selfkingdom/equivale-web/actions/runs/47771471188) correcta. |

El seguimiento de problemas y verificaciones pendientes está en [Pendientes](pendientes.md). El [historial de versiones](../CHANGELOG.md) conserva la evidencia asociada a cada versión.

Validación de datos [EQ-007](pendientes.md#eq-007): fusionada en `main` el 7 de diciembre de 2026, ejecutada con éxito en GitHub Actions y cerrada. Los errores bloquean y los avisos no, salvo con `--estricto`.
