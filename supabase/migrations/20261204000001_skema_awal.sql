-- =========================================================
-- Vyrvo RPH — skema awal (sesi 2027)
-- =========================================================
create extension if not exists pgcrypto;
create schema if not exists private;
grant usage on schema private to authenticated;

create table public.sekolah (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kod_sekolah text,
  negeri text not null,
  kumpulan char(1) not null default 'B' check (kumpulan in ('A','B')),
  peringkat text not null default 'rendah' check (peringkat in ('rendah','menengah','gabungan')),
  logo_url text,
  nama_gb text,
  kod_jemputan text not null unique default upper(substr(encode(gen_random_bytes(6),'hex'),1,8)),
  dicipta_oleh uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.profil (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default '',
  email text,
  telefon text,
  jawatan text default 'Guru',
  sekolah_id uuid references public.sekolah(id) on delete set null,
  peranan text not null default 'guru' check (peranan in ('guru','penyemak','admin_sekolah')),
  is_superadmin boolean not null default false,
  percubaan_tamat timestamptz not null default (now() + interval '14 days'),
  tetapan jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.profil (sekolah_id);

create or replace function private.cipta_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil (id, email, nama)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nama', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.cipta_profil();

create or replace function private.sekolah_saya() returns uuid
language sql stable security definer set search_path = '' as $$
  select sekolah_id from public.profil where id = (select auth.uid())
$$;
create or replace function private.peranan_saya() returns text
language sql stable security definer set search_path = '' as $$
  select peranan from public.profil where id = (select auth.uid())
$$;
create or replace function private.superadmin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_superadmin from public.profil where id = (select auth.uid())), false)
$$;

create table public.langganan (
  id uuid primary key default gen_random_uuid(),
  jenis text not null check (jenis in ('individu','sekolah')),
  user_id uuid references auth.users(id) on delete cascade,
  sekolah_id uuid references public.sekolah(id) on delete cascade,
  kuota_guru int not null default 1,
  mula date not null default current_date,
  tamat date not null,
  bayaran_id uuid,
  created_at timestamptz not null default now(),
  check ((jenis='individu' and user_id is not null) or (jenis='sekolah' and sekolah_id is not null))
);
create index on public.langganan (user_id);
create index on public.langganan (sekolah_id);

create table public.bayaran (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sekolah_id uuid references public.sekolah(id) on delete set null,
  jenis text not null check (jenis in ('individu','sekolah')),
  kuota_guru int not null default 1,
  jumlah_sen int not null,
  bill_code text unique,
  status text not null default 'menunggu' check (status in ('menunggu','berjaya','gagal')),
  refno text,
  created_at timestamptz not null default now(),
  dibayar_pada timestamptz
);
create index on public.bayaran (user_id);

create or replace function private.aktif(uid uuid default null) returns boolean
language sql stable security definer set search_path = '' as $$
  with u as (select coalesce(uid, (select auth.uid())) as id)
  select exists (select 1 from public.profil p, u where p.id = u.id and (p.percubaan_tamat > now() or p.is_superadmin))
      or exists (select 1 from public.langganan l, u where l.jenis='individu' and l.user_id = u.id and l.tamat >= current_date)
      or exists (select 1 from public.langganan l join public.profil p on p.sekolah_id = l.sekolah_id, u
                 where l.jenis='sekolah' and p.id = u.id and l.tamat >= current_date)
$$;

create table public.sesi (
  tahun int primary key,
  mula date not null,
  tamat_a date not null,
  tamat_b date not null
);
create table public.cuti (
  id uuid primary key default gen_random_uuid(),
  tahun int not null references public.sesi(tahun) on delete cascade,
  kumpulan char(1) check (kumpulan in ('A','B')),
  negeri text,
  sekolah_id uuid references public.sekolah(id) on delete cascade,
  nama text not null,
  dari date not null,
  hingga date not null
);
create index on public.cuti (tahun);
create index on public.cuti (sekolah_id);
insert into public.sesi values (2027, '2027-01-04', '2027-12-02', '2027-12-03');

