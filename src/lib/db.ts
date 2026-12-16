import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const globalForDb = globalThis as unknown as {
  __skyMysqlPool?: Pool;
  __skySchemaInitPromise?: Promise<void>;
};

export function getPool(): Pool {
  if (!globalForDb.__skyMysqlPool) {
    globalForDb.__skyMysqlPool = mysql.createPool({
      host: process.env.MYSQL_HOST || 'localhost',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'sky_renewable',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
    });
  }
  return globalForDb.__skyMysqlPool;
}

const DEFAULT_INSTALLATIONS = [
  {
    id: 'inst-1',
    title: '5 kW Residential Rooftop Solar',
    location: 'Balod, Chhattisgarh',
    capacityKw: '5 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM.jpeg',
    createdAt: '2026-11-23T11:26:58.000Z',
  },
  {
    id: 'inst-2',
    title: '10 kW Commercial Rooftop System',
    location: 'Durg, Chhattisgarh',
    capacityKw: '10 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM (1).jpeg',
    createdAt: '2026-11-23T11:26:58.000Z',
  },
  {
    id: 'inst-3',
    title: '3 kW PM Surya Ghar Home Solar',
    location: 'Raipur, Chhattisgarh',
    capacityKw: '3 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.58 AM (2).jpeg',
    createdAt: '2026-11-23T11:26:58.000Z',
  },
  {
    id: 'inst-4',
    title: '8 kW Villa Solar Installation',
    location: 'Rajnandgaon, Chhattisgarh',
    capacityKw: '8 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM.jpeg',
    createdAt: '2026-11-23T11:26:59.000Z',
  },
  {
    id: 'inst-5',
    title: '6 kW Hybrid Solar Setup',
    location: 'Dhamtari, Chhattisgarh',
    capacityKw: '6 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM (1).jpeg',
    createdAt: '2026-11-23T11:26:59.000Z',
  },
  {
    id: 'inst-6',
    title: '15 kW Institutional Solar Array',
    location: 'Bhilai, Chhattisgarh',
    capacityKw: '15 kW',
    imageUrl: '/ins/WhatsApp Image 2026-11-23 at 11.26.59 AM (2).jpeg',
    createdAt: '2026-11-23T11:26:59.000Z',
  },
];

const DEFAULT_CLIENTS = [
  {
    id: 'cli-1',
    name: 'Amit Verma',
    location: 'Balod, C.G.',
    systemSize: '5 kW Residential',
    imageUrl: '/ab/1.jpg',
    review:
      'Professional installation and excellent support. Our electricity bill has reduced significantly after installing rooftop solar.',
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'cli-2',
    name: 'Prakash Sahu',
    location: 'Durg, C.G.',
    systemSize: '10 kW Commercial',
    imageUrl: '/ab/2.jpg',
    review:
      'SKY RENEWABLE handled everything from design to subsidy assistance. Highly recommended.',
    createdAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'cli-3',
    name: 'Sunita Sharma',
    location: 'Raipur, C.G.',
    systemSize: '3 kW PM Surya Ghar',
    imageUrl: '/ab/3.jpg',
    review:
      'Excellent solar EPC company in Chhattisgarh. Great quality panels and timely subsidy support.',
    createdAt: '2026-11-10T10:00:00.000Z',
  },
];

