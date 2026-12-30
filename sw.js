// Vyrvo RPH service worker — cache cangkerang aplikasi
const CACHE = "vyrvo-rph-v139";
const ASET = ["./", "index.html", "style.css", "gerak.js", "pantas.js", "app.js", "program-sekolah.js", "harga.js", "sso-cikguhub.js", "bayar-kaedah.js", "panduan-isi.js", "panduan.js", "panduan-cetak.html", "stripe-bayar.js", "beli.js", "i18n.js", "minggu.js", "jadual-ai.js", "jadual-borang.js", "sekolah.js", "utama.js", "maklumat.js", "drive.js", "kelas.js", "takwim.js", "takwim-papar.js", "minggu-pertama.js", "rph-plus.js", "model-pdp.js", "pilihan.js", "label-subjek.js", "gaya-rph.js", "templat.js", "gred.js", "level.js", "semakan-guru.js", "rekod-hantar.js", "pdf-rph.js", "rpt-templat.js", "rpt-utama.js", "rph-karakter.js", "laporan-karakter.js", "rencana-karakter.js", "otak-karakter.js", "mudah-alih.js", "laman-sekolah.js", "sisi-lengkung.js", "utama-moden.js", "halaman-moden.js", "jadual-cikguhub.js", "baca-dokumen.js", "baca-pasang.js", "notis.js", "dskp-lihat.js", "superadmin.html", "superadmin.js", "superadmin-bayar.js", "superadmin.css", "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "manifest.webmanifest"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASET))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && r.type === "basic") { const salin = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || (e.request.mode === "navigate" ? caches.match("index.html") : undefined))));
});

// Notifikasi push (Edge Function notis-push): { title, body, url, tag }
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Vyrvo RPH", {
    body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.tag || undefined, renotify: !!d.tag,
    data: { url: d.url || "./#utama" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "./#utama", self.location.href).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (senarai) => {
    const c = senarai.find((x) => new URL(x.url).origin === self.location.origin);
    if (c) { await c.focus(); return c.navigate ? c.navigate(url).catch(() => c.postMessage({ buka: url })) : c.postMessage({ buka: url }); }
    return self.clients.openWindow(url);
  }));
});
