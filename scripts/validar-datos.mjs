#!/usr/bin/env node
// Validador de datos de Equivale (EQ-007).
// Solo lectura: evalúa en un entorno aislado el bloque de datos de index.html y
// comprueba fuentes, unidades, años, ajuste por IPC y coherencia entre funciones.
// Sin dependencias. Requiere Node 18 o superior.
//
// Uso:  node scripts/validar-datos.mjs [--json] [--estricto]
//   --json      imprime el resultado en JSON
//   --estricto  los avisos también hacen fallar la ejecución

import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ANIO_MIN = 1990;
const ANIO_MAX = 2026;
const MAX_MEUR = 1e7; // 10 billones de euros: por encima casi seguro es un error de unidad

const esUrl = (s) => typeof s === 'string' && /^https?:\/\/\S+$/.test(s);
const esNum = (n) => typeof n === 'number' && Number.isFinite(n);
const cerca = (a, b, tol) =>
  Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-12);

// ---------------------------------------------------------------- extracción

export function extraerDatos(html) {
  const ini = html.indexOf('const SITE_URL');
  const fin = html.indexOf('const topTabs');
  if (ini < 0 || fin <= ini) {
    throw new Error(
      'No se encuentran los marcadores «const SITE_URL» y «const topTabs». ' +
        'Si el HTML se ha reorganizado, actualiza extraerDatos().'
    );
  }
  const codigo = html.slice(ini, fin);
  const sandbox = vm.createContext({});
  return vm.runInContext(
    `${codigo}\n;({CATALOGOS,HIST_LEGACY,HIST_EVENT_META,HIST_IPC_TARGET,HIST_IPC,` +
      `HISTORICO,HISTORICO_LISTADO,HIST_LIQUIDACION_CGE,cgeYears})`,
    sandbox,
    { timeout: 5000 }
  );
}

