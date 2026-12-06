-- =========================================================
-- Superadmin: tambah pelanggan secara manual
-- Jika e-mel sudah berdaftar -> langganan terus diberi.
-- Jika belum -> disimpan sebagai pra-pelanggan; langganan aktif
-- automatik sebaik guru log masuk (Google / e-mel) kali pertama.
-- =========================================================
create table if not exists private.pra_pelanggan (
  email text primary key,
  nama text,
  telefon text,
  bulan int not null default 12 check (bulan between 0 and 60),
  catatan text,
  dicipta_oleh uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function private.cipta_profil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare pp private.pra_pelanggan;
begin
  select * into pp from private.pra_pelanggan where email = lower(new.email);
  insert into public.profil (id, email, nama, telefon, is_superadmin)
  values (new.id, new.email, coalesce(
    nullif(pp.nama,''),
    nullif(new.raw_user_meta_data->>'nama',''),
    nullif(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'name',''),
    split_part(new.email,'@',1)),
    nullif(pp.telefon,''),
    exists (select 1 from private.superadmin_emel s where s.email = lower(new.email)))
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

create or replace function public.admin_tambah_pelanggan(
  p_email text, p_nama text default null, p_telefon text default null,
  p_bulan int default 12, p_catatan text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email)); uid uuid; t date;
begin
  perform private.wajib_superadmin();
  if e is null or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-mel tidak sah'; end if;
  if p_bulan is null or p_bulan < 0 or p_bulan > 60 then raise exception 'Bilangan bulan tidak sah'; end if;
  select id into uid from public.profil where lower(email) = e;
  if uid is not null then
    update public.profil set
      nama = coalesce(nullif(trim(p_nama),''), nama),
      telefon = coalesce(nullif(trim(p_telefon),''), telefon)
     where id = uid;
    if p_bulan > 0 then t := public.admin_beri_langganan(uid, p_bulan, coalesce(p_catatan, 'Ditambah superadmin')); end if;
    return jsonb_build_object('status', 'wujud', 'user_id', uid, 'tamat', t);
  end if;
  insert into private.pra_pelanggan (email, nama, telefon, bulan, catatan, dicipta_oleh)
  values (e, nullif(trim(p_nama),''), nullif(trim(p_telefon),''), p_bulan, p_catatan, (select auth.uid()))
  on conflict (email) do update set nama = excluded.nama, telefon = excluded.telefon, bulan = excluded.bulan,
    catatan = excluded.catatan, dicipta_oleh = excluded.dicipta_oleh, created_at = now();
  return jsonb_build_object('status', 'menunggu');
end $$;

create or replace function public.admin_pra_pelanggan()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  perform private.wajib_superadmin();
  select coalesce(jsonb_agg(x order by x.created_at desc), '[]'::jsonb) into r
    from (select email, nama, telefon, bulan, catatan, created_at from private.pra_pelanggan) x;
  return r;
end $$;

create or replace function public.admin_padam_pra_pelanggan(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.wajib_superadmin();
  delete from private.pra_pelanggan where email = lower(trim(p_email));
end $$;

do $$
declare f text;
begin
  foreach f in array array['public.admin_tambah_pelanggan(text,text,text,int,text)',
    'public.admin_pra_pelanggan()', 'public.admin_padam_pra_pelanggan(text)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
