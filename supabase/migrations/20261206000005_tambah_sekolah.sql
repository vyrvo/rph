-- =========================================================
-- Superadmin: tambah sekolah (dengan lesen, admin & senarai guru)
-- Guru yang belum berdaftar disimpan sebagai pra-pelanggan dan
-- dimasukkan ke sekolah secara automatik semasa log masuk pertama.
-- =========================================================
alter table private.pra_pelanggan add column if not exists sekolah_id uuid references public.sekolah(id) on delete cascade;
alter table private.pra_pelanggan add column if not exists peranan text check (peranan in ('guru','penyemak','admin_sekolah'));
create index if not exists pra_pelanggan_sekolah_idx on private.pra_pelanggan (sekolah_id);

create or replace function private.cipta_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare pp private.pra_pelanggan;
begin
  select * into pp from private.pra_pelanggan where email = lower(new.email);
  insert into public.profil (id, email, nama, telefon, is_superadmin, sekolah_id, peranan)
  values (new.id, new.email, coalesce(
    nullif(pp.nama,''),
    nullif(new.raw_user_meta_data->>'nama',''),
    nullif(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'name',''),
    split_part(new.email,'@',1)),
    nullif(pp.telefon,''),
    exists (select 1 from private.superadmin_emel s where s.email = lower(new.email)),
    pp.sekolah_id, coalesce(pp.peranan, 'guru'))
  on conflict (id) do nothing;
  if pp.email is not null then
    if pp.bulan > 0 then
      insert into public.langganan (jenis, user_id, kuota_guru, tamat, sumber, catatan, dicipta_oleh)
      values ('individu', new.id, 1, (current_date + make_interval(months => pp.bulan))::date, 'manual',
              coalesce(pp.catatan, 'Ditambah superadmin'), pp.dicipta_oleh);
    end if;
    delete from private.pra_pelanggan where email = pp.email;
  end if;
  return new;
end $$;

-- Masukkan satu e-mel ke sekolah. Pulangkan: terus | menunggu | penuh | sekolah_lain | tidak_sah
create or replace function private.tambah_ahli_sekolah(p_sekolah uuid, p_email text, p_peranan text)
returns text language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email)); uid uuid; sid_lama uuid; kuota int; ahli int;
begin
  if e is null or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return 'tidak_sah'; end if;
  select id, sekolah_id into uid, sid_lama from public.profil where lower(email) = e;
  if uid is not null and sid_lama = p_sekolah then
    update public.profil set peranan = p_peranan where id = uid and p_peranan = 'admin_sekolah';
    return 'terus';
  end if;
  if uid is not null and sid_lama is not null then return 'sekolah_lain'; end if;
  select max(kuota_guru) into kuota from public.langganan where jenis='sekolah' and sekolah_id=p_sekolah and tamat >= current_date;
  select (select count(*) from public.profil where sekolah_id=p_sekolah)
       + (select count(*) from private.pra_pelanggan where sekolah_id=p_sekolah and email <> e) into ahli;
  if kuota is not null and ahli >= kuota then return 'penuh'; end if;
  if uid is not null then
    update public.profil set sekolah_id = p_sekolah, peranan = p_peranan where id = uid;
    return 'terus';
  end if;
  insert into private.pra_pelanggan (email, bulan, sekolah_id, peranan, catatan, dicipta_oleh)
  values (e, 0, p_sekolah, p_peranan, 'Ahli sekolah', (select auth.uid()))
  on conflict (email) do update set sekolah_id = excluded.sekolah_id, peranan = excluded.peranan,
    dicipta_oleh = excluded.dicipta_oleh, created_at = now();
  return 'menunggu';
end $$;
revoke execute on function private.tambah_ahli_sekolah(uuid,text,text) from public, anon, authenticated;

create or replace function public.admin_tambah_guru_sekolah(p_sekolah uuid, p_emel text[], p_peranan text default 'guru')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare e text; r text; hasil jsonb := '{}'::jsonb;
begin
  perform private.wajib_superadmin();
  if not exists (select 1 from public.sekolah where id = p_sekolah) then raise exception 'Sekolah tidak dijumpai'; end if;
  if p_peranan not in ('guru','penyemak','admin_sekolah') then raise exception 'Peranan tidak sah'; end if;
  foreach e in array coalesce(p_emel, '{}') loop
    continue when nullif(trim(e),'') is null;
    r := private.tambah_ahli_sekolah(p_sekolah, e, p_peranan);
    hasil := jsonb_set(hasil, array[r], coalesce(hasil->r, '[]'::jsonb) || to_jsonb(lower(trim(e))));
  end loop;
  return hasil;
