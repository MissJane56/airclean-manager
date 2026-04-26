-- Requires pg_cron and pg_net extensions to be enabled in Supabase dashboard
-- before running this migration.
-- Values are hardcoded because Supabase SQL editor does not allow ALTER DATABASE.

-- iCal sync: every 4 hours
select cron.schedule(
  'sync-ical-feeds',
  '0 */4 * * *',
  $$
  select net.http_post(
    url := 'https://jivtpmgyftjttyflndxy.supabase.co/functions/v1/sync-ical',
    headers := jsonb_build_object(
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppdnRwbWd5ZnRqdHR5ZmxuZHh5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzE2NTA0NSwiZXhwIjoyMDkyNzQxMDQ1fQ.JFev52sc42HiJcMns4_U190BYt2oqaKodsIxgHTovHs',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);

-- Reminder check: every hour (function decides which reminders to fire)
select cron.schedule(
  'send-reminders',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://jivtpmgyftjttyflndxy.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImppdnRwbWd5ZnRqdHR5ZmxuZHh5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzE2NTA0NSwiZXhwIjoyMDkyNzQxMDQ1fQ.JFev52sc42HiJcMns4_U190BYt2oqaKodsIxgHTovHs',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);

-- Overdue invoice check: daily at midnight UTC
select cron.schedule(
  'mark-invoices-overdue',
  '0 0 * * *',
  $$
  update invoices
  set status = 'overdue'
  where status = 'unpaid'
    and due_date < current_date;
  $$
);
