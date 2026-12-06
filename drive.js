/* Vyrvo RPH — Arkib Google Drive (fasa 2)
 * - RPH disahkan: PDF + data disimpan automatik dalam Drive sekolah (setiap 15 minit).
 * - Selepas 14 hari, isi RPH dikosongkan dari pangkalan data; RPH boleh dibuka sebagai PDF atau dipulihkan.
 * Dimuatkan selepas app.js, sekolah.js & utama.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.dr-arkib{display:flex;gap:16px;align-items:flex-start;background:linear-gradient(135deg,rgba(46,211,162,.10),rgba(109,74,255,.08));border:1px solid rgba(46,211,162,.35);border-radius:18px;padding:18px 20px}
.dr-arkib .ik{flex:none;width:48px;height:48px;border-radius:14px;background:#fff;display:grid;place-items:center;font-size:1.5rem;box-shadow:0 1px 3px rgba(17,22,51,.08)}
.dr-arkib h2{margin:0 0 4px}
.dr-arkib .baris{margin-top:12px;flex-wrap:wrap}
.dr-pita{display:flex;align-items:center;gap:8px;font-size:.84rem;background:#d4f7ec;color:#0b6b4f;border-radius:12px;padding:8px 12px;margin:0 0 12px}
.dr-pita a{color:#0b6b4f;font-weight:700}
.dr-stat{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
.dr-stat div{background:#F5F6FA;border-radius:12px;padding:10px 12px}
.dr-stat b{display:block;font-size:1.3rem;color:var(--malam)}
.dr-stat span{font-size:.75rem;color:var(--kelabu)}`;
  document.head.append(gaya);

  const pautanPdf = (id) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;

  /* ---------- Halaman RPH ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const id = param().id;
    let meta = null;
    if (id) {
      const { data } = await sb.from("rph").select("id,tarikh,minggu,kelas,subjek_nama,tajuk,status,user_id,disemak_pada,drive_pdf_id,diarkib_pada").eq("id", id).maybeSingle();
      meta = data;
    }
    if (meta?.diarkib_pada) {
      app().innerHTML = `<p><a href="#minggu">← RPH mingguan</a></p>
        <h1>${esc(meta.kelas)} · ${esc(meta.subjek_nama)}</h1>
        <p class="kecil">${tarikhBM(meta.tarikh)}${meta.tajuk ? " · " + esc(meta.tajuk) : ""} · <span class="lencana ${meta.status}">${STATUS_LABEL[meta.status]}</span></p>
        <div class="dr-arkib"><div class="ik">🗂️</div><div>
          <h2>RPH ini disimpan dalam Google Drive sekolah</h2>
          <p class="kecil" style="margin:0">RPH yang telah disahkan lebih 14 hari diarkib ke Drive sekolah untuk menjimatkan ruang. Buka PDF untuk lihat atau cetak, atau pulihkan jika perlu mengubahnya.</p>
          <div class="baris">
            ${meta.drive_pdf_id ? `<a class="btn" href="${pautanPdf(meta.drive_pdf_id)}" target="_blank" rel="noopener">📄 Buka PDF Minggu ${esc(meta.minggu ?? "")}</a>` : ""}
            <button class="btn garis" id="bPulih">↩︎ Pulihkan RPH</button>
          </div>
          <p class="kecil" style="margin:10px 0 0">PDF boleh dibuka oleh guru berkenaan dan pemilik Drive sekolah. Penyemak lain boleh tekan Pulihkan untuk melihat isinya dalam aplikasi.</p>
        </div></div>`;
      $("#bPulih").onclick = (e) => cuba(async () => {
        const { data, error } = await sb.functions.invoke("drive-pulih", { body: { id } });
        if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
        if (data?.ralat) throw new Error(data.ralat);
        toast("RPH dipulihkan"); LALUAN.rph(...a);
      }, e.target);
      return;
    }
    const r = await asalRph(...a);
    if (meta?.drive_pdf_id) {
      const h = $("#app h1");
      if (h) h.insertAdjacentHTML("beforebegin", `<div class="dr-pita no-print">✅ RPH ini sudah disimpan dalam PDF mingguan di Google Drive sekolah · <a href="${pautanPdf(meta.drive_pdf_id)}" target="_blank" rel="noopener">Buka PDF minggu ${esc(meta.minggu ?? "")}</a></div>`);
    }
    return r;
  };

  /* ---------- Sekolah → Maklumat: status arkib ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r = await asalSekolah(...a);
    const putus = $("#bDrivePutus");
    if (!putus) return r;
    const { data: st } = await sb.rpc("drive_ringkasan");
    if (!st) return r;
    putus.closest("p").insertAdjacentHTML("beforebegin", `
      <div class="dr-stat"><div><b>${st.pdf}</b><span>PDF RPH dalam Drive</span></div>
        <div><b>${st.menunggu}</b><span>Menunggu disimpan</span></div>
        <div><b>${st.diarkib}</b><span>Diarkib (jimat ruang)</span></div></div>
      <p class="kecil">RPH yang <b>disahkan</b> dikumpulkan secara automatik (setiap 15 minit) menjadi <b>satu PDF seminggu</b> dalam folder <b>Nama guru → Tahun → Minggu N.pdf</b>. Setiap guru boleh membuka folder mereka sendiri. Selepas 14 hari, isi RPH dipindahkan sepenuhnya ke Drive.</p>
      ${st.menunggu ? `<p><button class="btn garis" id="bDriveSekarang">⬆︎ Simpan ${st.menunggu} PDF sekarang</button></p>` : ""}`);
    const b = $("#bDriveSekarang");
    if (b) b.onclick = () => cuba(async () => {
      const asal = b.textContent; b.textContent = "Menyimpan… (boleh ambil masa 1–2 minit)";
      const { data, error } = await sb.functions.invoke("drive-arkib", { body: {} }).finally(() => (b.textContent = asal));
      if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
      if (data?.ralat?.length) console.warn(data.ralat);
      toast(`${data?.pdf ?? 0} PDF disimpan ke Drive${data?.ralat?.length ? ` · ${data.ralat.length} gagal` : ""}`, !!data?.ralat?.length);
      LALUAN.sekolah(...a);
    }, b);
    return r;
  };
})();
