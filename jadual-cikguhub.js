/* Vyrvo RPH — ambil jadual waktu guru daripada CikguHub (sumbernya Vyrvo Jadual).
 * Pelayar menghantar token sesi RPH kepada fungsi jadual-guru di CikguHub; fungsi itu mengesahkannya dengan RPH dan hanya memulangkan jadual e-mel yang sama.
 * Pratonton dahulu. Slot yang sudah sama tidak disentuh, supaya RPH yang terikat dengannya kekal. Dimuat selepas jadual-borang.js dan kelas.js.
 */
"use strict";
(() => {
  const HUB = "https://lfcymxxvtjbivvhsjcdp.supabase.co/functions/v1/jadual-guru";
  // kod dalam Vyrvo Jadual → nama subjek DSKP (Matematik dan Sains ditukar kepada DLP ikut tetapan kelas)
  const PI = ["Pendidikan Islam"];
  const SUBJEK = {
    BM: ["Bahasa Melayu"], BI: ["Bahasa Inggeris"], BA: ["Bahasa Arab"], MT: ["Matematik"], MM: ["Matematik"], SN: ["Sains"],
    PI, "PI-U": PI, "PI-J": PI, "PI-Q": PI, PM: ["Pendidikan Moral"], PJ: ["Pendidikan Jasmani"], PK: ["Pendidikan Kesihatan"], PSV: ["Pendidikan Seni Visual"],
    MZ: ["Pendidikan Muzik"], MZK: ["Pendidikan Muzik"], SEJ: ["Sejarah"], SJ: ["Sejarah"], RBT: ["Reka Bentuk dan Teknologi"],
    AM: ["Alam dan Manusia: Pembelajaran Bersepadu"], PBK: ["Program Pembentukan Karakter"], TMK: [null, "Tasmik"],
  };
  const LANGKAU = /^(REHAT|PERHIMPUNAN|KEROHANIAN|PBM|PBI|PBA|PPI|PMATE|PROGRAM)/i;
  const DLP = { Matematik: "MATHEMATICS DLP", Sains: "SCIENCE DLP" };
  const css = document.createElement("style");
  css.textContent = `.jc-baris{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--garis,#E3E5EF);margin:0;color:var(--teks);font-weight:500}
.jc-baris input{width:auto;min-width:0;margin:3px 0 0}.jc-baris b{display:block}.jc-hari{margin:14px 0 2px;font-size:.9rem}`;
  document.head.append(css);

  const m5 = (t) => String(t || "").slice(0, 5);
  const ketat = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const kelasDlp = (k) => (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).some((d) => (d.dlp || []).some((x) => ketat(x) === ketat(k)));

  function padan(x) {
    const [nama, lain] = SUBJEK[x.subjek.toUpperCase()] || [null, x.subjek], tahap = "Tahun " + x.tahun;
    const cari = (n) => S.subjek.find((s) => s.tahap === tahap && s.nama === n);
    const s = nama && ((DLP[nama] && kelasDlp(x.kelas) && cari(DLP[nama])) || cari(nama));
    return { hari: x.hari, masa_mula: m5(x.mula), masa_tamat: m5(x.tamat), kelas: x.kelas, subjek_id: s?.id || null, subjek_nama: s?.nama || nama || lain || x.subjek, bilangan_murid: x.murid || null, kod: x.subjek };
  }
  const kunci = (j) => [j.hari, m5(j.masa_mula), m5(j.masa_tamat), ketat(j.kelas), j.subjek_id || ketat(j.subjek_nama)].join("|");
  const tindih = (a, b) => a.hari === b.hari && m5(a.masa_mula) < m5(b.masa_tamat) && m5(b.masa_mula) < m5(a.masa_tamat);

  async function ambil() {
    const { data } = await sb.auth.getSession(), token = data?.session?.access_token; if (!token) throw new Error("Sila log masuk semula");
    let r; try { r = await fetch(HUB, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) }); } catch { throw new Error("Tidak dapat menghubungi CikguHub. Semak sambungan internet."); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.ralat || "CikguHub tidak dapat dihubungi. Cuba sebentar lagi."); return d;
  }

  function pratonton(d) {
    const kotak = $("#jcPratonton"), dapat = [...new Map(d.slot.filter((x) => !LANGKAU.test(x.subjek)).map(padan).map((j) => [kunci(j), j])).values()];
    if (!dapat.length) { kotak.innerHTML = `<div class="amaran" style="margin-top:12px">Tiada waktu mengajar untuk anda dalam CikguHub. Minta admin sekolah menghantar jadual daripada Vyrvo Jadual.</div>`; return; }
    const ada = new Map(S.jadual.map((j) => [kunci(j), j])), baru = dapat.filter((j) => !ada.has(kunci(j))), set = new Set(dapat.map(kunci)), lama = S.jadual.filter((j) => !set.has(kunci(j)));
    const bertindih = lama.filter((j) => dapat.some((b) => tindih(j, b))).length, sama = dapat.length - baru.length;
    const baris = (L, nama, tanda) => hariSekolah().concat([0, 1, 2, 3, 4, 5, 6].filter((h) => !hariSekolah().includes(h))).map((h) => { const H = L.map((j, i) => [j, i]).filter(([j]) => j.hari === h).sort(([a], [b]) => m5(a.masa_mula).localeCompare(m5(b.masa_mula)));
      return H.length ? `<h4 class="jc-hari">${HARI[h]}</h4>` + H.map(([j, i]) => `<label class="jc-baris"><input type="checkbox" data-${nama}="${i}" ${tanda ? "checked" : ""}><span><b>${m5(j.masa_mula)}–${m5(j.masa_tamat)} · ${esc(j.kelas)}</b><span class="kecil">${esc(j.subjek_nama)}${j.kod && j.kod.startsWith("PI-") ? " (" + esc(j.kod) + ")" : ""}${j.bilangan_murid ? ` · ${j.bilangan_murid} murid` : ""}${nama === "baru" && !j.subjek_id ? " · tiada DSKP, SK dan SP perlu diisi sendiri" : ""}</span></span></label>`).join("") : ""; }).join("");
    kotak.innerHTML = `<p class="kecil" style="margin-top:12px">${esc(d.sekolah)} · Sesi ${esc(d.sesi)}${d.dikemas ? ` · Jadual dihantar ${esc(new Date(d.dikemas).toLocaleString("ms-MY", { dateStyle: "medium", timeStyle: "short" }))}` : ""}</p>
      ${sama ? `<p>${sama} waktu sudah sama dan tidak akan diubah.</p>` : ""}
      ${baru.length ? `<h3>${baru.length} waktu baharu</h3>${baris(baru, "baru", true)}` : ""}
      ${lama.length ? `<h3 style="margin-top:18px">${lama.length} waktu sedia ada tiada dalam jadual sekolah</h3><p class="kecil">${bertindih ? `${bertindih} daripadanya bertindih dengan jadual sekolah. ` : ""}Tanda waktu yang mahu dibuang. RPH yang sudah ditulis tidak dipadam.</p><button type="button" class="btn kecil garis" id="jcSemua">Tanda semua</button>${baris(lama, "lama", false)}` : ""}
      ${!baru.length && !lama.length ? `<p><b>Jadual anda sudah sama dengan CikguHub.</b></p>` : `<div class="baris" style="margin-top:14px"><button class="btn garis" id="jcBatal">Batal</button><button class="btn hijau" id="jcSimpan">Simpan ke jadual</button></div>`}`;
    if ($("#jcSemua")) $("#jcSemua").onclick = () => $$("[data-lama]", kotak).forEach((x) => (x.checked = true));
    if ($("#jcBatal")) $("#jcBatal").onclick = () => (kotak.innerHTML = "");
    if ($("#jcSimpan")) $("#jcSimpan").onclick = (e) => cuba(async () => {
      const t = $$("[data-baru]", kotak).filter((x) => x.checked).map((x) => { const { kod, ...j } = baru[+x.dataset.baru]; return j; }), b = $$("[data-lama]", kotak).filter((x) => x.checked).map((x) => lama[+x.dataset.lama].id);
      if (!t.length && !b.length) throw new Error("Tiada waktu dipilih");
      if (b.length && !confirm(`Buang ${b.length} waktu sedia ada daripada jadual?`)) return;
      try {
        if (t.length) semak(await sb.from("jadual").insert(t)); // tambah dahulu: jika gagal, jadual lama masih ada
        if (b.length) semak(await sb.from("jadual").delete().in("id", b));
      } catch (x) { // mungkin sebahagian sudah disimpan: baca semula supaya Simpan kali kedua tidak menggandakan waktu
        S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula")); await LALUAN.jadual(); throw x;
      }
      S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula"));
      toast([t.length && `${t.length} waktu ditambah`, b.length && `${b.length} waktu dibuang`].filter(Boolean).join(", ")); LALUAN.jadual();
    }, e.currentTarget);
  }

  function kad() {
    if (!S.sekolah || $("#jcAmbil")) return; const s = $$("#app .kad").find((k) => /waktu mengajar/.test(k.querySelector("h2")?.textContent || "")); if (!s) return;
    s.insertAdjacentHTML("beforebegin", `<div class="kad"><h2>Ambil jadual dari CikguHub</h2>
      <p class="kecil">Jadual anda yang disusun oleh sekolah, lengkap dengan kelas, subjek dan masa. Semak dahulu sebelum disimpan.</p>
      <button class="btn" id="jcAmbil">Ambil jadual saya</button><div id="jcPratonton" aria-live="polite"></div></div>`);
    $("#jcAmbil").onclick = (e) => { const b = e.currentTarget; cuba(async () => { const t = b.textContent; b.textContent = "Mengambil…"; try { pratonton(await ambil()); } finally { b.textContent = t; } }, b); };
  }
  const asal = LALUAN.jadual;
  LALUAN.jadual = async (...a) => { await asal(...a); kad(); };
})();
