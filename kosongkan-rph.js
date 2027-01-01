/* Vyrvo RPH — Kosongkan RPH minggu ini
 * - Halaman Minggu: butang "🧹 Kosongkan RPH minggu ini" memadam isi RPH guru bagi minggu itu dan hanya meninggalkan
 *   SK dan SP (serta tema, tajuk, kelas, masa, bilangan murid). Draf yang dikosongkan boleh diisi semula dengan
 *   "Jana RPH minggu ini" atau "Guna RPH cadangan" (kedua-duanya mengisi draf yang objektifnya kosong).
 * - Hanya RPH milik guru yang berstatus Draf atau Pindaan diubah (Pindaan menjadi Draf; ulasan penyemak dikekalkan).
 *   RPH yang sudah dihantar atau disahkan, RPH yang sudah diarkib, hari Program Minggu Pertama/Transisi dan kelas
 *   Pembentukan Karakter tidak diubah. Refleksi selepas kelas tidak dipadam.
 * Dimuatkan selepas app.js dan rph-cadangan.js.
 */
"use strict";
(() => {
  if (typeof LALUAN === "undefined" || typeof sb === "undefined") return;
  const EN = (() => { try { return window.I18N?.bahasa?.() === "en"; } catch { return false; } })();
  const T = (bm, en) => (EN ? en : bm);
  const PPK = /^Program Pembentukan Karakter/i, PROGRAM = /^Program (Minggu Pertama|Transisi)/i;

  // Isi yang dipadam (SK/SP, tema, tajuk dan maklumat slot kekal)
  const KOSONG = { objektif: null, kriteria_kejayaan: null, set_induksi: null, penutup: null, aktiviti: [],
    bbm: [], emk: [], kbat: [], pak21: [], nilai: [], pentaksiran: [], tp_sasaran: [], status: "draf" };

  const adaIsi = (r) => ["objektif", "kriteria_kejayaan", "set_induksi", "penutup"].some((k) => String(r[k] || "").trim()) ||
    ["aktiviti", "bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran", "tp_sasaran"].some((k) => (r[k] || []).length);
  const hariProgram = (r) => PROGRAM.test(r.tema || "") || !!window.MINGGU_PERTAMA?.pada?.(r.tarikh, r.kelas, r.subjek_id);

  // Bahagikan RPH minggu ini: yang akan dikosongkan dan yang dilangkau (dengan sebab)
  function pilih(rph) {
    const ubah = [], langkau = { hantar: 0, program: 0 };
    for (const r of rph) {
      if (!["draf", "pindaan"].includes(r.status)) { langkau.hantar++; continue; }
      if (r.diarkib_pada) continue;
      if (PPK.test(r.subjek_nama || "") || hariProgram(r)) { langkau.program++; continue; }
      if (adaIsi(r) || r.status === "pindaan") ubah.push(r);
    }
    return { ubah, langkau };
  }

  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const tempat = $("#bHantarSemua"); if (!tempat || $("#bKosongM")) return r0;
    const m = +($("#pilihM")?.value || param().m || 0);
    const b = document.createElement("button");
    b.type = "button"; b.id = "bKosongM"; b.className = "btn garis"; b.textContent = T("🧹 Kosongkan RPH minggu ini", "🧹 Clear this week's plans");
    b.title = T("Padam isi draf RPH minggu ini dan tinggalkan SK dan SP sahaja", "Remove the contents of this week's draft plans and keep only SK and SP");
    tempat.after(b);
    b.onclick = () => cuba(async () => {
      const dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
      const rph = semak(await sb.from("rph").select("*").eq("user_id", S.user.id).gte("tarikh", dari).lte("tarikh", hingga));
      const { ubah, langkau } = pilih(rph);
      const nota = [langkau.hantar && T(`${langkau.hantar} RPH yang sudah dihantar atau disahkan tidak diubah`, `${langkau.hantar} submitted or approved plans are not changed`),
        langkau.program && T(`${langkau.program} RPH hari program dan kelas karakter tidak diubah`, `${langkau.program} programme-day and character-class plans are not changed`)].filter(Boolean).join(". ");
      if (!ubah.length) return toast(T(`Tiada draf RPH berisi untuk dikosongkan minggu ini${nota ? `. ${nota}` : ""}`, `No filled draft plans to clear this week${nota ? `. ${nota}` : ""}`));
      if (!confirm(T(`Kosongkan ${ubah.length} RPH minggu ini?\n\nObjektif, kriteria kejayaan, aktiviti, BBM, EMK, KBAT dan isi lain akan dipadam. SK, SP, tema dan tajuk dikekalkan. Tindakan ini tidak boleh dibatalkan.${nota ? `\n\n${nota}.` : ""}`,
        `Clear ${ubah.length} plans this week?\n\nObjectives, success criteria, activities and other contents will be removed. SK, SP, theme and title are kept. This cannot be undone.${nota ? `\n\n${nota}.` : ""}`))) return;
      semak(await sb.from("rph").update(KOSONG).in("id", ubah.map((r) => r.id)).eq("user_id", S.user.id).in("status", ["draf", "pindaan"]));
      toast(T(`${ubah.length} RPH dikosongkan. Tekan Jana RPH atau Guna RPH cadangan untuk mengisi semula.`, `${ubah.length} plans cleared. Use Generate or Suggested plans to fill them again.`));
      LALUAN.minggu();
    }, b);
    return r0;
  };
  window.KOSONGKAN_RPH = { pilih, KOSONG };
})();
