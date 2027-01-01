/* Vyrvo RPH — Dwibahasa antara muka (Bahasa Melayu lalai / English)
 * - Suis BM | EN di bar sisi & halaman log masuk. Pilihan disimpan dalam pelayar + profil.tetapan.bahasa.
 * - Terjemah teks antara muka sahaja (nod teks, placeholder, title, confirm/prompt/alert, format tarikh).
 * - TIDAK menyentuh isi RPH / input / textarea / cip pilihan / cetakan (#cetak, .rph-cetak, pratonton templat).
 * Dimuatkan terus selepas app.js.
 */
"use strict";
window.I18N = (() => {
  const KUNCI = "vyrvo-bahasa";
  let bahasa = "ms";
  try { bahasa = localStorage.getItem(KUNCI) === "en" ? "en" : "ms"; } catch { /* */ }
  document.documentElement.lang = bahasa;

  /* ---------- Kamus BM → EN ---------- */
  const K = {
    // Navigasi & umum
    "Utama": "Home", "RPH Mingguan": "Weekly Lesson Plans", "Jadual Waktu": "Timetable", "RPT Tahunan": "Yearly Plan",
    "Semakan RPH": "Lesson Plan Review", "Sekolah": "School", "Menu": "Menu", "Pengurusan": "Management", "Pemilik": "Owner",
    "Panel Superadmin": "Superadmin Panel", "Akaun saya": "My account", "Log keluar": "Log out", "Log masuk": "Log in",
    "Log keluar daripada Vyrvo RPH?": "Log out of Vyrvo RPH?", "Kecilkan / besarkan menu": "Collapse / expand menu", "Tutup menu": "Close menu",
    "Langgan RM39/tahun": "Subscribe RM39/year", "RPH tanpa had, AI & cetak PDF": "Unlimited lesson plans, AI & PDF printing",
    "Pemilik Vyrvo": "Vyrvo Owner", "Tidak aktif": "Inactive", "Aktif hingga": "Active until", "Percubaan": "Trial",
    "Arkib RPH": "Lesson Plan Archive", "Takwim": "Calendar", "Memuatkan…": "Loading…", "Mengambil masa terlalu lama?": "Taking too long?",
    "Muat semula": "Reload", "Simpan": "Save", "Batal": "Cancel", "Padam": "Delete", "Tambah": "Add", "+ Tambah": "+ Add", "Pilih": "Select",
    "Pilih semua": "Select all", "Tetapkan": "Set", "Tetapkan semula": "Reset", "Teruskan": "Continue", "Selesai": "Done", "Urus": "Manage",
    "Keluarkan": "Remove", "Kosongkan": "Clear", "Sahkan": "Approve", "✔ Sahkan": "✔ Approve", "Semak": "Review", "Tindakan": "Action",
    "Tiada": "None", "Lain-lain": "Others", "Seterusnya": "Next", "Kini": "Now", "Jumlah": "Total", "Pratonton": "Preview", "Mula": "Start",
    "Tamat": "End", "Dari": "From", "Hingga": "To", "Disimpan": "Saved", "Tiada item.": "No items.", "Tiada padanan.": "No matches.",
    "Pilihan.": "Optional.", "baru tadi": "just now", "minit lalu": "minutes ago", "jam lalu": "hours ago", "hari lalu": "days ago",
    "hari lagi": "days left", "hari ini": "today", "bulan ini": "this month", "Profil": "Profile", "Profil disimpan": "Profile saved",
    "Simpan profil": "Save profile", "Bahasa": "Language", "← Minggu": "← Week", "← RPH mingguan": "← Weekly plans", "← Senarai": "← List",
    "Buka →": "Open →", "Tulis →": "Write →", "Selamat datang": "Welcome", "Selamat datang,": "Welcome,", "Selamat datang 👋": "Welcome 👋",
    "Cikgu": "Teacher", "Anda": "You", "atau": "or", "dan": "and", "Guna e-mel & kata laluan": "Use email & password", "Pilih SK & SP terus dari DSKP, tak perlu taip": "Pick content & learning standards straight from the curriculum, no typing",
    "dibantu AI, terus kepada GB/PK untuk disahkan.": "AI-assisted, sent straight to the head teacher for approval.", "ikut DSKP KSSR & KSSM,": "aligned to KSSR & KSSM curriculum standards,",
    // Log masuk
    "Teruskan dengan Google": "Continue with Google", "Log masuk atau daftar akaun baharu dengan sekali tekan.": "Log in or create a new account with one tap.",
    "Boleh guna akaun Gmail atau DELIMa": "Gmail or DELIMa accounts supported", "E-mel": "Email", "Kata laluan": "Password",
    "Lupa kata laluan?": "Forgot password?", "Daftar": "Sign up", "Belum log masuk": "Not logged in",
    "Semak e-mel anda untuk sahkan akaun.": "Check your email to verify your account.", "Pautan set semula dihantar ke e-mel": "Reset link sent to email",
    "Masukkan kata laluan baharu (min 6 aksara):": "Enter a new password (min 6 characters):", "Kata laluan dikemas kini": "Password updated",
    "Dengan meneruskan, anda bersetuju dengan terma penggunaan Vyrvo.": "By continuing, you agree to Vyrvo's terms of use.",
    "Dengan meneruskan, anda bersetuju dengan": "By continuing, you agree to the", "Terma Perkhidmatan": "Terms of Service", "Dasar Privasi": "Privacy Policy",
    "Jana RPH seminggu dengan satu klik daripada jadual waktu": "Generate a week of lesson plans in one click from your timetable",
    "Cetak atau simpan PDF A4, sedia untuk pencerapan": "Print or save A4 PDFs, ready for observation",
    "AI cadang objektif, aktiviti PAK21, KBAT & refleksi": "AI suggests objectives, 21st-century activities, HOTS & reflections",
    "RPH siap dalam minit,": "Lesson plans done in minutes,", "bukan berjam-jam.": "not hours.", "eRPH lengkap untuk sesi persekolahan": "Complete e-lesson plans for the school session",
    "Percubaan 14 hari percuma": "14-day free trial", "seorang guru, setahun": "per teacher, per year",
    "setahun · RPH tanpa had · AI pembantu · cetak PDF · semakan GB/PK": "per year · unlimited lesson plans · AI assistant · PDF printing · head teacher review",
    // Profil / onboarding
    "Nama penuh": "Full name", "Nama penuh (dicetak pada RPH)": "Full name (printed on lesson plans)", "Isi nama penuh": "Enter your full name",
    "Jawatan": "Position", "Peranan": "Role", "Peranan / Jawatan": "Role / Position", "Sertai sekolah": "Join a school", "Sertai": "Join",
    "Daftar sekolah baharu": "Register a new school", "Daftar sekolah": "Register school", "Guna secara individu": "Use individually",
    "Kod jemputan": "Invite code", "Kod jemputan (pilihan)": "Invite code (optional)", "Kod jemputan:": "Invite code:",
    "Dapatkan kod jemputan daripada admin sekolah anda.": "Get the invite code from your school admin.", "Nama sekolah": "School name",
    "Isi nama sekolah": "Enter school name", "Kod sekolah": "School code", "Negeri": "State", "Peringkat": "Level", "Rendah": "Primary",
    "Menengah": "Secondary", "Prasekolah": "Preschool", "Anda akan jadi admin sekolah dan boleh jemput guru lain.": "You will become the school admin and can invite other teachers.",
    "Anda akan terus masuk ke sekolah. Tiada kod diperlukan.": "You will join the school directly. No code needed.",
    "Lengkapkan profil untuk mula. Percubaan percuma anda tamat pada": "Complete your profile to start. Your free trial ends on",
    "Sertai sekolah dahulu untuk hantar semakan": "Join a school first to submit for review",
    // Langganan
    "Langganan": "Subscription", "Lesen": "Licence", "Lesen sekolah": "School licence", "Beli lesen sekolah": "Buy school licence",
    "Langgan sekarang →": "Subscribe now →", "Langgan RM39/tahun →": "Subscribe RM39/year →", "Bayar RM39 (FPX / Kad)": "Pay RM39 (FPX / Card)",
    "No. telefon (untuk resit)": "Phone no. (for receipt)", "Sejarah bayaran": "Payment history", "Akaun tidak aktif.": "Account inactive.",
    "Percubaan percuma tamat dalam": "Free trial ends in", "Langganan dilanjutkan 12 bulan dari tarikh tamat semasa.": "Subscription extended 12 months from the current end date.",
    "Anda masih boleh lihat & cetak RPH, tetapi perlu langgan untuk menyimpan.": "You can still view & print lesson plans, but need to subscribe to save.",
    "AI bulan ini": "AI this month", "jana digunakan": "generations used",
    // Jadual
    "Jadual": "Timetable", "Jadual waktu": "Timetable", "jadual waktu": "timetable", "Jadual waktu saya": "My timetable", "Tambah waktu mengajar": "Add teaching slot",
    "Hari": "Day", "Masa": "Time", "Masa mula": "Start time", "Masa tamat": "End time", "Kelas": "Class", "Kelas:": "Class:", "Subjek": "Subject",
    "Subjek DSKP": "Curriculum subject", "— pilih subjek DSKP —": "— choose curriculum subject —", "Bilangan murid": "Number of pupils",
    "Masukkan": "Add", "Masukkan jadual": "Enter timetable", "Masukkan jadual waktu dahulu": "Enter your timetable first", "Belum ada jadual.": "No timetable yet.",
    "Belum ada jadual waktu.": "No timetable yet.", "Padam waktu ini?": "Delete this slot?", "Jadual dikemas kini": "Timetable updated",
    "Tekan Ctrl/tahan untuk pilih banyak hari": "Hold Ctrl / long-press to select multiple days", "Pilih hari, subjek dan isi kelas": "Choose a day, subject and class",
    "Isi kelas": "Enter class", "Tiada kelas": "No classes", "— Pilih kelas —": "— Choose class —", "— Pilih —": "— Choose —",
    "✨ Import jadual dengan AI": "✨ Import timetable with AI", "✨ Baca jadual": "✨ Read timetable", "Fail jadual (gambar / PDF)": "Timetable file (image / PDF)",
    "Muat naik gambar atau PDF jadual waktu anda. AI akan baca dan tukar kepada jadual dalam sistem. Anda boleh semak dan betulkan sebelum simpan.": "Upload an image or PDF of your timetable. AI will read it and convert it into the system timetable. You can review and correct it before saving.",
    "Simpan ke jadual": "Save to timetable", "waktu ditambah ke jadual": "slots added to timetable", "slot yang dibaca AI": "slots read by AI",
    "Subjek (dibaca)": "Subject (read)", "Tiada slot dipilih": "No slots selected", "Lengkapkan masa dan kelas bagi setiap slot yang dipilih": "Complete the time and class for every selected slot",
    "AI tidak menjumpai slot mengajar dalam fail ini.": "AI found no teaching slots in this file.", "Cuba gambar yang lebih jelas atau isi nama guru.": "Try a clearer image or enter the teacher's name.",
    "Betulkan jika perlu. Nyahtanda slot yang tidak mahu disimpan. Subjek bertanda kuning belum dipadankan dengan DSKP.": "Correct if needed. Untick slots you don't want to save. Subjects marked yellow are not yet matched to the curriculum.",
    "Gambar tidak dapat dibaca. Cuba tangkap layar atau simpan sebagai JPG/PNG.": "Image could not be read. Try a screenshot or save as JPG/PNG.",
    "Gambar tidak dapat dibaca": "Image could not be read", "Guna gambar (JPG/PNG) atau PDF": "Use an image (JPG/PNG) or PDF", "PDF terlalu besar (had 9.5MB)": "PDF too large (9.5MB limit)",
    "secara manual, atau muat naik gambar/PDF jadual dan biar AI bacakan.": "manually, or upload a timetable image/PDF and let AI read it.",
    "Jadual digunakan untuk jana RPH automatik.": "The timetable is used to generate lesson plans automatically.",
    // Minggu
    "RPH Minggu": "Lesson Plans Week", "Minggu": "Week", "minggu": "week", "⚡ Jana RPH minggu ini": "⚡ Generate this week's lesson plans",
    "Hantar semua untuk semakan": "Submit all for review", "🖨️ Cetak / PDF minggu ini": "🖨️ Print / PDF this week", "+ RPH tambahan": "+ Extra lesson plan",
    "· + tulis": "· + write", "Semua RPH minggu ini sudah ada": "All lesson plans for this week already exist", "RPH draf dijana": "draft lesson plans generated",
    "Tiada draf untuk dihantar": "No drafts to submit", "RPH dihantar": "lesson plans submitted", "Belum dijana": "Not generated", "Sedia dijana": "Ready to generate", "Pilih SK/SP": "Choose SK/SP", "Tukar SK/SP": "Change SK/SP", "Sudah dijana": "Generated",
    "RPH dijana ·": "lesson plans generated ·", "telah dijana. 👍": "have been generated. 👍", "Semua RPH Minggu": "All lesson plans for Week",
    "Model: ikut pilihan setiap subjek": "Model: follow each subject's choice", "Model: Biasa": "Model: Standard", "Model PdP": "T&L model",
    "Program Minggu Pertama Persekolahan": "First Week of School Programme", "Program Minggu Pertama": "First Week Programme", "· 🎒 Minggu Pertama": "· 🎒 First Week",
    "Sebelum sesi bermula": "Before session starts", "Cuti akhir tahun": "Year-end holiday",
    // Editor RPH
    "Maklumat kelas": "Class details", "Tarikh": "Date", "Tarikh / Hari": "Date / Day", "Tema / Unit": "Theme / Unit", "Tajuk": "Topic", "Tajuk:": "Topic:",
    "Standard Kandungan & Pembelajaran": "Content & Learning Standards", "Standard Kandungan": "Content Standard", "Standard Pembelajaran": "Learning Standard",
    "Standard Kandungan (teks dicetak)": "Content Standard (printed text)", "Standard Pembelajaran (teks dicetak)": "Learning Standard (printed text)",
    "Cari SP (cth. 2.1.3 atau kata kunci)…": "Search LS (e.g. 2.1.3 or keyword)…", "DSKP subjek ini belum dimuatkan — taip SK/SP sendiri atau guna AI": "This subject's curriculum is not loaded yet — type the CS/LS yourself or use AI",
    "Objektif & Kriteria Kejayaan": "Objectives & Success Criteria", "✨ Jana dengan AI": "✨ Generate with AI", "Objektif pembelajaran": "Learning objectives",
    "Objektif": "Objectives", "Objektif:": "Objectives:", "Kriteria kejayaan": "Success criteria", "Kriteria Kejayaan": "Success Criteria", "Kriteria kejayaan:": "Success criteria:",
    "Aktiviti PdP": "T&L Activities", "Aktiviti": "Activity", "Set induksi": "Set induction", "Set Induksi": "Set Induction", "Set induksi:": "Set induction:",
    "+ Tambah langkah": "+ Add step", "Penutup": "Closure", "Penutup:": "Closure:", "Catatan (BBM / PAK21 / KBAT / EMK)": "Notes (Teaching aids / 21CL / HOTS / CCE)",
    "PdP di rumah (PdPR)": "Home-based learning (PdPR)", "Elemen PdP": "T&L Elements", "Elemen": "Elements", "BBM": "Teaching Aids", "EMK": "Cross-Curricular Elements",
    "Nilai": "Values", "Nilai murni": "Moral values", "Nilai Murni": "Moral Values", "KBAT / i-Think": "HOTS / i-Think", "PAK21": "21st Century Learning",
    "Pentaksiran": "Assessment", "Tahap Penguasaan disasarkan": "Targeted performance level", "Tahap Penguasaan (TP)": "Performance Level (PL)", "TP": "PL",
    "Refleksi": "Reflection", "Refleksi:": "Reflection:", "Refleksi & tindakan susulan": "Reflection & follow-up", "✨ Cadang refleksi": "✨ Suggest reflection",
    "Murid capai objektif": "Pupils achieved objective", "Murid belum capai": "Pupils not yet achieved", "Tindakan susulan": "Follow-up action",
    "PdP tidak dilaksanakan": "Lesson not conducted", "murid mencapai objektif.": "pupils achieved the objective.", "Hantar untuk semakan": "Submit for review",
    "🖨️ Cetak / PDF": "🖨️ Print / PDF", "🖨️ Cetak": "🖨️ Print", "Salin ke kelas/tarikh lain": "Copy to another class/date", "Padam RPH ini?": "Delete this lesson plan?",
    "Tarikh baharu (YYYY-MM-DD):": "New date (YYYY-MM-DD):", "RPH disimpan": "Lesson plan saved", "RPH disalin": "Lesson plan copied",
    "Dihantar kepada penyemak": "Submitted to reviewer", "Ganti kandungan sedia ada dengan cadangan AI?": "Replace existing content with AI suggestions?",
    "SK/SP dicadang AI — sila semak dengan DSKP": "CS/LS suggested by AI — please check against the curriculum", "AI siap · baki": "AI done · remaining",
    "Tambah pilihan:": "Add option:", "+ lain": "+ other", "Ulasan penyemak": "Reviewer's comments", "Semak ulasan penyemak": "Check reviewer's comments",
    "Isi rangka": "Fill outline", "Langkah": "Step", "Langkah aktiviti": "Activity steps", "Catatan": "Notes", "Kelas hari ini": "Today's classes",
    "Draf": "Draft", "Dihantar": "Submitted", "Disahkan": "Approved", "Perlu pindaan": "Needs revision", "Belum diisi": "Not filled", "belum diisi": "not filled",
    "Mata pelajaran": "Subject", "Murid": "Pupils", "Tema": "Theme", "Tema / Tajuk": "Theme / Topic", "Disediakan oleh:": "Prepared by:", "Disemak oleh:": "Checked by:",
    "Disemak oleh": "Checked by", "Isi nama & tarikh": "Enter name & date", "↩︎ Pulihkan RPH": "↩︎ Restore lesson plan", "RPH dipulihkan": "Lesson plan restored",
    "RPH ini disimpan dalam Google Drive sekolah": "This lesson plan is stored in the school's Google Drive", "Buka PDF minggu": "Open week PDF",
    // Semakan & gred
    "Belum ada RPH dihantar untuk semakan.": "No lesson plans submitted for review yet.", "Anda menyemak RPH": "You review lesson plans of",
    "menunggu semakan anda": "awaiting your review", "Semak sekarang": "Review now", "Minta pindaan": "Request revision", "Ulasan kepada guru": "Comments to teacher",
    "RPH disahkan": "Lesson plan approved", "Dihantar semula untuk pindaan": "Returned for revision", "Gred RPH": "Lesson plan grade", "Gred penyemak:": "Reviewer's grade:",
    "Gred untuk semua RPH": "Grade for all lesson plans", "Pilih gred dahulu": "Choose a grade first", "Pilih gred 1–5 bintang dahulu.": "Choose a 1–5 star grade first.",
    "Pilih gred sebelum mengesahkan": "Choose a grade before approving", "(wajib untuk mengesahkan)": "(required to approve)", "Belum dinilai": "Not graded",
    "Laporan gred guru": "Teacher grade report", "Purata gred": "Average grade", "Purata": "Average", "Jumlah RPH": "Total lesson plans", "RPH dengan gred": "Graded lesson plans",
    "Sepanjang sesi": "Whole session", "Ikut minggu": "By week", "⬇ CSV": "⬇ CSV", "Sangat baik": "Very good", "Baik": "Good", "Memuaskan": "Satisfactory",
    "Perlu bimbingan": "Needs guidance", "Cemerlang": "Excellent", "Sejarah semakan": "Review history", "Sejarah penghantaran": "Submission history",
    "Admin sistem sekolah belum menetapkan guru untuk anda semak.": "The school admin has not assigned teachers for you to review.",
    "guru yang ditetapkan oleh admin sistem.": "teachers assigned by the school admin.",
    // Level
    "Level guru": "Teacher level", "Kemajuan anda": "Your progress", "Tahniah!": "Congratulations!", "Anda kini Level": "You are now Level",
    "Papan level guru": "Teacher level board", "Lihat papan level": "View level board", "Tetapan level guru": "Teacher level settings", "Tetapan level disimpan": "Level settings saved",
    "Simpan tetapan": "Save settings", "Minggu tepat": "On-time weeks", "Semua guru bermula di sini": "All teachers start here",
    "Level dikira automatik setiap hari dan boleh naik atau turun. Ubah syarat ikut keperluan sekolah.": "Levels are calculated daily and can go up or down. Adjust the criteria to suit your school.",
    "Lengkapkan Maklumat Guru dan jadual waktu": "Complete Teacher Info and timetable", "Maklumat Guru dan jadual waktu lengkap": "Teacher Info and timetable complete",
    "RPH dihantar tidak lewat beberapa minggu berturut-turut": "Lesson plans submitted on time for several weeks in a row", "Banyak RPH mendapat 5 bintang": "Many lesson plans rated 5 stars",
    "Purata gred tinggi sepanjang sesi": "High average grade across the session", "Bilangan minggu berturut RPH dihantar tidak lewat": "Consecutive weeks with on-time lesson plans",
    "Bilangan RPH mendapat 5 bintang dalam sesi": "Number of 5-star lesson plans in the session", "Purata gred minimum sepanjang sesi": "Minimum average grade across the session",
    "Maklumat Guru lengkap (No. KP, jantina, opsyen)": "Teacher Info complete (IC no., gender, option)", "Jadual waktu diisi": "Timetable filled",
    "Maklumat Guru lengkap (No. KP, jantina, opsyen) dan jadual waktu diisi": "Teacher Info complete (IC no., gender, option) and timetable filled",
    "Lengkapkan Maklumat Guru ke Level 2": "Complete Teacher Info to reach Level 2", "Masukkan jadual waktu ke Level 2": "Enter your timetable to reach Level 2",
    "minggu hantar RPH tidak lewat ke Level 3": "weeks of on-time lesson plans to Level 3", "RPH 5 bintang ke Level 4": "5-star lesson plans to Level 4",
    "bintang ke Level 5": "stars to Level 5", "Level tertinggi dicapai 🎉": "Highest level reached 🎉", "RPH mendapat 5 bintang": "lesson plans rated 5 stars",
    "minggu berturut RPH dihantar tidak lewat": "consecutive weeks of on-time lesson plans", "bintang ke atas": "stars and above",
    "\"Tidak lewat\" = RPH dihantar untuk semakan sebelum atau pada hari PdP. Level dikira semula setiap hari dan boleh turun.": "\"On time\" = submitted for review before or on the lesson day. Levels are recalculated daily and can go down.",
    "(anda)": "(you)", "Level guru · Pro": "Teacher level · Pro",
    // Sekolah (admin)
    "Maklumat sekolah": "School details", "Dipaparkan pada cetakan RPH.": "Shown on lesson plan printouts.", "Nama Guru Besar / Pengetua": "Head teacher / Principal name",
    "Kumpulan takwim": "Calendar group", "A (Ahad–Khamis)": "A (Sunday–Thursday)", "B (Isnin–Jumaat)": "B (Monday–Friday)", "Logo sekolah": "School logo",
    "PNG/JPG, latar telus paling cantik. Diubah saiz automatik.": "PNG/JPG, transparent background looks best. Resized automatically.", "Logo dikemas kini": "Logo updated",
    "Logo dibuang": "Logo removed", "Buang logo sekolah?": "Remove school logo?", "Pilih fail gambar PNG atau JPG": "Choose a PNG or JPG image", "URL logo sekolah (PNG)": "School logo URL (PNG)",
    "Logo terlalu besar. Cuba gambar yang lebih ringkas.": "Logo too large. Try a simpler image.", "Tetapan sekolah · Sesi": "School settings · Session",
    "Senarai guru": "Teacher list", "Tambah guru": "Add teacher", "+ Tambah guru": "+ Add teacher", "Jemput guru": "Invite teachers", "Guru": "Teacher", "Guru aktif": "Active teachers",
    "Bilangan guru": "Number of teachers", "Nama": "Name", "Pentadbir": "Administrator", "Pentadbir (penyemak)": "Administrator (reviewer)", "Admin sekolah": "School admin",
    "Admin sistem": "System admin", "Penyemak (GB/PK)": "Reviewer (HT/SA)", "Pentadbir & semakan": "Administrators & review", "Peranan dikemas kini": "Role updated",
    "Keluarkan guru ini daripada sekolah?": "Remove this teacher from the school?", "Tiada guru lain.": "No other teachers.", "Guru didaftarkan": "Teachers registered",
    "Kongsi kod ini atau pautan:": "Share this code or link:", "Salin mesej jemputan": "Copy invite message", "Salin mesej untuk guru": "Copy message for teachers",
    "Mesej disalin": "Message copied", "Salin mesej ini:": "Copy this message:", "Muat naik senarai (Excel atau CSV)": "Upload list (Excel or CSV)", "Muat turun templat": "Download template",
    "Semak senarai": "Check list", "Daftarkan": "Register", "Tiada e-mel dijumpai.": "No emails found.", "Tiada e-mel dijumpai dalam fail. Pastikan ada lajur e-mel.": "No emails found in the file. Make sure there is an email column.",
    "❌ E-mel tidak sah": "❌ Invalid email", "✅ Boleh terus log masuk dengan Google": "✅ Can log in with Google right away", "✅ Sudah berdaftar · terus masuk sekolah": "✅ Already registered · joins school directly",
    "⚠️ Kuota lesen penuh (tidak dimasukkan)": "⚠️ Licence quota full (not added)", "⚠️ Sudah dalam sekolah lain (tidak dipindah)": "⚠️ Already in another school (not moved)",
    "Lajur yang dikenal pasti:": "Columns detected:", "guru dibaca daripada fail": "teachers read from file", "guru dipilih": "teachers selected",
    "Gagal memuatkan pembaca Excel. Simpan fail sebagai CSV dan cuba lagi.": "Failed to load the Excel reader. Save the file as CSV and try again.",
    "Guru yang belum didaftarkan boleh sertai sendiri dengan kod ini. Guru yang didaftarkan oleh admin tidak perlu kod.": "Unregistered teachers can join with this code. Teachers registered by the admin don't need a code.",
    "Sudah didaftarkan. Mereka akan terus masuk ke sekolah sebaik log masuk dengan Google.": "Registered. They will join the school as soon as they log in with Google.",
    "Tetapkan guru": "Assign teachers", "Penyemak untuk": "Reviewer for", "Penyemak dikemas kini": "Reviewer updated", "Pentadbir ini hanya akan nampak dan mengesahkan RPH guru yang ditanda.": "This administrator will only see and approve lesson plans of the ticked teachers.",
    "Senarai kelas": "Class list", "Simpan senarai kelas": "Save class list", "kelas disimpan": "classes saved", "Ambil dari jadual guru": "Take from teachers' timetables",
    "Guna senarai lazim": "Use common list", "Belum ada kelas dalam jadual guru": "No classes in teachers' timetables yet", "Semua kelas dalam jadual sudah ada dalam senarai": "All timetable classes are already in the list",
    "Guru Kelas": "Class teacher", "— Bukan guru kelas —": "— Not a class teacher —", "Tahun 1": "Year 1", "Tahun 2": "Year 2", "Tahun 3": "Year 3", "Tahun 4": "Year 4",
    "Tahun 5": "Year 5", "Tahun 6": "Year 6", "Tingkatan 1": "Form 1", "Tingkatan 2": "Form 2", "Tingkatan 3": "Form 3", "Tingkatan 4": "Form 4", "Tingkatan 5": "Form 5", "Tingkatan 6": "Form 6",
    "Cuti / program sekolah": "School holidays / events", "Cuti sekolah": "School holiday", "Cuti umum": "Public holiday", "Cuti penggal": "Term break", "Cuti ditambah": "Holiday added",
    "Padam cuti ini?": "Delete this holiday?", "Isi nama & tarikh dahulu": "Enter name & date first", "Jatuh pada hujung minggu": "Falls on a weekend",
    "Hari ini tidak dijana RPH (cth. Hari Sukan, cuti peristiwa).": "No lesson plans are generated on this day (e.g. Sports Day, special holiday).",
    "Hari ini tidak dijana RPH untuk semua guru sekolah (cth. Hari Sukan, cuti peristiwa). Cuti umum & penggal KPM sudah dimasukkan secara automatik.": "No lesson plans are generated on this day for all teachers (e.g. Sports Day, special holiday). Public holidays & MOE term breaks are added automatically.",
    "Maklumat Am": "General Info", "Urus Maklumat Am": "Manage General Info", "Maklumat am disimpan": "General info saved", "Admin sekolah belum menambah maklumat am.": "The school admin has not added general info yet.",
    "Sertai sekolah untuk melihat maklumat am sekolah.": "Join a school to view its general info.",
    "Senarai ini dipaparkan kepada semua guru di halaman utama. Pautan (pilihan) boleh ke laman web, Google Drive atau PDF.": "This list is shown to all teachers on the home page. Links (optional) can point to a website, Google Drive or PDF.",
    "Google Drive sekolah": "School Google Drive", "Google Drive berjaya disambung": "Google Drive connected", "Gagal menyambung Google Drive": "Failed to connect Google Drive",
    "Sambungan Drive diputuskan": "Drive disconnected", "Putuskan sambungan Google Drive? Fail sedia ada kekal di Drive sekolah.": "Disconnect Google Drive? Existing files stay in the school Drive.",
    "Sambungkan Google Drive sekolah (akaun DELIMa) untuk simpan PDF RPH & eksport data dalam Drive milik sekolah sendiri. Hanya admin sistem perlu sambung sekali.": "Connect the school Google Drive (DELIMa account) to store lesson plan PDFs & data exports in the school's own Drive. Only the school admin needs to connect once.",
    "PDF RPH dalam Drive": "Lesson plan PDFs in Drive", "Diarkib (jimat ruang)": "Archived (space saving)", "Menyimpan… (boleh ambil masa 1–2 minit)": "Saving… (may take 1–2 minutes)",
    "Sesi tamat — cuba sambung semula": "Session expired — try reconnecting",
    // Takwim ujian / minggu pertama
    "Takwim ujian": "Exam calendar", "Takwim ujian sekolah": "School exam calendar", "Nama ujian": "Exam name", "+ Tambah ujian": "+ Add exam", "Simpan takwim": "Save calendar",
    "Ujian akhir tahun": "Final year exam", "ujian akhir tahun": "final year exam", "Takwim ujian dikosongkan": "Exam calendar cleared", "ujian disimpan": "exams saved",
    "Tanda satu ujian sahaja sebagai ujian akhir tahun": "Mark only one exam as the final year exam", "Tetapkan minggu ujian →": "Set exam weeks →",
    "Tetapkan minggu peperiksaan sekolah.": "Set the school exam weeks.", "Supaya AI tidak meletakkan SK pada minggu ujian dan silibus habis sebelum ujian akhir tahun.": "So AI doesn't place content standards in exam weeks and the syllabus finishes before the final exam.",
    "Masukkan tarikh ujian sekolah. Semasa guru menjana RPT dengan AI, minggu ujian tidak diisi dengan SK.": "Enter the school exam dates. When teachers generate the yearly plan with AI, exam weeks are not filled with content standards.",
    "Guru masih boleh mematikan pilihan ini di halaman RPT. Biarkan kosong jika sekolah tidak memerlukannya.": "Teachers can still turn this off on the yearly plan page. Leave empty if the school doesn't need it.",
    "Lihat takwim penuh →": "View full calendar →", "Ujian": "Exam", "Peperiksaan": "Examination", "Ulangkaji / aktiviti pasca ujian": "Revision / post-exam activities",
    "Minggu pertama": "First week", "Simpan tempoh": "Save duration", "Fasa Penyesuaian": "Adjustment Phase", "Fasa Kesediaan": "Readiness Phase",
    "Program Transisi Tahun 1": "Year 1 Transition Programme", "✨ Muat naik & baca": "✨ Upload & read", "✨ Muat naik semula": "✨ Re-upload",
    "Lihat aktiviti yang dibaca": "View activities read", "Rancangan orientasi sekolah (pilihan)": "School orientation plan (optional)", "Rancangan dipadam": "Plan deleted",
    "Tempoh minggu pertama disimpan": "First-week duration saved", "Tahun 2–6: bilangan hari program": "Years 2–6: number of programme days",
    "Tahun 1: Fasa Penyesuaian (hari)": "Year 1: Adjustment Phase (days)", "Tahun 1: Fasa Kesediaan (hari)": "Year 1: Readiness Phase (days)",
    // RPT
    "RPT": "Yearly Plan", "Rancangan Pengajaran Tahunan": "Yearly Teaching Plan", "💾 Simpan RPT": "💾 Save yearly plan", "SK dalam DSKP": "Content standards in curriculum",
    "Ganti isi RPT sedia ada dengan cadangan AI?": "Replace the existing yearly plan with AI suggestions?", "Langkau minggu": "Skip weeks",
    "Tiada minggu pengajaran sebelum ujian akhir": "No teaching weeks before the final exam", "minggu dengan AI": "weeks with AI", "✨ Agih SK ke": "✨ Distribute CS across",
    "Cadangan AI dimasukkan ke": "AI suggestions added to", "minggu — semak & tekan Simpan": "weeks — review & press Save", "Cadangan AI dimasukkan — semak & tekan Simpan": "AI suggestions added — review & press Save",
    // Utama
    "☕ Tiada kelas dalam jadual hari ini": "☕ No classes in today's timetable", "🌴 Hari ini cuti:": "🌴 Today is a holiday:", "Buka RPH": "Open lesson plan",
    "Buka RPH minggu ini": "Open this week's lesson plans", "Isi jadual waktu →": "Fill in timetable →", "Urus jadual →": "Manage timetable →", "Jana RPH minggu ini →": "Generate this week's plans →",
    "RPH minggu ini": "This week's lesson plans", "RPH mingguan →": "Weekly plans →", "+ Tulis RPH": "+ Write lesson plan", "RPH sesi": "Lesson plans this session",
    "Maklumat Guru": "Teacher Info", "Maklumat guru disimpan": "Teacher info saved", "No. Kad Pengenalan": "IC number", "Jantina": "Gender", "Opsyen": "Option",
    "Agama": "Religion", "Tarikh Mula di Sekolah Sekarang": "Start date at current school", "No. Kad Pengenalan mesti 12 digit": "IC number must be 12 digits",
    "No. Kad Pengenalan mesti 12 digit tanpa sengkang": "IC number must be 12 digits without dashes", "Lelaki": "Male", "Perempuan": "Female",
    "Maklumat ini dipaparkan pada halaman utama sebagai rekod persediaan mengajar. No. Kad Pengenalan hanya boleh dilihat oleh anda, admin sistem dan penyemak anda.": "This information is shown on the home page as a teaching-preparation record. Your IC number is only visible to you, the school admin and your reviewer.",
    "Tiada RPH sepadan dengan carian.": "No lesson plans match the search.", "Semua subjek": "All subjects", "Belum ada RPH.": "No lesson plans yet.",
    // Templat & gaya
    "Templat RPH": "Lesson plan template", "Simpan templat": "Save template", "Templat RPH disimpan": "Lesson plan template saved", "Tajuk dokumen": "Document title",
    "Kepala": "Header", "Logo sekolah ": "School logo", "Maklumat kelas ": "Class details", "Kurikulum": "Curriculum", "Bahasa label": "Label language",
    "Label ikut bahasa subjek (cth. Arab, Jawi, Inggeris, Cina, Tamil)": "Labels follow the subject language (e.g. Arabic, Jawi, English, Chinese, Tamil)",
    "Bahasa Arab & Pendidikan Islam (Jawi)": "Arabic & Islamic Education (Jawi)", "Terbalikkan susun atur borang (kanan-ke-kiri penuh)": "Flip the form layout (full right-to-left)",
    "Teks tulisan Arab/Jawi sentiasa ditulis kanan-ke-kiri dalam ruangannya, manakala susun atur borang bermula dari kiri.": "Arabic/Jawi text always flows right-to-left in its cell, while the form layout starts from the left.",
    "Contoh: Bahasa Melayu": "Sample: Malay Language", "Contoh: Bahasa Arab": "Sample: Arabic", "Contoh: Pendidikan Islam (Jawi)": "Sample: Islamic Education (Jawi)", "Contoh: Bahasa Inggeris": "Sample: English",
    "Tarikh, masa, kelas & subjek": "Date, time, class & subject", "Ruang tandatangan": "Signature space", "Langkah aktiviti ": "Activity steps",
    "Umum": "General", "Kandungan": "Content", "Pengesahan": "Sign-off", "Tulisan": "Text", "Bentuk": "Shape", "Garisan & jarak": "Lines & spacing", "Susun atur header": "Header layout", "Paparkan dalam header": "Show in header",
    "Reka bentuk cetakan dan PDF RPH untuk semua guru di sekolah ini. Isian guru tidak dipadam; bahagian yang dimatikan hanya tidak dicetak.": "Print and PDF design for every teacher in this school. Teachers' entries are not deleted; sections turned off are simply not printed.",
    "Header asal guna logo & nama sekolah. Pilih susun atur lain untuk header tersuai.": "The default header uses the school logo and name. Choose another layout for a custom header.",
    "Rupa & gaya": "Look & style", "Tema warna": "Colour theme", "Warna sendiri": "Custom colour", "Klasik (hitam-putih)": "Classic (black & white)", "Hijau Islamik": "Islamic Green",
    "Biru KPM": "MOE Blue", "Merah marun": "Maroon", "Fon teks": "Text font", "Fon Arab / Jawi": "Arabic / Jawi font", "Saiz fon": "Font size", "Kecil": "Small",
    "Sederhana": "Medium", "Besar": "Large", "Jarak baris": "Line spacing", "Padat": "Compact", "Biasa": "Normal", "Lapang": "Spacious", "Bentuk jadual": "Table style",
    "Grid penuh": "Full grid", "Garis mendatar": "Horizontal lines", "Kad bulat": "Rounded card", "Minimal (selang-seli)": "Minimal (striped)", "Kepala jadual": "Table header",
    "Warna penuh": "Solid colour", "Warna lembut": "Soft colour", "Tebal tanpa warna": "Bold, no colour", "Tebal garisan": "Line weight", "Nipis": "Thin", "Tebal": "Thick",
    "Susunan label": "Label position", "Label di kiri": "Labels on left", "Label di atas": "Labels on top", "Header": "Header", "Asal": "Original",
    "Logo kiri & kanan": "Left & right logos", "Logo tengah": "Centre logo", "Banner penuh": "Full banner", "Teks sahaja": "Text only", "Tiada ": "None",
    "Logo kiri (cth. logo sekolah)": "Left logo (e.g. school logo)", "Logo kanan (cth. logo KPM)": "Right logo (e.g. MOE logo)", "Banner penuh (saiz cadangan 1600×190 px)": "Full banner (suggested size 1600×190 px)",
    "Tinggi banner": "Banner height", "Bahagian dipapar": "Visible part", "Atas": "Top", "Atas-tengah": "Upper middle", "Tengah": "Middle", "Bawah-tengah": "Lower middle", "Bawah": "Bottom",
    "Ikut gambar asal": "Original image size", "Gambar dipotong atas/bawah secara automatik supaya sesuai. Pilih bahagian yang mahu dikekalkan.": "The image is cropped top/bottom automatically. Choose the part to keep.",
    "Nama sekolah (automatik)": "School name (automatic)", "Baris 2 (alamat / kod sekolah)": "Line 2 (address / school code)", "Moto / visi (pilihan)": "Motto / vision (optional)",
    "Warna latar": "Background colour", "Putih": "White", "Ikut tema": "Follow theme", "Garisan bawah": "Bottom line", "Berganda (rasmi)": "Double (official)", "Saiz header": "Header size",
    "Gambar terlalu besar selepas dikecilkan": "Image still too large after resizing", "Fail bukan gambar yang sah": "Not a valid image file",
    // Model PdP
    "Model: Inkuiri 5E": "Model: 5E Inquiry", "Model: Inkuiri 7E": "Model: 7E Inquiry", "Model: Konstruktivisme 5 Fasa Needham": "Model: Needham's 5-Phase Constructivism",
    "Model: Pengajaran Eksplisit (Saya–Kita–Kamu)": "Model: Explicit Teaching (I–We–You)", "Model: Model Gagné (9 Peristiwa)": "Model: Gagné (9 Events)",
    "Model: Pra–Semasa–Pasca": "Model: Pre–While–Post", "Model: PPP (Presentation–Practice–Production)": "Model: PPP (Presentation–Practice–Production)",
    "Model: Talaqqi Musyafahah": "Model: Talaqqi Musyafahah", "Model: Pembelajaran Berasaskan Masalah (PBM)": "Model: Problem-Based Learning (PBL)",
    "Model: Pembelajaran Berasaskan Projek (PBP)": "Model: Project-Based Learning (PjBL)", "Model: STEM / Design Thinking": "Model: STEM / Design Thinking",
    // Hari & bulan
    "Ahad": "Sunday", "Isnin": "Monday", "Selasa": "Tuesday", "Rabu": "Wednesday", "Khamis": "Thursday", "Jumaat": "Friday", "Sabtu": "Saturday",
    "Ahd": "Sun", "Isn": "Mon", "Sel": "Tue", "Rab": "Wed", "Kha": "Thu", "Jum": "Fri", "Sab": "Sat",
    "Januari": "January", "Februari": "February", "Mac": "March", "April": "April", "Mei": "May", "Jun": "June", "Julai": "July", "Ogos": "August",
    "September": "September", "Oktober": "October", "November": "November", "Disember": "December",
    // Istilah
    "RPH": "Lesson Plan", "SK": "CS", "SP": "LS", "PdP": "T&L", "DSKP": "Curriculum Standards", "KBAT": "HOTS", "Sesi": "Session", "Kumpulan": "Group",
    "Tahun": "Year", "Tingkatan": "Form", "Level": "Level", "hari": "days", "bintang": "stars", "murid": "pupils", "guru": "teacher", "kelas": "classes", "Hari ini": "Today",
    // Tambahan
    "Vyrvo RPH": "Vyrvo RPH", "Dijana oleh Vyrvo RPH": "Generated by Vyrvo RPH", "RANCANGAN PENGAJARAN HARIAN (RPH)": "DAILY LESSON PLAN", "(tiada dalam senarai)": "(not in list)", "tiada dalam senarai": "not in list",
    "1. Buka": "1. Open", "2. Tekan \"Teruskan dengan Google\" dan pilih akaun DELIMa / Gmail anda": "2. Tap \"Continue with Google\" and choose your DELIMa / Gmail account",
    "3. Pilih \"Sertai sekolah\" dan masukkan kod:": "3. Choose \"Join a school\" and enter the code:", "Assalamualaikum. Jom guna Vyrvo RPH untuk eRPH sesi": "Hello! Let's use Vyrvo RPH for e-lesson plans for session",
    "Belum ada maklumat am. Tekan": "No general info yet. Press", "Belum ditetapkan": "Not set", "Guna PDF atau gambar (JPG/PNG). Fail Word perlu disimpan sebagai PDF dahulu.": "Use a PDF or image (JPG/PNG). Word files must be saved as PDF first.",
    "Guru boleh terus log masuk di": "Teachers can log in directly at", "Guru disemak oleh": "Teachers reviewed by",
    "Guru yang ditambah terus boleh log masuk dengan Google (akaun DELIMa / Gmail) dan masuk ke": "Added teachers can log in with Google (DELIMa / Gmail account) and go straight into",
    "Isi e-mel dahulu": "Enter email first", "Isi nama guru": "Enter teacher name", "Kreativiti dan Inovasi": "Creativity and Innovation", "Menunggu disimpan": "Waiting to be saved",
    "Nama Guru": "Teacher name", "Nama guru → Tahun → Minggu N.pdf": "Teacher name → Year → Week N.pdf", "Nota \"Dijana oleh Vyrvo RPH\"": "Note \"Generated by Vyrvo RPH\"",
    "PDF boleh dibuka oleh guru berkenaan dan pemilik Drive sekolah. Penyemak lain boleh tekan Pulihkan untuk melihat isinya dalam aplikasi.": "The PDF can be opened by the teacher concerned and the school Drive owner. Other reviewers can press Restore to view it in the app.",
    "Padam jadual sedia ada (": "Delete existing timetable (", "waktu sedia ada dan ganti dengan": "existing slots and replace with", "slot baharu?": "new slots?", "Pautan untuk \"": "Link for \"",
    "Pentadbir hanya nampak dan mengesahkan RPH guru yang ditetapkan di sini. Untuk melantik pentadbir, tukar peranan guru kepada": "Administrators only see and approve lesson plans of the teachers assigned here. To appoint an administrator, change the teacher's role to",
    "Penyemak dikosongkan · admin sistem akan menyemak": "Reviewer cleared · the school admin will review", "RPH pada hari program diisi aktiviti": "Lesson plans on programme days are filled with activities",
    "RPH yang": "Lesson plans", "RPH yang telah disahkan lebih 14 hari diarkib ke Drive sekolah untuk menjimatkan ruang. Buka PDF untuk lihat atau cetak, atau pulihkan jika perlu mengubahnya.": "Lesson plans approved more than 14 days ago are archived to the school Drive to save space. Open the PDF to view or print, or restore it if you need to edit.",
    "RPT disimpan (": "Yearly plan saved (", "Rancangan": "Plan", "Sains dan Teknologi": "Science and Technology", "Selepas": "After", "Taip nama kelas dipisahkan dengan koma, contoh": "Type class names separated by commas, e.g.",
    "Tarikh \"hingga\" lebih awal daripada \"dari\" (": "The \"to\" date is earlier than the \"from\" date (", "Teknologi Maklumat dan Komunikasi": "Information and Communication Technology",
    "Tetapkan nama kelas bagi setiap": "Set the class names for each", "Tiada RPH untuk dicetak": "No lesson plans to print", "dahulu — RPT disediakan bagi setiap kelas & subjek.": "first — a yearly plan is prepared for each class & subject.",
    "dalam folder": "in folder", "dalam sesi ini": "in this session", "daripada senarai?": "from the list?", "dengan Google.": "with Google.",
    "dikumpulkan secara automatik (setiap 15 minit) menjadi": "are compiled automatically (every 15 minutes) into", "ditambah secara automatik.": "added automatically.",
    "guru disahkan & dimasukkan ke sekolah": "teachers verified & added to the school", "kelas ditambah daripada jadual. Semak dan tekan Simpan.": "classes added from timetables. Review and press Save.",
    "kini menggunakan Vyrvo RPH untuk eRPH sesi": "now uses Vyrvo RPH for e-lesson plans for session", "kini menyemak": "now reviews", "pada Minggu": "in Week",
    "tanpa SK/SP. PdP formal bermula selepas program selesai (SPI KPM Bil. 5/2023).": "without CS/LS. Formal lessons begin after the programme ends (MOE circular 5/2023).",
    "untuk menambah dokumen rujukan sekolah (cth. FPK, Standard Guru Malaysia, surat pekeliling).": "to add school reference documents (e.g. National Education Philosophy, Malaysian Teacher Standards, circulars).",
    "— semak dan ubah ikut pelaksanaan sebenar.": "— review and adjust to actual implementation.", "✅ RPH ini sudah disimpan dalam PDF mingguan di Google Drive sekolah ·": "✅ This lesson plan is saved in the weekly PDF in the school Google Drive ·",
    "templat aktiviti": "activity template", "daripada rancangan orientasi sekolah": "from the school orientation plan", "RPH ini diisi": "This lesson plan is filled",
    "templat minggu pertama": "first-week template", "daripada rancangan orientasi sekolah ": "from the school orientation plan", "hari persekolahan pertama (Tahun 1: PTTS 2.0, Fasa Penyesuaian": "first school days (Year 1: PTTS 2.0, Adjustment Phase",
    "hari + Fasa Kesediaan": "days + Readiness Phase", "Isi rangka 5E": "Fill 5E outline",
  };
  // Hanya kata tunggal ini dibenarkan diganti di tengah ayat (lain-lain: frasa penuh / berbilang kata)
  const TUNGGAL = new Set(["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Januari", "Februari", "Mac", "Mei", "Jun", "Julai", "Ogos", "Oktober", "Disember",
    "Minggu", "minggu", "Hari", "hari", "Kelas", "Guru", "Murid", "Sesi", "Kumpulan", "Tahun", "Tingkatan", "RPH", "RPT", "SK", "SP", "PdP", "DSKP", "KBAT", "PAK21", "BBM", "EMK", "TP",
    "Draf", "Dihantar", "Disahkan", "bintang", "murid", "guru", "Tarikh", "Masa", "Subjek", "Tajuk", "Objektif", "Refleksi", "Penutup", "Aktiviti", "Pentaksiran", "Nilai", "Catatan", "Percubaan", "Purata", "Jumlah"]);

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const kunciSepara = Object.keys(K).filter((k) => /\s/.test(k.trim()) || TUNGGAL.has(k)).sort((a, b) => b.length - a.length);
  const reSepara = new RegExp(`(?<![\\p{L}\\d])(${kunciSepara.map(escRe).join("|")})(?![\\p{L}\\d])`, "gu");
  function tr(s) {
    if (bahasa !== "en" || !s) return s;
    const t = s.trim(); if (!t) return s;
    if (K[t] != null) return s.replace(t, K[t]);
    if (!/[A-Za-z]/.test(t)) return s;
    return s.replace(reSepara, (m) => K[m] ?? m);
  }

  /* ---------- Penterjemah DOM ---------- */
  const LANGKAU = "script,style,textarea,input,code,pre,#cetak,.rph-cetak,.tp-kertas,[data-chips],[data-akt],.no-i18n,[contenteditable],.sisi-sekolah b,.tentang,.kaki-dok,option:not([value]),.masuk-logo,.sisi-logo,.logo";
  const asal = new WeakMap();
  function nodTeks(n) {
    const p = n.parentElement; if (!p || p.closest(LANGKAU)) return;
    const v = n.nodeValue; if (!v || !v.trim()) return;
    if (asal.has(n) && asal.get(n).en === v) return;
    const en = tr(v);
    if (en !== v) { asal.set(n, { ms: v, en }); n.nodeValue = en; }
  }
  const ATR = ["placeholder", "title", "aria-label"];
  function unsur(el) {
    if (el.closest(LANGKAU)) return;
    for (const a of ATR) if (el.hasAttribute?.(a)) { const v = el.getAttribute(a), en = tr(v); if (en !== v) el.setAttribute(a, en); }
  }
  function proses(akar) {
    if (bahasa !== "en" || !akar) return;
    if (akar.nodeType === 3) return nodTeks(akar);
    if (akar.nodeType !== 1) return;
    if (akar.closest?.(LANGKAU)) return;
    unsur(akar);
    akar.querySelectorAll?.("[placeholder],[title],[aria-label]").forEach(unsur);
    const w = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) nodTeks(n);
  }
  if (bahasa === "en") {
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") nodTeks(m.target);
        else if (m.type === "attributes") unsur(m.target);
        else m.addedNodes.forEach(proses);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
    document.addEventListener("DOMContentLoaded", () => proses(document.body));
    proses(document.body);
    // Dialog
    const c = window.confirm, p = window.prompt, al = window.alert;
    window.confirm = (m) => c.call(window, tr(String(m ?? "")));
    window.prompt = (m, d) => p.call(window, tr(String(m ?? "")), d);
    window.alert = (m) => al.call(window, tr(String(m ?? "")));
    // Format tarikh: ms-MY → en-GB
    const tukar = (l) => (l === "ms-MY" || l === "ms" ? "en-GB" : l);
    const d1 = Date.prototype.toLocaleDateString, d2 = Date.prototype.toLocaleString, d3 = Date.prototype.toLocaleTimeString;
    Date.prototype.toLocaleDateString = function (l, o) { return d1.call(this, tukar(l), o); };
    Date.prototype.toLocaleString = function (l, o) { return d2.call(this, tukar(l), o); };
    Date.prototype.toLocaleTimeString = function (l, o) { return d3.call(this, tukar(l), o); };
  }

  /* ---------- Suis bahasa ---------- */
  const gaya = document.createElement("style");
  gaya.textContent = `.i18n-suis{display:inline-flex;border:1px solid var(--garis,#E3E5EF);border-radius:99px;overflow:hidden;font:600 .75rem/1 Sora,sans-serif}
.i18n-suis button{border:0;background:transparent;padding:6px 11px;cursor:pointer;color:inherit;font:inherit}
.i18n-suis button.aktif{background:var(--ungu,#6d4aff);color:#fff}
.sisi .i18n-suis{margin:6px 12px 8px;border-color:rgba(255,255,255,.2);color:#cfd3ef}
body.sisi-kecil .sisi .i18n-suis{display:none}
.i18n-masuk{display:flex;justify-content:flex-end;margin:0 0 6px}`;
  document.head.append(gaya);
  const suis = () => `<div class="i18n-suis no-i18n" role="group" aria-label="Bahasa / Language"><button type="button" data-bhs="ms" class="${bahasa === "ms" ? "aktif" : ""}">BM</button><button type="button" data-bhs="en" class="${bahasa === "en" ? "aktif" : ""}">EN</button></div>`;
  async function tukarBahasa(b) {
    if (b === bahasa) return;
    try { localStorage.setItem(KUNCI, b); } catch { /* */ }
    try { if (typeof S !== "undefined" && S.profil?.id) await sb.from("profil").update({ tetapan: { ...(S.profil.tetapan || {}), bahasa: b } }).eq("id", S.profil.id); } catch { /* */ }
    location.reload();
  }
  const ikat = (akar) => akar?.querySelectorAll("[data-bhs]").forEach((x) => (x.onclick = () => tukarBahasa(x.dataset.bhs)));

  if (typeof binaNav === "function") {
    const asalNav = binaNav;
    binaNav = function (...a) {
      const r = asalNav.apply(this, a);
      const kaki = document.querySelector("#sisi .sisi-kaki");
      if (kaki && !kaki.querySelector(".i18n-suis")) { kaki.insertAdjacentHTML("afterbegin", suis()); ikat(kaki); }
      // Ikut pilihan bahasa dalam profil (bila tukar peranti)
      try {
        const pb = S.profil?.tetapan?.bahasa;
        if (pb && !localStorage.getItem(KUNCI) && pb !== bahasa) { localStorage.setItem(KUNCI, pb); location.reload(); }
      } catch { /* */ }
      return r;
    };
  }
  if (typeof halamanMasuk === "function") {
    const asalMasuk = halamanMasuk;
    halamanMasuk = function (...a) {
      const r = asalMasuk.apply(this, a);
      const sasaran = document.querySelector(".masuk-kad") || document.querySelector("#app");
      if (sasaran && !document.querySelector(".i18n-masuk")) { sasaran.insertAdjacentHTML("afterbegin", `<div class="i18n-masuk">${suis()}</div>`); ikat(document.querySelector(".i18n-masuk")); }
      return r;
    };
  }
  return { tr, bahasa: () => bahasa, tukar: tukarBahasa };
})();
