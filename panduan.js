/* Vyrvo RPH — Panduan Pengguna (#panduan)
 * Paparan sahaja. Isi panduan ada dalam panduan-isi.js dan dikongsi dengan PDF (panduan-cetak.html).
 * Dimuatkan selepas app.js dan panduan-isi.js.
 */
"use strict";
(() => {
  const SET = PANDUAN.senarai.map((g) => ({ ...g, topik: PANDUAN.topik(g) }));
  const cariSet = (id) => SET.find((g) => g.topik.some((t) => t.id === id));

  const css = document.createElement("style");
  css.textContent = PANDUAN.css + `
.pd{display:grid;grid-template-columns:280px minmax(0,1fr);gap:16px;align-items:start}
.pd-list{position:sticky;top:12px;padding:12px}
.pd-list input{margin:0 0 10px;width:100%}
.pd-list ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.pd-list button{width:100%;display:flex;gap:10px;align-items:center;text-align:left;border:0;background:none;border-radius:10px;padding:9px 10px;font:inherit;font-size:.88rem;color:var(--teks);cursor:pointer}
.pd-list button:hover{background:rgba(124,108,230,.08)}
.pd-list button[aria-current="true"]{background:var(--ungu);color:#fff}
.pd-list button i{font-style:normal;flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:.72rem;font-weight:700;background:rgba(124,108,230,.12);color:var(--ungu)}
.pd-list button[aria-current="true"] i{background:rgba(255,255,255,.22);color:#fff}
.pd-list button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.pd-hd{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
.pd-hd h2{font-size:1.3rem;margin:0}
.pd-tag{font-size:.7rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;border-radius:99px;padding:4px 10px;background:rgba(124,108,230,.12);color:var(--ungu);white-space:nowrap}
.pd-vid{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000;margin:14px 0 4px}
.pd-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.pd-main h3{margin:24px 0 8px;font-size:1.05rem}
.pd-isi{margin-top:14px;font-size:.94rem}
.pd-isi .pg-pdf{display:none}
.pd-tab{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px}
.pd-tab button{border:1px solid var(--garis);background:var(--kad);color:var(--teks);border-radius:99px;padding:9px 16px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer}
.pd-tab button[aria-pressed="true"]{background:var(--ungu);border-color:var(--ungu);color:#fff}
.pd-tab button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.pd-tab a{margin-left:auto}
.pd-nav{display:flex;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap}
@media (max-width:1180px){.pd-isi .pg-dua{grid-template-columns:1fr}}
@media (max-width:900px){.pd-isi .pg-alir{grid-template-columns:1fr 1fr}.pd-tab a{margin-left:0}.pd{grid-template-columns:1fr}.pd-list{position:static}.pd-list ol{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.pd-list ol{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  const IKON_PD = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h4"/></svg>';
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    const h = location.hash.slice(1).split("?")[0];
    if (!document.querySelector('#sisi a[href="#panduan"]')) {
      const kaki = document.querySelector("#sisi .sisi-nav");
      kaki?.insertAdjacentHTML("beforeend", `<div class="sisi-label">Bantuan</div><a href="#panduan" class="sisi-item ${h === "panduan" ? "aktif" : ""}" title="Panduan Pengguna">${IKON_PD}<span>Panduan Pengguna</span></a>`);
    }
    return r;
  };
  // Skrip dimuat berperingkat; jika menu sisi sudah dibina sebelum fail ini, bina semula supaya semua pautan ada
  addEventListener("load", () => { if (document.querySelector("#sisi .sisi-nav") && !document.querySelector('#sisi a[href="#panduan"]')) binaNav(); });

  let set = null, pilih = null;
  LALUAN.panduan = async () => {
    const q0 = param().t;
    if (q0 && cariSet(q0)) { set = cariSet(q0); pilih = q0; }
    if (!set) { set = SET.find((g) => g.id === ({ penyemak: "penyemak", admin_sekolah: "admin" }[S.profil?.peranan] || "guru")); pilih = set.topik[0].id; }
    app().innerHTML = `<h1>Panduan Pengguna</h1><p class="kecil" style="margin-top:-4px">Langkah demi langkah menggunakan Vyrvo RPH.</p>
      <div class="pd-tab" id="pdTab"></div>
      <div class="pd"><div class="kad pd-list"><input type="search" id="pdCari" placeholder="Cari panduan…" aria-label="Cari panduan"><ol id="pdList"></ol></div>
      <div class="kad pd-main" id="pdMain" tabindex="-1"></div></div>`;
    const teks = (t) => t.bahagian.map((b) => b.t + " " + b.isi).join(" ").replace(/<[^>]+>/g, " ").toLowerCase();
    const senarai = () => {
      const q = $("#pdCari").value.trim().toLowerCase();
      const ada = (q ? SET : [set]).flatMap((g) => g.topik.filter((t) => !q || teks(t).includes(q)).map((t) => [g, t]));
      $("#pdList").innerHTML = ada.map(([g, t]) => `<li><button type="button" data-t="${t.id}" aria-current="${t.id === pilih}"><i>${t.n || "•"}</i><span>${t.t}${q ? `<br><small>${g.nama}</small>` : ""}</span></button></li>`).join("")
        || `<li class="kecil" style="padding:8px">Tiada panduan sepadan.</li>`;
    };
    const papar = (fokus) => {
      const i = set.topik.findIndex((t) => t.id === pilih), t = set.topik[i], prev = set.topik[i - 1], next = set.topik[i + 1];
      $("#pdTab").innerHTML = SET.map((g) => `<button type="button" data-set="${g.id}" aria-pressed="${g === set}">${g.nama}</button>`).join("")
        + (set.tiadaPdf ? "" : `<a class="btn kecil garis" href="panduan-cetak.html?g=${set.id}" target="_blank" rel="noopener">⬇ PDF ${set.tajuk}</a>`);
      $("#pdMain").innerHTML = `
        <div class="pd-hd"><h2>${t.n ? t.n + ". " : ""}${t.t}</h2><span class="pd-tag">${set.nama}</span></div>
        ${t.video ? `<div class="pd-vid"><iframe src="https://www.youtube-nocookie.com/embed/${t.video}?rel=0" title="Video panduan: ${t.t}" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy"></iframe></div>` : ""}
        <div class="pg pd-isi">${i === 0 ? PANDUAN.alir(set.alir) : ""}${t.bahagian.map((b, n) => (n ? `<h3>${b.t}</h3>` : "") + b.isi).join("")}</div>
        <div class="pd-nav">${t.pergi ? `<a class="btn" href="#${t.pergi[0]}">${t.pergi[1]}</a>` : "<span></span>"}
          <span class="baris">${prev ? `<button type="button" class="btn garis" data-t="${prev.id}">← Sebelum</button>` : ""}${next ? `<button type="button" class="btn garis" data-t="${next.id}">Seterusnya →</button>` : ""}</span></div>`;
      senarai();
      if (fokus) { const m = $("#pdMain"); m.focus({ preventScroll: true }); m.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    app().onclick = (e) => {
      const s = e.target.closest(".pd-tab [data-set]"), b = e.target.closest(".pd [data-t]");
      if (s) { set = SET.find((g) => g.id === s.dataset.set); pilih = set.topik[0].id; $("#pdCari").value = ""; papar(false); }
      else if (b) { set = cariSet(b.dataset.t); pilih = b.dataset.t; papar(true); }
    };
    $("#pdCari").oninput = senarai;
    papar(false);
  };
})();
