-- =========================================================
-- Superadmin & pengurusan pelanggan
-- =========================================================

-- Senarai e-mel superadmin (auto dinaikkan pangkat semasa daftar)
create table if not exists private.superadmin_emel (email text primary key);
insert into private.superadmin_emel values ('szsolutionsmiri@gmail.com') on conflict do nothing;

create or replace function private.cipta_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil (id, email, nama, is_superadmin)
  values (new.id, new.email, coalesce(
    nullif(new.raw_user_meta_data->>'nama',''),
    nullif(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'name',''),
    split_part(new.email,'@',1)),
    exists (select 1 from private.superadmin_emel s where s.email = lower(new.email)))
  on conflict (id) do nothing;
  return new;
end $$;

-- jika akaun sudah wujud
update public.profil set is_superadmin = true
 where lower(email) in (select email from private.superadmin_emel);

-- Maklumat tambahan langganan
alter table public.langganan add column if not exists sumber text not null default 'toyyibpay'
  check (sumber in ('toyyibpay','manual'));
alter table public.langganan add column if not exists catatan text;
alter table public.langganan add column if not exists dicipta_oleh uuid references auth.users(id) on delete set null;
create index if not exists langganan_dicipta_oleh_idx on public.langganan (dicipta_oleh);

-- Pengawal: hanya superadmin
create or replace function private.wajib_superadmin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.superadmin() then raise exception 'Hanya superadmin dibenarkan'; end if;
end $$;

-- Statistik ringkas
create or replace function public.admin_statistik()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select jsonb_build_object(
    'guru', (select count(*) from public.profil),
    'baru_7hari', (select count(*) from public.profil where created_at > now() - interval '7 days'),
    'berbayar', (select count(distinct p.id) from public.profil p
                  where exists (select 1 from public.langganan l where l.tamat >= current_date
                     and ((l.jenis='individu' and l.user_id=p.id) or (l.jenis='sekolah' and l.sekolah_id=p.sekolah_id)))),
    'percubaan', (select count(*) from public.profil p where p.percubaan_tamat > now()
                  and not exists (select 1 from public.langganan l where l.tamat >= current_date
                     and ((l.jenis='individu' and l.user_id=p.id) or (l.jenis='sekolah' and l.sekolah_id=p.sekolah_id)))),
    'sekolah', (select count(*) from public.sekolah),
    'hasil_sen', (select coalesce(sum(jumlah_sen),0) from public.bayaran where status='berjaya'),
    'hasil_bulan_sen', (select coalesce(sum(jumlah_sen),0) from public.bayaran where status='berjaya' and dibayar_pada >= date_trunc('month', now())),
    'bayaran_menunggu', (select count(*) from public.bayaran where status='menunggu'),
    'rph', (select count(*) from public.rph),
    'ai_bulan', (select count(*) from public.ai_guna where created_at >= date_trunc('month', now()))
  ) into r;
  return r;
end $$;

-- Senarai pelanggan (guru) dengan status
create or replace function public.admin_pelanggan()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select p.id, p.nama, p.email, p.telefon, p.peranan, p.is_superadmin, p.created_at, p.percubaan_tamat,
      s.nama as sekolah, s.negeri,
      (select max(l.tamat) from public.langganan l where l.jenis='individu' and l.user_id=p.id) as tamat_individu,
      (select max(l.tamat) from public.langganan l where l.jenis='sekolah' and l.sekolah_id=p.sekolah_id) as tamat_sekolah,
      (select count(*) from public.rph r where r.user_id=p.id) as bil_rph,
      (select max(r.updated_at) from public.rph r where r.user_id=p.id) as aktif_terakhir,
      (select count(*) from public.ai_guna a where a.user_id=p.id and a.created_at >= date_trunc('month', now())) as ai_bulan
    from public.profil p left join public.sekolah s on s.id = p.sekolah_id
  ) x;
  return r;
end $$;

-- Senarai sekolah
create or replace function public.admin_sekolah()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select s.id, s.nama, s.kod_sekolah, s.negeri, s.kumpulan, s.kod_jemputan, s.created_at,
      (select count(*) from public.profil p where p.sekolah_id=s.id) as bil_guru,
      (select p.nama from public.profil p where p.sekolah_id=s.id and p.peranan='admin_sekolah' limit 1) as admin,
      (select max(l.tamat) from public.langganan l where l.jenis='sekolah' and l.sekolah_id=s.id) as lesen_tamat,
      (select l.kuota_guru from public.langganan l where l.jenis='sekolah' and l.sekolah_id=s.id order by l.tamat desc limit 1) as lesen_kuota
    from public.sekolah s
  ) x;
  return r;
end $$;

-- Senarai bayaran
create or replace function public.admin_bayaran()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select b.*, p.nama, p.email, s.nama as sekolah
    from public.bayaran b join public.profil p on p.id=b.user_id left join public.sekolah s on s.id=b.sekolah_id
    order by b.created_at desc limit 500
  ) x;
  return r;
