import assert from 'node:assert/strict';
import { test } from 'node:test';
import { procesarCanal } from './publicar.mjs';
import { prepararBorradores } from './borradores.mjs';
import { prepararTarjeta } from './tarjeta.mjs';

const ficha = {
  titulo: 'aval de prueba', importe: 175_000_000, contexto: 'Límite autorizado',
  fuente: 'Fuente primaria de prueba', enlace: 'https://equivale.net/',
  comparaciones: [
    { nombre: 'el coste de un tren', coste: 22_500_000, unidad: 'veces', fuente: 'Renfe' },
    { nombre: 'gasto público anual', coste: 3_000_000_000, unidad: 'anual', fuente: 'IGAE' },
    { nombre: 'del gasto en Cultura', coste: 1_000_000_000, unidad: 'porcentaje', fuente: 'IGAE' }
  ]
};

function escenario({ adjuntoIncorrecto = false, falloCreacion = false } = {}) {
  const registros = new Map();
  const llamadas = { crear: 0, programar: 0, regresar: 0 };
  let post;
  return {
    llamadas,
    deposito: {
      leer: async clave => registros.get(clave),
      guardar: async (clave, valor, nuevo) => {
        assert.ok(!nuevo || !registros.has(clave));
        registros.set(clave, structuredClone(valor));
      }
    },
    buffer: {
      subir: async archivo => {
        assert.equal(archivo.bytes.readUInt32BE(16), 1200);
        assert.equal(archivo.bytes.readUInt32BE(20), 630);
        return 'imagen';
      },
      crearBorrador: async input => {
        llamadas.crear++;
        if (falloCreacion) throw new Error('Respuesta incierta');
        post = {
          ...input, status: 'draft', schedulingType: 'automatic',
          assets: [{ id: 'imagen', type: 'image', status: 'ready' }]
        };
        return 'post';
      },
      leer: async () => post,
      programar: async (id, dueAt) => {
        llamadas.programar++;
        post = { ...post, status: 'scheduled', dueAt };
        if (adjuntoIncorrecto) post.assets = [];
      },
      devolverABorrador: async () => {
        llamadas.regresar++;
        post = { ...post, status: 'draft', assets: [{ id: 'imagen', type: 'image', status: 'ready' }] };
      }
    }
  };
}

const hora = new Date(Date.now() + 3_600_000);
const dia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short' }).format(hora);
const entrega = {
  id: `${dia}-mediodia`, modo: 'programar', ficha,
  x: { texto: 'Un aval de 175 M€. ¿A qué equivale?', referencia: 0, hora: hora.toISOString() }
};
process.env.BUFFER_X_CHANNEL_ID = 'canal-prueba';

test('la tarjeta toma la cifra y la equivalencia de la ficha', () => {
  const tarjeta = prepararTarjeta(ficha, prepararBorradores(ficha), 0);
  assert.equal(tarjeta.importe, '175');
  assert.equal(tarjeta.resultado, '7,78');
});

test('el piloto queda en borrador incluso si se habilita la programación', async () => {
  const s = escenario();
  await procesarCanal({ ...entrega, modo: 'borrador' }, 'x', s.deposito, s.buffer, { activado: true });
  assert.equal(s.llamadas.programar, 0);
});

test('una ejecución repetida conserva el post ya verificado', async () => {
  const s = escenario();
  const procesar = () => procesarCanal(entrega, 'x', s.deposito, s.buffer, { activado: true });
  await procesar();
  await procesar();
  assert.deepEqual(s.llamadas, { crear: 1, programar: 1, regresar: 0 });
});

test('un adjunto perdido en la cola devuelve el post a borradores', async () => {
  const s = escenario({ adjuntoIncorrecto: true });
  await assert.rejects(procesarCanal(entrega, 'x', s.deposito, s.buffer, { activado: true }), /volvió a borrador/);
  assert.equal(s.llamadas.regresar, 1);
});

test('un resultado incierto al crear el post no provoca otro envío', async () => {
  const s = escenario({ falloCreacion: true });
  const procesar = () => procesarCanal(entrega, 'x', s.deposito, s.buffer, { activado: true });
  await assert.rejects(procesar(), /Respuesta incierta/);
  await assert.rejects(procesar(), /mutación anterior sin confirmar/);
  assert.equal(s.llamadas.crear, 1);
});

test('un pie con más de cinco hashtags se rechaza antes de contactar con Buffer', async () => {
  const s = escenario();
  process.env.BUFFER_IG_CHANNEL_ID = 'canal-instagram-prueba';
  const instagram = {
    texto: 'Financiación científica #Ciencia #Investigación #Europa #Educación #Becas #Presupuestos',
    fondos: ['01.png', '02.png', '03.png', '04.png'],
    ilustracionesGeneradas: false
  };
  await assert.rejects(
    procesarCanal({ ...entrega, modo: 'borrador', instagram }, 'instagram', s.deposito, s.buffer, { activado: true }),
    /cinco menciones y cinco hashtags/
  );
  assert.equal(s.llamadas.crear, 0);
});
