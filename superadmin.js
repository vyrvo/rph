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
const LOGO_G = `<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.560 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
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
