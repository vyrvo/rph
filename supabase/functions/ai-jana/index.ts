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
// RPH / refleksi / RPT guna OpenAI jika OPENAI_API_KEY ada (lebih murah, JSON dijamin sah). Baca jadual & orientasi kekal Claude.
// gpt-5-mini & gpt-5-nano ditutup OpenAI pada 11 Dis 2026 -> guna gpt-6-luna (model OpenAI paling murah: USD 0.10 / 0.50 setiap 1J token).
// Jika rahsia OPENAI_MODEL masih menamakan model yang sudah ditutup, ia ditukar kepada gpt-6-luna secara automatik.
const MODEL_DITUTUP: Record<string, string> = { "gpt-5-mini": "gpt-6-luna", "gpt-5-mini-2025-08-07": "gpt-6-luna", "gpt-5-nano": "gpt-6-luna", "gpt-5-nano-2025-08-07": "gpt-6-luna", "gpt-4o-mini": "gpt-6-luna", "gpt-4.1-mini": "gpt-6-luna" };
const OPENAI_MODEL = ((m) => MODEL_DITUTUP[m] ?? m)(Deno.env.get("OPENAI_MODEL") || "gpt-6-luna");
// reasoning_effort paling rendah ikut keluarga model (gpt-5: "minimal"; gpt-6 ke atas: "none")
const USAHA_OAI = OPENAI_MODEL.startsWith("gpt-5") ? "minimal" : /^(gpt-6|o\d)/.test(OPENAI_MODEL) ? "none" : null;

const SISTEM = `Anda pakar kurikulum KPM Malaysia (KSSR & KSSM) yang menulis Rancangan Pengajaran Harian (RPH) untuk guru.
Tulis dalam Bahasa Melayu baku, KECUALI jika arahan BAHASA diberi untuk subjek itu (English/DLP, Jawi, Arab, Cina, Tamil, Kadazandusun, Iban, Semai) — ikut arahan BAHASA itu sepenuhnya.
Gunakan format objektif "Pada akhir PdP, murid dapat ..." dan kriteria kejayaan "Murid berjaya ..." (subjek English/DLP: "By the end of the lesson, pupils will be able to ..." dan "Pupils can ...").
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

// Bahasa kandungan ikut subjek (selaras tab DATA templat RPH sekolah): Jawi, BM, English, Arab, Cina, Tamil, Kadazandusun, Iban, Semai
type Bahasa = { kod: string; arahan: string; kbat: string; taksir: string };
function bahasaSubjek(nama: unknown): Bahasa {
  const n = String(nama ?? "");
  const B = (kod: string, teks: string, obj: string, kk: string, kbat: string, taksir: string): Bahasa => ({
    kod, kbat, taksir,
    arahan: `\nBAHASA: Subjek ini ditulis dalam ${teks}. Tulis SEMUA nilai teks (tema, tajuk, objektif, kriteria_kejayaan, set_induksi, aktiviti, catatan, penutup, bbm, emk, kbat, pak21, nilai, pentaksiran, refleksi) dalam ${teks} sahaja.${obj ? ` Format objektif: \"${obj} ...\".` : ""}${kk ? ` Format kriteria_kejayaan: \"${kk} ...\".` : ""}`,
  });
  if (/pendidikan islam|ڤنديديقن|فنديديقن|\bjawi\b|tasmik|تسميع/i.test(n))
    return B("jawi", "tulisan JAWI (huruf Arab, ejaan Jawi standard DBP; istilah Arab, nama surah & ayat al-Quran kekal dalam tulisan Arab), JANGAN guna tulisan Rumi",
      "ڤد اخير سيسي ڤڠاجرن دان ڤمبلاجرن، موريد اكن داڤت", "موريد برجاي", "مڠاناليسيس", "لمبارن كرجا");
  if (/bahasa melayu|\(BM\)|SJKC\(BM\)|khas BM/i.test(n)) return { kod: "bm", arahan: "", kbat: "Menganalisis", taksir: "Lembaran kerja" };
  if (/inggeris|english|\bDLP\b|mathematics|science/i.test(n))
    return B("en", "English", "By the end of the lesson, pupils will be able to", "Pupils can", "Analysing", "Worksheet");
  if (/arab|العربية/i.test(n)) return B("ar", "bahasa Arab (tulisan Arab)", "في نهاية الدرس، يستطيع التلاميذ أن", "يستطيع التلميذ", "التحليل", "ورقة العمل");
  if (/cina|sjkc|[一-鿿]/i.test(n)) return B("zh", "bahasa Cina (华文, tulisan Cina ringkas)", "在课程结束时，学生能够", "学生能够", "分析", "作业单");
  if (/tamil|sjkt|[஀-௿]/i.test(n)) return B("ta", "bahasa Tamil (tulisan Tamil)", "பாட இறுதியில் மாணவர்கள்", "மாணவர்கள்", "பகுப்பாய்வு", "பயிற்சித்தாள்");
  if (/kadazandusun/i.test(n)) return B("kd", "bahasa Kadazandusun", "", "", "Menganalisis", "Lembaran kerja");
  if (/iban/i.test(n)) return B("iban", "bahasa Iban", "", "", "Menganalisis", "Lembaran kerja");
  if (/semai/i.test(n)) return B("semai", "bahasa Semai", "", "", "Menganalisis", "Lembaran kerja");
  return { kod: "bm", arahan: "", kbat: "Menganalisis", taksir: "Lembaran kerja" };
}

function arahan(mod: string, d: Record<string, unknown>) {
  const B = bahasaSubjek(d.subjek);
  const konteks = `Subjek: ${d.subjek}\nTahap: ${d.tahap ?? "-"}\nKelas: ${d.kelas ?? "-"}\nTema/Unit: ${d.tema ?? "-"}\nTajuk: ${d.tajuk ?? "-"}\nStandard Kandungan: ${d.sk ?? "-"}\nStandard Pembelajaran: ${d.sp ?? "-"}\nMasa: ${d.masa_minit ?? 60} minit\nBilangan murid: ${d.bilangan_murid ?? "-"}\nCatatan guru: ${d.catatan ?? "-"}`;
  if (mod === "refleksi") {
    return `${konteks}\nMurid capai objektif: ${d.murid_capai ?? "?"} / ${d.bilangan_murid ?? "?"}\nCatatan pelaksanaan: ${d.catatan_pelaksanaan ?? "-"}
