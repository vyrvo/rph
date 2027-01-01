/* Vyrvo RPH — Penambahbaikan RPH
 * 1. RPH Mingguan: kad berwarna ikut hari (status setiap RPH) + kemajuan. Menggantikan jadual dan senarai lama.
 * 2. Menu "Arkib RPH": semua RPH sesi ini dikumpul ikut minggu, dengan carian & tapisan.
 * 3. Label "Minggu N" pada menu sisi (desktop) dan bar atas (telefon).
 * Dimuatkan selepas app.js, minggu.js & takwim-papar.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.baris:has(>#pilihM){flex-wrap:nowrap;align-items:center;gap:6px}
#pilihM{width:auto;min-width:0;max-width:240px;margin:0}
.rp-kemajuan{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rp-bar{flex:1;min-width:160px;height:8px;border-radius:99px;background:var(--garis,#E3E5EF);overflow:hidden}
.rp-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--ungu,#6d4aff),var(--hijau,#2ed3a2));border-radius:99px}
.rp-kepala{display:flex;align-items:center;gap:8px;margin:16px 0 6px;font-size:.78rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--kelabu)}
.rp-kepala i{width:8px;height:8px;border-radius:50%;background:#f5a524}.rp-kepala i.ok{background:var(--hijau,#2ed3a2)}
.rp-kepala em{font-style:normal;background:var(--garis,#E3E5EF);color:var(--malam,#111633);border-radius:99px;padding:1px 8px;font-size:.72rem}
.rp-senarai{list-style:none;margin:0;padding:0}
.rp-baris{display:grid;grid-template-columns:86px minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:10px 10px;border:1px solid var(--garis,#E3E5EF);border-left:3px solid var(--ungu,#6d4aff);border-radius:10px;margin:6px 0;background:#fff;cursor:pointer}
.rp-baris:hover{box-shadow:0 2px 10px rgba(17,22,51,.08)}
.rp-baris.belum{border-left-color:#f5a524;background:#fffdf7}
.rp-baris b{display:block;font-variant-numeric:tabular-nums}
.rp-baris .rp-tajuk{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rp-kosong{padding:14px;text-align:center;color:var(--kelabu);font-size:.88rem;border:1px dashed var(--garis,#E3E5EF);border-radius:10px}
.mg-grid{display:grid;grid-template-columns:repeat(var(--h),minmax(0,1fr));gap:12px;margin-top:16px}.mg-grid>div{display:grid;gap:8px;align-content:start;min-width:0}
.mg-grid h3{font-size:.86rem;margin:0 0 2px}.mg-grid .hari-ini h3{color:var(--ungu)}
.mg-kad{--t:var(--teks);display:grid;gap:5px;text-align:left;font:inherit;font-size:.84rem;line-height:1.35;color:var(--teks);background:color-mix(in srgb,var(--w) 27%,var(--kad));border:1.5px solid transparent;border-radius:13px;padding:10px 12px;width:100%;min-height:62px;cursor:pointer;overflow-wrap:anywhere;transition:border-color .2s}
.mg-kad{padding:0;cursor:default;align-content:start}.mg-isi{display:grid;gap:5px;width:100%;font:inherit;text-align:left;color:inherit;background:none;border:0;padding:10px 12px;cursor:pointer;border-radius:12px}
.mg-tukar{justify-self:start;margin:0 12px 11px;font:inherit;font-size:.78rem;font-weight:600;color:var(--ungu);background:var(--kad);border:1px solid color-mix(in srgb,var(--ungu) 35%,var(--garis));border-radius:9px;padding:6px 11px;cursor:pointer}.mg-tukar:hover{background:var(--ungu);color:#fff}
.mg-isi:focus-visible,.mg-tukar:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.mg-sp{font-size:.76rem;color:var(--kelabu);overflow-wrap:anywhere}.mg-sp>span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mg-kad .rp-tajuk>span{white-space:nowrap}.mg-kad.sedia{background:color-mix(in srgb,var(--w) 9%,var(--kad));border:1.5px dashed var(--w)}
.mg-kad em{font-style:normal;font-size:.78rem}.mg-kad .mg-tajuk{font-size:.78rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mg-kad small{display:flex;align-items:center;gap:6px;font-size:.76rem;font-weight:600}.mg-kad small::before{content:"";flex:none;width:11px;height:11px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box}
.mg-kad.dihantar small::before{background:currentColor}.mg-kad.disahkan small::before{content:"✓";border:0;width:auto;height:auto;font-weight:800}
.mg-kad.pindaan{border-color:#D64545}.mg-kad.pindaan small::before{content:"!";border:0;width:auto;height:auto;font-weight:800}
.mg-kad.belum{background:transparent;border:1.5px dashed color-mix(in srgb,var(--kelabu) 45%,transparent)}.mg-kad.belum :is(em,small){color:var(--kelabu);font-weight:500}
.mg-kad:hover{border-color:var(--w);border-style:solid}.mg-kad:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.mg-cuti{margin:0;padding:10px 12px;border-radius:13px;background:color-mix(in srgb,var(--kelabu) 9%,var(--kad));font-size:.82rem}
.mg-tambah{font-size:.8rem;padding:4px 2px}
@media (max-width:900px){.mg-grid{grid-template-columns:1fr;gap:18px}.mg-grid>div{grid-template-columns:1fr 1fr}.mg-grid :is(h3,.mg-cuti,.mg-tambah){grid-column:1/-1}.mg-tambah{padding:8px 2px}}
.rp-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.rp-alat input{flex:1;min-width:200px;margin:0}.rp-alat select{width:auto;margin:0}
.rp-minggu{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:18px 0 4px}
.rp-minggu h3{margin:0;font-size:1rem}
.sisi-minggu{display:flex;align-items:center;gap:8px;margin:6px 0 2px;padding:8px 10px;border-radius:10px;background:rgba(46,211,162,.1);color:#bdf5e3;font-size:.76rem;font-weight:600;text-decoration:none}
.sisi-minggu svg{flex:none}
body.sisi-kecil .sisi-minggu span{display:none}body.sisi-kecil .sisi-minggu{justify-content:center}
.bar-minggu{margin-left:auto;font-size:.72rem;font-weight:700;padding:4px 10px;border-radius:99px;background:rgba(109,74,255,.1);color:#4a2fd1;white-space:nowrap;text-decoration:none}
@media (max-width:640px){.rp-baris{grid-template-columns:70px minmax(0,1fr)}.rp-baris>.lencana,.rp-baris>.rp-tindak{grid-column:2;justify-self:start}}`;
  document.head.append(gaya);

  const pendekT = (t) => new Date(t + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" });
  const sama = (r, j) => r.kelas === j.kelas && masa(r.masa_mula) === masa(j.masa_mula);

  /* Warna subjek: sama pada RPH Mingguan dan panel jana AI */
  const WARNA = ["#F2994A", "#2FA58B", "#7C6CE6", "#3E8ED0", "#E0679B", "#8DB82E", "#D9825B", "#3AA7B5", "#C16BD8", "#5B6BC9"];
  const peta = new Map();
  window.warnaSubjek = (n) => {
    for (const x of [...S.jadual.map((j) => j.subjek_nama), n]) if (!peta.has(x || "")) peta.set(x || "", WARNA[peta.size % WARNA.length]);
    return peta.get(n || "");
  };

  /* ---------- 1. RPH Mingguan: kad ikut hari ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r = await asalMinggu(...a);
    const jadualKad = $("#app .jadual-minggu")?.closest(".kad"); if (!jadualKad) return r;
    const m = +(param().m || mingguSemasa()), dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
    const rph = semak(await sb.from("rph").select("id,tarikh,minggu,jadual_id,masa_mula,masa_tamat,kelas,subjek_id,subjek_nama,bilangan_murid,tema,tajuk,sk_teks,sp_teks,sk_ids,sp_ids,objektif,kriteria_kejayaan,set_induksi,penutup,aktiviti,status").eq("user_id", S.user.id)
      .gte("tarikh", dari).lte("tarikh", hingga).order("tarikh").order("masa_mula"));
    const ikut = (x, y) => masa(x.masa_mula).localeCompare(masa(y.masa_mula)), hariIni = iso(new Date());
    const rptM = semak(await sb.from("rpt").select("kelas,subjek_nama,tema,tajuk,sp_teks").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("minggu", m));
    const semua = new Map(); // kad minggu ini: kunci → data
    let belum = 0;
    const lajur = hariSekolah().map((h) => {
      const t = tarikhHari(m, h), c = cutiPada(t), ada = rph.filter((x) => x.tarikh === t);
      const tiada = c ? [] : S.jadual.filter((j) => j.hari === h && !ada.some((x) => sama(x, j)));
      ada.forEach((x) => (x.kosong = PILIH_SP.boleh(x) && PILIH_SP.kosong(x)));
      belum += tiada.length + ada.filter((x) => x.kosong).length;
      const kad = [...ada, ...tiada.map((j) => { const rp = rptM.find((y) => y.kelas === j.kelas && y.subjek_nama === j.subjek_nama); return { ...j, jadual_id: j.id, baru: 1, tarikh: t, minggu: m, tajuk: rp?.tajuk, sp_teks: rp?.sp_teks }; })].sort(ikut).map((x) => {
        const k = x.baru ? "b" + x.jadual_id + t : x.id, pilih = PILIH_SP.boleh(x), belumSiap = x.baru || x.kosong; x.minggu ||= m; semua.set(k, x);
        const sp = pilih ? String(x.sp_teks || "").split("\n").map((l) => l.trim()).filter((l) => l && !/:$/.test(l) && !/^\d+\.\d+(?![.\d])/.test(l)) : [];
        const status = x.baru ? "Belum dijana" : x.kosong ? "Sedia dijana" : STATUS_LABEL[x.status];
        return `<div class="mg-kad ${x.baru ? "belum" : x.kosong ? "sedia" : x.status}" ${x.baru ? "" : `data-buka="${x.id}"`} style="--w:${warnaSubjek(x.subjek_nama)}"><button type="button" class="mg-isi" data-kad="${k}">
          <span class="rp-tajuk"><em>${masa(x.masa_mula)}</em> <b>${esc(x.subjek_nama || "")}</b> <span>${esc(x.kelas || "")}</span></span>
          ${x.tajuk && (pilih || !x.baru) ? `<span class="mg-tajuk">${esc(x.tajuk)}</span>` : ""}${belumSiap && sp.length ? `<span class="mg-sp">${/^\d+(\.\d+)+$/.test(sp[0]) ? "" : `<span>${esc(sp[0])}</span>`}${sp.length > 1 ? `<b>${sp.length} SP</b>` : ""}</span>` : ""}<small>${status}</small></button>
          ${pilih && (belumSiap || ["draf", "pindaan"].includes(x.status)) ? `<button type="button" class="mg-tukar" data-pilih="${k}">${belumSiap ? "Pilih SK/SP" : "Tukar SK/SP"}</button>` : ""}</div>`;
      }).join("");
      return `<div class="${t === hariIni ? "hari-ini" : ""}"><h3><span>${HARI[h]}</span>, <span>${pendekT(t)}</span></h3>${c ? `<p class="mg-cuti">🌴 ${esc(c.nama)}</p>` : ""}${kad}${c ? "" : `<a class="mg-tambah" href="#rph?t=${t}">+ RPH tambahan</a>`}</div>`;
    });
    const siap = rph.filter((x) => !x.kosong).length, jumlah = belum + siap, peratus = jumlah ? Math.round((siap / jumlah) * 100) : 0;
    const sah = rph.filter((x) => x.status === "disahkan").length;
    jadualKad.insertAdjacentHTML("beforebegin", `<div class="kad">
      <div class="rp-kemajuan"><div><b>${siap}/${jumlah}</b> <span class="kecil">RPH dijana · ${sah} disahkan</span></div><div class="rp-bar"><i style="width:${peratus}%"></i></div><b>${peratus}%</b></div>
      ${S.jadual.length ? "" : `<div class="rp-kosong">Belum ada jadual. <a href="#jadual">Isi jadual waktu →</a></div>`}</div>
      <div class="mg-grid" style="--h:${lajur.length}">${lajur.join("")}</div>`);
    jadualKad.remove(); // paparan kad ikut hari menggantikan jadual lama
    const bukaPilih = (k, b) => cuba(() => PILIH_SP.buka(semua.get(k), [...semua.values()], async () => { const y = scrollY; await LALUAN.minggu(); setTimeout(() => scrollTo({ top: y }), 260); }), b);
    $$("[data-pilih]").forEach((b) => (b.onclick = () => bukaPilih(b.dataset.pilih, b)));
    $$(".mg-isi[data-kad]").forEach((b) => (b.onclick = () => { const x = semua.get(b.dataset.kad);
      if ((x.baru || x.kosong) && PILIH_SP.boleh(x)) bukaPilih(b.dataset.kad, null); else location.hash = x.baru ? `#rph?jadual=${x.jadual_id}&t=${x.tarikh}` : `#rph?id=${x.id}`; }));
    // Draf yang belum ditulis tidak dihantar kepada penyemak
    const bH = $("#bHantarSemua"), hantar = bH?.onclick, nKosong = rph.filter((x) => x.kosong).length;
    if (hantar && nKosong) bH.onclick = () => toast(`${nKosong} RPH belum ada isi. Tekan Jana RPH minggu ini dahulu.`, true);
    const kini = $(".mg-grid .hari-ini"); // telefon: terus ke hari ini
    if (kini && matchMedia("(max-width:700px)").matches) setTimeout(() => { const y = kini.getBoundingClientRect().top + scrollY - 72; if (kini.isConnected && !$("#janaHidup") && y > 200) scrollTo({ top: y, behavior: "smooth" }); }, 180);
    return r;
  };

  /* ---------- 2. Arkib RPH ---------- */
  async function semuaRph() {
    const out = [], dari = S.sesi?.mula || `${TAHUN}-01-01`;
    for (let i = 0; ; i += 1000) {
      const d = semak(await sb.from("rph").select("id,tarikh,minggu,masa_mula,kelas,subjek_nama,tajuk,status").eq("user_id", S.user.id)
        .gte("tarikh", dari).order("tarikh", { ascending: false }).order("masa_mula").range(i, i + 999));
      out.push(...d); if (d.length < 1000) break;
    }
    return out;
  }
  LALUAN.arkib = async () => {
    const p = param(), q = (p.q || "").toLowerCase(), st = p.s || "semua", sub = p.sub || "";
    const semua = await semuaRph();
    semua.forEach((x) => (x.mg = x.minggu || mingguKe(x.tarikh) || 0));
    const subjek = [...new Set(semua.map((x) => x.subjek_nama).filter(Boolean))].sort();
    const papar = semua.filter((x) => (st === "semua" || x.status === st) && (!sub || x.subjek_nama === sub) &&
      (!q || [x.tajuk, x.kelas, x.subjek_nama].join(" ").toLowerCase().includes(q)));
    const kump = new Map(); papar.forEach((x) => (kump.get(x.mg) || kump.set(x.mg, []).get(x.mg)).push(x));
    const bil = (s) => semua.filter((x) => x.status === s).length;
    const ke = (o) => { const n = { ...p, ...o }; Object.keys(n).forEach((k) => !n[k] && delete n[k]); location.hash = "#arkib" + (Object.keys(n).length ? "?" + new URLSearchParams(n) : ""); };
    app().innerHTML = `<div class="baris ruang"><div><h1>Arkib RPH</h1><p class="kecil">${semua.length} RPH sesi ${TAHUN}, dikumpul ikut minggu.</p></div></div>
      <div class="rp-alat"><input id="rpCari" placeholder="Cari tajuk, kelas atau subjek…" value="${esc(p.q || "")}">
        <select id="rpSub"><option value="">Semua subjek</option>${subjek.map((s) => `<option ${s === sub ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></div>
      <div class="tab">${[["semua", `Semua (${semua.length})`], ...["draf", "dihantar", "pindaan", "disahkan"].map((s) => [s, `${STATUS_LABEL[s]} (${bil(s)})`])]
        .map(([k, l]) => `<button class="${k === st ? "aktif" : ""}" data-s="${k}">${l}</button>`).join("")}</div>
      ${kump.size ? [...kump].map(([mg, rs]) => `<div class="rp-minggu"><h3>Minggu ${mg || "-"} <span class="kecil">${pendekT(rs[rs.length - 1].tarikh)} – ${pendekT(rs[0].tarikh)} · ${rs.length} RPH</span></h3>
          <div class="baris"><a class="btn kecil garis" href="#minggu?m=${mg}">Buka minggu</a><button class="btn kecil garis" data-cetak="${rs.map((x) => x.id).join(",")}">🖨️ Cetak</button></div></div>
        <ul class="rp-senarai">${[...rs].reverse().map((x) => `<li class="rp-baris" data-buka="${x.id}">
          <div><b>${pendekT(x.tarikh)}</b><span class="kecil">${HARI[new Date(x.tarikh + "T00:00:00").getDay()]} · ${masa(x.masa_mula)}</span></div>
          <div class="rp-tajuk"><b>${esc(x.tajuk || "Tiada tajuk")}</b><span class="kecil">${esc(x.subjek_nama)} · ${esc(x.kelas)}</span></div>
          <span class="lencana ${x.status}">${STATUS_LABEL[x.status]}</span><span class="rp-tindak kecil">Buka →</span></li>`).join("")}</ul>`).join("")
        : `<div class="kad"><div class="rp-kosong">${semua.length ? "Tiada RPH sepadan dengan carian." : `Belum ada RPH. <a href="#minggu">Jana RPH minggu ini →</a>`}</div></div>`}`;
    $("#rpCari").onchange = (e) => ke({ q: e.target.value.trim() });
    $("#rpSub").onchange = (e) => ke({ sub: e.target.value });
    $$(".tab button[data-s]").forEach((b) => (b.onclick = () => ke({ s: b.dataset.s === "semua" ? "" : b.dataset.s })));
    $$(".rp-baris[data-buka]").forEach((d) => (d.onclick = () => (location.hash = `#rph?id=${d.dataset.buka}`)));
    $$("[data-cetak]").forEach((b) => (b.onclick = () => cuba(async () => {
      const r = semak(await sb.from("rph").select("*").in("id", b.dataset.cetak.split(",")).order("tarikh").order("masa_mula"));
      cetak(r);
    }, b)));
  };

  /* ---------- 3. Menu sisi: Arkib + label minggu ---------- */
  const IKON_ARKIB = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>';
  const IKON_KAL = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/></svg>';
  function labelMinggu() {
    if (!S.sesi) return "";
    const hariIni = iso(new Date());
    if (hariIni < S.sesi.mula) return `Sesi ${TAHUN} · mula ${pendekT(S.sesi.mula)}`;
    const c = cutiPada(hariIni); const m = mingguSemasa();
    if (c && c.hingga > hariIni) return `${c.nama}`;
    return `Minggu ${m} · ${pendekT(tarikhMinggu(m))}–${pendekT(tarikhHari(m, 6))}`;
  }
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    const h = location.hash.slice(1).split("?")[0];
    const mg = $('#sisi a.sisi-item[href="#minggu"]');
    if (mg && !$('#sisi a[href="#arkib"]'))
      mg.insertAdjacentHTML("afterend", `<a href="#arkib" class="sisi-item ${h === "arkib" ? "aktif" : ""}" title="Arkib RPH">${IKON_ARKIB}<span>Arkib RPH</span></a>`);
    const label = labelMinggu();
    if (label) {
      $("#sisi .sisi-minggu")?.remove();
      const selepas = $("#sisi .sisi-sekolah") || $("#sisi .sisi-kepala");
      selepas?.insertAdjacentHTML("afterend", `<a href="#takwim" class="sisi-minggu" title="${esc(label)}">${IKON_KAL}<span>${esc(label)}</span></a>`);
      $("#bar .bar-minggu")?.remove();
      $("#bar")?.insertAdjacentHTML("beforeend", `<a href="#takwim" class="bar-minggu">${esc(label.replace(/ ·.*$/, ""))}</a>`);
    }
    return r;
  };
})();
