/* Vyrvo RPH — Senarai pilihan RPH (sumber: tab DATA sheet DSKP, disusun & dibersihkan)
 * Menambah pilihan pada chip BBM, EMK, Nilai, KBAT/i-Think, PAK21 & Pentaksiran dalam editor RPH,
 * serta butang cepat untuk Tindakan susulan (pengayaan/pemulihan) dan sebab PdP tidak dilaksanakan.
 * Dimuatkan selepas app.js.
 */
"use strict";
(() => {
  const TAMBAH = {
    bbm: ["Gambar", "Kad bergambar", "Kad perkataan", "Lembaran kerja", "Buku latihan", "Buku aktiviti", "Buku rujukan", "Kamus",
      "Alat tulis", "Mini whiteboard", "Marker", "Pensel warna", "Pembaris", "Pita pengukur", "Gam", "Gunting", "Contoh bahan siap",
      "Komputer riba", "Projektor LCD", "Pembesar suara", "Radio", "Televisyen", "Tablet", "Telefon pintar", "Model", "Bahan bercetak",
      "Guli / lidi / batu", "Google Classroom"],
    emk: ["TMK (ICT)", "Pendidikan Alam Sekitar"],
    nilai: ["Menghormati", "Menjaga kebersihan", "Menjaga keselamatan", "Berhemah tinggi", "Bekerjasama", "Tolong-menolong",
      "Menghargai masa", "Berjimat cermat", "Mulia", "Adil", "Baik hati", "Berani", "Bersyukur", "Berterima kasih", "Kesederhanaan",
      "Patuh peraturan", "Mencintai alam sekitar", "Patriotik", "Prihatin", "Rasional", "Sabar", "Taat", "Ikhlas"],
    kbat: ["Peta Pelbagai Alir", "Peta Minda – Tulang Ikan", "Peta Minda – Cabang", "Peta Minda – Kitaran",
      "Kreatif", "Kritis", "Menaakul", "Berinovasi", "Menyelesai masalah", "Membuat keputusan"],
    pak21: ["Rally Table", "Same Different", "Timed Pair Share", "Talking Chips", "Team Stand-N-Share", "Fan-N-Pick", "Rally Robin",
      "Mix-N-Match", "Lyrical Lessons", "Who Am I?", "Spin-N-Think", "Traveling File", "Team Project", "Role Play", "The Yarn Yarn"],
    pentaksiran: ["Karangan", "Laporan projek / eksperimen / folio", "Latihan bertulis", "Huraian statistik / peta / jadual / graf",
      "Soal jawab", "Bacaan kuat", "Syarahan", "Perbahasan", "Bercerita", "Perbincangan", "Hafazan", "Temu bual", "Nyanyian",
      "Deklamasi sajak", "Mendengar dan memberi respons", "Penghasilan lukisan", "Buku skrap", "Kraf tangan", "Produk", "Kerja kursus"],
  };
  for (const [k, senarai] of Object.entries(TAMBAH)) {
    if (!PILIHAN[k]) continue;
    const ada = new Set(PILIHAN[k].map((x) => x.toLowerCase()));
    senarai.forEach((x) => { if (!ada.has(x.toLowerCase())) { PILIHAN[k].push(x); ada.add(x.toLowerCase()); } });
  }

  const SUSULAN = {
    Pengayaan: ["Pembelajaran akses kendiri", "Kerja projek", "Bacaan tambahan", "Permainan", "Pembelajaran berbantukan komputer"],
    Pemulihan: ["Latihan tambahan", "Bimbingan klinikal", "Kerja rumah", "Latihan berbentuk topikal", "Perjumpaan dengan guru semasa rehat",
      "Perjumpaan dengan guru selepas waktu sekolah", "Murid pandai membantu murid lemah"],
  };
  const SEBAB = ["Mesyuarat", "Kursus / bengkel", "Program sekolah", "Cuti peristiwa", "Lawatan sambil belajar", "Sukan / kokurikulum",
    "Peperiksaan / ujian", "Guru bercuti sakit", "Guru bertugas luar", "Majlis rasmi sekolah"];

  const gaya = document.createElement("style");
  gaya.textContent = `.pl-cepat{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px;align-items:center}
.pl-cepat b{font-size:.72rem;color:var(--kelabu);margin-right:2px}
.pl-cepat button{font:inherit;font-size:.74rem;padding:3px 10px;border-radius:99px;border:1px dashed var(--garis,#cfd3e6);background:#fff;color:var(--malam,#111633);cursor:pointer}
.pl-cepat button:hover{border-style:solid;border-color:var(--ungu,#6d4aff);color:var(--ungu,#6d4aff)}`;
  document.head.append(gaya);

  const tambahTeks = (el, teks, pemisah) => {
    const v = el.value.trim();
    if (v.toLowerCase().includes(teks.toLowerCase())) return;
    el.value = v ? `${v}${pemisah}${teks}` : teks;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  function pasang() {
    const ts = document.querySelector('textarea[name="tindakan_susulan"]');
    if (ts && !ts.dataset.plSiap) {
      ts.dataset.plSiap = "1";
      ts.insertAdjacentHTML("afterend", Object.entries(SUSULAN).map(([k, a]) =>
        `<div class="pl-cepat"><b>${k}:</b>${a.map((x) => `<button type="button" data-pl="${k}: ${x}">${x}</button>`).join("")}</div>`).join(""));
      ts.parentElement.querySelectorAll("[data-pl]").forEach((b) => (b.onclick = () => tambahTeks(ts, b.dataset.pl, "\n")));
    }
    const sb = document.querySelector('input[name="sebab_tidak"]');
    if (sb && !sb.dataset.plSiap) {
      sb.dataset.plSiap = "1";
      sb.insertAdjacentHTML("afterend", `<div class="pl-cepat"><b>Pilih:</b>${SEBAB.map((x) => `<button type="button" data-sebab="${x}">${x}</button>`).join("")}</div>`);
      sb.parentElement.querySelectorAll("[data-sebab]").forEach((b) => (b.onclick = () => tambahTeks(sb, b.dataset.sebab, ", ")));
    }
  }
  let tunda = 0;
  new MutationObserver(() => { if (!tunda) tunda = requestAnimationFrame(() => { tunda = 0; if (location.hash.startsWith("#rph")) pasang(); }); })
    .observe(document.getElementById("app"), { childList: true, subtree: true });
})();