${B.arahan}
Tulis refleksi PdP ringkas (3-4 ayat) dan tindakan susulan. JSON: {"refleksi": "...", "tindakan_susulan": "..."}`;
  }
  if (mod === "rpt") {
    return `${konteks}\nBilangan minggu PdP: ${d.bilangan_minggu ?? 38}\nSenarai SK yang ada (kod: huraian):\n${d.senarai_sk ?? "-"}
${B.arahan}
Agihkan SK ke minggu persekolahan secara logik (minggu ulangkaji/pentaksiran di hujung penggal). Satu objek bagi SETIAP minggu. Ringkas: tema & tajuk maksimum 8 perkataan, catatan maksimum 8 perkataan untuk guru (cth. "Ulangkaji", "Pentaksiran") atau "" jika tiada. Jangan letak sp_perlu_semak atau nama medan lain dalam catatan.
JSON: {"minggu":[{"minggu":1,"tema":"...","tajuk":"...","sk_kod":["1.1"],"catatan":"..."}]}`;
  }
  const fasa = Array.isArray(d.model_fasa) ? (d.model_fasa as unknown[]).filter((f) => Array.isArray(f)).slice(0, 12) as string[][] : [];
  const modelArahan = fasa.length ? `
MODEL PdP: ${String(d.model_nama ?? d.model ?? "").slice(0, 80)}. Aktiviti WAJIB tepat ${fasa.length} langkah mengikut fasa berikut, dengan nilai "langkah" SAMA seperti label ini:
${fasa.map((f, i) => `${i + 1}. "${String(f[0]).slice(0, 80)}" — ${String(f[1] ?? "").slice(0, 200)}`).join("\n")}
Akhiri "isi" setiap fasa dengan anggaran masa dalam kurungan, cth. "(±10 minit)"; jumlah sama dengan masa PdP. "catatan" biarkan "".
${["5e", "7e"].includes(String(d.model)) ? `Model Inkuiri: fasa pertama menggantikan set induksi dan fasa terakhir menggantikan penutup — "set_induksi" dan "penutup" WAJIB "".` : `"set_induksi" = permulaan pelajaran yang selaras fasa pertama; "penutup" = rumusan selepas fasa terakhir.`}
` : "";
  const pj = /pendidikan jasmani|\bPJ\b|PJPK|physical education/i.test(String(d.subjek ?? ""));
  const pjArahan = pj ? `
