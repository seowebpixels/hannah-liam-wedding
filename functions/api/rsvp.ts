// functions/api/rsvp.ts
interface GuestInput {
  guestName?: string;
  guest_name?: string;
  starter?: string;
  mainCourse?: string;
  main_course?: string;
  dessert?: string;
  dietary?: string;
}

interface RsvpPayload {
  weddingId?: string;
  wedding_id?: string;
  weddingSlug?: string;
  wedding_slug?: string;
  primaryName?: string;
  primary_name?: string;
  contactInfo?: string;
  contact_info?: string;
  attendance?: 'attending' | 'declining' | string;
  songRequest?: string;
  song_request?: string;
  guestNote?: string;
  guest_note?: string;
  guests?: GuestInput[];
}

interface Env {
  DB: D1Database;
}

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

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    let rawBody: RsvpPayload;
    try {
      rawBody = (await request.json()) as RsvpPayload;
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
    }

    const weddingIdInput = cleanText(rawBody.weddingId ?? rawBody.wedding_id, 80);
    const weddingSlugInput = cleanText(
      rawBody.weddingSlug ?? rawBody.wedding_slug ?? 'hannah-liam-2027',
      100
    );

    const primaryName = cleanText(rawBody.primaryName ?? rawBody.primary_name, 120);
    const contactInfo = cleanText(rawBody.contactInfo ?? rawBody.contact_info, 160);
    const attendanceRaw = cleanText(rawBody.attendance, 20).toLowerCase();
    const songRequest = cleanText(rawBody.songRequest ?? rawBody.song_request, 200);
    const guestNote = cleanText(rawBody.guestNote ?? rawBody.guest_note, 600);

    if (!primaryName) {
      return jsonResponse({ error: 'Primary guest name is required.' }, 400);
    }
    if (!contactInfo) {
      return jsonResponse({ error: 'Email or phone contact details are required.' }, 400);
    }
    if (attendanceRaw !== 'attending' && attendanceRaw !== 'declining') {
      return jsonResponse(
        { error: 'Attendance must be either "attending" or "declining".' },
        400
      );
    }

    // Resolve and verify the wedding tenant
    const weddingRow = weddingIdInput
      ? await env.DB.prepare('SELECT id, slug FROM weddings WHERE id = ? LIMIT 1')
          .bind(weddingIdInput)
          .first<{ id: string; slug: string }>()
      : await env.DB.prepare('SELECT id, slug FROM weddings WHERE slug = ? LIMIT 1')
          .bind(weddingSlugInput)
          .first<{ id: string; slug: string }>();

    if (!weddingRow) {
      return jsonResponse({ error: 'Wedding not found.' }, 404);
    }

    const weddingId = weddingRow.id;
    const rsvpId = `rsvp_${crypto.randomUUID()}`;

    const rawGuests = Array.isArray(rawBody.guests) ? rawBody.guests : [];
    const normalizedGuests =
      attendanceRaw === 'attending'
        ? rawGuests
            .map((g, idx) => {
              const name = cleanText(g?.guestName ?? g?.guest_name, 120);
              return {
                id: `guest_${crypto.randomUUID()}`,
                guestName: name || (idx === 0 ? primaryName : `Guest ${idx + 1}`),
                starter: cleanText(g?.starter, 120) || null,
                mainCourse: cleanText(g?.mainCourse ?? g?.main_course, 120) || null,
                dessert: cleanText(g?.dessert, 120) || null,
                dietary: cleanText(g?.dietary, 180) || 'None',
                sortOrder: idx,
              };
            })
            .filter((g) => g.guestName.length > 0)
        : [];

    // If attending with no explicit guest list passed, include primary guest as 1
    const finalGuests =
      attendanceRaw === 'attending' && normalizedGuests.length === 0
        ? [
            {
              id: `guest_${crypto.randomUUID()}`,
              guestName: primaryName,
              starter: null,
              mainCourse: null,
              dessert: null,
              dietary: 'None',
              sortOrder: 0,
            },
          ]
        : normalizedGuests;

    const guestCount = attendanceRaw === 'attending' ? finalGuests.length : 0;

    const statements: D1PreparedStatement[] = [
      env.DB.prepare(
        `INSERT INTO rsvps (
          id, wedding_id, primary_name, contact_info, attendance,
          guest_count, song_request, guest_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        rsvpId,
        weddingId,
        primaryName,
        contactInfo,
        attendanceRaw,
        guestCount,
        songRequest || null,
        guestNote || null
      ),
    ];

    for (const guest of finalGuests) {
      statements.push(
        env.DB.prepare(
          `INSERT INTO rsvp_guests (
            id, rsvp_id, wedding_id, guest_name, starter,
            main_course, dessert, dietary, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          guest.id,
          rsvpId,
          weddingId,
          guest.guestName,
          guest.starter,
          guest.mainCourse,
          guest.dessert,
          guest.dietary,
          guest.sortOrder
        )
      );
    }

    await env.DB.batch(statements);

    return jsonResponse(
      {
        ok: true,
        rsvpId,
        weddingId,
        attendance: attendanceRaw,
        guestCount,
        guestsSaved: finalGuests.length,
      },
      201
    );
  } catch (err) {
    console.error('RSVP API error:', err);
    return jsonResponse(
      { error: 'Unable to save RSVP at this time. Please try again.' },
      500
    );
  }
};