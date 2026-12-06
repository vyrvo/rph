/* Vyrvo RPH — Panel Superadmin (superadmin.html)
 * Halaman berasingan untuk pemilik Vyrvo: pelanggan, sekolah, bayaran, DSKP & cuti.
 * Semua data diambil melalui RPC admin_* yang menyemak is_superadmin di pelayan.
 */
"use strict";
const SB_URL = "https://mdjyyleeuktrmbzfctuy.supabase.co";
const SB_KEY = "sb_publishable_8WB7UQfFf6tNprYqvGx5eg_aoEHO_8S";
const sb = supabase.createClient(SB_URL, SB_KEY);
const TAHUN = 2027;
const NEGERI = ["Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang",
  "Sabah", "Sarawak", "Selangor", "Terengganu", "WP Kuala Lumpur", "WP Labuan", "WP Putrajaya"];
const PERANAN_LABEL = { guru: "Guru", penyemak: "Penyemak (GB/PK)", admin_sekolah: "Admin sekolah" };
const S = { user: null, profil: null, subjek: [] };

/* ---------- Utiliti ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
const param = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));
const RM = (sen) => "RM" + (Number(sen || 0) / 100).toLocaleString("ms-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tkh = (d) => (d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" }) : "-");
function statusPelanggan(g) {
  const hariIni = iso(new Date());
  const tamat = [g.tamat_individu, g.tamat_sekolah].filter(Boolean).sort().pop();
  if (g.is_superadmin) return { k: "berbayar", label: "Superadmin", cls: "disahkan" };
  if (tamat && tamat >= hariIni) return { k: "berbayar", label: `Berbayar · ${tkh(tamat)}`, cls: "disahkan" };
  if (new Date(g.percubaan_tamat) > new Date()) return { k: "percubaan", label: `Percubaan · ${tkh(g.percubaan_tamat)}`, cls: "dihantar" };
  return { k: "tamat", label: tamat ? `Tamat · ${tkh(tamat)}` : "Percubaan tamat", cls: "pindaan" };
}
function muatTurunCSV(nama, baris) {
  const teks = baris.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + teks], { type: "text/csv;charset=utf-8" }));
  a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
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

/* ---------- Ikon ---------- */
const IKON = {
  ringkasan: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  guru: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  sekolah: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/><path d="M12 10v.01"/>',
  bayaran: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M7 15h3"/>',
  dskp: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 8h8M8 12h5"/>',
  cuti: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/>',
  apl: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
  keluar: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  lipat: '<path d="M15 6l-6 6 6 6"/>',
  tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const ikon = (k, sz = 20) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[k]}</svg>`;
try { if (localStorage.getItem("vyrvo-sa-kecil") === "1") document.body.classList.add("sisi-kecil"); } catch { /* */ }

/* ---------- Sidebar ---------- */
const MENU = [["ringkasan", "Ringkasan"], ["guru", "Guru"], ["sekolah", "Sekolah"], ["bayaran", "Bayaran"]];
const MENU2 = [["dskp", "DSKP"], ["cuti", "Cuti & Takwim"]];
function binaNav() {
  const h = location.hash.slice(1).split("?")[0] || "ringkasan", p = S.profil;
  const item = ([k, l]) => `<a href="#${k}" class="sisi-item ${h === k ? "aktif" : ""}" title="${l}">${ikon(k)}<span>${l}</span>${k === "bayaran" && S.menunggu ? `<b class="sisi-bil">${S.menunggu}</b>` : ""}</a>`;
  const awalan = (p.nama || "?").trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
  $("#sisi").innerHTML = `
    <div class="sisi-kepala">
      <a href="#ringkasan" class="sisi-logo"><img src="icon.svg" alt=""><span>vyrvo</span><em class="em-sa">ADMIN</em></a>
      <button class="sisi-lipat" id="bLipat" title="Kecilkan / besarkan menu">${ikon("lipat", 18)}</button>
      <button class="sisi-tutup" id="bTutup" aria-label="Tutup menu">${ikon("tutup", 20)}</button>
    </div>
    <nav class="sisi-nav">
      <div class="sisi-label">Perniagaan</div>${MENU.map(item).join("")}
      <div class="sisi-label">Kandungan</div>${MENU2.map(item).join("")}
      <div class="sisi-label">Pautan</div>
      <a href="./" class="sisi-item" title="Buka aplikasi guru">${ikon("apl")}<span>Aplikasi guru</span></a>
    </nav>
    <div class="sisi-kaki">
      <div class="sisi-pengguna"><span class="avatar">${esc(awalan)}</span>
        <div><b>${esc(p.nama)}</b><small>${esc(p.email || "")}</small><small class="sisi-status"><span class="titik hijau"></span>Superadmin</small></div></div>
      <button class="sisi-item keluar" id="bKeluar" title="Log keluar">${ikon("keluar")}<span>Log keluar</span></button>
    </div>`;
  $("#sisi").hidden = false; $("#bar").hidden = false; document.body.classList.add("ada-sisi");
  $("#bLipat").onclick = () => { const k = document.body.classList.toggle("sisi-kecil"); try { localStorage.setItem("vyrvo-sa-kecil", k ? "1" : "0"); } catch { /* */ } };
  $("#bTutup").onclick = () => document.body.classList.remove("sisi-buka");
  $("#bKeluar").onclick = async () => { if (confirm("Log keluar?")) await sb.auth.signOut(); };
}
$("#btnMenu").onclick = () => document.body.classList.add("sisi-buka");
$("#lapik").onclick = () => document.body.classList.remove("sisi-buka");
function sembunyiSisi() { document.body.classList.remove("ada-sisi", "sisi-buka"); $("#sisi").hidden = true; $("#bar").hidden = true; }

/* ---------- Log masuk ---------- */
const LOGO_G = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
function halamanMasuk(ditolak) {
  sembunyiSisi();
  app().innerHTML = `<div class="sa-masuk"><div class="masuk-kad">
    <img src="icon.svg" alt="" class="masuk-ikon"><h2>Panel Superadmin</h2>
    ${ditolak ? `<div class="amaran" style="text-align:left">Akaun <b>${esc(ditolak)}</b> bukan superadmin. Log keluar dan masuk semula dengan akaun pemilik.</div>
      <button class="btn penuh" id="bKeluarT">Log keluar</button>` :
      `<p class="kecil">Khas untuk pemilik Vyrvo RPH.</p>
      <button class="btn-google" id="bGoogle">${LOGO_G}<span>Log masuk dengan Google</span></button>`}
    <p class="kecil masuk-terma"><a href="./">← Kembali ke aplikasi guru</a></p></div></div>`;
  $("#bGoogle") && ($("#bGoogle").onclick = (e) => cuba(async () => {
    semak(await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } }));
  }, e.currentTarget));
  $("#bKeluarT") && ($("#bKeluarT").onclick = () => sb.auth.signOut());
}

/* ---------- Laluan ---------- */
const LALUAN = {};
async function laluan() {
  document.body.classList.remove("sisi-buka");
  if (!S.user) return halamanMasuk();
  if (!S.profil) {
    const p = await cuba(async () => semak(await sb.from("profil").select("*").eq("id", S.user.id).single()));
    if (!p) return;
    S.profil = p;
  }
  if (!S.profil.is_superadmin) return halamanMasuk(S.profil.email || S.user.email);
  binaNav();
  const h = location.hash.slice(1).split("?")[0] || "ringkasan";
  app().innerHTML = `<div class="muat">Memuatkan…</div>`;
  await cuba(LALUAN[h] || LALUAN.ringkasan);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", laluan);
const ke = (laluanNama, ubah = {}) => {
  const n = { ...param(), ...ubah }; Object.keys(n).forEach((k) => (n[k] === "" || n[k] == null) && delete n[k]);
  const q = new URLSearchParams(n).toString(); location.hash = `#${laluanNama}${q ? "?" + q : ""}`;
};
const kad = (label, nilai, nota = "", warna = "") => `<div class="kad stat"><div class="kecil">${label}</div><div class="statistik" ${warna ? `style="color:${warna}"` : ""}>${nilai}</div><div class="kecil">${nota}</div></div>`;

