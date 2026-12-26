/* Vyrvo RPH — Rupa & gaya RPH (tema, fon, bentuk jadual, header boleh diubah suai dengan gambar)
 * Disimpan dalam sekolah.templat_rph.gaya. Digunakan oleh templat.js (binaHalaman, pratonton, cetakan).
 * Dimuatkan SEBELUM templat.js.
 */
"use strict";
window.GAYA_RPH = (() => {
  const TEMA = {
    klasik: ["Klasik (hitam-putih)", "#000000", "#eeeeee"],
    vyrvo: ["Vyrvo", "#4b33c9", "#ece8ff"],
    hijau: ["Hijau Islamik", "#0f7b4f", "#e2f4ec"],
    biru: ["Biru KPM", "#1b4f9c", "#e4ecf8"],
    marun: ["Merah marun", "#8b1e3f", "#f6e4ea"],
    pastel: ["Pastel", "#6f86c9", "#eef1fb"],
  };
  const FON = { arial: ["Arial", "Arial,Helvetica,sans-serif"], calibri: ["Calibri / Carlito", "Calibri,Carlito,Arial,sans-serif", "Carlito:wght@400;700"],
    times: ["Times New Roman", "'Times New Roman',Tinos,serif", "Tinos:wght@400;700"], poppins: ["Poppins", "Poppins,Arial,sans-serif", "Poppins:wght@400;600;700"],
    sora: ["Sora", "Sora,Arial,sans-serif", "Sora:wght@400;600;700"] };
  const FON_A = { naskh: ["Noto Naskh Arabic", "'Noto Naskh Arabic','Traditional Arabic',serif", "Noto+Naskh+Arabic:wght@400;600"],
    amiri: ["Amiri", "Amiri,'Traditional Arabic',serif", "Amiri:wght@400;700"], scheherazade: ["Scheherazade New", "'Scheherazade New','Traditional Arabic',serif", "Scheherazade+New:wght@400;700"] };
  const SAIZ = { s: ["Kecil", "8pt"], m: ["Sederhana", "9pt"], l: ["Besar", "10.5pt"] };
  const LALAI = { tema: "klasik", warna: "#4b33c9", fon: "arial", fon_arab: "naskh", saiz: "m", jadual: "grid", kepala_jadual: "lembut", garis: "nipis", label: "kiri", jarak: "biasa",
    header: { susun: "lalai", img1: "", img2: "", banner: "", nama: true, baris2: "", tajuk: true, moto: "", latar: "putih", latar_warna: "#111633", garis_bawah: "nipis", saiz: "kecil", banner_tinggi: "90", banner_pos: "50" } };
  const gabung = (g) => ({ ...LALAI, ...(g || {}), header: { ...LALAI.header, ...(g?.header || {}) } });

  /* ---------- Fon (dimuat bila perlu) ---------- */
  const dimuat = new Set();
  function muatFon(id) {
    const f = FON[id] || FON_A[id]; if (!f?.[2] || dimuat.has(id)) return; dimuat.add(id);
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${f[2]}&display=swap`; document.head.append(l);
  }

  const css = document.createElement("style");
  css.textContent = `
.rph-cetak.gx{font-family:var(--rf);font-size:var(--rs);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rph-cetak.gx th,.rph-cetak.gx td{font-size:var(--rs);padding:var(--rp)}
.rph-cetak.gx .arab,.rph-cetak.gx [dir=rtl]{font-family:var(--rfa)}
.rph-cetak.gx th{background:var(--rl);color:#111;width:26%}
.rph-cetak.gx.kj-penuh th{background:var(--rw);color:#fff}
.rph-cetak.gx.kj-tebal th{background:none;color:var(--rw);font-weight:800}
.rph-cetak.gx th,.rph-cetak.gx td{border:var(--rg) solid var(--rb)}
.rph-cetak.gx.jd-mendatar th,.rph-cetak.gx.jd-mendatar td{border:0;border-bottom:var(--rg) solid var(--rb)}
.rph-cetak.gx.jd-mendatar table{border-top:calc(var(--rg) + 1px) solid var(--rw)}
.rph-cetak.gx.jd-kad table{border-collapse:separate;border-spacing:0;border:var(--rg) solid var(--rb);border-radius:12px;overflow:hidden}
.rph-cetak.gx.jd-kad th,.rph-cetak.gx.jd-kad td{border:0;border-bottom:1px solid color-mix(in srgb,var(--rb) 35%,#fff)}
.rph-cetak.gx.jd-kad tr:last-child>*{border-bottom:0}
.rph-cetak.gx.jd-minimal th,.rph-cetak.gx.jd-minimal td{border:0}
.rph-cetak.gx.jd-minimal tr:nth-child(even)>td{background:color-mix(in srgb,var(--rl) 60%,#fff)}
.rph-cetak.gx.lb-atas table,.rph-cetak.gx.lb-atas tbody,.rph-cetak.gx.lb-atas tr,.rph-cetak.gx.lb-atas th,.rph-cetak.gx.lb-atas td{display:block;width:auto!important}
.rph-cetak.gx.lb-atas th{padding-bottom:2px}
.rph-cetak.gx .kepala.gh{display:block;border-bottom:0;padding:10px 12px;margin-bottom:10px;text-align:center;border-radius:4px}
.rph-cetak.gx .gh-a{display:flex;align-items:center;gap:12px}
.rph-cetak.gx .gh-a>.gh-teks{flex:1}
.rph-cetak.gx .gh img.gh-logo{height:var(--gl);width:auto;max-width:30%;object-fit:contain}
.rph-cetak.gx .gh img.gh-banner{display:block;width:100%;height:var(--bt,90px);object-fit:cover;object-position:50% var(--bp,50%);margin:0 auto;border-radius:4px}
.rph-cetak.gx .gh img.gh-banner.asli{height:auto;object-fit:contain}
.rph-cetak.gx .gh-teks div{line-height:1.3}
.rph-cetak.gx .gh-nama{font-weight:700;font-size:calc(var(--gt) * .95)}
.rph-cetak.gx .gh-tajuk{font-weight:800;font-size:var(--gt);margin:2px 0;letter-spacing:.02em}
.rph-cetak.gx .gh-kecil{font-size:calc(var(--rs) * .95)}
.rph-cetak.gx .gh-moto{font-style:italic;font-size:calc(var(--rs) * .95)}
.rph-cetak.gx .gh.gb-nipis{border-bottom:2px solid var(--rw)}
.rph-cetak.gx .gh.gb-berganda{border-bottom:5px double var(--rw)}
.gy-pilih{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}
.gy-pilih label{margin:0;font-size:.8rem;color:var(--kelabu)}
.gy-pilih select,.gy-pilih input{margin:2px 0 0}
.gy-tema{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.gy-tema button{display:flex;align-items:center;gap:6px;border:1.5px solid var(--garis,#E3E5EF);background:#fff;border-radius:99px;padding:4px 10px;font:inherit;font-size:.8rem;cursor:pointer}
.gy-tema button.aktif{border-color:var(--ungu,#6d4aff);box-shadow:0 0 0 2px color-mix(in srgb,var(--ungu,#6d4aff) 20%,transparent)}
.gy-tema i{width:14px;height:14px;border-radius:50%;display:inline-block}
.gy-susun{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:4px 0 8px}
.gy-susun button{border:1.5px solid var(--garis,#E3E5EF);background:#fff;border-radius:10px;padding:6px 2px;font:inherit;font-size:.72rem;cursor:pointer;line-height:1.2}
.gy-susun button.aktif{border-color:var(--ungu,#6d4aff);background:#f4f1ff}
.gy-susun svg{display:block;margin:0 auto 3px}
.gy-gambar{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:.82rem}
.gy-gambar img{height:38px;max-width:120px;object-fit:contain;border:1px dashed var(--garis,#E3E5EF);border-radius:6px;background:repeating-conic-gradient(#f1f1f5 0 25%,#fff 0 50%) 0/10px 10px}
.gy-gambar .kosong{height:38px;width:60px;border:1px dashed var(--garis,#E3E5EF);border-radius:6px;display:grid;place-items:center;color:var(--kelabu);font-size:.7rem}
.gy-gambar input[type=file]{display:none}`;
  document.head.append(css);

  /* ---------- Terap pada halaman ---------- */
  const terang = (hex) => { const h = (hex || "#000").replace("#", ""); const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
    return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 160; };
  function warna(g) {
    if (g.tema === "sendiri") return [g.warna, `color-mix(in srgb,${g.warna} 14%,#fff)`];
    const t = TEMA[g.tema] || TEMA.klasik; return [t[1], t[2]];
  }
  function atribut(gSumber) {
    const g = gabung(gSumber); muatFon(g.fon); muatFon(g.fon_arab);
    const [w, l] = warna(g), klasik = g.tema === "klasik";
    const kelas = ` gx jd-${g.jadual} kj-${g.kepala_jadual} lb-${g.label}`;
    const pad = { padat: "2px 5px", biasa: "4px 6px", lapang: "7px 9px" }[g.jarak] || "4px 6px";
    const gaya = `--rw:${w};--rl:${l};--rb:${klasik ? "#000" : w};--rg:${g.garis === "tebal" ? "2px" : "1px"};--rf:${(FON[g.fon] || FON.arial)[1]};--rfa:${(FON_A[g.fon_arab] || FON_A.naskh)[1]};--rs:${(SAIZ[g.saiz] || SAIZ.m)[1]};--rp:${pad};--gl:${g.header.saiz === "besar" ? "74px" : "50px"};--gt:${g.header.saiz === "besar" ? "13pt" : "11pt"}`;
    return { kelas, gaya };
  }
  // Pulangkan HTML header tersuai, atau null untuk header lalai templat.js
  function header(gSumber, sek, guru, tajuk) {
    const g = gabung(gSumber), h = g.header; if (h.susun === "lalai") return null;
    const [w] = warna(g);
    const bg = h.latar === "tema" ? w : h.latar === "sendiri" ? h.latar_warna : "#fff", fg = h.latar === "putih" || terang(bg) ? "#111" : "#fff";
    const teks = `<div class="gh-teks">${h.nama ? `<div class="gh-nama">${esc(sek?.nama || guru?.tetapan?.nama_sekolah || "")}</div>` : ""}${h.baris2 ? `<div class="gh-kecil">${esc(h.baris2)}</div>` : ""}${h.tajuk ? `<div class="gh-tajuk">${esc(tajuk)}</div>` : ""}${h.moto ? `<div class="gh-moto">${esc(h.moto)}</div>` : ""}</div>`;
    const img = (s) => (s ? `<img class="gh-logo" src="${s}" alt="">` : "");
    let isi = "";
    if (h.susun === "A") isi = `<div class="gh-a">${img(h.img1) || (h.img2 ? '<span style="width:var(--gl)"></span>' : "")}${teks}${img(h.img2) || (h.img1 ? '<span style="width:var(--gl)"></span>' : "")}</div>`;
    else if (h.susun === "B") isi = `${h.img1 ? `<div>${img(h.img1)}</div>` : ""}${teks}`;
    else if (h.susun === "C") isi = `${h.banner ? `<img class="gh-banner${h.banner_tinggi === "asli" ? " asli" : ""}" src="${h.banner}" alt="" style="--bt:${+h.banner_tinggi || 90}px;--bp:${+h.banner_pos}%">` : ""}${h.tajuk ? `<div class="gh-teks" style="margin-top:6px"><div class="gh-tajuk">${esc(tajuk)}</div></div>` : ""}`;
    else isi = teks;
    return `<div class="kepala gh gb-${h.garis_bawah}" style="background:${bg};color:${fg}${h.susun === "C" && h.latar === "putih" ? ";padding:0 0 8px" : ""}">${isi}</div>`;
  }

  /* ---------- Editor (tab Templat RPH) ---------- */
  const SUSUN = {
    lalai: ["Asal", '<rect x="2" y="5" width="6" height="6" rx="1"/><path d="M10 6h12M10 10h8"/>'],
    A: ["Logo kiri & kanan", '<rect x="1" y="5" width="5" height="6" rx="1"/><rect x="18" y="5" width="5" height="6" rx="1"/><path d="M8 6h8M9 10h6"/>'],
    B: ["Logo tengah", '<rect x="9" y="1" width="6" height="6" rx="1"/><path d="M5 10h14M8 13h8"/>'],
    C: ["Banner penuh", '<rect x="1" y="3" width="22" height="9" rx="1.5"/><path d="M8 14h8"/>'],
    D: ["Teks sahaja", '<path d="M4 5h16M6 9h12M8 13h8"/>'],
  };
  const pilihan = (obj, v) => Object.entries(obj).map(([k, x]) => `<option value="${k}" ${k === v ? "selected" : ""}>${Array.isArray(x) ? x[0] : x}</option>`).join("");
  let G = gabung();
  function ui(gSumber) {
    G = gabung(gSumber); const h = G.header;
    const slotGambar = (k, label) => `<div class="gy-gambar" data-slot="${k}">${h[k] ? `<img src="${h[k]}" alt="">` : '<span class="kosong">Tiada</span>'}
      <span style="flex:1">${label}</span><label class="btn kecil garis" style="margin:0">Pilih<input type="file" accept="image/*" data-up="${k}"></label>${h[k] ? `<button type="button" class="btn kecil garis" data-buang="${k}">Buang</button>` : ""}</div>`;
    // Setiap bahagian ditanda data-rp: dipaparkan ikut tab dalam Templat RPH (Umum, Jadual, Header)
    return `<div data-rp="umum"><div class="tp-kumpulan"><h3>Tema warna</h3>
      <div class="gy-tema">${Object.entries(TEMA).map(([k, t]) => `<button type="button" data-tema="${k}" class="${G.tema === k ? "aktif" : ""}"><i style="background:${t[1]}"></i>${t[0]}</button>`).join("")}
        <button type="button" data-tema="sendiri" class="${G.tema === "sendiri" ? "aktif" : ""}"><input type="color" id="gyWarna" value="${G.warna}" aria-label="Warna sendiri" style="width:18px;height:18px;padding:0;border:0;margin:0;background:none">Warna sendiri</button></div></div>
      <div class="tp-kumpulan"><h3>Tulisan</h3><div class="gy-pilih">
        <label>Fon teks<select id="gyFon">${pilihan(FON, G.fon)}</select></label>
        <label>Fon Arab / Jawi<select id="gyFonA">${pilihan(FON_A, G.fon_arab)}</select></label>
        <label>Saiz fon<select id="gySaiz">${pilihan(SAIZ, G.saiz)}</select></label>
      </div></div></div>
      <div data-rp="jadual"><div class="tp-kumpulan"><h3>Bentuk</h3><div class="gy-pilih">
        <label>Bentuk jadual<select id="gyJadual">${pilihan({ grid: "Grid penuh", mendatar: "Garis mendatar", kad: "Kad bulat", minimal: "Minimal (selang-seli)" }, G.jadual)}</select></label>
        <label>Kepala jadual<select id="gyKj">${pilihan({ penuh: "Warna penuh", lembut: "Warna lembut", tebal: "Tebal tanpa warna" }, G.kepala_jadual)}</select></label></div></div>
        <div class="tp-kumpulan"><h3>Garisan & jarak</h3><div class="gy-pilih">
        <label>Tebal garisan<select id="gyGaris">${pilihan({ nipis: "Nipis", tebal: "Tebal" }, G.garis)}</select></label>
        <label>Jarak baris<select id="gyJarak">${pilihan({ padat: "Padat", biasa: "Biasa", lapang: "Lapang" }, G.jarak)}</select></label>
        <label>Susunan label<select id="gyLabel">${pilihan({ kiri: "Label di kiri", atas: "Label di atas" }, G.label)}</select></label>
      </div></div></div>
      <div data-rp="header" id="gyHeader"><div class="tp-kumpulan"><h3>Susun atur header</h3>
      <div class="gy-susun">${Object.entries(SUSUN).map(([k, s]) => `<button type="button" data-susun="${k}" class="${h.susun === k ? "aktif" : ""}"><svg viewBox="0 0 24 16" width="38" height="25" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">${s[1]}</svg>${s[0]}</button>`).join("")}</div>
      ${h.susun === "lalai" ? `<p class="kecil" style="margin:0">Header asal guna logo & nama sekolah. Pilih susun atur lain untuk header tersuai.</p>` : `
      ${h.susun === "A" ? slotGambar("img1", "Logo kiri (cth. logo sekolah)") + slotGambar("img2", "Logo kanan (cth. logo KPM)") : ""}
      ${h.susun === "B" ? slotGambar("img1", "Logo tengah") : ""}
      ${h.susun === "C" ? slotGambar("banner", "Banner penuh (saiz cadangan 1600×190 px)") + `<div class="gy-pilih">
        <label>Tinggi banner<select id="ghBT">${pilihan({ 90: "Rendah (90 px) · disyorkan", 110: "Sederhana rendah (110 px)", 130: "Sederhana (130 px)", 160: "Tinggi (160 px)", asli: "Ikut gambar asal" }, String(h.banner_tinggi))}</select></label>
        <label>Bahagian dipapar<select id="ghBP">${pilihan({ 0: "Atas", 25: "Atas-tengah", 50: "Tengah", 75: "Bawah-tengah", 100: "Bawah" }, String(h.banner_pos))}</select></label></div>
      <p class="kecil" style="margin:4px 0 6px">Gambar dipotong atas/bawah secara automatik supaya sesuai. Pilih bahagian yang mahu dikekalkan.</p>` : ""}
      ${h.susun !== "C" ? `<label class="tp-suis"><span>Nama sekolah (automatik)</span><input type="checkbox" id="ghNama" ${h.nama ? "checked" : ""}></label>
      <label style="font-size:.8rem;color:var(--kelabu);margin-top:6px;display:block">Baris 2 (alamat / kod sekolah)<input id="ghB2" value="${esc(h.baris2)}" placeholder="cth. Jalan Bulan Sabit, 98000 Miri · YBA1234"></label>` : ""}
      <label class="tp-suis"><span>Tajuk dokumen</span><input type="checkbox" id="ghTajuk" ${h.tajuk ? "checked" : ""}></label>
      ${h.susun !== "C" ? `<label style="font-size:.8rem;color:var(--kelabu);display:block">Moto / visi (pilihan)<input id="ghMoto" value="${esc(h.moto)}" placeholder="cth. Ilmu, Iman, Amal"></label>` : ""}
      <div class="gy-pilih" style="margin-top:6px">
        <label>Warna latar<select id="ghLatar">${pilihan({ putih: "Putih", tema: "Ikut tema", sendiri: "Warna sendiri" }, h.latar)}</select></label>
        <label>Warna sendiri<input type="color" id="ghLatarW" value="${h.latar_warna}" style="height:34px;padding:2px"></label>
        <label>Garisan bawah<select id="ghGaris">${pilihan({ tiada: "Tiada", nipis: "Nipis", berganda: "Berganda (rasmi)" }, h.garis_bawah)}</select></label>
        <label>Saiz header<select id="ghSaiz">${pilihan({ kecil: "Kecil", besar: "Besar" }, h.saiz)}</select></label>
      </div>`}</div></div>`;
  }
  function baca() {
    const v = (id, lalai) => { const e = document.getElementById(id); return e ? (e.type === "checkbox" ? e.checked : e.value) : lalai; };
    const h = G.header;
    G = { ...G, fon: v("gyFon", G.fon), fon_arab: v("gyFonA", G.fon_arab), saiz: v("gySaiz", G.saiz), jarak: v("gyJarak", G.jarak), jadual: v("gyJadual", G.jadual),
      kepala_jadual: v("gyKj", G.kepala_jadual), garis: v("gyGaris", G.garis), label: v("gyLabel", G.label), warna: v("gyWarna", G.warna),
      header: { ...h, nama: v("ghNama", h.nama), baris2: v("ghB2", h.baris2), tajuk: v("ghTajuk", h.tajuk), moto: v("ghMoto", h.moto), latar: v("ghLatar", h.latar),
        latar_warna: v("ghLatarW", h.latar_warna), garis_bawah: v("ghGaris", h.garis_bawah), saiz: v("ghSaiz", h.saiz), banner_tinggi: v("ghBT", h.banner_tinggi), banner_pos: v("ghBP", h.banner_pos) } };
    return G;
  }
  // Kecilkan gambar dalam pelayar → data URL (PNG kekal lut sinar untuk logo, JPEG untuk banner)
  function kecilkan(fail, banner) {
    return new Promise((ok, gagal) => {
      const im = new Image(), u = URL.createObjectURL(fail);
      im.onload = () => {
        const maxW = banner ? 1600 : 400, maxH = banner ? 1100 : 240, k = Math.min(1, maxW / im.width, maxH / im.height);
        const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        const x = c.getContext("2d"); if (banner) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        let d = c.toDataURL(banner ? "image/jpeg" : "image/png", 0.85);
        if (!banner && d.length > 160000) d = c.toDataURL("image/webp", 0.9);
        d.length > 700000 ? gagal(new Error("Gambar terlalu besar selepas dikecilkan")) : ok(d);
      };
      im.onerror = () => gagal(new Error("Fail bukan gambar yang sah"));
      im.src = u;
    });
  }
  // Ikat acara editor. lukis(): kemas kini pratonton. lukisSemula(): bina semula panel (bila susun atur header berubah)
  function ikat(akar, lukis, lukisSemula) {
    akar.querySelectorAll("select, input:not([type=file])").forEach((e) => (e.oninput = e.onchange = () => {
      if (e.id === "gyWarna") { G.tema = "sendiri"; akar.querySelectorAll("[data-tema]").forEach((b) => b.classList.toggle("aktif", b.dataset.tema === "sendiri")); }
      baca(); lukis(); }));
    akar.querySelectorAll("[data-tema]").forEach((b) => (b.onclick = (e) => { if (e.target.id === "gyWarna") return; baca(); G.tema = b.dataset.tema;
      akar.querySelectorAll("[data-tema]").forEach((x) => x.classList.toggle("aktif", x === b)); lukis(); }));
    akar.querySelectorAll("[data-susun]").forEach((b) => (b.onclick = () => { baca(); G.header.susun = b.dataset.susun; lukisSemula(); }));
    akar.querySelectorAll("[data-buang]").forEach((b) => (b.onclick = () => { baca(); G.header[b.dataset.buang] = ""; lukisSemula(); }));
    akar.querySelectorAll("[data-up]").forEach((i) => (i.onchange = async () => {
      const f = i.files[0]; if (!f) return;
      try { baca(); G.header[i.dataset.up] = await kecilkan(f, i.dataset.up === "banner"); lukisSemula(); }
      catch (e) { toast(e.message, true); }
    }));
  }
  return { atribut, header, ui, baca, ikat, gabung, semasa: () => G };
})();
