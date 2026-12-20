// Vyrvo RPH — callback ToyyibPay (verify_jwt = false; disahkan dengan hash + semakan API)
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { crypto } from "jsr:@std/crypto@1.0.3";
import { encodeHex } from "jsr:@std/encoding@1.0.5/hex";

const TP = Deno.env.get("TOYYIBPAY_URL") ?? "https://toyyibpay.com";

async function md5(s: string) {
  return encodeHex(await crypto.subtle.digest("MD5", new TextEncoder().encode(s)));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  try {
    const f = await req.formData();
    const g = (k: string) => String(f.get(k) ?? "");
    const status = g("status"), orderId = g("order_id"), refno = g("refno"), billcode = g("billcode"), hash = g("hash");
    const secret = Deno.env.get("TOYYIBPAY_SECRET")!;

    if (hash && hash !== await md5(secret + status + orderId + refno + "ok")) {
      return new Response("hash tidak sah", { status: 400 });
    }

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: b } = await admin.from("bayaran").select("*").eq("id", orderId).eq("bill_code", billcode).single();
    if (!b) return new Response("bayaran tiada", { status: 404 });
    if (b.status === "berjaya") return new Response("OK");

    if (status !== "1") {
      if (status === "3") await admin.from("bayaran").update({ status: "gagal", refno }).eq("id", b.id);
      return new Response("OK");
    }

    // Sahkan terus dengan ToyyibPay (tak bergantung kepada callback sahaja)
    const r = await fetch(`${TP}/index.php/api/getBillTransactions`, {
      method: "POST",
      body: new URLSearchParams({ billCode: billcode, billpaymentStatus: "1", userSecretKey: secret }),
    });
    const tx = await r.json().catch(() => []);
    const sah = Array.isArray(tx) && tx.some((t: Record<string, string>) =>
      String(t.billpaymentStatus) === "1" && Math.round(Number(t.billpaymentAmount) * 100) >= b.jumlah_sen);
    if (!sah) return new Response("belum disahkan", { status: 202 });

    // Kemas kini bersyarat: hanya satu callback (jika berulang / serentak) boleh mencipta langganan
    const { data: kemas, error: ek } = await admin.from("bayaran")
      .update({ status: "berjaya", refno, dibayar_pada: new Date().toISOString() })
      .eq("id", b.id).neq("status", "berjaya").select("id");
    if (ek) throw ek;
    if (!kemas?.length) return new Response("OK");

    // Lanjut 12 bulan dari tarikh tamat semasa (atau hari ini)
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
      // Pulangkan status supaya callback seterusnya boleh cuba semula
      await admin.from("bayaran").update({ status: b.status, refno: b.refno, dibayar_pada: null }).eq("id", b.id);
      throw el;
    }
    return new Response("OK");
  } catch (e) {
    return new Response((e as Error).message, { status: 500 });
  }
});
