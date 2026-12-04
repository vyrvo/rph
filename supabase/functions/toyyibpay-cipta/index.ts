// Vyrvo RPH — cipta bil ToyyibPay (individu RM25/tahun atau lesen sekolah)
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const HARGA_INDIVIDU = Number(Deno.env.get("HARGA_INDIVIDU_SEN") ?? "2500");   // RM25
const HARGA_SEKOLAH = Number(Deno.env.get("HARGA_SEKOLAH_SEN") ?? "2000");     // RM20 / guru
const MIN_SEKOLAH = Number(Deno.env.get("MIN_GURU_SEKOLAH") ?? "10");
const TP = Deno.env.get("TOYYIBPAY_URL") ?? "https://toyyibpay.com"; // sandbox: https://dev.toyyibpay.com

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { jenis = "individu", kuota = 1, telefon = "" } = await req.json();
    const { data: p } = await admin.from("profil").select("nama,email,sekolah_id,peranan").eq("id", user.id).single();
    if (!p) return json({ ralat: "Profil tiada" }, 400);

    let jumlah = HARGA_INDIVIDU, kuotaGuru = 1, sekolahId: string | null = null, nama = "Vyrvo RPH 1 Tahun";
    if (jenis === "sekolah") {
      if (p.peranan !== "admin_sekolah" || !p.sekolah_id) return json({ ralat: "Hanya admin sekolah boleh beli lesen sekolah" }, 403);
      kuotaGuru = Math.max(MIN_SEKOLAH, Math.floor(Number(kuota) || 0));
      jumlah = kuotaGuru * HARGA_SEKOLAH;
      sekolahId = p.sekolah_id;
      nama = `Lesen Sekolah ${kuotaGuru} guru`;
    }

    const { data: b, error } = await admin.from("bayaran").insert({
      user_id: user.id, sekolah_id: sekolahId, jenis, kuota_guru: kuotaGuru, jumlah_sen: jumlah,
    }).select().single();
    if (error) throw error;

    const app = Deno.env.get("APP_URL") ?? "https://vyrvo.github.io/rph/";
    const f = new URLSearchParams({
      userSecretKey: Deno.env.get("TOYYIBPAY_SECRET")!,
      categoryCode: Deno.env.get("TOYYIBPAY_CATEGORY")!,
      billName: nama.slice(0, 30),
      billDescription: `Langganan Vyrvo RPH sesi 2027 (${jenis})`.slice(0, 100),
      billPriceSetting: "1",
      billPayorInfo: "1",
      billAmount: String(jumlah),
      billReturnUrl: app,
      billCallbackUrl: `${url}/functions/v1/toyyibpay-callback`,
      billExternalReferenceNo: b.id,
      billTo: (p.nama || "Guru").slice(0, 60),
      billEmail: p.email ?? user.email ?? "",
      billPhone: String(telefon || "0100000000"),
      billPaymentChannel: "2",
      billChargeToCustomer: "1",
    });
    const r = await fetch(`${TP}/index.php/api/createBill`, { method: "POST", body: f });
    const teks = await r.text();
    let kod = "";
    try { kod = JSON.parse(teks)?.[0]?.BillCode ?? ""; } catch { /* teks ralat */ }
    if (!kod) throw new Error(`ToyyibPay: ${teks.slice(0, 200)}`);

    await admin.from("bayaran").update({ bill_code: kod }).eq("id", b.id);
    return json({ url: `${TP}/${kod}`, jumlah_rm: jumlah / 100, kuota_guru: kuotaGuru });
  } catch (e) {
    return json({ ralat: (e as Error).message }, 500);
  }
});
