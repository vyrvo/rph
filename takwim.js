/* Vyrvo RPH — Takwim ujian sekolah (pilihan)
 * - Admin sistem: Sekolah → Takwim ujian. Senarai minggu ujian; satu boleh ditanda "ujian akhir tahun".
 * - RPT: minggu ujian dilabel; AI tidak meletakkan SK pada minggu ujian, dan (jika ada ujian akhir)
 *   silibus dihabiskan sebelum ujian akhir. Guru boleh matikan pilihan ini di halaman RPT.
 * Dimuatkan selepas app.js, minggu.js, sekolah.js & kelas.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.tw-baris{display:grid;grid-template-columns:minmax(0,1fr) 150px 150px 150px 44px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--garis,#E3E5EF)}
.tw-baris input{margin:0;min-width:0;box-sizing:border-box}
.tw-baris>[data-buang]{text-align:center;justify-content:center}
.tw-baris label.tw-akhir{display:flex;gap:6px;align-items:center;font-size:.82rem;white-space:nowrap;margin:0}
.tw-baris label.tw-akhir input{width:auto}
.tw-kepala{font-size:.75rem;font-weight:700;color:var(--kelabu);border-bottom:0;padding-bottom:0}
.tw-pilihan{display:flex;gap:8px;align-items:center;font-size:.85rem;margin:0}
.tw-pilihan input{width:auto;margin:0}
tr.tw-ujian td{background:#fff4e5}
tr.tw-selepas td{background:#f4f5f9;opacity:.85}
.tw-lencana{display:inline-block;margin-top:4px;font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:99px;background:#ffe2b8;color:#8a4b00}
tr.tw-selepas .tw-lencana{background:#e3e5ef;color:#555b72}
.tw-darjah{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-bottom:4px}
.tw-darjah>span{font-size:.8rem;font-weight:600;color:var(--kelabu);margin-right:4px}
.tw-darjah button.chip{font-family:inherit;font-weight:600;min-height:34px;padding:5px 14px}
@media (max-width:700px){.tw-baris{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.tw-baris>[data-buang]{justify-self:end}.tw-baris>:first-child{grid-column:1/-1}.tw-kepala{display:none}}`;
  document.head.append(gaya);

  const takwim = () => (Array.isArray(S.sekolah?.takwim) ? S.sekolah.takwim : []).filter((u) => u.dari);
  const hariMinggu = (m) => [0, 1, 2, 3, 4, 5, 6].map((h) => tarikhHari(m, h));
  /* Setiap ujian boleh terhad kepada darjah tertentu: u.darjah = ["4","5","6"]; kosong / tiada = semua darjah */
  const AWALAN = () => (S.sekolah?.peringkat === "menengah" ? "Tingkatan" : "Tahun");
  function senaraiDarjah() {
    const ada = (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).filter((d) => d.kelas?.length).map((d) => [String(d.darjah), d.label || `${AWALAN()} ${d.darjah}`]);
    return ada.length ? ada : (S.sekolah?.peringkat === "menengah" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).map((n) => [String(n), `${AWALAN()} ${n}`]);
  }
  const darjahKelas = (kelas) => { const d = (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).find((x) => (x.kelas || []).includes(kelas)); return d ? String(d.darjah) : /\d/.exec(kelas || "")?.[0] || ""; };
  const untukKelas = (u, kelas) => !u.darjah?.length || !kelas || !darjahKelas(kelas) || u.darjah.includes(darjahKelas(kelas));
  function labelDarjah(u) { // "Tahun 1, 2 dan 3"
    if (!u.darjah?.length) return "";
    const nama = new Map(senaraiDarjah()), a = AWALAN() + " ", x = u.darjah.map((d) => nama.get(d) || a + d), no = x.filter((n) => n.startsWith(a)).map((n) => n.slice(a.length)), lain = x.filter((n) => !n.startsWith(a));
    const sambung = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " dan " + l[l.length - 1] : l[0]);
    return sambung([...lain, ...(no.length ? [a + (lain.length ? no.join(", ") : sambung(no))] : [])]);
  }
  const ujianPada = (m, kelas) => { const h = hariMinggu(m); return takwim().find((u) => untukKelas(u, kelas) && h.some((d) => d >= u.dari && d <= (u.hingga || u.dari))); };
  const hariBelajar = (m) => hariSekolah().map((x) => tarikhHari(m, x)).filter((d) => !cutiPada(d));
  // Minggu ujian sekolah bagi kelas ini → { 36: "Nama ujian" }. Ujian perlu meliputi sekurang-kurangnya separuh hari persekolahan minggu itu.
  function mingguUjian(kelas) {
    const o = {}; if (!S.sesi || !ikut()) return o;
    for (let m = 1, jm = jumlahMinggu(); m <= jm; m++) {
      const h = hariBelajar(m), u = takwim().filter((x) => untukKelas(x, kelas)).map((x) => ({ x, n: h.filter((d) => d >= x.dari && d <= (x.hingga || x.dari)).length }));
      const kena = h.filter((d) => u.some(({ x }) => d >= x.dari && d <= (x.hingga || x.dari))).length;
      if (kena && kena * 2 >= h.length) o[m] = [...new Set(u.filter((y) => y.n).map(({ x }) => (x.nama || "Ujian").replace(/\s+/g, " ").trim()))].join(" / ");
    }
    return o;
  }
  const ujianAkhir = (kelas) => takwim().find((u) => u.akhir && untukKelas(u, kelas)) || null;
  window.TAKWIM_UJIAN = { labelDarjah, mingguUjian, hariBelajar, ujianAkhir };
  // Minggu yang semua hari persekolahannya hari Program Minggu Pertama (SPI 5/2023) bagi kelas ini
  const mingguProgram = (m, kelas, subjekId) => { const MP = window.MINGGU_PERTAMA; if (!MP) return false;
    const p = MP.program(kelas, subjekId); if (!p.length) return false;
    const h = hariSekolah().map((x) => tarikhHari(m, x)).filter((d) => S.sesi && d >= S.sesi.mula && !cutiPada(d));
    return h.length > 0 && h.every((d) => p.includes(d)); };
  function analisis(jm, kelas, subjekId) {
    const akhir = takwim().filter((u) => u.akhir && untukKelas(u, kelas)).sort((a, b) => a.dari.localeCompare(b.dari))[0];
    let had = jm + 1;
    if (akhir) for (let m = 1; m <= jm; m++) if (hariMinggu(m).some((d) => d >= akhir.dari)) { had = m; break; }
    const status = {};
    for (let m = 1; m <= jm; m++) {
      const u = ujianPada(m, kelas);
      if (mingguProgram(m, kelas, subjekId)) status[m] = { jenis: "ujian", nama: MINGGU_PERTAMA.tahun1(kelas, subjekId) ? "Program Transisi Tahun 1" : "Program Minggu Pertama" };
      else if (u) status[m] = { jenis: "ujian", nama: u.nama || "Ujian" };
      else if (m > had) status[m] = { jenis: "selepas", nama: "Selepas " + (akhir.nama || "ujian akhir") };
    }
    const guna = Array.from({ length: jm }, (_, i) => i + 1).filter((m) => !status[m] && m < had);
    return { status, guna, akhir };
  }

  /* ---------- RPT ---------- */
  const KUNCI = "vyrvo-rpt-takwim";
  const ikut = () => { try { return localStorage.getItem(KUNCI) !== "0"; } catch { return true; } };
  // Cetakan RPT templat (rpt-templat.js) meninggalkan baris <tr data-m> dalam #cetak — buang sebelum Simpan / Agih AI
  document.addEventListener("click", (e) => {
    if (e.target.closest?.("#bSimpanRpt, #bAIrpt")) $$("#cetak tr[data-m]").forEach((tr) => tr.closest(".halaman")?.remove() || tr.remove());
  }, true);
  const asalRpt = LALUAN.rpt;
  LALUAN.rpt = async (...a) => {
    const r = await asalRpt(...a);
    const btn = $("#bAIrpt"); if (!btn) return r;
    const [kelasT, subjekT] = ($(".tab button.aktif")?.dataset.k || "").split("|");
    const subjekIdT = S.jadual.find((x) => x.kelas === kelasT && x.subjek_nama === subjekT)?.subjek_id;
    const jm = jumlahMinggu(), { status, guna, akhir } = analisis(jm, kelasT, subjekIdT);
    if (!takwim().length && !Object.keys(status).length) return r;
    const tanda = () => {
      const on = $("#twIkut")?.checked;
      $$("#app tr[data-m]").forEach((tr) => {
        const s = status[+tr.dataset.m]; tr.classList.remove("tw-ujian", "tw-selepas"); $(".tw-lencana", tr)?.remove();
        if (!s || !on) return;
        tr.classList.add(s.jenis === "ujian" ? "tw-ujian" : "tw-selepas");
        tr.cells[0].insertAdjacentHTML("beforeend", `<br><span class="tw-lencana">${s.jenis === "ujian" ? "📝 " : ""}${esc(s.nama)}</span>`);
      });
      btn.textContent = on ? `✨ Agih SK ke ${guna.length} minggu dengan AI` : `✨ Agih SK ke ${jm} minggu dengan AI`;
    };
    btn.insertAdjacentHTML("afterend", `<label class="tw-pilihan" title="Ikut takwim sekolah"><input type="checkbox" id="twIkut" ${ikut() ? "checked" : ""}>
      Langkau minggu ${takwim().length ? "ujian" : ""}${takwim().length && Object.values(status).some((x) => /Program/.test(x.nama)) ? " &amp; " : ""}${Object.values(status).some((x) => /Program/.test(x.nama)) ? "program minggu pertama" : ""}${akhir ? ` &amp; habiskan silibus sebelum <b>${esc(akhir.nama || "ujian akhir")}</b>` : ""}</label>`);
    $("#twIkut").onchange = (e) => { try { localStorage.setItem(KUNCI, e.target.checked ? "1" : "0"); } catch { /* */ } tanda(); };
    tanda();

    const asalKlik = btn.onclick;
    btn.onclick = (e) => {
      if (!$("#twIkut").checked) return asalKlik(e);
      cuba(async () => {
        const isi = $$("#app tr[data-m]").some((tr) => $$("input", tr).some((i) => i.value.trim()) || $$("option:checked", tr).length);
        if (isi && !confirm("Ganti isi RPT sedia ada dengan cadangan AI?")) return;
        const [kelas, subjekNama] = ($(".tab button.aktif")?.dataset.k || "").split("|");
        const j = S.jadual.find((x) => x.kelas === kelas && x.subjek_nama === subjekNama);
        const s = S.subjek.find((x) => x.id === j?.subjek_id);
        const sk = await dskp(j?.subjek_id);
        if (!guna.length) throw new Error("Tiada minggu pengajaran sebelum ujian akhir");
        const { data, error } = await sb.functions.invoke("ai-jana", { body: { mod: "rpt", subjek: s?.nama || subjekNama, tahap: s?.tahap, kelas,
          bilangan_minggu: guna.length, senarai_sk: sk.map((k) => `${k.kod}: ${k.huraian}${k.tema ? " (" + k.tema + ")" : ""}`).join("\n") } });
        if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
        $$("#app tr[data-m]").forEach((tr) => {
          const st = status[+tr.dataset.m];
          $("[data-f=tema]", tr).value = ""; $("[data-f=tajuk]", tr).value = "";
          $("[data-f=catatan]", tr).value = st ? (st.jenis === "ujian" ? st.nama : "Ulangkaji / aktiviti pasca ujian") : "";
          $$("[data-f=sk] option", tr).forEach((o) => (o.selected = false));
        });
        (data.hasil?.minggu || []).forEach((w) => {
          const m = guna[(+w.minggu || 0) - 1]; const tr = m && $(`#app tr[data-m="${m}"]`); if (!tr) return;
          $("[data-f=tema]", tr).value = w.tema || ""; $("[data-f=tajuk]", tr).value = w.tajuk || ""; $("[data-f=catatan]", tr).value = w.catatan || "";
          $$("[data-f=sk] option", tr).forEach((o) => (o.selected = (w.sk_kod || []).some((kod) => o.textContent.startsWith(kod + " "))));
        });
        toast(`Cadangan AI dimasukkan ke ${guna.length} minggu — semak & tekan Simpan`);
      }, e.currentTarget);
    };
    return r;
  };

  /* ---------- Sekolah → tab Takwim ujian ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r;
    const bil = takwim().length;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=takwim";
    pautan.innerHTML = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l1 2h3v15H5V6h3z"/><path d="M9 12l2 2 4-4"/></svg><span>Takwim ujian</span>${bil ? `<b>${bil}</b>` : ""}`;
    const selepas = menu.querySelector('a[href="#sekolah?t=cuti"]');
    selepas ? selepas.after(pautan) : menu.append(pautan);
    if (param().t !== "takwim") return r;

    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const baris = (u = {}) => `<div class="tw-baris" data-tw>
      <input data-n value="${esc(u.nama || "")}" placeholder="cth. Ujian Akhir Tahun">
      <input data-d type="date" value="${esc(u.dari || "")}"><input data-h type="date" value="${esc(u.hingga || "")}">
      <label class="tw-akhir"><input type="checkbox" data-a ${u.akhir ? "checked" : ""}> Ujian akhir tahun</label>
      <button type="button" class="btn kecil merah" data-buang aria-label="Buang ujian">✕</button>
      <div class="tw-darjah"><span>Darjah terlibat</span><button type="button" class="chip ${u.darjah?.length ? "" : "pilih"}" data-semua>Semua</button>${senaraiDarjah().map(([k, l]) => `<button type="button" class="chip ${u.darjah?.includes(k) ? "pilih" : ""}" data-dj="${esc(k)}">${esc(l)}</button>`).join("")}</div></div>`;
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Takwim ujian sekolah</h2>
      <p class="kecil"><b>Pilihan.</b> Masukkan tarikh ujian dan pilih darjah yang terlibat. Minggu ujian ditanda dalam RPT kelas darjah itu sahaja.
        Jika darjah berlainan ada ujian berlainan pada minggu yang sama, tambah satu baris bagi setiap ujian.
        <b>Ujian akhir tahun</b>: minggu selepasnya ditanda ulangkaji.</p>
      <div class="tw-baris tw-kepala"><span>Nama ujian</span><span>Dari</span><span>Hingga</span><span></span><span></span></div>
      <div id="twSenarai">${(takwim().length ? takwim() : [{}]).map(baris).join("")}</div>
      <p class="baris" style="margin-top:14px"><button class="btn garis" id="bTwTambah">+ Tambah ujian</button><button class="btn" id="bTwSimpan">Simpan takwim</button></p></div>`;
    const ikatBuang = () => $$("[data-buang]").forEach((b) => (b.onclick = () => b.closest("[data-tw]").remove()));
    ikatBuang();
    // Semua ⇄ darjah tertentu. Semua darjah ditanda satu per satu = Semua
    $("#twSenarai").addEventListener("click", (e) => {
      const c = e.target.closest(".tw-darjah .chip"); if (!c) return;
      const k = c.parentElement, semuaB = $("[data-semua]", k), dj = $$("[data-dj]", k);
      if (c === semuaB) dj.forEach((x) => x.classList.remove("pilih")); else c.classList.toggle("pilih");
      const n = dj.filter((x) => x.classList.contains("pilih")).length;
      if (n === dj.length) dj.forEach((x) => x.classList.remove("pilih"));
      semuaB.classList.toggle("pilih", !n || n === dj.length);
      [semuaB, ...dj].forEach((x) => x.setAttribute("aria-pressed", x.classList.contains("pilih")));
    });
    $("#bTwTambah").onclick = () => { $("#twSenarai").insertAdjacentHTML("beforeend", baris()); ikatBuang(); };
    $("#bTwSimpan").onclick = (e) => cuba(async () => {
      const data = $$("[data-tw]").map((b) => ({ nama: $("[data-n]", b).value.trim(), dari: $("[data-d]", b).value, hingga: $("[data-h]", b).value || $("[data-d]", b).value, akhir: $("[data-a]", b).checked, darjah: $$("[data-dj].pilih", b).map((x) => x.dataset.dj) }))
        .filter((u) => u.dari);
      for (const u of data) if (u.hingga < u.dari) throw new Error(`Tarikh "hingga" lebih awal daripada "dari" (${u.nama || "ujian"})`);
      for (const [k, l] of senaraiDarjah()) if (data.filter((u) => u.akhir && (!u.darjah.length || u.darjah.includes(k))).length > 1) throw new Error(`${l} ada lebih daripada satu ujian akhir tahun. Tanda satu sahaja.`);
      data.sort((x, y) => x.dari.localeCompare(y.dari));
      S.sekolah = semak(await sb.from("sekolah").update({ takwim: data }).eq("id", S.sekolah.id).select().single());
      toast(data.length ? `${data.length} ujian disimpan` : "Takwim ujian dikosongkan"); LALUAN.sekolah(...a);
    }, e.target);
    return r;
  };
})();