const DEFAULT_BLOGS = [
  {
    id: 'blog-1',
    title: 'PM Surya Ghar Yojana: Complete Solar Subsidy Guide 2026',
    slug: 'pm-surya-ghar-yojana-complete-subsidy-guide',
    excerpt:
      'Everything you need to know about the latest rooftop solar subsidy scheme, eligibility, and direct bank transfer benefits in India.',
    content:
      'PM Surya Ghar Muft Bijli Yojana empowers Indian households to install rooftop solar systems with substantial central financial assistance (up to ₹78,000 for 3 kW and above).\n\nStep 1: Check your monthly electricity consumption and roof space.\nStep 2: Apply with Aadhaar, latest electricity bill, and bank passbook details.\nStep 3: SKY RENEWABLE handles CSPDCL net-metering, Tier-1 module installation, and subsidy portal documentation.\n\nOnce commissioned and inspected, the subsidy amount is credited directly to your bank account within 30 days.',
    coverImage: '/ab/1.jpg',
    author: 'Sky Renewable Editorial',
    category: 'Subsidy Guide',
    metaTitle: 'PM Surya Ghar Solar Subsidy Guide 2026 | Sky Renewable',
    metaDescription:
      'Get up to ₹78,000 government subsidy on rooftop solar in Chhattisgarh with Sky Renewable. Complete eligibility, documents, and apply guide.',
    published: 1,
    date: 'Nov 20, 2026',
    createdAt: '2026-11-20T09:00:00.000Z',
  },
  {
    id: 'blog-2',
    title: 'Mono-PERC vs TOPCon Solar Panels: Which is Best for Chhattisgarh?',
    slug: 'mono-perc-vs-topcon-solar-panels-chhattisgarh',
    excerpt:
      'A technical comparison of panel technologies and which one delivers higher generation during peak Indian summers.',
    content:
      'Choosing the right solar module directly impacts your 25-year energy yield. In high-temperature regions like Balod, Raipur, and Durg, temperature coefficient matters.\n\nTOPCon (Tunnel Oxide Passivated Contact) N-type panels offer higher efficiency (22%+), lower degradation, and better performance in high heat compared to traditional Mono-PERC modules.\n\nAt Sky Renewable, we design every system using Tier-1 ALMM-approved modules backed by a 25-year performance warranty.',
    coverImage: '/ab/2.jpg',
    author: 'Engr. Rajesh K.',
    category: 'Technology',
    metaTitle: 'Mono-PERC vs TOPCon Solar Panels | Sky Renewable',
    metaDescription:
      'Compare Mono-PERC and TOPCon N-type solar panels for Indian summers and maximize your rooftop solar ROI.',
    published: 1,
    date: 'Nov 12, 2026',
    createdAt: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 'blog-3',
    title: 'How to Maintain Your Solar Panels for Maximum Output',
    slug: 'how-to-maintain-solar-panels-maximum-output',
    excerpt:
      'Simple cleaning schedules and inverter health checks to keep your solar generation at peak efficiency year-round.',
    content:
      'Dust, bird droppings, and seasonal grime can reduce solar generation by 10% to 20% if left uncleaned.\n\n1. Clean panels early morning or evening using soft water and a microfiber wiper.\n2. Avoid harsh chemicals or abrasive brushes.\n3. Monitor inverter alerts monthly and schedule an annual AMC inspection.\n\nSky Renewable provides dedicated maintenance and warranty support across all our branches in Chhattisgarh.',
    coverImage: '/ab/3.jpg',
    author: 'Sky Maintenance Team',
    category: 'Maintenance',
    metaTitle: 'Solar Panel Maintenance Tips | Sky Renewable',
    metaDescription:
      'Learn how to clean and maintain rooftop solar panels to keep generation high and protect your 25-year warranty.',
    published: 1,
    date: 'Nov 05, 2026',
    createdAt: '2026-11-05T09:00:00.000Z',
  },
];

const DEFAULT_BRANCHES = [
  {
    id: 'br-1',
    name: 'Branch 1 — Head Office (Balod)',
    label: 'Branch 1 (Balod HQ)',
    address: 'Bazar Chowk Complex, Kachandur, Gunderdehi, Balod, Chhattisgarh 491223',
    phone: '+91 88711 05807',
    whatsapp: '918871105807',
    email: 'skyrenewable06@gmail.com',
    timings: 'Mon - Sat: 9:00 AM - 7:00 PM',
    warrantyInfo: 'Main EPC Hub & 25-Year Warranty Claims Desk',
    mapUrl: 'https://maps.google.com/?q=SKY+RENEWABLE+Gunderdehi+Balod',
    isHeadOffice: 1,
    createdAt: '2026-11-01T00:00:00.000Z',
  },
  {
    id: 'br-2',
    name: 'Branch 2 — Raipur Regional & Warranty Center',
    label: 'Branch 2 (Raipur)',
    address: 'Ring Road No. 1, Telibandha, Raipur, Chhattisgarh 492001',
    phone: '+91 70002 09519',
    whatsapp: '917000209519',
    email: 'skyrenewable06@gmail.com',
    timings: 'Mon - Sat: 9:30 AM - 6:30 PM',
    warrantyInfo: 'Inverter Service, AMC & Warranty Support Center',
    mapUrl: 'https://maps.google.com/?q=Raipur+Chhattisgarh',
    isHeadOffice: 0,
    createdAt: '2026-11-01T00:00:00.000Z',
  },
  {
    id: 'br-3',
    name: 'Branch 3 — Durg & Bhilai Service Desk',
    label: 'Branch 3 (Durg - Bhilai)',
    address: 'Station Road, Civic Centre Area, Durg, Chhattisgarh 491001',
    phone: '+91 88711 05807',
    whatsapp: '918871105807',
    email: 'skyrenewable06@gmail.com',
    timings: 'Mon - Sat: 10:00 AM - 6:30 PM',
    warrantyInfo: 'Rapid Warranty Inspection & Net-Metering Desk',
    mapUrl: 'https://maps.google.com/?q=Durg+Chhattisgarh',
    isHeadOffice: 0,
    createdAt: '2026-11-01T00:00:00.000Z',
  },
];

