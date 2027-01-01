-- RPH cadangan: contoh RPH lengkap (sumber Cikgu2Cikgu, folder Drive "RPH 2027", Kumpulan B) yang guru boleh pilih untuk RPH mereka.
-- Diisi oleh Edge Function rph-cadangan-import (muat turun docx awam daripada Drive, urai, ganti baris fail itu).
create table public.rph_cadangan (
  id uuid primary key default gen_random_uuid(),
  sumber text not null default 'Cikgu2Cikgu',
  kumpulan text not null default 'B',
  subjek text not null,            -- label folder sumber, cth. MATEMATIK
  subjek_app text not null,        -- nama subjek dalam app (dskp_subjek.nama / jadual.subjek_nama)
  tahun smallint not null,         -- 1..6; 0 = semua tahun (GPM)
  minggu smallint not null,        -- minggu persekolahan M01.. (bukan minggu kalendar)
  urutan smallint not null,        -- RPH ke-n dalam minggu itu
  tema text, tajuk text, sk_teks text, sp_teks text,
  objektif text, kriteria_kejayaan text, set_induksi text, penutup text,
  aktiviti jsonb not null default '[]',
  bbm text[] not null default '{}', emk text[] not null default '{}', kbat text[] not null default '{}',
  pak21 text[] not null default '{}', nilai text[] not null default '{}', pentaksiran text[] not null default '{}',
  tp_sasaran int[] not null default '{}',
  lain jsonb not null default '{}',
  fail_id text not null,
  dikemas timestamptz not null default now(),
  unique (fail_id, minggu, urutan)
);
create index rph_cadangan_cari on public.rph_cadangan (subjek_app, tahun, minggu, urutan);
alter table public.rph_cadangan enable row level security;
create policy rph_cadangan_baca on public.rph_cadangan for select to authenticated using (true);
grant select on public.rph_cadangan to authenticated;
grant all on public.rph_cadangan to service_role;

-- Log import setiap fail sumber (status: menunggu | proses | siap | gagal)
create table public.rph_cadangan_fail (
  fail_id text primary key,
  nama text not null,
  subjek text not null,
  subjek_app text not null,
  tahun smallint not null,
  diubah timestamptz,
  bilangan int,
  status text not null default 'menunggu',
  ralat text,
  dikemas timestamptz not null default now()
);
alter table public.rph_cadangan_fail enable row level security;
grant all on public.rph_cadangan_fail to service_role;

insert into private.rahsia (kunci, nilai) values ('cron_cadangan', encode(gen_random_bytes(24), 'hex'))
on conflict (kunci) do nothing;

create or replace function public.cadangan_semak_token(p_token text) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from private.rahsia where kunci = 'cron_cadangan' and nilai = p_token) $$;
revoke all on function public.cadangan_semak_token(text) from public, anon, authenticated;
grant execute on function public.cadangan_semak_token(text) to service_role;

-- Import semula (cth. selepas fail Drive dikemas kini): set status fail kepada 'menunggu', kemudian jadualkan
-- sementara (buang jadual selepas semua siap):
-- select cron.schedule('vyrvo-rph-cadangan-import', '10 seconds', $$
--   select net.http_post(url := 'https://mdjyyleeuktrmbzfctuy.supabase.co/functions/v1/rph-cadangan-import',
--     headers := jsonb_build_object('Content-Type','application/json','x-cron',(select nilai from private.rahsia where kunci='cron_cadangan')),
--     body := '{"gilir":1}'::jsonb, timeout_milliseconds := 120000)
--   where exists (select 1 from public.rph_cadangan_fail where status = 'menunggu') $$);
