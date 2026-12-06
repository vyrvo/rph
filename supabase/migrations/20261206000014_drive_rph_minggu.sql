-- Semua RPH disahkan bagi seorang guru dalam satu minggu (untuk PDF mingguan "Minggu N.pdf")
create or replace function public.drive_rph_minggu(p_user uuid, p_tahun int, p_minggu int)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x order by (x->>'tarikh'), (x->>'masa_mula')), '[]'::jsonb) from (
    select to_jsonb(r) || jsonb_build_object(
      'guru_nama', p.nama, 'guru_jawatan', p.jawatan, 'guru_email', p.email, 'penyemak_nama', ps.nama) as x
    from public.rph r
    join public.profil p on p.id = r.user_id
    left join public.profil ps on ps.id = r.disemak_oleh
    where r.user_id = p_user and r.status = 'disahkan'
      and extract(year from r.tarikh)::int = p_tahun and coalesce(r.minggu, 0) = p_minggu) q
$$;
revoke all on function public.drive_rph_minggu(uuid, int, int) from public, anon, authenticated;
grant execute on function public.drive_rph_minggu(uuid, int, int) to service_role;
