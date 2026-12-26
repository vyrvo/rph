/* Vyrvo RPH — menu sisi kaca melengkung.
 * - Lapisan kaca (blur + bingkai cahaya) dilukis mengikut saiz sebenar #sisi, jadi lengkung ikut bergerak semasa menu dilipat.
 * - Penanda menu aktif meluncur dari menu lama ke menu baharu.
 * - Kad notis (minggu / sesi semasa) dipapar jika skrin cukup tinggi; jika tidak, label minggu asal kekal.
 * - Ombak latar ikut tema sekolah. Dimuat paling akhir.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
#slOmbak{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#slOmbak svg{position:absolute;left:0;top:0;width:760px;height:100%;-webkit-mask:linear-gradient(90deg,#000 var(--sl-w,262px),transparent calc(var(--sl-w,262px) + 64px));mask:linear-gradient(90deg,#000 var(--sl-w,262px),transparent calc(var(--sl-w,262px) + 64px))}
body.ada-sisi{isolation:isolate;min-height:100vh}
body.gelap #slOmbak{opacity:.45}
body:not(.ada-sisi) #slOmbak{display:none}
html body #sisi.sisi{background:none;border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;overflow:visible;padding-right:12px;transition:width .28s cubic-bezier(.2,.8,.2,1),transform .28s cubic-bezier(.2,.8,.2,1)}
html body #sisi.sisi::before,html body #sisi.sisi::after{display:none}
#sisi>.sl-kaca{position:absolute;inset:0;z-index:-1;pointer-events:none}
#sisi{isolation:isolate}
.sl-kaca>i{position:absolute;inset:0;backdrop-filter:blur(9px) saturate(150%);-webkit-backdrop-filter:blur(9px) saturate(150%);
  background:linear-gradient(165deg,color-mix(in srgb,var(--malam) 74%,transparent),color-mix(in srgb,var(--malam) 84%,transparent) 45%,color-mix(in srgb,var(--malam) 92%,transparent))}
.sl-kaca>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 18px 26px rgba(15,18,40,.28))}
html body #sisi .sisi-kepala,html body #sisi .sisi-sekolah,html body #sisi .sisi-minggu,html body #sisi .sisi-kaki,html body #sisi .sisi-promo,html body #sisi .sisi-laman{margin-right:var(--sl-lekuk,16px)}
html body #sisi .sisi-kepala{margin-right:0;border-bottom:1px solid rgba(255,255,255,.16);padding-bottom:12px;margin-bottom:4px}
html body #sisi .sisi-sekolah{overflow:hidden}
html body #sisi .sisi-nav{gap:0;padding:2px 0 16px;-webkit-mask:linear-gradient(#000 calc(100% - 18px),transparent);mask:linear-gradient(#000 calc(100% - 18px),transparent);scrollbar-width:none;scroll-behavior:smooth}
html body #sisi .sisi-nav::-webkit-scrollbar{display:none}
html body #sisi .sisi-label{padding-top:10px;padding-bottom:5px;display:flex;align-items:center;gap:10px;color:rgba(255,255,255,.72);margin-right:var(--sl-lekuk,16px)}
html body #sisi .sisi-label::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.22),transparent)}
html body #sisi .sisi-item,html body #sisi .sisi-label{flex-shrink:0}
html body #sisi .sisi-item{position:relative;z-index:1;width:auto;gap:11px;padding:4px 10px 4px 6px;margin:0 var(--sl-lekuk,16px) 1px 0;background:none;border:1px solid transparent;border-radius:13px;box-shadow:none;color:#F1F2FB;font-weight:500;overflow:hidden}
html body #sisi .sisi-item>svg{box-sizing:border-box;width:32px;height:32px;padding:7px;border-radius:10px;opacity:1;color:#fff;background:rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 0 1px rgba(255,255,255,.07);transition:background .2s,color .2s}
html body #sisi .sisi-item:hover{background:rgba(255,255,255,.08)}
html body #sisi .sisi-item:hover>svg{background:rgba(255,255,255,.2)}
html body #sisi .sisi-item.aktif{background:none;color:#fff;font-weight:700;border-color:transparent;margin-right:var(--sl-lekuk,16px);padding-right:10px}
html body #sisi .sisi-item.aktif::before,html body #sisi .sisi-item.aktif::after{display:none}
html body #sisi .sisi-item.aktif>svg{background:#fff;color:var(--malam);box-shadow:0 4px 12px -4px rgba(0,0,0,.45)}
.sl-pil{position:absolute;left:0;right:var(--sl-lekuk,16px);top:0;z-index:0;border-radius:13px;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,.24),rgba(255,255,255,.1));box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),inset 0 1px 0 rgba(255,255,255,.35),0 8px 18px -12px rgba(0,0,0,.6)}
.sl-pil::before{content:"";position:absolute;left:1.5px;top:30%;bottom:30%;width:2.5px;border-radius:3px;background:#fff}
html body #sisi .sisi-lipat{transition:transform .28s cubic-bezier(.2,.8,.2,1),background .15s}
html body #sisi .sisi-pengguna small,html body #sisi .sisi-sekolah small{color:rgba(255,255,255,.8)}
/* tab penapis: sejajar dengan lajur kandungan (maks 2000px) pada skrin lebar */
body.ada-sisi #app>.tab{display:flex;width:fit-content;max-width:100%;margin-left:max(0px,calc((100% - 2000px)/2));margin-right:auto}
/* kad notis */
.sl-notis{position:relative;display:none;flex:none;height:92px;margin:4px var(--sl-lekuk,16px) 4px 0;border-radius:16px;overflow:hidden;text-decoration:none;background:linear-gradient(135deg,color-mix(in srgb,var(--malam) 70%,#000),color-mix(in srgb,var(--malam) 45%,#000));box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 12px 22px -14px rgba(0,0,0,.7)}
.sl-notis svg{position:absolute;right:0;top:0;height:100%;width:104px}
.sl-notis .t{position:absolute;inset:0 auto 0 0;width:60%;padding:12px 14px;background:#FAF9F5;color:#1E2140;border-radius:0 60px 60px 0/0 50% 50% 0;display:flex;flex-direction:column;justify-content:center}
.sl-notis b{font-size:1.02rem;font-weight:800;letter-spacing:-.01em;line-height:1.15}
.sl-notis small{font-size:.7rem;line-height:1.3;color:#555a78;margin-top:4px}
.sl-notis:focus-visible{outline:3px solid #fff}
@media (min-width:901px) and (min-height:940px){
  .sl-notis{display:block}
  html body #sisi.sl-ada-notis .sisi-minggu{display:none}
}
/* mod kecil */
body.sisi-kecil{--sl-lekuk:5px;--sl-w:76px}
@media (min-width:901px){
  html body.ada-sisi main{transition:margin-left .28s cubic-bezier(.2,.8,.2,1)}
  body.sisi-kecil #sisi .sisi-item{justify-content:center;padding:5px 0}
  body.sisi-kecil #sisi .sisi-item.aktif{padding:5px 0}
  body.sisi-kecil #sisi .sisi-label{padding:0;height:13px}
  body.sisi-kecil #sisi .sisi-label{font-size:0}
  body.sisi-kecil #sisi .sisi-label{display:flex}
  body.sisi-kecil #sisi .sl-notis{height:72px}
  body.sisi-kecil #sisi .sl-notis .t{display:none}
  body.sisi-kecil #sisi .sl-notis svg{width:100%}
  /* teks muncul perlahan selepas menu dibesarkan */
  body.sl-buka #sisi .sisi-logo span,body.sl-buka #sisi .sisi-logo em,body.sl-buka #sisi .sisi-item span,body.sl-buka #sisi .sisi-sekolah div,body.sl-buka #sisi .sisi-pengguna div,body.sl-buka #sisi .sl-notis .t{animation:slMuncul .24s .05s cubic-bezier(.2,.8,.2,1) both}
}
@keyframes slMuncul{from{opacity:0;transform:translateX(-10px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@media (max-width:900px){#slOmbak{display:none}.sl-kaca>i{background:color-mix(in srgb,var(--malam) 92%,transparent)}}
@media (prefers-reduced-motion:reduce){html body #sisi.sisi,html body.ada-sisi main{transition:none}body.sl-buka #sisi *{animation:none!important}}
@media print{#slOmbak{display:none}}`;
  document.head.appendChild(css);

  const sisi = document.getElementById("sisi");
  if (!sisi) return;

  /* ---------- Ombak latar ---------- */
  const om = document.createElement("div");
  om.id = "slOmbak"; om.className = "no-print"; om.setAttribute("aria-hidden", "true");
  om.innerHTML = `<svg viewBox="0 0 760 1000" preserveAspectRatio="none">
    <path d="M0 0H760V120C560 250 330 60 0 210Z" style="fill:var(--ungu2)" opacity=".55"/>
    <path d="M0 210C330 60 560 250 760 120V330C520 440 300 250 0 400Z" style="fill:var(--ungu)" opacity=".5"/>
    <path d="M0 400C300 250 520 440 760 330V590C500 540 320 760 0 620Z" style="fill:var(--ungu2)" opacity=".38"/>
    <path d="M0 620C320 760 500 540 760 590V860C520 760 260 960 0 820Z" style="fill:var(--malam)" opacity=".5"/>
    <path d="M0 820C260 960 520 760 760 860V1000H0Z" style="fill:var(--hijau)" opacity=".45"/>
    <g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"><path d="M0 210C330 60 560 250 760 120"/><path d="M0 400C300 250 520 440 760 330"/><path d="M0 620C320 760 500 540 760 590"/><path d="M0 820C260 960 520 760 760 860"/></g></svg>`;
  document.body.prepend(om);

  /* ---------- Kaca ---------- */
  const kaca = document.createElement("div");
  kaca.className = "sl-kaca"; kaca.setAttribute("aria-hidden", "true");
  kaca.innerHTML = `<i></i><svg><defs><linearGradient id="slRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="#fff" stop-opacity=".3"/><stop offset=".6" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient></defs><path fill="rgba(255,255,255,.02)" stroke="url(#slRim)" stroke-width="1.6"/></svg>`;
  const [isi, garis] = [kaca.firstElementChild, kaca.querySelector("path")];
  function bentuk() {
    const W = sisi.offsetWidth, H = sisi.offsetHeight; if (!W || !H) return;
    const r = Math.min(24, W / 3.4), d = 5 + Math.max(0, Math.min(1, (W - 76) / 188)) * 13;   // kedalaman lengkung
    const x = W - 1, k = d / 0.75;   // titik kawalan Bezier supaya lekuk paling dalam = d
    const p = `M${r} 1H${x - r}Q${x} 1 ${x - 1} ${r}C${x - k} ${H * .34} ${x - k} ${H * .62} ${x - 1} ${H - r}Q${x} ${H - 1} ${x - r} ${H - 1}H${r}Q1 ${H - 1} 1 ${H - r}V${r}Q1 1 ${r} 1Z`;
    garis.setAttribute("d", p);
    isi.style.clipPath = `path("${p}")`;
  }

  /* ---------- Penanda aktif + kad notis ---------- */
  let atasLama = null;
  function pil() {
    const nav = sisi.querySelector(".sisi-nav"), a = nav?.querySelector(".sisi-item.aktif");
    let el = nav?.querySelector(".sl-pil");
    if (!a) { el?.remove(); return; }
    if (!el) { el = document.createElement("div"); el.className = "sl-pil"; nav.prepend(el); }
    const atas = a.offsetTop;
    el.style.height = a.offsetHeight + "px";
    el.style.transform = `translateY(${atas}px)`;
    if (atasLama != null && atasLama !== atas && !matchMedia("(prefers-reduced-motion:reduce)").matches)
      el.animate([{ transform: `translateY(${atasLama}px)` }, { transform: `translateY(${atas}px)` }], { duration: 280, easing: "cubic-bezier(.3,1.3,.5,1)" });
    atasLama = atas;
  }
  const LUKISAN = `<svg viewBox="0 0 104 92" aria-hidden="true"><defs><linearGradient id="slK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" style="stop-color:var(--ungu2)"/></linearGradient></defs>
    <g fill="none" stroke="#fff" stroke-opacity=".35"><ellipse cx="66" cy="50" rx="34" ry="10" transform="rotate(-16 66 50)"/></g>
    <path d="M42 60q12-7 24 0q12-7 24 0V36q-12-7-24 0q-12-7-24 0Z" fill="url(#slK)"/><path d="M66 36v24" style="stroke:var(--malam)" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M66 12l2.6 7.4 7.4 2.6-7.4 2.6L66 32l-2.6-7.4L56 22l7.4-2.6Z" style="fill:var(--kuning)"/><circle cx="90" cy="20" r="1.6" fill="#fff"/><circle cx="46" cy="24" r="1.3" fill="#fff"/><circle cx="88" cy="74" r="1.3" fill="#fff"/></svg>`;
  function notis() {
    const mg = sisi.querySelector(".sisi-minggu"), kaki = sisi.querySelector(".sisi-kaki");
    const teks = mg?.textContent.trim() || "";
    let el = sisi.querySelector(".sl-notis");
    // Jangan tambah kad jika promosi langganan sudah mengambil ruang itu
    if (!teks || !kaki || sisi.querySelector(".sisi-promo")) { el?.remove(); sisi.classList.remove("sl-ada-notis"); return; }
    if (!el) { el = document.createElement("a"); el.className = "sl-notis"; el.href = "#takwim"; kaki.before(el); }
    sisi.classList.add("sl-ada-notis");
    if (el.dataset.t === teks) return;
    el.dataset.t = teks; el.title = teks;
    const [kepala, ...baki] = teks.split(/\s+·\s+/);
    el.innerHTML = `<div class="t"><b></b><small></small></div>${LUKISAN}`;
    el.querySelector("b").textContent = kepala;
    el.querySelector("small").textContent = baki.join(" · ") || "Lihat takwim";
  }

  let jadual = 0;
  function pasang() {
    jadual = 0;
    if (!sisi.childElementCount) return;
    if (kaca.parentElement !== sisi) sisi.prepend(kaca);
    notis(); bentuk(); pil();
  }
  const minta = () => { if (!jadual) jadual = requestAnimationFrame(pasang); };
  new MutationObserver((m) => {
    if (kaca.parentElement !== sisi && sisi.childElementCount) sisi.prepend(kaca);
    if (m.some((x) => [...x.addedNodes, ...x.removedNodes].some((n) => n !== kaca && !n.classList?.contains("sl-pil") && !n.classList?.contains("sl-notis")))) minta();
  }).observe(sisi, { childList: true, subtree: true, attributes: false });
  new ResizeObserver(() => { bentuk(); pil(); }).observe(sisi);

  /* ---------- Animasi lipat / buka ---------- */
  let kecil = document.body.classList.contains("sisi-kecil"), masaBuka = 0;
  new MutationObserver(() => {
    const k = document.body.classList.contains("sisi-kecil");
    if (k === kecil) return;
    kecil = k;
    clearTimeout(masaBuka);
    document.body.classList.toggle("sl-buka", !k);
    if (!k) masaBuka = setTimeout(() => document.body.classList.remove("sl-buka"), 600);
    minta();
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  minta();
})();
