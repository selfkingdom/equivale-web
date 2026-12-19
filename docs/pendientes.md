# Errores conocidos y tareas pendientes

## EQ-001

**Alta · Abierto · Totales solapados en el histórico.** El apilado admite sumar un total y sus componentes, como recaudación tributaria total e IVA. Cierra al impedir que esas selecciones produzcan un total engañoso y verificar un caso con conceptos independientes. [Código](../index.html)

## EQ-002

**Alta · Cerrado · Despliegue.** El 27 de noviembre de 2026 se verificaron el proveedor, la rama y la versión servida. Consulta el [procedimiento y la evidencia](despliegue.md).

## EQ-003

**Media · Abierto · Acciones sobre un importe inválido.** El conversor vacía el resultado, pero el texto compartido puede contener `NaN`. Cierra al comprobar que las acciones requieren un resultado válido y funcionan al corregir la entrada. [Código](../index.html)

## EQ-004

**Media · Pendiente de verificar · Formulario de diagnóstico.** El archivo sigue en el repositorio y usa el destino de producción del formulario principal. Cierra al confirmar su exposición y decidir si sigue siendo necesario. [Formulario](../prueba-contacto.html)

## EQ-005

**Media · Abierto · Eventos pendientes al cambiar de día.** Sustituir la partida puede descartar su cola de estadísticas. Cierra al definir el comportamiento esperado y verificarlo con una transición de fecha sin conexión. [Código](../index.html)

## EQ-006

**Media · Abierto · Navegación con teclado en las pestañas.** Faltan vínculos accesibles con los paneles y manejo de flechas. Cierra al verificar navegación, foco y relaciones entre pestañas y paneles. [Código](../index.html)

## EQ-007

**Media · Cerrado · Comprobaciones al actualizar datos.** El conversor, el histórico y el reto combinan datos compartidos con cifras específicas. El validador `node scripts/validar-datos.mjs` comprueba fuentes, unidades, años, ajuste de IPC y coherencia de los ejemplos entre funciones, y un flujo de GitHub Actions lo ejecuta. Integrado en `main` el 7 de diciembre de 2026 ([PR #1](https://github.com/selfkingdom/equivale-web/pull/1)); la primera ejecución en GitHub pasó. Jorge lo dio por cerrado el 7 de diciembre de 2026: los avisos no bloquean (solo con `--estricto`) y los errores sí. Este validador no comprueba que las URL respondan ni que una cifra coincida con su fuente. [Arquitectura](arquitectura.md)

## EQ-008

**Alta · Pendiente de verificar · Web Analytics en el dominio actual.** Comprueba en Cloudflare el hostname configurado, la disponibilidad del histórico anterior y la recepción de una visita de `equivale.net`. La documentación del proveedor permite editar el hostname de una instalación manual. El efecto sobre el histórico de esta propiedad está pendiente de comprobar en el panel. [Documentación de Cloudflare](https://developers.cloudflare.com/web-analytics/get-started/)

## EQ-009

**Media · Pendiente de verificar · Recepción de estadísticas de Adivina.** Verifica por separado la llegada de eventos consentidos desde el origen de producción al Worker y su registro. El cliente y la configuración del Worker tienen ciclos de despliegue independientes. [Arquitectura](arquitectura.md)

## EQ-012

**Media · Cerrado · Comparador con totales anuales y buscador.** Impuestos y gasto público solo ofrecen totales anuales, y cada selector de concepto tiene un buscador. Implementado en la rama local `claude/EQ-012-comparador-buscador` (5.20.0). Probado en local con Playwright y Edge a 390 y 1280 píxeles. Publicado el 10 de diciembre de 2026 en `261ecf5` (5.20.0) con aprobación de Jorge. La 5.20.1 añade sinónimos al buscador (pedido por Jorge el 10 de diciembre de 2026) y se publicó el mismo día en `e70b3a8` con su aprobación. Lo pidió Jorge el 10 de diciembre de 2026. [Código](../index.html)

## EQ-013

**Media · Cerrado · «Generar imagen» en móvil.** Antes descargaba con una URL `data:` y avisaba de éxito aunque fallase, y en iOS no se guardaba. Ahora usa un Blob, la hoja de compartir o una vista previa, con mensajes fieles al resultado. Implementado en la rama local `claude/EQ-012-comparador-buscador` (5.20.0). Probado en local a 390 y 1280 píxeles. Publicado el 10 de diciembre de 2026 en `261ecf5` (5.20.0) con aprobación de Jorge. Jorge confirmó el 10 de diciembre de 2026, con la versión publicada, que la generación de imagen funciona en su móvil. Guarda relación con el diagnóstico EQ-011 (handoff de Codex del 7 de diciembre de 2026). [Código](../index.html)

## EQ-014

**Media · Publicado, pendiente de prueba en móvil · Comparador: catálogo reducido y buscador con lista.** El catálogo de impuestos y gasto público tenía demasiadas series y el buscador filtraba un desplegable cerrado, sin resultados visibles al escribir. Implementado por Claude Code en la rama local `claude/EQ-014-comparador` (5.21.0). Probado en local con Playwright y Edge a 390 y 1280 píxeles. Aprobado por Jorge y publicado el 12-12-2026. Cierra cuando Jorge lo pruebe en su móvil. Una copia local sin seguimiento de documentación antigua usa EQ-014 para la pestaña «Ejecutado»; en este registro el identificador estaba libre. [Código](../index.html)

## EQ-015

**Media · Abierto · Gasto público del conversor con ejecución de 2025.** Regla de Jorge (19 de diciembre de 2026): el gasto público anual se compara con el último año completo cerrado y con gasto ejecutado. Nueve de las diez partidas están actualizadas en la rama local `claude/EQ-015-gasto-ejecutado-2025` (5.22.0), pendientes de aprobación y publicación. Falta `cooperacion`: su referencia de 2023 (997,4 M€) suma el Ministerio de Asuntos Exteriores y la AECID, y las cuentas de 2025 de la AECID figuran como «Pendiente TCU» en el [registro de la IGAE](https://www.pap.hacienda.gob.es/Recuenta/Views/Buscador.aspx?modulo=6&refer=E%7C12302%7CR%7C2025). Cierra al publicar las nueve y resolver cooperación. [Código](../index.html)
