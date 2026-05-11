-- Add avatar_url to investors table
ALTER TABLE investors ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Create updates table for investor updates/announcements
CREATE TABLE IF NOT EXISTS updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create docs table for investor documents
CREATE TABLE IF NOT EXISTS docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE docs ENABLE ROW LEVEL SECURITY;

-- RLS policies for updates (public read for investors)
DROP POLICY IF EXISTS updates_select_all ON updates;
CREATE POLICY updates_select_all ON updates FOR SELECT USING (true);

DROP POLICY IF EXISTS updates_insert_admin ON updates;
CREATE POLICY updates_insert_admin ON updates FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS updates_update_admin ON updates;
CREATE POLICY updates_update_admin ON updates FOR UPDATE USING (true);

DROP POLICY IF EXISTS updates_delete_admin ON updates;
CREATE POLICY updates_delete_admin ON updates FOR DELETE USING (true);

-- RLS policies for docs (public read for investors)
DROP POLICY IF EXISTS docs_select_all ON docs;
CREATE POLICY docs_select_all ON docs FOR SELECT USING (true);

DROP POLICY IF EXISTS docs_insert_admin ON docs;
CREATE POLICY docs_insert_admin ON docs FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS docs_update_admin ON docs;
CREATE POLICY docs_update_admin ON docs FOR UPDATE USING (true);

DROP POLICY IF EXISTS docs_delete_admin ON docs;
CREATE POLICY docs_delete_admin ON docs FOR DELETE USING (true);
