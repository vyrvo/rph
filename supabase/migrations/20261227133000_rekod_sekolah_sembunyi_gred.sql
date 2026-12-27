-- Guru tidak menerima gred guru lain. Penyemak dan admin sekolah kekal menerima semua gred.
-- "aras" memberi hanya tahap syarat gred yang dicapai (1 = cukup RPH 5 bintang, 2 = purata juga cukup) supaya level masih boleh dikira.
create or replace function private.rekod_sekolah(p_dari date)
 returns jsonb
 language sql
 stable security definer
 set search_path to ''
as $function$
  with s as (select private.sekolah_saya() as id),
  saya as (select (select auth.uid()) as id,
    coalesce((select p.peranan in ('penyemak', 'admin_sekolah') from public.profil p where p.id = (select auth.uid())), false) as nampak),
  t as (select coalesce((k.tetapan_level->>'rph5')::numeric, 10) as rph5, coalesce((k.tetapan_level->>'purata')::numeric, 4.5) as purata
    from public.sekolah k, s where k.id = s.id),
  g as (select p.id from public.profil p, s where s.id is not null and p.sekolah_id = s.id),
  a as (
    select r.user_id, r.tarikh, r.dihantar_pada, r.gred, coalesce(r.tema, '') ~ '^Program (Minggu Pertama|Transisi)' as prog
    from public.rph r, s
    where s.id is not null and r.sekolah_id = s.id and r.user_id in (select id from g) and r.status <> 'draf' and r.tarikh >= p_dari),
  h as (
    select a.user_id, a.tarikh, a.prog, count(*) as n, max(a.dihantar_pada) as akhir,
      coalesce(jsonb_agg(a.gred) filter (where a.gred is not null and (saya.nampak or a.user_id = saya.id)), '[]'::jsonb) as gred
    from a, saya group by 1, 2, 3),
  l as (
    select a.user_id, case when avg(a.gred) >= max(t.purata) then 2 else 1 end as aras
    from a, t where a.gred is not null
    group by a.user_id having count(*) filter (where a.gred = 5) >= max(t.rph5))
  select jsonb_build_object(
    'rph', coalesce((select jsonb_agg(jsonb_build_array(user_id, tarikh, n, akhir, gred, prog) order by tarikh) from h), '[]'::jsonb),
    'aras', coalesce((select jsonb_object_agg(user_id, aras) from l), '{}'::jsonb),
    'maklumat', coalesce((select jsonb_agg(m.user_id) from public.maklumat_guru m
      where m.user_id in (select id from g) and coalesce(m.no_kp, '') <> '' and coalesce(m.jantina, '') <> '' and coalesce(m.opsyen, '') <> ''), '[]'::jsonb),
    'jadual', coalesce((select jsonb_agg(distinct j.user_id) from public.jadual j where j.user_id in (select id from g)), '[]'::jsonb))
$function$;
