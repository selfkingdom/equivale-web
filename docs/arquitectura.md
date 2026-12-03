# Arquitectura técnica

[index.html](../index.html) reúne HTML, CSS, JavaScript nativo, datos y metadatos SEO. El repositorio carece de framework, compilación, dependencias instalables, código de servidor, CI y pruebas automatizadas.

## Flujos de la aplicación

- **Comparador.** Ofrece categoría y concepto en cada lado. Muestra el selector de año cuando el concepto tiene varias observaciones. Lee las observaciones del histórico y divide el importe nominal de la izquierda por el de la derecha. Muestra los importes, las notas y las fuentes de ambas observaciones. Usa el importe anual completo para partidas anuales. El ejemplo inicial compara el IVA de 2025 con la inversión media inicial por fragata F-110 en 2019. El fragmento `#comparador` abre la pestaña.

- **Conversor.** Normaliza el importe de entrada y aplica la unidad en euros. Divide por el coste de referencia o, para gasto anual, por el importe diario calculado con 365 días. Conserva el resultado principal en días y desglosa en años de 365 días, días, horas y minutos a partir de un año. Muestra alcance y fuente. Genera una tarjeta PNG en Canvas y prepara texto para WhatsApp, X y Substack.
- **Histórico.** Combina catálogos del conversor con series adicionales. Busca y filtra observaciones y dibuja barras mediante el DOM. El ajuste habitual es `importe nominal × IPC de octubre de 2026 / IPC del año de referencia`. Algunas fichas ya traen el importe ajustado. Las notas por observación describen fuentes y aproximaciones.
- **Inversiones.** El conversor y el histórico comparten las fichas. La etiqueta visible es «Inversiones» (`Investments` en inglés) y los identificadores internos conservan `edificios` para mantener las referencias del generador editorial. Las fichas en USD indican el importe original y el tipo de conversión a euros. Para las inversiones acumuladas de Fráncfort y Oregón, el histórico usa el IPC del último año del periodo como aproximación. [Cambio medio de 2025 del BCE](https://data.ecb.europa.eu/data/datasets/EXR/EXR.A.USD.EUR.SP00.A) · [Cambio del 23 de junio de 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ%3AC_202602936)
- **Adivina.** Semilla determinista por fecha de `Europe/Madrid`. Guarda la partida y la cola de estadísticas opcionales en `localStorage`. El generador v3 se usa desde el 22 de noviembre de 2026. La versión del generador es independiente de la versión de la web.
- **Idioma.** Detecta el idioma del navegador. La interfaz inglesa conserva parte de los conceptos, notas y formatos en español.

## Servicios y publicación

- **Formspree.** Recibe el envío HTML de contacto con mensaje y, cuando se facilitan, nombre y correo. [prueba-contacto.html](../prueba-contacto.html) usa el mismo servicio.
- **Cloudflare Workers.** Recibe estadísticas del reto con consentimiento por partida. El cliente envía eventos con ID aleatorio, fecha y, para respuestas, tipo, acierto y tiempo aproximado. El código y la configuración del Worker quedan fuera de este repositorio.
- **Cloudflare Web Analytics.** Carga su propio script con independencia de la opción de estadísticas del reto.
- **Aviso de privacidad.** El pie incluye un desplegable en español e inglés que explica la medición web, la participación opcional de Adivina, su persistencia local y el uso de Formspree.
- **Compartir y colaborar.** WhatsApp y X abren sus interfaces para compartir. El texto de X incluye `vía @equivaleweb`. Substack abre el perfil y usa el portapapeles. Ko-fi es un enlace de colaboración.
- **Dominio y rastreo.** [CNAME](../CNAME) declara el dominio. [robots.txt](../robots.txt) remite a [sitemap.xml](../sitemap.xml). Consulta [Estado](estado.md) para conocer qué se ha verificado del despliegue.
