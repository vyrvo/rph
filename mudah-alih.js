/* Vyrvo RPH — Pengalaman aplikasi mudah alih
 * - Bar navigasi bawah + butang terapung (+) di telefon; borang RPH boleh dilipat; Minggu jadi senarai ikut hari (leret kiri/kanan tukar minggu)
 * - Sepanduk pasang aplikasi (PWA), mod gelap (auto/gelap/cerah), tarik-ke-bawah muat semula, sepanduk luar talian + draf RPH disimpan dalam telefon
 * - Getaran ringan, kongsi RPH (Web Share), input suara 🎤 pada ruangan teks, notis versi baharu, peralihan halaman
 * - Skrin pembuka ada dalam index.html (#pembuka) dan ditutup di sini apabila aplikasi siap.
 * Dimuatkan paling akhir.
 */
"use strict";
(() => {
  const telefon = () => matchMedia("(max-width:900px)").matches;
  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } };
  const baca = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const getar = (p = 12) => { try { navigator.vibrate?.(p); } catch { /* */ } };
  const halaman = () => location.hash.slice(1).split("?")[0] || "utama";

  /* ---------- Teks dwibahasa untuk unsur mudah alih ---------- */
  const EN = {
    "Lagi": "More", "Navigasi": "Navigation", "Tulis RPH hari ini": "Write today's lesson plan",
    "← leret untuk tukar minggu →": "← swipe to change week →", "Draf belum disimpan dijumpai": "Unsaved draft found", "Pulihkan": "Restore", "Draf dipulihkan": "Draft restored", "Tutup": "Close",
    "📤 Kongsi": "📤 Share", "Taip dengan suara": "Type by voice", "Mikrofon tidak dapat digunakan": "Microphone unavailable",
    "Kembali dalam talian": "Back online", "📴 Tiada internet — perubahan disimpan dalam telefon sebagai draf": "📴 No internet — changes are saved on this phone as a draft",
    "Pasang Vyrvo RPH": "Install Vyrvo RPH", "Pasang": "Install", "Buka terus dari skrin utama telefon, seperti aplikasi": "Open straight from your home screen, like an app",
    "Tekan ikon Kongsi ⬆️ kemudian “Add to Home Screen”": "Tap the Share icon ⬆️ then “Add to Home Screen”", "Vyrvo RPH dipasang 🎉": "Vyrvo RPH installed 🎉",
    "Versi baharu tersedia ✨": "New version available ✨", "Muat semula untuk guna ciri terkini": "Reload to get the latest features",
    "Tema: auto / gelap / cerah": "Theme: auto / dark / light", "Tema: ikut telefon": "Theme: follow phone", "Tema: gelap": "Theme: dark", "Tema: cerah": "Theme: light",
    "Minggu": "Week", "Jadual": "Timetable", "Muat semula": "Reload", "← leret untuk tukar week →": "← swipe to change week →",
  };
  if (window.I18N?.bahasa?.() === "en") {
    const tukar = (n) => { const v = n.nodeValue?.trim(); if (v && EN[v]) n.nodeValue = n.nodeValue.replace(v, EN[v]); };
    const atr = (el) => ["title", "aria-label"].forEach((a) => { const v = el.getAttribute?.(a); if (v && EN[v]) el.setAttribute(a, EN[v]); });
    const proses = (akar) => {
      if (akar.nodeType === 3) return tukar(akar);
      if (akar.nodeType !== 1 || akar.closest("textarea,input,#cetak,.tp-kertas")) return;
      atr(akar); akar.querySelectorAll("[title],[aria-label]").forEach(atr);
      const w = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) tukar(n);
    };
    new MutationObserver((ms) => ms.forEach((m) => m.type === "characterData" ? tukar(m.target) : m.addedNodes.forEach(proses))).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  const css = document.createElement("style");
  css.textContent = `
/* ---- Navigasi bawah & butang terapung ---- */
.nav-bawah{display:none}
@media (max-width:900px){
  body.ada-sisi .nav-bawah{position:fixed;left:0;right:0;bottom:0;z-index:22;display:grid;grid-template-columns:repeat(5,1fr);background:rgba(255,255,255,.97);backdrop-filter:blur(10px);
    border-top:1px solid var(--garis);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
  .nav-bawah a,.nav-bawah button{display:flex;flex-direction:column;align-items:center;gap:2px;font:600 .66rem Sora,sans-serif;color:var(--kelabu);text-decoration:none;background:none;border:0;padding:4px 0;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .nav-bawah .aktif{color:var(--ungu)}
  .nav-bawah .aktif svg{transform:translateY(-1px)}
  .nav-bawah b{position:absolute;margin-left:18px;margin-top:-2px;background:var(--kuning);color:var(--malam);font-size:.6rem;border-radius:99px;padding:0 5px}
  body.ada-sisi main{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}
  .fab{position:fixed;right:16px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:21;width:54px;height:54px;border-radius:18px;display:grid;place-items:center;
    background:linear-gradient(135deg,var(--ungu),#8b6dff);color:#fff;font-size:28px;text-decoration:none;box-shadow:0 10px 24px rgba(109,74,255,.4);transition:transform .15s}
  .fab:active{transform:scale(.92)}
  .fab[hidden]{display:none!important}
  .melekat{bottom:calc(64px + env(safe-area-inset-bottom))!important}
  .toast{bottom:calc(82px + env(safe-area-inset-bottom))!important}
  .toast:not(.tunjuk){opacity:0;visibility:hidden}
  /* sentuhan lebih besar & elak zum automatik iOS */
  input,select,textarea{font-size:16px!important}
  .btn{min-height:42px}.btn.kecil{min-height:36px}
  h1{font-size:1.3rem}
  .kad{padding:14px;border-radius:16px}
  /* kad borang RPH boleh dilipat */
  #fRph .kad>h2,#fRph .kad>.baris:first-child h2{cursor:pointer;user-select:none}
  #fRph .kad>h2::after,#fRph .kad>.baris:first-child h2::after{content:"▾";margin-left:6px;font-size:.8em;color:var(--kelabu);display:inline-block;transition:transform .2s}
  #fRph .kad.kuncup>h2::after,#fRph .kad.kuncup>.baris:first-child h2::after{transform:rotate(-90deg)}
  #fRph .kad.kuncup>*:not(h2):not(.baris:first-child){display:none}
}
/* ---- Minggu: senarai ikut hari ---- */
.mm-senarai{display:none}
@media (max-width:700px){
  .mm-ada .jadual-minggu{display:none}
  .mm-ada .mm-senarai{display:block}
  .mm-hari{margin-bottom:12px}
  .mm-hari>h3{font-size:.82rem;font-weight:700;color:var(--kelabu);text-transform:uppercase;letter-spacing:.05em;margin:0 0 6px;display:flex;justify-content:space-between}
  .mm-hari.hari-ini>h3{color:var(--ungu)}
  .mm-hari .slot{padding:10px 12px;margin-bottom:6px}
  .mm-petua{font-size:.72rem;color:var(--kelabu);text-align:center;margin:-4px 0 10px}
}
/* ---- Tarik untuk muat semula ---- */
.tarik{position:fixed;left:50%;top:8px;z-index:40;width:38px;height:38px;margin-left:-19px;border-radius:50%;background:#fff;box-shadow:0 4px 14px rgba(17,22,51,.2);
  display:grid;place-items:center;transform:translateY(-60px);transition:transform .2s;color:var(--ungu)}
.tarik svg{transition:transform .1s}
.tarik.pusing svg{animation:pusing .8s linear infinite}
@keyframes pusing{to{transform:rotate(360deg)}}
/* ---- Sepanduk ---- */
.sepanduk{position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:45;max-width:520px;margin:0 auto;background:var(--malam);color:#fff;border-radius:16px;
  padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 14px 40px rgba(0,0,0,.3);font-size:.86rem;animation:naik .3s ease}
@media (max-width:900px){body.ada-sisi .sepanduk{bottom:calc(76px + env(safe-area-inset-bottom))}}
.sepanduk img{width:36px;height:36px}
.sepanduk div{flex:1;min-width:0}.sepanduk small{display:block;color:#b9bedf;font-size:.74rem}
.sepanduk .btn{padding:8px 12px;min-height:0}
.sepanduk .tutup{background:none;border:0;color:#b9bedf;font-size:18px;cursor:pointer;padding:4px}
@keyframes naik{from{transform:translateY(30px);opacity:0}}
.luar-talian{position:fixed;top:0;left:0;right:0;z-index:60;background:#E5484D;color:#fff;text-align:center;font:600 .8rem Sora,sans-serif;padding:calc(6px + env(safe-area-inset-top)) 10px 6px}
/* ---- Mikrofon ---- */
.mik{position:absolute;right:8px;bottom:8px;width:34px;height:34px;border-radius:50%;border:1px solid var(--garis);background:#fff;cursor:pointer;display:grid;place-items:center;font-size:16px;z-index:2}
.mik.dengar{background:var(--merah);color:#fff;border-color:var(--merah);animation:denyut 1s infinite}
@keyframes denyut{50%{box-shadow:0 0 0 8px rgba(229,72,77,.2)}}
.ada-mik{position:relative}.ada-mik textarea{padding-right:48px}
/* ---- Peralihan halaman ---- */
#app.masuk-hal>*{animation:halMasuk .28s ease both}
@keyframes halMasuk{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){#app.masuk-hal>*{animation:none}}
/* ---- Suis tema ---- */
.tema-suis{display:inline-grid;place-items:center;width:32px;height:28px;margin:6px 0 8px 0;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#cfd3ef;cursor:pointer;font-size:14px;vertical-align:top}
.sisi-kaki .tema-baris{display:flex;gap:6px;align-items:center;padding:0 12px}
.sisi-kaki .tema-baris .i18n-suis{margin:6px 0 8px}
body.sisi-kecil .sisi .tema-baris{display:none}
/* ---- Mod gelap ---- */
body.gelap{--latar:#0e1230;--kad:#171c40;--garis:#2b3163;--teks:#e7e9f7;--kelabu:#9aa0c8;--bayang:0 1px 2px rgba(0,0,0,.3),0 6px 18px rgba(0,0,0,.25);color-scheme:dark}
body.gelap input,body.gelap select,body.gelap textarea{background:#11163a;color:var(--teks);border-color:var(--garis)}
body.gelap .btn.garis,body.gelap .btn.merah{background:#1d2350;color:var(--teks);border-color:var(--garis)}
body.gelap .jadual-minggu th,body.gelap .jadual-minggu td{background:var(--kad)}
body.gelap .jadual-minggu th{background:#20265a}
body.gelap .slot{background:#262a63;color:var(--teks)}
body.gelap .slot.ada{background:#123a35}
body.gelap .melekat{background:rgba(14,18,48,.95)}
body.gelap .nav-bawah{background:rgba(18,22,56,.97)}
body.gelap .chip{background:#20265a;color:var(--teks);border-color:var(--garis)}
body.gelap .chip.pilih{background:var(--ungu);color:#fff}
body.gelap .mik{background:#1d2350;color:var(--teks)}
body.gelap .tarik{background:#20265a}
body.gelap .toast{border:1px solid #3a4180}
body.gelap table th{color:var(--teks)}
body.gelap .tp-kertas,body.gelap .tp-kertas *{color-scheme:light}
body.gelap .mp1-nota{background:#123a35;border-color:#1f5b50;color:#bff3e1}
body.gelap .gy-tema button,body.gelap .gy-susun button{background:#1d2350;color:var(--teks)}
`;
  document.head.append(css);

  /* ---------- Tema (auto / gelap / cerah) ---------- */
  // Lalai: cerah. "auto" lama (lalai dahulu) dibuang sekali supaya semua pengguna bermula dengan mod cerah.
  try { if (!localStorage.getItem("vyrvo-tema-v2")) { if (localStorage.getItem("vyrvo-tema") === "auto") localStorage.removeItem("vyrvo-tema"); localStorage.setItem("vyrvo-tema-v2", "1"); } } catch { /* */ }
  const tema = () => { const t = baca("vyrvo-tema"); return ["auto", "gelap", "cerah"].includes(t) ? t : "cerah"; };
  const gunaTema = () => {
    const t = tema(), gelap = t === "gelap" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.body.classList.toggle("gelap", gelap);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#111633");
  };
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", gunaTema);
  window.gunaTema = gunaTema;   // dipanggil semula oleh laman-sekolah.js
  gunaTema();
  const ikonTema = () => ({ auto: "🌓", gelap: "🌙", cerah: "☀️" }[tema()]);

  /* ---------- Navigasi bawah, FAB, suis tema ---------- */
  const NAV = [["utama", "Utama"], ["minggu", "Minggu"], ["jadual", "Jadual"], ["rpt", "RPT"]];
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    const h = halaman();
    let nb = document.querySelector(".nav-bawah");
    if (!nb) { nb = document.createElement("nav"); nb.className = "nav-bawah no-print"; nb.setAttribute("aria-label", "Navigasi"); document.body.append(nb); }
    nb.innerHTML = NAV.map(([k, l]) => `<a href="#${k}" class="${h === k || (k === "minggu" && ["rph", "arkib"].includes(h)) ? "aktif" : ""}">${ikon(k === "rpt" ? "rpt" : k)}<span>${l}</span></a>`).join("")
      + `<button type="button" id="nbLagi" class="${["semakan", "semak", "sekolah", "akaun", "takwim"].includes(h) ? "aktif" : ""}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>Lagi</span>${S.bilSemakan ? `<b>${S.bilSemakan}</b>` : ""}</button>`;
    nb.querySelector("#nbLagi").onclick = () => { getar(8); document.body.classList.add("sisi-buka"); };
    // FAB
    let fab = document.querySelector(".fab");
    if (!fab) { fab = document.createElement("a"); fab.className = "fab no-print"; fab.setAttribute("aria-label", "Tulis RPH hari ini"); fab.textContent = "+"; document.body.append(fab); }
    fab.href = `#rph?t=${iso(new Date())}`;
    fab.hidden = !["utama", "minggu", "arkib"].includes(h);
    // Suis tema di sebelah BM | EN
    const kaki = document.querySelector("#sisi .sisi-kaki");
    if (kaki && !kaki.querySelector(".tema-suis")) {
      const baris = document.createElement("div"); baris.className = "tema-baris";
      const sw = kaki.querySelector(".i18n-suis"); if (sw) baris.append(sw);
      baris.insertAdjacentHTML("beforeend", `<button type="button" class="tema-suis" title="Tema: auto / gelap / cerah">${ikonTema()}</button>`);
      kaki.prepend(baris);
      baris.querySelector(".tema-suis").onclick = (e) => {
        const seterus = { cerah: "gelap", gelap: "auto", auto: "cerah" }[tema()];
        simpan("vyrvo-tema", seterus); gunaTema(); e.currentTarget.textContent = ikonTema(); getar(8);
        toast(`Tema: ${{ auto: "ikut telefon", gelap: "gelap", cerah: "cerah" }[seterus]}`);
      };
    }
    return r;
  };
  window.addEventListener("hashchange", () => {
    document.querySelectorAll(".nav-bawah a").forEach((a) => a.classList.toggle("aktif", a.getAttribute("href") === "#" + halaman() || (a.getAttribute("href") === "#minggu" && ["rph", "arkib"].includes(halaman()))));
    const fab = document.querySelector(".fab"); if (fab) fab.hidden = !["utama", "minggu", "arkib"].includes(halaman());
    document.body.classList.remove("sisi-buka");
    const app = document.getElementById("app"); app.classList.remove("masuk-hal"); void app.offsetWidth; app.classList.add("masuk-hal");
  });

  /* ---------- Minggu: senarai ikut hari + leret ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const jd = document.querySelector("#app .jadual-minggu"); if (!jd || jd.parentElement.querySelector(".mm-senarai")) return r0;
    const th = [...jd.rows[0].cells], td = [...(jd.rows[1]?.cells || [])], hariIni = iso(new Date());
    const m = +(document.getElementById("pilihM")?.value || 0);
    const senarai = document.createElement("div"); senarai.className = "mm-senarai";
    senarai.innerHTML = `<p class="mm-petua">← leret untuk tukar minggu →</p>`;
    th.forEach((h, i) => {
      const tkh = (typeof tarikhHari === "function" && m) ? tarikhHari(m, hariSekolah()[i]) : "";
      const blok = document.createElement("section"); blok.className = "mm-hari" + (tkh === hariIni ? " hari-ini" : "");
      blok.innerHTML = `<h3><span>${h.childNodes[0]?.textContent || ""}</span><span>${h.querySelector(".kecil")?.textContent || ""}</span></h3>`;
      if (td[i]) blok.append(...td[i].childNodes);
      senarai.append(blok);
    });
    // Desktop masih guna jadual: pulangkan nod apabila skrin dibesarkan
    jd.parentElement.append(senarai); jd.parentElement.classList.add("mm-ada");
    const pulih = () => { if (!telefon() && !matchMedia("(max-width:700px)").matches) { th.forEach((_, i) => td[i]?.append(...[...senarai.children[i + 1].childNodes].slice(1))); senarai.remove(); jd.parentElement.classList.remove("mm-ada"); removeEventListener("resize", pulih); } };
    addEventListener("resize", pulih);
    return r0;
  };
  let sx = 0, sy = 0, st = 0;
  document.addEventListener("touchstart", (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (halaman() !== "minggu" || document.body.classList.contains("sisi-buka") || e.target.closest("input,textarea,select,.jadual-minggu")) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 600 || Math.abs(dx) < 80 || Math.abs(dy) > 60) return;
    const sel = document.getElementById("pilihM"); if (!sel) return;
    const m = +sel.value + (dx < 0 ? 1 : -1);
    if (m >= 1 && m <= sel.options.length) { getar(8); location.hash = `#minggu?m=${m}`; }
  }, { passive: true });

  /* ---------- Tarik untuk muat semula ---------- */
  const tarik = document.createElement("div"); tarik.className = "tarik no-print";
  tarik.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>`;
  document.body.append(tarik);
  let ty = null, jarak = 0;
  document.addEventListener("touchstart", (e) => {
    ty = scrollY <= 0 && !document.body.classList.contains("sisi-buka") && document.body.classList.contains("ada-sisi") && !e.target.closest("dialog,textarea,.tp-kertas") ? e.touches[0].clientY : null; jarak = 0;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (ty == null) return; jarak = Math.max(0, e.touches[0].clientY - ty);
    if (scrollY > 0) { ty = null; tarik.style.transform = ""; return; }
    tarik.style.transform = `translateY(${Math.min(jarak * 0.5, 70) - 60}px)`; tarik.firstChild.style.transform = `rotate(${jarak * 2}deg)`;
  }, { passive: true });
  document.addEventListener("touchend", async () => {
    if (ty == null) return; ty = null;
    if (jarak > 110 && typeof laluan === "function") {
      getar(10); tarik.classList.add("pusing"); tarik.style.transform = "translateY(10px)";
      try { await laluan(); } finally { setTimeout(() => { tarik.classList.remove("pusing"); tarik.style.transform = ""; }, 300); }
    } else tarik.style.transform = "";
  });

  /* ---------- Getaran pada toast ---------- */
  const asalToast = toast;
  toast = function (m, ralat = false) { getar(ralat ? [30, 40, 30] : 12); return asalToast(m, ralat); };

  /* ---------- Editor RPH: lipat kad, draf luar talian, kongsi, suara ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const f = document.getElementById("fRph"); if (!f) return r0;
    // Lipat kad (telefon)
    f.querySelectorAll(".kad").forEach((k) => {
      const h = k.querySelector(":scope>h2") || k.querySelector(":scope>.baris:first-child h2");
      if (h) h.addEventListener("click", (e) => { if (!telefon() || e.target.closest("button")) return; k.classList.toggle("kuncup"); getar(6); });
    });
    // Draf dalam telefon (dipulihkan jika halaman ditutup / tiada internet)
    const kunci = "vyrvo-draf-" + (param().id || `baru-${param().jadual || ""}-${param().t || ""}`);
    const medan = () => [...f.querySelectorAll("input[name],textarea[name],select[name]")];
    const ada = baca(kunci);
    if (ada) {
      try {
        const d = JSON.parse(ada);
        if (Date.now() - d.masa < 7 * 864e5 && medan().some((el) => d.v[el.name] != null && String(d.v[el.name]) !== String(el.type === "checkbox" ? el.checked : el.value))) {
          const s = document.createElement("div"); s.className = "sepanduk";
          s.innerHTML = `<div><b>Draf belum disimpan dijumpai</b><small>${new Date(d.masa).toLocaleString("ms-MY")}</small></div><button type="button" class="btn kecil">Pulihkan</button><button type="button" class="tutup" aria-label="Tutup">✕</button>`;
          document.body.append(s);
          s.querySelector(".btn").onclick = () => { medan().forEach((el) => { if (d.v[el.name] == null) return; if (el.type === "checkbox") el.checked = d.v[el.name]; else el.value = d.v[el.name]; }); s.remove(); toast("Draf dipulihkan"); };
          s.querySelector(".tutup").onclick = () => { s.remove(); simpan(kunci, ""); };
          setTimeout(() => s.remove(), 15000);
        }
      } catch { /* */ }
    }
    let tt;
    f.addEventListener("input", () => { clearTimeout(tt); tt = setTimeout(() => simpan(kunci, JSON.stringify({ masa: Date.now(), v: Object.fromEntries(medan().map((el) => [el.name, el.type === "checkbox" ? el.checked : el.value])) })), 600); });
    f.addEventListener("submit", () => setTimeout(() => { if (navigator.onLine) simpan(kunci, ""); }, 1500));
    // Kongsi
    const cetak = document.getElementById("bCetak");
    if (cetak && navigator.share && !document.getElementById("bKongsi")) {
      cetak.insertAdjacentHTML("afterend", `<button type="button" class="btn garis" id="bKongsi">📤 Kongsi</button>`);
      document.getElementById("bKongsi").onclick = async () => {
        const v = (n) => f[n]?.value || "";
        const teks = [`RPH ${v("tarikh")} · ${v("kelas")}`, v("tajuk") && `Tajuk: ${v("tajuk")}`, v("objektif") && `Objektif: ${v("objektif")}`].filter(Boolean).join("\n");
        try { await navigator.share({ title: "RPH", text: teks, url: location.href }); getar(10); } catch { /* dibatalkan */ }
      };
    }
    pasangMik(f);
    return r0;
  };

  /* ---------- Input suara ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function pasangMik(akar) {
    if (!SR) return;
    akar.querySelectorAll('textarea[name="refleksi"],textarea[name="tindakan_susulan"],textarea[name="objektif"],textarea[name="set_induksi"],textarea[name="penutup"],textarea[data-k="isi"]').forEach((ta) => {
      if (ta.parentElement.classList.contains("ada-mik")) return;
      const bungkus = document.createElement("div"); bungkus.className = "ada-mik"; ta.before(bungkus); bungkus.append(ta);
      const b = document.createElement("button"); b.type = "button"; b.className = "mik"; b.title = "Taip dengan suara"; b.textContent = "🎤"; bungkus.append(b);
      let rec = null;
      b.onclick = () => {
        if (rec) { rec.stop(); return; }
        rec = new SR(); rec.lang = (window.I18N?.bahasa?.() === "en" || /inggeris|english/i.test(document.querySelector('[name="subjek_id"]')?.selectedOptions?.[0]?.textContent || "")) ? "en-GB" : "ms-MY";
        rec.interimResults = false; rec.continuous = true;
        rec.onresult = (e) => { const t = [...e.results].slice(e.resultIndex).map((x) => x[0].transcript).join(" ").trim(); if (t) { ta.value = (ta.value ? ta.value.trimEnd() + " " : "") + t; ta.dispatchEvent(new Event("input", { bubbles: true })); } };
        rec.onend = () => { b.classList.remove("dengar"); rec = null; };
        rec.onerror = () => { toast("Mikrofon tidak dapat digunakan", true); };
        b.classList.add("dengar"); getar(10); rec.start();
      };
    });
  }
  // Langkah aktiviti yang ditambah kemudian juga dapat mikrofon
  new MutationObserver(() => { const f = document.getElementById("fRph"); if (f) pasangMik(f); }).observe(document.getElementById("app"), { childList: true, subtree: true });

  /* ---------- Luar talian ---------- */
  const kemasTalian = () => {
    let b = document.querySelector(".luar-talian");
    if (navigator.onLine) { if (b) { b.remove(); toast("Kembali dalam talian"); } return; }
    if (!b) { b = document.createElement("div"); b.className = "luar-talian no-print"; b.textContent = "📴 Tiada internet — perubahan disimpan dalam telefon sebagai draf"; document.body.append(b); }
  };
  addEventListener("online", kemasTalian); addEventListener("offline", kemasTalian);
  if (!navigator.onLine) kemasTalian();

  /* ---------- Pasang aplikasi (PWA) ---------- */
  const berdiri = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let tangguh = null;
  const tunjukPasang = (ios) => {
    if (berdiri || baca("vyrvo-pasang-tutup") > Date.now() || document.querySelector(".sepanduk.pasang")) return;
    const s = document.createElement("div"); s.className = "sepanduk pasang no-print";
    s.innerHTML = `<img src="icon.svg" alt=""><div><b>Pasang Vyrvo RPH</b><small>${ios ? "Tekan ikon Kongsi ⬆️ kemudian “Add to Home Screen”" : "Buka terus dari skrin utama telefon, seperti aplikasi"}</small></div>${ios ? "" : `<button type="button" class="btn kecil">Pasang</button>`}<button type="button" class="tutup" aria-label="Tutup">✕</button>`;
    document.body.append(s);
    s.querySelector(".tutup").onclick = () => { s.remove(); simpan("vyrvo-pasang-tutup", String(Date.now() + 14 * 864e5)); };
    s.querySelector(".btn")?.addEventListener("click", async () => { s.remove(); tangguh?.prompt(); const r = await tangguh?.userChoice; if (r?.outcome === "accepted") toast("Vyrvo RPH dipasang 🎉"); tangguh = null; });
  };
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); tangguh = e; setTimeout(() => S.profil && tunjukPasang(false), 4000); });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !berdiri) setTimeout(() => S.profil && tunjukPasang(true), 6000);

  /* ---------- Versi baharu ---------- */
  if ("serviceWorker" in navigator) {
    const adaPengawal = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!adaPengawal || document.querySelector(".sepanduk.versi")) return;
      const s = document.createElement("div"); s.className = "sepanduk versi no-print";
      s.innerHTML = `<div><b>Versi baharu tersedia ✨</b><small>Muat semula untuk guna ciri terkini</small></div><button type="button" class="btn kecil">Muat semula</button>`;
      document.body.append(s); s.querySelector(".btn").onclick = () => location.reload();
    });
  }

  /* Jika halaman sudah dipapar sebelum skrip ini dimuatkan, papar semula supaya ciri mudah alih terpakai */
  if (document.body.classList.contains("ada-sisi") && typeof laluan === "function") laluan();

  /* ---------- Tutup skrin pembuka ---------- */
  const pembuka = document.getElementById("pembuka");
  if (pembuka) {
    const mula = window.__pembukaMula || Date.now();
    const tutup = () => {
      if (pembuka.dataset.tutup) return; pembuka.dataset.tutup = "1";
      setTimeout(() => { pembuka.classList.add("hilang"); setTimeout(() => pembuka.remove(), 450); }, Math.max(0, 900 - (Date.now() - mula)));
    };
    const siap = () => { const app = document.getElementById("app"); return app && !app.querySelector(":scope>.muat:only-child"); };
    const ob = new MutationObserver(() => { if (siap()) { ob.disconnect(); tutup(); } });
    ob.observe(document.getElementById("app"), { childList: true });
    if (siap()) tutup();
    setTimeout(tutup, 8000);
  }
})();
