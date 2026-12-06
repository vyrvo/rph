# Vyrvo RPH

eRPH untuk guru KSSR & KSSM, sesi persekolahan 2027. Harga: RM25 seorang guru setahun. Lesen sekolah: RM20 seorang guru (minimum 10 guru).

**Ciri-ciri**
- Jadual waktu guru, mengikut Kumpulan A (Ahad hingga Khamis) atau Kumpulan B (Isnin hingga Jumaat)
- RPT tahunan bagi setiap kelas dan subjek. AI boleh mengagihkan SK DSKP ke setiap minggu.
- RPH seminggu boleh dijana sekali klik daripada jadual dan RPT. Tarikh cuti dilangkau.
- Editor RPH: pilih SK/SP daripada DSKP, objektif, kriteria kejayaan, aktiviti mengikut langkah, BBM, EMK, KBAT/i-Think, PAK21, nilai, pentaksiran, TP dan refleksi
- AI untuk menjana RPH dan refleksi, dengan had bulanan
- Semakan oleh GB/PK: sahkan, minta pindaan, ulasan, atau sahkan semua sekali gus
- Cetak RPH (A4) atau simpan sebagai PDF, seorang atau seminggu
- Admin sekolah: kod jemputan, tetapkan peranan, cuti sekolah, beli lesen
- Superadmin: import DSKP melalui CSV dan masukkan cuti kebangsaan
- Bayaran ToyyibPay (FPX/kad). Langganan aktif secara automatik.
- PWA: boleh dipasang di telefon

## Struktur
- `index.html`, `app.js`, `style.css`, `sw.js`: aplikasi web (Cloudflare Pages: https://vyrvorph.pages.dev)
- `supabase/migrations`: skema pangkalan data dan RLS
- `supabase/functions`: `ai-jana`, `toyyibpay-cipta`, `toyyibpay-callback`

## Persediaan (sekali sahaja)
1. **Cloudflare Pages**: projek `vyrvorph` disambung ke repo ini (branch `main`, tiada build command, output `/`).
2. **Supabase → Authentication → URL Configuration**: Site URL `https://vyrvorph.pages.dev/` dan tambah alamat yang sama di Redirect URLs.
3. **Supabase → Edge Functions → Secrets**:
   - `ANTHROPIC_API_KEY`: kunci API AI
   - `AI_HAD_BULANAN` = `40` (pilihan), `AI_MODEL` (pilihan)
   - `TOYYIBPAY_SECRET`, `TOYYIBPAY_CATEGORY`
   - `TOYYIBPAY_URL` = `https://dev.toyyibpay.com` semasa ujian. Buang secret ini bila sudah live.
   - `APP_URL` = `https://vyrvorph.pages.dev/` (pilihan; ini nilai lalai)
   - `HARGA_INDIVIDU_SEN` = `2500`, `HARGA_SEKOLAH_SEN` = `2000`, `MIN_GURU_SEKOLAH` = `10` (pilihan)
4. **Jadikan diri superadmin**: daftar dalam aplikasi, kemudian jalankan SQL ini:
   `update public.profil set is_superadmin = true where email = 'emel@anda';`
5. **Import DSKP**: masuk tab Admin dan muat naik CSV mengikut format `templat-dskp.csv`. Satu baris untuk setiap SP.
6. **Cuti 2027**: masukkan cuti penggal dan cuti perayaan dalam tab Admin, mengikut takwim rasmi KPM.
