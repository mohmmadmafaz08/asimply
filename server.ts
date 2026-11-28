import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const WAITLIST_FILE = path.resolve(DATA_DIR, 'waitlist.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 16
    ? process.env.ADMIN_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface WaitlistRecord {
  id: string;
  entry: string;
  type: 'email' | 'domain';
  createdAt: string;
  notifiedOwner?: boolean;
  welcomeEmailSent?: boolean;
  emailError?: string;
  lastFollowUpAt?: string;
  followUpCount?: number;
}

interface AdminCredentialStore {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readWaitlist(): WaitlistRecord[] {
  try {
    if (!fs.existsSync(WAITLIST_FILE)) return [];
    const raw = fs.readFileSync(WAITLIST_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWaitlist(records: WaitlistRecord[]): void {
  ensureDataDir();
  fs.writeFileSync(WAITLIST_FILE, JSON.stringify(records, null, 2), 'utf8');
}

function readAdminCreds(): AdminCredentialStore | null {
  try {
    if (!fs.existsSync(ADMIN_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeAdminCreds(creds: AdminCredentialStore): void {
  ensureDataDir();
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(creds, null, 2), 'utf8');
}

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): AdminCredentialStore {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived, claimedAt: new Date().toISOString() };
}

function verifyScrypt(password: string, creds: AdminCredentialStore): boolean {
  try {
    const derived = crypto.scryptSync(password, creds.salt, 64);
    const stored = Buffer.from(creds.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function verifyPlainSafe(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function issueAdminToken(): string {
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ ok: false, error: 'Unauthorized. Please sign in to view waitlist leads.' });
    return;
  }
  next();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getResendConfig() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromEmail = (process.env.RESEND_FROM_EMAIL || '').trim() || 'Asimply <onboarding@resend.dev>';
  const notifyEmail = (process.env.WAITLIST_NOTIFY_EMAIL || '').trim() || 'hello@asimply.in';
  return {
    enabled: apiKey.length > 0,
    apiKey,
    fromEmail,
    notifyEmail,
  };
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { enabled, apiKey, fromEmail } = getResendConfig();
  if (!enabled) {
    return { ok: false, error: 'RESEND_API_KEY is not configured in Secrets.' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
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

    if (!response.ok) {
      let detail = `Resend returned ${response.status}`;
      try {
        const body = await response.json();
        if (body && typeof body.message === 'string') {
          detail = body.message;
        }
      } catch {
        // ignore parse failure
      }
      return { ok: false, error: detail };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to reach Resend API',
    };
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

function normalizeEntry(raw: string): { valid: boolean; entry: string; type: 'email' | 'domain' } {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 254) {
    return { valid: false, entry: '', type: 'email' };
  }

  if (EMAIL_RE.test(trimmed)) {
    return { valid: true, entry: trimmed, type: 'email' };
  }

  const strippedDomain = trimmed
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/.*$/, '');

  if (DOMAIN_RE.test(strippedDomain)) {
    return { valid: true, entry: strippedDomain, type: 'domain' };
  }

  return { valid: false, entry: '', type: 'email' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/waitlist/count', (_req, res) => {
    const records = readWaitlist();
    res.json({ count: records.length });
  });

  app.post('/api/waitlist', async (req, res) => {
    const rawInput =
      typeof req.body?.entry === 'string'
        ? req.body.entry
        : typeof req.body?.email === 'string'
        ? req.body.email
        : '';

    const normalized = normalizeEntry(rawInput);
    if (!normalized.valid) {
      res.status(400).json({
        ok: false,
        error: 'Please enter a valid work email address or website domain.',
      });
      return;
    }

    const records = readWaitlist();
    const existingIndex = records.findIndex((item) => item.entry === normalized.entry);

    if (existingIndex !== -1) {
      res.status(200).json({
        ok: true,
        alreadyJoined: true,
        entry: normalized.entry,
        type: normalized.type,
        position: existingIndex + 1,
        message: "You're already on the waitlist.",
      });
      return;
    }

    const newRecord: WaitlistRecord = {
      id: crypto.randomUUID(),
      entry: normalized.entry,
      type: normalized.type,
      createdAt: new Date().toISOString(),
    };

    const position = records.length + 1;
    const resendCfg = getResendConfig();

    if (resendCfg.enabled) {
      const safeEntry = escapeHtml(newRecord.entry);
      const safeType = escapeHtml(newRecord.type);
      const safeTime = escapeHtml(newRecord.createdAt);

      // 1. Notify official team inbox (hello@asimply.in)
      const ownerNotify = await sendResendEmail({
        to: resendCfg.notifyEmail,
        subject: `New Asimply waitlist signup (#${position}): ${newRecord.entry}`,
        replyTo: newRecord.type === 'email' ? newRecord.entry : undefined,
        text: `New waitlist lead (#${position})\nEntry: ${newRecord.entry}\nType: ${newRecord.type}\nJoined: ${newRecord.createdAt}`,
        html: `
          <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
            <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">New Waitlist Lead · #${position}</p>
            <h2 style="font-size:22px;margin:0 0 16px;">${safeEntry}</h2>
            <p style="font-size:14px;color:#6E6670;margin:0 0 6px;"><strong>Type:</strong> ${safeType}</p>
            <p style="font-size:14px;color:#6E6670;margin:0;"><strong>Joined:</strong> ${safeTime}</p>
          </div>
        `,
      });
      newRecord.notifiedOwner = ownerNotify.ok;
      if (!ownerNotify.ok && ownerNotify.error) {
        newRecord.emailError = ownerNotify.error;
      }

      // 2. Send welcome confirmation to subscriber if an email address was provided
      if (newRecord.type === 'email') {
        const welcome = await sendResendEmail({
          to: newRecord.entry,
          subject: "You're on the Asimply waitlist",
          replyTo: resendCfg.notifyEmail,
          text: `Thanks for joining the Asimply waitlist!\n\nYou're spot #${position} in line. We'll email you at ${newRecord.entry} as soon as your workspace invite is ready.\n\n— Team Asimply`,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
              <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">Asimply Waitlist</p>
              <h2 style="font-size:22px;margin:0 0 12px;">You're on the list (#${position})</h2>
              <p style="font-size:15px;line-height:1.6;color:#6E6670;margin:0 0 16px;">
                Thanks for joining Asimply. We're onboarding teams gradually and will reach out to <strong>${safeEntry}</strong> as soon as early access opens for your website.
              </p>
              <p style="font-size:13px;color:#6E6670;margin:0;">Reply directly to this email anytime if you have questions.</p>
            </div>
          `,
        });
        newRecord.welcomeEmailSent = welcome.ok;
      }
    }

    records.push(newRecord);
    writeWaitlist(records);

    res.status(201).json({
      ok: true,
      alreadyJoined: false,
      entry: newRecord.entry,
      type: newRecord.type,
      position,
      welcomeEmailSent: Boolean(newRecord.welcomeEmailSent),
      message: "You're on the waitlist! We'll reach out soon.",
    });
  });

  const loginAttempts = new Map<string, { count: number; resetAt: number }>();

  // Admin auth status (public, returns no secrets or leads)
  app.get('/api/admin/status', (_req, res) => {
    const envPasscodeSet = Boolean((process.env.ADMIN_PASSWORD || process.env.WAITLIST_ADMIN_PASSCODE || '').trim());
    const stored = readAdminCreds();
    res.json({
      ok: true,
      requiresClaim: !envPasscodeSet && !stored,
      envPasscodeSet,
    });
  });

  // First-run admin password claim (only works when ADMIN_PASSWORD / WAITLIST_ADMIN_PASSCODE is unset and no admin exists yet)
  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSWORD || process.env.WAITLIST_ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      res.status(403).json({ ok: false, error: 'Admin password is configured via environment secret.' });
      return;
    }
    if (readAdminCreds()) {
      res.status(409).json({ ok: false, error: 'Admin access has already been claimed. Please sign in.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Choose a password with at least 6 characters.' });
      return;
    }
    const creds = hashPassword(password);
    writeAdminCreds(creds);
    const token = issueAdminToken();
    res.status(201).json({ ok: true, token });
  });

  // Admin sign-in (with rate limiting)
  app.post('/api/admin/auth', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const attempt = loginAttempts.get(ip);
    if (attempt && now < attempt.resetAt && attempt.count >= 5) {
      const retryAfter = Math.max(1, Math.ceil((attempt.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        ok: false,
        error: `Too many failed login attempts. Try again in ${Math.ceil(retryAfter / 60)} minute(s).`,
      });
      return;
    }
    if (attempt && now >= attempt.resetAt) {
      loginAttempts.delete(ip);
    }

    const recordFail = () => {
      const cur = loginAttempts.get(ip);
      if (!cur || now >= cur.resetAt) {
        loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      } else {
        cur.count += 1;
      }
    };

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ ok: false, error: 'Enter your admin password.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSWORD || process.env.WAITLIST_ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      if (!verifyPlainSafe(password, envPasscode)) {
        recordFail();
        res.status(401).json({ ok: false, error: 'Incorrect password.' });
        return;
      }
      loginAttempts.delete(ip);
      res.json({ ok: true, token: issueAdminToken() });
      return;
    }

    const stored = readAdminCreds();
    if (!stored) {
      res.status(400).json({ ok: false, error: 'Set an admin password first.' });
      return;
    }

    if (!verifyScrypt(password, stored)) {
      recordFail();
      res.status(401).json({ ok: false, error: 'Incorrect password.' });
      return;
    }

    loginAttempts.delete(ip);
    res.json({ ok: true, token: issueAdminToken() });
  });

  // Protected: list all leads
  app.get('/api/admin/leads', requireAdmin, (_req, res) => {
    const records = readWaitlist().slice().reverse();
    const cfg = getResendConfig();
    res.json({
      ok: true,
      leads: records,
      resendConfigured: cfg.enabled,
      notifyEmail: cfg.notifyEmail,
      fromEmail: cfg.fromEmail,
    });
  });

  // Protected: send a Resend follow-up email to a lead
  app.post('/api/admin/leads/:id/followup', requireAdmin, async (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (!subject || subject.length > 160) {
      res.status(400).json({ ok: false, error: 'Provide an email subject (max 160 characters).' });
      return;
    }
    if (!message || message.length > 4000) {
      res.status(400).json({ ok: false, error: 'Provide a follow-up message.' });
      return;
    }

    const records = readWaitlist();
    const record = records.find((item) => item.id === id);
    if (!record) {
      res.status(404).json({ ok: false, error: 'Lead not found.' });
      return;
    }
    if (record.type !== 'email') {
      res.status(400).json({ ok: false, error: 'This lead submitted a domain without an email address.' });
      return;
    }

    const cfg = getResendConfig();
    const safeHtmlBody = escapeHtml(message).replace(/\n/g, '<br />');
    const result = await sendResendEmail({
      to: record.entry,
      subject,
      replyTo: cfg.notifyEmail,
      text: message,
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
          <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 12px;">Asimply</p>
          <div style="font-size:15px;line-height:1.65;color:#2E1F27;">${safeHtmlBody}</div>
        </div>
      `,
    });

    if (!result.ok) {
      res.status(502).json({ ok: false, error: result.error || 'Failed to send email via Resend.' });
      return;
    }

    record.lastFollowUpAt = new Date().toISOString();
    record.followUpCount = (record.followUpCount || 0) + 1;
    writeWaitlist(records);

    res.json({ ok: true, lead: record });
  });

  // Protected: delete a lead
  app.delete('/api/admin/leads/:id', requireAdmin, (req, res) => {
    const id = typeof req.params.id === 'string' ? req.params.id : '';
    const records = readWaitlist();
    const next = records.filter((item) => item.id !== id);
    if (next.length === records.length) {
      res.status(404).json({ ok: false, error: 'Lead not found.' });
      return;
    }
    writeWaitlist(next);
    res.json({ ok: true });
  });

  // Protected: send a test email to hello@asimply.in to confirm Resend Secret & domain setup
  app.post('/api/admin/test-email', requireAdmin, async (_req, res) => {
    const cfg = getResendConfig();
    if (!cfg.enabled) {
      res.status(400).json({
        ok: false,
        error: 'RESEND_API_KEY is not set in AI Studio Secrets yet.',
      });
      return;
    }

    const result = await sendResendEmail({
      to: cfg.notifyEmail,
      subject: 'Asimply Resend connection test',
      text: `Resend is connected! Notifications from the Asimply waitlist will arrive at ${cfg.notifyEmail}.`,
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;color:#2E1F27;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e2dc;border-radius:12px;">
          <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0A35FF;margin:0 0 8px;">Resend Connected</p>
          <h2 style="font-size:20px;margin:0 0 12px;">Waitlist notifications are active</h2>
          <p style="font-size:14px;color:#6E6670;margin:0;">New signups from the Asimply landing page will now notify <strong>${escapeHtml(cfg.notifyEmail)}</strong>.</p>
        </div>
      `,
    });

    if (!result.ok) {
      res.status(502).json({ ok: false, error: result.error || 'Resend rejected the test email.' });
      return;
    }

    res.json({ ok: true, message: `Test email sent to ${cfg.notifyEmail}` });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Asimply server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
