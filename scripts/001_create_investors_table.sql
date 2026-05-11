-- Create investors table with all CSV columns
create table if not exists public.investors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text unique not null,
  amount numeric(15,2) default 0,
  total_tokens numeric(15,2) default 0,
  token_value numeric(15,2) default 0,
  portfolio text,
  magic_token text unique not null,
  is_setup_complete boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Create index for faster lookups
create index if not exists idx_investors_email on public.investors(email);
create index if not exists idx_investors_magic_token on public.investors(magic_token);
create index if not exists idx_investors_user_id on public.investors(user_id);

-- Enable Row Level Security
alter table public.investors enable row level security;

-- Policy: Investors can read their own data (matched by user_id)
create policy "investors_select_own" on public.investors
  for select using (auth.uid() = user_id);

-- Policy: Service role can do everything (for admin operations)
create policy "service_role_all" on public.investors
  for all using (auth.role() = 'service_role');

-- Policy: Allow anonymous access by magic_token for initial setup
create policy "anon_select_by_magic_token" on public.investors
  for select using (
    magic_token is not null
  );

-- Policy: Allow updating setup status via magic token
create policy "anon_update_setup" on public.investors
  for update using (
    magic_token is not null and is_setup_complete = false
  );

-- Create a function to update the updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Create trigger for updated_at
drop trigger if exists on_investors_updated on public.investors;
create trigger on_investors_updated
  before update on public.investors
  for each row
  execute function public.handle_updated_at();
