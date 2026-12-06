/* Vyrvo RPH — panel superadmin: pengurusan pelanggan (dimuat selepas app.js) */
"use strict";
/* ---------- Superadmin: pengurusan pelanggan ---------- */
const RM = (sen) => "RM" + (Number(sen || 0) / 100).toLocaleString("ms-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tkh = (d) => (d ? new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" }) : "-");
function statusPelanggan(g) {
  const hariIni = iso(new Date());
  const tamat = [g.tamat_individu, g.tamat_sekolah].filter(Boolean).sort().pop();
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
LALUAN.pelanggan = async () => {
  if (!S.profil.is_superadmin) { location.hash = "#utama"; return; }
  const p = param(), tab = p.tab || "guru";
  const st = semak(await sb.rpc("admin_statistik"));
  const kad = (label, nilai, nota = "", warna = "") => `<div class="kad stat"><div class="kecil">${label}</div><div class="statistik" ${warna ? `style="color:${warna}"` : ""}>${nilai}</div><div class="kecil">${nota}</div></div>`;
  let isi = "";
  if (tab === "guru") {
    const senarai = semak(await sb.rpc("admin_pelanggan"));
    senarai.forEach((g) => (g.st = statusPelanggan(g)));
    const tapis = p.f || "semua", q = (p.q || "").toLowerCase();
    const papar = senarai.filter((g) => (tapis === "semua" || g.st.k === tapis) &&
      (!q || [g.nama, g.email, g.sekolah, g.telefon].join(" ").toLowerCase().includes(q)));
    const bil = (k) => senarai.filter((g) => g.st.k === k).length;
    isi = `<div class="baris ruang" style="margin-bottom:12px">
      <div class="tab" style="margin:0">${[["semua", `Semua (${senarai.length})`], ["berbayar", `Berbayar (${bil("berbayar")})`], ["percubaan", `Percubaan (${bil("percubaan")})`], ["tamat", `Tamat (${bil("tamat")})`]]
        .map(([k, l]) => `<button class="${k === tapis ? "aktif" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
      <div class="baris"><input id="cari" placeholder="Cari nama, e-mel, sekolah…" value="${esc(p.q || "")}" style="width:260px"><button class="btn garis kecil" id="bCsv">⬇ CSV</button></div></div>
    <div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Guru</th><th>Sekolah</th><th>Status</th><th>RPH</th><th>AI</th><th>Daftar</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
    ${papar.map((g) => `<tr><td><b>${esc(g.nama)}</b>${g.is_superadmin ? ' <span class="lencana">superadmin</span>' : ""}<br><span class="kecil">${esc(g.email || "")}${g.telefon ? " · " + esc(g.telefon) : ""}</span></td>
      <td>${esc(g.sekolah || "Individu")}<br><span class="kecil">${esc(PERANAN_LABEL[g.peranan] || "")}</span></td>
      <td><span class="lencana ${g.st.cls}">${g.st.label}</span></td>
      <td>${g.bil_rph}<br><span class="kecil">${g.aktif_terakhir ? tkh(g.aktif_terakhir) : "-"}</span></td>
      <td>${g.ai_bulan}</td><td class="kecil">${tkh(g.created_at)}</td>
      <td style="text-align:right;white-space:nowrap"><button class="btn kecil" data-langgan="${g.id}" title="Tambah langganan">+ Langganan</button>
        <button class="btn kecil garis" data-cuba="${g.id}" title="Lanjut percubaan">+ Percubaan</button>
        ${g.st.k === "berbayar" ? `<button class="btn kecil merah" data-batal="${g.id}">Batal</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada pelanggan.</td></tr>`}
    </tbody></table></div>`;
    S._pelanggan = papar;
  } else if (tab === "sekolah") {
    const senarai = semak(await sb.rpc("admin_sekolah")), hariIni = iso(new Date());
    isi = `<div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Sekolah</th><th>Negeri</th><th>Guru</th><th>Admin</th><th>Lesen</th><th>Kod jemputan</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
    ${senarai.map((s) => `<tr><td><b>${esc(s.nama)}</b><br><span class="kecil">${esc(s.kod_sekolah || "")} · daftar ${tkh(s.created_at)}</span></td>
      <td>${esc(s.negeri)}<br><span class="kecil">Kumpulan ${s.kumpulan}</span></td><td>${s.bil_guru}</td><td>${esc(s.admin || "-")}</td>
      <td>${s.lesen_tamat ? `<span class="lencana ${s.lesen_tamat >= hariIni ? "disahkan" : "pindaan"}">${s.lesen_kuota} guru · ${tkh(s.lesen_tamat)}</span>` : '<span class="kecil">Tiada</span>'}</td>
      <td><code>${esc(s.kod_jemputan)}</code></td>
      <td style="text-align:right"><button class="btn kecil" data-lesen="${s.id}" data-kuota="${Math.max(10, s.bil_guru)}">+ Lesen sekolah</button></td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada sekolah.</td></tr>`}
    </tbody></table></div>`;
  } else {
    const senarai = semak(await sb.rpc("admin_bayaran"));
    isi = `<div class="kad jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Tarikh</th><th>Pembayar</th><th>Jenis</th><th>Jumlah</th><th>Bil ToyyibPay</th><th>Status</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
    ${senarai.map((b) => `<tr><td class="kecil">${new Date(b.created_at).toLocaleString("ms-MY")}</td>
      <td><b>${esc(b.nama)}</b><br><span class="kecil">${esc(b.email || "")}</span></td>
      <td>${b.jenis === "sekolah" ? `Lesen sekolah (${b.kuota_guru})<br><span class="kecil">${esc(b.sekolah || "")}</span>` : "Individu"}</td>
      <td><b>${RM(b.jumlah_sen)}</b></td><td class="kecil">${esc(b.bill_code || "-")}${b.refno ? "<br>" + esc(b.refno) : ""}</td>
      <td><span class="lencana ${b.status === "berjaya" ? "disahkan" : b.status === "gagal" ? "pindaan" : "dihantar"}">${b.status}</span></td>
      <td style="text-align:right">${b.status !== "berjaya" ? `<button class="btn kecil hijau" data-sah="${b.id}">Sahkan bayaran</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="kecil">Tiada bayaran.</td></tr>`}
    </tbody></table></div>`;
  }
  app().innerHTML = `<div class="baris ruang"><div><h1>Pelanggan</h1><p class="kecil">Panel superadmin Vyrvo RPH</p></div></div>
  <div class="grid g-stat">
    ${kad("Jumlah guru", st.guru, `+${st.baru_7hari} dalam 7 hari`)}
    ${kad("Berbayar", st.berbayar, "langganan aktif", "#0b8a65")}
    ${kad("Percubaan", st.percubaan, "belum langgan", "#8a6100")}
    ${kad("Sekolah", st.sekolah, "berdaftar")}
    ${kad("Hasil bulan ini", RM(st.hasil_bulan_sen), `Jumlah ${RM(st.hasil_sen)}`, "var(--ungu)")}
    ${kad("RPH dijana", st.rph, `${st.ai_bulan} guna AI bulan ini`)}
  </div>
  ${st.bayaran_menunggu ? `<div class="amaran">${st.bayaran_menunggu} bayaran masih <b>menunggu</b>. Semak tab Bayaran jika guru mengadu sudah bayar.</div>` : ""}
  <div class="tab">${[["guru", "Guru"], ["sekolah", "Sekolah"], ["bayaran", "Bayaran"]].map(([k, l]) => `<button class="${k === tab ? "aktif" : ""}" data-tab="${k}">${l}</button>`).join("")}</div>
  ${isi}`;

  const ke = (ubah) => { const n = { ...param(), ...ubah }; Object.keys(n).forEach((k) => n[k] === "" && delete n[k]); location.hash = "#pelanggan?" + new URLSearchParams(n); };
  $$("[data-tab]").forEach((b) => (b.onclick = () => ke({ tab: b.dataset.tab, f: "", q: "" })));
  $$("[data-f]").forEach((b) => (b.onclick = () => ke({ f: b.dataset.f })));
  $("#cari") && ($("#cari").onchange = (e) => ke({ q: e.target.value.trim() }));
  $("#bCsv") && ($("#bCsv").onclick = () => muatTurunCSV(`pelanggan-vyrvo-${iso(new Date())}.csv`,
    [["Nama", "E-mel", "Telefon", "Sekolah", "Peranan", "Status", "Bil RPH", "Tarikh daftar"],
     ...S._pelanggan.map((g) => [g.nama, g.email, g.telefon, g.sekolah || "Individu", g.peranan, g.st.label, g.bil_rph, iso(g.created_at)])]));
  $$("[data-langgan]").forEach((b) => (b.onclick = () => cuba(async () => {
    const bulan = prompt("Tambah langganan berapa bulan?", "12"); if (!bulan) return;
    const nota = prompt("Catatan (cth. bayar tunai / pindahan bank / promosi):", "") ?? "";
    const t = semak(await sb.rpc("admin_beri_langganan", { p_user: b.dataset.langgan, p_bulan: +bulan, p_catatan: nota || null }));
    toast(`Langganan aktif hingga ${tkh(t)}`); LALUAN.pelanggan();
  }, b)));
  $$("[data-cuba]").forEach((b) => (b.onclick = () => cuba(async () => {
    const hari = prompt("Lanjutkan percubaan berapa hari?", "14"); if (!hari) return;
    const t = semak(await sb.rpc("admin_lanjut_percubaan", { p_user: b.dataset.cuba, p_hari: +hari }));
    toast(`Percubaan hingga ${tkh(t)}`); LALUAN.pelanggan();
  }, b)));
  $$("[data-batal]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Batalkan langganan individu guru ini? Akses simpan akan ditutup serta-merta.")) return;
    semak(await sb.rpc("admin_batal_langganan", { p_user: b.dataset.batal })); toast("Langganan dibatalkan"); LALUAN.pelanggan();
  }, b)));
  $$("[data-lesen]").forEach((b) => (b.onclick = () => cuba(async () => {
    const kuota = prompt("Kuota guru untuk lesen sekolah:", b.dataset.kuota); if (!kuota) return;
    const bulan = prompt("Tempoh (bulan):", "12"); if (!bulan) return;
    const nota = prompt("Catatan:", "") ?? "";
    const t = semak(await sb.rpc("admin_lesen_sekolah", { p_sekolah: b.dataset.lesen, p_kuota: +kuota, p_bulan: +bulan, p_catatan: nota || null }));
    toast(`Lesen sekolah aktif hingga ${tkh(t)}`); LALUAN.pelanggan();
  }, b)));
  $$("[data-sah]").forEach((b) => (b.onclick = () => cuba(async () => {
    if (!confirm("Sahkan bayaran ini secara manual? Pastikan wang sudah diterima di ToyyibPay.")) return;
    const t = semak(await sb.rpc("admin_sahkan_bayaran", { p_bayaran: b.dataset.sah }));
    toast(`Disahkan · langganan hingga ${tkh(t)}`); LALUAN.pelanggan();
  }, b)));
};
