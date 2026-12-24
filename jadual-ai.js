/* Vyrvo RPH — Import jadual waktu dengan AI (gambar / PDF → jadual dalam sistem)
 * Dimuatkan selepas app.js. Membalut LALUAN.jadual dan menambah kad import di atas borang manual.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.ai-import{border:1.5px dashed var(--ungu2,#9F8CFF);background:linear-gradient(135deg,rgba(109,74,255,.05),rgba(46,211,162,.05))}
.ai-jadual input,.ai-jadual select{margin:0;padding:6px 8px;font-size:.9rem;min-width:90px}
.ai-jadual select[data-k=sid]{min-width:230px}
.ai-jadual td{vertical-align:middle;padding:6px}
.ai-jadual select.belum-padan{background:#FFF6DA;border-color:#FFD166}`;
  document.head.append(gaya);

  async function sediaFail(fail) {
    const b64 = (blob) => new Promise((ok, gagal) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(",")[1]); fr.onerror = gagal; fr.readAsDataURL(blob); });
    if (fail.type === "application/pdf") {
      if (fail.size > 9.5e6) throw new Error("PDF terlalu besar (had 9.5MB)");
      return { jenis: "application/pdf", data: await b64(fail) };
    }
    if (!fail.type.startsWith("image/")) throw new Error("Guna gambar (JPG/PNG) atau PDF");
    let bmp;
    try { bmp = await createImageBitmap(fail); } catch { throw new Error("Gambar tidak dapat dibaca. Cuba tangkap layar atau simpan sebagai JPG/PNG."); }
    const skala = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * skala); c.height = Math.round(bmp.height * skala);
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88));
    return { jenis: "image/jpeg", data: await b64(blob) };
  }

  function pratonton(hasil, hs) {
    const slot = (hasil.slot || []).filter((x) => x && x.kelas);
    const kotak = $("#aiPratonton");
    if (!slot.length) { kotak.innerHTML = `<div class="amaran" style="margin-top:12px">AI tidak menjumpai slot mengajar dalam fail ini.${hasil.catatan ? " " + esc(hasil.catatan) : ""} Cuba gambar yang lebih jelas atau isi nama guru.</div>`; return; }
    const sahId = (id) => (S.subjek.some((x) => x.id === id) ? id : "");
    const pilihHari = (v) => `<select data-k="hari">${hs.map((h) => `<option value="${h}" ${h === +v ? "selected" : ""}>${HARI[h]}</option>`).join("")}</select>`;
    slot.sort((a, b) => a.hari - b.hari || String(a.mula).localeCompare(String(b.mula)));
    kotak.innerHTML = `${hasil.catatan ? `<div class="amaran" style="margin-top:12px">${esc(hasil.catatan)}</div>` : ""}
      <h3 style="margin:14px 0 6px">Semak ${slot.length} slot yang dibaca AI</h3>
      <p class="kecil">Betulkan jika perlu. Nyahtanda slot yang tidak mahu disimpan. Subjek bertanda kuning belum dipadankan dengan DSKP.</p>
      <div style="overflow:auto"><table class="jadual-data ai-jadual"><thead><tr><th></th><th>Hari</th><th>Mula</th><th>Tamat</th><th>Kelas</th><th>Subjek (dibaca)</th><th>Subjek DSKP</th></tr></thead><tbody>
      ${slot.map((x) => { const id = sahId(x.subjek_id); return `<tr data-ai>
        <td><input type="checkbox" data-k="ambil" checked style="width:auto;min-width:0"></td>
        <td>${pilihHari(x.hari)}</td>
        <td><input type="time" data-k="mula" value="${esc(String(x.mula || "").slice(0, 5))}"></td>
        <td><input type="time" data-k="tamat" value="${esc(String(x.tamat || "").slice(0, 5))}"></td>
        <td><input data-k="kelas" value="${esc(x.kelas)}"></td>
        <td><input data-k="subjek" value="${esc(x.subjek)}"></td>
        <td><select data-k="sid" class="${id ? "" : "belum-padan"}">${pilihSubjek(id)}</select></td></tr>`; }).join("")}
      </tbody></table></div>
      <div class="baris" style="margin-top:12px">
        <label class="baris" style="color:var(--teks);margin:0"><input type="checkbox" id="aiGanti" style="width:auto" ${S.jadual.length ? "" : "disabled"}> Padam jadual sedia ada (${S.jadual.length} waktu) dahulu</label>
        <span style="flex:1"></span>
        <button class="btn garis" id="bAiBatal">Batal</button><button class="btn hijau" id="bAiSimpan">Simpan ke jadual</button></div>`;
    $$("[data-k=sid]", kotak).forEach((sel) => (sel.onchange = () => sel.classList.toggle("belum-padan", !sel.value)));
    $("#bAiBatal").onclick = () => (kotak.innerHTML = "");
    $("#bAiSimpan").onclick = (e) => cuba(async () => {
      const baris = $$("tr[data-ai]", kotak).filter((tr) => $("[data-k=ambil]", tr).checked).map((tr) => {
        const v = (k) => $(`[data-k=${k}]`, tr).value.trim(), sid = v("sid") || null;
        const sub = S.subjek.find((x) => x.id === sid);
        return { hari: +v("hari"), masa_mula: v("mula"), masa_tamat: v("tamat"), kelas: v("kelas"), subjek_id: sid, subjek_nama: sub?.nama || v("subjek") || "Lain-lain" };
      });
      if (!baris.length) throw new Error("Tiada slot dipilih");
      if (baris.some((b) => !b.masa_mula || !b.masa_tamat || !b.kelas)) throw new Error("Lengkapkan masa dan kelas bagi setiap slot yang dipilih");
      if ($("#aiGanti")?.checked) {
        if (!confirm(`Padam ${S.jadual.length} waktu sedia ada dan ganti dengan ${baris.length} slot baharu?`)) return;
        semak(await sb.from("jadual").delete().eq("user_id", S.user.id));
      }
      semak(await sb.from("jadual").insert(baris));
      S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula"));
      toast(`${baris.length} waktu ditambah ke jadual`); LALUAN.jadual();
    }, e.target);
    kotak.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function suntik() {
    const sasaran = $$("#app .kad").find((k) => /Tambah waktu mengajar/.test(k.querySelector("h2")?.textContent || ""));
    if (!sasaran || $("#aiFail")) return;
    const hs = hariSekolah();
    sasaran.insertAdjacentHTML("beforebegin", `<div class="kad ai-import">
      <h2>✨ Import jadual dengan AI</h2>
      <p class="kecil">Muat naik gambar atau PDF jadual waktu anda. AI akan baca dan tukar kepada jadual dalam sistem. Anda boleh semak dan betulkan sebelum simpan.</p>
      <div class="grid g3">
        <div><label>Fail jadual (gambar / PDF)</label><input id="aiFail" type="file" accept="image/*,application/pdf"></div>
        <div><label>Nama / kod guru (pilihan)</label><input id="aiGuru" placeholder="Jika jadual induk: cth. Pn. Aisyah / G12"></div>
        <div><label>&nbsp;</label><button class="btn ai penuh" id="bAiJadual" style="margin:0">✨ Baca jadual</button></div>
      </div>
      <div id="aiPratonton"></div></div>`);
    $("#bAiJadual").onclick = (e) => cuba(async () => {
      const fail = $("#aiFail").files[0]; if (!fail) throw new Error("Pilih fail gambar atau PDF jadual dahulu");
      const b = e.currentTarget || $("#bAiJadual"); b.textContent = "⏳ AI sedang membaca…";
      try {
        const muatan = await sediaFail(fail);
        const { data, error } = await sb.functions.invoke("ai-jana", { body: { mod: "jadual", fail: muatan, nama_guru: $("#aiGuru").value.trim(),
          hari_sekolah: hs.map((h) => `${HARI[h]} (${h})`).join(", "),
          senarai_subjek: S.subjek.map((x) => `${x.id}|${x.nama}|${x.tahap}`).join("\n") } });
        if (error) { let m = error.message; try { m = (await error.context.json()).ralat || m; } catch { /* */ } throw new Error(m); }
        if (data?.ralat) throw new Error(data.ralat);
        if (S.status) S.status.ai_bulan_ini = (S.status.ai_bulan_ini || 0) + 1;
        pratonton(data.hasil || {}, hs);
        toast(`AI siap · baki ${data.baki} bulan ini`);
      } finally { b.textContent = "✨ Baca jadual"; }
    }, $("#bAiJadual"));
  }

  const asal = LALUAN.jadual;
  // Kad "Import jadual dengan AI" disembunyikan (25 Dis 2026). Untuk papar semula, panggil suntik() selepas asal(...a).
  LALUAN.jadual = async (...a) => { await asal(...a); void suntik; };
})();
