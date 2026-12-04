// Vyrvo RPH — AI jana RPH / refleksi / RPT (berkuota bulanan)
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
Balas HANYA JSON sah tanpa teks lain.`;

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
  return `${konteks}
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
    const mod = ["rph", "refleksi", "rpt"].includes(body.mod) ? body.mod : "rph";
    const kunci = Deno.env.get("ANTHROPIC_API_KEY");
    if (!kunci) return json({ ralat: "AI belum dikonfigurasi (ANTHROPIC_API_KEY)." }, 500);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": kunci, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: mod === "rpt" ? 4000 : 1800,
        system: SISTEM,
        messages: [{ role: "user", content: arahan(mod, body) }],
      }),
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out?.error?.message ?? "AI gagal");
    const teks: string = out.content?.map((c: { text?: string }) => c.text ?? "").join("") ?? "";
    const m = teks.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("Jawapan AI tidak sah, cuba lagi.");
    const hasil = JSON.parse(m[0]);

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
