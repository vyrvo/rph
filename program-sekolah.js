/* Vyrvo RPH — program sekolah tidak memerlukan RPH
 * Slot program sekolah (cth. NBM, NBI, ALQ, MFD, SFR bagi Tahun 2–6) datang bersama jadual CikguHub, tetapi bukan mata pelajaran KPM.
 * Ia kekal di halaman Jadual Waktu sahaja; RPH Mingguan, Utama, RPT dan kiraan kemajuan tidak melihatnya.
 * Program Pembentukan Karakter ialah program KPM bagi Tahun 1 / Tingkatan 1 sahaja (KP2027).
 */
"use strict";
(() => {
  const minit = (t) => { const [j, m] = String(t || "").split(":").map(Number); return j * 60 + (m || 0); };
  const program = (j) => {
    if (/pembentukan karakter/i.test(j.subjek_nama || "")) return !/^\D*1(?!\d)/.test(j.kelas || "") && /\d/.test(j.kelas || "");
    return !j.subjek_id && minit(j.masa_tamat) - minit(j.masa_mula) <= 20; // tiada dalam DSKP dan bukan waktu PdP penuh
  };
  let semua = S.jadual || [];
  Object.defineProperty(S, "jadual", {
    configurable: true, enumerable: true,
    get: () => (location.hash.slice(1).split("?")[0] === "jadual" ? semua : semua.filter((j) => !program(j))),
    set: (v) => { semua = v || []; },
  });
})();
