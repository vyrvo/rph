/* Vyrvo RPH — Templat RPH sekolah
 * - Admin sistem: Sekolah → Templat RPH. Pilih bahagian yang dipaparkan dalam cetakan/PDF RPH, dengan pratonton langsung.
 * - Cetakan (cetak()) mengikut templat sekolah. Guru individu guna templat lalai (semua bahagian).
 * - Bahasa Arab & Pendidikan Islam (Jawi): teks tulisan Arab mengalir kanan-ke-kiri dalam setiap ruangan,
 *   manakala susun atur borang kekal bermula dari kiri. Pilihan "susun atur kanan-ke-kiri penuh" tersedia.
 * Dimuatkan selepas app.js & sekolah.js.
 */
"use strict";
(() => {
  if (!window.GAYA_RPH) { const sk = document.createElement("script"); sk.src = "gaya-rph.js"; document.head.append(sk); }
  const fon = document.createElement("link");
  fon.rel = "stylesheet"; fon.href = "https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600&display=swap";
  document.head.append(fon);
  const gaya = document.createElement("style");
  gaya.textContent = `
.rph-cetak .arab,.rph-cetak [dir=rtl]{font-family:"Noto Naskh Arabic","Traditional Arabic",Arial,sans-serif;font-size:11.5pt;line-height:1.7}
.rph-cetak td[dir=auto]{unicode-bidi:plaintext}
.rph-cetak.rtl-penuh th,.rph-cetak.rtl-penuh td{text-align:right}
.rph-cetak.rtl-penuh .kepala{flex-direction:row-reverse;text-align:right}
.tp-susun{display:grid;grid-template-columns:minmax(0,332px) minmax(0,1fr);gap:14px;align-items:start}
.tp-susun>*{min-width:0}
.tp-kumpulan{margin:0 0 20px}
.tp-kumpulan h3{margin:0 0 6px;font-size:.78rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--kelabu)}
.tp-suis{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 2px;border-bottom:1px solid var(--garis,#E3E5EF);font-size:.88rem;margin:0;cursor:pointer}
.tp-suis:last-child{border-bottom:0}
html body .tp-suis input{appearance:none;-webkit-appearance:none;flex:none;width:38px;height:22px;min-height:0;margin:0;padding:0;border:0;border-radius:99px;background:#C3C7DA;position:relative;cursor:pointer;transition:background .2s;box-shadow:none}
html body .tp-suis input::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s}
html body .tp-suis input:checked{background:var(--ungu,#6d4aff)}
html body .tp-suis input:checked::after{left:19px}
body.gelap .tp-suis input:not(:checked){background:#3A4170}
.tp-suis input:focus-visible,.tp-tab button:focus-visible{outline:2px solid var(--ungu,#6d4aff);outline-offset:2px}
.tp-tab{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;margin:0 0 18px;border-radius:14px;background:color-mix(in srgb,var(--garis,#E3E5EF) 45%,transparent)}
.tp-tab button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:6px 2px;border:0;border-radius:10px;background:none;color:var(--kelabu);font:inherit;font-size:.76rem;font-weight:600;white-space:nowrap;cursor:pointer}
.tp-tab button svg{flex:none}
.tp-tab button[aria-selected=true]{background:var(--kad,#fff);color:var(--teks);box-shadow:0 1px 4px rgba(20,24,60,.16)}
body.gelap .tp-tab button[aria-selected=true]{background:var(--ungu);color:#fff}
.tp-susun [data-rp][hidden],.tp-susun [hidden]{display:none!important}
.tp-simpan{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0;padding-top:16px;border-top:1px solid var(--garis,#E3E5EF)}
.tp-simpan .btn{margin:0}
.tp-suis.wajib{opacity:.55;cursor:default}html body .tp-suis.wajib input{cursor:default}
.tp-pratonton{position:sticky;top:12px}
.tp-alat{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px}
.tp-alat select{width:auto;margin:0}
.tp-kertas{background:#fff;border:1px solid var(--garis,#E3E5EF);border-radius:12px;box-shadow:0 6px 24px rgba(17,22,51,.08);padding:18px;max-height:78vh;overflow:auto}
.tp-kertas .rph-cetak{width:703px;margin:0 auto}
@media (max-width:980px){.tp-susun{grid-template-columns:minmax(0,1fr)}.tp-pratonton{position:static}}`;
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
  // Tab reka bentuk (corak sama dengan Vyrvo Jadual) dan kumpulan BAHAGIAN dalam setiap tab. "Kepala" dipapar dalam tab Header.
  const TAB = [
    ["umum", "Umum", '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'],
    ["header", "Header", '<rect x="3" y="4" width="18" height="6" rx="1.5"/><path d="M3 15h18M3 20h12"/>'],
    ["jadual", "Jadual", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>'],
    ["kandungan", "Kandungan", '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>', ["Maklumat kelas", "Kurikulum"]],
    ["aktiviti", "Aktiviti", '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', ["Aktiviti", "Elemen"]],
    ["sah", "Pengesahan", '<path d="M3 17c3-6 5-9 6.5-9S10 15 12 15s2-3 3.500-3 1.500 2 5.500 2M3 21h18"/>', ["Penutup"]],
  ];
  let tabTp = "umum";
  const LALAI = Object.fromEntries(BAHAGIAN.flatMap(([, s]) => s.map(([k]) => [k, true])));
  const templat = (sumber) => {
    const t = sumber || S.sekolah?.templat_rph || {};
    return { tajuk: t.tajuk || "RANCANGAN PENGAJARAN HARIAN (RPH)", rtl_penuh: !!t.rtl_penuh, label_bahasa: t.label_bahasa !== false, gaya: t.gaya || null, medan: { ...LALAI, ...(t.medan || {}), asas: true } };
  };
  const subjekArab = (r) => /arab|islam|jawi|quran|عرب|اسلام|ڤنديديقن/i.test(`${r.subjek_nama || ""}`);
  const kunciL = (s) => String(s || "").toUpperCase().replace(/\s+/g, " ").trim();
  const PETA_L = typeof LABEL_SUBJEK === "object" ? Object.fromEntries(Object.entries(LABEL_SUBJEK).map(([k, v]) => [kunciL(k), v])) : {};
  const labelUntuk = (nama) => PETA_L[kunciL(nama)] || null;
  const adaArab = (s) => /[؀-ۿ]/.test(s || "");

  /* ---------- Label tambahan & format tarikh ikut bahasa ---------- */
  const bahasaL = (L) => !L ? null : /CONTENT STANDARD/i.test(L.sk || "") ? "en" : /معيار/.test(L.sk || "") ? "ar" : /ستندرد/.test(L.sk || "") ? "jawi"
    : /[一-鿿]/.test(L.sk || "") ? "zh" : /[஀-௿]/.test(L.sk || "") ? "ta" : null;
  const EKSTRA = {
    en: { murid: "PUPILS", induksi: "SET INDUCTION", langkah: "STEP", penutup: "CLOSURE", pak21: "21ST CENTURY LEARNING", ulasan: "REVIEWER'S COMMENTS",
      capai: (a, b) => `${a}/${b} pupils achieved the objective. `, tidak: "Lesson not conducted:", sedia: "Prepared by:", semak: "Checked by:", sah: "VERIFIED", tajuk: "DAILY LESSON PLAN" },
    ar: { murid: "عدد التلاميذ", induksi: "التمهيد", langkah: "الخطوة", penutup: "الخاتمة", pak21: "تعلم القرن الحادي والعشرين", ulasan: "ملاحظات المشرف",
      capai: (a, b) => `${a}/${b} تلميذًا حققوا الهدف. `, tidak: "لم يتم تنفيذ الدرس:", sedia: "إعداد:", semak: "مراجعة:", sah: "تم الاعتماد", tajuk: "خطة التدريس اليومية" },
    jawi: { murid: "موريد", induksi: "سيت اينداکسي", langkah: "لڠکه", penutup: "ڤنوتوڤ", pak21: "ڤق٢١", ulasan: "اولسن ڤڽمق",
      capai: (a, b) => `${a}/${b} موريد منچاڤاي اوبجيکتيف. `, tidak: "ڤدڤ تيدق دلقساناکن:", sedia: "دسدياکن اوليه:", semak: "دسمق اوليه:", sah: "دصحکن", tajuk: "رنچڠن ڤڠاجرن هارين" },
    zh: { murid: "学生人数 Murid", induksi: "引起动机 Set Induksi", langkah: "步骤", penutup: "总结 Penutup", pak21: "21世纪教学 PAK21", ulasan: "审查评语 Ulasan",
      capai: (a, b) => `${a}/${b} 名学生达到目标。`, tidak: "教学未进行：", sedia: "编写者 Disediakan oleh:", semak: "审查者 Disemak oleh:", sah: "已确认", tajuk: "每日教学计划 RPH" },
    ta: { murid: "மாணவர் எண்ணிக்கை", induksi: "பீடிகை", langkah: "படி", penutup: "முடிவு", pak21: "21-ஆம் நூற்றாண்டு கற்றல்", ulasan: "மதிப்பாய்வாளர் கருத்து",
      capai: (a, b) => `${a}/${b} மாணவர்கள் நோக்கத்தை அடைந்தனர். `, tidak: "கற்றல் கற்பித்தல் நடைபெறவில்லை:", sedia: "தயாரித்தவர்:", semak: "சரிபார்த்தவர்:", sah: "உறுதிப்படுத்தப்பட்டது", tajuk: "நாள் பாடத்திட்டம்" },
  };
  const HARI_J = ["احد", "اثنين", "ثلاث", "رابو", "خميس", "جمعة", "سبتو"];
  const BULAN_J = ["جانواري", "فيبرواري", "مac", "اڤريل", "مي", "جون", "جولاي", "اوݢوس", "سيڤتيمبر", "اوکتوبر", "نوۏيمبر", "ديسيمبر"].map((b, i) => (i === 2 ? "مچ" : b));
  function tarikhIkut(b, t) {
    const d = new Date(t + "T00:00:00");
    if (b === "jawi") return `${HARI_J[d.getDay()]}، ${d.getDate()} ${BULAN_J[d.getMonth()]} ${d.getFullYear()}`;
    const loc = { en: "en-GB", ar: "ar-u-nu-latn", zh: "zh-CN", ta: "ta-IN" }[b];
    return loc ? d.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : tarikhBM(t);
  }

  /* ---------- Bina satu halaman RPH ---------- */
  function binaHalaman(r, t, sek, guru) {
    const M = t.medan, arab = subjekArab(r), rtl = arab && t.rtl_penuh, L = t.label_bahasa ? labelUntuk(r.subjek_nama) : null, B = bahasaL(L), X = EKSTRA[B] || null;
    const lb = (k, bm) => { const x = k === "_th" ? `${L.tarikh} / ${L.hari || ""}` : L?.[k] || X?.[k]; if (!x || x.toUpperCase() === bm.toUpperCase()) return bm; if (/[A-Za-z]/.test(x) && /[^\x00-\x7F]/.test(x)) return esc(x);
      return `<span${adaArab(x) ? ' class="arab" dir="rtl"' : ""}>${esc(x)}</span>`; };
    const sel = (v, html) => `<td colspan="3"${arab || adaArab(v) ? ' dir="auto"' : ""}${adaArab(v) ? ' class="arab"' : ""}>${html}</td>`;
    // Model Inkuiri (5E/7E): fasa Engage/Evaluate menggantikan set induksi & penutup — baris kosong tidak dicetak
    const inkuiri = (x) => /^Aktiviti \(Inkuiri [57]E\)/.test(x.aktiviti?.[0]?.langkah || "");
    const baris = (k, label, v, html = nl(v || "-")) => (M[k] ? `<tr><th>${lb(k, label)}</th>${sel(v, html)}</tr>` : "");
    const pasang = (a, b) => {
      const s = [a, b].filter((x) => M[x[0]]);
      if (!s.length) return "";
      if (s.length === 1) return `<tr><th>${s[0][1]}</th><td colspan="3">${s[0][2]}</td></tr>`;
      return `<tr><th>${s[0][1]}</th><td>${s[0][2]}</td><th style="width:14%">${s[1][1]}</th><td>${s[1][2]}</td></tr>`;
    };
    const minggu = r.minggu ?? mingguKe(r.tarikh);
    const refleksi = r.tidak_dilaksanakan ? `<b>${X?.tidak || "PdP tidak dilaksanakan:"}</b> ${esc(r.sebab_tidak || "")}` :
      `${r.murid_capai != null ? (X ? X.capai(r.murid_capai, r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))) : `${r.murid_capai}/${r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))} murid mencapai objektif. `) : ""}${nl(r.refleksi || "")}`;
    const tajukDok = X && t.tajuk === "RANCANGAN PENGAJARAN HARIAN (RPH)" ? X.tajuk : t.tajuk;
    const GY = window.GAYA_RPH, ga = GY ? GY.atribut(t.gaya) : { kelas: "", gaya: "" }, hd = GY ? GY.header(t.gaya, sek, guru, tajukDok) : null;
    return `<div class="halaman rph-cetak${rtl ? " rtl-penuh" : ""}${ga.kelas}" style="${ga.gaya}"${rtl ? ' dir="rtl"' : ""}>
    ${hd !== null ? hd : M.logo || M.nama_sekolah || t.tajuk ? `<div class="kepala">${M.logo && sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div>
      <h2>${esc(X && t.tajuk === "RANCANGAN PENGAJARAN HARIAN (RPH)" ? X.tajuk : t.tajuk)}</h2>${M.nama_sekolah ? `<div>${esc(sek?.nama || guru.tetapan?.nama_sekolah || "")}</div>` : ""}</div></div>` : ""}
    <table>
      <tr><th>${L?.tarikh ? lb("_th", "Tarikh / Hari") : "Tarikh / Hari"}</th><td${M.minggu ? "" : ' colspan="3"'}>${esc(tarikhIkut(B, r.tarikh))}</td>${M.minggu ? `<th style="width:14%">${lb("minggu", "Minggu")}</th><td>${minggu ?? "-"}</td>` : ""}</tr>
      <tr><th>${lb("masa", "Masa")}</th><td>${masa(r.masa_mula)} – ${masa(r.masa_tamat)}</td><th style="width:14%">${lb("kelas", "Kelas")}</th><td>${esc(r.kelas)}</td></tr>
      <tr><th>${lb("subjek", "Mata pelajaran")}</th><td${M.murid ? "" : ' colspan="3"'}>${esc(({ "Bahasa Inggeris": "English", "Bahasa Arab": "اللغة العربية", "Pendidikan Islam": "ڤنديديقن اسلام" })[r.subjek_nama] && X ? ({ "Bahasa Inggeris": "English", "Bahasa Arab": "اللغة العربية", "Pendidikan Islam": "ڤنديديقن اسلام" })[r.subjek_nama] : r.subjek_nama)}</td>${M.murid ? `<th>${lb("murid", "Murid")}</th><td>${r.bilangan_murid ?? "-"}</td>` : ""}</tr>
      ${baris("tema", "Tema / Unit", r.tema, esc(r.tema || "-"))}
      ${baris("tajuk", "Tajuk", r.tajuk, esc(r.tajuk || "-"))}
      ${baris("sk", "Standard Kandungan", r.sk_teks)}
      ${baris("sp", "Standard Pembelajaran", r.sp_teks)}
      ${baris("objektif", "Objektif", r.objektif)}
      ${baris("kriteria", "Kriteria Kejayaan", r.kriteria_kejayaan)}
      ${inkuiri(r) && !r.set_induksi ? "" : baris("induksi", "Set Induksi", r.set_induksi)}
      ${M.aktiviti ? (r.aktiviti || []).map((a) => `<tr><th>${X && /^Langkah\s*\d+$/i.test(a.langkah || "") ? `${lb("langkah", "Langkah")} ${a.langkah.replace(/\D/g, "")}` : esc(a.langkah)}</th>${sel(a.isi, `${nl(a.isi)}${a.catatan ? `<br><i>${esc(a.catatan)}</i>` : ""}`)}</tr>`).join("") : ""}
      ${inkuiri(r) && !r.penutup ? "" : baris("penutup", "Penutup", r.penutup)}
      ${M.bbm ? `<tr><th>${lb("bbm", "BBM")}</th><td colspan="3">${senaraiCetak(r.bbm)}</td></tr>` : ""}
      ${pasang(["emk", lb("emk", "EMK"), senaraiCetak(r.emk)], ["nilai", lb("nilai", "Nilai"), senaraiCetak(r.nilai)])}
      ${pasang(["kbat", lb("kbat", "KBAT / i-Think"), senaraiCetak(r.kbat)], ["pak21", lb("pak21", "PAK21"), senaraiCetak(r.pak21)])}
      ${pasang(["pentaksiran", lb("pentaksiran", "Pentaksiran"), senaraiCetak(r.pentaksiran)], ["tp", lb("tp", "TP"), r.tp_sasaran?.length ? r.tp_sasaran.map((x) => "TP" + x).join(", ") : "-"])}
      ${M.refleksi ? `<tr><th>${lb("refleksi", "Refleksi")}</th>${sel(r.refleksi, `${refleksi}${r.tindakan_susulan ? `<br><b>${L?.susulan ? esc(L.susulan) : "Tindakan susulan"}:</b> ${nl(r.tindakan_susulan)}` : ""}`)}</tr>` : ""}
      ${M.ulasan && r.ulasan_penyemak ? `<tr><th>${lb("ulasan", "Ulasan penyemak")}</th><td colspan="3">${nl(r.ulasan_penyemak)}</td></tr>` : ""}
    </table>
    ${M.tandatangan ? `<div class="tandatangan"><div>${X?.sedia || "Disediakan oleh:"}<br><br>…………………………<br>${esc(guru.nama || "")}<br>${esc(guru.jawatan || "")}</div>
      <div>${X?.semak || "Disemak oleh:"}<br>${r.status === "disahkan" ? `<b>✔ ${X?.sah || "DISAHKAN"} ${r.disemak_pada ? new Date(r.disemak_pada).toLocaleDateString("ms-MY") : ""}</b><br>` : "<br>"}…………………………<br>${esc(sek?.nama_gb || "Guru Besar / Pengetua / PK")}</div></div>` : ""}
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
      aktiviti: [{ langkah: "Langkah 1", isi: "يستمع التلاميذ إلى المفردات ويكرّرونها: أب، أم، أخ، أخت." }, { langkah: "Langkah 2", isi: "يعرّف التلاميذ أفراد أسرهم في أزواج باستخدام الجملة: هذا أبي." }],
      penutup: "يلخّص التلاميذ المفردات الجديدة مع المعلم.", bbm: ["بطاقات الصور"], emk: ["اللغة"], nilai: ["المحبة"], kbat: ["خريطة الشجرة"], pak21: ["Think-Pair-Share"],
      pentaksiran: ["شفهي"], tp_sasaran: [2], murid_capai: 30, refleksi: "استطاع التلاميذ أن يذكروا أفراد الأسرة بشكل صحيح.", status: "dihantar" },
  };

  CONTOH.pi = { ...CONTOH.ba, subjek_nama: "Pendidikan Islam", tema: "عقيدة", tajuk: "ريمان کڤد الله",
    sk_teks: "١.١ مڠتاهوي دان ممهمي رکون إيمان.", sp_teks: "١.١.١ مڽبوت رکون إيمان دڠن بتول.",
    objektif: "ڤد اخير ڤمبلاجرن، موريد داڤت مڽبوت انم رکون إيمان دڠن بتول.", kriteria_kejayaan: "موريد بوليه مڽبوت سکورڠ-کورڠڽ تيݢ رکون إيمان.",
    set_induksi: "ݢورو برسوال جواب تنتڠ ڤنچيڤتاءن الله.", aktiviti: [{ langkah: "Langkah 1", isi: "موريد مندڠر ڤنرڠن ݢورو دان مڠولڠ رکون إيمان." }],
    penutup: "موريد مروموسکن ايسي ڤلاجرن.", refleksi: "موريد داڤت مڽبوت رکون إيمان دڠن بتول.",
    bbm: ["کاد ݢمبر"], emk: ["نيلاي مورني"], nilai: ["برايمان"], kbat: ["ڤتا ڤوکوق"], pentaksiran: ["ليسن"] };
  CONTOH.bi = { ...CONTOH.bm, subjek_nama: "Bahasa Inggeris", tema: "World of Self, Family and Friends", tajuk: "My Healthy Lifestyle",
    sk_teks: "2.1 Communicate simple information intelligibly.", sp_teks: "2.1.1 Give simple personal information using basic statements.",
    objektif: "By the end of the lesson, pupils will be able to say three healthy habits correctly.", kriteria_kejayaan: "Pupils can say at least three healthy habits.",
    set_induksi: "Teacher shows a short video about balanced meals and asks pupils questions.",
    aktiviti: [{ langkah: "Langkah 1", isi: "Pupils read a text about healthy lifestyles together." }, { langkah: "Langkah 2", isi: "Pupils discuss in groups and note the main points (Circle Map)." }],
    penutup: "Pupils summarise the lesson and the teacher gives praise.", bbm: ["Video", "Textbook"], emk: ["Creativity"], nilai: ["Cleanliness"],
    refleksi: "28 pupils mastered the objective. 4 pupils were given guidance.", tindakan_susulan: "Reinforcement exercise in the next lesson." };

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
    const kumpulan = (nama, tajuk = nama) => `<div class="tp-kumpulan"><h3>${tajuk}</h3>${BAHAGIAN.find((x) => x[0] === nama)[1].map(([k, l, wajib]) =>
      `<label class="tp-suis${wajib ? " wajib" : ""}"><span>${l}${wajib ? " (wajib)" : ""}</span><input type="checkbox" role="switch" data-m="${k}" ${t.medan[k] ? "checked" : ""} ${wajib ? "disabled" : ""}></label>`).join("")}</div>`;
    $(".sek-isi").innerHTML = `<div class="tp-susun">
      <div class="kad"><h2>Templat RPH</h2>
        <p class="kecil">Reka bentuk cetakan dan PDF RPH untuk semua guru di sekolah ini. Isian guru tidak dipadam; bahagian yang dimatikan hanya tidak dicetak.</p>
        <div class="tp-tab" role="tablist" aria-label="Reka bentuk">${TAB.map(([k, l, ik]) => `<button type="button" role="tab" data-rt="${k}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ik}</svg><span>${l}</span></button>`).join("")}</div>
        <div data-rp="header"><div class="tp-kumpulan"><h3>Tajuk dokumen</h3><input id="tpTajuk" aria-label="Tajuk dokumen" value="${esc(t.tajuk)}" style="margin:0"></div></div>
        <div id="gyPanel">${window.GAYA_RPH ? GAYA_RPH.ui(t.gaya) : ""}</div>
        <div data-rp="header" id="tpKepalaAsal">${kumpulan("Kepala", "Paparkan dalam header")}</div>
        <div data-rp="umum">
          <div class="tp-kumpulan"><h3>Bahasa label</h3>
            <label class="tp-suis"><span>Label ikut bahasa subjek (cth. Arab, Jawi, Inggeris, Cina, Tamil)</span><input type="checkbox" role="switch" id="tpLabel" ${t.label_bahasa ? "checked" : ""}></label></div>
          <div class="tp-kumpulan"><h3>Bahasa Arab & Pendidikan Islam (Jawi)</h3>
            <p class="kecil" style="margin:0 0 6px">Teks tulisan Arab/Jawi sentiasa ditulis kanan-ke-kiri dalam ruangannya, manakala susun atur borang bermula dari kiri.</p>
            <label class="tp-suis"><span>Terbalikkan susun atur borang (kanan-ke-kiri penuh)</span><input type="checkbox" role="switch" id="tpRtl" ${t.rtl_penuh ? "checked" : ""}></label></div></div>
        ${TAB.filter((x) => x[3]).map(([k, , , isi]) => `<div data-rp="${k}">${isi.map((n) => kumpulan(n)).join("")}</div>`).join("")}
        <p class="tp-simpan"><button class="btn" id="bTpSimpan">Simpan templat</button><button class="btn garis" id="bTpLalai">Tetapkan semula</button></p></div>
      <div class="tp-pratonton"><div class="tp-alat"><b>Pratonton</b>
        <select id="tpContoh"><option value="bm">Contoh: Bahasa Melayu</option><option value="ba">Contoh: Bahasa Arab</option><option value="pi">Contoh: Pendidikan Islam (Jawi)</option><option value="bi">Contoh: Bahasa Inggeris</option></select></div>
        <div class="tp-kertas" id="tpKertas"></div></div></div>`;

    const baca = () => ({ tajuk: $("#tpTajuk").value.trim() || "RANCANGAN PENGAJARAN HARIAN (RPH)", rtl_penuh: $("#tpRtl").checked, label_bahasa: $("#tpLabel").checked, gaya: window.GAYA_RPH ? GAYA_RPH.baca() : (t.gaya || null),
      medan: Object.fromEntries($$("[data-m]").map((c) => [c.dataset.m, c.checked])) });
    // Pratonton dilukis pada lebar sebenar A4 (703 px selepas jidar) kemudian dikecilkan, supaya header & banner sama seperti cetakan
    const muat = () => { const k = $("#tpKertas"), h = k?.firstElementChild; if (h) h.style.zoom = Math.min(1, (k.clientWidth - 38) / 703); };
    const lukis = () => { $("#tpKertas").innerHTML = binaHalaman(CONTOH[$("#tpContoh").value], templat(baca()), S.sekolah, S.profil); muat(); };
    $$(".tp-susun input, #tpContoh").forEach((i) => (i.oninput = i.onchange = lukis));
    if (window.ResizeObserver) new ResizeObserver(muat).observe($(".tp-pratonton"));
    const paparTab = () => {
      $$(".tp-tab [data-rt]").forEach((b) => { const ya = b.dataset.rt === tabTp; b.setAttribute("aria-selected", ya); b.tabIndex = ya ? 0 : -1; });
      $$(".tp-susun [data-rp]").forEach((x) => (x.hidden = x.dataset.rp !== tabTp));
      // Logo & nama sekolah di sini hanya untuk header asal; header tersuai ada pilihan sendiri
      if (window.GAYA_RPH && GAYA_RPH.semasa().header.susun !== "lalai") $("#tpKepalaAsal").hidden = true;
    };
    $$(".tp-tab [data-rt]").forEach((b, i, semua) => {
      b.onclick = () => { tabTp = b.dataset.rt; paparTab(); };
      b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!d) return; e.preventDefault(); const n = semua[(i + d + semua.length) % semua.length]; n.click(); n.focus(); };
    });
    const panel = $("#gyPanel");
    const lukisSemula = () => { panel.innerHTML = GAYA_RPH.ui(GAYA_RPH.semasa()); GAYA_RPH.ikat(panel, lukis, lukisSemula); paparTab(); lukis(); };
    if (window.GAYA_RPH) GAYA_RPH.ikat(panel, lukis, lukisSemula);
    paparTab(); lukis();
    $("#bTpLalai").onclick = () => { if (window.GAYA_RPH) { panel.innerHTML = GAYA_RPH.ui(null); GAYA_RPH.ikat(panel, lukis, lukisSemula); paparTab(); } $$("[data-m]").forEach((c) => (c.checked = true)); $("#tpRtl").checked = false; $("#tpLabel").checked = true; $("#tpTajuk").value = "RANCANGAN PENGAJARAN HARIAN (RPH)"; lukis(); };
    $("#bTpSimpan").onclick = (e) => cuba(async () => {
      S.sekolah = semak(await sb.from("sekolah").update({ templat_rph: baca() }).eq("id", S.sekolah.id).select().single());
      toast("Templat RPH disimpan");
    }, e.target);
    return r;
  };
})();
