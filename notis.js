/* Vyrvo RPH — notifikasi (butang loceng) dan pintasan RPH kelas semasa di hero
 * Butang loceng: di hero halaman utama (komputer) dan bar atas (telefon). Panel tetapan per peranti:
 *   • Waktu masuk kelas: tepat pada masa mula atau 5/10/15 minit sebelum, ikut jadual guru (tidak dihantar pada hari cuti).
 *   • Hari hantar RPH: pukul 7:00 pagi pada tarikh hantar sekolah, jika RPH minggu itu belum lengkap dihantar.
 * Langganan Web Push disimpan dalam push_langganan (RPC push_simpan). Senarai tarikh hantar 8 minggu ke depan
 * dikira di sini (window.tarikhHantarRph, ikut takwim KPM + ubahan admin) dan dikemas kini setiap kali aplikasi dibuka.
 * Penghantaran: Edge Function notis-push (pg_cron setiap minit).
 * Pintasan: dari 15 minit sebelum kelas bermula hingga kelas tamat, hero memaparkan butang "Buka RPH <kelas>".
 * Dimuatkan selepas utama-moden.js dan rekod-hantar.js.
 */
"use strict";
(() => {
  const KUNCI_T = "vyrvo-notis-tetapan";
  const ADA = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const PASANG = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  const css = document.createElement("style");
  css.textContent = `
.nt-loceng{position:relative;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;cursor:pointer;flex:none}
.nt-loceng:hover{background:rgba(255,255,255,.2)}
.nt-loceng svg{width:21px;height:21px}
.nt-loceng.hidup::after{content:"";position:absolute;top:8px;right:9px;width:9px;height:9px;border-radius:50%;background:#2ED3A2;box-shadow:0 0 0 2px rgba(30,30,60,.5)}
.ut-hero>.nt-loceng{position:absolute;top:16px;right:16px;z-index:3}
.bar .nt-loceng{margin-left:auto;width:38px;height:38px;border-radius:10px}
@media (max-width:900px){.ut-hero>.nt-loceng{display:none}}
.nt-lapik{position:fixed;inset:0;z-index:90;background:rgba(20,24,60,.45);display:grid;place-items:center;padding:16px}
.nt-panel{width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--kad);color:var(--teks);border-radius:20px;padding:22px 22px 18px;box-shadow:0 30px 80px -20px rgba(0,0,0,.45)}
.nt-panel h2{margin:0 0 4px;font-size:1.15rem}
.nt-panel .nt-sub{margin:0 0 14px;color:var(--kelabu);font-size:.86rem}
.nt-baris{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--garis)}
.nt-baris:first-of-type{border-top:0}
.nt-baris .nt-ik{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--ungu) 12%,var(--kad));font-size:1.15rem;flex:none}
.nt-baris b{display:block;font-size:.95rem}.nt-baris small{display:block;color:var(--kelabu);font-size:.8rem;line-height:1.45}
.nt-baris select{margin:8px 0 0;width:auto;font-size:.85rem;padding:6px 8px}
.nt-suis{margin-left:auto;flex:none;position:relative;width:46px;height:26px}
.nt-suis input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer;z-index:1}
.nt-suis i{position:absolute;inset:0;border-radius:99px;background:#cfd2e4;transition:.2s}
.nt-suis i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.nt-suis input:checked+i{background:var(--ungu)}.nt-suis input:checked+i::after{left:23px}
.nt-suis input:focus-visible+i{outline:3px solid color-mix(in srgb,var(--ungu) 50%,transparent);outline-offset:2px}
.nt-maklum{border-radius:12px;padding:10px 12px;font-size:.84rem;margin:0 0 12px;background:#fff6e0;color:#7a5200;border:1px solid #ffe2a8}
.nt-maklum.ok{background:color-mix(in srgb,var(--hijau) 22%,var(--kad));color:var(--teks);border-color:color-mix(in srgb,var(--hijau) 55%,var(--kad))}
.nt-butang{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.nt-butang .btn{flex:1 1 auto}
body.gelap .nt-maklum:not(.ok){background:#3a2f12;color:#ffd98a;border-color:#5a4618}
.um .ut-cta .nt-pintas,.ut-cta .nt-pintas{background:#2ED3A2!important;color:#0d2b24!important;border-color:transparent!important;font-weight:800;box-shadow:0 10px 24px -12px rgba(0,0,0,.55)}
.nt-pintas small{font-weight:600;opacity:.8;margin-left:4px}
@keyframes ntDenyut{0%,100%{box-shadow:0 0 0 0 rgba(46,211,162,.55)}50%{box-shadow:0 0 0 8px rgba(46,211,162,0)}}
.nt-pintas.jalan{animation:ntDenyut 2.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.nt-pintas.jalan{animation:none}}`;
  document.head.append(css);

  const LOCENG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`;
  const tetapan = () => { try { return { kelas: true, awal: 5, hantar: true, ...JSON.parse(localStorage.getItem(KUNCI_T) || "{}") }; } catch { return { kelas: true, awal: 5, hantar: true }; } };
  const simpanT = (t) => { try { localStorage.setItem(KUNCI_T, JSON.stringify(t)); } catch { /* storan disekat */ } };
  const b64ke = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4); return Uint8Array.from(atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)); };
  const tambahHari = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); };
  const peranti = () => { const u = navigator.userAgent; return (/Android/.test(u) ? "Android" : IOS ? "iPhone/iPad" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "Pelayar") + (/Edg\//.test(u) ? " · Edge" : /Chrome\//.test(u) ? " · Chrome" : /Firefox\//.test(u) ? " · Firefox" : /Safari\//.test(u) ? " · Safari" : ""); };

  async function daftarSW() { return navigator.serviceWorker.getRegistration() || navigator.serviceWorker.register("sw.js"); }
  async function langgananKini() { if (!ADA) return null; const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; }

  // Tarikh hantar RPH 8 minggu ke depan (hanya guru yang berdaftar dengan sekolah)
  function senaraiHantar() {
    if (!S.profil?.sekolah_id || !S.sesi || typeof window.tarikhHantarRph !== "function") return [];
    const hariIni = iso(new Date()), out = [];
    const jm = jumlahMinggu();
    for (let m = Math.max(1, mingguSemasa() - 1); m <= Math.min(jm, mingguSemasa() + 8); m++) {
      const h = window.tarikhHantarRph(m), dari = tarikhMinggu(m);
      if (h.nilai.slice(0, 10) < hariIni) continue;
      out.push({ minggu: m, nilai: h.nilai, dari, hingga: tambahHari(dari, 6) });
    }
    return out;
  }

  async function simpanLangganan(sub, t = tetapan()) {
    const j = sub.toJSON();
    const { error } = await sb.rpc("push_simpan", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
      p_kelas: !!t.kelas, p_awal: +t.awal || 0, p_hantar: !!t.hantar, p_tarikh: senaraiHantar(), p_peranti: peranti() });
    if (error) throw error;
  }

  async function kunciAwam() {
    const { data } = await sb.rpc("push_kunci_awam");
    if (data) return data;
    const { data: d, error } = await sb.functions.invoke("notis-push", { body: { action: "kunci" } });
    if (error || !d?.kunci) throw new Error("Tidak dapat menyediakan notifikasi. Cuba lagi sebentar.");
    return d.kunci;
  }

  async function hidupkan() {
    if (!ADA) throw new Error("Pelayar ini tidak menyokong notifikasi.");
    if (IOS && !PASANG) throw new Error("Pada iPhone/iPad, pasang Vyrvo RPH ke Skrin Utama dahulu, kemudian buka aplikasi daripada ikon itu.");
    const izin = await Notification.requestPermission();
    if (izin !== "granted") throw new Error(izin === "denied" ? "Notifikasi disekat. Benarkan notifikasi untuk rph.vyrvo.my dalam tetapan pelayar, kemudian cuba lagi." : "Kebenaran notifikasi belum diberi.");
    const reg = await daftarSW(); await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ke(await kunciAwam()) });
    await simpanLangganan(sub);
    return sub;
  }

  async function matikan() {
    const sub = await langgananKini();
    if (!sub) return;
    await sb.from("push_langganan").delete().eq("endpoint", sub.endpoint);
    await sub.unsubscribe().catch(() => {});
  }

  async function tandaLoceng() {
    const sub = await langgananKini().catch(() => null), on = !!sub && Notification.permission === "granted";
    document.querySelectorAll(".nt-loceng").forEach((b) => { b.classList.toggle("hidup", on); b.title = on ? "Notifikasi: hidup" : "Notifikasi"; b.setAttribute("aria-label", b.title); });
  }

  /* ---------- Panel ---------- */
  async function bukaPanel() {
    if (document.querySelector(".nt-lapik")) return;
    const t = tetapan();
    const sub = await langgananKini().catch(() => null);
    const on = !!sub && ADA && Notification.permission === "granted";
    const adaSekolah = !!S.profil?.sekolah_id;
    let maklum = "";
    if (!ADA) maklum = IOS ? "Pada iPhone/iPad (iOS 16.4 ke atas), pasang Vyrvo RPH ke Skrin Utama dahulu: tekan butang Kongsi → <b>Tambah ke Skrin Utama</b>, kemudian buka aplikasi daripada ikon itu." : "Pelayar ini tidak menyokong notifikasi. Cuba Chrome atau Edge.";
    else if (IOS && !PASANG) maklum = "Pada iPhone/iPad, notifikasi hanya berfungsi selepas Vyrvo RPH dipasang ke Skrin Utama: tekan butang Kongsi → <b>Tambah ke Skrin Utama</b>, kemudian buka daripada ikon itu.";
    else if (Notification.permission === "denied") maklum = "Notifikasi disekat untuk laman ini. Benarkan notifikasi untuk rph.vyrvo.my dalam tetapan pelayar.";
    const L = document.createElement("div");
    L.className = "nt-lapik";
    L.innerHTML = `<div class="nt-panel" role="dialog" aria-modal="true" aria-labelledby="ntTajuk">
      <h2 id="ntTajuk">🔔 Notifikasi</h2>
      <p class="nt-sub">Peringatan dihantar ke peranti ini walaupun aplikasi ditutup.</p>
      ${maklum ? `<div class="nt-maklum">${maklum}</div>` : on ? `<div class="nt-maklum ok">✅ Notifikasi hidup pada peranti ini (${esc(peranti())}).</div>` : ""}
      <div class="nt-baris"><div class="nt-ik">🏫</div><div><b>Waktu masuk kelas</b><small>Ikut jadual waktu anda. Tekan notifikasi untuk terus membuka RPH kelas itu. Tidak dihantar pada hari cuti.</small>
        <select id="ntAwal" aria-label="Bila notifikasi masuk kelas dihantar">${[[0, "Tepat pada waktu kelas"], [5, "5 minit sebelum"], [10, "10 minit sebelum"], [15, "15 minit sebelum"]].map(([v, l]) => `<option value="${v}"${+t.awal === v ? " selected" : ""}>${l}</option>`).join("")}</select></div>
        <label class="nt-suis"><input type="checkbox" id="ntKelas" aria-label="Notifikasi waktu masuk kelas"${t.kelas ? " checked" : ""}><i></i></label></div>
      <div class="nt-baris"><div class="nt-ik">📤</div><div><b>Hari hantar RPH</b><small>${adaSekolah ? "Pukul 7:00 pagi pada hari tarikh hantar sekolah, jika RPH minggu itu belum lengkap dihantar." : "Hanya untuk guru yang berdaftar dengan sekolah (ada tarikh hantar)."}</small></div>
        <label class="nt-suis"><input type="checkbox" id="ntHantar" aria-label="Notifikasi hari hantar RPH"${t.hantar && adaSekolah ? " checked" : ""}${adaSekolah ? "" : " disabled"}><i></i></label></div>
      <div class="nt-butang">
        ${on ? `<button class="btn" id="ntSimpan">Simpan</button><button class="btn garis" id="ntUji">Hantar ujian</button><button class="btn garis" id="ntMati">Matikan</button>`
             : `<button class="btn" id="ntHidup"${!ADA ? " disabled" : ""}>Hidupkan notifikasi</button>`}
        <button class="btn garis" id="ntTutup">Tutup</button>
      </div></div>`;
    document.body.append(L);
    const tutup = () => { L.remove(); document.removeEventListener("keydown", esc_); };
    const esc_ = (e) => { if (e.key === "Escape") tutup(); };
    document.addEventListener("keydown", esc_);
    L.addEventListener("click", (e) => { if (e.target === L) tutup(); });
    L.querySelector("#ntTutup").onclick = tutup;
    const baca = () => ({ kelas: L.querySelector("#ntKelas").checked, awal: +L.querySelector("#ntAwal").value, hantar: adaSekolah && L.querySelector("#ntHantar").checked });
    const b = (id) => L.querySelector(id);
    b("#ntHidup") && (b("#ntHidup").onclick = (e) => cuba(async () => {
      simpanT(baca()); await hidupkan(); await tandaLoceng(); toast("Notifikasi dihidupkan"); tutup(); bukaPanel();
    }, e.target));
    b("#ntSimpan") && (b("#ntSimpan").onclick = (e) => cuba(async () => {
      const t2 = baca(); simpanT(t2); const s = await langgananKini(); if (s) await simpanLangganan(s, t2); toast("Tetapan notifikasi disimpan"); tutup();
    }, e.target));
    b("#ntUji") && (b("#ntUji").onclick = (e) => cuba(async () => {
      const { data, error } = await sb.functions.invoke("notis-push", { body: { action: "uji" } });
      if (error || data?.ralat) throw new Error(data?.ralat || "Notifikasi ujian gagal dihantar");
      toast(data?.ok ? "Notifikasi ujian dihantar" : "Tiada peranti aktif. Matikan dan hidupkan semula notifikasi.", !data?.ok);
    }, e.target));
    b("#ntMati") && (b("#ntMati").onclick = (e) => cuba(async () => { await matikan(); await tandaLoceng(); toast("Notifikasi dimatikan pada peranti ini"); tutup(); }, e.target));
    setTimeout(() => (b("#ntHidup") || b("#ntSimpan") || b("#ntTutup"))?.focus(), 30);
  }

  const butang = () => { const x = document.createElement("button"); x.type = "button"; x.className = "nt-loceng"; x.innerHTML = LOCENG; x.title = "Notifikasi"; x.setAttribute("aria-label", "Notifikasi"); x.onclick = bukaPanel; return x; };

  /* ---------- Pintasan RPH kelas semasa di hero ---------- */
  const minitDari = (t) => { const [h, m] = String(t || "0:0").slice(0, 5).split(":").map(Number); return h * 60 + (m || 0); };
  let rphHariIni = { tarikh: "", senarai: [] };
  async function rphUntuk(tarikh) {
    if (rphHariIni.tarikh === tarikh && Date.now() - rphHariIni.masa < 60000) return rphHariIni.senarai;
    const { data } = await sb.from("rph").select("id,kelas,masa_mula,status").eq("user_id", S.user.id).eq("tarikh", tarikh);
    rphHariIni = { tarikh, senarai: data || [], masa: Date.now() };
    return rphHariIni.senarai;
  }
  let pintasJalan = null;
  function pintasan() { return (pintasJalan ||= kiraPintasan().finally(() => (pintasJalan = null))); }
  async function kiraPintasan() {
    const cta = document.querySelector(".ut-hero .ut-cta");
    if (!cta || !S.user || !S.jadual?.length) return;
    const kini = new Date(), hari = iso(kini), n = kini.getHours() * 60 + kini.getMinutes();
    let j = null;
    if (S.sesi && hari >= S.sesi.mula && !cutiPada(hari)) {
      j = S.jadual.filter((x) => x.hari === kini.getDay() && n >= minitDari(x.masa_mula) - 15 && n < minitDari(x.masa_tamat))
        .sort((a, b) => minitDari(a.masa_mula) - minitDari(b.masa_mula))[0] || null;
    }
    let a = cta.querySelector(".nt-pintas");
    if (!j) { a?.remove(); return; }
    const r = (await rphUntuk(hari)).find((x) => x.kelas === j.kelas && masa(x.masa_mula) === masa(j.masa_mula));
    const jalan = n >= minitDari(j.masa_mula);
    const href = r ? `#rph?id=${r.id}` : `#rph?jadual=${j.id}&t=${hari}`;
    const teks = `${r ? "📖 Buka RPH" : "✍️ Tulis RPH"} ${esc(j.kelas)}<small>${esc(j.subjek_nama || "")} · ${jalan ? "sedang berjalan" : "mula " + masa(j.masa_mula)}</small>`;
    a = cta.querySelector(".nt-pintas");
    if (!a) { a = document.createElement("a"); a.className = "btn nt-pintas"; cta.prepend(a); }
    if (a.getAttribute("href") !== href) a.href = href;
    if (a.innerHTML !== teks) a.innerHTML = teks;
    a.classList.toggle("jalan", jalan);
    a.title = `${j.kelas} · ${j.subjek_nama || ""} (${masa(j.masa_mula)}–${masa(j.masa_tamat)})`;
  }

  // Klik notifikasi semasa aplikasi sudah terbuka (pelayar tanpa client.navigate)
  if (ADA) navigator.serviceWorker.addEventListener("message", (e) => {
    const u = e.data?.buka; if (typeof u !== "string") return;
    try { const x = new URL(u, location.href); if (x.origin === location.origin) location.href = x.href; } catch { /* abaikan */ }
  });

  /* ---------- Pasang ---------- */
  function pasang() {
    const hero = document.querySelector(".ut-hero");
    if (hero && !hero.querySelector(":scope > .nt-loceng")) { hero.append(butang()); tandaLoceng(); }
    const bar = document.getElementById("bar");
    if (bar && !bar.querySelector(".nt-loceng")) { bar.append(butang()); tandaLoceng(); }
    if (hero && !hero.querySelector(".nt-pintas")) pintasan().catch(() => {});
  }
  new MutationObserver(pasang).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
  setInterval(() => { if (document.querySelector(".ut-hero")) pintasan().catch(() => {}); }, 30000);
  pasang();

  // Kemas kini langganan (tarikh hantar & tetapan) sekali setiap kali aplikasi dibuka selepas data dimuat
  let siap = false;
  const segar = setInterval(async () => {
    if (siap || !S.user || !S.profil || !S.sesi) return;
    siap = true; clearInterval(segar);
    try {
      const sub = await langgananKini();
      if (sub && Notification.permission === "granted") await simpanLangganan(sub);
      tandaLoceng();
    } catch (e) { console.warn("Kemas kini notifikasi gagal", e); }
  }, 1500);
})();
