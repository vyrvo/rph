CREATE OR REPLACE FUNCTION private.kawal_rph()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := (select auth.uid()); s text; u text; g smallint;
  -- Medan kandungan PdP: jika berubah selepas disahkan, RPH perlu disemak semula
  kandungan constant text[] := array['tarikh','minggu','jadual_id','masa_mula','masa_tamat','kelas','subjek_id','subjek_nama',
    'bilangan_murid','tema','tajuk','sk_ids','sp_ids','sk_teks','sp_teks','objektif','kriteria_kejayaan','set_induksi',
    'aktiviti','penutup','bbm','emk','kbat','pak21','nilai','pentaksiran','tp_sasaran','pdpr'];
  jn jsonb; jo jsonb; k text;
begin
  -- Waktu dibuang daripada jadual: kunci asing hanya mengosongkan jadual_id. Isi, status dan arkib RPH kekal.
  if tg_op = 'UPDATE' and old.jadual_id is not null and new.jadual_id is null
     and to_jsonb(new) - 'jadual_id' = to_jsonb(old) - 'jadual_id' then
    return new;
  end if;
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
