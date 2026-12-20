-- Bayaran Stripe yang belum siap tidak menghalang bayaran manual (QR / Shopee)
CREATE OR REPLACE FUNCTION public.hantar_bayaran_manual(p_jenis text, p_kuota integer, p_kaedah text, p_resit text DEFAULT NULL::text, p_order text DEFAULT NULL::text, p_telefon text DEFAULT NULL::text)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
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
  if exists (select 1 from public.bayaran where kaedah in ('qr','shopee') and status = 'menunggu' and jenis = p_jenis
             and (case when p_jenis = 'sekolah' then sekolah_id = sid else user_id = uid end)) then
    raise exception 'Bayaran anda sebelum ini masih disemak';
  end if;
  insert into public.bayaran (user_id, sekolah_id, jenis, kuota_guru, jumlah_sen, status, kaedah, resit_path, order_no, telefon)
  values (uid, sid, p_jenis, kuota, jumlah, 'menunggu', p_kaedah, case when p_kaedah = 'qr' then p_resit end, ord, p_telefon)
  returning id into nid;
  return nid;
end $function$;
