import { createCanvas } from '@napi-rs/canvas';
import dibujarTarjetaEquivale from '../tarjeta.js';

const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const decimal = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function prepararTarjeta(ficha, borrador, indice) {
  const comparacion = ficha.comparaciones[indice];
  if (!comparacion) throw new Error('Elige una de las equivalencias de la ficha para la tarjeta de X.');

  const razon = ficha.importe / comparacion.coste;
  const millones = ficha.importe >= 1_000_000;
  const euro = millones ? ficha.importe / 1_000_000 : ficha.importe;
  const fila = borrador.equivalencias[indice];
  const anual = comparacion.unidad === 'anual';
  return {
    importe: (ficha.aproximado ? '≈' : '') + numero.format(euro),
    unidad: millones ? 'Millones de euros' : 'Euros',
    resultado: anual ? (razon * 365 < 0.005 ? '<0,01' : decimal.format(razon * 365)) :
      (comparacion.unidad === 'veces' ? decimal.format(razon) : fila.cifra),
    referencia: anual ? `días de ${fila.nombre}` :
      (comparacion.unidad === 'veces' ? `veces ${fila.nombre}` : fila.nombre),
    detalle: anual ? `Al ritmo medio del ejercicio. ${fila.cifra}.` :
      `Referencia: ${numero.format(comparacion.coste / 1_000_000)} M€.`
  };
}

export function generarTarjeta(entrada) {
  const canvas = createCanvas(1200, 630);
  dibujarTarjetaEquivale(canvas, entrada, 'es', '"Segoe UI", Arial, sans-serif');
  return canvas.toBuffer('image/png');
}
