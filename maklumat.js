/* Vyrvo RPH — Maklumat Rekod Persediaan Mengajar (paparan Utama)
 * - Maklumat Guru: setiap guru isi sendiri (jadual maklumat_guru; No. KP hanya dilihat pemilik, admin & penyemak).
 * - Maklumat Am: senarai dokumen/rujukan sekolah, diurus admin sistem (sekolah.maklumat_am).
 * Dimuatkan selepas utama.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.mk-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:14px}
.mk-grid>.kad{margin:0;min-width:0}
.mk-kepala{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
.mk-kepala h2{margin:0;display:flex;align-items:center;gap:8px}
.mk-kepala h2 i{font-style:normal;font-size:1.1rem}
.mk-jadual{width:100%;border-collapse:collapse;font-size:.88rem}
.mk-jadual th{text-align:left;font-weight:500;color:var(--kelabu);width:42%;padding:7px 10px 7px 0;vertical-align:top;border-bottom:1px dashed var(--garis,#E3E5EF)}
.mk-jadual td{font-weight:700;color:var(--malam);padding:7px 0;border-bottom:1px dashed var(--garis,#E3E5EF);word-break:break-word}
.mk-jadual tr:last-child th,.mk-jadual tr:last-child td{border-bottom:0}
.mk-jadual td.mk-kosong{color:#b9bdd3;font-weight:500;font-style:italic}
.mk-am{list-style:none;margin:0;padding:0;counter-reset:mk}
.mk-am li{display:flex;gap:10px;align-items:baseline;padding:9px 0;border-bottom:1px dashed var(--garis,#E3E5EF);font-weight:700;font-size:.88rem;text-transform:uppercase;letter-spacing:.01em}
.mk-am li:last-child{border-bottom:0}
.mk-am li b{flex:none;min-width:30px;color:var(--ungu,#6D4AFF);font-style:italic}
.mk-am a{color:#2f5bd3;text-decoration:underline;text-underline-offset:3px}
.mk-am span{color:var(--malam)}
.mk-am-ed{display:grid;grid-template-columns:28px minmax(0,1.3fr) minmax(0,1fr) auto;gap:6px;align-items:center;margin-bottom:6px}
.mk-am-ed input{margin:0}
.mk-am-ed b{color:var(--kelabu);font-size:.8rem;text-align:right}
.mk-am-ed .btn{margin:0;padding:6px 10px}
.mk-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}
.mk-form .penuh{grid-column:1/-1}
@media (max-width:900px){.mk-grid,.mk-form{grid-template-columns:minmax(0,1fr)}.mk-am-ed{grid-template-columns:24px minmax(0,1fr) auto}.mk-am-ed input[data-k=pautan]{grid-column:2/3}}`;
  document.head.append(gaya);

  const AGAMA = ["Islam", "Buddha", "Kristian", "Hindu", "Sikh", "Lain-lain"];
  const LAZIM = ["KEMENTERIAN PENDIDIKAN MALAYSIA", "BAHAGIAN PEMBANGUNAN KURIKULUM", "FALSAFAH PENDIDIKAN KEBANGSAAN",
    "STANDARD GURU MALAYSIA", "SURAT PEKELILING IKHTISAS BIL. 3/1999", "SURAT SIARAN"].map((tajuk) => ({ tajuk, pautan: "" }));
  const kpPapar = (k) => (k ? `${k.slice(0, 6)}-${k.slice(6, 8)}-${k.slice(8)}` : "");
  const tarikhPanjang = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric" }) : "");
  const pautanSah = (u) => /^https?:\/\/\S+$/i.test(String(u || "").trim());
  const ralatGagal = (e) => { if (e) throw new Error(/no_kp/.test(e.message) ? "No. Kad Pengenalan mesti 12 digit tanpa sengkang" : e.message); };

  function dialog(html) {
    let d = $("#dMaklumat");
    if (!d) { d = document.createElement("dialog"); d.id = "dMaklumat"; d.className = "dialog"; document.body.append(d); }
    d.innerHTML = html; $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    if (!d.open) d.showModal(); return d;
  }

  /* ---------- Kad Maklumat Guru ---------- */
  function kadGuru(m) {
    const p = S.profil, sek = S.sekolah;
    const baris = [
      ["Nama Guru", p.nama],
      ["Sekolah", sek?.nama || p.tetapan?.nama_sekolah],
      ["Guru Kelas", m.guru_kelas],
      ["Jantina", m.jantina],
      ["Agama", m.agama],
      ["No. Kad Pengenalan", m.no_kp ? `${m.no_kp.slice(0, 6)}-${m.no_kp.slice(6, 8)}-••••` : ""],
      ["ID DELIMa", p.email],
      ["Tarikh Mula di Sekolah Sekarang", tarikhPanjang(m.tarikh_mula)],
      ["Opsyen", m.opsyen],
    ];
    const lengkap = baris.filter(([, v]) => v).length;
    return `<div class="kad"><div class="mk-kepala"><h2><i>👤</i> Maklumat Guru</h2>
        <button class="btn kecil ${lengkap < baris.length ? "" : "garis"}" id="bMkGuru">${lengkap < baris.length ? "Lengkapkan" : "Kemas kini"}</button></div>
      <table class="mk-jadual">${baris.map(([k, v]) => `<tr><th>${k}</th><td class="${v ? "" : "mk-kosong"}">${v ? esc(k === "ID DELIMa" ? v : String(v).toUpperCase()) : "belum diisi"}</td></tr>`).join("")}</table></div>`;
  }

  function bukaGuru(m, ulang) {
    const kelas = (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).filter((d) => d.kelas?.length);
    const pilihKelas = kelas.length
      ? `<select name="guru_kelas"><option value="">— Bukan guru kelas —</option>${kelas.map((d) => `<optgroup label="${esc(d.label)}">${d.kelas.map((k) => `<option ${k === m.guru_kelas ? "selected" : ""}>${esc(k)}</option>`).join("")}</optgroup>`).join("")}
         ${m.guru_kelas && !kelas.some((d) => d.kelas.includes(m.guru_kelas)) ? `<option selected>${esc(m.guru_kelas)}</option>` : ""}</select>`
      : `<input name="guru_kelas" value="${esc(m.guru_kelas)}" placeholder="cth. 2 Bestari (kosongkan jika tiada)">`;
    const d = dialog(`<div class="baris ruang"><h2>Maklumat Guru</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil">Maklumat ini dipaparkan pada halaman utama sebagai rekod persediaan mengajar. No. Kad Pengenalan hanya boleh dilihat oleh anda, admin sistem dan penyemak anda.</p>
      <form id="fMkGuru" class="mk-form">
        <div class="penuh"><label>Nama Guru</label><input name="nama" value="${esc(S.profil.nama)}" required></div>
        <div><label>Guru Kelas</label>${pilihKelas}</div>
        <div><label>Jantina</label><select name="jantina"><option value="">— Pilih —</option>${["Lelaki", "Perempuan"].map((x) => `<option ${x === m.jantina ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><label>Agama</label><select name="agama"><option value="">— Pilih —</option>${AGAMA.map((x) => `<option ${x === m.agama ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><label>No. Kad Pengenalan</label><input name="no_kp" inputmode="numeric" maxlength="14" value="${esc(kpPapar(m.no_kp))}" placeholder="890329-13-6649"></div>
        <div><label>ID DELIMa</label><input value="${esc(S.profil.email || "")}" disabled></div>
        <div><label>Tarikh Mula di Sekolah Sekarang</label><input name="tarikh_mula" type="date" value="${esc(m.tarikh_mula || "")}"></div>
        <div class="penuh"><label>Opsyen</label><input name="opsyen" value="${esc(m.opsyen)}" placeholder="cth. MT/PJPK"></div>
        <div class="penuh baris" style="justify-content:flex-end;margin-top:6px"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn" id="bSimpanMkGuru">Simpan</button></div>
      </form>`);
    $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    $("#fMkGuru", d).onsubmit = (e) => {
      e.preventDefault();
      cuba(async () => {
        const f = e.target, kp = f.no_kp.value.replace(/\D/g, "");
        if (kp && kp.length !== 12) throw new Error("No. Kad Pengenalan mesti 12 digit");
        const nama = f.nama.value.trim();
        if (!nama) throw new Error("Isi nama guru");
        if (nama !== S.profil.nama) S.profil = semak(await sb.from("profil").update({ nama }).eq("id", S.user.id).select().single());
        const { error } = await sb.from("maklumat_guru").upsert({
          user_id: S.user.id, guru_kelas: f.guru_kelas.value.trim() || null, jantina: f.jantina.value || null, agama: f.agama.value || null,
          no_kp: kp || null, tarikh_mula: f.tarikh_mula.value || null, opsyen: f.opsyen.value.trim() || null,
        });
        ralatGagal(error);
        d.close(); toast("Maklumat guru disimpan"); ulang();
      }, $("#bSimpanMkGuru", d));
    };
  }

  /* ---------- Kad Maklumat Am ---------- */
  function kadAm() {
    const senarai = Array.isArray(S.sekolah?.maklumat_am) ? S.sekolah.maklumat_am : [];
    const admin = S.profil.peranan === "admin_sekolah";
    return `<div class="kad"><div class="mk-kepala"><h2><i>📚</i> Maklumat Am</h2>${admin ? `<button class="btn kecil garis" id="bMkAm">Urus</button>` : ""}</div>
      ${senarai.length ? `<ol class="mk-am">${senarai.map((x, i) => `<li><b>${i + 1}.</b>${pautanSah(x.pautan)
          ? `<a href="${esc(x.pautan)}" target="_blank" rel="noopener">${esc(x.tajuk)}</a>` : `<span>${esc(x.tajuk)}</span>`}</li>`).join("")}</ol>`
        : `<div class="ut-kosong">${S.sekolah ? (admin ? "Belum ada maklumat am. Tekan <b>Urus</b> untuk menambah dokumen rujukan sekolah (cth. FPK, Standard Guru Malaysia, surat pekeliling)." : "Admin sekolah belum menambah maklumat am.") : "Sertai sekolah untuk melihat maklumat am sekolah."}</div>`}</div>`;
  }

  function bukaAm(ulang) {
    let senarai = (Array.isArray(S.sekolah?.maklumat_am) ? S.sekolah.maklumat_am : []).map((x) => ({ ...x }));
    const d = dialog(`<div class="baris ruang"><h2>Urus Maklumat Am</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil">Senarai ini dipaparkan kepada semua guru di halaman utama. Pautan (pilihan) boleh ke laman web, Google Drive atau PDF.</p>
      <div id="mkAmSenarai"></div>
      <p class="baris"><button class="btn garis kecil" id="mkTambah">+ Tambah</button><button class="btn garis kecil" id="mkLazim">Guna senarai lazim</button></p>
      <div class="baris" style="justify-content:flex-end"><button class="btn garis" data-tutup>Batal</button><button class="btn" id="mkSimpan">Simpan</button></div>`);
    const kotak = $("#mkAmSenarai", d);
    const lukis = () => {
      kotak.innerHTML = senarai.map((x, i) => `<div class="mk-am-ed" data-i="${i}"><b>${i + 1}.</b>
          <input data-k="tajuk" value="${esc(x.tajuk)}" placeholder="Tajuk (cth. STANDARD GURU MALAYSIA)">
          <input data-k="pautan" value="${esc(x.pautan || "")}" placeholder="https://… (pilihan)">
          <span class="baris" style="gap:4px;flex-wrap:nowrap"><button class="btn kecil garis" data-naik title="Naik">↑</button><button class="btn kecil merah" data-buang title="Buang">✕</button></span></div>`).join("")
        || `<p class="kecil">Tiada item.</p>`;
      $$(".mk-am-ed", kotak).forEach((r) => {
        const i = +r.dataset.i;
        $$("input", r).forEach((inp) => (inp.oninput = () => (senarai[i][inp.dataset.k] = inp.value)));
        $("[data-buang]", r).onclick = () => { senarai.splice(i, 1); lukis(); };
        $("[data-naik]", r).onclick = () => { if (i) { [senarai[i - 1], senarai[i]] = [senarai[i], senarai[i - 1]]; lukis(); } };
      });
    };
    lukis();
    $("#mkTambah", d).onclick = () => { senarai.push({ tajuk: "", pautan: "" }); lukis(); $$("input[data-k=tajuk]", kotak).pop()?.focus(); };
    $("#mkLazim", d).onclick = () => {
      const ada = new Set(senarai.map((x) => x.tajuk.trim().toUpperCase()));
      LAZIM.forEach((x) => { if (!ada.has(x.tajuk)) senarai.push({ ...x }); }); lukis();
    };
    $("#mkSimpan", d).onclick = (e) => cuba(async () => {
      const data = senarai.map((x) => ({ tajuk: x.tajuk.trim(), pautan: x.pautan.trim() })).filter((x) => x.tajuk);
      const salah = data.find((x) => x.pautan && !pautanSah(x.pautan));
      if (salah) throw new Error(`Pautan untuk "${salah.tajuk}" mesti bermula dengan https://`);
      S.sekolah = semak(await sb.from("sekolah").update({ maklumat_am: data }).eq("id", S.sekolah.id).select().single());
      d.close(); toast("Maklumat am disimpan"); ulang();
    }, e.target);
  }

  /* ---------- Sisip ke halaman Utama ---------- */
  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const [r, { data: m }] = await Promise.all([
      asalUtama(...a),
      sb.from("maklumat_guru").select("*").eq("user_id", S.user.id).maybeSingle(),
    ]);
    const lepas = $(".ut-semak") || $(".ut-hero");
    if (!lepas) return r;
    const ulang = () => LALUAN.utama(...a);
    lepas.insertAdjacentHTML("afterend", `<div class="mk-grid">${kadGuru(m || {})}${kadAm()}</div>`);
    $("#bMkGuru").onclick = () => bukaGuru(m || {}, ulang);
    const bAm = $("#bMkAm"); if (bAm) bAm.onclick = () => bukaAm(ulang);
    return r;
  };
})();
