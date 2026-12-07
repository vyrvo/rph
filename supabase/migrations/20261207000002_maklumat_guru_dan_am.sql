-- Maklumat Am sekolah (diurus admin): [{"tajuk":"KEMENTERIAN PENDIDIKAN MALAYSIA","pautan":"https://..."}]
alter table public.sekolah add column if not exists maklumat_am jsonb not null default '[]'::jsonb;

-- Maklumat guru untuk rekod persediaan mengajar (data peribadi: hanya pemilik, admin sekolah & penyemaknya)
create table if not exists public.maklumat_guru (
  user_id uuid primary key references public.profil(id) on delete cascade,
  sekolah_id uuid references public.sekolah(id) on delete set null,
  guru_kelas text,
  jantina text check (jantina in ('Lelaki','Perempuan')),
  agama text,
  no_kp text check (no_kp ~ '^[0-9]{12}$'),
  tarikh_mula date,
  opsyen text,
  updated_at timestamptz not null default now()
);
alter table public.maklumat_guru enable row level security;
grant select, insert, update on public.maklumat_guru to authenticated;
revoke all on public.maklumat_guru from anon;

create policy maklumat_guru_baca on public.maklumat_guru for select to authenticated
using (
  user_id = (select auth.uid())
  or (sekolah_id is not null and sekolah_id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah')
  or (sekolah_id is not null and private.boleh_semak(user_id, sekolah_id))
);
create policy maklumat_guru_tambah on public.maklumat_guru for insert to authenticated
with check (user_id = (select auth.uid()));
create policy maklumat_guru_kemas on public.maklumat_guru for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- sekolah_id sentiasa diambil dari profil pemilik
create or replace function private.maklumat_guru_sekolah() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.sekolah_id := (select sekolah_id from public.profil where id = new.user_id);
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists maklumat_guru_sekolah on public.maklumat_guru;
create trigger maklumat_guru_sekolah before insert or update on public.maklumat_guru
for each row execute function private.maklumat_guru_sekolah();
