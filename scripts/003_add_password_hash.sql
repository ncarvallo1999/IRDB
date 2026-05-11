-- Add password_hash column to investors table
ALTER TABLE public.investors 
ADD COLUMN IF NOT EXISTS password_hash TEXT;
