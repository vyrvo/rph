// Vyrvo RPH — bayaran langganan melalui Stripe Checkout (FPX / kad / GrabPay).
//   POST /stripe          (JSON, perlu log masuk)  action: "bayar" {jenis, kuota, telefon} | "semak" {session_id}
//   POST /stripe/webhook  (dari Stripe, disahkan dengan tandatangan STRIPE_WEBHOOK_SECRET)
// FPX / kad hanya bila tetapan_bayaran.fpx_on. Mod ujian (sk_test_): hanya superadmin boleh membuat bayaran.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const KEY = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const UJIAN = KEY.startsWith("sk_test_");
const HARGA_INDIVIDU = Number(Deno.env.get("HARGA_INDIVIDU_SEN") ?? "2500");
const HARGA_SEKOLAH = Number(Deno.env.get("HARGA_SEKOLAH_SEN") ?? "2000");
const MIN_SEKOLAH = Number(Deno.env.get("MIN_GURU_SEKOLAH") ?? "10");

async function stripe(path: string, params?: Record<string, string>) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: params ? "POST" : "GET",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: params ? new URLSearchParams(params) : undefined,
  });
  const j: any = await r.json();
  if (!r.ok) throw new Error("Stripe: " + (j?.error?.message ?? r.status));
  return j;
}

/** Sahkan bayaran & lanjutkan langganan 12 bulan (idempotent). */
async function tunaikan(s: any) {
  if (s.payment_status !== "paid") return { berjaya: false };
  const { data: b } = await admin.from("bayaran").select("*").eq("bill_code", s.id).eq("kaedah", "stripe").maybeSingle();
  if (!b) return { berjaya: false, ralat: "Rekod bayaran tidak dijumpai" };
  if (b.status === "berjaya") return { berjaya: true };
  if ((s.amount_total ?? 0) < b.jumlah_sen) return { berjaya: false, ralat: "Jumlah bayaran tidak sepadan" };
  const ref = String(s.payment_intent ?? s.id);
  const { data: kemas } = await admin.from("bayaran")
    .update({ status: "berjaya", refno: ref, dibayar_pada: new Date().toISOString(), catatan: `Stripe ${ref}${UJIAN ? " (ujian)" : ""}` })
    .eq("id", b.id).neq("status", "berjaya").select("id");
  if (!kemas?.length) return { berjaya: true };   // diproses serentak oleh panggilan lain

  const q = admin.from("langganan").select("tamat").gte("tamat", new Date().toISOString().slice(0, 10))
    .order("tamat", { ascending: false }).limit(1);
  const { data: ada } = b.jenis === "sekolah" ? await q.eq("jenis", "sekolah").eq("sekolah_id", b.sekolah_id)
                                              : await q.eq("jenis", "individu").eq("user_id", b.user_id);
  const asas = ada?.[0]?.tamat ? new Date(ada[0].tamat) : new Date();
  const tamat = new Date(asas); tamat.setFullYear(tamat.getFullYear() + 1);
  const { error: el } = await admin.from("langganan").insert({
    jenis: b.jenis,
    user_id: b.jenis === "individu" ? b.user_id : null,
    sekolah_id: b.jenis === "sekolah" ? b.sekolah_id : null,
    kuota_guru: b.kuota_guru,
    tamat: tamat.toISOString().slice(0, 10),
    bayaran_id: b.id,
  });
  if (el) {
    // Langganan gagal disimpan: pulangkan status supaya webhook / semakan seterusnya boleh cuba semula
    await admin.from("bayaran").update({ status: b.status, refno: b.refno, dibayar_pada: null, catatan: b.catatan }).eq("id", b.id);
    throw new Error("Langganan gagal disimpan: " + el.message);
  }
  return { berjaya: true };
}

