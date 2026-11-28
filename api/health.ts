/**
 * GET /api/health
 *
 * Public health-check endpoint.
 */
import type { VercelRequest, VercelResponse } from './_lib/types.js';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json({ ok: true, ts: new Date().toISOString() });
}
