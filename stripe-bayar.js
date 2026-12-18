/* Vyrvo RPH — bayaran FPX / kad melalui Stripe Checkout (menggantikan ToyyibPay)
 * - bayar(jenis, kuota, btn) kini mencipta sesi Stripe (edge function "stripe").
 * - Kembali dari Stripe (#akaun?bayar=selesai&sid=…): sahkan bayaran sekali dan aktifkan langganan.
 * - Mod ujian: tab FPX dibuka untuk superadmin sahaja (pelanggan lain tidak nampak).
 * Dimuatkan selepas bayar-kaedah.js.
 */
"use strict";
(() => {
  const ralatFn = async (error, data) => {
    if (data?.ralat) return data.ralat;
    let m = error?.message || "Ralat";
    try { m = (await error.context.json()).ralat || m; } catch { /* */ }
    return m;
  };

  bayar = async function (jenis, kuota, btn) {
    return cuba(async () => {
      const { data, error } = await sb.functions.invoke("stripe", { body: { action: "bayar", jenis, kuota, telefon: S.profil?.telefon || "" } });
      if (error || data?.ralat) throw new Error(await ralatFn(error, data));
      location.href = data.url;
    }, btn);
  };

  // Superadmin boleh menguji FPX / kad walaupun tab FPX masih ditutup untuk pelanggan
  const asalKaedah = window.kaedahBayar;
  if (asalKaedah) {
    window.kaedahBayar = async function (el, o) {
      await asalKaedah(el, o);
      if (!S.profil?.is_superadmin || !el) return;
      const b = el.querySelector('[data-m="fpx"]');
      if (b && b.disabled) { b.disabled = false; const s = b.querySelector("small"); if (s) s.textContent = "Ujian (superadmin)"; }
    };
  }

  // Kembali dari Stripe: sahkan sekali
  const sudah = new Set();
  const asalAkaun = LALUAN.akaun;
  LALUAN.akaun = async (...a) => {
    await asalAkaun(...a);
    const sid = param().sid;
    if (!sid || sudah.has(sid)) return;
    sudah.add(sid);
    toast("Mengesahkan bayaran…");
    const { data, error } = await sb.functions.invoke("stripe", { body: { action: "semak", session_id: sid } });
    if (error || data?.ralat) return toast(await ralatFn(error, data));
    if (data.berjaya) {
      toast("Bayaran berjaya — langganan diaktifkan!");
      history.replaceState(null, "", location.pathname + "#akaun");
      laluan();
    } else toast("Bayaran belum diterima. Jika anda sudah membayar, muat semula sebentar lagi.");
  };
})();
