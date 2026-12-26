// Vyrvo — hantar resit rasmi melalui e-mel selepas bayaran disahkan.
// Dipanggil oleh pencetus pangkalan data (pg_net, header x-resit) dan cron cuba semula setiap 10 minit.
// Superadmin boleh minta hantar semula: POST {action:"semula", id} dengan token log masuk.
// Secret: RESEND_API_KEY (wajib), RESIT_DARI (pilihan, lalai "Vyrvo <resit@vyrvo.my>"), RESIT_BCC (pilihan).
// Selagi RESEND_API_KEY belum dipasang, resit kekal dalam gilir dan dihantar kemudian.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const RPH = URL_SB.includes("mdjyyleeuktrmbzfctuy");
const PRODUK = RPH ? "Vyrvo RPH" : "Vyrvo MasjidTV";
const PAUTAN = RPH ? "https://rph.vyrvo.my" : "https://masjidtv.vyrvo.my";
const DARI = Deno.env.get("RESIT_DARI") || "Vyrvo <resit@vyrvo.my>";
const BCC = Deno.env.get("RESIT_BCC") || "";
const KUNCI = Deno.env.get("RESEND_API_KEY") || "";
const SYARIKAT_ASAL = { name: "SZ Solutions", reg: "MRI/BNR/204/2025", address: "Miri, Sarawak", phone: "01119810927", email: "sales@vyrvo.my" };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const rm = (sen: number) => "RM" + (Number(sen || 0) / 100).toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
const tarikh = (d: string | Date, jam = true) => {
  const x = new Date(new Date(d).getTime() + 8 * 36e5);
  const h = x.getUTCHours(), m = String(x.getUTCMinutes()).padStart(2, "0");
  return `${x.getUTCDate()} ${BULAN[x.getUTCMonth()]} ${x.getUTCFullYear()}` + (jam ? `, ${((h + 11) % 12) + 1}:${m} ${h < 12 ? "pagi" : h < 19 ? "petang" : "malam"}` : "");
};

// deno-lint-ignore no-explicit-any
type Resit = Record<string, any>;

async function syarikat() {
  if (RPH) return SYARIKAT_ASAL;
  const { data } = await admin.from("app_config").select("company").eq("id", 1).maybeSingle();
  return { ...SYARIKAT_ASAL, ...(data?.company || {}) };
}

async function tempoh(r: Resit) {
  if (!RPH) return r.sumber === "lesen" ? "Seumur hidup (tiada yuran tahunan)" : "Ditambah ke baki masa siaran";
  const { data } = await admin.from("langganan").select("mula,tamat").eq("bayaran_id", r.bayaran_id).order("tamat", { ascending: false }).limit(1).maybeSingle();
  return data?.tamat ? `Aktif hingga ${tarikh(data.tamat + "T00:00:00+08:00", false)}` : "1 tahun";
}

function html(r: Resit, co: Record<string, string>, tempohTeks: string) {
  const baris = (l: string, v: string) => `<tr><td style="padding:6px 0;color:#5b6080;font-size:14px;width:42%">${l}</td><td style="padding:6px 0;color:#111633;font-size:14px;font-weight:600">${v}</td></tr>`;
  return `<!doctype html><html lang="ms"><body style="margin:0;background:#F5F6FA;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F6FA;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E6E4F4">
  <tr><td style="background:#111633;padding:22px 28px;color:#ffffff">
    <div style="font-size:22px;font-weight:800;letter-spacing:-0.5px">vyrvo</div>
    <div style="font-size:13px;color:#C9BEFF;margin-top:2px">${esc(PRODUK)}</div></td></tr>
  <tr><td style="padding:26px 28px 8px">
    <div style="font-size:12px;letter-spacing:1px;color:#5b6080;text-transform:uppercase">Resit rasmi</div>
    <div style="font-size:20px;font-weight:800;color:#111633;margin-top:4px">${esc(r.no_resit)}</div>
    <p style="font-size:14px;color:#5b6080;margin:12px 0 0">Assalamualaikum ${esc(r.nama || "")}, terima kasih. Bayaran anda telah diterima dan disahkan.${r.ujian ? " <b>(Bayaran ujian, bukan transaksi sebenar.)</b>" : ""}</p></td></tr>
  <tr><td style="padding:8px 28px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E6E4F4;border-bottom:1px solid #E6E4F4;margin-top:10px">
      ${baris("Tarikh bayaran", esc(tarikh(r.dibayar_pada)))}
      ${baris("Diterima daripada", esc(r.nama || "-") + (r.email ? `<br><span style="font-weight:400;color:#5b6080">${esc(r.email)}</span>` : ""))}
      ${baris("Perkara", esc(r.perkara))}
      ${baris("Tempoh", esc(tempohTeks))}
      ${baris("Kaedah bayaran", esc(r.kaedah || "-"))}
      ${baris("No. rujukan", esc(r.rujukan || "-"))}
    </table></td></tr>
  <tr><td style="padding:14px 28px 6px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2EFFF;border-radius:12px">
      <tr><td style="padding:16px 18px;font-size:14px;color:#4B2FD6;font-weight:700">Jumlah dibayar</td>
          <td align="right" style="padding:16px 18px;font-size:24px;color:#4B2FD6;font-weight:800">${esc(rm(r.jumlah_sen))}</td></tr></table></td></tr>
  <tr><td style="padding:14px 28px 4px" align="center">
    <a href="${PAUTAN}" style="display:inline-block;background:#6D4AFF;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 24px;border-radius:12px">Buka ${esc(PRODUK)}</a></td></tr>
  <tr><td style="padding:20px 28px 26px;font-size:12px;color:#7a7f9e;line-height:1.6">
    <b style="color:#111633">${esc(co.name)}</b>${co.reg ? ` (${esc(co.reg)})` : ""}<br>${esc(co.address || "")}<br>
    ${esc(co.email || "")}${co.phone ? " · " + esc(co.phone) : ""}<br><br>
    Resit ini dijana oleh komputer dan sah tanpa tandatangan. Simpan e-mel ini sebagai bukti pembayaran. Balas e-mel ini jika ada sebarang pertanyaan.</td></tr>
</table></td></tr></table></body></html>`;
}

