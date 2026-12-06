/* Vyrvo RPH — aplikasi eRPH guru (sesi 2027)
 * Supabase: projek erph_vyrvo. Kunci di bawah ialah kunci awam (publishable) — selamat di pelayar.
 */
"use strict";
const SB_URL = "https://mdjyyleeuktrmbzfctuy.supabase.co";
const SB_KEY = "sb_publishable_8WB7UQfFf6tNprYqvGx5eg_aoEHO_8S";
const sb = supabase.createClient(SB_URL, SB_KEY);
const TAHUN = 2027;

/* ---------- Senarai pilihan ---------- */
const PILIHAN = {
  emk: ["Bahasa", "Kelestarian Alam Sekitar", "Nilai Murni", "Sains dan Teknologi", "Patriotisme", "Kreativiti dan Inovasi",
    "Keusahawanan", "Teknologi Maklumat dan Komunikasi", "Kelestarian Global", "Pendidikan Kewangan"],
  kbat: ["Mengaplikasi", "Menganalisis", "Menilai", "Mencipta", "Peta Bulatan", "Peta Buih", "Peta Buih Berganda",
    "Peta Pokok", "Peta Dakap", "Peta Alir", "Peta Pelbagai Alir", "Peta Titi"],
  pak21: ["Think-Pair-Share", "Round Robin", "Gallery Walk", "Hot Seat", "Main Peranan", "Jigsaw", "Three Stray One Stay",
    "Stand Up Sit Down", "Pembelajaran Berasaskan Projek", "Inkuiri", "Pembelajaran Kolaboratif", "Kuiz Digital", "Talk Partner"],
  bbm: ["Buku teks", "Lembaran kerja", "Kad imbasan", "Slaid", "Video", "Carta", "Bahan maujud", "Komputer/Tablet",
    "Papan putih", "Google Classroom/DELIMa", "Lagu/Audio", "Kad perkataan"],
  nilai: ["Bertanggungjawab", "Kerjasama", "Hormat-menghormati", "Berdikari", "Rajin", "Jujur", "Bersyukur",
    "Kasih sayang", "Toleransi", "Yakin diri", "Berdisiplin", "Amanah"],
  pentaksiran: ["Pemerhatian", "Lisan", "Lembaran kerja", "Kuiz", "Projek", "Pembentangan", "Hasil kerja", "Ujian bertulis", "Main peranan"],
};
const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const NEGERI = ["Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang",
  "Sabah", "Sarawak", "Selangor", "Terengganu", "WP Kuala Lumpur", "WP Labuan", "WP Putrajaya"];
const STATUS_LABEL = { draf: "Draf", dihantar: "Dihantar", disahkan: "Disahkan", pindaan: "Perlu pindaan" };

/* ---------- Keadaan ---------- */
const S = { user: null, profil: null, sekolah: null, status: null, sesi: null, cuti: [], subjek: [], jadual: [] };

/* ---------- Utiliti ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl = (v) => esc(v).replace(/\n/g, "<br>");
const app = () => $("#app");
function toast(m, ralat = false) {
  const t = $("#toast"); t.textContent = m; t.className = "toast tunjuk" + (ralat ? " ralat" : "");
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = "toast"), 3200);
}
function semak(res) { if (res.error) throw res.error; return res.data; }
async function cuba(fn, btn) {
  if (btn) btn.disabled = true;
  try { return await fn(); } catch (e) { console.error(e); toast(e.message || String(e), true); }
  finally { if (btn) btn.disabled = false; }
}
const iso = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const tarikhBM = (d) => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const masa = (t) => (t ? String(t).slice(0, 5) : "");
const minit = (a, b) => { if (!a || !b) return 60; const [h1, m1] = a.split(":").map(Number), [h2, m2] = b.split(":").map(Number); return h2 * 60 + m2 - (h1 * 60 + m1); };

/* ---------- Kalendar sesi ---------- */
const kumpulan = () => S.sekolah?.kumpulan || S.profil?.tetapan?.kumpulan || "B";
const hariSekolah = () => (kumpulan() === "A" ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5]);
function awalMinggu(d) { // A: Ahad, B: Isnin
  const x = new Date(d + "T00:00:00"); const mula = kumpulan() === "A" ? 0 : 1;
  const beza = (x.getDay() - mula + 7) % 7; x.setDate(x.getDate() - beza); return iso(x);
}
function mingguKe(d) {
  if (!S.sesi) return null;
  const a = new Date(awalMinggu(S.sesi.mula) + "T00:00:00"), b = new Date(awalMinggu(d) + "T00:00:00");
  return Math.floor((b - a) / 6048e5) + 1;
}
function tarikhMinggu(m) {
  const a = new Date(awalMinggu(S.sesi.mula) + "T00:00:00"); a.setDate(a.getDate() + (m - 1) * 7);
  return iso(a);
}
function tarikhHari(minggu, hari) {
  const a = new Date(tarikhMinggu(minggu) + "T00:00:00"); const mula = kumpulan() === "A" ? 0 : 1;
  a.setDate(a.getDate() + ((hari - mula + 7) % 7)); return iso(a);
}
function cutiPada(d) {
  return S.cuti.find((c) => d >= c.dari && d <= c.hingga &&
    (!c.kumpulan || c.kumpulan === kumpulan()) && (!c.negeri || c.negeri === S.sekolah?.negeri));
}
const mingguSemasa = () => {
  const hariIni = iso(new Date());
  if (!S.sesi || hariIni < S.sesi.mula) return 1;
  return Math.min(Math.max(mingguKe(hariIni), 1), 52);
};
const jumlahMinggu = () => { const t = kumpulan() === "A" ? S.sesi.tamat_a : S.sesi.tamat_b; return mingguKe(t); };

/* ---------- Muat data asas ---------- */
async function muatAsas() {
  const uid = S.user.id;
  const [p, st, sesi, cuti, subjek, jadual] = await Promise.all([
    sb.from("profil").select("*").eq("id", uid).single(),
    sb.rpc("status_akaun"),
    sb.from("sesi").select("*").eq("tahun", TAHUN).single(),
    sb.from("cuti").select("*").eq("tahun", TAHUN),
    sb.from("dskp_subjek").select("*").order("kurikulum").order("tahap").order("nama"),
    sb.from("jadual").select("*").order("hari").order("masa_mula"),
  ]);
  S.profil = semak(p); S.status = semak(st); S.sesi = semak(sesi); S.cuti = semak(cuti) || [];
  S.subjek = semak(subjek) || []; S.jadual = semak(jadual) || [];
  S.sekolah = S.profil.sekolah_id ? semak(await sb.from("sekolah").select("*").eq("id", S.profil.sekolah_id).single()) : null;
}
const subjekNama = (id) => { const s = S.subjek.find((x) => x.id === id); return s ? `${s.nama} (${s.tahap})` : ""; };

/* ---------- Navigasi (sidebar) ---------- */
const IKON = {
  utama: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  minggu: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/><path d="m8.5 14.5 2.2 2.2 4.8-4.7"/>',
  jadual: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  rpt: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 8h8M8 12h5"/>',
  semakan: '<path d="M9 11.5 11 13.5l4-4"/><path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z"/>',
  sekolah: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/><path d="M12 10v.01"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  akaun: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pelanggan: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  keluar: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  lipat: '<path d="M15 6l-6 6 6 6"/>',
  tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const ikon = (k, sz = 20) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[k]}</svg>`;
const PERANAN_LABEL = { guru: "Guru", penyemak: "Penyemak (GB/PK)", admin_sekolah: "Admin sekolah" };
function simpanTetapan(k, v) { try { localStorage.setItem(k, v); } catch { /* storan tiada */ } }
function bacaTetapan(k) { try { return localStorage.getItem(k); } catch { return null; } }
if (bacaTetapan("vyrvo-sisi-kecil") === "1") document.body.classList.add("sisi-kecil");

function sembunyiSisi() {
  document.body.classList.remove("ada-sisi", "sisi-buka");
  $("#sisi").hidden = true; $("#bar").hidden = true;
}
function binaNav() {
  const p = S.profil, st = S.status || {};
  const h = location.hash.slice(1).split("?")[0] || "utama";
  const utama = [["utama", "Utama"], ["minggu", "RPH Mingguan"], ["jadual", "Jadual Waktu"], ["rpt", "RPT Tahunan"]];
  const urus = [];
  if (["penyemak", "admin_sekolah"].includes(p.peranan)) urus.push(["semakan", "Semakan RPH"]);
  if (p.peranan === "admin_sekolah") urus.push(["sekolah", "Sekolah"]);
  if (p.is_superadmin) urus.push(["pelanggan", "Pelanggan"], ["admin", "DSKP & Cuti"]);
  const pautan = (senarai) => senarai.map(([k, l]) =>
    `<a href="#${k}" class="sisi-item ${h === k || (k === "minggu" && h === "rph") || (k === "semakan" && h === "semak") ? "aktif" : ""}" title="${l}">${ikon(k)}<span>${l}</span>${k === "semakan" && S.bilSemakan ? `<b class="sisi-bil">${S.bilSemakan}</b>` : ""}</a>`).join("");
  let langgan;
  if (p.is_superadmin) langgan = `<span class="titik hijau"></span>Superadmin`;
  else if (st.langganan_tamat) langgan = `<span class="titik hijau"></span>Aktif hingga ${new Date(st.langganan_tamat).toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" })}`;
  else if (st.aktif) { const hari = Math.max(0, Math.ceil((new Date(st.percubaan_tamat) - new Date()) / 864e5)); langgan = `<span class="titik kuning"></span>Percubaan · ${hari} hari lagi`; }
  else langgan = `<span class="titik merah"></span>Tidak aktif`;
  const awalan = (p.nama || "?").trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
  $("#sisi").innerHTML = `
    <div class="sisi-kepala">
      <a href="#utama" class="sisi-logo"><img src="icon.svg" alt=""><span>vyrvo</span><em>RPH</em></a>
      <button class="sisi-lipat" id="bLipat" title="Kecilkan / besarkan menu">${ikon("lipat", 18)}</button>
      <button class="sisi-tutup" id="bTutup" aria-label="Tutup menu">${ikon("tutup", 20)}</button>
    </div>
    ${S.sekolah ? `<div class="sisi-sekolah" title="${esc(S.sekolah.nama)}"><span>${esc(S.sekolah.nama.split(/\s+/).filter((x) => /^[\p{L}\d]/u.test(x)).map((x) => x[0]).join("").slice(0, 3).toUpperCase())}</span><div><b>${esc(S.sekolah.nama)}</b><small>Sesi ${TAHUN} · Kumpulan ${kumpulan()}</small></div></div>` : ""}
    <nav class="sisi-nav">
      <div class="sisi-label">Menu</div>${pautan(utama)}
      ${urus.length ? `<div class="sisi-label">Pengurusan</div>${pautan(urus)}` : ""}
    </nav>
    ${!st.langganan_tamat && !p.is_superadmin ? `<a href="#akaun" class="sisi-promo"><b>Langgan RM25/tahun</b><small>RPH tanpa had, AI & cetak PDF</small></a>` : ""}
    <div class="sisi-kaki">
      <a href="#akaun" class="sisi-pengguna ${h === "akaun" ? "aktif" : ""}" title="Akaun saya">
        <span class="avatar">${esc(awalan)}</span>
        <div><b>${esc(p.nama)}</b><small>${esc(p.is_superadmin ? "Pemilik Vyrvo" : PERANAN_LABEL[p.peranan] || "Guru")}</small><small class="sisi-status">${langgan}</small></div>
      </a>
      <button class="sisi-item keluar" id="bKeluarSisi" title="Log keluar">${ikon("keluar")}<span>Log keluar</span></button>
    </div>`;
  $("#sisi").hidden = false; $("#bar").hidden = false;
  document.body.classList.add("ada-sisi");
  $("#bLipat").onclick = () => { const k = document.body.classList.toggle("sisi-kecil"); simpanTetapan("vyrvo-sisi-kecil", k ? "1" : "0"); };
  $("#bTutup").onclick = () => document.body.classList.remove("sisi-buka");
  $("#bKeluarSisi").onclick = async () => { if (confirm("Log keluar daripada Vyrvo RPH?")) await sb.auth.signOut(); };
}
$("#btnMenu").onclick = () => document.body.classList.add("sisi-buka");
$("#lapik").onclick = () => document.body.classList.remove("sisi-buka");
async function kiraSemakan() {
  if (!["penyemak", "admin_sekolah"].includes(S.profil?.peranan)) return;
  const { count } = await sb.from("rph").select("id", { count: "exact", head: true }).eq("status", "dihantar").neq("user_id", S.user.id);
  if (count !== S.bilSemakan) { S.bilSemakan = count || 0; binaNav(); }
}
const param = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));

