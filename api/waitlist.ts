/**
 * POST /api/waitlist
 * GET  /api/waitlist  (count only — public)
 *
 * Vercel serverless function — handles waitlist submissions.
 * Data is persisted in Supabase (table: "waitlist").
 * No private keys are ever returned to the browser.
 */

import type { VercelRequest, VercelResponse } from './_lib/types.js';
import { findByEntry, insertWaitlistEntry, countEntries, patchEntry } from './_lib/supabase.js';
import { getResendConfig, sendEmail, escapeHtml } from './_lib/email.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

function normalizeEntry(raw: string): { valid: boolean; entry: string; type: 'email' | 'domain' } {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 254) return { valid: false, entry: '', type: 'email' };

  if (EMAIL_RE.test(trimmed)) return { valid: true, entry: trimmed, type: 'email' };

  const stripped = trimmed
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '');

  if (DOMAIN_RE.test(stripped)) return { valid: true, entry: stripped, type: 'domain' };

  return { valid: false, entry: '', type: 'email' };
}

function cors(req: VercelRequest, res: VercelResponse): boolean {
  const origin = req.headers.origin ?? '';
  const allowed = ['https://www.asimply.in', 'https://asimply.in'];
  // Also allow localhost in dev (Vercel local dev)
  if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (cors(req, res)) return;

  // ── GET: return public count ──────────────────────────────────────────────
  if (req.method === 'GET') {
    try {
      const count = await countEntries();
      return res.status(200).json({ ok: true, count });
    } catch {
      return res.status(200).json({ ok: true, count: 0 });
    }
  }

  // ── POST: join waitlist ───────────────────────────────────────────────────
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const rawInput =
    typeof req.body?.entry === 'string'
      ? req.body.entry
      : typeof req.body?.email === 'string'
      ? req.body.email
      : '';

  const normalized = normalizeEntry(rawInput);
  if (!normalized.valid) {
    return res.status(400).json({
      ok: false,
      error: 'Please enter a valid work email address or website domain.',
    });
  }

  try {
    // Check for duplicate
    const existing = await findByEntry(normalized.entry);
    if (existing) {
      const totalCount = await countEntries();
      // Find approximate position (we don't have index, use total as upper bound)
      return res.status(200).json({
        ok: true,
        alreadyJoined: true,
        entry: existing.entry,
        type: existing.type,
        position: totalCount,
        message: "You're already on the waitlist.",
      });
    }

    // Count before insert for position number
    const positionBefore = await countEntries();
    const position = positionBefore + 1;

    // Insert into Supabase
    const record = await insertWaitlistEntry(normalized.entry, normalized.type);

    // Send emails and persist delivery status
    const cfg = getResendConfig();
    let welcomeEmailSent = false;
    if (cfg.enabled) {
      const safeEntry = escapeHtml(record.entry);
      const safeType = escapeHtml(record.type);
      const safeTime = escapeHtml(record.created_at);

      // 1. Notify team inbox
      const ownerNotify = await sendEmail({
        to: cfg.notifyEmail,
        subject: `New Asimply waitlist signup (#${position}): ${record.entry}`,
        replyTo: record.type === 'email' ? record.entry : undefined,
        text: `New waitlist lead (#${position})\nEntry: ${record.entry}\nType: ${record.type}\nJoined: ${record.created_at}`,
        html: `
          <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
            <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">New Waitlist Lead · #${position}</p>
            <h2 style="font-size:22px;margin:0 0 16px;">${safeEntry}</h2>
            <p style="font-size:14px;color:#6E6670;margin:0 0 6px;"><strong>Type:</strong> ${safeType}</p>
            <p style="font-size:14px;color:#6E6670;margin:0;"><strong>Joined:</strong> ${safeTime}</p>
          </div>
        `,
      });

      // 2. Welcome email to subscriber
      if (record.type === 'email') {
        const welcome = await sendEmail({
          to: record.entry,
          subject: "You're on the Asimply waitlist",
          replyTo: cfg.notifyEmail,
          text: `Thanks for joining the Asimply waitlist!\n\nYou're spot #${position} in line. We'll email you at ${record.entry} as soon as your workspace invite is ready.\n\n— Team Asimply`,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
              <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">Asimply Waitlist</p>
              <h2 style="font-size:22px;margin:0 0 12px;">You're on the list (#${position})</h2>
              <p style="font-size:15px;line-height:1.6;color:#6E6670;margin:0 0 16px;">
                Thanks for joining Asimply. We're onboarding teams gradually and will reach out to <strong>${safeEntry}</strong> as soon as early access opens for your website.
              </p>
              <p style="font-size:13px;color:#6E6670;margin:0;">Reply directly to this email anytime if you have questions.</p>
            </div>
          `,
        });
        welcomeEmailSent = welcome.ok;
      }

      await patchEntry(record.id, {
        notified_owner: ownerNotify.ok,
        welcome_email_sent: welcomeEmailSent,
        email_error: !ownerNotify.ok && ownerNotify.error ? ownerNotify.error : null,
      }).catch(() => {});
    }

    return res.status(201).json({
      ok: true,
      alreadyJoined: false,
      entry: record.entry,
      type: record.type,
      position,
      welcomeEmailSent,
      message: "You're on the waitlist! We'll reach out soon.",
    });
  } catch (err) {
    console.error('[waitlist] Error:', err);
    return res.status(500).json({
      ok: false,
      error: 'Something went wrong. Please try again.',
    });
  }
}
