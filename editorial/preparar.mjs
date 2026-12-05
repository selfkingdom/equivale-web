import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { runInNewContext } from 'node:vm';
import { prepararBorradores, vistaCarrusel } from './borradores.mjs';

const { values } = parseArgs({
  options: { noticia: { type: 'string' }, destino: { type: 'string' }, referencias: { type: 'boolean' } },
});
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const inicio = html.indexOf('const PARTIDAS =');
const fin = html.indexOf('const HIST_LEGACY =', inicio);
if (inicio < 0 || fin < 0) throw new Error('No se encuentra el catálogo del conversor.');
const catalogo = runInNewContext(html.slice(inicio, fin) + '\nCATALOGOS', {}, { timeout: 1000 });
const referencias = new Map();
for (const [grupo, datos] of Object.entries(catalogo)) {
  for (const [id, ref] of Object.entries(datos)) {
    const clave = `${grupo}:${id}`;
    if (ref.fuente) referencias.set(clave, {
      nombre: clave === 'edificios:bernabeu' ? 'la inversión en la reforma del Bernabéu' : ref.nombre,
      ...(clave === 'edificios:bernabeu' ? { nombreX: 'la reforma del Bernabéu' } : {}),
      coste: ref.anual ?? ref.coste,
      unidad: ref.anual ? 'anual' : 'veces',
      fuente: `${ref.tipo} (${ref.anio}). ${ref.nota ?? ''} ${ref.fuente}`.trim(),
    });
  }
}
referencias.set('publico:becas', {
  nombre: 'becas y ayudas del Ministerio de Educación (2025)',
  nombreX: 'becas de Educación (2025)',
  coste: 2_593_351_584.04,
  unidad: 'anual',
  fuente: 'IGAE, cierre provisional de 2025, programa 323M del servicio 1808. Obligaciones reconocidas netas: 2.593.351.584,04 €. https://www.igae.pap.hacienda.gob.es/sitios/igae/es-ES/Contabilidad/ContabilidadPublica/CPE/EjecucionPresupuestaria/Documents/MENSUAL%2012-25.pdf#page=582',
});
referencias.set('pge:ejecucion-estado-2025', {
  nombre: 'del gasto no financiero ejecutado por el Estado en 2025',
  coste: 263_369_367_000,
  unidad: 'porcentaje',
  fuente: 'IGAE, ejecución del presupuesto de la Administración General del Estado, diciembre de 2025, p. 9. Obligaciones reconocidas netas por operaciones no financieras del año completo, dato provisional: 263.369.367 miles de euros. https://www.igae.pap.hacienda.gob.es/sitios/igae/es-ES/Contabilidad/ContabilidadPublica/CPE/EjecucionPresupuestaria/Documents/MENSUAL%2012-25.pdf#page=9',
});

if (values.referencias) {
  console.log(JSON.stringify(Object.fromEntries(referencias), null, 2));
} else {
  if (!values.noticia || !values.destino) throw new Error('Indica --noticia y --destino, o usa --referencias.');
  const noticia = JSON.parse(await readFile(values.noticia, 'utf8'));
  const { titulo, contexto, fuente, importe, moneda = 'EUR', cambio, ids } = noticia;
  if (!Number.isFinite(importe) || importe <= 0) throw new Error('Indica el importe positivo en la moneda original.');
  if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id => !referencias.has(id))) {
    throw new Error('La noticia necesita identificadores distintos del catálogo editorial.');
  }
  if (moneda !== 'EUR' && (moneda !== 'USD' || !Number.isFinite(cambio?.porEuro) || cambio.porEuro <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(cambio.fecha ?? '') ||
      !/^https:\/\/(?:www\.|data\.|data-api\.)?ecb\.europa\.eu\//.test(cambio.fuente ?? ''))) {
    throw new Error('Para USD indica el tipo de cambio del BCE en USD por euro, la fecha y la fuente.');
  }
  const ficha = {
    titulo, contexto, fuente,
    importe: moneda === 'EUR' ? importe : importe / cambio.porEuro,
    enlace: 'https://equivale.net/',
    comparaciones: ids.map(id => referencias.get(id)),
  };
  if (moneda === 'USD') {
    const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 12 });
    ficha.aproximado = true;
    ficha.nota = `Importe original: ${numero.format(importe)} USD. Conversión al tipo de referencia del BCE del ${cambio.fecha}: ${numero.format(cambio.porEuro)} USD por euro. ${cambio.fuente}`;
  }
  const borrador = prepararBorradores(ficha);
  await mkdir(values.destino);
  for (const [archivo, contenido] of [
    ['ficha.json', JSON.stringify(ficha, null, 2)],
    ['x.txt', borrador.x],
    ['instagram.txt', borrador.pieInstagram],
    ['carrusel.html', vistaCarrusel(borrador)],
  ]) {
    await writeFile(join(values.destino, archivo), contenido + '\n', { flag: 'wx' });
  }
}