create table public.dskp_subjek (
  id uuid primary key default gen_random_uuid(),
  kurikulum text not null check (kurikulum in ('KSSR','KSSM')),
  tahap text not null,
  nama text not null,
  singkatan text,
  bahasa text not null default 'BM',
  unique (kurikulum, tahap, nama)
);
create table public.dskp_sk (
  id uuid primary key default gen_random_uuid(),
  subjek_id uuid not null references public.dskp_subjek(id) on delete cascade,
  tema text,
  unit text,
  kod text not null,
  huraian text not null,
  susunan int not null default 0
);
create index on public.dskp_sk (subjek_id);
create table public.dskp_sp (
  id uuid primary key default gen_random_uuid(),
  sk_id uuid not null references public.dskp_sk(id) on delete cascade,
  kod text not null,
  huraian text not null,
  susunan int not null default 0
);
create index on public.dskp_sp (sk_id);
create table public.dskp_tp (
  id uuid primary key default gen_random_uuid(),
  subjek_id uuid not null references public.dskp_subjek(id) on delete cascade,
  sk_id uuid references public.dskp_sk(id) on delete cascade,
  tp int not null check (tp between 1 and 6),
  deskriptor text not null
);
create index on public.dskp_tp (subjek_id);
create index on public.dskp_tp (sk_id);

create table public.jadual (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  hari int not null check (hari between 0 and 6),
  masa_mula time not null,
  masa_tamat time not null,
  kelas text not null,
  subjek_id uuid references public.dskp_subjek(id) on delete set null,
  subjek_nama text not null,
  bilangan_murid int,
  created_at timestamptz not null default now()
);
create index on public.jadual (user_id);
create index on public.jadual (subjek_id);

create table public.rpt (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tahun int not null default 2027,
  subjek_id uuid references public.dskp_subjek(id) on delete set null,
  subjek_nama text not null,
  kelas text not null,
  minggu int not null check (minggu between 1 and 53),
  tema text,
  tajuk text,
  sk_ids uuid[] not null default '{}',
  sp_ids uuid[] not null default '{}',
  catatan text,
  unique (user_id, tahun, kelas, subjek_nama, minggu)
);
create index on public.rpt (subjek_id);

create table public.rph (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sekolah_id uuid references public.sekolah(id) on delete set null,
  tarikh date not null,
  minggu int,
  jadual_id uuid references public.jadual(id) on delete set null,
  masa_mula time,
  masa_tamat time,
  kelas text not null,
  subjek_id uuid references public.dskp_subjek(id) on delete set null,
  subjek_nama text not null,
  bilangan_murid int,
  tema text,
  tajuk text,
  sk_ids uuid[] not null default '{}',
  sp_ids uuid[] not null default '{}',
  sk_teks text,
  sp_teks text,
  objektif text,
  kriteria_kejayaan text,
  set_induksi text,
  aktiviti jsonb not null default '[]'::jsonb,
  penutup text,
  bbm text[] not null default '{}',
  emk text[] not null default '{}',
  kbat text[] not null default '{}',
  pak21 text[] not null default '{}',
  nilai text[] not null default '{}',
  pentaksiran text[] not null default '{}',
  tp_sasaran int[] not null default '{}',
  pdpr boolean not null default false,
  refleksi text,
  murid_capai int,
  murid_tidak_capai int,
  tindakan_susulan text,
  tidak_dilaksanakan boolean not null default false,
  sebab_tidak text,
  status text not null default 'draf' check (status in ('draf','dihantar','disahkan','pindaan')),
  dihantar_pada timestamptz,
  disemak_oleh uuid references auth.users(id) on delete set null,
  disemak_pada timestamptz,
  ulasan_penyemak text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.rph (user_id, tarikh);
create index on public.rph (sekolah_id, status);
create index on public.rph (jadual_id);
create index on public.rph (subjek_id);
create index on public.rph (disemak_oleh);

-- Pemilik: draf <-> dihantar sahaja. Penyemak: hanya status (disahkan/pindaan) & ulasan.
create or replace function private.kawal_rph()
returns trigger language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); s text; u text;
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.sekolah_id := (select sekolah_id from public.profil where id = new.user_id);
    if new.status not in ('draf','dihantar') then new.status := 'draf'; end if;
    if new.status = 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := null; new.disemak_pada := null; new.ulasan_penyemak := null;
    return new;
  end if;
  if uid is null then return new; end if;
  if uid = old.user_id then
    if new.status not in ('draf','dihantar') then new.status := old.status; end if;
    if new.status = 'dihantar' and old.status <> 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := old.disemak_oleh; new.disemak_pada := old.disemak_pada;
    new.ulasan_penyemak := old.ulasan_penyemak;
    new.user_id := old.user_id; new.sekolah_id := old.sekolah_id;
    if old.status = 'disahkan' and (new.objektif is distinct from old.objektif or new.aktiviti is distinct from old.aktiviti) then
      new.status := 'dihantar'; new.dihantar_pada := now();
    end if;
  else
    s := new.status; u := new.ulasan_penyemak;
    new := old;
    new.status := case when s in ('disahkan','pindaan') then s else old.status end;
    new.ulasan_penyemak := u;
    new.disemak_oleh := uid; new.disemak_pada := now(); new.updated_at := now();
  end if;
  return new;
