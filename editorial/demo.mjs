import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { prepararBorradores, vistaCarrusel } from './borradores.mjs';

const { values } = parseArgs({
  options: { ficha: { type: 'string' }, html: { type: 'string' } },
});
const ejemplo = new URL('./ejemplos/red-electrica/ficha.json', import.meta.url);
const ficha = JSON.parse(await readFile(values.ficha ?? ejemplo, 'utf8'));
const borrador = prepararBorradores(ficha);

if (values.html) await writeFile(values.html, vistaCarrusel(borrador), { flag: 'wx' });
console.log(JSON.stringify(borrador, null, 2));
