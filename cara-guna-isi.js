/* Vyrvo RPH — isi "Cara guna" setiap halaman (dipaparkan oleh cara-guna.js)
 * Kunci = halaman. Semakan: semakan-<tab>, Sekolah: sekolah-<tab>.
 * t = tajuk [BM, EN]; p = topik panduan penuh (id dalam panduan-isi.js);
 * s = langkah: [tajuk BM, teks BM, tajuk EN, teks EN, pemilih CSS butang/bahagian yang disorot].
 * Jika nama butang atau aliran berubah, tukar di sini dan dalam panduan-isi.js.
 */
"use strict";
window.CARA_GUNA = {
  utama: { t: ["Utama", "Home"], p: "jana", s: [
    ["Mula dari sini", "Tekan Buka RPH minggu ini untuk menyediakan RPH.", "Start here", "Press the button to open this week's plans.", '.ut-hero a.btn[href^="#minggu"]'],
    ["Lihat status RPH", "Nombor menunjukkan RPH yang masih draf, menunggu semakan, disahkan atau perlu pindaan.", "Check plan status", "The numbers show plans in draft, awaiting review, approved or needing changes.", '#app a[href^="#minggu"]:not(.btn)'],
    ["Buka kelas dalam jadual", "Tekan mana-mana kelas untuk membuka RPH kelas itu.", "Open a class", "Press any class in the timetable to open its plan.", ".ut-jgrid,.ut-slot,#app .kad a[href^=\"#rph\"],.um-lepas"],
    ["Lengkapkan Maklumat Guru", "Maklumat ini diperlukan untuk naik ke level 2.", "Complete your teacher details", "These details are needed to reach level 2.", "#bMkGuru"]] },
  minggu: { t: ["RPH Mingguan", "Weekly plans"], p: "jana", s: [
    ["Pilih minggu", "Guna anak panah atau senarai minggu.", "Choose the week", "Use the arrows or the week list.", "#pilihM"],
    ["Semak tajuk pada kad", "Tajuk diambil daripada RPT. Tekan Pilih SK/SP jika mahu mengajar tajuk lain.", "Check the topic on each card", "Topics come from your yearly plan. Press Choose SK/SP to teach a different topic.", ".mg-tukar,.mg-grid"],
    ["Tekan Jana RPH minggu ini", "AI menulis RPH yang belum ada isi. Satu RPH menggunakan satu token.", "Press Generate", "AI writes the plans that are still empty. One plan uses one token.", "#bJana"],
    ["Semak setiap RPH", "Tekan kad untuk membuka RPH dan mengubah isinya.", "Check each plan", "Press a card to open the plan and edit it.", ".mg-kad[data-buka] .mg-isi,.mg-kad"],
    ["Hantar untuk semakan", "Selepas semua RPH disemak, tekan Hantar semua untuk semakan.", "Submit for review", "After checking every plan, press Submit all for review.", "#bHantarSemua"]] },
  rph: { t: ["Borang RPH", "Lesson plan form"], p: "tulis", s: [
    ["Semak maklumat kelas", "Pastikan tarikh, masa, kelas dan tajuk betul.", "Check the class details", "Make sure the date, time, class and topic are correct.", '#fRph [name="tajuk"]'],
    ["Tanda SP yang diajar", "Cari SP dengan kod atau kata kunci, kemudian tanda kotaknya.", "Tick the SP you will teach", "Search by code or keyword, then tick the box.", "#cariSp"],
    ["Semak objektif dan aktiviti", "Ubah supaya sesuai dengan murid anda. Isi yang ditulis AI boleh silap.", "Check objectives and activities", "Adjust them to suit your pupils. AI content can be wrong.", '#fRph [name="objektif"]'],
    ["Simpan atau hantar", "Simpan jika belum siap. Hantar untuk semakan jika sudah lengkap.", "Save or submit", "Save if it is not finished. Submit for review when it is complete.", "#bHantar,#bSimpan"]] },
  "rph-karakter": { t: ["RPH Pembentukan Karakter", "Character building plan"], p: "karakter", s: [
    ["Pilih sesi", "Elemen, tajuk dan amalan diisi daripada RPT.", "Choose the session", "The element, title and practice are filled in from the yearly plan.", "#rkS,#rkRpt"],
    ["Semak rancangan", "Ubah konteks, aktiviti dan bahan jika perlu.", "Check the plan", "Change the context, activities and materials if needed.", "#rkKon"],
    ["Hantar sebagai rancangan", "Hantar RPH sebelum kelas berlangsung.", "Submit the plan", "Submit it before the class takes place.", "#bHantar,#bSimpan"],
    ["Lengkapkan laporan kemudian", "Pada hari kelas, buka menu Laporan Karakter untuk mengisi kehadiran, catatan dan gambar.", "Complete the report later", "On the day of the class, open Character Report to add attendance, notes and photos.", ""]] },
  refleksi: { t: ["Refleksi selepas kelas", "Reflection after class"], p: "refleksi", s: [
    ["Pilih kelas", "Senarai ini menunjukkan kelas yang sudah tamat tetapi belum ada refleksi.", "Choose a class", "This list shows finished classes that have no reflection yet.", ".rf-kad summary,.rf-kosong"],
    ["Isi bilangan murid", "Tekan Semua capai jika semua murid mencapai objektif.", "Enter the number of pupils", "Press All achieved if every pupil met the objectives.", ".rf-kad[open] [data-semua],.rf-kad[open] [data-capai]"],
    ["Pilih ayat refleksi", "Tekan ayat yang sesuai, kemudian ubah mengikut keadaan kelas.", "Choose a reflection", "Press a suitable sentence, then edit it to match the class.", '.rf-kad[open] [data-untuk="refleksi"]'],
    ["Simpan", "Jika kelas tidak berjalan, tanda PdP tidak dilaksanakan dahulu.", "Save", "If the class did not take place, tick that option first.", ".rf-kad[open] [data-simpan]"]] },
  arkib: { t: ["Arkib RPH", "Plan archive"], p: "cetak", s: [
    ["Cari RPH", "Taip tajuk atau kelas, atau pilih subjek.", "Find a plan", "Type a topic or class, or choose a subject.", "#rpCari"],
    ["Tapis ikut status", "Contohnya, tekan Perlu pindaan untuk melihat RPH yang mesti dibetulkan.", "Filter by status", "For example, press Needs changes to see plans you must correct.", "[data-s=pindaan],[data-s=semua]"],
    ["Buka atau cetak seminggu", "Tekan Buka minggu atau Cetak pada minggu yang dikehendaki.", "Open or print a week", "Press Open week or Print on the week you want.", "#app [data-cetak]"]] },
  karakter: { t: ["Laporan Karakter", "Character report"], p: "karakter", s: [
    ["Pilih sesi", "Kelas Pembentukan Karakter yang perlu laporan disenaraikan di sini.", "Choose a session", "Character building classes that need a report are listed here.", "#app .kad"],
    ["Mengganti guru lain?", "Tekan Laporan kelas ganti untuk membuat laporan kelas yang anda ganti.", "Covering another teacher?", "Press the relief class button to report on a class you covered.", '#app a[href*="baru=1"]']] },
  "karakter-borang": { t: ["Isi laporan karakter", "Fill in the character report"], p: "karakter", s: [
    ["Semak maklumat sesi", "Pastikan tarikh, kelas dan masa betul.", "Check the session details", "Make sure the date, class and time are correct.", "#lkT"],
    ["Isi kehadiran", "Masukkan jumlah murid dan bilangan yang hadir.", "Enter attendance", "Enter the number of pupils and how many were present.", "#lkHd"],
    ["Pilih catatan", "Tekan ayat yang sesuai dan ubah jika perlu.", "Choose notes", "Press a suitable sentence and edit it if needed.", "#fLk [data-ayat]"],
    ["Tambah gambar dan simpan", "Ikut susunan di bahagian bawah borang.", "Add photos and save", "Use the section at the bottom of the form.", '#fLk input[type=file],#fLk [type=submit],#app .melekat .btn']] },
  "semakan-rekod": { t: ["Rekod penghantaran", "Submission record"], p: "rekod", s: [
    ["Cari baris guru", "Setiap baris ialah seorang guru. Setiap lajur ialah satu minggu.", "Find the teacher's row", "Each row is a teacher. Each column is a week.", ".rh-jadual"],
    ["Fahami tanda", "Hijau: dihantar sebelum tarikh hantar. Merah: lewat. Bintang: purata gred.", "Read the marks", "Green: on time. Red: late. Stars: average grade.", ".rh-jadual tbody tr,.rh-jadual"],
    ["Tukar paparan", "Guna tab ini untuk melihat papan level guru.", "Switch the view", "Use these tabs to see the teacher levels.", ".rh-panel [data-rh=level]"]] },
  "semakan-level": { t: ["Papan level guru", "Teacher levels"], p: "rekod", s: [
    ["Lihat level semua guru", "Level dikira semula berdasarkan penghantaran dan gred RPH.", "See every teacher's level", "Levels are recalculated from submissions and grades.", ".lv-papan"],
    ["Cara naik level", "Lengkapkan maklumat dan jadual, hantar RPH tepat masa, dan dapatkan gred yang baik.", "How to level up", "Complete your details and timetable, submit on time and earn good grades.", ""]] },
  "semakan-semak": { t: ["Semak RPH", "Review plans"], p: "semakan", s: [
    ["Buka tab Dihantar", "RPH yang menunggu semakan ada di sini.", "Open the Submitted tab", "Plans waiting for review are here.", "#app [data-s=dihantar]"],
    ["Pilih guru", "Tekan nama guru untuk melihat RPHnya.", "Choose a teacher", "Press a name to see that teacher's plans.", ".sg-guru"],
    ["Sahkan satu atau pukal", "Buka satu RPH untuk memberi ulasan, atau tanda beberapa guru dan sahkan dengan satu gred.", "Approve one or many", "Open a plan to give comments, or tick several teachers and approve them with one grade.", ""],
    ["Muat turun laporan gred", "Pilih minggu atau sepanjang sesi, kemudian tekan CSV.", "Download the grade report", "Choose a week or the whole year, then press CSV.", "#grCsv"]] },
  semak: { t: ["Semak satu RPH", "Review one plan"], p: "p-sah", s: [
    ["Baca RPH", "Tekan Buka PDF jika paparan terlalu kecil.", "Read the plan", "Press Open PDF if the view is too small.", ".pdf-rph a.btn,.pdf-rph"],
    ["Pilih gred", "Gred 1 hingga 5 bintang wajib untuk mengesahkan.", "Choose a grade", "A grade of 1 to 5 stars is required to approve.", "#app [data-g]"],
    ["Tulis ulasan", "Pilihan untuk pengesahan. Jika meminta pindaan, nyatakan perkara yang perlu dibetulkan.", "Write a comment", "Optional when approving. When asking for changes, say what needs to be corrected.", "#ulasan"],
    ["Sahkan atau minta pindaan", "Guru dapat melihat keputusan dan ulasan anda.", "Approve or ask for changes", "The teacher can see your decision and comment.", "[data-st=disahkan]"]] },
  jadual: { t: ["Jadual Waktu", "Timetable"], p: "jadual", s: [
    ["Ambil jadual sekolah", "Tekan Ambil jadual saya, semak, kemudian simpan.", "Get the school timetable", "Press the button, check it, then save.", "#jcAmbil"],
    ["Atau isi sendiri", "Pilih hari dan masa. Beberapa hari boleh dipilih serentak.", "Or enter it yourself", "Choose the day and time. You can choose several days at once.", "#jbHari"],
    ["Pilih kelas dan subjek", "Kemudian tekan Tambah.", "Choose the class and subject", "Then press Add.", "#jSub"],
    ["Semak senarai", "Tekan Ubah atau Padam jika ada kesilapan.", "Check the list", "Press Edit or Delete to fix a mistake.", "#app [data-ubah]"]] },
  rpt: { t: ["RPT Tahunan", "Yearly plan"], p: "rpt", s: [
    ["Pilih kelas dan subjek", "Ulang langkah ini untuk setiap kelas.", "Choose the class and subject", "Repeat these steps for every class.", "#app>.tab button,#app .tab button"],
    ["Lihat RPT siap", "Tekan Lihat / Cetak untuk membaca isinya.", "View the ready-made plan", "Press View / Print to read it.", "#rtLihat"],
    ["Guna RPT itu", "Tekan butang Guna untuk kelas anda. Tajuk, SK dan SP setiap minggu terus disimpan.", "Use the plan", "Press the Use button for your class. Weekly topics, SK and SP are saved.", "#rtGunaTerus"],
    ["Ubah jika perlu", "Tukar tajuk mana-mana minggu, kemudian tekan Simpan RPT.", "Edit if needed", "Change the topic of any week, then press Save.", "#bSimpanRpt"]] },
  takwim: { t: ["Takwim", "School calendar"], p: "jana", s: [
    ["Lihat minggu semasa", "Cuti dan peperiksaan yang terdekat ditunjukkan di sini.", "See the current week", "The nearest holidays and exams are shown here.", ".tk-kini"],
    ["Tapis senarai", "Pilih Cuti atau Peperiksaan sahaja.", "Filter the list", "Choose holidays or exams only.", "#app [data-f=cuti]"],
    ["Tarikh tidak betul?", "Takwim sekolah diurus oleh admin sekolah. Maklumkan kepada mereka.", "Wrong date?", "The calendar is managed by your school admin. Let them know.", ""]] },
  akaun: { t: ["Akaun saya", "My account"], p: "profil", s: [
    ["Semak langganan", "Tarikh tamat langganan ada di bahagian atas.", "Check your subscription", "The expiry date is at the top.", "#app .kad"],
    ["Kemas kini profil", "Nama ini dicetak pada RPH. Tekan Simpan profil selepas mengubahnya.", "Update your profile", "This name is printed on your plans. Press Save profile after changing it.", "#pNama"]] },
  "sekolah-guru": { t: ["Senarai guru", "Teachers"], p: "a-guru", s: [
    ["Tambah guru", "Muat naik fail Excel, atau tampal nama dan e-mel DELIMa.", "Add teachers", "Upload an Excel file, or paste names and DELIMa emails.", "#bTambahG"],
    ["Hantar mesej kepada guru", "Salin mesej ini ke kumpulan WhatsApp sekolah.", "Message your teachers", "Copy this message to the school WhatsApp group.", "#bSalinM"],
    ["Lantik penyemak", "Tukar peranan kepada Pentadbir (penyemak), kemudian tekan Tetapkan guru.", "Appoint reviewers", "Change the role to reviewer, then press Assign teachers.", "#app [data-peranan]"],
    ["Cari atau keluarkan guru", "Guna kotak carian. Tekan Keluarkan jika guru berpindah sekolah.", "Find or remove a teacher", "Use the search box. Press Remove if a teacher has moved.", "#cariG"]] },
  "sekolah-kelas": { t: ["Senarai kelas", "Classes"], p: "a-kelas", s: [
    ["Taip nama kelas", "Pisahkan dengan koma. Nombor tahun ditambah sendiri.", "Type the class names", "Separate them with commas. The year number is added for you.", "#app input[data-kl]"],
    ["Tanda kelas DLP", "Tekan nama kelas di bawah kotak. Kelas DLP bertukar hijau.", "Mark DLP classes", "Press the class name under the box. DLP classes turn green.", "#klSenarai"],
    ["Simpan", "Tekan Simpan senarai kelas.", "Save", "Press Save class list.", "#bSimpanKelas"]] },
  "sekolah-semakan": { t: ["Pentadbir dan semakan", "Reviewers"], p: "a-penyemak", s: [
    ["Lihat penyemak", "Setiap pentadbir dan guru yang disemaknya disenaraikan di sini.", "See the reviewers", "Each reviewer and their teachers are listed here.", "#app .hm-isi .kad"],
    ["Tetapkan guru", "Tanda guru yang disemak oleh pentadbir itu, kemudian simpan.", "Assign teachers", "Tick the teachers this person reviews, then save.", "#app .hm-isi [data-tetap]"]] },
  "sekolah-menunggu": { t: ["Belum log masuk", "Not signed in yet"], p: "a-guru", s: [
    ["Semak senarai", "Guru ini sudah didaftarkan tetapi belum pernah masuk.", "Check the list", "These teachers are registered but have never signed in.", "#app .hm-isi .kad"],
    ["Hantar peringatan", "Salin mesej dan hantar kepada mereka. Ingatkan supaya guna e-mel DELIMa.", "Send a reminder", "Copy the message and send it to them. Remind them to use their DELIMa email.", "#bSalinM"]] },
  "sekolah-lesen": { t: ["Lesen sekolah", "School licence"], p: "langgan", s: [
    ["Masukkan bilangan guru", "Jumlah bayaran dikira sendiri.", "Enter the number of teachers", "The total is calculated for you.", "#kuota"],
    ["Pilih cara bayar", "Ikut arahan bagi cara bayar yang dipilih.", "Choose how to pay", "Follow the steps for the payment method you choose.", "#app .hm-isi [data-m=qr]"]] },
  "sekolah-maklumat": { t: ["Maklumat sekolah", "School details"], p: "a-maklumat", s: [
    ["Isi nama Guru Besar", "Nama ini dicetak pada RPH.", "Enter the head teacher's name", "This name is printed on lesson plans.", "#sGb"],
    ["Muat naik logo", "Logo juga dicetak pada RPH.", "Upload the logo", "The logo is printed on lesson plans too.", "#bLogoMuat"],
    ["Simpan", "Tekan Simpan selepas membuat perubahan.", "Save", "Press Save after making changes.", "#bSimpanSek"],
    ["Sambung Google Drive", "Buat sekali sahaja. RPH yang disahkan disimpan sebagai PDF.", "Connect Google Drive", "Do this once. Approved plans are stored as PDFs.", "#bDriveSambung"]] },
  "sekolah-templat": { t: ["Templat RPH", "Plan template"], p: "a-templat", s: [
    ["Pilih bahagian", "Ubah warna, header, jadual, kandungan dan ruang pengesahan.", "Choose a section", "Change the colours, header, table, content and sign-off area.", "#app [data-rt=umum]"],
    ["Lihat pratonton", "Contoh RPH berubah semasa anda memilih.", "See the preview", "The sample changes as you choose.", "#tpKertas"],
    ["Simpan templat", "Semua guru akan menggunakan templat ini.", "Save the template", "All teachers will use this template.", "#bTpSimpan"]] },
  "sekolah-cuti": { t: ["Cuti sekolah", "School holidays"], p: "a-cuti", s: [
    ["Isi nama dan tarikh", "Contoh: Hari Sukan atau cuti peristiwa. Cuti umum KPM sudah ada.", "Enter the name and dates", "For example, Sports Day. Public holidays are already included.", "#cNama"],
    ["Tekan Tambah", "RPH tidak dijana pada tarikh ini.", "Press Add", "Plans are not generated on these dates.", "#bCuti"]] },
  "sekolah-takwim": { t: ["Takwim ujian", "Exam calendar"], p: "a-takwim", s: [
    ["Baca daripada fail", "Pilih fail takwim sekolah, kemudian tekan Baca fail.", "Read from a file", "Choose your school calendar file, then press Read file.", "#bdBaca"],
    ["Atau isi sendiri", "Masukkan nama ujian dan tarikhnya.", "Or enter it yourself", "Enter the exam name and dates.", "#twSenarai"],
    ["Pilih tahun yang terlibat", "Contohnya Tahun 6 sahaja.", "Choose the years involved", "For example, Year 6 only.", "#twSenarai [data-dj]"],
    ["Simpan takwim", "Buat langkah ini sebelum guru memilih RPT.", "Save the calendar", "Do this before teachers choose their yearly plans.", "#bTwSimpan"]] },
  "sekolah-minggu1": { t: ["Minggu pertama", "First weeks"], p: "a-minggu1", s: [
    ["Semak bilangan hari", "Ubah jika tempoh program sekolah anda berbeza.", "Check the number of days", "Change it if your school's programme is different.", "#mp1Semua"],
    ["Simpan tempoh", "RPH pada hari program mengikut tempoh ini.", "Save the period", "Plans on programme days follow this setting.", "#bMp1Simpan"],
    ["Muat naik rancangan (pilihan)", "Pilih fail orientasi dan tekan Baca fail. Semak hasilnya sebelum menyimpan.", "Upload a programme (optional)", "Choose the orientation file and press Read file. Check the result before saving.", "#app [data-bd]"]] },
  "sekolah-level": { t: ["Level guru", "Teacher levels"], p: "a-templat", s: [
    ["Tetapkan syarat", "Tentukan bilangan minggu tepat masa, RPH 5 bintang dan purata gred.", "Set the requirements", "Set the on-time weeks, 5-star plans and average grade.", "#lvM"],
    ["Simpan tetapan", "Level semua guru dikira semula.", "Save", "Every teacher's level is recalculated.", "#bLvSimpan"]] },
  "sekolah-hantar": { t: ["Tarikh hantar RPH", "Submission dates"], p: "a-hantar", s: [
    ["Pilih hari dan masa", "Tetapan ini digunakan untuk setiap minggu.", "Choose the day and time", "This applies to every week.", "#rhHari"],
    ["Ubah minggu tertentu", "Contohnya apabila tarikh jatuh pada hari cuti.", "Change a particular week", "For example, when the date falls on a holiday.", "#rhSenarai tr,#rhSenarai"],
    ["Simpan", "Tekan Simpan tarikh hantar di bahagian bawah halaman.", "Save", "Press the save button at the bottom of the page.", "#rhSimpan"]] },
};
