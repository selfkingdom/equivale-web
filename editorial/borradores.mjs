const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const decimal = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function cifraComparada(importe, referencia) {
  const { nombre, coste, unidad, fuente } = referencia;
  if (!nombre?.trim() || !fuente?.trim() || !Number.isFinite(coste) || coste <= 0 ||
      !['anual', 'veces', 'porcentaje'].includes(unidad)) {
    throw new Error('Cada referencia necesita nombre, fuente, coste positivo y una unidad admitida.');
  }
  const resultado = importe / (unidad === 'anual' ? coste / 365 : coste);
  if (!Number.isFinite(resultado) || resultado <= 0) {
    throw new Error('El resultado queda fuera del rango de cálculo.');
  }
  if (unidad === 'porcentaje') {
    const porcentaje = resultado * 100;
    return { cifra: porcentaje < 0.005 ? '<0,01 %' : `${numero.format(porcentaje)} %`, nombre };
  }
  if (unidad === 'veces') return { cifra: `${decimal.format(resultado)} veces`, nombre };
  const minutos = Math.round(resultado * 1440);
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  const resto = minutos % 60;
  const cifra = dias >= 365 || minutos < 1
    ? `${decimal.format(resultado)} días`
    : [dias && `${dias} ${dias === 1 ? 'día' : 'días'}`, horas && `${horas} h`, resto && `${resto} min`]
      .filter(Boolean).join(', ').replace(/, ([^,]+)$/, ' y $1');
  return { cifra, nombre, anual: true };
}

export function prepararBorradores(ficha) {
  const { titulo, importe, contexto, fuente, comparaciones, enlace, aproximado, nota } = ficha;
  if (!Number.isFinite(importe) || importe <= 0 ||
      ![titulo, contexto, fuente, enlace].every(valor => typeof valor === 'string' && valor.trim()) ||
      !Array.isArray(comparaciones) || comparaciones.length < 3 || comparaciones.length > 4) {
    throw new Error('La ficha necesita título, importe positivo, contexto, fuente, enlace y 3 o 4 comparaciones.');
  }
  const importeFormateado = importe >= 1_000_000
    ? `${numero.format(importe / 1_000_000)} M€` : `${numero.format(importe)} €`;
  const importeTexto = aproximado ? `≈${importeFormateado}` : importeFormateado;
  const equivalencias = comparaciones.map(referencia => cifraComparada(importe, referencia));
  const resumen = equivalencias.map(({ cifra, nombre, anual }) => `• ${cifra}${anual ? ' de' : ''} ${nombre}`);
  const resumenX = equivalencias.map(({ cifra, nombre, anual }, indice) =>
    `• ${cifra}${anual ? ' de' : ''} ${comparaciones[indice].nombreX ?? nombre}`,
  );
  const entrada = `${contexto} ${importeTexto} de ${titulo}. ¿A qué equivale?`;
  const x = [entrada, ...resumenX, enlace].join('\n');
  return {
    estado: 'borrador',
    x,
    equivalencias,
    instagram: [
      { cifra: importeTexto, texto: `${titulo[0].toUpperCase()}${titulo.slice(1)}. ¿A qué equivale?`, pie: contexto },
      ...equivalencias.map(({ cifra, nombre, anual }) => ({
        cifra, texto: anual ? `de ${nombre}` : nombre, pie: `Equivalencia de ${importeTexto}`,
      })),
    ],
    pieInstagram: [
      entrada,
      ...resumen, '',
      'Comparaciones de magnitud. Prueba el conversor en Equivale desde el enlace de la bio.',
      '', 'Fuentes y método', fuente, ...(nota ? [nota] : []),
      ...comparaciones.map(({ nombre, fuente }) => `• ${nombre}: ${fuente}`),
    ].join('\n'),
  };
}

export function vistaCarrusel(borrador) {
  const escapar = valor => valor.replace(/[&<>]/g, caracter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
  })[caracter]);
  const laminas = borrador.instagram.map(({ cifra, texto, pie }) =>
    `<section><p>${escapar(pie)}</p><h2>${escapar(cifra)}</h2><p>${escapar(texto)}</p><footer>equivale.</footer></section>`,
  ).join('\n');
  return `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Borrador de carrusel · Equivale</title>
<style>
body{background:#eff4ef;color:#173c30;font:1rem system-ui;margin:2rem}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}
section{aspect-ratio:4/5;box-sizing:border-box;display:flex;flex-direction:column;padding:1.5rem;
background:#174a3d;color:white;overflow-wrap:anywhere}
h2{font-size:2.25rem;margin:.4em 0 0} p{white-space:pre-line} footer{margin-top:auto;font-weight:bold}
</style>
<h1>Borrador de carrusel</h1><main>${laminas}</main></html>`;
}
