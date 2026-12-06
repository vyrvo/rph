-- Senarai e-mel menunggu untuk satu sekolah; hanya untuk Edge Function sekolah-sahkan (service_role)
create or replace function public.menunggu_untuk_sah(p_sekolah uuid)
returns table(email text, nama text)
language sql stable security definer set search_path = ''
as $$ select p.email, p.nama from private.pra_pelanggan p where p.sekolah_id = p_sekolah order by p.created_at $$;
revoke all on function public.menunggu_untuk_sah(uuid) from public, anon, authenticated;
grant execute on function public.menunggu_untuk_sah(uuid) to service_role;
