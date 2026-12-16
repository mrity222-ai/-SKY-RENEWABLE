import { NextResponse } from 'next/server';
import {
  clearFailedLogins,
  createSessionToken,
  getLockoutStatus,
  recordFailedLogin,
  SESSION_COOKIE_NAME,
  verifyAdminOtp,
} from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const forwarded = req.headers.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : 'local';
    const { identifier, otp } = await req.json();
    const cleanId = String(identifier || '').trim();
    const userKey = `${clientIp}:otp:${cleanId.toLowerCase()}`;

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

    const result = await verifyAdminOtp(cleanId, String(otp || ''), 'login');
    if (!result.ok || !result.username) {
      const lock = recordFailedLogin(userKey);
      if (lock.locked) {
        return NextResponse.json(
          {
            error: 'Too many failed OTP attempts. Login is locked for 15 minutes.',
            locked: true,
            remainingSeconds: lock.remainingSeconds,
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: result.error || 'Invalid OTP', attemptsLeft: lock.attemptsLeft },
        { status: 401 }
      );
    }

    clearFailedLogins(userKey);
    const token = createSessionToken(result.username);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
