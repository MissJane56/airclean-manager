create table if not exists invites (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  invited_by uuid not null references owners(id) on delete cascade,
  email text not null,
  token text not null unique,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

alter table invites enable row level security;
