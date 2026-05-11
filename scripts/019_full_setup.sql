-- Full database setup for TRUE I/O Investor Portal

-- Create investors table
CREATE TABLE IF NOT EXISTS investors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  amount DECIMAL(15,2) DEFAULT 0,
  total_tokens DECIMAL(15,2) DEFAULT 0,
  token_value DECIMAL(15,2) DEFAULT 0,
  portfolio TEXT,
  avatar_url TEXT,
  magic_token TEXT UNIQUE NOT NULL,
  is_setup_complete BOOLEAN DEFAULT FALSE,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  magic_token TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create updates table (for investor updates tab)
CREATE TABLE IF NOT EXISTS updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create docs table (for investor docs tab)
CREATE TABLE IF NOT EXISTS docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLS for all tables (allowing public access for our use case)
ALTER TABLE investors DISABLE ROW LEVEL SECURITY;
ALTER TABLE admins DISABLE ROW LEVEL SECURITY;
ALTER TABLE updates DISABLE ROW LEVEL SECURITY;
ALTER TABLE docs DISABLE ROW LEVEL SECURITY;

-- Insert test admin (Nestor)
INSERT INTO admins (name, email, password_hash, magic_token)
VALUES ('Nestor Carvallo', 'nestorcarvallo.jr@gmail.com', 'env-password', 'admin-nestor-trueio-2024')
ON CONFLICT (email) DO NOTHING;

-- Insert test admin (Thomas)
INSERT INTO admins (name, email, password_hash, magic_token)
VALUES ('Thomas', 'thomas@dealbox.io', 'env-password', 'admin-thomas-trueio-2024')
ON CONFLICT (email) DO NOTHING;

-- Insert test investor (Nestor)
INSERT INTO investors (name, email, amount, total_tokens, token_value, magic_token, is_setup_complete)
VALUES ('Nestor Carvallo', 'nestor@dealbox.io', 0, 0, 0, 'inv-nestor-2024', false)
ON CONFLICT (email) DO NOTHING;
