-- Baiki bug bayaran & semakan RPH (20 Dis 2026)
-- 1) admin_sahkan_bayaran: hanya bayaran yang masih "menunggu", dan bukan bayaran Stripe (disahkan oleh Stripe sendiri).
-- 2) kawal_rph: RPH yang sudah disahkan kembali ke "dihantar" jika mana-mana kandungan PdP berubah
--    (bukan objektif/aktiviti sahaja). Refleksi selepas PdP tidak menghantar semula RPH.

create or replace function public.admin_sahkan_bayaran(p_bayaran uuid)
returns date
language plpgsql
security definer
set search_path to ''
as $function$
declare b public.bayaran; asas date; t date;
begin
  perform private.wajib_superadmin();
  select * into b from public.bayaran where id = p_bayaran for update;
  if b.id is null then raise exception 'Bayaran tidak dijumpai'; end if;
  if b.status = 'berjaya' then raise exception 'Bayaran ini sudah disahkan'; end if;
  if b.status <> 'menunggu' then raise exception 'Bayaran ini sudah ditolak atau gagal. Minta pengguna hantar semula.'; end if;
  if b.kaedah = 'stripe' then raise exception 'Bayaran Stripe disahkan oleh Stripe sendiri. Semak di papan pemuka Stripe.'; end if;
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

create or replace function private.kawal_rph()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare uid uuid := (select auth.uid()); s text; u text; g smallint;
  -- Medan kandungan PdP: jika berubah selepas disahkan, RPH perlu disemak semula
  kandungan constant text[] := array['tarikh','minggu','jadual_id','masa_mula','masa_tamat','kelas','subjek_id','subjek_nama',
    'bilangan_murid','tema','tajuk','sk_ids','sp_ids','sk_teks','sp_teks','objektif','kriteria_kejayaan','set_induksi',
    'aktiviti','penutup','bbm','emk','kbat','pak21','nilai','pentaksiran','tp_sasaran','pdpr'];
  jn jsonb; jo jsonb; k text;
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.sekolah_id := (select sekolah_id from public.profil where id = new.user_id);
    if new.status not in ('draf','dihantar') then new.status := 'draf'; end if;
    if new.status = 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := null; new.disemak_pada := null; new.ulasan_penyemak := null; new.gred := null;
    new.drive_pdf_id := null; new.drive_data_id := null; new.drive_kemas := false; new.diarkib_pada := null;
    return new;
  end if;
  if uid is null then return new; end if;
  if old.diarkib_pada is not null then
    raise exception 'RPH ini telah diarkib ke Google Drive. Tekan "Pulihkan" dahulu untuk mengubahnya.';
  end if;
  if uid = old.user_id then
    if new.status not in ('draf','dihantar') then new.status := old.status; end if;
    if new.status = 'dihantar' and old.status <> 'dihantar' then new.dihantar_pada := now(); end if;
    new.disemak_oleh := old.disemak_oleh; new.disemak_pada := old.disemak_pada;
    new.ulasan_penyemak := old.ulasan_penyemak; new.gred := old.gred;
    new.user_id := old.user_id; new.sekolah_id := old.sekolah_id;
    if old.status = 'disahkan' then
      jn := to_jsonb(new); jo := to_jsonb(old);
      foreach k in array kandungan loop
        if jn -> k is distinct from jo -> k then
          new.status := 'dihantar'; new.dihantar_pada := now();
          exit;
        end if;
      end loop;
    end if;
  else
    s := new.status; u := new.ulasan_penyemak; g := new.gred;
    new := old;
    new.status := case when s in ('disahkan','pindaan') then s else old.status end;
    new.ulasan_penyemak := u; new.gred := g;
    if new.status = 'disahkan' and new.gred is null then
      raise exception 'Beri gred (1-5 bintang) sebelum mengesahkan RPH.';
    end if;
    new.disemak_oleh := uid; new.disemak_pada := now(); new.updated_at := now();
  end if;
  new.drive_pdf_id := old.drive_pdf_id; new.drive_data_id := old.drive_data_id; new.diarkib_pada := old.diarkib_pada;
  new.drive_kemas := old.drive_pdf_id is not null;
  return new;
end $function$;
