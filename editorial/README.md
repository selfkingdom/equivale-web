# Publicador editorial de Equivale

### Entrega del radar a GitHub Actions

El [workflow](../.github/workflows/equivale-editorial.yml) procesa entregas editoriales a las 11:47 y 17:47, hora de Madrid. Codex conserva la búsqueda, la selección editorial y la preparación de fondos. Cada entrega contiene una ficha verificada, el texto final de cada canal y, para Instagram, los fondos en orden. Los borradores de respuesta para X siguen en el flujo manual. Los candidatos descartados y las respuestas no se envían a Actions.

Prepara un JSON local con `id`, `modo`, `ficha` y los objetos `x` e `instagram` que correspondan. Para el piloto usa `modo: "borrador"`. Para una publicación propia usa `modo: "programar"` e id `AAAA-MM-DD-mediodia` o `AAAA-MM-DD-tarde`. Cada canal en modo «programar» lleva `hora` en ISO 8601 con zona horaria. El objeto `x` lleva `texto` sin URL y `referencia` como índice desde cero de la equivalencia de la ficha que aparece en el texto. El de `instagram` lleva `texto`, `fondos` con los nombres de los archivos situados junto al JSON e `ilustracionesGeneradas`.

```powershell
npm ci --prefix editorial
node --test editorial/publicar.test.mjs
node editorial/publicar.mjs validar --entrega ruta-a-entrega.json
node editorial/publicar.mjs entregar --entrega ruta-a-entrega.json
```

`validar` genera archivos locales. `entregar` guarda la ficha y los fondos en un depósito **privado** de Cloudflare R2 dedicado a las publicaciones. Configura `EQUIVALE_R2_ENDPOINT`, `EQUIVALE_R2_BUCKET`, `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` en el entorno de entrega. Usa un token limitado a lectura y escritura de objetos de ese depósito. En GitHub Actions configura las variables `EDITORIAL_R2_ENDPOINT`, `EDITORIAL_R2_BUCKET`, `BUFFER_X_CHANNEL_ID` y `BUFFER_IG_CHANNEL_ID`. El publicador localiza la organización de Buffer que contiene ambos canales. `BUFFER_ORG_ID` permite limitar esa búsqueda a una organización concreta. Guarda `EDITORIAL_R2_ACCESS_KEY_ID`, `EDITORIAL_R2_SECRET_ACCESS_KEY` y `BUFFER_API_KEY` como secretos. La clave personal de Buffer debe permitir leer y escribir publicaciones y cargar archivos. Para evitar acumular fondos, configura la caducidad de `entradas/` y `pruebas/` en siete días y conserva los recibos de reconciliación. [API S3 de R2](https://developers.cloudflare.com/r2/api/s3/api/) · [Carga de archivos en Buffer](https://developers.buffer.com/guides/hosting-media.html)

Los pushes a la rama del piloto ejecutan las pruebas y comprueban por API el acceso al depósito y a ambos canales. Esta comprobación solo lee datos.

Para comprobar airBaltic, ejecuta el workflow manual con el id de su entrega de prueba. Verifica el borrador y su PNG de 175 M€ en el canal de X. Tras verificar la prueba, activa `EQUIVALE_PROGRAMAR=true` y cambia el radar de la interfaz de Buffer al comando `entregar`. Conserva los recibos privados para reconciliar errores y reintentos. Cada canal se lee de nuevo después de crear el borrador y después de programar. Si la programación no se comprueba, el flujo intenta devolver la pieza a borradores. Una respuesta incierta al crear un post requiere contrastar Buffer antes de repetir la operación.

Con Node.js, desde la raíz del repositorio:

```powershell
node editorial/demo.mjs
node editorial/demo.mjs --html (Join-Path $env:TEMP 'equivale-carrusel.html')
```

El segundo comando crea una vista previa HTML del texto. Usa un nombre nuevo si ya existe el archivo. La [ficha de ejemplo de la red eléctrica](ejemplos/red-electrica/ficha.json) incluye el importe y las fuentes de las comparativas.

Para procesar una ficha propia, pasa `--ficha` con la ruta de un JSON y añade `--html` si quieres la vista previa. Usa los campos de la [ficha del ejemplo](ejemplos/red-electrica/ficha.json). El importe y los costes son números en euros. Usa la unidad `anual` para un coste por año y `veces` para una cifra total. Cada referencia lleva su propia fuente y puede incluir un nombre abreviado para X.

En Windows, ejecuta [el exportador](exportar-carrusel.ps1) con una carpeta existente en `-Destino`, los fondos de imagen en `-Fondos` en orden de lectura y, opcionalmente, otra ficha en `-Ficha`. Genera JPEG de 1080 × 1350 con texto blanco y fondo oscurecido para legibilidad. Usa imágenes con permiso de uso o ilustraciones generadas. Activa `-IlustracionesGeneradas` si los fondos se han generado con IA.
