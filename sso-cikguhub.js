/* Vyrvo RPH — log masuk terus daripada MejaGuru (hub.vyrvo.my).
 * MejaGuru membuka rph.vyrvo.my/#cikguhub=<token>[&ke=<laluan dikodkan>] (ke = laluan selepas log masuk, cth. #kelas-kini?kelas=1A&mula=07:30). Token ditandatangani MejaGuru, luput 60 saat dan sekali guna.
 * Fungsi sso-cikguhub mengesahkannya dan memulangkan token_hash; verifyOtp membuka sesi untuk emel yang sama.
 */
(() => {
  "use strict";
  const m = location.hash.match(/(?:^#|&)cikguhub=([^&]+)/);
  if (!m || typeof sb === "undefined") return;
  const token = decodeURIComponent(m[1]);
  // Destinasi selepas log masuk (cth. pintasan "Buka RPH" MejaGuru): hanya laluan dalaman yang dibenarkan
  const ke = (location.hash.match(/(?:^#|&)ke=([^&]+)/) || [])[1];
  const tujuan = ke && /^#(kelas-kini|rph|minggu|utama)\b[\w\-?=&%.:]*$/.test(decodeURIComponent(ke)) ? decodeURIComponent(ke) : "";
  history.replaceState(null, "", location.pathname + location.search); // buang token dari URL serta-merta

  const lapis = document.createElement("div");
  lapis.setAttribute("role", "status");
  lapis.style.cssText = "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(245,246,250,.96);font:600 15px/1.5 system-ui,sans-serif;color:#111633;text-align:center;padding:24px";
  lapis.innerHTML = '<div><div style="width:34px;height:34px;margin:0 auto 12px;border:3px solid #C9BEFF;border-top-color:#6D4AFF;border-radius:50%;animation:ssoPusing .8s linear infinite"></div>Log masuk melalui MejaGuru…</div><style>@keyframes ssoPusing{to{transform:rotate(360deg)}}</style>';
  document.body.appendChild(lapis);

  (async () => {
    try {
      const r = await fetch(SB_URL + "/functions/v1/sso-cikguhub", {
        method: "POST",
        headers: { "content-type": "application/json", apikey: SB_KEY },
        body: JSON.stringify({ token }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.token_hash) throw new Error(d.ralat || "Token tidak sah");
      const { data: cur } = await sb.auth.getSession();
      if (cur?.session && cur.session.user?.email?.toLowerCase() !== d.emel) await sb.auth.signOut({ scope: "local" });
      if (cur?.session?.user?.email?.toLowerCase() !== d.emel) {
        const { error } = await sb.auth.verifyOtp({ token_hash: d.token_hash, type: "magiclink" });
        if (error) throw error;
      }
    } catch (e) {
      console.error(e);
      // emel MejaGuru boleh dibaca daripada token (bukan rahsia) — amaran jika RPH masih pada akaun lain
      let emelCH = "";
      try { emelCH = JSON.parse(atob(token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))).e || ""; } catch {}
      const { data: kini } = await sb.auth.getSession().catch(() => ({ data: {} }));
      const emelRPH = kini?.session?.user?.email?.toLowerCase() || "";
      if (emelCH && emelRPH && emelRPH !== emelCH) {
        if (confirm(`Log masuk melalui MejaGuru gagal (${e.message || e}).\n\nRPH sedang log masuk sebagai ${emelRPH}, bukan ${emelCH}.\n\nLog keluar sekarang supaya anda boleh log masuk dengan akaun yang betul?`)) {
          await sb.auth.signOut({ scope: "local" });
        }
      } else if (typeof toast === "function") {
        toast("Log masuk melalui MejaGuru gagal: " + (e.message || e) + ". Sila log masuk biasa.", true);
      }
    } finally {
      lapis.remove();
      if (tujuan) location.hash = tujuan;
    }
  })();
})();