/* ---------- Tambah pelanggan ---------- */
const URL_APL = new URL("./", location.href).href;
function salinJemputan(email) {
  const m = `Assalamualaikum. Akaun Vyrvo RPH anda sudah disediakan.\n1. Buka ${URL_APL}\n2. Tekan "Teruskan dengan Google" dan pilih ${email}\n(atau daftar dengan e-mel yang sama)\nLangganan anda akan aktif secara automatik.`;
  navigator.clipboard?.writeText(m).then(() => toast("Mesej jemputan disalin"), () => prompt("Salin mesej ini:", m));
}
function bukaTambahPelanggan() {
  let d = $("#dTambah");
  if (!d) { d = document.createElement("dialog"); d.id = "dTambah"; d.className = "dialog"; document.body.append(d); }
  d.innerHTML = `<form method="dialog" id="fTambah">
    <div class="baris ruang"><h2>Tambah pelanggan</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
    <p class="kecil">Jika e-mel sudah berdaftar, langganan terus aktif. Jika belum, ia aktif automatik sebaik guru log masuk kali pertama.</p>
    <label>E-mel guru (Gmail / DELIMa)</label><input name="email" type="email" required placeholder="cth. cikgu@moe-dl.edu.my" autocomplete="off">
    <div class="grid g2"><div><label>Nama penuh</label><input name="nama" placeholder="Pilihan"></div>
      <div><label>No. telefon</label><input name="telefon" placeholder="Pilihan"></div></div>
    <div class="grid g2"><div><label>Langganan</label><select name="bulan">
      <option value="12" selected>12 bulan (RM25)</option><option value="24">24 bulan</option><option value="6">6 bulan</option>
      <option value="3">3 bulan</option><option value="1">1 bulan</option><option value="0">Tiada (percubaan 14 hari sahaja)</option></select></div>
      <div><label>Catatan</label><input name="catatan" placeholder="cth. bayar tunai / pindahan bank"></div></div>
    <div class="baris" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn" id="bTambahP">Tambah</button></div>
  </form>`;
  $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
  $("#fTambah", d).onsubmit = (e) => {
    e.preventDefault(); const f = e.target;
    cuba(async () => {
      const r = semak(await sb.rpc("admin_tambah_pelanggan", { p_email: f.email.value, p_nama: f.nama.value || null,
        p_telefon: f.telefon.value || null, p_bulan: +f.bulan.value, p_catatan: f.catatan.value || null }));
      d.close();
      if (r.status === "wujud") toast(r.tamat ? `Akaun sedia ada · langganan aktif hingga ${tkh(r.tamat)}` : "Akaun sedia ada dikemas kini");
      else { toast("Ditambah · menunggu guru log masuk"); salinJemputan(f.email.value.trim().toLowerCase()); }
      if (location.hash.startsWith("#guru")) LALUAN.guru(); else location.hash = "#guru";
    }, $("#bTambahP", d));
  };
  d.showModal(); $("[name=email]", d).focus();
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-tambah-pelanggan]")) bukaTambahPelanggan(); });

