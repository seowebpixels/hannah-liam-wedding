// functions/api/gallery.ts
interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
}

interface WeddingRow {
  id: string;
  slug: string;
}

interface GalleryPhotoRow {
  id: string;
  wedding_id: string;
  wedding_slug: string;
  r2_key: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  uploaded_by: string | null;
  caption: string | null;
  status: string;
  expires_at: string | null;
  created_at: string;
}

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB per photo
const WEDDING_CAP_BYTES = 800 * 1024 * 1024; // 800 MB per wedding
const GLOBAL_CAP_BYTES = 9600 * 1024 * 1024; // 9,600 MB safety ceiling (under 10 GB free tier)
const RETENTION_DAYS = 90; // Standard 3-month retention window

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function sanitizeFileName(name: string, ext: string): string {
  const base = name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 60);
  return `${base || 'wedding-photo'}.${ext}`;
}

async function resolveWedding(
  db: D1Database,
  weddingIdInput: string,
  weddingSlugInput: string
): Promise<WeddingRow | null> {
  if (weddingIdInput) {
    return db
      .prepare('SELECT id, slug FROM weddings WHERE id = ? LIMIT 1')
      .bind(weddingIdInput)
      .first<WeddingRow>();
  }
  const safeSlug = sanitizeSlug(weddingSlugInput || 'hannah-liam-2027') || 'hannah-liam-2027';
  return db
    .prepare('SELECT id, slug FROM weddings WHERE slug = ? LIMIT 1')
    .bind(safeSlug)
    .first<WeddingRow>();
}

