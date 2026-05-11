-- Migration: Add rich text support to updates table
-- Run this against your Supabase database

-- Add status column (draft/published)
ALTER TABLE updates ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft';

-- Add cover image and excerpt columns
ALTER TABLE updates ADD COLUMN IF NOT EXISTS cover_image_url TEXT;
ALTER TABLE updates ADD COLUMN IF NOT EXISTS excerpt TEXT;

-- Ensure updated_at column exists
ALTER TABLE updates ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Backfill existing rows to published (they were all visible before)
UPDATE updates SET status = 'published' WHERE status = 'draft';

-- Add check constraint for status values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'updates_status_check'
  ) THEN
    ALTER TABLE updates ADD CONSTRAINT updates_status_check CHECK (status IN ('draft', 'published'));
  END IF;
END
$$;

-- Index for investor-facing query (published updates, newest first) 
CREATE INDEX IF NOT EXISTS idx_updates_status_created ON updates (status, created_at DESC);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_updates_updated_at ON updates;
CREATE TRIGGER trigger_updates_updated_at
  BEFORE UPDATE ON updates
  FOR EACH ROW
  EXECUTE FUNCTION update_updates_updated_at();