FORMAT OBJEKTIF PENDIDIKAN JASMANI (WAJIB): "objektif" ditulis 4 baris dipisah "\\n" tepat seperti ini:
Pada akhir pengajaran dan pembelajaran murid dapat:
Psikomotor - (kemahiran fizikal yang boleh diukur, cth. melakukan aktiviti melompat secara berterusan dalam jangka masa 5 minit)
Kognitif - (pengetahuan/konsep, cth. mengesan dan mengenal pasti kaki domain yang digunakan semasa melonjak)
Afektif - (sikap/sosial, cth. memperlihatkan rasa seronok melakukan aktiviti dalam kumpulan)
Setiap domain satu ayat pendek, selaras SP domain 1 (psikomotor), 2 (kognitif) dan 5 (afektif) jika ada. Had 2 ayat TIDAK terpakai bagi objektif PJ.` : "";
  return `${konteks}${modelArahan}${B.arahan}${pjArahan}
Hasilkan RPH lengkap. Bahagian lain RINGKAS, tetapi AKTIVITI mesti TERPERINCI dan boleh terus dilaksanakan oleh guru di dalam kelas:
- objektif & kriteria_kejayaan: maksimum 2 ayat pendek setiap satu.
- set_induksi & penutup: 1-2 ayat pendek.
${fasa.length ? `- aktiviti: tepat ${fasa.length} langkah; "isi" setiap langkah 2-3 ayat (40-60 perkataan) yang menyatakan apa guru buat, apa murid buat (individu / berpasangan / berkumpulan), bahan atau BBM yang digunakan, dan contoh soalan atau tugasan sebenar yang berkaitan dengan tajuk.` : `- aktiviti: SATU langkah sahaja dengan "langkah":"Aktiviti"; "isi" ialah 4-5 langkah bernombor dipisah "\\n" (cth. "1. ...\\n2. ..."), setiap langkah 1-2 ayat yang menyatakan tindakan guru dan murid, bahan atau BBM, contoh soalan atau tugasan sebenar, dan anggaran masa dalam kurungan (jumlah sama dengan masa PdP); maksimum 130 perkataan semuanya. "catatan" maksimum 8 perkataan.`}
- Gunakan contoh, nombor, perkataan atau situasi SEBENAR daripada tajuk / SK / SP, bukan ayat umum seperti "murid menjalankan aktiviti".
- bbm, emk, kbat, pak21, nilai, pentaksiran: SATU item sahaja setiap satu (paling sesuai), item pendek.
JSON:
{"objektif":"...","kriteria_kejayaan":"...","set_induksi":"...",
 "aktiviti":[{"langkah":"${fasa.length ? String(fasa[0][0]).replace(/"/g, "'") : "Aktiviti"}","isi":"...","catatan":"..."}],
 "penutup":"...","bbm":["..."],"emk":["..."],"kbat":["${B.kbat}"],"pak21":["Think-Pair-Share"],
 "nilai":["..."],"pentaksiran":["${B.taksir}"],"tp_sasaran":[3,4],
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
    if (!kunci && !Deno.env.get("OPENAI_API_KEY")) return json({ ralat: "AI belum dikonfigurasi." }, 500);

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
    const maks = mod === "orientasi" || mod === "jadual" ? 12000 : mod === "rpt" ? 16000 : 3000;
    const kunciOAI = Deno.env.get("OPENAI_API_KEY");
    const guna_oai = !!kunciOAI && (mod === "rph" || mod === "refleksi" || mod === "rpt");
    const panggilClaude = async (mesej: unknown[]) => {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": kunci ?? "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: MODEL, max_tokens: maks, system: sistem, messages: mesej }),
      });
      const out = await r.json();
      if (!r.ok) throw new Error(out?.error?.message ?? "AI gagal");
      return out;
    };
    const panggil = async (mesej: unknown[]) => {
      if (guna_oai) {
        const r = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${kunciOAI}`, "content-type": "application/json" },
          body: JSON.stringify({
            model: OPENAI_MODEL, max_completion_tokens: maks + 4000,
            ...(USAHA_OAI ? { reasoning_effort: USAHA_OAI } : {}),
            response_format: { type: "json_object" },
            messages: [{ role: "system", content: sistem }, ...(mesej as { role: string; content: unknown }[]).map((m) => ({ role: m.role, content: m.content }))],
          }),
        });
        const o = await r.json();
        if (!r.ok) {
          // OpenAI gagal (cth. model ditutup): cuba Claude jika kunci ada, supaya guru tidak tersekat
          console.error("OpenAI gagal", OPENAI_MODEL, r.status, o?.error?.message);
          if (kunci) return panggilClaude(mesej);
          throw new Error(o?.error?.message ?? "AI gagal");
        }
        const c = o.choices?.[0];
        return { content: [{ text: c?.message?.content ?? "" }], stop_reason: c?.finish_reason === "length" ? "max_tokens" : "end_turn",
          usage: { input_tokens: o.usage?.prompt_tokens ?? null, output_tokens: o.usage?.completion_tokens ?? null } };
      }
      return panggilClaude(mesej);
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

    // RPH: semua model diseragamkan kepada SATU blok "Aktiviti".
    // Model Biasa: gabung ayat. Model berfasa (5E dll.): setiap fasa satu baris "Fasa: isi" dalam blok yang sama.
    if (mod === "rph" && hasil && typeof hasil === "object") {
      const h = hasil as Record<string, unknown>;
      const akt = (Array.isArray(h.aktiviti) ? h.aktiviti : []) as { langkah?: string; isi?: string; catatan?: string }[];
      const berfasa = Array.isArray(body.model_fasa) && body.model_fasa.length > 0;
      if (akt.length) {
        const isi = berfasa
          ? akt.map((x) => `${String(x.langkah ?? "").trim()}: ${String(x.isi ?? "").trim()}`.replace(/^:\s*/, "")).filter((t) => t.trim()).join("\n")
          : akt.map((x) => String(x.isi ?? "").trim()).filter(Boolean).join(" ");
        const catatan = berfasa ? "" : String(akt.find((x) => x.catatan)?.catatan ?? "");
        h.aktiviti = [{ langkah: berfasa ? `Aktiviti (${String(body.model_nama ?? "").split(" (")[0]})` : "Aktiviti", isi, catatan }];
      }
    }

    // RPT: bersihkan catatan daripada nama medan dalaman (cth. "sp_perlu_semak: true")
    if (mod === "rpt" && hasil && Array.isArray((hasil as Record<string, unknown>).minggu)) {
      for (const m of (hasil as { minggu: Record<string, unknown>[] }).minggu) {
        const c = String(m?.catatan ?? "");
        if (/sp_perlu_semak|^\s*(true|false|null)\s*$|^\s*\w+_\w+\s*:/i.test(c)) m.catatan = c.replace(/[,;]?\s*\w+_\w+\s*:\s*(true|false|null)\s*/gi, "").trim().replace(/^(true|false|null)$/i, "");
      }
    }

    // Pendidikan Jasmani: objektif 3 domain (Psikomotor / Kognitif / Afektif), satu baris setiap domain
    if (mod === "rph" && hasil && typeof hasil === "object" && /pendidikan jasmani|\bPJ\b|PJPK|physical education/i.test(String(body.subjek ?? ""))) {
      const h = hasil as Record<string, unknown>;
      let o = Array.isArray(h.objektif) ? (h.objektif as unknown[]).join("\n") : String(h.objektif ?? "");
      o = o.replace(/\s*(Psikomotor|Kognitif|Afektif)\s*[-–:]\s*/gi, (_m, k) => `\n${k[0].toUpperCase()}${k.slice(1).toLowerCase()} - `).replace(/\n{2,}/g, "\n").trim();
      if (!/^Pada akhir/i.test(o)) o = "Pada akhir pengajaran dan pembelajaran murid dapat:\n" + o;
      h.objektif = o;
    }
    // Model Inkuiri (5E/7E): tiada set induksi & penutup
    if (mod === "rph" && hasil && ["5e", "7e"].includes(String(body.model))) {
      (hasil as Record<string, unknown>).set_induksi = ""; (hasil as Record<string, unknown>).penutup = "";
    }

    // RPH: pendekkan senarai elemen (BBM, EMK, KBAT, PAK21, nilai, pentaksiran) supaya muat cetakan 1 muka surat — satu item sahaja
    if (mod === "rph" && hasil && typeof hasil === "object") {
      for (const k of ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"]) {
        const v = (hasil as Record<string, unknown>)[k];
        const senarai = (Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,;]/) : [])
          .map((x) => String(x).replace(/\s*[(\[][^)\]]*[)\]]/g, "").replace(/\s+/g, " ").trim())
          .filter(Boolean).map((x) => x.split(" ").slice(0, 5).join(" "));
        (hasil as Record<string, unknown>)[k] = [...new Set(senarai.map((x) => x.toLowerCase()))].slice(0, 1)
          .map((l) => senarai.find((x) => x.toLowerCase() === l));
      }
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
