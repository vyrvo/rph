-- Ambil nama daripada akaun Google (full_name / name) semasa daftar
create or replace function private.cipta_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil (id, email, nama)
  values (new.id, new.email, coalesce(
    nullif(new.raw_user_meta_data->>'nama',''),
    nullif(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'name',''),
    split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
