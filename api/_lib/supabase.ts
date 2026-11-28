/**
 * Supabase client helpers for Vercel serverless API functions.
 *
 * Required environment variables (set in Vercel project settings):
 *   SUPABASE_URL          – your project URL  (e.g. https://xxxx.supabase.co)
 *   SUPABASE_SERVICE_KEY  – service-role key   (never exposed to the browser)
 *
 * The service-role key is only used server-side (Vercel functions).
 * The browser-side code never touches it.
 */

export interface WaitlistRow {
  id: string;
  entry: string;
  type: 'email' | 'domain';
  created_at: string;
  notified_owner: boolean | null;
  welcome_email_sent: boolean | null;
  email_error: string | null;
  last_follow_up_at: string | null;
  follow_up_count: number | null;
}

function supabaseUrl(): string {
  const url = process.env.SUPABASE_URL?.trim() ?? '';
  if (!url) throw new Error('SUPABASE_URL is not configured.');
  return url.replace(/\/$/, '');
}

function serviceKey(): string {
  const key = process.env.SUPABASE_SERVICE_KEY?.trim() ?? '';
  if (!key) throw new Error('SUPABASE_SERVICE_KEY is not configured.');
  return key;
}

/** Make an authenticated fetch to the Supabase REST API. */
async function sbFetch(
  path: string,
  options: RequestInit & { query?: Record<string, string> } = {}
): Promise<Response> {
  const { query, ...fetchOptions } = options;
  const base = `${supabaseUrl()}/rest/v1${path}`;
  const url = query ? `${base}?${new URLSearchParams(query)}` : base;

  return fetch(url, {
    ...fetchOptions,
    headers: {
      apikey: serviceKey(),
      Authorization: `Bearer ${serviceKey()}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(fetchOptions.headers ?? {}),
    },
  });
}

/** Insert a single row; returns the inserted row or throws. */
export async function insertWaitlistEntry(
  entry: string,
  type: 'email' | 'domain'
): Promise<WaitlistRow> {
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();

  const res = await sbFetch('/waitlist', {
    method: 'POST',
    body: JSON.stringify({ id, entry, type, created_at }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase insert failed: ${res.status} ${body}`);
  }

  const rows: WaitlistRow[] = await res.json();
  return rows[0];
}

/** Return all waitlist rows ordered newest-first. */
export async function listWaitlistEntries(): Promise<WaitlistRow[]> {
  const res = await sbFetch('/waitlist', {
    method: 'GET',
    query: { order: 'created_at.desc', select: '*' },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase list failed: ${res.status} ${body}`);
  }

  return res.json() as Promise<WaitlistRow[]>;
}

/** Find a row by entry value (case-insensitive). Returns null if not found. */
export async function findByEntry(entry: string): Promise<WaitlistRow | null> {
  const res = await sbFetch('/waitlist', {
    method: 'GET',
    query: { entry: `eq.${entry}`, select: '*', limit: '1' },
  });

  if (!res.ok) return null;
  const rows: WaitlistRow[] = await res.json();
  return rows.length > 0 ? rows[0] : null;
}

/** Count how many rows exist (used for position numbers). */
export async function countEntries(): Promise<number> {
  const res = await sbFetch('/waitlist', {
    method: 'GET',
    query: { select: 'id' },
    headers: { Prefer: 'count=exact' },
  });

  if (!res.ok) return 0;
  const rangeHeader = res.headers.get('content-range') ?? '';
  // content-range: 0-9/42  or  */42
  const match = rangeHeader.match(/\/(\d+)$/);
  return match ? parseInt(match[1], 10) : 0;
}

/** Patch a row by id. */
export async function patchEntry(
  id: string,
  patch: Partial<Omit<WaitlistRow, 'id' | 'entry' | 'type' | 'created_at'>>
): Promise<void> {
  const res = await sbFetch(`/waitlist`, {
    method: 'PATCH',
    query: { id: `eq.${id}` },
    body: JSON.stringify(patch),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase patch failed: ${res.status} ${body}`);
  }
}

/** Delete a row by id. */
export async function deleteEntry(id: string): Promise<void> {
  const res = await sbFetch('/waitlist', {
    method: 'DELETE',
    query: { id: `eq.${id}` },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase delete failed: ${res.status} ${body}`);
  }
}
