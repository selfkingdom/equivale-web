import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { prepararBorradores } from './borradores.mjs';
import { conectarBuffer, comprobarPost } from './buffer.mjs';
import { conectarEntregas } from './entregas.mjs';
import { generarTarjeta, prepararTarjeta } from './tarjeta.mjs';

const raiz = fileURLToPath(new URL('.', import.meta.url));
const configuracion = {
  x: 'BUFFER_X_CHANNEL_ID',
  instagram: 'BUFFER_IG_CHANNEL_ID'
};
const formatoMadrid = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short' });
const salida = process.env.RUNNER_TEMP ?? tmpdir();
const identificador = /^[a-z0-9][a-z0-9-]{0,80}$/;
const franja = /^\d{4}-\d{2}-\d{2}-(mediodia|tarde)$/;
const direccion = /(?:https?:\/\/|www\.|(?:^|\s)[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?=\s|\/|$))/iu;
const archivoMaximo = 8_000_000;

const leerJson = async ruta => JSON.parse((await readFile(ruta, 'utf8')).replace(/^\uFEFF/, ''));
const rutaEntrada = (id, modo) => `${modo === 'borrador' ? 'pruebas' : 'entradas'}/${id}.json`;
const fechaMadrid = fecha => formatoMadrid.format(fecha);

