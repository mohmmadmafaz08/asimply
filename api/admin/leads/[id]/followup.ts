/**
 * POST /api/admin/leads/[id]/followup
 *
 * Send a follow-up email to a waitlist lead via Resend (protected).
 */
import type { VercelRequest, VercelResponse } from '../../../_lib/types.js';
import { extractBearerToken, verifyAdminToken } from '../../../_lib/auth.js';
import { listWaitlistEntries, patchEntry } from '../../../_lib/supabase.js';
import { sendEmail, escapeHtml, getResendConfig } from '../../../_lib/email.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const token = extractBearerToken(req.headers.authorization ?? '');
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized.' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const id = typeof req.query?.id === 'string' ? req.query.id : '';
  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!id) return res.status(400).json({ ok: false, error: 'Missing lead id.' });
  if (!subject || subject.length > 160)
    return res.status(400).json({ ok: false, error: 'Provide a subject (max 160 chars).' });
  if (!message || message.length > 4000)
    return res.status(400).json({ ok: false, error: 'Provide a follow-up message.' });

  const leads = await listWaitlistEntries();
  const record = leads.find((l) => l.id === id);
  if (!record) return res.status(404).json({ ok: false, error: 'Lead not found.' });
  if (record.type !== 'email')
    return res
      .status(400)
      .json({ ok: false, error: 'This lead submitted a domain without an email address.' });

  const cfg = getResendConfig();
  const safeBody = escapeHtml(message).replace(/\n/g, '<br />');
  const result = await sendEmail({
    to: record.entry,
    subject,
    replyTo: cfg.notifyEmail,
    text: message,
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
        <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 12px;">Asimply</p>
        <div style="font-size:15px;line-height:1.65;color:#2E1F27;">${safeBody}</div>
      </div>
    `,
  });

  if (!result.ok) {
    return res.status(502).json({ ok: false, error: result.error || 'Failed to send email.' });
  }

  await patchEntry(id, {
    last_follow_up_at: new Date().toISOString(),
    follow_up_count: (record.follow_up_count ?? 0) + 1,
  });

  const updatedLeads = await listWaitlistEntries();
  const updatedRecord = updatedLeads.find((l) => l.id === id);
  return res.status(200).json({ ok: true, lead: updatedRecord ?? record });
}