end $$;

create or replace function public.admin_tambah_sekolah(
  p_nama text, p_negeri text, p_kod text default null, p_peringkat text default 'rendah',
  p_kuota int default 0, p_bulan int default 12, p_admin_email text default null,
  p_guru_emel text[] default '{}', p_catatan text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s public.sekolah; t date; ahli jsonb := '{}'::jsonb; g jsonb;
begin
  perform private.wajib_superadmin();
  if nullif(trim(p_nama),'') is null then raise exception 'Isi nama sekolah'; end if;
  if p_peringkat not in ('rendah','menengah','gabungan') then raise exception 'Peringkat tidak sah'; end if;
  if nullif(trim(coalesce(p_kod,'')),'') is not null
     and exists (select 1 from public.sekolah where upper(kod_sekolah) = upper(trim(p_kod))) then
    raise exception 'Kod sekolah % sudah didaftarkan', upper(trim(p_kod));
  end if;
  insert into public.sekolah (nama, negeri, kod_sekolah, peringkat, kumpulan, dicipta_oleh)
  values (trim(p_nama), p_negeri, nullif(upper(trim(coalesce(p_kod,''))),''), p_peringkat,
          case when lower(p_negeri) in ('kedah','kelantan','terengganu') then 'A' else 'B' end, (select auth.uid()))
  returning * into s;
  if coalesce(p_kuota,0) > 0 and coalesce(p_bulan,0) > 0 then
    t := public.admin_lesen_sekolah(s.id, p_kuota, p_bulan, p_catatan);
  end if;
  if nullif(trim(coalesce(p_admin_email,'')),'') is not null then
    ahli := public.admin_tambah_guru_sekolah(s.id, array[p_admin_email], 'admin_sekolah');
  end if;
  g := public.admin_tambah_guru_sekolah(s.id, p_guru_emel, 'guru');
  select coalesce(jsonb_object_agg(k, coalesce(ahli->k,'[]'::jsonb) || coalesce(g->k,'[]'::jsonb)), '{}'::jsonb) into ahli
    from (select jsonb_object_keys(ahli) k union select jsonb_object_keys(g)) x;
  return jsonb_build_object('sekolah_id', s.id, 'kod_jemputan', s.kod_jemputan, 'kumpulan', s.kumpulan, 'lesen_tamat', t, 'ahli', ahli);
end $$;

-- Senarai menunggu: sertakan nama sekolah & peranan
create or replace function public.admin_pra_pelanggan()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r
    from (select pp.email, pp.nama, pp.telefon, pp.bulan, pp.catatan, pp.created_at, pp.peranan, pp.sekolah_id, s.nama as sekolah
            from private.pra_pelanggan pp left join public.sekolah s on s.id = pp.sekolah_id) x;
  return r;
end $$;

-- Senarai sekolah: tambah bilangan menunggu
create or replace function public.admin_sekolah()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r from (
    select s.id, s.nama, s.kod_sekolah, s.negeri, s.kumpulan, s.kod_jemputan, s.created_at,
      (select count(*) from public.profil p where p.sekolah_id=s.id) as bil_guru,
      (select count(*) from private.pra_pelanggan pp where pp.sekolah_id=s.id) as bil_menunggu,
      (select p.nama from public.profil p where p.sekolah_id=s.id and p.peranan='admin_sekolah' limit 1) as admin,
      (select max(l.tamat) from public.langganan l where l.jenis='sekolah' and l.sekolah_id=s.id) as lesen_tamat,
      (select l.kuota_guru from public.langganan l where l.jenis='sekolah' and l.sekolah_id=s.id order by l.tamat desc limit 1) as lesen_kuota
    from public.sekolah s
  ) x;
  return r;
end $$;

do $$
declare f text;
begin
  foreach f in array array['public.admin_tambah_sekolah(text,text,text,text,int,int,text,text[],text)',
    'public.admin_tambah_guru_sekolah(uuid,text[],text)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