const LALUAN = {};
async function laluan() {
  document.body.classList.remove("sisi-buka");
  if (!S.user) return halamanMasuk();
  document.body.classList.remove("mod-masuk");
  if (!S.profil) await cuba(muatAsas);
  if (!S.profil) return;
  if (!S.profil.nama || (!S.profil.sekolah_id && !S.profil.tetapan?.individu && !S.profil.is_superadmin)) return halamanMula();
  binaNav(); kiraSemakan().catch(() => {});
  const h = location.hash.slice(1).split("?")[0] || "utama";
  const fn = LALUAN[h] || LALUAN.utama;
  app().innerHTML = `<div class="muat">Memuatkan…</div>`;
  await cuba(fn);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", laluan);

/* ---------- Masuk / daftar ---------- */
const LOGO_G = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
function halamanMasuk() {
  sembunyiSisi();
  document.body.classList.add("mod-masuk");
  const balik = location.origin + location.pathname;
  app().innerHTML = `
  <div class="masuk">
    <section class="masuk-jenama">
      <div class="masuk-logo"><img src="icon.svg" alt=""><span>vyrvo</span><em>RPH</em></div>
      <h1>RPH siap dalam minit,<br><span>bukan berjam-jam.</span></h1>
      <p class="masuk-sub">eRPH lengkap untuk sesi persekolahan ${TAHUN}: ikut DSKP KSSR &amp; KSSM, dibantu AI, terus kepada GB/PK untuk disahkan.</p>
      <ul class="masuk-ciri">
        <li><b>⚡</b><span>Jana RPH seminggu dengan satu klik daripada jadual waktu</span></li>
        <li><b>📚</b><span>Pilih SK &amp; SP terus dari DSKP, tak perlu taip</span></li>
        <li><b>✨</b><span>AI cadang objektif, aktiviti PAK21, KBAT &amp; refleksi</span></li>
        <li><b>🖨️</b><span>Cetak atau simpan PDF A4, sedia untuk pencerapan</span></li>
      </ul>
      <div class="masuk-harga"><span class="harga">RM25</span><span>seorang guru, setahun<br><small>Percubaan 14 hari percuma</small></span></div>
    </section>
    <section class="masuk-panel">
      <div class="masuk-kad">
        <img src="icon.svg" alt="" class="masuk-ikon">
        <h2>Selamat datang</h2>
        <p class="kecil">Log masuk atau daftar akaun baharu dengan sekali tekan.</p>
        <button class="btn-google" id="bGoogle">${LOGO_G}<span>Teruskan dengan Google</span></button>
        <p class="kecil masuk-nota">Boleh guna akaun Gmail atau DELIMa <span style="white-space:nowrap">(@moe-dl.edu.my)</span>.</p>
        <div class="pemisah"><span>atau</span></div>
        <details id="dEmel">
          <summary>Guna e-mel &amp; kata laluan</summary>
          <form id="fMasuk">
            <div class="tab"><button type="button" class="aktif" data-t="masuk">Log masuk</button><button type="button" data-t="daftar">Daftar</button></div>
            <div id="medanNama" hidden><label>Nama penuh</label><input name="nama" autocomplete="name"></div>
            <label>E-mel</label><input name="email" type="email" required autocomplete="email">
            <label>Kata laluan</label><input name="pw" type="password" minlength="6" required autocomplete="current-password">
            <button class="btn penuh" id="bMasuk">Log masuk</button>
            <a href="#" id="lupa" class="kecil">Lupa kata laluan?</a>
          </form>
        </details>
        <p class="kecil masuk-terma">Dengan meneruskan, anda bersetuju dengan terma penggunaan Vyrvo.</p>
      </div>
    </section>
  </div>`;
  $("#bGoogle").onclick = (e) => cuba(async () => {
    semak(await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: balik, queryParams: { prompt: "select_account" } } }));
  }, e.currentTarget);
  let mod = "masuk";
  $$("#fMasuk .tab button").forEach((b) => (b.onclick = () => {
    mod = b.dataset.t; $$("#fMasuk .tab button").forEach((x) => x.classList.toggle("aktif", x === b));
    $("#medanNama").hidden = mod !== "daftar"; $("#bMasuk").textContent = mod === "daftar" ? "Daftar & mula percubaan" : "Log masuk";
  }));
  $("#lupa").onclick = (e) => {
    e.preventDefault(); const email = $("#fMasuk").email.value;
    if (!email) return toast("Isi e-mel dahulu", true);
    cuba(async () => { semak(await sb.auth.resetPasswordForEmail(email, { redirectTo: balik })); toast("Pautan set semula dihantar ke e-mel"); });
  };
  $("#fMasuk").onsubmit = (e) => {
    e.preventDefault(); const f = e.target;
    cuba(async () => {
      if (mod === "daftar") {
        const r = semak(await sb.auth.signUp({ email: f.email.value, password: f.pw.value, options: { data: { nama: f.nama.value }, emailRedirectTo: balik } }));
        if (!r.session) return toast("Semak e-mel anda untuk sahkan akaun.");
      } else semak(await sb.auth.signInWithPassword({ email: f.email.value, password: f.pw.value }));
    }, $("#bMasuk"));
  };
}

/* ---------- Mula (onboarding) ---------- */
function halamanMula() {
  sembunyiSisi();
  const p = S.profil;
  app().innerHTML = `
  <div class="kad"><h1>Selamat datang 👋</h1><p class="kecil">Lengkapkan profil untuk mula. Percubaan percuma anda tamat pada <b>${new Date(p.percubaan_tamat).toLocaleDateString("ms-MY")}</b>.</p>
    <label>Nama penuh (dicetak pada RPH)</label><input id="mNama" value="${esc(p.nama)}">
    <label>Jawatan</label><input id="mJaw" value="${esc(p.jawatan || "Guru")}">
  </div>
  <div class="grid g3">
    <div class="kad"><h2>Sertai sekolah</h2><p class="kecil">Dapatkan kod jemputan daripada admin sekolah anda.</p>
      <label>Kod jemputan</label><input id="mKod" placeholder="cth. 7F3A9C21"><p><button class="btn" id="bSertai">Sertai</button></p></div>
    <div class="kad"><h2>Daftar sekolah baharu</h2><p class="kecil">Anda akan jadi admin sekolah dan boleh jemput guru lain.</p>
      <label>Nama sekolah</label><input id="sNama">
      <label>Kod sekolah</label><input id="sKod" placeholder="cth. YBA1234">
      <label>Negeri</label><select id="sNeg">${NEGERI.map((n) => `<option>${n}</option>`).join("")}</select>
      <label>Peringkat</label><select id="sPer"><option value="rendah">Rendah</option><option value="menengah">Menengah</option><option value="gabungan">Gabungan</option></select>
      <p><button class="btn" id="bDaftarS">Daftar sekolah</button></p></div>
    <div class="kad"><h2>Guna secara individu</h2><p class="kecil">Tiada semakan dalam aplikasi; boleh sertai sekolah kemudian.</p>
      <label>Negeri</label><select id="iNeg">${NEGERI.map((n) => `<option>${n}</option>`).join("")}</select>
      <p><button class="btn garis" id="bIndividu">Teruskan</button></p></div>
  </div>`;
  const simpanNama = async () => {
    if (!$("#mNama").value.trim()) throw new Error("Isi nama penuh");
    semak(await sb.from("profil").update({ nama: $("#mNama").value.trim(), jawatan: $("#mJaw").value.trim() }).eq("id", p.id));
  };
  $("#bSertai").onclick = (e) => cuba(async () => { await simpanNama(); semak(await sb.rpc("sertai_sekolah", { p_kod: $("#mKod").value })); S.profil = null; location.hash = "#jadual"; laluan(); }, e.target);
  $("#bDaftarS").onclick = (e) => cuba(async () => {
    await simpanNama(); if (!$("#sNama").value.trim()) throw new Error("Isi nama sekolah");
    semak(await sb.rpc("daftar_sekolah", { p_nama: $("#sNama").value, p_negeri: $("#sNeg").value, p_kod: $("#sKod").value, p_peringkat: $("#sPer").value }));
    S.profil = null; location.hash = "#sekolah"; laluan();
  }, e.target);
  $("#bIndividu").onclick = (e) => cuba(async () => {
    await simpanNama(); const neg = $("#iNeg").value;
    const kump = ["Kedah", "Kelantan", "Terengganu"].includes(neg) ? "A" : "B";
    semak(await sb.from("profil").update({ tetapan: { ...p.tetapan, individu: true, negeri: neg, kumpulan: kump } }).eq("id", p.id));
    S.profil = null; location.hash = "#jadual"; laluan();
  }, e.target);
}

