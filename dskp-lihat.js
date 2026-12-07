/* Vyrvo RPH — Superadmin: klik subjek dalam senarai DSKP untuk lihat SK & SP */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
    #app .jadual-data tbody tr.dl-klik{cursor:pointer}
    #app .jadual-data tbody tr.dl-klik:hover td{background:rgba(99,91,255,.06)}
    .dl-dialog{width:min(860px,94vw);max-height:88vh}
    .dl-kepala{position:sticky;top:0;background:inherit;padding-bottom:8px;z-index:1}
    .dl-cari{width:100%;margin:6px 0 4px}
    .dl-tema{margin:18px 0 6px;font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ungu,#635bff)}
    .dl-sk{border:1px solid rgba(0,0,0,.08);border-radius:12px;padding:10px 12px;margin:8px 0}
    .dl-sk>b{display:block}
    .dl-sk .dl-unit{font-size:.78rem;opacity:.65;margin-top:2px}
    .dl-sk ol{margin:8px 0 0;padding:0;list-style:none}
    .dl-sk li{display:flex;gap:8px;padding:4px 0;border-top:1px dashed rgba(0,0,0,.07);font-size:.9rem}
    .dl-kod{flex:0 0 auto;min-width:52px;font-weight:600;font-variant-numeric:tabular-nums;opacity:.8}
    .dl-tiada{opacity:.6;font-size:.85rem;padding:4px 0}`;
  document.head.append(css);

  const tandaBaris = () => {
    if (!location.hash.startsWith("#dskp")) return;
    $$("#app .jadual-data tbody tr").forEach((tr, i) => {
      if (S.subjek[i]) { tr.classList.add("dl-klik"); tr.dataset.subjek = S.subjek[i].id; tr.title = "Klik untuk lihat SK & SP"; }
    });
  };
  new MutationObserver(tandaBaris).observe($("#app"), { childList: true });

  document.addEventListener("click", (e) => {
    const tr = e.target.closest("#app tr.dl-klik"); if (!tr) return;
    const s = S.subjek.find((x) => x.id === tr.dataset.subjek); if (s) buka(s);
  });

  async function buka(s) {
    const d = dialog(`<div class="dl-kepala"><div class="baris ruang"><div><h2 style="margin:0">${esc(s.nama)}</h2>
      <span class="kecil">${esc(s.kurikulum)} · ${esc(s.tahap)}</span></div><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <input class="dl-cari" placeholder="Cari SK / SP…" disabled></div><div id="dlIsi"><div class="muat">Memuatkan…</div></div>`);
    d.classList.add("dl-dialog");
    d.addEventListener("close", () => d.classList.remove("dl-dialog"), { once: true });
    await cuba(async () => {
      const sk = semak(await sb.from("dskp_sk").select("id,tema,unit,kod,huraian,susunan,dskp_sp(kod,huraian,susunan)")
        .eq("subjek_id", s.id).order("susunan"));
      const isi = $("#dlIsi", d), cari = $(".dl-cari", d);
      if (!sk.length) { isi.innerHTML = '<p class="kecil">Belum ada SK untuk subjek ini.</p>'; return; }
      const nsp = sk.reduce((a, k) => a + k.dskp_sp.length, 0);
      const lukis = (q = "") => {
        q = q.trim().toLowerCase(); let tema = null, html = "";
        sk.forEach((k) => {
          const sp = [...k.dskp_sp].sort((a, b) => a.susunan - b.susunan);
          const padan = !q || [k.kod, k.huraian, k.tema, k.unit].join(" ").toLowerCase().includes(q);
          const spPapar = padan ? sp : sp.filter((p) => (p.kod + " " + p.huraian).toLowerCase().includes(q));
          if (!padan && !spPapar.length) return;
          if ((k.tema || "") !== tema) { tema = k.tema || ""; if (tema) html += `<div class="dl-tema">${esc(tema)}</div>`; }
          html += `<div class="dl-sk"><b>${k.kod ? esc(k.kod) + " " : ""}${esc(k.huraian)}</b>${k.unit ? `<div class="dl-unit">${esc(k.unit)}</div>` : ""}
            ${spPapar.length ? `<ol>${spPapar.map((p) => `<li><span class="dl-kod">${esc(p.kod || "")}</span><span>${esc(p.huraian)}</span></li>`).join("")}</ol>` : '<div class="dl-tiada">Tiada SP.</div>'}</div>`;
        });
        isi.innerHTML = `<p class="kecil">${sk.length} SK · ${nsp} SP</p>` + (html || '<p class="kecil">Tiada padanan.</p>');
      };
      lukis(); cari.disabled = false; cari.oninput = () => lukis(cari.value); cari.focus();
    });
  }
})();
