// Halaman jualan di bawah log masuk: ciri, harga (Individu / Sekolah dengan kalkulator), kaedah bayaran, soalan lazim
(() => {
  const css = document.createElement("style");
  css.textContent = `
.jl{--jl-w:1120px;background:var(--latar);color:var(--teks)}
.jl-sek{padding:72px 20px}
.jl-sek>div{max-width:var(--jl-w);margin:0 auto}
.jl-alt{background:color-mix(in srgb,var(--ungu) 5%,var(--latar))}
.jl-kicker{display:block;text-align:center;font-size:.72rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ungu);margin-bottom:8px}
.jl h2{text-align:center;font-size:clamp(1.5rem,3vw,2.1rem);font-weight:800;letter-spacing:-.03em;margin:0 0 10px}
.jl-lead{text-align:center;color:var(--kelabu);max-width:620px;margin:0 auto 36px}
.jl-ciri{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}
.jl-ciri article{background:var(--kad);border-radius:20px;padding:22px;box-shadow:0 1px 2px rgba(30,35,70,.05),0 10px 30px -16px rgba(30,35,70,.2);transition:transform .2s,box-shadow .2s}
.jl-ciri article:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(30,35,70,.05),0 18px 40px -16px rgba(30,35,70,.28)}
.jl-ikon{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:1.3rem;margin-bottom:14px;background:color-mix(in srgb,var(--w,var(--ungu)) 14%,var(--kad))}
.jl-ciri h3{font-size:1rem;margin:0 0 6px}
.jl-ciri p{margin:0;font-size:.86rem;color:var(--kelabu);line-height:1.55}
.jl-suis{display:flex;justify-content:center;margin:0 0 28px}
.jl-suis div{display:inline-flex;gap:4px;padding:5px;border-radius:16px;background:var(--kad);box-shadow:0 1px 3px rgba(30,35,70,.08)}
.jl-suis button{border:0;background:transparent;padding:10px 18px;border-radius:12px;font:700 .86rem Sora,sans-serif;color:var(--kelabu);cursor:pointer}
.jl-suis button.aktif{background:var(--ungu);color:#fff;box-shadow:0 6px 14px -6px var(--ungu)}
.jl-harga{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px;max-width:820px;margin:0 auto}
.jl-pakej{position:relative;background:var(--kad);border-radius:24px;padding:28px 26px;box-shadow:0 1px 2px rgba(30,35,70,.05),0 16px 40px -18px rgba(30,35,70,.25);overflow:hidden}
.jl-pakej::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:linear-gradient(90deg,var(--ungu),var(--ungu2))}
.jl-pakej.utama{outline:2px solid var(--ungu)}
.jl-lencana{position:absolute;top:16px;right:16px;font-size:.7rem;font-weight:800;padding:4px 10px;border-radius:99px;background:color-mix(in srgb,var(--ungu) 14%,var(--kad));color:var(--ungu)}
.jl-pakej small.jl-nama{font-size:.74rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--kelabu)}
.jl-rm{font-size:2.6rem;font-weight:800;letter-spacing:-.04em;margin:6px 0 0;line-height:1.1}
.jl-rm span{font-size:.95rem;font-weight:600;color:var(--kelabu);letter-spacing:0}
.jl-sub{font-size:.82rem;color:var(--kelabu);margin:4px 0 16px}
.jl-pakej ul{list-style:none;padding:0;margin:0 0 22px;display:grid;gap:9px;font-size:.88rem}
.jl-pakej li{display:flex;gap:9px;align-items:flex-start}
.jl-pakej li::before{content:"✓";flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:.7rem;font-weight:800;color:#fff;background:var(--hijau)}
.jl-cta{display:block;width:100%;text-align:center;border:0;border-radius:14px;padding:13px;font:700 .95rem Sora,sans-serif;color:#fff;cursor:pointer;background:linear-gradient(135deg,var(--ungu),color-mix(in srgb,var(--ungu) 70%,#000));box-shadow:0 10px 20px -10px var(--ungu)}
.jl-cta:hover{filter:brightness(1.06)}
.jl-kalk{max-width:560px;margin:0 auto 22px;background:var(--kad);border-radius:22px;padding:24px;box-shadow:0 1px 2px rgba(30,35,70,.05),0 12px 32px -18px rgba(30,35,70,.25);text-align:center}
.jl-kalk h3{margin:0 0 4px;font-size:1rem}
.jl-kalk p{margin:0 0 14px;font-size:.82rem;color:var(--kelabu)}
.jl-bil{display:flex;align-items:center;gap:10px;justify-content:center;margin-bottom:12px}
.jl-bil button{width:42px;height:42px;border-radius:12px;border:1px solid var(--garis);background:var(--kad);font-size:1.2rem;cursor:pointer;color:var(--teks)}
.jl-bil input[type=number]{width:120px;text-align:center;font-size:1.4rem;font-weight:800}
.jl-kalk input[type=range]{width:100%;accent-color:var(--ungu);padding:0;border:0}
.jl-jumlah{margin-top:16px;padding:16px;border-radius:16px;background:color-mix(in srgb,var(--ungu) 8%,var(--kad))}
.jl-jumlah b{display:block;font-size:2rem;font-weight:800;color:var(--ungu);letter-spacing:-.03em}
.jl-jumlah span{font-size:.8rem;color:var(--kelabu)}
.jl-nota{font-size:.78rem;color:var(--kelabu);text-align:center;margin-top:14px}
.jl-bayar{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:26px}
.jl-bayar span{padding:8px 14px;border-radius:12px;background:var(--kad);font-size:.82rem;font-weight:700;box-shadow:0 1px 3px rgba(30,35,70,.08)}
.jl-soalan{max-width:760px;margin:0 auto;display:grid;gap:10px}
.jl-soalan details{background:var(--kad);border-radius:16px;padding:16px 20px;box-shadow:0 1px 3px rgba(30,35,70,.06)}
.jl-soalan summary{cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:10px}
.jl-soalan summary::after{content:"+";color:var(--ungu);font-size:1.2rem;line-height:1}
.jl-soalan details[open] summary::after{content:"–"}
.jl-soalan details p{margin:10px 0 0;font-size:.9rem;color:var(--kelabu)}
.jl-akhir{text-align:center;border-radius:28px;padding:44px 24px;color:#fff;background:radial-gradient(500px 260px at 0 0,color-mix(in srgb,var(--ungu2) 55%,transparent),transparent 65%),radial-gradient(500px 260px at 100% 100%,color-mix(in srgb,var(--hijau) 40%,transparent),transparent 60%),var(--malam)}
.jl-akhir h2{color:#fff}
.jl-akhir p{color:rgba(255,255,255,.8);margin:0 auto 22px;max-width:520px}
.jl-akhir .jl-cta{display:inline-block;width:auto;padding:13px 28px;background:#fff;color:var(--malam);box-shadow:none}
.jl-kaki{padding:28px 20px 40px;text-align:center;font-size:.8rem;color:var(--kelabu)}
.jl-kaki a{color:inherit;margin:0 6px}
.jl-turun{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);color:rgba(255,255,255,.75);font-size:.78rem;text-decoration:none;display:flex;flex-direction:column;align-items:center;gap:2px;animation:jlTurun 1.8s ease-in-out infinite}
@keyframes jlTurun{50%{transform:translate(-50%,5px)}}
@media (max-width:860px){.jl-turun{display:none}.jl-sek{padding:52px 16px}}
@media (max-width:600px){.jl-ciri{grid-template-columns:1fr 1fr;gap:10px}.jl-ciri article{padding:14px;border-radius:16px}.jl-ikon{width:36px;height:36px;font-size:1.05rem;margin-bottom:10px}.jl-ciri h3{font-size:.86rem}.jl-ciri p{font-size:.76rem}}
@media (prefers-reduced-motion:reduce){.jl-turun{animation:none}.jl-ciri article{transition:none}}`;
  document.head.appendChild(css);

  const CIRI = [
    ["⚡", "RPH seminggu, satu klik", "Jana RPH untuk semua kelas dalam seminggu terus daripada jadual waktu anda.", "#7C6CE6"],
    ["📚", "DSKP KSSR, KSSM & KP2027", "Pilih SK dan SP terus dari DSKP. Tak perlu taip atau salin dari dokumen.", "#3E8ED0"],
    ["✨", "AI pembantu RPH", "AI cadang objektif, aktiviti PAK21, KBAT, pentaksiran dan refleksi yang selaras SP.", "#C16BD8"],
    ["🌐", "Ikut bahasa subjek", "Pendidikan Islam dalam Jawi, DLP & Bahasa Inggeris dalam English, Bahasa Arab, Cina, Tamil dan lain-lain.", "#2FA58B"],
    ["🗓️", "RPT siap sesi 2027", "Pilih RPT tahunan yang sudah siap ikut subjek dan kumpulan sekolah, kemudian guna terus.", "#E0A43A"],
    ["📷", "Baca jadual waktu", "Muat naik gambar atau PDF jadual waktu, AI susun slot kelas dan subjek untuk anda.", "#E07A7A"],
    ["✅", "Semakan GB / PK", "Hantar RPH kepada pentadbir. Pentadbir sahkan atau minta pindaan dengan ulasan.", "#4BAF7A"],
    ["☁️", "Arkib ke Google Drive", "RPH yang disahkan disimpan sebagai PDF dalam Google Drive DELIMa sekolah secara automatik.", "#3E8ED0"],
    ["🖨️", "Cetak A4 / PDF", "Format kemas satu muka surat, sedia untuk pencerapan dan fail rekod.", "#7C6CE6"],
    ["🏫", "Identiti sekolah", "Logo sekolah, tema warna pilihan admin dan pautan ke laman web sekolah.", "#C16BD8"],
    ["📱", "Telefon, tablet, komputer", "Boleh dipasang sebagai aplikasi di telefon. Ada mod gelap dan tetap berfungsi bila internet lemah.", "#2FA58B"],
    ["🔒", "Data selamat", "Log masuk dengan Google / DELIMa. Setiap sekolah hanya nampak data sendiri.", "#E0A43A"],
  ];
  const SOALAN = [
    ["Adakah ada percubaan percuma?", "Ya. Setiap akaun baharu mendapat percubaan 14 hari. Daftar dengan akaun Google atau DELIMa, tiada kad diperlukan."],
    ["Boleh guna akaun DELIMa (@moe-dl.edu.my)?", "Boleh. Tekan \u201cTeruskan dengan Google\u201d dan pilih akaun DELIMa anda."],
    ["Bagaimana sekolah melanggan untuk semua guru?", "Admin sekolah pilih bilangan guru (minimum 10) di halaman Sekolah \u2192 Lesen, kemudian bayar melalui FPX, QR atau LPO. Semua guru yang didaftarkan terus aktif."],
    ["Boleh bayar dengan LPO / sebut harga?", "Boleh. Sebut harga dan invois dikeluarkan atas nama perniagaan berdaftar. Lesen diaktifkan selepas LPO diterima."],
    ["Format RPH ikut format KPM?", "Ya. RPH mengandungi SK, SP, objektif, kriteria kejayaan, aktiviti, elemen (EMK, KBAT, PAK21, nilai), pentaksiran dan refleksi."],
  ];
  const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const keAtas = () => { window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => document.getElementById("bGoogle")?.focus(), 500); };

  window.binaJualan = (akar) => {
    if (!akar || akar.querySelector(".jl")) return;
    const tahun = typeof TAHUN !== "undefined" ? TAHUN : 2027;
    akar.querySelector(".masuk-jenama")?.insertAdjacentHTML("beforeend", `<a href="#jl-ciri" class="jl-turun">Lihat ciri & harga<span>⌄</span></a>`);
    akar.insertAdjacentHTML("beforeend", `<div class="jl">
  <section class="jl-sek" id="jl-ciri"><div>
    <span class="jl-kicker">Ciri utama</span>
    <h2>Semua yang guru perlukan untuk RPH</h2>
    <p class="jl-lead">Dari jadual waktu ke RPH yang disahkan GB, semuanya dalam satu aplikasi untuk sesi ${tahun}.</p>
    <div class="jl-ciri">${CIRI.map(([i, t, p, w]) => `<article><div class="jl-ikon" style="--w:${w}">${i}</div><h3>${e(t)}</h3><p>${e(p)}</p></article>`).join("")}</div>
  </div></section>
  <section class="jl-sek jl-alt" id="jl-harga"><div>
    <span class="jl-kicker">Harga</span>
    <h2>Pakej langganan tahunan</h2>
    <p class="jl-lead">Harga mudah, tiada caj tersembunyi. Semua pakej termasuk kemas kini DSKP dan ciri baharu.</p>
    <div class="jl-suis"><div><button type="button" class="aktif" data-jl="individu">Pakej Individu</button><button type="button" data-jl="sekolah">Pakej Sekolah</button></div></div>
    <div data-jl-panel="individu">
      <div class="jl-harga" style="max-width:420px">
        <div class="jl-pakej utama"><span class="jl-lencana">Percubaan 14 hari</span>
          <small class="jl-nama">Individu</small>
          <p class="jl-rm">RM25<span> / tahun</span></p>
          <p class="jl-sub">Seorang guru · kurang RM2.10 sebulan</p>
          <ul><li>RPH tanpa had, semua subjek</li><li>AI pembantu RPH, RPT &amp; refleksi</li><li>DSKP KSSR, KSSM &amp; KP2027</li><li>RPT siap sesi ${tahun}</li><li>Cetak A4 &amp; simpan PDF</li><li>Semakan GB / PK</li></ul>
          <button type="button" class="jl-cta" data-jl-mula>Mula percubaan percuma</button>
        </div>
      </div>
    </div>
    <div data-jl-panel="sekolah" hidden>
      <div class="jl-kalk">
        <h3>Berapa orang guru di sekolah anda?</h3>
        <p>Harga ikut bilangan guru sebenar. Minimum 10 guru.</p>
        <div class="jl-bil"><button type="button" data-jl-bil="-1" aria-label="Kurang">−</button><input type="number" id="jlBil" min="10" max="300" value="30"><button type="button" data-jl-bil="1" aria-label="Tambah">+</button></div>
        <input type="range" id="jlJulat" min="10" max="150" value="30" aria-label="Bilangan guru">
        <div class="jl-jumlah"><span>Jumlah setahun</span><b id="jlJumlah">RM600</b><span id="jlSeorang">RM20 seorang guru · setahun</span></div>
      </div>
      <div class="jl-harga" style="max-width:420px">
        <div class="jl-pakej utama"><span class="jl-lencana">Paling jimat</span>
          <small class="jl-nama">Lesen sekolah</small>
          <p class="jl-rm">RM20<span> / guru / tahun</span></p>
          <p class="jl-sub">Jimat RM5 setiap guru berbanding pakej individu</p>
          <ul><li>Semua ciri pakej individu untuk setiap guru</li><li>Admin urus guru, pentadbir &amp; penyemak</li><li>Arkib PDF automatik ke Google Drive DELIMa</li><li>Logo, tema warna &amp; takwim sekolah</li><li>Bayar melalui FPX, QR atau LPO</li></ul>
          <button type="button" class="jl-cta" data-jl-mula>Daftar &amp; aktifkan sekolah</button>
        </div>
      </div>
    </div>
    <div class="jl-bayar"><span>FPX</span><span>Kad debit / kredit</span><span>QR DuitNow</span><span>LPO sekolah</span></div>
  </div></section>
  <section class="jl-sek" id="jl-soalan"><div>
    <span class="jl-kicker">Soalan lazim</span>
    <h2>Ada soalan?</h2>
    <p class="jl-lead">Jawapan ringkas untuk soalan yang paling kerap ditanya.</p>
    <div class="jl-soalan">${SOALAN.map(([s, j]) => `<details><summary>${e(s)}</summary><p>${e(j)}</p></details>`).join("")}</div>
  </div></section>
  <section class="jl-sek" style="padding-top:0"><div>
    <div class="jl-akhir"><h2>Sedia untuk sesi ${tahun}?</h2><p>Mulakan percubaan 14 hari hari ini. Tiada kad diperlukan.</p><button type="button" class="jl-cta" data-jl-mula>Mula sekarang</button></div>
  </div></section>
  <footer class="jl-kaki">© ${new Date().getFullYear()} Vyrvo RPH oleh SZ Solutions, Miri, Sarawak · <a href="mailto:szsolutionsmiri@gmail.com">szsolutionsmiri@gmail.com</a><br><a href="home.html">Tentang</a><a href="privasi.html">Dasar Privasi</a><a href="terma.html">Terma</a></footer>
</div>`);
    const jl = akar.querySelector(".jl");
    jl.querySelectorAll("[data-jl]").forEach((b) => (b.onclick = () => {
      jl.querySelectorAll("[data-jl]").forEach((x) => x.classList.toggle("aktif", x === b));
      jl.querySelectorAll("[data-jl-panel]").forEach((p) => (p.hidden = p.dataset.jlPanel !== b.dataset.jl));
    }));
    jl.querySelectorAll("[data-jl-mula]").forEach((b) => (b.onclick = keAtas));
    akar.querySelector(".jl-turun")?.addEventListener("click", (ev) => { ev.preventDefault(); jl.querySelector("#jl-ciri").scrollIntoView({ behavior: "smooth" }); });
    const bil = jl.querySelector("#jlBil"), jul = jl.querySelector("#jlJulat");
    const kira = (n) => {
      n = Math.max(10, Math.min(300, Math.round(+n || 10)));
      bil.value = n; jul.value = Math.min(150, n);
      jl.querySelector("#jlJumlah").textContent = "RM" + (n * 20).toLocaleString("ms-MY");
      jl.querySelector("#jlSeorang").textContent = `RM20 seorang guru · ${n} guru · setahun`;
    };
    bil.onchange = () => kira(bil.value); jul.oninput = () => kira(jul.value);
    jl.querySelectorAll("[data-jl-bil]").forEach((b) => (b.onclick = () => kira(+bil.value + +b.dataset.jlBil)));
    kira(30);
  };

  // Sambung pada halaman log masuk sedia ada
  if (typeof halamanMasuk === "function") {
    const asal = halamanMasuk;
    halamanMasuk = function () { const r = asal.apply(this, arguments); try { window.binaJualan(document.querySelector(".masuk")?.parentElement); } catch (err) { console.error(err); } return r; };
  }
})();
// Jika halaman log masuk sudah dipaparkan sebelum fail ini dimuat
if (document.querySelector(".masuk") && window.binaJualan) window.binaJualan(document.querySelector(".masuk").parentElement);