/* ---------- Utama ---------- */
function bannerLangganan() {
  const st = S.status; if (!st) return "";
  if (!st.aktif) return `<div class="amaran"><b>Akaun tidak aktif.</b> Anda masih boleh lihat & cetak RPH, tetapi perlu langgan untuk menyimpan. <a href="#akaun">Langgan RM25/tahun →</a></div>`;
  if (!st.langganan_tamat) {
    const hari = Math.ceil((new Date(st.percubaan_tamat) - new Date()) / 864e5);
    if (hari <= 7) return `<div class="amaran">Percubaan percuma tamat dalam <b>${hari} hari</b>. <a href="#akaun">Langgan sekarang →</a></div>`;
  }
  return "";
}
LALUAN.utama = async () => {
  const hariIni = iso(new Date()), m = mingguSemasa();
  const dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
  const rph = semak(await sb.from("rph").select("id,tarikh,kelas,subjek_nama,status,masa_mula").eq("user_id", S.user.id).gte("tarikh", dari).lte("tarikh", hingga));
  const kira = (s) => rph.filter((r) => r.status === s).length;
  const hariIniSlot = S.jadual.filter((j) => j.hari === new Date(hariIni + "T00:00:00").getDay());
  const cuti = cutiPada(hariIni);
  app().innerHTML = `${bannerLangganan()}
  <div class="baris ruang"><div><h1>Assalamualaikum, ${esc(S.profil.nama.split(" ")[0])}</h1>
  <p class="kecil">${tarikhBM(hariIni)} · Minggu ${m} sesi ${TAHUN}${S.sekolah ? " · " + esc(S.sekolah.nama) : ""}</p></div>
  <a class="btn" href="#minggu?m=${m}">Buka RPH minggu ini</a></div>
  <div class="grid g3">
    <div class="kad"><div class="kecil">RPH minggu ini</div><div class="statistik">${rph.length}</div><div class="kecil">${kira("draf")} draf · ${kira("dihantar")} dihantar · ${kira("disahkan")} disahkan</div></div>
    <div class="kad"><div class="kecil">Perlu pindaan</div><div class="statistik" style="color:var(--merah)">${kira("pindaan")}</div><div class="kecil">Semak ulasan penyemak</div></div>
    <div class="kad"><div class="kecil">AI bulan ini</div><div class="statistik">${S.status?.ai_bulan_ini ?? 0}</div><div class="kecil">jana digunakan</div></div>
  </div>
  <div class="kad"><h2>Kelas hari ini</h2>${cuti ? `<p>🌴 Cuti: <b>${esc(cuti.nama)}</b></p>` :
    !hariIniSlot.length ? `<p class="kecil">Tiada kelas dalam jadual hari ini. <a href="#jadual">Kemas kini jadual</a></p>` :
    `<ul class="senarai">${hariIniSlot.map((j) => {
      const r = rph.find((x) => x.tarikh === hariIni && x.kelas === j.kelas && masa(x.masa_mula) === masa(j.masa_mula));
      return `<li><div><b>${masa(j.masa_mula)}–${masa(j.masa_tamat)}</b> · ${esc(j.kelas)} · ${esc(j.subjek_nama)}</div>
      ${r ? `<a class="btn kecil garis" href="#rph?id=${r.id}">${STATUS_LABEL[r.status]}</a>` : `<a class="btn kecil" href="#rph?jadual=${j.id}&t=${hariIni}">Tulis RPH</a>`}</li>`;
    }).join("")}</ul>`}</div>
  ${!S.jadual.length ? `<div class="kad"><h2>Langkah pertama</h2><ol><li>Masukkan <a href="#jadual">jadual waktu</a> anda.</li><li>Sediakan <a href="#rpt">RPT</a> (atau biar AI agihkan).</li><li>Tekan <b>Jana RPH minggu ini</b> — semua RPH draf siap untuk disemak.</li></ol></div>` : ""}`;
};

/* ---------- Jadual waktu ---------- */
function pilihSubjek(nilai = "") {
  const kump = {}; S.subjek.forEach((s) => ((kump[s.kurikulum + " · " + s.tahap] ||= []).push(s)));
  return `<option value="">— pilih subjek DSKP —</option>` + Object.entries(kump).map(([k, a]) =>
    `<optgroup label="${k}">${a.map((s) => `<option value="${s.id}" ${s.id === nilai ? "selected" : ""}>${esc(s.nama)} (${esc(s.tahap)})</option>`).join("")}</optgroup>`).join("");
}
LALUAN.jadual = async () => {
  const hs = hariSekolah();
  app().innerHTML = `${bannerLangganan()}<h1>Jadual waktu saya</h1>
  <p class="kecil">Kumpulan ${kumpulan()} — hari persekolahan ${hs.map((h) => HARI[h]).join(", ")}. Jadual digunakan untuk jana RPH automatik.</p>
  <div class="kad"><h2>Tambah waktu mengajar</h2>
    <div class="grid g3">
      <div><label>Hari</label><select id="jHari" multiple size="5">${hs.map((h) => `<option value="${h}">${HARI[h]}</option>`).join("")}</select><div class="kecil">Tekan Ctrl/tahan untuk pilih banyak hari</div></div>
      <div><label>Masa mula</label><input id="jMula" type="time" value="07:30"><label>Masa tamat</label><input id="jTamat" type="time" value="08:30"></div>
      <div><label>Kelas</label><input id="jKelas" placeholder="cth. 2 Bestari"><label>Bilangan murid</label><input id="jMurid" type="number" min="1"></div>
    </div>
    <label>Subjek</label><select id="jSub">${pilihSubjek()}</select>
    <p><button class="btn" id="bTambahJ">Tambah</button></p></div>
  <div class="kad" style="overflow:auto"><table class="jadual-minggu"><tr>${hs.map((h) => `<th>${HARI[h]}</th>`).join("")}</tr><tr>
    ${hs.map((h) => `<td>${S.jadual.filter((j) => j.hari === h).map((j) => `<div class="slot"><b>${masa(j.masa_mula)}–${masa(j.masa_tamat)}</b><br>${esc(j.kelas)}<br><span class="kecil">${esc(j.subjek_nama)}</span><br><button class="btn kecil merah" data-padam="${j.id}">Padam</button></div>`).join("") || '<span class="kecil">—</span>'}</td>`).join("")}
  </tr></table></div>`;
  $("#bTambahJ").onclick = (e) => cuba(async () => {
    const hari = $$("#jHari option:checked").map((o) => +o.value), sid = $("#jSub").value;
    if (!hari.length || !sid || !$("#jKelas").value.trim()) throw new Error("Pilih hari, subjek dan isi kelas");
    const sub = S.subjek.find((s) => s.id === sid);
    semak(await sb.from("jadual").insert(hari.map((h) => ({ hari: h, masa_mula: $("#jMula").value, masa_tamat: $("#jTamat").value,
      kelas: $("#jKelas").value.trim(), subjek_id: sid, subjek_nama: sub.nama, bilangan_murid: +$("#jMurid").value || null }))));
    S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula")); toast("Jadual dikemas kini"); LALUAN.jadual();
  }, e.target);
  $$("[data-padam]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Padam waktu ini?")) return;
    semak(await sb.from("jadual").delete().eq("id", b.dataset.padam));
    S.jadual = S.jadual.filter((j) => j.id !== b.dataset.padam); LALUAN.jadual();
  })));
};

/* ---------- DSKP helper ---------- */
const cacheDskp = {};
async function dskp(subjekId) {
  if (!subjekId) return [];
  if (cacheDskp[subjekId]) return cacheDskp[subjekId];
  const sk = semak(await sb.from("dskp_sk").select("id,kod,huraian,tema,unit,susunan,dskp_sp(id,kod,huraian,susunan)").eq("subjek_id", subjekId).order("susunan"));
  sk.forEach((k) => k.dskp_sp.sort((a, b) => a.susunan - b.susunan));
  return (cacheDskp[subjekId] = sk);
}
function teksSkSp(senarai, skIds, spIds) {
  const sk = senarai.filter((k) => skIds.includes(k.id)).map((k) => `${k.kod} ${k.huraian}`).join("\n");
  const sp = senarai.flatMap((k) => k.dskp_sp).filter((p) => spIds.includes(p.id)).map((p) => `${p.kod} ${p.huraian}`).join("\n");
  return { sk, sp };
}

