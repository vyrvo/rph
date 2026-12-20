/* ---------- Kaedah pembayaran: FPX · QR Pay · Shopee · LPO ----------
   kaedahBayar(el, { jenis: "individu" | "sekolah", kuota: () => n })
   FPX guna bayar() sedia ada (ToyyibPay); QR & Shopee disemak superadmin; LPO ke vyrvo.my/sebutharga. */
(function () {
  const css = document.createElement("style");
  css.textContent = `
.kb-tab{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 4px}
.kb-tab button{border:2px solid var(--garis);background:#fff;border-radius:12px;padding:10px 4px;font:700 .85rem Sora,sans-serif;cursor:pointer;color:var(--malam);line-height:1.2}
.kb-tab button small{display:block;font-weight:600;font-size:.68rem;color:var(--kelabu);margin-top:2px}
.kb-tab button[aria-selected="true"]{border-color:var(--ungu);background:#F1EEFD;color:var(--ungu)}
.kb-tab button:disabled{opacity:.45;cursor:not-allowed;background:#F4F4F7}
.kb-tab button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.kb-pane{border:1px solid var(--garis);border-radius:14px;padding:14px;margin-top:10px}
.kb-pane p{margin:0 0 10px}
.kb-qr{display:grid;grid-template-columns:170px 1fr;gap:14px;align-items:start}
.kb-qr img{width:170px;height:170px;object-fit:contain;border:1px solid var(--garis);border-radius:12px;background:#fff}
.kb-bank{background:#F4F2FD;border-radius:12px;padding:12px;font-size:.88rem;line-height:1.7}
.kb-amt{font-size:.8rem;color:var(--kelabu)}.kb-amt b{display:block;font-size:1.6rem;color:var(--malam)}
.kb-sp{display:inline-flex;background:#EE4D2D;color:#fff;border-radius:10px;padding:10px 16px;font-weight:700;text-decoration:none}
@media (max-width:640px){.kb-tab{grid-template-columns:1fr 1fr}.kb-qr{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  let tet = null;
  async function tetapan() {
    if (tet) return tet;
    const { data } = await sb.from("tetapan_bayaran").select("*").eq("id", 1).maybeSingle();
    return (tet = data || {});
  }

  window.kaedahBayar = async function (el, o) {
    if (!el) return;
    const t = await tetapan();
    const sekolah = o.jenis === "sekolah";
    const jumlah = () => (sekolah ? Math.max(10, +o.kuota() || 0) * 2000 : 2500);
    const on = { fpx: !!t.fpx_on, qr: t.qr_on !== false, shopee: t.shopee_on !== false && !!t.shopee_url && !sekolah, lpo: t.lpo_on !== false };
    el.innerHTML = `
      <div class="kb-tab" role="tablist" aria-label="Kaedah pembayaran">
        <button type="button" role="tab" data-m="fpx" ${on.fpx ? "" : "disabled"}>FPX<small>${on.fpx ? "Kad / perbankan" : "Akan datang"}</small></button>
        ${on.qr ? `<button type="button" role="tab" data-m="qr">QR Pay<small>DuitNow / bank</small></button>` : ""}
        ${on.shopee ? `<button type="button" role="tab" data-m="shopee">Shopee<small>No. Pesanan</small></button>` : ""}
        ${on.lpo ? `<button type="button" role="tab" data-m="lpo">LPO<small>Daerah Miri</small></button>` : ""}
      </div>
      <div class="kb-pane" data-p="fpx"><p class="kecil">Bayar dengan FPX atau kad. Langganan aktif sebaik bayaran berjaya.</p>
        <button class="btn hijau" type="button" data-fpx>Bayar sekarang</button></div>
      <div class="kb-pane" data-p="qr" hidden>
        <div class="kb-qr" id="kbQr"${t.qr_url ? "" : ' style="grid-template-columns:1fr"'}>
          ${t.qr_url ? `<div><img src="${esc(t.qr_url)}" alt="Kod QR DuitNow untuk bayaran Vyrvo RPH"><p class="kecil" style="margin-top:6px">Imbas dengan aplikasi bank atau e-dompet.</p></div>` : ""}
          <div><div class="kb-amt">Jumlah perlu dibayar<b data-amt></b></div>
            <div class="kb-bank" style="margin-top:8px">${t.bank_acc ? `<span class="kecil">Atau pindahan bank (manual)</span><br>Bank: <b>${esc(t.bank_name || "")}</b><br>No. akaun: <b>${esc(t.bank_acc)}</b><br>Nama akaun: <b>${esc(t.bank_holder || "")}</b>` : `<span class="kecil">Maklumat bank akan dipaparkan di sini.</span>`}</div></div>
        </div>
        <p style="margin-top:12px"><b>Muat naik resit bayaran</b><br><span class="kecil">Tangkapan skrin atau PDF. Langganan aktif selepas bayaran disemak, biasanya dalam masa 24 jam.</span></p>
        <div class="grid g2"><div><label for="kbFail">Resit (maksimum 5 MB)</label><input id="kbFail" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></div>
          <div><label for="kbTelQ">No. telefon</label><input id="kbTelQ" type="tel" inputmode="tel" maxlength="20" value="${esc(S.profil?.telefon || "")}"></div></div>
        <p><button class="btn" type="button" data-qr>Hantar resit</button></p></div>
      <div class="kb-pane" data-p="shopee" hidden>
        <p><b>1. Beli di Shopee</b><br><span class="kecil">Satu pembelian untuk langganan setahun seorang guru.</span></p>
        <p><a class="kb-sp" href="${esc(t.shopee_url || "#")}" target="_blank" rel="noopener">Beli di Shopee</a></p>
        <p><b>2. Hantar No. Pesanan</b><br><span class="kecil">Shopee: Saya → Pembelian Saya → pesanan → No. Pesanan.</span></p>
        <div class="grid g2"><div><label for="kbOrder">No. Pesanan Shopee</label><input id="kbOrder" maxlength="30" autocomplete="off" placeholder="cth: 241212ABCD1234"></div>
          <div><label for="kbTelS">No. telefon</label><input id="kbTelS" type="tel" inputmode="tel" maxlength="20" value="${esc(S.profil?.telefon || "")}"></div></div>
        <p><button class="btn" type="button" data-sp>Hantar No. Pesanan</button></p></div>
      <div class="kb-pane" data-p="lpo" hidden>
        <p>Untuk sekolah di <b>daerah Miri</b> sahaja. Isi borang sebut harga dan cetak sebut harga di bawah nama SZ Solutions untuk proses LPO sekolah. Lesen diaktifkan selepas LPO diterima.</p>
        <a class="btn" href="https://vyrvo.my/sebutharga?produk=rph${S.sekolah ? "&nama=" + encodeURIComponent(S.sekolah.nama) : ""}" target="_blank" rel="noopener">Mohon sebut harga</a></div>`;
    const amt = () => { const v = "RM" + (jumlah() / 100).toFixed(2); el.querySelectorAll("[data-amt]").forEach((x) => (x.textContent = v)); };
    amt(); if (o.onKuota) o.onKuota(amt);
    const pilih = (m) => {
      el.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.m === m)));
      el.querySelectorAll("[data-p]").forEach((p) => (p.hidden = p.dataset.p !== m));
    };
    pilih(["qr", "shopee", "lpo", "fpx"].find((m) => on[m]) || "fpx");
    el.querySelector(".kb-tab").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b && !b.disabled) pilih(b.dataset.m); };
    el.querySelector("[data-fpx]").onclick = (e) => cuba(async () => {
      const tel = $("#tel");
      if (tel && tel.value && tel.value !== S.profil.telefon) { semak(await sb.from("profil").update({ telefon: tel.value }).eq("id", S.profil.id)); S.profil.telefon = tel.value; }
      await bayar(o.jenis, sekolah ? +o.kuota() : 1, e.target);
    }, e.target);
    const hantar = (args, btn) => cuba(async () => {
      semak(await sb.rpc("hantar_bayaran_manual", { p_jenis: o.jenis, p_kuota: sekolah ? +o.kuota() : 1, ...args }));
      toast("Dihantar. Langganan akan diaktifkan selepas disemak."); laluan();
    }, btn);
    const q = el.querySelector("[data-qr]");
    if (q) q.onclick = (e) => cuba(async () => {
      const f = $("#kbFail").files[0];
      if (!f) throw new Error("Pilih fail resit dahulu");
      if (f.size > 5 * 1024 * 1024) throw new Error("Fail terlalu besar (maksimum 5 MB)");
      const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }[f.type];
      if (!ext) throw new Error("Jenis fail tidak disokong (JPG, PNG, WEBP atau PDF)");
      // Semak dahulu sebelum muat naik, supaya resit tidak tertinggal jika penghantaran ditolak
      const tel = $("#kbTelQ").value.trim();
      if (tel.replace(/\D/g, "").length < 9) throw new Error("Isi nombor telefon yang sah");
      const { data: tunggu } = await sb.from("bayaran").select("id").in("kaedah", ["qr", "shopee"]).eq("status", "menunggu")
        .eq("jenis", o.jenis).eq(sekolah ? "sekolah_id" : "user_id", sekolah ? S.profil.sekolah_id : S.user.id).limit(1);
      if (tunggu?.length) throw new Error("Bayaran anda sebelum ini masih disemak");
      const path = `${S.user.id}/${Date.now()}.${ext}`;
      const up = await sb.storage.from("resit").upload(path, f, { contentType: f.type });
      if (up.error) throw up.error;
      const { error } = await sb.rpc("hantar_bayaran_manual", { p_jenis: o.jenis, p_kuota: sekolah ? +o.kuota() : 1, p_kaedah: "qr", p_resit: path, p_telefon: tel });
      if (error) { await sb.storage.from("resit").remove([path]).catch(() => {}); throw error; }
      toast("Dihantar. Langganan akan diaktifkan selepas disemak."); laluan();
    }, e.target);
    const s = el.querySelector("[data-sp]");
    if (s) s.onclick = (e) => hantar({ p_kaedah: "shopee", p_order: $("#kbOrder").value, p_telefon: $("#kbTelS").value.trim() }, e.target);
  };
})();

/* Pasang pada halaman Akaun & Sekolah → Lesen (tanpa mengubah app.js / sekolah.js) */
(function () {
  const pasang = (nama, fn) => {
    const asal = LALUAN[nama]; if (!asal) return;
    LALUAN[nama] = async function () { await asal.apply(this, arguments); try { await fn(); } catch (e) { console.error(e); } };
  };
  const LABEL = { qr: "QR Pay", shopee: "Shopee", toyyibpay: "FPX" };
  pasang("akaun", async () => {
    const b = $("#bLanggan");
    if (b) { const box = document.createElement("div"); b.closest("p").replaceWith(box); await kaedahBayar(box, { jenis: "individu", kuota: () => 1 }); }
    const tel = $("#tel");
    if (tel) tel.onchange = () => cuba(async () => { semak(await sb.from("profil").update({ telefon: tel.value }).eq("id", S.profil.id)); S.profil.telefon = tel.value; });
    // sejarah bayaran: tunjuk kaedah, status semakan & sebab ditolak
    const h = [...document.querySelectorAll(".kad h2")].find((x) => x.textContent.trim() === "Sejarah bayaran");
    const li = h ? [...h.parentElement.querySelectorAll(".senarai li")] : [];
    if (!li.length) return;
    const { data } = await sb.from("bayaran").select("kaedah,status,catatan").eq("user_id", S.user.id).order("created_at", { ascending: false }).limit(10);
    (data || []).forEach((r, i) => {
      const el = li[i]; if (!el || !el.children[0]) return;
      el.children[0].insertAdjacentHTML("beforeend", ` · ${LABEL[r.kaedah] || ""}${r.catatan ? `<br><span class="kecil">${esc(r.catatan)}</span>` : ""}`);
      const st = el.querySelector(".lencana");
      if (st && r.kaedah !== "toyyibpay") st.textContent = r.status === "menunggu" ? "disemak" : r.status === "gagal" ? "ditolak" : r.status;
    });
  });
  pasang("sekolah", async () => {
    const b = $("#bLesen"), k = $("#kuota");
    if (!b || !k) return;
    const box = document.createElement("div"); b.closest("p").replaceWith(box);
    const ikut = [], asal = k.oninput;
    k.oninput = (e) => { if (asal) asal(e); ikut.forEach((f) => f()); };
    await kaedahBayar(box, { jenis: "sekolah", kuota: () => +k.value, onKuota: (f) => ikut.push(f) });
  });
})();
