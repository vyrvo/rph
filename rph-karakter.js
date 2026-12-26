/* Vyrvo RPH — Templat RPH khas Program Pembentukan Karakter (KP2027, Tahun 1 & Tingkatan 1)
 * - Sesi 15 minit: Pengenalan (3 minit) → Aktiviti amali (9 minit) → Refleksi dan rumusan (3 minit).
 * - Editor RPH: isi automatik daripada RPT templat (amalan minggu itu + aktiviti sesi hari itu), atau tekan "Isi daripada RPT".
 * - Halaman minggu: draf RPH subjek ini yang masih kosong (cth. hasil "Jana RPH minggu ini") diisi secara automatik.
 * - Cetakan / PDF: borang "Perancangan Aktiviti Program Pembentukan Karakter (15 Minit)".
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

  // Kedudukan sesi (0, 1, 2 …) bagi tarikh ini dalam minggu, ikut slot jadual kelas & subjek ini (hari cuti tidak dikira)
  function indeksSesi(r) {
    const m = r.minggu ?? mingguKe(r.tarikh);
    const hari = [...new Set(S.jadual.filter((j) => j.kelas === r.kelas && (j.subjek_id === r.subjek_id || PPK.test(j.subjek_nama || ""))).map((j) => j.hari))]
      .sort((a, b) => ((a - hariSekolah()[0] + 7) % 7) - ((b - hariSekolah()[0] + 7) % 7))
      .map((h) => tarikhHari(m, h)).filter((t) => !cutiPada(t));
    const i = hari.indexOf(r.tarikh);
    return i < 0 ? 0 : i;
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

  window.KARAKTER = { NAMA, ELEMEN, PPK, ialah, rptTemplat, isiDaripadaRpt, isiBorang, halaman }; // digunakan oleh laporan-karakter.js & rencana-karakter.js

  /* ---------- Cetakan: borang 15 minit ---------- */
  const bahagianCatatan = (r) => {
    const c = r.aktiviti?.[0]?.catatan || "";
    return { konteks: /Konteks:\s*([^|]*)/.exec(c)?.[1]?.trim() || "", rujukan: /Rujukan:\s*([^|]*)/.exec(c)?.[1]?.trim() || "" };
  };
  function halaman(r) {
    const sek = S.sekolah, guru = S.profil, { konteks, rujukan } = bahagianCatatan(r);
    const elemen = ELEMEN.map((e) => `${(r.tema || "").toLowerCase().split(/\s*,\s*/).includes(e.toLowerCase()) ? "☑" : "☐"} ${e}`).join("&nbsp;&nbsp; ");
    const aktiviti = (r.aktiviti || []).map((a) => nl(a.isi)).join("<br>") || "-";
    const catatan = r.tidak_dilaksanakan ? `<b>Aktiviti tidak dilaksanakan:</b> ${esc(r.sebab_tidak || "")}` :
      `${r.murid_capai != null ? `${r.murid_capai}/${r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))} murid melaksanakan amalan. ` : ""}${nl(r.refleksi || "")}${r.tindakan_susulan ? `<br><b>Tindakan susulan:</b> ${nl(r.tindakan_susulan)}` : ""}`;
    const peruntukan = ialahMenengah(r)
      ? "15 minit satu sesi pada waktu pertama, setiap hari kecuali hari perhimpunan rasmi sekolah (4 hari seminggu, 2 waktu) — SPI KPM Bil. 7 Tahun 2026, Lampiran 5 dan Lampiran 18."
      : "15 minit satu sesi, 5 hari seminggu (2.5 waktu), dilaksanakan sebelum waktu rehat — SPI KPM Bil. 7 Tahun 2026, Lampiran 1 dan Lampiran 18.";
    return `<div class="halaman rph-cetak rph-ppk">
    <div class="kepala">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div>
      <h2>PERANCANGAN AKTIVITI PROGRAM PEMBENTUKAN KARAKTER (15 MINIT)</h2>
      <div>${esc(sek?.nama || guru.tetapan?.nama_sekolah || "")}</div></div></div>
    <table>
      <tr><th>Tarikh / Hari</th><td>${tarikhBM(r.tarikh)}</td><th style="width:14%">Masa</th><td>${masa(r.masa_mula)} – ${masa(r.masa_tamat)}</td></tr>
      <tr><th>${ialahMenengah(r) ? "Tingkatan" : "Tahun"} / Kelas</th><td>${esc(r.kelas)}</td><th>Minggu</th><td>${r.minggu ?? mingguKe(r.tarikh) ?? "-"}</td></tr>
      <tr><th>Elemen Teras Karakter</th><td colspan="3">${elemen}</td></tr>
      <tr><th>Nilai</th><td colspan="3">${esc((r.sk_teks || "-").replace(/^[A-Z]\d+E\d+N\d+\s+/, ""))}</td></tr>
      <tr><th>Senarai Amalan</th><td colspan="3">${esc((r.sp_teks || "-").replace(/^(\S+)\s+/, "($1) "))}</td></tr>
      <tr><th>Tajuk Aktiviti</th><td colspan="3">${esc(r.tajuk || "-")}</td></tr>
      <tr><th>Konteks</th><td colspan="3">${esc(konteks || "-")}</td></tr>
    </table>
    <table>
      <tr><th style="width:13%;text-align:center">Masa</th><th style="width:22%">Langkah</th><th style="width:auto">Aktiviti</th></tr>
      <tr><td style="text-align:center">3 minit</td><td>Pengenalan</td><td>${nl(r.set_induksi || "-")}</td></tr>
      <tr><td style="text-align:center">9 minit</td><td>Aktiviti amali (hands-on)</td><td>${aktiviti}</td></tr>
      <tr><td style="text-align:center">3 minit</td><td>Refleksi dan rumusan</td><td>${nl(r.penutup || "-")}</td></tr>
    </table>
    <table>
      <tr><th>Bahan</th><td>${senaraiCetak(r.bbm)}</td></tr>
      <tr><th>Rujukan modul</th><td>${esc(rujukan || "-")}</td></tr>
      ${catatan ? `<tr><th>Catatan Aktiviti</th><td>${catatan}</td></tr>` : ""}
      ${r.ulasan_penyemak ? `<tr><th>Ulasan penyemak</th><td>${nl(r.ulasan_penyemak)}</td></tr>` : ""}
    </table>
    <p class="ppk-nota">Aktiviti dirancang dan dijalankan secara praktikal (hands-on). Peruntukan: ${peruntukan}</p>
    <div class="tandatangan"><div>Disediakan oleh:<br><br>……………………………<br>${esc(guru.nama || "")}<br>${esc(guru.jawatan || "")}</div>
      <div>Disemak oleh:<br>${r.status === "disahkan" ? `<b>✔ DISAHKAN ${r.disemak_pada ? new Date(r.disemak_pada).toLocaleDateString("ms-MY") : ""}</b><br>` : "<br>"}……………………………<br>${esc(sek?.nama_gb || "Guru Besar / Pengetua / PK")}</div></div>
    <div class="kaki">Dijana oleh Vyrvo RPH</div>
  </div>`;
  }
  const gaya = document.createElement("style");
  gaya.textContent = `.rph-ppk th{width:22%}.rph-ppk .ppk-nota{font-size:8.5pt;font-style:italic;margin:4px 0 0}
.ppk-kad{border:1px solid rgba(109,74,255,.25);background:rgba(109,74,255,.04)}.ppk-kad select{width:auto;margin:0}`;
  document.head.append(gaya);

  // Ganti halaman RPH subjek ini selepas templat sekolah membina cetakan (susunan halaman = susunan senarai)
  const cetakAsal = cetak;
  cetak = function (senarai, ...lain) {
    const hasil = cetakAsal.call(this, senarai, ...lain);
    if (senarai?.some(ialah)) {
      const h = [...document.querySelectorAll("#cetak .halaman")];
      if (h.length === senarai.length) senarai.forEach((r, i) => { if (ialah(r)) h[i].outerHTML = halaman(r); });
    }
    return hasil;
  };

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
      <p class="kecil">Pengenalan (3 minit) → Aktiviti amali (9 minit) → Refleksi dan rumusan (3 minit). Dicetak dalam borang Perancangan Aktiviti 15 Minit.</p>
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
