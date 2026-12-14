// Vyrvo RPH — callback OAuth Google Drive: tukar kod -> token, simpan, cipta folder
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const code = u.searchParams.get("code");
  const state = u.searchParams.get("state");
  const ralat = u.searchParams.get("error");
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  let balik = "https://vyrvorph.pages.dev/";
  let n: { sekolah_id: string; user_id: string; balik: string; dicipta: string } | null = null;
  if (state) {
    const { data, error } = await admin.from("drive_nonce").select("*").eq("nonce", state).maybeSingle();
    if (error) console.error("nonce:", error.message);
    n = data;
    if (n?.balik) balik = n.balik;
  }
  const redir = (q: string, sebab = "") =>
    new Response(null, { status: 302, headers: { Location: `${balik}#sekolah?t=maklumat&drive=${q}${sebab ? "&sebab=" + encodeURIComponent(sebab.slice(0, 160)) : ""}` } });

  if (ralat) return redir("ralat", "Google: " + ralat);
  if (!code || !n) return redir("ralat", "Sesi sambungan tidak dijumpai");
  if (Date.now() - new Date(n.dicipta).getTime() > 15 * 60 * 1000) {
    await admin.from("drive_nonce").delete().eq("nonce", state);
    return redir("tamat");
  }
  try {
    const CID = Deno.env.get("GOOGLE_CLIENT_ID")!, CS = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
    const tok = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code, client_id: CID, client_secret: CS,
        redirect_uri: `${url}/functions/v1/drive-sambung`, grant_type: "authorization_code",
      }),
    }).then((r) => r.json());
    if (!tok.access_token) throw new Error("Token: " + (tok.error_description || tok.error || "gagal"));
    if (!tok.refresh_token) throw new Error("Tiada refresh token");

    const info = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tok.access_token}` },
    }).then((r) => r.json());

    const { data: sek } = await admin.from("sekolah").select("nama").eq("id", n.sekolah_id).single();
    // Sambung semula: guna folder utama sedia ada jika masih wujud, supaya tidak timbul folder kedua
    const { data: lama } = await admin.from("drive_sekolah").select("folder_id").eq("sekolah_id", n.sekolah_id).maybeSingle();
    let folderId: string | null = null;
    if (lama?.folder_id) {
      const r = await fetch(`https://www.googleapis.com/drive/v3/files/${lama.folder_id}?fields=trashed&supportsAllDrives=true`, {
        headers: { Authorization: `Bearer ${tok.access_token}` },
      });
      if (r.ok && !(await r.json()).trashed) folderId = lama.folder_id;
    }
    const folder = folderId ? { id: folderId } : await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: { Authorization: `Bearer ${tok.access_token}`, "content-type": "application/json" },
      body: JSON.stringify({ name: `Vyrvo RPH — ${sek?.nama || "Sekolah"}`, mimeType: "application/vnd.google-apps.folder" }),
    }).then((r) => r.json());
    if (!folder.id) throw new Error("Drive: " + (folder.error?.message || "gagal cipta folder"));

    const { error: e3 } = await admin.from("drive_sekolah").upsert({
      sekolah_id: n.sekolah_id, email: info.email || null, folder_id: folder.id,
      refresh_token: tok.refresh_token, disambung_oleh: n.user_id, dicipta: new Date().toISOString(),
    });
    if (e3) throw new Error("Simpan: " + e3.message);
    await admin.from("drive_nonce").delete().eq("nonce", state);
    return redir("ok");
  } catch (e) {
    console.error("drive-sambung:", (e as Error).message);
    await admin.from("drive_nonce").delete().eq("nonce", state);
    return redir("ralat", (e as Error).message);
  }
});
