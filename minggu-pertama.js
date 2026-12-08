/* Vyrvo RPH — Minggu Pertama Persekolahan (SPI KPM Bil. 5/2023)
 * - Hari-hari pertama sesi diisi program/aktiviti minggu pertama; PdP formal bermula selepas program selesai.
 * - Tahun 1: Program Transisi Tahun Satu 2.0 (tempoh berasingan, biasanya lebih panjang).
 * - Admin: Sekolah → Minggu pertama (bilangan hari semua kelas & Tahun 1). Lalai 5 & 10 hari persekolahan.
 * - Jana RPH minggu ini / RPH baharu pada hari program: diisi templat "RPH aktiviti minggu pertama" (tanpa SK/SP).
 * - Label minggu & nota di halaman Minggu. Digunakan juga oleh takwim.js (RPT) & level.js.
 * Dimuatkan selepas app.js & minggu.js.
 */
"use strict";
window.MINGGU_PERTAMA = (() => {
  const LALAI = { hari_semua: 5, hari_t1: 10 };
  const tetapan = () => ({ ...LALAI, ...(S.sekolah?.minggu_pertama || S.profil?.tetapan?.minggu_pertama || {}) });
  const tambahHari = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  const tahun1 = (kelas, subjekId) => {
    const s = (S.subjek || []).find((x) => x.id === subjekId);
    if (s?.tahap) return /tahun\s*1\b/i.test(s.tahap);
    return /^\s*(1\s|1[A-Za-z]|tahun\s*1\b|t1\b)/i.test(kelas || "");
  };
  let cache = "", senaraiHari = [];
  // Senarai hari persekolahan pertama (tanpa cuti), cukup panjang untuk tempoh terpanjang
  function hariAwal() {
    if (!S.sesi) return [];
    const t = tetapan(), n = Math.max(+t.hari_semua || 0, +t.hari_t1 || 0), k = [S.sesi.mula, kumpulan(), n, (S.cuti || []).length].join("|");
    if (k === cache) return senaraiHari;
    const hs = hariSekolah(), out = [];
    for (let d = S.sesi.mula, i = 0; out.length < n && i < 120; d = tambahHari(d, 1), i++) {
      if (hs.includes(new Date(d + "T00:00:00").getDay()) && !cutiPada(d)) out.push(d);
    }
    cache = k; senaraiHari = out;
    return out;
  }
  // Maklumat hari program bagi tarikh/kelas, atau null
  function pada(tarikh, kelas, subjekId) {
    const t1 = tahun1(kelas, subjekId), n = +(t1 ? tetapan().hari_t1 : tetapan().hari_semua) || 0;
    const i = hariAwal().slice(0, n).indexOf(tarikh);
    return i < 0 ? null : { hariKe: i + 1, jumlah: n, t1 };
  }
  const program = (kelas, subjekId) => hariAwal().slice(0, +(tahun1(kelas, subjekId) ? tetapan().hari_t1 : tetapan().hari_semua) || 0);
  const adaPadaMinggu = (m) => { const a = tarikhMinggu(m), b = tambahHari(a, 6); return hariAwal().some((d) => d >= a && d <= b); };

  /* ---------- Templat RPH aktiviti ---------- */
  const AKT_SEMUA = [
    ["Suai kenal & sambutan murid", "Mengenali rakan dan guru serta membina suasana kelas yang ceria dan mesra.",
      ["Murid disambut di pintu kelas; guru memperkenalkan diri.", "Aktiviti suai kenal berpasangan / berkumpulan (permainan nama).", "Murid berkongsi cita-cita dan harapan untuk tahun ini."]],
    ["Peraturan & rutin kelas", "Memahami peraturan sekolah, rutin harian dan tanggungjawab dalam kelas.",
      ["Perbincangan dan persetujuan peraturan kelas bersama murid.", "Pelantikan AJK kelas dan jadual tugas.", "Murid menghias sudut / papan kenyataan kelas."]],
    ["Budaya sekolah & sekolah penyayang", "Mengenali budaya, nilai dan kemudahan sekolah serta memupuk semangat kekitaan.",
      ["Lawatan ke kemudahan sekolah (perpustakaan, kantin, surau, bilik sakit).", "Pengenalan lagu sekolah, visi, misi dan moto.", "Aktiviti kerjasama berkumpulan memupuk perpaduan."]],
    ["Pengenalan mata pelajaran & bahan", "Mengenali mata pelajaran, buku teks dan kelengkapan pembelajaran.",
      ["Pengagihan dan pengenalan buku teks / buku latihan.", "Guru menerangkan gambaran mata pelajaran dan jangkaan pembelajaran.", "Murid melabel dan menyusun kelengkapan."]],
    ["Aktiviti kokurikulum & keceriaan", "Melibatkan murid dalam aktiviti menyeronokkan yang membina keyakinan diri.",
      ["Permainan / aktiviti fizikal ringan secara berkumpulan.", "Pengenalan kelab, persatuan dan unit beruniform.", "Refleksi: perasaan murid tentang minggu pertama."]],
  ];
  const AKT_T1 = [
    ["Mengenali sekolah dan guru", "Murid berasa selamat dan selesa di persekitaran sekolah baharu.",
      ["Sambutan murid dan ibu bapa / penjaga.", "Guru memperkenalkan diri dan bilik darjah.", "Permainan nama dan lagu suai kenal."]],
    ["Mengenali persekitaran sekolah", "Murid mengenal pasti lokasi penting di sekolah.",
      ["Lawatan berpandu: tandas, kantin, surau, perpustakaan, bilik sakit.", "Murid menunjuk dan menyebut nama tempat.", "Lagu / aktiviti pergerakan."]],
    ["Rutin harian dan peraturan", "Murid mengamalkan rutin harian sekolah.",
      ["Latihan beratur, masuk dan keluar kelas.", "Rutin waktu rehat dan membeli makanan di kantin.", "Peraturan kelas melalui gambar dan lakonan."]],
    ["Kebersihan dan keselamatan diri", "Murid mengamalkan kebersihan dan keselamatan diri di sekolah.",
      ["Cara mencuci tangan dan menggunakan tandas.", "Keselamatan semasa pergi dan balik sekolah.", "Lagu / cerita bertema kebersihan."]],
    ["Kemahiran praakademik", "Murid menguasai kemahiran asas sebelum PdP formal.",
      ["Cara memegang pensel dan mewarna.", "Aktiviti motor halus: menggunting, menampal.", "Mengenal huruf / nombor melalui permainan."]],
    ["Pengurusan diri", "Murid mengurus barang dan diri sendiri.",
      ["Menyusun beg, buku dan kelengkapan.", "Memakai dan menanggalkan kasut dengan kemas.", "Pujian dan ganjaran pelekat."]],
    ["Berkawan dan bekerjasama", "Murid boleh bermain dan bekerjasama dengan rakan.",
      ["Permainan berkumpulan dan bergilir-gilir.", "Bercerita tentang keluarga.", "Lagu dan pergerakan kreatif."]],
    ["Kenali mata pelajaran", "Murid mengenali mata pelajaran dan guru-guru.",
      ["Pengenalan guru mata pelajaran.", "Pengenalan buku teks / buku latihan.", "Aktiviti ringkas setiap mata pelajaran."]],
    ["Aktiviti keceriaan", "Murid seronok dan bermotivasi untuk hadir ke sekolah.",
      ["Aktiviti seni: melukis diri dan sekolah.", "Persembahan kecil (nyanyian / bercerita).", "Penghargaan kehadiran."]],
    ["Penilaian kesediaan murid", "Guru mengenal pasti kesediaan murid untuk PdP formal.",
      ["Pemerhatian kemahiran asas (bahasa, nombor, motor halus).", "Rekod kesediaan murid.", "Refleksi bersama murid tentang Program Transisi."]],
  ];
  function isi(info) {
    const sumber = info.t1 ? AKT_T1 : AKT_SEMUA, [tajuk, obj, langkah] = sumber[(info.hariKe - 1) % sumber.length];
    return {
      tema: info.t1 ? "Program Transisi Tahun Satu 2.0" : "Program Minggu Pertama Persekolahan",
      tajuk: `Hari ${info.hariKe}: ${tajuk}`,
      sk_ids: [], sp_ids: [], sk_teks: null, sp_teks: null,
      objektif: `Pada akhir aktiviti, murid dapat: ${obj.charAt(0).toLowerCase() + obj.slice(1)}`,
      kriteria_kejayaan: "Murid melibatkan diri secara aktif dan ceria dalam aktiviti.",
      set_induksi: "Guru menyambut murid dengan mesra dan menerangkan aktiviti hari ini.",
      aktiviti: langkah.map((x, i) => ({ langkah: `Aktiviti ${i + 1}`, isi: x, catatan: "" })),
      penutup: "Rumusan aktiviti dan penghargaan kepada murid.",
      pentaksiran: ["Pemerhatian"], nilai: ["Kerjasama", "Hormat-menghormati"],
    };
  }

  // Jana RPH minggu ini: gantikan isi RPH pada hari program
  let aktifJana = false;
  if (typeof sb !== "undefined" && sb.from) {
    const asalFrom = sb.from.bind(sb);
    sb.from = (jadual) => {
      const q = asalFrom(jadual);
      if (jadual === "rph") {
        const ins = q.insert.bind(q);
        q.insert = (baris, ...o) => {
          if (!aktifJana) return ins(baris, ...o);
          aktifJana = false;
          return ins((Array.isArray(baris) ? baris : [baris]).map((r) => { const p = pada(r.tarikh, r.kelas, r.subjek_id); return p ? { ...r, ...isi(p) } : r; }), ...o);
        };
      }
      return q;
    };
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp1-nota{background:#eef9f4;border:1px solid #bfe8d6;color:#0d5c40;border-radius:12px;padding:10px 14px;font-size:.86rem;margin:0 0 12px}
.mp1-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.mp1-g{grid-template-columns:1fr}}`;
  document.head.append(gaya);

  /* ---------- Halaman Minggu ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const bJ = $("#bJana");
    if (bJ && !bJ.dataset.mp1) { bJ.dataset.mp1 = "1"; bJ.addEventListener("click", () => { aktifJana = true; setTimeout(() => { aktifJana = false; }, 20000); }, true); }
    const m = +($("#pilihM")?.value || 0);
    if (m && adaPadaMinggu(m) && !$(".mp1-nota")) {
      const t = tetapan();
      $("#app .kad")?.insertAdjacentHTML("beforebegin", `<div class="mp1-nota">🎒 <b>Program Minggu Pertama Persekolahan</b> — ${t.hari_semua} hari persekolahan pertama (Tahun 1: ${t.hari_t1} hari, Program Transisi Tahun Satu 2.0).
        RPH yang dijana pada hari program diisi templat <b>aktiviti minggu pertama</b> tanpa SK/SP. PdP formal bermula selepas program selesai (SPI KPM Bil. 5/2023).</div>`);
    }
    setTimeout(() => $$("#pilihM option").forEach((o) => { if (adaPadaMinggu(+o.value) && !o.textContent.includes("🎒")) o.textContent += " · 🎒 Minggu Pertama"; }), 0);
    return r0;
  };

  /* ---------- Editor RPH baharu pada hari program ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const f = $("#fRph"); const p = param();
    if (!f || p.id || !f.tarikh?.value) return r0;
    const kelas = f.kelas?.value, subjek = f.subjek_id?.value, info = pada(f.tarikh.value, kelas, subjek);
    if (!info) return r0;
    const d = isi(info);
    if (!f.objektif.value.trim()) {
      ["tema", "tajuk", "objektif", "kriteria_kejayaan", "set_induksi", "penutup"].forEach((k) => f[k] && (f[k].value = d[k]));
      ["sk_teks", "sp_teks"].forEach((k) => f[k] && (f[k].value = ""));
      const akt = $("#akt"); if (akt) akt.innerHTML = d.aktiviti.map((x, i) => blokAktiviti(x, i)).join("");
      if (typeof setChips === "function") { setChips("pentaksiran", d.pentaksiran); setChips("nilai", d.nilai); }
    }
    f.insertAdjacentHTML("afterbegin", `<div class="mp1-nota">🎒 Hari ${info.hariKe}/${info.jumlah} ${info.t1 ? "Program Transisi Tahun Satu 2.0" : "Program Minggu Pertama Persekolahan"}. RPH ini diisi templat aktiviti minggu pertama — ubah ikut program sebenar sekolah.</div>`);
    return r0;
  };

  /* ---------- Sekolah → Minggu pertama ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r0 = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r0;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=minggu1";
    pautan.innerHTML = `<span style="font-size:15px">🎒</span><span>Minggu pertama</span>`;
    const selepas = menu.querySelector('a[href="#sekolah?t=takwim"]');
    selepas ? selepas.after(pautan) : menu.append(pautan);
    if (param().t !== "minggu1") return r0;
    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const t = tetapan(), h = hariAwal();
    const julat = (n) => (n > 0 && h.length ? `${new Date(h[0] + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })} – ${new Date(h[Math.min(n, h.length) - 1] + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" })}` : "-");
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Minggu pertama persekolahan</h2>
      <p class="kecil">Mengikut <b>SPI KPM Bil. 5/2023</b>, minggu pertama persekolahan diisi program/aktiviti yang ceria dan bermakna; PdP formal bermula selepas program selesai.
        Jumlah hari ditentukan oleh sekolah. Pada hari program, RPH guru dijana sebagai <b>RPH aktiviti minggu pertama</b> (tanpa SK/SP), dan AI RPT meletakkan SK selepas tempoh ini.</p>
      <div class="mp1-g">
        <div><label>Bilangan hari program (semua kelas)</label><input id="mp1Semua" type="number" min="0" max="20" value="${t.hari_semua}"><p class="kecil" id="mp1JS">${julat(t.hari_semua)}</p></div>
        <div><label>Program Transisi Tahun Satu 2.0 (Tahun 1)</label><input id="mp1T1" type="number" min="0" max="30" value="${t.hari_t1}"><p class="kecil" id="mp1JT">${julat(t.hari_t1)}</p></div>
      </div>
      <p class="kecil">Dikira dalam hari persekolahan (cuti tidak dikira), bermula hari pertama sesi. Isi <b>0</b> jika tiada program.</p>
      <p class="baris" style="margin-top:12px"><button class="btn" id="bMp1Simpan">Simpan</button></p></div>`;
    $("#bMp1Simpan").onclick = (e) => cuba(async () => {
      const v = { hari_semua: Math.max(0, Math.min(20, +$("#mp1Semua").value || 0)), hari_t1: Math.max(0, Math.min(30, +$("#mp1T1").value || 0)) };
      S.sekolah = semak(await sb.from("sekolah").update({ minggu_pertama: v }).eq("id", S.sekolah.id).select().single());
      cache = ""; toast("Tetapan minggu pertama disimpan"); LALUAN.sekolah(...a);
    }, e.target);
    return r0;
  };

  return { pada, program, tahun1, adaPadaMinggu, tetapan };
})();