function dialog(html) {
  let d = $("#dUmum");
  if (!d) { d = document.createElement("dialog"); d.id = "dUmum"; d.className = "dialog"; document.body.append(d); }
  d.innerHTML = html; $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
  if (!d.open) d.showModal(); return d;
}
const senaraiEmel = (t) => [...new Set(String(t || "").split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
const LABEL_AHLI = { terus: "✅ Terus masuk sekolah", menunggu: "⏳ Menunggu log masuk pertama", penuh: "⚠️ Kuota lesen penuh (tidak dimasukkan)",
  sekolah_lain: "⚠️ Sudah dalam sekolah lain (tidak dipindah)", tidak_sah: "❌ E-mel tidak sah" };
function ringkasAhli(ahli) {
  const k = Object.keys(ahli || {}); if (!k.length) return "";
  return `<ul class="senarai">${k.map((x) => `<li><div><b>${LABEL_AHLI[x] || x}</b><br><span class="kecil">${ahli[x].map(esc).join(", ")}</span></div></li>`).join("")}</ul>`;
}
function salinJemputanSekolah(nama, kod) {
  const m = `Assalamualaikum. ${nama} kini menggunakan Vyrvo RPH untuk eRPH sesi ${TAHUN}.\n1. Buka ${URL_APL}\n2. Log masuk dengan Google (akaun DELIMa / Gmail)\n3. Pilih "Sertai sekolah" dan masukkan kod: ${kod}\nJika e-mel anda sudah didaftarkan oleh admin, anda akan terus masuk ke sekolah.`;
  navigator.clipboard?.writeText(m).then(() => toast("Mesej jemputan sekolah disalin"), () => prompt("Salin mesej ini:", m));
}
function bukaTambahSekolah() {
  const d = dialog(`<form id="fSek">
    <div class="baris ruang"><h2>Tambah sekolah</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
    <p class="kecil">Daftar sekolah, beri lesen dan masukkan guru sekali gus. Guru yang belum berdaftar akan masuk ke sekolah secara automatik sebaik log masuk kali pertama.</p>
    <label>Nama sekolah</label><input name="nama" required placeholder="cth. SK Agama (MIS) Miri">
    <div class="grid g3"><div><label>Kod sekolah</label><input name="kod" placeholder="cth. YBA1234"></div>
      <div><label>Negeri</label><select name="negeri">${NEGERI.map((n) => `<option ${n === "Sarawak" ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div><label>Peringkat</label><select name="peringkat"><option value="rendah">Rendah</option><option value="menengah">Menengah</option><option value="gabungan">Gabungan</option></select></div></div>
    <div class="grid g3"><div><label>Kuota guru (lesen)</label><input name="kuota" type="number" min="0" value="10"></div>
      <div><label>Tempoh lesen</label><select name="bulan"><option value="12" selected>12 bulan</option><option value="24">24 bulan</option><option value="6">6 bulan</option><option value="3">3 bulan</option><option value="0">Tiada lesen dulu</option></select></div>
      <div><label>Jumlah</label><div class="statistik" id="sJumlah" style="font-size:1.4rem">RM200</div></div></div>
    <label>E-mel admin sekolah (GB / PK / SU ICT)</label><input name="admin" type="email" placeholder="Pilihan">
    <label>E-mel guru (satu setiap baris, atau dipisah koma)</label><textarea name="guru" rows="4" placeholder="guru1@moe-dl.edu.my&#10;guru2@moe-dl.edu.my"></textarea>
    <div class="kecil" id="sBil"></div>
    <label>Catatan</label><input name="catatan" placeholder="cth. bayar melalui PO / pindahan bank">
    <div class="baris" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn" id="bSek">Tambah sekolah</button></div>
  </form>`);
  const f = $("#fSek", d);
  const kira = () => {
    const k = +f.kuota.value || 0, b = +f.bulan.value || 0, n = senaraiEmel(f.guru.value).length + (f.admin.value.trim() ? 1 : 0);
    $("#sJumlah", d).textContent = k && b ? `RM${(k * 20 * b / 12).toLocaleString("ms-MY", { maximumFractionDigits: 2 })}` : "-";
    $("#sBil", d).textContent = n ? `${n} e-mel${k && n > k ? ` · melebihi kuota ${k}, yang berlebihan tidak akan dimasukkan` : ""}` : "";
  };
  ["input", "change"].forEach((ev) => f.addEventListener(ev, kira)); kira();
  f.onsubmit = (e) => {
    e.preventDefault();
    cuba(async () => {
      const r = semak(await sb.rpc("admin_tambah_sekolah", { p_nama: f.nama.value, p_negeri: f.negeri.value, p_kod: f.kod.value || null,
        p_peringkat: f.peringkat.value, p_kuota: +f.kuota.value || 0, p_bulan: +f.bulan.value || 0,
        p_admin_email: f.admin.value || null, p_guru_emel: senaraiEmel(f.guru.value), p_catatan: f.catatan.value || null }));
      const nama = f.nama.value.trim();
      dialog(`<div class="baris ruang"><h2>Sekolah ditambah 🎉</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
        <p><b>${esc(nama)}</b> · Kumpulan ${r.kumpulan}${r.lesen_tamat ? ` · lesen hingga <b>${tkh(r.lesen_tamat)}</b>` : " · tiada lesen"}</p>
        <p>Kod jemputan: <span class="statistik" style="letter-spacing:.12em">${esc(r.kod_jemputan)}</span></p>
        ${ringkasAhli(r.ahli)}
        <div class="baris" style="margin-top:14px;justify-content:flex-end"><button class="btn garis" id="bSalinSek">Salin mesej jemputan</button><button class="btn" data-tutup>Selesai</button></div>`);
      $("#bSalinSek").onclick = () => salinJemputanSekolah(nama, r.kod_jemputan);
      if (location.hash.startsWith("#sekolah")) LALUAN.sekolah(); else location.hash = "#sekolah";
    }, $("#bSek", d));
  };
  f.nama.focus();
}
function bukaTambahGuruSekolah(id, nama) {
  const d = dialog(`<form id="fGS">
    <div class="baris ruang"><h2>Tambah guru</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
    <p class="kecil">Ke <b>${esc(nama)}</b>. Guru yang belum berdaftar akan masuk ke sekolah ini sebaik log masuk kali pertama.</p>
    <label>E-mel guru (satu setiap baris, atau dipisah koma)</label><textarea name="emel" rows="6" required placeholder="guru1@moe-dl.edu.my&#10;guru2@moe-dl.edu.my"></textarea>
    <label>Peranan</label><select name="peranan"><option value="guru">Guru</option><option value="penyemak">Penyemak (GB/PK)</option><option value="admin_sekolah">Admin sekolah</option></select>
    <div class="baris" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn" id="bGS">Tambah</button></div>
  </form>`);
  const f = $("#fGS", d);
  f.onsubmit = (e) => {
    e.preventDefault();
    cuba(async () => {
      const r = semak(await sb.rpc("admin_tambah_guru_sekolah", { p_sekolah: id, p_emel: senaraiEmel(f.emel.value), p_peranan: f.peranan.value }));
      dialog(`<div class="baris ruang"><h2>Keputusan</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
        ${ringkasAhli(r) || '<p class="kecil">Tiada e-mel diproses.</p>'}
        <div class="baris" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-tutup>Selesai</button></div>`);
      LALUAN.sekolah();
    }, $("#bGS", d));
  };
  f.emel.focus();
}
document.addEventListener("click", (e) => { if (e.target.closest("[data-tambah-sekolah]")) bukaTambahSekolah(); });

/* ---------- Ringkasan ---------- */
LALUAN.ringkasan = async () => {
  const [st, guru, bayaran] = await Promise.all([sb.rpc("admin_statistik"), sb.rpc("admin_pelanggan"), sb.rpc("admin_bayaran")]).then((x) => x.map(semak));
  S.menunggu = st.bayaran_menunggu; binaNav();
  const baru = guru.slice(0, 8), tertangguh = bayaran.filter((b) => b.status === "menunggu").slice(0, 8);
  const tamatTak = guru.map((g) => ({ ...g, st: statusPelanggan(g) })).filter((g) => {
    const t = [g.tamat_individu, g.tamat_sekolah].filter(Boolean).sort().pop();
    return t && t >= iso(new Date()) && (new Date(t) - new Date()) / 864e5 <= 30;
  });
  app().innerHTML = `<div class="baris ruang"><div><h1>Ringkasan</h1><p class="kecil">Prestasi Vyrvo RPH · ${new Date().toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div>
    <div class="baris"><button class="btn kecil" data-tambah-pelanggan>+ Tambah pelanggan</button><button class="btn kecil" data-tambah-sekolah>+ Tambah sekolah</button><a class="btn garis kecil" href="#guru">Lihat semua guru →</a></div></div>
  <div class="grid g-stat">
    ${kad("Jumlah guru", st.guru, `+${st.baru_7hari} dalam 7 hari`)}
    ${kad("Berbayar", st.berbayar, "langganan aktif", "#0b8a65")}
    ${kad("Percubaan", st.percubaan, "belum langgan", "#8a6100")}
    ${kad("Sekolah", st.sekolah, "berdaftar")}
    ${kad("Hasil bulan ini", RM(st.hasil_bulan_sen), `Jumlah ${RM(st.hasil_sen)}`, "var(--ungu)")}
    ${kad("RPH dijana", st.rph, `${st.ai_bulan} guna AI bulan ini`)}
  </div>
  <div class="grid g2">
    <div class="kad"><h2>Pendaftaran terbaru</h2><ul class="senarai">${baru.map((g) => { const s = statusPelanggan(g); return `<li><div><b>${esc(g.nama)}</b><br><span class="kecil">${esc(g.email || "")} · ${esc(g.sekolah || "Individu")}</span></div><span class="lencana ${s.cls}">${s.label}</span></li>`; }).join("") || '<li class="kecil">Belum ada.</li>'}</ul></div>
    <div class="kad"><h2>Bayaran menunggu</h2><ul class="senarai">${tertangguh.map((b) => `<li><div><b>${esc(b.nama)}</b><br><span class="kecil">${RM(b.jumlah_sen)} · ${new Date(b.created_at).toLocaleString("ms-MY")}</span></div><a class="btn kecil garis" href="#bayaran">Semak</a></li>`).join("") || '<li class="kecil">Tiada. 👍</li>'}</ul>
      <h2 style="margin-top:16px">Langganan tamat ≤ 30 hari</h2><ul class="senarai">${tamatTak.map((g) => `<li><div><b>${esc(g.nama)}</b><br><span class="kecil">${esc(g.email || "")}${g.telefon ? " · " + esc(g.telefon) : ""}</span></div><span class="lencana dihantar">${g.st.label}</span></li>`).join("") || '<li class="kecil">Tiada.</li>'}</ul></div>
  </div>`;
};

/* ---------- Guru ---------- */
LALUAN.guru = async () => {
  const p = param();
  const [senarai, pra] = await Promise.all([sb.rpc("admin_pelanggan"), sb.rpc("admin_pra_pelanggan")]).then((x) => x.map(semak));
  senarai.forEach((g) => (g.st = statusPelanggan(g)));
  const tapis = p.f || "semua", q = (p.q || "").toLowerCase();
  const papar = senarai.filter((g) => (tapis === "semua" || g.st.k === tapis) &&
    (!q || [g.nama, g.email, g.sekolah, g.telefon].join(" ").toLowerCase().includes(q)));
  const bil = (k) => senarai.filter((g) => g.st.k === k).length;
  app().innerHTML = `<div class="baris ruang"><div><h1>Guru</h1><p class="kecil">${senarai.length} akaun berdaftar</p></div>
    <div class="baris"><input id="cari" placeholder="Cari nama, e-mel, sekolah, telefon…" value="${esc(p.q || "")}" style="width:280px"><button class="btn garis kecil" id="bCsv">⬇ Eksport CSV</button><button class="btn kecil" data-tambah-pelanggan>+ Tambah pelanggan</button></div></div>
  ${pra.length ? `<div class="kad"><h2>Menunggu log masuk pertama (${pra.length})</h2><p class="kecil">Langganan / sekolah akan aktif automatik sebaik guru ini log masuk dengan e-mel di bawah.</p>
    <ul class="senarai">${pra.map((x) => `<li><div><b>${esc(x.nama || x.email)}</b><br><span class="kecil">${esc(x.email)}${x.telefon ? " · " + esc(x.telefon) : ""} · ${x.sekolah ? `${esc(x.sekolah)} (${esc(PERANAN_LABEL[x.peranan] || "Guru")})` : x.bulan ? x.bulan + " bulan langganan" : "percubaan sahaja"}${x.catatan ? " · " + esc(x.catatan) : ""}</span></div>
    <div class="baris"><button class="btn kecil garis" data-salin-jemput="${esc(x.email)}">Salin mesej</button><button class="btn kecil merah" data-padam-pra="${esc(x.email)}">Padam</button></div></li>`).join("")}</ul></div>` : ""}
  <div class="tab">${[["semua", `Semua (${senarai.length})`], ["berbayar", `Berbayar (${bil("berbayar")})`], ["percubaan", `Percubaan (${bil("percubaan")})`], ["tamat", `Tamat (${bil("tamat")})`]]
    .map(([k, l]) => `<button class="${k === tapis ? "aktif" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
  <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Guru</th><th>Sekolah</th><th>Status</th><th>RPH</th><th>AI</th><th>Daftar</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
  ${papar.map((g) => `<tr><td><b>${esc(g.nama)}</b><br><span class="kecil">${esc(g.email || "")}${g.telefon ? " · " + esc(g.telefon) : ""}</span></td>
    <td>${esc(g.sekolah || "Individu")}<br><span class="kecil">${esc(PERANAN_LABEL[g.peranan] || "")}</span></td>
    <td><span class="lencana ${g.st.cls}">${g.st.label}</span></td>
    <td>${g.bil_rph}<br><span class="kecil">${g.aktif_terakhir ? "aktif " + tkh(g.aktif_terakhir) : "-"}</span></td>
    <td>${g.ai_bulan}</td><td class="kecil">${tkh(g.created_at)}</td>
    <td style="text-align:right;white-space:nowrap">${g.is_superadmin ? "" : `<button class="btn kecil" data-langgan="${g.id}">+ Langganan</button>
      <button class="btn kecil garis" data-cuba="${g.id}">+ Percubaan</button>
      ${g.st.k === "berbayar" ? `<button class="btn kecil merah" data-batal="${g.id}">Batal</button>` : ""}`}</td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada padanan.</td></tr>`}
  </tbody></table></div>`;
  $$("[data-f]").forEach((b) => (b.onclick = () => ke("guru", { f: b.dataset.f })));
  $("#cari").onchange = (e) => ke("guru", { q: e.target.value.trim() });
  $("#bCsv").onclick = () => muatTurunCSV(`guru-vyrvo-${iso(new Date())}.csv`,
    [["Nama", "E-mel", "Telefon", "Sekolah", "Peranan", "Status", "Bil RPH", "Tarikh daftar"],
     ...papar.map((g) => [g.nama, g.email, g.telefon, g.sekolah || "Individu", g.peranan, g.st.label, g.bil_rph, iso(g.created_at)])]);
  $$("[data-langgan]").forEach((b) => (b.onclick = () => cuba(async () => {
    const bulan = prompt("Tambah langganan berapa bulan?", "12"); if (!bulan) return;
    const nota = prompt("Catatan (cth. bayar tunai / pindahan bank / promosi):", "") ?? "";
    const t = semak(await sb.rpc("admin_beri_langganan", { p_user: b.dataset.langgan, p_bulan: +bulan, p_catatan: nota || null }));
    toast(`Langganan aktif hingga ${tkh(t)}`); LALUAN.guru();
  }, b)));
  $$("[data-padam-pra]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm(`Padam ${b.dataset.padamPra} daripada senarai menunggu?`)) return;
    semak(await sb.rpc("admin_padam_pra_pelanggan", { p_email: b.dataset.padamPra })); toast("Dipadam"); LALUAN.guru();
  }, b)));
  $$("[data-salin-jemput]").forEach((b) => (b.onclick = () => salinJemputan(b.dataset.salinJemput)));
  $$("[data-cuba]").forEach((b) => (b.onclick = () => cuba(async () => {
    const hari = prompt("Lanjutkan percubaan berapa hari?", "14"); if (!hari) return;
    const t = semak(await sb.rpc("admin_lanjut_percubaan", { p_user: b.dataset.cuba, p_hari: +hari }));
    toast(`Percubaan hingga ${tkh(t)}`); LALUAN.guru();
  }, b)));
  $$("[data-batal]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Batalkan langganan individu guru ini? Akses simpan akan ditutup serta-merta.")) return;
    semak(await sb.rpc("admin_batal_langganan", { p_user: b.dataset.batal })); toast("Langganan dibatalkan"); LALUAN.guru();
  }, b)));
};

