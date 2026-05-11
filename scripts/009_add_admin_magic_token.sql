-- Add magic_token column to admins table
ALTER TABLE admins ADD COLUMN IF NOT EXISTS magic_token TEXT UNIQUE;

-- Generate a magic token for Thomas
UPDATE admins 
SET magic_token = 'admin-thomas-trueio-2024'
WHERE email ILIKE 'thomas@dealbox.io';
