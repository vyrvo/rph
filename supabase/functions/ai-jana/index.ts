// Vyrvo RPH — AI jana RPH / refleksi / RPT / baca jadual waktu (berkuota bulanan)
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const HAD = Number(Deno.env.get("AI_HAD_BULANAN") ?? "40");
const MODEL = Deno.env.get("AI_MODEL") ?? "claude-haiku-5-5";

const SISTEM = `Anda pakar kurikulum KPM Malaysia (KSSR & KSSM) yang menulis Rancangan Pengajaran Harian (RPH) untuk guru.
Tulis dalam Bahasa Melayu baku (kecuali subjek Bahasa Inggeris: tulis dalam English; Bahasa Arab: kandungan boleh dwibahasa).
Gunakan format objektif "Pada akhir PdP, murid dapat ..." dan kriteria kejayaan "Murid berjaya ...".
Aktiviti mesti berpusatkan murid, selaras PAK21, ada KBAT, dan sesuai dengan masa yang diberi.
Jika SK/SP tidak diberi, cadangkan berdasarkan pengetahuan DSKP anda dan tandakan "sp_perlu_semak": true.
Balas HANYA JSON sah tanpa teks lain. Dalam nilai teks, jangan guna tanda petik berganda — guna petik tunggal ' sebagai ganti.`;

const SISTEM_JADUAL = `Anda membaca jadual waktu sekolah Malaysia (gambar atau PDF) dan menukarnya kepada data berstruktur.
Teliti setiap sel: hari, masa mula & tamat (format 24 jam HH:MM), kelas dan mata pelajaran.
Singkatan biasa: BM=Bahasa Melayu, BI=Bahasa Inggeris, MT/MATE=Matematik, SN/SAINS=Sains, PI=Pendidikan Islam, PM=Pendidikan Moral,
PJ/PJPK=Pendidikan Jasmani (dan Kesihatan), PK=Pendidikan Kesihatan, PSV=Pendidikan Seni Visual, MZ=Pendidikan Muzik, SEJ=Sejarah,
RBT=Reka Bentuk dan Teknologi, TMK=Teknologi Maklumat dan Komunikasi, BA=Bahasa Arab, JAWI, PAFA, KAFA, PERHIMPUNAN, REHAT.
Abaikan REHAT, PERHIMPUNAN, aktiviti kokurikulum dan slot kosong. Gabungkan waktu berturut-turut bagi kelas & subjek yang sama menjadi satu slot.
Jika jadual ialah jadual induk sekolah, ambil HANYA slot guru yang dinyatakan. Jika jadual ialah jadual kelas, nama kelas diambil daripada tajuk.
Jangan reka data yang tiada dalam fail. Balas HANYA JSON sah tanpa teks lain. Dalam nilai teks, jangan guna tanda petik berganda — guna petik tunggal ' sebagai ganti.`;

const SISTEM_ORIENTASI = `Anda membaca rancangan / tentatif program orientasi minggu pertama persekolahan sekolah Malaysia (gambar atau PDF),
termasuk Program Transisi Tahun Satu (PTTS) 2.0 (Fasa Penyesuaian & Fasa Kesediaan) jika ada.
Tukar kepada senarai aktiviti mengikut hari program (Hari 1, Hari 2, ...). Jika dokumen memberi tarikh, padankan dengan senarai "Hari n = tarikh" yang diberi.
Masa dalam format 24 jam HH:MM. Ringkaskan huraian aktiviti dalam 1-2 ayat. Jika aktiviti sama untuk beberapa hari, ulang bagi setiap hari.
Jangan reka aktiviti yang tiada dalam dokumen. Balas HANYA JSON sah tanpa teks lain. Dalam nilai teks, jangan guna tanda petik berganda — guna petik tunggal ' sebagai ganti.`;

function arahanOrientasi(d: Record<string, unknown>) {
  return `Kumpulan murid: ${d.jenis ?? "-"}\nHari persekolahan: ${d.hari_sekolah ?? "-"}\nTarikh hari program: ${d.tarikh_hari || "(tidak diberi)"}
JSON:
{"ringkasan":"(1 ayat tentang rancangan)",
 "hari":[{"hari_ke":1,"tarikh":"YYYY-MM-DD atau null","fasa":"(cth. Fasa Penyesuaian / Fasa Kesediaan / null)",
   "aktiviti":[{"mula":"07:30","tamat":"08:30","tajuk":"...","huraian":"...","objektif":"(jika ada, mula dengan 'Murid dapat ...')","catatan":"(PIC/lokasi/bahan jika ada)"}]}]}`;
}

