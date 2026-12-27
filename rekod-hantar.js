/* Vyrvo RPH — Rekod penghantaran RPH mingguan + tarikh hantar
 * Semakan RPH (penyemak/admin): tab di atas — 1. Rekod penghantaran (jadual semua guru × minggu), 2. Papan level guru (level.js),
 *   3. Semak RPH (penapis status, senarai RPH guru dan Laporan gred guru).
 * Rekod RPH (guru): tab 1 dan 2 sahaja, untuk semua guru sekolah. Data ringkas daripada RPC rekod_sekolah (level.js).
 *   ✓ hijau = semua RPH minggu itu dihantar sebelum atau tepat pada tarikh hantar
 *   ✓ merah = ada RPH minggu itu dihantar selepas tarikh hantar
 *   ★ = purata gred RPH minggu itu,  – = tiada RPH dihantar dan tarikh hantar sudah lepas
 * Sekolah → Tarikh hantar (admin sekolah): hari, masa dan minggu (sama/sebelum) tarikh hantar,
 *   dan ubah tarikh hantar mana-mana minggu secara manual (cth. bila jatuh pada hari cuti).
 * Disimpan dalam sekolah.tetapan_hantar:
 *   { hari: 0-6 (0 = Ahad), masa: "HH:MM", minggu: "sama"|"sebelum", ubah: { "<no minggu>": "YYYY-MM-DDTHH:MM" } }
 * Semua masa dalam waktu Malaysia (UTC+8). RPH yang dihantar semula selepas pindaan dikira ikut masa hantar terakhir.
 * Dimuatkan selepas semakan-guru.js.
 */
