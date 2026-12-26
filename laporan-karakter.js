/* Vyrvo RPH — Laporan Pelaksanaan Program Pembentukan Karakter (15 minit)
 * Diisi selepas sesi: catatan aktiviti, kehadiran dan dua gambar, kemudian dicetak satu muka surat A4.
 * Laporan muncul apabila kelas karakter dalam RPH/jadual guru bermula, dan diisi daripada perancangan dalam RPH.
 * Jadual: laporan_karakter (berasingan daripada rph, jadi guru ganti pun boleh membuat laporan).
 * Gambar: baldi peribadi "laporan-gambar" (<user>/<laporan>/<fail>.jpg), dibuka dengan URL sementara sahaja.
 * Dimuat selepas rph-karakter.js (window.KARAKTER) dan sebelum halaman-moden.js.
 */
"use strict";
(() => {
  const BALDI = "laporan-gambar", K = window.KARAKTER;
  const menengah = () => S.sekolah?.peringkat === "menengah";
  const IKON_LK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.900 3.900 0 0 1 7 2.400C19 15.600 12 20 12 20z"/></svg>';

  // Ayat catatan: guru menanda apa yang benar-benar berlaku; ayat disusun mengikut turutan ini
  const AYAT = [
    ["Penglibatan murid", [
      ["Kerjasama baik", "Kebanyakan murid memberikan kerjasama sepanjang sesi berjalan."],
      ["Berkongsi pengalaman", "Murid berkongsi pengalaman sendiri dengan rakan sekelas."],
      ["Berbincang", "Murid berbincang secara berpasangan atau berkumpulan."],
      ["Main peranan", "Murid melakonkan situasi yang diberikan dengan yakin."],
      ["Hasil kerja", "Murid menghasilkan bahan ringkas berkaitan amalan yang dipelajari."],
      ["Refleksi", "Murid membuat refleksi ringkas tentang amalan yang dipelajari."],
    ]],
    ["Cabaran dan tindakan guru", [
      ["Kelas bising", "Kelas agak bising pada awal sesi, namun guru berjaya mengawal suasana dan aktiviti dapat diteruskan."],
      ["Kurang melibatkan diri", "Terdapat murid yang kurang melibatkan diri, namun guru membimbing mereka dengan memasangkan mereka bersama rakan."],
      ["Malu bercakap", "Beberapa orang murid malu untuk bercakap, lalu guru memberikan galakan dan contoh ayat."],
      ["Masa terhad", "Masa agak terhad, maka perkongsian murid dijalankan secara ringkas."],
    ]],
    ["Hasil sesi", [
      ["Faham amalan", "Di akhir sesi, sebahagian besar murid memahami perkara yang ingin dicapai melalui aktiviti ini."],
      ["Beri contoh sendiri", "Murid dapat memberikan contoh amalan ini dalam kehidupan seharian."],
      ["Amal di rumah dan sekolah", "Murid digalakkan mengamalkan nilai ini di rumah dan di sekolah."],
      ["Perlu bimbingan lanjut", "Beberapa orang murid memerlukan bimbingan lanjut pada sesi akan datang."],
    ]],
  ];
  const SEMUA_AYAT = AYAT.flatMap(([, x]) => x.map(([, a]) => a));

  const css = document.createElement("style");
  css.textContent = `
.lk-susun{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}
@media(min-width:1180px){.lk-susun{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.lk-pra{position:sticky;top:14px}}
.lk-borang{display:grid;gap:16px;min-width:0}.lk-borang .kad,.lk-pra .kad{margin:0}
.lk-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:0 12px}
.lk-tanda{display:flex;flex-wrap:wrap;gap:8px 18px;margin:4px 0 10px}
.lk-tanda label,.lk-ganti{display:flex;align-items:center;gap:8px;margin:0;font-weight:500;color:var(--teks)}
.lk-tanda input,.lk-ganti input{width:auto;min-width:0;margin:0}
.lk-ganti{margin-top:14px!important}
.lk-kump{margin:12px 0 6px;font-size:.8rem;font-weight:600;color:var(--kelabu)}
.lk-gambar{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.lk-slot{position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;border:1.5px dashed color-mix(in srgb,var(--ungu) 45%,var(--garis));background:color-mix(in srgb,var(--ungu) 6%,var(--kad));display:grid;place-items:center;margin:0;cursor:pointer;color:var(--ungu);font-weight:600;font-size:.86rem;text-align:center}
.lk-slot:focus-within{outline:3px solid color-mix(in srgb,var(--ungu) 35%,transparent)}
.lk-slot.ada{border-style:solid}.lk-slot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lk-slot input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.lk-buang{position:absolute;right:8px;top:8px;z-index:2;border:0;border-radius:99px;background:rgba(17,22,51,.78);color:#fff;font:600 .76rem Sora,sans-serif;padding:7px 12px;cursor:pointer}
.lk-bekas{overflow:hidden;border-radius:12px;border:1px solid var(--garis);background:#fff}
.lk-kertas{width:703px;padding:26px;box-sizing:content-box;background:#fff;transform-origin:0 0}
.rph-cetak.lk{font-family:Arial,sans-serif;color:#111}
.lk .lk-kep{display:flex;align-items:center;gap:12px;border-bottom:1.5px solid #333;padding-bottom:9px}
.lk .lk-kep img{height:42px;max-width:90px;object-fit:contain}.lk .lk-kep b{display:block;font-size:11.5pt}.lk .lk-kep span{font-size:9pt;color:#555}
.lk .lk-tajuk{text-align:center;font-weight:700;font-size:13pt;line-height:1.4;margin:16px 0 12px;color:#111}
.lk table.lk-j{margin:0}.lk .lk-j th,.lk .lk-j td{border:1px solid #888;padding:7px 9px;font-size:10pt;line-height:1.5;color:#111}
.lk .lk-j th{width:27%;background:#EAF1F1;font-size:8.5pt;letter-spacing:.05em;color:#444;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.lk .lk-j p{margin:7px 0 0;text-align:justify}
.lk .lk-foto{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lk .lk-foto img{display:block;width:100%;height:186px;object-fit:cover;border-radius:7px;border:1px solid #bbb;box-sizing:border-box}
.lk .lk-foto.satu{grid-template-columns:minmax(0,65%)}.lk .lk-foto.satu img{height:210px}
.lk .lk-ttd{display:grid;grid-template-columns:1fr 1fr;gap:60px;margin-top:20px;font-size:10pt}.lk .lk-ttd i{display:block;height:46px;border-bottom:1px solid #555;margin-bottom:6px}
.lk .lk-ttd small{font-size:9pt;color:#444;display:block;min-height:1.4em}
.lk tr,.lk .lk-ttd{break-inside:avoid}
/* catatan panjang: rapatkan supaya kekal satu muka surat */
.lk.padat .lk-j th,.lk.padat .lk-j td{padding:4px 9px;line-height:1.32}.lk.padat .lk-j td{font-size:9.6pt}.lk.padat .lk-foto img{height:150px}.lk.padat .lk-ttd{margin-top:14px}.lk.padat .lk-ttd i{height:38px}.lk.padat .lk-tajuk{margin:10px 0 8px}
html body .lk .lk-ttd :is(small,b),html body .lk .lk-kep b{color:#222}
@media print{.toast{display:none!important}}`;
  document.head.append(css);

  /* ---------- Bantuan ---------- */
  const TITIK = (t) => { const [j, m] = t.split(":").map(Number); return `${j % 12 || 12}.${String(m).padStart(2, "0")}`; };
  const waktu = (t) => { const j = +t.slice(0, 2); return j < 12 ? "pagi" : j < 14 ? "tengah hari" : j < 19 ? "petang" : "malam"; };
  const minit = (t) => { const [j, m] = t.split(":").map(Number); return j * 60 + m; };
  function masaBM(a, b) {
    if (!a) return "-";
    a = a.slice(0, 5); b = (b || "").slice(0, 5);
    if (!b) return `${TITIK(a)} ${waktu(a)}`;
    const beza = minit(b) - minit(a);
    return `${TITIK(a)}${waktu(a) === waktu(b) ? "" : " " + waktu(a)} – ${TITIK(b)} ${waktu(b)}${beza > 0 ? ` (${beza} minit)` : ""}`;
  }
  const tambah15 = (t) => { const n = minit(t) + 15; return `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`; };
  const slotPpk = () => S.jadual.filter((j) => K.ialah(j));
  const semuaKelas = () => [...new Set([...slotPpk().map((j) => j.kelas), ...(Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).flatMap((d) => d.kelas || []), ...S.jadual.map((j) => j.kelas)])].filter(Boolean);
  // Subjek PPK bagi kelas ini: slot jadual dahulu, jika tiada ikut nombor tahun pada nama kelas
  function subjekUntuk(kelas) {
    const j = slotPpk().find((x) => x.kelas === kelas && x.subjek_id);
    if (j) return j.subjek_id;
    const n = /\d/.exec(kelas || "")?.[0], tahap = `${menengah() ? "Tingkatan" : "Tahun"} ${n}`;
    return S.subjek.find((x) => K.PPK.test(x.nama) && x.tahap === tahap)?.id || null;
  }
  async function daripadaRpt(tarikh, kelas, sesi) {
    const subjek_id = subjekUntuk(kelas);
    if (!subjek_id || !tarikh) return null;
    const d = await K.isiDaripadaRpt({ tarikh, minggu: mingguKe(tarikh), kelas, subjek_id }, sesi);
    if (!d) return null;
    const amalan = d.isi.sp_teks || "", kod = /^[A-Z]\d+E\d+N\d+(?:\.\d+)?/.exec(amalan)?.[0] || "";
    return { sesi: d.sesi, jumlah: d.jumlahSesi, elemen: K.ELEMEN.filter((e) => e.toLowerCase() === (d.isi.tema || "").trim().toLowerCase()), kod, tajuk: d.isi.tajuk || "",
      amalan: amalan.slice(kod.length).trim(), konteks: /Konteks:\s*([^|]*)/.exec(d.isi.aktiviti?.[0]?.catatan || "")?.[1]?.trim().replace(/^-$/, "") || "" };
  }
  // Perancangan guru sendiri (RPH) bagi tarikh & kelas ini mengatasi RPT
  async function daripadaRph(tarikh, kelas) {
    if (!tarikh || !kelas) return null;
    const { data } = await sb.from("rph").select("id,tarikh,masa_mula,masa_tamat,kelas,bilangan_murid,tema,tajuk,sp_teks,aktiviti,subjek_nama").eq("user_id", S.user.id).eq("tarikh", tarikh).eq("kelas", kelas).ilike("subjek_nama", "%pembentukan karakter%").order("masa_mula").limit(1);
    const r = data?.[0];
    if (!r || !(r.sp_teks || r.tajuk)) return null;
    const amalan = r.sp_teks || "", kod = /^[A-Z]\d+E\d+N\d+(?:\.\d+)?/.exec(amalan)?.[0] || "", tema = (r.tema || "").toLowerCase().split(/\s*,\s*/);
    return { rph: r, elemen: K.ELEMEN.filter((e) => tema.includes(e.toLowerCase())), kod, tajuk: r.tajuk || "", amalan: amalan.slice(kod.length).trim(),
      konteks: /Konteks:\s*([^|]*)/.exec(r.aktiviti?.[0]?.catatan || "")?.[1]?.trim().replace(/^-$/, "") || "" };
  }
  const rancangan = async (t, k) => (await daripadaRph(t, k).catch(() => null)) || (await daripadaRpt(t, k).catch(() => null));

  /* ---------- Laporan yang menunggu: muncul apabila masa kelas tiba ---------- */
  const mulaPada = (t, m) => new Date(`${t}T${(m || "00:00").slice(0, 5)}:00`);
  const simpananRph = { rph: [], siap: new Set(), pada: 0 };
  async function muatMenunggu(paksa) {
    if (!S.user || !S.profil || (!paksa && Date.now() - simpananRph.pada < 60000)) return;
    simpananRph.pada = Date.now();
    const d = new Date(); d.setDate(d.getDate() - 30); const dari = iso(d), hingga = iso(new Date());
    const [a, b] = await Promise.all([
      sb.from("rph").select("id,tarikh,masa_mula,masa_tamat,kelas,tajuk,subjek_nama,tidak_dilaksanakan").eq("user_id", S.user.id).ilike("subjek_nama", "%pembentukan karakter%").gte("tarikh", dari).lte("tarikh", hingga).limit(200),
      sb.from("laporan_karakter").select("tarikh,kelas").eq("user_id", S.user.id).gte("tarikh", dari).limit(300),
    ]);
    if (a.error || b.error) return;
    simpananRph.rph = (a.data || []).filter(K.ialah); simpananRph.siap = new Set((b.data || []).map((x) => x.tarikh + "|" + x.kelas));
  }
  function menunggu() {
    const kini = new Date(), hariIni = iso(kini), { rph, siap } = simpananRph;
    const slot = S.sesi && hariIni >= S.sesi.mula && !cutiPada(hariIni) ? slotPpk().filter((j) => j.hari === kini.getDay() && !rph.some((r) => r.tarikh === hariIni && r.kelas === j.kelas)).map((j) => ({ tarikh: hariIni, masa_mula: j.masa_mula, masa_tamat: j.masa_tamat, kelas: j.kelas })) : [];
    const ada = new Set();
    return [...rph.filter((r) => !r.tidak_dilaksanakan), ...slot].filter((r) => {
      const k = r.tarikh + "|" + r.kelas;
      return !siap.has(k) && !ada.has(k) && mulaPada(r.tarikh, r.masa_mula) <= kini && ada.add(k);
    }).sort((a, b) => (a.tarikh + (a.masa_mula || "") < b.tarikh + (b.masa_mula || "") ? 1 : -1));
  }
  window.LAPORAN_KARAKTER = { muatMenunggu, menunggu, mulaPada, masaBM, adaLaporan: (t, k) => simpananRph.siap.has(t + "|" + k) };

  function ayatHadir(r) {
    const n = r.bilangan_murid, h = r.hadir, ganti = r.kelas_ganti ? " semasa kelas ganti" : "";
    if (n == null) return ganti ? `Aktiviti dilaksanakan${ganti}.` : "";
    return `Aktiviti dilaksanakan${ganti} kepada ${n} orang murid${h == null ? "" : h === n ? " (semua hadir)" : ` (${h} hadir, ${n - h} tidak hadir)`}.`;
  }
  const urlGambar = async (laluan) => {
    if (!laluan?.length) return [];
    const d = semak(await sb.storage.from(BALDI).createSignedUrls(laluan, 3600));
    return d.map((x) => x.signedUrl).filter(Boolean);
  };

  // Kecilkan gambar dalam pelayar (juga membuang lokasi GPS dalam fail asal)
  async function kecilkan(fail) {
    let b;
    try { b = await createImageBitmap(fail, { imageOrientation: "from-image" }); }
    catch { throw new Error("Gambar ini tidak dapat dibuka. Guna fail JPG atau PNG."); }
    let sisi = 1100, q = 0.82, blob;
    for (let i = 0; i < 6; i++) {
      const s = Math.min(1, sisi / Math.max(b.width, b.height)), c = document.createElement("canvas");
      c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q));
      if (blob && blob.size < 300000) break;
      sisi *= 0.85; q = Math.max(0.6, q - 0.06);
    }
    b.close?.();
    if (!blob || blob.size > 400000) throw new Error("Gambar terlalu besar. Cuba gambar lain.");
    return blob;
  }

  /* ---------- Kertas A4 ---------- */
  function kertas(r, gambar, guru) {
    const sek = S.sekolah, men = r.peringkat === "menengah", nama = sek?.nama || guru?.tetapan?.nama_sekolah || "";
    const amalan = (r.amalan || "").trim().replace(/\.$/, "");
    const kod = [r.kod, r.tajuk].filter(Boolean).map(esc).join(" | ");
    const situasi = r.konteks || amalan ? `Situasi${r.konteks ? ` (${esc(r.konteks)})` : ""}${amalan ? `: ${esc(amalan)}.` : ""}` : "";
    return `<div class="halaman rph-cetak lk ${(r.catatan || "").length > 850 ? "padat" : ""}">
      <div class="lk-kep">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div><b>${esc(nama)}${sek?.kod_sekolah ? ` (${esc(sek.kod_sekolah)})` : ""}</b><span>Rekod Program Pembentukan Karakter · Vyrvo RPH</span></div></div>
      <div class="lk-tajuk">PELAKSANAAN<br>PROGRAM PEMBENTUKAN KARAKTER (15 MINIT)<br>SEKOLAH ${men ? "MENENGAH" : "RENDAH"}</div>
      <table class="lk-j">
        <tr><th>TARIKH</th><td>${r.tarikh ? tarikhBM(r.tarikh) : "-"}${r.minggu ? ` · M${String(r.minggu).padStart(2, "0")}` : ""}</td></tr>
        <tr><th>MASA</th><td>${masaBM(r.masa_mula, r.masa_tamat)}</td></tr>
        <tr><th>${men ? "TINGKATAN" : "TAHUN / KELAS"}</th><td>${esc(r.kelas || "-")}</td></tr>
        <tr><th>ELEMEN TERAS KARAKTER</th><td>${K.ELEMEN.map((e) => `${(r.elemen || []).includes(e) ? "☑" : "☐"} ${e}`).join("<br>")}</td></tr>
        <tr><th>CATATAN AKTIVITI</th><td>${kod ? `<b>${kod}</b>` : ""}${kod && situasi ? " – " : ""}${situasi}${r.catatan ? `<p>${nl(r.catatan)}</p>` : ""}${!kod && !situasi && !r.catatan ? "&nbsp;" : ""}</td></tr>
        <tr><th>GAMBAR PELAKSANAAN</th><td>${gambar.length ? `<div class="lk-foto ${gambar.length === 1 ? "satu" : ""}">${gambar.map((u) => `<img src="${esc(u)}" alt="">`).join("")}</div>` : "Tiada gambar"}</td></tr>
      </table>
      <div class="lk-ttd"><div>Disediakan oleh:<i></i><b>${esc(guru?.nama || "")}</b><small>Guru ${r.kelas_ganti ? "Ganti " : ""}Program Pembentukan Karakter</small></div>
        <div>Disemak oleh:<i></i><small>Nama:</small><small>Jawatan:</small></div></div>
    </div>`;
  }
  async function cetakLaporan(senarai) {
    const bekas = document.getElementById("cetak");
    const hal = [];
    for (const { r, guru, gambar } of senarai) hal.push(kertas(r, gambar || await urlGambar(r.gambar), guru));
    bekas.innerHTML = hal.join("");
    await Promise.all([...bekas.querySelectorAll("img")].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; setTimeout(ok, 8000); }))));
    window.print();
  }

  /* ---------- Senarai ---------- */
  async function senarai(p) {
    await muatMenunggu(true).catch(() => {});
    const tunggu = menunggu();
    const bolehGuru = ["penyemak", "admin_sekolah"].includes(S.profil.peranan), guruTab = bolehGuru && p.g === "1";
    let q = sb.from("laporan_karakter").select("*").gte("tarikh", `${TAHUN}-01-01`).lte("tarikh", `${TAHUN}-12-31`).order("tarikh", { ascending: false }).limit(400);
    q = guruTab ? q.neq("user_id", S.user.id) : q.eq("user_id", S.user.id);
    const data = semak(await q) || [];
    const nama = new Map([[S.user.id, S.profil]]);
    if (guruTab && data.length) (semak(await sb.from("profil").select("id,nama,jawatan,tetapan").in("id", [...new Set(data.map((x) => x.user_id))])) || []).forEach((g) => nama.set(g.id, g));
    const kump = new Map(); data.forEach((x) => { const m = x.minggu || 0; kump.set(m, [...(kump.get(m) || []), x]); });
    app().innerHTML = `<div class="baris ruang"><div><h1>Laporan Karakter</h1><p class="kecil">Laporan pelaksanaan Program Pembentukan Karakter 15 minit, dengan catatan dan gambar.</p></div>
        <div class="baris"><a class="btn" href="#karakter?baru=1&ganti=1">+ Laporan kelas ganti</a></div></div>
      ${bolehGuru ? `<div class="tab"><button class="${guruTab ? "" : "aktif"}" data-g="">Laporan saya</button><button class="${guruTab ? "aktif" : ""}" data-g="1">Laporan guru</button></div>` : ""}
      ${!guruTab && tunggu.length ? `<div class="rp-minggu"><h3>Menunggu laporan <span class="kecil">${tunggu.length} kelas</span></h3></div>
        <ul class="rp-senarai">${tunggu.map((x, i) => `<li class="rp-baris lk-tunggu" data-isi="${i}"><div><b>${new Date(x.tarikh + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })}</b><span class="kecil">${masa(x.masa_mula)}</span></div>
          <div class="rp-tajuk"><b>${esc(x.kelas)}</b><span class="kecil">${esc(x.tajuk || K.NAMA)}</span></div><span class="baris"><button type="button" class="btn kecil">Isi laporan</button>${x.id ? `<button type="button" class="btn kecil garis" data-tidak="${i}">Tidak dilaksanakan</button>` : ""}</span></li>`).join("")}</ul>` : ""}
      ${kump.size ? [...kump].map(([m, rs]) => `<div class="rp-minggu"><h3>Minggu ${m || "-"} <span class="kecil">${rs.length} laporan</span></h3>
          <div class="baris"><button class="btn kecil garis" data-cetak="${rs.map((x) => x.id).join(",")}">🖨️ Cetak minggu ini</button></div></div>
        <ul class="rp-senarai">${rs.map((x) => `<li class="rp-baris" data-buka="${x.id}"><div><b>${new Date(x.tarikh + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })}</b><span class="kecil">${masa(x.masa_mula)}</span></div>
          <div class="rp-tajuk"><b>${esc(x.tajuk || "Tiada tajuk")}</b><span class="kecil">${esc(x.kelas)}${guruTab ? ` · ${esc(nama.get(x.user_id)?.nama || "")}` : ""} · ${x.gambar.length} gambar</span></div>
          <span class="rp-tindak kecil">${guruTab ? "Cetak" : "Buka"} →</span></li>`).join("")}</ul>`).join("")
        : !guruTab && tunggu.length ? "" : `<div class="kad"><div class="rp-kosong">${guruTab ? "Belum ada laporan daripada guru." : "Belum ada laporan. Laporan muncul di sini apabila kelas karakter dalam RPH atau jadual anda bermula."}</div></div>`}`;
    const pilih = (ids) => cetakLaporan(data.filter((x) => ids.includes(x.id)).sort((a, b) => (a.tarikh < b.tarikh ? -1 : 1)).map((r) => ({ r, guru: nama.get(r.user_id) })));
    $$("#app [data-isi]").forEach((d) => (d.onclick = (e) => {
      const x = tunggu[+d.dataset.isi], b = e.target.closest("[data-tidak]");
      if (!b) return (location.hash = `#karakter?${new URLSearchParams({ baru: 1, t: x.tarikh, k: x.kelas })}`);
      const sebab = prompt("Sebab tidak dilaksanakan (cth. mesyuarat, program sekolah):", "");
      if (sebab === null) return;
      cuba(async () => { semak(await sb.from("rph").update({ tidak_dilaksanakan: true, sebab_tidak: sebab.trim() }).eq("id", x.id).select("id").single()); toast("Ditanda tidak dilaksanakan"); await LALUAN.karakter(); binaNav(); }, b);
    }));
    $$("#app [data-g]").forEach((b) => (b.onclick = () => (location.hash = "#karakter" + (b.dataset.g ? "?g=1" : ""))));
    $$("#app [data-cetak]").forEach((b) => (b.onclick = () => cuba(() => pilih(b.dataset.cetak.split(",")), b)));
    $$("#app [data-buka]").forEach((d) => (d.onclick = () => (guruTab ? cuba(() => pilih([d.dataset.buka])) : (location.hash = `#karakter?id=${d.dataset.buka}`))));
  }

  /* ---------- Borang ---------- */
  async function borang(p) {
    let r;
    if (p.id) {
      r = semak(await sb.from("laporan_karakter").select("*").eq("id", p.id).eq("user_id", S.user.id).maybeSingle());
      if (!r) { toast("Laporan tidak dijumpai", true); location.hash = "#karakter"; return; }
    } else {
      const tarikh = p.t || iso(new Date()), hari = new Date(tarikh + "T00:00:00").getDay();
      const slot = p.ganti === "1" ? null : slotPpk().find((j) => j.hari === hari && (!p.k || j.kelas === p.k)) || slotPpk().find((j) => !p.k || j.kelas === p.k);
      r = { tarikh, kelas: p.k || slot?.kelas || "", masa_mula: slot?.masa_mula || null, masa_tamat: slot?.masa_tamat || null, kelas_ganti: p.ganti === "1", elemen: [], kod: "", tajuk: "", konteks: "", amalan: "", bilangan_murid: null, hadir: null, catatan: "", gambar: [] };
    }
    let rpt = r.kelas ? await rancangan(r.tarikh, r.kelas) : null;
    if (!r.id && rpt) Object.assign(r, { elemen: rpt.elemen, kod: rpt.kod, tajuk: rpt.tajuk, konteks: rpt.konteks, amalan: rpt.amalan });
    if (!r.id && rpt?.rph) Object.assign(r, { masa_mula: rpt.rph.masa_mula || r.masa_mula, masa_tamat: rpt.rph.masa_tamat || r.masa_tamat, bilangan_murid: rpt.rph.bilangan_murid });
    const lamaUrl = await urlGambar(r.gambar).catch(() => []);
    // Slot gambar: {laluan,url} sedia ada, atau {blob,url} baharu
    const foto = [0, 1].map((i) => (r.gambar[i] ? { laluan: r.gambar[i], url: lamaUrl[i] || "" } : null));
    const pilih = new Set(SEMUA_AYAT.filter((a) => (r.catatan || "").includes(a)));
    let auto = !r.catatan; // catatan disusun sendiri selagi guru belum menaipnya

    app().innerHTML = `<div class="baris ruang"><div><h1>${r.id ? "Laporan Karakter" : "Laporan karakter baharu"}</h1><p class="kecil">Isi selepas sesi selesai. Pratonton menunjukkan cetakan sebenar.</p></div>
        <div class="baris"><a class="btn garis" href="#karakter">← Senarai</a></div></div>
      <div class="lk-susun"><form id="fLk" class="lk-borang" autocomplete="off">
        <div class="kad"><h2>Maklumat sesi</h2>
          <div class="lk-g"><div><label for="lkT">Tarikh</label><input id="lkT" name="tarikh" type="date" required value="${esc(r.tarikh)}"></div>
            <div><label for="lkK">${menengah() ? "Tingkatan" : "Kelas"}</label><input id="lkK" name="kelas" required maxlength="60" list="lkKelas" value="${esc(r.kelas)}"><datalist id="lkKelas">${semuaKelas().map((k) => `<option value="${esc(k)}">`).join("")}</datalist></div>
            <div><label for="lkM">Masa mula</label><input id="lkM" name="masa_mula" type="time" value="${masa(r.masa_mula)}"></div>
            <div><label for="lkH">Masa tamat</label><input id="lkH" name="masa_tamat" type="time" value="${masa(r.masa_tamat)}"></div></div>
          <label class="lk-ganti"><input type="checkbox" name="kelas_ganti" ${r.kelas_ganti ? "checked" : ""}> Dilaksanakan semasa kelas ganti</label></div>
        <div class="kad"><h2>Aktiviti</h2><div id="lkRpt"></div>
          <label>Elemen teras karakter</label><div class="lk-tanda">${K.ELEMEN.map((e) => `<label><input type="checkbox" name="elemen" value="${e}" ${r.elemen.includes(e) ? "checked" : ""}> ${e}</label>`).join("")}</div>
          <div class="lk-g"><div><label for="lkKod">Kod amalan</label><input id="lkKod" name="kod" maxlength="30" value="${esc(r.kod)}"></div><div><label for="lkKon">Situasi / konteks</label><input id="lkKon" name="konteks" maxlength="120" value="${esc(r.konteks)}"></div></div>
          <label for="lkTj">Tajuk aktiviti</label><input id="lkTj" name="tajuk" maxlength="200" value="${esc(r.tajuk)}">
          <label for="lkAm">Amalan</label><textarea id="lkAm" name="amalan" rows="2" maxlength="400">${esc(r.amalan)}</textarea></div>
        <div class="kad"><h2>Kehadiran dan catatan</h2>
          <div class="lk-g"><div><label for="lkB">Bilangan murid</label><input id="lkB" name="bilangan_murid" type="number" inputmode="numeric" min="0" max="200" value="${r.bilangan_murid ?? ""}"></div>
            <div><label for="lkHd">Hadir</label><input id="lkHd" name="hadir" type="number" inputmode="numeric" min="0" max="200" value="${r.hadir ?? ""}"></div></div>
          <p class="kecil">Tekan perkara yang berlaku dalam sesi. Ayat disusun sendiri dan boleh diubah.</p>
          ${AYAT.map(([t, x]) => `<div class="lk-kump">${t}</div><div class="chip-grup">${x.map(([l, a]) => `<button type="button" class="chip ${pilih.has(a) ? "pilih" : ""}" aria-pressed="${pilih.has(a)}" data-ayat="${SEMUA_AYAT.indexOf(a)}">${l}</button>`).join("")}</div>`).join("")}
          <label for="lkC" style="margin-top:14px">Catatan aktiviti</label><textarea id="lkC" name="catatan" rows="8" maxlength="1400">${esc(r.catatan)}</textarea></div>
        <div class="kad"><h2>Gambar pelaksanaan</h2><p class="kecil">Sehingga 2 gambar. Gambar dikecilkan sendiri dan hanya boleh dilihat oleh anda, penyemak dan admin sekolah.</p><div class="lk-gambar" id="lkG"></div></div>
        <div class="melekat"><div class="baris"><button class="btn">Simpan</button><button type="button" class="btn garis" id="lkCetak">🖨️ Simpan &amp; cetak</button>${r.id ? `<button type="button" class="btn merah" id="lkPadam">Padam</button>` : ""}</div></div>
      </form><aside class="lk-pra no-print"><div class="kad"><h2>Pratonton</h2><div class="lk-bekas"><div class="lk-kertas"></div></div></div></aside></div>`;

    const f = $("#fLk"), v = (k) => f.elements[k].value.trim(), no = (k) => (v(k) === "" ? null : Math.max(0, Math.round(+v(k))));
    const baca = () => ({ tarikh: v("tarikh"), minggu: v("tarikh") ? mingguKe(v("tarikh")) : null, kelas: v("kelas"), masa_mula: v("masa_mula") || null, masa_tamat: v("masa_tamat") || null, peringkat: menengah() ? "menengah" : "rendah",
      kelas_ganti: f.elements.kelas_ganti.checked, elemen: [...f.querySelectorAll("[name=elemen]:checked")].map((x) => x.value), kod: v("kod"), tajuk: v("tajuk"), konteks: v("konteks"), amalan: v("amalan"), bilangan_murid: no("bilangan_murid"), hadir: no("hadir"), catatan: v("catatan").slice(0, 1600) });
    const bekas = $(".lk-bekas"), kt = $(".lk-kertas");
    const skala = () => { const s = bekas.clientWidth / 755; kt.style.transform = `scale(${s})`; bekas.style.height = kt.offsetHeight * s + "px"; };
    const pratonton = () => { kt.innerHTML = kertas(baca(), foto.filter(Boolean).map((x) => x.url), S.profil); skala(); };
    new ResizeObserver(() => kt.isConnected && skala()).observe(bekas);
    const susun = () => { if (auto) f.elements.catatan.value = [ayatHadir(baca()), ...SEMUA_AYAT.filter((a) => pilih.has(a))].filter(Boolean).join(" "); };
    // Selepas guru menaip sendiri: tukar hanya ayat kehadiran / ayat yang ditekan, jangan sentuh ayat guru
    let hadirLama = ayatHadir(baca());
    const kemasHadir = () => {
      const baharu = ayatHadir(baca()), c = f.elements.catatan;
      if (!auto && hadirLama !== baharu) c.value = (hadirLama && c.value.includes(hadirLama) ? c.value.replace(hadirLama, () => baharu) : `${baharu} ${c.value}`).replace(/ {2,}/g, " ").trim();
      hadirLama = baharu; susun();
    };
    $$("#fLk [data-ayat]").forEach((b) => (b.onclick = () => {
      const a = SEMUA_AYAT[+b.dataset.ayat], ada = !pilih.has(a), c = f.elements.catatan;
      pilih[ada ? "add" : "delete"](a); b.classList.toggle("pilih", ada); b.setAttribute("aria-pressed", ada);
      if (auto) susun(); else c.value = (ada ? (c.value.includes(a) ? c.value : `${c.value.trim()} ${a}`) : c.value.replace(a, "")).replace(/ {2,}/g, " ").trim();
      pratonton();
    }));

    function kadRpt() {
      $("#lkRpt").innerHTML = rpt?.rph ? `<p class="kecil">Diisi daripada <a href="#rph?id=${rpt.rph.id}">RPH anda</a>. Ubah jika pelaksanaan berbeza daripada rancangan.</p>` : rpt ? `<label for="lkS">Sesi daripada RPT</label><select id="lkS">${Array.from({ length: rpt.jumlah }, (_, i) => `<option value="${i}" ${i === rpt.sesi ? "selected" : ""}>Sesi ${i + 1}</option>`).join("")}</select>` : `<p class="kecil">Tiada RPT karakter untuk kelas dan minggu ini. Isi sendiri di bawah.</p>`;
      if ($("#lkS")) $("#lkS").onchange = (e) => ambil(+e.target.value);
    }
    async function ambil(sesi) {
      const t = v("tarikh"), k = v("kelas"), d = t && k ? await (sesi == null ? rancangan(t, k) : daripadaRpt(t, k, sesi).catch(() => null)) : null;
      if (!f.isConnected || t !== v("tarikh") || k !== v("kelas")) return;
      rpt = d; kadRpt();
      if (d) { ["kod", "tajuk", "konteks", "amalan"].forEach((x) => (f.elements[x].value = d[x])); f.querySelectorAll("[name=elemen]").forEach((x) => (x.checked = d.elemen.includes(x.value))); }
      pratonton();
    }
    f.elements.tarikh.onchange = f.elements.kelas.onchange = () => {
      const h = v("tarikh") ? new Date(v("tarikh") + "T00:00:00").getDay() : -1, j = slotPpk().find((x) => x.hari === h && x.kelas === v("kelas"));
      if (j) { f.elements.masa_mula.value = masa(j.masa_mula); f.elements.masa_tamat.value = masa(j.masa_tamat); }
      ambil();
    };
    f.elements.masa_mula.onchange = () => { if (v("masa_mula")) f.elements.masa_tamat.value = tambah15(v("masa_mula")); pratonton(); };
    f.elements.catatan.oninput = () => (auto = !v("catatan"));
    ["bilangan_murid", "hadir"].forEach((k) => (f.elements[k].oninput = kemasHadir));
    f.elements.kelas_ganti.onchange = () => { kemasHadir(); pratonton(); };
    f.addEventListener("input", pratonton);

    function lukisFoto() {
      $("#lkG").innerHTML = [0, 1].map((i) => `<div class="lk-slot ${foto[i] ? "ada" : ""}">${foto[i] ? `<img src="${esc(foto[i].url)}" alt="Gambar ${i + 1}"><button type="button" class="lk-buang" data-b="${i}">Buang</button>` : `<span>+ Gambar ${i + 1}</span><input type="file" accept="image/*" data-f="${i}" aria-label="Pilih gambar ${i + 1}">`}</div>`).join("");
      $$("#lkG [data-b]").forEach((b) => (b.onclick = () => { foto[+b.dataset.b] = null; lukisFoto(); pratonton(); }));
      $$("#lkG [data-f]").forEach((x) => (x.onchange = () => cuba(async () => {
        const fail = [...x.files]; if (!fail.length) return;
        const blob = await kecilkan(fail[0]); foto[+x.dataset.f] = { blob, url: URL.createObjectURL(blob) }; lukisFoto(); pratonton();
      })));
    }

    async function simpan() {
      const d = baca();
      if (!d.tarikh || !d.kelas) throw new Error("Isi tarikh dan kelas dahulu.");
      if (mulaPada(d.tarikh, d.masa_mula) > new Date()) throw new Error("Kelas ini belum bermula. Laporan diisi semasa atau selepas kelas.");
      if (d.hadir != null && d.bilangan_murid != null && d.hadir > d.bilangan_murid) throw new Error("Bilangan hadir melebihi bilangan murid.");
      const q = r.id ? sb.from("laporan_karakter").update(d).eq("id", r.id) : sb.from("laporan_karakter").insert({ ...d, user_id: S.user.id });
      const res = await q.select().single();
      if (res.error?.code === "23505") throw new Error(`Laporan ${d.kelas} pada tarikh ini sudah ada. Buka laporan itu dari senarai.`);
      const lama = r.gambar; r = { ...semak(res), gambar: lama };
      for (const x of foto) if (x?.blob && !x.laluan) {
        const laluan = `${S.user.id}/${r.id}/${crypto.randomUUID()}.jpg`;
        semak(await sb.storage.from(BALDI).upload(laluan, x.blob, { contentType: "image/jpeg" })); x.laluan = laluan;
      }
      const baharu = foto.filter(Boolean).map((x) => x.laluan), buang = lama.filter((x) => !baharu.includes(x));
      if (baharu.join() !== lama.join()) { semak(await sb.from("laporan_karakter").update({ gambar: baharu }).eq("id", r.id).select("id").single()); r.gambar = baharu; }
      if (buang.length) sb.storage.from(BALDI).remove(buang).then((x) => x?.error && console.error(x.error));
      toast("Laporan disimpan"); muatMenunggu(true).then(() => binaNav()).catch(() => {});
      // Kekal di borang; muat semula dan butang kembali membuka laporan yang sama
      if (!p.id) { history.replaceState(null, "", `#karakter?id=${r.id}`); p.id = r.id; }
    }
    f.onsubmit = (e) => { e.preventDefault(); cuba(simpan, f.querySelector(".melekat .btn")); };
    $("#lkCetak").onclick = (e) => { if (f.reportValidity()) cuba(async () => { await simpan(); await cetakLaporan([{ r, guru: S.profil, gambar: foto.filter(Boolean).map((x) => x.url) }]); }, e.currentTarget); };
    if ($("#lkPadam")) $("#lkPadam").onclick = (e) => {
      if (!confirm("Padam laporan ini berserta gambarnya? Tindakan ini tidak boleh dibatalkan.")) return;
      cuba(async () => {
        if (r.gambar.length) semak(await sb.storage.from(BALDI).remove(r.gambar));
        semak(await sb.from("laporan_karakter").delete().eq("id", r.id)); simpananRph.pada = 0; toast("Laporan dipadam"); location.hash = "#karakter";
      }, e.currentTarget);
    };
    kadRpt(); lukisFoto(); susun(); pratonton();
    // Bilangan murid kelas ini daripada laporan terakhir
    if (!r.id && r.kelas) sb.from("laporan_karakter").select("bilangan_murid").eq("user_id", S.user.id).eq("kelas", r.kelas).not("bilangan_murid", "is", null).order("tarikh", { ascending: false }).limit(1)
      .then(({ data }) => { if (data?.[0]?.bilangan_murid != null && f.isConnected && !v("bilangan_murid")) { f.elements.bilangan_murid.value = data[0].bilangan_murid; kemasHadir(); pratonton(); } });
  }

  LALUAN.karakter = async () => { const p = param(); return p.id || p.baru ? borang(p) : senarai(p); };

  const asalNav = binaNav;
  binaNav = function (...a) {
    const h = asalNav.apply(this, a), aktif = location.hash.slice(1).split("?")[0] === "karakter";
    const selepas = $('#sisi a.sisi-item[href="#arkib"]') || $('#sisi a.sisi-item[href="#minggu"]');
    if (selepas && !$('#sisi a[href="#karakter"]')) selepas.insertAdjacentHTML("afterend", `<a href="#karakter" class="sisi-item ${aktif ? "aktif" : ""}" title="Laporan Karakter">${IKON_LK}<span>Laporan Karakter</span></a>`);
    const n = menunggu().length, item = $('#sisi a[href="#karakter"]');
    item?.querySelector(".sisi-bil")?.remove(); if (n) item?.insertAdjacentHTML("beforeend", `<b class="sisi-bil">${n}</b>`);
    return h;
  };

})();
