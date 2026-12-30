// Vyrvo RPH — notifikasi push (Web Push / VAPID, tanpa pustaka luar)
// pg_cron setiap minit (header x-cron):
//   1) Masuk kelas: guru yang ada kelas dalam jadual bermula pada minit ini (+ minit awal pilihan guru).
//      Tidak dihantar pada hari cuti, sebelum sesi bermula atau selepas sesi tamat.
//   2) Hari hantar RPH: pukul 7:00 pagi pada tarikh hantar (senarai dikira oleh aplikasi dan disimpan dalam langganan),
//      hanya jika RPH minggu itu belum lengkap dihantar.
// JWT pengguna: { action: "kunci" } pulangkan kunci awam VAPID (jana sekali jika belum ada),
//               { action: "uji" } hantar notifikasi ujian ke semua peranti pengguna itu.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const SUBJEK = "mailto:sales@vyrvo.my";
const APP = "https://rph.vyrvo.my/";
// deno-lint-ignore no-explicit-any
type R = Record<string, any>;

/* ---------- Base64url & kripto ---------- */
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const teks = (s: string) => new TextEncoder().encode(s);
const sambung = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hmac(kunci: Uint8Array, data: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", kunci as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data as BufferSource));
}

async function janaVapid() {
  const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", p.privateKey);
  const awam = new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey));
  return { awam: b64u(awam), rahsia: JSON.stringify({ kty: "EC", crv: "P-256", d: jwk.d, x: jwk.x, y: jwk.y }) };
}

const kunciCache: R = {};
async function vapidJwt(rahsia: string, endpoint: string) {
  const aud = new URL(endpoint).origin;
  const k = kunciCache[rahsia] ||= await crypto.subtle.importKey("jwk", { ...JSON.parse(rahsia), ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const kep = b64u(teks(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const isi = b64u(teks(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJEK })));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, teks(`${kep}.${isi}`)));
  return `${kep}.${isi}.${b64u(sig)}`;
}