/* ---------- RPH mingguan + jana pukal ---------- */
LALUAN.minggu = async () => {
  const m = +(param().m || mingguSemasa()), jm = jumlahMinggu();
  const dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
  const rph = semak(await sb.from("rph").select("*").eq("user_id", S.user.id).gte("tarikh", dari).lte("tarikh", hingga).order("tarikh").order("masa_mula"));
  const hs = hariSekolah();
  app().innerHTML = `${bannerLangganan()}
  <div class="baris ruang"><h1>RPH Minggu ${m}</h1>
    <div class="baris"><a class="btn garis kecil" href="#minggu?m=${Math.max(1, m - 1)}">◀</a>
    <select id="pilihM">${Array.from({ length: jm }, (_, i) => `<option value="${i + 1}" ${i + 1 === m ? "selected" : ""}>Minggu ${i + 1} (${new Date(tarikhMinggu(i + 1) + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })})</option>`).join("")}</select>
    <a class="btn garis kecil" href="#minggu?m=${Math.min(jm, m + 1)}">▶</a></div></div>
  <div class="baris" style="margin-bottom:12px">
    <button class="btn" id="bJana">⚡ Jana RPH minggu ini</button>
    <button class="btn garis" id="bHantarSemua">Hantar semua untuk semakan</button>
    <button class="btn garis" id="bCetakM">🖨️ Cetak / PDF minggu ini</button></div>
  <div class="kad" style="overflow:auto"><table class="jadual-minggu"><tr>${hs.map((h) => `<th>${HARI[h]}<br><span class="kecil">${tarikhHari(m, h).split("-").reverse().join("/")}</span></th>`).join("")}</tr><tr>
  ${hs.map((h) => {
    const t = tarikhHari(m, h), c = cutiPada(t);
    if (c) return `<td><div class="kecil">🌴 ${esc(c.nama)}</div></td>`;
    const slot = S.jadual.filter((j) => j.hari === h);
    const ada = rph.filter((r) => r.tarikh === t);
    const lain = ada.filter((r) => !slot.some((j) => r.kelas === j.kelas && masa(r.masa_mula) === masa(j.masa_mula)));
    return `<td>${slot.map((j) => {
      const r = ada.find((x) => x.kelas === j.kelas && masa(x.masa_mula) === masa(j.masa_mula));
      return r ? `<div class="slot ada" data-buka="${r.id}"><b>${masa(j.masa_mula)}</b> ${esc(j.kelas)}<br><span class="kecil">${esc(r.tajuk || j.subjek_nama)}</span><br><span class="lencana ${r.status}">${STATUS_LABEL[r.status]}</span></div>`
        : `<div class="slot" data-baru="${j.id}" data-t="${t}"><b>${masa(j.masa_mula)}</b> ${esc(j.kelas)}<br><span class="kecil">${esc(j.subjek_nama)} · + tulis</span></div>`;
    }).join("")}${lain.map((r) => `<div class="slot ada" data-buka="${r.id}"><b>${masa(r.masa_mula)}</b> ${esc(r.kelas)}<br><span class="kecil">${esc(r.tajuk || r.subjek_nama)}</span><br><span class="lencana ${r.status}">${STATUS_LABEL[r.status]}</span></div>`).join("")}
    <a class="kecil" href="#rph?t=${t}">+ RPH tambahan</a></td>`;
  }).join("")}</tr></table></div>`;
  $("#pilihM").onchange = (e) => (location.hash = `#minggu?m=${e.target.value}`);
  $$("[data-buka]").forEach((d) => (d.onclick = () => (location.hash = `#rph?id=${d.dataset.buka}`)));
  $$("[data-baru]").forEach((d) => (d.onclick = () => (location.hash = `#rph?jadual=${d.dataset.baru}&t=${d.dataset.t}`)));
  $("#bCetakM").onclick = () => cetak(rph);
  $("#bHantarSemua").onclick = (e) => cuba(async () => {
    const id = rph.filter((r) => ["draf", "pindaan"].includes(r.status)).map((r) => r.id);
    if (!id.length) return toast("Tiada draf untuk dihantar");
    if (!S.profil.sekolah_id) throw new Error("Sertai sekolah dahulu untuk hantar semakan");
    semak(await sb.from("rph").update({ status: "dihantar" }).in("id", id)); toast(`${id.length} RPH dihantar`); LALUAN.minggu();
  }, e.target);
  $("#bJana").onclick = (e) => cuba(async () => {
    if (!S.jadual.length) throw new Error("Masukkan jadual waktu dahulu");
    const rpt = semak(await sb.from("rpt").select("*").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("minggu", m));
    const baru = [];
    for (const h of hs) {
      const t = tarikhHari(m, h); if (cutiPada(t)) continue;
      for (const j of S.jadual.filter((x) => x.hari === h)) {
        if (rph.some((r) => r.tarikh === t && r.kelas === j.kelas && masa(r.masa_mula) === masa(j.masa_mula))) continue;
        const rp = rpt.find((x) => x.kelas === j.kelas && x.subjek_nama === j.subjek_nama);
        let sk = "", sp = "";
        if (rp && j.subjek_id) { const d = await dskp(j.subjek_id); ({ sk, sp } = teksSkSp(d, rp.sk_ids, rp.sp_ids)); }
        baru.push({ tarikh: t, minggu: m, jadual_id: j.id, masa_mula: j.masa_mula, masa_tamat: j.masa_tamat, kelas: j.kelas,
          subjek_id: j.subjek_id, subjek_nama: j.subjek_nama, bilangan_murid: j.bilangan_murid,
          tema: rp?.tema || null, tajuk: rp?.tajuk || null, sk_ids: rp?.sk_ids || [], sp_ids: rp?.sp_ids || [], sk_teks: sk || null, sp_teks: sp || null });
      }
    }
    if (!baru.length) return toast("Semua RPH minggu ini sudah ada");
    semak(await sb.from("rph").insert(baru)); toast(`${baru.length} RPH draf dijana`); LALUAN.minggu();
  }, e.target);
};

/* ---------- Editor RPH ---------- */
function chips(nama, dipilih = []) {
  return `<div class="chip-grup" data-chips="${nama}">${PILIHAN[nama].concat(dipilih.filter((x) => !PILIHAN[nama].includes(x)))
    .map((v) => `<span class="chip ${dipilih.includes(v) ? "pilih" : ""}">${esc(v)}</span>`).join("")}
    <span class="chip" data-tambah>+ lain</span></div>`;
}
function bacaChips(nama) { return $$(`[data-chips="${nama}"] .chip.pilih`).map((c) => c.textContent); }
function aktifkanChips() {
  $$("[data-chips]").forEach((g) => g.addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    if (c.hasAttribute("data-tambah")) {
      const v = prompt("Tambah pilihan:"); if (!v) return;
      const n = document.createElement("span"); n.className = "chip pilih"; n.textContent = v; g.insertBefore(n, c);
    } else c.classList.toggle("pilih");
  }));
}
function setChips(nama, nilai = []) {
  const g = $(`[data-chips="${nama}"]`); if (!g) return;
  nilai.forEach((v) => {
    let c = $$(".chip", g).find((x) => x.textContent === v);
    if (!c) { c = document.createElement("span"); c.className = "chip"; c.textContent = v; g.insertBefore(c, $("[data-tambah]", g)); }
    c.classList.add("pilih");
  });
}
function blokAktiviti(a = {}, i = 0) {
  return `<div class="aktiviti" data-akt><div class="baris ruang"><input data-k="langkah" value="${esc(a.langkah || `Langkah ${i + 1}`)}" style="max-width:220px">
  <button class="btn kecil merah" data-buang>✕</button></div>
  <label>Aktiviti</label><textarea data-k="isi">${esc(a.isi)}</textarea>
  <label>Catatan (BBM / PAK21 / KBAT / EMK)</label><input data-k="catatan" value="${esc(a.catatan)}"></div>`;
}

