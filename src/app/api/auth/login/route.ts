import { NextResponse } from 'next/server';
import {
  clearFailedLogins,
  createSessionToken,
  getLockoutStatus,
  recordFailedLogin,
  SESSION_COOKIE_NAME,
  verifyAdminFromDb,
} from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const forwarded = req.headers.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : 'local';
    const { username, password } = await req.json();
    const cleanUser = String(username || '').trim();
    const userKey = `${clientIp}:${cleanUser.toLowerCase()}`;

    const lockStatus = getLockoutStatus(userKey);
    if (lockStatus.locked) {
      const mins = Math.ceil(lockStatus.remainingSeconds / 60);
      return NextResponse.json(
        {
          error: `Too many failed attempts. Please try again after ${mins} minute(s).`,
          locked: true,
          remainingSeconds: lockStatus.remainingSeconds,
        },
        { status: 429 }
      );
    }

    const isValid = await verifyAdminFromDb(cleanUser, String(password || ''));
    if (!isValid) {
      const result = recordFailedLogin(userKey);
      if (result.locked) {
        return NextResponse.json(
          {
            error:
              'Too many failed password attempts. Login is locked for 15 minutes.',
            locked: true,
            remainingSeconds: result.remainingSeconds,
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          error: `Invalid username or password. ${result.attemptsLeft} attempt(s) remaining.`,
          attemptsLeft: result.attemptsLeft,
        },
        { status: 401 }
      );
    }

    clearFailedLogins(userKey);
    const token = createSessionToken(cleanUser);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
