-- Kaedah pembayaran: FPX (ToyyibPay), QR / pindahan bank (resit), Shopee (No. Pesanan), LPO (sebut harga di vyrvo.my)
-- (Disalin daripada migrasi yang sudah dijalankan di Supabase, versi 20261213032849.)
create table if not exists public.tetapan_bayaran (
  id int primary key default 1 check (id = 1),
  fpx_on boolean not null default false,
  qr_on boolean not null default true,
  shopee_on boolean not null default true,
  lpo_on boolean not null default true,
  shopee_url text,
  bank_name text, bank_acc text, bank_holder text,
  qr_url text,
  updated_at timestamptz not null default now()
);
insert into public.tetapan_bayaran (id) values (1) on conflict do nothing;
alter table public.tetapan_bayaran enable row level security;
drop policy if exists tetapan_bayaran_baca on public.tetapan_bayaran;
create policy tetapan_bayaran_baca on public.tetapan_bayaran for select to anon, authenticated using (true);
drop policy if exists tetapan_bayaran_ubah on public.tetapan_bayaran;
create policy tetapan_bayaran_ubah on public.tetapan_bayaran for update to authenticated
  using ((select private.superadmin())) with check ((select private.superadmin()));
grant select on public.tetapan_bayaran to anon, authenticated;
grant update on public.tetapan_bayaran to authenticated;

alter table public.bayaran
  add column if not exists kaedah text not null default 'toyyibpay' check (kaedah in ('toyyibpay','qr','shopee')),
  add column if not exists resit_path text,
  add column if not exists order_no text,
  add column if not exists telefon text,
  add column if not exists catatan text;
create unique index if not exists bayaran_order_unik on public.bayaran (upper(order_no)) where order_no is not null and status <> 'gagal';

-- Bucket resit (peribadi): pengguna muat naik ke folder <uid>/, superadmin baca
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resit', 'resit', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
drop policy if exists "resit muat naik sendiri" on storage.objects;
create policy "resit muat naik sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'resit' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "resit baca sendiri atau superadmin" on storage.objects;
create policy "resit baca sendiri atau superadmin" on storage.objects for select to authenticated
  using (bucket_id = 'resit' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.superadmin())));

-- Gambar QR DuitNow (bucket logo, folder bayar/, superadmin sahaja tulis)
drop policy if exists "superadmin qr bayar" on storage.objects;
create policy "superadmin qr bayar" on storage.objects for all to authenticated
  using (bucket_id = 'logo' and (storage.foldername(name))[1] = 'bayar' and (select private.superadmin()))
  with check (bucket_id = 'logo' and (storage.foldername(name))[1] = 'bayar' and (select private.superadmin()));

