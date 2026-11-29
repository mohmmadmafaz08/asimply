/**
 * POST /api/waitlist
 *
 * Vercel serverless function (also mounted by server.ts for local dev, so both
 * environments run the same code). Stores registrations in Google Sheets only.
 * Logs never include email addresses, keys, tokens or auth headers.
 */

import { randomUUID } from 'crypto';
import type { VercelRequest, VercelResponse } from './_lib/types.js';
import { getSheetsConfig, sanitize, SheetsError } from './_lib/google-sheets.js';
import { registerEmail } from './_lib/waitlist-store.js';
import { notifyNewSignup } from './_lib/waitlist-notify.js';
import { checkRateLimit, clientKey } from './_lib/rate-limit.js';
import {
  normalizeAttribution,
  normalizeEmail,
  WAITLIST_MESSAGES,
  type WaitlistErrorCode,
  type WaitlistResponse,
} from '../src/lib/waitlist-contract.js';

function makeLogger(requestId: string) {
  return (stage: string, event: string, extra: Record<string, unknown> = {}) => {
    const line = JSON.stringify({ scope: 'waitlist', requestId, stage, event, ...extra });
    if (event === 'failed') console.error(line);
    else console.info(line);
  };
}

function send(res: VercelResponse, httpStatus: number, body: WaitlistResponse) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(httpStatus).json(body);
}

function fail(res: VercelResponse, httpStatus: number, code: WaitlistErrorCode, error: string = WAITLIST_MESSAGES.generic) {
  return send(res, httpStatus, { ok: false, code, error });
}

function readBody(body: unknown): Record<string, unknown> {
  let parsed = body;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch { return {}; }
  }
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const vercelId = req.headers['x-vercel-id'];
  const requestId = (Array.isArray(vercelId) ? vercelId[0] : vercelId) || randomUUID();
  const log = makeLogger(requestId);
  log('request', 'received', { method: req.method });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(res, 405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
  }

  const retryAfter = checkRateLimit(clientKey(req.headers, req.socket?.remoteAddress));
  if (retryAfter > 0) {
    log('rate_limit', 'blocked');
    res.setHeader('Retry-After', String(retryAfter));
    return fail(res, 429, 'RATE_LIMITED', WAITLIST_MESSAGES.rateLimited);
  }

  const fields = readBody(req.body);
  // "entry" is what the previous frontend bundle sent; keep accepting it.
  const email = normalizeEmail(fields.email ?? fields.entry);
  if (!email) {
    log('validation', 'invalid_email');
    return fail(res, 400, 'INVALID_EMAIL', WAITLIST_MESSAGES.invalidEmail);
  }
  log('validation', 'ok');

  try {
    const cfg = getSheetsConfig();
    log('config', 'ok');

    const result = await registerEmail(cfg, email, normalizeAttribution(fields.utm), log);

    if (result.status === 'joined' && result.joinedAt) {
      const notified = await notifyNewSignup(email, result.joinedAt).catch(() => ({ team: false, welcome: false }));
      log('notify', notified ? 'sent' : 'disabled', notified ?? {});
    }

    log('complete', result.status);
    return result.status === 'joined'
      ? send(res, 201, { ok: true, status: 'joined', message: WAITLIST_MESSAGES.joined })
      : send(res, 200, { ok: true, status: 'already_joined', message: WAITLIST_MESSAGES.alreadyJoined });
  } catch (err) {
    if (err instanceof SheetsError) {
      log(err.stage, 'failed', { error: err.message, httpStatus: err.httpStatus, googleStatus: err.googleStatus });
      return err.stage === 'config'
        ? fail(res, 503, 'NOT_CONFIGURED')
        : fail(res, 502, 'STORAGE_UNAVAILABLE');
    }
    log('unexpected', 'failed', { error: sanitize(err instanceof Error ? err.message : String(err)) });
    return fail(res, 500, 'INTERNAL_ERROR');
  }
}
