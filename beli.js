/* Vyrvo RPH — beli terus dari sales page (vyrvo.my/rph).
 * Pautan: https://rph.vyrvo.my/?beli=individu  atau  ?beli=sekolah&kuota=30
 * Niat beli disimpan dalam localStorage (kekal selepas log masuk Google), kemudian selepas log masuk
 * pembeli ditanya sekali dan terus dibawa ke Stripe Checkout melalui bayar() (stripe-bayar.js).
 * Lesen sekolah: pembeli mesti admin sekolah; jika belum ada sekolah, daftar sekolah dahulu.
 */
"use strict";
(() => {
  const KUNCI = "vyrvo-beli";
  const HARGA = { individu: 39, sekolah: 5 }, MIN = 10;
  const baca = () => { try { const n = JSON.parse(localStorage.getItem(KUNCI) || "null"); return n && Date.now() - n.t < 864e5 ? n : null; } catch { return null; } };
  const simpan = (n) => { try { n ? localStorage.setItem(KUNCI, JSON.stringify(n)) : localStorage.removeItem(KUNCI); } catch { /* */ } };

  // 1. Tangkap ?beli= daripada URL
  const q = new URLSearchParams(location.search);
  if (q.has("beli")) {
    const jenis = q.get("beli") === "sekolah" ? "sekolah" : "individu";
    const kuota = jenis === "sekolah" ? Math.max(MIN, Math.min(2000, parseInt(q.get("kuota"), 10) || MIN)) : 1;
    simpan({ jenis, kuota, t: Date.now() });
    history.replaceState(null, "", location.pathname + location.hash);
  }
  const jumlah = (n) => n.jenis === "sekolah" ? n.kuota * HARGA.sekolah : HARGA.individu;
  const label = (n) => n.jenis === "sekolah" ? `Lesen sekolah ${n.kuota} guru, 1 tahun` : "Langganan guru individu, 1 tahun";

  const css = document.createElement("style");
  css.textContent = `
.beli-jalur{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;color:#1e2433;border-radius:16px;padding:12px 16px;margin:0 0 16px;box-shadow:0 10px 30px -16px rgba(0,0,0,.5);font-size:.9rem}
.beli-jalur b{color:var(--ungu)}
.beli-lapik{position:fixed;inset:0;z-index:90;background:rgba(20,22,45,.55);display:grid;place-items:center;padding:16px}
.beli-kotak{background:var(--kad,#fff);color:var(--teks);border-radius:22px;max-width:420px;width:100%;padding:26px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5)}
.beli-kotak h2{margin:0 0 4px}
.beli-rm{font-size:2.4rem;font-weight:800;letter-spacing:-.03em;color:var(--ungu);margin:10px 0 2px}
.beli-kotak .baris{display:flex;gap:8px;margin-top:18px;flex-wrap:wrap}
.beli-kotak .baris .btn{flex:1;justify-content:center}`;
  document.head.appendChild(css);

  // 2. Halaman log masuk: beritahu pembeli apa yang akan dibayar
  if (typeof halamanMasuk === "function") {
    const asalMasuk = halamanMasuk;
    halamanMasuk = function (...a) {
      const r = asalMasuk.apply(this, a);
      const n = baca();
      const kad = document.querySelector(".masuk-kad");
      if (n && kad && !kad.querySelector(".beli-jalur")) {
        kad.insertAdjacentHTML("afterbegin", `<div class="beli-jalur"><span>🛒 <b>${esc(label(n))}</b> · RM${jumlah(n)}<br><small>Log masuk dahulu, kemudian anda terus ke pembayaran.</small></span>
          <button type="button" class="btn garis kecil" id="bBeliBatal">Batal</button></div>`);
        document.getElementById("bBeliBatal").onclick = () => { simpan(null); document.querySelector(".beli-jalur")?.remove(); };
      }
      return r;
    };
  }

  // 3. Selepas log masuk & profil siap: tanya sekali, kemudian ke Stripe
  let terbuka = false;
  function tanya() {
    const n = baca();
    if (!n || terbuka || !S.user || !S.profil || !document.getElementById("sisi") || document.getElementById("sisi").hidden) return;
    const p = S.profil;
    if (n.jenis === "sekolah" && !(p.peranan === "admin_sekolah" && p.sekolah_id)) {
      if (p.sekolah_id) { simpan(null); toast("Hanya admin sekolah boleh membeli lesen sekolah. Hubungi admin sekolah anda.", true); return; }
      toast("Daftar sekolah anda dahulu untuk membeli lesen sekolah.");
      return; // niat disimpan; ditanya semula selepas sekolah didaftarkan
    }
    terbuka = true;
    const lapik = document.createElement("div");
    lapik.className = "beli-lapik";
    lapik.innerHTML = `<div class="beli-kotak" role="dialog" aria-modal="true">
      <h2>Teruskan pembayaran</h2><p class="kecil">${esc(label(n))}${n.jenis === "sekolah" ? ` · ${esc(S.sekolah?.nama || "")}` : ""}</p>
      <div class="beli-rm">RM${jumlah(n)}</div>
      <p class="kecil">${n.jenis === "sekolah" ? `RM${HARGA.sekolah} × ${n.kuota} guru. ` : ""}Bayar dengan selamat melalui Stripe (FPX atau kad). Langganan aktif sebaik bayaran berjaya.</p>
      <div class="baris"><button type="button" class="btn garis" id="bBeliTidak">Nanti dulu</button><button type="button" class="btn hijau" id="bBeliYa">Bayar RM${jumlah(n)}</button></div>
    </div>`;
    document.body.appendChild(lapik);
    if (n.jenis === "sekolah") { // tolak baki lesen MejaGuru (jika ada)
      sb.functions.invoke("stripe", { body: { action: "kredit", kuota: n.kuota } }).then(({ data }) => {
        if (!data?.kredit_sen || !lapik.isConnected) return;
        const rm = (x) => (x / 100).toFixed(2).replace(/\.00$/, "");
        lapik.querySelector(".beli-rm").innerHTML = `RM${rm(data.jumlah_sen)} <s style="font-size:1.1rem;opacity:.5;font-weight:600">RM${rm(data.asal_sen)}</s>`;
        lapik.querySelector(".beli-rm").insertAdjacentHTML("afterend", `<p class="kecil" style="color:#15803d;font-weight:700;margin:0">Kredit baki lesen MejaGuru −RM${rm(data.kredit_sen)}. MejaGuru kini percuma bersama RPH.</p>`);
        lapik.querySelector("#bBeliYa").textContent = `Bayar RM${rm(data.jumlah_sen)}`;
      }).catch(() => {});
    }
    const tutup = () => { lapik.remove(); terbuka = false; };
    lapik.querySelector("#bBeliTidak").onclick = () => { simpan(null); tutup(); };
    lapik.querySelector("#bBeliYa").onclick = async (e) => {
      simpan(null);
      await bayar(n.jenis, n.kuota, e.currentTarget);   // ke Stripe; jika gagal, toast ralat dipaparkan
      tutup();
    };
  }
  if (typeof laluan === "function") {
    const asalLaluan = laluan;
    laluan = async function (...a) { const r = await asalLaluan.apply(this, a); setTimeout(tanya, 300); return r; };
  }
})();
