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
);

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
);

CREATE TABLE IF NOT EXISTS installations (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  location VARCHAR(190) NOT NULL,
  capacity_kw VARCHAR(64) NOT NULL,
  image_url TEXT NOT NULL,
  created_at VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(190) NOT NULL,
  location VARCHAR(190) NOT NULL,
  system_size VARCHAR(120) NOT NULL,
  image_url TEXT NOT NULL,
  review TEXT NOT NULL,
  created_at VARCHAR(64) NOT NULL
);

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
);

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
);