/* ---------- Sekolah ---------- */
LALUAN.sekolah = async () => {
  const senarai = semak(await sb.rpc("admin_sekolah")), hariIni = iso(new Date());
  app().innerHTML = `<div class="baris ruang"><div><h1>Sekolah</h1><p class="kecil">${senarai.length} sekolah berdaftar</p></div>
    <button class="btn kecil" data-tambah-sekolah>+ Tambah sekolah</button></div>
  <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Sekolah</th><th>Negeri</th><th>Guru</th><th>Admin</th><th>Lesen</th><th>Kod jemputan</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
  ${senarai.map((s) => `<tr><td><b>${esc(s.nama)}</b><br><span class="kecil">${esc(s.kod_sekolah || "")} · daftar ${tkh(s.created_at)}</span></td>
    <td>${esc(s.negeri)}<br><span class="kecil">Kumpulan ${s.kumpulan}</span></td><td>${s.bil_guru}${s.bil_menunggu ? `<br><span class="kecil">+${s.bil_menunggu} menunggu</span>` : ""}</td><td>${esc(s.admin || "-")}</td>
    <td>${s.lesen_tamat ? `<span class="lencana ${s.lesen_tamat >= hariIni ? "disahkan" : "pindaan"}">${s.lesen_kuota} guru · ${tkh(s.lesen_tamat)}</span>` : '<span class="kecil">Tiada</span>'}</td>
    <td><code>${esc(s.kod_jemputan)}</code></td>
    <td style="text-align:right;white-space:nowrap"><button class="btn kecil garis" data-guru-sek="${s.id}" data-nama="${esc(s.nama)}">+ Guru</button>
      <button class="btn kecil garis" data-salin-sek="${esc(s.kod_jemputan)}" data-nama="${esc(s.nama)}">Salin jemputan</button>
      <button class="btn kecil" data-lesen="${s.id}" data-kuota="${Math.max(10, s.bil_guru)}">+ Lesen</button></td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada sekolah.</td></tr>`}
  </tbody></table></div>`;
  $$("[data-guru-sek]").forEach((b) => (b.onclick = () => bukaTambahGuruSekolah(b.dataset.guruSek, b.dataset.nama)));
  $$("[data-salin-sek]").forEach((b) => (b.onclick = () => salinJemputanSekolah(b.dataset.nama, b.dataset.salinSek)));
  $$("[data-lesen]").forEach((b) => (b.onclick = () => cuba(async () => {
    const kuota = prompt("Kuota guru untuk lesen sekolah:", b.dataset.kuota); if (!kuota) return;
    const bulan = prompt("Tempoh (bulan):", "12"); if (!bulan) return;
    const nota = prompt("Catatan:", "") ?? "";
    const t = semak(await sb.rpc("admin_lesen_sekolah", { p_sekolah: b.dataset.lesen, p_kuota: +kuota, p_bulan: +bulan, p_catatan: nota || null }));
    toast(`Lesen sekolah aktif hingga ${tkh(t)}`); LALUAN.sekolah();
  }, b)));
};

