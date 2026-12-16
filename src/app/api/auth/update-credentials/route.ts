import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getAuthenticatedAdminUsername,
  SESSION_COOKIE_NAME,
  updateAdminCredentialsWithOtp,
} from '@/lib/auth';

export async function POST(req: Request) {
  const currentUsername = await getAuthenticatedAdminUsername();
  if (!currentUsername) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { currentPassword, newUsername, newEmail, newPassword, otp } =
      await req.json();

    if (!otp) {
      return NextResponse.json(
        { error: 'OTP is required to apply profile changes.' },
        { status: 400 }
      );
    }

    const result = await updateAdminCredentialsWithOtp({
      currentUsername,
      currentPassword: String(currentPassword || ''),
      newUsername: newUsername ? String(newUsername) : undefined,
      newEmail: newEmail ? String(newEmail) : undefined,
      newPassword: newPassword ? String(newPassword) : undefined,
      otp: String(otp),
    });

    if (!result.ok || !result.username) {
      return NextResponse.json(
        { error: result.error || 'Failed to update credentials' },
        { status: 400 }
      );
    }

    const token = createSessionToken(result.username);
    const res = NextResponse.json({
      ok: true,
      username: result.username,
      email: result.email,
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('Update credentials error:', err);
    return NextResponse.json(
      { error: 'Username may already exist or request is invalid' },
      { status: 400 }
    );
  }
}
