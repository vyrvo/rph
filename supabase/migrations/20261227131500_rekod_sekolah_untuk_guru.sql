-- Rekod penghantaran dan papan level untuk semua guru sekolah yang sama.
-- Hanya ringkasan setiap guru dan tarikh: bilangan RPH dihantar, masa hantar terakhir, gred.
-- Tidak didedahkan: isi RPH, ulasan, status pindaan, draf, No. KP atau jadual guru lain.
create or replace function private.rekod_sekolah(p_dari date)
 returns jsonb
 language sql
 stable security definer
 set search_path to ''
as $function$
  with s as (select private.sekolah_saya() as id),
  g as (select p.id from public.profil p, s where s.id is not null and p.sekolah_id = s.id),
  h as (
    select r.user_id, r.tarikh, coalesce(r.tema, '') ~ '^Program (Minggu Pertama|Transisi)' as prog, count(*) as n,
      max(r.dihantar_pada) as akhir, coalesce(jsonb_agg(r.gred) filter (where r.gred is not null), '[]'::jsonb) as gred
    from public.rph r, s
    where s.id is not null and r.sekolah_id = s.id and r.user_id in (select id from g) and r.status <> 'draf' and r.tarikh >= p_dari
    group by 1, 2, 3)
  select jsonb_build_object(
    'rph', coalesce((select jsonb_agg(jsonb_build_array(user_id, tarikh, n, akhir, gred, prog) order by tarikh) from h), '[]'::jsonb),
    'maklumat', coalesce((select jsonb_agg(m.user_id) from public.maklumat_guru m
      where m.user_id in (select id from g) and coalesce(m.no_kp, '') <> '' and coalesce(m.jantina, '') <> '' and coalesce(m.opsyen, '') <> ''), '[]'::jsonb),
    'jadual', coalesce((select jsonb_agg(distinct j.user_id) from public.jadual j where j.user_id in (select id from g)), '[]'::jsonb))
$function$;
revoke all on function private.rekod_sekolah(date) from public, anon;
grant execute on function private.rekod_sekolah(date) to authenticated;

create or replace function public.rekod_sekolah(p_dari date)
 returns jsonb
 language sql
 stable
 set search_path to ''
as $function$ select private.rekod_sekolah(p_dari) $function$;
revoke all on function public.rekod_sekolah(date) from public, anon;
grant execute on function public.rekod_sekolah(date) to authenticated;
