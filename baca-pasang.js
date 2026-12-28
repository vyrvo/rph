/* Vyrvo RPH — Isi takwim, orientasi & transisi daripada fail TANPA AI (tiada token, tiada baki AI digunakan)
 * - Sekolah → Takwim ujian: pilih fail takwim, tanda ujian & cuti yang mahu disimpan (sekolah.takwim & jadual cuti).
 * - Sekolah → Minggu pertama: "Baca fail" guna kod sahaja (butang AI dibuang 27 Dis 2026).
 * Tiada apa-apa disimpan sebelum admin menyemak dan menekan Simpan.
 * Enjin: baca-dokumen.js (dimuat apabila perlu sahaja). Dimuatkan selepas takwim.js, minggu-pertama.js & halaman-moden.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.bd-kotak{margin-top:12px;border:1px solid var(--garis,#E3E5EF);border-radius:14px;padding:14px 16px}
.bd-kotak h3{margin:14px 0 4px;font-size:1rem}.bd-kotak h3:first-child{margin-top:0}
.bd-b{display:grid;grid-template-columns:24px minmax(0,1fr) 142px 142px;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--garis,#E3E5EF)}
.bd-b input,.bd-b textarea{margin:0;min-width:0;box-sizing:border-box}.bd-b textarea{min-height:44px;width:100%;field-sizing:content;resize:vertical}.bd-b input[type=checkbox]{width:18px;height:18px}
.bd-b small{grid-column:2/-1;color:var(--kelabu);margin-top:-4px}.bd-b.ada :is(textarea,input:not([type=checkbox])){opacity:.6}
.bd-a{display:grid;grid-template-columns:104px 104px minmax(0,1.2fr) minmax(0,1fr) 44px;gap:8px;padding:6px 0;border-top:1px solid var(--garis,#E3E5EF)}
.bd-a input,.bd-a textarea{margin:0;min-width:0;box-sizing:border-box;width:100%}.bd-a textarea{min-height:44px;field-sizing:content;resize:vertical}
.bd-gulung{max-height:460px;overflow:auto;padding-right:6px}
.bd-amaran{background:#fff7e6;color:#6b4300;border:1px solid #ffd99a;border-radius:12px;padding:10px 14px;margin:10px 0;font-size:.86rem}
@media(max-width:700px){.bd-b{grid-template-columns:24px minmax(0,1fr) minmax(0,1fr)}.bd-b>[data-n]{grid-column:2/-1}.bd-b>[data-d]{grid-column:2}.bd-a{grid-template-columns:1fr 1fr 44px}.bd-a>textarea{grid-column:1/-1}.bd-a>[data-x]{grid-column:3;grid-row:1}}`;
  document.head.append(gaya);

  /* ---------- Muat enjin apabila diperlukan ---------- */
  const PUSTAKA = [
    ["https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js", "sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG"],
    ["https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js", "sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e"],
    ["https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js", "sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2"],
    ["baca-dokumen.js?v=1"],
  ];
  const sudah = {};
  const muat = ([src, integriti]) => (sudah[src] ||= new Promise((ok, gagal) => { const s = document.createElement("script"); s.src = src; s.async = false;
    if (integriti) { s.integrity = integriti; s.crossOrigin = "anonymous"; } s.onload = ok;
    s.onerror = () => { delete sudah[src]; s.remove(); gagal(new Error("Pembaca fail tidak dapat dimuatkan. Semak sambungan internet dan cuba lagi.")); }; document.head.append(s); }));
  async function bacaFail(f) {
    if (!f) throw new Error("Pilih fail dahulu");
    if (f.size > 30e6) throw new Error("Fail terlalu besar (had 30MB). Guna fail jadual atau takwim sahaja.");
    await Promise.all(PUSTAKA.map(muat));
    let r; try { r = await BACA_DOKUMEN.fail(f); } catch (e) { throw e?.name === "PasswordException" ? new Error("PDF ini dikunci dengan kata laluan") : e; }
    r.baris = bersih(r.baris);
    return r;
  }
  // Sesetengah PDF membawa aksara kawalan (cth. U+0000) atau separuh emoji yang ditolak pangkalan data: "unsupported Unicode escape sequence"
  const bersih = (x) => (Array.isArray(x) ? x.map(bersih) : typeof x !== "string" ? x
    : x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]+/g, " ").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "").replace(/ {2,}/g, " ").replace(/^ +| +$/gm, ""));
  const TERIMA = ".pdf,.docx,.xlsx";
  const pendek = (d) => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short" });
  const hariDalam = (a, b) => { const o = []; const x = new Date(a + "T00:00:00"); for (let i = 0; i < 366 && iso(x) <= b; i++) { if (hariSekolah().includes(x.getDay())) o.push(iso(x)); x.setDate(x.getDate() + 1); } return o; };
  const sama = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const tinggalHtml = (t) => (t?.length ? `<div class="bd-amaran"><b>${t.length} baris tidak dapat difahami</b> dan tidak dimasukkan:<br>${t.slice(0, 12).map((x) => esc(x.slice(0, 160))).join("<br>")}${t.length > 12 ? "<br>…" : ""}</div>` : "");

  /* ---------- Takwim ujian ---------- */
  // "TAHUN 4, 5 DAN 6" / "TAHUN 1 - 6" → ["4","5","6"]; semua darjah = []
  function darjahDaripada(nama) {
    const o = new Set(), menengah = S.sekolah?.peringkat === "menengah", had = menengah ? 5 : 6;
    for (const m of nama.matchAll(/\b(?:tahun|tingkatan)\s*((?:[1-6](?!\d)\s*(?:(?:,|&|dan|hingga|-|–)\s*)*)+)/gi)) {
      for (const j of m[1].matchAll(/([1-6])\s*(?:-|–|hingga)\s*([1-6])/gi)) for (let i = +j[1]; i <= +j[2]; i++) o.add(String(i));
      for (const d of m[1].match(/[1-6]/g)) o.add(d);
    }
    return o.size >= had ? [] : [...o].sort();
  }
  function papTakwim(kotak, senarai, tinggal, selesai) {
    const lama = Array.isArray(S.sekolah?.takwim) ? S.sekolah.takwim : [];
    const setahun = senarai.filter((e) => e.dari.slice(0, 4) === String(TAHUN) || e.hingga.slice(0, 4) === String(TAHUN));
    const ujian = setahun.filter((e) => e.jenis === "ujian").map((e) => { const ada = lama.find((u) => u.dari <= e.hingga && (u.hingga || u.dari) >= e.dari); const darjah = darjahDaripada(e.nama);
      return { ...e, darjah, pilih: !ada && hariDalam(e.dari, e.hingga).length >= 4, nota: `${darjah.length ? TAKWIM_UJIAN.labelDarjah({ darjah }) : "Semua darjah"}${ada ? ` · tarikh ini sudah ada: ${ada.nama}` : ""}`, ada: !!ada }; });
    const semuaCuti = setahun.filter((e) => e.jenis === "cuti"), umum = (e) => /^cuti (umum|am)$/i.test(e.nama); // "CUTI UMUM" sahaja dibuang jika nama cutinya ada pada hari sama
    const cuti = semuaCuti.filter((e) => !umum(e) || !semuaCuti.some((x) => !umum(x) && x.dari <= e.dari && x.hingga >= e.hingga)).map((e) => { const h = hariDalam(e.dari, e.hingga), baki = h.filter((d) => !cutiPada(d));
      return { ...e, pilih: baki.length > 0, ada: !baki.length, nota: !h.length ? "Hujung minggu sahaja" : !baki.length ? "Sudah ada dalam takwim RPH" : "" }; });
    const program = setahun.filter((e) => e.jenis === "program");
    if (!setahun.length) { kotak.innerHTML = `<div class="bd-amaran">Tiada tarikh tahun ${TAHUN} dikenal pasti dalam fail ini.</div>${tinggalHtml(tinggal)}`; return; }
    const baris = (e, i, k) => `<div class="bd-b ${e.ada ? "ada" : ""}" data-j="${k}" data-i="${i}"><input type="checkbox" aria-label="Simpan" ${e.pilih ? "checked" : ""}><textarea data-n rows="1" aria-label="Nama">${esc(e.nama)}</textarea><input data-d type="date" aria-label="Dari" value="${e.dari}"><input data-h type="date" aria-label="Hingga" value="${e.hingga}">${e.nota ? `<small>${esc(e.nota)}</small>` : ""}</div>`;
    const sedia = (l) => l.filter((x) => x.ada || x.nota === "Hujung minggu sahaja"), baharu = (l) => l.filter((x) => !sedia(l).includes(x));
    const bahagian = (l, k) => baharu(l).map((e) => baris(e, l.indexOf(e), k)).join("") + (sedia(l).length ? `<details style="margin-top:8px"><summary class="kecil" style="cursor:pointer">${sedia(l).length} lagi sudah ada atau tidak perlu</summary>${sedia(l).map((e) => baris(e, l.indexOf(e), k)).join("")}</details>` : "");
    kotak.innerHTML = `<div class="bd-kotak">
      <h3>Ujian (${ujian.length})</h3><p class="kecil">Tandakan ujian yang mengganggu PdP sahaja. Minggu yang ditanda dilangkau dalam RPT darjah berkenaan.</p>${ujian.length ? bahagian(ujian, "ujian") : '<p class="kecil">Tiada.</p>'}
      <h3>Cuti (${cuti.length})</h3><p class="kecil">RPH tidak dijana pada hari yang ditanda, untuk semua guru sekolah.</p>${cuti.length ? bahagian(cuti, "cuti") : '<p class="kecil">Tiada.</p>'}
      ${program.length ? `<details style="margin-top:14px"><summary style="cursor:pointer"><b>${program.length} program lain</b> <span class="kecil">(tidak disimpan dalam RPH)</span></summary><div class="kecil bd-gulung" style="margin-top:6px">${program.map((e) => `${esc(pendek(e.dari))}${e.hingga !== e.dari ? ` – ${esc(pendek(e.hingga))}` : ""}: ${esc(e.nama)}`).join("<br>")}</div></details>` : ""}
      ${tinggalHtml(tinggal)}
      <p class="baris" style="margin-top:14px"><button type="button" class="btn" data-simpan>Simpan yang ditanda</button><button type="button" class="btn garis" data-batal>Batal</button></p></div>`;
    $("[data-batal]", kotak).onclick = () => (kotak.innerHTML = "");
    $("[data-simpan]", kotak).onclick = (ev) => cuba(async () => {
      const ambil = (k) => $$(`.bd-b[data-j="${k}"]`, kotak).filter((b) => $("[type=checkbox]", b).checked).map((b) => ({ i: +b.dataset.i, nama: $("[data-n]", b).value.trim(), dari: $("[data-d]", b).value, hingga: $("[data-h]", b).value || $("[data-d]", b).value }));
      const u = ambil("ujian"), c = ambil("cuti");
      if (!u.length && !c.length) throw new Error("Tandakan sekurang-kurangnya satu ujian atau cuti");
      for (const x of [...u, ...c]) { if (!x.nama || !x.dari) throw new Error("Lengkapkan nama dan tarikh baris yang ditanda"); if (x.hingga < x.dari) throw new Error(`Tarikh "hingga" lebih awal daripada "dari" (${x.nama})`); }
      if (u.length) {
        const kini = semak(await sb.from("sekolah").select("takwim").eq("id", S.sekolah.id).single()).takwim, asal = Array.isArray(kini) ? kini : [];
        const tambah = u.filter((x) => !asal.some((y) => y.dari === x.dari && sama(y.nama) === sama(x.nama))).map((x) => ({ nama: x.nama, dari: x.dari, hingga: x.hingga, akhir: false, darjah: darjahDaripada(x.nama) }));
        S.sekolah = semak(await sb.from("sekolah").update({ takwim: [...asal, ...tambah].sort((a, b) => a.dari.localeCompare(b.dari)) }).eq("id", S.sekolah.id).select().single());
      }
      if (c.length) {
        const baru = c.filter((x) => !S.cuti.some((y) => y.sekolah_id === S.sekolah.id && y.dari === x.dari && y.hingga === x.hingga));
        if (baru.length) semak(await sb.from("cuti").insert(baru.map((x) => ({ tahun: TAHUN, sekolah_id: S.sekolah.id, nama: x.nama, dari: x.dari, hingga: x.hingga }))));
        S.cuti = semak(await sb.from("cuti").select("*").eq("tahun", TAHUN)) || [];
      }
      toast(`Disimpan: ${u.length} ujian, ${c.length} cuti`); selesai();
    }, ev.currentTarget);
  }
  function pasangTakwim(a) {
    const isi = $(".sek-isi"); if (!isi || $("#bdTakwim")) return;
    isi.insertAdjacentHTML("afterbegin", `<div class="kad" id="bdTakwim"><h2>Isi daripada fail takwim</h2>
      <p class="kecil">Pilih takwim sekolah (Excel, Word atau PDF). Fail dibaca dalam pelayar anda <b>tanpa AI</b>. Semak dahulu, kemudian simpan ujian dan cuti yang perlu.</p>
      <div class="baris"><input type="file" id="bdFail" accept="${TERIMA}" aria-label="Fail takwim" style="flex:1;margin:0"><button type="button" class="btn" id="bdBaca">Baca fail</button></div><div id="bdHasil"></div></div>`);
    $("#bdBaca").onclick = (e) => cuba(async () => { const b = e.currentTarget || $("#bdBaca"), k = $("#bdHasil"); b.textContent = "Membaca…"; k.innerHTML = "";
      try { const { baris, imbasan } = await bacaFail($("#bdFail").files[0]);
        if (imbasan) throw new Error("Fail ini ialah gambar atau imbasan. Gunakan fail asal Excel, Word atau PDF.");
        const t = BACA_DOKUMEN.takwim(baris, TAHUN); papTakwim(k, [...t], t.tinggal, () => LALUAN.sekolah(...a));
      } finally { b.textContent = "Baca fail"; } }, e.currentTarget);
  }

  /* ---------- Minggu pertama: orientasi & transisi ---------- */
  function papRancangan(kotak, k, nama, hari, tinggal, selesai) {
    const hp = MINGGU_PERTAMA.program(k === "t1" ? "Tahun 1" : "Tahun 4"); // hari persekolahan program, mengikut tempoh yang ditetapkan
    const luar = [], guna = [];
    hari.forEach((h) => { if (!h.tarikh) return guna.push(h); const i = hp.indexOf(h.tarikh); i < 0 ? luar.push(h) : guna.push({ ...h, hari_ke: i + 1 }); });
    guna.splice(0, guna.length, ...guna.filter((h) => h.hari_ke <= hp.length).sort((x, y) => x.hari_ke - y.hari_ke));
    const notaLuar = luar.length ? `<div class="bd-amaran">${luar.length} hari dalam fail berada di luar tempoh program (${hp.length ? `${esc(pendek(hp[0]))} – ${esc(pendek(hp[hp.length - 1]))}` : "0 hari"}) dan tidak digunakan: ${luar.slice(0, 8).map((h) => esc(h.tarikh.split("-").reverse().join("/"))).join(", ")}${luar.length > 8 ? "…" : ""}. Semak tahun dalam fail atau tukar tempoh program di atas.</div>` : "";
    if (!guna.length) { kotak.innerHTML = notaLuar || `<div class="bd-amaran">Tiada aktiviti harian dikenal pasti. Pastikan fail ada hari atau tarikh, dan masa aktiviti. Fail Excel atau Word biasanya paling mudah dibaca.</div>${tinggalHtml(tinggal)}`; return; }
    const lukis = () => {
      kotak.innerHTML = `<div class="bd-kotak"><h3>${guna.reduce((n, h) => n + h.aktiviti.length, 0)} aktiviti dalam ${guna.length} hari</h3><p class="kecil">Semak dan betulkan sebelum menyimpan. RPH guru akan diisi ikut hari dan masa ini.</p>${notaLuar}
        <div class="bd-gulung">${guna.map((h, i) => `<h3>Hari ${h.hari_ke}${h.tarikh ? ` · ${esc(pendek(h.tarikh))}` : ""}${h.fasa ? ` · ${esc(h.fasa)}` : ""}</h3>${h.aktiviti.map((x, j) => `<div class="bd-a" data-i="${i}" data-a="${j}"><input type="time" data-k="mula" aria-label="Mula" value="${esc(x.mula)}"><input type="time" data-k="tamat" aria-label="Tamat" value="${esc(x.tamat)}"><textarea rows="1" data-k="tajuk" aria-label="Aktiviti">${esc(x.tajuk)}</textarea><textarea rows="1" data-k="catatan" aria-label="Catatan">${esc(x.catatan)}</textarea><button type="button" class="btn kecil merah" data-x aria-label="Buang aktiviti">✕</button>${x.huraian ? `<textarea rows="1" data-k="huraian" aria-label="Huraian" style="grid-column:1/-1">${esc(x.huraian)}</textarea>` : ""}</div>`).join("")}`).join("")}</div>
        ${tinggalHtml(tinggal)}<p class="baris" style="margin-top:14px"><button type="button" class="btn" data-simpan>Simpan rancangan</button><button type="button" class="btn garis" data-batal>Batal</button></p></div>`;
      $("[data-batal]", kotak).onclick = () => (kotak.innerHTML = "");
      $$("[data-x]", kotak).forEach((b) => (b.onclick = () => { const p = b.closest(".bd-a"), g = $(".bd-gulung", kotak).scrollTop; guna[p.dataset.i].aktiviti.splice(p.dataset.a, 1); lukis(); $(".bd-gulung", kotak).scrollTop = g; }));
      $("[data-simpan]", kotak).onclick = (ev) => cuba(async () => {
        const simpan = guna.map((h) => ({ hari_ke: h.hari_ke, tarikh: h.tarikh || null, fasa: h.fasa || null, aktiviti: h.aktiviti.filter((x) => x.tajuk.trim()).map((x) => ({ ...x, tajuk: x.tajuk.trim(), objektif: null })) })).filter((h) => h.aktiviti.length);
        if (!simpan.length) throw new Error("Tiada aktiviti untuk disimpan");
        const mp = semak(await sb.from("sekolah").select("minggu_pertama").eq("id", S.sekolah.id).single()).minggu_pertama || {};
        if (mp.rancangan?.[k] && !confirm(`Ganti rancangan sedia ada (${mp.rancangan[k].nama_fail || "rancangan"})?`)) return;
        S.sekolah = semak(await sb.from("sekolah").update({ minggu_pertama: { ...mp, rancangan: { ...(mp.rancangan || {}), [k]: { nama_fail: nama, dijana_pada: new Date().toISOString(), cara: "kod", ringkasan: "", hari: simpan } } } }).eq("id", S.sekolah.id).select().single());
        toast(`Rancangan disimpan: ${simpan.length} hari`); selesai();
      }, ev.currentTarget);
    };
    kotak.oninput = (e) => { const p = e.target.closest(".bd-a"), f = e.target.dataset.k; if (p && f) guna[p.dataset.i].aktiviti[p.dataset.a][f] = e.target.value; };
    lukis();
  }
  function pasangMinggu(a) {
    $$("[data-baca]").forEach((ai) => {
      const k = ai.dataset.baca, kad = ai.closest(".kad"), input = $(`[data-fail="${k}"]`); if (!kad || !input || $("[data-bd]", kad)) return;
      input.accept = TERIMA;
      const b = document.createElement("button"); b.type = "button"; b.className = "btn kecil"; b.dataset.bd = k; b.textContent = "Baca fail";
      ai.before(b); ai.remove();
      const hasil = document.createElement("div"); kad.append(hasil);
      if (S.sekolah?.minggu_pertama?.rancangan?.[k]?.cara === "kod") { const n = $(".mp1-nota", kad), w = n && document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while (w && (t = w.nextNode())) t.data = t.data.replace("dibaca AI", "dibaca tanpa AI"); }
      b.onclick = () => cuba(async () => { b.textContent = "Membaca…"; hasil.innerHTML = "";
        try { const f = input.files[0]; if (f && /^image\//.test(f.type)) throw new Error("Gambar tidak dapat dibaca. Guna fail Excel, Word atau PDF asal");
          const { baris, imbasan } = await bacaFail(f); if (imbasan) throw new Error("PDF ini ialah imbasan. Muat naik fail Word, Excel atau PDF asal.");
          const r = BACA_DOKUMEN.rancangan(baris, TAHUN); papRancangan(hasil, k, f.name, [...r], r.tinggal, () => LALUAN.sekolah(...a));
        } finally { b.textContent = "Baca fail"; } }, b);
    });
    const p = $$(".sek-isi > p.kecil").find((x) => /AI membacanya/.test(x.textContent));
    if (p) p.innerHTML = "Muat naik rancangan / tentatif program sekolah (PDF, Word atau Excel). Tekan <b>Baca fail</b> dan semak hasilnya sebelum menyimpan. RPH guru pada hari program diisi mengikut hari dan masa dalam rancangan ini. Jika tiada, templat lalai digunakan.";
  }

  const asal = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r = await asal(...a);
    if (S.profil?.peranan !== "admin_sekolah") return r;
    const t = param().t; if (t === "takwim") pasangTakwim(a); else if (t === "minggu1") pasangMinggu(a);
    return r;
  };
})();
