import { NextResponse } from 'next/server';
import {
  createAdminOtp,
  getAuthenticatedAdminUsername,
} from '@/lib/auth';
import { sendAdminOtpEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { identifier, purpose } = await req.json();
    const cleanPurpose: 'login' | 'reset' | 'profile_update' =
      purpose === 'reset'
        ? 'reset'
        : purpose === 'profile_update'
          ? 'profile_update'
          : 'login';

    let targetIdentifier = String(identifier || '');
    if (cleanPurpose === 'profile_update') {
      const authUser = await getAuthenticatedAdminUsername();
      if (!authUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      targetIdentifier = authUser;
    }

    const otpResult = await createAdminOtp(targetIdentifier, cleanPurpose);
    if (!otpResult.ok || !otpResult.otp || !otpResult.email || !otpResult.username) {
      return NextResponse.json(
        { error: otpResult.error || 'Account not found' },
        { status: 404 }
      );
    }

    const emailRes = await sendAdminOtpEmail({
      to: otpResult.email,
      otp: otpResult.otp,
      purpose: cleanPurpose,
      username: otpResult.username,
    });

    if (!emailRes.sent) {
      return NextResponse.json(
        { error: emailRes.reason || 'Failed to send OTP email' },
        { status: 500 }
      );
    }

    const [localPart, domain] = otpResult.email.split('@');
    const maskedEmail = `${localPart.slice(0, 2)}***@${domain}`;

    return NextResponse.json({ ok: true, maskedEmail });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
