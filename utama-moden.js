/* Vyrvo RPH — susun atur moden halaman Utama.
 * Membalut LALUAN.utama paling akhir: elemen sedia ada (dan pengendalinya) dialihkan ke susunan baharu, tiada data dibaca semula.
 *   Hero (salam, kelas seterusnya, gelang kemajuan, level) → jubin status → dua lajur (kerja minggu ini | ringkasan saya).
 * Dimuat selepas semua modul yang menambah kad ke halaman Utama.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
.um{--um-r:24px}
.um>*{animation:umNaik .28s cubic-bezier(.2,.8,.3,1) both}
.um>*:nth-child(2){animation-delay:.03s}.um>*:nth-child(3){animation-delay:.06s}.um>*:nth-child(4){animation-delay:.09s}
@keyframes umNaik{from{opacity:.35;transform:translateY(8px)}to{opacity:1;transform:none}}
/* hero */
html body .um .ut-hero{padding:0;margin-bottom:14px;border-radius:28px;border-bottom:0;box-shadow:0 24px 50px -30px rgba(20,24,60,.7)}
.um .ut-hero::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.16) 1px,transparent 1.4px);background-size:22px 22px;-webkit-mask:linear-gradient(100deg,transparent 35%,#000);mask:linear-gradient(100deg,transparent 35%,#000);opacity:.55}
.um .ut-hero-isi{position:relative;grid-template-columns:minmax(0,1fr) 340px;gap:0;align-items:stretch}
.um .ut-hero-isi>div:first-child{padding:34px 34px 30px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center}
.um .ut-foto{width:58px;height:58px}
html body .um .ut-hero h1{font-size:clamp(1.45rem,2.5vw,2.05rem);line-height:1.15;margin:0 0 6px;letter-spacing:-.03em;overflow-wrap:anywhere}
.um-salam{display:block;font-size:.86rem;font-weight:600;color:rgba(255,255,255,.82);letter-spacing:0;margin-bottom:3px}
.um .ut-sub{color:rgba(255,255,255,.8)}
.um-baris{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
.um-baris .ut-pesan,.um-lepas{display:inline-block;margin:0;padding:9px 14px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);font-size:.86rem;line-height:1.4;color:#fff;text-decoration:none}
.um-lepas b{color:#fff}.um-lepas small{color:rgba(255,255,255,.8);font-size:.78rem}
a.um-lepas:hover{background:rgba(255,255,255,.18)}
html body .um .ut-cta .btn:first-child{background:#fff!important;color:var(--malam)!important;box-shadow:0 10px 24px -12px rgba(0,0,0,.6)}
.um .ut-cta{margin-top:18px}
html body .um .ut-kemajuan{border:0;border-left:1px solid rgba(255,255,255,.14);border-radius:0;background:rgba(255,255,255,.07);backdrop-filter:blur(8px);padding:26px 26px 22px;display:flex;flex-direction:column;justify-content:center;gap:16px}
.um-gelang{display:flex;align-items:center;gap:18px}
.um-gelang svg{flex:none;width:104px;height:104px}
.um-gelang circle{fill:none;stroke-width:10}
.um-gelang .trek{stroke:rgba(255,255,255,.16)}
.um-gelang .isi{stroke:url(#umG);stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%;transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)}
.um-gelang text{fill:#fff;font:800 25px Sora,sans-serif;text-anchor:middle;dominant-baseline:central}
.um-gelang b{display:block;font-size:1.05rem;color:#fff;line-height:1.3}
.um-gelang small{display:block;color:rgba(255,255,255,.8);font-size:.8rem;margin-top:3px;line-height:1.45}
.um .lv-lencana{margin:0;border-radius:18px}
/* jubin */
.um-jubin{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
.um-jubin a{position:relative;display:flex;align-items:center;gap:13px;padding:15px 16px;border-radius:20px;background:var(--kad);color:var(--teks);text-decoration:none;box-shadow:0 1px 2px rgba(20,24,60,.05),0 12px 28px -20px rgba(20,24,60,.35);transition:transform .18s,box-shadow .18s}
body.gelap .um-jubin a{border:1px solid var(--garis)}
.um-jubin a:hover{transform:translateY(-3px)}
.um-jubin i{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:var(--w);background:color-mix(in srgb,var(--w) 16%,var(--kad))}
.um-jubin svg{width:21px;height:21px}
.um-jubin b{display:block;font-size:1.5rem;font-weight:800;line-height:1.05;letter-spacing:-.03em}
.um-jubin span{display:block;font-size:.78rem;color:var(--kelabu);margin-top:3px}
/* lajur */
.um-lajur{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(290px,1fr);gap:14px;align-items:start}
.um-lajur>div{display:grid;gap:14px;min-width:0}
html body .um .um-lajur .kad{margin:0;border-radius:var(--um-r);min-width:0}
.um .ut-kepala,.um .mk-kepala{margin-bottom:14px}
html body .um .kad h2{font-size:1.06rem;letter-spacing:-.02em;margin:0}
html body #app .um .ut-kepala a{font-size:.78rem;font-weight:700;text-decoration:none;white-space:nowrap;padding:6px 11px;border-radius:10px;background:color-mix(in srgb,var(--ungu) 11%,var(--kad))}
html body #app .um .ut-kepala a:hover{background:color-mix(in srgb,var(--ungu) 20%,var(--kad))}
.um .mk-kepala h2 i,.um .ur-kad .ut-kepala h2 span{display:none}
/* grid jadual */
html body .um .ut-jgrid{border-spacing:5px}
html body #app .um .ut-jgrid thead th{background:none;font-size:.72rem;font-weight:600;color:var(--kelabu);text-align:center;padding:2px 4px 4px;outline:0}
html body #app .um .ut-jgrid tbody th{background:none;outline:0;vertical-align:middle;padding:6px 10px 6px 4px}
html body #app .um .ut-jgrid :is(thead,tbody) th.kini{color:var(--teks);background:color-mix(in srgb,var(--ungu) 18%,var(--kad));border-radius:12px}
html body #app .um .ut-jgrid td{min-width:112px;padding:0;height:58px;background:color-mix(in srgb,var(--kelabu) 7%,var(--kad));border-radius:14px}
html body #app .um .ut-jgrid td.kini{background:color-mix(in srgb,var(--ungu) 9%,var(--kad))}
html body:is(.gelap,:not(.gelap)) #app .um .ut-slot{height:100%;box-sizing:border-box;margin:0;border:0;border-radius:14px;padding:9px 12px;font-weight:600;line-height:1.35;color:var(--teks);background:color-mix(in srgb,var(--s,var(--ungu)) 15%,var(--kad));box-shadow:inset 3px 0 0 var(--s,var(--ungu));transition:transform .15s}
html body .um .ut-slot:hover{transform:translateY(-2px)}
html body .um .ut-slot+.ut-slot{margin-top:4px}
html body #app .um .ut-slot .st{font-weight:600;color:var(--kelabu)}
.um .ut-slot.draf{--s:#8D93B8}.um .ut-slot.dihantar{--s:#F0B429}.um .ut-slot.disahkan{--s:#2BB98F}.um .ut-slot.pindaan{--s:#E5605E}
/* maklumat guru ringkas */
.um-mk{font-size:.84rem;color:var(--kelabu)}
.um-mk .g{display:flex;align-items:center;gap:10px;margin-bottom:4px}
.um-mk .um-bar{flex:1;height:8px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--kelabu) 20%,var(--kad))}
.um-mk .um-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ungu),var(--hijau))}
.um-mk .g b{color:var(--teks)}
.um-lipat summary{cursor:pointer;list-style:none;font-size:.8rem;font-weight:700;color:var(--teks);padding:8px 0 2px}
.um-lipat summary::-webkit-details-marker{display:none}
.um-lipat summary::after{content:"▾";margin-left:6px;display:inline-block;transition:transform .2s}
.um-lipat[open] summary::after{transform:rotate(180deg)}
.um .mk-am{max-height:270px;overflow:auto}
.um .mk-am li{text-transform:none;font-weight:600}
/* aktiviti */
html body .um .um-suis{display:grid;grid-template-columns:1fr 1fr;width:100%;margin:0 0 12px;box-sizing:border-box}
html body .um .um-suis button{min-width:0;font-family:inherit;font-size:.82rem}
body.gelap .um .ut-ikon{background:color-mix(in srgb,var(--w,#8D93B8) 22%,var(--kad))}
.um .ut-ikon.disahkan{--w:#2BB98F}.um .ut-ikon.dihantar{--w:#F0B429}.um .ut-ikon.pindaan{--w:#E5605E}
body.gelap .um .ut-sejarah .isi a,body.gelap .um-jubin b{color:var(--teks)}
body.gelap .um .ur-item.ur-belum .ur-tambah{color:#B3A6FF}
.um .ut-sejarah .isi a{font-size:.88rem;line-height:1.35;display:block}
.um .ut-sejarah li:last-child{border-bottom:0}
/* takwim menegak */
.um .um-kanan .tk-garis{grid-template-columns:minmax(0,1fr);gap:0;margin:14px 0 10px}
.um .um-kanan .tk-garis::before{left:6px;right:auto;top:14px;bottom:14px;width:2px;height:auto}
.um .um-kanan .tk-garis .tk-titik{display:flex!important;align-items:center;gap:12px;text-align:left;padding:7px 0;font-size:.8rem}
.um .um-kanan .tk-titik i{flex:none;margin:0;box-sizing:border-box}
.um .um-kanan .tk-titik b{flex:1;min-width:0;font-size:.83rem}
.um .um-kanan .tk-petunjuk{font-size:.7rem}
.um .ut-sejarah{max-height:400px;overflow:auto}
.um .ut-sejarah li{flex-wrap:nowrap}
.um-sepi{display:flex;flex-direction:column;align-items:center;gap:8px}
.um .ut-kosong{border-radius:18px;padding:20px 16px;line-height:1.55}
.um [hidden]{display:none!important}
@media (max-width:1180px){.um-lajur{grid-template-columns:minmax(0,1fr)}.um .ut-hero-isi{grid-template-columns:minmax(0,1fr) 300px}}
@media (max-width:900px){
  html body .um .ut-hero{padding:0;border-radius:24px}
  .um .ut-hero-isi{grid-template-columns:minmax(0,1fr)}
  .um .ut-hero-isi>div:first-child{padding:24px 20px 20px}
  html body .um .ut-kemajuan{border-left:0;border-top:1px solid rgba(255,255,255,.14);padding:18px 20px}
  .um-gelang svg{width:84px;height:84px}
  .um-jubin{grid-template-columns:1fr 1fr;gap:10px}.um-jubin a{padding:13px 12px;gap:10px}.um-jubin i{width:38px;height:38px;border-radius:12px}
}
@media (max-width:700px) and (orientation:portrait){
  html body .um .ut-jgrid{border-spacing:3px}
  .um .ur-grid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -4px;padding:0 4px 6px}
  .um .ur-grid>.ur-item{flex:0 0 78%;scroll-snap-align:start}
  html body #app .um .ut-jgrid td{min-width:0;height:44px;border-radius:10px}
  html body:is(.gelap,:not(.gelap)) #app .um .ut-slot{text-align:center;padding:7px 3px 7px 6px;border-radius:10px;font-size:.64rem}
  html body #app .um .ut-jgrid tbody th{padding:4px 2px}
}
@media (prefers-reduced-motion:reduce){.um>*{animation:none}.um-gelang .isi{transition:none}}`;
  document.head.append(css);

  const en = () => document.documentElement.lang === "en";
  const T = (bm, e) => (en() ? e : bm);
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IK = {
    draf: svg('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    dihantar: svg('<path d="m22 2-7 20-4-9-9-4ZM22 2 11 13"/>'),
    disahkan: svg('<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
    pindaan: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'),
  };
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const minit = (t) => { const [h, m] = String(t).split(":"); return +h * 60 + +m; };

  const RINGKAS = { matematik: "MT", mathematics: "MATH", sains: "SN", science: "SCI", sejarah: "SEJ", "bahasa inggeris": "BI", english: "BI", "pendidikan islam": "PI", "pendidikan moral": "PM", "pendidikan muzik": "MZ", "pendidikan kesihatan": "PK", "bahasa arab": "BA" };
  const ringkas = (n) => {
    const t = String(n).trim(), k = RINGKAS[t.toLowerCase()]; if (k) return k;
    const p = t.replace(/\(.*?\)/g, "").split(/\s+/).filter((x) => x && !/^(dan|and|of|&)$/i.test(x));
    return p.length > 1 ? p.map((x) => x[0]).join("").toUpperCase() : t.length > 7 ? t.slice(0, 6) + "." : t;
  };

  /* Kelas sedang berjalan / seterusnya hari ini (hanya semasa sesi, bukan cuti) */
  function kelasSeterusnya() {
    const kini = new Date(), hari = iso(kini);
    if (!S.sesi || hari < S.sesi.mula || cutiPada(hari)) return "";
    const n = kini.getHours() * 60 + kini.getMinutes();
    const j = S.jadual.filter((x) => x.hari === kini.getDay() && minit(x.masa_tamat) > n).sort((a, b) => minit(a.masa_mula) - minit(b.masa_mula))[0];
    if (!j) return "";
    const jalan = minit(j.masa_mula) <= n;
    return `<a class="um-lepas" href="#rph?jadual=${j.id}&t=${hari}">${jalan ? "🟢" : "⏭️"} <b>${esc(j.kelas)} · ${esc(j.subjek_nama)}</b> <small>${jalan ? T("sedang berjalan, tamat", "in progress, ends") + " " + masa(j.masa_tamat) : T("seterusnya", "next") + " " + masa(j.masa_mula)}</small></a>`;
  }

  function susun() {
    const akar = $("#app"), hero = akar.querySelector(".ut-hero");
    if (!hero || akar.querySelector(".um")) return;
    const um = el(`<div class="um"></div>`), kiri = el("<div></div>"), kanan = el(`<div class="um-kanan"></div>`);
    const anak = [...akar.children];
    const kadIkut = (re) => anak.find((k) => k.matches(".kad") && re.test(k.querySelector("h2")?.textContent || ""));

    // ---- Hero ----
    const h1 = hero.querySelector("h1"), jam = new Date().getHours();
    if (h1) {
      const salam = jam < 12 ? T("Selamat pagi", "Good morning") : jam < 14 ? T("Selamat tengah hari", "Good afternoon") : jam < 19 ? T("Selamat petang", "Good afternoon") : T("Selamat malam", "Good evening");
      h1.innerHTML = `<span class="um-salam">${salam} 👋</span><span class="no-i18n">${esc((S.profil.nama || "").trim() || "Cikgu")}</span>`;
    }
    const pesan = hero.querySelector(".ut-pesan");
    if (pesan) {
      const b = el(`<div class="um-baris"></div>`); pesan.before(b); b.append(pesan);
      const lepas = kelasSeterusnya(); if (lepas) b.append(el(lepas));
    }
    const km = hero.querySelector(".ut-kemajuan");
    const angka = {};
    if (km) {
      const [siap, jumlah] = (km.querySelector(".angka")?.textContent.match(/\d+/g) || [0, 0]).map(Number);
      const KEY = ["draf", "dihantar", "disahkan", "pindaan", "ai"];
      km.querySelectorAll(".ut-cip span b").forEach((b, i) => (angka[KEY[i]] = +b.textContent || 0));
      const p = jumlah ? Math.round((siap / jumlah) * 100) : 0, C = 2 * Math.PI * 47;
      const label = km.querySelector(".lbl")?.textContent || "";
      const g = el(`<div class="um-gelang"><svg viewBox="0 0 114 114" role="img" aria-label="${p}%"><defs><linearGradient id="umG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9AEFF"/><stop offset="1" style="stop-color:var(--hijau)"/></linearGradient></defs>
        <circle class="trek" cx="57" cy="57" r="47"/>${p ? `<circle class="isi" cx="57" cy="57" r="47" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>` : ""}<text x="57" y="58">${p}%</text></svg>
        <div><b>${siap} / ${jumlah} ${T("kelas", "classes")}</b><small>${esc(label)}</small><small>${angka.ai || 0} ${T("guna AI bulan ini", "AI uses this month")}</small></div></div>`);
      const lv = km.querySelector(".lv-lencana");
      [...km.children].forEach((x) => x !== lv && x.remove());
      km.prepend(g);
      const isi = g.querySelector(".isi");
      if (isi) setTimeout(() => (isi.style.strokeDashoffset = C * (1 - p / 100)), 120);
    }

    // ---- Jubin status ----
    const m = mingguSemasa();
    const jubin = el(`<nav class="um-jubin" aria-label="${T("Status RPH minggu ini", "This week's lesson plan status")}">${[
      ["draf", "#7C86C9", T("Draf", "Draft")], ["dihantar", "#E5A323", T("Menunggu semakan", "Awaiting review")],
      ["disahkan", "#22A97F", T("Disahkan", "Approved")], ["pindaan", "#E5605E", T("Perlu pindaan", "Needs changes")],
    ].map(([k, w, l]) => `<a href="#minggu?m=${m}" style="--w:${w}"><i>${IK[k]}</i><div><b>${angka[k] || 0}</b><span>${l}</span></div></a>`).join("")}</nav>`);

    // ---- Kad kiri ----
    const kJadual = anak.find((k) => k.querySelector?.(".ut-grid-bungkus")) || kadIkut(/^Jadual /);
    const kTakwim = anak.find((k) => k.querySelector?.(".tk-garis"));
    const kRpt = akar.querySelector("#urRpt");
    [kJadual, kRpt].forEach((k) => k && kiri.append(k));

    // Telefon: nama subjek diringkaskan supaya muat dalam petak kecil (nama penuh kekal pada label)
    kJadual?.querySelectorAll(".ut-jg-potret .ut-slot").forEach((a) => {
      const st = a.querySelector(".st"), teks = [...a.childNodes].filter((n) => n.nodeType === 3), sub = teks[1];
      if (!sub || !st) return;
      a.setAttribute("aria-label", `${teks[0].textContent}, ${sub.textContent}, ${st.textContent}`);
      sub.textContent = ringkas(sub.textContent);
      st.textContent = a.classList.contains("kosong-rph") ? "+ RPH" : a.classList.contains("disahkan") ? T("✓ Sah", "✓ OK") : a.classList.contains("dihantar") ? T("Hantar", "Sent") : a.classList.contains("pindaan") ? T("Pinda", "Fix") : T("Draf", "Draft");
    });

    // ---- Kad kanan ----
    const mk = akar.querySelector(".mk-grid"), [kGuru, kAm] = mk ? [...mk.children] : [];
    const jd = kGuru?.querySelector(".mk-jadual");
    if (jd) {
      const td = [...jd.querySelectorAll("td")], siap = td.filter((x) => !x.classList.contains("mk-kosong")).length, p = Math.round((siap / (td.length || 1)) * 100);
      const r = el(`<div class="um-mk"><div class="g"><div class="um-bar"><i style="width:${p}%"></i></div><b>${p}%</b></div>${p < 100 ? T(`${td.length - siap} maklumat belum diisi.`, `${td.length - siap} details still missing.`) : T("Maklumat lengkap.", "All details complete.")}</div>`);
      const d = el(`<details class="um-lipat"><summary>${T("Lihat maklumat", "View details")}</summary></details>`);
      jd.before(r); r.after(d); d.append(jd);
    }
    const sej = akar.querySelector(".ut-grid");
    if (sej && sej.children.length === 2) {
      const [a, b] = [...sej.children], kad = el(`<div class="kad"><div class="ut-kepala"><h2>${T("Aktiviti terkini", "Recent activity")}</h2></div>
        <div class="tab um-suis" role="tablist"><button type="button" role="tab" class="aktif" aria-selected="true">${T("Penghantaran", "Submissions")}</button><button type="button" role="tab" aria-selected="false">${T("Semakan", "Reviews")}${angka.pindaan ? ` (${angka.pindaan})` : ""}</button></div></div>`);
      const isi = [a, b].map((k) => { k.querySelector(".ut-kepala")?.remove(); const d = el(`<div role="tabpanel"></div>`); d.append(...k.childNodes); return d; });
      isi[1].hidden = true; kad.append(...isi);
      const bt = [...kad.querySelectorAll(".um-suis button")];
      bt.forEach((x, i) => (x.onclick = () => bt.forEach((y, n) => { y.classList.toggle("aktif", n === i); y.setAttribute("aria-selected", n === i); isi[n].hidden = n !== i; })));
      kanan.append(kad); sej.remove();
    }
    [kTakwim, kGuru, kAm].forEach((k) => k && kanan.append(k));
    mk?.remove();

    // ---- Pasang: notis dahulu, hero, jubin, lajur; kad lain yang tidak dikenali kekal di bawah ----
    const baki = [...akar.children].filter((x) => x !== hero);
    const notis = baki.filter((x) => x.matches(".amaran,.berjaya,.ut-semak,.tk-ingat"));
    const lajur = el(`<div class="um-lajur"></div>`); lajur.append(kiri, kanan);
    akar.prepend(um);
    um.append(hero, jubin, ...notis, lajur, ...baki.filter((x) => !notis.includes(x)));
  }

  const asal = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const akar = $("#app");
    akar.classList.add("um-bina"); akar.style.setProperty("--rk", getComputedStyle(akar).paddingTop); window.PANTAS?.mula();
    try {
      const r = await asal(...a);
      try { susun(); } catch (e) { console.error("utama-moden", e); }
      return r;
    } finally { akar.classList.remove("um-bina"); window.PANTAS?.siap(); }
  };
})();
