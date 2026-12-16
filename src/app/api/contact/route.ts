import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createContactQuery,
  deleteContactQuery,
  getContactQueries,
  updateContactQueryStatus,
} from '@/lib/store';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const queries = await getContactQueries();
  return NextResponse.json({ queries });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newQuery = {
      id: `cq-${Date.now()}`,
      firstName: String(body.firstName || '').trim(),
      lastName: String(body.lastName || '').trim(),
      email: String(body.email || '').trim(),
      phone: String(body.phone || '').trim(),
      solution: String(body.solution || 'Residential Installation').trim(),
      message: String(body.message || '').trim(),
      status: 'New' as const,
      createdAt: new Date().toISOString(),
    };
    await createContactQuery(newQuery);
    return NextResponse.json({ ok: true, query: newQuery }, { status: 201 });
  } catch (err) {
    console.error('Contact POST error:', err);
    return NextResponse.json({ error: 'Failed to submit inquiry' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id, status } = await req.json();
  if (status !== 'New' && status !== 'Contacted' && status !== 'Closed') {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }
  const item = await updateContactQueryStatus(id, status);
  if (!item) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, query: item });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) await deleteContactQuery(id);
  return NextResponse.json({ ok: true });
}
