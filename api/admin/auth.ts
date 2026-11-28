/**
 * GET  /api/admin/auth     – status check
 * POST /api/admin/auth     – verify ADMIN_PASSWORD with rate limiting and issue a 12-hour token
 */
import type { VercelRequest, VercelResponse } from '../_lib/types.js';
import {
  checkRateLimit,
  clearFailedAttempts,
  getAdminPassword,
  getClientIp,
  issueAdminToken,
  recordFailedAttempt,
  verifyPasscode,
} from '../_lib/auth.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const passwordSet = Boolean(getAdminPassword());

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      requiresClaim: false,
      envPasscodeSet: passwordSet,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    const mins = Math.ceil(limit.retryAfterSeconds / 60);
    return res.status(429).json({
      ok: false,
      error: `Too many failed login attempts. Please try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (!password) {
    return res.status(400).json({ ok: false, error: 'Enter your admin password.' });
  }

  if (!passwordSet) {
    return res.status(503).json({
      ok: false,
      error: 'ADMIN_PASSWORD is not configured on the server.',
    });
  }

  if (!verifyPasscode(password)) {
    recordFailedAttempt(ip);
    return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  }

  clearFailedAttempts(ip);

  try {
    const token = issueAdminToken();
    return res.status(200).json({ ok: true, token });
  } catch (err) {
    console.error('[admin/auth] Token issue failed:', err);
    return res.status(500).json({ ok: false, error: 'Could not issue session token.' });
  }
}
