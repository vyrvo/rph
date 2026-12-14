/* Vyrvo RPH — RPT tersimpan pada paparan Utama
 * Kad "RPT Tahunan saya": senarai RPT yang telah dijana & disimpan (jadual rpt), satu jubin bagi setiap kelas + subjek.
 * Setiap jubin: bilangan minggu diisi, minggu yang ada SK, tema/tajuk minggu semasa dan pautan ke halaman RPT.
 * Kelas dalam jadual yang belum ada RPT dipaparkan sebagai jubin "Sediakan RPT".
 * Dimuatkan selepas maklumat.js (diletakkan selepas kad Maklumat Guru / Maklumat Am).
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.ur-kad .ut-kepala h2{display:flex;align-items:center;gap:8px}
.ur-ringkas{margin:-2px 0 12px;font-size:.84rem;color:var(--kelabu)}
.ur-ringkas b{color:var(--malam)}
.ur-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.ur-item{display:flex;flex-direction:column;gap:6px;min-width:0;padding:12px 14px;border-radius:14px;background:#F5F6FA;border:1px solid transparent;color:inherit;text-decoration:none;transition:box-shadow .15s,border-color .15s}
a.ur-item:hover{border-color:rgba(109,74,255,.35);box-shadow:0 4px 14px rgba(17,22,51,.08)}
.ur-atas{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ur-kelas{font-size:.72rem;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(109,74,255,.12);color:var(--ungu,#6D4AFF);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ur-peratus{font-size:.75rem;font-weight:700;color:var(--malam);white-space:nowrap}
.ur-subjek{font-weight:700;font-size:.92rem;color:var(--malam);line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ur-bar{height:7px;border-radius:99px;background:#e3e5ef;overflow:hidden}
.ur-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9F8CFF,#2ED3A2)}
.ur-meta{font-size:.74rem;color:var(--kelabu)}
.ur-kini{font-size:.78rem;color:var(--malam);background:#fff;border-radius:10px;padding:6px 8px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ur-kini b{color:var(--ungu,#6D4AFF);margin-right:4px}
.ur-kini.kosong{color:var(--kelabu);font-style:italic}
.ur-tag{font-size:.68rem;color:#8a5a00;background:#fff3d1;border-radius:99px;padding:2px 8px;align-self:flex-start}
.ur-item.ur-belum{background:transparent;border:1.5px dashed #cfd3e6;justify-content:center}
.ur-item.ur-belum .ur-tambah{font-size:.8rem;font-weight:700;color:var(--ungu,#6D4AFF)}
@media (max-width:700px){.ur-grid{grid-template-columns:minmax(0,1fr)}}`;
  document.head.append(gaya);

  const en = () => window.I18N?.bahasa?.() === "en";
  const T = (ms, eng) => (en() ? eng : ms);
  const kunci = (kelas, subjek) => kelas + "|" + subjek;
  const pautan = (kelas, subjek) => `#rpt?k=${encodeURIComponent(kunci(kelas, subjek))}`;
  const susun = (a, b) => a.kelas.localeCompare(b.kelas, "ms", { numeric: true }) || a.subjek_nama.localeCompare(b.subjek_nama, "ms");

  async function kadRpt() {
    const baris = semak(await sb.from("rpt").select("kelas,subjek_nama,minggu,tema,tajuk,sk_ids,sk_teks")
      .eq("user_id", S.user.id).eq("tahun", TAHUN).order("minggu").limit(5000));
    const jm = S.sesi ? jumlahMinggu() : 0, mK = mingguSemasa();
    // Minggu persekolahan: minggu yang bukan cuti sepanjang minggu (cuti penggal, cuti pertengahan tahun)
    const hs = hariSekolah();
    const mingguSekolah = Array.from({ length: jm }, (_, i) => i + 1).filter((m) => hs.some((h) => !cutiPada(tarikhHari(m, h)))).length;

    // Kumpul ikut kelas + subjek
    const kump = new Map();
    baris.forEach((r) => {
      const k = kunci(r.kelas, r.subjek_nama);
      if (!kump.has(k)) kump.set(k, { kelas: r.kelas, subjek_nama: r.subjek_nama, minggu: [] });
      kump.get(k).minggu.push(r);
    });
    const dalamJadual = new Set(S.jadual.map((j) => kunci(j.kelas, j.subjek_nama)));
    const simpan = [...kump.values()].sort((a, b) => !dalamJadual.has(kunci(a.kelas, a.subjek_nama)) - !dalamJadual.has(kunci(b.kelas, b.subjek_nama)) || susun(a, b));
    const belum = [...new Map(S.jadual.filter((j) => !kump.has(kunci(j.kelas, j.subjek_nama))).map((j) => [kunci(j.kelas, j.subjek_nama), j])).values()].sort(susun);

    const jubin = (g) => {
      const diisi = g.minggu.filter((r) => (r.tema || "").trim() || (r.tajuk || "").trim() || (r.sk_ids || []).length || (r.sk_teks || "").trim());
      const adaSk = g.minggu.filter((r) => (r.sk_ids || []).length || (r.sk_teks || "").trim()).length;
      const jumlah = mingguSekolah || Math.max(0, ...g.minggu.map((r) => r.minggu));
      const peratus = jumlah ? Math.min(100, Math.round((diisi.length / jumlah) * 100)) : 0;
      // Minggu semasa; jika kosong (cth. minggu orientasi), minggu seterusnya yang ada tema/tajuk
      const teksM = (r) => [r.tema, r.tajuk].map((x) => (x || "").trim()).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" · ");
      const kini = g.minggu.find((r) => r.minggu >= mK && teksM(r));
      const teksKini = kini ? teksM(kini) : "";
      const luar = !dalamJadual.has(kunci(g.kelas, g.subjek_nama));
      return `<a class="ur-item" href="${pautan(g.kelas, g.subjek_nama)}" title="${esc(T("Buka RPT", "Open plan"))}">
        <div class="ur-atas"><span class="ur-kelas no-i18n">${esc(g.kelas)}</span><span class="ur-peratus" title="${esc(T("Minggu diisi / minggu persekolahan", "Weeks filled / school weeks"))}">${Math.min(diisi.length, jumlah)}/${jumlah}</span></div>
        <div class="ur-subjek no-i18n">${esc(g.subjek_nama)}</div>
        <div class="ur-bar"><i style="width:${peratus}%"></i></div>
        <div class="ur-meta">${T(`${diisi.length} minggu diisi · ${adaSk} minggu ada SK`, `${diisi.length} weeks filled · ${adaSk} weeks with SK`)}</div>
        <div class="ur-kini${teksKini ? "" : " kosong"}"><b>M${kini ? kini.minggu : mK}</b><span class="no-i18n" dir="auto">${teksKini ? esc(teksKini) : esc(T("Tiada tema/tajuk minggu ini", "No topic set for this week"))}</span></div>
        ${luar ? `<span class="ur-tag">${T("Tiada dalam jadual waktu", "Not in timetable")}</span>` : ""}
      </a>`;
    };
    const jubinBelum = (j) => `<a class="ur-item ur-belum" href="${pautan(j.kelas, j.subjek_nama)}">
        <div class="ur-atas"><span class="ur-kelas no-i18n">${esc(j.kelas)}</span></div>
        <div class="ur-subjek no-i18n">${esc(j.subjek_nama)}</div>
        <div class="ur-meta">${T("Belum ada RPT disimpan", "No plan saved yet")}</div>
        <span class="ur-tambah">${T("+ Sediakan RPT", "+ Prepare plan")}</span></a>`;

    const kepala = `<div class="ut-kepala"><h2><span>📘</span> ${T("RPT Tahunan saya", "My yearly plans")}</h2><a href="#rpt">${T("Urus RPT →", "Manage plans →")}</a></div>`;
    let isi;
    if (!simpan.length && !belum.length) {
      isi = `<div class="ut-kosong">${T(`Belum ada RPT disimpan. <a href="#jadual">Masukkan jadual waktu</a> dahulu, kemudian jana RPT di halaman <a href="#rpt">RPT Tahunan</a>.`,
        `No yearly plan saved yet. <a href="#jadual">Enter your timetable</a> first, then generate one on the <a href="#rpt">Yearly Plan</a> page.`)}</div>`;
    } else if (!simpan.length) {
      isi = `<div class="ut-kosong" style="margin-bottom:10px">${T("Belum ada RPT disimpan. Pilih kelas di bawah untuk jana dengan AI atau guna RPT siap.",
        "No yearly plan saved yet. Pick a class below to generate one with AI or use a ready-made plan.")}</div><div class="ur-grid">${belum.map(jubinBelum).join("")}</div>`;
    } else {
      isi = `<p class="ur-ringkas">${T(`<b>${simpan.length} RPT</b> disimpan untuk sesi ${TAHUN}${belum.length ? ` · <b>${belum.length}</b> kelas belum ada RPT` : ""}`,
        `<b>${simpan.length} plan${simpan.length > 1 ? "s" : ""}</b> saved for session ${TAHUN}${belum.length ? ` · <b>${belum.length}</b> class${belum.length > 1 ? "es" : ""} without a plan` : ""}`)}</p>
        <div class="ur-grid">${simpan.map(jubin).join("")}${belum.map(jubinBelum).join("")}</div>`;
    }
    return `<div class="kad ur-kad" id="urRpt">${kepala}${isi}</div>`;
  }

  /* ---------- Halaman RPT: RPT tersimpan yang tiada lagi dalam jadual waktu masih boleh dibuka ----------
   * LALUAN.rpt asal membina tab daripada S.jadual secara serentak (sebelum await pertama). Tambah pasangan
   * kelas+subjek daripada RPT tersimpan ke S.jadual hanya semasa panggilan itu, kemudian pulihkan serta-merta. */
  const asalRpt = LALUAN.rpt;
  if (asalRpt) LALUAN.rpt = async (...a) => {
    let luar = [];
    try {
      const ada = new Set(S.jadual.map((j) => kunci(j.kelas, j.subjek_nama)));
      const rows = semak(await sb.from("rpt").select("kelas,subjek_nama,subjek_id").eq("user_id", S.user.id).eq("tahun", TAHUN).limit(5000));
      luar = [...new Map(rows.filter((r) => !ada.has(kunci(r.kelas, r.subjek_nama))).map((r) => [kunci(r.kelas, r.subjek_nama), r])).values()].sort(susun);
    } catch (e) { console.warn("rpt-utama", e); }
    const asalJadual = S.jadual;
    if (luar.length) S.jadual = [...asalJadual, ...luar.map((r) => ({ kelas: r.kelas, subjek_nama: r.subjek_nama, subjek_id: r.subjek_id, luarJadual: true }))];
    let p;
    try { p = asalRpt(...a); } finally { S.jadual = asalJadual; }
    const r = await p;
    const set = new Set(luar.map((x) => kunci(x.kelas, x.subjek_nama)));
    $$("#app .tab button").forEach((b) => { if (set.has(b.dataset.k)) { b.title = T("Tiada dalam jadual waktu", "Not in timetable"); b.insertAdjacentText("beforeend", " 🗂️"); } });
    return r;
  };

  /* ---------- Sisip ke halaman Utama (selepas Maklumat Guru / Maklumat Am) ---------- */
  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const [r, html] = await Promise.all([asalUtama(...a), kadRpt().catch((e) => { console.warn("rpt-utama", e); return ""; })]);
    if (!html || $("#urRpt")) return r;
    const lepas = $("#app .mk-grid") || $("#app .ut-semak") || $("#app .ut-hero");
    if (lepas) lepas.insertAdjacentHTML("afterend", html);
    return r;
  };
})();
