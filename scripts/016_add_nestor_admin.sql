-- Add Nestor as an admin
INSERT INTO admins (email, name, magic_token, password_hash)
VALUES (
  'nestorcarvallo.jr@gmail.com',
  'Nestor Carvallo',
  'admin-nestor-trueio-2024',
  NULL
)
ON CONFLICT (email) DO UPDATE SET
  magic_token = 'admin-nestor-trueio-2024',
  updated_at = NOW();
