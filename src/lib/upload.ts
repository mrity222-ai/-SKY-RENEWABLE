import fs from 'fs/promises';
import path from 'path';

export async function saveUploadedFile(
  file: File,
  subfolder: 'subsidy' | 'installations' | 'clients' | 'blogs'
): Promise<string> {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeOriginal = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeOriginal}`;

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', subfolder);
  await fs.mkdir(uploadDir, { recursive: true });

  const filePath = path.join(uploadDir, uniqueName);
  await fs.writeFile(filePath, buffer);

  return `/uploads/${subfolder}/${uniqueName}`;
}
