// Vyrvo RPH — import RPH cadangan daripada fail Word di Google Drive (pautan awam, sumber Cikgu2Cikgu).
// Badan: { fail: [{ id, nama, subjek, subjek_app, tahun, diubah }] } atau { gilir: n } (fail menunggu dalam rph_cadangan_fail). Setiap fail: muat turun, urai, ganti baris fail itu.
// Dipanggil oleh pg_net / superadmin dengan header x-cron (token 'cron_cadangan' dalam private.rahsia).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { uraiDocx } from "./urai.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });

async function muatTurun(id: string): Promise<Uint8Array> {
  const cuba = [`https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`,
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`];
  let ralat = "";
  for (const u of cuba) {
    const r = await fetch(u, { redirect: "follow" });
    const b = new Uint8Array(await r.arrayBuffer());
    if (r.ok && b[0] === 0x50 && b[1] === 0x4b) return b; // "PK" = zip
    ralat = `HTTP ${r.status} ${r.headers.get("content-type") || ""}`;
  }
  throw new Error("Gagal muat turun: " + ralat);
}

Deno.serve(async (req) => {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: ok } = await admin.rpc("cadangan_semak_token", { p_token: req.headers.get("x-cron") || "" });
  if (!ok) return json({ ralat: "Token tidak sah" }, 401);
  const badan = await req.json().catch(() => ({}));
  let fail = badan.fail || [];
  // gilir: ambil n fail seterusnya yang menunggu (dipanggil berulang oleh pg_cron sehingga semua siap)
  if (badan.gilir) {
    const { data } = await admin.from("rph_cadangan_fail").select("*").eq("status", "menunggu").order("dikemas").limit(Math.min(+badan.gilir || 1, 3));
    fail = (data || []).map((x) => ({ id: x.fail_id, nama: x.nama, subjek: x.subjek, subjek_app: x.subjek_app, tahun: x.tahun, diubah: x.diubah }));
    if (fail.length) await admin.from("rph_cadangan_fail").update({ status: "proses", dikemas: new Date().toISOString() }).in("fail_id", fail.map((x: { id: string }) => x.id));
  }
  const hasil = [];
  for (const f of fail) {
    const log = { fail_id: f.id, nama: f.nama, subjek: f.subjek, subjek_app: f.subjek_app, tahun: f.tahun, diubah: f.diubah || null, dikemas: new Date().toISOString() };
    try {
      const rph = await uraiDocx(await muatTurun(f.id));
      if (!rph.length) throw new Error("Tiada RPH dijumpai dalam fail");
      const baris = rph.map((r) => ({ ...r, subjek: f.subjek, subjek_app: f.subjek_app, tahun: f.tahun, fail_id: f.id, dikemas: log.dikemas }));
      const { error: e1 } = await admin.from("rph_cadangan").delete().eq("fail_id", f.id);
      if (e1) throw e1;
      for (let i = 0; i < baris.length; i += 100) {
        const { error } = await admin.from("rph_cadangan").insert(baris.slice(i, i + 100));
        if (error) throw error;
      }
      await admin.from("rph_cadangan_fail").upsert({ ...log, bilangan: baris.length, status: "siap", ralat: null });
      hasil.push({ id: f.id, bilangan: baris.length });
    } catch (e) {
      const m = (e as Error)?.message || String(e);
      await admin.from("rph_cadangan_fail").upsert({ ...log, status: "gagal", ralat: m.slice(0, 500) });
      hasil.push({ id: f.id, ralat: m });
    }
  }
  return json({ hasil });
});