function buildMediaUrl(r2Key: string): string {
  const encodedPath = r2Key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `/api/media/${encodedPath}`;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const weddingIdInput = cleanText(url.searchParams.get('weddingId'), 80);
    const weddingSlugInput = cleanText(url.searchParams.get('slug') ?? 'hannah-liam-2027', 100);

    const wedding = await resolveWedding(env.DB, weddingIdInput, weddingSlugInput);
    if (!wedding) {
      return jsonResponse({ error: 'Wedding not found.' }, 404);
    }

    const photosResult = await env.DB.prepare(
      `SELECT
         id, wedding_id, wedding_slug, r2_key, file_name, mime_type,
         file_size, uploaded_by, caption, status, expires_at, created_at
       FROM gallery_photos
       WHERE wedding_slug = ?
         AND status = 'approved'
         AND (expires_at IS NULL OR expires_at > datetime('now'))
       ORDER BY created_at DESC`
    )
      .bind(wedding.slug)
      .all<GalleryPhotoRow>();

    const weddingUsage = await env.DB.prepare(
      `SELECT COALESCE(SUM(file_size), 0) AS total_bytes
       FROM gallery_photos
       WHERE wedding_slug = ?
         AND status != 'hidden'
         AND (expires_at IS NULL OR expires_at > datetime('now'))`
    )
      .bind(wedding.slug)
      .first<{ total_bytes: number }>();

    const globalUsage = await env.DB.prepare(
      `SELECT COALESCE(SUM(file_size), 0) AS total_bytes
       FROM gallery_photos
       WHERE status != 'hidden'
         AND (expires_at IS NULL OR expires_at > datetime('now'))`
    ).first<{ total_bytes: number }>();

    const photos = (photosResult.results ?? []).map((row) => ({
      id: row.id,
      weddingId: row.wedding_id,
      weddingSlug: row.wedding_slug,
      url: buildMediaUrl(row.r2_key),
      fileName: row.file_name,
      mimeType: row.mime_type,
      fileSize: row.file_size,
      uploadedBy: row.uploaded_by,
      caption: row.caption,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    }));

    return jsonResponse({
      ok: true,
      weddingSlug: wedding.slug,
      photos,
      storage: {
        weddingUsedBytes: Number(weddingUsage?.total_bytes ?? 0),
        weddingCapBytes: WEDDING_CAP_BYTES,
        globalUsedBytes: Number(globalUsage?.total_bytes ?? 0),
        globalCapBytes: GLOBAL_CAP_BYTES,
        maxFileBytes: MAX_FILE_BYTES,
      },
    });
  } catch (err) {
    console.error('Gallery GET error:', err);
    return jsonResponse({ error: 'Failed to load gallery photos.' }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      return jsonResponse({ error: 'Expected multipart/form-data upload.' }, 400);
    }

    const formData = await request.formData();
    const fileEntry = formData.get('photo');
    if (!(fileEntry instanceof File)) {
      return jsonResponse({ error: 'A photo file is required.' }, 400);
    }

    const ext = ALLOWED_MIME_TYPES[fileEntry.type.toLowerCase()];
    if (!ext) {
      return jsonResponse(
        { error: 'Unsupported image format. Please upload JPEG, PNG, WebP, or GIF.' },
        400
      );
    }

    if (fileEntry.size <= 0) {
      return jsonResponse({ error: 'Uploaded file is empty.' }, 400);
    }

    if (fileEntry.size > MAX_FILE_BYTES) {
      return jsonResponse(
        { error: 'Photo exceeds the 6 MB per-photo limit.' },
        413
      );
    }

    const weddingIdInput = cleanText(formData.get('weddingId'), 80);
    const weddingSlugInput = cleanText(
      formData.get('weddingSlug') ?? 'hannah-liam-2027',
      100
    );
    const uploadedBy = cleanText(formData.get('uploadedBy'), 100) || null;
    const caption = cleanText(formData.get('caption'), 200) || null;

    const wedding = await resolveWedding(env.DB, weddingIdInput, weddingSlugInput);
    if (!wedding) {
      return jsonResponse({ error: 'Wedding not found.' }, 404);
    }

    const weddingUsage = await env.DB.prepare(
      `SELECT COALESCE(SUM(file_size), 0) AS total_bytes
       FROM gallery_photos
       WHERE wedding_slug = ?
         AND status != 'hidden'
         AND (expires_at IS NULL OR expires_at > datetime('now'))`
    )
      .bind(wedding.slug)
      .first<{ total_bytes: number }>();

    const currentWeddingBytes = Number(weddingUsage?.total_bytes ?? 0);
    if (currentWeddingBytes + fileEntry.size > WEDDING_CAP_BYTES) {
      return jsonResponse(
        {
          error: 'This wedding gallery has reached its 800 MB storage limit.',
          code: 'WEDDING_CAP_REACHED',
        },
        409
      );
    }

    const globalUsage = await env.DB.prepare(
      `SELECT COALESCE(SUM(file_size), 0) AS total_bytes
       FROM gallery_photos
       WHERE status != 'hidden'
         AND (expires_at IS NULL OR expires_at > datetime('now'))`
    ).first<{ total_bytes: number }>();

    const currentGlobalBytes = Number(globalUsage?.total_bytes ?? 0);
    if (currentGlobalBytes + fileEntry.size > GLOBAL_CAP_BYTES) {
      return jsonResponse(
        {
          error: 'Platform storage capacity is currently full. Please try again later.',
          code: 'GLOBAL_CAP_REACHED',
        },
        507
      );
    }

    const photoId = `photo_${crypto.randomUUID()}`;
    const safeSlug = sanitizeSlug(wedding.slug) || 'hannah-liam-2027';
    const safeFileName = sanitizeFileName(fileEntry.name, ext);
    const r2Key = `weddings/${safeSlug}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeFileName}`;
    const expiresAt = new Date(
      Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();

    const fileBuffer = await fileEntry.arrayBuffer();

    await env.MEDIA_BUCKET.put(r2Key, fileBuffer, {
      httpMetadata: {
        contentType: fileEntry.type,
        cacheControl: 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        weddingId: wedding.id,
        weddingSlug: safeSlug,
        photoId,
      },
    });

    try {
      await env.DB.prepare(
        `INSERT INTO gallery_photos (
          id, wedding_id, wedding_slug, r2_key, file_name, mime_type,
          file_size, uploaded_by, caption, status, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?)`
      )
        .bind(
          photoId,
          wedding.id,
          safeSlug,
          r2Key,
          safeFileName,
          fileEntry.type,
          fileEntry.size,
          uploadedBy,
          caption,
          expiresAt
        )
        .run();
    } catch (dbErr) {
      // Roll back R2 object if D1 insert fails so storage stays in sync
      await env.MEDIA_BUCKET.delete(r2Key).catch(() => {});
      throw dbErr;
    }

    return jsonResponse(
      {
        ok: true,
        photo: {
          id: photoId,
          weddingId: wedding.id,
          weddingSlug: safeSlug,
          url: buildMediaUrl(r2Key),
          fileName: safeFileName,
          mimeType: fileEntry.type,
          fileSize: fileEntry.size,
          uploadedBy,
          caption,
          expiresAt,
        },
        storage: {
          weddingUsedBytes: currentWeddingBytes + fileEntry.size,
          weddingCapBytes: WEDDING_CAP_BYTES,
          globalUsedBytes: currentGlobalBytes + fileEntry.size,
          globalCapBytes: GLOBAL_CAP_BYTES,
        },
      },
      201
    );
  } catch (err) {
    console.error('Gallery POST error:', err);
    return jsonResponse(
      { error: 'Unable to upload photo right now. Please try again.' },
      500
    );
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const url = new URL(request.url);
    const id = cleanText(url.searchParams.get('id'), 100);
    if (!id) {
      return jsonResponse({ error: 'Photo id is required.' }, 400);
    }

    const existing = await env.DB.prepare(
      'SELECT id, r2_key FROM gallery_photos WHERE id = ? LIMIT 1'
    )
      .bind(id)
      .first<{ id: string; r2_key: string }>();

    if (!existing) {
      return jsonResponse({ error: 'Photo not found.' }, 404);
    }

    await env.MEDIA_BUCKET.delete(existing.r2_key);
    await env.DB.prepare('DELETE FROM gallery_photos WHERE id = ?').bind(id).run();

    return jsonResponse({ ok: true, deletedId: id });
  } catch (err) {
    console.error('Gallery DELETE error:', err);
    return jsonResponse({ error: 'Failed to delete photo.' }, 500);
  }
};