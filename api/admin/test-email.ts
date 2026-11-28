/**
 * POST /api/admin/test-email
 *
 * Sends a test email to the notify inbox to confirm Resend is configured.
 * Protected: requires a valid admin token.
 */
import type { VercelRequest, VercelResponse } from '../_lib/types.js';
import { extractBearerToken, verifyAdminToken } from '../_lib/auth.js';
import { sendEmail, getResendConfig, escapeHtml } from '../_lib/email.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const token = extractBearerToken(req.headers.authorization ?? '');
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized.' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const cfg = getResendConfig();
  if (!cfg.enabled) {
    return res
      .status(400)
      .json({ ok: false, error: 'RESEND_API_KEY is not set in Vercel environment variables.' });
  }

  const result = await sendEmail({
    to: cfg.notifyEmail,
    subject: 'Asimply Resend connection test',
    text: `Resend is connected! Notifications from the Asimply waitlist will arrive at ${cfg.notifyEmail}.`,
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
        <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">Resend Connected</p>
        <h2 style="font-size:20px;margin:0 0 12px;">Waitlist notifications are active</h2>
        <p style="font-size:14px;color:#6E6670;margin:0;">New signups from the Asimply landing page will now notify <strong>${escapeHtml(cfg.notifyEmail)}</strong>.</p>
      </div>
    `,
  });

  if (!result.ok) {
    return res.status(502).json({ ok: false, error: result.error || 'Resend rejected the test email.' });
  }

  return res.status(200).json({ ok: true, message: `Test email sent to ${cfg.notifyEmail}` });
}
