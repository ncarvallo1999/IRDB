-- Check Thomas's magic token
SELECT id, email, name, magic_token FROM admins WHERE email ILIKE '%thomas%';
