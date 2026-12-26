/* Vyrvo RPH — borang perancangan ringkas untuk RPH Program Pembentukan Karakter
 * Rupa & cara isi sama seperti Laporan Karakter, tanpa kehadiran, catatan dan gambar (itu diisi dalam laporan semasa kelas).
 * Medan sebenar borang RPH (#fRph) dialihkan ke sini, jadi Simpan / Hantar / Cetak / PDF / draf telefon berfungsi seperti biasa.
 * Juga memaparkan "Isi laporan" apabila kelas karakter bermula. Dimuat selepas laporan-karakter.js.
 */
"use strict";
(() => {
  const K = window.KARAKTER, L = window.LAPORAN_KARAKTER;
  const css = document.createElement("style");
  css.textContent = `
.rk-asal{display:none!important}
html body #app #fRph .rk .kad{border-radius:24px;padding:22px}
#fRph .rk .kad>h2{cursor:default}#fRph .rk .kad>h2::after{content:none!important}
.rk .rk-m:empty{display:none}
.rk #akt .aktiviti{border:0;padding:0;margin:0;background:none;box-shadow:none}
.rk #akt .aktiviti>.baris:first-child,.rk #akt .aktiviti>label,.rk #akt .aktiviti>[data-k=catatan]{display:none}
.rk-lap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin:0 0 16px;padding:16px 20px;border-radius:20px;border:1px solid color-mix(in srgb,var(--ungu) 28%,var(--garis));background:color-mix(in srgb,var(--ungu) 7%,var(--kad));color:var(--teks)}
.rk-lap>div:first-child{flex:1 1 260px;min-width:0}.rk-lap b{display:block}.rk-lap .btn{margin:0}
.rk-lap .rk-tidak{flex:1 1 100%;border-top:1px solid var(--garis);padding-top:10px}.rk-tidak input[name=sebab_tidak]{margin:8px 0 0}
.rk-tidak:not(:has([name=tidak_dilaksanakan]:checked))>:not(label:first-child){display:none!important}
.rk-muncul{position:fixed;right:18px;top:18px;z-index:44;width:min(400px,calc(100vw - 24px));box-sizing:border-box;padding:18px;border-radius:22px;background:var(--kad);color:var(--teks);border:1px solid var(--garis);box-shadow:0 26px 60px -20px rgba(15,18,50,.5);animation:rkMasuk .28s ease-out}
.rk-muncul b{display:block;font-size:1rem}.rk-muncul p{margin:4px 0 14px;font-size:.88rem;color:var(--kelabu)}.rk-muncul .btn{margin:0}
@keyframes rkMasuk{from{transform:translateY(-14px);opacity:0}}
@media(max-width:900px){.rk-muncul{left:12px;right:12px;top:76px;width:auto}html body #app #fRph .rk .kad{padding:17px;border-radius:20px}}
@media(prefers-reduced-motion:reduce){.rk-muncul{animation:none}}`;
  document.head.append(css);

  const teksMasa = (t, m) => `${tarikhBM(t)}${m ? `, ${L.masaBM(m)}` : ""}`;

  /* ---------- Borang ---------- */
  async function ubah(baharu) {
    const f = $("#fRph");
    if (!f || f.querySelector(".rk") || !K.PPK.test(S.subjek.find((x) => x.id === f.subjek_id.value)?.nama || "")) return;
    const kunci = f.tarikh.disabled, akt = $("#akt"), sp = $("#spPilih"), el = f.elements;
    const semasa = () => ({ tarikh: f.tarikh.value, minggu: mingguKe(f.tarikh.value), kelas: f.kelas.value.trim(), subjek_id: f.subjek_id.value || null, subjek_nama: K.NAMA });
    f.querySelector(".ppk-kad")?.remove(); f.querySelector(".mp1-nota")?.remove();

    const asal = document.createElement("div"); asal.className = "rk-asal";
    asal.append(...[...f.children].filter((x) => x.matches(".kad"))); f.prepend(asal);
    const rk = document.createElement("div"); rk.className = "rk";
    rk.innerHTML = `<div class="rk-lap" hidden></div><div class="lk-susun"><div class="lk-borang">
      <div class="kad"><h2>Maklumat sesi</h2><div class="lk-g">
        <div><label>Tarikh</label><div class="rk-m" data-m="tarikh"></div></div><div><label>${S.sekolah?.peringkat === "menengah" ? "Tingkatan" : "Kelas"}</label><div class="rk-m" data-m="kelas"></div></div>
        <div><label>Masa mula</label><div class="rk-m" data-m="masa_mula"></div></div><div><label>Masa tamat</label><div class="rk-m" data-m="masa_tamat"></div></div></div></div>
      <div class="kad"><h2>Aktiviti</h2><div id="rkRpt"></div>
        <label>Elemen teras karakter</label><div class="lk-tanda">${K.ELEMEN.map((e) => `<label><input type="checkbox" data-elemen="${e}"> ${e}</label>`).join("")}</div>
        <label for="rkAm">Amalan</label><select id="rkAm"></select>
        <label>Tajuk aktiviti</label><div class="rk-m" data-m="tajuk"></div>
        <label for="rkKon">Situasi / konteks</label><input id="rkKon" maxlength="120"></div>
      <div class="kad"><h2>Langkah aktiviti</h2>
        <label>Pengenalan (3 minit)</label><div class="rk-m" data-m="set_induksi"></div>
        <label>Aktiviti amali (9 minit)</label><div id="rkAkt"></div>
        <label>Refleksi dan rumusan (3 minit)</label><div class="rk-m" data-m="penutup"></div>
        <label for="rkBhn">Bahan</label><input id="rkBhn" maxlength="200"></div>
      </div><aside class="lk-pra no-print"><div class="kad"><h2>Pratonton dokumen</h2><div class="lk-bekas"><div class="lk-kertas"></div></div></div></aside></div>`;
    asal.after(rk);
    rk.querySelectorAll("[data-m]").forEach((d) => { const x = el[d.dataset.m]; d.append(x.closest(".ada-mik") || x); });
    $("#rkAkt").append(akt);
    rk.querySelectorAll("textarea").forEach((x) => (x.rows = 4));

    const am = $("#rkAm"), kon = $("#rkKon"), bhn = $("#rkBhn"), elemen = [...rk.querySelectorAll("[data-elemen]")];
    const kodDari = (t) => /^[A-Z]\d+E\d+N\d+(?:\.\d+)?/.exec(t || "")?.[0] || "";
    const cat = () => akt.querySelector("[data-k=catatan]");
    let rujukan = "", sesi = 0, jumlah = 0;
    function kemasAkt() { // satu langkah amali sahaja; blok kosong tambahan dibuang
      [...akt.querySelectorAll("[data-akt]")].slice(1).forEach((b) => !b.querySelector("[data-k=isi]").value.trim() && b.remove());
      if (!akt.querySelector("[data-akt]")) akt.innerHTML = blokAktiviti({ langkah: "Aktiviti amali (9 minit)" });
      akt.querySelectorAll("textarea").forEach((x) => { x.rows = 4; x.disabled = kunci; });
    }
    function senaraiAmalan() {
      let g = null; const kod = kodDari(f.sp_teks.value); am.innerHTML = `<option value="">Pilih amalan…</option>`;
      [...sp.children].forEach((x) => {
        if (x.matches(".sk-tajuk")) { g = document.createElement("optgroup"); g.label = [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s*·\s*$/, "").trim(); g.dataset.tema = x.querySelector(".kecil")?.textContent.trim() || ""; am.append(g); }
        else if (x.matches("label") && g) { const o = document.createElement("option"); o.value = x.querySelector("[data-sp]").dataset.sp; o.dataset.kod = x.querySelector("b").textContent.trim(); o.textContent = x.textContent.trim().replace(/\s+/g, " "); g.append(o); }
      });
      const o = [...am.options].find((x) => x.dataset.kod && x.dataset.kod === kod);
      if (o) am.value = o.value;
      else if (f.sp_teks.value.trim()) { am.insertAdjacentHTML("afterbegin", `<option value="-" selected>${esc(f.sp_teks.value.trim().split("\n")[0])}</option>`); }
    }
    // Tanda SP sebenar dalam pemilih DSKP asal supaya sk_ids/sp_ids dan teks turut disimpan
    function tandaSp(id) {
      const hantar = (c, ya) => { c.checked = ya; c.dispatchEvent(new Event("change", { bubbles: true })); };
      sp.querySelectorAll("[data-sp]:checked").forEach((c) => c.dataset.sp !== id && hantar(c, false));
      const c = [...sp.querySelectorAll("[data-sp]")].find((x) => x.dataset.sp === id); if (c && !c.checked) hantar(c, true);
    }
    function segerak() { // medan sebenar → kawalan ringkas
      const tema = f.tema.value.toLowerCase().split(/\s*,\s*/); elemen.forEach((x) => (x.checked = tema.includes(x.dataset.elemen.toLowerCase())));
      kemasAkt(); senaraiAmalan();
      const c = cat()?.value || ""; kon.value = /Konteks:\s*([^|]*)/.exec(c)?.[1]?.trim().replace(/^-$/, "") || ""; rujukan = /Rujukan:\s*(.*)/.exec(c)?.[1]?.trim() || "";
      bhn.value = bacaChips("bbm").join(", ");
    }
    const bekas = rk.querySelector(".lk-bekas"), kt = rk.querySelector(".lk-kertas");
    const skala = () => { const s = bekas.clientWidth / 755; kt.style.transform = `scale(${s})`; bekas.style.height = kt.offsetHeight * s + "px"; };
    const pratonton = () => {
      kt.innerHTML = K.halaman({ ...semasa(), masa_mula: f.masa_mula.value, masa_tamat: f.masa_tamat.value, tema: f.tema.value, tajuk: f.tajuk.value, sk_teks: f.sk_teks.value, sp_teks: f.sp_teks.value, set_induksi: f.set_induksi.value, penutup: f.penutup.value,
        aktiviti: [...akt.querySelectorAll("[data-akt]")].map((d) => ({ isi: d.querySelector("[data-k=isi]").value, catatan: d.querySelector("[data-k=catatan]").value })).filter((x, i) => !i || x.isi.trim()), bbm: bacaChips("bbm"), tidak_dilaksanakan: f.tidak_dilaksanakan.checked, sebab_tidak: f.sebab_tidak.value });
      skala();
    };
    new ResizeObserver(() => kt.isConnected && skala()).observe(bekas);

    let diubah = !baharu; // guru sudah menyunting: tanya dahulu sebelum mengganti isi
    async function isiRpt(pilih, minggu) {
      const x = await K.isiDaripadaRpt(minggu ? { ...semasa(), minggu } : semasa(), pilih).catch(() => null);
      if (!f.isConnected) return false;
      jumlah = x?.jumlahSesi || 0; if (x) sesi = x.sesi;
      if (x) {
        K.isiBorang(f, x.isi); segerak();
        const o = am.selectedOptions[0]; if (o?.dataset.kod) tandaSp(o.value);
        f.tema.value = x.isi.tema; diubah = false; segerak();
      }
      lukisRpt(); pratonton(); return !!x;
    }
    function lukisRpt() {
      $("#rkRpt").innerHTML = jumlah ? `<label for="rkS">Sesi daripada RPT</label><select id="rkS" ${kunci ? "disabled" : ""}>${Array.from({ length: jumlah }, (_, i) => `<option value="${i}" ${i === sesi ? "selected" : ""}>Sesi ${i + 1}</option>`).join("")}</select>` : `<p class="kecil">Tiada RPT karakter untuk kelas dan minggu ini. Pilih amalan dan isi sendiri.</p>`;
      if (jumlah) $("#rkS").onchange = (e) => {
        if (diubah && !confirm("Ganti isi RPH ini dengan sesi yang dipilih?")) { e.target.value = sesi; return; }
        cuba(() => isiRpt(+e.target.value));
      };
    }

    /* pengendali */
    elemen.forEach((x) => (x.onchange = () => { f.tema.value = elemen.filter((y) => y.checked).map((y) => y.dataset.elemen).join(", "); }));
    kon.oninput = () => { const c = cat(); if (c) c.value = [`Konteks: ${kon.value.trim().replace(/\|/g, "/") || "-"}`, rujukan && `Rujukan: ${rujukan}`].filter(Boolean).join(" | "); };
    bhn.oninput = () => { $$('[data-chips="bbm"] .chip.pilih').forEach((c) => c.classList.remove("pilih")); if (bhn.value.trim()) setChips("bbm", [bhn.value.trim()]); };
    am.onchange = () => cuba(async () => {
      const o = am.selectedOptions[0]; if (!o?.dataset.kod) return;
      const kod = o.dataset.kod, g = o.parentElement;
      tandaSp(o.value); f.tema.value = g.dataset.tema || f.tema.value;
      const amalan = o.textContent.slice(kod.length).trim();
      f.objektif.value = `Pada akhir sesi, murid dapat ${amalan.charAt(0).toLowerCase() + amalan.slice(1)}.`;
      $$('[data-chips="nilai"] .chip.pilih').forEach((c) => c.classList.remove("pilih")); setChips("nilai", [g.label.replace(/^\S+\s+/, "")]);
      // Aktiviti untuk amalan ini mungkin ada dalam RPT minggu lain
      const t = await K.rptTemplat(S.subjek.find((x) => x.id === f.subjek_id.value)?.tahap), b = t?.baris.find((x) => kodDari(x.c?.[3]) === kod);
      if (b && confirm("Isi tajuk dan aktiviti daripada RPT untuk amalan ini?")) return void await isiRpt(undefined, b.m);
      diubah = true; segerak(); pratonton();
    });
    rk.addEventListener("input", (e) => { if (e.isTrusted && !e.target.matches("[name=tarikh],[name=kelas],[name^=masa],[name=sebab_tidak],[name=tidak_dilaksanakan],#rkS,#rkAm")) diubah = true; pratonton(); lukisLaporan(); });
    f.masa_mula.addEventListener("change", () => { const [j, m] = f.masa_mula.value.split(":").map(Number); if (!Number.isNaN(m)) { const n = j * 60 + m + 15; f.masa_tamat.value = `${String(Math.floor(n / 60) % 24).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`; pratonton(); } });
    [f.tarikh, f.kelas].forEach((x) => x.addEventListener("change", () => { if (!diubah && f.tarikh.value) cuba(() => isiRpt()); lukisLaporan(); }));
    // "Pulihkan" draf telefon menulis terus ke medan sebenar
    const pulih = (e) => { if (!f.isConnected) return document.removeEventListener("click", pulih); if (e.target.closest(".sepanduk")) setTimeout(() => { segerak(); pratonton(); }, 0); };
    document.addEventListener("click", pulih);

    /* laporan: belum masanya / sedia diisi / sudah ada */
    const lap = rk.querySelector(".rk-lap"), tidak = document.createElement("div"); tidak.className = "rk-tidak";
    tidak.append(f.tidak_dilaksanakan.closest("label"), f.sebab_tidak); asal.append(tidak);
    let rupa = "";
    function lukisLaporan() {
      if (kunci) return;
      const t = f.tarikh.value, k = f.kelas.value.trim(); if (!t || !k) { lap.hidden = true; rupa = ""; return; }
      const mula = L.mulaPada(t, f.masa_mula.value) <= new Date(), siap = L.adaLaporan(t, k), baharuRupa = [t, k, f.masa_mula.value, mula, siap].join();
      if (rupa === baharuRupa) return; rupa = baharuRupa; lap.hidden = false; asal.append(tidak);
      lap.innerHTML = siap ? `<div><b>Dokumen ini sudah lengkap</b><span class="kecil">Perancangan dan laporan ada dalam dokumen yang sama.</span></div><button type="button" class="btn garis" data-lap>Buka laporan</button>`
        : mula ? `<div><b>Kelas sudah bermula. Lengkapkan bahagian laporan.</b><span class="kecil">Laporan diisi ke dalam dokumen RPH ini.</span></div><button type="button" class="btn" data-lap>Isi laporan</button>`
        : `<div><b>Isi perancangan dahulu</b><span class="kecil">Bahagian laporan dalam dokumen ini kekal kosong. Ia boleh diisi mulai ${esc(teksMasa(t, f.masa_mula.value))}.</span></div>`;
      if (mula && !siap) lap.append(tidak);
      const b = lap.querySelector("[data-lap]");
      if (b) b.onclick = () => cuba(async () => {
        if (!siap) { location.hash = `#karakter?${new URLSearchParams({ baru: 1, t, k })}`; return; }
        const x = semak(await sb.from("laporan_karakter").select("id").eq("user_id", S.user.id).eq("tarikh", t).eq("kelas", k).maybeSingle());
        location.hash = x ? `#karakter?id=${x.id}` : "#karakter";
      }, b);
    }
    rk.lukisLaporan = lukisLaporan;

    segerak();
    if (kunci) rk.querySelectorAll("input,select,textarea").forEach((x) => (x.disabled = true));
    const kosong = !f.sp_teks.value.trim(), draf = !/dihantar|disahkan/.test($("#app h1 .lencana")?.className || "");
    if (!kunci && (baharu || (kosong && draf))) { if (await isiRpt()) { if (!baharu) toast("Diisi daripada RPT. Semak dan simpan."); } }
    else {
      // Kenal pasti sesi RPT yang sepadan dengan isi tersimpan
      const d = await K.isiDaripadaRpt(semasa()).catch(() => null); jumlah = d?.jumlahSesi || 0; sesi = d?.sesi || 0;
      for (let i = 0; i < jumlah; i++) { const x = await K.isiDaripadaRpt(semasa(), i); if (x?.isi.set_induksi === f.set_induksi.value && x.isi.aktiviti[0].isi === akt.querySelector("[data-k=isi]")?.value) { sesi = i; break; } }
      lukisRpt();
    }
    pratonton(); lukisLaporan();
    K.sedia([semasa()]).then(() => f.isConnected && pratonton()).catch(() => {});
    L.muatMenunggu(true).then(() => f.isConnected && lukisLaporan()).catch(() => {});
  }

  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const h = await asalRph(...a), f = $("#fRph"); if (!f) return h;
    await ubah(!param().id);
    // Subjek ditukar kepada Program Pembentukan Karakter dalam RPH baharu
    const tukar = f.subjek_id.onchange;
    f.subjek_id.onchange = async (e) => { await tukar?.call(f.subjek_id, e); await ubah(true); };
    return h;
  };

  /* ---------- Laporan muncul apabila kelas bermula ---------- */
  const kunciNanti = (x) => `lk-nanti-${x.tarikh}-${x.kelas}`;
  const nanti = (x) => { try { return sessionStorage.getItem(kunciNanti(x)); } catch { return null; } };
  let bilLama = -1;
  function papar() {
    if (!S.user || !S.profil || !document.body.classList.contains("ada-sisi")) return document.querySelector(".rk-muncul")?.remove();
    const senarai = L.menunggu(), hal = location.hash.slice(1).split("?")[0], hariIni = iso(new Date());
    if (senarai.length !== bilLama) { bilLama = senarai.length; binaNav(); }
    $("#fRph .rk")?.lukisLaporan?.();
    const x = ["karakter", "rph"].includes(hal) ? null : senarai.find((r) => r.tarikh === hariIni && !nanti(r)), ada = document.querySelector(".rk-muncul");
    if (!x) return ada?.remove();
    const berlangsung = x.masa_tamat && L.mulaPada(x.tarikh, x.masa_tamat) > new Date(), id = kunciNanti(x) + berlangsung;
    if (ada?.dataset.id === id) return;
    ada?.remove();
    const d = document.createElement("div"); d.className = "rk-muncul no-print"; d.dataset.id = id; d.setAttribute("role", "status");
    d.innerHTML = `<b>Laporan karakter: ${esc(x.kelas)}</b><p>${berlangsung ? "Kelas sedang berlangsung" : "Kelas sudah selesai"}${x.masa_mula ? `, ${L.masaBM(x.masa_mula, x.masa_tamat)}` : ""}.</p><div class="baris"><button type="button" class="btn">Isi laporan</button><button type="button" class="btn garis">Nanti</button></div>`;
    const [isi, lepas] = d.querySelectorAll("button");
    isi.onclick = () => { d.remove(); location.hash = `#karakter?${new URLSearchParams({ baru: 1, t: x.tarikh, k: x.kelas })}`; };
    lepas.onclick = () => { try { sessionStorage.setItem(kunciNanti(x), "1"); } catch { /* storan tiada */ } d.remove(); papar(); };
    document.body.append(d);
  }
  const semakLaporan = (paksa) => { if (S.user && S.profil) L.muatMenunggu(paksa).then(papar).catch(() => {}); else papar(); };
  addEventListener("hashchange", () => setTimeout(semakLaporan, 400));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) semakLaporan(); });
  setInterval(() => { if (!document.hidden) papar(); }, 15000);
  setInterval(() => { if (!document.hidden) semakLaporan(); }, 300000);
  const asalNav = binaNav; let pertama = true;
  binaNav = function (...a) { const h = asalNav.apply(this, a); if (pertama) { pertama = false; setTimeout(() => semakLaporan(true), 1500); } return h; };
})();