// Extrae un literal de objeto «const nombre = { ... }» respetando cadenas.
export function extraerLiteral(html, nombre) {
  const m = new RegExp(`const\\s+${nombre}\\s*=\\s*`).exec(html);
  if (!m) return undefined;
  const i = m.index + m[0].length;
  if (html[i] !== '{') return undefined;
  let prof = 0;
  let comilla = null;
  for (let j = i; j < html.length; j++) {
    const c = html[j];
    if (comilla) {
      if (c === '\\') j++;
      else if (c === comilla) comilla = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') comilla = c;
    else if (c === '{') prof++;
    else if (c === '}') {
      prof--;
      if (prof === 0) return html.slice(i, j + 1);
    }
  }
  return undefined;
}

const evaluar = (literal) => vm.runInNewContext(`(${literal})`, {}, { timeout: 2000 });

// ---------------------------------------------------------------- validación

export function validar(html, docs = {}) {
  const hallazgos = [];
  const add = (nivel, codigo, donde, mensaje) =>
    hallazgos.push({ nivel, codigo, donde, mensaje });
  const stats = { series: 0, observaciones: 0, secundarias: 0, fichas: 0 };

  let d;
  try {
    d = extraerDatos(html);
  } catch (e) {
    add('error', 'D00', 'index.html', `No se pudieron evaluar los datos: ${e.message}`);
    return resumen(hallazgos, stats);
  }
  const ipc = d.HIST_IPC;
  const objetivo = d.HIST_IPC_TARGET;

  // ---- Tabla de IPC (I)
  for (const [a, v] of Object.entries(ipc)) {
    if (!esNum(v) || v <= 0) add('error', 'I01', `HIST_IPC[${a}]`, 'IPC no numérico o no positivo.');
  }
  if (ipc[2025] !== 100) {
    add('error', 'I02', 'HIST_IPC[2025]', `La base 2025 debe valer 100 y vale ${ipc[2025]}.`);
  }
  if (!esNum(ipc[2026]) || !cerca(ipc[2026], objetivo, 1e-12)) {
    add('error', 'I03', 'HIST_IPC[2026]', 'El IPC de 2026 debe coincidir con HIST_IPC_TARGET.');
  }
  const aniosIpc = Object.keys(ipc).map(Number).sort((a, b) => a - b);
  for (let i = 1; i < aniosIpc.length; i++) {
    const a = aniosIpc[i];
    const p = aniosIpc[i - 1];
    if (a - p === 1) {
      const v = ipc[a] / ipc[p] - 1;
      if (Math.abs(v) > 0.12) {
        add('aviso', 'I04', `HIST_IPC[${a}]`, `Variación anual del ${(v * 100).toFixed(1)} %: ¿error de transcripción?`);
      }
    } else if (p >= 2001) {
      add('aviso', 'I05', `HIST_IPC[${a}]`, `Falta algún año entre ${p} y ${a}.`);
    }
  }

  // ---- Fichas del catálogo del conversor (C)
  for (const [cat, catalogo] of Object.entries(d.CATALOGOS)) {
    const todos = { ...catalogo, ...(d.HIST_LEGACY[cat] || {}) };
    for (const [clave, ref] of Object.entries(todos)) {
      stats.fichas++;
      const donde = `${cat}/${clave}`;
      const importe = ref.anual ?? ref.coste;
      if (!ref.nombre) add('error', 'C01', donde, 'Falta el nombre.');
      if (!esNum(importe) || importe <= 0) {
        add('error', 'C02', donde, 'El importe (euros) falta o no es positivo.');
      } else if (importe / 1e6 > MAX_MEUR) {
        add('error', 'C03', donde, `Importe de ${importe / 1e6} M€: ¿error de unidad?`);
      }
      const anios = String(ref.anio).match(/\d{4}/g);
      if (!anios) add('error', 'C04', donde, `El año «${ref.anio}» no contiene un año de cuatro cifras.`);
      else {
        const a = Number(anios.at(-1));
        if (a < ANIO_MIN || a > ANIO_MAX) add('error', 'C05', donde, `Año fuera de rango: ${a}.`);
      }
      if (!esUrl(ref.fuente)) add('error', 'C06', donde, 'La fuente falta o no es una URL http(s).');
      if (!ref.tipo) add('error', 'C07', donde, 'Falta el tipo de dato.');
      if (!ref.nota) add('aviso', 'C08', donde, 'Falta la nota metodológica.');
    }
  }

  // ---- Eventos: catálogo del conversor frente a metadatos del histórico (E)
  // El conversor guarda importes redondeados (p. ej. 19.610.000.000 frente a
  // 19.610.378.739,23 en el histórico). Se tolera hasta un 0,1 % de diferencia.
  const TOL_REDONDEO = 1e-3;
  const clavesEv = Object.keys(d.CATALOGOS.eventos);
  const clavesMeta = Object.keys(d.HIST_EVENT_META);
  for (const k of clavesEv) {
    if (!clavesMeta.includes(k)) add('error', 'E01', `eventos/${k}`, 'Evento sin metadatos en HIST_EVENT_META.');
  }
  for (const k of clavesMeta) {
    if (!clavesEv.includes(k)) add('error', 'E02', `eventos/${k}`, 'Metadatos sin evento en el catálogo.');
  }
  for (const [k, m] of Object.entries(d.HIST_EVENT_META)) {
    const donde = `eventos/${k}`;
    if (!esNum(ipc[m.anioIPC])) add('error', 'E03', donde, `El año de IPC ${m.anioIPC} no está en HIST_IPC.`);
    if (!esNum(m.costeOriginal) || m.costeOriginal <= 0 || !esNum(m.coste) || m.coste <= 0) {
      add('error', 'E04', donde, 'costeOriginal y coste deben ser positivos.');
      continue;
    }
    const ev = d.CATALOGOS.eventos[k];
    if (ev && esNum(ev.coste) && !cerca(ev.coste, m.coste, TOL_REDONDEO)) {
      add('error', 'E05', donde, 'El coste del conversor y el del histórico difieren más del 0,1 %.');
    }
    if (esNum(ipc[m.anioIPC])) {
      const esperado = m.costeOriginal * (objetivo / ipc[m.anioIPC]);
      if (!cerca(m.coste, esperado, TOL_REDONDEO)) {
        add('aviso', 'E06', donde, 'El coste no coincide con costeOriginal ajustado por IPC (tolerancia 0,1 %).');
      }
    }
  }

  // ---- Series del histórico (S)
  const revisarSerie = (donde, serie, esEvento) => {
    stats.series++;
    if (!serie.nombre) add('error', 'S00', donde, 'La serie no tiene nombre.');
    const puntos = serie.puntos || [];
    if (!puntos.length) add('error', 'S00', donde, 'La serie no tiene observaciones.');
    const vistos = new Set();
    for (const p of puntos) {
      stats.observaciones++;
      if (p.fuenteSecundaria) stats.secundarias++;
      const a = String(p.anio);
      const dp = `${donde}@${a}`;
      if (!/^\d{4}$/.test(a)) add('error', 'S01', dp, 'El año no tiene cuatro cifras.');
      else if (Number(a) < ANIO_MIN || Number(a) > ANIO_MAX) add('error', 'S02', dp, 'Año fuera de rango.');
      if (vistos.has(a)) add('error', 'S03', dp, 'Año duplicado en la serie.');
      vistos.add(a);
      if (!esNum(p.nominal) || p.nominal <= 0) add('error', 'S04', dp, 'El importe nominal (M€) falta o no es positivo.');
      else if (p.nominal > MAX_MEUR) add('error', 'S05', dp, `Nominal de ${p.nominal} M€: ¿error de unidad?`);
      const ipcA = ipc[a];
      if (!esNum(ipcA)) add('error', 'S06', dp, 'No hay IPC para este año.');
      else if (!esEvento && esNum(p.nominal) && !cerca(p.valor, p.nominal * objetivo / ipcA, 1e-9)) {
        add('error', 'S07', dp, 'El importe ajustado no coincide con nominal × IPC objetivo / IPC del año.');
      }
      if (!esNum(p.valor) || p.valor <= 0) add('error', 'S08', dp, 'El importe ajustado falta o no es positivo.');
      if (p.ajustado !== (a !== '2026')) add('error', 'S09', dp, 'El indicador «ajustado» no concuerda con el año.');
      if (!esUrl(p.fuente)) add('error', 'S10', dp, 'La fuente falta o no es una URL http(s).');
      if (!p.tipo) add('error', 'S11', dp, 'Falta el tipo de dato.');
      if (!p.nota) add('aviso', 'S12', dp, 'Falta la nota metodológica.');
    }
    const orden = puntos
      .filter((p) => esNum(p.nominal) && p.nominal > 0)
      .sort((x, y) => Number(x.anio) - Number(y.anio));
    for (let i = 1; i < orden.length; i++) {
      if (Number(orden[i].anio) - Number(orden[i - 1].anio) !== 1) continue;
      const r = Math.max(orden[i].nominal, orden[i - 1].nominal) / Math.min(orden[i].nominal, orden[i - 1].nominal);
      if (r >= 5) {
        add('aviso', 'S13', `${donde}@${orden[i].anio}`, `Salto de ×${r.toFixed(1)} respecto al año anterior: revisa unidades o perímetro.`);
      }
    }
  };
  for (const [grupo, g] of Object.entries(d.HISTORICO)) {
    for (const [clave, serie] of Object.entries(g.series)) revisarSerie(`${grupo}/${clave}`, serie, grupo === 'eventos');
  }
  for (const [clave, serie] of Object.entries(d.HISTORICO_LISTADO.publico.series)) {
    revisarSerie(`listado/publico/${clave}`, serie, false);
  }

  // ---- Conversor frente a histórico: la ficha debe figurar como observación (H)
  for (const [cat, catalogo] of Object.entries(d.CATALOGOS)) {
    if (cat === 'eventos') continue;
    for (const [clave, ref] of Object.entries(catalogo)) {
      const serie = d.HISTORICO[cat]?.series?.[clave];
      if (!serie) {
        add('error', 'H01', `${cat}/${clave}`, 'La ficha del conversor no aparece en el histórico.');
        continue;
      }
      const anio = String(String(ref.anio).match(/\d{4}/g)?.at(-1));
      const punto = serie.puntos.find((p) => String(p.anio) === anio);
      const nominal = (ref.anual ?? ref.coste) / 1e6;
      if (!punto) add('aviso', 'H02', `${cat}/${clave}`, `El histórico no tiene observación de ${anio} para esta ficha.`);
      else if (!cerca(punto.nominal, nominal, 1e-9)) {
        add('error', 'H03', `${cat}/${clave}@${anio}`, 'El importe del conversor y el del histórico difieren.');
      }
    }
  }

  // ---- Liquidación del Estado (CGE) (G)
  const cges = Object.entries(d.HIST_LIQUIDACION_CGE);
  for (const [anio, fila] of cges) {
    const donde = `cge/${anio}`;
    if (!Number.isInteger(fila.pagina) || fila.pagina <= 0) add('error', 'G01', donde, 'Página del PDF no válida.');
    const par = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => esNum(x) && x > 0);
    if (!par(fila.total)) add('error', 'G02', donde, 'El total debe ser [crédito inicial, obligaciones] positivos.');
    if (!par(fila.pasivos)) add('error', 'G03', donde, 'Los pasivos deben ser [inicial, obligaciones] positivos.');
    if (par(fila.total) && par(fila.pasivos)) {
      const neto = fila.total.map((t, i) => t - fila.pasivos[i]);
      if (neto.some((n) => n <= 0)) add('error', 'G04', donde, 'El total sin pasivos (capítulos 1–8) no es positivo.');
      for (const [pol, v] of Object.entries(fila.politicas)) {
        if (!par(v)) add('error', 'G05', `${donde}/${pol}`, 'La política debe ser [inicial, obligaciones] positivos.');
        else if (v.some((x, i) => x > neto[i])) add('error', 'G06', `${donde}/${pol}`, 'La política supera el total (capítulos 1–8).');
      }
      const suma = Object.values(fila.politicas).filter(par);
      for (let i = 0; i < 2; i++) {
        if (suma.reduce((s, v) => s + v[i], 0) > neto[i]) {
          add('aviso', 'G07', donde, `La suma de políticas supera el total (${i === 0 ? 'crédito inicial' : 'obligaciones'}): ¿solapamiento? (ver EQ-001).`);
        }
      }
    }
  }
  const sinHueco = cges.map(([a]) => Number(a)).sort((a, b) => a - b);
  for (let i = 1; i < sinHueco.length; i++) {
    if (sinHueco[i] - sinHueco[i - 1] !== 1) add('aviso', 'G08', 'cge', `Hueco entre ${sinHueco[i - 1]} y ${sinHueco[i]}.`);
  }
  // Cada cifra ejecutada debe llegar al histórico (pge_<política>) con el mismo importe.
  for (const fila of d.cgeYears) {
    for (const [pol, [, euros]] of Object.entries(fila.cifras)) {
      const serie = d.HISTORICO_LISTADO.publico.series[`pge_${pol}`];
      const punto = serie?.puntos.find((p) => String(p.anio) === String(fila.anio));
      if (!punto) add('error', 'G09', `cge/${fila.anio}/${pol}`, 'La cifra ejecutada no llega al histórico.');
      else if (!cerca(punto.nominal, euros / 1e6, 1e-9)) add('error', 'G10', `cge/${fila.anio}/${pol}`, 'El importe en el histórico difiere del de la liquidación.');
    }
  }

  // ---- Coherencia con el reto Adivina y el Comparador (Q)
  try {
    const verificados = evaluar(extraerLiteral(html, 'verifiedTax'));
    for (const [clave, valores] of Object.entries(verificados)) {
      const serie = d.HISTORICO.impuestos.series[clave];
      if (!serie) {
        add('error', 'Q01', `adivina/${clave}`, 'verifiedTax contiene una clave que no existe en el histórico de impuestos.');
        continue;
      }
      valores.forEach((v, i) => {
        const anio = String(2023 + i);
        const punto = serie.puntos.find((p) => String(p.anio) === anio);
        if (!punto) add('error', 'Q02', `adivina/${clave}@${anio}`, 'El histórico no tiene esta observación.');
        else if (punto.nominal !== v) add('error', 'Q03', `adivina/${clave}@${anio}`, `El reto usa ${v} y el histórico ${punto.nominal}.`);
      });
    }
    const nombres = evaluar(extraerLiteral(html, 'names'));
    for (const clave of Object.keys(nombres)) {
      if (!verificados[clave] && !d.HISTORICO.publico.series[clave]) {
        add('aviso', 'Q04', `adivina/${clave}`, 'Hay un nombre sin datos: el reto lo descartará en silencio.');
      }
    }
    const bienes = evaluar(extraerLiteral(html, 'goodsNames'));
    for (const clave of Object.keys(bienes)) {
      const p = d.HISTORICO.bienes.series[clave]?.puntos?.[0];
      if (!p || !esNum(p.valor) || p.valor <= 0) add('error', 'Q05', `adivina/bienes/${clave}`, 'El bien no tiene una observación válida en el histórico.');
    }
  } catch (e) {
    add('error', 'Q00', 'adivina', `No se pudieron leer los datos del reto: ${e.message}`);
  }
  for (const m of html.matchAll(/setupSide\('(base|reference)','(\w+)','(\w+)','(\d{4})'\)/g)) {
    const [, lado, grupo, clave, anio] = m;
    const p = d.HISTORICO[grupo]?.series?.[clave]?.puntos?.find((x) => String(x.anio) === anio);
    if (!p || !esNum(p.nominal) || p.nominal <= 0) {
      add('error', 'Q06', `comparador/${lado}`, `El ejemplo inicial ${grupo}/${clave} ${anio} no existe en el histórico.`);
    }
  }

  // ---- Versión y documentación (M)
  const version = /<meta name="equivale-version" content="([^"]+)"/.exec(html)?.[1];
  if (!version) add('error', 'M01', 'index.html', 'Falta la metaetiqueta equivale-version.');
  if (version && docs.changelog) {
    const ultima = /^##\s+(\d+\.\d+\.\d+)/m.exec(docs.changelog)?.[1];
    if (ultima !== version) add('error', 'M02', 'CHANGELOG.md', `La última versión del historial es ${ultima} y el HTML declara ${version}.`);
  }
  if (version && docs.estado) {
    const enEstado = /declara\s+`(\d+\.\d+\.\d+)`/.exec(docs.estado)?.[1];
    if (enEstado && enEstado !== version) add('aviso', 'M03', 'docs/estado.md', `El estado dice ${enEstado} y el HTML declara ${version}: actualiza el estado.`);
  }

  return resumen(hallazgos, stats);
}

