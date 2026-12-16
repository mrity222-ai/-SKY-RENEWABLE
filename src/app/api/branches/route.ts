import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createBranch,
  deleteBranch,
  getBranches,
  updateBranch,
} from '@/lib/store';

export async function GET() {
  const branches = await getBranches();
  return NextResponse.json({ branches });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const label = String(body.label || name).trim();
    const address = String(body.address || '').trim();
    const phone = String(body.phone || '').trim();

    if (!name || !address || !phone) {
      return NextResponse.json(
        { error: 'Branch name, address, and phone are required' },
        { status: 400 }
      );
    }

    const branch = {
      id: `br-${Date.now()}`,
      name,
      label,
      address,
      phone,
      whatsapp: String(body.whatsapp || phone.replace(/[^0-9]/g, '')).trim(),
      email: String(body.email || 'skyrenewable06@gmail.com').trim(),
      timings: String(body.timings || 'Mon - Sat: 9:00 AM - 7:00 PM').trim(),
      warrantyInfo: String(
        body.warrantyInfo || 'Warranty & Solar Service Desk'
      ).trim(),
      mapUrl: String(body.mapUrl || '').trim(),
      isHeadOffice: Boolean(body.isHeadOffice),
      createdAt: new Date().toISOString(),
    };

    await createBranch(branch);
    return NextResponse.json({ ok: true, branch }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to add branch' },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const branch = await updateBranch(body.id, body);
    if (!branch) {
      return NextResponse.json({ error: 'Branch not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, branch });
  } catch {
    return NextResponse.json(
      { error: 'Failed to update branch' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) await deleteBranch(id);
  return NextResponse.json({ ok: true });
}