end $$;
create trigger rph_kawal before insert or update on public.rph
  for each row execute function private.kawal_rph();

create table public.ai_guna (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  jenis text not null default 'rph',
  token_masuk int,
  token_keluar int,
  created_at timestamptz not null default now()
);
create index on public.ai_guna (user_id, created_at);

alter table public.sekolah     enable row level security;
alter table public.profil      enable row level security;
alter table public.langganan   enable row level security;
alter table public.bayaran     enable row level security;
alter table public.sesi        enable row level security;
alter table public.cuti        enable row level security;
alter table public.dskp_subjek enable row level security;
alter table public.dskp_sk     enable row level security;
alter table public.dskp_sp     enable row level security;
alter table public.dskp_tp     enable row level security;
alter table public.jadual      enable row level security;
alter table public.rpt         enable row level security;
alter table public.rph         enable row level security;
alter table public.ai_guna     enable row level security;

create policy sekolah_baca on public.sekolah for select to authenticated
  using (id = (select private.sekolah_saya()) or (select private.superadmin()));
create policy sekolah_kemas on public.sekolah for update to authenticated
  using ((id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah') or (select private.superadmin()))
  with check ((id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah') or (select private.superadmin()));

create policy profil_baca on public.profil for select to authenticated
  using (id = (select auth.uid())
         or (sekolah_id is not null and sekolah_id = (select private.sekolah_saya()))
         or (select private.superadmin()));
create policy profil_kemas on public.profil for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.profil from authenticated, anon;
grant update (nama, telefon, jawatan, tetapan) on public.profil to authenticated;

create policy langganan_baca on public.langganan for select to authenticated
  using (user_id = (select auth.uid()) or sekolah_id = (select private.sekolah_saya()) or (select private.superadmin()));
create policy bayaran_baca on public.bayaran for select to authenticated
  using (user_id = (select auth.uid()) or (select private.superadmin()));

create policy sesi_baca on public.sesi for select to authenticated using (true);
create policy cuti_baca on public.cuti for select to authenticated
  using (sekolah_id is null or sekolah_id = (select private.sekolah_saya()) or (select private.superadmin()));
create policy cuti_tambah on public.cuti for insert to authenticated
  with check ((select private.superadmin()) or (sekolah_id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah'));
create policy cuti_kemas on public.cuti for update to authenticated
  using ((select private.superadmin()) or (sekolah_id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah'))
  with check ((select private.superadmin()) or (sekolah_id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah'));
create policy cuti_padam on public.cuti for delete to authenticated
  using ((select private.superadmin()) or (sekolah_id = (select private.sekolah_saya()) and (select private.peranan_saya()) = 'admin_sekolah'));

-- DSKP: baca semua; tulis superadmin
do $$
declare t text;
begin
  foreach t in array array['dskp_subjek','dskp_sk','dskp_sp','dskp_tp'] loop
    execute format('create policy %1$s_baca on public.%1$s for select to authenticated using (true)', t);
    execute format('create policy %1$s_tambah on public.%1$s for insert to authenticated with check ((select private.superadmin()))', t);
    execute format('create policy %1$s_kemas on public.%1$s for update to authenticated using ((select private.superadmin())) with check ((select private.superadmin()))', t);
    execute format('create policy %1$s_padam on public.%1$s for delete to authenticated using ((select private.superadmin()))', t);
  end loop;
end $$;

create policy jadual_baca on public.jadual for select to authenticated using (user_id = (select auth.uid()));
create policy jadual_tambah on public.jadual for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy jadual_kemas on public.jadual for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy jadual_padam on public.jadual for delete to authenticated using (user_id = (select auth.uid()));

create policy rpt_baca on public.rpt for select to authenticated using (user_id = (select auth.uid()));
create policy rpt_tambah on public.rpt for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy rpt_kemas on public.rpt for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy rpt_padam on public.rpt for delete to authenticated using (user_id = (select auth.uid()));

create policy rph_baca on public.rph for select to authenticated
  using (user_id = (select auth.uid())
     or (sekolah_id = (select private.sekolah_saya())
         and (select private.peranan_saya()) in ('penyemak','admin_sekolah')
         and status <> 'draf'));
create policy rph_tambah on public.rph for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.aktif()));
create policy rph_kemas on public.rph for update to authenticated
  using (user_id = (select auth.uid())
     or (sekolah_id = (select private.sekolah_saya())
         and (select private.peranan_saya()) in ('penyemak','admin_sekolah') and status <> 'draf'))
  with check ((user_id = (select auth.uid()) and (select private.aktif()))
     or sekolah_id = (select private.sekolah_saya()));
create policy rph_padam on public.rph for delete to authenticated
  using (user_id = (select auth.uid()) and status in ('draf','pindaan'));

create policy ai_guna_baca on public.ai_guna for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.daftar_sekolah(p_nama text, p_negeri text, p_kod text default null, p_peringkat text default 'rendah')
returns public.sekolah language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); s public.sekolah; k char(1);
begin
  if uid is null then raise exception 'Perlu log masuk'; end if;
  if (select sekolah_id from public.profil where id = uid) is not null then
    raise exception 'Anda sudah berada dalam sekolah';
  end if;
  k := case when lower(p_negeri) in ('kedah','kelantan','terengganu') then 'A' else 'B' end;
  insert into public.sekolah (nama, negeri, kod_sekolah, peringkat, kumpulan, dicipta_oleh)
  values (trim(p_nama), p_negeri, nullif(trim(coalesce(p_kod,'')),''), p_peringkat, k, uid)
  returning * into s;
  update public.profil set sekolah_id = s.id, peranan = 'admin_sekolah' where id = uid;
  return s;
end $$;

create or replace function public.sertai_sekolah(p_kod text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); sid uuid; kuota int; ahli int;
begin
  if uid is null then raise exception 'Perlu log masuk'; end if;
  select id into sid from public.sekolah where kod_jemputan = upper(trim(p_kod));
  if sid is null then raise exception 'Kod jemputan tidak sah'; end if;
  select max(kuota_guru) into kuota from public.langganan
    where jenis='sekolah' and sekolah_id = sid and tamat >= current_date;
  select count(*) into ahli from public.profil where sekolah_id = sid;
  if kuota is not null and ahli >= kuota then
    raise exception 'Kuota lesen sekolah (% guru) sudah penuh. Hubungi admin sekolah.', kuota;
  end if;
  update public.profil set sekolah_id = sid, peranan = 'guru' where id = uid;
  return sid;
end $$;

create or replace function public.tetap_peranan(p_guru uuid, p_peranan text)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); sid uuid;
begin
  select sekolah_id into sid from public.profil where id = uid and peranan = 'admin_sekolah';
  if sid is null then raise exception 'Hanya admin sekolah'; end if;
  if p_peranan not in ('guru','penyemak','admin_sekolah') then raise exception 'Peranan tidak sah'; end if;
  update public.profil set peranan = p_peranan where id = p_guru and sekolah_id = sid;
end $$;

create or replace function public.keluarkan_guru(p_guru uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); sid uuid;
begin
  select sekolah_id into sid from public.profil where id = uid and peranan = 'admin_sekolah';
  if sid is null then raise exception 'Hanya admin sekolah'; end if;
  if p_guru = uid then raise exception 'Tidak boleh keluarkan diri sendiri'; end if;
  update public.profil set sekolah_id = null, peranan = 'guru' where id = p_guru and sekolah_id = sid;
end $$;

create or replace function public.status_akaun()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'aktif', private.aktif(),
    'percubaan_tamat', (select percubaan_tamat from public.profil where id = (select auth.uid())),
    'langganan_tamat', (select max(tamat) from public.langganan l
        where (l.jenis='individu' and l.user_id = (select auth.uid()))
           or (l.jenis='sekolah' and l.sekolah_id = private.sekolah_saya())),
    'ai_bulan_ini', (select count(*) from public.ai_guna
        where user_id = (select auth.uid()) and created_at >= date_trunc('month', now()))
  )
$$;

create or replace function public.salin_rph(p_id uuid, p_tarikh date, p_kelas text default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare r public.rph; baru uuid;
begin
  select * into r from public.rph where id = p_id and user_id = (select auth.uid());
  if r.id is null then raise exception 'RPH tidak dijumpai'; end if;
  insert into public.rph (tarikh, kelas, subjek_id, subjek_nama, bilangan_murid, tema, tajuk, sk_ids, sp_ids, sk_teks, sp_teks,
     objektif, kriteria_kejayaan, set_induksi, aktiviti, penutup, bbm, emk, kbat, pak21, nilai, pentaksiran, tp_sasaran, pdpr,
     masa_mula, masa_tamat, minggu)
  values (p_tarikh, coalesce(p_kelas, r.kelas), r.subjek_id, r.subjek_nama, r.bilangan_murid, r.tema, r.tajuk, r.sk_ids, r.sp_ids,
     r.sk_teks, r.sp_teks, r.objektif, r.kriteria_kejayaan, r.set_induksi, r.aktiviti, r.penutup, r.bbm, r.emk, r.kbat, r.pak21,
     r.nilai, r.pentaksiran, r.tp_sasaran, r.pdpr, r.masa_mula, r.masa_tamat, r.minggu)
  returning id into baru;
  return baru;
end $$;

revoke execute on function public.daftar_sekolah(text,text,text,text) from public, anon;
revoke execute on function public.sertai_sekolah(text) from public, anon;
revoke execute on function public.tetap_peranan(uuid,text) from public, anon;
revoke execute on function public.keluarkan_guru(uuid) from public, anon;
revoke execute on function public.status_akaun() from public, anon;
revoke execute on function public.salin_rph(uuid,date,text) from public, anon;
grant execute on function public.daftar_sekolah(text,text,text,text) to authenticated;
grant execute on function public.sertai_sekolah(text) to authenticated;
grant execute on function public.tetap_peranan(uuid,text) to authenticated;
grant execute on function public.keluarkan_guru(uuid) to authenticated;
grant execute on function public.status_akaun() to authenticated;
grant execute on function public.salin_rph(uuid,date,text) to authenticated;

revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

-- Data API: anon tiada akses langsung
revoke all on all tables in schema public from anon;
grant select on all tables in schema public to authenticated;
revoke insert, update, delete on public.langganan, public.bayaran, public.ai_guna, public.sesi from authenticated;
grant insert, update, delete on public.jadual, public.rpt, public.rph to authenticated;
grant insert, update, delete on public.cuti, public.dskp_subjek, public.dskp_sk, public.dskp_sp, public.dskp_tp to authenticated;
grant update on public.sekolah to authenticated;
revoke insert, delete on public.sekolah from authenticated;
