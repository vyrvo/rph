/* Vyrvo RPH — telefon di dalam kelas
 * Kebanyakan guru hanya membawa telefon ke kelas. Fail ini menambah baik paparan skrin kecil (≤700px) sahaja:
 * 1. Utama: butang besar "Buka RPH kelas ini" untuk kelas yang sedang berjalan; jadual seminggu diganti senarai kelas hari ini.
 * 2. Minggu: senarai ikut hari dipaparkan dahulu dan terus ke hari ini; senarai belum/sudah dijana dilipat.
 * 3. Borang RPH: bar butang bawah tidak lagi terkeluar dari skrin (butang lain masuk menu ⋯); bar lompat bahagian melekat di atas.
 * 4. Bar atas: label "Minggu N" boleh dibaca.
 * Semua perubahan idempoten dan dijalankan semula setiap kali kandungan #app berubah. Dimuatkan paling akhir.
 */
"use strict";
(() => {
  const kecil = () => matchMedia("(max-width:700px)").matches;
  const hal = () => location.hash.slice(1).split("?")[0] || "utama";
  const gaya = document.createElement("style");
  gaya.textContent = `
@media (max-width:700px){
  header.bar .bar-minggu{background:rgba(255,255,255,.16);color:#fff}
  /* Utama */
  #app a.um-lepas.tl-besar{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:16px;background:#fff;color:var(--malam,#111633);text-decoration:none;box-shadow:0 10px 24px -12px rgba(0,0,0,.45)}
  #app a.um-lepas.tl-besar>span{flex:1;min-width:0;line-height:1.3}
  #app a.um-lepas.tl-besar b{display:block;color:var(--malam,#111633)}
  #app a.um-lepas.tl-besar small{color:#5b6185}
  #app a.um-lepas.tl-besar em{flex:none;font-style:normal;font-weight:700;font-size:.84rem;color:#fff;background:var(--ungu,#6d4aff);border-radius:12px;padding:9px 12px}
  .tl-hari{list-style:none;margin:0;padding:0;display:grid;gap:8px}
  .tl-hari a{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px;border-radius:14px;border:1px solid var(--garis);border-left:4px solid var(--ungu,#6d4aff);background:var(--kad,#fff);color:var(--teks);text-decoration:none;min-height:56px}
  .tl-hari a.kini{border-color:var(--hijau,#2ed3a2);box-shadow:0 0 0 2px rgba(46,211,162,.25)}
  .tl-hari a.lepas{opacity:.7}
  .tl-hari .m{font-weight:700;font-variant-numeric:tabular-nums;font-size:.9rem;line-height:1.25}.tl-hari .m small{display:block;font-weight:500;color:var(--kelabu)}
  .tl-hari .k b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tl-hari .k span{font-size:.8rem;color:var(--kelabu)}
  .tl-hari .s{font-size:.74rem;font-weight:700;border-radius:99px;padding:4px 9px;background:var(--garis);white-space:nowrap}
  .tl-hari .s.tulis{background:var(--ungu,#6d4aff);color:#fff}
  .tl-kosong{padding:14px;text-align:center;color:var(--kelabu);font-size:.9rem}
  .tl-togol{margin-top:10px;background:none;border:0;color:var(--ungu,#6d4aff);font:inherit;font-weight:700;font-size:.85rem;padding:8px 0;cursor:pointer}
  .kad.tl-ringkas .ut-jg-potret,.kad.tl-ringkas .ut-jg-lanskap{display:none}
  /* Minggu */
  details.tl-lipat>summary{cursor:pointer;list-style:none;font-weight:700;font-size:.88rem;color:var(--ungu,#6d4aff);padding:12px 0 2px}
  details.tl-lipat>summary::-webkit-details-marker{display:none}
  details.tl-lipat>summary::after{content:" ▾"}details.tl-lipat[open]>summary::after{content:" ▴"}
  .mm-hari .slot{min-height:48px}
  /* Borang RPH */
  html body #app .melekat.tl-bar{width:auto;left:0;right:0}
  html body #app .melekat.tl-bar .baris{flex-wrap:nowrap;gap:6px;justify-content:stretch}
  html body #app .melekat.tl-bar .baris>.btn{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;padding:12px 8px;font-size:.86rem}
  html body #app .melekat.tl-bar .baris>.tl-lagi{flex:0 0 48px}
  .tl-menu{position:absolute;right:8px;bottom:calc(100% + 8px);display:grid;gap:6px;min-width:220px;padding:8px;border-radius:16px;background:var(--kad,#fff);border:1px solid var(--garis);box-shadow:0 18px 40px -12px rgba(15,18,50,.5)}
  .tl-menu[hidden]{display:none}
  html body #app .tl-menu .btn{width:100%;margin:0;justify-content:flex-start;text-align:left;white-space:normal}
  html body #app .hm-lompat.tl-lekat{position:sticky;top:64px;z-index:6}
}`;
  document.head.append(gaya);

  const tarikhHariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const minitKini = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const keMinit = (t) => { const [h, m] = String(t || "0:0").split(":"); return +h * 60 + +m; };

  /* ---------- 1. Utama ---------- */
  function utama(app) {
    const lepas = app.querySelector("a.um-lepas:not(.tl-besar)");
    if (lepas) {
      const q = new URLSearchParams(lepas.getAttribute("href").split("?")[1] || ""), j = ((typeof S !== "undefined" && S.jadual) || []).find((x) => x.id === q.get("jadual"));
      const jalan = lepas.textContent.includes("🟢");
      if (j) lepas.href = `#kelas-kini?kelas=${encodeURIComponent(j.kelas)}&mula=${String(j.masa_mula).slice(0, 5)}&t=${q.get("t") || tarikhHariIni()}`;
      const b = lepas.querySelector("b"), s = lepas.querySelector("small");
      lepas.innerHTML = `<span>${b ? b.outerHTML : ""}${s ? s.outerHTML : ""}</span><em>${jalan ? "Buka RPH" : "Lihat RPH"} →</em>`;
      lepas.classList.add("tl-besar");
    }
    const jadual = app.querySelector(".ut-jg-potret"), kad = jadual?.closest(".kad");
    if (!kad || kad.dataset.tl) return;
    kad.dataset.tl = "1";
    const th = [...jadual.querySelectorAll("thead th")], k = th.findIndex((x) => x.classList.contains("kini"));
    const n = minitKini();
    const baris = k < 1 ? [] : [...jadual.querySelectorAll("tbody tr")].map((tr) => {
      const masa = tr.cells[0]?.innerText.trim().split(/\s+/) || [], a = tr.cells[k]?.querySelector("a.ut-slot");
      if (!a) return "";
      const [kelas, sub] = (a.getAttribute("aria-label") || a.innerText.replace(/\n/g, ", ")).split(", "), st = a.querySelector(".st")?.textContent.trim() || "";
      const mula = keMinit(masa[0]), tamat = keMinit(masa[1] || masa[0]);
      const kelasKini = mula <= n && n < tamat ? " kini" : tamat <= n ? " lepas" : "";
      const tulis = a.classList.contains("kosong-rph");
      return `<li><a class="${kelasKini.trim()}" href="${a.getAttribute("href")}"><span class="m">${masa[0] || ""}<small>${masa[1] || ""}</small></span>
        <span class="k"><b>${kelas}</b><span>${sub || ""}</span></span><span class="s${tulis ? " tulis" : ""}">${tulis ? "+ Tulis" : st}</span></a></li>`;
    }).filter(Boolean);
    const h2 = kad.querySelector(".ut-kepala h2");
    const senarai = document.createElement("div");
    senarai.className = "tl-senarai";
    senarai.innerHTML = baris.length ? `<ul class="tl-hari">${baris.join("")}</ul>` : `<p class="tl-kosong">Tiada kelas hari ini.</p>`;
    const togol = document.createElement("button");
    togol.type = "button"; togol.className = "tl-togol"; togol.textContent = "Lihat jadual seminggu ▾";
    togol.onclick = () => { const r = kad.classList.toggle("tl-ringkas"); togol.textContent = r ? "Lihat jadual seminggu ▾" : "Sembunyikan jadual seminggu ▴"; senarai.hidden = !r; if (h2) h2.textContent = r ? "Kelas hari ini" : "Jadual minggu ini"; };
    jadual.before(senarai, togol);
    kad.classList.add("tl-ringkas");
    if (h2) { h2.dataset.asal = h2.textContent; h2.textContent = "Kelas hari ini"; }
  }

  /* ---------- 2. Minggu ---------- */
  function minggu(app) {
    const per = app.querySelector(".mm-senarai"), kadHari = per?.closest(".kad"), kadStatus = app.querySelector(".rp-kemajuan")?.closest(".kad");
    if (!kadHari || !kadStatus || kadStatus.dataset.tl) return;
    kadStatus.dataset.tl = "1";
    kadHari.after(kadStatus); // senarai ikut hari dahulu
    const d = document.createElement("details"); d.className = "tl-lipat";
    d.innerHTML = `<summary>Lihat senarai belum / sudah dijana</summary>`;
    [...kadStatus.children].filter((c) => !c.classList.contains("rp-kemajuan")).forEach((c) => d.append(c));
    kadStatus.append(d);
    const kini = per.querySelector(".mm-hari.hari-ini");
    if (kini) setTimeout(() => { const y = kini.getBoundingClientRect().top + scrollY - 72; if (y > 200) scrollTo({ top: y, behavior: "smooth" }); }, 120);
  }

  /* ---------- 3. Borang RPH ---------- */
  function borang(app) {
    const lompat = app.querySelector(".hm-lompat"); if (lompat) lompat.classList.add("tl-lekat");
    const bar = app.querySelector("#fRph .melekat"); if (!bar || bar.dataset.tl) return;
    const baris = bar.querySelector(".baris"); if (!baris) return;
    const utamaB = ["bSimpan", "bHantar"].map((id) => baris.querySelector("#" + id)).filter(Boolean);
    const lain = [...baris.children].filter((b) => b.classList.contains("btn") && !utamaB.includes(b));
    if (!lain.length || !utamaB.length) return;
    bar.dataset.tl = "1"; bar.classList.add("tl-bar"); bar.style.position = bar.style.position || "";
    const menu = document.createElement("div"); menu.className = "tl-menu"; menu.hidden = true; lain.forEach((b) => menu.append(b));
    const lagi = document.createElement("button"); lagi.type = "button"; lagi.className = "btn garis tl-lagi"; lagi.setAttribute("aria-label", "Tindakan lain"); lagi.textContent = "⋯";
    lagi.onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; };
    document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target) && e.target !== lagi) menu.hidden = true; });
    menu.addEventListener("click", () => setTimeout(() => (menu.hidden = true), 0));
    const hantar = baris.querySelector("#bHantar"); if (hantar) hantar.textContent = "📤 Hantar";
    baris.append(lagi); bar.style.position = "sticky"; bar.append(menu);
  }

  /* Kandungan #app dibina semula oleh setiap halaman; jalankan semula selepas ia berubah */
  let t = 0;
  const jalan = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (!kecil()) return;
      const app = document.getElementById("app"); if (!app) return;
      try { const h = hal(); if (h === "utama") utama(app); else if (h === "minggu") minggu(app); else if (h === "rph") borang(app); }
      catch (e) { console.warn("telefon.js", e); }
    }, 60);
  };
  const app = document.getElementById("app");
  if (app) new MutationObserver(jalan).observe(app, { childList: true, subtree: true });
  addEventListener("hashchange", jalan);
})();
