// Pruebas del validador: comprueban que detecta errores reales (mutaciones del HTML).
// Ejecución: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validar } from './validar-datos.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const codigos = (h) => h.errores.map((e) => e.codigo);

function mutar(desde, hasta) {
  assert.ok(html.includes(desde), `La cadena de prueba ya no existe en index.html: ${desde}`);
  return html.replace(desde, hasta);
}

test('el HTML actual no tiene errores', () => {
  assert.equal(validar(html).errores.length, 0);
});

test('detecta un importe con error de unidad en una ficha', () => {
  const r = validar(mutar('talgo:{ nombre:\'trenes Talgo Avril\', selector:\'Tren Talgo Avril\', coste:22_500_000', 'talgo:{ nombre:\'trenes Talgo Avril\', selector:\'Tren Talgo Avril\', coste:22_500_000_000_000_000'));
  assert.ok(codigos(r).includes('C03') || codigos(r).includes('H03'));
});

test('detecta una ficha sin fuente', () => {
  const r = validar(mutar("fuente:'https://www.apple.com/es/newsroom/2025/09/apple-introduces-iphone-17/'", "fuente:''"));
  assert.ok(codigos(r).includes('C06'));
});

test('detecta un IPC alterado (la base 2025 debe valer 100)', () => {
  const r = validar(mutar('2025:100,', '2025:101,'));
  assert.ok(codigos(r).includes('I02'));
});

test('detecta que el reto Adivina usa una cifra distinta del histórico', () => {
  const r = validar(mutar("'iva':[83909,", "'iva':[83900,"));
  assert.ok(codigos(r).includes('Q03'));
});

test('detecta un documento de versión desfasado', () => {
  const r = validar(html, { changelog: '# Historial\n\n## 5.18.0 · 3 de diciembre de 2026\n' });
  assert.ok(codigos(r).includes('M02'));
});

test('detecta un año de IPC inexistente en un evento', () => {
  const r = validar(mutar('"anioIPC": 2024', '"anioIPC": 1950'));
  assert.ok(codigos(r).includes('E03'));
});
