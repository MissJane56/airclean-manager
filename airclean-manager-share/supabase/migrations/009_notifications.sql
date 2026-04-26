create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references profiles(id) on delete cascade,
  type text not null,
  message text not null,
  read boolean not null default false,
  sent_at timestamptz not null default now(),
  channel text not null check (channel in ('email', 'inapp', 'sms'))
);

alter table notifications enable row level security;