end $$;

-- Beri / lanjut langganan individu secara manual (cth. bayaran tunai / pindahan bank)
create or replace function public.admin_beri_langganan(p_user uuid, p_bulan int default 12, p_catatan text default null)
returns date language plpgsql security definer set search_path = '' as $$
declare asas date; t date;
begin
  perform private.wajib_superadmin();
  if p_bulan is null or p_bulan < 1 or p_bulan > 60 then raise exception 'Bilangan bulan tidak sah'; end if;
  select greatest(coalesce(max(tamat), current_date), current_date) into asas
    from public.langganan where jenis='individu' and user_id=p_user;
  t := (asas + make_interval(months => p_bulan))::date;
  insert into public.langganan (jenis, user_id, kuota_guru, tamat, sumber, catatan, dicipta_oleh)
  values ('individu', p_user, 1, t, 'manual', p_catatan, (select auth.uid()));
  return t;
end $$;

-- Lanjut percubaan
create or replace function public.admin_lanjut_percubaan(p_user uuid, p_hari int default 14)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare t timestamptz;
begin
  perform private.wajib_superadmin();
  update public.profil set percubaan_tamat = greatest(percubaan_tamat, now()) + make_interval(days => p_hari)
   where id = p_user returning percubaan_tamat into t;
  return t;
end $$;

-- Batalkan langganan individu yang aktif (tamat semalam)
create or replace function public.admin_batal_langganan(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.wajib_superadmin();
  update public.langganan set tamat = current_date - 1,
         catatan = coalesce(catatan || ' | ', '') || 'Dibatalkan ' || to_char(now(),'YYYY-MM-DD')
   where jenis='individu' and user_id=p_user and tamat >= current_date;
  update public.profil set percubaan_tamat = least(percubaan_tamat, now()) where id = p_user;
end $$;

-- Lesen sekolah manual
create or replace function public.admin_lesen_sekolah(p_sekolah uuid, p_kuota int, p_bulan int default 12, p_catatan text default null)
returns date language plpgsql security definer set search_path = '' as $$
declare asas date; t date;
begin
  perform private.wajib_superadmin();
  if p_kuota is null or p_kuota < 1 then raise exception 'Kuota tidak sah'; end if;
  select greatest(coalesce(max(tamat), current_date), current_date) into asas
    from public.langganan where jenis='sekolah' and sekolah_id=p_sekolah;
  t := (asas + make_interval(months => p_bulan))::date;
  insert into public.langganan (jenis, sekolah_id, kuota_guru, tamat, sumber, catatan, dicipta_oleh)
  values ('sekolah', p_sekolah, p_kuota, t, 'manual', p_catatan, (select auth.uid()));
  return t;
end $$;

-- Sahkan bayaran secara manual (jika callback ToyyibPay gagal)
create or replace function public.admin_sahkan_bayaran(p_bayaran uuid)
returns date language plpgsql security definer set search_path = '' as $$
declare b public.bayaran; asas date; t date;
begin
  perform private.wajib_superadmin();
  select * into b from public.bayaran where id = p_bayaran for update;
  if b.id is null then raise exception 'Bayaran tidak dijumpai'; end if;
  if b.status = 'berjaya' then raise exception 'Bayaran ini sudah disahkan'; end if;
  update public.bayaran set status='berjaya', dibayar_pada=now() where id=b.id;
  if b.jenis = 'sekolah' then
    select greatest(coalesce(max(tamat), current_date), current_date) into asas from public.langganan where jenis='sekolah' and sekolah_id=b.sekolah_id;
  else
    select greatest(coalesce(max(tamat), current_date), current_date) into asas from public.langganan where jenis='individu' and user_id=b.user_id;
  end if;
  t := (asas + interval '12 months')::date;
  insert into public.langganan (jenis, user_id, sekolah_id, kuota_guru, tamat, bayaran_id, sumber, catatan, dicipta_oleh)
  values (b.jenis, case when b.jenis='individu' then b.user_id end, case when b.jenis='sekolah' then b.sekolah_id end,
          b.kuota_guru, t, b.id, 'manual', 'Bayaran disahkan manual', (select auth.uid()));
  return t;
end $$;

-- Hak laksana: hanya pengguna log masuk (fungsi sendiri semak superadmin)
do $$
declare f text;
begin
  foreach f in array array[
    'public.admin_statistik()', 'public.admin_pelanggan()', 'public.admin_sekolah()', 'public.admin_bayaran()',
    'public.admin_beri_langganan(uuid,int,text)', 'public.admin_lanjut_percubaan(uuid,int)',
    'public.admin_batal_langganan(uuid)', 'public.admin_lesen_sekolah(uuid,int,int,text)', 'public.admin_sahkan_bayaran(uuid)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;