// RFC 8291 (aes128gcm)
async function sulit(p256dh: string, authRahsia: string, muatan: Uint8Array) {
  const uaAwam = unb64u(p256dh), auth = unb64u(authRahsia);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asAwam = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const ua = await crypto.subtle.importKey("raw", uaAwam, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const kongsi = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: ua }, as.privateKey, 256));
  const prkKunci = await hmac(auth, kongsi);
  const ikm = (await hmac(prkKunci, sambung(teks("WebPush: info\0"), uaAwam, asAwam, new Uint8Array([1])))).slice(0, 32);
  const garam = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(garam, ikm);
  const cek = (await hmac(prk, sambung(teks("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, sambung(teks("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const sifer = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, k, sambung(muatan, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return sambung(garam, rs, new Uint8Array([asAwam.length]), asAwam, sifer);
}

async function hantarPush(v: R, l: R, data: R) {
  const badan = await sulit(l.p256dh, l.auth, teks(JSON.stringify(data)));
  const res = await fetch(l.endpoint, {
    method: "POST",
    headers: {
      Authorization: `vapid t=${await vapidJwt(v.rahsia, l.endpoint)}, k=${v.awam}`,
      "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
      TTL: String(data.ttl ?? 1800), Urgency: "high", ...(data.tag ? { Topic: String(data.tag).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) } : {}),
    },
    body: badan,
  });
  await res.body?.cancel();
  return res.status;
}

/* ---------- Masa Malaysia ---------- */
function kini() {
  const d = new Date(Date.now() + 8 * 36e5);
  return { tarikh: d.toISOString().slice(0, 10), hari: d.getUTCDay(), minit: d.getUTCHours() * 60 + d.getUTCMinutes(), tahun: d.getUTCFullYear() };
}
const minit = (t: string) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };
const jam = (t: string) => { const [h, m] = String(t).split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "pagi" : h < 14 ? "tengah hari" : h < 19 ? "petang" : "malam"}`; };
const tambahHari = (d: string, n: number) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const hariDari = (d: string) => new Date(d + "T00:00:00Z").getUTCDay();

async function semua(q: () => R) {
  const out: R[] = [];
  for (let i = 0; ; i += 1000) {
    const { data, error } = await q().range(i, i + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) return out;
  }
}

async function dapatVapid(admin: R) {
  const { data, error } = await admin.rpc("push_vapid");
  if (error) throw error;
  if (data?.awam && data?.rahsia) return data;
  const baru = await janaVapid();
  const { data: d2, error: e2 } = await admin.rpc("push_vapid_simpan", { p_awam: baru.awam, p_rahsia: baru.rahsia });
  if (e2) throw e2;
  return d2;
}

async function hantarKe(admin: R, v: R, senarai: { l: R; data: R }[]) {
  let ok = 0;
  const buang: string[] = [], gagal: R[] = [];
  await Promise.all(senarai.map(async ({ l, data }) => {
    try {
      const s = await hantarPush(v, l, data);
      if (s >= 200 && s < 300) ok++;
      else if (s === 404 || s === 410) buang.push(l.id);
      else gagal.push(l);
    } catch { gagal.push(l); }
  }));
  if (buang.length) await admin.from("push_langganan").delete().in("id", buang);
  for (const l of gagal) {
    if ((l.gagal || 0) >= 20) await admin.from("push_langganan").delete().eq("id", l.id);
    else await admin.from("push_langganan").update({ gagal: (l.gagal || 0) + 1 }).eq("id", l.id);
  }
  return { ok, buang: buang.length, gagal: gagal.length };
}

/* ---------- Kitaran cron ---------- */
// uji (token cron sahaja): { uji: { tarikh: "YYYY-MM-DD", minit: 450 } } — kira tanpa menghantar apa-apa
async function kitaran(admin: R, v: R, uji?: R) {
  const k = uji?.tarikh ? { tarikh: uji.tarikh, hari: new Date(uji.tarikh + "T00:00:00Z").getUTCDay(), minit: Number(uji.minit) || 0, tahun: +uji.tarikh.slice(0, 4) } : kini();
  const langg = await semua(() => admin.from("push_langganan").select("id,user_id,endpoint,p256dh,auth,kelas,awal,hantar,tarikh_hantar,gagal,hantar_pada").or("kelas.eq.true,hantar.eq.true").order("id"));
  if (!langg.length) return { langganan: 0 };

  // Langganan yang perlu disemak minit ini
  const kelasL = langg.filter((l) => l.kelas);
  // 7:00–7:09 pagi, sekali sehari bagi setiap peranti (tahan jika cron terlepas satu minit)
  const hantarL = k.minit >= 7 * 60 && k.minit < 7 * 60 + 10 ? langg.filter((l) => l.hantar && l.hantar_pada !== k.tarikh && (l.tarikh_hantar || []).some((t: R) => String(t?.nilai || "").startsWith(k.tarikh))) : [];
  const uid = [...new Set([...kelasL, ...hantarL].map((l) => l.user_id))];
  if (!uid.length) return { langganan: langg.length, dihantar: 0 };

  // Jadual hari ini untuk guru yang melanggan notifikasi kelas
  const jadualKini = kelasL.length
    ? await semua(() => admin.from("jadual").select("id,user_id,hari,masa_mula,masa_tamat,kelas,subjek_nama").in("user_id", [...new Set(kelasL.map((l) => l.user_id))]).eq("hari", k.hari).order("id"))
    : [];
  const padan: { l: R; j: R }[] = [];
  for (const l of kelasL) for (const j of jadualKini) if (j.user_id === l.user_id && minit(j.masa_mula) - (l.awal || 0) === k.minit) padan.push({ l, j });
  if (!padan.length && !hantarL.length) return { langganan: langg.length, dihantar: 0 };

  // Konteks cuti / sesi bagi guru yang terlibat
  const guruTerlibat = [...new Set([...padan.map((x) => x.l.user_id), ...hantarL.map((l) => l.user_id)])];
  const { data: profil } = await admin.from("profil").select("id,sekolah_id,tetapan").in("id", guruTerlibat);
  const sid = [...new Set((profil || []).map((p: R) => p.sekolah_id).filter(Boolean))];
  const { data: sekolah } = sid.length ? await admin.from("sekolah").select("id,kumpulan,negeri").in("id", sid) : { data: [] };
  const { data: sesi } = await admin.from("sesi").select("*").eq("tahun", k.tahun).maybeSingle();
  const cuti = await semua(() => admin.from("cuti").select("kumpulan,negeri,sekolah_id,dari,hingga").eq("tahun", k.tahun).order("dari"));
  const ctx = new Map<string, R>();
  for (const p of profil || []) {
    const s = (sekolah || []).find((x: R) => x.id === p.sekolah_id);
    ctx.set(p.id, { sid: p.sekolah_id, kump: s?.kumpulan || p.tetapan?.kumpulan || "B", negeri: s?.negeri || p.tetapan?.negeri || null });
  }
  const cutiPada = (u: string, d: string) => {
    const c = ctx.get(u); if (!c) return false;
    if (sesi) { const tamat = c.kump === "A" ? sesi.tamat_a : sesi.tamat_b; if (d < sesi.mula || (tamat && d > tamat)) return true; }
    return cuti.some((x) => d >= x.dari && d <= x.hingga && (!x.sekolah_id || x.sekolah_id === c.sid) && (!x.kumpulan || x.kumpulan === c.kump) && (!x.negeri || x.negeri === c.negeri));
  };

  const keluar: { l: R; data: R }[] = [];

  // 1) Masuk kelas
  const kelasSah = padan.filter((x) => !cutiPada(x.l.user_id, k.tarikh));
  if (kelasSah.length) {
    const { data: rphKini } = await admin.from("rph").select("id,user_id,kelas,masa_mula").eq("tarikh", k.tarikh).in("user_id", [...new Set(kelasSah.map((x) => x.l.user_id))]);
    for (const { l, j } of kelasSah) {
      const r = (rphKini || []).find((x: R) => x.user_id === j.user_id && x.kelas === j.kelas && String(x.masa_mula).slice(0, 5) === String(j.masa_mula).slice(0, 5));
      const awal = l.awal || 0;
      keluar.push({ l, data: {
        title: `Masuk kelas ${j.kelas}${j.subjek_nama ? " · " + j.subjek_nama : ""}`,
        body: `${awal ? `Bermula ${awal} minit lagi, ` : "Sekarang, "}${jam(j.masa_mula)} – ${jam(j.masa_tamat)}. ${r ? "Tekan untuk buka RPH kelas ini." : "Tekan untuk tulis RPH kelas ini."}`,
        url: APP + (r ? `#rph?id=${r.id}` : `#rph?jadual=${j.id}&t=${k.tarikh}`), tag: `kelas-${j.id}`, ttl: Math.max(300, (minit(j.masa_tamat) - minit(j.masa_mula)) * 60),
      } });
    }
  }

  // 2) Hari hantar RPH (7:00 pagi)
  if (hantarL.length) {
    if (!uji) await admin.from("push_langganan").update({ hantar_pada: k.tarikh }).in("id", hantarL.map((l) => l.id));
    const jadualGuru = await semua(() => admin.from("jadual").select("user_id,hari").in("user_id", [...new Set(hantarL.map((l) => l.user_id))]).order("id"));
    const sudah = new Set<string>();
    for (const l of hantarL) {
      const t = (l.tarikh_hantar || []).find((x: R) => String(x?.nilai || "").startsWith(k.tarikh));
      const kunci = `${l.user_id}|${t.minggu}`;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.dari || "") || !/^\d{4}-\d{2}-\d{2}$/.test(t.hingga || "")) continue;
      // Bilangan slot jadual minggu itu (bukan hari cuti) berbanding RPH yang sudah dihantar
      let slot = 0;
      for (let d = t.dari; d <= t.hingga; d = tambahHari(d, 1)) {
        if (cutiPada(l.user_id, d)) continue;
        const h = hariDari(d);
        slot += jadualGuru.filter((j) => j.user_id === l.user_id && j.hari === h).length;
      }
      const { data: rph } = await admin.from("rph").select("status").eq("user_id", l.user_id).gte("tarikh", t.dari).lte("tarikh", t.hingga);
      const siap = (rph || []).filter((r: R) => ["dihantar", "disahkan"].includes(r.status)).length;
      const draf = (rph || []).filter((r: R) => ["draf", "pindaan"].includes(r.status)).length;
      if (slot > 0 ? siap >= slot && !draf : !draf) continue; // sudah lengkap atau tiada kelas
      if (sudah.has(kunci + l.id)) continue; sudah.add(kunci + l.id);
      const masaH = String(t.nilai).slice(11, 16);
      keluar.push({ l, data: {
        title: `Hari ini hantar RPH Minggu ${t.minggu}`,
        body: `Tarikh hantar: hari ini sebelum ${jam(masaH)}. ${slot ? `${siap} daripada ${slot} RPH sudah dihantar.` : `${draf} RPH masih draf.`} Tekan untuk buka RPH minggu itu.`,
        url: APP + `#minggu?m=${t.minggu}`, tag: `hantar-${t.minggu}`, ttl: 6 * 3600,
      } });
    }
  }

  if (uji) return { langganan: langg.length, rancang: keluar.map((x) => ({ peranti: x.l.id, title: x.data.title, body: x.data.body, url: x.data.url })) };
  const hasil = keluar.length ? await hantarKe(admin, v, keluar) : { ok: 0 };
  return { langganan: langg.length, ...hasil };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const cron = req.headers.get("x-cron");
    if (cron) {
      const { data: ok } = await admin.rpc("drive_semak_cron", { p_token: cron });
      if (!ok) return json({ ralat: "Token cron tidak sah" }, 401);
      const b = await req.json().catch(() => ({}));
      return json(await kitaran(admin, await dapatVapid(admin), b?.uji));
    }
    const pengguna = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: { user } } = await pengguna.auth.getUser();
    if (!user) return json({ ralat: "Sila log masuk semula" }, 401);
    const body = await req.json().catch(() => ({}));
    const v = await dapatVapid(admin);
    if (body.action === "kunci") return json({ kunci: v.awam });
    if (body.action === "uji") {
      const { data: l } = await admin.from("push_langganan").select("id,endpoint,p256dh,auth,gagal").eq("user_id", user.id);
      if (!l?.length) return json({ ralat: "Tiada peranti yang menghidupkan notifikasi" }, 400);
      const r = await hantarKe(admin, v, l.map((x: R) => ({ l: x, data: { title: "Notifikasi Vyrvo RPH berfungsi ✅", body: "Anda akan menerima peringatan masuk kelas dan hari hantar RPH pada peranti ini.", url: APP + "#utama", tag: "uji", ttl: 600 } })));
      return json(r);
    }
    return json({ ralat: "Tindakan tidak dikenali" }, 400);
  } catch (e) {
    return json({ ralat: String((e as Error)?.message ?? e) }, 500);
  }
});
