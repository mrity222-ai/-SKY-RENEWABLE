import crypto from 'crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'sky_admin_session';

const ADMIN_USER = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'sky@2026';
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || 'sky-renewable-admin-secret-key-2026';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

interface LoginAttemptRecord {
  attempts: number;
  lockedUntil: number;
}

const globalForAuth = globalThis as unknown as {
  __skyLoginAttempts?: Map<string, LoginAttemptRecord>;
};

const loginAttempts =
  globalForAuth.__skyLoginAttempts || new Map<string, LoginAttemptRecord>();
globalForAuth.__skyLoginAttempts = loginAttempts;

export function getLockoutStatus(key: string): {
  locked: boolean;
  remainingSeconds: number;
  attemptsLeft: number;
} {
  const record = loginAttempts.get(key);
  if (!record) {
    return { locked: false, remainingSeconds: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
  }
  const now = Date.now();
  if (record.lockedUntil > now) {
    return {
      locked: true,
      remainingSeconds: Math.ceil((record.lockedUntil - now) / 1000),
      attemptsLeft: 0,
    };
  }
  if (record.lockedUntil > 0 && record.lockedUntil <= now) {
    loginAttempts.delete(key);
    return { locked: false, remainingSeconds: 0, attemptsLeft: MAX_FAILED_ATTEMPTS };
  }
  return {
    locked: false,
    remainingSeconds: 0,
    attemptsLeft: Math.max(0, MAX_FAILED_ATTEMPTS - record.attempts),
  };
}

export function recordFailedLogin(key: string): {
  locked: boolean;
  remainingSeconds: number;
  attemptsLeft: number;
} {
  const current = loginAttempts.get(key) || { attempts: 0, lockedUntil: 0 };
  const nextAttempts = current.attempts + 1;
  if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    loginAttempts.set(key, { attempts: nextAttempts, lockedUntil });
    return {
      locked: true,
      remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      attemptsLeft: 0,
    };
  }
  loginAttempts.set(key, { attempts: nextAttempts, lockedUntil: 0 });
  return {
    locked: false,
    remainingSeconds: 0,
    attemptsLeft: MAX_FAILED_ATTEMPTS - nextAttempts,
  };
}

export function clearFailedLogins(key: string): void {
  loginAttempts.delete(key);
}

function signPayload(payload: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex');
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  return username === ADMIN_USER && password === ADMIN_PASS;
}

export function createSessionToken(username: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${username}:${exp}`;
  const sig = signPayload(payload);
  return Buffer.from(`${payload}:${sig}`).toString('base64');
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return false;
    const [username, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!username || Number.isNaN(exp) || Date.now() > exp) return false;
    const expectedSig = signPayload(`${username}:${expStr}`);
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
