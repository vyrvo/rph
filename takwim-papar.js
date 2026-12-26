/* Vyrvo RPH — Halaman Takwim & kad takwim di Utama
 * - Menu "Takwim": senarai penuh cuti KPM, cuti umum, cuti sekolah & minggu ujian, dikumpul ikut bulan.
 * - Utama: kad garis masa (kini + 4 peristiwa seterusnya).
 * - Admin sekolah: peringatan untuk tetapkan minggu ujian jika belum ada.
 * Dimuatkan selepas takwim.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.tk-kini{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.tk-kini h2{margin:2px 0 2px;font-size:1.35rem}
.tk-label{font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--kelabu)}
.tk-bulan{margin:22px 0 6px;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--kelabu)}
.tk-senarai{list-style:none;margin:0;padding:0}
.tk-item{display:grid;grid-template-columns:120px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 4px;border-bottom:1px solid var(--garis,#E3E5EF)}
.tk-item:last-child{border-bottom:0}
.tk-item b{display:block}
.tk-tarikh b{font-variant-numeric:tabular-nums}
.tk-item.lepas{opacity:.45}
.tk-item.kini{background:linear-gradient(90deg,rgba(109,74,255,.08),transparent);border-radius:10px}
.tk-cip{font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:99px;white-space:nowrap}
.tk-cip.penggal{background:#ffe9c7;color:#8a4b00}.tk-cip.umum{background:#fff4d6;color:#7a5c00}
.tk-cip.sekolah{background:#e2f6ee;color:#0b6b4f}.tk-cip.ujian{background:#ece6ff;color:#4a2fd1}
.tk-garis{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:16px 0 6px}
.tk-garis::before{content:"";position:absolute;left:10%;right:10%;top:6px;height:2px;background:var(--garis,#E3E5EF)}
.tk-titik{position:relative;text-align:center;font-size:.74rem;line-height:1.3}
.tk-titik i{display:block;width:14px;height:14px;margin:0 auto 6px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px var(--garis,#E3E5EF);background:#c9ccdb}
.tk-titik i.kini{background:var(--hijau,#2ed3a2)}.tk-titik i.penggal{background:#f5a524}.tk-titik i.umum{background:#ffd166}
.tk-titik i.sekolah{background:#2ea67a}.tk-titik i.ujian{background:var(--ungu,#6d4aff)}
.tk-titik b{display:block;font-size:.76rem}.tk-titik span{color:var(--kelabu)}
.tk-petunjuk{display:flex;gap:14px;flex-wrap:wrap;font-size:.75rem;color:var(--kelabu);margin-top:8px}
.tk-petunjuk i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.tk-ingat{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff7e6;border:1px solid #ffd99a;border-radius:16px;padding:12px 16px;margin-bottom:14px;font-size:.9rem}
@media (max-width:640px){.tk-item{grid-template-columns:86px minmax(0,1fr)}.tk-item .tk-cip{grid-column:2;justify-self:start}.tk-garis{grid-template-columns:repeat(3,minmax(0,1fr))}.tk-garis .tk-titik:nth-child(n+4){display:none}}`;
  document.head.append(gaya);

  const BULAN = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  const HARI = ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"];
  const JENIS = { penggal: "Cuti penggal", umum: "Cuti umum", sekolah: "Cuti sekolah", ujian: "Peperiksaan" };
  const d8 = (s) => new Date(s + "T00:00:00");
  const pendek = (s) => `${d8(s).getDate()} ${BULAN[d8(s).getMonth()].slice(0, 3)}`;
  const julat = (a, b) => (a === b ? pendek(a) : d8(a).getMonth() === d8(b).getMonth() ? `${d8(a).getDate()}–${pendek(b)}` : `${pendek(a)} – ${pendek(b)}`);

  function peristiwa() {
    const negeri = S.sekolah?.negeri || S.profil?.tetapan?.negeri, kump = kumpulan();
    const cuti = (S.cuti || []).filter((c) => (!c.kumpulan || c.kumpulan === kump) && (!c.negeri || c.negeri === negeri)).map((c) => {
      const hari = (d8(c.hingga) - d8(c.dari)) / 864e5 + 1;
      const jenis = c.sekolah_id ? "sekolah" : hari >= 3 || /penggal|akhir tahun|pertengahan/i.test(c.nama) ? "penggal" : "umum";
      return { nama: c.nama, dari: c.dari, hingga: c.hingga || c.dari, jenis };
    });
    const ujian = (Array.isArray(S.sekolah?.takwim) ? S.sekolah.takwim : []).filter((u) => u.dari)
      .map((u) => ({ nama: u.nama || "Ujian", dari: u.dari, hingga: u.hingga || u.dari, jenis: "ujian", akhir: u.akhir, darjah: window.TAKWIM_UJIAN?.labelDarjah(u) || "" }));
    return [...cuti, ...ujian].sort((a, b) => a.dari.localeCompare(b.dari) || a.hingga.localeCompare(b.hingga));
  }
  const notaMinggu = (e) => {
    if (e.jenis === "penggal" || e.jenis === "umum") { const h = d8(e.dari).getDay(); return e.dari === e.hingga ? (h === 0 || h === 6 ? "Jatuh pada hujung minggu" : HARI[h]) : `${HARI[d8(e.dari).getDay()]}–${HARI[d8(e.hingga).getDay()]}`; }
    const m = mingguKe(e.dari); return m && m >= 1 && m <= jumlahMinggu() ? `Minggu ${m}` : "";
  };

  /* ---------- Halaman Takwim ---------- */
  LALUAN.takwim = async () => {
    const semua = peristiwa(), hariIni = iso(new Date()), tapis = param().f || "semua";
    const kini = semua.find((e) => e.dari <= hariIni && e.hingga >= hariIni);
    const seterusnya = semua.find((e) => e.dari > hariIni);
    const m = mingguSemasa(), dalamSesi = S.sesi && hariIni >= S.sesi.mula;
    const papar = semua.filter((e) => tapis === "semua" || (tapis === "cuti" ? e.jenis !== "ujian" : e.jenis === "ujian"));
    let bulan = "", senarai = "";
    papar.forEach((e) => {
      const b = `${BULAN[d8(e.dari).getMonth()]} ${d8(e.dari).getFullYear()}`;
      if (b !== bulan) { if (bulan) senarai += "</ul>"; bulan = b; senarai += `<div class="tk-bulan">${b}</div><ul class="tk-senarai">`; }
      const kelas = e.hingga < hariIni ? "lepas" : e.dari <= hariIni ? "kini" : "";
      senarai += `<li class="tk-item ${kelas}" ${kelas === "kini" || (!kini && e === seterusnya) ? 'id="tkFokus"' : ""}>
        <div class="tk-tarikh"><b>${julat(e.dari, e.hingga)}</b><span class="kecil">${esc(notaMinggu(e))}</span></div>
        <div><b>${esc(e.nama)}</b>${e.darjah ? `<span class="kecil">${esc(e.darjah)}${e.akhir ? " · " : ""}</span>` : ""}${e.akhir ? '<span class="kecil">Silibus perlu tamat sebelum ujian ini</span>' : ""}</div>
        <span class="tk-cip ${e.jenis}">${JENIS[e.jenis]}</span></li>`;
    });
    if (bulan) senarai += "</ul>";
    const adalahAdmin = S.profil?.peranan === "admin_sekolah";
    app().innerHTML = `<div class="baris ruang"><div><h1>Takwim ${TAHUN}</h1><p class="kecil">Kumpulan ${kumpulan()}${S.sekolah?.negeri ? " · " + esc(S.sekolah.negeri) : ""}. Cuti KPM, cuti umum, cuti sekolah dan minggu ujian.</p></div>
        ${adalahAdmin ? `<div class="baris"><a class="btn garis kecil" href="#sekolah?t=cuti">+ Cuti sekolah</a><a class="btn kecil" href="#sekolah?t=takwim">Takwim ujian</a></div>` : ""}</div>
      <div class="kad tk-kini"><div><div class="tk-label">${kini ? "Sedang berlangsung" : "Minggu semasa"}</div>
        <h2>${kini ? esc(kini.nama) : dalamSesi ? `Minggu ${m}` : `Sesi ${TAHUN} belum bermula`}</h2>
        <div class="kecil">${kini ? julat(kini.dari, kini.hingga) : dalamSesi ? `${pendek(tarikhMinggu(m))} – ${pendek(tarikhHari(m, 6))}` : S.sesi ? `Bermula ${pendek(S.sesi.mula)}` : ""}</div></div>
        ${seterusnya ? `<div style="text-align:right"><div class="tk-label">Seterusnya</div><b>${esc(seterusnya.nama)}</b><div class="kecil">${julat(seterusnya.dari, seterusnya.hingga)} · ${Math.ceil((d8(seterusnya.dari) - d8(hariIni)) / 864e5)} hari lagi</div></div>` : ""}</div>
      <div class="tab">${[["semua", `Semua (${semua.length})`], ["cuti", "Cuti"], ["ujian", "Peperiksaan"]].map(([k, l]) => `<button class="${k === tapis ? "aktif" : ""}" data-f="${k}">${l}</button>`).join("")}</div>
      <div class="kad">${senarai || `<p class="kecil">Tiada rekod.${tapis === "ujian" && adalahAdmin ? ` <a href="#sekolah?t=takwim">Tetapkan minggu ujian →</a>` : ""}</p>`}</div>`;
    $$(".tab button[data-f]").forEach((b) => (b.onclick = () => (location.hash = `#takwim?f=${b.dataset.f}`)));
    setTimeout(() => $("#tkFokus")?.scrollIntoView({ block: "center" }), 60);
  };

  /* ---------- Menu sisi ---------- */
  const IKON_TK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/></svg>';
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    const rpt = $('#sisi a.sisi-item[href="#rpt"]');
    if (rpt && !$('#sisi a[href="#takwim"]')) {
      const h = location.hash.slice(1).split("?")[0];
      rpt.insertAdjacentHTML("afterend", `<a href="#takwim" class="sisi-item ${h === "takwim" ? "aktif" : ""}" title="Takwim">${IKON_TK}<span>Takwim</span></a>`);
    }
    return r;
  };

  /* ---------- Utama: kad garis masa + peringatan admin ---------- */
  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const r = await asalUtama(...a);
    const grid = $("#app .ut-grid"); if (!grid || !S.sesi) return r;
    const hariIni = iso(new Date()), semua = peristiwa();
    const kini = semua.find((e) => e.dari <= hariIni && e.hingga >= hariIni);
    const depan = semua.filter((e) => e.dari > hariIni).slice(0, kini ? 4 : 4);
    const titik = [kini ? { ...kini, kini: true } : { nama: "Kini", dari: hariIni, hingga: hariIni, jenis: "kini", kini: true }, ...depan]
      .map((e) => `<div class="tk-titik"><i class="${e.kini ? "kini" : e.jenis}"></i><b>${esc(e.kini && e.jenis === "kini" ? "Kini" : e.nama)}</b><span>${pendek(e.dari)}</span></div>`).join("");
    const dalamSesi = hariIni >= S.sesi.mula;
    grid.insertAdjacentHTML("beforebegin", `<div class="kad"><div class="ut-kepala"><h2>Takwim</h2><a href="#takwim">Lihat takwim penuh →</a></div>
      <div class="tk-label">${kini ? "Sedang berlangsung" : dalamSesi ? "Minggu semasa" : "Sesi " + TAHUN}</div>
      <div style="font-size:1.15rem;font-weight:700;margin-top:2px">${kini ? esc(kini.nama) : dalamSesi ? `Minggu ${mingguSemasa()}` : `Bermula ${pendek(S.sesi.mula)}`}</div>
      <div class="tk-garis">${titik}</div>
      <div class="tk-petunjuk"><span><i style="background:#f5a524"></i>Cuti penggal</span><span><i style="background:#ffd166"></i>Cuti umum</span><span><i style="background:#2ea67a"></i>Cuti sekolah</span><span><i style="background:var(--ungu,#6d4aff)"></i>Peperiksaan</span></div></div>`);
    const tiadaUjian = !(Array.isArray(S.sekolah?.takwim) && S.sekolah.takwim.length);
    let tutup = false; try { tutup = localStorage.getItem("vyrvo-ingat-ujian") === "1"; } catch { /* */ }
    if (S.profil?.peranan === "admin_sekolah" && tiadaUjian && !tutup) {
      const sasar = $("#app .ut-hero"); 
      sasar?.insertAdjacentHTML("afterend", `<div class="tk-ingat" id="tkIngat"><div><b>Tetapkan minggu peperiksaan sekolah.</b> Supaya AI tidak meletakkan SK pada minggu ujian dan silibus habis sebelum ujian akhir tahun.</div>
        <div class="baris"><a class="btn kecil" href="#sekolah?t=takwim">Tetapkan</a><button class="btn kecil garis" id="tkIngatX" title="Sembunyikan">✕</button></div></div>`);
      $("#tkIngatX") && ($("#tkIngatX").onclick = () => { try { localStorage.setItem("vyrvo-ingat-ujian", "1"); } catch { /* */ } $("#tkIngat").remove(); });
    }
    return r;
  };
})();
