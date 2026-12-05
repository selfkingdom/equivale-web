import { GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export function conectarEntregas(env = process.env) {
  const { EQUIVALE_R2_ENDPOINT, EQUIVALE_R2_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } = env;
  if (!EQUIVALE_R2_ENDPOINT || !EQUIVALE_R2_BUCKET || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) {
    throw new Error('Configura el depósito editorial privado de R2 y sus credenciales.');
  }
  const endpoint = new URL(EQUIVALE_R2_ENDPOINT);
  if (!/^https:\/\/[a-f0-9]{32}(?:\.eu)?\.r2\.cloudflarestorage\.com\/?$/.test(endpoint.href)) {
    throw new Error('El endpoint debe ser el del API S3 de la cuenta de Cloudflare R2.');
  }
  const cliente = new S3Client({
    region: 'auto', endpoint: endpoint.href, forcePathStyle: true, maxAttempts: 2,
    credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY }
  });
  const enviar = (Comando, parametros) => cliente.send(
    new Comando({ Bucket: EQUIVALE_R2_BUCKET, ...parametros }), { abortSignal: AbortSignal.timeout(45_000) }
  );
  return {
    async guardar(Key, contenido, nuevo = false) {
      await enviar(PutObjectCommand, {
        Key, Body: JSON.stringify(contenido), ContentType: 'application/json',
        ...(nuevo ? { IfNoneMatch: '*' } : {})
      });
    },
    async leer(Key) {
      try {
        const respuesta = await enviar(GetObjectCommand, { Key });
        if (respuesta.ContentLength > 50_000_000) throw new Error('La entrega ocupa demasiado.');
        return JSON.parse(await respuesta.Body.transformToString());
      } catch (error) {
        if (error.name === 'NoSuchKey') return null;
        throw error;
      }
    },
    async listar(Prefix) {
      const lista = await enviar(ListObjectsV2Command, { Prefix, MaxKeys: 24 });
      if (lista.IsTruncated) throw new Error('Hay demasiadas entregas con la misma fecha.');
      return (lista.Contents ?? []).map(objeto => objeto.Key);
    }
  };
}
