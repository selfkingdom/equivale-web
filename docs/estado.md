# Estado actual

Última revisión documental: 4 de diciembre de 2026.

| Aspecto | Estado verificado |
|---|---|
| Código | El [HTML](../index.html) declara `5.19.0` (`e620515`). La atribución de «Compartir en X» usa `@equivaleweb`. La rama `claude/eq-007-validador-datos` añade el validador de datos y `.gitattributes`; no está fusionada en `main`. |
| Visibilidad | [Repositorio público](https://github.com/selfkingdom/equivale-web). |
| Funcionalidades implementadas | Conversor y tarjetas para compartir, histórico comparativo, reto diario, contacto y colaboración. Consulta [Arquitectura](arquitectura.md). |
| Pruebas iniciales | Compilación en memoria de cinco bloques JavaScript, comprobación de valores y años duplicados en 824 observaciones y generación v3 del reto del 22 de noviembre de 2026 al 31 de diciembre de 2036. Las comprobaciones pasaron. Interacción en navegador y recepción de envíos externos pendientes de prueba. |
| Producción | `equivale.net` sirve el mismo HTML que `e620515` (`5.19.0`), comparado sin diferencias de fin de línea el 4 de diciembre de 2026 (`Last-Modified: Thu, 03 Dec 2026 18:28:22 GMT`). Sin verificar: la ejecución de Pages correspondiente. |

El seguimiento de problemas y verificaciones pendientes está en [Pendientes](pendientes.md). El [historial de versiones](../CHANGELOG.md) conserva la evidencia asociada a cada versión.

Validación de datos [EQ-007](pendientes.md#eq-007): implementada y probada en local sobre `e620515`; commit y push de la rama aprobados por Jorge el 5 de diciembre de 2026. Pendientes: ejecución en GitHub Actions, merge y publicación.