async function sahTandatangan(raw: string, header: string) {
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";
  if (!secret || !header) return false;
  const t = Number(header.split(",").find((x) => x.startsWith("t="))?.slice(2));
  const sigs = header.split(",").filter((x) => x.startsWith("v1=")).map((x) => x.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${t}.${raw}`)));
  const hex = [...mac].map((x) => x.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].reduce((a, c, i) => a | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  try {
    if (!KEY) return json({ ralat: "Stripe belum dikonfigurasi" }, 503);

    if (url.pathname.endsWith("/webhook")) {
      const raw = await req.text();
      if (!(await sahTandatangan(raw, req.headers.get("stripe-signature") ?? ""))) return new Response("tandatangan tidak sah", { status: 400 });
      const ev = JSON.parse(raw);
      if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(ev.type)) await tunaikan(ev.data.object);
      return json({ received: true });
    }

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
    const body = await req.json().catch(() => ({}));
    const { data: p } = await admin.from("profil").select("nama,email,sekolah_id,peranan,is_superadmin").eq("id", user.id).single();
    if (!p) return json({ ralat: "Profil tiada" }, 400);

    if (body.action === "semak") {
      const sid = String(body.session_id ?? "");
      if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sid)) return json({ ralat: "Sesi tidak sah" }, 400);
      const { data: b } = await admin.from("bayaran").select("user_id").eq("bill_code", sid).eq("kaedah", "stripe").maybeSingle();
      if (!b || b.user_id !== user.id) return json({ ralat: "Bayaran tidak dijumpai" }, 404);
      return json(await tunaikan(await stripe(`checkout/sessions/${sid}`)));
    }

    // action: bayar
    // FPX / kad hanya dibuka bila suis FPX dihidupkan; dalam mod ujian, superadmin sahaja.
    const { data: tb } = await admin.from("tetapan_bayaran").select("fpx_on").eq("id", 1).maybeSingle();
    if (!tb?.fpx_on || (UJIAN && !p.is_superadmin)) return json({ ralat: "Bayaran FPX / kad belum dibuka. Sila guna QR Pay." }, 403);
    const jenis = body.jenis === "sekolah" ? "sekolah" : "individu";
    let jumlah = HARGA_INDIVIDU, kuotaGuru = 1, sekolahId: string | null = null, nama = "Vyrvo RPH — langganan 1 tahun";
    if (jenis === "sekolah") {
      if (p.peranan !== "admin_sekolah" || !p.sekolah_id) return json({ ralat: "Hanya admin sekolah boleh beli lesen sekolah" }, 403);
      kuotaGuru = Math.max(MIN_SEKOLAH, Math.floor(Number(body.kuota) || 0));
      jumlah = kuotaGuru * HARGA_SEKOLAH; sekolahId = p.sekolah_id;
      nama = `Vyrvo RPH — lesen sekolah ${kuotaGuru} guru (1 tahun)`;
    }
    const asal = req.headers.get("origin") ?? "";
    const app = /^https:\/\/([a-z0-9-]+\.)*(vyrvo\.my|vyrvorph\.pages\.dev)$/.test(asal) ? asal + "/" : (Deno.env.get("APP_URL") ?? "https://vyrvorph.pages.dev/");
    const s = await stripe("checkout/sessions", {
      mode: "payment",
      success_url: `${app}#akaun?bayar=selesai&sid={CHECKOUT_SESSION_ID}`,
      cancel_url: `${app}#akaun`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "myr",
      "line_items[0][price_data][unit_amount]": String(jumlah),
      "line_items[0][price_data][product_data][name]": nama,
      "metadata[user_id]": user.id, "metadata[jenis]": jenis,
      "payment_intent_data[description]": `${nama} — ${p.nama ?? ""}`.slice(0, 300),
      client_reference_id: user.id,
      customer_email: p.email ?? user.email ?? "",
      locale: "auto",
    });
    const { error } = await admin.from("bayaran").insert({
      user_id: user.id, sekolah_id: sekolahId, jenis, kuota_guru: kuotaGuru, jumlah_sen: jumlah,
      kaedah: "stripe", bill_code: s.id, telefon: String(body.telefon ?? "").slice(0, 20) || null,
    });
    if (error) throw error;
    return json({ url: s.url, jumlah_rm: jumlah / 100, kuota_guru: kuotaGuru, ujian: UJIAN });
  } catch (e) {
    return json({ ralat: (e as Error).message }, 500);
  }
});
