-- Notifikasi dipindahkan ke MejaGuru (pilihan pemilik 31 Dis 2026). Buang langganan push dalam RPH.
select cron.unschedule('vyrvo-notis-push') where exists (select 1 from cron.job where jobname = 'vyrvo-notis-push');
drop function if exists public.push_simpan(text, text, text, boolean, int, boolean, jsonb, text);
drop function if exists public.push_kunci_awam();
drop function if exists public.push_vapid();
drop function if exists public.push_vapid_simpan(text, text);
drop table if exists public.push_langganan;
delete from private.rahsia where kunci in ('vapid_awam', 'vapid_rahsia');

-- Senarai tarikh hantar RPH (8–10 minggu ke depan) yang dikira oleh aplikasi RPH (takwim KPM + ubahan admin),
-- disimpan pada sekolah supaya MejaGuru boleh menghantar peringatan pukul 7 pagi pada hari hantar.
-- Format: [{ "minggu": 3, "nilai": "YYYY-MM-DDTHH:MM" }, ...] (waktu Malaysia)
alter table public.sekolah add column if not exists tarikh_hantar_cache jsonb not null default '[]'::jsonb;

create or replace function public.simpan_tarikh_hantar(p_senarai jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_sid uuid;
begin
  select sekolah_id into v_sid from public.profil where id = auth.uid();
  if v_sid is null then return; end if;
  if jsonb_typeof(coalesce(p_senarai, 'null'::jsonb)) <> 'array' or jsonb_array_length(p_senarai) > 20 then
    raise exception 'Senarai tarikh hantar tidak sah';
  end if;
  if exists (select 1 from jsonb_array_elements(p_senarai) x
             where coalesce(x->>'nilai', '') !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$' or coalesce(x->>'minggu', '') !~ '^\d{1,2}$') then
    raise exception 'Senarai tarikh hantar tidak sah';
  end if;
  update public.sekolah set tarikh_hantar_cache = (
    select coalesce(jsonb_agg(jsonb_build_object('minggu', (x->>'minggu')::int, 'nilai', x->>'nilai') order by x->>'nilai'), '[]'::jsonb)
      from jsonb_array_elements(p_senarai) x)
   where id = v_sid and tarikh_hantar_cache is distinct from p_senarai;
end $$;
revoke all on function public.simpan_tarikh_hantar(jsonb) from public, anon;
grant execute on function public.simpan_tarikh_hantar(jsonb) to authenticated;

-- Dibaca oleh MejaGuru (kunci awam): tarikh hantar sekolah ikut kod sekolah. Hanya tarikh dan nombor minggu; tiada data guru.
create or replace function public.tarikh_hantar_sekolah(p_kod text[])
returns table (kod_sekolah text, tarikh_hantar jsonb) language sql stable security definer set search_path = '' as $$
  select s.kod_sekolah, s.tarikh_hantar_cache from public.sekolah s
   where upper(btrim(s.kod_sekolah)) = any (select upper(btrim(k)) from unnest(p_kod) k) and cardinality(p_kod) <= 200
$$;
revoke all on function public.tarikh_hantar_sekolah(text[]) from public;
grant execute on function public.tarikh_hantar_sekolah(text[]) to anon, authenticated;
