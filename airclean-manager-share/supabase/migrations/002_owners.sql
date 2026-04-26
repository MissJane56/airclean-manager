create table if not exists owners (
  id uuid primary key references profiles(id) on delete cascade,
  invoicing_name text not null
);

alter table owners enable row level security;
