import { detectarBOE } from './boe.mjs';

const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
const resultado = await detectarBOE(process.argv[2] ?? hoy);
console.log(JSON.stringify(resultado, null, 2));
if (resultado.errores.length) process.exitCode = 1;
