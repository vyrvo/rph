// Pembantu Google Drive (REST v3) untuk laporan-hantar (salinan ringkas daripada drive-arkib/drive.ts)
const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3";

export class RalatDrive extends Error {
  constructor(public status: number, mesej: string) { super(mesej); }
}

export async function tokenAkses(refresh: string): Promise<string> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: Deno.env.get("GOOGLE_CLIENT_ID")!,
      client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET")!,
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const j = await r.json();
  if (!r.ok || !j.access_token) throw new RalatDrive(r.status, `Token Google gagal: ${j.error_description || j.error || r.status}`);
  return j.access_token;
}

async function panggil(token: string, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers || {}) } });
  if (!r.ok) {
    const t = await r.text();
    throw new RalatDrive(r.status, `Drive ${r.status}: ${t.slice(0, 300)}`);
  }
  return r;
}

export async function ciptaFolder(token: string, nama: string, induk: string): Promise<string> {
  const r = await panggil(token, `${API}/files?fields=id&supportsAllDrives=true`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nama, mimeType: "application/vnd.google-apps.folder", parents: [induk] }),
  });
  return (await r.json()).id;
}

/** true jika folder/fail masih wujud dan tidak dalam Tong Sampah. */
export async function masihAda(token: string, id: string): Promise<boolean> {
  const r = await fetch(`${API}/files/${id}?fields=trashed&supportsAllDrives=true`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return false;
  return !(await r.json()).trashed;
}

function multipart(meta: Record<string, unknown>, isi: Uint8Array | string, jenis: string) {
  const sempadan = "vyrvo" + crypto.randomUUID().replaceAll("-", "");
  const enc = new TextEncoder();
  const badan = typeof isi === "string" ? enc.encode(isi) : isi;
  const kepala = enc.encode(
    `--${sempadan}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${sempadan}\r\nContent-Type: ${jenis}\r\n\r\n`,
  );
  const ekor = enc.encode(`\r\n--${sempadan}--`);
  const semua = new Uint8Array(kepala.length + badan.length + ekor.length);
  semua.set(kepala, 0); semua.set(badan, kepala.length); semua.set(ekor, kepala.length + badan.length);
  return { body: semua, jenis: `multipart/related; boundary=${sempadan}` };
}

/** Muat naik fail baharu, atau ganti kandungan fail sedia ada (jika id diberi & masih wujud). */
export async function simpanFail(
  token: string, o: { id?: string | null; nama: string; induk: string; isi: Uint8Array | string; jenis: string; sifat?: Record<string, string> },
): Promise<string> {
  if (o.id) {
    try {
      const m = multipart({ name: o.nama, ...(o.sifat ? { appProperties: o.sifat } : {}) }, o.isi, o.jenis);
      const r = await panggil(token, `${UPLOAD}/files/${o.id}?uploadType=multipart&fields=id&supportsAllDrives=true`, {
        method: "PATCH", headers: { "Content-Type": m.jenis }, body: m.body,
      });
      return (await r.json()).id;
    } catch (e) {
      if (!(e instanceof RalatDrive) || e.status !== 404) throw e; // fail dipadam di Drive -> cipta semula
    }
  }
  const m = multipart({ name: o.nama, parents: [o.induk], ...(o.sifat ? { appProperties: o.sifat } : {}) }, o.isi, o.jenis);
  const r = await panggil(token, `${UPLOAD}/files?uploadType=multipart&fields=id&supportsAllDrives=true`, {
    method: "POST", headers: { "Content-Type": m.jenis }, body: m.body,
  });
  return (await r.json()).id;
}

/** Pastikan fail berada dalam folder `induk`. Pulangkan folder lama yang fail itu ditinggalkan. */
export async function pindahKe(token: string, id: string, induk: string): Promise<string[]> {
  const r = await panggil(token, `${API}/files/${id}?fields=parents&supportsAllDrives=true`);
  const lama = ((await r.json()).parents ?? []) as string[];
  if (lama.includes(induk)) return [];
  await panggil(token, `${API}/files/${id}?addParents=${induk}&removeParents=${lama.join(",")}&fields=id&supportsAllDrives=true`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}",
  });
  return lama;
}

/** Buang ke Tong Sampah folder Vyrvo RPH yang sudah kosong (folder utama lama yang tertinggal). */
export async function buangJikaKosong(token: string, id: string): Promise<boolean> {
  const m = await (await panggil(token, `${API}/files/${id}?fields=name,mimeType,trashed&supportsAllDrives=true`)).json();
  if (m.trashed || m.mimeType !== "application/vnd.google-apps.folder" || !String(m.name).startsWith("Vyrvo RPH")) return false;
  const q = encodeURIComponent(`'${id}' in parents and trashed=false`);
  const a = await (await panggil(token, `${API}/files?q=${q}&pageSize=1&fields=files(id)&supportsAllDrives=true&includeItemsFromAllDrives=true`)).json();
  if ((a.files ?? []).length) return false;
  await panggil(token, `${API}/files/${id}?supportsAllDrives=true`, {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ trashed: true }),
  });
  return true;
}
