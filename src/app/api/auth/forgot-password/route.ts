import { NextResponse } from 'next/server';
import { resetAdminPasswordWithOtp } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { identifier, otp, newPassword } = await req.json();
    const result = await resetAdminPasswordWithOtp(
      String(identifier || ''),
      String(otp || ''),
      String(newPassword || '')
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || 'Failed to reset password' },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
