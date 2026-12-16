import { NextResponse } from 'next/server';
import {
  changeAdminPasswordInDb,
  getAuthenticatedAdminUsername,
} from '@/lib/auth';

export async function POST(req: Request) {
  const username = await getAuthenticatedAdminUsername();
  if (!username) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { currentPassword, newPassword } = await req.json();
    const result = await changeAdminPasswordInDb(
      username,
      String(currentPassword || ''),
      String(newPassword || '')
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || 'Failed to update password' },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