function arahanJadual(d: Record<string, unknown>) {
  return `Hari persekolahan: ${d.hari_sekolah ?? "Isnin-Jumaat"} (nombor hari: 0=Ahad, 1=Isnin, 2=Selasa, 3=Rabu, 4=Khamis, 5=Jumaat, 6=Sabtu).
Guru: ${d.nama_guru || "(jadual peribadi guru ini — ambil semua slot mengajar)"}
Senarai subjek DSKP dalam sistem (id|nama|tahap). Padankan setiap slot dengan id yang paling tepat berdasarkan nama subjek DAN tahap kelas (cth. kelas "2 Bestari" = Tahun 2, "4 Amanah" di sekolah menengah = Tingkatan 4). Jika tiada padanan, guna null:
${d.senarai_subjek ?? "-"}

JSON:
{"slot":[{"hari":1,"mula":"07:30","tamat":"08:30","kelas":"2 Bestari","subjek":"Matematik","subjek_id":"<id atau null>"}],
 "catatan":"(nota ringkas jika ada bahagian yang kabur atau tidak dapat dibaca)"}`;
}

function arahan(mod: string, d: Record<string, unknown>) {
  const konteks = `Subjek: ${d.subjek}\nTahap: ${d.tahap ?? "-"}\nKelas: ${d.kelas ?? "-"}\nTema/Unit: ${d.tema ?? "-"}\nTajuk: ${d.tajuk ?? "-"}\nStandard Kandungan: ${d.sk ?? "-"}\nStandard Pembelajaran: ${d.sp ?? "-"}\nMasa: ${d.masa_minit ?? 60} minit\nBilangan murid: ${d.bilangan_murid ?? "-"}\nCatatan guru: ${d.catatan ?? "-"}`;
  if (mod === "refleksi") {
    return `${konteks}\nMurid capai objektif: ${d.murid_capai ?? "?"} / ${d.bilangan_murid ?? "?"}\nCatatan pelaksanaan: ${d.catatan_pelaksanaan ?? "-"}
Tulis refleksi PdP ringkas (3-4 ayat) dan tindakan susulan. JSON: {"refleksi": "...", "tindakan_susulan": "..."}`;
  }
  if (mod === "rpt") {
    return `${konteks}\nBilangan minggu PdP: ${d.bilangan_minggu ?? 38}\nSenarai SK yang ada (kod: huraian):\n${d.senarai_sk ?? "-"}
Agihkan SK ke minggu persekolahan secara logik (minggu ulangkaji/pentaksiran di hujung penggal).
JSON: {"minggu":[{"minggu":1,"tema":"...","tajuk":"...","sk_kod":["1.1"],"catatan":"..."}]}`;
  }
  const fasa = Array.isArray(d.model_fasa) ? (d.model_fasa as unknown[]).filter((f) => Array.isArray(f)).slice(0, 12) as string[][] : [];
  const modelArahan = fasa.length ? `
MODEL PdP: ${String(d.model_nama ?? d.model ?? "").slice(0, 80)}. Aktiviti WAJIB tepat ${fasa.length} langkah mengikut fasa berikut, dengan nilai "langkah" SAMA seperti label ini:
${fasa.map((f, i) => `${i + 1}. "${String(f[0]).slice(0, 80)}" — ${String(f[1] ?? "").slice(0, 200)}`).join("\n")}
Agihkan masa setiap fasa dalam "catatan" (cth. "±10 minit · BBM: ... · PAK21: ..."), jumlah sama dengan masa PdP.
"set_induksi" = permulaan pelajaran yang selaras fasa pertama; "penutup" = rumusan selepas fasa terakhir.
` : "";
  return `${konteks}${modelArahan}
Hasilkan RPH lengkap. JSON:
{"objektif":"...","kriteria_kejayaan":"...","set_induksi":"...",
 "aktiviti":[{"langkah":"Langkah 1","isi":"...","catatan":"(BBM/PAK21/KBAT)"}],
 "penutup":"...","bbm":["..."],"emk":["..."],"kbat":["Menganalisis"],"pak21":["Think-Pair-Share"],
 "nilai":["..."],"pentaksiran":["Lembaran kerja"],"tp_sasaran":[3,4],
 "cadangan_sk":"(jika tiada)","cadangan_sp":"(jika tiada)","sp_perlu_semak":false}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const auth = req.headers.get("Authorization") ?? "";
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);

    const { data: st, error: e1 } = await pengguna.rpc("status_akaun");
    if (e1) throw e1;
    if (!st?.aktif) return json({ ralat: "Langganan tidak aktif. Sila langgan untuk guna AI." }, 402);
    if ((st.ai_bulan_ini ?? 0) >= HAD) {
      return json({ ralat: `Had AI bulan ini (${HAD}) telah dicapai. Ia akan diset semula awal bulan depan.` }, 429);
    }

    const body = await req.json();
    const mod = ["rph", "refleksi", "rpt", "jadual", "orientasi"].includes(body.mod) ? body.mod : "rph";
    const kunci = Deno.env.get("ANTHROPIC_API_KEY");
    if (!kunci) return json({ ralat: "AI belum dikonfigurasi (ANTHROPIC_API_KEY)." }, 500);

    let kandungan: unknown = arahan(mod, body);
    if (mod === "jadual" || mod === "orientasi") {
      const f = body.fail as { jenis?: string; data?: string } | undefined;
      if (!f?.data || !f?.jenis) return json({ ralat: "Tiada fail dimuat naik." }, 400);
      if (f.data.length > 14_000_000) return json({ ralat: "Fail terlalu besar (had ~10MB)." }, 413);
      const blok = f.jenis === "application/pdf"
        ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: f.data } }
        : ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.jenis)
        ? { type: "image", source: { type: "base64", media_type: f.jenis, data: f.data } }
        : null;
      if (!blok) return json({ ralat: "Format fail tidak disokong. Guna gambar (JPG/PNG) atau PDF." }, 415);
      kandungan = [blok, { type: "text", text: mod === "orientasi" ? arahanOrientasi(body) : arahanJadual(body) }];
    }
    const sistem = mod === "jadual" ? SISTEM_JADUAL : mod === "orientasi" ? SISTEM_ORIENTASI : SISTEM;
    const maks = mod === "orientasi" || mod === "jadual" ? 12000 : mod === "rpt" ? 6000 : 3000;
    const panggil = async (mesej: unknown[]) => {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": kunci, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: MODEL, max_tokens: maks, system: sistem, messages: mesej }),
      });
      const out = await r.json();
      if (!r.ok) throw new Error(out?.error?.message ?? "AI gagal");
      return out;
    };
    const tafsir = (teks: string) => {
      const mula = teks.indexOf("{"), akhir = teks.lastIndexOf("}");
      if (mula < 0 || akhir <= mula) return null;
      const j = teks.slice(mula, akhir + 1);
      try { return JSON.parse(j); } catch { /* cuba bersihkan koma berlebihan */ }
      try { return JSON.parse(j.replace(/,\s*([}\]])/g, "$1")); } catch { return null; }
    };
    const mesej: unknown[] = [{ role: "user", content: kandungan }];
    let out = await panggil(mesej);
    let teks: string = out.content?.map((c: { text?: string }) => c.text ?? "").join("") ?? "";
    let hasil = tafsir(teks);
    if (hasil == null && out.stop_reason !== "max_tokens") {
      // Cuba sekali lagi: minta AI betulkan JSON sendiri
      console.error("JSON rosak, cuba semula", mod, teks.slice(0, 200));
      mesej.push({ role: "assistant", content: teks }, { role: "user", content: "JSON di atas tidak sah (cth. tanda petik dalam teks tidak di-escape atau koma tertinggal). Balas semula JSON yang sama, lengkap dan sah, tanpa teks lain." });
      const out2 = await panggil(mesej);
      teks = out2.content?.map((c: { text?: string }) => c.text ?? "").join("") ?? "";
      hasil = tafsir(teks);
      out = { ...out2, usage: { input_tokens: (out.usage?.input_tokens ?? 0) + (out2.usage?.input_tokens ?? 0), output_tokens: (out.usage?.output_tokens ?? 0) + (out2.usage?.output_tokens ?? 0) } };
    }
    if (hasil == null) {
      console.error("AI tiada JSON", mod, out.stop_reason, teks.slice(0, 300));
      throw new Error(out.stop_reason === "max_tokens" ? "Jawapan AI terlalu panjang. Cuba lagi atau kurangkan kandungan." : "Jawapan AI tidak sah, cuba lagi.");
    }

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await admin.from("ai_guna").insert({
      user_id: user.id, jenis: mod,
      token_masuk: out.usage?.input_tokens ?? null, token_keluar: out.usage?.output_tokens ?? null,
    });
    return json({ hasil, baki: HAD - (st.ai_bulan_ini ?? 0) - 1 });
  } catch (e) {
    return json({ ralat: (e as Error).message }, 500);
  }
});
