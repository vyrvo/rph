/* Vyrvo RPH — "Otak" Program Pembentukan Karakter dalam editor RPH (KP2027, buat masa ini Tahun 1 sahaja)
 * Kad "Panduan amalan": fokus, contoh situasi dan bank idea aktiviti siap (jadual karakter_modul) bagi amalan yang dipilih.
 * Tiada AI, tiada kuota. Dimuat selepas rencana-karakter.js.
 */
"use strict";
(() => {
  const K = window.KARAKTER;
  const css = document.createElement("style");
  css.textContent = `.ok-sit{display:grid;gap:8px;margin:8px 0 14px}
.ok-sit button{display:block;width:100%;text-align:left;font:inherit;color:var(--teks);background:color-mix(in srgb,var(--ungu) 6%,var(--kad));border:1px solid var(--garis);border-radius:14px;padding:10px 14px;cursor:pointer}
.ok-sit button:hover:not(:disabled),.ok-sit button:focus-visible{border-color:var(--ungu)}.ok-sit button:disabled{cursor:default}.ok-sit b{display:block;font-size:.8rem;color:var(--ungu)}`;
  document.head.append(css);

  const simpanan = {};
  async function amalan(tahap, kod) {
    if (!tahap || !kod) return null;
    const k = tahap + "|" + kod;
    if (!(k in simpanan)) {
      const { data, error } = await sb.from("karakter_modul").select("*").eq("tahap", tahap).eq("kod", kod).maybeSingle();
      if (error) return null;
      simpanan[k] = data;
    }
    return simpanan[k];
  }

  function pasang() {
    const f = $("#fRph"), rk = f?.querySelector(".rk"), rpt = rk?.querySelector("#rkRpt");
    if (!rk || rk.querySelector(".ok-kad")) return;
    const kunci = f.tarikh.disabled, el = document.createElement("div");
    el.className = "kad ok-kad"; el.hidden = true;
    rpt.closest(".kad").after(el);
    const tahap = () => S.subjek.find((x) => x.id === f.subjek_id.value)?.tahap || "";
    const kod = () => /^[A-Z]\d+E\d+N\d+\.\d+/.exec(f.sp_teks.value.trim())?.[0] || "";
    const isi = (x, v) => { if (x) { x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); } };
    let rupa = null;
    async function lukis() {
      const t = tahap(), k = kod(), r = t + "|" + k;
      if (r === rupa) return; rupa = r;
      const a = await amalan(t, k);
      if (!el.isConnected || rupa !== r) return;
      const bank = a ? [...(a.idea || []), { tajuk: a.tajuk, konteks: a.konteks, pengenalan: a.pengenalan, aktiviti: a.aktiviti, rumusan: a.rumusan, bahan: a.bahan }] : [];
      el.hidden = !(a?.modul || a?.idea?.length); if (el.hidden) return;
      const m = a.modul;
      el.innerHTML = `<h2>Panduan amalan</h2>
        ${m ? `<p>${esc(m.fokus)}</p><p class="kecil">Contoh situasi, diringkaskan daripada "${esc(m.tajuk)}", hlm. ${esc(String(m.hlm))} modul KPM.${kunci ? "" : " Tekan satu untuk memasukkannya ke dalam aktiviti."}</p>
          <div class="ok-sit">${m.situasi.map((s, i) => `<button type="button" data-s="${i}" ${kunci ? "disabled" : ""}><b>${esc(s.k)}</b>${esc(s.t)}</button>`).join("")}</div>`
        : `<p class="kecil">Modul KPM tiada contoh khusus untuk amalan ini. Aktiviti dalam RPT ialah cadangan.</p>`}
        ${kunci ? "" : `<div class="baris"><button type="button" class="btn kecil" id="okIdea">Idea aktiviti lain</button><span class="kecil" id="okBil" role="status">${bank.length} pilihan sedia ada</span></div>`}`;
      el.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => {
        const s = m.situasi[+b.dataset.s], x = rk.querySelector("#akt [data-k=isi]");
        if (!x || x.value.includes(s.t)) return;
        isi(x, `Situasi: ${s.t}. ${x.value}`.trim()); isi(rk.querySelector("#rkKon"), s.k); toast("Situasi dimasukkan");
      }));
      const butang = el.querySelector("#okIdea");
      if (butang) butang.onclick = () => {
        const x = rk.querySelector("#akt [data-k=isi]"), kini = x?.value.trim() || "";
        const n = bank.findIndex((b) => kini === b.aktiviti), h = bank[(n + 1) % bank.length];
        // Tanya dahulu jika isi semasa bukan daripada bank (mungkin suntingan guru)
        if (kini && n < 0 && !confirm("Ganti tajuk dan langkah aktiviti dengan idea ini?")) return;
        isi(f.tajuk, h.tajuk); isi(f.set_induksi, h.pengenalan); isi(x, h.aktiviti); isi(f.penutup, h.rumusan);
        isi(rk.querySelector("#rkBhn"), h.bahan); isi(rk.querySelector("#rkKon"), h.konteks);
        el.querySelector("#okBil").textContent = `Pilihan ${bank.indexOf(h) + 1} daripada ${bank.length}: ${h.tajuk}`;
      };
    }
    lukis();
    // sp_teks boleh ditukar oleh pilihan amalan, sesi RPT atau draf telefon tanpa sebarang peristiwa
    const jam = setInterval(() => (el.isConnected ? lukis() : clearInterval(jam)), 600);
  }

  const asal = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const h = await asal(...a), f = $("#fRph"); if (!f) return h;
    pasang();
    const tukar = f.subjek_id.onchange;
    f.subjek_id.onchange = async (e) => { await tukar?.call(f.subjek_id, e); pasang(); };
    return h;
  };
})();
