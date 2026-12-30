-- Ringkasan RPH setiap guru untuk halaman Semakan RPH: bilangan ikut status, tanpa had 200 baris.
-- Kuasa sama dengan polisi rph_baca: admin sekolah nampak semua guru sekolahnya, penyemak nampak guru yang ditetapkan. Draf tidak dikira.
create or replace function private.semakan_ringkas()
 returns jsonb
 language sql
 stable security definer
 set search_path to ''
as $function$
  with g as materialized (
    select p.id, p.sekolah_id from public.profil p
    where p.sekolah_id = (select private.sekolah_saya()) and p.id <> (select auth.uid()) and private.boleh_semak(p.id, p.sekolah_id))
  select coalesce(jsonb_agg(jsonb_build_object('id', x.user_id, 'status', x.status, 'n', x.n, 'tarikh', x.tarikh, 'hantar', x.hantar)), '[]'::jsonb)
  from (select r.user_id, r.status, count(*) as n, max(r.tarikh) as tarikh, max(r.dihantar_pada) as hantar
    from public.rph r join g on g.id = r.user_id and g.sekolah_id = r.sekolah_id
    where r.status <> 'draf' group by 1, 2) x
$function$;
revoke all on function private.semakan_ringkas() from public, anon;
grant execute on function private.semakan_ringkas() to authenticated;

create or replace function public.semakan_ringkas()
 returns jsonb
 language sql
 stable
 set search_path to ''
as $function$ select private.semakan_ringkas() $function$;
revoke all on function public.semakan_ringkas() from public, anon;
grant execute on function public.semakan_ringkas() to authenticated;
