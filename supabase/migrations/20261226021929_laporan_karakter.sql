-- Laporan pelaksanaan Program Pembentukan Karakter (15 minit): diisi selepas sesi, berasingan daripada RPH
create table public.laporan_karakter (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profil(id) on delete cascade,
  sekolah_id uuid references public.sekolah(id) on delete set null,
  tarikh date not null,
  minggu integer,
  masa_mula time, masa_tamat time,
  kelas text not null check (char_length(kelas) between 1 and 60),
  peringkat text not null default 'rendah' check (peringkat in ('rendah','menengah')),
  kelas_ganti boolean not null default false,
  elemen text[] not null default '{}',
  kod text, tajuk text, konteks text, amalan text,
  bilangan_murid integer check (bilangan_murid between 0 and 200),
  hadir integer check (hadir between 0 and 200),
  catatan text check (char_length(catatan) <= 4000),
  gambar text[] not null default '{}' check (cardinality(gambar) <= 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, tarikh, kelas),
  check (hadir is null or bilangan_murid is null or hadir <= bilangan_murid)
);
create index laporan_karakter_sekolah_idx on public.laporan_karakter (sekolah_id, tarikh);

create function private.laporan_karakter_kawal() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_op = 'UPDATE' then new.user_id := old.user_id; new.created_at := old.created_at; end if;
  new.sekolah_id := (select sekolah_id from public.profil where id = new.user_id);
  new.updated_at := now();
  return new;
end $$;
revoke all on function private.laporan_karakter_kawal() from public;
create trigger laporan_karakter_kawal before insert or update on public.laporan_karakter for each row execute function private.laporan_karakter_kawal();

alter table public.laporan_karakter enable row level security;
revoke all on public.laporan_karakter from anon, authenticated;
grant select, insert, update, delete on public.laporan_karakter to authenticated;
grant all on public.laporan_karakter to service_role;
create policy lk_baca on public.laporan_karakter for select to authenticated using (user_id = (select auth.uid()) or private.boleh_semak(user_id, sekolah_id));
create policy lk_tambah on public.laporan_karakter for insert to authenticated with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy lk_kemas on public.laporan_karakter for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy lk_padam on public.laporan_karakter for delete to authenticated using (user_id = (select auth.uid()));

-- Gambar pelaksanaan: baldi peribadi. Laluan <user_id>/<laporan_id>/<fail>.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('laporan-gambar','laporan-gambar', false, 409600, array['image/jpeg']);
create function private.boleh_lihat_laporan(nama text) returns boolean language sql stable set search_path to '' as $$
  select exists (select 1 from public.laporan_karakter l where l.id::text = split_part(nama, '/', 2) and l.user_id::text = split_part(nama, '/', 1));
$$;
create policy lk_gambar_baca on storage.objects for select to authenticated using (bucket_id = 'laporan-gambar' and private.boleh_lihat_laporan(name));
create policy lk_gambar_tambah on storage.objects for insert to authenticated with check (bucket_id = 'laporan-gambar' and (storage.foldername(name))[1] = (select auth.uid())::text and private.boleh_lihat_laporan(name) and (select private.aktif()));
create policy lk_gambar_padam on storage.objects for delete to authenticated using (bucket_id = 'laporan-gambar' and (storage.foldername(name))[1] = (select auth.uid())::text);
