-- Profiles: one row per auth user
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'cleaner', 'admin')),
  full_name text not null,
  email text not null,
  mobile text,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
