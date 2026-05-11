-- Migration: Per-investor document storage
-- Run this against your Supabase databases

CREATE TABLE IF NOT EXISTS investor_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast per-investor lookups
CREATE INDEX IF NOT EXISTS idx_investor_docs_investor ON investor_docs(investor_id, created_at DESC);

-- Disable RLS (same pattern as other tables in this project).
ALTER TABLE investor_docs DISABLE ROW LEVEL SECURITY;

-- Allow all operations
GRANT ALL ON investor_docs TO anon, authenticated;
