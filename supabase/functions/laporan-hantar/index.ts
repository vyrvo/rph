// Vyrvo RPH — laporan rekod penghantaran RPH mingguan (PDF landskap)
// 1) Penyemak / admin sekolah (JWT): pulangkan PDF sekolah sendiri untuk dimuat turun.
// 2) pg_cron setiap Jumaat (header x-cron): jana PDF setiap sekolah yang menyambung Google Drive dan simpan
//    sebagai satu fail tetap dalam folder "Vyrvo RPH — <sekolah>". Fail minggu baru menggantikan fail lama.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import * as lib from "npm:pdf-lib@1.17.1";
import { buangJikaKosong, ciptaFolder, masihAda, pindahKe, simpanFail, tokenAkses } from "./drive.ts";
import { binaPdf, kira } from "./laporan.ts";

const TAHUN = 2027;
const NAMA_FAIL = "Rekod penghantaran RPH (terkini).pdf";
const KUNCI = "laporan-hantar";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "content-disposition",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// deno-lint-ignore no-explicit-any
type Sb = any;

async function semua(q: () => Sb) {
  const out: Record<string, unknown>[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await q().range(i, i + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

// hadGuru: untuk penyemak, hanya guru yang diagihkan kepadanya (sama seperti skrin Semakan RPH)
async function janaPdf(admin: Sb, sid: string, sesi: Record<string, string>, hadGuru?: Set<string>) {
  const [{ data: sekolah, error: es }, cuti, guru, peta, rph] = await Promise.all([
    admin.from("sekolah").select("id,nama,kumpulan,negeri,tetapan_hantar").eq("id", sid).single(),
    semua(() => admin.from("cuti").select("kumpulan,negeri,sekolah_id,nama,dari,hingga").eq("tahun", TAHUN).or(`sekolah_id.is.null,sekolah_id.eq.${sid}`).order("dari")),
    semua(() => admin.from("profil").select("id,nama,peranan").eq("sekolah_id", sid).order("id")),
    semua(() => admin.from("penyemak_guru").select("penyemak_id,guru_id").eq("sekolah_id", sid).order("guru_id")),
    semua(() => admin.from("rph").select("user_id,tarikh,status,dihantar_pada,gred").eq("sekolah_id", sid)
      .neq("status", "draf").gte("tarikh", sesi.mula).order("id")),
  ]);
  if (es) throw es;
  const boleh = (id: unknown) => !hadGuru || hadGuru.has(String(id));
  const r = kira({
    tahun: TAHUN, sekolah, sesi, cuti,
    guru: guru.filter((g) => boleh(g.id)),
    peta: peta.filter((x) => boleh(x.guru_id)),
    rph: rph.filter((x) => boleh(x.user_id)),
  });
  return { pdf: await binaPdf(lib, r), sekolah };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: sesi, error: ess } = await admin.from("sesi").select("mula,tamat_a,tamat_b").eq("tahun", TAHUN).single();
    if (ess) throw ess;

    const cron = req.headers.get("x-cron");
    if (!cron) {
      // --- Muat turun oleh penyemak / admin sekolah ---
      const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      });
      const { data: { user } } = await pengguna.auth.getUser();
      if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
      const { data: p } = await pengguna.from("profil").select("sekolah_id,peranan").eq("id", user.id).single();
      if (!p?.sekolah_id || !["penyemak", "admin_sekolah"].includes(p.peranan)) return json({ ralat: "Hanya penyemak atau admin sekolah" }, 403);
      let had: Set<string> | undefined;
      if (p.peranan === "penyemak") {
        const peta = await semua(() => admin.from("penyemak_guru").select("guru_id").eq("sekolah_id", p.sekolah_id).eq("penyemak_id", user.id).order("guru_id"));
        had = new Set(peta.map((x) => String(x.guru_id)));
      }
      const { pdf } = await janaPdf(admin, p.sekolah_id, sesi, had);
      return new Response(pdf, {
        headers: { ...CORS, "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="Rekod penghantaran RPH.pdf"' },
      });
    }

    // --- Laporan mingguan ke Drive (pg_cron) ---
    const { data: ok } = await admin.rpc("drive_semak_cron", { p_token: cron });
    if (!ok) return json({ ralat: "Token cron tidak sah" }, 401);
    const { data: sambung, error: ed } = await admin.from("drive_sekolah").select("sekolah_id,folder_id,refresh_token").not("refresh_token", "is", null);
    if (ed) throw ed;
    const hasil = { disimpan: 0, ralat: [] as string[] };
    for (const d of sambung ?? []) {
      try {
        const { pdf, sekolah } = await janaPdf(admin, d.sekolah_id, sesi);
        const token = await tokenAkses(d.refresh_token);
        let root = d.folder_id as string | null;
        if (!root || !(await masihAda(token, root))) { // folder utama dipadam -> cipta semula
          root = await ciptaFolder(token, `Vyrvo RPH — ${sekolah?.nama ?? "Sekolah"}`, "root");
          await admin.from("drive_sekolah").update({ folder_id: root }).eq("sekolah_id", d.sekolah_id);
        }
        const { data: f } = await admin.from("drive_folder").select("folder_id").eq("sekolah_id", d.sekolah_id).eq("kunci", KUNCI).maybeSingle();
        let id = (f?.folder_id as string | undefined) ?? null;
        if (id && !(await masihAda(token, id))) id = null; // fail dibuang ke tong sampah -> cipta baru
        if (id) { // fail mesti dalam folder utama sekolah; folder lama yang tinggal kosong dibuang
          for (const p of await pindahKe(token, id, root)) if (p !== root) await buangJikaKosong(token, p).catch(() => false);
        }
        const baru = await simpanFail(token, { id, nama: NAMA_FAIL, induk: root, isi: pdf, jenis: "application/pdf" });
        if (baru !== id) await admin.from("drive_folder").upsert({ sekolah_id: d.sekolah_id, kunci: KUNCI, folder_id: baru });
        hasil.disimpan++;
      } catch (e) {
        hasil.ralat.push(`${d.sekolah_id}: ${(e as Error).message}`.slice(0, 300));
      }
    }
    return json(hasil);
  } catch (e) {
    return json({ ralat: (e as Error).message || String(e) }, 500);
  }
});
