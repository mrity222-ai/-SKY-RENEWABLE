import { RowDataPacket } from 'mysql2/promise';
import { ensureSchema } from './db';

export interface ContactQuery {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  solution: string;
  message: string;
  status: 'New' | 'Contacted' | 'Closed';
  createdAt: string;
}

export interface SubsidyApplication {
  id: string;
  refId: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  monthlyBill: string;
  aadhaarDocUrl: string;
  panDocUrl: string;
  billDocUrl: string;
  bankDocUrl: string;
  photoUrl: string;
  emailSent?: boolean;
  status: 'Pending' | 'Verified' | 'Approved' | 'Rejected';
  createdAt: string;
}

export interface InstallationItem {
  id: string;
  title: string;
  location: string;
  capacityKw: string;
  imageUrl: string;
  createdAt: string;
}

export interface ClientItem {
  id: string;
  name: string;
  location: string;
  systemSize: string;
  imageUrl: string;
  review: string;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  category: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  date: string;
  createdAt: string;
}

export interface BranchItem {
  id: string;
  name: string;
  label: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  timings: string;
  warrantyInfo: string;
  mapUrl: string;
  isHeadOffice: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  contactQueries: ContactQuery[];
  subsidyApplications: SubsidyApplication[];
  installations: InstallationItem[];
  clients: ClientItem[];
  blogs: BlogPost[];
  branches: BranchItem[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Contact Queries
export async function getContactQueries(): Promise<ContactQuery[]> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, first_name AS firstName, last_name AS lastName, email, phone, solution, message, status, created_at AS createdAt FROM contact_queries ORDER BY created_at DESC'
  );
  return rows as ContactQuery[];
}

export async function createContactQuery(q: ContactQuery): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO contact_queries (id, first_name, last_name, email, phone, solution, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [q.id, q.firstName, q.lastName, q.email, q.phone, q.solution, q.message, q.status, q.createdAt]
  );
}

export async function updateContactQueryStatus(
  id: string,
  status: ContactQuery['status']
): Promise<ContactQuery | null> {
  const pool = await ensureSchema();
  await pool.query('UPDATE contact_queries SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, first_name AS firstName, last_name AS lastName, email, phone, solution, message, status, created_at AS createdAt FROM contact_queries WHERE id = ?',
    [id]
  );
  return (rows[0] as ContactQuery) || null;
}

export async function deleteContactQuery(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM contact_queries WHERE id = ?', [id]);
}

// Subsidy Applications
export async function getSubsidyApplications(): Promise<SubsidyApplication[]> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, ref_id AS refId, full_name AS fullName, phone, email, address, monthly_bill AS monthlyBill, aadhaar_doc_url AS aadhaarDocUrl, pan_doc_url AS panDocUrl, bill_doc_url AS billDocUrl, bank_doc_url AS bankDocUrl, photo_url AS photoUrl, email_sent AS emailSent, status, created_at AS createdAt FROM subsidy_applications ORDER BY created_at DESC'
  );
  return rows.map((r) => ({ ...r, emailSent: Boolean(r.emailSent) })) as SubsidyApplication[];
}

export async function getSubsidyCount(): Promise<number> {
  const pool = await ensureSchema();
  const [[row]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM subsidy_applications'
  );
  return Number(row.cnt || 0);
}

export async function createSubsidyApplication(app: SubsidyApplication): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO subsidy_applications (id, ref_id, full_name, phone, email, address, monthly_bill, aadhaar_doc_url, pan_doc_url, bill_doc_url, bank_doc_url, photo_url, email_sent, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      app.id,
      app.refId,
      app.fullName,
      app.phone,
      app.email,
      app.address,
      app.monthlyBill,
      app.aadhaarDocUrl,
      app.panDocUrl,
      app.billDocUrl,
      app.bankDocUrl,
      app.photoUrl,
      app.emailSent ? 1 : 0,
      app.status,
      app.createdAt,
    ]
  );
}

export async function updateSubsidyStatus(
  id: string,
  status: SubsidyApplication['status']
): Promise<SubsidyApplication | null> {
  const pool = await ensureSchema();
  await pool.query('UPDATE subsidy_applications SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, ref_id AS refId, full_name AS fullName, phone, email, address, monthly_bill AS monthlyBill, aadhaar_doc_url AS aadhaarDocUrl, pan_doc_url AS panDocUrl, bill_doc_url AS billDocUrl, bank_doc_url AS bankDocUrl, photo_url AS photoUrl, email_sent AS emailSent, status, created_at AS createdAt FROM subsidy_applications WHERE id = ?',
    [id]
  );
  if (!rows[0]) return null;
  return { ...rows[0], emailSent: Boolean(rows[0].emailSent) } as SubsidyApplication;
}

export async function deleteSubsidyApplication(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM subsidy_applications WHERE id = ?', [id]);
}

// Installations
export async function getInstallations(): Promise<InstallationItem[]> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, title, location, capacity_kw AS capacityKw, image_url AS imageUrl, created_at AS createdAt FROM installations ORDER BY created_at DESC'
  );
  return rows as InstallationItem[];
}

export async function createInstallation(item: InstallationItem): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO installations (id, title, location, capacity_kw, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [item.id, item.title, item.location, item.capacityKw, item.imageUrl, item.createdAt]
  );
}

export async function deleteInstallation(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM installations WHERE id = ?', [id]);
}

