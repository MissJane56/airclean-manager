create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  guest_name text,
  checkin_date date not null,
  checkout_date date not null,
  source text not null default 'ical',
  raw_uid text,
  created_at timestamptz not null default now(),
  unique (property_id, raw_uid)
);

alter table bookings enable row level security;
