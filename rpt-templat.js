/* Vyrvo RPH — RPT templat sekolah rendah (jadual rpt_templat)
 * Halaman guru (#rpt): pilih RPT siap → lihat dalam format asal → cetak, atau "Guna" untuk isi Tema/Tajuk/Catatan setiap minggu.
 * Panel superadmin: butang import fail JSON (rpt-templat-2027.json) ke jadual rpt_templat.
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
  const norm = (s) => String(s || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z]/g, "");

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
      const kelas = r.m && r.m === mSemasa ? " rt-ini" : "";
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

  // Ringkas isi satu minggu → { tema, tajuk, catatan } untuk jadual RPT guru
  function ringkasMinggu(t, m) {
    const baris = t.baris.filter((r) => r.m === m);
    const unik = (arr) => [...new Set(arr.map((x) => x.split("\n")[0].trim()).filter(Boolean))];
    const r = baris.filter((x) => x.j === "r"), b = baris.filter((x) => x.j === "banner");
    const tema = unik(r.map((x) => x.c[0] || "")).join(" / ").slice(0, 250);
    const tajuk = unik(r.map((x) => x.c[1] || "")).join("; ").slice(0, 300);
    const catatan = unik(b.map((x) => x.t)).join(" / ").slice(0, 250);
    return { tema, tajuk, catatan };
  }

  async function bukaDialog(id, kelas, bolehGuna) {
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
      if (bolehGuna) $("#rtGuna", d).onclick = () => { gunaTemplat(t); d.close(); };
    });
  }

  function gunaTemplat(t) {
    const ada = $$("tr[data-m] [data-f=tema], tr[data-m] [data-f=tajuk]").some((x) => x.value.trim());
    if (ada && !confirm("Ganti Tema / Tajuk / Catatan sedia ada dengan RPT templat?")) return;
    let n = 0;
    $$("#app tr[data-m]").forEach((tr) => {
      const w = ringkasMinggu(t, +tr.dataset.m);
      if (!w.tema && !w.tajuk && !w.catatan) return;
      $("[data-f=tema]", tr).value = w.tema; $("[data-f=tajuk]", tr).value = w.tajuk; $("[data-f=catatan]", tr).value = w.catatan; n++;
    });
    toast(`${n} minggu diisi daripada RPT templat — semak & tekan Simpan RPT`);
  }

  /* ---------- Halaman guru: tambah kad di atas jadual RPT ---------- */
  if (typeof LALUAN !== "undefined" && LALUAN.rpt) {
    const asal = LALUAN.rpt;
    LALUAN.rpt = async () => {
      await asal();
      const tab = $("#app .tab"); if (!tab) return;
      const k = decodeURIComponent(param().k || $("#app .tab button.aktif")?.dataset.k || "");
      const [kelas, subjekNama] = k.split("|");
      const s = await senarai();
      if (!s.length) return;
      const th = tahunKelas(kelas), ns = norm(subjekNama);
      const cadang = s.find((x) => x.tahun_darjah === th && norm(x.subjek_nama) === ns)
        || s.find((x) => x.tahun_darjah === th && (norm(x.subjek_nama).includes(ns) || ns.includes(norm(x.subjek_nama))));
      const kad = document.createElement("div");
      kad.className = "kad rt-kad";
      kad.innerHTML = `<div class="baris ruang"><div><h2 style="margin:0">📘 RPT siap ${TAHUN}</h2>
        <span class="kecil">Format asal ikut subjek. Lihat, cetak, atau guna untuk isi RPT kelas ini.</span></div></div>
        <div class="baris" style="margin-top:8px"><select id="rtPilih"><option value="">— pilih RPT —</option>${
          [...new Set(s.map((x) => x.tahun_darjah))].map((t) => `<optgroup label="Tahun ${t}">${s.filter((x) => x.tahun_darjah === t)
            .map((x) => `<option value="${x.id}" ${cadang?.id === x.id ? "selected" : ""}>${esc(x.subjek_nama)} · Tahun ${x.tahun_darjah}</option>`).join("")}</optgroup>`).join("")
        }</select><button class="btn garis kecil" id="rtLihat">Lihat / Cetak</button><button class="btn kecil" id="rtGunaTerus">Guna untuk ${esc(kelas)}</button></div>`;
      tab.after(kad);
      const id = () => { const v = $("#rtPilih").value; if (!v) toast("Pilih RPT dahulu", true); return v; };
      $("#rtLihat").onclick = () => { const v = id(); if (v) bukaDialog(v, kelas, true); };
      $("#rtGunaTerus").onclick = (e) => { const v = id(); if (v) cuba(async () => gunaTemplat(await isi(v)), e.target); };
    };
  }

  /* ---------- Panel superadmin: import JSON ---------- */
  if (/superadmin(\.html)?\/?$/.test(location.pathname)) {
    const tambahButang = () => {
      if ($("#rtImport")) return;
      const tempat = $$("#app h1").find((h) => /^\s*DSKP\s*$/i.test(h.textContent)); if (!tempat) return;
      const k = document.createElement("div");
      k.className = "kad"; k.id = "rtImport";
      k.innerHTML = `<h2 style="margin:0 0 4px">RPT templat sekolah rendah</h2>
        <p class="kecil">Pilih fail <code>rpt-templat-2027.json</code>. RPT sedia ada (subjek + tahun sama) akan diganti.</p>
        <div class="baris"><input type="file" id="rtFail" accept=".json,application/json"><button class="btn kecil" id="rtMula">Import</button></div>
        <div class="kecil" id="rtStatus"></div>`;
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
      }, e.target);
    };
    new MutationObserver(tambahButang).observe($("#app"), { childList: true, subtree: true });
    tambahButang();
    window.addEventListener("hashchange", () => setTimeout(tambahButang, 300));
  }
})();
