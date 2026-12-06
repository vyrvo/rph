-- Kebenaran service_role untuk Edge Function drive-arkib / drive-pulih
grant select, update on public.rph to service_role;
grant select on public.sekolah to service_role;

-- Jadual arkib automatik setiap 15 minit (token dibaca dari private.rahsia)
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.schedule('vyrvo-drive-arkib', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://mdjyyleeuktrmbzfctuy.supabase.co/functions/v1/drive-arkib',
    headers := jsonb_build_object('Content-Type','application/json','x-cron',(select nilai from private.rahsia where kunci='cron_drive')),
    body := '{}'::jsonb, timeout_milliseconds := 150000)
$$);
