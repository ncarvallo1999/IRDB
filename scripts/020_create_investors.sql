-- Create investors table
CREATE TABLE IF NOT EXISTS investors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  amount DECIMAL(15,2) DEFAULT 0,
  total_tokens DECIMAL(15,2),
  token_value DECIMAL(15,2),
  portfolio TEXT,
  avatar_url TEXT,
  magic_token TEXT UNIQUE NOT NULL,
  is_setup_complete BOOLEAN DEFAULT FALSE,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLSs
ALTER TABLE investors DISABLE ROW LEVEL SECURITY;