LALUAN.rph = async () => {
  const p = param();
  let r;
  if (p.id) r = semak(await sb.from("rph").select("*").eq("id", p.id).single());
  else {
    const j = S.jadual.find((x) => x.id === p.jadual);
    const t = p.t || iso(new Date());
    r = { tarikh: t, minggu: mingguKe(t), kelas: j?.kelas || "", subjek_id: j?.subjek_id || null, subjek_nama: j?.subjek_nama || "",
      masa_mula: j?.masa_mula || null, masa_tamat: j?.masa_tamat || null, bilangan_murid: j?.bilangan_murid || null, jadual_id: j?.id || null,
      sk_ids: [], sp_ids: [], aktiviti: [], bbm: [], emk: [], kbat: [], pak21: [], nilai: [], pentaksiran: [], tp_sasaran: [], status: "draf" };
    if (j) { // ambil daripada RPT jika ada
      const rp = semak(await sb.from("rpt").select("*").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("minggu", r.minggu).eq("kelas", j.kelas).eq("subjek_nama", j.subjek_nama).maybeSingle());
      if (rp) Object.assign(r, { tema: rp.tema, tajuk: rp.tajuk, sk_ids: rp.sk_ids, sp_ids: rp.sp_ids });
    }
  }
  const milik = !r.user_id || r.user_id === S.user.id;
  const kunci = !milik;
  let senaraiDskp = await dskp(r.subjek_id);
  const sub = S.subjek.find((s) => s.id === r.subjek_id);

  app().innerHTML = `${bannerLangganan()}
  <div class="baris ruang"><div><h1>${r.id ? "RPH" : "RPH baharu"} <span class="lencana ${r.status}">${STATUS_LABEL[r.status]}</span></h1>
  <p class="kecil">${tarikhBM(r.tarikh)} · Minggu ${r.minggu ?? mingguKe(r.tarikh)}</p></div>
  <a class="btn garis kecil" href="#minggu?m=${r.minggu ?? mingguKe(r.tarikh)}">← Minggu</a></div>
  ${r.ulasan_penyemak ? `<div class="${r.status === "disahkan" ? "berjaya" : "amaran"}"><b>Ulasan penyemak:</b> ${nl(r.ulasan_penyemak)}</div>` : ""}
  <form id="fRph">
  <div class="kad"><h2>Maklumat kelas</h2><div class="grid g3">
    <div><label>Tarikh</label><input name="tarikh" type="date" value="${r.tarikh}"></div>
    <div><label>Masa</label><div class="baris"><input name="masa_mula" type="time" value="${masa(r.masa_mula)}" style="flex:1"><input name="masa_tamat" type="time" value="${masa(r.masa_tamat)}" style="flex:1"></div></div>
    <div><label>Kelas</label><input name="kelas" value="${esc(r.kelas)}" required></div>
    <div><label>Subjek</label><select name="subjek_id">${pilihSubjek(r.subjek_id)}</select></div>
    <div><label>Bilangan murid</label><input name="bilangan_murid" type="number" value="${r.bilangan_murid ?? ""}"></div>
    <div><label>Tema / Unit</label><input name="tema" value="${esc(r.tema)}"></div>
  </div><label>Tajuk</label><input name="tajuk" value="${esc(r.tajuk)}"></div>

  <div class="kad"><div class="baris ruang"><h2>Standard Kandungan & Pembelajaran</h2><span class="kecil" id="dskpInfo"></span></div>
    <input id="cariSp" placeholder="Cari SP (cth. 2.1.3 atau kata kunci)…">
    <div class="sp-pilih" id="spPilih"></div>
    <label>Standard Kandungan (teks dicetak)</label><textarea name="sk_teks" rows="2">${esc(r.sk_teks)}</textarea>
    <label>Standard Pembelajaran (teks dicetak)</label><textarea name="sp_teks" rows="3">${esc(r.sp_teks)}</textarea></div>

  <div class="kad"><div class="baris ruang"><h2>Objektif & Kriteria Kejayaan</h2>
    <button type="button" class="btn ai kecil" id="bAI">✨ Jana dengan AI</button></div>
    <label>Objektif pembelajaran</label><textarea name="objektif">${esc(r.objektif)}</textarea>
    <label>Kriteria kejayaan</label><textarea name="kriteria_kejayaan">${esc(r.kriteria_kejayaan)}</textarea></div>

  <div class="kad"><h2>Aktiviti PdP</h2>
    <label>Set induksi</label><textarea name="set_induksi">${esc(r.set_induksi)}</textarea>
    <div id="akt">${(r.aktiviti || []).map(blokAktiviti).join("")}</div>
    <button type="button" class="btn garis kecil" id="bTambahAkt">+ Tambah langkah</button>
    <label>Penutup</label><textarea name="penutup">${esc(r.penutup)}</textarea>
    <label class="baris" style="color:var(--teks)"><input type="checkbox" name="pdpr" style="width:auto" ${r.pdpr ? "checked" : ""}> PdP di rumah (PdPR)</label></div>

  <div class="kad"><h2>Elemen PdP</h2>
    <label>BBM</label>${chips("bbm", r.bbm)}
    <label>EMK</label>${chips("emk", r.emk)}
    <label>KBAT / i-Think</label>${chips("kbat", r.kbat)}
    <label>PAK21</label>${chips("pak21", r.pak21)}
    <label>Nilai murni</label>${chips("nilai", r.nilai)}
    <label>Pentaksiran</label>${chips("pentaksiran", r.pentaksiran)}
    <label>Tahap Penguasaan disasarkan</label><div class="chip-grup" id="tp">${[1, 2, 3, 4, 5, 6].map((t) => `<span class="chip ${r.tp_sasaran?.includes(t) ? "pilih" : ""}" data-tp="${t}">TP${t}</span>`).join("")}</div></div>

  <div class="kad"><div class="baris ruang"><h2>Refleksi</h2><button type="button" class="btn ai kecil" id="bAIRef">✨ Cadang refleksi</button></div>
    <div class="grid g3"><div><label>Murid capai objektif</label><input name="murid_capai" type="number" value="${r.murid_capai ?? ""}"></div>
    <div><label>Murid belum capai</label><input name="murid_tidak_capai" type="number" value="${r.murid_tidak_capai ?? ""}"></div></div>
    <label>Refleksi</label><textarea name="refleksi">${esc(r.refleksi)}</textarea>
    <label>Tindakan susulan</label><textarea name="tindakan_susulan" rows="2">${esc(r.tindakan_susulan)}</textarea>
    <label class="baris" style="color:var(--teks)"><input type="checkbox" name="tidak_dilaksanakan" style="width:auto" ${r.tidak_dilaksanakan ? "checked" : ""}> PdP tidak dilaksanakan</label>
    <input name="sebab_tidak" placeholder="Sebab (cth. mesyuarat, kursus, program sekolah)" value="${esc(r.sebab_tidak)}"></div>

  <div class="melekat no-print"><div class="baris">
    ${milik ? `<button class="btn" id="bSimpan">💾 Simpan</button>
    ${S.profil.sekolah_id ? `<button type="button" class="btn hijau" id="bHantar">Hantar untuk semakan</button>` : ""}
    ${r.id ? `<button type="button" class="btn garis" id="bSalin">Salin ke kelas/tarikh lain</button>` : ""}` : ""}
    <button type="button" class="btn garis" id="bCetak">🖨️ Cetak / PDF</button>
    ${r.id && milik && ["draf", "pindaan"].includes(r.status) ? `<button type="button" class="btn merah" id="bPadam">Padam</button>` : ""}
  </div></div></form>`;

  const f = $("#fRph");
  if (kunci) $$("input,select,textarea", f).forEach((x) => (x.disabled = true));
  aktifkanChips();
  $("#tp").onclick = (e) => { const c = e.target.closest("[data-tp]"); if (c && !kunci) c.classList.toggle("pilih"); };
  const akt = $("#akt");
  akt.onclick = (e) => { if (e.target.matches("[data-buang]")) e.target.closest("[data-akt]").remove(); };
  $("#bTambahAkt").onclick = () => akt.insertAdjacentHTML("beforeend", blokAktiviti({}, $$("[data-akt]").length));
  if (!r.aktiviti?.length && !kunci) for (let i = 0; i < 3; i++) akt.insertAdjacentHTML("beforeend", blokAktiviti({}, i));

  // SK/SP
  let skDipilih = new Set(r.sk_ids || []), spDipilih = new Set(r.sp_ids || []);
  const lukisSp = () => {
    const q = $("#cariSp").value.toLowerCase();
    $("#dskpInfo").textContent = senaraiDskp.length ? `${senaraiDskp.length} SK dalam DSKP` : "DSKP subjek ini belum dimuatkan — taip SK/SP sendiri atau guna AI";
    $("#spPilih").innerHTML = senaraiDskp.map((k) => {
      const sps = k.dskp_sp.filter((p) => !q || (p.kod + " " + p.huraian + " " + k.huraian).toLowerCase().includes(q));
      if (!sps.length) return "";
      return `<div class="sk-tajuk">${esc(k.kod)} ${esc(k.huraian)}${k.tema ? ` · <span class="kecil">${esc(k.tema)}</span>` : ""}</div>` +
        sps.map((p) => `<label><input type="checkbox" data-sp="${p.id}" data-sk="${k.id}" ${spDipilih.has(p.id) ? "checked" : ""} ${kunci ? "disabled" : ""}><span><b>${esc(p.kod)}</b> ${esc(p.huraian)}</span></label>`).join("");
    }).join("") || `<p class="kecil" style="padding:6px">Tiada padanan.</p>`;
  };
  lukisSp();
  $("#cariSp").oninput = lukisSp;
  $("#spPilih").onchange = (e) => {
    const c = e.target; if (!c.dataset.sp) return;
    c.checked ? spDipilih.add(c.dataset.sp) : spDipilih.delete(c.dataset.sp);
    skDipilih = new Set(senaraiDskp.filter((k) => k.dskp_sp.some((p) => spDipilih.has(p.id))).map((k) => k.id));
    const t = teksSkSp(senaraiDskp, [...skDipilih], [...spDipilih]); f.sk_teks.value = t.sk; f.sp_teks.value = t.sp;
    if (!f.tema.value) f.tema.value = senaraiDskp.find((k) => skDipilih.has(k.id))?.tema || "";
  };
  f.subjek_id.onchange = async () => { senaraiDskp = await dskp(f.subjek_id.value); skDipilih.clear(); spDipilih.clear(); lukisSp(); };

  const kumpul = () => {
    const sid = f.subjek_id.value || null, s = S.subjek.find((x) => x.id === sid);
    return {
      tarikh: f.tarikh.value, minggu: mingguKe(f.tarikh.value), masa_mula: f.masa_mula.value || null, masa_tamat: f.masa_tamat.value || null,
      kelas: f.kelas.value.trim(), subjek_id: sid, subjek_nama: s?.nama || r.subjek_nama || "Lain-lain",
      bilangan_murid: +f.bilangan_murid.value || null, tema: f.tema.value, tajuk: f.tajuk.value,
      sk_ids: [...skDipilih], sp_ids: [...spDipilih], sk_teks: f.sk_teks.value, sp_teks: f.sp_teks.value,
      objektif: f.objektif.value, kriteria_kejayaan: f.kriteria_kejayaan.value, set_induksi: f.set_induksi.value, penutup: f.penutup.value,
      aktiviti: $$("[data-akt]").map((d) => ({ langkah: $("[data-k=langkah]", d).value, isi: $("[data-k=isi]", d).value, catatan: $("[data-k=catatan]", d).value })).filter((a) => a.isi.trim()),
      bbm: bacaChips("bbm"), emk: bacaChips("emk"), kbat: bacaChips("kbat"), pak21: bacaChips("pak21"), nilai: bacaChips("nilai"), pentaksiran: bacaChips("pentaksiran"),
      tp_sasaran: $$("#tp .chip.pilih").map((c) => +c.dataset.tp), pdpr: f.pdpr.checked,
      murid_capai: f.murid_capai.value === "" ? null : +f.murid_capai.value, murid_tidak_capai: f.murid_tidak_capai.value === "" ? null : +f.murid_tidak_capai.value,
      refleksi: f.refleksi.value, tindakan_susulan: f.tindakan_susulan.value, tidak_dilaksanakan: f.tidak_dilaksanakan.checked, sebab_tidak: f.sebab_tidak.value,
      jadual_id: r.jadual_id || null,
    };
  };
  const simpan = async (status) => {
    const d = kumpul(); if (!d.kelas) throw new Error("Isi kelas");
    if (status) d.status = status;
    if (r.id) r = semak(await sb.from("rph").update(d).eq("id", r.id).select().single());
    else r = semak(await sb.from("rph").insert(d).select().single());
    return r;
  };
  f.onsubmit = (e) => { e.preventDefault(); if (kunci) return; cuba(async () => { await simpan(); toast("RPH disimpan"); history.replaceState(null, "", `#rph?id=${r.id}`); LALUAN.rph(); }, $("#bSimpan")); };
  $("#bHantar") && ($("#bHantar").onclick = (e) => cuba(async () => { await simpan("dihantar"); toast("Dihantar kepada penyemak"); location.hash = `#rph?id=${r.id}`; LALUAN.rph(); }, e.target));
  $("#bPadam") && ($("#bPadam").onclick = () => cuba(async () => { if (!confirm("Padam RPH ini?")) return; semak(await sb.from("rph").delete().eq("id", r.id)); location.hash = `#minggu?m=${r.minggu}`; }));
  $("#bCetak").onclick = () => cetak([{ ...r, ...(kunci ? {} : kumpul()), status: r.status, ulasan_penyemak: r.ulasan_penyemak, disemak_pada: r.disemak_pada }]);
  $("#bSalin") && ($("#bSalin").onclick = () => cuba(async () => {
    const t = prompt("Tarikh baharu (YYYY-MM-DD):", r.tarikh); if (!t) return;
    const k = prompt("Kelas:", r.kelas); if (!k) return;
    const id = semak(await sb.rpc("salin_rph", { p_id: r.id, p_tarikh: t, p_kelas: k }));
    semak(await sb.from("rph").update({ minggu: mingguKe(t) }).eq("id", id));
    toast("RPH disalin"); location.hash = `#rph?id=${id}`;
  }));

  const panggilAI = async (mod, btn) => {
    const d = kumpul(), s = S.subjek.find((x) => x.id === d.subjek_id);
    const { data, error } = await sb.functions.invoke("ai-jana", { body: {
      mod, subjek: s?.nama || d.subjek_nama, tahap: s?.tahap, kelas: d.kelas, tema: d.tema, tajuk: d.tajuk, sk: d.sk_teks, sp: d.sp_teks,
      masa_minit: minit(d.masa_mula, d.masa_tamat), bilangan_murid: d.bilangan_murid, murid_capai: d.murid_capai,
      catatan_pelaksanaan: d.refleksi, catatan: d.objektif } });
    if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
    if (data?.ralat) throw new Error(data.ralat);
    if (S.status) S.status.ai_bulan_ini = (S.status.ai_bulan_ini || 0) + 1;
    toast(`AI siap · baki ${data.baki} bulan ini`);
    return data.hasil;
  };
  $("#bAI").onclick = (e) => cuba(async () => {
    if (kunci) return;
    if (f.objektif.value.trim() && !confirm("Ganti kandungan sedia ada dengan cadangan AI?")) return;
    const h = await panggilAI("rph", e.target);
    f.objektif.value = h.objektif || ""; f.kriteria_kejayaan.value = h.kriteria_kejayaan || "";
    f.set_induksi.value = h.set_induksi || ""; f.penutup.value = h.penutup || "";
    akt.innerHTML = (h.aktiviti || []).map(blokAktiviti).join("");
    if (!f.sk_teks.value && h.cadangan_sk) f.sk_teks.value = h.cadangan_sk;
    if (!f.sp_teks.value && h.cadangan_sp) f.sp_teks.value = h.cadangan_sp;
    ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"].forEach((k) => setChips(k, h[k] || []));
    $$("#tp .chip").forEach((c) => c.classList.toggle("pilih", (h.tp_sasaran || []).includes(+c.dataset.tp)));
    if (h.sp_perlu_semak) toast("SK/SP dicadang AI — sila semak dengan DSKP", true);
  }, e.target);
  $("#bAIRef").onclick = (e) => cuba(async () => {
    if (kunci) return;
    const h = await panggilAI("refleksi", e.target);
    f.refleksi.value = h.refleksi || ""; f.tindakan_susulan.value = h.tindakan_susulan || "";
  }, e.target);
};

