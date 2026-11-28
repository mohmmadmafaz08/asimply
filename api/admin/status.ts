/**
 * GET /api/admin/status – public, reveals whether ADMIN_PASSWORD is configured (never the password itself)
 */
import type { VercelRequest, VercelResponse } from '../_lib/types.js';
import { getAdminPassword } from '../_lib/auth.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const passcodeSet = Boolean(getAdminPassword());
  return res.status(200).json({
    ok: true,
    requiresClaim: false,
    envPasscodeSet: passcodeSet,
  });
}
