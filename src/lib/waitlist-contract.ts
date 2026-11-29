/**
 * Waitlist contract shared by the browser form and the /api/waitlist function.
 * Keep this file dependency-free: it is imported from both sides.
 */

export const WAITLIST_MESSAGES = {
  joined: "You're on the list! We'll be in touch when Asimply is ready.",
  alreadyJoined: "You're already on our waitlist. Stay tuned for updates!",
  invalidEmail: 'Please enter a valid email address.',
  rateLimited: 'Too many attempts. Please wait a minute and try again.',
  generic: 'Something went wrong. Please try again.',
} as const;

export type WaitlistSuccessStatus = 'joined' | 'already_joined';

export type WaitlistErrorCode =
  | 'INVALID_EMAIL'
  | 'METHOD_NOT_ALLOWED'
  | 'RATE_LIMITED'
  | 'NOT_CONFIGURED'
  | 'STORAGE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export type WaitlistResponse =
  | { ok: true; status: WaitlistSuccessStatus; message: string }
  | { ok: false; code: WaitlistErrorCode; error: string };

const MAX_EMAIL_LENGTH = 254;
const LOCAL_PART_RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** Trims and lowercases. Returns null when the value is not a plausible email address. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL_LENGTH) return null;

  const at = email.lastIndexOf('@');
  if (at <= 0 || at !== email.indexOf('@')) return null;

  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length > 64 || !LOCAL_PART_RE.test(local)) return null;

  const labels = domain.split('.');
  if (labels.length < 2 || !labels.every((label) => DOMAIN_LABEL_RE.test(label))) return null;
  if (!/^[a-z]{2,}$/.test(labels[labels.length - 1])) return null;

  return email;
}