function resumen(hallazgos, stats) {
  const errores = hallazgos.filter((h) => h.nivel === 'error');
  const avisos = hallazgos.filter((h) => h.nivel === 'aviso');
  return { errores, avisos, hallazgos, stats };
}

// ---------------------------------------------------------------- línea de órdenes

function leer(ruta) {
  return existsSync(ruta) ? readFileSync(ruta, 'utf8') : undefined;
}

function principal() {
  const args = process.argv.slice(2);
  const raiz = new URL('../', import.meta.url);
  const html = readFileSync(fileURLToPath(new URL('index.html', raiz)), 'utf8');
  const docs = {
    changelog: leer(fileURLToPath(new URL('CHANGELOG.md', raiz))),
    estado: leer(fileURLToPath(new URL('docs/estado.md', raiz))),
  };
  const r = validar(html, docs);
  if (args.includes('--json')) {
    console.log(JSON.stringify(r, null, 2));
  } else {
    console.log('Equivale · validación de datos (EQ-007)');
    const { series, observaciones, secundarias, fichas } = r.stats;
    console.log(`Series: ${series} · observaciones: ${observaciones} (${secundarias} con fuente secundaria) · fichas del conversor: ${fichas}`);
    for (const h of [...r.errores, ...r.avisos]) {
      console.log(`${h.nivel === 'error' ? 'ERROR' : 'AVISO'} ${h.codigo} ${h.donde} — ${h.mensaje}`);
    }
    console.log(`Resultado: ${r.errores.length} errores, ${r.avisos.length} avisos.`);
  }
  const falla = r.errores.length > 0 || (args.includes('--estricto') && r.avisos.length > 0);
  process.exit(falla ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