function validar(entrega) {
  const { id, modo, ficha, x, instagram } = entrega;
  if (typeof id !== 'string' || !identificador.test(id) ||
      !['borrador', 'programar'].includes(modo) || (!x && !instagram)) {
    throw new Error('La entrega necesita id, modo y al menos un canal.');
  }
  const borrador = prepararBorradores(ficha);
  if (x && (typeof x.texto !== 'string' || !x.texto.trim() || [...x.texto].length > 280 ||
      direccion.test(x.texto) || !Number.isInteger(x.referencia) || !ficha.comparaciones[x.referencia])) {
    throw new Error('X requiere texto sin URL, hasta 280 caracteres y una referencia de la ficha.');
  }
  if (instagram && (typeof instagram.texto !== 'string' || !instagram.texto.trim() ||
      instagram.texto.length > 2200 || !Array.isArray(instagram.fondos) ||
      instagram.fondos.length !== borrador.instagram.length ||
      typeof instagram.ilustracionesGeneradas !== 'boolean')) {
    throw new Error('Instagram requiere un pie válido, un fondo por lámina y el indicador de IA.');
  }
  if (instagram) {
    const menciones = instagram.texto.match(/(?:^|[\s(])@[a-z\d_.]+/giu) ?? [];
    const hashtags = instagram.texto.match(/(?:^|[\s(])#[\p{L}\p{M}\p{N}_]+/gu) ?? [];
    if (menciones.length > 5 || hashtags.length > 5) {
      throw new Error('El pie de Instagram admite hasta cinco menciones y cinco hashtags editoriales.');
    }
  }
  if (modo === 'programar') {
    if (!franja.test(id)) throw new Error('Usa un id con la fecha de Madrid y la franja mediodia o tarde.');
    for (const pieza of [x, instagram].filter(Boolean)) {
      const fecha = new Date(pieza.hora);
      if (!/T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(pieza.hora ?? '') ||
          !Number.isFinite(fecha.getTime()) || fechaMadrid(fecha) !== id.slice(0, 10)) {
        throw new Error('Cada canal necesita una fecha completa con zona horaria en el día de la entrega.');
      }
    }
  }
  return borrador;
}

async function leerEntrega(ruta, incluirFondos) {
  const entrega = await leerJson(ruta);
  validar(entrega);
  if (entrega.instagram && incluirFondos) {
    const carpeta = dirname(ruta);
    entrega.instagram.fondos = await Promise.all(entrega.instagram.fondos.map(async nombre => {
      if (!/^[\w-]+\.(?:png|jpe?g)$/i.test(nombre)) throw new Error('Usa nombres de fondo sin rutas en la entrega.');
      const archivo = join(carpeta, nombre);
      if ((await stat(archivo)).size > archivoMaximo) throw new Error('Un fondo supera 8 MB.');
      return { nombre, base64: (await readFile(archivo)).toString('base64') };
    }));
    if (JSON.stringify(entrega).length > 45_000_000) throw new Error('La entrega completa supera 45 MB.');
  }
  return entrega;
}

async function renderizar(entrega, canal, carpeta) {
  const borrador = validar(entrega);
  if (canal === 'x') {
    const datos = prepararTarjeta(entrega.ficha, borrador, entrega.x.referencia);
    const bytes = generarTarjeta(datos);
    await writeFile(join(carpeta, 'equivale-x.png'), bytes, { flag: 'wx' });
    await writeFile(join(carpeta, 'tarjeta.json'), JSON.stringify(datos, null, 2), { flag: 'wx' });
    return [{ nombre: 'equivale-x.png', bytes, ancho: 1200, alto: 630, tipo: 'image/png' }];
  }

  const ficha = join(carpeta, 'ficha.json');
  await writeFile(ficha, JSON.stringify(entrega.ficha), { flag: 'wx' });
  const fondos = await Promise.all(entrega.instagram.fondos.map(async ({ nombre, base64 }, indice) => {
    if (!/^[\w-]+\.(?:png|jpe?g)$/i.test(nombre) || typeof base64 !== 'string') {
      throw new Error('Fondo inválido en la entrega.');
    }
    const ruta = join(carpeta, `fondo-${indice}-${nombre}`);
    const bytes = Buffer.from(base64, 'base64');
    if (!bytes.length || bytes.length > archivoMaximo) throw new Error('Un fondo está vacío o supera 8 MB.');
    await writeFile(ruta, bytes, { flag: 'wx' });
    return ruta;
  }));
  const destino = join(carpeta, 'instagram');
  await mkdir(destino);
  const lote = join(carpeta, 'fondos.json');
  await writeFile(lote, JSON.stringify(fondos), { flag: 'wx' });
  execFileSync('pwsh', [
    '-NoProfile', '-NonInteractive', '-File', join(raiz, 'exportar-carrusel.ps1'),
    '-Destino', destino, '-Ficha', ficha, '-ListaFondos', lote,
    ...(entrega.instagram.ilustracionesGeneradas ? ['-IlustracionesGeneradas'] : [])
  ], { timeout: 45_000, stdio: 'pipe' });
  const laminas = (await readdir(destino)).sort();
  if (laminas.length !== fondos.length) throw new Error('El carrusel no tiene el número de láminas esperado.');
  return Promise.all(laminas.map(async nombre => ({
    nombre, bytes: await readFile(join(destino, nombre)), ancho: 1080, alto: 1350, tipo: 'image/jpeg'
  })));
}

export async function procesarCanal(entrega, canal, deposito, buffer, opciones) {
  const pieza = entrega[canal];
  const canalId = process.env[configuracion[canal]];
  if (!canalId) throw new Error(`Falta ${configuracion[canal]}.`);
  const recibo = `recibos/${entrega.modo}/${entrega.id}/${canal}.json`;
  const hash = createHash('sha256').update(JSON.stringify({ ficha: entrega.ficha, pieza })).digest('hex');
  const carpeta = await mkdtemp(join(salida, 'equivale-'));
  let anterior = await deposito.leer(recibo);
  if (anterior && (anterior.hash !== hash || !anterior.postId || anterior.canalId !== canalId)) {
    throw new Error('Entrega modificada o mutación anterior sin confirmar. Revisa Buffer antes de repetir.');
  }
  if (!anterior) {
    const archivos = await renderizar(entrega, canal, carpeta);
    const ids = [];
    for (const archivo of archivos) ids.push(await buffer.subir(archivo));
    anterior = { hash, ids, canalId };
    // Resérvalo antes de la mutación. Un timeout en createPost nunca dispara un segundo post.
    await deposito.guardar(recibo, anterior, true);
    anterior.postId = await buffer.crearBorrador({
      channelId: canalId, text: pieza.texto, assets: ids.map(id => ({ image: { id } })),
      ...(canal === 'instagram' ? {
        metadata: { instagram: { type: 'post', isAiGenerated: pieza.ilustracionesGeneradas, shouldShareToFeed: true } }
      } : {})
    });
    await deposito.guardar(recibo, anterior);
  }

  const { postId, ids } = anterior;
  const verificar = (post, estado, hora) => comprobarPost(post, canalId, pieza.texto, ids, estado, hora);
  let post = await buffer.leer(postId);
  if (entrega.modo === 'programar' && opciones.activado && ['scheduled', 'sent'].includes(post.status)) {
    verificar(post, post.status, post.status === 'scheduled' ? pieza.hora : undefined);
  } else {
    verificar(post, 'draft');
    if (entrega.modo === 'programar' && opciones.activado) {
      if (Date.parse(pieza.hora) - Date.now() < 15 * 60_000) {
        throw new Error('El horario queda demasiado cerca o pasó. La pieza sigue en borrador.');
      }
      try {
        await buffer.programar(postId, pieza.hora);
        post = await buffer.leer(postId);
        verificar(post, 'scheduled', pieza.hora);
      } catch {
        try {
          await buffer.devolverABorrador(postId);
          verificar(await buffer.leer(postId), 'draft');
        } catch {
          throw new Error('No se pudo confirmar la programación ni el regreso a borrador. Revisa la cola.');
        }
        throw new Error('No se pudo verificar la programación. Buffer confirmó que volvió a borrador.');
      }
    }
  }
  await deposito.guardar(recibo, { ...anterior, estado: post.status, hora: post.dueAt });
  console.log(`Equivale · ${canal} · ${post.status} · ${ids.length} adjunto(s) verificado(s)`);
}

async function ejecutar() {
  const { positionals: [accion], values } = parseArgs({
    allowPositionals: true, options: {
      entrega: { type: 'string' }, destino: { type: 'string' }, prueba: { type: 'string' }
    }
  });
  if (['entregar', 'validar'].includes(accion) && values.entrega) {
    const entrega = await leerEntrega(resolve(values.entrega), true);
    if (accion === 'entregar') {
      await conectarEntregas().guardar(rutaEntrada(entrega.id, entrega.modo), entrega, true);
      console.log('Entrega guardada en el depósito privado.');
      return;
    }
    const carpeta = values.destino ?? await mkdtemp(join(salida, 'equivale-validacion-'));
    await mkdir(carpeta, { recursive: true });
    for (const canal of Object.keys(configuracion)) {
      if (entrega[canal]) await renderizar(entrega, canal, carpeta);
    }
    console.log(`Material generado en ${carpeta}`);
    return;
  }
  const configurarBuffer = async () => {
    const buffer = conectarBuffer(process.env.BUFFER_API_KEY, process.env.BUFFER_ORG_ID);
    await buffer.verificarCanales(Object.values(configuracion).map(variable => process.env[variable]));
    return buffer;
  };
  if (accion === 'comprobar') {
    await conectarEntregas().listar('pruebas/');
    console.log('Acceso al depósito privado de R2 comprobado.');
    await configurarBuffer();
    console.log('Acceso a Buffer y a ambos canales comprobado.');
    return;
  }
  if (accion !== 'procesar' || (values.prueba && !identificador.test(values.prueba))) {
    throw new Error('Usa validar/entregar --entrega archivo.json o procesar [--prueba id].');
  }
  const deposito = conectarEntregas();
  const entradas = values.prueba ? [rutaEntrada(values.prueba, 'borrador')] :
    await deposito.listar(`entradas/${fechaMadrid(new Date())}-`);
  if (!entradas.length) return console.log('Sin entregas para esta revisión.');
  const buffer = await configurarBuffer();
  const problemas = [];
  for (const clave of entradas) {
    const entrega = await deposito.leer(clave);
    if (!entrega || entrega.id !== basename(clave, '.json') ||
        entrega.modo !== (values.prueba ? 'borrador' : 'programar')) {
      throw new Error('El identificador y el modo de la entrega deben coincidir con su ruta.');
    }
    validar(entrega);
    for (const canal of Object.keys(configuracion)) {
      if (!entrega[canal]) continue;
      try {
        await procesarCanal(entrega, canal, deposito, buffer, { activado: process.env.EQUIVALE_PROGRAMAR === 'true' });
      } catch (error) {
        problemas.push(`${canal}: ${error.message}`);
      }
    }
  }
  if (problemas.length) throw new Error(problemas.join('\n'));
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? '')) {
  ejecutar().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
