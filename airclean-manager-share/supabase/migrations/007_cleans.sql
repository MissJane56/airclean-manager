create table if not exists cleans (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id),
  property_id uuid not null references properties(id),
  cleaner_id uuid not null references cleaners(id),
  status text not null default 'scheduled'
    check (status in ('scheduled', 'reminded', 'in_progress', 'complete')),
  report jsonb,
  arrival_time timestamptz,
  departure_time timestamptz,
  photos text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table cleans enable row level security;