/* ---------- Cetak / PDF ---------- */
function senaraiCetak(a) { return a?.length ? esc(a.join(", ")) : "-"; }
function cetak(senarai) {
  if (!senarai.length) return toast("Tiada RPH untuk dicetak", true);
  const sek = S.sekolah;
  $("#cetak").innerHTML = senarai.map((r) => `
  <div class="halaman rph-cetak">
    <div class="kepala">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div>
      <h2>RANCANGAN PENGAJARAN HARIAN (RPH)</h2>
      <div>${esc(sek?.nama || S.profil.tetapan?.nama_sekolah || "")}</div></div></div>
    <table>
      <tr><th>Tarikh / Hari</th><td>${tarikhBM(r.tarikh)}</td><th style="width:14%">Minggu</th><td>${r.minggu ?? mingguKe(r.tarikh)}</td></tr>
      <tr><th>Masa</th><td>${masa(r.masa_mula)} – ${masa(r.masa_tamat)}</td><th>Kelas</th><td>${esc(r.kelas)}</td></tr>
      <tr><th>Mata pelajaran</th><td>${esc(r.subjek_nama)}</td><th>Murid</th><td>${r.bilangan_murid ?? "-"}</td></tr>
      <tr><th>Tema / Unit</th><td colspan="3">${esc(r.tema || "-")}</td></tr>
      <tr><th>Tajuk</th><td colspan="3">${esc(r.tajuk || "-")}</td></tr>
      <tr><th>Standard Kandungan</th><td colspan="3">${nl(r.sk_teks || "-")}</td></tr>
      <tr><th>Standard Pembelajaran</th><td colspan="3">${nl(r.sp_teks || "-")}</td></tr>
      <tr><th>Objektif</th><td colspan="3">${nl(r.objektif || "-")}</td></tr>
      <tr><th>Kriteria Kejayaan</th><td colspan="3">${nl(r.kriteria_kejayaan || "-")}</td></tr>
      <tr><th>Set Induksi</th><td colspan="3">${nl(r.set_induksi || "-")}</td></tr>
      ${(r.aktiviti || []).map((a) => `<tr><th>${esc(a.langkah)}</th><td colspan="3">${nl(a.isi)}${a.catatan ? `<br><i>${esc(a.catatan)}</i>` : ""}</td></tr>`).join("")}
      <tr><th>Penutup</th><td colspan="3">${nl(r.penutup || "-")}</td></tr>
      <tr><th>BBM</th><td colspan="3">${senaraiCetak(r.bbm)}</td></tr>
      <tr><th>EMK</th><td>${senaraiCetak(r.emk)}</td><th>Nilai</th><td>${senaraiCetak(r.nilai)}</td></tr>
      <tr><th>KBAT / i-Think</th><td>${senaraiCetak(r.kbat)}</td><th>PAK21</th><td>${senaraiCetak(r.pak21)}</td></tr>
      <tr><th>Pentaksiran</th><td>${senaraiCetak(r.pentaksiran)}</td><th>TP</th><td>${r.tp_sasaran?.length ? r.tp_sasaran.map((t) => "TP" + t).join(", ") : "-"}</td></tr>
      <tr><th>Refleksi</th><td colspan="3">${r.tidak_dilaksanakan ? `<b>PdP tidak dilaksanakan:</b> ${esc(r.sebab_tidak || "")}` :
        `${r.murid_capai != null ? `${r.murid_capai}/${r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))} murid mencapai objektif. ` : ""}${nl(r.refleksi || "")}`}
        ${r.tindakan_susulan ? `<br><b>Tindakan susulan:</b> ${nl(r.tindakan_susulan)}` : ""}</td></tr>
      ${r.ulasan_penyemak ? `<tr><th>Ulasan penyemak</th><td colspan="3">${nl(r.ulasan_penyemak)}</td></tr>` : ""}
    </table>
    <div class="tandatangan"><div>Disediakan oleh:<br><br>……………………………<br>${esc(S.profil.nama)}<br>${esc(S.profil.jawatan || "")}</div>
      <div>Disemak oleh:<br>${r.status === "disahkan" ? `<b>✔ DISAHKAN ${r.disemak_pada ? new Date(r.disemak_pada).toLocaleDateString("ms-MY") : ""}</b><br>` : "<br>"}……………………………<br>${esc(sek?.nama_gb || "Guru Besar / Pengetua / PK")}</div></div>
    <div class="kaki">Dijana oleh Vyrvo RPH</div>
  </div>`).join("");
  setTimeout(() => window.print(), 50);
}

/* ---------- RPT ---------- */
LALUAN.rpt = async () => {
  const pasangan = [...new Map(S.jadual.map((j) => [j.kelas + "|" + j.subjek_nama, j])).values()];
  const p = param();
  const pilih = pasangan.find((j) => j.kelas + "|" + j.subjek_nama === p.k) || pasangan[0];
  if (!pilih) { app().innerHTML = `<h1>RPT</h1><div class="kad">Masukkan <a href="#jadual">jadual waktu</a> dahulu — RPT disediakan bagi setiap kelas & subjek.</div>`; return; }
  const jm = jumlahMinggu();
  const [rpt, d] = await Promise.all([
    sb.from("rpt").select("*").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("kelas", pilih.kelas).eq("subjek_nama", pilih.subjek_nama).order("minggu"),
    dskp(pilih.subjek_id),
  ]);
  const baris = semak(rpt); const sk = d;
  app().innerHTML = `${bannerLangganan()}<h1>Rancangan Pengajaran Tahunan ${TAHUN}</h1>
  <div class="tab">${pasangan.map((j) => `<button class="${j === pilih ? "aktif" : ""}" data-k="${esc(j.kelas + "|" + j.subjek_nama)}">${esc(j.kelas)} · ${esc(j.subjek_nama)}</button>`).join("")}</div>
  <div class="baris" style="margin-bottom:12px"><button class="btn ai" id="bAIrpt">✨ Agih SK ke ${jm} minggu dengan AI</button>
  <span class="kecil">${sk.length ? `${sk.length} SK dari DSKP` : "DSKP belum dimuatkan untuk subjek ini — AI akan cadang tajuk"}</span></div>
  <div class="kad" style="overflow:auto"><table class="jadual-minggu"><tr><th style="width:90px">Minggu</th><th>Tema / Tajuk</th><th>SK</th><th>Catatan</th></tr>
  ${Array.from({ length: jm }, (_, i) => {
    const m = i + 1, b = baris.find((x) => x.minggu === m) || {}, t = tarikhMinggu(m);
    const cuti = [0, 1, 2, 3, 4, 5, 6].map((h) => cutiPada(tarikhHari(m, h))).find(Boolean);
    return `<tr data-m="${m}"><td><b>M${m}</b><br><span class="kecil">${t.split("-").reverse().slice(0, 2).join("/")}</span>${cuti ? `<br><span class="kecil">🌴 ${esc(cuti.nama)}</span>` : ""}</td>
      <td><input data-f="tema" value="${esc(b.tema)}" placeholder="Tema"><input data-f="tajuk" value="${esc(b.tajuk)}" placeholder="Tajuk" style="margin-top:4px"></td>
      <td><select data-f="sk" multiple size="2">${sk.map((k) => `<option value="${k.id}" ${(b.sk_ids || []).includes(k.id) ? "selected" : ""}>${esc(k.kod)} ${esc(k.huraian.slice(0, 60))}</option>`).join("")}</select></td>
      <td><input data-f="catatan" value="${esc(b.catatan)}"></td></tr>`;
  }).join("")}</table></div>
  <div class="melekat"><button class="btn" id="bSimpanRpt">💾 Simpan RPT</button></div>`;
  $$(".tab button").forEach((b) => (b.onclick = () => (location.hash = `#rpt?k=${encodeURIComponent(b.dataset.k)}`)));
  $("#bSimpanRpt").onclick = (e) => cuba(async () => {
    const data = $$("tr[data-m]").map((tr) => {
      const skIds = $$("[data-f=sk] option:checked", tr).map((o) => o.value);
      return { tahun: TAHUN, kelas: pilih.kelas, subjek_nama: pilih.subjek_nama, subjek_id: pilih.subjek_id, minggu: +tr.dataset.m,
        tema: $("[data-f=tema]", tr).value, tajuk: $("[data-f=tajuk]", tr).value, catatan: $("[data-f=catatan]", tr).value,
        sk_ids: skIds, sp_ids: sk.filter((k) => skIds.includes(k.id)).flatMap((k) => k.dskp_sp.map((p) => p.id)) };
    }).filter((x) => x.tema || x.tajuk || x.sk_ids.length || x.catatan);
    semak(await sb.from("rpt").upsert(data, { onConflict: "user_id,tahun,kelas,subjek_nama,minggu" }));
    toast(`RPT disimpan (${data.length} minggu)`);
  }, e.target);
  $("#bAIrpt").onclick = (e) => cuba(async () => {
    if (baris.length && !confirm("Ganti isi RPT sedia ada dengan cadangan AI?")) return;
    const s = S.subjek.find((x) => x.id === pilih.subjek_id);
    const { data, error } = await sb.functions.invoke("ai-jana", { body: { mod: "rpt", subjek: s?.nama || pilih.subjek_nama, tahap: s?.tahap, kelas: pilih.kelas,
      bilangan_minggu: jm, senarai_sk: sk.map((k) => `${k.kod}: ${k.huraian}${k.tema ? " (" + k.tema + ")" : ""}`).join("\n") } });
    if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
    (data.hasil?.minggu || []).forEach((w) => {
      const tr = $(`tr[data-m="${w.minggu}"]`); if (!tr) return;
      $("[data-f=tema]", tr).value = w.tema || ""; $("[data-f=tajuk]", tr).value = w.tajuk || ""; $("[data-f=catatan]", tr).value = w.catatan || "";
      $$("[data-f=sk] option", tr).forEach((o) => (o.selected = (w.sk_kod || []).some((kod) => o.textContent.startsWith(kod + " "))));
    });
    toast("Cadangan AI dimasukkan — semak & tekan Simpan");
  }, e.target);
};

