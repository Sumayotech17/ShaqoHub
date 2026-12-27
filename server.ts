import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Non-public server-only store for a one-time claimed admin credential hash (never plaintext)
const DATA_DIR = path.resolve(__dirname, 'data');
const ADMIN_STORE_PATH = path.resolve(DATA_DIR, 'admin.json');

interface StoredAdminCredential {
  emailHash: string;
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

interface AdminSession {
  email: string;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const sessions = new Map<string, AdminSession>();

// Simple per-IP failed login limiter (max 10 attempts per 10 minutes)
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 10 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(key: string): boolean {
  const entry = failedAttempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failedAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailures(key: string): void {
  failedAttempts.delete(key);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashValueScrypt(value: string, saltHex: string): Buffer {
  return crypto.scryptSync(value, Buffer.from(saltHex, 'hex'), 64);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function readEnvAdmin(): { email: string; password: string } | null {
  const email = (process.env.ADMIN_EMAIL || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || !password) return null;
  return { email: normalizeEmail(email), password };
}

function readClaimedAdmin(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_STORE_PATH)) return null;
    const raw = fs.readFileSync(ADMIN_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminCredential;
    if (!parsed.emailHash || !parsed.salt || !parsed.passwordHash) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveClaimedAdmin(cred: StoredAdminCredential): boolean {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    const fd = fs.openSync(ADMIN_STORE_PATH, 'wx', 0o600);
    fs.writeFileSync(fd, JSON.stringify(cred), 'utf8');
    fs.closeSync(fd);
    return true;
  } catch {
    return false;
  }
}

function createSession(email: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { email, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function getActiveSession(token: string | null): AdminSession | null {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return session;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Check whether admin credentials are configured (never exposes email or hash)
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envAdmin = readEnvAdmin();
    if (envAdmin) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    const claimed = readClaimedAdmin();
    if (claimed) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'unconfigured' });
  });

  // One-time admin credential claim (locked once env is set or already claimed)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (readEnvAdmin() || readClaimedAdmin()) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }

    const email = typeof req.body?.email === 'string' ? normalizeEmail(req.body.email) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashValueScrypt(password, salt).toString('hex');
    const emailHash = sha256Hex(email);

    const saved = saveClaimedAdmin({
      emailHash,
      salt,
      passwordHash,
      claimedAt: new Date().toISOString(),
    });

    if (!saved) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }

    const token = createSession(email);
    res.status(201).json({ token, email });
  });

  // Server-side admin login (env credentials always take precedence over claimed hash)
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    if (isRateLimited(clientKey)) {
      res.status(429).json({ error: 'Too many failed attempts. Please wait 10 minutes and try again.' });
      return;
    }

    const email = typeof req.body?.email === 'string' ? normalizeEmail(req.body.email) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envAdmin = readEnvAdmin();
    if (envAdmin) {
      const emailOk = timingSafeHexEqual(sha256Hex(email), sha256Hex(envAdmin.email));
      const salt = crypto.randomBytes(16).toString('hex');
      const expected = hashValueScrypt(envAdmin.password, salt);
      const actual = hashValueScrypt(password, salt);
      const passOk = crypto.timingSafeEqual(expected, actual);

      if (emailOk && passOk) {
        clearFailures(clientKey);
        const token = createSession(envAdmin.email);
        res.json({ token, email: envAdmin.email });
        return;
      }

      recordFailure(clientKey);
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }

    const claimed = readClaimedAdmin();
    if (!claimed) {
      res.status(409).json({ error: 'Admin account is not set up yet.' });
      return;
    }

    const emailOk = timingSafeHexEqual(sha256Hex(email), claimed.emailHash);
    const derivedHex = hashValueScrypt(password, claimed.salt).toString('hex');
    const passOk = timingSafeHexEqual(derivedHex, claimed.passwordHash);

    if (emailOk && passOk) {
      clearFailures(clientKey);
      const token = createSession(email);
      res.json({ token, email });
      return;
    }

    recordFailure(clientKey);
    res.status(401).json({ error: 'Invalid admin email or password.' });
  });

  app.get('/api/admin/verify', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = getActiveSession(token);
    if (!session) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, email: session.email });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Frontend middleware / static serving
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShaqoHub server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ShaqoHub server:', err);
  process.exit(1);
});
