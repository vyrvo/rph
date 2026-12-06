// Vyrvo RPH — arkib RPH ke Google Drive sekolah
// Fasa A: RPH disahkan -> PDF (folder guru/bulan) + data JSON (_data) dalam Drive sekolah.
// Fasa B: selepas 14 hari, isi RPH dikosongkan dari Postgres (indeks kekal) untuk jimat storan Supabase.
// Dipanggil oleh pg_cron (header x-cron) atau admin sekolah (JWT, sekolah sendiri sahaja).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { ciptaFolder, htmlKePdf, kongsiBaca, masihAda, simpanFail, tokenAkses } from "./drive.ts";
import { htmlRph } from "./html.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
const namaFail = (s: string) => s.replace(/[\\/:*?"<>|#]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
const KOSONG = {
  sk_teks: null, sp_teks: null, objektif: null, kriteria_kejayaan: null, set_induksi: null, aktiviti: [], penutup: null,
  bbm: [], emk: [], kbat: [], pak21: [], nilai: [], pentaksiran: [], refleksi: null, tindakan_susulan: null, sebab_tidak: null,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const mula = Date.now();
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    // --- Kebenaran ---
    let hadSekolah: string | null = null;
    const cron = req.headers.get("x-cron");
    if (cron) {
      const { data: ok } = await admin.rpc("drive_semak_cron", { p_token: cron });
      if (!ok) return json({ ralat: "Token cron tidak sah" }, 401);
    } else {
      const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      });
      const { data: { user } } = await pengguna.auth.getUser();
      if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
      const { data: p } = await pengguna.from("profil").select("sekolah_id,peranan").eq("id", user.id).single();
      if (!p?.sekolah_id || p.peranan !== "admin_sekolah") return json({ ralat: "Hanya admin sistem sekolah" }, 403);
      hadSekolah = p.sekolah_id;
    }

    const { data: kerja, error: ek } = await admin.rpc("drive_kerja", { p_sekolah: hadSekolah, p_had: 15, p_hari: 14 });
    if (ek) throw ek;
    const hasil = { pdf: 0, diarkib: 0, ralat: [] as string[] };

    // --- Fasa A: PDF + data ---
    const sekolahCache = new Map<string, { token: string; root: string; info: Record<string, string> }>();
    const folderCache = new Map<string, string>();
    async function sekolah(sid: string) {
      if (sekolahCache.has(sid)) return sekolahCache.get(sid)!;
      const [{ data: d }, { data: s }] = await Promise.all([
        admin.from("drive_sekolah").select("folder_id,refresh_token").eq("sekolah_id", sid).single(),
        admin.from("sekolah").select("nama,nama_gb,logo_url").eq("id", sid).single(),
      ]);
      const v = { token: await tokenAkses(d!.refresh_token), root: d!.folder_id as string, info: s ?? {} };
      if (!v.root || !(await masihAda(v.token, v.root))) { // folder utama dipadam -> cipta semula
        v.root = await ciptaFolder(v.token, `Vyrvo RPH — ${s?.nama ?? "Sekolah"}`, "root");
        await admin.from("drive_sekolah").update({ folder_id: v.root }).eq("sekolah_id", sid);
        await admin.from("drive_folder").delete().eq("sekolah_id", sid);
      }
      sekolahCache.set(sid, v);
      return v;
    }
    async function folder(sid: string, kunci: string, nama: string, induk: string, kongsiKe?: string) {
      const k = sid + "|" + kunci;
      if (folderCache.has(k)) return folderCache.get(k)!;
      const s = await sekolah(sid);
      const { data } = await admin.from("drive_folder").select("folder_id").eq("sekolah_id", sid).eq("kunci", kunci).maybeSingle();
      let id = data?.folder_id as string | undefined;
      if (id && !(await masihAda(s.token, id))) id = undefined; // folder dipadam di Drive -> cipta semula
      if (!id) {
        id = await ciptaFolder(s.token, nama, induk);
        if (kongsiKe) await kongsiBaca(s.token, id, kongsiKe);
        await admin.from("drive_folder").upsert({ sekolah_id: sid, kunci, folder_id: id });
      }
      folderCache.set(k, id);
      return id;
    }

    for (const r of (kerja?.pdf ?? []) as Record<string, any>[]) {
      if (Date.now() - mula > 110_000) break; // had masa Edge Function
      try {
        const s = await sekolah(r.sekolah_id);
        const fGuru = await folder(r.sekolah_id, `guru:${r.user_id}`, namaFail(r.guru_nama || r.guru_email || "Guru"), s.root, r.guru_email);
        const [y, m] = String(r.tarikh).split("-");
        const fBulan = await folder(r.sekolah_id, `bulan:${r.user_id}:${y}-${m}`, `${y}-${m} ${BULAN[+m - 1]}`, fGuru);
        const fData = await folder(r.sekolah_id, "data", "_data Vyrvo (jangan padam)", s.root);

        const nama = namaFail(`${r.tarikh} ${r.kelas} ${r.subjek_nama}`);
        const sifat = { vyrvo_rph: r.id };
        const pdf = await htmlKePdf(s.token, htmlRph(r, s.info), s.root);
        const pdfId = await simpanFail(s.token, { id: r.drive_pdf_id, nama: nama + ".pdf", induk: fBulan, isi: pdf, jenis: "application/pdf", sifat });
        const { guru_nama: _1, guru_jawatan: _2, guru_email: _3, penyemak_nama: _4, ...data } = r;
        const dataId = await simpanFail(s.token, {
          id: r.drive_data_id, nama: `${r.id}.json`, induk: fData, isi: JSON.stringify({ versi: 1, rph: data }), jenis: "application/json", sifat,
        });
        const { error } = await admin.from("rph").update({ drive_pdf_id: pdfId, drive_data_id: dataId, drive_kemas: false })
          .eq("id", r.id).eq("updated_at", r.updated_at); // jangan tindih jika RPH berubah semasa proses
        if (error) throw error;
        hasil.pdf++;
      } catch (e) {
        console.error("pdf", r.id, (e as Error).message);
        hasil.ralat.push(`${r.tarikh} ${r.kelas}: ${(e as Error).message}`);
      }
    }

    // --- Fasa B: kosongkan isi RPH lama yang sudah selamat dalam Drive ---
    const ids = (kerja?.arkib ?? []) as string[];
    if (ids.length) {
      const { data, error } = await admin.from("rph")
        .update({ ...KOSONG, diarkib_pada: new Date().toISOString() })
        .in("id", ids).eq("status", "disahkan").is("diarkib_pada", null).eq("drive_kemas", false).not("drive_data_id", "is", null)
        .select("id");
      if (error) hasil.ralat.push("arkib: " + error.message);
      else hasil.diarkib = data?.length ?? 0;
    }
    return json(hasil);
  } catch (e) {
    console.error(e);
    return json({ ralat: (e as Error).message }, 500);
  }
});
