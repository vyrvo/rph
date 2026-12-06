// Vyrvo RPH — mula aliran sambung Google Drive (admin sistem sahaja)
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
    const auth = req.headers.get("Authorization") ?? "";
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);

    const { data: profil } = await pengguna.from("profil").select("sekolah_id,peranan").eq("id", user.id).single();
    if (!profil?.sekolah_id || profil.peranan !== "admin_sekolah") {
      return json({ ralat: "Hanya admin sistem sekolah boleh sambung Drive" }, 403);
    }
    const CID = Deno.env.get("GOOGLE_CLIENT_ID");
    if (!CID) return json({ ralat: "Google OAuth belum dikonfigurasi (GOOGLE_CLIENT_ID)." }, 500);

    const body = await req.json().catch(() => ({}));
    const balik = String(body.balik || "").slice(0, 300);
    const nonce = crypto.randomUUID() + crypto.randomUUID().replaceAll("-", "");

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error: e2 } = await admin.from("drive_nonce").insert({ nonce, sekolah_id: profil.sekolah_id, user_id: user.id, balik });
    if (e2) throw e2;

    const p = new URLSearchParams({
      client_id: CID,
      redirect_uri: `${url}/functions/v1/drive-sambung`,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email",
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: "true",
      state: nonce,
      login_hint: user.email ?? "",
    });
    return json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${p}` });
  } catch (e) {
    return json({ ralat: (e as Error).message }, 500);
  }
});
