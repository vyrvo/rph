/* Vyrvo RPH — gaya moden untuk semua halaman selain Utama.
 * Membalut setiap LALUAN paling akhir: tajuk, penerangan & butang halaman dialihkan ke sepanduk atas (.hm-kepala);
 * kad, senarai, jadual dan borang dikemaskan dengan CSS. Elemen asal (dan pengendalinya) kekal, hanya dialihkan.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
/* halaman bertukar sekali sahaja (lihat pantas.js), jadi kandungan tidak memudar masuk lagi */
body.ada-sisi #app>*{animation:none!important}
/* rangka kandungan semasa halaman dibina: tiada skrin kosong */
#app:is(.hm-bina:not(:has(>.hm-kepala)),.um-bina:not(:has(>.um))){position:relative;min-height:80vh}
#app:is(.hm-bina:not(:has(>.hm-kepala)),.um-bina:not(:has(>.um)))>*{visibility:hidden!important;animation:none!important}
#app:is(.hm-bina:not(:has(>.hm-kepala)),.um-bina:not(:has(>.um)))::before,#app:is(.hm-bina:not(:has(>.hm-kepala)),.um-bina:not(:has(>.um)))::after{content:"";position:absolute;z-index:1;left:var(--rk,0);right:var(--rk,0);top:var(--rk,0);height:102px;border-radius:26px;pointer-events:none;background:#1B2258;animation:hmRangka 1.1s ease-in-out infinite alternate}
#app:is(.hm-bina:not(:has(>.hm-kepala)),.um-bina:not(:has(>.um)))::after{--r:color-mix(in srgb,var(--ungu) 13%,var(--kad));top:calc(var(--rk,0px) + 118px);height:500px;border-radius:22px;background:linear-gradient(var(--r),var(--r)) 0 0/100% 64px no-repeat,linear-gradient(var(--r),var(--r)) 0 80px/64% 420px no-repeat,linear-gradient(var(--r),var(--r)) 100% 80px/calc(36% - 16px) 420px no-repeat}
#app.um-bina:not(:has(>.um))::before{height:262px}#app.um-bina:not(:has(>.um))::after{top:calc(var(--rk,0px) + 276px)}
@keyframes hmRangka{from{opacity:.95}to{opacity:.55}}
/* ---- sepanduk ---- */
.hm-kepala{position:relative;overflow:hidden;border-radius:26px;margin:0 0 16px;color:#fff;box-shadow:0 22px 44px -30px rgba(20,24,60,.7);
  background:radial-gradient(560px 260px at 0% 0%,color-mix(in srgb,var(--ungu) 62%,transparent),transparent 65%),radial-gradient(460px 260px at 100% 110%,color-mix(in srgb,var(--hijau) 34%,transparent),transparent 62%),var(--hm-latar,var(--malam,#111633))}
body.gelap .hm-kepala{--hm-latar:#141A3E;border:1px solid var(--garis)}
.hm-kepala::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.16) 1px,transparent 1.4px);background-size:22px 22px;-webkit-mask:linear-gradient(100deg,transparent 40%,#000);mask:linear-gradient(100deg,transparent 40%,#000);opacity:.5}
.hm-atas{position:relative;display:flex;align-items:center;gap:18px;padding:24px 28px;flex-wrap:wrap}
.hm-ikon{flex:none;width:54px;height:54px;border-radius:18px;display:grid;place-items:center;color:#fff;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2)}
.hm-ikon svg{width:26px;height:26px}
.hm-teks{flex:1 1 260px;min-width:0}
html body #app .hm-kepala h1{margin:0;color:#fff;font-size:clamp(1.3rem,2.2vw,1.75rem);line-height:1.2;letter-spacing:-.03em;overflow-wrap:anywhere}
html body #app .hm-kepala .hm-teks p{margin:5px 0 0!important;color:rgba(255,255,255,.82);font-size:.86rem;line-height:1.5}
.hm-kepala .hm-teks h1 .lencana{vertical-align:middle;margin-left:4px;letter-spacing:0}
.hm-aksi{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.hm-aksi>.baris{flex-wrap:nowrap}
.hm-bar{position:relative;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:14px 28px;border-top:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06)}
.hm-bar:empty{display:none}
html body #app .hm-kepala :is(.btn,select,input:not([type=checkbox])){margin:0}
html body #app .hm-kepala .btn.garis,html body #app .hm-kepala select{background-color:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.22);color:#fff;box-shadow:none}
html body #app .hm-kepala .btn.garis:hover{background-color:rgba(255,255,255,.2)}
html body #app .hm-kepala select{width:auto;max-width:100%;font-weight:600;font-size:.86rem}
.hm-kepala select option{color:#111633;background:#fff}
html body #app .hm-kepala .btn:not(.garis):not(.ai):not(.hijau):not(.merah){background:#fff;color:#151B45;box-shadow:0 10px 22px -12px rgba(0,0,0,.6)}
.hm-kepala .kecil,.hm-kepala label{color:rgba(255,255,255,.82)}
.hm-kepala a:not(.btn){color:#fff}
/* ---- asas ---- */
html body.ada-sisi #app>.kad,html body.ada-sisi #app .hm-tetapan .kad,html body.ada-sisi #app .grid>.kad{border-radius:24px;padding:22px}
html body #app .kad h2{letter-spacing:-.02em}
html body #app .tab button{font-family:inherit}
.hm-gulir{flex-wrap:nowrap!important;overflow-x:auto;max-width:100%;scrollbar-width:none}
.hm-gulir::-webkit-scrollbar{display:none}
.hm-gulir button{flex:none;white-space:nowrap}
#app .grid.g2{align-items:start}
html body #app label:not(:has(input[type=checkbox],input[type=radio])){font-weight:600}
input[type=file]::file-selector-button{border:0;border-radius:9px;padding:7px 13px;margin-right:12px;font:inherit;font-weight:600;font-size:.82rem;color:var(--ungu);background:color-mix(in srgb,var(--ungu) 14%,var(--kad));cursor:pointer}
body.gelap input[type=file]::file-selector-button{color:#D5CCFF}
/* bar simpan terapung */
html body #app .melekat{bottom:14px;width:fit-content;max-width:100%;box-sizing:border-box;margin:16px auto 6px;padding:9px;border:1px solid var(--garis);border-radius:20px;background:color-mix(in srgb,var(--kad) 86%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 18px 40px -16px rgba(15,18,50,.55)}
html body #app .melekat .btn{margin:0;border-radius:13px}
html body #app .melekat .baris{justify-content:center}
/* ---- senarai RPH ---- */
html body #app .rp-senarai{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:10px}
html body #app .rp-baris{--s:var(--ungu);margin:0;grid-template-columns:104px minmax(0,1fr) auto;gap:14px;padding:13px 15px;border:1px solid color-mix(in srgb,var(--garis) 75%,transparent);border-radius:17px;background:color-mix(in srgb,var(--s) 5%,var(--kad));box-shadow:inset 4px 0 0 var(--s);transition:transform .16s,box-shadow .16s}
html body #app .rp-baris:hover{transform:translateY(-2px);box-shadow:inset 4px 0 0 var(--s),0 14px 26px -18px rgba(20,24,60,.6)}
html body #app .rp-baris:has(.lencana.draf){--s:#8D93B8}html body #app .rp-baris:has(.lencana.dihantar){--s:#F0B429}html body #app .rp-baris:has(.lencana.disahkan){--s:#2BB98F}html body #app .rp-baris:has(.lencana.pindaan){--s:#E5605E}
html body #app .rp-baris.belum{--s:var(--ungu)}
#app .rp-baris>div:first-child{white-space:nowrap}
#app .rp-baris>div:first-child .kecil{font-size:.74rem}
html body #app .rp-baris .rp-tindak{display:none}
#app .rp-baris .rp-tajuk{white-space:normal}#app .rp-baris .rp-tajuk .kecil{white-space:nowrap}
#app .rp-baris .kecil{display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis}
#app .rp-kemajuan{padding:2px 0 8px}
#app .rp-kemajuan b{font-size:1.15rem;letter-spacing:-.02em}
#app .rp-bar{height:10px}
#app .rp-minggu{margin:24px 0 10px}
#app .rp-alat{margin:0 0 12px}
/* ---- jadual mingguan ---- */
html body #app .jadual-minggu:not(.hm-rpt){border:0;border-spacing:6px;overflow:visible;border-radius:0;table-layout:fixed}
html body #app .jadual-minggu:not(.hm-rpt) :is(th,td){border:0;border-radius:14px}
html body #app .jadual-minggu:not(.hm-rpt) td{background:color-mix(in srgb,var(--kelabu) 6%,var(--kad));padding:6px}
html body #app .jadual-minggu:not(.hm-rpt) th{background:none;padding:4px}
html body #app .slot{--s:var(--ungu);border:0;border-radius:12px;padding:9px 11px;margin-bottom:6px;color:var(--teks);background:color-mix(in srgb,var(--s) 15%,var(--kad));box-shadow:inset 3px 0 0 var(--s)}
html body #app .slot:has(.lencana.draf){--s:#8D93B8}html body #app .slot:has(.lencana.dihantar){--s:#F0B429}html body #app .slot:has(.lencana.disahkan){--s:#2BB98F}html body #app .slot:has(.lencana.pindaan){--s:#E5605E}
#app .slot .lencana{margin-top:4px}
/* ---- RPT ---- */
html body #app .hm-rpt{border:0;border-radius:0;overflow:visible;table-layout:fixed}
html body #app .hm-rpt :is(th,td){border:0;border-bottom:1px solid color-mix(in srgb,var(--garis) 80%,transparent);padding:11px 8px;vertical-align:middle}
html body #app .hm-rpt tr:last-child td{border-bottom:0}
html body #app .hm-rpt th{background:none;text-align:left;font-size:.74rem;color:var(--kelabu);padding:0 8px 8px}
.hm-rpt td input,.hm-rpt td select{margin:0!important}
#app .hm-rpt .tw-lencana{display:inline-block;border-radius:9px;margin-top:4px;line-height:1.35}
@media (min-width:901px){.hm-rpt th:nth-child(1){width:130px!important}.hm-rpt th:nth-child(3){width:190px}.hm-rpt th:nth-child(4){width:210px}
  .hm-rpt td:nth-child(2){white-space:nowrap}.hm-rpt td:nth-child(2) input{width:calc(50% - 5px);display:inline-block}.hm-rpt td:nth-child(2) input+input{margin-left:10px!important}}
/* ---- jadual waktu ---- */
html body #app .jb-slot{--s:var(--c,var(--ungu));background:color-mix(in srgb,var(--s) 17%,var(--kad))!important;color:var(--teks);box-shadow:inset 4px 0 0 var(--s);border-radius:14px;padding:10px 12px 10px 14px;filter:none}
html body #app .jb-slot .masa{color:var(--kelabu)}
html body #app .jb-slot .aksi button{background:color-mix(in srgb,var(--s) 20%,var(--kad));color:var(--teks);font-family:inherit}
html body #app .jb-slot .aksi button:hover{background:color-mix(in srgb,var(--s) 36%,var(--kad))}
html body #app .jb-hari>div{border-radius:18px;background:color-mix(in srgb,var(--kelabu) 6%,var(--kad))}
html body #app .jb-cip button,html body #app .rh-tabbar button{font-family:inherit}
/* ---- semakan ---- */
html body #app .rh-tabbar{border:0;gap:4px;padding:4px;border-radius:15px;width:fit-content;max-width:100%;box-sizing:border-box;margin:0 0 18px;background:color-mix(in srgb,var(--garis) 45%,transparent)}
html body #app .rh-tabbar button{border:0;margin:0;border-radius:11px;padding:9px 16px;font-size:.88rem}
html body #app .rh-tabbar button.aktif{background:var(--kad);color:var(--teks);box-shadow:0 1px 4px rgba(20,24,60,.16)}
body.gelap #app .rh-tabbar button.aktif{background:var(--ungu);color:#fff}
html body.ada-sisi #app .rh-panel .rh-isi{border:0;padding:0;border-radius:0;box-shadow:none;background:none}
#app .rh-petunjuk .rh-tick{display:inline-grid;place-items:center;gap:0}
#app .rh-skrol{border-radius:18px}
#app .rh-tick.tepat{background:#13805A}
#app .rh-panel ul.senarai li{border-radius:14px}
/* ---- tetapan sekolah ---- */
html body #app .sek-ringkas{margin:0 0 16px}
html body #app .sek-ringkas>div{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:13px;align-items:center;border-radius:20px;padding:15px 16px;box-shadow:0 1px 2px rgba(20,24,60,.05),0 12px 28px -20px rgba(20,24,60,.35)}
body.gelap #app .sek-ringkas>div{border:1px solid var(--garis)}
.sek-ringkas i{grid-row:1/3;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--w);background:color-mix(in srgb,var(--w) 16%,var(--kad))}
.sek-ringkas i svg{width:21px;height:21px}
#app .sek-ringkas b{line-height:1.1;letter-spacing:-.03em;align-self:end}#app .sek-ringkas span{align-self:start}
html body #app .sek-menu a:not(.aktif){color:var(--kelabu)!important}
html body #app .sek-menu a:not(.aktif):hover{color:var(--teks)!important}
html body #app .sek-menu a.aktif{background:var(--ungu);color:#fff}
@media (min-width:1101px){
  .hm-tetapan{display:grid;grid-template-columns:236px minmax(0,1fr);gap:16px;align-items:start}
  html body #app .hm-tetapan .sek-menu{flex-direction:column;flex-wrap:nowrap;gap:3px;position:sticky;top:14px;margin:0;padding:10px;border-radius:22px;box-shadow:0 1px 2px rgba(20,24,60,.05),0 12px 28px -20px rgba(20,24,60,.35)}
  .hm-tetapan .sek-menu a b{margin-left:auto}
  .hm-tetapan .sek-menu a{border-radius:13px;white-space:normal}
}
.hm-tetapan>.hm-isi{min-width:0}
.hm-isi>*:last-child{margin-bottom:0}
#app [style*="overflow"]>.sek-jadual{min-width:680px}
body.gelap #app .sek-menu a:not(.aktif) b:not(.amaran-b){background:color-mix(in srgb,var(--ungu) 30%,var(--kad));color:#E3DEFF}
html body #app .jadual-data th{background:none;font-size:.72rem;color:var(--kelabu);letter-spacing:.04em}
html body #app .jadual-data tbody tr:hover td{background:color-mix(in srgb,var(--ungu) 5%,var(--kad))}
body.gelap #app .kad:has(>label>#sPLAktif),body.gelap #app div:has(>label>#sPLAktif){background:color-mix(in srgb,var(--ungu) 10%,var(--kad))!important;border:1px solid var(--garis)}
/* ---- takwim ---- */
html body #app .tk-kini{background:linear-gradient(110deg,color-mix(in srgb,var(--ungu) 15%,var(--kad)),color-mix(in srgb,var(--hijau) 13%,var(--kad)))}
#app .tk-senarai{display:grid;gap:8px}
html body #app .tk-item{border:0;border-radius:16px;padding:13px 16px;background:color-mix(in srgb,var(--kelabu) 6%,var(--kad))}
html body #app .tk-item.kini,html body #app .tk-item#tkFokus{background:color-mix(in srgb,var(--ungu) 13%,var(--kad));box-shadow:inset 4px 0 0 var(--ungu)}
body.gelap #app :is(.tk-cip.umum,.hm-rpt .tw-lencana){background:#3A3416;color:#FFE59A}
/* ---- panduan ---- */
html body #app .pd .kad{border-radius:24px}
#app .pd-list button{border-radius:13px}
body.gelap #app .pd-list button:not([aria-current="true"]) i{color:#D5CCFF}
/* ---- tulis RPH ---- */
html body #app .hm-lompat{max-width:100%;margin-left:0}
.hm-lompat{position:sticky;top:10px;z-index:6;display:flex;gap:4px;width:fit-content;max-width:100%;box-sizing:border-box;margin:0 0 14px;padding:5px;border-radius:17px;overflow-x:auto;scrollbar-width:none;background:color-mix(in srgb,var(--kad) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid var(--garis);box-shadow:0 14px 30px -20px rgba(15,18,50,.6)}
.hm-lompat::-webkit-scrollbar{display:none}
.hm-lompat button{flex:none;border:0;background:none;color:var(--kelabu);font:inherit;font-size:.82rem;font-weight:600;padding:8px 14px;border-radius:12px;cursor:pointer;white-space:nowrap}
.hm-lompat button:hover{color:var(--teks)}
.hm-lompat button.aktif{background:var(--ungu);color:#fff}
#fRph>.kad{scroll-margin-top:72px}
html body #app #fRph>.kad{border-radius:24px;padding:22px}
@media (max-width:900px){
  .hm-kepala{border-radius:22px;margin-bottom:14px}
  .hm-atas{padding:18px;gap:13px}
  .hm-ikon{width:44px;height:44px;border-radius:14px}.hm-ikon svg{width:22px;height:22px}
  .hm-teks{flex:1 1 180px}
  .hm-bar{padding:12px 18px}
  .hm-lompat{position:static}
  .hm-tetapan .sek-menu{border-radius:16px}
}
@media (max-width:640px){
  html body.ada-sisi #app>.kad,html body.ada-sisi #app .hm-tetapan .kad,html body.ada-sisi #app .grid>.kad,html body #app #fRph>.kad{padding:17px;border-radius:20px}
  html body #app .rp-baris{grid-template-columns:98px minmax(0,1fr);gap:4px 12px}
  #app .rp-baris>.lencana{grid-column:2;justify-self:start}
  html body #app .sek-ringkas>div{padding:12px;column-gap:10px}.sek-ringkas i{width:36px;height:36px;border-radius:11px}
  #app .rp-alat select{flex:1 1 100%}
  html body #app .melekat .baris{flex-wrap:nowrap;gap:6px}
  html body #app .melekat .baris .btn{padding:10px 11px;font-size:.78rem;white-space:nowrap}
  html body #app .rh-tabbar{width:100%}html body #app .rh-tabbar button{flex:1 0 auto;padding:9px 5px;font-size:.74rem}
  .hm-aksi{width:100%}
  html body #app .hm-bar .btn,html body #app .hm-bar select{flex:1 1 46%;min-width:0;text-align:center;justify-content:center}
  html body #app .hm-rpt,html body #app .hm-rpt tbody{display:block}
  html body #app .hm-rpt tr{display:grid;grid-template-columns:78px minmax(0,1fr);gap:6px 10px;padding:13px 0;border-bottom:1px solid var(--garis)}
  html body #app .hm-rpt tr:has(>th){display:none}
  html body #app .hm-rpt td{border:0;padding:0;background:none}
  html body #app .hm-rpt td:nth-child(1){grid-row:1/4}
  html body #app .hm-rpt td:nth-child(n+2){grid-column:2}
}
@media (prefers-reduced-motion:reduce){#app::before,#app::after{animation:none!important}}`;
  document.head.append(css);

  const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IKON = {
    rph: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    akaun: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    semak: '<path d="M12 3 4 6v6c0 4.5 3.4 7.8 8 9 4.6-1.2 8-4.5 8-9V6Z"/><path d="m9 12 2.2 2.2L15.500 10"/>',
    lain: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10h8M8 14h5"/>',
  };
  const ikonHal = (k) => {
    const s = document.querySelector(`#sisi a.sisi-item[href="#${k}"] svg`);
    return s ? s.outerHTML : svg(IKON[k] || IKON.lain);
  };

  /* Tajuk + butang halaman → sepanduk */
  function kepala(k) {
    const akar = $("#app"), h1 = akar.querySelector("h1");
    if (!h1 || akar.querySelector(":scope>.hm-kepala") || h1.closest(".kad,form,dialog")) return null;
    const blok = h1.parentElement === akar ? h1 : [...akar.children].find((x) => x.contains(h1));
    const head = el(`<header class="hm-kepala"><div class="hm-atas"><div class="hm-ikon">${ikonHal(k)}</div><div class="hm-teks"></div><div class="hm-aksi"></div></div><div class="hm-bar"></div></header>`);
    const teks = head.querySelector(".hm-teks"), aksi = head.querySelector(".hm-aksi"), bar = head.querySelector(".hm-bar"), luar = [];
    let lepas = blok.nextElementSibling;
    if (blok === h1) {
      teks.append(h1);
      while (lepas?.matches("p.kecil")) { const n = lepas.nextElementSibling; teks.append(lepas); lepas = n; }
    } else {
      const kiri = h1.parentElement;
      if (kiri === blok) { teks.append(h1); aksi.append(...blok.children); }
      else { [...kiri.children].forEach((x) => (x.matches("h1,p") ? teks : (luar.push(x), document.createDocumentFragment())).append(x)); if (!kiri.children.length) kiri.remove(); aksi.append(...blok.children); }
      blok.remove();
    }
    // Baris alat tepat di bawah tajuk (cth. ⚡ Jana, cetak) ikut masuk
    if (["minggu"].includes(k) && lepas?.matches(".baris")) { bar.append(...lepas.children); lepas.remove(); }
    if (!aksi.children.length) aksi.remove();
    if (!bar.children.length) bar.remove();
    akar.prepend(head); head.after(...luar);
    return head;
  }

  // Gulir bekas mendatar supaya item aktif kelihatan di kiri
  const gulirKe = (a) => { const b = a?.parentElement; if (b) b.scrollLeft += a.getBoundingClientRect().left - b.getBoundingClientRect().left - 12; };

  const KHAS = {
    rpt() {
      const t = $("#app .jadual-minggu"); t?.classList.add("hm-rpt");
      $("#app>.tab")?.classList.add("hm-gulir");
      const a = $("#app>.tab .aktif"); gulirKe(a);
      // Agihan SK dengan AI tidak ditawarkan lagi (RPT siap digunakan): buang butang, pilihan "Langkau minggu" & teks AI.
      // Dibuang paling akhir kerana takwim.js & rpt-utama.js mencari butang ini dahulu.
      const ai = $("#bAIrpt"), bar = ai?.closest(".baris");
      if (bar) {
        const tw = $("#twIkut"); if (tw && !tw.checked) { tw.checked = true; tw.onchange?.({ target: tw }); } // tanda minggu ujian sentiasa dipaparkan
        ai.remove(); bar.querySelectorAll("label:has(input[type=checkbox])").forEach((x) => x.remove());
        bar.querySelectorAll(".kecil").forEach((x) => { if (/AI/.test(x.textContent)) x.textContent = x.textContent.split(" — ")[0]; });
      }
    },
    arkib() { $("#app>.tab")?.classList.add("hm-gulir"); },
    jadual() { document.querySelectorAll("#app .jb-slot").forEach((x) => { const w = x.style.backgroundColor || x.style.background; if (w) x.style.setProperty("--c", w); }); },
    sekolah() {
      const IK = [["#6D5AE6", '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.500 2.900-5.500 6.500-5.500s6.500 2 6.500 5.500M16 5a3.500 3.500 0 0 1 0 6.500M18.500 15c1.900.8 3 2.400 3 5"/>'],
        ["#E5A323", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'], ["#22A97F", IKON.semak], ["#3E8FE0", '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>']];
      document.querySelectorAll("#app .sek-ringkas>div").forEach((d, i) => { if (!d.querySelector("i") && IK[i]) d.prepend(el(`<i style="--w:${IK[i][0]}">${svg(IK[i][1])}</i>`)); });
      const menu = $("#app .sek-menu"); if (!menu || menu.closest(".hm-tetapan")) return;
      const susun = el(`<div class="hm-tetapan"></div>`), isi = el(`<div class="hm-isi"></div>`);
      const baki = []; for (let n = menu.nextElementSibling; n; n = n.nextElementSibling) baki.push(n);
      menu.before(susun); susun.append(menu, isi); isi.append(...baki);
      const a = menu.querySelector(".aktif"); gulirKe(a);
    },
    /* Borang RPH panjang: pautan lompat ke setiap bahagian */
    rph() {
      const f = $("#fRph"); if (!f) return;
      const kad = [...f.children].filter((x) => x.matches(".kad") && x.querySelector("h2"));
      if (kad.length < 3) return;
      const nav = el(`<nav class="hm-lompat no-print" aria-label="Bahagian RPH"></nav>`);
      const bt = kad.map((x) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = x.querySelector("h2").textContent.trim().split(/ & | \(/)[0];
        b.onclick = () => x.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" });
        nav.append(b); return b;
      });
      f.before(nav); bt[0].classList.add("aktif");
      const tanda = () => {
        if (!nav.isConnected) return removeEventListener("scroll", tanda);
        let n = 0; kad.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * 0.35) n = i; });
        if (bt[n].classList.contains("aktif")) return;
        bt.forEach((b, i) => b.classList.toggle("aktif", i === n));
        nav.scrollLeft = bt[n].offsetLeft - 60;
      };
      addEventListener("scroll", tanda, { passive: true });
    },
  };

  const rangkaTepi = (a) => a.style.setProperty("--rk", getComputedStyle(a).paddingTop);
  Object.keys(LALUAN).filter((k) => k !== "utama").forEach((k) => {
    const asal = LALUAN[k];
    LALUAN[k] = async (...a) => {
      const akar = $("#app"), baru = !!akar.querySelector(":scope>.muat");
      akar.classList.add("hm-bina"); rangkaTepi(akar); if (baru) window.PANTAS?.mula();
      try {
        const r = await asal(...a);
        try { kepala(k); KHAS[k]?.(); } catch (e) { console.error("halaman-moden", k, e); }
        return r;
      } finally { akar.classList.remove("hm-bina"); if (baru) window.PANTAS?.siap(); }
    };
  });
})();
