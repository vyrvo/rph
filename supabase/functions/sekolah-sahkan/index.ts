// Vyrvo RPH — sahkan guru yang didaftarkan admin walaupun belum log masuk.
// Cipta akaun Auth (e-mel disahkan) untuk setiap e-mel menunggu; trigger cipta_profil
// terus masukkan guru ke sekolah. Bila guru log masuk dengan Google kemudian, Supabase
// pautkan identiti Google ke akaun yang sama (automatic identity linking).
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);

    const { data: profil } = await pengguna.from("profil").select("sekolah_id,peranan,is_superadmin").eq("id", user.id).single();
    const body = await req.json().catch(() => ({}));
    let sekolah: string | null = null;
    if (profil?.is_superadmin && body.sekolah_id) sekolah = String(body.sekolah_id);
    else if (profil?.sekolah_id && profil.peranan === "admin_sekolah") sekolah = profil.sekolah_id;
    if (!sekolah) return json({ ralat: "Hanya admin sistem sekolah boleh mengesahkan guru" }, 403);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: senarai, error } = await admin.rpc("menunggu_untuk_sah", { p_sekolah: sekolah });
    if (error) throw error;

    const hasil = { disahkan: [] as string[], gagal: [] as { email: string; sebab: string }[] };
    const rows = (senarai ?? []) as { email: string; nama: string | null }[];
    for (let i = 0; i < rows.length; i += 8) {
      await Promise.all(rows.slice(i, i + 8).map(async (r) => {
        const { error: e } = await admin.auth.admin.createUser({
          email: r.email,
          email_confirm: true,
          user_metadata: r.nama ? { full_name: r.nama, nama: r.nama } : {},
        });
        if (e) hasil.gagal.push({ email: r.email, sebab: e.message });
        else hasil.disahkan.push(r.email);
      }));
    }
    return json(hasil);
  } catch (e) {
    return json({ ralat: (e as Error).message }, 500);
  }
});
