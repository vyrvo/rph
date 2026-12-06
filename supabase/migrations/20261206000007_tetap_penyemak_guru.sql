-- Tetapkan penyemak (pentadbir) bagi seorang guru (ganti senarai)
create or replace function public.tetap_penyemak_guru(p_guru uuid, p_penyemak uuid[])
returns int language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah(); n int;
begin
  if not exists (select 1 from public.profil where id = p_guru and sekolah_id = sid) then
    raise exception 'Guru ini bukan dari sekolah anda';
  end if;
  delete from public.penyemak_guru where guru_id = p_guru and sekolah_id = sid;
  insert into public.penyemak_guru (sekolah_id, penyemak_id, guru_id)
  select sid, p.id, p_guru from public.profil p
   where p.id = any(coalesce(p_penyemak, '{}')) and p.sekolah_id = sid and p.peranan = 'penyemak' and p.id <> p_guru
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.tetap_penyemak_guru(uuid,uuid[]) from public, anon;
grant execute on function public.tetap_penyemak_guru(uuid,uuid[]) to authenticated;
