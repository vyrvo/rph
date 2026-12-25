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
.lencana.peranan-penyemak{background:rgba(109,74,255,.12);color:#4a2fd1}
.sek-ringkas{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}
.sek-ringkas>div{background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 3px rgba(17,22,51,.06)}
.sek-ringkas b{display:block;font-size:1.5rem;font-weight:800;color:var(--malam,#111633)}
.sek-ringkas span{font-size:.8rem;color:var(--kelabu,#6b7090)}
.sek-menu{position:sticky;top:0;z-index:5;display:flex;gap:4px;overflow-x:auto;background:#fff;border-radius:14px;padding:6px;margin:0 0 14px;box-shadow:0 1px 3px rgba(17,22,51,.08);flex-wrap:wrap}
.sek-kpm td{color:var(--kelabu,#5b6080)}.sek-kpm tr.lepas td{opacity:.55}
.sek-menu a{display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:10px;color:var(--kelabu,#5b6080);font-weight:600;font-size:.9rem;white-space:nowrap;text-decoration:none}
.sek-menu a:hover{background:#F5F6FA;color:var(--malam,#111633)}
.sek-menu a.aktif{background:var(--malam,#111633);color:#fff}
.sek-menu a b{font-size:.72rem;min-width:20px;padding:1px 7px;border-radius:99px;background:rgba(109,74,255,.12);color:#4a2fd1;text-align:center}
.sek-menu a.aktif b{background:rgba(255,255,255,.18);color:#fff}
.sek-menu a b.amaran-b{background:#FFD166;color:#111633}
.sek-isi>.kad:first-child{margin-top:0}
.kosong{padding:22px;text-align:center;color:var(--kelabu,#6b7090);background:#F5F6FA;border-radius:12px;margin-top:8px}
.grid.sek-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.sel-edit{display:inline-flex;align-items:center;gap:6px;background:none;border:1px dashed transparent;border-radius:8px;padding:5px 8px;margin:-5px -8px;font:inherit;color:inherit;cursor:pointer;text-align:left}
.sel-edit svg{opacity:.45;flex:none}
.sel-edit:hover{border-color:var(--ungu,#6D4AFF);background:rgba(109,74,255,.05)}
.sel-edit:hover svg{opacity:1;color:var(--ungu,#6D4AFF)}
.sek-logo{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:4px 0 8px}
.sek-logo-pra{width:84px;height:84px;border-radius:16px;border:1px dashed #cfd3e6;background:#F5F6FA;display:grid;place-items:center;overflow:hidden;flex:none}
.sek-logo-pra img{max-width:100%;max-height:100%;object-fit:contain}
.sek-logo-pra span{font-size:.72rem;color:var(--kelabu);text-align:center}
.sek-logo .btn{margin:0 6px 0 0}
@media (max-width:760px){.grid.sek-g2{grid-template-columns:1fr}.sek-ringkas{grid-template-columns:repeat(2,1fr)}.sek-menu{top:56px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}}`;
  document.head.append(gaya);

  function dialog(html) {
    let d = $("#dSek");
    if (!d) { d = document.createElement("dialog"); d.id = "dSek"; d.className = "dialog"; document.body.append(d); }
    d.innerHTML = html; $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    if (!d.open) d.showModal(); return d;
  }

  /* ---------- Baca senarai guru (teks / CSV / Excel) ---------- */
  const EMEL = /[^\s,;<>"']+@[^\s,;<>"']+\.[^\s,;<>"']+/;
  // Kecilkan logo ke maks 512px PNG (kekal latar telus)
  function kecilLogo(fail) {
    return new Promise((ok, gagal) => {
      const img = new Image(), url = URL.createObjectURL(fail);
      img.onload = () => {
        const n = Math.min(1, 512 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * n); c.height = Math.round(img.height * n);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b && b.size <= 512 * 1024 ? ok(b) : gagal(new Error("Logo terlalu besar. Cuba gambar yang lebih ringkas."))), "image/png");
      };
      img.onerror = () => gagal(new Error("Gambar tidak dapat dibaca"));
      img.src = url;
    });
  }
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

  /* ---------- Dialog pilih penyemak untuk seorang guru ---------- */
  function bukaPenyemakGuru(g, guru, peta) {
    const pentadbir = guru.filter((x) => x.peranan === "penyemak" && x.id !== g.id);
    const dipilih = new Set(peta.filter((x) => x.guru_id === g.id).map((x) => x.penyemak_id));
    const d = dialog(`<div class="baris ruang"><h2>Penyemak untuk ${esc(g.nama)}</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      ${pentadbir.length ? `<p class="kecil">Pilih pentadbir yang akan menyemak dan mengesahkan RPH guru ini. Admin sistem sentiasa boleh menyemak semua guru.</p>
        <div class="senarai-semak">${pentadbir.map((p) => `<label><input type="checkbox" value="${p.id}" ${dipilih.has(p.id) ? "checked" : ""}><span>${esc(p.nama)}<br><span class="kecil">${esc(p.email || "")}</span></span></label>`).join("")}</div>
        <div class="baris" style="justify-content:flex-end"><button class="btn garis" data-tutup>Batal</button><button class="btn" id="pgSimpan">Simpan</button></div>`
      : `<div class="kosong" style="text-align:left">Belum ada <b>Pentadbir</b> di sekolah ini.<br><br>Untuk melantik penyemak, tukar peranan guru yang akan menyemak (cth. GB / PK) kepada <b>Pentadbir (penyemak)</b> dalam lajur Peranan. Selepas itu pilih penyemak di sini.<br><br>Buat masa ini, RPH guru ini disemak oleh <b>Admin sistem</b>.</div>
        <div class="baris" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-tutup>Faham</button></div>`}`);
    const b = $("#pgSimpan", d);
    if (b) b.onclick = (e) => cuba(async () => {
      const id = $$(".senarai-semak input", d).filter((x) => x.checked).map((x) => x.value);
      semak(await sb.rpc("tetap_penyemak_guru", { p_guru: g.id, p_penyemak: id }));
      d.close(); toast(id.length ? "Penyemak dikemas kini" : "Penyemak dikosongkan · admin sistem akan menyemak"); LALUAN.sekolah();
    }, e.target);
  }

  /* ---------- Halaman Sekolah (menu tab di atas) ---------- */
  const IKON_SEK = {
    guru: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2A6.5 6.5 0 0 1 21.5 20"/>',
    semakan: '<path d="M9 11.5 11 13.5l4-4"/><path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6z"/>',
    menunggu: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lesen: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M7 15h3"/>',
    maklumat: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-5h4v5"/>',
    cuti: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/>',
  };
  const ik = (k) => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON_SEK[k]}</svg>`;

  LALUAN.sekolah = async () => {
    const sek = S.sekolah;
    const [guru, lesen, cuti, peta, menunggu, drive] = await Promise.all([
      sb.from("profil").select("id,nama,email,peranan,jawatan").eq("sekolah_id", sek.id).order("nama"),
      sb.from("langganan").select("*").eq("sekolah_id", sek.id).order("tamat", { ascending: false }).limit(1),
      sb.from("cuti").select("*").eq("sekolah_id", sek.id).order("dari"),
      sb.from("penyemak_guru").select("penyemak_id,guru_id").eq("sekolah_id", sek.id),
      sb.rpc("sekolah_menunggu"),
      sb.rpc("drive_status"),
    ]).then((x) => x.map(semak));
    const l = lesen[0], lesenAktif = l && l.tamat >= iso(new Date());
    const kuota = lesenAktif ? l.kuota_guru : 0, bilAhli = guru.length + menunggu.length;
    const nama = (id) => guru.find((g) => g.id === id)?.nama || "-";
    const pentadbir = guru.filter((g) => g.peranan === "penyemak");
    const penyemakUntuk = (id) => peta.filter((x) => x.guru_id === id).map((x) => nama(x.penyemak_id));
    const bil = (p) => guru.filter((g) => g.peranan === p).length;
    const tanpaPenyemak = guru.filter((g) => g.peranan === "guru" && !penyemakUntuk(g.id).length).length;

    const MENU = [
      ["guru", "Guru", guru.length],
      ["semakan", "Pentadbir & semakan", pentadbir.length && !peta.length ? "!" : pentadbir.length],
      ["menunggu", "Belum log masuk", menunggu.length],
      ["lesen", "Lesen", lesenAktif ? "" : "!"],
      ["maklumat", "Maklumat sekolah", ""],
      ["cuti", "Cuti sekolah", cuti.length || ""],
    ];
    const tab = MENU.some(([k]) => k === param().t) ? param().t : "guru";

    const ringkasan = `<div class="sek-ringkas">
      <div><b>${guru.length}</b><span>Guru aktif</span></div>
      <div><b>${menunggu.length}</b><span>Belum log masuk</span></div>
      <div><b>${pentadbir.length}</b><span>Pentadbir</span></div>
      <div><b>${lesenAktif ? `${bilAhli}/${kuota}` : "—"}</b><span>${lesenAktif ? `Lesen hingga ${new Date(l.tamat + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" })}` : "Tiada lesen sekolah"}</span></div>
    </div>`;

    const BAHAGIAN = {
      guru: () => `<div class="kad"><div class="baris ruang"><div><h2>Senarai guru</h2><p class="kecil">${bil("admin_sekolah")} admin sistem · ${bil("penyemak")} pentadbir · ${bil("guru")} guru${tanpaPenyemak ? ` · <span style="color:#b07800">${tanpaPenyemak} guru disemak oleh admin sistem sahaja</span>` : ""}</p></div>
          <input id="cariG" placeholder="Cari nama / e-mel…" style="max-width:260px;margin:0"></div>
        <div style="overflow:auto"><table class="jadual-data sek-jadual"><thead><tr><th>Guru</th><th>Peranan</th><th>Disemak oleh</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
        ${guru.map((g) => { const ps = penyemakUntuk(g.id); return `<tr data-cari="${esc(((g.nama || "") + " " + (g.email || "")).toLowerCase())}">
          <td><b>${esc(g.nama)}</b>${g.id === S.user.id ? ' <span class="lencana">Anda</span>' : ""}<br><span class="kecil">${esc(g.email || "")}</span></td>
          <td>${g.id === S.user.id ? `<span class="lencana peranan-admin_sekolah">Admin sistem</span>` : pilihPeranan(g.peranan, `data-peranan="${g.id}"`)}</td>
          <td class="kecil">${g.peranan === "admin_sekolah" ? "-" : `<button class="sel-edit" data-penyemak-guru="${g.id}" title="Tukar penyemak">${ps.length ? esc(ps.join(", ")) : '<span style="color:#b07800">Admin sistem sahaja</span>'}<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`}</td>
          <td style="text-align:right;white-space:nowrap">${g.peranan === "penyemak" ? `<button class="btn kecil garis" data-tetap="${g.id}">Tetapkan guru</button> ` : ""}${g.id !== S.user.id ? `<button class="btn kecil merah" data-keluar="${g.id}">Keluarkan</button>` : ""}</td></tr>`; }).join("")}
        </tbody></table></div></div>`,

      semakan: () => `<div class="kad"><h2>Pentadbir &amp; guru yang disemak</h2>
        <p class="kecil">Pentadbir hanya nampak dan mengesahkan RPH guru yang ditetapkan di sini. Untuk melantik pentadbir, tukar peranan guru kepada <b>Pentadbir (penyemak)</b> di menu Guru.</p>
        ${pentadbir.length ? `<ul class="senarai">${pentadbir.map((p) => {
          const g = peta.filter((x) => x.penyemak_id === p.id).map((x) => nama(x.guru_id));
          return `<li><div><b>${esc(p.nama)}</b><br><span class="kecil">${g.length ? `${g.length} guru: ${esc(g.slice(0, 8).join(", "))}${g.length > 8 ? ` +${g.length - 8} lagi` : ""}` : '<span style="color:var(--merah)">Belum ditetapkan</span>'}</span></div>
            <button class="btn kecil ${g.length ? "garis" : ""}" data-tetap="${p.id}">Tetapkan guru</button></li>`;
        }).join("")}</ul>` : `<div class="kosong">Belum ada pentadbir. Lantik di menu <a href="#sekolah?t=guru">Guru</a>.</div>`}</div>
        ${tanpaPenyemak ? `<div class="amaran">${tanpaPenyemak} guru belum ada penyemak. RPH mereka hanya boleh disahkan oleh admin sistem.</div>` : ""}`,

      menunggu: () => `<div class="kad"><h2>Belum log masuk</h2><p class="kecil">Sudah didaftarkan. Mereka akan terus masuk ke sekolah sebaik log masuk dengan Google.</p>
        ${menunggu.length ? `<div style="overflow:auto"><table class="jadual-data sek-jadual"><thead><tr><th>E-mel</th><th>Nama</th><th>Peranan</th><th></th></tr></thead><tbody>
        ${menunggu.map((m) => `<tr><td>${esc(m.email)}</td><td>${esc(m.nama || "-")}</td><td>${pilihPeranan(m.peranan || "guru", `data-peranan-m="${esc(m.email)}"`)}</td>
          <td style="text-align:right"><button class="btn kecil merah" data-padam-m="${esc(m.email)}">Padam</button></td></tr>`).join("")}
        </tbody></table></div>
        <p style="margin-top:12px"><button class="btn garis kecil" id="bSalinM2">Salin mesej peringatan untuk guru</button></p>` : `<div class="kosong">Semua guru yang didaftarkan sudah log masuk. 👍</div>`}</div>`,

      lesen: () => `<div class="kad"><h2>Lesen sekolah</h2>
        ${lesenAktif ? `<p class="berjaya">Aktif hingga <b>${l.tamat}</b> · ${l.kuota_guru} guru (${bilAhli} digunakan)</p>` : `<p class="kecil">Tiada lesen sekolah aktif. Setiap guru boleh langgan sendiri RM39, atau beli lesen sekolah (RM5/guru, min. 10 guru).</p>`}
        <div class="grid sek-g2"><div><label>Bilangan guru</label><input id="kuota" type="number" min="10" value="${Math.max(10, bilAhli)}"></div>
          <div><label>Jumlah</label><div class="statistik" id="jumlahLesen" style="font-size:1.6rem"></div></div></div>
        <p><button class="btn" id="bLesen">${lesenAktif ? "Lanjut / tambah lesen" : "Beli lesen sekolah"}</button></p></div>`,

      maklumat: () => `<div class="kad"><h2>Maklumat sekolah</h2><p class="kecil">Dipaparkan pada cetakan RPH.</p>
        <div class="grid sek-g2">
          <div><label>Nama sekolah</label><input value="${esc(sek.nama)}" disabled></div>
          <div><label>Kod sekolah</label><input value="${esc(sek.kod_sekolah || "-")}" disabled></div>
          <div><label>Nama Guru Besar / Pengetua</label><input id="sGb" value="${esc(sek.nama_gb)}"></div>
          <div><label>Kumpulan takwim</label><select id="sKump"><option value="A" ${sek.kumpulan === "A" ? "selected" : ""}>A (Ahad–Khamis)</option><option value="B" ${sek.kumpulan === "B" ? "selected" : ""}>B (Isnin–Jumaat)</option></select></div>
        </div>
        <label>Logo sekolah</label>
        <div class="sek-logo">
          <div class="sek-logo-pra">${sek.logo_url ? `<img src="${esc(sek.logo_url)}" alt="Logo sekolah">` : `<span>Tiada logo</span>`}</div>
          <div>
            <input type="file" id="sLogoFail" accept="image/png,image/jpeg,image/webp" hidden>
            <button type="button" class="btn garis" id="bLogoMuat">📤 ${sek.logo_url ? "Tukar logo" : "Muat naik logo"}</button>
            ${sek.logo_url ? `<button type="button" class="btn garis merah" id="bLogoBuang">Buang</button>` : ""}
            <p class="kecil" style="margin:6px 0 0">PNG/JPG, latar telus paling cantik. Diubah saiz automatik.</p>
          </div>
        </div>
        <label>Tema warna aplikasi</label>
        <div class="tema-pilih" id="sTemaPilih"><label><input type="radio" name="sTema" value="malam" ${(sek.tema_warna || "lavender") === "malam" ? "checked" : ""}><i><b style="background:#111633"></b><b style="background:#6D4AFF"></b><b style="background:#2ED3A2"></b></i>Malam Vyrvo</label><label><input type="radio" name="sTema" value="lavender" ${(sek.tema_warna || "lavender") === "lavender" ? "checked" : ""}><i><b style="background:#3E4A7A"></b><b style="background:#7C6CE6"></b><b style="background:#7FD4B6"></b></i>Lavender</label><label><input type="radio" name="sTema" value="navy" ${(sek.tema_warna || "lavender") === "navy" ? "checked" : ""}><i><b style="background:#1F2A44"></b><b style="background:#2E4374"></b><b style="background:#C9A45C"></b></i>Navy & emas</label><label><input type="radio" name="sTema" value="zamrud" ${(sek.tema_warna || "lavender") === "zamrud" ? "checked" : ""}><i><b style="background:#0F4C45"></b><b style="background:#17695E"></b><b style="background:#C8A96A"></b></i>Zamrud & emas</label><label><input type="radio" name="sTema" value="plum" ${(sek.tema_warna || "lavender") === "plum" ? "checked" : ""}><i><b style="background:#3E3049"></b><b style="background:#6B4C7A"></b><b style="background:#C99A9C"></b></i>Plum & rose gold</label></div>
        <label>Pautan ke laman sekolah</label>
        <div class="kad" style="background:#F7F6FD;margin:0 0 10px">
          <label style="display:flex;gap:8px;align-items:center;margin:0;color:var(--teks)"><input type="checkbox" id="sPLAktif" style="width:auto" ${sek.pautan_laman?.aktif ? "checked" : ""}> Papar pautan di menu sisi</label>
          <div class="grid g2">
            <div><label>Tajuk pautan</label><input id="sPLTajuk" maxlength="40" placeholder="cth. Laman Utama SK Agama Miri" value="${esc(sek.pautan_laman?.tajuk || "")}"></div>
            <div><label>URL laman sekolah</label><input id="sPLUrl" type="url" placeholder="https://..." value="${esc(sek.pautan_laman?.url || "")}"></div>
          </div>
        </div>
        <p><button class="btn" id="bSimpanSek">Simpan</button></p></div>
        <div class="kad"><h2>Google Drive sekolah</h2>
          <p class="kecil">Sambungkan Google Drive sekolah (akaun DELIMa) untuk simpan PDF RPH & eksport data dalam Drive milik sekolah sendiri. Hanya admin sistem perlu sambung sekali.</p>
          ${drive && drive.connected
            ? `<p class="berjaya">✅ Tersambung: <b>${esc(drive.email || "")}</b></p><p class="kecil">Fail disimpan dalam folder <b>Vyrvo RPH</b> di Drive ini.</p><p><button class="btn merah" id="bDrivePutus">Putuskan sambungan</button></p>`
            : `<p><button class="btn" id="bDriveSambung">Sambung Google Drive</button></p>`}</div>
        <div class="kad"><h2>Kod jemputan (pilihan)</h2>
        <p class="kecil">Guru yang belum didaftarkan boleh sertai sendiri dengan kod ini. Guru yang didaftarkan oleh admin tidak perlu kod.</p>
        <p><code style="font-size:1.3rem;letter-spacing:.12em">${esc(sek.kod_jemputan)}</code></p></div>`,

      cuti: () => `<div class="kad"><h2>Cuti / program sekolah</h2><p class="kecil">Hari ini tidak dijana RPH untuk semua guru sekolah (cth. Hari Sukan, cuti peristiwa). Cuti umum & penggal KPM sudah dimasukkan secara automatik.</p>
        <div class="grid g3"><div><label>Nama</label><input id="cNama" placeholder="cth. Hari Sukan Tahunan"></div><div><label>Dari</label><input id="cDari" type="date"></div><div><label>Hingga</label><input id="cHingga" type="date"></div></div>
        <p><button class="btn" id="bCuti">Tambah</button></p>
        ${cuti.length ? `<table class="jadual-data sek-jadual"><thead><tr><th>Cuti</th><th>Tarikh</th><th></th></tr></thead><tbody>
          ${cuti.map((c) => `<tr><td><b>${esc(c.nama)}</b></td><td>${c.dari}${c.hingga !== c.dari ? ` → ${c.hingga}` : ""}</td><td style="text-align:right"><button class="btn kecil merah" data-cuti="${c.id}">Padam</button></td></tr>`).join("")}
        </tbody></table>` : `<div class="kosong">Belum ada cuti khas sekolah.</div>`}
        ${(() => {
          const negeri = sek.negeri || S.profil?.tetapan?.negeri, hariIni = iso(new Date());
          const kpm = (S.cuti || []).filter((c) => !c.sekolah_id && (!c.kumpulan || c.kumpulan === kumpulan()) && (!c.negeri || c.negeri === negeri))
            .sort((x, y) => x.dari.localeCompare(y.dari));
          const tkh = (d) => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short" });
          return `<h3 style="margin:22px 0 4px">Cuti umum & penggal KPM ${TAHUN} (automatik)</h3>
            <p class="kecil">Kumpulan ${esc(sek.kumpulan || kumpulan())}${negeri ? ` · ${esc(negeri)}` : " · negeri belum ditetapkan, jadi cuti negeri tidak dipaparkan"}. Tiada RPH dijana pada hari ini.</p>
            ${kpm.length ? `<table class="jadual-data sek-jadual sek-kpm"><thead><tr><th>Cuti</th><th>Tarikh</th><th>Hari</th></tr></thead><tbody>
              ${kpm.map((c) => { const n = Math.round((new Date(c.hingga + "T00:00:00") - new Date(c.dari + "T00:00:00")) / 864e5) + 1;
                return `<tr class="${c.hingga < hariIni ? "lepas" : ""}"><td>${esc(c.nama)}${c.negeri ? ` <span class="kecil">(${esc(c.negeri)})</span>` : ""}</td><td>${tkh(c.dari)}${c.hingga !== c.dari ? ` → ${tkh(c.hingga)}` : ""}</td><td>${n}</td></tr>`; }).join("")}
            </tbody></table>` : `<div class="kosong">Tiada cuti KPM untuk ${TAHUN}.</div>`}`;
        })()}</div>`,
    };

    app().innerHTML = `<div class="baris ruang"><div><h1>${esc(sek.nama)}</h1><p class="kecil">Tetapan sekolah · Sesi ${TAHUN} · Kumpulan ${sek.kumpulan}</p></div>
      <div class="baris"><button class="btn garis" id="bSalinM">Salin mesej untuk guru</button><button class="btn" id="bTambahG">+ Tambah guru</button></div></div>
      ${ringkasan}
      <nav class="sek-menu">${MENU.map(([k, lbl, n]) => `<a href="#sekolah?t=${k}" class="${k === tab ? "aktif" : ""}">${ik(k)}<span>${lbl}</span>${n !== "" && n !== 0 ? `<b class="${n === "!" ? "amaran-b" : ""}">${n}</b>` : ""}</a>`).join("")}</nav>
      <div class="sek-isi">${BAHAGIAN[tab]()}</div>`;

    const aktif = $(".sek-menu a.aktif"); if (aktif) aktif.parentElement.scrollLeft = aktif.offsetLeft - 12;
    const on = (sel, ev, fn) => { const el = $(sel); if (el) el[ev] = fn; };
    on("#bTambahG", "onclick", () => bukaTambah(sek, bilAhli, kuota));
    on("#bSalinM", "onclick", () => salinMesej(sek));
    on("#bSalinM2", "onclick", () => salinMesej(sek));
    on("#cariG", "oninput", (e) => { const q = e.target.value.toLowerCase(); $$("tr[data-cari]").forEach((tr) => (tr.hidden = q && !tr.dataset.cari.includes(q))); });
    $$("[data-tetap]").forEach((b) => (b.onclick = () => bukaSemakan(guru.find((g) => g.id === b.dataset.tetap), guru, peta)));
    $$("[data-penyemak-guru]").forEach((b) => (b.onclick = () => bukaPenyemakGuru(guru.find((g) => g.id === b.dataset.penyemakGuru), guru, peta)));
    $$("[data-peranan]").forEach((s) => (s.onchange = () => cuba(async () => {
      semak(await sb.rpc("tetap_peranan", { p_guru: s.dataset.peranan, p_peranan: s.value }));
      toast(s.value === "penyemak" ? "Dilantik sebagai pentadbir. Tetapkan guru di menu Pentadbir & semakan." : "Peranan dikemas kini"); LALUAN.sekolah();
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
    if ($("#kuota")) { const kira = () => ($("#jumlahLesen").textContent = `RM${Math.max(10, +$("#kuota").value || 0) * 5}`); kira(); $("#kuota").oninput = kira; }
    on("#bLesen", "onclick", (e) => bayar("sekolah", +$("#kuota").value, e.target));
    const plaman = () => {
      const url = $("#sPLUrl").value.trim(), tajuk = $("#sPLTajuk").value.trim(), aktif = $("#sPLAktif").checked;
      if (url && !/^https?:\/\//i.test(url)) throw new Error("URL laman sekolah mesti bermula dengan https://");
      if (aktif && !url) throw new Error("Isi URL laman sekolah atau matikan pautan");
      return { aktif, tajuk, url };
    };
    $$("input[name=sTema]").forEach((r) => (r.onchange = () => window.terapTema?.(r.value)));
    on("#bSimpanSek", "onclick", (e) => cuba(async () => {
      S.sekolah = semak(await sb.from("sekolah").update({ nama_gb: $("#sGb").value, kumpulan: $("#sKump").value, pautan_laman: plaman(), tema_warna: $("input[name=sTema]:checked")?.value || "lavender" }).eq("id", sek.id).select().single());
      toast("Disimpan"); binaNav(); LALUAN.sekolah();
    }, e.target));
    on("#bLogoMuat", "onclick", () => $("#sLogoFail").click());
    on("#sLogoFail", "onchange", (e) => cuba(async () => {
      const f = e.target.files[0]; if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error("Pilih fail gambar PNG atau JPG");
      const blob = await kecilLogo(f);
      const laluan = `${sek.id}/logo.png`;
      const { error } = await sb.storage.from("logo").upload(laluan, blob, { upsert: true, contentType: "image/png", cacheControl: "3600" });
      if (error) throw error;
      const url = sb.storage.from("logo").getPublicUrl(laluan).data.publicUrl + "?v=" + Date.now();
      S.sekolah = semak(await sb.from("sekolah").update({ logo_url: url }).eq("id", sek.id).select().single());
      toast("Logo dikemas kini"); LALUAN.sekolah();
    }, $("#bLogoMuat")));
    on("#bLogoBuang", "onclick", (e) => cuba(async () => {
      if (!confirm("Buang logo sekolah?")) return;
      await sb.storage.from("logo").remove([`${sek.id}/logo.png`]);
      S.sekolah = semak(await sb.from("sekolah").update({ logo_url: null }).eq("id", sek.id).select().single());
      toast("Logo dibuang"); LALUAN.sekolah();
    }, e.target));
    on("#bCuti", "onclick", (e) => cuba(async () => {
      if (!$("#cNama").value || !$("#cDari").value) throw new Error("Isi nama & tarikh");
      semak(await sb.from("cuti").insert({ tahun: TAHUN, sekolah_id: sek.id, nama: $("#cNama").value, dari: $("#cDari").value, hingga: $("#cHingga").value || $("#cDari").value }));
      S.cuti = semak(await sb.from("cuti").select("*").eq("tahun", TAHUN)); toast("Cuti ditambah"); LALUAN.sekolah();
    }, e.target));
    $$("[data-cuti]").forEach((b) => (b.onclick = () => cuba(async () => {
      if (!confirm("Padam cuti ini?")) return;
      semak(await sb.from("cuti").delete().eq("id", b.dataset.cuti)); S.cuti = S.cuti.filter((c) => c.id !== b.dataset.cuti); LALUAN.sekolah();
    }, b)));
    on("#bDriveSambung", "onclick", (e) => cuba(async () => {
      const { data, error } = await sb.functions.invoke("drive-mula", { body: { balik: location.origin + location.pathname } });
      if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
      if (data?.ralat) throw new Error(data.ralat);
      location.href = data.url;
    }, e.target));
    on("#bDrivePutus", "onclick", (e) => cuba(async () => {
      if (!confirm("Putuskan sambungan Google Drive? Fail sedia ada kekal di Drive sekolah.")) return;
      semak(await sb.rpc("drive_putus")); toast("Sambungan Drive diputuskan"); LALUAN.sekolah();
    }, e.target));
    const dp = param().drive;
    if (dp) { toast(dp === "ok" ? "Google Drive berjaya disambung" : dp === "tamat" ? "Sesi tamat — cuba sambung semula" : "Gagal menyambung Google Drive", dp !== "ok"); history.replaceState(null, "", "#sekolah?t=maklumat"); }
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
