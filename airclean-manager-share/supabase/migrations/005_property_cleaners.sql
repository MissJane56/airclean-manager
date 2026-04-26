create table if not exists property_cleaners (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  cleaner_id uuid not null references cleaners(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  rate_type text check (rate_type in ('hourly', 'fixed')),
  rate_amount numeric(10, 2),
  linen_included boolean not null default false,
  linen_fee numeric(10, 2),
  extra_charges jsonb not null default '[]',
  created_at timestamptz not null default now(),
  unique (property_id, cleaner_id)
);

alter table property_cleaners enable row level security;
