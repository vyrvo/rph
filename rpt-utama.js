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
@media (max-width:700px){.ur-grid{grid-template-columns:minmax(0,1fr)}}
.ur-modal{position:fixed;inset:0;z-index:1000;background:rgba(17,22,51,.55);display:flex;align-items:center;justify-content:center;padding:2vh 2vw}
.ur-modal-kotak{background:#fff;border-radius:16px;width:min(1100px,96vw);height:94vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(17,22,51,.35)}
.ur-modal-atas{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid #E3E5EF}
.ur-modal-atas b{color:var(--malam);font-size:.92rem;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ur-modal-atas .baris{display:flex;gap:6px;flex-wrap:wrap}
.ur-modal-isi{flex:1;overflow:auto;background:#EEF0F6}
.ur-modal-isi iframe{width:100%;height:100%;border:0;display:block}
.ur-modal-isi .ur-ralat{padding:24px;color:var(--merah)}
.ur-hal{padding:12px;display:flex;flex-direction:column;gap:12px;align-items:center}
.ur-hal img{width:100%;max-width:1047px;background:#fff;box-shadow:0 2px 10px rgba(17,22,51,.15)}
.ur-buang-nota{font-size:.78rem;color:#8a5a00}
.urp-hal{position:relative;width:1047px;height:718px;box-sizing:border-box;background:#fff;color:#000;font:10.5px/1.35 Arial,"Noto Sans",sans-serif;overflow:hidden;margin-bottom:20px}
.urp-kepala{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.urp-kepala img{height:46px}
.urp-kepala h2{margin:0;font-size:15px;letter-spacing:.02em}
.urp-kepala div div{font-size:11px}
.urp-info{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:11px}
.urp-info th,.urp-info td{border:1px solid #444;padding:3px 6px;text-align:left}
.urp-info th{background:#e6e6e6;width:110px}
.urp-sambung{font-size:10px;color:#444;margin-bottom:4px}
.urp-jadual{width:100%;border-collapse:collapse;table-layout:fixed}
.urp-jadual th,.urp-jadual td{border:1px solid #444;padding:3px 5px;vertical-align:top;word-wrap:break-word;overflow-wrap:anywhere}
.urp-jadual thead th{background:#d9d9d9;text-align:center}
.urp-jadual td.urp-m{text-align:center;white-space:nowrap}
.urp-jadual td.urp-m small{display:block;color:#333}
.urp-jadual tr.urp-cuti td{background:#f1f1f1;font-style:italic}
.urp-cuti-nota{display:block;font-size:9px;color:#555;white-space:normal}
.urp-kaki{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;font-size:9px;color:#555;border-top:1px solid #bbb;padding-top:3px}`;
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
      return `<a class="ur-item ur-pdf" href="${pautan(g.kelas, g.subjek_nama)}" data-kelas="${esc(g.kelas)}" data-subjek="${esc(g.subjek_nama)}" title="${esc(T("Lihat PDF", "View PDF"))}">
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
      isi = `<p class="ur-ringkas">${T(`<b>${simpan.length} RPT</b> disimpan untuk sesi ${TAHUN}${belum.length ? ` · <b>${belum.length}</b> kelas belum ada RPT` : ""} · tekan RPT untuk lihat PDF`,
        `<b>${simpan.length} plan${simpan.length > 1 ? "s" : ""}</b> saved for session ${TAHUN}${belum.length ? ` · <b>${belum.length}</b> class${belum.length > 1 ? "es" : ""} without a plan` : ""} · tap a plan to view it as PDF`)}</p>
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
    const bil = new Map();
    try {
      const ada = new Set(S.jadual.map((j) => kunci(j.kelas, j.subjek_nama)));
      const rows = semak(await sb.from("rpt").select("kelas,subjek_nama,subjek_id").eq("user_id", S.user.id).eq("tahun", TAHUN).limit(5000));
      rows.forEach((r) => { const k = kunci(r.kelas, r.subjek_nama); bil.set(k, (bil.get(k) || 0) + 1); });
      luar = [...new Map(rows.filter((r) => !ada.has(kunci(r.kelas, r.subjek_nama))).map((r) => [kunci(r.kelas, r.subjek_nama), r])).values()].sort(susun);
    } catch (e) { console.warn("rpt-utama", e); }
    const asalJadual = S.jadual;
    if (luar.length) S.jadual = [...asalJadual, ...luar.map((r) => ({ kelas: r.kelas, subjek_nama: r.subjek_nama, subjek_id: r.subjek_id, luarJadual: true }))];
    let p;
    try { p = asalRpt(...a); } finally { S.jadual = asalJadual; }
    const r = await p;
    const set = new Set(luar.map((x) => kunci(x.kelas, x.subjek_nama)));
    $$("#app .tab button").forEach((b) => { if (set.has(b.dataset.k)) { b.title = T("Tiada dalam jadual waktu", "Not in timetable"); b.insertAdjacentText("beforeend", " 🗂️"); } });
    pasangButangBuang(bil, set);
    return r;
  };

  /* ---------- Buang RPT yang tidak digunakan (padam terus daripada jadual rpt; RPH tidak terjejas) ---------- */
  function pasangButangBuang(bil, luarSet) {
    const k = $("#app .tab button.aktif")?.dataset.k;
    const n = k ? bil.get(k) || 0 : 0;
    const tempat = $("#bAIrpt")?.closest(".baris");
    if (!k || !n || !tempat || $("#bBuangRpt")) return;
    const i = k.indexOf("|"), kelas = k.slice(0, i), subjek = k.slice(i + 1), luar = luarSet.has(k);
    tempat.insertAdjacentHTML("beforeend", `<button class="btn merah" id="bBuangRpt" type="button">🗑️ ${T("Buang RPT ini", "Delete this plan")}</button>
      ${luar ? `<span class="ur-buang-nota">${T("Kelas ini tiada dalam jadual waktu. Buang jika tidak digunakan lagi.", "This class is not in your timetable. Delete it if you no longer use it.")}</span>` : ""}`);
    $("#bBuangRpt").onclick = (e) => cuba(async () => {
      const mesej = T(`Buang RPT ${kelas} · ${subjek}?\n\n${n} minggu yang disimpan akan dipadam terus dan tidak boleh dipulihkan. RPH yang sudah dijana tidak terjejas.`,
        `Delete the plan for ${kelas} · ${subjek}?\n\n${n} saved weeks will be deleted permanently and cannot be restored. Lesson plans already generated are not affected.`)
        + (S.status && !S.status.aktif ? T("\n\nAkaun anda tidak aktif, jadi RPT baharu tidak boleh disimpan selepas ini.", "\n\nYour account is inactive, so you cannot save a new plan afterwards.") : "");
      if (!confirm(mesej)) return;
      const { error, count } = await sb.from("rpt").delete({ count: "exact" }).eq("user_id", S.user.id).eq("tahun", TAHUN).eq("kelas", kelas).eq("subjek_nama", subjek);
      if (error) throw error;
      toast(T(`RPT ${kelas} · ${subjek} dibuang (${count ?? n} minggu)`, `Plan for ${kelas} · ${subjek} deleted (${count ?? n} weeks)`));
      if (luar && location.hash !== "#rpt") location.hash = "#rpt";
      else await LALUAN.rpt();
    }, e.target);
  }

  /* ---------- PDF RPT (dijana dalam pelayar, A4 landskap) ---------- */
  const LIB = [
    ["html2canvas", "https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.11/dist/html2canvas-pro.min.js"],
    ["jspdf", "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"],
  ];
  let sediaLib = null;
  const muatLib = () => sediaLib || (sediaLib = (async () => {
    for (const [g, src] of LIB) {
      if (window[g]) continue;
      await new Promise((ok, gagal) => {
        const s = document.createElement("script"); s.src = src; s.onload = ok;
        s.onerror = () => gagal(new Error(T("Gagal muat pustaka PDF. Semak sambungan internet.", "Could not load the PDF library. Check your connection.")));
        document.head.append(s);
      });
    }
  })().catch((e) => { sediaLib = null; throw e; }));

  const LEBAR = 1047, TINGGI = 718, KAKI = 22; // 277 × 190 mm (A4 landskap, margin 10 mm)
  const tarikhPendek = (d) => d.split("-").reverse().slice(0, 2).join("/");

  async function barisRpt(kelas, subjek) {
    const rows = semak(await sb.from("rpt").select("*").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("kelas", kelas).eq("subjek_nama", subjek).order("minggu"));
    const subjekId = rows.find((r) => r.subjek_id)?.subjek_id || S.jadual.find((j) => j.kelas === kelas && j.subjek_nama === subjek)?.subjek_id;
    const senaraiSk = rows.some((r) => !(r.sk_teks || "").trim() && (r.sk_ids || []).length) ? await dskp(subjekId).catch(() => []) : [];
    return { rows, senaraiSk };
  }

  function htmlBaris(rows, senaraiSk) {
    const jm = S.sesi ? jumlahMinggu() : Math.max(0, ...rows.map((r) => r.minggu));
    const hs = hariSekolah();
    return Array.from({ length: jm }, (_, i) => {
      const m = i + 1, b = rows.find((x) => x.minggu === m) || {};
      let julat = "", cutiMinggu = null, cutiSebahagian = null;
      if (S.sesi) {
        julat = `${tarikhPendek(tarikhHari(m, hs[0]))}–${tarikhPendek(tarikhHari(m, hs[hs.length - 1]))}`;
        const c = hs.map((h) => cutiPada(tarikhHari(m, h)));
        if (c.every(Boolean)) cutiMinggu = c[0]; else cutiSebahagian = c.find(Boolean);
      }
      const tema = (b.tema || "").trim(), tajuk = (b.tajuk || "").trim();
      const sk = (b.sk_teks || "").trim()
        || senaraiSk.filter((k) => (b.sk_ids || []).includes(k.id)).map((k) => `${k.kod} ${k.huraian}`).join("\n");
      const ada = tema || tajuk || sk || (b.catatan || "").trim();
      const sel = `<td class="urp-m"><b>M${m}</b>${julat ? `<small>${julat}</small>` : ""}${cutiSebahagian ? `<span class="urp-cuti-nota">${esc(cutiSebahagian.nama)}</span>` : ""}</td>`;
      if (cutiMinggu && !ada) return `<tr class="urp-cuti">${sel}<td colspan="3">${esc(cutiMinggu.nama)}</td></tr>`;
      return `<tr${cutiMinggu ? ' class="urp-cuti"' : ""}>${sel}
        <td dir="auto">${tema ? `<b>${nl(tema)}</b>` : ""}${tema && tajuk && tajuk !== tema ? "<br>" : ""}${tajuk && tajuk !== tema ? nl(tajuk) : ""}${cutiMinggu ? `<br><i>${esc(cutiMinggu.nama)}</i>` : ""}</td>
        <td dir="auto">${nl(sk)}</td><td dir="auto">${nl(b.catatan || "")}</td></tr>`;
    });
  }

  // Bahagikan baris kepada muka surat A4 ikut ketinggian sebenar
  function binaHalaman(kelas, subjek, baris) {
    const sek = S.sekolah;
    const bekas = document.createElement("div");
    bekas.className = "no-i18n";
    bekas.style.cssText = `position:fixed;left:-20000px;top:0;width:${LEBAR}px`;
    document.body.append(bekas);
    const thead = `<thead><tr><th style="width:88px">${T("Minggu", "Week")}</th><th style="width:30%">Tema / Tajuk</th><th>Standard Kandungan</th><th style="width:18%">Catatan</th></tr></thead>`;
    const kepala = `<div class="urp-kepala">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" crossorigin="anonymous" alt="">` : ""}
      <div><h2>RANCANGAN PENGAJARAN TAHUNAN (RPT) ${TAHUN}</h2><div>${esc(sek?.nama || S.profil?.tetapan?.nama_sekolah || "")}</div></div></div>
      <table class="urp-info"><tr><th>Kelas</th><td dir="auto">${esc(kelas)}</td><th>Mata pelajaran</th><td dir="auto">${esc(subjek)}</td></tr>
      <tr><th>Guru</th><td colspan="3">${esc(S.profil?.nama || "")}</td></tr></table>`;
    const sambung = `<div class="urp-sambung">RPT ${TAHUN} · ${esc(kelas)} · ${esc(subjek)} (${T("sambungan", "continued")})</div>`;
    const halBaru = (pertama) => {
      const h = document.createElement("div"); h.className = "urp-hal";
      h.innerHTML = `${pertama ? kepala : sambung}<table class="urp-jadual">${thead}<tbody></tbody></table><div class="urp-kaki"></div>`;
      bekas.append(h); return h;
    };
    const penuh = (h) => { const t = h.querySelector(".urp-jadual"); return t.offsetTop + t.offsetHeight > TINGGI - KAKI; };
    // Huraikan semua baris dalam konteks <table> penuh, kemudian pindahkan satu demi satu
    const tmp = document.createElement("template");
    tmp.innerHTML = `<table><tbody>${baris.join("")}</tbody></table>`;
    let hal = halBaru(true); const semua = [hal];
    [...tmp.content.querySelectorAll("tbody > tr")].forEach((tr) => {
      const tb = hal.querySelector(".urp-jadual > tbody");
      tb.append(tr);
      if (tb.rows.length > 1 && penuh(hal)) {
        tr.remove();
        hal = halBaru(false); semua.push(hal);
        hal.querySelector(".urp-jadual > tbody").append(tr);
      }
    });
    semua.forEach((h, i) => { h.querySelector(".urp-kaki").innerHTML = `<span>Dijana oleh Vyrvo RPH</span><span>${T("Muka surat", "Page")} ${i + 1} / ${semua.length}</span>`; });
    return { bekas, semua };
  }

  async function janaPdfRpt(kelas, subjek) {
    const [{ rows, senaraiSk }] = await Promise.all([barisRpt(kelas, subjek), muatLib()]);
    if (!rows.length) throw new Error(T("RPT ini sudah tiada.", "This plan no longer exists."));
    const { bekas, semua } = binaHalaman(kelas, subjek, htmlBaris(rows, senaraiSk));
    try {
      await document.fonts?.ready;
      await Promise.all([...bekas.querySelectorAll("img")].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))));
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape", compress: true });
      const gambar = [];
      for (let i = 0; i < semua.length; i++) {
        const kanvas = await html2canvas(semua[i], { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false, width: LEBAR, height: TINGGI });
        const url = kanvas.toDataURL("image/jpeg", 0.9);
        if (i) pdf.addPage("a4", "landscape");
        pdf.addImage(url, "JPEG", 10, 10, 277, 190);
        gambar.push(url);
      }
      return { blob: pdf.output("blob"), gambar, muka: semua.length };
    } finally { bekas.remove(); }
  }

  function bukaPdf(kelas, subjek) {
    $(".ur-modal")?.remove();
    const m = document.createElement("div");
    m.className = "ur-modal no-print";
    m.innerHTML = `<div class="ur-modal-kotak" role="dialog" aria-modal="true">
      <div class="ur-modal-atas"><b class="no-i18n" dir="auto">RPT ${TAHUN} · ${esc(kelas)} · ${esc(subjek)}</b>
        <span class="baris"><a class="btn kecil" id="urMuatTurun" hidden>⬇️ ${T("Muat turun PDF", "Download PDF")}</a>
        <a class="btn kecil garis" id="urSunting" href="${pautan(kelas, subjek)}">✏️ ${T("Sunting RPT", "Edit plan")}</a>
        <button class="btn kecil garis" id="urTutup" type="button">✕ ${T("Tutup", "Close")}</button></span></div>
      <div class="ur-modal-isi"><div class="muat">${T("Menyediakan PDF…", "Preparing PDF…")}</div></div></div>`;
    document.body.append(m);
    let url = null;
    const kekunci = (e) => { if (e.key === "Escape") tutup(); };
    const tutup = () => { m.remove(); document.removeEventListener("keydown", kekunci); if (url) setTimeout(() => URL.revokeObjectURL(url), 1000); };
    document.addEventListener("keydown", kekunci);
    m.addEventListener("click", (e) => { if (e.target === m) tutup(); });
    $("#urTutup", m).onclick = tutup;
    $("#urSunting", m).addEventListener("click", tutup);
    const isi = $(".ur-modal-isi", m);
    janaPdfRpt(kelas, subjek).then(({ blob, gambar }) => {
      if (!m.isConnected) return;
      url = URL.createObjectURL(blob);
      const muat = $("#urMuatTurun", m);
      muat.href = url; muat.download = `RPT ${TAHUN} ${kelas} ${subjek}.pdf`.replace(/[\\/:*?"<>|]+/g, " ");
      muat.hidden = false;
      // Pelayar dengan pemapar PDF (komputer): papar PDF sebenar. Telefon: papar gambar setiap muka surat.
      isi.innerHTML = navigator.pdfViewerEnabled && window.innerWidth > 700
        ? `<iframe src="${url}#view=FitH" title="PDF RPT"></iframe>`
        : `<div class="ur-hal">${gambar.map((g, i) => `<img src="${g}" alt="${T("Muka surat", "Page")} ${i + 1}">`).join("")}</div>`;
    }).catch((e) => {
      console.error("PDF RPT:", e);
      if (m.isConnected) isi.innerHTML = `<p class="ur-ralat">${esc(T("PDF tidak dapat disediakan: ", "Could not prepare the PDF: ") + (e?.message || String(e)))}</p>`;
    });
  }
  window.RPT_PDF = { janaPdfRpt, bukaPdf };

  /* ---------- Sisip ke halaman Utama (selepas Maklumat Guru / Maklumat Am) ---------- */
  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const [r, html] = await Promise.all([asalUtama(...a), kadRpt().catch((e) => { console.warn("rpt-utama", e); return ""; })]);
    if (!html || $("#urRpt")) return r;
    const lepas = $("#app .mk-grid") || $("#app .ut-semak") || $("#app .ut-hero");
    if (lepas) lepas.insertAdjacentHTML("afterend", html);
    $$("#urRpt a.ur-pdf").forEach((a) => a.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; // buka tab baharu: terus ke halaman RPT
      e.preventDefault();
      bukaPdf(a.dataset.kelas, a.dataset.subjek);
    }));
    return r;
  };
})();
