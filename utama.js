/* Vyrvo RPH — Paparan Utama (dashboard guru)
 * Hero banner, jadual waktu minggu ini, sejarah penghantaran & sejarah semakan.
 * Dimuatkan selepas app.js; menggantikan LALUAN.utama.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.ut-hero{position:relative;overflow:hidden;border-radius:22px;padding:26px 28px;margin-bottom:16px;color:#fff;
  background:radial-gradient(600px 300px at 0% 0%,rgba(109,74,255,.55),transparent 60%),radial-gradient(500px 300px at 100% 100%,rgba(46,211,162,.28),transparent 60%),var(--malam,#111633)}
.ut-hero-isi{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:24px;align-items:center}
.ut-hero h1{margin:0 0 4px;font-size:1.55rem;line-height:1.25;color:#fff}
.ut-hero .ut-sub{color:#cfd3ef;font-size:.9rem;margin:0}
.ut-pesan{display:inline-flex;align-items:center;gap:8px;margin:14px 0 0;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.08);font-size:.88rem;color:#e7e9fb}
.ut-pesan b{color:#FFD166}
.ut-cta{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.ut-cta .btn{margin:0}
.ut-cta .btn.lut{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.22)}
.ut-kemajuan{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:16px 18px}
.ut-kemajuan .lbl{font-size:.8rem;color:#cfd3ef}
.ut-kemajuan .angka{font-size:2.1rem;font-weight:800;line-height:1.1;margin:2px 0 8px}
.ut-kemajuan .angka small{font-size:.95rem;color:#cfd3ef;font-weight:600}
.ut-bar{height:9px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.ut-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#9F8CFF,#2ED3A2)}
.ut-cip{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.ut-cip span{font-size:.75rem;padding:3px 9px;border-radius:99px;background:rgba(255,255,255,.1);color:#e7e9fb}
.ut-cip span b{color:#fff}
.ut-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ut-grid>.kad{margin:0;min-width:0}
.ut-kepala{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.ut-kepala h2{margin:0}
.ut-kepala a{font-size:.82rem;font-weight:600}
.ut-jadual{display:grid;gap:8px;grid-template-columns:repeat(var(--hari,5),minmax(130px,1fr));overflow-x:auto}
.ut-hari{background:#F5F6FA;border-radius:14px;padding:8px;min-height:90px}
.ut-hari.kini{background:rgba(109,74,255,.08);outline:2px solid var(--ungu,#6D4AFF)}
.ut-hari h4{margin:2px 4px 8px;font-size:.82rem;display:flex;justify-content:space-between;color:var(--malam)}
.ut-hari h4 span{font-weight:500;color:var(--kelabu)}
.ut-slot{display:block;background:#fff;border-radius:10px;padding:7px 9px;margin-bottom:6px;border-left:4px solid #d7dbea;text-decoration:none;color:inherit;font-size:.8rem;line-height:1.35}
.ut-slot:hover{box-shadow:0 2px 8px rgba(17,22,51,.08)}
.ut-slot b{font-size:.78rem}
.ut-slot.draf{border-left-color:#9aa0bd}.ut-slot.dihantar{border-left-color:#FFD166}.ut-slot.disahkan{border-left-color:#2ED3A2}.ut-slot.pindaan{border-left-color:#E5484D}
.ut-slot.kosong-rph{border-left-color:var(--ungu)}
.ut-slot .st{display:block;font-size:.7rem;color:var(--kelabu);margin-top:2px}
.ut-grid-bungkus{overflow-x:auto;-webkit-overflow-scrolling:touch}
.ut-jgrid{border-collapse:separate;border-spacing:4px;width:100%;min-width:560px}
.ut-jgrid th,.ut-jgrid td{vertical-align:top;font-size:.8rem}
.ut-jgrid thead th{background:#F5F6FA;border-radius:8px;padding:6px 8px;font-weight:700;white-space:nowrap;color:var(--malam)}
.ut-jgrid tbody th{background:#F5F6FA;border-radius:10px;padding:8px;text-align:left;white-space:nowrap;width:1%;color:var(--malam)}
.ut-jgrid tbody th span{display:block;font-weight:500;font-size:.72rem;color:var(--kelabu)}
.ut-jgrid tbody th.kini{background:rgba(109,74,255,.12);outline:2px solid var(--ungu,#6D4AFF)}
.ut-jgrid td{background:#FAFBFD;border-radius:10px;padding:4px;min-width:120px}
.ut-jgrid td.kini{background:rgba(109,74,255,.05)}
.ut-jgrid td .ut-slot{margin-bottom:4px}
.ut-jgrid td .ut-slot:last-child{margin-bottom:0}
.ut-jg-potret{display:none}
.ut-jgrid thead th span{display:block;font-weight:500;font-size:.72rem;color:var(--kelabu)}
.ut-jgrid thead th.kini{background:rgba(109,74,255,.12);outline:2px solid var(--ungu,#6D4AFF)}
@media (max-width:700px) and (orientation:portrait){
  .ut-jg-potret{display:block}.ut-jg-lanskap{display:none}
  .ut-jg-potret .ut-jgrid{min-width:0;border-spacing:3px;table-layout:fixed}
  .ut-jg-potret .ut-jgrid th,.ut-jg-potret .ut-jgrid td{font-size:.68rem}
  .ut-jg-potret .ut-jgrid thead th{padding:5px 2px;text-align:center;white-space:normal}
  .ut-jg-potret .ut-jgrid tbody th{width:44px;padding:5px 3px;font-size:.64rem;white-space:normal}
  .ut-jg-potret .ut-jgrid td{min-width:0;padding:2px}
  .ut-jg-potret .ut-jgrid thead th:first-child{width:44px}
  .ut-jg-potret .ut-slot{padding:4px 4px;border-left-width:3px;font-size:.66rem;line-height:1.25;word-break:break-word}
  .ut-jg-potret .ut-slot .st{font-size:.6rem}
  .ut-jg-potret .ut-cuti{padding:4px;text-align:center}
}
.ut-cuti{font-size:.8rem;padding:10px;color:#0b6b4f;background:#d4f7ec;border-radius:10px}
.ut-sejarah{list-style:none;margin:0;padding:0}
.ut-sejarah li{display:flex;gap:10px;padding:10px 2px;border-bottom:1px solid var(--garis,#E3E5EF)}
.ut-sejarah li:last-child{border-bottom:0}
.ut-ikon{flex:none;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-size:.95rem}
.ut-ikon.dihantar{background:#fff3d1}.ut-ikon.disahkan{background:#d4f7ec}.ut-ikon.pindaan{background:#fde2e3}.ut-ikon.draf{background:#eef0f7}
.ut-sejarah .isi{flex:1;min-width:0}
.ut-sejarah .isi a{color:var(--malam);font-weight:600;text-decoration:none}
.ut-sejarah .isi a:hover{text-decoration:underline}
.ut-sejarah .ulasan{font-size:.8rem;color:var(--kelabu);margin-top:3px;font-style:italic;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ut-masa{flex:none;font-size:.75rem;color:var(--kelabu);text-align:right}
.ut-kosong{padding:18px;text-align:center;color:var(--kelabu);background:#F5F6FA;border-radius:12px;font-size:.88rem}
.sisi-sekolah>span.ada-logo{background:#fff;padding:3px}
.sisi-sekolah>span.ada-logo img{width:100%;height:100%;object-fit:contain;border-radius:6px}
.ut-salam{display:flex;align-items:center;gap:16px}
.ut-foto{flex:none;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;overflow:hidden;font-weight:800;font-size:1.3rem;color:var(--malam);background:linear-gradient(135deg,#9F8CFF,#2ED3A2);border:3px solid rgba(255,255,255,.85);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.ut-foto img{width:100%;height:100%;object-fit:cover}
.ut-salam>div{min-width:0}
.sisi-pengguna .avatar.ada-foto{padding:0;overflow:hidden}
.sisi-pengguna .avatar.ada-foto img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.ut-semak{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fff3d1;border:1px solid #ffe29a;border-radius:16px;padding:12px 16px;margin-bottom:14px}
@media (max-width:900px){.ut-hero-isi,.ut-grid{grid-template-columns:minmax(0,1fr)}.ut-hero{padding:22px 18px}.ut-hero h1{font-size:1.25rem}.ut-foto{width:52px;height:52px;font-size:1.05rem}}`;
  document.head.append(gaya);

  // Gambar profil daripada akaun Google
  const fotoProfil = () => { const m = S.user?.user_metadata || {}; return m.avatar_url || m.picture || ""; };
  const awalanNama = (n) => String(n || "").trim().split(/\s+/).filter((x) => /^[\p{L}]/u.test(x)).slice(0, 2).map((x) => x[0]).join("").toUpperCase() || "?";
  const pasangFoto = (el, url, kelas) => {
    if (!el || !url) return;
    const img = new Image(); img.alt = ""; img.referrerPolicy = "no-referrer"; img.src = url;
    img.onload = () => { el.textContent = ""; if (kelas) el.classList.add(kelas); el.append(img); };
  };

  // Logo sekolah pada kad sekolah di menu sisi (ganti huruf ringkas)
  const asalNav = binaNav;
  binaNav = function (...a) {
    const r = asalNav.apply(this, a);
    pasangFoto(document.querySelector(".sisi-pengguna .avatar"), fotoProfil(), "ada-foto");
    const k = document.querySelector(".sisi-sekolah>span"), url = S.sekolah?.logo_url;
    if (k && url) {
      const img = new Image(); img.alt = ""; img.src = url;
      img.onload = () => { k.textContent = ""; k.classList.add("ada-logo"); k.append(img); };
    }
    return r;
  };
  // Selepas logo ditukar di halaman Sekolah, kemas kini menu sisi juga
  const asalSekolah = LALUAN.sekolah;
  // Guru yang didaftarkan admin terus disahkan (akaun dicipta) walaupun belum log masuk
  const cubaSah = new Set();
  async function sahkanMenunggu() {
    if (S.profil?.peranan !== "admin_sekolah") return;
    const { data } = await sb.rpc("sekolah_menunggu");
    const baru = (data || []).map((m) => m.email).filter((e) => !cubaSah.has(e));
    if (!baru.length) return;
    baru.forEach((e) => cubaSah.add(e));
    const { data: h, error } = await sb.functions.invoke("sekolah-sahkan", { body: {} });
    if (error || h?.ralat) { console.error(error || h.ralat); return; }
    if (h?.disahkan?.length) toast(`${h.disahkan.length} guru disahkan & dimasukkan ke sekolah`);
  }
  if (asalSekolah) LALUAN.sekolah = async (...a) => {
    try { await sahkanMenunggu(); } catch (e) { console.error(e); }
    const r = await asalSekolah(...a);
    const k = document.querySelector(".sisi-sekolah>span");
    if (k && (S.sekolah?.logo_url || "") !== (k.querySelector("img")?.getAttribute("src") || "")) binaNav();
    return r;
  };

  const IKON = { dihantar: "📤", disahkan: "✅", pindaan: "✏️", draf: "📝" };
  function lalu(t) {
    if (!t) return "";
    const s = Math.round((Date.now() - new Date(t)) / 1000);
    if (s < 60) return "baru tadi";
    if (s < 3600) return `${Math.floor(s / 60)} minit lalu`;
    if (s < 86400) return `${Math.floor(s / 3600)} jam lalu`;
    if (s < 7 * 86400) return `${Math.floor(s / 86400)} hari lalu`;
    return new Date(t).toLocaleDateString("ms-MY", { day: "numeric", month: "short" });
  }
  const tkhPendek = (d) => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short" });
  const sama = (r, j, t) => r.tarikh === t && r.kelas === j.kelas && masa(r.masa_mula) === masa(j.masa_mula);

  LALUAN.utama = async () => {
    const uid = S.user.id, hariIni = iso(new Date());
    const sebelumSesi = S.sesi && hariIni < S.sesi.mula;
    const m = mingguSemasa(), hs = hariSekolah();
    const dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
    const [mingguRph, hantar, disemak] = await Promise.all([
      sb.from("rph").select("id,tarikh,kelas,subjek_nama,tajuk,status,masa_mula").eq("user_id", uid).gte("tarikh", dari).lte("tarikh", hingga),
      sb.from("rph").select("id,tarikh,kelas,subjek_nama,tajuk,status,dihantar_pada").eq("user_id", uid).not("dihantar_pada", "is", null).order("dihantar_pada", { ascending: false }).limit(8),
      sb.from("rph").select("id,tarikh,kelas,subjek_nama,tajuk,status,disemak_pada,disemak_oleh,ulasan_penyemak").eq("user_id", uid).not("disemak_pada", "is", null).order("disemak_pada", { ascending: false }).limit(8),
    ]).then((x) => x.map(semak));
    const idPenyemak = [...new Set(disemak.map((r) => r.disemak_oleh).filter(Boolean))];
    const namaPenyemak = {};
    if (idPenyemak.length) {
      const { data } = await sb.from("profil").select("id,nama").in("id", idPenyemak);
      (data || []).forEach((p) => (namaPenyemak[p.id] = p.nama));
    }

    // Kemajuan minggu ini: slot jadual pada hari bukan cuti
    let jumlahSlot = 0, siapSlot = 0;
    hs.forEach((h) => {
      const t = tarikhHari(m, h); if (cutiPada(t)) return;
      S.jadual.filter((j) => j.hari === h).forEach((j) => { jumlahSlot++; if (mingguRph.some((r) => sama(r, j, t))) siapSlot++; });
    });
    const peratus = jumlahSlot ? Math.round((siapSlot / jumlahSlot) * 100) : 0;
    const kira = (s) => mingguRph.filter((r) => r.status === s).length;

    // Mesej hero
    const cutiKini = cutiPada(hariIni);
    let pesan = "";
    if (sebelumSesi) {
      const hari = Math.ceil((new Date(S.sesi.mula + "T00:00:00") - new Date(hariIni + "T00:00:00")) / 864e5);
      pesan = `🗓️ Sesi ${TAHUN} bermula <b>${new Date(S.sesi.mula + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "long" })}</b> · ${hari} hari lagi`;
    } else if (cutiKini) pesan = `🌴 Hari ini cuti: <b>${esc(cutiKini.nama)}</b>`;
    else {
      const kelasKini = S.jadual.filter((j) => j.hari === new Date(hariIni + "T00:00:00").getDay());
      pesan = kelasKini.length ? `📚 <b>${kelasKini.length} kelas</b> hari ini` : "☕ Tiada kelas dalam jadual hari ini";
    }
    const nama = (S.profil.nama || "").trim() || "Cikgu";

    const hero = `<section class="ut-hero"><div class="ut-hero-isi">
      <div>
        <div class="ut-salam"><div class="ut-foto" id="utFoto">${esc(awalanNama(nama))}</div><div>
          <h1>Selamat datang, ${esc(nama)} 👋</h1>
          <p class="ut-sub">${tarikhBM(hariIni)}${sebelumSesi ? "" : ` · Minggu ${m}`}${S.sekolah ? " · " + esc(S.sekolah.nama) : ""}</p>
        </div></div>
        <div class="ut-pesan">${pesan}</div>
        <div class="ut-cta">
          <a class="btn" href="#minggu?m=${m}">Buka RPH ${sebelumSesi ? "minggu 1" : "minggu ini"}</a>
          ${S.jadual.length ? `<a class="btn lut" href="#minggu?m=${m}">⚡ Jana RPH</a>` : `<a class="btn lut" href="#jadual">✨ Masukkan jadual</a>`}
        </div>
      </div>
      <div class="ut-kemajuan">
        <div class="lbl">RPH ${sebelumSesi ? "minggu pertama" : "minggu ini"}</div>
        <div class="angka">${siapSlot}<small> / ${jumlahSlot} kelas</small></div>
        <div class="ut-bar"><i style="width:${peratus}%"></i></div>
        <div class="ut-cip">
          <span><b>${kira("draf")}</b> draf</span><span><b>${kira("dihantar")}</b> dihantar</span>
          <span><b>${kira("disahkan")}</b> disahkan</span><span><b>${kira("pindaan")}</b> pindaan</span>
          <span><b>${S.status?.ai_bulan_ini ?? 0}</b> AI bulan ini</span>
        </div>
      </div>
    </div></section>`;

    const tunggu = ["penyemak", "admin_sekolah"].includes(S.profil.peranan) && S.bilSemakan
      ? `<div class="ut-semak"><div>🔍 <b>${S.bilSemakan} RPH</b> menunggu semakan anda</div><a class="btn kecil" href="#semakan">Semak sekarang</a></div>` : "";

    const jadual = !S.jadual.length
      ? `<div class="ut-kosong">Belum ada jadual waktu. <a href="#jadual">Masukkan jadual</a> secara manual, atau muat naik gambar/PDF jadual dan biar AI bacakan.</div>`
      : (() => {
          // Grid: baris = hari, lajur = waktu PdPC (semua julat masa unik dalam jadual minggu ini)
          const kunciM = (j) => `${masa(j.masa_mula)}–${masa(j.masa_tamat)}`;
          const lajur = [...new Map(S.jadual.filter((j) => hs.includes(j.hari)).sort((a, b) => String(a.masa_mula).localeCompare(String(b.masa_mula)) || String(a.masa_tamat).localeCompare(String(b.masa_tamat)))
            .map((j) => [kunciM(j), j])).keys()];
          const sel = (j, t) => {
            const r = mingguRph.find((x) => sama(x, j, t));
            return r
              ? `<a class="ut-slot ${r.status}" href="#rph?id=${r.id}">${esc(j.kelas)}<br>${esc(j.subjek_nama)}<span class="st">${STATUS_LABEL[r.status]}</span></a>`
              : `<a class="ut-slot kosong-rph" href="#rph?jadual=${j.id}&t=${t}">${esc(j.kelas)}<br>${esc(j.subjek_nama)}<span class="st">+ Tulis RPH</span></a>`;
          };
          // Telefon (potret): transpos — baris pertama = hari, baris seterusnya = waktu PdPC
          const potret = `<div class="ut-grid-bungkus ut-jg-potret"><table class="ut-jgrid"><thead><tr><th>Masa</th>${hs.map((h) => {
              const t = tarikhHari(m, h);
              return `<th class="${t === hariIni ? "kini" : ""}">${HARI[h]}<span>${t.slice(8)}/${t.slice(5, 7)}</span></th>`;
            }).join("")}</tr></thead><tbody>
            ${lajur.map((k) => `<tr><th>${k.replace("–", "<br>")}</th>${hs.map((h) => {
              const t = tarikhHari(m, h), c = cutiPada(t);
              if (c) return `<td><div class="ut-cuti">🌴</div></td>`;
              const slot = S.jadual.filter((j) => j.hari === h && kunciM(j) === k);
              return `<td class="${t === hariIni ? "kini" : ""}">${slot.map((j) => sel(j, t)).join("")}</td>`;
            }).join("")}</tr>`).join("")}</tbody></table></div>`;
          return potret + `<div class="ut-grid-bungkus ut-jg-lanskap"><table class="ut-jgrid"><thead><tr><th>Hari</th>${lajur.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>
            ${hs.map((h) => {
              const t = tarikhHari(m, h), c = cutiPada(t);
              const kepala = `<th class="${t === hariIni ? "kini" : ""}">${HARI[h]}<span>${t.slice(8)}/${t.slice(5, 7)}</span></th>`;
              if (c) return `<tr>${kepala}<td colspan="${lajur.length || 1}"><div class="ut-cuti">🌴 ${esc(c.nama)}</div></td></tr>`;
              return `<tr>${kepala}${lajur.map((k) => {
                const slot = S.jadual.filter((j) => j.hari === h && kunciM(j) === k);
                return `<td class="${t === hariIni ? "kini" : ""}">${slot.map((j) => sel(j, t)).join("")}</td>`;
              }).join("")}</tr>`;
            }).join("")}</tbody></table></div>`;
        })();

    const barisSejarah = (r, masaT, tambahan = "") => `<li>
      <div class="ut-ikon ${r.status}">${IKON[r.status] || "📄"}</div>
      <div class="isi"><a href="#rph?id=${r.id}">${esc(r.kelas)} · ${esc(r.subjek_nama)}</a>
        <div class="kecil">RPH ${tkhPendek(r.tarikh)}${r.tajuk ? " · " + esc(r.tajuk) : ""}</div>${tambahan}</div>
      <div class="ut-masa">${lalu(masaT)}<br><span class="lencana ${r.status}">${STATUS_LABEL[r.status]}</span></div></li>`;

    const sejarahHantar = hantar.length
      ? `<ul class="ut-sejarah">${hantar.map((r) => barisSejarah(r, r.dihantar_pada)).join("")}</ul>`
      : `<div class="ut-kosong">Belum ada RPH dihantar untuk semakan.</div>`;
    const sejarahSemak = disemak.length
      ? `<ul class="ut-sejarah">${disemak.map((r) => barisSejarah(r, r.disemak_pada,
          `<div class="kecil">oleh ${esc(namaPenyemak[r.disemak_oleh] || "penyemak")}</div>${r.ulasan_penyemak ? `<div class="ulasan">“${esc(r.ulasan_penyemak)}”</div>` : ""}`)).join("")}</ul>`
      : `<div class="ut-kosong">${S.profil.sekolah_id ? "Belum ada RPH disemak." : "Sertai sekolah untuk RPH anda disemak oleh GB/PK."}</div>`;

    app().innerHTML = `${bannerLangganan()}${hero}${tunggu}
      <div class="kad"><div class="ut-kepala"><h2>Jadual ${sebelumSesi ? "minggu pertama" : "minggu ini"}</h2><a href="#jadual">Urus jadual →</a></div>${jadual}</div>
      <div class="ut-grid">
        <div class="kad"><div class="ut-kepala"><h2>Sejarah penghantaran</h2><a href="#minggu?m=${m}">RPH mingguan →</a></div>${sejarahHantar}</div>
        <div class="kad"><div class="ut-kepala"><h2>Sejarah semakan</h2>${kira("pindaan") ? `<span class="lencana pindaan">${kira("pindaan")} perlu pindaan</span>` : ""}</div>${sejarahSemak}</div>
      </div>`;
    pasangFoto($("#utFoto"), fotoProfil());
  };
})();
