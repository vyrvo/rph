-- Laporan rekod penghantaran RPH mingguan (Edge Function laporan-hantar)
-- Kebenaran baca service_role untuk data laporan
grant select on public.sesi, public.cuti, public.profil, public.penyemak_guru to service_role;

-- Setiap Jumaat 5:00 petang waktu Malaysia (09:00 UTC): simpan laporan terkini ke Google Drive setiap sekolah.
-- Fail yang sama ditulis semula setiap minggu, jadi laporan baru menggantikan laporan lama.
select cron.schedule('vyrvo-laporan-hantar', '0 9 * * 5', $$
  select net.http_post(
    url := 'https://mdjyyleeuktrmbzfctuy.supabase.co/functions/v1/laporan-hantar',
    headers := jsonb_build_object('Content-Type','application/json','x-cron',(select nilai from private.rahsia where kunci='cron_drive')),
    body := '{}'::jsonb, timeout_milliseconds := 150000)
$$);
