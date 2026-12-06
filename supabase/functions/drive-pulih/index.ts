// Vyrvo RPH — pulihkan isi RPH yang telah diarkib ke Google Drive sekolah.
// Sesiapa yang boleh membaca RPH itu (pemilik, penyemak, admin sekolah) boleh memulihkannya.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { bacaFail, tokenAkses } from "./drive.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const ISI = ["sk_teks", "sp_teks", "objektif", "kriteria_kejayaan", "set_induksi", "aktiviti", "penutup", "bbm", "emk", "kbat",
  "pak21", "nilai", "pentaksiran", "refleksi", "tindakan_susulan", "sebab_tidak", "sk_ids", "sp_ids", "tp_sasaran"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
    const { id } = await req.json().catch(() => ({}));
    if (!id) return json({ ralat: "id RPH diperlukan" }, 400);

    // RLS memastikan pengguna boleh membaca RPH ini
    const { data: r } = await pengguna.from("rph").select("id,sekolah_id,drive_data_id,diarkib_pada").eq("id", id).maybeSingle();
    if (!r) return json({ ralat: "RPH tidak dijumpai" }, 404);
    if (!r.diarkib_pada) return json({ ok: true, sudah: true });
    if (!r.drive_data_id) return json({ ralat: "Tiada salinan data dalam Drive" }, 409);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: d } = await admin.from("drive_sekolah").select("refresh_token").eq("sekolah_id", r.sekolah_id).maybeSingle();
    if (!d) return json({ ralat: "Google Drive sekolah tidak lagi disambung. Minta admin sistem sambung semula." }, 409);

    const fail = JSON.parse(await bacaFail(await tokenAkses(d.refresh_token), r.drive_data_id));
    const asal = fail?.rph;
    if (!asal || asal.id !== r.id) return json({ ralat: "Data dalam Drive tidak sepadan" }, 409);
    const kemas: Record<string, unknown> = { diarkib_pada: null };
    for (const k of ISI) if (k in asal) kemas[k] = asal[k];
    const { error } = await admin.from("rph").update(kemas).eq("id", r.id);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ ralat: (e as Error).message }, 500);
  }
});
