-- Add Nestor as an admin with magic link access
INSERT INTO admins (email, name, magic_token, password_hash)
VALUES (
  'nestorcarvallo.jr@gmail.com',
  'Nestor Carvallo',
  'admin-nestor-trueio-2024',
  '$2a$10$placeholder'
)
ON CONFLICT (email) DO UPDATE SET
  magic_token = EXCLUDED.magic_token,
  name = EXCLUDED.name;
