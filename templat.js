/* Vyrvo RPH — Templat RPH sekolah
 * - Admin sistem: Sekolah → Templat RPH. Pilih bahagian yang dipaparkan dalam cetakan/PDF RPH, dengan pratonton langsung.
 * - Cetakan (cetak()) mengikut templat sekolah. Guru individu guna templat lalai (semua bahagian).
 * - Bahasa Arab & Pendidikan Islam (Jawi): teks tulisan Arab mengalir kanan-ke-kiri dalam setiap ruangan,
 *   manakala susun atur borang kekal bermula dari kiri. Pilihan "susun atur kanan-ke-kiri penuh" tersedia.
 * Dimuatkan selepas app.js & sekolah.js.
 */
"use strict";
(() => {
  const fon = document.createElement("link");
  fon.rel = "stylesheet"; fon.href = "https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600&display=swap";
  document.head.append(fon);
  const gaya = document.createElement("style");
  gaya.textContent = `
.rph-cetak .arab,.rph-cetak [dir=rtl]{font-family:"Noto Naskh Arabic","Traditional Arabic",Arial,sans-serif;font-size:11.5pt;line-height:1.7}
.rph-cetak td[dir=auto]{unicode-bidi:plaintext}
.rph-cetak.rtl-penuh th,.rph-cetak.rtl-penuh td{text-align:right}
.rph-cetak.rtl-penuh .kepala{flex-direction:row-reverse;text-align:right}
.tp-susun{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:16px;align-items:start}
.tp-kumpulan{margin:0 0 14px}
.tp-kumpulan h3{margin:0 0 6px;font-size:.78rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--kelabu)}
.tp-suis{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 2px;border-bottom:1px solid var(--garis,#E3E5EF);font-size:.88rem;margin:0;cursor:pointer}
.tp-suis input{width:auto;margin:0;accent-color:var(--ungu,#6d4aff);transform:scale(1.15)}
.tp-suis.wajib{opacity:.55;cursor:default}
.tp-pratonton{position:sticky;top:12px}
.tp-alat{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px}
.tp-alat select{width:auto;margin:0}
.tp-kertas{background:#fff;border:1px solid var(--garis,#E3E5EF);border-radius:12px;box-shadow:0 6px 24px rgba(17,22,51,.08);padding:28px 30px;max-height:78vh;overflow:auto}
.tp-kertas .rph-cetak{max-width:760px;margin:0 auto}
@media (max-width:980px){.tp-susun{grid-template-columns:1fr}.tp-pratonton{position:static}}`;
  document.head.append(gaya);

  /* ---------- Definisi bahagian ---------- */
  const BAHAGIAN = [
    ["Kepala", [["logo", "Logo sekolah"], ["nama_sekolah", "Nama sekolah"]]],
    ["Maklumat kelas", [["asas", "Tarikh, masa, kelas & subjek", true], ["minggu", "Minggu"], ["murid", "Bilangan murid"], ["tema", "Tema / Unit"], ["tajuk", "Tajuk"]]],
    ["Kurikulum", [["sk", "Standard Kandungan"], ["sp", "Standard Pembelajaran"], ["objektif", "Objektif"], ["kriteria", "Kriteria kejayaan"], ["tp", "Tahap Penguasaan (TP)"]]],
    ["Aktiviti", [["induksi", "Set induksi"], ["aktiviti", "Langkah aktiviti"], ["penutup", "Penutup"]]],
    ["Elemen", [["bbm", "BBM"], ["emk", "EMK"], ["nilai", "Nilai murni"], ["kbat", "KBAT / i-Think"], ["pak21", "PAK21"], ["pentaksiran", "Pentaksiran"]]],
    ["Penutup", [["refleksi", "Refleksi & tindakan susulan"], ["ulasan", "Ulasan penyemak"], ["tandatangan", "Ruang tandatangan"], ["kaki", "Nota \"Dijana oleh Vyrvo RPH\""]]],
  ];
  const LALAI = Object.fromEntries(BAHAGIAN.flatMap(([, s]) => s.map(([k]) => [k, true])));
  const templat = (sumber) => {
    const t = sumber || S.sekolah?.templat_rph || {};
    return { tajuk: t.tajuk || "RANCANGAN PENGAJARAN HARIAN (RPH)", rtl_penuh: !!t.rtl_penuh, label_bahasa: t.label_bahasa !== false, medan: { ...LALAI, ...(t.medan || {}), asas: true } };
  };
  const subjekArab = (r) => /arab|islam|jawi|quran|عرب|اسلام|ڤنديديقن/i.test(`${r.subjek_nama || ""}`);
  const kunciL = (s) => String(s || "").toUpperCase().replace(/\s+/g, " ").trim();
  const PETA_L = typeof LABEL_SUBJEK === "object" ? Object.fromEntries(Object.entries(LABEL_SUBJEK).map(([k, v]) => [kunciL(k), v])) : {};
  const labelUntuk = (nama) => PETA_L[kunciL(nama)] || null;
  const adaArab = (s) => /[؀-ۿ]/.test(s || "");

  /* ---------- Bina satu halaman RPH ---------- */
  function binaHalaman(r, t, sek, guru) {
    const M = t.medan, arab = subjekArab(r), rtl = arab && t.rtl_penuh, L = t.label_bahasa ? labelUntuk(r.subjek_nama) : null;
    const lb = (k, bm) => { const x = k === "_th" ? `${L.tarikh} / ${L.hari || ""}` : L?.[k]; if (!x || x.toUpperCase() === bm.toUpperCase()) return bm; if (/[A-Za-z]/.test(x) && /[^\x00-\x7F]/.test(x)) return esc(x);
      return `<span${adaArab(x) ? ' class="arab" dir="rtl"' : ""}>${esc(x)}</span><br><small style="font-weight:400">${bm}</small>`; };
    const sel = (v, html) => `<td colspan="3"${arab || adaArab(v) ? ' dir="auto"' : ""}${adaArab(v) ? ' class="arab"' : ""}>${html}</td>`;
    const baris = (k, label, v, html = nl(v || "-")) => (M[k] ? `<tr><th>${lb(k === "induksi" || k === "penutup" ? "_" : k, label)}</th>${sel(v, html)}</tr>` : "");
    const pasang = (a, b) => {
      const s = [a, b].filter((x) => M[x[0]]);
      if (!s.length) return "";
      if (s.length === 1) return `<tr><th>${s[0][1]}</th><td colspan="3">${s[0][2]}</td></tr>`;
      return `<tr><th>${s[0][1]}</th><td>${s[0][2]}</td><th style="width:14%">${s[1][1]}</th><td>${s[1][2]}</td></tr>`;
    };
    const minggu = r.minggu ?? mingguKe(r.tarikh);
    const refleksi = r.tidak_dilaksanakan ? `<b>PdP tidak dilaksanakan:</b> ${esc(r.sebab_tidak || "")}` :
      `${r.murid_capai != null ? `${r.murid_capai}/${r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))} murid mencapai objektif. ` : ""}${nl(r.refleksi || "")}`;
    return `<div class="halaman rph-cetak${rtl ? " rtl-penuh" : ""}"${rtl ? ' dir="rtl"' : ""}>
    ${M.logo || M.nama_sekolah || t.tajuk ? `<div class="kepala">${M.logo && sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div>
      <h2>${esc(t.tajuk)}</h2>${M.nama_sekolah ? `<div>${esc(sek?.nama || guru.tetapan?.nama_sekolah || "")}</div>` : ""}</div></div>` : ""}
    <table>
      <tr><th>${L?.tarikh ? lb("_th", "Tarikh / Hari") : "Tarikh / Hari"}</th><td${M.minggu ? "" : ' colspan="3"'}>${tarikhBM(r.tarikh)}</td>${M.minggu ? `<th style="width:14%">${lb("minggu", "Minggu")}</th><td>${minggu ?? "-"}</td>` : ""}</tr>
      <tr><th>${lb("masa", "Masa")}</th><td>${masa(r.masa_mula)} – ${masa(r.masa_tamat)}</td><th style="width:14%">${lb("kelas", "Kelas")}</th><td>${esc(r.kelas)}</td></tr>
      <tr><th>${lb("subjek", "Mata pelajaran")}</th><td${M.murid ? "" : ' colspan="3"'}>${esc(r.subjek_nama)}</td>${M.murid ? `<th>Murid</th><td>${r.bilangan_murid ?? "-"}</td>` : ""}</tr>
      ${baris("tema", "Tema / Unit", r.tema, esc(r.tema || "-"))}
      ${baris("tajuk", "Tajuk", r.tajuk, esc(r.tajuk || "-"))}
      ${baris("sk", "Standard Kandungan", r.sk_teks)}
      ${baris("sp", "Standard Pembelajaran", r.sp_teks)}
      ${baris("objektif", "Objektif", r.objektif)}
      ${baris("kriteria", "Kriteria Kejayaan", r.kriteria_kejayaan)}
      ${baris("induksi", "Set Induksi", r.set_induksi)}
      ${M.aktiviti ? (r.aktiviti || []).map((a) => `<tr><th>${esc(a.langkah)}</th>${sel(a.isi, `${nl(a.isi)}${a.catatan ? `<br><i>${esc(a.catatan)}</i>` : ""}`)}</tr>`).join("") : ""}
      ${baris("penutup", "Penutup", r.penutup)}
      ${M.bbm ? `<tr><th>${lb("bbm", "BBM")}</th><td colspan="3">${senaraiCetak(r.bbm)}</td></tr>` : ""}
      ${pasang(["emk", lb("emk", "EMK"), senaraiCetak(r.emk)], ["nilai", lb("nilai", "Nilai"), senaraiCetak(r.nilai)])}
      ${pasang(["kbat", lb("kbat", "KBAT / i-Think"), senaraiCetak(r.kbat)], ["pak21", "PAK21", senaraiCetak(r.pak21)])}
      ${pasang(["pentaksiran", lb("pentaksiran", "Pentaksiran"), senaraiCetak(r.pentaksiran)], ["tp", lb("tp", "TP"), r.tp_sasaran?.length ? r.tp_sasaran.map((x) => "TP" + x).join(", ") : "-"])}
      ${M.refleksi ? `<tr><th>${lb("refleksi", "Refleksi")}</th>${sel(r.refleksi, `${refleksi}${r.tindakan_susulan ? `<br><b>${L?.susulan ? esc(L.susulan) : "Tindakan susulan"}:</b> ${nl(r.tindakan_susulan)}` : ""}`)}</tr>` : ""}
      ${M.ulasan && r.ulasan_penyemak ? `<tr><th>Ulasan penyemak</th><td colspan="3">${nl(r.ulasan_penyemak)}</td></tr>` : ""}
    </table>
    ${M.tandatangan ? `<div class="tandatangan"><div>Disediakan oleh:<br><br>…………………………<br>${esc(guru.nama || "")}<br>${esc(guru.jawatan || "")}</div>
      <div>Disemak oleh:<br>${r.status === "disahkan" ? `<b>✔ DISAHKAN ${r.disemak_pada ? new Date(r.disemak_pada).toLocaleDateString("ms-MY") : ""}</b><br>` : "<br>"}…………………………<br>${esc(sek?.nama_gb || "Guru Besar / Pengetua / PK")}</div></div>` : ""}
    ${M.kaki ? `<div class="kaki">Dijana oleh Vyrvo RPH</div>` : ""}
  </div>`;
  }

  // Ganti fungsi cetak asal
  cetak = function (senarai) {
    if (!senarai?.length) return toast("Tiada RPH untuk dicetak", true);
    const t = templat();
    $("#cetak").innerHTML = senarai.map((r) => binaHalaman(r, t, S.sekolah, S.profil)).join("");
    setTimeout(() => window.print(), 300);
  };

  /* ---------- Contoh untuk pratonton ---------- */
  const CONTOH = {
    bm: { tarikh: `${TAHUN}-03-10`, minggu: 10, masa_mula: "08:00", masa_tamat: "09:00", kelas: "4 Bestari", subjek_nama: "Bahasa Melayu", bilangan_murid: 32,
      tema: "Kebersihan dan Kesihatan", tajuk: "Amalan Gaya Hidup Sihat",
      sk_teks: "1.2 Bertutur untuk menyampaikan maklumat dan idea bagi pelbagai tujuan.",
      sp_teks: "1.2.1 Bertutur untuk menyampaikan maklumat tentang sesuatu perkara dengan menggunakan ayat yang gramatis.",
      objektif: "Pada akhir pembelajaran, murid dapat menyampaikan sekurang-kurangnya tiga maklumat tentang amalan gaya hidup sihat dengan betul.",
      kriteria_kejayaan: "Murid boleh menyebut tiga amalan gaya hidup sihat dengan ayat yang gramatis.",
      set_induksi: "Guru menayangkan video pendek tentang makanan seimbang dan bersoal jawab dengan murid.",
      aktiviti: [{ langkah: "Langkah 1", isi: "Murid membaca teks tentang gaya hidup sihat secara kelas." }, { langkah: "Langkah 2", isi: "Murid berbincang dalam kumpulan dan mencatat maklumat penting (Peta Bulatan)." }],
      penutup: "Murid merumuskan pelajaran dan guru memberi penghargaan.", bbm: ["Video", "Buku teks"], emk: ["Kreativiti"], nilai: ["Kebersihan"],
      kbat: ["Peta Bulatan"], pak21: ["Round Table"], pentaksiran: ["Pemerhatian"], tp_sasaran: [2, 3], murid_capai: 28, refleksi: "28 murid menguasai objektif. 4 murid diberi bimbingan.",
      tindakan_susulan: "Latihan pengukuhan pada kelas seterusnya.", status: "disahkan", disemak_pada: `${TAHUN}-03-11` },
    ba: { tarikh: `${TAHUN}-03-11`, minggu: 10, masa_mula: "10:00", masa_tamat: "11:00", kelas: "4 Bestari", subjek_nama: "Bahasa Arab", bilangan_murid: 32,
      tema: "الأسرة", tajuk: "أفراد أسرتي",
      sk_teks: "١.١ الاستماع إلى الأصوات العربية وتمييزها.", sp_teks: "١.١.١ يستمع إلى الكلمات ويميّز أصواتها بشكل صحيح.",
      objektif: "في نهاية الدرس، يستطيع التلاميذ أن يذكروا خمسة من أفراد الأسرة بشكل صحيح.",
      kriteria_kejayaan: "يذكر التلميذ ثلاثة أفراد على الأقل من أسرته.",
      set_induksi: "يعرض المعلم صورة أسرة ويسأل التلاميذ: من هذا؟",
      aktiviti: [{ langkah: "Langkah 1", isi: "يستمع التلاميذ إلى المفردات ويكرّرونها: أب، أم، أخ، أخت." }, { langkah: "Langkah 2", isi: "Murid berpasangan memperkenalkan ahli keluarga menggunakan ayat: هذا أبي." }],
      penutup: "يلخّص التلاميذ المفردات الجديدة مع المعلم.", bbm: ["Kad gambar"], emk: ["Bahasa"], nilai: ["Kasih sayang"], kbat: ["Peta Pokok"], pak21: ["Think-Pair-Share"],
      pentaksiran: ["Lisan"], tp_sasaran: [2], murid_capai: 30, refleksi: "30 murid dapat menyebut ahli keluarga dengan betul.", status: "dihantar" },
  };

  CONTOH.pi = { ...CONTOH.ba, subjek_nama: "Pendidikan Islam", tema: "عقيدة", tajuk: "ريمان كڤد الله",
    sk_teks: "١.١ مڠتاهوي دان ممهمي رکون إيمان.", sp_teks: "١.١.١ مڽبوت رکون إيمان دڠن بتول.",
    objektif: "ڤد اخير ڤمبلاجرن، موريد داڤت مڽبوت انم رکون إيمان دڠن بتول.", kriteria_kejayaan: "موريد بوليه مڽبوت سکورڠ-کورڠڽ تيڢ رکون إيمان.",
    set_induksi: "ڢورو برسوال جواب تنتڠ ڤنچيڤتاءن الله.", aktiviti: [{ langkah: "Langkah 1", isi: "موريد مندڠر ڤنرڠن ڢورو دان مڠولڠ رکون إيمان." }],
    penutup: "موريد مروموسکن ايسي ڤلاجرن.", refleksi: "28 موريد داڤت مڽبوت رکون إيمان." };
  CONTOH.bi = { ...CONTOH.bm, subjek_nama: "Bahasa Inggeris", tema: "World of Self, Family and Friends", tajuk: "My Healthy Lifestyle",
    sk_teks: "2.1 Communicate simple information intelligibly.", sp_teks: "2.1.1 Give simple personal information using basic statements.",
    objektif: "By the end of the lesson, pupils will be able to say three healthy habits correctly.", kriteria_kejayaan: "Pupils can say at least three healthy habits." };

  /* ---------- Sekolah → tab Templat RPH ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=templat";
    pautan.innerHTML = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg><span>Templat RPH</span>`;
    const selepas = menu.querySelector('a[href="#sekolah?t=maklumat"]');
    selepas ? selepas.after(pautan) : menu.append(pautan);
    if (param().t !== "templat") return r;

    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const t = templat();
    $(".sek-isi").innerHTML = `<div class="tp-susun">
      <div class="kad"><h2>Templat RPH</h2>
        <p class="kecil">Pilih bahagian yang dipaparkan dalam cetakan dan PDF RPH semua guru di sekolah ini. Isian guru tidak dipadam; bahagian yang dimatikan hanya tidak dicetak.</p>
        <label>Tajuk dokumen</label><input id="tpTajuk" value="${esc(t.tajuk)}">
        ${BAHAGIAN.map(([nama, s]) => `<div class="tp-kumpulan"><h3>${nama}</h3>${s.map(([k, l, wajib]) =>
          `<label class="tp-suis${wajib ? " wajib" : ""}"><span>${l}${wajib ? " (wajib)" : ""}</span><input type="checkbox" data-m="${k}" ${t.medan[k] ? "checked" : ""} ${wajib ? "disabled" : ""}></label>`).join("")}</div>`).join("")}
        <div class="tp-kumpulan"><h3>Bahasa label</h3>
          <label class="tp-suis"><span>Label ikut bahasa subjek (cth. Arab, Jawi, Inggeris, Cina, Tamil) dengan terjemahan BM</span><input type="checkbox" id="tpLabel" ${t.label_bahasa ? "checked" : ""}></label></div>
        <div class="tp-kumpulan"><h3>Bahasa Arab & Pendidikan Islam (Jawi)</h3>
          <p class="kecil" style="margin:0 0 6px">Teks tulisan Arab/Jawi sentiasa ditulis kanan-ke-kiri dalam ruangannya, manakala susun atur borang bermula dari kiri.</p>
          <label class="tp-suis"><span>Terbalikkan susun atur borang (kanan-ke-kiri penuh)</span><input type="checkbox" id="tpRtl" ${t.rtl_penuh ? "checked" : ""}></label></div>
        <p class="baris" style="margin-top:14px"><button class="btn" id="bTpSimpan">Simpan templat</button><button class="btn garis" id="bTpLalai">Tetapkan semula</button></p></div>
      <div class="tp-pratonton"><div class="tp-alat"><b>Pratonton</b>
        <select id="tpContoh"><option value="bm">Contoh: Bahasa Melayu</option><option value="ba">Contoh: Bahasa Arab</option><option value="pi">Contoh: Pendidikan Islam (Jawi)</option><option value="bi">Contoh: Bahasa Inggeris</option></select></div>
        <div class="tp-kertas" id="tpKertas"></div></div></div>`;

    const baca = () => ({ tajuk: $("#tpTajuk").value.trim() || "RANCANGAN PENGAJARAN HARIAN (RPH)", rtl_penuh: $("#tpRtl").checked, label_bahasa: $("#tpLabel").checked,
      medan: Object.fromEntries($$("[data-m]").map((c) => [c.dataset.m, c.checked])) });
    const lukis = () => { $("#tpKertas").innerHTML = binaHalaman(CONTOH[$("#tpContoh").value], templat(baca()), S.sekolah, S.profil); };
    $$(".tp-susun input, #tpContoh").forEach((i) => (i.oninput = i.onchange = lukis));
    lukis();
    $("#bTpLalai").onclick = () => { $$("[data-m]").forEach((c) => (c.checked = true)); $("#tpRtl").checked = false; $("#tpLabel").checked = true; $("#tpTajuk").value = "RANCANGAN PENGAJARAN HARIAN (RPH)"; lukis(); };
    $("#bTpSimpan").onclick = (e) => cuba(async () => {
      S.sekolah = semak(await sb.from("sekolah").update({ templat_rph: baca() }).eq("id", S.sekolah.id).select().single());
      toast("Templat RPH disimpan");
    }, e.target);
    return r;
  };
})();
