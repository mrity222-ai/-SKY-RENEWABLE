import { NextResponse } from 'next/server';
import {
  findAdminByIdentifier,
  getAuthenticatedAdminUsername,
} from '@/lib/auth';

export async function GET() {
  const username = await getAuthenticatedAdminUsername();
  if (!username) {
    return NextResponse.json({ authenticated: false });
  }
  const admin = await findAdminByIdentifier(username);
  return NextResponse.json({
    authenticated: true,
    username: admin?.username || username,
    email: admin?.email || '',
  });
}
