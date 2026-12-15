// functions/api/planner.ts
interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  PLANNER_PIN?: string;
}

interface WeddingRow {
  id: string;
  slug: string;
  couple_names: string;
  wedding_date: string;
  rsvp_deadline: string;
  moderation_required: number;
}

interface RsvpRow {
  id: string;
  wedding_id: string;
  primary_name: string;
  contact_info: string;
  attendance: 'attending' | 'declining';
  guest_count: number;
  song_request: string | null;
  guest_note: string | null;
  created_at: string;
}

interface RsvpGuestRow {
  id: string;
  rsvp_id: string;
  wedding_id: string;
  guest_name: string;
  starter: string | null;
  main_course: string | null;
  dessert: string | null;
  dietary: string;
  sort_order: number;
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
  status: 'pending' | 'approved' | 'hidden';
  expires_at: string | null;
  created_at: string;
}

const WEDDING_CAP_BYTES = 800 * 1024 * 1024; // 800 MB per wedding
const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB per photo

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

function getExpectedPin(env: Env): string {
  return (env.PLANNER_PIN || '2027').trim();
}

function isAuthorized(request: Request, env: Env): boolean {
  const headerPin = (request.headers.get('x-planner-pin') || '').trim();
  if (headerPin && headerPin === getExpectedPin(env)) {
    return true;
  }

  const url = new URL(request.url);
  const queryPin = (url.searchParams.get('pin') || '').trim();
  if (queryPin && queryPin === getExpectedPin(env)) {
    return true;
  }

  return false;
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
    if (!isAuthorized(request, env)) {
      return jsonResponse({ error: 'Invalid PIN.' }, 401);
    }

    const url = new URL(request.url);
    const slug = (url.searchParams.get('slug') || 'hannah-liam-2027').trim();

    const wedding = await env.DB.prepare(
      `SELECT id, slug, couple_names, wedding_date, rsvp_deadline, moderation_required
       FROM weddings
       WHERE slug = ?
       LIMIT 1`
    )
      .bind(slug)
      .first<WeddingRow>();

    if (!wedding) {
      return jsonResponse({ error: 'Wedding not found.' }, 404);
    }

    const rsvpsResult = await env.DB.prepare(
      `SELECT id, wedding_id, primary_name, contact_info, attendance, guest_count,
              song_request, guest_note, created_at
       FROM rsvps
       WHERE wedding_id = ?
       ORDER BY created_at DESC`
    )
      .bind(wedding.id)
      .all<RsvpRow>();

    const guestsResult = await env.DB.prepare(
      `SELECT id, rsvp_id, wedding_id, guest_name, starter, main_course,
              dessert, dietary, sort_order
       FROM rsvp_guests
       WHERE wedding_id = ?
       ORDER BY sort_order ASC, guest_name ASC`
    )
      .bind(wedding.id)
      .all<RsvpGuestRow>();

    const photosResult = await env.DB.prepare(
      `SELECT id, wedding_id, wedding_slug, r2_key, file_name, mime_type,
              file_size, uploaded_by, caption, status, expires_at, created_at
       FROM gallery_photos
       WHERE wedding_id = ?
       ORDER BY created_at DESC`
    )
      .bind(wedding.id)
      .all<GalleryPhotoRow>();

    const rsvps = rsvpsResult.results ?? [];
    const guests = guestsResult.results ?? [];
    const photos = (photosResult.results ?? []).map((p) => ({
      ...p,
      url: buildMediaUrl(p.r2_key),
    }));

    const guestsByRsvp = new Map<string, RsvpGuestRow[]>();
    for (const g of guests) {
      const list = guestsByRsvp.get(g.rsvp_id) ?? [];
      list.push(g);
      guestsByRsvp.set(g.rsvp_id, list);
    }

    const rsvpRows = rsvps.map((r) => ({
      ...r,
      guests: guestsByRsvp.get(r.id) ?? [],
    }));

    let attendingParties = 0;
    let decliningParties = 0;
    let totalGuests = 0;

    for (const r of rsvps) {
      if (r.attendance === 'attending') {
        attendingParties += 1;
        totalGuests += Number(r.guest_count || 0);
      } else {
        decliningParties += 1;
      }
    }

    const meals: Record<string, number> = {};
    for (const g of guests) {
      for (const item of [g.starter, g.main_course, g.dessert]) {
        const clean = (item || '').trim();
        if (clean) {
          meals[clean] = (meals[clean] || 0) + 1;
        }
      }
    }

    const usedBytes = photos
      .filter((p) => p.status !== 'hidden')
      .reduce((sum, p) => sum + Number(p.file_size || 0), 0);

    return jsonResponse({
      ok: true,
      wedding,
      stats: {
        rsvpSubmissions: rsvps.length,
        attendingParties,
        decliningParties,
        totalGuests,
        photoCount: photos.length,
        visiblePhotoCount: photos.filter((p) => p.status === 'approved').length,
        usedBytes,
        capBytes: WEDDING_CAP_BYTES,
        maxFileBytes: MAX_FILE_BYTES,
        meals,
      },
      rsvps: rsvpRows,
      photos,
    });
  } catch (err) {
    console.error('Planner GET error:', err);
    return jsonResponse({ error: 'Failed to load planner dashboard.' }, 500);
  }
};

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  try {
    if (!isAuthorized(request, env)) {
      return jsonResponse({ error: 'Invalid PIN.' }, 401);
    }

    const body = (await request.json().catch(() => null)) as {
      photoId?: string;
      status?: 'pending' | 'approved' | 'hidden';
    } | null;

    const photoId = (body?.photoId || '').trim();
    const status = body?.status;

    if (!photoId || !status || !['pending', 'approved', 'hidden'].includes(status)) {
      return jsonResponse({ error: 'Valid photoId and status are required.' }, 400);
    }

    const updated = await env.DB.prepare(
      'UPDATE gallery_photos SET status = ? WHERE id = ? RETURNING id, status'
    )
      .bind(status, photoId)
      .first<{ id: string; status: string }>();

    if (!updated) {
      return jsonResponse({ error: 'Photo not found.' }, 404);
    }

    return jsonResponse({ ok: true, photo: updated });
  } catch (err) {
    console.error('Planner PATCH error:', err);
    return jsonResponse({ error: 'Failed to update photo status.' }, 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  try {
    if (!isAuthorized(request, env)) {
      return jsonResponse({ error: 'Invalid PIN.' }, 401);
    }

    const url = new URL(request.url);
    const photoId = (url.searchParams.get('photoId') || '').trim();
    if (!photoId) {
      return jsonResponse({ error: 'photoId is required.' }, 400);
    }

    const photo = await env.DB.prepare(
      'SELECT id, r2_key FROM gallery_photos WHERE id = ? LIMIT 1'
    )
      .bind(photoId)
      .first<{ id: string; r2_key: string }>();

    if (!photo) {
      return jsonResponse({ error: 'Photo not found.' }, 404);
    }

    await env.MEDIA_BUCKET.delete(photo.r2_key);
    await env.DB.prepare('DELETE FROM gallery_photos WHERE id = ?').bind(photoId).run();

    return jsonResponse({ ok: true, deletedId: photoId });
  } catch (err) {
    console.error('Planner DELETE error:', err);
    return jsonResponse({ error: 'Failed to delete photo.' }, 500);
  }
};