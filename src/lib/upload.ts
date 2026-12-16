import fs from 'fs/promises';
import path from 'path';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

export async function saveUploadedFile(
  file: File,
  subfolder: 'subsidy' | 'installations' | 'clients' | 'blogs'
): Promise<string> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File size exceeds 10 MB limit.');
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error('Unsupported file type. Only JPG, PNG, WEBP, and PDF are allowed.');
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeOriginal = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeOriginal}`;

  // Store sensitive subsidy KYC documents outside public/ and serve via auth-gated API
  if (subfolder === 'subsidy') {
    const privateDir = path.join(process.cwd(), 'storage', 'subsidy');
    await fs.mkdir(privateDir, { recursive: true });
    await fs.writeFile(path.join(privateDir, uniqueName), buffer);
    return `/api/files/subsidy/${encodeURIComponent(uniqueName)}`;
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', subfolder);
  await fs.mkdir(uploadDir, { recursive: true });

  const filePath = path.join(uploadDir, uniqueName);
  await fs.writeFile(filePath, buffer);

  return `/uploads/${subfolder}/${uniqueName}`;
}
