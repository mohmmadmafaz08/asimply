/**
 * Optional Resend emails sent after a registration is stored in Google Sheets.
 * Disabled unless RESEND_API_KEY is set. Failures never affect the signup.
 */

import { escapeHtml, getResendConfig, sendEmail } from './email.js';

const NOTIFY_TIMEOUT_MS = 4000;

const CARD_STYLE =
  'font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;';
const EYEBROW_STYLE = 'font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;';

function timeout(): Promise<{ ok: false; error: string }> {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: false, error: 'timed out' }), NOTIFY_TIMEOUT_MS));
}

/** Returns how many of the two emails were accepted by Resend (or null if disabled). */
export async function notifyNewSignup(email: string, joinedAt: string): Promise<{ team: boolean; welcome: boolean } | null> {
  const cfg = getResendConfig();
  if (!cfg.enabled) return null;

  const safeEmail = escapeHtml(email);
  const safeTime = escapeHtml(joinedAt);

  const team = sendEmail({
    to: cfg.notifyEmail,
    subject: `New Asimply waitlist signup: ${email}`,
    replyTo: email,
    text: `New waitlist lead\nEmail: ${email}\nJoined: ${joinedAt}`,
    html: `<div style="${CARD_STYLE}"><p style="${EYEBROW_STYLE}">New Waitlist Lead</p><h2 style="font-size:22px;margin:0 0 16px;">${safeEmail}</h2><p style="font-size:14px;color:#6E6670;margin:0;"><strong>Joined:</strong> ${safeTime}</p></div>`,
  });

  const welcome = sendEmail({
    to: email,
    subject: "You're on the Asimply waitlist",
    replyTo: cfg.notifyEmail,
    text: `Thanks for joining the Asimply waitlist!\n\nWe'll email you at ${email} when Asimply is ready.\n\n— Team Asimply`,
    html: `<div style="${CARD_STYLE}"><p style="${EYEBROW_STYLE}">Asimply Waitlist</p><h2 style="font-size:22px;margin:0 0 12px;">You're on the list</h2><p style="font-size:15px;line-height:1.6;color:#6E6670;margin:0 0 16px;">Thanks for joining Asimply. We'll reach out to <strong>${safeEmail}</strong> when Asimply is ready.</p><p style="font-size:13px;color:#6E6670;margin:0;">Reply directly to this email anytime if you have questions.</p></div>`,
  });

  const [teamResult, welcomeResult] = await Promise.all([
    Promise.race([team, timeout()]),
    Promise.race([welcome, timeout()]),
  ]);
  return { team: teamResult.ok, welcome: welcomeResult.ok };
}
