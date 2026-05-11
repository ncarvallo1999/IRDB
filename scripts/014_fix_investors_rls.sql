-- Allow public read access to investors table for admin dashboard
DROP POLICY IF EXISTS "investors_select_all" ON investors;

CREATE POLICY "investors_select_all" ON investors
  FOR SELECT
  USING (true);

-- Also allow updates and inserts for admin operations
DROP POLICY IF EXISTS "investors_update_all" ON investors;
DROP POLICY IF EXISTS "investors_insert_all" ON investors;
DROP POLICY IF EXISTS "investors_delete_all" ON investors;

CREATE POLICY "investors_update_all" ON investors
  FOR UPDATE
  USING (true);

CREATE POLICY "investors_insert_all" ON investors
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "investors_delete_all" ON investors
  FOR DELETE
  USING (true);
