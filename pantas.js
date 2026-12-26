/* Vyrvo RPH — pertukaran halaman pantas.
 * Dimuat SEBELUM app.js kerana supabase-js menyimpan rujukan fetch semasa createClient.
 *  1. Bacaan data yang sama (GET/HEAD rest/v1) dalam 45 saat diguna semula, tidak diminta lagi. Sebarang simpan/padam mengosongkannya serta-merta.
 *  2. Setiap halaman mengingati bacaan yang dibuatnya. Lawatan berikutnya meminta semuanya serentak (sejak tetikus menyentuh menu),
 *     bukan satu demi satu. Hanya alamat permintaan disimpan pada peranti, bukan data, dan berasingan ikut pengguna.
 *  3. Halaman lama kekal pada skrin sehingga halaman baharu siap (View Transitions), kemudian bertukar sekali tanpa berkelip.
 *     Jika data lambat (lebih 350 ms), rangka kandungan dipaparkan.
 */
"use strict";
(() => {
  const asal = window.fetch.bind(window), HIDUP = 45000, KUNCI = "vyrvo-pantas";
  // Fungsi baca sahaja: tidak mengubah data, jadi tidak mengosongkan simpanan
  const BACA = /\/rpc\/(status_akaun|drive_ringkasan|drive_status|dskp_bilangan|sekolah_menunggu|sekolah_peranan_menunggu)(\?|$)/;
  const simpan = new Map();
  let versi = 0, kepala = null, siapa = "", laluan = "", rekod = null, buku = {};

  const subjek = (auth) => { try { return JSON.parse(atob(auth.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub || ""; } catch { return ""; } };
  const kosong = () => { versi++; simpan.clear(); };
  function kenal(h) {
    const auth = h.get("authorization") || "", s = subjek(auth);
    if (s !== siapa) { kosong(); siapa = s; try { const b = JSON.parse(localStorage.getItem(KUNCI) || "{}"); buku = b.s === s && s ? b.h || {} : {}; } catch { buku = {}; } }
    kepala = { apikey: h.get("apikey") || "", authorization: auth };
    return s;
  }
  const kunci = (kaedah, url, h) => [kaedah, url, h.get("accept"), h.get("prefer"), h.get("range"), h.get("accept-profile"), siapa].join("|");

  function minta(kaedah, url, h, badan) {
    const k = kunci(kaedah, url, h) + (badan ? "|" + badan : ""), ada = simpan.get(k);
    if (ada && performance.now() - ada.t < HIDUP) return ada.p;
    const v = versi;
    const p = asal(url, { method: kaedah, headers: h, body: badan }).then(async (r) => ({ ok: r.ok, status: r.status, statusText: r.statusText, headers: [...r.headers], isi: kaedah === "HEAD" ? null : await r.text() }));
    const rec = { t: performance.now(), p };
    simpan.set(k, rec);
    const buang = () => { if (simpan.get(k) === rec) simpan.delete(k); };
    p.then((r) => { if (!r.ok || v !== versi) buang(); }, buang);
    return p;
  }

  window.fetch = function (input, init = {}) {
    let url, kaedah;
    try { url = typeof input === "string" ? input : input.url || String(input); kaedah = (init.method || input.method || "GET").toUpperCase(); } catch { return asal(input, init); }
    if (!/\.supabase\.co\/(rest|functions|storage)\/v1\//.test(url) || typeof input === "object" && input instanceof Request) return asal(input, init);
    const baca = kaedah === "GET" || kaedah === "HEAD";
    const fungsiBaca = kaedah === "POST" && BACA.test(url) && (init.body == null || typeof init.body === "string");
    if (!fungsiBaca && (!baca || !url.includes("/rest/v1/"))) {
      if (baca) return asal(input, init);
      kosong();
      const p = asal(input, init); p.then(kosong, kosong); return p;
    }
    const h = new Headers(init.headers); kenal(h);
    if (baca && rekod && rekod.length < 16 && url.length < 1500) {
      const x = { m: kaedah, u: url, a: h.get("accept"), p: h.get("prefer"), r: h.get("range"), f: h.get("accept-profile"), c: h.get("x-client-info") };
      if (!rekod.some((y) => y.u === x.u && y.m === x.m)) rekod.push(x);
    }
    return minta(kaedah, url, h, fungsiBaca ? init.body ?? undefined : undefined).then((r) => new Response([204, 205, 304].includes(r.status) ? null : r.isi, { status: r.status, statusText: r.statusText, headers: r.headers }));
  };

  /* ---------- Minta awal ikut halaman ---------- */
  const nama = (hash) => (hash || "").replace(/^#/, "") || "utama";
  function awal(hal) {
    if (!kepala?.authorization || !siapa) return;
    for (const x of buku[hal] || []) {
      const h = new Headers({ apikey: kepala.apikey, authorization: kepala.authorization });
      for (const [k, v] of [["accept", x.a], ["prefer", x.p], ["range", x.r], ["accept-profile", x.f], ["x-client-info", x.c]]) if (v) h.set(k, v);
      minta(x.m, x.u, h).catch(() => {});
    }
  }
  function tutup() {
    if (!rekod || !siapa) return;
    if (rekod.length) {
      delete buku[laluan]; buku[laluan] = rekod;
      const k = Object.keys(buku); if (k.length > 14) delete buku[k[0]];
      try { localStorage.setItem(KUNCI, JSON.stringify({ s: siapa, h: buku })); } catch { /* penuh */ }
    }
    rekod = null;
  }
  // Dipanggil oleh utama-moden.js / halaman-moden.js: mula & tamat membina sesebuah halaman
  window.PANTAS = {
    mula() { laluan = nama(location.hash); rekod = /^(rph|semak)\b/.test(laluan) ? null : []; awal(laluan); },
    siap() { tutup(); sedia?.(); },
    kosong,
  };

  /* ---------- Tukar halaman tanpa berkelip ---------- */
  document.documentElement.dataset.tanpaLata = ""; // gerak.js: senarai tidak muncul berperingkat setiap kali halaman ditukar
  const gaya = document.createElement("style");
  gaya.textContent = `::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation-duration:.12s}
@media (prefers-reduced-motion:reduce){::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){animation:none}}`;
  document.head.append(gaya);
  let sedia = null;
  const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));
  // Didaftar sebelum app.js, jadi sampai dahulu: peristiwa asal ditahan dan dihantar semula selepas gambar halaman lama diambil
  addEventListener("hashchange", (e) => {
    if (!e.isTrusted || !document.startViewTransition || document.hidden || !document.querySelector("#app>:is(.um,.hm-kepala)")) return;
    e.stopImmediatePropagation();
    const siap = new Promise((ok) => (sedia = ok));
    const vt = document.startViewTransition(async () => {
      dispatchEvent(new HashChangeEvent("hashchange", { oldURL: e.oldURL, newURL: e.newURL }));
      await Promise.race([siap, tidur(350)]);
      await tidur(0); // beri masa kepada laluan() menatal ke atas
    });
    for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) p.catch(() => {});
  }, true);
  const pautan = (e) => { const a = e.target.closest?.('a[href^="#"]'); if (a && a.getAttribute("href") !== location.hash) awal(nama(a.getAttribute("href"))); };
  addEventListener("pointerover", pautan, { passive: true });
  addEventListener("pointerdown", pautan, { passive: true, capture: true });
})();
