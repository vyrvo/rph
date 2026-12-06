// Vyrvo RPH — arkib RPH ke Google Drive sekolah
// Fasa A: RPH disahkan -> satu PDF seminggu (Nama guru / Tahun / Minggu N.pdf) + data JSON setiap RPH (_data).
// Fasa B: selepas 14 hari, isi RPH dikosongkan dari Postgres (indeks kekal) untuk jimat storan Supabase.
// Dipanggil oleh pg_cron (header x-cron) atau admin sekolah (JWT, sekolah sendiri sahaja).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { bacaFail, ciptaFolder, gabungPdf, htmlKePdf, kongsiBaca, masihAda, serentak, simpanFail, tokenAkses } from "./drive.ts";
import { htmlRph } from "./html.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const namaFail = (s: string) => s.replace(/[\\/:*?"<>|#]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
const ISI = ["sk_teks", "sp_teks", "objektif", "kriteria_kejayaan", "set_induksi", "aktiviti", "penutup", "bbm", "emk", "kbat",
  "pak21", "nilai", "pentaksiran", "refleksi", "tindakan_susulan", "sebab_tidak"];
const pilih = (o: Record<string, unknown>, k: string[]) => Object.fromEntries(k.filter((x) => x in o).map((x) => [x, o[x]]));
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

    const { data: kerja, error: ek } = await admin.rpc("drive_kerja", { p_sekolah: hadSekolah, p_had: 60, p_hari: 14 });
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

    // Kumpulkan RPH yang perlu diproses mengikut guru + minggu -> satu PDF "Minggu N.pdf"
    const kumpulan = new Map<string, Record<string, any>[]>();
    for (const r of (kerja?.pdf ?? []) as Record<string, any>[]) {
      const k = `${r.user_id}|${String(r.tarikh).slice(0, 4)}|${r.minggu ?? 0}`;
      if (!kumpulan.has(k)) kumpulan.set(k, []);
      kumpulan.get(k)!.push(r);
    }

    for (const [k, baru] of kumpulan) {
      if (Date.now() - mula > 100_000) break; // had masa Edge Function
      const [uid, tahun, minggu] = k.split("|");
      const g = baru[0];
      try {
        const s = await sekolah(g.sekolah_id);
        const fGuru = await folder(g.sekolah_id, `guru:${uid}`, namaFail(g.guru_nama || g.guru_email || "Guru"), s.root, g.guru_email);
        const fTahun = await folder(g.sekolah_id, `tahun:${uid}:${tahun}`, tahun, fGuru);
        const fData = await folder(g.sekolah_id, "data", "_data Vyrvo (jangan padam)", s.root);

        // 1) Salinan data penuh setiap RPH baharu/berubah (untuk pulih)
        const dataId = new Map<string, string>();
        for (const r of baru) {
          const { guru_nama: _1, guru_jawatan: _2, guru_email: _3, penyemak_nama: _4, ...data } = r;
          dataId.set(r.id, await simpanFail(s.token, {
            id: r.drive_data_id, nama: `${r.id}.json`, induk: fData, isi: JSON.stringify({ versi: 1, rph: data }),
            jenis: "application/json", sifat: { vyrvo_rph: r.id },
          }));
        }

        // 2) Semua RPH disahkan minggu itu (yang sudah diarkib dibaca semula dari Drive)
        const { data: semua, error: e1 } = await admin.rpc("drive_rph_minggu", { p_user: uid, p_tahun: +tahun, p_minggu: +minggu });
        if (e1) throw e1;
        const senarai: Record<string, any>[] = [];
        for (const r of (semua ?? []) as Record<string, any>[]) {
          if (r.diarkib_pada && r.drive_data_id) {
            try {
              const asal = JSON.parse(await bacaFail(s.token, r.drive_data_id))?.rph ?? {};
              senarai.push({ ...asal, ...r, ...pilih(asal, ISI) });
            } catch { senarai.push(r); }
          } else senarai.push(r);
        }
        if (!senarai.length) continue;

        // 3) Satu PDF untuk minggu itu
        const sedia = senarai.find((r) => r.drive_pdf_id)?.drive_pdf_id ?? null;
        const halaman = await serentak(senarai, 5, (r) => htmlKePdf(s.token, htmlRph(r, s.info), s.root));
        const pdf = await gabungPdf(halaman);
        const pdfId = await simpanFail(s.token, {
          id: sedia, nama: +minggu ? `Minggu ${minggu}.pdf` : "Minggu lain.pdf", induk: fTahun, isi: pdf, jenis: "application/pdf",
          sifat: { vyrvo_guru: uid, vyrvo_minggu: `${tahun}-${minggu}` },
        });

        // 4) Rekod ID fail pada setiap RPH
        for (const r of baru) {
          const { error } = await admin.from("rph").update({ drive_pdf_id: pdfId, drive_data_id: dataId.get(r.id), drive_kemas: false })
            .eq("id", r.id).eq("updated_at", r.updated_at); // jangan tindih jika RPH berubah semasa proses
          if (error) throw error;
        }
        const lain = senarai.filter((r) => !dataId.has(r.id) && r.drive_pdf_id !== pdfId).map((r) => r.id);
        if (lain.length) await admin.from("rph").update({ drive_pdf_id: pdfId }).in("id", lain);
        hasil.pdf++;
      } catch (e) {
        console.error("pdf", k, (e as Error).message);
        hasil.ralat.push(`Minggu ${minggu} (${g.guru_nama}): ${(e as Error).message}`);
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
