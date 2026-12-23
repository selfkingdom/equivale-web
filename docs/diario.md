# Diario de desarrollo

## 2026-12-23 · Publicación de la 5.22.0 (EQ-015)

- **Revisado:** Codex no encontró errores de funcionamiento. Se corrigieron dos detalles de redacción en `ae1a51c`; ninguna cifra cambió.
- **Probado:** validador y pruebas, y el conversor a 375 píxeles con «Generar imagen».
- **Aprobado:** Jorge, el 23 de diciembre de 2026 («sí, hazlo todo»).
- **Publicado:** `main` en `ae1a51c`. equivale.net sirve 5.22.0 y su HTML coincide con el del commit (SHA-256 igual tras normalizar a LF).

## 2026-12-19 · Gasto ejecutado de 2025 en el conversor (EQ-015)

- **Implementado:** por Claude Code. Versión 5.22.0 en la rama local `claude/EQ-015-gasto-ejecutado-2025`: nueve partidas de gasto público pasan a gasto ejecutado de 2025. Cooperación queda [pendiente](pendientes.md#eq-015).
- **Probado:** cifras cotejadas con los documentos oficiales enlazados en cada ficha, validador de datos y sus pruebas, y comparación del Histórico antes y después.
- **Aprobado:** pendiente. Jorge encargó el cambio; falta su visto bueno a la tabla de cifras.
- **Publicado:** no.

## 2026-12-11 · Catálogo reducido y buscador con lista en el Comparador (EQ-014)

- **Implementado:** por Claude Code. Versión 5.21.0 en la rama local `claude/EQ-014-comparador`: lista blanca de conceptos de impuestos y gasto del Estado y un buscador con lista visible. [Pendientes](pendientes.md#eq-014)
- **Probado:** en local con Playwright y Edge a 390 y 1280 píxeles (categorías, búsquedas, selección por toque, clic y teclado). Validador y sus siete pruebas sin errores. Sin probar en un móvil real, con teclado en pantalla ni con lector de pantalla.
- **Aprobado:** Jorge, 12-12-2026 («sí, publícalo»). **Publicado:** sí, el 12-12-2026 (`a147eb2`); equivale.net sirve el mismo HTML. [Historial](../CHANGELOG.md)

## 2026-12-10 · Sinónimos en el buscador del Comparador (EQ-012)

- **Implementado:** versión 5.20.1 en `index.html`. El buscador del Comparador busca en nombre, clave de serie y un diccionario de sinónimos por serie (`SEARCH_TERMS`). Mantiene la regla de que todas las palabras coincidan. [Pendientes](pendientes.md#eq-012)
- **Probado:** en local con Playwright y Edge: renta, IRPF, gasolina, paro, pensiones, sanidad, defensa, deuda, «seguridad social» y una palabra sin sentido devuelven los conceptos esperados, sin errores de código (solo un aviso CORS de analítica externa en local).
- **Aprobado:** Jorge, 10 de diciembre. **Publicado:** `main` en `e70b3a8`; equivale.net declara 5.20.1 y su HTML (normalizado a LF) coincide con el del commit (SHA-256 `653eb2aa…`). [Historial](../CHANGELOG.md)

## 2026-12-10 · Comparador con totales anuales y «Generar imagen» en móvil (EQ-012, EQ-013)

- **Implementado:** versión 5.20.0 en la rama `claude/EQ-012-comparador-buscador`, solo en `index.html`: totales anuales en el Comparador, buscador de conceptos y nuevo flujo de «Generar imagen» (Blob, compartir, descarga o vista previa). Los identificadores EQ-012 y EQ-013 evitan EQ-010 (rama de Codex) y EQ-011 (handoff). [Pendientes](pendientes.md#eq-012)
- **Probado:** en local con Playwright y Edge a 390 y 1280 píxeles. Tras publicar, Jorge confirmó que «Generar imagen» funciona en su móvil (no consta el modelo). EQ-013 y EQ-012 quedan cerrados.
- **Aprobado:** Jorge, 10 de diciembre: «publícala, tienes mis permisos».
- **Publicado:** `main` en `261ecf5`; equivale.net declara 5.20.0 y su HTML (normalizado a LF) coincide con el del commit (SHA-256 `bafe96c4…`). [Historial](../CHANGELOG.md)

## 2026-12-07 · Validador de datos publicado (EQ-007)

- **Aprobado:** Jorge aprobó el merge con «venga, hazlo, fusiónalo» y fusionó él mismo el [PR #1](https://github.com/selfkingdom/equivale-web/pull/1) a las 08:24, hora de Madrid. Merge `4243f2e`.
- **Probado:** «Validar datos» pasó en el [PR](https://github.com/selfkingdom/equivale-web/actions/runs/47626031900) y tras el push a `main`.
- **Publicado:** la [ejecución de Pages](https://github.com/selfkingdom/equivale-web/actions/runs/47771471188) terminó bien. `equivale.net` sirve el `index.html` y `scripts/validar-datos.mjs` de `4243f2e`. [Estado](estado.md)
- **Cerrado:** Jorge pidió dejarlo cerrado («sí, súbelo y déjalo cerrado»). Los avisos no bloquean salvo con `--estricto`. [EQ-007](pendientes.md#eq-007)

## 2026-12-04 · Validador de datos (EQ-007)

- **Implementado:** en la rama local `claude/eq-007-validador-datos`: `scripts/validar-datos.mjs`, sus pruebas y `.github/workflows/validar-datos.yml`. Se añade `.gitattributes` (`* text=auto eol=lf`): el índice ya estaba en LF y no hay diff de normalización. Sin commit ni push. [Pendientes](pendientes.md#eq-007)
- **Probado:** `node scripts/validar-datos.mjs` sobre `index.html` de `e620515` (0 errores, 1 aviso) y siete pruebas con `node --test`, incluidas mutaciones que el validador detecta. Sin probar: ejecución en GitHub Actions y comprobación de que las URL responden o de que cada cifra coincide con su fuente.
- **Aprobado:** solo en local. Jorge indicó el 4 de diciembre que la base buena es la 5.19.0. El 5 de diciembre (00:25, hora de Madrid) aprobó commit y push de la rama con «tienes mi visto bueno». Merge y publicación siguen pendientes de aprobación.
- **Verificado:** `equivale.net` sirve el HTML de `e620515`. [Estado](estado.md)
- **Publicado:** no.

## 2026-12-03 · Equivale 5.19.0

- **Implementado:** prioridad a la ejecución en el Histórico, pestaña Ejecutado con ambas vistas y diferencias por color, corrección de la tarjeta PNG y botón de X de Adivina.
- **Probado:** Chrome en escritorio, a 360 píxeles y en inglés. Se comprobaron filtros, importes, colores, tarjeta PNG y texto preparado por Adivina para X.
- **Aprobado:** Jorge pidió publicar todos los cambios de la web. [Historial](../CHANGELOG.md)

## 2026-12-03 · Comparador

- **Implementado:** pestaña Comparador con dos referencias, importes nominales y fuentes, en la versión 5.18.0.
- **Probado:** ejemplo IVA 2025 y F-110, cambio de año y ocultación del selector con una única observación.
- **Aprobado:** tras revisar el prototipo y el ajuste, Jorge pidió implementarlo. [Arquitectura](arquitectura.md)

## 2026-11-29 · Perfil oficial en «Compartir en X»

- **Implementado:** la versión 5.16.1 atribuye el texto de compartir a `@equivaleweb`.
- **Probado:** sintaxis de cinco scripts y comprobación del texto del enlace generado por el botón.
- **Aprobado:** Jorge pidió subir a la web el cambio de atribución.

## 2026-11-29 · Desglose de duraciones en el conversor

- **Implementado:** la versión 5.16.0 desglosa en años las equivalencias de gasto anual a partir de 365 días. [Arquitectura](arquitectura.md)
- **Probado:** sintaxis de cinco scripts y desglose de 364, 365, 366, 730 y 1.776,45 días aproximados.
- **Aprobado:** Jorge autorizó hacer el commit, subir a main y publicar el cambio del conversor y su documentación.

## 2026-11-27 · Privacidad y analítica de la 5.15.0

- **Implementado:** apartado bilingüe de privacidad en el HTML local, reconstruido a partir del contenido descrito en el plan previo.
- **Probado:** sintaxis de JavaScript y ejecución de la localización del aviso en español e inglés. La comprobación de recepción de estadísticas queda en [EQ-008](pendientes.md#eq-008) y [EQ-009](pendientes.md#eq-009).
- **Aprobado:** Jorge revisó el aviso en local y autorizó publicar la versión en equivale.net y comprobar las estadísticas de Cloudflare.
- **Publicado:** pendiente. El panel de Cloudflare requiere inicio de sesión.

## 2026-11-27 · Verificación de producción

- **Implementado:** procedimiento de comprobación y reversión documentado. [EQ-002](pendientes.md#eq-002)
- **Probado:** consulta pública del HTML y comparación con el código local, más revisión de la ejecución de GitHub Pages. [Evidencia](despliegue.md)
- **Aprobado:** Jorge autorizó versionar la documentación y verificar producción. Se preparó una rama separada para la documentación.
- **Publicado:** se confirmó la versión de aplicación que ya estaba en producción. La verificación no inició un despliegue.

## 2026-11-27 · Sistema de documentación

- **Implementado:** estructura documental y reglas de mantenimiento en el árbol local. Consulta la [decisión 0001](decisiones/0001-documentacion-versionada.md).
- **Probado:** comprobación local de los archivos Markdown, su codificación, sus enlaces relativos y el alcance documental del cambio.
- **Aprobado:** Jorge aprobó la estructura y las reglas de mantenimiento antes de editar.
- **Publicado:** pendiente. El cambio está en el árbol local.

## 2026-11-27 · Auditoría inicial

Revisión de solo lectura del repositorio. La referencia de código y las comprobaciones constan en [Estado](estado.md). Los hallazgos que requieren seguimiento están en [Pendientes](pendientes.md).
