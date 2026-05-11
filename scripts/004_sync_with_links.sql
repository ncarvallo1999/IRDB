-- First, let's query all investors and their magic links
SELECT 
  name,
  email,
  magic_token,
  amount,
  total_tokens,
  is_setup_complete
FROM investors
ORDER BY name ASC;