function teks(r: Resit, co: Record<string, string>, tempohTeks: string) {
  return [`RESIT RASMI ${r.no_resit}`, `${PRODUK}`, "", `Tarikh bayaran: ${tarikh(r.dibayar_pada)}`, `Diterima daripada: ${r.nama || "-"} (${r.email || ""})`,
    `Perkara: ${r.perkara}`, `Tempoh: ${tempohTeks}`, `Kaedah bayaran: ${r.kaedah || "-"}`, `No. rujukan: ${r.rujukan || "-"}`,
    `Jumlah dibayar: ${rm(r.jumlah_sen)}`, r.ujian ? "(Bayaran ujian, bukan transaksi sebenar.)" : "", "",
    `${co.name}${co.reg ? " (" + co.reg + ")" : ""}, ${co.address || ""}`, `${co.email || ""} ${co.phone || ""}`,
    "Resit ini dijana oleh komputer dan sah tanpa tandatangan."].join("\n");
}

async function hantarSatu(r: Resit, co: Record<string, string>) {
  // Kunci baris ini (elak dua panggilan serentak menghantar resit yang sama)
  const { data: kunci } = await admin.from("resit").update({ cubaan: r.cubaan + 1, ralat: "menghantar" })
    .eq("id", r.id).eq("cubaan", r.cubaan).is("dihantar_pada", null).select("id");
  if (!kunci?.length) return "dilangkau";
  if (!r.email) { await admin.from("resit").update({ ralat: "Tiada e-mel pembeli", cubaan: 99 }).eq("id", r.id); return "tiada_emel"; }
  const t = await tempoh(r);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${KUNCI}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: DARI, to: [r.email], reply_to: co.email || SYARIKAT_ASAL.email, ...(BCC ? { bcc: [BCC] } : {}),
      subject: `Resit ${r.no_resit}: ${rm(r.jumlah_sen)} · ${PRODUK}`,
      html: html(r, co, t), text: teks(r, co, t),
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) { await admin.from("resit").update({ ralat: String(j?.message || j?.name || res.status).slice(0, 300) }).eq("id", r.id); return "gagal"; }
  await admin.from("resit").update({ dihantar_pada: new Date().toISOString(), ralat: null }).eq("id", r.id);
  return "dihantar";
}

async function prosesGilir() {
  const { data: rows, error } = await admin.from("resit").select("*").is("dihantar_pada", null).lt("cubaan", 6).order("created_at").limit(25);
  if (error) throw error;
  if (!rows?.length) return { dihantar: 0 };
  if (!KUNCI) return { menunggu: rows.length, nota: "RESEND_API_KEY belum dipasang" };
  const co = await syarikat();
  const hasil: Record<string, number> = {};
  for (const r of rows) { const k = await hantarSatu(r, co); hasil[k] = (hasil[k] || 0) + 1; }
  return hasil;
}

async function superadmin(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return false;
  if (RPH) { const { data } = await admin.from("profil").select("is_superadmin").eq("id", user.id).maybeSingle(); return !!data?.is_superadmin; }
  const { data } = await admin.from("superadmins").select("user_id").eq("user_id", user.id).maybeSingle();
  return !!data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const t = req.headers.get("x-resit");
    if (t) {
      const { data: ok } = await admin.rpc("resit_token_sah", { p: t });
      if (!ok) return json({ error: "Token tidak sah" }, 401);
      return json(await prosesGilir());
    }
    if (!(await superadmin(req))) return json({ error: "Hanya superadmin" }, 403);
    const body = await req.json().catch(() => ({}));
    if (body.action === "semula" && body.id) {
      const { error } = await admin.from("resit").update({ dihantar_pada: null, cubaan: 0, ralat: null }).eq("id", body.id);
      if (error) throw error;
    }
    return json(await prosesGilir());
  } catch (e) {
    return json({ error: String((e as Error)?.message ?? e) }, 500);
  }
});
