/**
 * Best-effort, per-instance rate limiter.
 *
 * Serverless instances do not share memory, so this only slows bursts that
 * hit the same warm instance. It is NOT a distributed guarantee; configure a
 * Vercel Firewall rate-limit rule on /api/waitlist for real protection.
 */

import { createHash } from 'crypto';
import type { IncomingHttpHeaders } from 'http';

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;
const MAX_TRACKED_CLIENTS = 5_000;

const hits = new Map<string, { count: number; resetAt: number }>();

export function clientKey(headers: IncomingHttpHeaders, fallback: string | undefined): string {
  const forwarded = headers['x-forwarded-for'];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim();
  const realIp = headers['x-real-ip'];
  const ip = first || (Array.isArray(realIp) ? realIp[0] : realIp) || fallback || 'unknown';
  // Hash so raw IPs are never held or logged.
  return createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

/** Returns seconds to wait when the client is over the limit, otherwise 0. */
export function checkRateLimit(key: string, now = Date.now()): number {
  const current = hits.get(key);
  if (!current || now >= current.resetAt) {
    if (hits.size >= MAX_TRACKED_CLIENTS) {
      for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
      if (hits.size >= MAX_TRACKED_CLIENTS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS ? Math.ceil((current.resetAt - now) / 1000) : 0;
}
