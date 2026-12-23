# Historial de versiones

## 5.22.0 · 19 de diciembre de 2026

- El conversor usa gasto ejecutado de 2025 en nueve de las diez partidas de gasto público: pensiones, desempleo, incapacidad, empleo, ingreso mínimo vital, dependencia, vivienda, becas e inmigración. Antes usaba presupuesto aprobado de 2023 y, en pensiones, una estimación de 2026. Cada cifra enlaza su fuente oficial (IGAE, Seguridad Social o Imserso).
- Cooperación para el desarrollo conserva el presupuesto de 2023: las cuentas de 2025 de la AECID aún no se pueden consultar.
- El Histórico muestra el gasto ejecutado de 2025 en incapacidad, dependencia, becas e inmigración, en lugar del presupuesto prorrogado.
- Revisada por Codex el 23 de diciembre de 2026: sin errores de funcionamiento; se corrigieron dos detalles de redacción (`ae1a51c`).
- Estado: implementada por Claude Code y probada en local, también a 375 píxeles. Aprobada por Jorge («sí, hazlo todo») y publicada el 23 de diciembre de 2026 (`main` en `ae1a51c`; equivale.net sirve 5.22.0 con el mismo HTML).

## 5.21.0 · 11 de diciembre de 2026

- Reduce el catálogo del Comparador. En impuestos quedan la recaudación total, IRPF, IVA, Sociedades e impuestos especiales. En gasto público quedan el total y trece políticas de los presupuestos del Estado. El resto de series sigue disponible en las demás secciones.
- Los nombres del gasto indican que son cifras del Estado, con una nota bajo la categoría: no son las de todas las administraciones.
- Sustituye el buscador sobre un desplegable cerrado por un campo con lista visible. Busca a la vez en impuestos y gasto, indica el grupo, ordena por relevancia, admite toque, ratón y teclado, y no cambia el resultado hasta elegir.
- En los sinónimos del buscador solo cuenta el comienzo de palabra: «iva» ya no encuentra las pensiones por «contributivas». Los términos de las series retiradas pasan a la política que las contiene (becas a Educación, dependencia a Servicios sociales, ingreso mínimo vital a Otras prestaciones económicas).
- Al cambiar de categoría a impuestos o gasto público se selecciona el total.
- Estado: implementada por Claude Code y probada en local. Aprobada por Jorge («sí, publícalo») y publicada el 12 de diciembre de 2026.

## 5.20.1 · 10 de diciembre de 2026

- El buscador del Comparador entiende sinónimos. Busca en el nombre, en la clave de la serie y en un diccionario de términos relacionados: «renta» encuentra IRPF, «gasolina» los impuestos especiales, «paro» las prestaciones por desempleo, «jubilación» las pensiones, «salud» la sanidad, «ejército» la defensa. Siguen valiendo varias palabras, coincidencias parciales y sin tildes. Pedido por Jorge.

## 5.20.0 · 10 de diciembre de 2026

- Limita el Comparador de impuestos y gasto público a totales anuales. Retira las series parciales de enero a septiembre (seis de impuestos y siete de ejecución de la Seguridad Social) y la referencia de pensiones de 2026 basada en una estimación. Conserva las cifras provisionales y los presupuestos prorrogados, que son totales anuales.
- Añade «Buscar concepto…» sobre cada selector de concepto de impuestos y gasto público. Filtra en vivo, admite coincidencias parciales, ignora mayúsculas y tildes, acepta varias palabras en cualquier orden y muestra «Sin resultados» si nada coincide.
- Corrige «Generar imagen» del conversor en móvil. Usa un Blob; en táctil con soporte de compartir archivos abre la hoja de compartir; si no, descarga con una URL de Blob; en iOS sin compartir muestra una vista previa para mantener pulsada la imagen. Los mensajes ya no dan por descargada una imagen que falló.
- Estado: aprobada por Jorge y publicada el 10 de diciembre de 2026 (`main` en `261ecf5`; equivale.net sirve 5.20.0 con el mismo HTML). Jorge confirmó el 10 de diciembre de 2026, con la versión publicada, que la generación de imagen funciona en su móvil.

## 5.19.0 · 3 de diciembre de 2026

- Prioriza la liquidación anual del gasto público en el Histórico. Incorpora las obligaciones reconocidas de la IGAE para 2021–2025 y conserva el presupuesto como respaldo cuando falta un cierre comparable.
- Añade «Ejecutado», con presupuesto inicial, gasto ejecutado y diferencia para el total estatal y once políticas. Se puede consultar por año o por partida presupuestaria. Las diferencias por encima del presupuesto aparecen en rojo y las que quedan por debajo, en verde.
- Corrige el solapamiento de cifras y texto en la tarjeta PNG del conversor.
- Añade «Compartir en X» al resultado de Adivina, disponible también en ordenador.

## 5.18.0 · 3 de diciembre de 2026

- Añade «Comparador» entre Equivale e Histórico. Compara dos referencias del catálogo y muestra sus importes y fuentes. El selector de año aparece cuando hay varias observaciones.

## 5.17.0 · 1 de diciembre de 2026

- Renombra «Edificios» a «Inversiones» y añade cinco referencias de centros de datos al conversor y al histórico.

## 5.16.1 · 29 de noviembre de 2026

- Atribuye el texto de «Compartir en X» al perfil oficial `@equivaleweb`.

## 5.16.0 · 29 de noviembre de 2026

- Conserva la equivalencia principal en días. El desglose usa años de 365 días, días, horas y minutos a partir de un año.

### 5.15.0

- Añade al pie de página un apartado bilingüe de privacidad y estadísticas sobre Web Analytics, Adivina, el almacenamiento local y Formspree.

## 5.14.0

- Versión declarada en el código local del commit `163e4fe`, fechado el 23 de noviembre de 2026.
- El último commit introduce navegación manual en el reto diario, permite revisar las respuestas y difiere el envío de las respuestas confirmadas hasta finalizar.
- Publicación verificada el 27 de noviembre de 2026. Consulta la [evidencia del despliegue](docs/despliegue.md).

Esta entrada establece la primera referencia documentada. Para reconstruir versiones anteriores, consulta el historial Git y la etiqueta de versión del [HTML](index.html) en cada revisión.
