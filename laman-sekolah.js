// Pautan kembali ke laman utama sekolah di menu sisi (tetapan Sekolah → pautan_laman)
(() => {
  const ikonL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14 21 3M15 3h6v6M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>';
  const e = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TEMA = ["lavender", "navy", "zamrud", "plum", "malam"];
  const terapTema = (t) => {
    if (!document.body) return;
    t = TEMA.includes(t) ? t : "lavender";
    TEMA.forEach((x) => document.body.classList.toggle("tema-" + x, x === t && x !== "lavender"));
    window.gunaTema?.();
    try { localStorage.setItem("vyrvo-tema-warna", t); } catch {}
    warnaBarStatus();
  };
  // Paparan telefon ikut tema warna sekolah: bar atas, butang +, lapik dan bar status telefon
  const css = document.createElement("style");
  css.textContent = "@media (max-width:900px){.bar:not([hidden]){background:var(--malam)}.lapik{background:rgba(0,0,0,.4)}}" +
    ".fab{background:linear-gradient(135deg,var(--ungu),var(--ungu2))!important}";
  document.head.append(css);
  const warnaBarStatus = () => {
    if (!document.body) return;
    const w = getComputedStyle(document.body).getPropertyValue("--malam").trim() || "#3E4A7A";
    const m = document.querySelector('meta[name="theme-color"]');
    if (m && m.getAttribute("content") !== w) m.setAttribute("content", w);
  };
  window.warnaBarStatus = warnaBarStatus;
  window.terapTema = terapTema;
  const pasang = () => {
    if (typeof S !== "undefined" && S.sekolah) terapTema(S.sekolah.tema_warna);
    const sisi = document.getElementById("sisi"); if (!sisi) return;
    const pl = (typeof S !== "undefined" && S.sekolah?.pautan_laman) || null;
    const ada = sisi.querySelector(".sisi-laman");
    const sah = pl?.aktif && /^https?:\/\//i.test(pl.url || "");
    const tajuk = (pl?.tajuk || "").trim() || "Laman sekolah";
    if (!sah) { ada?.remove(); return; }
    if (ada && ada.getAttribute("href") === pl.url && ada.title === tajuk) return;
    ada?.remove();
    const nav = sisi.querySelector(".sisi-nav"); if (!nav) return;
    nav.insertAdjacentHTML("beforebegin", `<a href="${e(pl.url)}" target="_blank" rel="noopener" class="sisi-item sisi-laman" title="${e(tajuk)}">${ikonL}<span>${e(tajuk)}</span></a>`);
  };
  const mula = () => { try { const m = localStorage.getItem("vyrvo-tema"); if (m && !["auto", "gelap", "cerah"].includes(m)) localStorage.setItem("vyrvo-tema", "auto"); } catch {} try { terapTema(localStorage.getItem("vyrvo-tema-warna")); } catch {} const sisi = document.getElementById("sisi"); if (!sisi) return; new MutationObserver(pasang).observe(sisi, { childList: true }); pasang(); };
  // Suis gelap/cerah menetapkan semula warna bar status; ikut tema semula
  const ikutKelas = () => { if (document.body) new MutationObserver(() => warnaBarStatus()).observe(document.body, { attributes: true, attributeFilter: ["class"] }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => { mula(); ikutKelas(); }) : (mula(), ikutKelas());
  window.addEventListener("hashchange", () => setTimeout(pasang, 50));
})();
