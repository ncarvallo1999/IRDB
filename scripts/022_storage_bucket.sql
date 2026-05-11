-- Migration: Create public storage bucket for uploads
-- Run this against your Supabase database

-- Create the public bucket for all uploads (images, docs, etc.)
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to read from the public bucket
CREATE POLICY "Public read access" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'uploads');

-- Allow authenticated and anon to upload (API routes use anon key)
CREATE POLICY "Allow uploads" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'uploads');

-- Allow deletes
CREATE POLICY "Allow deletes" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'uploads');
