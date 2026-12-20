/* Vyrvo RPH — Bilangan minggu ikut takwim KPM (Kalendar Akademik)
 * Minggu persekolahan dinomborkan berturutan seperti "Jumlah Minggu" dalam Kalendar Akademik KPM:
 * hanya minggu yang SEMUA hari persekolahannya dalam cuti penggal, cuti pertengahan tahun atau
 * cuti akhir persekolahan tidak diberi nombor. Minggu yang penuh dengan cuti perayaan (cth. Hari Raya
 * Korban + Wesak) tetap bernombor dan dipaparkan sebagai cuti, sama seperti KPM (2027: 44 minggu).
 * Hanya cuti KPM/umum dikira (cuti khas sekolah tidak mengubah bilangan minggu).
 * Dimuatkan selepas app.js — menggantikan mingguKe() dan tarikhMinggu().
 */
"use strict";
(() => {
  let cache = null, kunciCache = "";

  // Cuti antara penggal sahaja (bukan cuti perayaan): menentukan minggu yang tidak bernombor
  const REHAT = /^cuti (penggal|pertengahan|akhir)/i;
  function cutiRehat(d) {
    const kump = kumpulan(), negeri = S.sekolah?.negeri || S.profil?.tetapan?.negeri;
    return (S.cuti || []).some((c) => !c.sekolah_id && REHAT.test(c.nama || "") && d >= c.dari && d <= c.hingga &&
      (!c.kumpulan || c.kumpulan === kump) && (!c.negeri || c.negeri === negeri));
  }
  const tambahHari = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };

  // Senarai tarikh awal setiap minggu persekolahan (bukan minggu cuti penuh)
  function senarai() {
    if (!S.sesi) return [];
    const kump = kumpulan();
    const k = [S.sesi.mula, kump, S.sekolah?.negeri, (S.cuti || []).length].join("|");
    if (cache && k === kunciCache) return cache;
    const tamat = kump === "A" ? S.sesi.tamat_a : S.sesi.tamat_b;
    const mulaKe = kump === "A" ? 0 : 1, hari = hariSekolah();
    const out = [];
    for (let w = awalMinggu(S.sesi.mula); w <= tamat; w = tambahHari(w, 7)) {
      const hariSek = hari.map((h) => tambahHari(w, (h - mulaKe + 7) % 7)).filter((d) => d >= S.sesi.mula && d <= tamat);
      if (hariSek.some((d) => !cutiRehat(d))) out.push(w);
    }
    cache = out; kunciCache = k;
    return out;
  }

  // Minggu bagi tarikh d. Jika d dalam minggu cuti -> minggu persekolahan seterusnya.
  mingguKe = function (d) {
    if (!S.sesi || !d) return null;
    const s = senarai(), w = awalMinggu(d);
    if (!s.length) return null;
    const i = s.findIndex((x) => x >= w);
    if (i === -1) return s.length + Math.round((new Date(w + "T00:00:00") - new Date(s[s.length - 1] + "T00:00:00")) / 6048e5);
    return i + 1;
  };

  // Tarikh awal minggu ke-m (ikut takwim KPM)
  tarikhMinggu = function (m) {
    const s = senarai();
    if (!s.length) return awalMinggu(S.sesi.mula);
    if (m >= 1 && m <= s.length) return s[m - 1];
    if (m < 1) return s[0];
    return tambahHari(s[s.length - 1], (m - s.length) * 7);
  };

  // Hari di luar sesi persekolahan (cth. Ahad 3 Jan 2027 bagi Kumpulan A bila sesi mula Isnin 4 Jan) dianggap tiada PdP
  const asalCuti = cutiPada;
  cutiPada = function (d) {
    if (S.sesi && d) {
      if (d < S.sesi.mula) return { nama: "Sebelum sesi bermula", dari: d, hingga: d };
      const tamat = kumpulan() === "A" ? S.sesi.tamat_a : S.sesi.tamat_b;
      if (tamat && d > tamat) return { nama: "Cuti akhir tahun", dari: d, hingga: d };
    }
    return asalCuti(d);
  };

  // Label dropdown minggu: tunjukkan julat tarikh (cth. "Minggu 9 (1–5 Mac)")
  const tkh = (d, opt) => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", opt);
  new MutationObserver(() => {
    const sel = document.getElementById("pilihM");
    if (!sel || sel.dataset.tkm) return;
    sel.dataset.tkm = "1";
    const hari = hariSekolah(), mulaKe = kumpulan() === "A" ? 0 : 1;
    [...sel.options].forEach((o) => {
      const m = +o.value; if (!m) return;
      const a0 = tarikhMinggu(m), a = S.sesi && a0 < S.sesi.mula ? S.sesi.mula : a0, b = tambahHari(a0, (hari[hari.length - 1] - mulaKe + 7) % 7);
      const sama = a.slice(5, 7) === b.slice(5, 7);
      o.textContent = `Minggu ${m} (${sama ? tkh(a, { day: "numeric" }) : tkh(a, { day: "numeric", month: "short" })}–${tkh(b, { day: "numeric", month: "short" })})`;
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
