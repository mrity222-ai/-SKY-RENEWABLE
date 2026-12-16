import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createInstallation,
  deleteInstallation,
  getInstallations,
} from '@/lib/store';
import { saveUploadedFile } from '@/lib/upload';

export async function GET() {
  const installations = await getInstallations();
  return NextResponse.json({
    installations,
    totalCount: installations.length,
  });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const title = String(formData.get('title') || '').trim();
    const location = String(formData.get('location') || '').trim();
    const capacityKw = String(formData.get('capacityKw') || '').trim();
    const imageFile = formData.get('image');
    const imageUrlInput = String(formData.get('imageUrl') || '').trim();

    const imageUrl =
      imageFile instanceof File && imageFile.size > 0
        ? await saveUploadedFile(imageFile, 'installations')
        : imageUrlInput || '/ab/1.jpg';

    if (!title || !location) {
      return NextResponse.json(
        { error: 'Title and location are required' },
        { status: 400 }
      );
    }

    const item = {
      id: `inst-${Date.now()}`,
      title,
      location,
      capacityKw: capacityKw || '5 kW',
      imageUrl,
      createdAt: new Date().toISOString(),
    };
    await createInstallation(item);
    return NextResponse.json({ ok: true, installation: item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to add installation' },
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
  if (id) await deleteInstallation(id);
  return NextResponse.json({ ok: true });
}
