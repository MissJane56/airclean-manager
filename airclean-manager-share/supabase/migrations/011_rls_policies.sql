-- ============================================================
-- PROFILES
-- ============================================================
create policy "profiles: user can insert own" on profiles
  for insert with check (auth.uid() = id);

create policy "profiles: user can read own" on profiles
  for select using (auth.uid() = id);

create policy "profiles: user can update own" on profiles
  for update using (auth.uid() = id);

create policy "profiles: admin can read all" on profiles
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- OWNERS
-- ============================================================
create policy "owners: owner can insert own" on owners
  for insert with check (auth.uid() = id);

create policy "owners: owner can read own" on owners
  for select using (auth.uid() = id);

create policy "owners: owner can update own" on owners
  for update using (auth.uid() = id);

create policy "owners: admin can read all" on owners
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- CLEANERS
-- ============================================================
create policy "cleaners: cleaner can read own" on cleaners
  for select using (auth.uid() = id);

create policy "cleaners: cleaner can update own" on cleaners
  for update using (auth.uid() = id);

create policy "cleaners: owner can read linked cleaners" on cleaners
  for select using (
    exists (
      select 1 from property_cleaners pc
      join properties prop on prop.id = pc.property_id
      where pc.cleaner_id = cleaners.id
        and prop.owner_id = auth.uid()
    )
  );

create policy "cleaners: admin can read all" on cleaners
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- PROPERTIES
-- ============================================================
create policy "properties: owner can crud own" on properties
  for all using (owner_id = auth.uid());

create policy "properties: cleaner can read approved" on properties
  for select using (
    exists (
      select 1 from property_cleaners pc
      where pc.property_id = properties.id
        and pc.cleaner_id = auth.uid()
        and pc.status = 'approved'
    )
  );

create policy "properties: admin can read all" on properties
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- PROPERTY_CLEANERS
-- ============================================================
create policy "property_cleaners: owner can crud own" on property_cleaners
  for all using (
    exists (
      select 1 from properties prop
      where prop.id = property_cleaners.property_id
        and prop.owner_id = auth.uid()
    )
  );

create policy "property_cleaners: cleaner can read own" on property_cleaners
  for select using (cleaner_id = auth.uid());

create policy "property_cleaners: cleaner can update own" on property_cleaners
  for update using (cleaner_id = auth.uid());

create policy "property_cleaners: admin can read all" on property_cleaners
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- BOOKINGS
-- ============================================================
create policy "bookings: owner can crud own" on bookings
  for all using (
    exists (
      select 1 from properties prop
      where prop.id = bookings.property_id
        and prop.owner_id = auth.uid()
    )
  );

create policy "bookings: cleaner can read approved" on bookings
  for select using (
    exists (
      select 1 from property_cleaners pc
      where pc.property_id = bookings.property_id
        and pc.cleaner_id = auth.uid()
        and pc.status = 'approved'
    )
  );

create policy "bookings: admin can read all" on bookings
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- CLEANS
-- ============================================================
create policy "cleans: cleaner can crud own" on cleans
  for all using (cleaner_id = auth.uid());

create policy "cleans: owner can read own property cleans" on cleans
  for select using (
    exists (
      select 1 from properties prop
      where prop.id = cleans.property_id
        and prop.owner_id = auth.uid()
    )
  );

create policy "cleans: admin can read all" on cleans
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- INVOICES
-- ============================================================
create policy "invoices: owner can read own" on invoices
  for select using (owner_id = auth.uid());

create policy "invoices: owner can update own (mark paid)" on invoices
  for update using (owner_id = auth.uid());

create policy "invoices: cleaner can read own" on invoices
  for select using (cleaner_id = auth.uid());

create policy "invoices: admin can read all" on invoices
  for select using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create policy "notifications: user can read own" on notifications
  for select using (recipient_id = auth.uid());

create policy "notifications: user can update own (mark read)" on notifications
  for update using (recipient_id = auth.uid());

-- ============================================================
-- INVITES
-- ============================================================
create policy "invites: owner can crud own" on invites
  for all using (invited_by = auth.uid());

-- Anyone can read an invite by token (needed for invite page before auth)
create policy "invites: public can read by token" on invites
  for select using (true);
