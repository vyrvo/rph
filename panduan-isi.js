/* Vyrvo RPH — isi panduan (SATU SUMBER)
 * Kandungan ini dipaparkan di #panduan (panduan.js) dan dicetak sebagai PDF (panduan-cetak.html?g=guru|penyemak|admin).
 * Tukar di sini sahaja; aplikasi dan PDF berubah bersama. Gambar: panduan/<nama>.webp (disembunyikan jika tiada).
 * Seksi tanpa `id` ialah sambungan topik sebelumnya. `baru` = mula di halaman baharu dalam PDF. Kelas pg-pdf = hanya dalam PDF.
 */
"use strict";
window.PANDUAN = (() => {
  const S = (n, t, isi, x = {}) => ({ n, t, isi, ...x });
  const G = (n, w = "100%", alt = "") => `<img class="pg-g" src="panduan/${n}.webp" loading="lazy" style="--w:${w}" alt="${alt}">`;
  const L = (...a) => `<ol class="pg-t">${a.map((x, i) => `<li><i>${i + 1}</i><span>${x}</span></li>`).join("")}</ol>`;
  const N = (x, awas) => `<div class="pg-nota${awas ? " awas" : ""}">${x}</div>`;
  const P = (x) => `<p>${x}</p>`;
  const D = (kiri, kanan, kol = "1fr 1fr") => `<div class="pg-dua" style="--k:${kol}"><div>${kiri}</div><div>${kanan}</div></div>`;
  const J = (kep, ...r) => `<div class="pg-jw"><table class="pg-j"><tr>${kep.map((k) => `<th>${k}</th>`).join("")}</tr>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const lab = (t, bg, c) => `<span class="pg-l" style="background:${bg};color:${c}">${t}</span>`;

  const logMasuk = (tambah = "") => D(G("g1", "100%", "Halaman log masuk"),
    P(`Buka <b>rph.vyrvo.my</b> di telefon atau komputer<span class="pg-pdf">, atau imbas kod QR di atas</span>.`)
    + L("Tekan <b>Teruskan dengan Google</b> dan pilih e-mel DELIMa yang didaftarkan oleh sekolah.")
    + P("Tekan <b>Continue</b> jika Google meminta kebenaran. Anda terus masuk ke sekolah. Tiada kod diperlukan.")
    + N("<b>Keluar borang “Sertai sekolah”?</b> E-mel yang dipilih mungkin bukan e-mel yang didaftarkan. Log keluar dan cuba e-mel DELIMa.", 1) + tambah, "74mm 1fr");

  /* ================= GURU ================= */
  const guru = {
    id: "guru", nama: "Guru", tajuk: "Panduan Guru", sub: "Dari log masuk hingga RPH disahkan",
    alir: [["Log masuk", "Guna e-mel DELIMa"], ["Jadual", "Ambil sekali sahaja"], ["RPT", "Pilih RPT siap"], ["Jana RPH", "Setiap minggu"], ["Hantar", "Untuk semakan"]],
    seksi: [
      S(1, "Log masuk", logMasuk(), { id: "masuk", video: "TjOf3UrJehA" }),
      S("", "Menu yang akan anda guna", G("g2", "165mm", "Menu sisi aplikasi")
        + L("<b>Jadual Waktu:</b> sediakan sekali pada awal tahun", "<b>RPT Tahunan:</b> pilih RPT bagi setiap kelas dan subjek", "<b>RPH Mingguan:</b> jana, lengkapkan dan hantar RPH setiap minggu", "<b>Rekod RPH:</b> lihat siapa yang sudah menghantar dan level guru")
        + N("Di telefon, menu ini berada di bahagian bawah skrin: <b>Utama, Minggu, Jadual, RPT</b> dan <b>Lagi</b>.")
        + N("<b>Perlukan bantuan semasa menggunakan aplikasi?</b> Tekan butang <b>? Cara guna</b> di bahagian atas setiap halaman. Langkah halaman itu dipaparkan, dan <b>Tunjukkan pada skrin</b> menyorot butang yang perlu ditekan."), { baru: 1 }),
      S(2, "Ambil jadual waktu", P("Buka menu <b>Jadual Waktu</b>. Tekan <b>Ambil jadual saya</b> (1).") + G("g3", "140mm", "Butang Ambil jadual saya"), { id: "jadual", baru: 1, pergi: ["jadual", "Buka Jadual Waktu"] }),
      S("", "Semak, kemudian simpan", D(G("g4", "100%", "Pratonton jadual"),
        L("Semak hari, masa, kelas dan subjek. Buang tanda pada waktu yang tidak betul.", "Tekan <b>Simpan ke jadual</b>.")
        + N("Jadual yang sudah diubah oleh sekolah boleh diambil semula. Waktu yang sama tidak diganti.")
        + N("<b>Tiada jadual untuk diambil?</b> Isi sendiri di <b>Tambah waktu mengajar</b> pada halaman yang sama, dan maklumkan kepada admin sekolah.", 1), "98mm 1fr")),
      S(3, "Pilih RPT tahunan", P("Buka menu <b>RPT Tahunan</b>. Ulang langkah ini untuk setiap kelas dan subjek.") + G("g6", "140mm", "Halaman RPT Tahunan")
        + L("Pilih kelas dan subjek.", "Tekan <b>Lihat / Cetak</b> untuk menyemak kandungan RPT.", "Tekan <b>Guna untuk …</b>. Tema, tajuk, SK dan SP setiap minggu diisi dan disimpan.")
        + N("Jika tiada RPT siap untuk subjek anda, isi tema, tajuk dan SK setiap minggu sendiri, kemudian tekan <b>Simpan RPT</b>.")
        + N("Minggu ujian sekolah dikosongkan dan tajuknya dianjak ke minggu kosong berikutnya. Jika sekolah menukar tarikh ujian, tekan <b>Guna untuk …</b> sekali lagi."), { id: "rpt", baru: 1, pergi: ["rpt", "Buka RPT Tahunan"] }),
      S(4, "Jana RPH minggu ini", P("Buka menu <b>RPH Mingguan</b>.") + G("g8", "112mm", "Butang Jana RPH minggu ini dan baki token AI")
        + L("Pilih minggu.", "Tekan <b>Jana RPH minggu ini</b>. RPH dibuat bagi setiap kelas dalam jadual anda, kemudian AI mengisi kandungannya. Jadual seminggu menunjukkan RPH yang menunggu, sedang ditulis dan sudah siap.", "Semak <b>Baki token AI</b>. Satu token untuk satu RPH. Setiap guru mendapat 200 token sebulan, dan baki diset semula pada awal bulan.")
        + N("<b>Jangan tutup halaman</b> sehingga jadual menjadi hijau dan menyatakan RPH sudah siap. Jika terhenti, tekan <b>Sambung</b>. Selepas siap, tekan mana-mana kelas untuk membaca isinya.", 1), { id: "jana", pergi: ["minggu", "Buka RPH Mingguan"] }),
      S("", "Pilih SK dan SP sebelum jana (jika perlu)", P("Tajuk, SK dan SP diambil daripada RPT minggu itu. Jika anda mahu mengajar tajuk lain, tekan <b>Pilih SK/SP</b> pada kad kelas.") + D(G("g20", "100%", "Tetingkap pilih SK dan SP"),
        L("Pilih <b>Daripada RPT</b> (mana-mana minggu) atau <b>Daripada DSKP</b> (mana-mana SK).", "Tanda SP yang akan diajar.", "Pilih untuk <b>waktu ini sahaja</b>, <b>sama untuk semua waktu</b> kelas itu, atau <b>bahagikan SP</b> antara waktu.", "Tekan <b>Simpan pilihan</b>. Kad bertukar kepada <b>Sedia dijana</b>. Kemudian tekan <b>Jana RPH minggu ini</b>."), "100mm 1fr"), { id: "pilih-sp", baru: 1, pergi: ["minggu", "Buka RPH Mingguan"] }),
      S(5, "Buka dan semak setiap RPH", P("RPH disusun <b>ikut hari</b>, dengan warna bagi setiap subjek. Tekan mana-mana kad (1) untuk membuka RPH. Kad bergaris putus-putus ialah kelas yang <b>belum dijana</b>.") + G("g9", "125mm", "RPH minggu ini disusun ikut hari"), { id: "tulis", baru: 1, pergi: ["minggu", "Buka RPH Mingguan"] }),
      S("", "Maklumat kelas, SK dan SP", D(G("g10", "100%", "Borang RPH bahagian SK dan SP"),
        L("Semak <b>tajuk</b>. Ringkaskan jika terlalu panjang.", "Cari <b>SP</b> yang diajar dan tanda kotaknya.", "Semak <b>SP yang dicetak</b>. RPT memasukkan semua SP minggu itu. Apabila anda menanda SP (2), teks ini bertukar kepada SP yang ditanda sahaja."), "100mm 1fr")),
      S("", "Objektif dan aktiviti", D(G("g11", "100%", "Borang RPH bahagian objektif dan aktiviti"),
        L("Semak <b>objektif</b> dan kriteria kejayaan.", "Ubah <b>aktiviti</b> supaya sesuai dengan murid dan masa anda.")
        + N("Kandungan yang diisi AI boleh silap. Guru bertanggungjawab atas kandungan RPH yang dihantar.", 1), "100mm 1fr"), { baru: 1 }),
      S("", "Simpan atau hantar", G("g12", "150mm", "Butang Simpan, Hantar dan Cetak")
        + L("<b>Simpan</b> jika belum siap. Status kekal sebagai Draf.", "<b>Hantar untuk semakan</b> jika sudah lengkap.", "<b>Cetak / PDF</b> untuk satu RPH ini sahaja.")),
      S(6, "Hantar semua dan ikuti status", G("g13", "100mm", "Butang Hantar semua untuk semakan")
        + L("<b>Hantar semua untuk semakan</b> menghantar semua draf minggu itu. Pastikan semuanya sudah disemak.", "<b>Cetak / PDF minggu ini</b> mencetak semua RPH minggu itu.")
        + N("Hantar sebelum <b>tarikh hantar</b> yang ditetapkan oleh sekolah. Jika lewat, minggu itu ditanda merah dalam rekod penghantaran.", 1), { id: "hantar", baru: 1, pergi: ["minggu", "Buka RPH Mingguan"] }),
      S("", "Maksud status", J(["Status", "Maksud", "Tindakan anda"],
        [lab("Draf", "#eceef6", "#555b7a"), "Belum dihantar", "Lengkapkan, kemudian hantar"],
        [lab("Dihantar", "#fdf0cd", "#8a6100"), "Menunggu penyemak", "Tunggu semakan"],
        [lab("Perlu pindaan", "#fde3e3", "#b3261e"), "Penyemak minta pembetulan", "Baca ulasan, betulkan, hantar semula"],
        [lab("Disahkan", "#dcf6ec", "#0f6b49"), "Sudah disahkan dan diberi gred", "Isi refleksi selepas mengajar jika belum"])),
      S(7, "Jika RPH perlu pindaan", P("Buka RPH yang berstatus <b>Perlu pindaan</b>. Ulasan penyemak ada di bahagian atas. Betulkan RPH, kemudian tekan <b>Hantar untuk semakan</b> sekali lagi.") + G("g15", "118mm", "Ulasan penyemak pada RPH"), { id: "pindaan", baru: 1 }),
      S(8, "Isi refleksi selepas mengajar", P("<b>Cara pantas:</b> buka <b>RPH Mingguan</b> dan tekan tab <b>Refleksi selepas kelas</b>. Nombor kuning ialah bilangan kelas yang sudah tamat tetapi belum ada refleksi. Isi bilangan murid, pilih ayat yang sesuai dan ubah jika perlu, kemudian tekan <b>Simpan</b>.")
        + P("Refleksi juga boleh diisi dalam borang RPH:") + G("g16", "112mm", "Bahagian refleksi")
        + L("Isi bilangan murid yang <b>capai</b> dan <b>belum capai</b> objektif.", "Tulis <b>refleksi</b> mengikut apa yang berlaku dalam kelas, dan <b>tindakan susulan</b> jika perlu.")
        + P("Jika kelas tidak berjalan, tanda <b>PdP tidak dilaksanakan</b> dan pilih sebabnya. Tekan <b>Simpan</b>.")
        + N("Refleksi boleh ditambah selepas RPH disahkan. Jika kandungan lain berubah selepas disahkan, RPH perlu disemak semula."), { id: "refleksi", pergi: ["refleksi", "Buka Refleksi"] }),
      S(9, "Lihat rekod dan level guru", P("Buka menu <b>Rekod RPH</b>. Semua guru sekolah dipaparkan. Baris anda ditanda <b>(anda)</b>.") + G("g18", "98mm", "Rekod penghantaran semua guru")
        + L("<b>Rekod penghantaran:</b> tanda hijau bermaksud dihantar sebelum tarikh hantar. Tanda merah bermaksud lewat. Bintang ialah purata gred RPH anda sendiri.")
        + N("Guru lain tidak boleh melihat isi RPH, gred atau ulasan anda."), { id: "rekod", baru: 1, pergi: ["semakan", "Buka Rekod RPH"] }),
      S("", "Papan level guru", D(G("g19", "100%", "Papan level guru"),
        J(["Level", "Syarat"], ["1 Rookie", "Semua guru bermula di sini"], ["2 Challenger", "Maklumat Guru dan jadual waktu lengkap"], ["3 Pro", "Hantar RPH tidak lewat beberapa minggu berturut-turut"], ["4 Elite", "Banyak RPH mendapat 5 bintang"], ["5 Legend", "Purata gred tinggi sepanjang sesi"])
        + P("Bilangan sebenar ditetapkan oleh sekolah. Tekan lencana level di halaman <b>Utama</b> untuk melihat kemajuan anda."), "92mm 1fr")),
      S(10, "Cetak RPH", D(G("g17", "100%", "Contoh RPH yang dicetak"),
        P("RPH dicetak dalam satu halaman A4 dengan logo sekolah, ruang tandatangan guru dan penyemak.")
        + P("Untuk menyimpan sebagai fail, pilih <b>Simpan sebagai PDF</b> (Save as PDF) dalam tetingkap cetak.")
        + P("RPH minggu lepas boleh dicari dalam menu <b>Arkib RPH</b>."), "104mm 1fr"), { id: "cetak", baru: 1, pergi: ["arkib", "Buka Arkib RPH"] }),
      S(11, "Minggu pertama dan Pembentukan Karakter", P("Pada hari program, RPH diisi dengan aktiviti program minggu pertama, bukan SK dan SP biasa. Tahun 2 hingga 6 biasanya 5 hari. Tahun 1 biasanya 20 hari (program transisi). Tempoh sebenar ditetapkan oleh sekolah.")
        + P("<b>Guru Tahun 1:</b> RPH Pembentukan Karakter dan laporannya ialah <b>satu dokumen</b>. Hantar RPH dahulu sebagai rancangan. Pada masa kelas, buka menu <b>Laporan Karakter</b>, isi kehadiran dan catatan, tambah gambar, kemudian simpan."), { id: "karakter" }),
      S("", "Masalah biasa", J(["Masalah", "Cara selesaikan"],
        ["Tidak masuk ke sekolah", "Log keluar, kemudian log masuk dengan e-mel DELIMa yang didaftarkan. Jika masih gagal, hubungi admin sekolah."],
        ["“Masukkan jadual waktu dahulu”", "Ambil jadual dahulu (langkah 2)."],
        ["RPH tiada SK dan SP", "Pilih RPT dahulu (langkah 3). Untuk RPH yang sudah dibuat, tanda SP dalam RPH itu."],
        ["AI berhenti di tengah jalan", "Buka semula RPH Mingguan dan tekan <b>Jana RPH minggu ini</b> sekali lagi. RPH yang masih kosong akan diisi, RPH lain tidak berubah."],
        ["Baki token AI habis", "RPH masih boleh dibuat dan diisi sendiri. Token diset semula pada awal bulan."],
        ["Paparan lama atau butang tiada", "Muat semula halaman."])
        + `<p class="pg-pdf">Panduan yang sama ada dalam aplikasi, di menu <b>Panduan Pengguna</b>.</p>`, { id: "masalah", baru: 1 }),
    ],
  };

  /* ================= PENYEMAK ================= */
  const penyemak = {
    id: "penyemak", nama: "Penyemak", tajuk: "Panduan Penyemak", sub: "Untuk GB, PK dan guru yang dilantik menyemak RPH",
    alir: [["Buka", "Semakan RPH"], ["Pilih guru", "Lihat RPH dihantar"], ["Baca", "PDF RPH"], ["Beri gred", "1 hingga 5 bintang"], ["Putuskan", "Sahkan atau minta pindaan"]],
    seksi: [
      S(1, "Log masuk", logMasuk(N("Penyemak yang turut mengajar menulis RPH sendiri seperti guru lain. Rujuk <b>Panduan Guru</b>.") + N("<b>Perlukan bantuan semasa menggunakan aplikasi?</b> Tekan butang <b>? Cara guna</b> di bahagian atas setiap halaman. Langkah halaman itu dipaparkan, dan <b>Tunjukkan pada skrin</b> menyorot butang yang perlu ditekan.")), { id: "p-masuk", video: "TjOf3UrJehA" }),
      S(2, "Buka Semakan RPH", G("p1", "160mm", "Notis semakan dan menu Semakan RPH")
        + L("Tekan <b>Semak sekarang</b> pada notis kuning di halaman Utama, atau", "Buka menu <b>Semakan RPH</b>. Nombor kuning ialah bilangan RPH yang menunggu.")
        + N("Anda hanya boleh membuka RPH guru yang ditetapkan kepada anda. Jika senarai tidak betul, hubungi admin sekolah."), { id: "semakan", baru: 1, pergi: ["semakan", "Buka Semakan RPH"] }),
      S(3, "Lihat siapa yang sudah hantar", G("p2", "138mm", "Rekod penghantaran")
        + L("<b>Rekod penghantaran</b> menunjukkan semua guru sekolah mengikut minggu. Tekan <b>Muat turun PDF</b> untuk mencetaknya.", "Tekan <b>Semak RPH</b> untuk mula menyemak.")
        + J(["Tanda", "Maksud"], ["Tanda hijau", "Dihantar sebelum tarikh hantar"], ["Tanda merah", "Ada RPH dihantar selepas tarikh hantar"], ["Bintang", "Purata gred minggu itu"], ["Sengkang (–)", "Tiada RPH dihantar"])
        + N("Guru juga boleh melihat rekod ini dalam menu <b>Rekod RPH</b>, tetapi gred guru lain disembunyikan."), { id: "p-rekod", baru: 1 }),
      S(4, "Pilih guru", P("Dalam tab <b>Dihantar</b>, tekan nama guru (1). Nombor kuning ialah bilangan RPH guru itu yang menunggu.") + G("p3", "150mm", "Senarai guru yang menghantar"), { id: "p-guru", baru: 1 }),
      S(5, "Pilih cara menyemak", G("p4", "140mm", "Senarai RPH seorang guru")
        + L("Tekan <b>Buka</b> untuk membaca satu RPH. Cara ini membolehkan anda memberi ulasan.", "Jika semua RPH guru itu sudah dibaca dan sama mutunya, pilih satu gred untuk semua.", "Tekan <b>Sahkan semua</b>. Gred yang sama diberi kepada setiap RPH dalam senarai.")
        + P("<b>Beberapa guru serentak:</b> dalam tab <b>Dihantar</b>, tanda kotak pada nama guru, atau tekan <b>Pilih semua guru</b>. Pilih satu gred, kemudian tekan <b>Sahkan</b>.")
        + N("Pengesahan pukal tidak menyertakan ulasan. Baca RPH dahulu sebelum menggunakannya.", 1), { id: "p-cara" }),
      S(6, "Baca RPH", P("RPH dipaparkan sebagai PDF, sama seperti yang dicetak. Di telefon, tekan <b>Buka PDF</b> (1) jika paparan terlalu kecil.") + G("p5", "150mm", "RPH dibuka sebagai PDF"), { id: "p-baca", baru: 1 }),
      S("", "Perkara untuk disemak", P("Tajuk, SK dan SP sepadan. Objektif boleh diukur. Aktiviti selari dengan objektif. Pentaksiran dinyatakan.")),
      S(7, "Sahkan RPH yang lengkap", G("p6", "140mm", "Pilih gred dan sahkan")
        + L("Pilih <b>gred</b> 1 hingga 5 bintang. Gred wajib untuk mengesahkan.", "Tulis <b>ulasan</b> (pilihan). Guru dapat membacanya.", "Tekan <b>Sahkan</b>.")
        + N("<b>Maksud gred:</b> 5 Cemerlang, 4 Sangat baik, 3 Baik, 2 Memuaskan, 1 Perlu bimbingan."), { id: "p-sah", baru: 1 }),
      S(8, "Minta pindaan", G("p7", "135mm", "Tulis ulasan dan minta pindaan")
        + L("Tulis dengan jelas apa yang perlu dibetulkan. Contoh: “Sila tambah cara pentaksiran bagi aktiviti kumpulan.”", "Tekan <b>Minta pindaan</b>. Gred tidak diperlukan.")
        + P("RPH bertukar kepada <b>Perlu pindaan</b>. Selepas guru menghantar semula, ia muncul semula dalam tab <b>Dihantar</b>."), { id: "p-pinda" }),
      S(9, "Laporan gred guru", P("Laporan ini ada di bahagian bawah tab <b>Semak RPH</b>.") + G("p9", "140mm", "Laporan gred guru")
        + L("Pilih <b>ikut minggu</b> atau <b>sepanjang sesi</b>.", "Muat turun sebagai fail CSV untuk dibuka dalam Excel."), { id: "p-laporan", baru: 1 }),
      S("", "Masalah biasa", J(["Masalah", "Cara selesaikan"],
        ["Menu Semakan RPH tiada", "Peranan anda belum ditukar kepada <b>Pentadbir (penyemak)</b>. Hubungi admin sekolah, kemudian muat semula halaman."],
        ["Senarai guru kosong", "Belum ada RPH dihantar, atau guru belum ditetapkan kepada anda."],
        ["RPH yang sudah disahkan muncul semula", "Guru telah mengubah kandungannya selepas disahkan. Semak semula."],
        ["Tersilap sahkan", "Buka tab <b>Disahkan</b>, buka RPH itu, tulis ulasan dan tekan <b>Minta pindaan</b>."],
        ["PDF tidak keluar", "Muat semula halaman, atau tekan <b>Papar teks</b> jika ada."]), { id: "p-masalah" }),
    ],
  };

  /* ================= ADMIN SEKOLAH ================= */
  const admin = {
    id: "admin", nama: "Admin sekolah", tajuk: "Panduan Admin Sekolah", sub: "Sediakan sekolah supaya guru boleh terus guna",
    alir: [["Guru", "Daftarkan semua"], ["Penyemak", "Lantik dan tetapkan"], ["Kelas", "Nama dan DLP"], ["Takwim", "Cuti dan ujian"], ["Tarikh", "Bila RPH dihantar"]],
    seksi: [
      S(1, "Buka halaman Sekolah", P("Log masuk di <b>rph.vyrvo.my</b> dengan akaun admin sekolah, kemudian buka menu <b>Sekolah</b>.") + G("a1", "98mm", "Halaman Sekolah")
        + L("<b>+ Tambah guru</b> untuk mendaftarkan guru.", "Tab tetapan. Buka satu demi satu mengikut panduan ini. Tanda seru kuning bermaksud tetapan itu perlu dilihat."), { id: "sekolah", video: "B8K6-6M0GWk", pergi: ["sekolah", "Buka Sekolah"] }),
      S("", "Senarai semak sebelum guru mula", J(["Tetapan", "Kenapa penting"],
        ["Guru dan penyemak", "Guru terus masuk ke sekolah, dan RPH ada orang yang menyemak"],
        ["Kelas dan kelas DLP", "Guru memilih kelas daripada senarai. Kelas DLP mendapat DSKP dalam bahasa Inggeris"],
        ["Maklumat sekolah", "Logo dan nama Guru Besar dicetak pada RPH"],
        ["Cuti, ujian, minggu pertama", "RPH tidak dijana pada hari cuti dan mengikut program sekolah"],
        ["Tarikh hantar", "Menentukan RPH dihantar awal atau lewat"]) + N("<b>Perlukan bantuan semasa menggunakan aplikasi?</b> Tekan butang <b>? Cara guna</b> di bahagian atas setiap halaman. Langkah halaman itu dipaparkan, dan <b>Tunjukkan pada skrin</b> menyorot butang yang perlu ditekan.")),
      S(2, "Tambah guru", D(G("a2", "100%", "Dialog Tambah guru"),
        L("Pilih fail senarai guru (Excel atau CSV) yang ada lajur nama, e-mel dan jawatan, atau", "Taip atau tampal nama dan e-mel, kemudian tekan <b>Semak senarai</b>.", "Semak nama, e-mel dan peranan.", "Tekan <b>Daftarkan</b>.")
        + N("Guna e-mel DELIMa guru. Guru terus boleh log masuk dengan Google tanpa kod.")
        + P("Kemudian tekan <b>Salin mesej untuk guru</b> dan hantar ke kumpulan WhatsApp sekolah."), "92mm 1fr"), { id: "a-guru", baru: 1, pergi: ["sekolah?t=guru", "Buka senarai guru"] }),
      S("", "Guru yang belum log masuk", P("Tab <b>Belum log masuk</b> menyenaraikan guru yang sudah didaftarkan tetapi belum masuk. Salin mesej peringatan dari situ.")),
      S(3, "Lantik penyemak", P("Dalam tab <b>Guru</b>, cari guru yang akan menyemak, contohnya GB atau PK.") + G("a3", "125mm", "Tukar peranan guru")
        + L("Tukar peranan kepada <b>Pentadbir (penyemak)</b>.", "Tekan <b>Tetapkan guru</b>."), { id: "a-penyemak", baru: 1, pergi: ["sekolah?t=semakan", "Buka Pentadbir & semakan"] }),
      S("", "Tetapkan guru yang disemak", D(G("a5", "100%", "Pilih guru yang disemak"),
        L("Tanda guru yang disemak oleh pentadbir itu.", "Tekan <b>Simpan</b>.")
        + P("Ulang untuk setiap penyemak. Seorang guru boleh ada lebih daripada seorang penyemak.")
        + N("Tab <b>Pentadbir &amp; semakan</b> menunjukkan bilangan guru yang belum ada penyemak. RPH mereka hanya boleh disahkan oleh admin sekolah.", 1), "88mm 1fr")),
      S(4, "Senarai kelas dan kelas DLP", D(G("a6", "100%", "Senarai kelas"),
        L("Taip nama kelas bagi setiap tahun, dipisahkan dengan koma. Nombor tahun ditambah sendiri.", "Tekan nama kelas di bawah kotak jika ia <b>kelas DLP</b>. Kelas itu bertukar hijau.", "Tekan <b>Simpan senarai kelas</b>.")
        + P("Jika guru sudah mengisi jadual, tekan <b>Ambil dari jadual guru</b> untuk mengisi nama kelas.")
        + N("Bagi kelas DLP, Matematik dan Sains ditukar kepada Mathematics DLP dan Science DLP, dan RPH ditulis dalam bahasa Inggeris."), "100mm 1fr"), { id: "a-kelas", baru: 1, pergi: ["sekolah?t=kelas", "Buka Kelas"] }),
      S(5, "Maklumat sekolah", G("a7", "130mm", "Maklumat sekolah")
        + L("Isi nama <b>Guru Besar atau Pengetua</b>. Nama ini dicetak pada RPH.", "Muat naik <b>logo sekolah</b>.", "Pilih <b>tema warna</b> aplikasi untuk seluruh sekolah.", "Tekan <b>Simpan</b>."), { id: "a-maklumat", baru: 1, pergi: ["sekolah?t=maklumat", "Buka Maklumat sekolah"] }),
      S("", "Google Drive sekolah", P("Di bawah Maklumat sekolah, tekan <b>Sambung Google Drive</b> dan log masuk dengan akaun Google sekolah. Buat sekali sahaja.")
        + P("RPH yang disahkan disimpan sendiri sebagai satu PDF seminggu dalam folder <b>Nama guru → Tahun → Minggu</b>. Selepas 14 hari, isi RPH dipindahkan ke Drive. RPH itu masih boleh dibuka sebagai PDF atau dipulihkan."), { id: "drive", pergi: ["sekolah?t=maklumat", "Buka Maklumat sekolah"] }),
      S(6, "Cuti dan program sekolah", G("a8", "110mm", "Cuti sekolah")
        + L("Isi nama, tarikh mula dan tarikh akhir. Contoh: Hari Sukan, cuti peristiwa.", "Tekan <b>Tambah</b>.")
        + N("Cuti umum dan cuti penggal KPM sudah dimasukkan. Tambah cuti sekolah sendiri sahaja. RPH tidak dijana pada hari ini."), { id: "a-cuti", baru: 1, pergi: ["sekolah?t=cuti", "Buka Cuti sekolah"] }),
      S(7, "Takwim ujian", G("a9", "96mm", "Takwim ujian")
        + L("Pilih fail takwim sekolah dan tekan <b>Baca fail</b>, atau isi tarikh ujian sendiri.", "Pilih <b>tahun yang terlibat</b> bagi setiap ujian, kemudian tekan <b>Simpan takwim</b>.")
        + N("Isi takwim ujian sebelum guru memilih RPT, kerana RPT mengosongkan minggu ujian ini. Jika tarikh ditukar kemudian, minta guru tekan <b>Guna untuk …</b> semula di halaman RPT."), { id: "a-takwim", pergi: ["sekolah?t=takwim", "Buka Takwim ujian"] }),
      S(8, "Minggu pertama persekolahan", G("a10", "120mm", "Minggu pertama persekolahan")
        + L("Semak bilangan hari program, kemudian tekan <b>Simpan tempoh</b>.", "Pilihan: muat naik rancangan orientasi sekolah dan tekan <b>Baca fail</b>. Semak hasilnya sebelum menyimpan.")
        + N("Jika rancangan sekolah tidak dimuat naik, RPH hari program menggunakan templat lalai."), { id: "a-minggu1", baru: 1, pergi: ["sekolah?t=minggu1", "Buka Minggu pertama"] }),
      S(9, "Tarikh hantar RPH", G("a11", "112mm", "Tarikh hantar RPH")
        + L("Pilih <b>hari, masa</b> dan minggu guru perlu menghantar RPH.", "Ubah tarikh minggu tertentu jika perlu, contohnya apabila jatuh pada hari cuti (⚠).")
        + P("Tekan <b>Simpan tarikh hantar</b> di bahagian bawah halaman."), { id: "a-hantar", baru: 1, pergi: ["sekolah?t=hantar", "Buka Tarikh hantar"] }),
      S(10, "Templat RPH dan level guru", D(G("a12", "100%", "Templat RPH"),
        P("<b>Templat RPH:</b> pilih warna, tulisan dan bahagian yang dicetak. Pratonton berubah semasa anda memilih. Tekan <b>Simpan templat</b> (1). Semua guru menggunakan templat yang sama.")
        + P("<b>Level guru:</b> ubah syarat untuk Pro, Elite dan Legend. Nilai asal ialah 4 minggu tepat, 10 RPH 5 bintang dan purata 4.5.")
        + G("a13", "100%", "Tetapan level guru"), "88mm 1fr"), { id: "a-templat", pergi: ["sekolah?t=templat", "Buka Templat RPH"] }),
      S(11, "Pantau penghantaran", P("Buka menu <b>Semakan RPH</b>. Rekod semua guru dipaparkan mengikut penyemak. Tekan <b>Muat turun PDF</b> (1) untuk mencetak rekod.") + G("a15", "140mm", "Rekod penghantaran semua guru")
        + P("Tekan <b>Semak RPH</b>. Tab <b>Semua guru</b> menunjukkan setiap guru yang sudah menghantar, penyemaknya, dan bilangan RPH yang menunggu, perlu pindaan atau disahkan. Tekan nama guru untuk membuka RPH. RPH draf tidak dipaparkan.")
        + N("Admin sekolah boleh menyemak dan mengesahkan RPH semua guru. Cara menyemak ada dalam <b>Panduan Penyemak</b>."), { id: "a-pantau", baru: 1, pergi: ["semakan", "Buka Semakan RPH"] }),
      S("", "Masalah biasa", J(["Masalah", "Cara selesaikan"],
        ["Guru keluar borang “Sertai sekolah”", "E-mel yang digunakan tidak sama dengan yang didaftarkan. Tambah e-mel itu, atau minta guru guna e-mel DELIMa."],
        ["“Kuota lesen penuh”", "Buka tab <b>Lesen</b> untuk menambah bilangan guru."],
        ["“Sudah dalam sekolah lain”", "Guru perlu dikeluarkan daripada sekolah lama dahulu oleh admin sekolah itu."],
        ["Guru berpindah sekolah", "Dalam tab <b>Guru</b>, tekan <b>Keluarkan</b>."],
        ["Kelas tiada dalam pilihan guru", "Tambah nama kelas dalam tab <b>Kelas</b>."]), { id: "a-masalah" }),
    ],
  };

  /* ================= AKAUN (dalam aplikasi sahaja) ================= */
  const akaun = {
    id: "akaun", nama: "Akaun & langganan", tajuk: "Akaun dan langganan", sub: "Untuk pengguna individu dan sekolah baharu", tiadaPdf: true,
    seksi: [
      S(1, "Setup kali pertama", L("Isi <b>nama penuh</b> (dicetak pada RPH) dan <b>jawatan</b>.",
        "<b>Sudah didaftarkan oleh admin sekolah?</b> Log masuk dengan e-mel yang sama dan anda terus masuk ke sekolah.",
        "<b>Sertai sekolah dengan kod:</b> masukkan kod jemputan daripada admin sekolah, kemudian tekan <b>Sertai</b>.",
        "<b>Daftar sekolah baharu:</b> isi nama sekolah, kod sekolah, negeri dan peringkat. Anda menjadi admin sekolah.",
        "<b>Guna secara individu:</b> pilih negeri dan tekan <b>Teruskan</b>. Anda boleh sertai sekolah kemudian.")
        + N("Tiada akaun Google? Tekan <b>Guna e-mel &amp; kata laluan</b> di halaman log masuk. Jika terlupa kata laluan, isi e-mel dan tekan <b>Lupa kata laluan?</b>."), { id: "mula" }),
      S(2, "Kemas kini profil", L("Tekan nama anda di bahagian bawah menu sisi untuk membuka <b>Akaun saya</b>.", "Kemas kini nama dan jawatan, kemudian tekan <b>Simpan profil</b>.", "Di halaman <b>Utama</b>, lengkapkan kad <b>Maklumat Guru</b>."), { id: "profil", pergi: ["akaun", "Buka Akaun saya"] }),
      S(3, "Langganan dan bayaran", L("Buka <b>Akaun saya</b> untuk melihat status langganan dan pilih cara bayar.",
        "<b>QR Pay:</b> imbas kod QR atau buat pindahan bank, kemudian muat naik resit.",
        "<b>Shopee:</b> beli di kedai Shopee kami, kemudian masukkan No. Pesanan (langganan guru sahaja).",
        "<b>LPO:</b> untuk sekolah di daerah Miri, tekan <b>Mohon sebut harga</b> dan isi borang.",
        "Admin sekolah boleh membeli <b>lesen sekolah</b> untuk semua guru di halaman <b>Sekolah</b>.")
        + N("Bayaran QR Pay, Shopee dan LPO disemak secara manual, biasanya dalam masa 24 jam."), { id: "langgan", pergi: ["akaun", "Buka Akaun saya"] }),
      S(4, "Guna di telefon", L("Apabila sepanduk <b>Pasang aplikasi</b> muncul, tekan untuk memasang Vyrvo RPH di skrin utama telefon.",
        "Guna bar navigasi bawah untuk bertukar halaman.", "Leret kiri atau kanan di RPH Mingguan untuk bertukar minggu.",
        "Di bahagian bawah menu sisi, tekan <b>BM | EN</b> untuk menukar bahasa, dan butang tema untuk mod gelap atau cerah.")
        + N("Draf RPH disimpan dalam telefon jika talian terputus semasa menulis."), { id: "telefon" }),
    ],
  };

  const css = `
.pg{line-height:1.55}
.pg p{margin:0 0 .7em}
.pg-g{display:block;border:1px solid var(--garis,#d9dcec);border-radius:12px;margin:10px auto;width:var(--w,100%);max-width:100%;height:auto;background:#fff}
.pg-dua{display:grid;grid-template-columns:var(--k,1fr 1fr);gap:16px;align-items:start}
.pg-dua>div{min-width:0}.pg .pg-dua.tiada{display:block}.pg-dua .pg-g{margin-top:4px}
.pg ol.pg-t{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px}
.pg ol.pg-t li{display:grid;grid-template-columns:26px 1fr;gap:10px;margin:0;padding:0;border:0}
.pg ol.pg-t li>i{font:800 13px/26px Sora,sans-serif;width:26px;height:26px;border-radius:50%;background:#D93A40;color:#fff;text-align:center}
.pg-nota{background:#eef9f4;color:#123d2c;border-left:4px solid #1fa971;border-radius:0 10px 10px 0;padding:9px 13px;margin:10px 0;break-inside:avoid}
.pg-nota.awas{background:#fff6e0;color:#4a3500;border-color:#f0a81c}
.pg-jw{overflow-x:auto}
.pg-j{width:100%;border-collapse:collapse;margin:8px 0}
.pg-j td,.pg-j th{border-bottom:1px solid var(--garis,#dfe2f0);padding:8px;text-align:left;vertical-align:top}
.pg-j th{font:700 .88em Sora,sans-serif;color:var(--ungu,#5a37ee)}.pg-j tr{break-inside:avoid}
.pg-l{display:inline-block;border-radius:99px;padding:1px 11px;font-weight:700;font-size:.9em;white-space:nowrap}
.pg-alir{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:8px;margin:14px 0 6px}
.pg-alir div{border:1.5px solid color-mix(in srgb,var(--ungu,#6D4AFF) 25%,transparent);border-radius:12px;padding:9px 10px;font-size:.84em;line-height:1.35}
.pg-alir b{display:block;font:700 1.08em Sora,sans-serif;color:var(--ungu,#5a37ee);margin-bottom:2px}`;
  // Gambar yang belum dimuat naik disembunyikan supaya teks tetap kemas
  addEventListener("error", (e) => { const x = e.target; if (!x?.classList?.contains("pg-g")) return; x.style.display = "none"; const d = x.closest(".pg-dua"); if (d && x.parentElement === d.firstElementChild) d.classList.add("tiada"); }, true);
  const alir = (a) => (a ? `<div class="pg-alir" style="--n:${a.length}">${a.map(([x, y], i) => `<div><b>${i + 1}. ${x}</b>${y}</div>`).join("")}</div>` : "");
  // Topik untuk aplikasi: seksi tanpa id digabung ke topik sebelumnya
  const topik = (g) => g.seksi.reduce((out, s) => { if (s.id) out.push({ ...s, bahagian: [s] }); else out.at(-1).bahagian.push(s); return out; }, []);
  return { senarai: [guru, penyemak, admin, akaun], css, alir, topik };
})();
