const camposPost = 'id text status dueAt channelId schedulingType assets { id type status }';
const solicitud = { signal: AbortSignal.timeout(30_000), redirect: 'error' };

export function conectarBuffer(clave, organizacion) {
  if (!clave) throw new Error('Falta BUFFER_API_KEY.');
  const authorization = `Bearer ${clave}`;

  async function consulta(query, variables) {
    const respuesta = await fetch('https://api.buffer.com', {
      ...solicitud, method: 'POST',
      headers: { authorization, 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables })
    });
    if (!respuesta.ok) throw new Error(`Buffer GraphQL devolvió HTTP ${respuesta.status}.`);
    const cuerpo = await respuesta.json();
    if (cuerpo.errors?.length || !cuerpo.data) throw new Error('Buffer rechazó la consulta GraphQL.');
    return cuerpo.data;
  }

  async function subir({ nombre, bytes, ancho, alto, tipo }) {
    const base64 = valor => Buffer.from(valor).toString('base64');
    const respuesta = await fetch('https://uploads.buffer.com/uploads', {
      ...solicitud, method: 'POST', body: bytes,
      headers: {
        authorization, 'tus-resumable': '1.0.0', 'content-type': 'application/offset+octet-stream',
        'upload-length': String(bytes.length),
        'upload-metadata': `filename ${base64(nombre)},organizationId ${base64(organizacion)}`
      }
    });
    if (respuesta.status !== 201) throw new Error(`La carga en Buffer devolvió HTTP ${respuesta.status}.`);
    const asset = await respuesta.json();
    if (!asset.id || asset.status !== 'ready' || asset.mimeType !== tipo ||
        asset.image?.width !== ancho || asset.image?.height !== alto) {
      throw new Error('Buffer no confirmó que el archivo y sus dimensiones sean los esperados.');
    }
    return asset.id;
  }

  async function escribir(operacion, tipo, input) {
    const documento = `mutation ($input: ${tipo}!) {
      ${operacion}(input: $input) { __typename ... on PostActionSuccess { post { id } } }
    }`;
    const resultado = (await consulta(documento, { input }))[operacion];
    if (!resultado?.post?.id) throw new Error(`Buffer: ${operacion} devolvió ${resultado?.__typename ?? 'sin resultado'}.`);
    return resultado.post.id;
  }

  return {
    async verificarCanales(canales) {
      if (canales.some(canal => !canal)) throw new Error('Configura los canales de Buffer.');
      const { account } = await consulta('{ account { organizations { id } } }');
      const candidatas = account.organizations.filter(({ id }) => !organizacion || id === organizacion);
      for (const { id } of candidatas) {
        const variables = { input: { organizationId: id } };
        const { channels } = await consulta('query ($input: ChannelsInput!) { channels(input: $input) { id } }', variables);
        if (!canales.every(canal => channels.some(candidato => candidato.id === canal))) continue;
        organizacion = id;
        return;
      }
      throw new Error('Buffer no confirmó que ambos canales pertenezcan a la organización editorial.');
    },
    subir,
    crearBorrador: input => escribir('createPost', 'CreatePostInput', {
      ...input, mode: 'addToQueue', schedulingType: 'automatic', saveToDraft: true, needsApproval: false
    }),
    programar: (id, dueAt) => escribir('editPost', 'EditPostInput', {
      id, dueAt, mode: 'customScheduled', schedulingType: 'automatic', saveToDraft: false
    }),
    devolverABorrador: id => escribir('editPost', 'EditPostInput', { id, saveToDraft: true }),
    leer: async id => (await consulta(
      `query ($input: PostInput!) { post(input: $input) { ${camposPost} } }`, { input: { id } }
    )).post
  };
}

export function comprobarPost(post, canal, texto, ids, estado, fecha) {
  if (post?.channelId !== canal || post.text !== texto || post.status !== estado ||
      (estado === 'scheduled' && post.schedulingType !== 'automatic') ||
      !post.assets.every(asset => asset.type === 'image' && asset.status === 'ready') ||
      JSON.stringify(post.assets.map(asset => asset.id)) !== JSON.stringify(ids) ||
      (fecha && Date.parse(post.dueAt) !== Date.parse(fecha))) {
    throw new Error('Buffer no confirmó el canal, el texto, los adjuntos, el estado o la hora esperados.');
  }
}
