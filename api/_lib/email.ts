/**
 * Resend email helper for Vercel serverless functions.
 *
 * Required env var:
 *   RESEND_API_KEY        – Resend API key (never sent to the browser)
 *
 * Optional env vars:
 *   RESEND_FROM_EMAIL     – verified sender (default: "Asimply <onboarding@resend.dev>")
 *   WAITLIST_NOTIFY_EMAIL – team inbox    (default: "hello@asimply.in")
 */

export function getResendConfig() {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const fromEmail =
    (process.env.RESEND_FROM_EMAIL ?? '').trim() || 'Asimply <onboarding@resend.dev>';
  const notifyEmail =
    (process.env.WAITLIST_NOTIFY_EMAIL ?? '').trim() || 'hello@asimply.in';
  return { enabled: apiKey.length > 0, apiKey, fromEmail, notifyEmail };
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { enabled, apiKey, fromEmail } = getResendConfig();
  if (!enabled) return { ok: false, error: 'RESEND_API_KEY not configured.' };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    if (!res.ok) {
      let detail = `Resend ${res.status}`;
      try {
        const body = await res.json();
        if (body?.message) detail = String(body.message);
      } catch {
        // ignore
      }
      return { ok: false, error: detail };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Email send failed' };
  }
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
