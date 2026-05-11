-- Add Nestor Carvallo as an investor
INSERT INTO investors (name, email, amount, total_tokens, token_value, portfolio, magic_token, is_setup_complete)
VALUES (
  'Nestor Carvallo',
  'nestor@dealbox.io',
  0,
  0,
  0,
  NULL,
  'inv-nestor-2024',
  false
)
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  amount = EXCLUDED.amount,
  total_tokens = EXCLUDED.total_tokens;

SELECT id, name, email, magic_token FROM investors WHERE email = 'nestor@dealbox.io';
