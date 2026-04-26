create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners(id) on delete cascade,
  nickname text not null,
  address text not null,
  airbnb_url text,
  ical_url text not null,
  last_synced_at timestamptz,
  sync_error text,
  created_at timestamptz not null default now()
);

alter table properties enable row level security;
