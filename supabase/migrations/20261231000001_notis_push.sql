-- Notifikasi push Vyrvo RPH (Web Push, VAPID).
-- 1) Waktu masuk kelas: ikut jadual guru, tepat pada masa mula atau beberapa minit lebih awal (awal).
-- 2) Hari hantar RPH: pukul 7:00 pagi pada hari tarikh hantar sekolah, jika RPH minggu itu belum lengkap dihantar.
-- Tarikh hantar dikira oleh aplikasi (ikut takwim KPM + ubahan admin) dan disimpan dalam langganan (tarikh_hantar),
-- dikemas kini setiap kali guru membuka aplikasi.
-- Kunci VAPID dijana sendiri oleh Edge Function notis-push dan disimpan dalam private.rahsia (tidak pernah keluar ke klien,
-- kecuali kunci awam).

create table if not exists public.push_langganan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://'),
  p256dh text not null,
  auth text not null,
  kelas boolean not null default true,
  awal smallint not null default 5 check (awal between 0 and 30),
  hantar boolean not null default true,
  tarikh_hantar jsonb not null default '[]'::jsonb,
  peranti text,
  gagal smallint not null default 0,
  hantar_pada date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_langganan_user on public.push_langganan (user_id);
alter table public.push_langganan enable row level security;

drop policy if exists push_sendiri on public.push_langganan;
create policy push_sendiri on public.push_langganan for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.push_langganan to authenticated;
grant all on public.push_langganan to service_role;

-- Elak satu endpoint (pelayar) berpindah antara akaun tanpa kebenaran: simpan melalui RPC.
create or replace function public.push_simpan(p_endpoint text, p_p256dh text, p_auth text, p_kelas boolean, p_awal int,
  p_hantar boolean, p_tarikh jsonb, p_peranti text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); v_id uuid;
begin
  if uid is null then raise exception 'Sila log masuk' using errcode = '42501'; end if;
  if coalesce(p_endpoint, '') !~ '^https://' or length(p_endpoint) > 1000 then raise exception 'Langganan tidak sah'; end if;
  if jsonb_typeof(coalesce(p_tarikh, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_tarikh, '[]'::jsonb)) > 60 then
    raise exception 'Senarai tarikh hantar tidak sah';
  end if;
  insert into public.push_langganan as l (user_id, endpoint, p256dh, auth, kelas, awal, hantar, tarikh_hantar, peranti)
  values (uid, p_endpoint, left(p_p256dh, 200), left(p_auth, 100), coalesce(p_kelas, true), least(greatest(coalesce(p_awal, 5), 0), 30),
          coalesce(p_hantar, true), coalesce(p_tarikh, '[]'::jsonb), left(p_peranti, 120))
  on conflict (endpoint) do update set user_id = uid, p256dh = excluded.p256dh, auth = excluded.auth, kelas = excluded.kelas,
    awal = excluded.awal, hantar = excluded.hantar, tarikh_hantar = excluded.tarikh_hantar, peranti = excluded.peranti,
    gagal = 0, updated_at = now()
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.push_simpan(text, text, text, boolean, int, boolean, jsonb, text) from public, anon;
grant execute on function public.push_simpan(text, text, text, boolean, int, boolean, jsonb, text) to authenticated;

-- Kunci awam VAPID untuk klien (null jika belum dijana)
create or replace function public.push_kunci_awam()
returns text language sql stable security definer set search_path = '' as $$
  select nilai from private.rahsia where kunci = 'vapid_awam'
$$;
revoke all on function public.push_kunci_awam() from public, anon;
grant execute on function public.push_kunci_awam() to authenticated;

-- Untuk Edge Function sahaja: baca / simpan kunci VAPID (dijana sekali)
create or replace function public.push_vapid()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('awam', (select nilai from private.rahsia where kunci = 'vapid_awam'),
                            'rahsia', (select nilai from private.rahsia where kunci = 'vapid_rahsia'))
$$;
create or replace function public.push_vapid_simpan(p_awam text, p_rahsia text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  insert into private.rahsia (kunci, nilai) values ('vapid_awam', p_awam), ('vapid_rahsia', p_rahsia) on conflict (kunci) do nothing;
  return public.push_vapid();
end $$;
revoke all on function public.push_vapid() from public, anon, authenticated;
revoke all on function public.push_vapid_simpan(text, text) from public, anon, authenticated;
grant execute on function public.push_vapid() to service_role;
grant execute on function public.push_vapid_simpan(text, text) to service_role;

grant select on public.jadual, public.sesi, public.cuti, public.profil to service_role;

-- Setiap minit (masa kelas boleh pada sebarang minit); tiada panggilan selagi tiada peranti melanggan
select cron.unschedule('vyrvo-notis-push') where exists (select 1 from cron.job where jobname = 'vyrvo-notis-push');
select cron.schedule('vyrvo-notis-push', '* * * * *', $$
  select net.http_post(
    url := 'https://mdjyyleeuktrmbzfctuy.supabase.co/functions/v1/notis-push',
    headers := jsonb_build_object('Content-Type','application/json','x-cron',(select nilai from private.rahsia where kunci='cron_drive')),
    body := '{}'::jsonb, timeout_milliseconds := 50000)
  where exists (select 1 from public.push_langganan)
$$);