/* ---------- Semakan (GB/PK) ---------- */
LALUAN.semakan = async () => {
  const p = param(), st = p.s || "dihantar";
  const rph = semak(await sb.from("rph").select("id,tarikh,kelas,subjek_nama,tajuk,status,user_id,dihantar_pada").neq("user_id", S.user.id)
    .eq("status", st).order("tarikh", { ascending: false }).limit(200));
  const guru = semak(await sb.from("profil").select("id,nama").eq("sekolah_id", S.profil.sekolah_id));
  const nama = (id) => guru.find((g) => g.id === id)?.nama || "-";
  app().innerHTML = `<h1>Semakan RPH</h1>
  <div class="tab">${["dihantar", "pindaan", "disahkan"].map((s) => `<button class="${s === st ? "aktif" : ""}" data-s="${s}">${STATUS_LABEL[s]}</button>`).join("")}</div>
  ${st === "dihantar" && rph.length ? `<p><button class="btn hijau" id="bSahSemua">✔ Sahkan semua (${rph.length})</button></p>` : ""}
  <div class="kad"><ul class="senarai">${rph.map((r) => `<li><div><b>${esc(nama(r.user_id))}</b> · ${esc(r.kelas)} · ${esc(r.subjek_nama)}<br>
    <span class="kecil">${tarikhBM(r.tarikh)} · ${esc(r.tajuk || "")}</span></div>
    <div class="baris"><a class="btn kecil garis" href="#semak?id=${r.id}">Buka</a></div></li>`).join("") || `<li class="kecil">Tiada RPH.</li>`}</ul></div>`;
  $$(".tab button").forEach((b) => (b.onclick = () => (location.hash = `#semakan?s=${b.dataset.s}`)));
  $("#bSahSemua") && ($("#bSahSemua").onclick = (e) => cuba(async () => {
    if (!confirm(`Sahkan ${rph.length} RPH?`)) return;
    semak(await sb.from("rph").update({ status: "disahkan" }).in("id", rph.map((r) => r.id))); toast("Disahkan"); LALUAN.semakan();
  }, e.target));
};
LALUAN.semak = async () => {
  const r = semak(await sb.from("rph").select("*").eq("id", param().id).single());
  const g = semak(await sb.from("profil").select("nama,jawatan").eq("id", r.user_id).single());
  app().innerHTML = `<div class="baris ruang"><h1>${esc(g.nama)} <span class="lencana ${r.status}">${STATUS_LABEL[r.status]}</span></h1><a class="btn garis kecil" href="#semakan">← Senarai</a></div>
  <div class="kad"><p><b>${tarikhBM(r.tarikh)}</b> · ${masa(r.masa_mula)}–${masa(r.masa_tamat)} · ${esc(r.kelas)} · ${esc(r.subjek_nama)}</p>
  <p><b>Tajuk:</b> ${esc(r.tajuk || "-")}</p><p><b>SK:</b><br>${nl(r.sk_teks || "-")}</p><p><b>SP:</b><br>${nl(r.sp_teks || "-")}</p>
  <p><b>Objektif:</b><br>${nl(r.objektif || "-")}</p><p><b>Kriteria kejayaan:</b><br>${nl(r.kriteria_kejayaan || "-")}</p>
  <p><b>Set induksi:</b><br>${nl(r.set_induksi || "-")}</p>${(r.aktiviti || []).map((a) => `<p><b>${esc(a.langkah)}:</b><br>${nl(a.isi)}</p>`).join("")}
  <p><b>Penutup:</b><br>${nl(r.penutup || "-")}</p><p><b>Refleksi:</b><br>${nl(r.refleksi || "-")}</p></div>
  <div class="kad"><label>Ulasan kepada guru</label><textarea id="ulasan">${esc(r.ulasan_penyemak)}</textarea>
  <div class="baris" style="margin-top:10px"><button class="btn hijau" data-st="disahkan">✔ Sahkan</button><button class="btn merah" data-st="pindaan">Minta pindaan</button>
  <button class="btn garis" id="bCetakS">🖨️ Cetak</button></div></div>`;
  $$("[data-st]").forEach((b) => (b.onclick = () => cuba(async () => {
    semak(await sb.from("rph").update({ status: b.dataset.st, ulasan_penyemak: $("#ulasan").value || null }).eq("id", r.id));
    toast(b.dataset.st === "disahkan" ? "RPH disahkan" : "Dihantar semula untuk pindaan"); location.hash = "#semakan";
  }, b)));
  $("#bCetakS").onclick = () => { const simpan = S.profil; S.profil = { ...simpan, ...g }; cetak([r]); S.profil = simpan; };
};

/* ---------- Sekolah (admin sekolah) ---------- */
LALUAN.sekolah = async () => {
  const sek = S.sekolah;
  const [guru, lesen, cuti] = await Promise.all([
    sb.from("profil").select("id,nama,email,peranan,jawatan").eq("sekolah_id", sek.id).order("nama"),
    sb.from("langganan").select("*").eq("sekolah_id", sek.id).order("tamat", { ascending: false }).limit(1),
    sb.from("cuti").select("*").eq("sekolah_id", sek.id).order("dari"),
  ]).then((x) => x.map(semak));
  const l = lesen[0];
  app().innerHTML = `<h1>${esc(sek.nama)}</h1>
  <div class="grid g2">
    <div class="kad"><h2>Jemput guru</h2><p>Kod jemputan: <span class="statistik" style="letter-spacing:.1em">${esc(sek.kod_jemputan)}</span></p>
      <p class="kecil">Kongsi kod ini atau pautan: <br><code>${esc(location.origin + location.pathname)}</code></p>
      <button class="btn garis kecil" id="bKongsi">Salin mesej jemputan</button></div>
    <div class="kad"><h2>Lesen sekolah</h2>${l && l.tamat >= iso(new Date()) ? `<p class="berjaya">Aktif hingga <b>${l.tamat}</b> · ${l.kuota_guru} guru (${guru.length} digunakan)</p>` : `<p class="kecil">Tiada lesen sekolah aktif. Setiap guru boleh langgan sendiri RM25, atau beli lesen sekolah (RM20/guru, min. 10 guru).</p>`}
      <label>Bilangan guru</label><input id="kuota" type="number" min="10" value="${Math.max(10, guru.length)}">
      <p><button class="btn" id="bLesen">Beli lesen sekolah</button> <span class="kecil" id="jumlahLesen"></span></p></div>
  </div>
  <div class="kad"><h2>Maklumat cetakan</h2><div class="grid g3">
    <div><label>Nama Guru Besar / Pengetua</label><input id="sGb" value="${esc(sek.nama_gb)}"></div>
    <div><label>URL logo sekolah (PNG)</label><input id="sLogo" value="${esc(sek.logo_url)}"></div>
    <div><label>Kumpulan takwim</label><select id="sKump"><option ${sek.kumpulan === "A" ? "selected" : ""}>A</option><option ${sek.kumpulan === "B" ? "selected" : ""}>B</option></select></div></div>
    <p><button class="btn garis" id="bSimpanSek">Simpan</button></p></div>
  <div class="kad"><h2>Guru (${guru.length})</h2><ul class="senarai">${guru.map((g) => `<li><div><b>${esc(g.nama)}</b><br><span class="kecil">${esc(g.email || "")}</span></div>
    <div class="baris"><select data-peranan="${g.id}" ${g.id === S.user.id ? "disabled" : ""}>${["guru", "penyemak", "admin_sekolah"].map((p) => `<option value="${p}" ${g.peranan === p ? "selected" : ""}>${p === "admin_sekolah" ? "Admin" : p === "penyemak" ? "Penyemak (GB/PK)" : "Guru"}</option>`).join("")}</select>
    ${g.id !== S.user.id ? `<button class="btn kecil merah" data-keluar="${g.id}">Keluarkan</button>` : ""}</div></li>`).join("")}</ul></div>
  <div class="kad"><h2>Cuti / program sekolah</h2><p class="kecil">Hari ini tidak dijana RPH (cth. Hari Sukan, cuti peristiwa).</p>
    <div class="grid g3"><input id="cNama" placeholder="Nama"><input id="cDari" type="date"><input id="cHingga" type="date"></div>
    <p><button class="btn garis kecil" id="bCuti">Tambah</button></p>
    <ul class="senarai">${cuti.map((c) => `<li>${esc(c.nama)} · ${c.dari} → ${c.hingga} <button class="btn kecil merah" data-cuti="${c.id}">✕</button></li>`).join("")}</ul></div>`;
  const kira = () => ($("#jumlahLesen").textContent = `= RM${Math.max(10, +$("#kuota").value || 0) * 20}`); kira(); $("#kuota").oninput = kira;
  $("#bKongsi").onclick = () => { navigator.clipboard.writeText(`Assalamualaikum. Jom guna Vyrvo RPH untuk eRPH sesi ${TAHUN}.\n1. Buka ${location.origin + location.pathname}\n2. Daftar akaun\n3. Pilih "Sertai sekolah" dan masukkan kod: ${sek.kod_jemputan}`); toast("Mesej disalin"); };
  $("#bLesen").onclick = (e) => bayar("sekolah", +$("#kuota").value, e.target);
  $("#bSimpanSek").onclick = (e) => cuba(async () => {
    S.sekolah = semak(await sb.from("sekolah").update({ nama_gb: $("#sGb").value, logo_url: $("#sLogo").value || null, kumpulan: $("#sKump").value }).eq("id", sek.id).select().single()); toast("Disimpan");
  }, e.target);
  $$("[data-peranan]").forEach((s) => (s.onchange = () => cuba(async () => { semak(await sb.rpc("tetap_peranan", { p_guru: s.dataset.peranan, p_peranan: s.value })); toast("Peranan dikemas kini"); })));
  $$("[data-keluar]").forEach((b) => (b.onclick = () => cuba(async () => { if (!confirm("Keluarkan guru ini daripada sekolah?")) return; semak(await sb.rpc("keluarkan_guru", { p_guru: b.dataset.keluar })); LALUAN.sekolah(); })));
  $("#bCuti").onclick = (e) => cuba(async () => {
    if (!$("#cNama").value || !$("#cDari").value) throw new Error("Isi nama & tarikh");
    semak(await sb.from("cuti").insert({ tahun: TAHUN, sekolah_id: sek.id, nama: $("#cNama").value, dari: $("#cDari").value, hingga: $("#cHingga").value || $("#cDari").value }));
    S.cuti = semak(await sb.from("cuti").select("*").eq("tahun", TAHUN)); LALUAN.sekolah();
  }, e.target);
  $$("[data-cuti]").forEach((b) => (b.onclick = () => cuba(async () => { semak(await sb.from("cuti").delete().eq("id", b.dataset.cuti)); S.cuti = S.cuti.filter((c) => c.id !== b.dataset.cuti); LALUAN.sekolah(); })));
};

