create sequence if not exists invoice_number_seq start 1000;

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number integer not null default nextval('invoice_number_seq'),
  clean_id uuid not null references cleans(id),
  owner_id uuid not null references owners(id),
  cleaner_id uuid not null references cleaners(id),
  amount numeric(10, 2) not null,
  line_items jsonb not null default '[]',
  status text not null default 'unpaid'
    check (status in ('unpaid', 'paid', 'overdue')),
  pdf_url text,
  due_date date,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table invoices enable row level security;
