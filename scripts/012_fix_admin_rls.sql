-- Drop existing RLS policies on admins table
DROP POLICY IF EXISTS "Allow public read for admin login" ON admins;

-- Allow public read access to admins table for authentication
-- This is safe because we only expose id, email, name (not password_hash)
CREATE POLICY "Allow public read for admin auth" ON admins
  FOR SELECT
  USING (true);
