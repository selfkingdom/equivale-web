const dominio = 'https://www.boe.es';
const temas = /presupuest|inversi[oó]n|recaudaci[oó]n|financiaci[oó]n|subvenci[oó]n|ayudas|cr[eé]dito extraordinario|planificaci[oó]n|desarrollo de la red/i;
const cuantia = /(?<![\d.,-])((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?)\s*(mill[oó]n(?:es)?\s+(?:de euros?|€)|M\s*€|euros?|€)(?![\p{L}\d])/giu;
const lista = valor => [valor ?? []].flat();

async function consultar(ruta, aceptar, solicitar) {
  return solicitar(dominio + ruta, {
    headers: { accept: aceptar }, redirect: 'error', signal: AbortSignal.timeout(15_000),
  });
}

function extraerCifras(xml) {
  const bloques = [...xml.matchAll(/<texto(?:\s[^>]*)?>([\s\S]*?)<\/texto>/gi)];
  if (!bloques.length) throw new Error('El documento del BOE no contiene el texto esperado.');
  const cuerpo = bloques.map(([, contenido]) => contenido).join('\n');
  const cifras = [];
  for (const [, contenido] of cuerpo.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)) {
    const fragmento = contenido.replace(/<[^>]+>/g, ' ').replace(/&(?:nbsp|#160|#xA0);/gi, ' ')
      .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    for (const [literal, numero, unidad] of fragmento.matchAll(cuantia)) {
      const factor = /^m/i.test(unidad) ? 1_000_000 : 1;
      const importe = Number(numero.replaceAll('.', '').replace(',', '.')) * factor;
      if (importe >= 100_000_000 && Number.isFinite(importe)) {
        cifras.push({ importe, literal, fragmento: fragmento.slice(0, 1000) });
      }
    }
  }
  return cifras;
}

export async function detectarBOE(fecha, solicitar = fetch) {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
      new Date(fecha).toJSON()?.slice(0, 10) !== fecha) {
    throw new Error('Indica una fecha válida en formato AAAA-MM-DD.');
  }
  const sumario = await consultar(`/datosabiertos/api/boe/sumario/${fecha.replaceAll('-', '')}`, 'application/json', solicitar);
  if (sumario.status === 404) return { fecha, candidatos: [], errores: [] };
  if (!sumario.ok) throw new Error(`Sumario del BOE: HTTP ${sumario.status}.`);
  const datos = (await sumario.json()).data?.sumario;
  if (!datos?.diario) throw new Error('El sumario del BOE no contiene diarios.');
  const documentos = new Map();
  for (const diario of lista(datos.diario)) {
    for (const seccion of lista(diario.seccion)) {
      if (!['1', '3'].includes(seccion.codigo)) continue;
      for (const departamento of lista(seccion.departamento)) {
        const items = [...lista(departamento.item), ...lista(departamento.epigrafe).flatMap(epigrafe => lista(epigrafe.item))];
        for (const documento of items) {
          if (/^BOE-A-\d{4}-\d+$/.test(documento.identificador) && temas.test(documento.titulo)) {
            documentos.set(documento.identificador, documento.titulo);
          }
        }
      }
    }
  }
  const candidatos = [];
  const errores = [];
  const entradas = [...documentos];
  for (let indice = 0; indice < entradas.length; indice += 5) {
    const lote = entradas.slice(indice, indice + 5);
    const revisados = await Promise.allSettled(lote.map(async ([id, titulo]) => {
      const xml = await consultar(`/diario_boe/xml.php?id=${id}`, 'application/xml', solicitar);
      if (!xml.ok) throw new Error(`HTTP ${xml.status}`);
      const cifras = extraerCifras(await xml.text());
      return { id, titulo, fuente: `${dominio}/buscar/doc.php?id=${id}`, cifras };
    }));
    revisados.forEach((resultado, posicion) => {
      if (resultado.status === 'rejected') {
        errores.push({ id: lote[posicion][0], motivo: resultado.reason.message });
      } else if (resultado.value.cifras.length) {
        candidatos.push(resultado.value);
      }
    });
  }
  return { fecha, candidatos, errores };
}