-- Pengguna hantar bayaran manual (QR resit / No. Pesanan Shopee)
-- (Versi terkini fungsi ini ada dalam 20261218160453_stripe_tidak_halang_manual.sql)
create or replace function public.hantar_bayaran_manual(p_jenis text, p_kuota int, p_kaedah text, p_resit text default null, p_order text default null, p_telefon text default null)
returns uuid language plpgsql security definer set search_path to '' as $$
declare uid uuid := (select auth.uid()); sid uuid; kuota int; jumlah int; nid uuid; ord text;
begin
  if uid is null then raise exception 'Sila log masuk'; end if;
  if p_jenis not in ('individu','sekolah') then raise exception 'Jenis tidak sah'; end if;
  if p_kaedah not in ('qr','shopee') then raise exception 'Kaedah tidak sah'; end if;
  if coalesce(length(regexp_replace(coalesce(p_telefon,''), '\D', '', 'g')), 0) < 9 then raise exception 'Isi nombor telefon yang sah'; end if;
  if p_jenis = 'sekolah' then
    select sekolah_id into sid from public.profil where id = uid and peranan = 'admin_sekolah';
    if sid is null then raise exception 'Hanya admin sekolah boleh membeli lesen sekolah'; end if;
    if p_kaedah = 'shopee' then raise exception 'Lesen sekolah tidak dijual di Shopee. Guna QR Pay atau LPO.'; end if;
    kuota := greatest(10, coalesce(p_kuota, 10));
    if kuota > 2000 then raise exception 'Kuota terlalu besar'; end if;
    jumlah := kuota * 2000;
  else
    kuota := 1; jumlah := 2500;
  end if;
  if p_kaedah = 'qr' then
    if p_resit is null or split_part(p_resit, '/', 1) <> uid::text then raise exception 'Muat naik resit dahulu'; end if;
  else
    ord := upper(regexp_replace(coalesce(p_order,''), '\s', '', 'g'));
    if ord !~ '^[A-Z0-9]{8,30}$' then raise exception 'No. Pesanan Shopee tidak sah'; end if;
    if exists (select 1 from public.bayaran where upper(order_no) = ord and status <> 'gagal') then raise exception 'No. Pesanan ini sudah dihantar sebelum ini'; end if;
  end if;
  if exists (select 1 from public.bayaran where kaedah <> 'toyyibpay' and status = 'menunggu' and jenis = p_jenis
             and (case when p_jenis = 'sekolah' then sekolah_id = sid else user_id = uid end)) then
    raise exception 'Bayaran anda sebelum ini masih disemak';
  end if;
  insert into public.bayaran (user_id, sekolah_id, jenis, kuota_guru, jumlah_sen, status, kaedah, resit_path, order_no, telefon)
  values (uid, sid, p_jenis, kuota, jumlah, 'menunggu', p_kaedah, case when p_kaedah = 'qr' then p_resit end, ord, p_telefon)
  returning id into nid;
  return nid;
end $$;
revoke execute on function public.hantar_bayaran_manual(text,int,text,text,text,text) from public, anon;
grant execute on function public.hantar_bayaran_manual(text,int,text,text,text,text) to authenticated;

-- Superadmin tolak bayaran manual
create or replace function public.admin_tolak_bayaran(p_bayaran uuid, p_sebab text)
returns void language plpgsql security definer set search_path to '' as $$
begin
  perform private.wajib_superadmin();
  update public.bayaran set status = 'gagal', catatan = left(coalesce(p_sebab, 'Ditolak'), 200)
   where id = p_bayaran and status = 'menunggu';
  if not found then raise exception 'Bayaran tidak dijumpai atau sudah diproses'; end if;
end $$;
revoke execute on function public.admin_tolak_bayaran(uuid,text) from public, anon;
grant execute on function public.admin_tolak_bayaran(uuid,text) to authenticated;

-- Sahkan bayaran: catatan ikut kaedah
-- (Versi terkini fungsi ini ada dalam 20261220150000_baiki_bayaran_dan_semakan.sql)
create or replace function public.admin_sahkan_bayaran(p_bayaran uuid)
returns date language plpgsql security definer set search_path to '' as $function$
declare b public.bayaran; asas date; t date;
begin
  perform private.wajib_superadmin();
  select * into b from public.bayaran where id = p_bayaran for update;
  if b.id is null then raise exception 'Bayaran tidak dijumpai'; end if;
  if b.status = 'berjaya' then raise exception 'Bayaran ini sudah disahkan'; end if;
  update public.bayaran set status='berjaya', dibayar_pada=now(), catatan=null where id=b.id;
  if b.jenis = 'sekolah' then
    select greatest(coalesce(max(tamat), current_date), current_date) into asas from public.langganan where jenis='sekolah' and sekolah_id=b.sekolah_id;
  else
    select greatest(coalesce(max(tamat), current_date), current_date) into asas from public.langganan where jenis='individu' and user_id=b.user_id;
  end if;
  t := (asas + interval '12 months')::date;
  insert into public.langganan (jenis, user_id, sekolah_id, kuota_guru, tamat, bayaran_id, sumber, catatan, dicipta_oleh)
  values (b.jenis, case when b.jenis='individu' then b.user_id end, case when b.jenis='sekolah' then b.sekolah_id end,
          b.kuota_guru, t, b.id, 'manual',
          case b.kaedah when 'qr' then 'QR / pindahan bank disahkan' when 'shopee' then 'Shopee #' || b.order_no else 'Bayaran disahkan manual' end,
          (select auth.uid()));
  return t;
end $function$;
