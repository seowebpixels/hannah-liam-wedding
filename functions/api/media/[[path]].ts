// functions/api/media/[...key].ts
interface Env {
  MEDIA_BUCKET: R2Bucket;
}

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  try {
    const rawKeyParam = params.path;
    const rawKey = Array.isArray(rawKeyParam)
      ? rawKeyParam.join('/')
      : String(rawKeyParam ?? '');

    let decodedKey: string;
    try {
      decodedKey = decodeURIComponent(rawKey);
    } catch {
      return new Response('Invalid media path', { status: 400 });
    }

    if (!decodedKey || decodedKey.includes('..') || decodedKey.startsWith('/')) {
      return new Response('Invalid media key', { status: 400 });
    }

    const object = await env.MEDIA_BUCKET.get(decodedKey);
    if (!object || !object.body) {
      return new Response('Media not found', { status: 404 });
    }

    const headers = new Headers();
    headers.set(
      'Content-Type',
      object.httpMetadata?.contentType || 'application/octet-stream'
    );
    headers.set(
      'Cache-Control',
      object.httpMetadata?.cacheControl || 'public, max-age=86400'
    );
    if (object.httpEtag) {
      headers.set('ETag', object.httpEtag);
    }

    return new Response(object.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('Media GET error:', err);
    return new Response('Unable to load media', { status: 500 });
  }
};