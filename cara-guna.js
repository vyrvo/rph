/* Vyrvo RPH — butang "? Cara guna" pada setiap halaman
 * Tekan: panel langkah ringkas (tepi di komputer, bawah di telefon). "Tunjukkan pada skrin" menyorot butang sebenar satu demi satu.
 * Isi: cara-guna-isi.js. Kali pertama halaman dibuka, butang berdenyut sekali. Dimuatkan paling akhir.
 */
"use strict";
(() => {
  if (typeof LALUAN === "undefined" || !window.CARA_GUNA) return;
  const gaya = document.createElement("style");
  gaya.textContent = `
html body .cg-btn{display:inline-flex;align-items:center;gap:7px;align-self:flex-start;width:auto;margin:10px 0 0;border:1px solid rgba(255,255,255,.34);background:rgba(255,255,255,.13);color:#fff;border-radius:999px;padding:6px 14px 6px 7px;min-height:34px;font:inherit;font-size:.84rem;font-weight:600;line-height:1.2;cursor:pointer}
html body .cg-btn:hover{background:rgba(255,255,255,.24)}.cg-btn i{font-style:normal;width:21px;height:21px;border-radius:50%;background:#FFC83D;color:#1B1F4B;display:grid;place-items:center;font-weight:800;font-size:.8rem;flex:none}
html body .cg-btn.cg-biasa{background:var(--kad);color:var(--teks);border-color:var(--garis)}.cg-btn.cg-biasa{margin:0 0 14px}.cg-btn:focus-visible{outline:3px solid #FFC83D;outline-offset:2px}
@keyframes cg-denyut{0%,100%{box-shadow:0 0 0 0 rgba(255,200,61,0)}30%{box-shadow:0 0 0 7px rgba(255,200,61,.5)}}.cg-btn.cg-baru{animation:cg-denyut 1.1s ease-out 3}
@media(prefers-reduced-motion:reduce){.cg-btn.cg-baru{animation:none;outline:2px solid #FFC83D;outline-offset:2px}}
html body dialog.cg-panel{margin:0 0 0 auto;padding:0;border:0;width:min(420px,100vw);height:100dvh;max-height:100dvh;max-width:none;border-radius:24px 0 0 24px;background:var(--kad);color:var(--teks);box-shadow:0 20px 60px rgba(17,22,51,.35);overflow:hidden}
.cg-panel[open]{display:flex;flex-direction:column}.cg-panel::backdrop{background:rgba(17,22,51,.45)}
.cg-k{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 20px;border-bottom:1px solid var(--garis)}.cg-k h2{margin:0;font-size:1.12rem;line-height:1.3}
.cg-k button{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid var(--garis);background:none;color:var(--teks);font-size:1rem;cursor:pointer}
.cg-l{list-style:none;margin:0;padding:4px 12px;overflow:auto;flex:1;min-height:0}.cg-l li+li{border-top:1px solid var(--garis)}
.cg-l :is(button,div){display:flex;gap:13px;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;padding:13px 8px;border-radius:12px}.cg-l button{cursor:pointer}.cg-l button:hover{background:color-mix(in srgb,var(--ungu) 7%,transparent)}
.cg-l i{flex:none;width:28px;height:28px;border-radius:50%;background:var(--ungu);color:#fff;font-style:normal;font-weight:700;font-size:.86rem;display:grid;place-items:center}
.cg-l span{min-width:0}.cg-l b{display:block;font-size:.95rem;line-height:1.35}.cg-l small{display:block;font-size:.87rem;color:var(--kelabu);line-height:1.5;margin-top:2px}
.cg-f{padding:14px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--garis);display:flex;gap:9px;flex-wrap:wrap}.cg-f .btn{flex:1 1 auto;justify-content:center;text-align:center;margin:0}
.cg-panel button:focus-visible,.cg-buih button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
@media(max-width:700px){html body dialog.cg-panel{margin:auto 0 0;width:100vw;height:fit-content;max-height:86dvh;border-radius:24px 24px 0 0}}
.cg-tutup{position:fixed;inset:0;z-index:9000;background:transparent}.cg-tutup.gelap{background:rgba(17,22,51,.62)}
.cg-sorot{position:fixed;z-index:9001;border-radius:14px;box-shadow:0 0 0 200vmax rgba(17,22,51,.62);outline:3px solid #FFC83D;pointer-events:none}
.cg-buih{position:fixed;z-index:9002;width:min(370px,calc(100vw - 28px));background:var(--kad);color:var(--teks);border-radius:18px;padding:17px 18px;box-shadow:0 16px 50px rgba(0,0,0,.38)}
.cg-buih b{display:block;font-size:1rem;line-height:1.35}.cg-buih p{margin:5px 0 14px;font-size:.92rem;line-height:1.5}
.cg-r{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.82rem;color:var(--kelabu)}.cg-r>div{display:flex;gap:7px}.cg-r .btn{margin:0;min-height:38px}
.cg-x{position:absolute;top:9px;right:9px;width:34px;height:34px;border:0;border-radius:10px;background:none;color:var(--kelabu);font-size:.95rem;cursor:pointer}.cg-buih b{padding-right:30px}
@media print{.cg-btn,.cg-tutup,.cg-sorot,.cg-buih{display:none!important}}`;
  document.head.append(gaya);

  const en = () => window.I18N?.bahasa?.() === "en", T = (bm, e) => (en() ? e : bm);
  const isi = (k) => { const g = CARA_GUNA[k], i = en() ? 1 : 0; return g && { k, tajuk: g.t[i], p: g.p, s: g.s.map((x) => ({ t: x[i * 2], x: x[i * 2 + 1], el: x[4] })) }; };
  // Halaman semasa → kunci dalam CARA_GUNA
  function kunci() {
    const [h0, q] = location.hash.slice(1).split("?"), h = h0 || "utama", p = new URLSearchParams(q || "");
    if (h === "semakan") return "semakan-" + (document.querySelector("#app .rh-panel [data-rh].aktif")?.dataset.rh || "semak");
    if (h === "sekolah") { const t = document.querySelector("#app .sek-menu a.aktif")?.getAttribute("href")?.split("t=")[1]; return "sekolah-" + (t || p.get("t") || "guru"); }
    if (h === "karakter" && document.querySelector("#fLk")) return "karakter-borang";
    if (h === "rph" && document.querySelector("#rkRpt")) return "rph-karakter";
    return LALUAN[h] ? h : "utama";
  }
  const nampak = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const cari = (sel) => { for (const s of sel ? sel.split(/,(?![^(]*\))/) : []) { const e = [...document.querySelectorAll(s)].find(nampak); if (e) return e; } return null; };

  /* ---------- Butang ---------- */
  function pasang(biasa) {
    const akar = document.querySelector("#app"); if (!akar) return;
    const g = isi(kunci()), sedia = akar.querySelector(".cg-btn");
    if (!g) return sedia?.remove();
    const hero = akar.querySelector(".ut-hero h1"), h1 = akar.querySelector(".hm-kepala .hm-teks h1") || hero;
    if (!h1) { // halaman tanpa sepanduk (cth. terus dibuka sebelum semua modul sedia)
      const x = akar.querySelector("h1"); if (!biasa || !x || sedia) return;
      let blok = x; while (blok.parentElement !== akar) blok = blok.parentElement;
      return blok.after(butang(g, " cg-biasa"));
    }
    const induk = h1.parentElement; if (sedia?.parentElement === induk) return;
    sedia?.remove();
    (hero ? [...induk.children].at(-1) : [...induk.children].filter((x) => x.matches("h1,p")).at(-1) || h1).after(butang(g, ""));
  }
  function butang(g, kelas) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cg-btn no-print no-i18n" + kelas; b.innerHTML = `<i aria-hidden="true">?</i><span>${T("Cara guna", "How to use")}</span>`;
    b.onclick = () => { b.classList.remove("cg-baru"); panel(isi(kunci())); };
    const ingat = "vyrvo-cg-" + g.k.split("-")[0];
    try { if (!localStorage.getItem(ingat)) { b.classList.add("cg-baru"); localStorage.setItem(ingat, "1"); } } catch { /* storan disekat */ }
    return b;
  }

  /* ---------- Panel langkah ---------- */
  function panel(g) {
    if (!g) return;
    let d = document.querySelector("dialog.cg-panel");
    if (!d) { d = document.createElement("dialog"); d.className = "cg-panel no-print no-i18n"; d.setAttribute("aria-labelledby", "cgT"); document.body.append(d); }
    d.innerHTML = `<div class="cg-k"><h2 id="cgT">${T("Cara guna", "How to use")}: ${esc(g.tajuk)}</h2><button type="button" data-tutup aria-label="${T("Tutup", "Close")}">✕</button></div>
      <ol class="cg-l">${g.s.map((s, i) => { const e = s.el && cari(s.el) ? "button" : "div"; return `<li><${e}${e === "button" ? ` type="button" data-i="${i}"` : ""}><i>${i + 1}</i><span><b>${esc(s.t)}</b><small>${esc(s.x)}</small></span></${e}></li>`; }).join("")}</ol>
      <div class="cg-f"><button type="button" class="btn" data-i="0">${T("Tunjukkan pada skrin", "Show me on screen")}</button><a class="btn garis" href="#panduan?t=${g.p}" data-tutup>${T("Panduan penuh", "Full guide")}</a></div>`;
    d.onclick = (e) => {
      const i = e.target.closest("[data-i]")?.dataset.i;
      if (i !== undefined) { d.close(); lawatan(g, +i); } else if (e.target === d || e.target.closest("[data-tutup]")) d.close();
    };
    if (!d.open) d.showModal();
  }

  /* ---------- Tunjuk pada skrin ---------- */
  let henti = null;
  function lawatan(g, mula) {
    henti?.();
    const asalFokus = document.querySelector("#app .cg-btn"), lapik = document.createElement("div"), sorot = document.createElement("div"), buih = document.createElement("div");
    lapik.className = "cg-tutup no-print"; sorot.className = "cg-sorot no-print"; buih.className = "cg-buih no-print no-i18n"; buih.setAttribute("role", "dialog"); buih.setAttribute("aria-live", "polite");
    document.body.append(lapik, sorot, buih);
    let i = mula, e = null, hidup = true, lama = "";
    const letak = () => {
      if (!hidup) return; requestAnimationFrame(letak);
      if (e && !e.isConnected) e = cari(g.s[i].el);
      const r = e?.getBoundingClientRect(), W = innerWidth, H = innerHeight, b = buih.getBoundingClientRect(), k = [r?.x, r?.y, r?.width, r?.height, W, H, b.height, i].map(Math.round).join();
      if (k === lama) return; lama = k;
      lapik.classList.toggle("gelap", !r); sorot.hidden = !r;
      if (!r) { buih.style.left = (W - b.width) / 2 + "px"; buih.style.top = (H - b.height) / 2 + "px"; return; }
      const a = Math.max(6, r.top - 7), z = Math.min(H - 6, r.bottom + 7), x = Math.max(4, r.left - 7), x2 = Math.min(W - 4, r.right + 7);
      Object.assign(sorot.style, { left: x + "px", top: a + "px", width: x2 - x + "px", height: Math.max(0, z - a) + "px" });
      const y = z + 14 + b.height < H - 8 ? z + 14 : a - 14 - b.height > 8 ? a - 14 - b.height : H - b.height - 14;
      buih.style.top = y + "px"; buih.style.left = Math.min(Math.max(14, x), W - b.width - 14) + "px";
    };
    const papar = () => {
      const s = g.s[i], akhir = i === g.s.length - 1; e = cari(s.el);
      buih.innerHTML = `<button type="button" class="cg-x" data-k="tutup" aria-label="${T("Tutup", "Close")}">✕</button><b>${esc(s.t)}</b><p>${esc(s.x)}</p><div class="cg-r"><span>${T(`Langkah ${i + 1} daripada ${g.s.length}`, `Step ${i + 1} of ${g.s.length}`)}</span><div>${i ? `<button type="button" class="btn kecil garis" data-k="kembali">${T("Kembali", "Back")}</button>` : ""}<button type="button" class="btn kecil" data-k="${akhir ? "tutup" : "terus"}">${akhir ? T("Selesai", "Done") : T("Seterusnya", "Next")}</button></div></div>`;
      // Halaman digulir supaya bahagian itu kelihatan; bahagian tinggi bermula di atas
      if (e) { const r = e.getBoundingClientRect(), tinggi = r.height > innerHeight * 0.5; scrollTo({ top: Math.max(0, scrollY + r.top - (tinggi ? 90 : innerHeight * 0.3)), behavior: "instant" }); if (e.getBoundingClientRect().left < 0 || e.getBoundingClientRect().right > innerWidth) e.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" }); }
      lama = ""; buih.querySelector(".btn:last-child").focus({ preventScroll: true });
    };
    const gerak = (k) => { if (k === "tutup") return henti(); i = Math.min(g.s.length - 1, Math.max(0, i + (k === "terus" ? 1 : -1))); papar(); };
    const kekunci = (x) => {
      if (x.key === "Escape") { x.preventDefault(); henti(); } else if (x.key === "ArrowRight" && i < g.s.length - 1) gerak("terus"); else if (x.key === "ArrowLeft") gerak("kembali");
      else if (x.key === "Tab") { const f = [...buih.querySelectorAll("button")], n = f.indexOf(document.activeElement); x.preventDefault(); f[(n + (x.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    };
    henti = () => { hidup = false; henti = null; removeEventListener("keydown", kekunci, true); [lapik, sorot, buih].forEach((n) => n.remove()); asalFokus?.isConnected && asalFokus.focus({ preventScroll: true }); };
    buih.onclick = (x) => { const k = x.target.closest("[data-k]")?.dataset.k; if (k) gerak(k); };
    lapik.onclick = () => henti?.();
    addEventListener("keydown", kekunci, true); papar(); letak();
  }
  addEventListener("hashchange", () => { henti?.(); document.querySelector("dialog.cg-panel")?.close(); });

  /* Halaman dilukis semula oleh banyak modul: pasang semula butang setiap kali isi #app berubah */
  let tunggu = 0, lewat = 0;
  const jadual = () => { clearTimeout(tunggu); tunggu = setTimeout(pasang, 60); clearTimeout(lewat); lewat = setTimeout(pasang, 900, true); };
  const mula = () => { const a = document.querySelector("#app"); if (!a) return; new MutationObserver(jadual).observe(a, { childList: true }); jadual(); };
  mula(); addEventListener("load", jadual);
  window.CARA_GUNA_UJI = { kunci, cari, isi };
})();
