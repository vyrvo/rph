// Pembantu Google Drive (REST v3) untuk Vyrvo RPH
import { PDFDocument } from "npm:pdf-lib@1.17.1";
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

export async function kongsiBaca(token: string, fileId: string, email: string) {
  try {
    await panggil(token, `${API}/files/${fileId}/permissions?sendNotificationEmail=false&supportsAllDrives=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "user", role: "reader", emailAddress: email }),
    });
  } catch (e) {
    console.warn("kongsi gagal", email, (e as Error).message); // cth. akaun Gmail di luar domain DELIMa
  }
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

/** HTML -> Google Doc sementara -> eksport PDF -> padam Doc. */
export async function htmlKePdf(token: string, html: string, induk: string): Promise<Uint8Array> {
  const m = multipart({ name: "vyrvo-sementara", mimeType: "application/vnd.google-apps.document", parents: [induk] }, html, "text/html; charset=UTF-8");
  const r = await panggil(token, `${UPLOAD}/files?uploadType=multipart&fields=id&supportsAllDrives=true`, {
    method: "POST", headers: { "Content-Type": m.jenis }, body: m.body,
  });
  const docId = (await r.json()).id;
  try {
    const p = await panggil(token, `${API}/files/${docId}/export?mimeType=application/pdf`);
    return new Uint8Array(await p.arrayBuffer());
  } finally {
    await fetch(`${API}/files/${docId}?supportsAllDrives=true`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }
}

export async function bacaFail(token: string, id: string): Promise<string> {
  const r = await panggil(token, `${API}/files/${id}?alt=media&supportsAllDrives=true`);
  return await r.text();
}

/** Gabungkan beberapa PDF menjadi satu fail (ikut susunan). */
export async function gabungPdf(senarai: Uint8Array[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const b of senarai) {
    const src = await PDFDocument.load(b);
    for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p);
  }
  out.setTitle("RPH mingguan");
  out.setProducer("Vyrvo RPH");
  return await out.save();
}

/** Jalankan fn untuk setiap item dengan had serentak. */
export async function serentak<T, R>(item: T[], had: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const hasil: R[] = new Array(item.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(had, item.length) }, async () => {
    while (i < item.length) { const n = i++; hasil[n] = await fn(item[n]); }
  }));
  return hasil;
}
