/* Vyrvo RPH — PDF RPH dijana dalam pelayar (sama seperti cetakan)
 * - Apabila guru menghantar RPH (status "dihantar"), PDF dijana daripada paparan cetak dan disimpan di storan "rph-pdf/<id>.pdf".
 * - Apabila penyemak mengesahkan, PDF dijana semula supaya ada tanda "DISAHKAN" dan ulasan.
 * - Halaman semakan memaparkan PDF itu. Jika belum ada, ia dijana di situ.
 * - drive-arkib menyalin PDF ini ke Google Drive sekolah.
 * Dimuatkan selepas templat.js & gred.js.
 */
"use strict";
(() => {
  const BALDI = "rph-pdf";
  const LIB = [
    // html2canvas-pro: sokong color-mix()/oklch yang digunakan dalam gaya templat (html2canvas asal gagal)
    "https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.11/dist/html2canvas-pro.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  ];
  let sedia = null;
  const muat = () => sedia || (sedia = Promise.all(LIB.map((src) => new Promise((ok, gagal) => {
    const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { sedia = null; gagal(new Error("Gagal muat pustaka PDF")); };
    document.head.append(s);
  }))));

  // HTML halaman cetak bagi satu RPH, guna fungsi cetak() templat sekolah (tanpa membuka dialog cetak)
  function htmlUntuk(r, guru) {
    const asal = S.profil, cetakAsal = window.print;
    S.profil = { ...asal, ...guru };
    window.print = () => {};
    try { cetak([r]); } finally { S.profil = asal; }
    const html = document.getElementById("cetak").innerHTML;
    setTimeout(() => { window.print = cetakAsal; }, 500);
    return html;
  }

  const guruCache = new Map();
  async function guruUntuk(uid) {
    if (uid === S.user?.id) return S.profil;
    if (!guruCache.has(uid)) {
      const { data } = await sb.from("profil").select("nama,jawatan,tetapan").eq("id", uid).maybeSingle();
      guruCache.set(uid, data || {});
    }
    return guruCache.get(uid);
  }

  async function janaBlob(r) {
    await muat();
    await window.KARAKTER?.sedia([r]); // RPH karakter: sertakan laporan & gambar
    const html = htmlUntuk(r, await guruUntuk(r.user_id));
    const bekas = document.createElement("div");
    // Lebar kandungan A4 (210mm − margin 12mm × 2 = 186mm ≈ 703px)
    bekas.style.cssText = "position:fixed;left:-10000px;top:0;width:703px;background:#fff;font-size:10.5pt;color:#000";
    bekas.innerHTML = html;
    document.body.append(bekas);
    try {
      await document.fonts?.ready;
      await Promise.all([...bekas.querySelectorAll("img")].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))));
      const hal = bekas.querySelector(".halaman") || bekas;
      const kanvas = await html2canvas(hal, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
      const M = 12, L = 210 - M * 2, T = 297 - M * 2;
      let w = L, h = (kanvas.height * L) / kanvas.width;
      if (h > T) { w = (w * T) / h; h = T; } // muatkan dalam satu muka surat
      pdf.addImage(kanvas.toDataURL("image/jpeg", 0.92), "JPEG", M + (L - w) / 2, M, w, h);
      return pdf.output("blob");
    } finally { bekas.remove(); }
  }

  async function janaSimpan(r) {
    const blob = await janaBlob(r);
    const { error } = await sb.storage.from(BALDI).upload(`${r.id}.pdf`, blob, { upsert: true, contentType: "application/pdf" });
    if (error) throw error;
  }

  // Baris gilir: jana satu demi satu di latar belakang
  let gilir = Promise.resolve();
  function janaLatar(ids, mesej) {
    if (!ids.length) return;
    gilir = gilir.then(async () => {
      const { data, error } = await sb.from("rph").select("*").in("id", ids);
      if (error) throw error;
      let siap = 0;
      for (const r of data) {
        try { await janaSimpan(r); siap++; } catch (e) { console.error("PDF RPH:", r.id, e); }
      }
      if (siap && mesej) toast(`${mesej} (${siap})`);
    }).catch((e) => console.error("PDF RPH:", e));
  }
  window.PDF_RPH = { janaSimpan, janaLatar };

  // Cetakan subjek English/DLP: terjemah label baris aktiviti ("Aktiviti (Inkuiri 5E)" -> "ACTIVITY (Inquiry 5E)")
  const cetakTemplat = cetak;
  cetak = function (...a) {
    const hasil = cetakTemplat.apply(this, a);
    document.querySelectorAll("#cetak .halaman").forEach((h) => {
      const th = [...h.querySelectorAll("th")];
      if (!th.some((x) => /LEARNING OBJECTIVE/i.test(x.textContent))) return;
      th.forEach((x) => {
        const t = x.textContent.trim();
        if (/^Aktiviti\b/i.test(t)) x.textContent = t.replace(/^Aktiviti/i, "ACTIVITY").replace(/Inkuiri/g, "Inquiry");
        else if (/^Kriteria Kejayaan$/i.test(t)) x.textContent = "SUCCESS CRITERIA";
      });
    });
    return hasil;
  };

  // Pintas kemas kini status RPH: dihantar / disahkan → jana PDF selepas berjaya
  const fromAsal = sb.from.bind(sb);
  sb.from = (jadual) => {
    const b = fromAsal(jadual);
    if (jadual !== "rph") return b;
    const updAsal = b.update.bind(b);
    b.update = (nilai, ...lain) => {
      const q = updAsal(nilai, ...lain);
      const st = nilai?.status;
      if (st !== "dihantar" && st !== "disahkan") return q;
      const thenAsal = q.then.bind(q);
      q.then = (ok, gagal) => thenAsal((res) => {
        if (!res?.error) {
          const id = q.url?.searchParams?.get("id") || "";
          const ids = id.startsWith("eq.") ? [id.slice(3)] : id.startsWith("in.(") ? id.slice(4, -1).split(",").map((x) => x.replace(/"/g, "")) : [];
          janaLatar(ids, st === "dihantar" ? "PDF RPH disediakan" : "PDF RPH dikemas kini");
        }
        return res;
      }).then(ok, gagal);
      return q;
    };
    return b;
  };

  // Halaman semakan: papar PDF
  const gaya = document.createElement("style");
  gaya.textContent = `.pdf-rph{margin-bottom:14px}.pdf-rph iframe{width:100%;height:80vh;border:1px solid var(--garis,#E3E5EF);border-radius:12px;background:#fff}
.pdf-rph .baris{margin-bottom:8px}.pdf-rph-teks{display:none}.pdf-rph-teks.buka{display:block}`;
  document.head.append(gaya);

  async function urlPdf(id) {
    const { data } = await sb.storage.from(BALDI).createSignedUrl(`${id}.pdf`, 3600);
    return data?.signedUrl || null;
  }

  const semakAsal = LALUAN.semak;
  LALUAN.semak = async (...a) => {
    const hasil = await semakAsal(...a);
    const id = param().id;
    const kadIsi = app().querySelector(".kad");
    if (!id || !kadIsi) return hasil;
    const kotak = document.createElement("div");
    kotak.className = "kad pdf-rph";
    kotak.innerHTML = `<p class="kecil">Memuatkan PDF RPH…</p>`;
    kadIsi.before(kotak);
    try {
      let url = await urlPdf(id);
      if (!url) {
        kotak.innerHTML = `<p class="kecil">Menyediakan PDF RPH…</p>`;
        const { data: r } = await sb.from("rph").select("*").eq("id", id).single();
        await janaSimpan(r);
        url = await urlPdf(id);
      }
      if (!url) throw new Error("PDF tiada");
      if (param().id !== id) return hasil;
      kotak.innerHTML = `<div class="baris ruang"><b>📄 PDF RPH</b><span class="baris">
        <a class="btn kecil" href="${url}" target="_blank" rel="noopener">Buka PDF</a>
        <button class="btn kecil garis" id="bTeksRph">Papar teks</button></span></div>
        <iframe src="${url}#view=FitH" title="PDF RPH"></iframe>`;
      kadIsi.classList.add("pdf-rph-teks");
      kotak.querySelector("#bTeksRph").onclick = () => kadIsi.classList.toggle("buka");
    } catch (e) {
      console.error("PDF RPH:", e);
      kotak.innerHTML = `<p class="kecil">PDF tidak dapat disediakan: ${esc(e?.message || String(e))}</p>`;
    }
    return hasil;
  };
})();
