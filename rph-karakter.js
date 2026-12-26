/* Vyrvo RPH — Templat RPH khas Program Pembentukan Karakter (KP2027, Tahun 1 & Tingkatan 1)
 * - Sesi 15 minit: Pengenalan (3 minit) → Aktiviti amali (9 minit) → Refleksi dan rumusan (3 minit).
 * - Editor RPH: isi automatik daripada RPT templat (amalan minggu itu + aktiviti sesi hari itu), atau tekan "Isi daripada RPT".
 * - Halaman minggu: draf RPH subjek ini yang masih kosong (cth. hasil "Jana RPH minggu ini") diisi secara automatik.
 * - Cetakan / PDF: satu dokumen A4, bahagian A Perancangan (RPH) dan bahagian B Pelaksanaan (laporan, kosong sehingga diisi).
 * Dimuatkan selepas templat.js, pdf-rph.js & rpt-templat.js.
 */
"use strict";
(() => {
  const NAMA = "Program Pembentukan Karakter";
  const PPK = /pembentukan karakter/i;
  const ELEMEN = ["Penyayang", "Berdaya Tahan", "Berupaya Memimpin", "Warganegara Aktif"];
  const ialah = (r) => PPK.test(r?.subjek_nama || "");
  const subjekUntuk = (r) => S.subjek.find((x) => x.id === r.subjek_id);
  const ialahMenengah = (r) => /^Tingkatan/.test(subjekUntuk(r)?.tahap || "");

  /* ---------- RPT templat ---------- */
  const cache = {};
  async function rptTemplat(tahap) {
    if (!tahap) return null;
    if (!(tahap in cache)) {
      const { data } = await sb.from("rpt_templat").select("lajur,baris").eq("sesi", TAHUN).eq("subjek_nama", NAMA).eq("tahap", tahap).maybeSingle();
      cache[tahap] = data || null;
    }
    return cache[tahap];
  }

  // Sesi ikut hari persekolahan: hari pertama = Sesi 1 … hari kelima = Sesi 5 (Kumpulan B: Isnin–Jumaat, A: Ahad–Khamis),
  // supaya guru berlainan yang mengajar kelas sama sepanjang minggu tidak mengulang sesi. Cuti tidak menganjakkan sesi.
  function indeksSesi(r) {
    const hs = hariSekolah(), hari = new Date(r.tarikh + "T00:00:00").getDay();
    if (ialahMenengah(r)) { // menengah: 4 sesi, tiada pada hari perhimpunan; ikut susunan slot jika guru mengajar beberapa hari
      const slot = [...new Set(S.jadual.filter((j) => j.kelas === r.kelas && PPK.test(j.subjek_nama || "")).map((j) => hs.indexOf(j.hari)))].filter((x) => x >= 0).sort((a, b) => a - b);
      if (slot.length > 1) return Math.max(0, slot.indexOf(hs.indexOf(hari)));
    }
    return Math.max(0, hs.indexOf(hari));
  }

  const KOSONG = { tajuk: "", konteks: "", pengenalan: "", aktiviti: "", rumusan: "" };
  function pecahSesi(s) {
    const m = /^Sesi \d+ \(([^)]*)\):\s*([\s\S]*?)Pengenalan \(3 min\):\s*([\s\S]*?)\s*Aktiviti \(9 min\):\s*([\s\S]*?)\s*Rumusan \(3 min\):\s*([\s\S]*)$/.exec(s.trim());
    if (m) return { konteks: m[1], tajuk: m[2].trim().replace(/\.$/, ""), pengenalan: m[3], aktiviti: m[4], rumusan: m[5] };
    const k = /^Sesi \d+ \(([^)]*)\):\s*([\s\S]*)$/.exec(s.trim());
    return { ...KOSONG, konteks: k?.[1] || "", aktiviti: k?.[2] || s };
  }
  function pecahUtama(s) {
    const ambil = (re) => (re.exec(s) || [])[1]?.trim() || "";
    return { ...KOSONG, pengenalan: ambil(/Pengenalan \(3 minit\):\s*(.*)/), aktiviti: ambil(/Aktiviti amali[^:]*\(9 minit\):\s*(.*)/), rumusan: ambil(/Refleksi dan rumusan \(3 minit\):\s*(.*)/) };
  }

  // Data RPH bagi satu tarikh: { sesi, jumlahSesi, isi:{...medan rph} } atau null
  async function isiDaripadaRpt(r, sesiPilih) {
    const t = await rptTemplat(subjekUntuk(r)?.tahap);
    if (!t) return null;
    const m = r.minggu ?? mingguKe(r.tarikh);
    const b = t.baris.find((x) => x.m === m || (x.ms || []).includes(m));
    if (!b) return null;
    const [elemen, tajuk, nilai, amalan, konteks, utama, harian, bahanRujukan] = b.c;
    const senaraiSesi = (harian || "").split(/\n\n(?=Sesi \d+ \()/).filter(Boolean);
    const i = Math.min(sesiPilih ?? indeksSesi(r), Math.max(senaraiSesi.length - 1, 0));
    let s = senaraiSesi.length ? pecahSesi(senaraiSesi[i]) : pecahUtama(utama || "");
    if (!s.pengenalan && !s.rumusan && utama && senaraiSesi.length <= 1) s = { ...pecahUtama(utama), konteks: s.konteks || konteks };
    const amalanTeks = (amalan || "").replace(/^\S+\s+/, "").replace(/\.$/, "");
    const nilaiTeks = (nilai || "").replace(/^\S+\s+/, "");
    const bahan = /Bahan:\s*(.*)/.exec(bahanRujukan || "")?.[1]?.trim() || "";
    const rujukan = /Rujukan:\s*(.*)/.exec(bahanRujukan || "")?.[1]?.trim() || "";
    const catatan = [`Konteks: ${s.konteks || konteks || "-"}`, rujukan && `Rujukan: ${rujukan}`].filter(Boolean).join(" | ");
    return {
      sesi: i, jumlahSesi: senaraiSesi.length || 1,
      isi: {
        tema: elemen || "", tajuk: s.tajuk || tajuk || "", sk_teks: nilai || "", sp_teks: amalan || "",
        objektif: amalanTeks ? `Pada akhir sesi, murid dapat ${amalanTeks.charAt(0).toLowerCase() + amalanTeks.slice(1)}.` : "",
        kriteria_kejayaan: "Murid melibatkan diri secara aktif dalam aktiviti amali dan menyatakan satu tindakan untuk mengamalkan nilai ini.",
        set_induksi: s.pengenalan, penutup: s.rumusan,
        aktiviti: [{ langkah: "Aktiviti amali (9 minit)", isi: s.aktiviti, catatan }],
        bbm: bahan ? [bahan] : [], nilai: nilaiTeks ? [nilaiTeks] : [], pentaksiran: ["Pemerhatian"],
      },
    };
  }

  /* ---------- Cetakan: borang 15 minit ---------- */
  const bahagianCatatan = (r) => {
    const c = r.aktiviti?.[0]?.catatan || "";
    return { konteks: /Konteks:\s*([^|]*)/.exec(c)?.[1]?.trim() || "", rujukan: /Rujukan:\s*([^|]*)/.exec(c)?.[1]?.trim() || "" };
  };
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

  /* Satu dokumen, dua bahagian: A. Perancangan (RPH) dan B. Pelaksanaan (laporan). B dicetak kosong sehingga laporan diisi.
   * r = baris rph (null bagi kelas ganti tanpa RPH), lap = baris laporan_karakter (null jika belum ada), gambar = URL gambar. */
  function dokumen(r, lap, gambar = [], guru = S.profil) {
    const sek = S.sekolah, men = r ? ialahMenengah(r) || (!subjekUntuk(r) && sek?.peringkat === "menengah") : lap?.peringkat === "menengah";
    const adaRph = !!r;
    r = r || { tarikh: lap.tarikh, minggu: lap.minggu, masa_mula: lap.masa_mula, masa_tamat: lap.masa_tamat, kelas: lap.kelas, tema: (lap.elemen || []).join(", "), tajuk: lap.tajuk,
      sp_teks: [lap.kod, lap.amalan].filter(Boolean).join(" "), aktiviti: [{ catatan: `Konteks: ${lap.konteks || ""}` }] };
    const { konteks, rujukan } = bahagianCatatan(r), tema = (r.tema || "").toLowerCase().split(/\s*,\s*/), minggu = r.minggu ?? (r.tarikh ? mingguKe(r.tarikh) : null);
    const sp = (r.sp_teks || "").trim(), kod = /^[A-Z]\d+E\d+N\d+(?:\.\d+)?/.exec(sp)?.[0] || "", amalan = sp.slice(kod.length).trim().replace(/\.$/, "");
    const tajuk = [kod, r.tajuk].filter(Boolean).map(esc).join(" | "), situasi = `${konteks && konteks !== "-" ? `Situasi (${esc(konteks)})` : ""}${amalan ? `${konteks && konteks !== "-" ? ": " : ""}${esc(amalan)}.` : ""}`;
    const isiAkt = (r.aktiviti || []).map((a) => (a.isi || "").trim()).filter(Boolean).map(nl).join("<br>");
    const catatanLama = [r.refleksi, r.tindakan_susulan && `Tindakan susulan: ${r.tindakan_susulan}`].filter(Boolean).join("\n");
    const garis = `<div class="dk-garis">${"<i></i>".repeat(5)}</div>`;
    const laporan = r.tidak_dilaksanakan && !lap ? `<tr><th>CATATAN AKTIVITI</th><td><b>Aktiviti tidak dilaksanakan.</b> ${esc(r.sebab_tidak || "")}</td></tr>`
      : `<tr><th>CATATAN AKTIVITI</th><td>${lap?.id || lap?.catatan ? `<p>${nl(lap.catatan || "-")}</p>` : catatanLama ? `<p>${nl(catatanLama)}</p>` : `Bilangan murid: ……………&emsp;Hadir: ……………&emsp;Tidak hadir: ……………${garis}`}</td></tr>
        <tr><th>GAMBAR PELAKSANAAN</th><td>${gambar.length ? `<div class="dk-foto ${gambar.length === 1 ? "satu" : ""}">${gambar.map((u) => `<img src="${esc(u)}" alt="">`).join("")}</div>` : lap?.id ? "Tiada gambar" : `<div class="dk-foto"><span>Gambar 1</span><span>Gambar 2</span></div>`}</td></tr>`;
    const html = (saiz) => `<div class="halaman rph-cetak rph-ppk dk" style="font-size:${saiz}px">
      <div class="dk-kep">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="" crossorigin="anonymous">` : ""}<div><b>${esc(sek?.nama || guru?.tetapan?.nama_sekolah || "")}${sek?.kod_sekolah ? ` (${esc(sek.kod_sekolah)})` : ""}</b><span>Rekod Program Pembentukan Karakter</span></div></div>
      <div class="dk-tajuk">PERANCANGAN DAN PELAKSANAAN<br>PROGRAM PEMBENTUKAN KARAKTER (15 MINIT)<br>SEKOLAH ${men ? "MENENGAH" : "RENDAH"}</div>
      <table>
        <tr><th>TARIKH</th><td>${r.tarikh ? tarikhBM(r.tarikh) : "-"}${minggu ? ` · M${String(minggu).padStart(2, "0")}` : ""}</td></tr>
        <tr><th>MASA</th><td>${masaBM(r.masa_mula, r.masa_tamat)}</td></tr>
        <tr><th>${men ? "TINGKATAN" : "TAHUN / KELAS"}</th><td>${esc(r.kelas || "-")}</td></tr>
        <tr><th>ELEMEN TERAS KARAKTER</th><td><div class="dk-elemen">${ELEMEN.map((e) => `<span>${tema.includes(e.toLowerCase()) ? "☑" : "☐"} ${e}</span>`).join("")}</div></td></tr>
        <tr class="dk-bhg"><td colspan="2">A. PERANCANGAN</td></tr>
        <tr><th>AMALAN DAN TAJUK</th><td>${tajuk ? `<b>${tajuk}</b>` : ""}${tajuk && situasi ? " – " : ""}${situasi}${!tajuk && !situasi ? "-" : ""}</td></tr>
        ${adaRph ? `<tr><th>LANGKAH AKTIVITI</th><td><p><b>Pengenalan (3 minit):</b> ${nl(r.set_induksi || "-")}</p><p><b>Aktiviti amali (9 minit):</b> ${isiAkt || "-"}</p><p><b>Refleksi dan rumusan (3 minit):</b> ${nl(r.penutup || "-")}</p></td></tr>
        <tr><th>BAHAN DAN RUJUKAN</th><td>${esc((r.bbm || []).join(", ") || "-")}${rujukan ? `. Rujukan: ${esc(rujukan)}` : ""}</td></tr>` : ""}
        <tr class="dk-bhg"><td colspan="2">B. PELAKSANAAN (LAPORAN)</td></tr>
        ${laporan}
        ${r.ulasan_penyemak ? `<tr><th>ULASAN PENYEMAK</th><td>${nl(r.ulasan_penyemak)}</td></tr>` : ""}
      </table>
      <div class="dk-ttd"><div>Disediakan oleh:<i></i><b>${esc(guru?.nama || "")}</b><small>Guru ${lap?.kelas_ganti ? "Ganti " : ""}Program Pembentukan Karakter</small></div>
        <div>Disemak oleh:<i>${r.status === "disahkan" ? `✔ DISAHKAN ${r.disemak_pada ? new Date(r.disemak_pada).toLocaleDateString("ms-MY") : ""}` : ""}</i>${r.status === "disahkan" && sek?.nama_gb ? `<b>${esc(sek.nama_gb)}</b>` : "<small>Nama:</small>"}<small>Jawatan:</small></div></div>
    </div>`;
    return muatSehalaman(html);
  }
  // Kecilkan huruf sedikit demi sedikit supaya dokumen kekal satu muka surat A4 (semua ukuran .dk dalam em)
  let ukur = null;
  function muatSehalaman(html) {
    if (!ukur?.isConnected) { ukur = document.createElement("div"); ukur.className = "no-print"; ukur.setAttribute("aria-hidden", "true"); ukur.style.cssText = "position:absolute;left:-9999px;top:0;width:703px;visibility:hidden;contain:layout"; document.body.append(ukur); }
    let saiz = 13.2, h = html(saiz);
    ukur.innerHTML = h.replace(/ src="[^"]*"/g, "");
    while (ukur.firstElementChild.offsetHeight > 1012 && saiz > 9.6) { saiz = +(saiz - 0.3).toFixed(1); ukur.firstElementChild.style.fontSize = saiz + "px"; }
    ukur.innerHTML = "";
    return html(saiz);
  }

  /* Laporan & gambar dimuat dahulu supaya cetak() (segerak) boleh menyertakannya */
  const LAP = new Map(), FOTO = new Map();
  const kunciLap = (r) => `${r.user_id || S.user.id}|${r.tarikh}|${r.kelas}`;
  async function fotoData(laluan) {
    if (!FOTO.has(laluan)) {
      const b = semak(await sb.storage.from("laporan-gambar").download(laluan));
      FOTO.set(laluan, await new Promise((ok, gagal) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = gagal; f.readAsDataURL(b); }));
    }
    return FOTO.get(laluan);
  }
  async function sedia(senarai) {
    const ppk = senarai.filter(ialah); if (!ppk.length) return;
    const hasil = new Map();
    try {
      const d = semak(await sb.from("laporan_karakter").select("*").in("user_id", [...new Set(ppk.map((r) => r.user_id || S.user.id))]).in("tarikh", [...new Set(ppk.map((r) => r.tarikh))])) || [];
      await Promise.all(d.map(async (l) => hasil.set(kunciLap(l), { lap: l, gambar: (await Promise.all((l.gambar || []).map((x) => fotoData(x).catch(() => null)))).filter(Boolean) })));
    } catch (e) { console.error("Laporan karakter:", e); }
    ppk.forEach((r) => LAP.set(kunciLap(r), { ...(hasil.get(kunciLap(r)) || {}), pada: Date.now() }));
  }
  const halaman = (r) => { const x = LAP.get(kunciLap(r)); return dokumen(r, x?.lap || null, x?.gambar || []); };
  const gaya = document.createElement("style");
  gaya.textContent = `.dk{font-family:Arial,sans-serif;color:#111;line-height:1.42}
.dk .dk-kep{display:flex;align-items:center;gap:.9em;border-bottom:1.5px solid #333;padding-bottom:.6em}.dk .dk-kep img{height:3em;max-width:7em;object-fit:contain}
.dk .dk-kep b{display:block;font-size:1.12em;color:#111}.dk .dk-kep span{font-size:.86em;color:#555}
.dk .dk-tajuk{text-align:center;font-weight:700;font-size:1.22em;line-height:1.35;margin:.75em 0 .6em;color:#111}
.rph-cetak.dk table{margin:0;width:100%;border-collapse:collapse}
.rph-cetak.dk th,.rph-cetak.dk td{border:1px solid #888;padding:.42em .65em;font-size:1em;line-height:1.42;color:#111;text-align:left;vertical-align:top}
.rph-cetak.dk th{width:25%;background:#EAF1F1;font-size:.82em;letter-spacing:.04em;color:#444;padding:.6em .8em}
.rph-cetak.dk .dk-bhg td{background:#2F4A57;color:#fff;font-weight:700;font-size:.92em;letter-spacing:.05em;padding:.4em .7em}
.rph-cetak.dk th,.rph-cetak.dk .dk-bhg td{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dk td p{margin:0 0 .35em;text-align:justify}.dk td p:last-child{margin:0}
.dk .dk-elemen{display:grid;grid-template-columns:1fr 1fr;gap:.1em 1em}
.dk .dk-garis i{display:block;height:1.75em;border-bottom:1px dotted #999}
.dk .dk-foto{display:grid;grid-template-columns:1fr 1fr;gap:.8em}.dk .dk-foto :is(img,span){display:block;width:100%;height:12.4em;box-sizing:border-box;border-radius:.5em;border:1px solid #bbb;object-fit:cover}
.dk .dk-foto span{border-style:dashed;color:#999;text-align:center;line-height:12.2em;font-size:1em}.dk .dk-foto.satu{grid-template-columns:minmax(0,60%)}
.dk .dk-ttd{display:grid;grid-template-columns:1fr 1fr;gap:4em;margin-top:1em}.dk .dk-ttd i{display:block;height:2.9em;line-height:2.9em;border-bottom:1px solid #555;margin-bottom:.35em;font-style:normal;font-weight:700;color:#1B7A4B}
html body .dk .dk-ttd b{display:block;color:#111}html body .dk .dk-ttd small{display:block;font-size:.88em;color:#333}
.ppk-kad{border:1px solid rgba(109,74,255,.25);background:rgba(109,74,255,.04)}.ppk-kad select{width:auto;margin:0}`;
  document.head.append(gaya);

  // Ganti halaman RPH subjek ini selepas templat sekolah membina cetakan (susunan halaman = susunan senarai)
  const cetakAsal = cetak;
  cetak = function (senarai, ...lain) {
    if (!senarai?.some(ialah)) return cetakAsal.call(this, senarai, ...lain);
    // Ambil laporan terkini dahulu, kemudian cetak (pdf-rph.js memanggil sedia() sendiri sebelum ini)
    if (senarai.some((r) => ialah(r) && !(Date.now() - LAP.get(kunciLap(r))?.pada < 5000))) return void sedia(senarai).then(() => cetak.call(this, senarai, ...lain));
    const hasil = cetakAsal.call(this, senarai, ...lain);
    const h = [...document.querySelectorAll("#cetak .halaman")];
    if (h.length === senarai.length) senarai.forEach((r, i) => { if (ialah(r)) h[i].outerHTML = halaman(r); });
    return hasil;
  };

  window.KARAKTER = { NAMA, ELEMEN, PPK, ialah, rptTemplat, isiDaripadaRpt, isiBorang, halaman, dokumen, sedia, masaBM }; // digunakan oleh laporan-karakter.js & rencana-karakter.js

  /* ---------- Editor RPH ---------- */
  function isiBorang(f, isi) {
    ["tema", "tajuk", "sk_teks", "sp_teks", "objektif", "kriteria_kejayaan", "set_induksi", "penutup"].forEach((k) => { if (f[k]) f[k].value = isi[k] || ""; });
    $("#akt").innerHTML = isi.aktiviti.map(blokAktiviti).join("");
    ["bbm", "nilai", "pentaksiran"].forEach((k) => {
      $$(`[data-chips="${k}"] .chip.pilih`).forEach((c) => c.classList.remove("pilih"));
      setChips(k, isi[k]);
    });
  }
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    await asalRph(...a);
    const f = $("#fRph"); if (!f) return;
    const semasa = () => ({ tarikh: f.tarikh.value, minggu: mingguKe(f.tarikh.value), kelas: f.kelas.value.trim(), subjek_id: f.subjek_id.value || null,
      subjek_nama: S.subjek.find((x) => x.id === f.subjek_id.value)?.nama || "" });
    if (!ialah(semasa())) return;
    const kunci = f.tarikh.disabled;
    const d = await isiDaripadaRpt(semasa());
    const kad = document.createElement("div");
    kad.className = "kad ppk-kad";
    kad.innerHTML = `<h2>Program Pembentukan Karakter · sesi 15 minit</h2>
      <p class="kecil">Pengenalan (3 minit) → Aktiviti amali (9 minit) → Refleksi dan rumusan (3 minit). </p>
      ${d ? `<div class="baris"><select id="ppkSesi">${Array.from({ length: d.jumlahSesi }, (_, i) => `<option value="${i}" ${i === d.sesi ? "selected" : ""}>Sesi ${i + 1}</option>`).join("")}</select>
      ${kunci ? "" : `<button type="button" class="btn kecil" id="ppkIsi">Isi daripada RPT</button>`}</div>`
      : `<p class="kecil">RPT minggu ini tiada dalam templat. Isi sendiri atau guna AI.</p>`}`;
    f.querySelector(".kad")?.after(kad);
    if (!d || kunci) return;
    $("#ppkIsi").onclick = () => cuba(async () => {
      const ada = f.set_induksi.value.trim() || $$("[data-akt] [data-k=isi]").some((x) => x.value.trim());
      if (ada && !confirm("Ganti isi RPH ini dengan aktiviti daripada RPT?")) return;
      const x = await isiDaripadaRpt(semasa(), +$("#ppkSesi").value);
      if (x) { isiBorang(f, x.isi); toast(`Diisi daripada RPT: Sesi ${x.sesi + 1}`); }
    });
    const kosong = !f.set_induksi.value.trim() && !$$("[data-akt] [data-k=isi]").some((x) => x.value.trim());
    if (kosong) { isiBorang(f, d.isi); toast(`Diisi daripada RPT: Sesi ${d.sesi + 1}. Semak dan simpan.`); }
  };

  /* ---------- Halaman minggu: isi draf yang masih kosong ---------- */
  let sedangIsi = false;
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const hasil = await asalMinggu(...a);
    if (sedangIsi || !S.subjek.some((x) => PPK.test(x.nama))) return hasil;
    sedangIsi = true;
    try {
      const { data } = await sb.from("rph").select("id,tarikh,minggu,kelas,subjek_id,subjek_nama,aktiviti").eq("user_id", S.user.id).eq("status", "draf")
        .ilike("subjek_nama", "%pembentukan karakter%").is("set_induksi", null).gte("tarikh", `${TAHUN}-01-01`).limit(60);
      let n = 0;
      for (const r of data || []) {
        if ((r.aktiviti || []).some((x) => (x.isi || "").trim())) continue;
        const x = await isiDaripadaRpt(r);
        if (!x) continue;
        const { error } = await sb.from("rph").update(x.isi).eq("id", r.id);
        if (!error) n++;
      }
      if (n) { toast(`${n} RPH Program Pembentukan Karakter diisi daripada RPT`); await asalMinggu(...a); }
    } catch (e) { console.error("RPH karakter:", e); }
    finally { sedangIsi = false; }
    return hasil;
  };
})();
