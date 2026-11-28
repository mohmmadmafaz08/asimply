/**
 * Lightweight token-based admin auth + rate limiting for Vercel serverless functions.
 *
 * Required env vars:
 *   ADMIN_PASSWORD        – admin login password (never hardcoded or exposed to browser)
 *   ADMIN_SESSION_SECRET  – at least 16 chars, used to sign tokens
 *
 * Tokens are HMAC-signed with a 12-hour expiry.
 * This module is server-only — never imported by browser code.
 */

import { createHmac, timingSafeEqual, createHash } from 'crypto';
import type { VercelRequest } from './types.js';

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

interface RateRecord {
  count: number;
  resetAt: number;
}

const failedAttempts = new Map<string, RateRecord>();

export function getAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? process.env.WAITLIST_ADMIN_PASSCODE ?? '').trim();
}

function sessionSecret(): string {
  const s = (process.env.ADMIN_SESSION_SECRET ?? '').trim();
  if (s.length >= 16) return s;
  const p = getAdminPassword();
  if (p) return createHash('sha256').update(`asimply-session:${p}`).digest('hex');
  throw new Error('ADMIN_SESSION_SECRET is not configured (need >= 16 chars).');
}

export function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  if (Array.isArray(fwd) && fwd.length > 0) {
    return fwd[0].split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  if (!rec) return { allowed: true, retryAfterSeconds: 0 };
  if (now >= rec.resetAt) {
    failedAttempts.delete(ip);
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  if (!rec || now >= rec.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

export function clearFailedAttempts(ip: string): void {
  failedAttempts.delete(ip);
}

export function issueAdminToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 h
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  try {
    const expectedSig = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function verifyPasscode(provided: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export function extractBearerToken(authHeader: string): string {
  if (!authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}
