/* Vyrvo RPH — Halaman Sekolah untuk Admin sistem
 * - Tambah guru (taip / tampal / muat naik Excel atau CSV) -> guru terus boleh log masuk dengan Google
 * - Peranan: Admin sistem, Pentadbir (penyemak), Guru
 * - Admin sistem tetapkan guru yang disemak oleh setiap pentadbir
 * Dimuatkan selepas app.js; menggantikan LALUAN.sekolah.
 */
"use strict";
(() => {
  Object.assign(PERANAN_LABEL, { guru: "Guru", penyemak: "Pentadbir (penyemak)", admin_sekolah: "Admin sistem" });
  const PERANAN = [["guru", "Guru"], ["penyemak", "Pentadbir (penyemak)"], ["admin_sekolah", "Admin sistem"]];
  const pilihPeranan = (v, attr = "") => `<select ${attr}>${PERANAN.map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;

  const gaya = document.createElement("style");
  gaya.textContent = `
.dialog{border:0;border-radius:18px;padding:22px;width:min(620px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 24px 60px rgba(17,22,51,.28);color:var(--teks,#111633)}
.dialog::backdrop{background:rgba(17,22,51,.45);backdrop-filter:blur(2px)}
.dialog h2{margin:0}
.sek-jadual select,.sek-jadual input{margin:0;padding:6px 8px;font-size:.9rem}
.sek-jadual td{vertical-align:middle}
.senarai-semak{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin:10px 0;max-height:50vh;overflow:auto}
.senarai-semak label{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--garis,#e3e5ef);border-radius:10px;margin:0;color:var(--teks);font-weight:500;cursor:pointer}
.senarai-semak label:has(input:checked){border-color:var(--ungu,#6D4AFF);background:rgba(109,74,255,.06)}
.senarai-semak input{width:auto;margin:0}
.lencana.peranan-admin_sekolah{background:#111633;color:#fff}
.lencana.peranan-penyemak{background:rgba(109,74,255,.12);color:#4a2fd1}`;
  document.head.append(gaya);

  function dialog(html) {
    let d = $("#dSek");
    if (!d) { d = document.createElement("dialog"); d.id = "dSek"; d.className = "dialog"; document.body.append(d); }
    d.innerHTML = html; $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    if (!d.open) d.showModal(); return d;
  }

  /* ---------- Baca senarai guru (teks / CSV / Excel) ---------- */
  const EMEL = /[^\s,;<>"']+@[^\s,;<>"']+\.[^\s,;<>"']+/;
  function teksPeranan(t) {
    t = String(t || "").toLowerCase();
    if (/admin/.test(t)) return "admin_sekolah";
    if (/pentadbir|penyemak|guru besar|\bgb\b|penolong kanan|\bpk\b|pengetua|\bgpk\b|ketua bidang|ketua panitia/.test(t)) return "penyemak";
    return "guru";
  }
  function dariBaris(baris) {
    // baris: array of arrays
    const kepala = (baris[0] || []).map((x) => String(x || "").toLowerCase());
    const iE = kepala.findIndex((x) => /e-?mel|email/.test(x));
    const iN = kepala.findIndex((x) => /nama|name/.test(x));
    const iP = kepala.findIndex((x) => /peranan|jawatan|role/.test(x));
    const adaKepala = iE >= 0;
    const hasil = [];
    for (const r of adaKepala ? baris.slice(1) : baris) {
      const sel = r.map((x) => String(x ?? "").trim());
      let email = adaKepala ? sel[iE] : sel.find((x) => EMEL.test(x));
      email = (String(email || "").match(EMEL) || [])[0];
      if (!email) continue;
      let nama, peranan;
      if (adaKepala) { nama = iN >= 0 ? sel[iN] : ""; peranan = teksPeranan(iP >= 0 ? sel[iP] : ""); }
      else {
        const lain = sel.filter((x) => x && !EMEL.test(x));
        const sel_p = lain.find((x) => /^guru$/i.test(x) || teksPeranan(x) !== "guru");
        peranan = teksPeranan(sel_p || "");
        nama = lain.find((x) => x !== sel_p) || "";
      }
      hasil.push({ email: email.toLowerCase(), nama, peranan });
    }
    return hasil;
  }
  function dariTeks(t) {
    return dariBaris(String(t || "").split(/\r?\n/).filter((x) => x.trim()).map((l) => l.split(/\t|,|;/)));
  }
  let xlsxSedia;
  function muatXlsx() {
    return (xlsxSedia ||= new Promise((ok, gagal) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
      s.onload = () => ok(window.XLSX); s.onerror = () => { xlsxSedia = null; gagal(new Error("Gagal memuatkan pembaca Excel. Simpan fail sebagai CSV dan cuba lagi.")); };
      document.head.append(s);
    }));
  }
  async function dariFail(fail) {
    if (/\.(xlsx|xls|ods)$/i.test(fail.name)) {
      const XLSX = await muatXlsx();
      const wb = XLSX.read(await fail.arrayBuffer(), { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      return dariBaris(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: "" }));
    }
    return dariTeks(await fail.text());
  }
  function gabung(senarai) {
    const m = new Map(); senarai.forEach((x) => { if (!m.has(x.email)) m.set(x.email, x); }); return [...m.values()];
  }

  /* ---------- Dialog tambah guru ---------- */
  function bukaTambah(sek, bilAhli, kuota) {
    const d = dialog(`<div class="baris ruang"><h2>Tambah guru</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil">Guru yang ditambah terus boleh log masuk dengan Google (akaun DELIMa / Gmail) dan masuk ke ${esc(sek.nama)}. Tiada kod diperlukan.</p>
      <label>Muat naik senarai (Excel atau CSV)</label><input type="file" id="tgFail" accept=".xlsx,.xls,.ods,.csv,.txt">
      <p class="kecil">Lajur yang dikenal pasti: <b>E-mel</b>, <b>Nama</b>, <b>Peranan / Jawatan</b> (cth. Guru Besar / PK → Pentadbir). <a href="#" id="tgTemplat">Muat turun templat</a></p>
      <label>atau tampal / taip e-mel (satu setiap baris; boleh "Nama, e-mel")</label>
      <textarea id="tgTeks" rows="4" placeholder="Aisyah binti Ali, aisyah@moe-dl.edu.my&#10;g-12345678@moe-dl.edu.my"></textarea>
      <p><button class="btn garis kecil" id="tgSemak">Semak senarai</button> <span class="kecil">${kuota ? `Kuota lesen: ${bilAhli}/${kuota} digunakan` : ""}</span></p>
      <div id="tgPratonton"></div>`);
    let senarai = [];
    const lukis = () => {
      const k = $("#tgPratonton", d);
      if (!senarai.length) { k.innerHTML = `<p class="kecil">Tiada e-mel dijumpai.</p>`; return; }
      k.innerHTML = `<h3 style="margin:10px 0 6px">${senarai.length} guru</h3>
        <div style="overflow:auto;max-height:40vh"><table class="jadual-data sek-jadual"><thead><tr><th>E-mel</th><th>Nama</th><th>Peranan</th><th></th></tr></thead><tbody>
        ${senarai.map((x, i) => `<tr data-i="${i}"><td class="kecil">${esc(x.email)}</td><td><input data-k="nama" value="${esc(x.nama)}" placeholder="(pilihan)"></td>
          <td>${pilihPeranan(x.peranan, 'data-k="peranan"')}</td><td><button class="btn kecil merah" data-buang>✕</button></td></tr>`).join("")}
        </tbody></table></div>
        ${kuota && bilAhli + senarai.length > kuota ? `<div class="amaran" style="margin-top:8px">Melebihi kuota lesen (${kuota}). Guru yang berlebihan tidak akan dimasukkan.</div>` : ""}
        <div class="baris" style="margin-top:12px;justify-content:flex-end"><button class="btn garis" data-tutup>Batal</button><button class="btn" id="tgDaftar">Daftarkan ${senarai.length} guru</button></div>`;
      $$("[data-tutup]", k).forEach((b) => (b.onclick = () => d.close()));
      $$("tr[data-i]", k).forEach((tr) => {
        const i = +tr.dataset.i;
        $("[data-k=nama]", tr).oninput = (e) => (senarai[i].nama = e.target.value);
        $("[data-k=peranan]", tr).onchange = (e) => (senarai[i].peranan = e.target.value);
        $("[data-buang]", tr).onclick = () => { senarai.splice(i, 1); lukis(); };
      });
      $("#tgDaftar", k).onclick = (e) => cuba(async () => {
        const r = semak(await sb.rpc("sekolah_tambah_guru", { p_senarai: senarai }));
        dialog(`<div class="baris ruang"><h2>Guru didaftarkan</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
          <p class="kecil">Guru boleh terus log masuk di <b>${esc(location.origin + location.pathname)}</b> dengan Google.</p>
          ${ringkas(r)}
          <div class="baris" style="margin-top:14px;justify-content:flex-end"><button class="btn garis" id="tgSalin">Salin mesej untuk guru</button><button class="btn" data-tutup>Selesai</button></div>`);
        $("#tgSalin").onclick = () => salinMesej(sek);
        LALUAN.sekolah();
      }, e.target);
    };
    $("#tgSemak", d).onclick = () => { senarai = gabung([...senarai, ...dariTeks($("#tgTeks", d).value)]); $("#tgTeks", d).value = ""; lukis(); };
    $("#tgFail", d).onchange = (e) => cuba(async () => {
      const f = e.target.files[0]; if (!f) return;
      const baru = await dariFail(f);
      if (!baru.length) throw new Error("Tiada e-mel dijumpai dalam fail. Pastikan ada lajur e-mel.");
      senarai = gabung([...senarai, ...baru]); lukis(); toast(`${baru.length} guru dibaca daripada fail`);
    });
    $("#tgTemplat", d).onclick = (e) => {
      e.preventDefault();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿Nama,E-mel,Peranan\nAisyah binti Ali,aisyah@moe-dl.edu.my,Guru\nHj. Ahmad bin Musa,ahmad@moe-dl.edu.my,Guru Besar\n"], { type: "text/csv;charset=utf-8" }));
      a.download = "templat-senarai-guru.csv"; a.click();
    };
  }
  const LABEL = { terus: "✅ Sudah berdaftar · terus masuk sekolah", menunggu: "✅ Boleh terus log masuk dengan Google",
    penuh: "⚠️ Kuota lesen penuh (tidak dimasukkan)", sekolah_lain: "⚠️ Sudah dalam sekolah lain (tidak dipindah)", tidak_sah: "❌ E-mel tidak sah" };
  const ringkas = (r) => `<ul class="senarai">${Object.keys(r || {}).map((k) => `<li><div><b>${LABEL[k] || k}</b> (${r[k].length})<br><span class="kecil">${r[k].map(esc).join(", ")}</span></div></li>`).join("")}</ul>`;
  function salinMesej(sek) {
    const m = `Assalamualaikum. ${sek.nama} kini menggunakan Vyrvo RPH untuk eRPH sesi ${TAHUN}.\n1. Buka ${location.origin + location.pathname}\n2. Tekan "Teruskan dengan Google" dan pilih akaun DELIMa / Gmail anda\nAnda akan terus masuk ke sekolah. Tiada kod diperlukan.`;
    navigator.clipboard?.writeText(m).then(() => toast("Mesej disalin"), () => prompt("Salin mesej ini:", m));
  }

  /* ---------- Dialog tetapkan guru untuk pentadbir ---------- */
  function bukaSemakan(pentadbir, guru, peta) {
    const dipilih = new Set(peta.filter((x) => x.penyemak_id === pentadbir.id).map((x) => x.guru_id));
    const calon = guru.filter((g) => g.id !== pentadbir.id);
    const d = dialog(`<div class="baris ruang"><h2>Guru disemak oleh ${esc(pentadbir.nama)}</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil">Pentadbir ini hanya akan nampak dan mengesahkan RPH guru yang ditanda.</p>
      <div class="baris"><input id="psCari" placeholder="Cari nama…" style="flex:1;margin:0"><button class="btn garis kecil" id="psSemua">Pilih semua</button><button class="btn garis kecil" id="psKosong">Kosongkan</button></div>
      <div class="senarai-semak">${calon.map((g) => `<label data-nama="${esc((g.nama || "").toLowerCase())}"><input type="checkbox" value="${g.id}" ${dipilih.has(g.id) ? "checked" : ""}><span>${esc(g.nama)}<br><span class="kecil">${esc(PERANAN_LABEL[g.peranan] || "")}</span></span></label>`).join("") || '<p class="kecil">Tiada guru lain.</p>'}</div>
      <div class="baris" style="justify-content:flex-end"><span class="kecil" id="psBil" style="flex:1"></span><button class="btn garis" data-tutup>Batal</button><button class="btn" id="psSimpan">Simpan</button></div>`);
    const kotak = () => $$(".senarai-semak input", d);
    const kira = () => ($("#psBil", d).textContent = `${kotak().filter((x) => x.checked).length} guru dipilih`); kira();
    d.addEventListener("change", kira);
    $("#psCari", d).oninput = (e) => { const q = e.target.value.toLowerCase(); $$(".senarai-semak label", d).forEach((l) => (l.hidden = q && !l.dataset.nama.includes(q))); };
    $("#psSemua", d).onclick = () => { kotak().filter((x) => !x.closest("label").hidden).forEach((x) => (x.checked = true)); kira(); };
    $("#psKosong", d).onclick = () => { kotak().forEach((x) => (x.checked = false)); kira(); };
    $("#psSimpan", d).onclick = (e) => cuba(async () => {
      const id = kotak().filter((x) => x.checked).map((x) => x.value);
      semak(await sb.rpc("tetap_penyemak", { p_penyemak: pentadbir.id, p_guru: id }));
      d.close(); toast(`${pentadbir.nama} kini menyemak ${id.length} guru`); LALUAN.sekolah();
    }, e.target);
  }

  /* ---------- Halaman Sekolah ---------- */
  LALUAN.sekolah = async () => {
    const sek = S.sekolah;
    const [guru, lesen, cuti, peta, menunggu] = await Promise.all([
      sb.from("profil").select("id,nama,email,peranan,jawatan").eq("sekolah_id", sek.id).order("nama"),
      sb.from("langganan").select("*").eq("sekolah_id", sek.id).order("tamat", { ascending: false }).limit(1),
      sb.from("cuti").select("*").eq("sekolah_id", sek.id).order("dari"),
      sb.from("penyemak_guru").select("penyemak_id,guru_id").eq("sekolah_id", sek.id),
      sb.rpc("sekolah_menunggu"),
    ]).then((x) => x.map(semak));
    const l = lesen[0], lesenAktif = l && l.tamat >= iso(new Date());
    const kuota = lesenAktif ? l.kuota_guru : 0, bilAhli = guru.length + menunggu.length;
    const nama = (id) => guru.find((g) => g.id === id)?.nama || "-";
    const pentadbir = guru.filter((g) => g.peranan === "penyemak");
    const penyemakUntuk = (id) => peta.filter((x) => x.guru_id === id).map((x) => nama(x.penyemak_id));
    const bil = (p) => guru.filter((g) => g.peranan === p).length;

    app().innerHTML = `<div class="baris ruang"><div><h1>${esc(sek.nama)}</h1>
      <p class="kecil">${guru.length} guru aktif${menunggu.length ? ` · ${menunggu.length} belum log masuk` : ""} · ${bil("admin_sekolah")} admin sistem · ${bil("penyemak")} pentadbir</p></div>
      <div class="baris"><button class="btn garis" id="bSalinM">Salin mesej untuk guru</button><button class="btn" id="bTambahG">+ Tambah guru</button></div></div>

    ${pentadbir.length && !peta.length ? `<div class="amaran">Belum ada guru ditetapkan kepada pentadbir. Tekan <b>Tetapkan guru</b> pada setiap pentadbir supaya mereka boleh menyemak RPH.</div>` : ""}

    ${pentadbir.length ? `<div class="kad"><h2>Pentadbir &amp; guru yang disemak</h2><ul class="senarai">${pentadbir.map((p) => {
      const g = peta.filter((x) => x.penyemak_id === p.id).map((x) => nama(x.guru_id));
      return `<li><div><b>${esc(p.nama)}</b><br><span class="kecil">${g.length ? `${g.length} guru: ${esc(g.slice(0, 6).join(", "))}${g.length > 6 ? ` +${g.length - 6} lagi` : ""}` : "Belum ditetapkan"}</span></div>
        <button class="btn kecil ${g.length ? "garis" : ""}" data-tetap="${p.id}">Tetapkan guru</button></li>`;
    }).join("")}</ul></div>` : ""}

    <div class="kad"><div class="baris ruang"><h2>Guru (${guru.length})</h2><input id="cariG" placeholder="Cari nama / e-mel…" style="max-width:260px;margin:0"></div>
      <div style="overflow:auto"><table class="jadual-data sek-jadual"><thead><tr><th>Guru</th><th>Peranan</th><th>Disemak oleh</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
      ${guru.map((g) => { const ps = penyemakUntuk(g.id); return `<tr data-cari="${esc(((g.nama || "") + " " + (g.email || "")).toLowerCase())}">
        <td><b>${esc(g.nama)}</b>${g.id === S.user.id ? ' <span class="lencana">Anda</span>' : ""}<br><span class="kecil">${esc(g.email || "")}</span></td>
        <td>${g.id === S.user.id ? `<span class="lencana peranan-admin_sekolah">Admin sistem</span>` : pilihPeranan(g.peranan, `data-peranan="${g.id}"`)}</td>
        <td class="kecil">${ps.length ? esc(ps.join(", ")) : g.peranan === "guru" ? '<span style="color:var(--merah)">Tiada</span>' : "-"}</td>
        <td style="text-align:right;white-space:nowrap">${g.peranan === "penyemak" ? `<button class="btn kecil garis" data-tetap="${g.id}">Tetapkan guru</button> ` : ""}${g.id !== S.user.id ? `<button class="btn kecil merah" data-keluar="${g.id}">Keluarkan</button>` : ""}</td></tr>`; }).join("")}
      </tbody></table></div></div>

    ${menunggu.length ? `<div class="kad"><h2>Belum log masuk (${menunggu.length})</h2><p class="kecil">Sudah didaftarkan. Mereka akan terus masuk ke sekolah sebaik log masuk dengan Google.</p>
      <div style="overflow:auto"><table class="jadual-data sek-jadual"><thead><tr><th>E-mel</th><th>Nama</th><th>Peranan</th><th></th></tr></thead><tbody>
      ${menunggu.map((m) => `<tr><td>${esc(m.email)}</td><td>${esc(m.nama || "-")}</td><td>${pilihPeranan(m.peranan || "guru", `data-peranan-m="${esc(m.email)}"`)}</td>
        <td style="text-align:right"><button class="btn kecil merah" data-padam-m="${esc(m.email)}">Padam</button></td></tr>`).join("")}
      </tbody></table></div></div>` : ""}

    <div class="grid g2">
      <div class="kad"><h2>Lesen sekolah</h2>${lesenAktif ? `<p class="berjaya">Aktif hingga <b>${l.tamat}</b> · ${l.kuota_guru} guru (${bilAhli} digunakan)</p>` : `<p class="kecil">Tiada lesen sekolah aktif. Setiap guru boleh langgan sendiri RM25, atau beli lesen sekolah (RM20/guru, min. 10 guru).</p>`}
        <label>Bilangan guru</label><input id="kuota" type="number" min="10" value="${Math.max(10, bilAhli)}">
        <p><button class="btn" id="bLesen">Beli lesen sekolah</button> <span class="kecil" id="jumlahLesen"></span></p></div>
      <div class="kad"><h2>Maklumat cetakan</h2>
        <label>Nama Guru Besar / Pengetua</label><input id="sGb" value="${esc(sek.nama_gb)}">
        <label>URL logo sekolah (PNG)</label><input id="sLogo" value="${esc(sek.logo_url)}">
        <label>Kumpulan takwim</label><select id="sKump"><option ${sek.kumpulan === "A" ? "selected" : ""}>A</option><option ${sek.kumpulan === "B" ? "selected" : ""}>B</option></select>
        <p><button class="btn garis" id="bSimpanSek">Simpan</button></p></div>
    </div>

    <div class="kad"><h2>Cuti / program sekolah</h2><p class="kecil">Hari ini tidak dijana RPH (cth. Hari Sukan, cuti peristiwa).</p>
      <div class="grid g3"><input id="cNama" placeholder="Nama"><input id="cDari" type="date"><input id="cHingga" type="date"></div>
      <p><button class="btn garis kecil" id="bCuti">Tambah</button></p>
      <ul class="senarai">${cuti.map((c) => `<li>${esc(c.nama)} · ${c.dari} → ${c.hingga} <button class="btn kecil merah" data-cuti="${c.id}">✕</button></li>`).join("")}</ul></div>

    <details class="kad"><summary><b>Kod jemputan (pilihan)</b></summary>
      <p class="kecil">Guru yang belum didaftarkan boleh juga sertai sendiri dengan kod ini: <code style="font-size:1.1rem;letter-spacing:.1em">${esc(sek.kod_jemputan)}</code></p></details>`;

    $("#bTambahG").onclick = () => bukaTambah(sek, bilAhli, kuota);
    $("#bSalinM").onclick = () => salinMesej(sek);
    $("#cariG").oninput = (e) => { const q = e.target.value.toLowerCase(); $$("tr[data-cari]").forEach((tr) => (tr.hidden = q && !tr.dataset.cari.includes(q))); };
    $$("[data-tetap]").forEach((b) => (b.onclick = () => bukaSemakan(guru.find((g) => g.id === b.dataset.tetap), guru, peta)));
    $$("[data-peranan]").forEach((s) => (s.onchange = () => cuba(async () => {
      semak(await sb.rpc("tetap_peranan", { p_guru: s.dataset.peranan, p_peranan: s.value }));
      toast(s.value === "penyemak" ? "Dilantik sebagai pentadbir. Tetapkan guru yang disemak." : "Peranan dikemas kini"); LALUAN.sekolah();
    })));
    $$("[data-peranan-m]").forEach((s) => (s.onchange = () => cuba(async () => {
      semak(await sb.rpc("sekolah_peranan_menunggu", { p_email: s.dataset.perananM, p_peranan: s.value })); toast("Peranan dikemas kini");
    })));
    $$("[data-padam-m]").forEach((b) => (b.onclick = () => cuba(async () => {
      if (!confirm(`Padam ${b.dataset.padamM} daripada senarai?`)) return;
      semak(await sb.rpc("sekolah_padam_menunggu", { p_email: b.dataset.padamM })); LALUAN.sekolah();
    }, b)));
    $$("[data-keluar]").forEach((b) => (b.onclick = () => cuba(async () => {
      if (!confirm("Keluarkan guru ini daripada sekolah?")) return;
      semak(await sb.rpc("keluarkan_guru", { p_guru: b.dataset.keluar })); LALUAN.sekolah();
    }, b)));
    const kira = () => ($("#jumlahLesen").textContent = `= RM${Math.max(10, +$("#kuota").value || 0) * 20}`); kira(); $("#kuota").oninput = kira;
    $("#bLesen").onclick = (e) => bayar("sekolah", +$("#kuota").value, e.target);
    $("#bSimpanSek").onclick = (e) => cuba(async () => {
      S.sekolah = semak(await sb.from("sekolah").update({ nama_gb: $("#sGb").value, logo_url: $("#sLogo").value || null, kumpulan: $("#sKump").value }).eq("id", sek.id).select().single()); toast("Disimpan");
    }, e.target);
    $("#bCuti").onclick = (e) => cuba(async () => {
      if (!$("#cNama").value || !$("#cDari").value) throw new Error("Isi nama & tarikh");
      semak(await sb.from("cuti").insert({ tahun: TAHUN, sekolah_id: sek.id, nama: $("#cNama").value, dari: $("#cDari").value, hingga: $("#cHingga").value || $("#cDari").value }));
      S.cuti = semak(await sb.from("cuti").select("*").eq("tahun", TAHUN)); LALUAN.sekolah();
    }, e.target);
    $$("[data-cuti]").forEach((b) => (b.onclick = () => cuba(async () => { semak(await sb.from("cuti").delete().eq("id", b.dataset.cuti)); S.cuti = S.cuti.filter((c) => c.id !== b.dataset.cuti); LALUAN.sekolah(); })));
  };

  /* ---------- Semakan: makluman untuk pentadbir tanpa guru ---------- */
  const asalSemakan = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    await asalSemakan(...a);
    if (S.profil?.peranan !== "penyemak") return;
    const { count } = await sb.from("penyemak_guru").select("guru_id", { count: "exact", head: true }).eq("penyemak_id", S.user.id);
    const tajuk = $("#app h1");
    if (tajuk) tajuk.insertAdjacentHTML("afterend", count
      ? `<p class="kecil">Anda menyemak RPH ${count} guru yang ditetapkan oleh admin sistem.</p>`
      : `<div class="amaran">Admin sistem sekolah belum menetapkan guru untuk anda semak.</div>`);
  };
})();
