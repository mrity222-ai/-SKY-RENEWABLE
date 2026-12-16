import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import {
  createSubsidyApplication,
  deleteSubsidyApplication,
  getSubsidyApplications,
  getSubsidyCount,
  updateSubsidyStatus,
} from '@/lib/store';
import { saveUploadedFile } from '@/lib/upload';
import { sendSubsidyStatusEmail } from '@/lib/mailer';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const applications = await getSubsidyApplications();
  return NextResponse.json({ applications });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const fullName = String(formData.get('fullName') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const address = String(formData.get('address') || '').trim();
    const monthlyBill = String(formData.get('monthlyBill') || '').trim();

    if (!fullName || !phone || !email || !address || !monthlyBill) {
      return NextResponse.json(
        { error: 'Please complete all required Step 1 fields.' },
        { status: 400 }
      );
    }

    const aadhaarFile = formData.get('aadhaarDoc');
    const panFile = formData.get('panDoc');
    const billFile = formData.get('billDoc');
    const bankFile = formData.get('bankDoc');
    const photoFile = formData.get('photoDoc');

    const aadhaarDocUrl =
      aadhaarFile instanceof File && aadhaarFile.size > 0
        ? await saveUploadedFile(aadhaarFile, 'subsidy')
        : '';
    const panDocUrl =
      panFile instanceof File && panFile.size > 0
        ? await saveUploadedFile(panFile, 'subsidy')
        : '';
    const billDocUrl =
      billFile instanceof File && billFile.size > 0
        ? await saveUploadedFile(billFile, 'subsidy')
        : '';
    const bankDocUrl =
      bankFile instanceof File && bankFile.size > 0
        ? await saveUploadedFile(bankFile, 'subsidy')
        : '';
    const photoUrl =
      photoFile instanceof File && photoFile.size > 0
        ? await saveUploadedFile(photoFile, 'subsidy')
        : '';

    const count = await getSubsidyCount();
    const refId = `SKY-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const emailResult = await sendSubsidyStatusEmail({
      to: email,
      fullName,
      refId,
      status: 'Pending',
      monthlyBill,
    });

    const application = {
      id: `sub-${Date.now()}`,
      refId,
      fullName,
      phone,
      email,
      address,
      monthlyBill,
      aadhaarDocUrl,
      panDocUrl,
      billDocUrl,
      bankDocUrl,
      photoUrl,
      emailSent: emailResult.sent,
      status: 'Pending' as const,
      createdAt: new Date().toISOString(),
    };

    await createSubsidyApplication(application);

    return NextResponse.json(
      { ok: true, application, emailSent: emailResult.sent },
      { status: 201 }
    );
  } catch (err) {
    console.error('Subsidy submit error:', err);
    return NextResponse.json(
      { error: 'Failed to submit subsidy application' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id, status } = await req.json();
  if (
    status !== 'Pending' &&
    status !== 'Verified' &&
    status !== 'Approved' &&
    status !== 'Rejected'
  ) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }
  const item = await updateSubsidyStatus(id, status);
  if (!item) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, application: item });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (id) await deleteSubsidyApplication(id);
  return NextResponse.json({ ok: true });
}
