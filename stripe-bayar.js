/* Vyrvo RPH — bayaran FPX / kad melalui Stripe Checkout (menggantikan ToyyibPay)
 * - bayar(jenis, kuota, btn) kini mencipta sesi Stripe (edge function "stripe").
 * - Kembali dari Stripe (#akaun?bayar=selesai&sid=…): sahkan bayaran sekali dan aktifkan langganan.
 * - Tab FPX hanya dibuka bila FPX dihidupkan dalam panel superadmin (tetapan_bayaran.fpx_on).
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
