/* Vyrvo RPH — Gred RPH (1–5 bintang) oleh pentadbir/penyemak
 * - Semak RPH: pilih bintang (wajib sebelum Sahkan) + ulasan.
 * - Sahkan semua: pilih satu gred untuk semua RPH dalam senarai.
 * - Semakan RPH: kad "Laporan gred guru" ikut minggu / sesi, boleh eksport CSV.
 * - Guru: gred dipaparkan pada RPH, RPH Mingguan & Arkib RPH.
 * Dimuatkan selepas app.js & rph-plus.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.gr-pilih{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0 12px}
.gr-pilih button{font-size:1.9rem;line-height:1;background:none;border:0;padding:2px;cursor:pointer;color:#d5d8e6;transition:transform .1s}
.gr-pilih button:hover{transform:scale(1.12)}
.gr-pilih button.on{color:#f5a524}
.gr-pilih .gr-teks{margin-left:8px;font-weight:600;font-size:.9rem;color:var(--kelabu)}
.gr-ralat{color:#c0392b;font-size:.82rem;margin:-6px 0 10px}
.gr-bintang{color:#f5a524;letter-spacing:1px;white-space:nowrap}
.gr-bintang i{font-style:normal;color:#d5d8e6}
.gr-kad{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:14px;background:#fff8e8;border:1px solid #ffe2a8;margin-bottom:14px}
.gr-kad .gr-bintang{font-size:1.5rem}
.gr-laporan{width:100%;border-collapse:collapse;font-size:.88rem}
.gr-laporan th,.gr-laporan td{padding:8px 6px;border-bottom:1px solid var(--garis,#E3E5EF);text-align:center}
.gr-laporan th:first-child,.gr-laporan td:first-child{text-align:left}
.gr-laporan th{font-size:.75rem;color:var(--kelabu);font-weight:700}`;
  document.head.append(gaya);

  const LABEL = { 1: "Perlu bimbingan", 2: "Memuaskan", 3: "Baik", 4: "Sangat baik", 5: "Cemerlang" };
  const bintang = (g) => (g ? `<span class="gr-bintang" title="${g}/5 · ${LABEL[g]}">${"★".repeat(g)}<i>${"★".repeat(5 - g)}</i></span>` : "");
  window.bintangGred = bintang;

  function pemilih(awal) {
    let nilai = awal || 0;
    const el = document.createElement("div");
    el.innerHTML = `<label>Gred RPH <span class="kecil">(wajib untuk mengesahkan)</span></label>
      <div class="gr-pilih">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-g="${n}" aria-label="${n} bintang">★</button>`).join("")}<span class="gr-teks"></span></div>
      <div class="gr-ralat" hidden>Pilih gred 1–5 bintang dahulu.</div>`;
    const lukis = (n) => {
      el.querySelectorAll("[data-g]").forEach((b) => b.classList.toggle("on", +b.dataset.g <= n));
      el.querySelector(".gr-teks").textContent = n ? `${n}/5 · ${LABEL[n]}` : "Belum dinilai";
    };
    el.querySelectorAll("[data-g]").forEach((b) => {
      b.onmouseenter = () => lukis(+b.dataset.g);
      b.onmouseleave = () => lukis(nilai);
      b.onclick = () => { nilai = +b.dataset.g; el.querySelector(".gr-ralat").hidden = true; lukis(nilai); };
    });
    lukis(nilai);
    return { el, nilai: () => nilai, ralat: () => (el.querySelector(".gr-ralat").hidden = false) };
  }

  /* ---------- Semak satu RPH ---------- */
  const asalSemak = LALUAN.semak;
  LALUAN.semak = async (...a) => {
    const r0 = await asalSemak(...a);
    const ulasan = $("#ulasan"); if (!ulasan) return r0;
    const id = param().id;
    const { data } = await sb.from("rph").select("gred,status").eq("id", id).single();
    const p = pemilih(data?.gred);
    ulasan.previousElementSibling?.before(p.el);
    $$("[data-st]").forEach((b) => (b.onclick = () => cuba(async () => {
      const st = b.dataset.st, g = p.nilai();
      if (st === "disahkan" && !g) { p.ralat(); throw new Error("Pilih gred sebelum mengesahkan"); }
      semak(await sb.from("rph").update({ status: st, ulasan_penyemak: ulasan.value || null, gred: st === "disahkan" ? g : null }).eq("id", id));
      toast(st === "disahkan" ? `RPH disahkan · ${g} bintang` : "Dihantar semula untuk pindaan"); location.hash = "#semakan";
    }, b)));
    const sah = $('[data-st="disahkan"]');
    const kemas = () => { const g = p.nilai(); if (sah) sah.textContent = g ? `✔ Sahkan · ${"★".repeat(g)}` : "✔ Sahkan"; };
    p.el.addEventListener("click", kemas); kemas();
    return r0;
  };

  window.pemilihGred = pemilih; // digunakan oleh semakan-guru.js (sahkan beberapa guru serentak)

  /* ---------- Senarai semakan: Sahkan semua + laporan ---------- */
  const asalSemakan = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    const r0 = await asalSemakan(...a);
    const bs = $("#bSahSemua");
    if (bs) {
      const p = pemilih(0);
      p.el.querySelector("label").innerHTML = 'Gred untuk semua RPH <span class="kecil">(wajib)</span>';
      bs.closest("p").before(p.el);
      bs.onclick = (e) => cuba(async () => {
        const g = p.nilai(); if (!g) { p.ralat(); throw new Error("Pilih gred dahulu"); }
        const ids = $$(".senarai a[href^='#semak?id=']").map((x) => x.getAttribute("href").split("id=")[1]);
        if (!ids.length || !confirm(`Sahkan ${ids.length} RPH dengan gred ${g} bintang?`)) return;
        semak(await sb.from("rph").update({ status: "disahkan", gred: g }).in("id", ids));
        toast(`${ids.length} RPH disahkan · ${g} bintang`); LALUAN.semakan();
      }, e.currentTarget);
    }
    if (!["penyemak", "admin_sekolah"].includes(S.profil?.peranan)) return r0;
    // Laporan gred guru
    const m = +(param().gm || mingguSemasa()), jm = jumlahMinggu(), skop = param().gs || "minggu";
    let q = sb.from("rph").select("user_id,gred").eq("sekolah_id", S.profil.sekolah_id).not("gred", "is", null).neq("user_id", S.user.id);
    if (skop === "minggu") q = q.gte("tarikh", tarikhMinggu(m)).lte("tarikh", tarikhHari(m, 6));
    else q = q.gte("tarikh", S.sesi?.mula || `${TAHUN}-01-01`);
    const [{ data: rows }, { data: guru }] = await Promise.all([q.limit(5000), sb.from("profil").select("id,nama").eq("sekolah_id", S.profil.sekolah_id)]);
    const kump = {};
    (rows || []).forEach((x) => { const k = (kump[x.user_id] ||= { n: 0, jum: 0, c: [0, 0, 0, 0, 0, 0] }); k.n++; k.jum += x.gred; k.c[x.gred]++; });
    const nama = (id) => guru?.find((g) => g.id === id)?.nama || "-";
    const baris = Object.entries(kump).map(([id, k]) => ({ id, nama: nama(id), ...k, purata: k.jum / k.n })).sort((x, y) => y.purata - x.purata);
    app().insertAdjacentHTML("beforeend", `<div class="kad"><div class="baris ruang"><h2>Laporan gred guru</h2>
      <div class="baris"><select id="grSkop" style="width:auto;margin:0"><option value="minggu" ${skop === "minggu" ? "selected" : ""}>Ikut minggu</option><option value="sesi" ${skop === "sesi" ? "selected" : ""}>Sepanjang sesi ${TAHUN}</option></select>
      ${skop === "minggu" ? `<select id="grM" style="width:auto;margin:0">${Array.from({ length: jm }, (_, i) => `<option value="${i + 1}" ${i + 1 === m ? "selected" : ""}>Minggu ${i + 1}</option>`).join("")}</select>` : ""}
      <button class="btn kecil garis" id="grCsv">⬇ CSV</button></div></div>
      ${baris.length ? `<table class="gr-laporan"><thead><tr><th>Guru</th><th>★5</th><th>★4</th><th>★3</th><th>★2</th><th>★1</th><th>RPH</th><th>Purata</th></tr></thead><tbody>
        ${baris.map((b) => `<tr><td>${esc(b.nama)}</td>${[5, 4, 3, 2, 1].map((g) => `<td>${b.c[g] || ""}</td>`).join("")}<td>${b.n}</td><td>${bintang(Math.round(b.purata))} <span class="kecil">${b.purata.toFixed(1)}</span></td></tr>`).join("")}
      </tbody></table>` : `<p class="kecil">Belum ada RPH bergred ${skop === "minggu" ? `pada Minggu ${m}` : "dalam sesi ini"}.</p>`}</div>`);
    const ke = (o) => { const n = { ...param(), ...o }; location.hash = "#semakan?" + new URLSearchParams(n); };
    $("#grSkop").onchange = (e) => ke({ gs: e.target.value });
    $("#grM") && ($("#grM").onchange = (e) => ke({ gm: e.target.value }));
    $("#grCsv").onclick = () => {
      const csv = [["Guru", "5", "4", "3", "2", "1", "Jumlah RPH", "Purata"], ...baris.map((b) => [b.nama, b.c[5], b.c[4], b.c[3], b.c[2], b.c[1], b.n, b.purata.toFixed(2)])]
        .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
      const el = document.createElement("a");
      el.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
      el.download = `laporan-gred-${skop === "minggu" ? "minggu-" + m : "sesi-" + TAHUN}.csv`; el.click();
    };
    return r0;
  };

  /* ---------- Guru: gred pada halaman RPH ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const id = param().id; if (!id) return r0;
    const { data } = await sb.from("rph").select("gred").eq("id", id).maybeSingle();
    if (data?.gred) $("#fRph")?.insertAdjacentHTML("beforebegin", `<div class="gr-kad">${bintang(data.gred)}<div><b>Gred penyemak: ${data.gred}/5</b><div class="kecil">${LABEL[data.gred]}</div></div></div>`);
    return r0;
  };

  /* ---------- Guru: bintang pada senarai (RPH Mingguan & Arkib) ---------- */
  async function tandaSenarai() {
    const el = $$(":is(.rp-baris,.mg-kad)[data-buka]"); if (!el.length) return;
    const ids = el.map((x) => x.dataset.buka);
    const { data } = await sb.from("rph").select("id,gred").in("id", ids).not("gred", "is", null);
    (data || []).forEach((x) => { const li = $(`:is(.rp-baris,.mg-kad)[data-buka="${x.id}"] .rp-tajuk b`); li && li.insertAdjacentHTML("beforeend", ` ${bintang(x.gred)}`); });
  }
  for (const k of ["minggu", "arkib"]) {
    const asal = LALUAN[k]; if (!asal) continue;
    LALUAN[k] = async (...a) => { const r0 = await asal(...a); tandaSenarai().catch(() => {}); return r0; };
  }
})();
