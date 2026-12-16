import crypto from 'crypto';
import { cookies } from 'next/headers';
import { RowDataPacket } from 'mysql2/promise';
import { ensureSchema } from './db';

export const SESSION_COOKIE_NAME = 'sky_admin_session';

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

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function verifyAdminFromDb(
  username: string,
  password: string
): Promise<boolean> {
  const cleanUser = username.trim();
  if (!cleanUser || !password) return false;
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT username, password_hash FROM admin_users WHERE username = ? LIMIT 1',
    [cleanUser]
  );
  if (!rows[0]) return false;
  return verifyPasswordHash(password, String(rows[0].password_hash));
}

export async function changeAdminPasswordInDb(
  username: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters.' };
  }
  const valid = await verifyAdminFromDb(username, currentPassword);
  if (!valid) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const pool = await ensureSchema();
  const newHash = hashPassword(newPassword);
  await pool.query('UPDATE admin_users SET password_hash = ? WHERE username = ?', [
    newHash,
    username,
  ]);
  return { ok: true };
}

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

export function createSessionToken(username: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${username}:${exp}`;
  const sig = signPayload(payload);
  return Buffer.from(`${payload}:${sig}`).toString('base64');
}

export function getSessionUsername(token: string | undefined): string | null {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return null;
    const [username, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!username || Number.isNaN(exp) || Date.now() > exp) return null;
    const expectedSig = signPayload(`${username}:${expStr}`);
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return null;
    }
    return username;
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined): boolean {
  return getSessionUsername(token) !== null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getAuthenticatedAdminUsername(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getSessionUsername(token);
}