/* ---------- Bayaran ---------- */
LALUAN.bayaran = async () => {
  const p = param(), tapis = p.f || "semua";
  const semua = semak(await sb.rpc("admin_bayaran"));
  const senarai = semua.filter((b) => tapis === "semua" || b.status === tapis);
  S.menunggu = semua.filter((b) => b.status === "menunggu").length; binaNav();
  const jumlah = semua.filter((b) => b.status === "berjaya").reduce((a, b) => a + b.jumlah_sen, 0);
  app().innerHTML = `<div class="baris ruang"><div><h1>Bayaran</h1><p class="kecil">Jumlah diterima: <b>${RM(jumlah)}</b></p></div>
    <button class="btn garis kecil" id="bCsv">⬇ Eksport CSV</button></div>
  <div class="tab">${[["semua", "Semua"], ["berjaya", "Berjaya"], ["menunggu", "Menunggu"], ["gagal", "Gagal"]].map(([k, l]) => `<button class="${k === tapis ? "aktif" : ""}" data-f="${k}">${l} (${k === "semua" ? semua.length : semua.filter((b) => b.status === k).length})</button>`).join("")}</div>
  <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Tarikh</th><th>Pembayar</th><th>Jenis</th><th>Jumlah</th><th>Bil ToyyibPay</th><th>Status</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
  ${senarai.map((b) => `<tr><td class="kecil">${new Date(b.created_at).toLocaleString("ms-MY")}</td>
    <td><b>${esc(b.nama)}</b><br><span class="kecil">${esc(b.email || "")}</span></td>
    <td>${b.jenis === "sekolah" ? `Lesen sekolah (${b.kuota_guru})<br><span class="kecil">${esc(b.sekolah || "")}</span>` : "Individu"}</td>
    <td><b>${RM(b.jumlah_sen)}</b></td><td class="kecil">${b.bill_code ? `<a href="https://toyyibpay.com/${encodeURIComponent(b.bill_code)}" target="_blank" rel="noopener">${esc(b.bill_code)}</a>` : "-"}${b.refno ? "<br>" + esc(b.refno) : ""}</td>
    <td><span class="lencana ${b.status === "berjaya" ? "disahkan" : b.status === "gagal" ? "pindaan" : "dihantar"}">${b.status}</span></td>
    <td style="text-align:right">${b.status !== "berjaya" ? `<button class="btn kecil hijau" data-sah="${b.id}">Sahkan bayaran</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada bayaran.</td></tr>`}
  </tbody></table></div>`;
  $$("[data-f]").forEach((b) => (b.onclick = () => ke("bayaran", { f: b.dataset.f })));
  $("#bCsv").onclick = () => muatTurunCSV(`bayaran-vyrvo-${iso(new Date())}.csv`,
    [["Tarikh", "Nama", "E-mel", "Jenis", "Kuota", "Jumlah (RM)", "Bil", "Ref", "Status"],
     ...senarai.map((b) => [new Date(b.created_at).toLocaleString("ms-MY"), b.nama, b.email, b.jenis, b.kuota_guru, (b.jumlah_sen / 100).toFixed(2), b.bill_code, b.refno, b.status])]);
  $$("[data-sah]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Sahkan bayaran ini secara manual? Pastikan wang sudah diterima di ToyyibPay.")) return;
    const t = semak(await sb.rpc("admin_sahkan_bayaran", { p_bayaran: b.dataset.sah }));
    toast(`Disahkan · langganan hingga ${tkh(t)}`); LALUAN.bayaran();
  }, b)));
};

/* ---------- DSKP ---------- */
LALUAN.dskp = async () => {
  const [subjek, sk] = await Promise.all([
    sb.from("dskp_subjek").select("*").order("kurikulum").order("tahap").order("nama"),
    sb.from("dskp_sk").select("subjek_id"),
  ]).then((x) => x.map(semak));
  S.subjek = subjek;
  const bil = {}; sk.forEach((k) => (bil[k.subjek_id] = (bil[k.subjek_id] || 0) + 1));
  const ada = Object.keys(bil).length;
  app().innerHTML = `<h1>DSKP</h1><p class="kecil">${ada}/${subjek.length} subjek sudah ada SK/SP. Subjek yang lengkap menjadikan RPH lebih cepat untuk guru.</p>
  <div class="kad"><h2>Import DSKP (CSV)</h2>
  <p class="kecil">Lajur: <code>kurikulum,tahap,subjek,tema,unit,sk_kod,sk,sp_kod,sp</code>, satu baris bagi setiap SP. Contoh: <code>KSSR,Tahun 2,Matematik,Nombor dan Operasi,Nombor hingga 1000,1.1,Nilai nombor,1.1.1,Menamakan nombor hingga 1000</code>. Subjek baharu dicipta automatik. Import semula subjek yang sama akan <b>menggantikan</b> SK/SP subjek itu. <a href="templat-dskp.csv" download>Muat turun templat</a></p>
  <input type="file" id="fail" accept=".csv,text/csv"><p><button class="btn" id="bImport">Import</button> <span class="kecil" id="impInfo"></span></p></div>
  <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Kurikulum</th><th>Tahap</th><th>Subjek</th><th>SK</th></tr></thead><tbody>
  ${subjek.map((s) => `<tr><td>${s.kurikulum}</td><td>${esc(s.tahap)}</td><td>${esc(s.nama)}</td><td><span class="lencana ${bil[s.id] ? "disahkan" : ""}">${bil[s.id] || 0} SK</span></td></tr>`).join("")}
  </tbody></table></div>`;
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
      nSk += skRows.length; nSp += sp.length;
    }
    toast(`Import siap: ${nSk} SK, ${nSp} SP`); LALUAN.dskp();
  }, e.target);
};

/* ---------- Cuti & takwim ---------- */
LALUAN.cuti = async () => {
  const [sesi, cuti] = await Promise.all([
    sb.from("sesi").select("*").eq("tahun", TAHUN).single(),
    sb.from("cuti").select("*").is("sekolah_id", null).eq("tahun", TAHUN).order("dari"),
  ]).then((x) => x.map(semak));
  app().innerHTML = `<h1>Cuti & Takwim ${TAHUN}</h1>
  <p class="kecil">Sesi bermula <b>${tkh(sesi.mula)}</b>; tamat ${tkh(sesi.tamat_a)} (Kumpulan A) dan ${tkh(sesi.tamat_b)} (Kumpulan B). Hari cuti di sini tidak dijana RPH untuk semua guru.</p>
  <div class="kad"><h2>Tambah cuti kebangsaan / penggal</h2>
    <div class="grid g3"><div><label>Nama cuti</label><input id="aNama" placeholder="cth. Cuti Penggal 1"></div>
    <div><label>Dari</label><input id="aDari" type="date"></div><div><label>Hingga</label><input id="aHingga" type="date"></div>
    <div><label>Kumpulan</label><select id="aKump"><option value="">Semua kumpulan</option><option>A</option><option>B</option></select></div>
    <div><label>Negeri</label><select id="aNeg"><option value="">Semua negeri</option>${NEGERI.map((n) => `<option>${n}</option>`).join("")}</select></div></div>
    <p><button class="btn" id="bCutiA">Tambah cuti</button></p></div>
  <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Cuti</th><th>Tarikh</th><th>Kumpulan</th><th>Negeri</th><th></th></tr></thead><tbody>
  ${cuti.map((c) => `<tr><td><b>${esc(c.nama)}</b></td><td>${tkh(c.dari)} → ${tkh(c.hingga)}</td><td>${c.kumpulan || "Semua"}</td><td>${esc(c.negeri || "Semua")}</td>
    <td style="text-align:right"><button class="btn kecil merah" data-cuti="${c.id}">Padam</button></td></tr>`).join("") || `<tr><td colspan="5" class="kecil">Belum ada cuti dimasukkan.</td></tr>`}
  </tbody></table></div>`;
  $("#bCutiA").onclick = (e) => cuba(async () => {
    if (!$("#aNama").value || !$("#aDari").value) throw new Error("Isi nama dan tarikh");
    semak(await sb.from("cuti").insert({ tahun: TAHUN, nama: $("#aNama").value, dari: $("#aDari").value, hingga: $("#aHingga").value || $("#aDari").value, kumpulan: $("#aKump").value || null, negeri: $("#aNeg").value || null }));
    toast("Cuti ditambah"); LALUAN.cuti();
  }, e.target);
  $$("[data-cuti]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Padam cuti ini?")) return;
    semak(await sb.from("cuti").delete().eq("id", b.dataset.cuti)); LALUAN.cuti();
  }, b)));
};

/* ---------- Mula ---------- */
let sudahMula = false;
sb.auth.onAuthStateChange((ev, sesi) => {
  const baru = sesi?.user || null;
  if (!sudahMula || baru?.id !== S.user?.id) {
    sudahMula = true; S.user = baru; S.profil = null;
    setTimeout(laluan, 0);
  }
});
