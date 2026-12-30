/* Vyrvo RPH — Minggu Pertama Persekolahan (SPI KPM Bil. 5/2023)
 * - Hari-hari pertama sesi diisi program/aktiviti minggu pertama; PdP formal bermula selepas program selesai.
 * - Tahun 1: Program Transisi Tahun Satu 2.0 (tempoh berasingan, biasanya lebih panjang).
 * - Admin: Sekolah → Minggu pertama: tempoh (Tahun 2–6; Tahun 1 Fasa Penyesuaian + Fasa Kesediaan, Kit PTTS 2.0)
 *   dan muat naik rancangan orientasi (PDF/gambar) yang dibaca AI sekali (ai-jana mod "orientasi").
 * - Jana RPH minggu ini / RPH baharu pada hari program: setiap slot diisi aktiviti ikut rancangan (hari & masa),
 *   dan darjah kelas (daripada "Sasaran"), atau templat lalai (Tahun 1: blok harian Fasa Penyesuaian / pendekatan bertema Fasa Kesediaan). Tanpa SK/SP.
 * - Label minggu & nota di halaman Minggu. Digunakan juga oleh takwim.js (RPT) & level.js.
 * Dimuatkan selepas app.js & minggu.js.
 */
"use strict";
window.MINGGU_PERTAMA = (() => {
  // Tahun 1 ikut Kit PTTS 2.0: Fasa Penyesuaian 2 minggu + Fasa Kesediaan 2 minggu (tidak boleh dipendekkan)
  const LALAI = { hari_semua: 5, t1_suai: 10, t1_sedia: 10 };
  const tetapan = () => { const t = { ...LALAI, ...(S.sekolah?.minggu_pertama || S.profil?.tetapan?.minggu_pertama || {}) };
    t.hari_t1 = (+t.t1_suai || 0) + (+t.t1_sedia || 0); return t; };
  const rancangan = (t1) => (S.sekolah?.minggu_pertama?.rancangan || {})[t1 ? "t1" : "umum"] || null;
  const tambahHari = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  const tahun1 = (kelas, subjekId) => {
    const s = (S.subjek || []).find((x) => x.id === subjekId);
    if (s?.tahap) return /tahun\s*1\b/i.test(s.tahap);
    return /^\s*(1\s|1[A-Za-z]|tahun\s*1\b|t1\b)/i.test(kelas || "");
  };
  let cache = "", senaraiHari = [];
  // Senarai hari persekolahan pertama (tanpa cuti), cukup panjang untuk tempoh terpanjang
  function hariAwal() {
    if (!S.sesi) return [];
    const t = tetapan(), n = Math.max(+t.hari_semua || 0, +t.hari_t1 || 0), k = [S.sesi.mula, kumpulan(), n, (S.cuti || []).length].join("|");
    if (k === cache) return senaraiHari;
    const hs = hariSekolah(), out = [];
    for (let d = S.sesi.mula, i = 0; out.length < n && i < 120; d = tambahHari(d, 1), i++) {
      if (hs.includes(new Date(d + "T00:00:00").getDay()) && !cutiPada(d)) out.push(d);
    }
    cache = k; senaraiHari = out;
    return out;
  }
  // Maklumat hari program bagi tarikh/kelas, atau null
  function pada(tarikh, kelas, subjekId) {
    const t1 = tahun1(kelas, subjekId), n = +(t1 ? tetapan().hari_t1 : tetapan().hari_semua) || 0;
    const i = hariAwal().slice(0, n).indexOf(tarikh);
    if (i < 0) return null;
    const suai = +tetapan().t1_suai || 0, fasa = !t1 ? null : i < suai ? "suai" : "sedia";
    return { hariKe: i + 1, jumlah: n, t1, fasa, hariFasa: fasa === "sedia" ? i - suai + 1 : i + 1 };
  }
  const program = (kelas, subjekId) => hariAwal().slice(0, +(tahun1(kelas, subjekId) ? tetapan().hari_t1 : tetapan().hari_semua) || 0);
  const adaPadaMinggu = (m) => { const a = tarikhMinggu(m), b = tambahHari(a, 6); return hariAwal().some((d) => d >= a && d <= b); };

  /* ---------- Templat RPH aktiviti ---------- */
  const AKT_SEMUA = [
    ["Suai kenal & sambutan murid", "Mengenali rakan dan guru serta membina suasana kelas yang ceria dan mesra.",
      ["Murid disambut di pintu kelas; guru memperkenalkan diri.", "Aktiviti suai kenal berpasangan / berkumpulan (permainan nama).", "Murid berkongsi cita-cita dan harapan untuk tahun ini."]],
    ["Peraturan & rutin kelas", "Memahami peraturan sekolah, rutin harian dan tanggungjawab dalam kelas.",
      ["Perbincangan dan persetujuan peraturan kelas bersama murid.", "Pelantikan AJK kelas dan jadual tugas.", "Murid menghias sudut / papan kenyataan kelas."]],
    ["Budaya sekolah & sekolah penyayang", "Mengenali budaya, nilai dan kemudahan sekolah serta memupuk semangat kekitaan.",
      ["Lawatan ke kemudahan sekolah (perpustakaan, kantin, surau, bilik sakit).", "Pengenalan lagu sekolah, visi, misi dan moto.", "Aktiviti kerjasama berkumpulan memupuk perpaduan."]],
    ["Pengenalan mata pelajaran & bahan", "Mengenali mata pelajaran, buku teks dan kelengkapan pembelajaran.",
      ["Pengagihan dan pengenalan buku teks / buku latihan.", "Guru menerangkan gambaran mata pelajaran dan jangkaan pembelajaran.", "Murid melabel dan menyusun kelengkapan."]],
    ["Aktiviti kokurikulum & keceriaan", "Melibatkan murid dalam aktiviti menyeronokkan yang membina keyakinan diri.",
      ["Permainan / aktiviti fizikal ringan secara berkumpulan.", "Pengenalan kelab, persatuan dan unit beruniform.", "Refleksi: perasaan murid tentang minggu pertama."]],
  ];
  // Kit PTTS 2.0 — Fasa Penyesuaian: peruntukan harian (urutan blok)
  const BLOK_SUAI = [
    ["Rutin Kelas", 30, ["Ucap selamat dan bacaan doa.", "Murid duduk mengikut tertib; guru merekod kedatangan.", "Murid membersihkan kelas bersama-sama."]],
    ["Perbualan Awal", 30, ["Bernyanyi lagu sambil membuat gerakan.", "Aktiviti \"Jom Baca\" (dilaksanakan setiap hari).", "Murid bercerita tentang perasaan dan pengalaman di sekolah."]],
    ["Aktiviti Fizikal", 30, ["Senaman ringan.", "Rekreasi aktif / permainan tradisional di padang."]],
    ["Aktiviti Suai Kenal", 60, null],
    ["Rehat", 30, ["Mencuci tangan sebelum makan.", "Bimbingan adab makan; guru bersama-sama murid."]],
    ["Aktiviti Suai Kenal", 60, null],
    ["Aktiviti Pembelajaran (Literasi & Numerasi Asas)", 60, null],
  ];
  const SUAI_KENAL = [
    ["Kenali diri dan rakan", ["Murid memperkenalkan diri (nama, kegemaran).", "Murid menghias topi kertas bertulis nama sendiri dan menyebut nama rakan."]],
    ["Kenali kelas", ["Murid meneroka sudut-sudut kelas.", "Murid menunjuk objek / tempat duduk rakan mengikut arahan guru."]],
    ["Lawatan kantin", ["Murid mengenal pasti laluan, tempat cuci tangan dan tempat makan.", "Perbincangan peraturan kantin; murid melukis \"kantin idaman\"."]],
    ["Lawatan sekitar sekolah", ["Murid melawat kawasan sekolah dengan senarai semak bergambar.", "Murid bercerita semula tempat yang dilawati."]],
    ["Kita serupa", ["Murid berdiri dalam bulatan dan berkumpul mengikut arahan (cth. suka bermain bola).", "Murid berkongsi pengalaman ringkas."]],
    ["Bercerita", ["Murid memilih cawan bernombor dan bercerita mengikut tajuk ringkas.", "Rakan memberi tepukan / pujian."]],
    ["Kapal terbang saya", ["Murid melukis diri sendiri dan melipat kapal terbang kertas.", "Murid mencari pemilik kapal terbang berdasarkan lukisan."]],
    ["Permainan soal jawab", ["Murid memilih bola bernombor dan menjawab soalan tentang diri.", "Guru membimbing murid bertutur dengan yakin."]],
    ["Kenali warga sekolah", ["Murid berkenalan dengan guru, pekerja kantin dan pengawal keselamatan.", "Murid mengucapkan terima kasih dan salam."]],
    ["Refleksi minggu suai kenal", ["Murid melukis perkara yang disukai di sekolah.", "Murid berkongsi lukisan dengan rakan."]],
  ];
  const BELAJAR = [
    ["Literasi: lagu huruf & menyurih abjad", "Numerasi: meneroka nombor dan bentuk dalam kelas"],
    ["Literasi: doh huruf", "Numerasi: membentuk simbol nombor dengan doh"],
    ["Literasi: padanan huruf besar dan kecil (telur pecah)", "Numerasi: lebih dan kurang"],
    ["Literasi: \"Mata-mata melihat\" huruf awal", "Numerasi: membilang objek mengikut warna"],
    ["Literasi: sampaikan pesanan (ayat mudah)", "Numerasi: mencari nombor yang hilang"],
    ["Literasi: membaca buku cerita bergambar", "Numerasi: menyusun mengikut saiz / tinggi"],
    ["Pratulis: corak garisan", "Numerasi: rantai kertas berpola"],
    ["Literasi: suku kata mudah", "Numerasi: carta bilangan murid lelaki & perempuan"],
    ["Literasi: menyalin perkataan mudah", "Numerasi: ulat makan epal (nombor 1–10)"],
    ["Literasi & numerasi: permainan ulang kaji", "Pentaksiran: senarai semak kesediaan murid"],
  ];
  // Kit PTTS 2.0 — Fasa Kesediaan: pendekatan bertema ikut mata pelajaran (diringkaskan)
  const TEMA = [["Tema 1: Diri Saya", "Mengenali anggota badan, makanan berkhasiat, kebersihan dan keselamatan diri."],
    ["Tema 2: Warna di Sekelilingku", "Mengenal warna, meneroka warna di persekitaran dan menghargai keindahan alam."]];
  const SUBJ = [
    [/melayu/i, ["Murid menamakan anggota badan menggunakan carta dan kad perkataan; mengecam huruf vokal dan konsonan.", "Murid mengumpul objek mengikut warna, menyebut warna dan mencantum suku kata menjadi perkataan."]],
    [/inggeris|english/i, ["Pupils sing a body-parts song, name body parts and match word cards.", "Pupils sing a colour song, name colours and play a \"Simon Says\" colour game."]],
    [/matematik/i, ["Murid mengukur ketinggian badan rakan yang disurih menggunakan objek tidak piawai.", "Murid membilang objek mengikut warna dan mewarna petak mengikut arahan nombor."]],
    [/sains/i, ["Murid meneroka deria melalui stesen sentuhan, bunyi, bau, lihat dan rasa.", "Murid melakukan nature walk, melukis daun/bunga dan mengelaskan mengikut warna."]],
    [/jasmani|kesihatan|pjpk/i, ["Murid mengenal pasti anggota badan yang perlu dijaga dan dilindungi (keselamatan diri).", "Murid melakukan balingan pundi kacang mengikut warna dan arahan guru."]],
    [/muzik/i, ["Murid menyanyikan lagu bertema kebersihan diri sambil membuat pergerakan.", "Murid menyanyikan lagu tentang warna dan membuat pergerakan kreatif."]],
    [/seni|psv/i, ["Murid menghasilkan boneka manusia daripada bahan terbuang dan menamakan anggotanya.", "Murid membancuh warna dan menghasilkan capan menggunakan bahan maujud."]],
    [/islam/i, ["Murid menyanyikan lagu wuduk, mengenal anggota wuduk dan membuat simulasi berwuduk.", "Murid mengecam warna objek dan memadankan dengan huruf jawi tunggal."]],
    [/moral/i, ["Murid berbincang cara menjaga kebersihan pakaian dan peralatan diri.", "Murid berbincang tentang keindahan alam dan melukis taman bunga."]],
  ];
  const PENTAKSIRAN_T1 = ["Pemerhatian", "Senarai Semak Kesediaan Murid"];
  const minit = (t) => { const [h, m] = String(t || "0:0").slice(0, 5).split(":").map(Number); return h * 60 + (m || 0); };
  const hhmm = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const tema = (info) => (info.t1 ? (info.fasa === "suai" ? "Program Transisi Tahun Satu 2.0 · Fasa Penyesuaian" : "Program Transisi Tahun Satu 2.0 · Fasa Kesediaan") : "Program Minggu Pertama Persekolahan");
  const asas = (info, extra) => ({ tema: tema(info), sk_ids: [], sp_ids: [], sk_teks: null, sp_teks: null,
    kriteria_kejayaan: "Murid melibatkan diri secara aktif dan ceria dalam aktiviti.", pentaksiran: info.t1 ? PENTAKSIRAN_T1 : ["Pemerhatian"],
    nilai: ["Kerjasama", "Hormat-menghormati"], ...extra });

  // Darjah kelas: tahap subjek DSKP → senarai kelas sekolah → nombor pertama dalam nama kelas
  function darjahKelas(kelas, subjekId) {
    const t = (S.subjek || []).find((x) => x.id === subjekId)?.tahap, d = /\b(?:tahun|tingkatan)\s*([1-6])\b/i.exec(t || "")?.[1];
    if (d) return +d;
    const k = (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).find((x) => (x.kelas || []).includes(kelas));
    return +(k && /^[1-6]$/.test(String(k.darjah)) ? k.darjah : /[1-6]/.exec(kelas || "")?.[0] || 0);
  }
  // Sasaran aktiviti bagi satu darjah: null = bukan untuk darjah ini, { tamat } = untuk darjah ini (tamat jika tahapnya berakhir lebih awal)
  function sasaran(x, d) {
    if (!d) return {};
    const c = String(x.catatan || ""), s = /sasaran\s*:\s*([\s\S]*?)(?=\b(?:pic|lokasi|tempat|tindakan|penyelaras|catatan)\b\s*:|$)/i.exec(c)?.[1] || "";
    for (const asal of s ? [s, x.tajuk] : [x.tajuk, c]) {
      const t = String(asal || "").replace(/\([^)]*\b(?:mengikuti|kecuali)\b[^)]*\)/gi, " "); // cth "(Tahun 1 mengikuti Program Transisi)"
      const ada = new Set(), had = {};
      for (const m of t.matchAll(/\b(?:tahun|tingkatan)\s*((?:[1-6](?!\d)\s*(?:(?:,|&|\/|dan|hingga|sehingga|-|–)\s*)*)+)/gi)) {
        for (const j of m[1].matchAll(/([1-6])\s*(?:-|–|hingga|sehingga)\s*([1-6])/gi)) for (let i = +j[1]; i <= +j[2]; i++) ada.add(i);
        for (const n of m[1].match(/[1-6]/g)) ada.add(+n);
      }
      for (const m of t.matchAll(/\btahap\s*(1|2|II|I)\b(?:\s*(?:dan|&|,)\s*(2|II)\b)?\s*\(?\s*(?:sehingga\s*(\d{1,2})[.:]?(\d{2}))?/gi)) {
        for (const h of [m[1], m[2]].filter(Boolean)) for (const n of /^(1|I)$/i.test(h) ? [1, 2, 3] : [4, 5, 6]) { ada.add(n); if (m[3]) had[n] = `${m[3].padStart(2, "0")}:${m[4]}`; }
      }
      if (ada.size) return ada.has(d) ? { tamat: had[d] } : null;
    }
    return {}; // tiada darjah dinyatakan = semua murid
  }

  // Aktiviti bertema ikut mata pelajaran (cth. Fasa Kesediaan Tahun 1): { subjek, padan:[kata kunci], tema, tajuk, huraian, minit, catatan }
  const padanSubjek = (x, nama) => { const n = String(nama || "").toLowerCase();
    return (x.padan?.length ? x.padan : [x.subjek]).some((k) => k && n.includes(String(k).toLowerCase())); };
  const samaSubjek = (j, r) => (j.subjek_id && r.subjek_id ? j.subjek_id === r.subjek_id : j.subjek_nama === r.subjek_nama);
  // Agihkan aktiviti subjek seminggu kepada slot guru (kelas & subjek ini) mengikut urutan slot dalam minggu tersebut
  function dariTematik(info, r, pl) {
    const hs = hariSekolah(), hariIni = new Date(r.tarikh + "T00:00:00").getDay();
    const awal = tambahHari(r.tarikh, -((hs.indexOf(hariIni) + 7) % 7)), akhir = tambahHari(awal, 6), senarai = hariAwal();
    const hariMinggu = (pl.hari || []).map((h) => ({ h, t: senarai[+h.hari_ke - 1] })).filter((x) => x.t && x.t >= awal && x.t <= akhir)
      .sort((a, b) => (a.t < b.t ? -1 : 1));
    const item = hariMinggu.flatMap(({ h, t }) => (h.aktiviti || []).filter((x) => x.subjek && padanSubjek(x, r.subjek_nama)).map((x) => ({ ...x, _t: t })));
    if (!item.length) return null;
    const tarikhProgram = new Set(hariMinggu.map((x) => x.t));
    const hariKe = (t) => (new Date(t + "T00:00:00").getDay() - hs[0] + 7) % 7;
    const slot = (S.jadual || []).filter((j) => j.kelas === r.kelas && samaSubjek(j, r))
      .map((j) => ({ j, t: tambahHari(awal, (j.hari - hs[0] + 7) % 7) })).filter((x) => tarikhProgram.has(x.t) && !cutiPada(x.t))
      .sort((a, b) => hariKe(a.t) - hariKe(b.t) || minit(a.j.masa_mula) - minit(b.j.masa_mula));
    const k = slot.findIndex((x) => x.t === r.tarikh && minit(x.j.masa_mula) === minit(r.masa_mula));
    let pilih, sambung = false;
    if (k < 0) { pilih = item.filter((x) => x._t === r.tarikh); if (!pilih.length) pilih = item; }
    else {
      const L = item.length, n = slot.length, a = Math.floor((k * L) / n), b = Math.floor(((k + 1) * L) / n);
      pilih = item.slice(a, b); if (!pilih.length) { pilih = [item[Math.min(a, L - 1)]]; sambung = true; }
    }
    const obj = pilih.map((x) => x.objektif).filter(Boolean);
    const nama = (x) => `${x.tajuk || "Aktiviti"}${x.ms ? ` (${x.ms})` : ""}`;
    return asas(info, {
      tajuk: `${[...new Set(pilih.map((x) => x.tema || ""))].map((t) => `${t ? `${t}: ` : ""}${pilih.filter((x) => (x.tema || "") === t).map(nama).join(" / ")}`).join("; ")}${sambung ? " (sambungan)" : ""}`.slice(0, 200),
      objektif: obj.length ? obj.join("\n") : `Pada akhir aktiviti, murid dapat melaksanakan ${pilih.map((x) => x.tajuk).join(" dan ")} dengan bimbingan guru.`,
      set_induksi: "Nyanyian / cerita ringkas berkaitan tema untuk menarik minat murid.",
      aktiviti: pilih.map((x) => ({ langkah: `${nama(x)}${x.minit ? ` · ${x.minit} minit` : ""}`, isi: x.huraian || x.tajuk || "", catatan: x.catatan || "" })),
      penutup: "Rumusan tema; pengukuhan nilai dan penghargaan kepada murid.",
    });
  }

  // 1) Ikut rancangan orientasi yang dimuat naik admin (dibaca AI sekali)
  function dariRancangan(info, r) {
    const pl = rancangan(info.t1), hari = pl?.hari?.find((h) => +h.hari_ke === info.hariKe);
    if (!hari?.aktiviti?.length) return null;
    if (hari.aktiviti.some((x) => x.subjek)) return dariTematik(info, r, pl);
    const a = minit(r.masa_mula), b = minit(r.masa_tamat) || a + 30;
    const d = darjahKelas(r.kelas, r.subjek_id);
    const untuk = hari.aktiviti.flatMap((x) => { const s = sasaran(x, d); return !s ? [] : [s.tamat && x.mula && s.tamat > x.mula ? { ...x, tamat: s.tamat } : x]; });
    if (!untuk.length) return null;
    const bermasa = untuk.filter((x) => x.mula && x.tamat);
    let pilih = bermasa.filter((x) => minit(x.mula) < b && minit(x.tamat) > a);
    if (!pilih.length) pilih = bermasa.length ? [] : untuk;
    if (!pilih.length) return null;
    const obj = pilih.map((x) => x.objektif).filter(Boolean);
    return asas(info, {
      tajuk: `Hari ${info.hariKe}: ${pilih.map((x) => x.tajuk).filter(Boolean).join(" / ")}`.slice(0, 200),
      objektif: obj.length ? obj.join("\n") : `Pada akhir aktiviti, murid dapat melibatkan diri dalam ${pilih[0].tajuk || "aktiviti"} dengan yakin.`,
      set_induksi: "Guru menyambut murid dengan mesra dan menerangkan aktiviti mengikut rancangan orientasi sekolah.",
      aktiviti: pilih.map((x) => ({ langkah: `${x.mula && x.tamat ? `${x.mula}–${x.tamat} ` : ""}${x.tajuk || "Aktiviti"}`.trim(), isi: x.huraian || x.tajuk || "", catatan: x.catatan || "" })),
      penutup: "Rumusan aktiviti dan penghargaan kepada murid.",
    });
  }
  // 2) Templat lalai
  function templat(info, r) {
    if (!info.t1) {
      const [tajuk, obj, langkah] = AKT_SEMUA[(info.hariKe - 1) % AKT_SEMUA.length];
      return asas(info, { tajuk: `Hari ${info.hariKe}: ${tajuk}`, objektif: `Pada akhir aktiviti, murid dapat ${obj.charAt(0).toLowerCase() + obj.slice(1)}`,
        set_induksi: "Guru menyambut murid dengan mesra dan menerangkan aktiviti hari ini.",
        aktiviti: langkah.map((x, i) => ({ langkah: `Aktiviti ${i + 1}`, isi: x, catatan: "" })), penutup: "Rumusan aktiviti dan penghargaan kepada murid." });
    }
    if (info.fasa === "suai") {
      // Petakan slot jadual kepada blok harian Fasa Penyesuaian berdasarkan masa mula hari kelas ini
      const hariMinggu = new Date(r.tarikh + "T00:00:00").getDay();
      const slotHari = (S.jadual || []).filter((j) => j.kelas === r.kelas && j.hari === hariMinggu).map((j) => minit(j.masa_mula));
      const mula = slotHari.length ? Math.min(...slotHari) : minit(r.masa_mula);
      const a = minit(r.masa_mula) - mula, b = (minit(r.masa_tamat) || minit(r.masa_mula) + 30) - mula;
      const sk = SUAI_KENAL[(info.hariFasa - 1) % SUAI_KENAL.length], bl = BELAJAR[(info.hariFasa - 1) % BELAJAR.length];
      let t = 0; const akt = [];
      for (const [nama, lama, isi] of BLOK_SUAI) {
        const d = t, h = t + lama; t = h;
        if (d >= b || h <= a) continue;
        const kand = isi || (nama.startsWith("Aktiviti Suai") ? [`${sk[0]}:`, ...sk[1]] : bl);
        akt.push({ langkah: `${hhmm(mula + d)}–${hhmm(mula + h)} ${nama}`, isi: kand.join("\n"), catatan: `${lama} minit` });
      }
      if (!akt.length) akt.push({ langkah: "Aktiviti Suai Kenal", isi: [`${sk[0]}:`, ...sk[1]].join("\n"), catatan: "" });
      return asas(info, { tajuk: `Hari ${info.hariFasa} Fasa Penyesuaian: ${sk[0]}`,
        objektif: "Pada akhir aktiviti, murid dapat menyesuaikan diri dengan persekitaran sekolah dan berinteraksi dengan rakan serta guru.",
        set_induksi: "Guru menyambut murid dengan mesra; ucap selamat dan perbualan ringkas tentang perasaan murid.",
        aktiviti: akt, penutup: "Murid berkongsi perkara yang disukai hari ini; guru memberi pujian." });
    }
    const tm = TEMA[info.hariFasa <= 5 ? 0 : 1], s = SUBJ.find(([re]) => re.test(r.subjek_nama || ""));
    const isiS = s ? s[1][info.hariFasa <= 5 ? 0 : 1] : `Aktiviti ${r.subjek_nama || "mata pelajaran"} berdasarkan ${tm[0]} secara bermain dan berkumpulan.`;
    return asas(info, { tajuk: `${tm[0]} (Hari ${info.hariFasa} Fasa Kesediaan)`,
      objektif: `Pada akhir aktiviti, murid dapat: ${tm[1].charAt(0).toLowerCase() + tm[1].slice(1)}`,
      set_induksi: "Nyanyian / cerita ringkas berkaitan tema untuk menarik minat murid.",
      aktiviti: [{ langkah: "Aktiviti 1", isi: isiS, catatan: "Pendekatan Bertema" },
        { langkah: "Aktiviti 2", isi: "Murid membentang / berkongsi hasil kerja dengan rakan; guru memberi bimbingan.", catatan: "" }],
      penutup: "Rumusan tema; pengukuhan nilai dan penghargaan kepada murid." });
  }
  const isi = (info, r) => dariRancangan(info, r) || templat(info, r);

  // Jana RPH minggu ini: gantikan isi RPH pada hari program (Program Pembentukan Karakter ikut RPT sendiri sejak minggu 1)
  let aktifJana = false;
  if (typeof sb !== "undefined" && sb.from) {
    const asalFrom = sb.from.bind(sb);
    sb.from = (jadual) => {
      const q = asalFrom(jadual);
      if (jadual === "rph") {
        const ins = q.insert.bind(q);
        q.insert = (baris, ...o) => {
          if (!aktifJana) return ins(baris, ...o);
          aktifJana = false;
          return ins((Array.isArray(baris) ? baris : [baris]).map((r) => { const p = !/pembentukan karakter/i.test(r.subjek_nama || "") && pada(r.tarikh, r.kelas, r.subjek_id); return p ? { ...r, ...isi(p, r) } : r; }), ...o);
        };
      }
      return q;
    };
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp1-nota{background:#eef9f4;border:1px solid #bfe8d6;color:#0d5c40;border-radius:12px;padding:10px 14px;font-size:.86rem;margin:0 0 12px}
.mp1-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.mp1-g{grid-template-columns:1fr}}`;
  document.head.append(gaya);

  /* ---------- Halaman Minggu ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const bJ = $("#bJana");
    if (bJ && !bJ.dataset.mp1) { bJ.dataset.mp1 = "1"; bJ.addEventListener("click", () => { aktifJana = true; setTimeout(() => { aktifJana = false; }, 20000); }, true); }
    const m = +($("#pilihM")?.value || 0);
    if (m && adaPadaMinggu(m) && !$(".mp1-nota")) {
      const t = tetapan();
      $("#app .kad")?.insertAdjacentHTML("beforebegin", `<div class="mp1-nota">🎒 <b>Program Minggu Pertama Persekolahan</b> — ${t.hari_semua} hari persekolahan pertama (Tahun 1: PTTS 2.0, Fasa Penyesuaian ${t.t1_suai} hari + Fasa Kesediaan ${t.t1_sedia} hari).
        RPH pada hari program diisi aktiviti ${rancangan(false) || rancangan(true) ? "daripada <b>rancangan orientasi sekolah</b>" : "templat minggu pertama"} tanpa SK/SP. PdP formal bermula selepas program selesai (SPI KPM Bil. 5/2023).</div>`);
    }
    setTimeout(() => $$("#pilihM option").forEach((o) => { if (adaPadaMinggu(+o.value) && !o.textContent.includes("🎒")) o.textContent += " · 🎒 Minggu Pertama"; }), 0);
    return r0;
  };

  /* ---------- Editor RPH baharu pada hari program ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const f = $("#fRph"); const p = param();
    if (!f || p.id || !f.tarikh?.value) return r0;
    const kelas = f.kelas?.value, subjek = f.subjek_id?.value, info = pada(f.tarikh.value, kelas, subjek);
    if (!info) return r0;
    const d = isi(info, { tarikh: f.tarikh.value, kelas, masa_mula: f.masa_mula?.value, masa_tamat: f.masa_tamat?.value, subjek_id: subjek, subjek_nama: f.subjek_id?.selectedOptions?.[0]?.textContent || "" });
    if (!f.objektif.value.trim()) {
      ["tema", "tajuk", "objektif", "kriteria_kejayaan", "set_induksi", "penutup"].forEach((k) => f[k] && (f[k].value = d[k]));
      ["sk_teks", "sp_teks"].forEach((k) => f[k] && (f[k].value = ""));
      const akt = $("#akt"); if (akt) akt.innerHTML = d.aktiviti.map((x, i) => blokAktiviti(x, i)).join("");
      if (typeof setChips === "function") { setChips("pentaksiran", d.pentaksiran); setChips("nilai", d.nilai); }
    }
    f.insertAdjacentHTML("afterbegin", `<div class="mp1-nota">🎒 Hari ${info.hariKe}/${info.jumlah} ${info.t1 ? `PTTS 2.0 · ${info.fasa === "suai" ? "Fasa Penyesuaian" : "Fasa Kesediaan"}` : "Program Minggu Pertama Persekolahan"}. RPH ini diisi ${rancangan(info.t1) ? "daripada rancangan orientasi sekolah" : "templat aktiviti"} — semak dan ubah ikut pelaksanaan sebenar.</div>`);
    return r0;
  };

  /* ---------- Sekolah → Minggu pertama ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r0 = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r0;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=minggu1";
    pautan.innerHTML = `<span style="font-size:15px">🎒</span><span>Minggu pertama</span>`;
    const selepas = menu.querySelector('a[href="#sekolah?t=takwim"]');
    selepas ? selepas.after(pautan) : menu.append(pautan);
    if (param().t !== "minggu1") return r0;
    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const t = tetapan(), h = hariAwal(), mp = S.sekolah?.minggu_pertama || {};
    const julat = (dari, n) => (n > 0 && h.length > dari ? `${new Date(h[dari] + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })} – ${new Date(h[Math.min(dari + n, h.length) - 1] + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })}` : "-");
    const kadRancangan = (k, tajuk, nota) => { const pl = (mp.rancangan || {})[k];
      return `<div class="kad"><h3 style="margin:0 0 4px">${tajuk}</h3><p class="kecil" style="margin:0 0 8px">${nota}</p>
        ${pl ? `<div class="mp1-nota" style="margin-bottom:8px">✅ <b>${esc(pl.nama_fail || "Rancangan")}</b> · ${pl.hari?.length || 0} hari · dibaca AI ${pl.dijana_pada ? new Date(pl.dijana_pada).toLocaleDateString("ms-MY") : ""}${pl.ringkasan ? `<br>${esc(pl.ringkasan)}` : ""}</div>
          <details><summary class="kecil" style="cursor:pointer">Lihat aktiviti yang dibaca</summary><div class="kecil" style="max-height:320px;overflow:auto;margin-top:6px">${(pl.hari || []).map((d) => `<p style="margin:6px 0"><b>Hari ${d.hari_ke}${d.tarikh ? ` (${esc(d.tarikh)})` : ""}${d.fasa ? ` · ${esc(d.fasa)}` : ""}</b><br>${(d.aktiviti || []).map((x) => `${x.mula ? `${esc(x.mula)}–${esc(x.tamat || "")} ` : ""}${x.subjek ? `[${esc(x.subjek)}] ` : ""}${esc(x.tajuk || "")}${x.huraian ? ` — ${esc(x.huraian)}` : ""}`).join("<br>")}</p>`).join("")}</div></details>` : ""}
        <div class="baris" style="margin-top:8px"><input type="file" data-fail="${k}" accept="image/*,application/pdf" style="flex:1;margin:0">
          <button class="btn ai kecil" data-baca="${k}">✨ ${pl ? "Muat naik semula" : "Muat naik & baca"}</button>${pl ? `<button class="btn garis kecil" data-padam="${k}">Padam</button>` : ""}</div></div>`; };
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Minggu pertama persekolahan</h2>
      <p class="kecil">Mengikut <b>SPI KPM Bil. 5/2023</b>, minggu pertama diisi program/aktiviti yang ceria dan bermakna; PdP formal bermula selepas program selesai.
        Bagi <b>Tahun 1</b>, <b>Program Transisi Tahun Satu (PTTS) 2.0</b> dilaksanakan dalam dua fasa (Kit PTTS 2.0): Fasa Penyesuaian 2 minggu dan Fasa Kesediaan 2 minggu (mengikut jadual waktu Tahun 1). RPH perlu ditulis sepanjang program.</p>
      <div class="mp1-g">
        <div><label>Tahun 2–6: bilangan hari program</label><input id="mp1Semua" type="number" min="0" max="20" value="${t.hari_semua}"><p class="kecil">${julat(0, t.hari_semua)}</p></div>
        <div></div>
        <div><label>Tahun 1: Fasa Penyesuaian (hari)</label><input id="mp1Suai" type="number" min="0" max="30" value="${t.t1_suai}"><p class="kecil">${julat(0, t.t1_suai)}</p></div>
        <div><label>Tahun 1: Fasa Kesediaan (hari)</label><input id="mp1Sedia" type="number" min="0" max="30" value="${t.t1_sedia}"><p class="kecil">${julat(t.t1_suai, t.t1_sedia)}</p></div>
      </div>
      <p class="kecil">Dikira dalam hari persekolahan (cuti tidak dikira), bermula hari pertama sesi. Isi <b>0</b> jika tiada program.</p>
      <p class="baris" style="margin-top:12px"><button class="btn" id="bMp1Simpan">Simpan tempoh</button></p></div>
      <h2 style="margin:18px 0 8px">Rancangan orientasi sekolah (pilihan)</h2>
      <p class="kecil">Muat naik rancangan / tentatif program sekolah (PDF atau gambar). AI membacanya <b>sekali</b> dan menukarnya kepada aktiviti harian; RPH guru pada hari program akan diisi mengikut hari dan masa dalam rancangan ini. Jika tiada, templat lalai digunakan.</p>
      ${kadRancangan("t1", "Tahun 1 — Program Transisi Tahun Satu 2.0", "Termasuk Fasa Penyesuaian & Fasa Kesediaan jika ada dalam dokumen.")}
      ${kadRancangan("umum", "Tahun 2–6 — Program Minggu Pertama", "Tentatif program minggu pertama untuk kelas Tahun 2 hingga 6.")}`;
    const simpanMp = async (v) => { S.sekolah = semak(await sb.from("sekolah").update({ minggu_pertama: v }).eq("id", S.sekolah.id).select().single()); cache = ""; };
    $("#bMp1Simpan").onclick = (e) => cuba(async () => {
      const v = { ...mp, hari_semua: Math.max(0, Math.min(20, +$("#mp1Semua").value || 0)),
        t1_suai: Math.max(0, Math.min(30, +$("#mp1Suai").value || 0)), t1_sedia: Math.max(0, Math.min(30, +$("#mp1Sedia").value || 0)) };
      delete v.hari_t1;
      if (v.t1_suai + v.t1_sedia < 20 && !confirm("Kit PTTS 2.0 menetapkan program Tahun 1 tidak boleh kurang daripada 4 minggu (Fasa Penyesuaian 2 minggu + Fasa Kesediaan 2 minggu). Simpan juga?")) return;
      await simpanMp(v); toast("Tempoh minggu pertama disimpan"); LALUAN.sekolah(...a);
    }, e.target);
    $$("[data-padam]").forEach((b) => (b.onclick = (e) => cuba(async () => {
      if (!confirm("Padam rancangan orientasi ini? RPH akan kembali guna templat lalai.")) return;
      const r = { ...(mp.rancangan || {}) }; delete r[b.dataset.padam];
      await simpanMp({ ...mp, rancangan: r }); toast("Rancangan dipadam"); LALUAN.sekolah(...a);
    }, e.target)));
    $$("[data-baca]").forEach((b) => (b.onclick = (e) => cuba(async () => {
      const k = b.dataset.baca, fail = $(`[data-fail="${k}"]`).files[0];
      if (!fail) throw new Error("Pilih fail PDF atau gambar rancangan dahulu");
      const asal = b.textContent; b.textContent = "⏳ AI sedang membaca…";
      try {
        const muatan = await sediaFail(fail);
        const { data, error } = await sb.functions.invoke("ai-jana", { body: { mod: "orientasi", fail: muatan, jenis: k === "t1" ? "Tahun 1 (Program Transisi Tahun Satu 2.0)" : "Tahun 2 hingga 6 (Program Minggu Pertama)",
          hari_sekolah: hariSekolah().map((x) => HARI[x]).join(", "), tarikh_hari: hariAwal().slice(0, k === "t1" ? t.hari_t1 : t.hari_semua).map((d, i) => `Hari ${i + 1} = ${d}`).join("; ") } });
        if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
        if (data?.ralat) throw new Error(data.ralat);
        const hasil = data.hasil || {};
        if (!hasil.hari?.length) throw new Error("AI tidak menemui aktiviti harian dalam dokumen. Cuba fail yang lebih jelas.");
        const r = { ...(mp.rancangan || {}), [k]: { nama_fail: fail.name, dijana_pada: new Date().toISOString(), ringkasan: hasil.ringkasan || "", hari: hasil.hari.slice(0, 40) } };
        await simpanMp({ ...mp, rancangan: r });
        toast(`Rancangan dibaca: ${hasil.hari.length} hari · baki AI ${data.baki}`); LALUAN.sekolah(...a);
      } finally { b.textContent = asal; }
    }, e.target)));
    async function sediaFail(fail) {
      const b64 = (blob) => new Promise((ok, gagal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.onerror = gagal; fr.readAsDataURL(blob); });
      if (fail.type === "application/pdf") { if (fail.size > 9.5e6) throw new Error("PDF terlalu besar (had 9.5MB)"); return { jenis: "application/pdf", data: await b64(fail) }; }
      if (!fail.type.startsWith("image/")) throw new Error("Guna PDF atau gambar (JPG/PNG). Fail Word perlu disimpan sebagai PDF dahulu.");
      const bmp = await createImageBitmap(fail), sk = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * sk); c.height = Math.round(bmp.height * sk);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
      return { jenis: "image/jpeg", data: await b64(await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88))) };
    }
    return r0;
  };

  return { pada, program, sasaran, darjahKelas, isi, tahun1, adaPadaMinggu, tetapan };
})();
