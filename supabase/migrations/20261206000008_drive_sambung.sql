-- Sambungan Google Drive per sekolah (fasa 1)
create table if not exists public.drive_sekolah (
  sekolah_id uuid primary key references public.sekolah(id) on delete cascade,
  email text,
  folder_id text,
  refresh_token text not null,
  disambung_oleh uuid references public.profil(id) on delete set null,
  dicipta timestamptz not null default now()
);
alter table public.drive_sekolah enable row level security;
revoke all on public.drive_sekolah from anon, authenticated;

create table if not exists public.drive_nonce (
  nonce text primary key,
  sekolah_id uuid not null,
  user_id uuid not null,
  balik text,
  dicipta timestamptz not null default now()
);
alter table public.drive_nonce enable row level security;
revoke all on public.drive_nonce from anon, authenticated;

create or replace function public.drive_status()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare sid uuid; r record;
begin
  select sekolah_id into sid from public.profil where id = (select auth.uid());
  if sid is null then return jsonb_build_object('connected', false); end if;
  select email, folder_id, dicipta into r from public.drive_sekolah where sekolah_id = sid;
  if not found then return jsonb_build_object('connected', false); end if;
  return jsonb_build_object('connected', true, 'email', r.email, 'folder_id', r.folder_id, 'dicipta', r.dicipta);
end $$;

create or replace function public.drive_putus()
returns void language plpgsql security definer set search_path = '' as $$
declare sid uuid := private.wajib_admin_sekolah();
begin
  delete from public.drive_sekolah where sekolah_id = sid;
end $$;

revoke execute on function public.drive_status() from public, anon;
grant execute on function public.drive_status() to authenticated;
revoke execute on function public.drive_putus() from public, anon;
grant execute on function public.drive_putus() to authenticated;
