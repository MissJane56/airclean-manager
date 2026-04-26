create table if not exists cleaners (
  id uuid primary key references profiles(id) on delete cascade,
  business_name text not null,
  abn text,
  address text,
  preferred_contact text check (preferred_contact in ('sms', 'email', 'app')),
  stripe_link text,
  paypal_link text,
  zai_link text,
  bank_bsb text,
  bank_account text
);

alter table cleaners enable row level security;
