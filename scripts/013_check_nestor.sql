SELECT id, name, email, amount, total_tokens, magic_token 
FROM investors 
WHERE email ILIKE '%nestor%' OR name ILIKE '%nestor%';
