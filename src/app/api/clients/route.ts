import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createClient, deleteClient, getClients } from '@/lib/store';
import { saveUploadedFile } from '@/lib/upload';

export async function GET() {
  const clients = await getClients();
  return NextResponse.json({ clients });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const name = String(formData.get('name') || '').trim();
    const location = String(formData.get('location') || '').trim();
    const systemSize = String(formData.get('systemSize') || '').trim();
    const review = String(formData.get('review') || '').trim();
    const imageFile = formData.get('image');
    const imageUrlInput = String(formData.get('imageUrl') || '').trim();

    const imageUrl =
      imageFile instanceof File && imageFile.size > 0
        ? await saveUploadedFile(imageFile, 'clients')
        : imageUrlInput || '/ab/1.jpg';

    if (!name || !location) {
      return NextResponse.json(
        { error: 'Client name and location are required' },
        { status: 400 }
      );
    }

    const item = {
      id: `cli-${Date.now()}`,
      name,
      location,
      systemSize: systemSize || '5 kW Residential',
      imageUrl,
      review,
      createdAt: new Date().toISOString(),
    };
    await createClient(item);
    return NextResponse.json({ ok: true, client: item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to upload client' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) await deleteClient(id);
  return NextResponse.json({ ok: true });
}
