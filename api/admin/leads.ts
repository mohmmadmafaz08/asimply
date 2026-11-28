/**
 * GET    /api/admin/leads              – list all leads (protected)
 * DELETE /api/admin/leads?id=<uuid>    – delete a lead  (protected)
 */
import type { VercelRequest, VercelResponse } from '../_lib/types.js';
import { extractBearerToken, verifyAdminToken } from '../_lib/auth.js';
import { listWaitlistEntries, deleteEntry } from '../_lib/supabase.js';
import { getResendConfig } from '../_lib/email.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const token = extractBearerToken(req.headers.authorization ?? '');
  if (!token || !verifyAdminToken(token)) {
    return res.status(401).json({ ok: false, error: 'Unauthorized. Please sign in.' });
  }

  // ── GET: list leads ───────────────────────────────────────────────────────
  if (req.method === 'GET') {
    try {
      const leads = await listWaitlistEntries();
      const cfg = getResendConfig();
      return res.status(200).json({
        ok: true,
        leads,
        resendConfigured: cfg.enabled,
        notifyEmail: cfg.notifyEmail,
        fromEmail: cfg.fromEmail,
      });
    } catch (err) {
      console.error('[admin/leads] list failed:', err);
      return res.status(500).json({ ok: false, error: 'Could not fetch leads.' });
    }
  }

  // ── DELETE: remove a lead ─────────────────────────────────────────────────
  if (req.method === 'DELETE') {
    const id = typeof req.query?.id === 'string' ? req.query.id : '';
    if (!id) {
      return res.status(400).json({ ok: false, error: 'Missing lead id.' });
    }
    try {
      await deleteEntry(id);
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error('[admin/leads] delete failed:', err);
      return res.status(500).json({ ok: false, error: 'Could not delete lead.' });
    }
  }

  return res.status(405).json({ ok: false, error: 'Method not allowed.' });
}
