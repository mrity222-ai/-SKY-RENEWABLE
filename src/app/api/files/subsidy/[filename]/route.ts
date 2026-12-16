import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { isAdminAuthenticated } from '@/lib/auth';

const MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { filename } = await params;
  const safeName = path.basename(decodeURIComponent(filename));
  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_MAP[ext];

  if (!contentType) {
    return NextResponse.json({ error: 'Invalid file' }, { status: 400 });
  }

  const privatePath = path.join(process.cwd(), 'storage', 'subsidy', safeName);
  const legacyPublicPath = path.join(process.cwd(), 'public', 'uploads', 'subsidy', safeName);

  let fileBuffer: Buffer | null = null;
  try {
    fileBuffer = await fs.readFile(privatePath);
  } catch {
    try {
      fileBuffer = await fs.readFile(legacyPublicPath);
    } catch {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }
  }

  const { searchParams } = new URL(req.url);
  const isDownload = searchParams.get('download') === '1';

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
      'Content-Disposition': isDownload
        ? `attachment; filename="${safeName}"`
        : `inline; filename="${safeName}"`,
    },
  });
}
