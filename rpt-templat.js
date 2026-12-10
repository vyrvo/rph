/* Vyrvo RPH — RPT templat sekolah rendah (jadual rpt_templat)
 * Halaman guru (#rpt): pilih RPT siap → lihat dalam format asal → cetak, atau "Guna" untuk isi Tema/Tajuk/SK/SP/Catatan setiap minggu.
 * Panel superadmin: butang import fail JSON (rpt-templat-2027.json), lencana "RPT ✓" pada senarai DSKP, ringkasan subjek x tahun.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
    .rt-kad{border:1px solid rgba(109,74,255,.25);background:rgba(109,74,255,.04)}
    .rt-kad select{max-width:420px}
    .rt-dialog{width:min(1200px,96vw);max-height:92vh}
    .rt-jadual{border-collapse:collapse;width:100%;font-size:.8rem;line-height:1.35}
    .rt-jadual th,.rt-jadual td{border:1px solid #b9bcd0;padding:5px 6px;vertical-align:top;text-align:left;white-space:pre-line}
    .rt-jadual thead th{background:#111633;color:#fff;position:sticky;top:0;z-index:1;font-size:.74rem}
    .rt-jadual td.rt-m{font-weight:700;width:92px;background:#f4f3ff}
    .rt-jadual tr.rt-ban td{background:#fff6d8;font-weight:700;text-align:center}
    .rt-jadual tr.rt-ini td{outline:2px solid #2ED3A2;outline-offset:-2px}
    .rt-rtl{direction:rtl;text-align:right}
    .rt-cari{width:100%;margin:6px 0}
    .rt-sp{margin-top:6px}
    .rt-sp summary{cursor:pointer;color:var(--ungu,#6D4AFF);font-weight:600}
    @media print{.rt-cetak{page:landscape}.rt-cetak .rt-jadual{font-size:8.5pt}.rt-cetak .rt-jadual thead th{position:static;color:#000;background:#ddd}}
    @page landscape{size:A4 landscape;margin:10mm}`;
  document.head.append(css);

  const cache = { senarai: null, isi: {} };
  const dialog = (html) => {
    const d = document.createElement("dialog");
    d.style.cssText = "border:0;border-radius:16px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.3)";
    d.innerHTML = html; document.body.append(d);
    d.addEventListener("close", () => setTimeout(() => d.remove(), 0));
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    d.showModal(); return d;
  };
  const rtl = (t) => /[؀-ۿ]/.test(t || "");
  const tahunKelas = (k) => { const m = String(k || "").match(/(\d)/); return m ? +m[1] : null; };
  // Kunci nama subjek: "Bahasa Inggeris (SJK)" = "BAHASA INGGERIS SJKC 华校英语"
  const norm = (s) => String(s || "").toLowerCase().replace(/[()]/g, " ").replace(/\bsk\b/g, " ").replace(/sjk[ct]\b/g, "sjk").replace(/[^a-z]/g, "");

  async function senarai() {
    if (cache.senarai) return cache.senarai;
    return (cache.senarai = semak(await sb.from("rpt_templat").select("id,subjek_nama,tahun_darjah,aliran").eq("sesi", TAHUN).order("subjek_nama").order("tahun_darjah")));
  }
  async function isi(id) {
    if (cache.isi[id]) return cache.isi[id];
    return (cache.isi[id] = semak(await sb.from("rpt_templat").select("*").eq("id", id).single()));
  }

  function jadualHtml(t, mSemasa) {
    const n = t.lajur.length;
    let lastM = null;
    const badan = t.baris.map((r) => {
      const kelas = mSemasa && (r.m === mSemasa || (r.ms || []).includes(mSemasa)) ? " rt-ini" : "";
      if (r.j === "banner") return `<tr class="rt-ban${kelas}" data-m="${r.m ?? ""}"><td colspan="${n + 1}" class="${rtl(r.t) ? "rt-rtl" : ""}">${esc(r.t)}</td></tr>`;
      const tunjukM = r.m !== lastM; lastM = r.m;
      return `<tr class="${kelas.trim()}" data-m="${r.m ?? ""}"><td class="rt-m">${tunjukM ? esc(r.mk || (r.m ? "Minggu " + r.m : "")) : ""}</td>${r.c.map((c) => `<td class="${rtl(c) ? "rt-rtl" : ""}">${esc(c)}</td>`).join("")}</tr>`;
    }).join("");
    return `<table class="rt-jadual"><thead><tr><th>MINGGU</th>${t.lajur.map((h) => `<th class="${rtl(h) ? "rt-rtl" : ""}">${esc(h)}</th>`).join("")}</tr></thead><tbody>${badan}</tbody></table>`;
  }

  function cetakTemplat(t, kelas) {
    const sek = S.sekolah;
    $("#cetak").innerHTML = `<div class="halaman rt-cetak"><div class="kepala">${sek?.logo_url ? `<img src="${esc(sek.logo_url)}" alt="">` : ""}<div>
      <h2>RANCANGAN PENGAJARAN TAHUNAN (RPT) ${TAHUN}</h2>
      <div>${esc(t.subjek_nama)} · Tahun ${t.tahun_darjah}${kelas ? " · " + esc(kelas) : ""}</div>
      <div>${esc(sek?.nama || S.profil.tetapan?.nama_sekolah || "")}</div></div></div>${jadualHtml(t)}
      <div class="kaki">Dijana oleh Vyrvo RPH</div></div>`;
    setTimeout(() => window.print(), 50);
  }

  // Kenal pasti lajur SK / SP mengikut tajuk lajur asal
  const ialahSP = (h) => /PEMBELAJARAN|LEARNING|ڤمبلاجرن/i.test(h) && !/AKTIVITI|ACTIVIT|اكتيؤيتي/i.test(h);
  const ialahSK = (h) => /KANDUNGAN|CONTENT|كاندوڠن/i.test(h);
  // Ringkas isi satu minggu → { tema, tajuk, catatan, sk, sp } untuk RPT guru
  function ringkasMinggu(t, m) {
    const baris = t.baris.filter((r) => r.m === m || (r.ms || []).includes(m));
    const unikBaris = (arr) => [...new Set(arr.map((x) => x.split("\n")[0].trim()).filter(Boolean))];
    const unik = (arr) => [...new Set(arr.map((x) => x.trim()).filter(Boolean))];
    const r = baris.filter((x) => x.j === "r"), b = baris.filter((x) => x.j === "banner");
    const sk = [], sp = [];
    r.forEach((x) => x.c.forEach((c, i) => {
      const h = t.lajur[i] || "";
      if (!c) return;
      if (ialahSP(h) && ialahSK(h)) { // lajur gabungan SK/SP
        sp.push(c);
        c.split("\n").forEach((l) => { if (/^\s*\d+\.\d+(?!\.\d)\b/.test(l)) sk.push(l); });
      } else if (ialahSP(h)) sp.push(c);
      else if (ialahSK(h)) sk.push(c);
    }));
    const iTajuk = t.lajur.findIndex((h) => !ialahSK(h) && !ialahSP(h));
    return {
      tema: unikBaris(r.map((x) => x.c[0] || "")).join(" / ").slice(0, 250),
      tajuk: unikBaris(r.map((x) => x.c[iTajuk > 0 ? iTajuk : 1] || "")).join("; ").slice(0, 300),
      catatan: unikBaris(b.map((x) => x.t)).join(" / ").slice(0, 250),
      sk: unik(sk).join("\n"), sp: unik(sp).join("\n"),
    };
  }

  async function bukaDialog(id, kelas, ctx) {
    const bolehGuna = !!ctx;
    const d = dialog(`<div class="baris ruang"><h2 style="margin:0">Memuatkan…</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div><div class="muat">Memuatkan…</div>`);
    d.classList.add("rt-dialog");
    await cuba(async () => {
      const t = await isi(id), mS = typeof mingguSemasa === "function" ? mingguSemasa() : null;
      d.innerHTML = `<div class="baris ruang"><div><h2 style="margin:0">${esc(t.subjek_nama)} · Tahun ${t.tahun_darjah}</h2>
        <span class="kecil">RPT ${TAHUN} · ${t.baris.filter((r) => r.j === "r").length} baris · minggu semasa ditanda hijau</span></div>
        <div class="baris">${bolehGuna ? `<button type="button" class="btn kecil" id="rtGuna">Guna untuk ${esc(kelas)}</button>` : ""}
        <button type="button" class="btn kecil garis" id="rtCetak">🖨️ Cetak</button>
        <button type="button" class="btn kecil garis" data-tutup>✕</button></div></div>
        <input class="rt-cari" placeholder="Cari dalam RPT (cth. 2.1.3, tajuk, minggu)…">
        <div style="overflow:auto;max-height:70vh" id="rtIsi">${jadualHtml(t, mS)}</div>`;
      $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
      $("#rtCetak", d).onclick = () => cetakTemplat(t, kelas);
      $(".rt-cari", d).oninput = (e) => {
        const q = e.target.value.trim().toLowerCase();
        $$("#rtIsi tbody tr", d).forEach((tr) => (tr.hidden = q && !tr.textContent.toLowerCase().includes(q)));
      };
      $("tr.rt-ini", d)?.scrollIntoView({ block: "center" });
      if (bolehGuna) $("#rtGuna", d).onclick = () => { d.close(); cuba(() => gunaTemplat(t, ctx)); };
    });
  }

  // Isi & simpan RPT kelas ini daripada templat (Tema, Tajuk, SK, SP, Catatan)
  async function gunaTemplat(t, ctx) {
    const ada = $$("tr[data-m] [data-f=tema], tr[data-m] [data-f=tajuk]").some((x) => x.value.trim());
    if (ada && !confirm("Ganti isi RPT kelas ini (Tema, Tajuk, SK, SP, Catatan) dengan RPT templat?")) return;
    const senaraiSk = ctx.subjek_id && typeof dskp === "function" ? await dskp(ctx.subjek_id) : [];
    const data = [];
    $$("#app tr[data-m]").forEach((tr) => {
      const m = +tr.dataset.m, w = ringkasMinggu(t, m);
      if (!w.tema && !w.tajuk && !w.catatan && !w.sp) return;
      const kod = new Set((w.sk + "\n" + w.sp).match(/\b\d+\.\d+\b/g) || []);
      const skIds = senaraiSk.filter((k) => kod.has(String(k.kod).trim())).map((k) => k.id);
      data.push({ tahun: TAHUN, kelas: ctx.kelas, subjek_nama: ctx.subjek_nama, subjek_id: ctx.subjek_id || null, minggu: m,
        tema: w.tema, tajuk: w.tajuk, catatan: w.catatan, sk_teks: w.sk || null, sp_teks: w.sp || null, sk_ids: skIds, sp_ids: [] });
    });
    if (!data.length) return toast("Tiada minggu yang sepadan dalam RPT templat", true);
    semak(await sb.from("rpt").upsert(data, { onConflict: "user_id,tahun,kelas,subjek_nama,minggu" }));
    toast(`RPT disimpan: ${data.length} minggu termasuk SK & SP`);
    await LALUAN.rpt();
  }

  // Papar SK/SP (daripada templat) di bawah setiap minggu dalam jadual RPT guru
  async function paparSp(ctx) {
    const rows = semak(await sb.from("rpt").select("minggu,sk_teks,sp_teks").eq("user_id", S.user.id).eq("tahun", TAHUN)
      .eq("kelas", ctx.kelas).eq("subjek_nama", ctx.subjek_nama));
    rows.forEach((r) => {
      if (!r.sp_teks && !r.sk_teks) return;
      const tr = $(`#app tr[data-m="${r.minggu}"]`); if (!tr) return;
      const td = tr.querySelector("[data-f=tajuk]")?.parentElement; if (!td || $(".rt-sp", td)) return;
      const d = document.createElement("details"); d.className = "rt-sp";
      d.innerHTML = `<summary class="kecil">SK & SP minggu ini</summary><div class="kecil ${rtl(r.sp_teks) ? "rt-rtl" : ""}" style="white-space:pre-line;margin-top:4px">${
        r.sk_teks ? `<b>SK:</b>\n${esc(r.sk_teks)}\n` : ""}${r.sp_teks ? `<b>SP:</b>\n${esc(r.sp_teks)}` : ""}</div>`;
      td.append(d);
    });
  }

  /* ---------- Halaman guru: tambah kad di atas jadual RPT ---------- */
  if (typeof LALUAN !== "undefined" && LALUAN.rpt) {
    const asal = LALUAN.rpt;
    LALUAN.rpt = async () => {
      await asal();
      const tab = $("#app .tab"); if (!tab) return;
      const k = decodeURIComponent(param().k || $("#app .tab button.aktif")?.dataset.k || "");
      const [kelas, subjekNama] = k.split("|");
      const j = S.jadual.find((x) => x.kelas === kelas && x.subjek_nama === subjekNama);
      const ctx = { kelas, subjek_nama: subjekNama, subjek_id: j?.subjek_id || null };
      cuba(() => paparSp(ctx));
      const s = await senarai();
      if (!s.length) return;
      const th = tahunKelas(kelas), ns = norm(subjekNama);
      const cadang = s.find((x) => x.tahun_darjah === th && norm(x.subjek_nama) === ns)
        || s.find((x) => x.tahun_darjah === th && (norm(x.subjek_nama).includes(ns) || ns.includes(norm(x.subjek_nama))));
      const kad = document.createElement("div");
      kad.className = "kad rt-kad";
      kad.innerHTML = `<div class="baris ruang"><div><h2 style="margin:0">📘 RPT siap ${TAHUN}</h2>
        <span class="kecil">Format asal ikut subjek. Lihat, cetak, atau guna untuk isi RPT kelas ini (termasuk SK & SP).</span></div></div>
        <div class="baris" style="margin-top:8px"><select id="rtPilih"><option value="">— pilih RPT —</option>${
          [...new Set(s.map((x) => x.tahun_darjah))].map((t) => `<optgroup label="Tahun ${t}">${s.filter((x) => x.tahun_darjah === t)
            .map((x) => `<option value="${x.id}" ${cadang?.id === x.id ? "selected" : ""}>${esc(x.subjek_nama)} · Tahun ${x.tahun_darjah}</option>`).join("")}</optgroup>`).join("")
        }</select><button class="btn garis kecil" id="rtLihat">Lihat / Cetak</button><button class="btn kecil" id="rtGunaTerus">Guna untuk ${esc(kelas)}</button></div>`;
      tab.after(kad);
      const id = () => { const v = $("#rtPilih").value; if (!v) toast("Pilih RPT dahulu", true); return v; };
      $("#rtLihat").onclick = () => { const v = id(); if (v) bukaDialog(v, kelas, ctx); };
      $("#rtGunaTerus").onclick = (e) => { const v = id(); if (v) cuba(async () => gunaTemplat(await isi(v), ctx), e.target); };
    };
  }

  /* ---------- Panel superadmin: import JSON + tanda subjek ada RPT ---------- */
  if (/superadmin(\.html)?\/?$/.test(location.pathname)) {
    const tambahButang = () => {
      if ($("#rtImport")) return;
      const tempat = $$("#app h1").find((h) => /^\s*DSKP\s*$/i.test(h.textContent)); if (!tempat) return;
      const k = document.createElement("div");
      k.className = "kad"; k.id = "rtImport";
      k.innerHTML = `<h2 style="margin:0 0 4px">RPT templat sekolah rendah</h2>
        <p class="kecil">Pilih fail <code>rpt-templat-2027.json</code>. RPT sedia ada (subjek + tahun sama) akan diganti.</p>
        <div class="baris"><input type="file" id="rtFail" accept=".json,application/json"><button class="btn kecil" id="rtMula">Import</button></div>
        <div class="kecil" id="rtStatus"></div><div id="rtRingkas"></div>`;
      tempat.after(k);
      $("#rtMula").onclick = (e) => cuba(async () => {
        const f = $("#rtFail").files[0]; if (!f) throw new Error("Pilih fail JSON dahulu");
        const data = JSON.parse(await f.text());
        if (!Array.isArray(data) || !data[0]?.lajur) throw new Error("Format fail tidak dikenali");
        let ok = 0;
        for (const o of data) {
          $("#rtStatus").textContent = `Mengimport ${ok + 1}/${data.length}: ${o.subjek} Tahun ${o.tahun}…`;
          semak(await sb.from("rpt_templat").upsert({ sesi: 2027, subjek_nama: o.subjek, tahun_darjah: o.tahun,
            aliran: /SJK/.test(o.subjek) ? "SJK" : "SK", lajur: o.lajur, baris: o.baris, sumber: o.fail }, { onConflict: "sesi,subjek_nama,tahun_darjah" }));
          ok++;
        }
        $("#rtStatus").textContent = `✔ ${ok} RPT diimport.`; toast(`${ok} RPT diimport`);
        rptAda = null; $("#rtRingkas").dataset.siap = ""; $$("#app tr[data-rpt]").forEach((tr) => { delete tr.dataset.rpt; $(".rt-lencana", tr)?.remove(); }); tandaRpt();
      }, e.target);
    };
    // Tanda subjek DSKP yang sudah ada RPT templat + ringkasan ikut subjek
    let rptAda = null, sedangTanda = false;
    const tandaRpt = async () => {
      if (sedangTanda || !$("#rtImport")) return;
      sedangTanda = true;
      try {
        if (!rptAda) rptAda = semak(await sb.from("rpt_templat").select("subjek_nama,tahun_darjah").eq("sesi", 2027));
        const set = new Set(rptAda.map((x) => norm(x.subjek_nama) + "|" + x.tahun_darjah));
        const subjek = typeof S !== "undefined" && Array.isArray(S.subjek) ? S.subjek : [];
        $$("#app .jadual-data tbody tr").forEach((tr, i) => {
          const sj = subjek[i]; if (!sj || tr.dataset.rpt) return;
          const th = +(String(sj.tahap).match(/Tahun\s*(\d)/i)?.[1] || 0);
          if (!th || !set.has(norm(sj.nama) + "|" + th)) return;
          tr.dataset.rpt = "1";
          const td = tr.children[2] || tr.lastElementChild;
          td.insertAdjacentHTML("beforeend", ' <span class="rt-lencana" title="RPT templat tersedia">RPT ✓</span>');
        });
        const ring = $("#rtRingkas");
        if (ring && !ring.dataset.siap) {
          const kump = {};
          rptAda.forEach((x) => (kump[x.subjek_nama] ||= []).push(x.tahun_darjah));
          const nama = Object.keys(kump).sort();
          ring.dataset.siap = "1";
          ring.innerHTML = nama.length ? `<details open><summary class="kecil"><b>${rptAda.length} RPT · ${nama.length} subjek</b></summary>
            <table class="rt-ringkas"><thead><tr><th>Subjek</th>${[1, 2, 3, 4, 5, 6].map((t) => `<th>T${t}</th>`).join("")}</tr></thead><tbody>${
              nama.map((n) => `<tr><td>${esc(n)}</td>${[1, 2, 3, 4, 5, 6].map((t) => `<td>${kump[n].includes(t) ? "✓" : "–"}</td>`).join("")}</tr>`).join("")
            }</tbody></table></details>` : '<p class="kecil">Belum ada RPT diimport.</p>';
        }
      } catch (e) { console.warn(e); } finally { sedangTanda = false; }
    };
    const css2 = document.createElement("style");
    css2.textContent = `.rt-lencana{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:#e9e5ff;color:#5b3fe0;font-size:.72rem;font-weight:700;vertical-align:middle}
      .rt-ringkas{border-collapse:collapse;margin-top:8px;font-size:.82rem}.rt-ringkas th,.rt-ringkas td{border:1px solid rgba(0,0,0,.08);padding:4px 10px;text-align:center}
      .rt-ringkas td:first-child,.rt-ringkas th:first-child{text-align:left}.rt-ringkas td{color:#1a9c74;font-weight:700}`;
    document.head.append(css2);
    new MutationObserver(() => { tambahButang(); tandaRpt(); }).observe($("#app"), { childList: true, subtree: true });
    tambahButang(); tandaRpt();
    window.addEventListener("hashchange", () => setTimeout(tambahButang, 300));
  }
})();