// Clients
export async function getClients(): Promise<ClientItem[]> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, location, system_size AS systemSize, image_url AS imageUrl, review, created_at AS createdAt FROM clients ORDER BY created_at DESC'
  );
  return rows as ClientItem[];
}

export async function createClient(item: ClientItem): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO clients (id, name, location, system_size, image_url, review, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [item.id, item.name, item.location, item.systemSize, item.imageUrl, item.review, item.createdAt]
  );
}

export async function deleteClient(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM clients WHERE id = ?', [id]);
}

// Blogs
export async function getBlogs(onlyPublished = false): Promise<BlogPost[]> {
  const pool = await ensureSchema();
  const sql = onlyPublished
    ? 'SELECT id, title, slug, excerpt, content, cover_image AS coverImage, author, category, meta_title AS metaTitle, meta_description AS metaDescription, published, date_label AS date, created_at AS createdAt FROM blogs WHERE published = 1 ORDER BY created_at DESC'
    : 'SELECT id, title, slug, excerpt, content, cover_image AS coverImage, author, category, meta_title AS metaTitle, meta_description AS metaDescription, published, date_label AS date, created_at AS createdAt FROM blogs ORDER BY created_at DESC';
  const [rows] = await pool.query<RowDataPacket[]>(sql);
  return rows.map((r) => ({ ...r, published: Boolean(r.published) })) as BlogPost[];
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, title, slug, excerpt, content, cover_image AS coverImage, author, category, meta_title AS metaTitle, meta_description AS metaDescription, published, date_label AS date, created_at AS createdAt FROM blogs WHERE slug = ? AND published = 1 LIMIT 1',
    [slug]
  );
  if (!rows[0]) return null;
  return { ...rows[0], published: Boolean(rows[0].published) } as BlogPost;
}

export async function createBlog(blog: BlogPost): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO blogs (id, title, slug, excerpt, content, cover_image, author, category, meta_title, meta_description, published, date_label, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      blog.id,
      blog.title,
      blog.slug,
      blog.excerpt,
      blog.content,
      blog.coverImage,
      blog.author,
      blog.category,
      blog.metaTitle,
      blog.metaDescription,
      blog.published ? 1 : 0,
      blog.date,
      blog.createdAt,
    ]
  );
}

export async function updateBlogPublished(
  id: string,
  published: boolean
): Promise<BlogPost | null> {
  const pool = await ensureSchema();
  await pool.query('UPDATE blogs SET published = ? WHERE id = ?', [published ? 1 : 0, id]);
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, title, slug, excerpt, content, cover_image AS coverImage, author, category, meta_title AS metaTitle, meta_description AS metaDescription, published, date_label AS date, created_at AS createdAt FROM blogs WHERE id = ?',
    [id]
  );
  if (!rows[0]) return null;
  return { ...rows[0], published: Boolean(rows[0].published) } as BlogPost;
}

export async function deleteBlog(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
}

// Branches
export async function getBranches(): Promise<BranchItem[]> {
  const pool = await ensureSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, label, address, phone, whatsapp, email, timings, warranty_info AS warrantyInfo, map_url AS mapUrl, is_head_office AS isHeadOffice, created_at AS createdAt FROM branches ORDER BY created_at ASC'
  );
  return rows.map((r) => ({ ...r, isHeadOffice: Boolean(r.isHeadOffice) })) as BranchItem[];
}

export async function createBranch(br: BranchItem): Promise<void> {
  const pool = await ensureSchema();
  await pool.query(
    'INSERT INTO branches (id, name, label, address, phone, whatsapp, email, timings, warranty_info, map_url, is_head_office, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      br.id,
      br.name,
      br.label,
      br.address,
      br.phone,
      br.whatsapp,
      br.email,
      br.timings,
      br.warrantyInfo,
      br.mapUrl,
      br.isHeadOffice ? 1 : 0,
      br.createdAt,
    ]
  );
}

export async function updateBranch(
  id: string,
  fields: Partial<BranchItem>
): Promise<BranchItem | null> {
  const pool = await ensureSchema();
  const [existingRows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, label, address, phone, whatsapp, email, timings, warranty_info AS warrantyInfo, map_url AS mapUrl, is_head_office AS isHeadOffice, created_at AS createdAt FROM branches WHERE id = ?',
    [id]
  );
  if (!existingRows[0]) return null;
  const current = {
    ...existingRows[0],
    isHeadOffice: Boolean(existingRows[0].isHeadOffice),
  } as BranchItem;

  const updated = { ...current, ...fields };
  await pool.query(
    'UPDATE branches SET name = ?, label = ?, address = ?, phone = ?, whatsapp = ?, email = ?, timings = ?, warranty_info = ?, map_url = ? WHERE id = ?',
    [
      updated.name,
      updated.label,
      updated.address,
      updated.phone,
      updated.whatsapp,
      updated.email,
      updated.timings,
      updated.warrantyInfo,
      updated.mapUrl,
      id,
    ]
  );
  return updated;
}

export async function deleteBranch(id: string): Promise<void> {
  const pool = await ensureSchema();
  await pool.query('DELETE FROM branches WHERE id = ?', [id]);
}

export async function readDb(): Promise<DatabaseSchema> {
  const [contactQueries, subsidyApplications, installations, clients, blogs, branches] =
    await Promise.all([
      getContactQueries(),
      getSubsidyApplications(),
      getInstallations(),
      getClients(),
      getBlogs(false),
      getBranches(),
    ]);
  return {
    contactQueries,
    subsidyApplications,
    installations,
    clients,
    blogs,
    branches,
  };
}
