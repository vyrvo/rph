/* ---------- Superadmin: bayaran manual (QR Pay / Shopee) & tetapan kaedah pembayaran ----------
   Dipasang pada LALUAN.bayaran tanpa mengubah superadmin.js. */
(function () {
  const asal = LALUAN.bayaran; if (!asal) return;
  LALUAN.bayaran = async function () {
    await asal.apply(this, arguments);
    try { await tambah(); } catch (e) { console.error(e); }
  };

  async function tambah() {
    // Lengkapkan baris jadual: kaedah, resit, No. Pesanan, tolak
    const p = param(), tapis = p.f || "semua";
    const semua = semak(await sb.rpc("admin_bayaran"));
    const senarai = semua.filter((b) => tapis === "semua" || b.status === tapis);
    const baris = [...document.querySelectorAll(".jadual-data tbody tr")];
    const th = document.querySelectorAll(".jadual-data thead th")[4]; if (th) th.textContent = "Kaedah / rujukan";
    senarai.forEach((b, i) => {
      const tr = baris[i]; if (!tr || tr.children.length < 7) return;
      if (b.telefon) tr.children[1].insertAdjacentHTML("beforeend", `<br><span class="kecil">${esc(b.telefon)}</span>`);
      if (b.kaedah === "qr") tr.children[4].innerHTML = `<b>QR Pay</b><br><button class="btn garis kecil" data-resit="${esc(b.resit_path)}">Lihat resit</button>`;
      else if (b.kaedah === "shopee") tr.children[4].innerHTML = `<b>Shopee</b><br>#${esc(b.order_no)}`;
      else tr.children[4].insertAdjacentHTML("afterbegin", "FPX · ");
      if (b.catatan) tr.children[4].insertAdjacentHTML("beforeend", `<br><span class="kecil">${esc(b.catatan)}</span>`);
      if (b.kaedah !== "toyyibpay" && b.status === "gagal") { const l = tr.children[5].querySelector(".lencana"); if (l) l.textContent = "ditolak"; }
      if (b.kaedah !== "toyyibpay" && b.kaedah !== "stripe" && b.status === "menunggu") tr.children[6].insertAdjacentHTML("beforeend", ` <button class="btn kecil merah" data-tolak="${b.id}">Tolak</button>`);
      if (b.kaedah === "stripe") tr.children[4].innerHTML = `<b>Stripe</b>${b.refno ? "<br>" + esc(b.refno) : ""}`;
    });
    // Butang "Sahkan bayaran" hanya untuk bayaran yang masih menunggu, dan bukan Stripe (Stripe mengesahkan sendiri).
    // Bil FPX/Stripe yang ditinggalkan atau bayaran yang ditolak tidak boleh disahkan, supaya tiada langganan percuma.
    const ikutId = new Map(semua.map((b) => [String(b.id), b]));
    $$("[data-sah]").forEach((x) => {
      const b = ikutId.get(x.dataset.sah);
      if (!b || b.status !== "menunggu" || b.kaedah === "stripe") x.remove();
      else if (b.kaedah === "toyyibpay") x.textContent = "Sahkan FPX (wang diterima)";
    });
    $$("[data-resit]").forEach((x) => (x.onclick = () => cuba(async () => {
      const { data, error } = await sb.storage.from("resit").createSignedUrl(x.dataset.resit, 600);
      if (error) throw error; window.open(data.signedUrl, "_blank", "noopener");
    }, x)));
    $$("[data-tolak]").forEach((x) => (x.onclick = () => cuba(async () => {
      const sebab = prompt("Sebab tolak (dipapar kepada pengguna):", "Bayaran tidak dijumpai"); if (sebab === null) return;
      semak(await sb.rpc("admin_tolak_bayaran", { p_bayaran: x.dataset.tolak, p_sebab: sebab.trim() || "Ditolak" }));
      toast("Bayaran ditolak"); LALUAN.bayaran();
    }, x)));

    // Kad tetapan kaedah pembayaran
    const tb = semak(await sb.from("tetapan_bayaran").select("*").eq("id", 1).single());
    app().insertAdjacentHTML("beforeend", `<div class="kad"><h2>Kaedah pembayaran</h2>
      <p class="kecil">Dipaparkan di halaman Akaun dan Sekolah → Lesen. FPX dipaparkan kelabu ("Akan datang") selagi tidak dihidupkan. Sebut harga LPO diurus di panel superadmin MasjidTV (sama untuk kedua-dua produk).</p>
      <div class="baris" style="flex-wrap:wrap;gap:16px;margin:8px 0 12px">
        <label class="baris" style="gap:6px"><input type="checkbox" id="tbFpx" style="width:auto"> FPX (ToyyibPay)</label>
        <label class="baris" style="gap:6px"><input type="checkbox" id="tbQr" style="width:auto"> QR Pay</label>
        <label class="baris" style="gap:6px"><input type="checkbox" id="tbShopee" style="width:auto"> Shopee (langganan individu)</label>
        <label class="baris" style="gap:6px"><input type="checkbox" id="tbLpo" style="width:auto"> LPO (daerah Miri)</label></div>
      <label for="tbUrl">Pautan produk Shopee (langganan individu)</label><input id="tbUrl" type="url" placeholder="https://shopee.com.my/...">
      <div class="grid g3"><div><label for="tbBank">Bank</label><input id="tbBank" maxlength="60"></div><div><label for="tbAcc">No. akaun</label><input id="tbAcc" maxlength="30"></div><div><label for="tbNama">Nama akaun</label><input id="tbNama" maxlength="80"></div></div>
      <div class="baris" style="gap:12px;align-items:center"><div><label for="tbQrFail">Gambar QR DuitNow</label><input id="tbQrFail" type="file" accept="image/png,image/jpeg,image/webp"></div>
        <img id="tbQrLihat" alt="QR semasa" style="width:90px;height:90px;object-fit:contain;border:1px solid var(--garis);border-radius:8px" hidden></div>
      <p><button class="btn" id="bSimpanKaedah">Simpan kaedah pembayaran</button></p></div>`);
    $("#tbFpx").checked = tb.fpx_on; $("#tbQr").checked = tb.qr_on; $("#tbShopee").checked = tb.shopee_on; $("#tbLpo").checked = tb.lpo_on;
    $("#tbUrl").value = tb.shopee_url || ""; $("#tbBank").value = tb.bank_name || ""; $("#tbAcc").value = tb.bank_acc || ""; $("#tbNama").value = tb.bank_holder || "";
    if (tb.qr_url) { $("#tbQrLihat").src = tb.qr_url; $("#tbQrLihat").hidden = false; }
    $("#bSimpanKaedah").onclick = (e) => cuba(async () => {
      const url = $("#tbUrl").value.trim();
      if (url && !/^https:\/\/\S+$/.test(url)) throw new Error("Pautan mesti bermula dengan https://");
      const patch = { fpx_on: $("#tbFpx").checked, qr_on: $("#tbQr").checked, shopee_on: $("#tbShopee").checked, lpo_on: $("#tbLpo").checked,
        shopee_url: url || null, bank_name: $("#tbBank").value.trim() || null, bank_acc: $("#tbAcc").value.trim() || null, bank_holder: $("#tbNama").value.trim() || null,
        updated_at: new Date().toISOString() };
      const f = $("#tbQrFail").files[0];
      if (f) {
        if (f.size > 3 * 1024 * 1024) throw new Error("Gambar QR terlalu besar (maksimum 3 MB)");
        const path = `bayar/qr-${Date.now()}.${f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg"}`;
        const up = await sb.storage.from("logo").upload(path, f, { contentType: f.type }); if (up.error) throw up.error;
        patch.qr_url = sb.storage.from("logo").getPublicUrl(path).data.publicUrl;
      }
      semak(await sb.from("tetapan_bayaran").update(patch).eq("id", 1));
      toast("Kaedah pembayaran disimpan"); LALUAN.bayaran();
    }, e.target);
  }
})();