async function initSchemaAndSeed(): Promise<void> {
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_queries (
      id VARCHAR(64) PRIMARY KEY,
      first_name VARCHAR(120) NOT NULL,
      last_name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      solution VARCHAR(120) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'New',
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS subsidy_applications (
      id VARCHAR(64) PRIMARY KEY,
      ref_id VARCHAR(64) NOT NULL,
      full_name VARCHAR(190) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(190) NOT NULL,
      address TEXT NOT NULL,
      monthly_bill VARCHAR(40) NOT NULL,
      aadhaar_doc_url TEXT NOT NULL,
      pan_doc_url TEXT NOT NULL,
      bill_doc_url TEXT NOT NULL,
      bank_doc_url TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      status VARCHAR(32) NOT NULL DEFAULT 'Pending',
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS installations (
      id VARCHAR(64) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      location VARCHAR(190) NOT NULL,
      capacity_kw VARCHAR(64) NOT NULL,
      image_url TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS clients (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(190) NOT NULL,
      location VARCHAR(190) NOT NULL,
      system_size VARCHAR(120) NOT NULL,
      image_url TEXT NOT NULL,
      review TEXT NOT NULL,
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS blogs (
      id VARCHAR(64) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      excerpt TEXT NOT NULL,
      content LONGTEXT NOT NULL,
      cover_image TEXT NOT NULL,
      author VARCHAR(120) NOT NULL,
      category VARCHAR(120) NOT NULL,
      meta_title VARCHAR(255) NOT NULL,
      meta_description TEXT NOT NULL,
      published TINYINT(1) NOT NULL DEFAULT 1,
      date_label VARCHAR(64) NOT NULL,
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS branches (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      label VARCHAR(120) NOT NULL,
      address TEXT NOT NULL,
      phone VARCHAR(64) NOT NULL,
      whatsapp VARCHAR(64) NOT NULL,
      email VARCHAR(190) NOT NULL,
      timings VARCHAR(120) NOT NULL,
      warranty_info VARCHAR(255) NOT NULL,
      map_url TEXT NOT NULL,
      is_head_office TINYINT(1) NOT NULL DEFAULT 0,
      created_at VARCHAR(64) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id VARCHAR(64) PRIMARY KEY,
      username VARCHAR(120) NOT NULL UNIQUE,
      email VARCHAR(190) NOT NULL DEFAULT '',
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'admin',
      created_at VARCHAR(64) NOT NULL
    )
  `);

  // Ensure email column exists if table was created earlier without it
  const [cols] = await pool.query<RowDataPacket[]>(
    "SHOW COLUMNS FROM admin_users LIKE 'email'"
  );
  if (cols.length === 0) {
    await pool.query(
      "ALTER TABLE admin_users ADD COLUMN email VARCHAR(190) NOT NULL DEFAULT '' AFTER username"
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_otps (
      id VARCHAR(64) PRIMARY KEY,
      username VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL,
      purpose VARCHAR(32) NOT NULL,
      otp_hash VARCHAR(128) NOT NULL,
      expires_at BIGINT NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      used TINYINT(1) NOT NULL DEFAULT 0,
      created_at VARCHAR(64) NOT NULL
    )
  `);

  const [[adminCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM admin_users'
  );
  if (Number(adminCount.cnt) === 0) {
    const initialUser = process.env.ADMIN_USERNAME || 'admin';
    const initialPass = process.env.ADMIN_PASSWORD || 'sky@2026';
    const initialEmail = process.env.SMTP_USER || 'info@skyrenewable.in';
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(initialPass, salt, 64).toString('hex');
    await pool.query(
      'INSERT IGNORE INTO admin_users (id, username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [`adm-${Date.now()}`, initialUser, initialEmail, `${salt}:${derived}`, 'admin', new Date().toISOString()]
    );
  } else {
    // Backfill email on existing admin if empty
    const defaultEmail = process.env.SMTP_USER || 'info@skyrenewable.in';
    await pool.query(
      "UPDATE admin_users SET email = ? WHERE email = ''",
      [defaultEmail]
    );
  }

  // Seed default records if tables are empty
  const [[instCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM installations'
  );
  if (Number(instCount.cnt) === 0) {
    for (const item of DEFAULT_INSTALLATIONS) {
      await pool.query(
        'INSERT IGNORE INTO installations (id, title, location, capacity_kw, image_url, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [item.id, item.title, item.location, item.capacityKw, item.imageUrl, item.createdAt]
      );
    }
  }

  const [[cliCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM clients'
  );
  if (Number(cliCount.cnt) === 0) {
    for (const item of DEFAULT_CLIENTS) {
      await pool.query(
        'INSERT IGNORE INTO clients (id, name, location, system_size, image_url, review, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [item.id, item.name, item.location, item.systemSize, item.imageUrl, item.review, item.createdAt]
      );
    }
  }

  const [[blogCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM blogs'
  );
  if (Number(blogCount.cnt) === 0) {
    for (const b of DEFAULT_BLOGS) {
      await pool.query(
        'INSERT IGNORE INTO blogs (id, title, slug, excerpt, content, cover_image, author, category, meta_title, meta_description, published, date_label, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          b.id,
          b.title,
          b.slug,
          b.excerpt,
          b.content,
          b.coverImage,
          b.author,
          b.category,
          b.metaTitle,
          b.metaDescription,
          b.published,
          b.date,
          b.createdAt,
        ]
      );
    }
  }

  const [[branchCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM branches'
  );
  if (Number(branchCount.cnt) === 0) {
    for (const br of DEFAULT_BRANCHES) {
      await pool.query(
        'INSERT IGNORE INTO branches (id, name, label, address, phone, whatsapp, email, timings, warranty_info, map_url, is_head_office, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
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
          br.isHeadOffice,
          br.createdAt,
        ]
      );
    }
  }

  // One-time migrate any existing local data/db.json entries if subsidy_applications is empty
  const [[subCount]] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM subsidy_applications'
  );
  if (Number(subCount.cnt) === 0) {
    try {
      const jsonPath = path.join(process.cwd(), 'data', 'db.json');
      const raw = await fs.readFile(jsonPath, 'utf-8');
      const parsed = JSON.parse(raw);
      for (const app of parsed.subsidyApplications || []) {
        await pool.query(
          'INSERT IGNORE INTO subsidy_applications (id, ref_id, full_name, phone, email, address, monthly_bill, aadhaar_doc_url, pan_doc_url, bill_doc_url, bank_doc_url, photo_url, email_sent, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            app.id,
            app.refId,
            app.fullName,
            app.phone,
            app.email || '',
            app.address,
            app.monthlyBill,
            app.aadhaarDocUrl || '',
            app.panDocUrl || '',
            app.billDocUrl || '',
            app.bankDocUrl || '',
            app.photoUrl || '',
            app.emailSent ? 1 : 0,
            app.status || 'Pending',
            app.createdAt,
          ]
        );
      }
      for (const q of parsed.contactQueries || []) {
        await pool.query(
          'INSERT IGNORE INTO contact_queries (id, first_name, last_name, email, phone, solution, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            q.id,
            q.firstName,
            q.lastName,
            q.email,
            q.phone,
            q.solution,
            q.message,
            q.status || 'New',
            q.createdAt,
          ]
        );
      }
    } catch {
      // No local db.json to migrate
    }
  }
}

export async function ensureSchema(): Promise<Pool> {
  if (!globalForDb.__skySchemaInitPromise) {
    globalForDb.__skySchemaInitPromise = initSchemaAndSeed().catch((err) => {
      globalForDb.__skySchemaInitPromise = undefined;
      throw err;
    });
  }
  await globalForDb.__skySchemaInitPromise;
  return getPool();
}