/* ---------- Akaun & langganan ---------- */
async function bayar(jenis, kuota, btn) {
  return cuba(async () => {
    const { data, error } = await sb.functions.invoke("toyyibpay-cipta", { body: { jenis, kuota, telefon: S.profil.telefon } });
    if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
    if (data?.ralat) throw new Error(data.ralat);
    location.href = data.url;
  }, btn);
}
LALUAN.akaun = async () => {
  S.status = semak(await sb.rpc("status_akaun"));
  const st = S.status, p = S.profil;
  const bayaran = semak(await sb.from("bayaran").select("*").eq("user_id", S.user.id).order("created_at", { ascending: false }).limit(10));
  app().innerHTML = `<h1>Akaun saya</h1>
  ${param().bayar === "selesai" ? `<div class="berjaya">Terima kasih! Jika bayaran berjaya, langganan akan aktif dalam beberapa saat. Muat semula halaman jika belum.</div>` : ""}
  <div class="grid g2">
    <div class="kad"><h2>Langganan</h2>
      <p>Status: ${st.aktif ? `<span class="lencana disahkan">Aktif</span>` : `<span class="lencana pindaan">Tidak aktif</span>`}</p>
      <p class="kecil">${st.langganan_tamat ? `Langganan sah hingga <b>${st.langganan_tamat}</b>` : `Percubaan percuma hingga <b>${new Date(st.percubaan_tamat).toLocaleDateString("ms-MY")}</b>`}</p>
      <div class="hero" style="margin:10px 0"><div class="harga">RM25</div><div>setahun · RPH tanpa had · AI pembantu · cetak PDF · semakan GB/PK</div></div>
      <label>No. telefon (untuk resit)</label><input id="tel" value="${esc(p.telefon)}">
      <p><button class="btn hijau" id="bLanggan">Bayar RM25 (FPX / Kad)</button></p>
      <p class="kecil">Langganan dilanjutkan 12 bulan dari tarikh tamat semasa.</p></div>
    <div class="kad"><h2>Profil</h2>
      <label>Nama</label><input id="pNama" value="${esc(p.nama)}"><label>Jawatan</label><input id="pJaw" value="${esc(p.jawatan)}">
      ${!S.sekolah ? `<label>Nama sekolah (untuk cetakan)</label><input id="pSek" value="${esc(p.tetapan?.nama_sekolah)}">
        <label>Sertai sekolah (kod jemputan)</label><div class="baris"><input id="pKod" style="flex:1"><button class="btn garis kecil" id="bSertai2">Sertai</button></div>` :
        `<p class="kecil">Sekolah: <b>${esc(S.sekolah.nama)}</b> · Peranan: ${esc(p.peranan)}</p>`}
      <p><button class="btn garis" id="bSimpanP">Simpan profil</button> <button class="btn merah" id="bKeluar">Log keluar</button></p></div>
  </div>
  <div class="kad"><h2>Sejarah bayaran</h2><ul class="senarai">${bayaran.map((b) => `<li><span>${new Date(b.created_at).toLocaleDateString("ms-MY")} · ${b.jenis} · RM${(b.jumlah_sen / 100).toFixed(2)}</span><span class="lencana ${b.status === "berjaya" ? "disahkan" : b.status === "gagal" ? "pindaan" : "dihantar"}">${b.status}</span></li>`).join("") || `<li class="kecil">Tiada.</li>`}</ul></div>`;
  $("#bLanggan").onclick = (e) => cuba(async () => {
    if ($("#tel").value) { semak(await sb.from("profil").update({ telefon: $("#tel").value }).eq("id", p.id)); S.profil.telefon = $("#tel").value; }
    await bayar("individu", 1, e.target);
  }, e.target);
  $("#bSimpanP").onclick = (e) => cuba(async () => {
    const t = { ...p.tetapan }; if ($("#pSek")) t.nama_sekolah = $("#pSek").value;
    S.profil = semak(await sb.from("profil").update({ nama: $("#pNama").value, jawatan: $("#pJaw").value, tetapan: t }).eq("id", p.id).select().single()); toast("Profil disimpan");
  }, e.target);
  $("#bSertai2") && ($("#bSertai2").onclick = (e) => cuba(async () => { semak(await sb.rpc("sertai_sekolah", { p_kod: $("#pKod").value })); S.profil = null; location.hash = "#utama"; laluan(); }, e.target));
  $("#bKeluar").onclick = async () => { await sb.auth.signOut(); };
};

/* ---------- Admin Vyrvo (superadmin): import DSKP & cuti ---------- */
function parseCSV(teks) {
  const baris = []; let r = [], f = "", q = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (q) { if (c === '"' && teks[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { r.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && teks[i + 1] === "\n") i++; r.push(f); baris.push(r); r = []; f = ""; }
    else f += c;
  }
  if (f || r.length) { r.push(f); baris.push(r); }
  return baris.filter((x) => x.some((v) => v.trim()));
}
LALUAN.admin = async () => {
  if (!S.profil.is_superadmin) { location.hash = "#utama"; return; }
  const [sk, cuti] = await Promise.all([sb.from("dskp_sk").select("subjek_id"), sb.from("cuti").select("*").is("sekolah_id", null).eq("tahun", TAHUN).order("dari")]).then((x) => x.map(semak));
  const bil = {}; sk.forEach((k) => (bil[k.subjek_id] = (bil[k.subjek_id] || 0) + 1));
  app().innerHTML = `<h1>DSKP & Cuti</h1>
  <div class="kad"><h2>Import DSKP (CSV)</h2>
  <p class="kecil">Lajur: <code>kurikulum,tahap,subjek,tema,unit,sk_kod,sk,sp_kod,sp</code> — satu baris bagi setiap SP. Contoh: <code>KSSR,Tahun 2,Matematik,Nombor dan Operasi,Nombor hingga 1000,1.1,Nilai nombor,1.1.1,Menamakan nombor hingga 1000</code>. Subjek baharu dicipta automatik. Import semula subjek yang sama akan <b>menggantikan</b> SK/SP subjek itu.</p>
  <input type="file" id="fail" accept=".csv,text/csv"><p><button class="btn" id="bImport">Import</button> <span class="kecil" id="impInfo"></span></p></div>
  <div class="kad"><h2>Status DSKP (${Object.keys(bil).length}/${S.subjek.length} subjek ada SK)</h2>
  <div style="max-height:260px;overflow:auto"><ul class="senarai">${S.subjek.map((s) => `<li><span>${s.kurikulum} · ${esc(s.tahap)} · ${esc(s.nama)}</span><span class="lencana ${bil[s.id] ? "disahkan" : ""}">${bil[s.id] || 0} SK</span></li>`).join("")}</ul></div></div>
  <div class="kad"><h2>Cuti kebangsaan / penggal ${TAHUN}</h2>
    <div class="grid g3"><input id="aNama" placeholder="Nama cuti"><input id="aDari" type="date"><input id="aHingga" type="date">
    <select id="aKump"><option value="">Semua kumpulan</option><option>A</option><option>B</option></select>
    <select id="aNeg"><option value="">Semua negeri</option>${NEGERI.map((n) => `<option>${n}</option>`).join("")}</select></div>
    <p><button class="btn garis" id="bCutiA">Tambah cuti</button></p>
    <ul class="senarai">${cuti.map((c) => `<li>${esc(c.nama)} · ${c.dari} → ${c.hingga} · ${c.kumpulan || "Semua"} ${c.negeri ? "· " + esc(c.negeri) : ""}<button class="btn kecil merah" data-cuti="${c.id}">✕</button></li>`).join("")}</ul></div>`;
  $("#bImport").onclick = (e) => cuba(async () => {
    const fail = $("#fail").files[0]; if (!fail) throw new Error("Pilih fail CSV");
    const b = parseCSV(await fail.text()); if (/kurikulum/i.test(b[0][0])) b.shift();
    const kump = {};
    b.forEach(([kur, tahap, subjek, tema, unit, skKod, skTeks, spKod, spTeks]) => {
      const k = `${kur.trim()}|${tahap.trim()}|${subjek.trim()}`; (kump[k] ||= []).push({ tema, unit, skKod, skTeks, spKod, spTeks });
    });
    let nSk = 0, nSp = 0;
    for (const [k, rows] of Object.entries(kump)) {
      const [kurikulum, tahap, nama] = k.split("|");
      $("#impInfo").textContent = `Mengimport ${nama} ${tahap}…`;
      const s = semak(await sb.from("dskp_subjek").upsert({ kurikulum, tahap, nama }, { onConflict: "kurikulum,tahap,nama" }).select().single());
      semak(await sb.from("dskp_sk").delete().eq("subjek_id", s.id));
      const skMap = new Map(); rows.forEach((r) => { const kk = r.skKod.trim(); if (!skMap.has(kk)) skMap.set(kk, r); });
      const skRows = semak(await sb.from("dskp_sk").insert([...skMap.values()].map((r, i) => ({ subjek_id: s.id, kod: r.skKod.trim(), huraian: r.skTeks.trim(), tema: r.tema?.trim() || null, unit: r.unit?.trim() || null, susunan: i }))).select("id,kod"));
      const idSk = Object.fromEntries(skRows.map((x) => [x.kod, x.id]));
      const sp = rows.filter((r) => r.spKod?.trim()).map((r, i) => ({ sk_id: idSk[r.skKod.trim()], kod: r.spKod.trim(), huraian: r.spTeks.trim(), susunan: i }));
      for (let i = 0; i < sp.length; i += 500) semak(await sb.from("dskp_sp").insert(sp.slice(i, i + 500)));
      nSk += skRows.length; nSp += sp.length; delete cacheDskp[s.id];
    }
    S.subjek = semak(await sb.from("dskp_subjek").select("*").order("kurikulum").order("tahap").order("nama"));
    toast(`Import siap: ${nSk} SK, ${nSp} SP`); LALUAN.admin();
  }, e.target);
  $("#bCutiA").onclick = (e) => cuba(async () => {
    semak(await sb.from("cuti").insert({ tahun: TAHUN, nama: $("#aNama").value, dari: $("#aDari").value, hingga: $("#aHingga").value || $("#aDari").value, kumpulan: $("#aKump").value || null, negeri: $("#aNeg").value || null }));
    S.cuti = semak(await sb.from("cuti").select("*").eq("tahun", TAHUN)); LALUAN.admin();
  }, e.target);
  $$("[data-cuti]").forEach((b) => (b.onclick = () => cuba(async () => { semak(await sb.from("cuti").delete().eq("id", b.dataset.cuti)); LALUAN.admin(); })));
};

/* ---------- Mula ---------- */
// Kembali dari ToyyibPay (status_id & billcode ditambah pada URL)
if (/[?&](status_id|billcode)=/.test(location.search)) {
  history.replaceState(null, "", location.pathname + "#akaun?bayar=selesai");
}
let sudahMula = false;
sb.auth.onAuthStateChange((ev, sesi) => {
  const baru = sesi?.user || null;
  if (!sudahMula || baru?.id !== S.user?.id) {
    sudahMula = true; S.user = baru; S.profil = null;
    setTimeout(laluan, 0); // elak panggilan Supabase di dalam callback auth
  }
  if (ev === "PASSWORD_RECOVERY") {
    const pw = prompt("Masukkan kata laluan baharu (min 6 aksara):");
    if (pw) cuba(async () => { semak(await sb.auth.updateUser({ password: pw })); toast("Kata laluan dikemas kini"); });
  }
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