"use strict";
(() => {
  const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
  const ZON = "Asia/Kuala_Lumpur";

  const gaya = document.createElement("style");
  gaya.textContent = `
.rh-petunjuk{display:flex;gap:14px;flex-wrap:wrap;font-size:.8rem;color:var(--kelabu);margin:4px 0 10px}
.rh-petunjuk span{display:inline-flex;align-items:center;gap:5px}
.rh-amaran{background:#fff6e0;border:1px solid #ffe2a8;color:#7a5200;border-radius:12px;padding:8px 12px;font-size:.84rem;margin:0 0 10px}
.rh-skrol{overflow-x:auto;border:1px solid var(--garis);border-radius:12px;-webkit-overflow-scrolling:touch}
.rh-jadual{border-collapse:separate;border-spacing:0;font-size:.84rem;min-width:100%}
.rh-jadual th,.rh-jadual td{padding:6px 4px;border-bottom:1px solid var(--garis);border-right:1px solid var(--garis);text-align:center;white-space:nowrap}
.rh-jadual tr>:last-child{border-right:0}
.rh-jadual td.rh-m{height:38px}
.rh-jadual tr.rh-kump td{background:color-mix(in srgb,var(--ungu) 8%,var(--kad));text-align:left;font-size:.8rem;padding:7px 10px;color:var(--teks)}
.rh-jadual tr.rh-kump td span{position:sticky;left:10px}
.rh-jadual thead th{font-size:.72rem;color:var(--kelabu);font-weight:700;background:var(--kad);position:sticky;top:0}
.rh-jadual thead th small{display:block;font-weight:500;font-size:.66rem}
.rh-jadual th.kini,.rh-jadual td.kini{background:color-mix(in srgb,var(--ungu) 9%,var(--kad))}
.rh-jadual .rh-nama{position:sticky;left:0;z-index:1;background:var(--kad);text-align:left;padding-left:10px;min-width:180px;max-width:240px;overflow:hidden;text-overflow:ellipsis;border-right:1px solid var(--garis)}
.rh-jadual thead .rh-nama{z-index:2}
.rh-jadual td.rh-m{min-width:42px}
.rh-jadual .rh-jum{font-weight:700;min-width:44px}
.rh-jadual tr.saya td,.rh-jadual tr.saya .rh-nama{background:color-mix(in srgb,var(--ungu) 9%,var(--kad));font-weight:600}
.rh-tick{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;color:#fff;font-weight:800;font-size:.8rem;line-height:1}
.rh-tick.tepat{background:#1fa971}.rh-tick.lewat{background:#d9534f}
.rh-b{display:block;color:#f5a524;font-size:.7rem;font-weight:700;line-height:1.2}
.rh-tiada{color:#b7bad0}
.rh-cuti{color:#d98a0b}
.rh-tetap{width:100%;border-collapse:collapse;font-size:.86rem}
.rh-tetap th,.rh-tetap td{padding:6px;border-bottom:1px solid var(--garis);text-align:left;vertical-align:middle}
.rh-tetap th{font-size:.74rem;color:var(--kelabu)}
.rh-tetap input{margin:0;width:auto;min-width:200px}
.rh-tetap tr.cuti{background:#fff6e0}.rh-tetap tr.manual{background:color-mix(in srgb,var(--ungu) 7%,var(--kad))}
body.gelap .rh-amaran,body.gelap .rh-tetap tr.cuti{background:#3a2f12;color:#ffd98a;border-color:#5a4618}
.rh-medan{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0 4px}
.rh-medan label{font-weight:600;font-size:.84rem}.rh-medan select,.rh-medan input{margin:4px 0 0}
.rh-panel{padding-top:6px}
.rh-tabbar{display:flex;gap:2px;border-bottom:1px solid var(--garis);margin:0 0 14px;overflow-x:auto}
.rh-tabbar button{border:0;background:none;padding:10px 14px;font:600 .95rem Sora,sans-serif;color:var(--kelabu);border-bottom:3px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
.rh-tabbar button.aktif{color:var(--ungu);border-bottom-color:var(--ungu)}
.rh-panel .rh-isi{border:0;box-shadow:none;padding:0;margin:0;background:none;border-radius:0}
.rh-panel .rh-isi>.baris.ruang>h2{display:none}
.rh-panel .rh-isi>.baris.ruang{justify-content:flex-end;margin-bottom:6px}
.rh-panel .rh-isi>.baris.ruang:not(:has(> :not(h2))){display:none}
.rh-panel .rh-semak>.kad{box-shadow:none}
.rh-panel .rh-semak>.kad:last-child{margin-bottom:0}
@media (max-width:760px){.rh-medan{grid-template-columns:1fr}.rh-jadual .rh-nama{min-width:130px;max-width:150px}}`;
  document.head.append(gaya);

  /* ---------- Tarikh hantar ---------- */
  const tambahHari = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  const lalai = () => ({ hari: hariSekolah()[0], masa: "08:00", minggu: "sama", ubah: {} });
  function tetapan() {
    const t = S.sekolah?.tetapan_hantar || {}, l = lalai();
    return {
      hari: Number.isInteger(t.hari) && t.hari >= 0 && t.hari <= 6 ? t.hari : l.hari,
      masa: /^\d{2}:\d{2}$/.test(t.masa || "") ? t.masa : l.masa,
      minggu: t.minggu === "sebelum" ? "sebelum" : "sama",
      ubah: t.ubah && typeof t.ubah === "object" ? { ...t.ubah } : {},
    };
  }
  // Tarikh hantar ikut tetapan (tanpa ubahan manual), format "YYYY-MM-DDTHH:MM"
  function ikutTetapan(m, t) {
    const mulaKe = kumpulan() === "A" ? 0 : 1;
    let d = tambahHari(tarikhMinggu(m), (t.hari - mulaKe + 7) % 7);
    if (t.minggu === "sebelum") d = tambahHari(d, -7);
    return `${d}T${t.masa}`;
  }
  function tarikhHantar(m, t = tetapan()) {
    const manual = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t.ubah[m] || "") ? t.ubah[m] : null;
    const nilai = manual || ikutTetapan(m, t);
    return { nilai, manual: !!manual, cuti: cutiPada(nilai.slice(0, 10)) || null, masa: new Date(nilai + ":00+08:00") };
  }
  window.tarikhHantarRph = tarikhHantar;
  const fmt = (dt, opt) => dt.toLocaleString("ms-MY", { timeZone: ZON, ...opt });
  const fmtPenuh = (dt) => fmt(dt, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const fmtJam = (masa) => { const [h, m] = masa.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "pagi" : h < 14 ? "tengah hari" : h < 19 ? "petang" : "malam"}`; };
  const ringkasTetapan = (t) => `${HARI[t.hari]}, ${fmtJam(t.masa)} (${t.minggu === "sebelum" ? "minggu sebelum PdP" : "minggu yang sama"})`;
  const julatMinggu = (m) => { const a = tarikhMinggu(m), b = tambahHari(a, 6), o = { day: "numeric", month: "short" }; return `${new Date(a + "T00:00:00").toLocaleDateString("ms-MY", o)} – ${new Date(b + "T00:00:00").toLocaleDateString("ms-MY", o)}`; };
  // Minggu akan datang yang tarikh hantarnya jatuh pada cuti dan belum diubah
  const mingguCuti = (t, dari) => Array.from({ length: Math.max(0, jumlahMinggu() - dari + 1) }, (_, i) => dari + i)
    .filter((m) => { const h = tarikhHantar(m, t); return !h.manual && h.cuti; });

  /* ---------- Semakan RPH: rekod penghantaran ---------- */
  const purataTeks = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

  async function kadRekod() {
    const t = tetapan(), jm = jumlahMinggu(), mNow = mingguSemasa(), kini = Date.now();
    const [guru, rph, peta] = await Promise.all([
      sb.from("profil").select("id,nama,peranan").eq("sekolah_id", S.profil.sekolah_id).then((x) => semak(x) || []),
      window.rekodSekolah().then((x) => x.rph),
      sb.from("penyemak_guru").select("penyemak_id,guru_id").eq("sekolah_id", S.profil.sekolah_id).then((x) => (x.error ? [] : x.data || [])),
    ]);
    const tarikh = Array.from({ length: jm + 1 }, (_, m) => (m ? tarikhHantar(m, t) : null));
    const kump = new Map(); // user_id -> Map(minggu -> [rph])
    rph.forEach((x) => {
      const m = mingguKe(x.tarikh); if (!m || m < 1 || m > jm) return;
      const u = kump.get(x.user_id) || kump.set(x.user_id, new Map()).get(x.user_id);
      (u.get(m) || u.set(m, []).get(m)).push(x);
    });
    const barisGuru = (g) => {
      const jum = { tepat: 0, lewat: 0, tiada: 0 };
      const sel = [];
      for (let m = 1; m <= jm; m++) {
        const h = tarikh[m], list = kump.get(g.id)?.get(m) || [], kelas = m === mNow ? "rh-m kini" : "rh-m";
        if (list.length) {
          const masaHantar = list.map((x) => (x.dihantar_pada ? new Date(x.dihantar_pada) : null)).filter(Boolean);
          const akhir = masaHantar.length ? new Date(Math.max(...masaHantar)) : null;
          const lewat = !!akhir && akhir > h.masa;
          const g5 = list.filter((x) => x.gred), pur = g5.length ? g5.reduce((s, x) => s + x.gred, 0) / g5.length : 0;
          jum[lewat ? "lewat" : "tepat"]++;
          const tip = `${list.length} RPH dihantar${akhir ? ` · terakhir ${fmtPenuh(akhir)}` : ""} · tarikh hantar ${fmtPenuh(h.masa)}${g5.length ? ` · purata ${purataTeks(Math.round(pur * 10) / 10)} bintang (${g5.length} bergred)` : ""}`;
          sel.push(`<td class="${kelas}" title="${esc(tip)}"><span class="rh-tick ${lewat ? "lewat" : "tepat"}">✓</span>${g5.length ? `<span class="rh-b">★${purataTeks(Math.round(pur * 10) / 10)}</span>` : ""}</td>`);
        } else if (kini > h.masa) {
          jum.tiada++;
          sel.push(`<td class="${kelas}" title="Tiada RPH dihantar · tarikh hantar ${esc(fmtPenuh(h.masa))}"><span class="rh-tiada">–</span></td>`);
        } else sel.push(`<td class="${kelas}"></td>`);
      }
      return `<tr${g.id === S.user.id ? ' class="saya"' : ""}><td class="rh-nama" title="${esc(g.nama)}">${esc(g.nama || "-")}${g.id === S.user.id ? " (anda)" : ""}</td><td class="rh-jum" style="color:#1fa971">${jum.tepat}</td><td class="rh-jum" style="color:#d9534f">${jum.lewat}</td><td class="rh-jum rh-tiada">${jum.tiada}</td>${sel.join("")}</tr>`;
    };
    // Susun guru ikut penyemak: satu kumpulan bagi setiap penyemak, kemudian guru tanpa penyemak, kemudian pentadbir
    const ikutNama = (a, b) => (a.nama || "").localeCompare(b.nama || "", "ms");
    const peti = new Map(guru.map((g) => [g.id, g]));
    const ahli = new Map(); // penyemak_id -> [guru]
    peta.forEach((x) => { const g = peti.get(x.guru_id); if (g) (ahli.get(x.penyemak_id) || ahli.set(x.penyemak_id, []).get(x.penyemak_id)).push(g); });
    const adaPy = new Set(peta.filter((x) => peti.has(x.guru_id)).map((x) => x.guru_id));
    const kumpulanPy = [...ahli.entries()].map(([id, senarai]) => ({ id, label: `Penyemak: <b>${esc(peti.get(id)?.nama || "Penyemak lain")}</b>`, nama: peti.get(id)?.nama || "~", senarai }))
      .sort((a, b) => (b.id === S.user.id) - (a.id === S.user.id) || b.senarai.some((g) => g.id === S.user.id) - a.senarai.some((g) => g.id === S.user.id) || a.nama.localeCompare(b.nama, "ms"));
    const bukanGuru = (g) => ["penyemak", "admin_sekolah"].includes(g.peranan);
    const tanpa = guru.filter((g) => !adaPy.has(g.id));
    const kumpulanSemua = [...kumpulanPy,
      { label: "<b>Belum ada penyemak</b> (disemak oleh admin sistem)", senarai: tanpa.filter((g) => !bukanGuru(g)) },
      { label: "<b>Pentadbir</b>", senarai: tanpa.filter(bukanGuru) }].filter((k) => k.senarai.length);
    const lajur = 4 + jm;
    const baris = kumpulanSemua.map((k) => `<tr class="rh-kump"><td colspan="${lajur}"><span>${k.label} · ${k.senarai.length} guru</span></td></tr>`
      + [...k.senarai].sort((a, b) => (b.id === S.user.id) - (a.id === S.user.id) || ikutNama(a, b)).map(barisGuru).join(""));
    const kepala = Array.from({ length: jm }, (_, i) => {
      const m = i + 1, h = tarikh[m], amaran = !h.manual && h.cuti;
      const tip = `Minggu ${m} (${julatMinggu(m)}) · hantar sebelum ${fmtPenuh(h.masa)}${h.manual ? " · diubah oleh admin" : ""}${h.cuti ? ` · jatuh pada cuti: ${h.cuti.nama}` : ""}`;
      return `<th class="${m === mNow ? "kini" : ""}" title="${esc(tip)}">M${m}${amaran ? ' <span class="rh-cuti">⚠</span>' : ""}<small>${esc(fmt(h.masa, { day: "numeric", month: "numeric" }))}</small></th>`;
    }).join("");
    const admin = S.profil.peranan === "admin_sekolah", guruSahaja = S.profil.peranan === "guru", cuti = guruSahaja ? [] : mingguCuti(t, mNow);
    app().insertAdjacentHTML("beforeend", `<div class="kad" id="rhKad"><div class="baris ruang"><h2>Rekod penghantaran RPH</h2>
      <div class="baris">${guruSahaja ? "" : `<button class="btn kecil" id="rhPdf" title="Muat turun rekod penghantaran sebagai PDF landskap">⬇ Muat turun PDF</button>`}
      ${admin ? `<a class="btn kecil garis" href="#sekolah?t=hantar">⚙ Tarikh hantar</a>` : ""}</div></div>
      <p class="kecil" style="margin:0">Tarikh hantar: <b>${esc(ringkasTetapan(t))}</b>. Tarikh di bawah setiap minggu ialah tarikh hantar minggu itu.</p>
      <div class="rh-petunjuk"><span><span class="rh-tick tepat">✓</span> Hantar sebelum tarikh hantar</span><span><span class="rh-tick lewat">✓</span> Hantar selepas tarikh hantar</span>
        <span><b style="color:#f5a524">★</b> Purata gred minggu itu${guruSahaja ? " (RPH anda sahaja)" : ""}</span><span><span class="rh-tiada">–</span> Tiada RPH dihantar</span></div>
      ${cuti.length ? `<div class="rh-amaran">⚠ Tarikh hantar ${cuti.length} minggu akan datang jatuh pada hari cuti: ${cuti.map((m) => `Minggu ${m}`).join(", ")}.
        ${admin ? `<a href="#sekolah?t=hantar">Ubah tarikh hantar</a>` : "Admin sekolah boleh mengubahnya."}</div>` : ""}
      <div class="rh-skrol"><table class="rh-jadual"><thead><tr><th class="rh-nama">Guru</th><th title="Minggu dihantar sebelum tarikh hantar">Tepat</th><th title="Minggu dihantar selepas tarikh hantar">Lewat</th><th title="Minggu tiada RPH dihantar">Tiada</th>${kepala}</tr></thead>
      <tbody>${baris.join("") || `<tr><td class="rh-nama kecil">Tiada guru.</td></tr>`}</tbody></table></div></div>`);
    if ($("#rhPdf")) $("#rhPdf").onclick = (e) => cuba(muatTurunPdf, e.currentTarget);
    return $("#rhKad");
  }
  // PDF dijana oleh pelayan (laporan-hantar) supaya sama dengan laporan mingguan di Google Drive
  async function muatTurunPdf() {
    const { data: { session } } = await sb.auth.getSession();
    const r = await fetch(`${SB_URL}/functions/v1/laporan-hantar`, {
      method: "POST", headers: { Authorization: `Bearer ${session?.access_token ?? ""}`, apikey: SB_KEY, "Content-Type": "application/json" }, body: "{}",
    });
    if (!r.ok) { let m = "Gagal menjana PDF"; try { m = (await r.json()).ralat || m; } catch { /* bukan JSON */ } throw new Error(m); }
    const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: "application/pdf" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `Rekod penghantaran RPH ${iso(new Date())}.pdf` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast("PDF dimuat turun");
  }
  // Skrol jadual ke minggu semasa (hanya bila kad kelihatan)
  function skrolKini() {
    const skrol = $("#rhKad .rh-skrol"), th = $("#rhKad thead th.kini"), nama = $("#rhKad thead .rh-nama");
    if (skrol && th && skrol.offsetWidth) skrol.scrollLeft += th.getBoundingClientRect().left - skrol.getBoundingClientRect().left - (nama?.offsetWidth || 0) - 92; // dua minggu sebelumnya kekal kelihatan
  }

  // Tab di atas Semakan RPH: 1. Rekod penghantaran  2. Papan level guru  3. Semak RPH
  const TAB = [["rekod", "Rekod penghantaran"], ["level", "Papan level guru"], ["semak", "Semak RPH"]];
  function susunTab(rekod) {
    const level = $$("#app > .kad").find((k) => k.querySelector("h2")?.textContent.trim() === "Papan level guru");
    if (param().g) { [rekod, level].forEach((k) => k?.remove()); return; } // paparan seorang guru: tumpu pada senarai RPH
    // Semak RPH: penapis status dan semua yang di bawahnya (senarai RPH, Laporan gred guru), kecuali dua kad di atas
    const anak = [...app().children], mula = anak.findIndex((x) => x.classList.contains("tab"));
    const bahagian = mula < 0 ? [] : anak.slice(mula).filter((x) => x !== rekod && x !== level);
    const tab = bahagian[0];
    let semak = null;
    if (bahagian.length) {
      semak = document.createElement("div");
      semak.className = "rh-semak";
      tab.before(semak);
      semak.append(...bahagian);
    }
    const isi = { rekod, level, semak }, ada = TAB.filter(([k]) => isi[k]);
    if (!ada.length) return;
    const panel = document.createElement("div");
    panel.className = "kad rh-panel";
    panel.innerHTML = `<div class="rh-tabbar" role="tablist">${ada.map(([k, t]) => `<button type="button" role="tab" data-rh="${k}">${t}</button>`).join("")}</div>`;
    // letak panel dahulu (di tempat penapis status), kemudian pindahkan isi ke dalamnya
    const h1 = $("#app > h1");
    if (semak) semak.before(panel); else if (h1) h1.after(panel); else app().prepend(panel);
    ada.forEach(([k]) => { isi[k].classList.add("rh-isi"); isi[k].dataset.rhIsi = k; panel.append(isi[k]); });
    const tunjuk = (k) => {
      if (!isi[k]) k = ada[0][0];
      panel.querySelectorAll("[data-rh]").forEach((b) => { const on = b.dataset.rh === k; b.classList.toggle("aktif", on); b.setAttribute("aria-selected", on); });
      ada.forEach(([x]) => (isi[x].hidden = x !== k));
      simpanTetapan("vyrvo-semakan-tab", k);
      if (k === "rekod") skrolKini();
    };
    panel.querySelectorAll("[data-rh]").forEach((b) => (b.onclick = () => tunjuk(b.dataset.rh)));
    tunjuk(bacaTetapan("vyrvo-semakan-tab") || "rekod");
  }

  const asalSemakan = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    // Guru biasa: Rekod penghantaran dan Papan level semua guru sahaja, tanpa senarai semakan
    if (S.profil?.peranan === "guru" && S.profil.sekolah_id && S.sesi) {
      app().innerHTML = `<h1>Rekod RPH</h1>`;
      let rekod = null;
      try { await window.papanLevel(); } catch (e) { console.warn("papan level", e); }
      try { rekod = await kadRekod(); } catch (e) { console.warn("rekod hantar", e); }
      if (!rekod && !$("#app > .kad")) { app().insertAdjacentHTML("beforeend", `<div class="kad">Rekod tidak dapat dimuatkan. Semak sambungan internet, kemudian muat semula halaman.</div>`); return; }
      susunTab(rekod);
      return;
    }
    const r0 = await asalSemakan(...a);
    if (!["penyemak", "admin_sekolah"].includes(S.profil?.peranan) || !S.profil.sekolah_id || !S.sesi) return r0;
    let rekod = null;
    try { rekod = await kadRekod(); } catch (e) { console.warn("rekod hantar", e); }
    try { susunTab(rekod); } catch (e) { console.warn("tab semakan", e); }
    return r0;
  };

  // Menu guru: "Rekod RPH" selepas Laporan Karakter / Arkib
  const asalNav = binaNav;
  binaNav = function (...a) {
    const h = asalNav.apply(this, a);
    if (S.profil?.peranan !== "guru" || !S.profil.sekolah_id || $('#sisi a[href="#semakan"]')) return h;
    const selepas = $('#sisi a.sisi-item[href="#arkib"]') || $('#sisi a.sisi-item[href="#minggu"]'), aktif = location.hash.slice(1).split("?")[0] === "semakan";
    selepas?.insertAdjacentHTML("afterend", `<a href="#semakan" class="sisi-item ${aktif ? "aktif" : ""}" title="Rekod RPH">${ikon("semakan")}<span>Rekod RPH</span></a>`);
    return h;
  };

  /* ---------- Sekolah → Tarikh hantar (admin sekolah) ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r0 = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah" || !S.sesi) return r0;
    const t0 = tetapan(), awal = mingguCuti(t0, mingguSemasa()).length;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=hantar";
    pautan.innerHTML = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>Tarikh hantar</span>${awal ? `<b class="amaran-b">!</b>` : ""}`;
    menu.append(pautan);
    if (param().t !== "hantar") return r0;
    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });

    const jm = jumlahMinggu(), mNow = mingguSemasa(), hs = hariSekolah();
    const manual = { ...t0.ubah };
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Tarikh hantar RPH</h2>
      <p class="kecil">Guru perlu menghantar RPH setiap minggu untuk semakan sebelum tarikh dan masa ini. Di Semakan RPH, rekod penghantaran ditanda ✓ hijau jika dihantar sebelum atau tepat pada masa, dan ✓ merah jika dihantar selepasnya.</p>
      <div class="rh-medan">
        <label>Hari<select id="rhHari">${HARI.map((h, i) => `<option value="${i}" ${i === t0.hari ? "selected" : ""}>${h}${hs.includes(i) ? "" : " (bukan hari persekolahan)"}</option>`).join("")}</select></label>
        <label>Masa<input type="time" id="rhMasa" value="${t0.masa}" step="300"></label>
        <label>Minggu<select id="rhMinggu"><option value="sama" ${t0.minggu === "sama" ? "selected" : ""}>Minggu yang sama dengan PdP</option><option value="sebelum" ${t0.minggu === "sebelum" ? "selected" : ""}>Minggu sebelum PdP</option></select></label>
      </div>
      <h3 style="margin:18px 0 4px">Tarikh hantar setiap minggu</h3>
      <p class="kecil">Jika tarikh hantar jatuh pada hari cuti (⚠), tukar tarikh dan masa bagi minggu itu. Tekan ↺ untuk kembali ikut tetapan di atas.</p>
      <div style="overflow-x:auto"><table class="rh-tetap"><thead><tr><th>Minggu</th><th>Minggu PdP</th><th>Tarikh hantar</th><th>Catatan</th><th></th></tr></thead><tbody id="rhSenarai"></tbody></table></div>
      <p class="baris" style="margin-top:14px"><button class="btn" id="rhSimpan">Simpan tarikh hantar</button><a class="btn garis" href="#semakan">Lihat rekod penghantaran</a></p></div>`;

    const semasa = () => ({ hari: +$("#rhHari").value, masa: /^\d{2}:\d{2}$/.test($("#rhMasa").value) ? $("#rhMasa").value : t0.masa, minggu: $("#rhMinggu").value, ubah: { ...manual } });
    const lukis = () => {
      const t = semasa();
      $("#rhSenarai").innerHTML = Array.from({ length: jm }, (_, i) => {
        const m = i + 1, h = tarikhHantar(m, t);
        const nota = [h.cuti ? `<span class="rh-cuti">⚠ Jatuh pada cuti: ${esc(h.cuti.nama)}</span>` : "", h.manual ? `<span class="kecil">Diubah manual</span>` : ""].filter(Boolean).join("<br>");
        return `<tr class="${h.manual ? "manual" : h.cuti ? "cuti" : ""}" data-m="${m}"><td><b>${m}</b>${m === mNow ? ' <span class="kecil">(kini)</span>' : ""}</td><td class="kecil">${esc(julatMinggu(m))}</td>
          <td><input type="datetime-local" value="${h.nilai}" data-m="${m}"></td><td>${nota || '<span class="kecil">—</span>'}</td>
          <td>${h.manual ? `<button type="button" class="btn kecil garis" data-asal="${m}" title="Kembali ikut tetapan">↺</button>` : ""}</td></tr>`;
      }).join("");
    };
    lukis();
    ["rhHari", "rhMasa", "rhMinggu"].forEach((id) => ($("#" + id).onchange = lukis));
    $("#rhSenarai").addEventListener("change", (e) => {
      const m = e.target.dataset?.m; if (!m || e.target.tagName !== "INPUT") return;
      const v = e.target.value.slice(0, 16);
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) manual[m] = v; else delete manual[m];
      lukis();
    });
    $("#rhSenarai").addEventListener("click", (e) => {
      const m = e.target.closest("[data-asal]")?.dataset.asal; if (!m) return;
      delete manual[m]; lukis();
    });
    $("#rhSimpan").onclick = (e) => cuba(async () => {
      const t = semasa(), ubah = {};
      Object.entries(t.ubah).forEach(([m, v]) => { if (+m >= 1 && +m <= jm && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) ubah[m] = v; });
      const v = { hari: t.hari, masa: t.masa, minggu: t.minggu, ubah };
      S.sekolah = semak(await sb.from("sekolah").update({ tetapan_hantar: v }).eq("id", S.sekolah.id).select().single());
      toast("Tarikh hantar disimpan");
      LALUAN.sekolah();
    }, e.target);
    return r0;
  };
})();
