/* Vyrvo RPH — Panduan Pengguna (#panduan)
 * Senarai topik di kiri, langkah-langkah di kanan. Medan `video` (ID YouTube) boleh diisi kemudian.
 * Dimuatkan selepas app.js.
 */
"use strict";
(() => {
  const TOPIK = [
    { id: "masuk", video: "TjOf3UrJehA", tajuk: "Log masuk", ringkas: "Cara log masuk ke aplikasi Vyrvo RPH.", label: "Pengguna",
      langkah: [
        "Buka aplikasi Vyrvo RPH di pelayar telefon atau komputer.",
        "Tekan <b>Teruskan dengan Google</b> dan pilih akaun Gmail atau DELIMa (@moe-dl.edu.my) anda.",
        "Jika tidak mahu guna Google, tekan <b>Guna e-mel &amp; kata laluan</b>, pilih tab <b>Daftar</b> untuk akaun baharu atau <b>Log masuk</b> jika sudah ada akaun.",
        "Terlupa kata laluan? Isi e-mel, kemudian tekan <b>Lupa kata laluan?</b> untuk menerima pautan set semula.",
      ],
      tip: "Akaun baharu mendapat tempoh percubaan percuma. Tarikh tamat percubaan dipaparkan di menu sisi." },
    { id: "mula", tajuk: "Setup kali pertama", ringkas: "Pilih cara guna: sertai sekolah, daftar sekolah atau individu.", label: "Pengguna",
      langkah: [
        "Isi <b>nama penuh</b> (dicetak pada RPH) dan <b>jawatan</b>.",
        "<b>Sudah didaftarkan oleh admin sekolah?</b> Log masuk dengan e-mel yang sama dan anda terus masuk ke sekolah. Tiada kod diperlukan.",
        "<b>Sertai sekolah dengan kod:</b> masukkan kod jemputan daripada admin sekolah anda, kemudian tekan <b>Sertai</b>.",
        "<b>Daftar sekolah baharu:</b> isi nama sekolah, kod sekolah, negeri dan peringkat. Anda menjadi admin sekolah dan boleh menambah guru lain.",
        "<b>Guna secara individu:</b> pilih negeri dan tekan <b>Teruskan</b>. Anda boleh sertai sekolah kemudian.",
      ],
      tip: "Negeri menentukan kumpulan takwim persekolahan (A atau B) dan hari persekolahan." },
    { id: "profil", tajuk: "Kemaskini profil", ringkas: "Nama, jawatan dan maklumat guru dalam rekod persediaan mengajar.", label: "Pengguna", pergi: ["akaun", "Buka Akaun saya"],
      langkah: [
        "Tekan nama anda di bahagian bawah menu sisi untuk membuka <b>Akaun saya</b>.",
        "Kemas kini nama dan jawatan, kemudian tekan <b>Simpan profil</b>.",
        "Di halaman <b>Utama</b>, lengkapkan kad <b>Maklumat Guru</b>. Maklumat ini dicetak bersama rekod persediaan mengajar.",
      ] },
    { id: "jadual", tajuk: "Jadual waktu", ringkas: "Masukkan jadual mengajar sebagai asas jana RPH automatik.", label: "Pengguna", pergi: ["jadual", "Buka Jadual Waktu"],
      langkah: [
        "Buka <b>Jadual Waktu</b> dari menu.",
        "Tekan butang <b>hari</b> (boleh pilih banyak, atau <b>Semua hari</b>), pilih <b>masa mula</b> dan <b>tempoh</b>; masa tamat dikira sendiri.",
        "Pilih <b>kelas</b> dan <b>subjek</b> (hanya subjek untuk tahun kelas itu dipaparkan), kemudian tekan <b>Tambah</b>. Pilihan terakhir diingati supaya mudah tambah kelas seterusnya.",
        "Dalam <b>Jadual minggu saya</b>, tekan <b>Ubah</b> atau <b>Padam</b> pada kelas untuk membetulkannya.",
      ],
      tip: "Jadual yang lengkap membolehkan RPH seminggu dijana dengan satu klik." },
    { id: "rpt", tajuk: "RPT tahunan", ringkas: "Rancangan Pengajaran Tahunan bagi setiap kelas dan subjek.", label: "Pengguna", pergi: ["rpt", "Buka RPT Tahunan"],
      langkah: [
        "Buka <b>RPT Tahunan</b>. Pilih kelas dan subjek daripada jadual waktu anda.",
        "Jika ada <b>RPT siap</b> untuk subjek tersebut, tekan <b>Lihat / Cetak</b> untuk melihatnya, atau <b>Guna</b> untuk mengisi tema, tajuk, SK dan SP setiap minggu secara automatik.",
        "Jika tiada, isi sendiri tema, tajuk dan SK bagi setiap minggu.",
        "Tekan <b>Simpan</b>. Maklumat RPT diambil terus apabila RPH dijana.",
      ] },
    { id: "jana", tajuk: "Jana RPH mingguan", ringkas: "Hasilkan draf RPH seminggu daripada jadual dan RPT.", label: "Pengguna", pergi: ["minggu", "Buka RPH Mingguan"],
      langkah: [
        "Buka <b>RPH Mingguan</b> dan pilih minggu dengan butang ◀ ▶ atau senarai minggu.",
        "Pilih <b>model PdP</b> jika mahu aktiviti mengikut fasa model tertentu.",
        "Tekan <b>⚡ Jana RPH minggu ini</b>. Draf RPH dicipta bagi setiap slot dalam jadual waktu, kemudian AI mengisi objektif, aktiviti dan elemen PdP. Jangan tutup halaman sehingga siap.",
        "Jika AI terhenti, tekan <b>⚡ Jana RPH minggu ini</b> sekali lagi. RPH yang masih kosong akan diisi; RPH yang sudah ada tidak berubah.",
        "<b>Baki token AI</b> di sebelah butang menunjukkan bilangan RPH yang masih boleh diisi AI bulan ini. Satu token untuk satu RPH; baki diset semula pada awal bulan.",
        "Hari cuti atau program sekolah yang ditetapkan admin tidak dijana.",
      ],
      tip: "Pada minggu pertama persekolahan, RPH diisi aktiviti program minggu pertama mengikut tetapan sekolah." },
    { id: "tulis", tajuk: "Penulisan RPH", ringkas: "Lengkapkan SK, SP, objektif, aktiviti dan refleksi.", label: "Pengguna", pergi: ["minggu", "Buka RPH Mingguan"],
      langkah: [
        "Di RPH Mingguan, tekan RPH yang mahu diisi.",
        "Semak maklumat kelas. Di <b>Standard Kandungan &amp; Pembelajaran</b>, cari dan tanda SK/SP terus daripada DSKP (cth. taip 2.1.3 atau kata kunci).",
        "Semak objektif, kriteria kejayaan dan aktiviti yang diisi semasa RPH dijana. Ubah ikut kelas anda.",
        "Selepas mengajar, isi bilangan murid yang mencapai objektif dan tulis refleksi.",
        "Tekan <b>Simpan</b>. Guna <b>Salin ke kelas/tarikh lain</b> jika RPH yang sama digunakan untuk kelas lain.",
      ],
      tip: "Di telefon, tekan ikon 🎤 pada ruangan teks untuk menaip dengan suara." },
    { id: "karakter", tajuk: "RPH dan laporan karakter", ringkas: "Rancang sesi 15 minit dahulu, kemudian isi laporan semasa kelas berlangsung.", label: "Pengguna", pergi: ["karakter", "Buka Laporan Karakter"],
      langkah: [
        "<b>Sebelum kelas:</b> buka RPH Program Pembentukan Karakter di <b>RPH Mingguan</b>. Borang ringkas ini diisi daripada RPT; semak, kemudian simpan atau hantar. Bahagian laporan dalam dokumen dibiarkan kosong.",
        "<b>Semasa kelas:</b> apabila masa kelas tiba, laporan muncul di skrin dan di menu <b>Laporan Karakter</b>. Tekan <b>Isi laporan</b>.",
        "Isi bilangan murid dan kehadiran, kemudian tekan perkara yang berlaku dalam sesi. Ayat catatan disusun sendiri dan boleh diubah.",
        "Tambah sehingga dua gambar, kemudian tekan <b>Simpan &amp; cetak</b>. Dokumen RPH yang sama kini lengkap.",
        "Untuk kelas yang tiada dalam jadual anda, guna <b>+ Laporan kelas ganti</b>.",
      ] },
    { id: "hantar", tajuk: "Hantar untuk semakan", ringkas: "Hantar RPH kepada GB/PK dan ikuti statusnya.", label: "Pengguna", pergi: ["minggu", "Buka RPH Mingguan"],
      langkah: [
        "Dalam RPH, tekan <b>Hantar untuk semakan</b>. Untuk semua RPH seminggu, tekan <b>Hantar semua untuk semakan</b> di RPH Mingguan.",
        "Status RPH dipaparkan pada lencana: <b>Draf</b>, <b>Dihantar</b>, <b>Perlu pindaan</b> atau <b>Disahkan</b>.",
        "Jika status <b>Perlu pindaan</b>, baca ulasan penyemak di bahagian atas RPH, buat pembetulan dan hantar semula.",
      ],
      tip: "Pengguna individu tidak mempunyai semakan dalam aplikasi. Sertai sekolah untuk menghantar RPH kepada penyemak." },
    { id: "cetak", tajuk: "Cetak / muat turun fail RPH", ringkas: "Cetak atau simpan RPH sebagai PDF A4.", label: "Pengguna", pergi: ["minggu", "Buka RPH Mingguan"],
      langkah: [
        "Buka <b>RPH Mingguan</b> dan pilih minggu yang dikehendaki.",
        "Tekan <b>🖨️ Cetak / PDF minggu ini</b>.",
        "Dalam tetingkap cetak, pilih pencetak atau <b>Simpan sebagai PDF</b>.",
        "RPH minggu lepas boleh dicari dan dicetak semula dari <b>Arkib RPH</b>.",
      ] },
    { id: "rekod", tajuk: "Rekod RPH dan level guru", ringkas: "Lihat rekod penghantaran dan level semua guru sekolah.", label: "Pengguna", pergi: ["semakan", "Buka Rekod RPH"],
      langkah: [
        "Buka menu <b>Rekod RPH</b>. Baris anda ditanda <b>(anda)</b>.",
        "Tab <b>Rekod penghantaran</b>: tanda hijau bermaksud dihantar sebelum tarikh hantar, tanda merah bermaksud lewat, dan bintang ialah purata gred RPH anda sendiri. Gred guru lain tidak dipaparkan.",
        "Tab <b>Papan level guru</b>: lihat level dan bilangan minggu tepat setiap guru. Syarat naik level anda ada pada lencana level di halaman Utama.",
      ],
      tip: "Semua guru sekolah boleh melihat rekod ini. Isi RPH dan ulasan penyemak tidak dipaparkan kepada guru lain." },
    { id: "semakan", tajuk: "Semakan RPH (GB/PK)", ringkas: "Untuk penyemak dan admin sekolah.", label: "Penyemak", pergi: ["semakan", "Buka Semakan RPH"],
      langkah: [
        "Buka <b>Semakan RPH</b>. Bilangan RPH menunggu dipaparkan di menu.",
        "Tekan <b>Buka</b> pada RPH guru untuk membaca isinya.",
        "Pilih gred bintang, tulis ulasan, kemudian tekan <b>✔ Sahkan</b> atau <b>Minta pindaan</b>.",
        "Untuk mengesahkan banyak RPH sekali gus, tekan <b>✔ Sahkan semua</b> di tab Dihantar.",
        "Kad <b>Laporan gred guru</b> memaparkan gred mengikut minggu atau sesi dan boleh dieksport ke CSV.",
      ] },
    { id: "sekolah", video: "B8K6-6M0GWk", tajuk: "Urus sekolah", ringkas: "Untuk admin sekolah: guru, peranan, kelas dan takwim.", label: "Admin sekolah", pergi: ["sekolah", "Buka Sekolah"],
      langkah: [
        "Buka <b>Sekolah</b>. Di menu <b>Guru</b>, tekan <b>+ Tambah guru</b>.",
        "Tekan <b>Choose File</b> dan pilih senarai guru (Excel atau CSV), atau taip e-mel guru dalam kotak dan tekan <b>Semak senarai</b>. Contoh fail ada di pautan <b>Muat turun templat</b>.",
        "Semak nama, e-mel dan peranan setiap guru, kemudian tekan <b>Daftarkan</b>. Guru terus boleh log masuk dengan Google tanpa kod jemputan.",
        "Untuk melantik penyemak seperti GB atau PK, tukar peranan guru itu kepada <b>Pentadbir (penyemak)</b>.",
        "Buka menu <b>Pentadbir &amp; semakan</b>, tekan <b>Tetapkan guru</b>, tanda guru yang disemak oleh pentadbir itu, kemudian tekan <b>Simpan</b>.",
        "Di <b>Maklumat sekolah</b>, isi nama Guru Besar atau Pengetua dan muat naik logo untuk cetakan RPH, kemudian tekan <b>Simpan</b>.",
        "Lengkapkan menu <b>Kelas</b>, <b>Cuti sekolah</b>, <b>Takwim ujian</b> dan <b>Minggu pertama</b>. RPH tidak dijana pada hari cuti yang ditetapkan.",
      ],
      tip: "Guru yang belum ada penyemak dipaparkan dalam nota kuning di menu Pentadbir & semakan." },
    { id: "drive", tajuk: "Google Drive sekolah", ringkas: "Simpan RPH yang disahkan sebagai PDF dalam Drive sekolah.", label: "Admin sekolah", pergi: ["sekolah", "Buka Sekolah"],
      langkah: [
        "Di halaman <b>Sekolah</b>, buka <b>Maklumat sekolah</b>, tekan <b>Sambung Google Drive</b> dan log masuk dengan akaun Google sekolah.",
        "RPH yang disahkan disimpan sebagai PDF dalam Drive sekolah secara automatik.",
        "Selepas 14 hari, RPH masih boleh dibuka sebagai PDF atau dipulihkan dengan butang <b>↩︎ Pulihkan RPH</b>.",
      ] },
    { id: "langgan", tajuk: "Langganan & bayaran", ringkas: "Langganan guru atau lesen sekolah.", label: "Pengguna", pergi: ["akaun", "Buka Akaun saya"],
      langkah: [
        "Buka <b>Akaun saya</b> untuk melihat status langganan dan pilih cara bayar.",
        "<b>QR Pay:</b> imbas kod QR atau buat pindahan bank, kemudian muat naik resit.",
        "<b>Shopee:</b> beli di kedai Shopee kami, kemudian masukkan No. Pesanan (langganan guru sahaja).",
        "<b>LPO:</b> untuk sekolah di daerah Miri, tekan <b>Mohon sebut harga</b> dan isi borang.",
        "Admin sekolah boleh membeli <b>lesen sekolah</b> untuk semua guru di halaman <b>Sekolah</b>.",
      ],
      tip: "Bayaran QR Pay, Shopee dan LPO disemak secara manual, biasanya dalam masa 24 jam." },
    { id: "telefon", tajuk: "Guna di telefon", ringkas: "Pasang aplikasi, mod gelap dan bahasa.", label: "Pengguna",
      langkah: [
        "Apabila sepanduk <b>Pasang aplikasi</b> muncul, tekan untuk memasang Vyrvo RPH di skrin utama telefon.",
        "Guna bar navigasi bawah untuk bertukar halaman, dan butang <b>+</b> untuk menulis RPH baharu.",
        "Leret kiri atau kanan di RPH Mingguan untuk bertukar minggu.",
        "Di bahagian bawah menu sisi, tekan suis <b>BM | EN</b> untuk menukar bahasa, dan butang tema untuk mod auto, gelap atau cerah.",
      ],
      tip: "Draf RPH disimpan dalam telefon jika talian terputus semasa menulis." },
  ];

  const css = document.createElement("style");
  css.textContent = `
.pd{display:grid;grid-template-columns:280px minmax(0,1fr);gap:16px;align-items:start}
.pd-list{position:sticky;top:12px;padding:12px}
.pd-list input{margin:0 0 10px;width:100%}
.pd-list ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.pd-list button{width:100%;display:flex;gap:10px;align-items:center;text-align:left;border:0;background:none;border-radius:10px;padding:9px 10px;font:inherit;font-size:.88rem;color:var(--teks);cursor:pointer}
.pd-list button:hover{background:rgba(124,108,230,.08)}
.pd-list button[aria-current="true"]{background:var(--ungu);color:#fff}
.pd-list button i{font-style:normal;flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:.72rem;font-weight:700;background:rgba(124,108,230,.12);color:var(--ungu)}
.pd-list button[aria-current="true"] i{background:rgba(255,255,255,.22);color:#fff}
.pd-list button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.pd-hd{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
.pd-hd h2{font-size:1.3rem;margin:0}
.pd-tag{font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;border-radius:99px;padding:4px 10px;background:rgba(124,108,230,.12);color:var(--ungu);white-space:nowrap}
.pd-vid{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;margin:14px 0 4px}
.pd-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.pd-main h3{margin:18px 0 10px}
.pd-steps{list-style:none;margin:0;padding:0;display:grid;gap:10px;counter-reset:s}
.pd-steps li{counter-increment:s;display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:start;border:1px solid var(--garis);border-radius:12px;padding:12px 14px;line-height:1.55;font-size:.92rem}
.pd-steps li:before{content:counter(s);width:28px;height:28px;border-radius:50%;background:var(--ungu);color:#fff;display:grid;place-items:center;font-weight:700;font-size:.8rem}
.pd-tip{margin-top:14px;background:rgba(127,212,182,.18);border-radius:12px;padding:12px 14px;font-size:.9rem;line-height:1.55}
.pd-nav{display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap}
@media (max-width:900px){.pd{grid-template-columns:1fr}.pd-list{position:static}.pd-list ol{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.pd-list ol{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  const IKON_PD = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h4"/></svg>';
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    const h = location.hash.slice(1).split("?")[0];
    if (!document.querySelector('#sisi a[href="#panduan"]')) {
      const kaki = document.querySelector("#sisi .sisi-nav");
      kaki?.insertAdjacentHTML("beforeend", `<div class="sisi-label">Bantuan</div><a href="#panduan" class="sisi-item ${h === "panduan" ? "aktif" : ""}" title="Panduan Pengguna">${IKON_PD}<span>Panduan Pengguna</span></a>`);
    }
    return r;
  };

  let pilih = TOPIK[0].id;
  LALUAN.panduan = async () => {
    const q0 = param().t; if (q0 && TOPIK.some((t) => t.id === q0)) pilih = q0;
    app().innerHTML = `<h1>Panduan Pengguna</h1><p class="kecil" style="margin-top:-4px">Langkah demi langkah menggunakan Vyrvo RPH.</p>
      <div class="pd"><div class="kad pd-list"><input type="search" id="pdCari" placeholder="Cari panduan…" aria-label="Cari panduan"><ol id="pdList"></ol></div>
      <div class="kad pd-main" id="pdMain" tabindex="-1"></div></div>`;
    const idx = () => TOPIK.findIndex((t) => t.id === pilih);
    const senarai = () => {
      const q = $("#pdCari").value.trim().toLowerCase();
      const ada = TOPIK.map((t, i) => [t, i]).filter(([t]) => !q || (t.tajuk + " " + t.ringkas + " " + t.langkah.join(" ")).replace(/<[^>]+>/g, "").toLowerCase().includes(q));
      $("#pdList").innerHTML = ada.map(([t, i]) => `<li><button type="button" data-t="${t.id}" aria-current="${t.id === pilih}"><i>${i + 1}</i>${t.tajuk}</button></li>`).join("")
        || `<li class="kecil" style="padding:8px">Tiada panduan sepadan.</li>`;
    };
    const papar = (fokus) => {
      const i = idx(), t = TOPIK[i], prev = TOPIK[i - 1], next = TOPIK[i + 1];
      $("#pdMain").innerHTML = `
        <div class="pd-hd"><div><h2>${i + 1}. ${t.tajuk}</h2><p class="kecil" style="margin:4px 0 0">${t.ringkas}</p></div><span class="pd-tag">${t.label}</span></div>
        ${t.video ? `<div class="pd-vid"><iframe src="https://www.youtube-nocookie.com/embed/${t.video}?rel=0" title="Video panduan: ${t.tajuk}" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe></div>` : ""}
        <h3>Langkah-langkah</h3>
        <ol class="pd-steps">${t.langkah.map((l) => `<li><span>${l}</span></li>`).join("")}</ol>
        ${t.tip ? `<div class="pd-tip">💡 ${t.tip}</div>` : ""}
        <div class="pd-nav">${t.pergi ? `<a class="btn" href="#${t.pergi[0]}">${t.pergi[1]}</a>` : "<span></span>"}
          <span class="baris">${prev ? `<button type="button" class="btn garis" data-t="${prev.id}">← Sebelum</button>` : ""}${next ? `<button type="button" class="btn garis" data-t="${next.id}">Seterusnya →</button>` : ""}</span></div>`;
      senarai();
      if (fokus) { const m = $("#pdMain"); m.focus({ preventScroll: true }); if (matchMedia("(max-width:900px)").matches) m.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    app().onclick = (e) => { const b = e.target.closest(".pd [data-t]"); if (!b) return; pilih = b.dataset.t; papar(true); };
    $("#pdCari").oninput = senarai;
    papar(false);
  };
})();
