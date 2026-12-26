/* Vyrvo RPH — "Otak" Program Pembentukan Karakter dalam editor RPH (Tahun 1–6)
 * Kad "Panduan amalan": fokus dan contoh situasi (jadual karakter_modul) bagi amalan yang dipilih, serta idea aktiviti baharu dengan AI
 * (Edge Function ai-karakter). Dimuat selepas rencana-karakter.js.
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
      el.hidden = !a; if (!a) return;
      const m = a.modul;
      el.innerHTML = `<h2>Panduan amalan</h2>
        ${m ? `<p>${esc(m.fokus)}</p><p class="kecil">Contoh situasi, diringkaskan daripada "${esc(m.tajuk)}", hlm. ${esc(String(m.hlm))} modul KPM.${kunci ? "" : " Tekan satu untuk memasukkannya ke dalam aktiviti."}</p>
          <div class="ok-sit">${m.situasi.map((s, i) => `<button type="button" data-s="${i}" ${kunci ? "disabled" : ""}><b>${esc(s.k)}</b>${esc(s.t)}</button>`).join("")}</div>`
        : `<p class="kecil">Modul KPM tiada contoh khusus untuk amalan ini. Aktiviti dalam RPT ialah cadangan.</p>`}
        ${kunci ? "" : `<button type="button" class="btn ai kecil" id="okAI">✨ Idea aktiviti lain dengan AI</button>`}`;
      el.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => {
        const s = m.situasi[+b.dataset.s], x = rk.querySelector("#akt [data-k=isi]");
        if (!x || x.value.includes(s.t)) return;
        isi(x, `Situasi: ${s.t}. ${x.value}`.trim()); isi(rk.querySelector("#rkKon"), s.k); toast("Situasi dimasukkan");
      }));
      const ai = el.querySelector("#okAI");
      if (ai) ai.onclick = () => cuba(async () => {
        const x = rk.querySelector("#akt [data-k=isi]");
        if (x?.value.trim() && !confirm("Ganti tajuk dan langkah aktiviti dengan idea AI?")) return;
        const { data, error } = await sb.functions.invoke("ai-karakter", { body: { tahap: t, kod: k, konteks: rk.querySelector("#rkKon")?.value || "", elak: f.tajuk.value } });
        if (error) { let e = error.message; try { e = (await error.context.json()).ralat || e; } catch { /* */ } throw new Error(e); }
        if (data?.ralat) throw new Error(data.ralat);
        if (!el.isConnected || rupa !== r) return;
        const h = data.hasil;
        isi(f.tajuk, h.tajuk); isi(f.set_induksi, h.pengenalan); isi(rk.querySelector("#akt [data-k=isi]"), h.aktiviti); isi(f.penutup, h.rumusan);
        isi(rk.querySelector("#rkBhn"), h.bahan); if (h.konteks) isi(rk.querySelector("#rkKon"), h.konteks);
        if (S.status) S.status.ai_bulan_ini = (S.status.ai_bulan_ini || 0) + 1;
        toast(`AI siap · baki ${data.baki} bulan ini. Semak dahulu sebelum simpan.`);
      }, ai);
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
