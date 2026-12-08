/* Vyrvo RPH — Model PdP (Biasa / Inkuiri 5E) dalam editor RPH
 * - Dropdown "Model PdP" di sebelah butang Jana AI; pilihan diingat ikut subjek (localStorage).
 * - AI (ai-jana) menerima `model` dan menjana aktiviti ikut fasa 5E.
 * - Butang "Isi rangka 5E" memasukkan 5 langkah berlabel fasa tanpa guna kuota AI.
 * Dimuatkan selepas app.js.
 */
"use strict";
(() => {
  const FASA = {
    ms: [["Penglibatan (Engage)", "Rangsang minat murid dengan soalan pencetus / situasi / video; kenal pasti pengetahuan sedia ada."],
      ["Penerokaan (Explore)", "Murid menyiasat / memerhati / berbincang dalam kumpulan; guru sebagai fasilitator."],
      ["Penerangan (Explain)", "Murid membentangkan dapatan; guru memperjelas konsep dan istilah."],
      ["Pengembangan (Elaborate)", "Murid mengaplikasi konsep dalam situasi baharu (KBAT)."],
      ["Penilaian (Evaluate)", "Semak kefahaman melalui kuiz / lembaran kerja / soal jawab."]],
    en: [["Engage", "Spark interest with a trigger question / situation / video; elicit prior knowledge."],
      ["Explore", "Pupils investigate / observe / discuss in groups; teacher facilitates."],
      ["Explain", "Pupils present findings; teacher clarifies concepts and vocabulary."],
      ["Elaborate", "Pupils apply the concept in a new situation (HOTS)."],
      ["Evaluate", "Check understanding through a quiz / worksheet / Q&A."]],
  };
  const kunci = (s) => "vyrvo-model-" + (s || "umum");
  const bacaModel = () => $("#modelPdp")?.value || "biasa";

  // Tambah `model` pada setiap panggilan AI jana RPH
  if (typeof sb !== "undefined" && sb.functions?.invoke) {
    const asal = sb.functions.invoke.bind(sb.functions);
    sb.functions.invoke = (nama, opsyen = {}) => {
      if (nama === "ai-jana" && opsyen.body && (opsyen.body.mod || "rph") === "rph" && $("#modelPdp")) opsyen.body = { ...opsyen.body, model: bacaModel() };
      return asal(nama, opsyen);
    };
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp-alat{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mp-alat select{width:auto;margin:0;padding:6px 10px;font-size:.85rem}
.mp-nota{font-size:.78rem;color:var(--kelabu);margin:4px 0 0}`;
  document.head.append(gaya);

  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const bAI = $("#bAI"); if (!bAI || $("#modelPdp")) return r0;
    const subjek = () => $('[name="subjek_id"]')?.value || "";
    const bi = () => /inggeris|english/i.test($('[name="subjek_id"]')?.selectedOptions?.[0]?.textContent || "");
    let simpan = "biasa"; try { simpan = localStorage.getItem(kunci(subjek())) || "biasa"; } catch { /* */ }
    // auto-kesan RPH sedia ada yang guna 5E
    const adaFasa = $$('[data-akt] [data-k="langkah"]').some((i) => /Penerokaan|Explore/i.test(i.value));
    if (adaFasa) simpan = "5e";
    const alat = document.createElement("div");
    alat.className = "mp-alat";
    alat.innerHTML = `<select id="modelPdp" title="Model PdP"><option value="biasa">Model: Biasa</option><option value="5e">Model: Inkuiri 5E</option></select>`;
    bAI.before(alat); alat.append(bAI);
    $("#modelPdp").value = simpan;
    $("#modelPdp").onchange = () => { try { localStorage.setItem(kunci(subjek()), bacaModel()); } catch { /* */ } kemasNota(); };

    const tambah = $("#bTambahAkt");
    if (tambah) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn garis kecil"; b.id = "bRangka5E"; b.textContent = "Isi rangka 5E"; b.style.marginLeft = "6px";
      tambah.after(b);
      const nota = document.createElement("p"); nota.className = "mp-nota"; nota.id = "mpNota"; b.after(nota);
      b.onclick = () => {
        const akt = $("#akt"); if (!akt) return;
        const berisi = $$('[data-akt] [data-k="isi"]').some((t) => t.value.trim());
        if (berisi && !confirm("Ganti langkah aktiviti sedia ada dengan rangka 5E?")) return;
        akt.innerHTML = FASA[bi() ? "en" : "ms"].map(([l, p], i) => blokAktiviti({ langkah: l, isi: "", catatan: "" }, i)).join("");
        $$('[data-akt] [data-k="isi"]', akt).forEach((t, i) => (t.placeholder = FASA[bi() ? "en" : "ms"][i][1]));
        $("#modelPdp").value = "5e"; $("#modelPdp").onchange();
        toast("Rangka 5E dimasukkan");
      };
    }
    function kemasNota() { const n = $("#mpNota"); if (n) n.textContent = bacaModel() === "5e" ? "Model Inkuiri 5E: Penglibatan → Penerokaan → Penerangan → Pengembangan → Penilaian. Jana AI akan ikut fasa ini." : ""; }
    kemasNota();
    return r0;
  };
})();
