/* Vyrvo RPH — RPH cadangan (contoh RPH lengkap, sumber Cikgu2Cikgu "RPH 2027", Kumpulan B)
 * - Jadual rph_cadangan: satu baris setiap contoh RPH (subjek_app, tahun, minggu persekolahan M01.., urutan dalam minggu).
 * - Editor RPH: butang "📚 RPH cadangan" buka senarai contoh bagi subjek & tahun kelas ini; "Guna" mengisi borang (guru semak & simpan sendiri).
 * - Halaman Minggu: butang "📚 Guna RPH cadangan" mencipta draf bagi slot yang belum ada RPH, dan mengisi draf yang hanya ada
 *   SK/SP (dipilih pada kad, pilih-sp.js), dengan contoh yang sepadan (tiada token AI). RPH lain tidak diubah. Hari Program Minggu Pertama/Transisi dilangkau (ikut minggu-pertama.js).
 * - Padanan: subjek + tahun (DSKP tahap, atau digit pertama nama kelas) + minggu persekolahan + urutan slot kelas itu dalam minggu.
 *   Jika slot ada SK/SP (daripada RPT atau borang), contoh dipadankan ikut kod SP, kemudian kod SK, dan SK/SP slot dikekalkan;
 *   slot yang SP/SK-nya tiada contoh tidak diisi contoh lain (guna Jana RPH).
 * Dimuatkan selepas app.js (dan modul lain yang membalut LALUAN.rph / LALUAN.minggu).
 */
"use strict";
(() => {
  if (typeof LALUAN === "undefined" || typeof sb === "undefined") return;
  const EN = (() => { try { return window.I18N?.bahasa?.() === "en"; } catch { return false; } })();
  const T = (bm, en) => (EN ? en : bm);
  const RINGKAS = "id,subjek_app,tahun,minggu,urutan,tema,tajuk,sk_teks,sp_teks";

  /* ---------- Subjek, tahun & minggu persekolahan ---------- */
  function kunci(subjekId, subjekNama, kelas) {
    const s = S.subjek.find((x) => x.id === subjekId);
    const nama = (s?.nama || subjekNama || "").trim();
    let tahun = +(/Tahun\s*(\d)/i.exec(s?.tahap || "")?.[1] || 0);
    if (!tahun && !/semua/i.test(s?.tahap || "")) tahun = +(/^\D*(\d)/.exec(kelas || "")?.[1] || 0);
    return nama ? { nama, tahun } : null;
  }
  const hariBelajar = (m) => hariSekolah().filter((h) => { const t = tarikhHari(m, h); return !cutiPada(t) && (!S.sesi?.tamat_b || t <= (kumpulan() === "A" ? S.sesi.tamat_a : S.sesi.tamat_b)); }).length;
  // Minggu persekolahan ke-n (sumber M01..): minggu kalendar dengan sekurang-kurangnya 2 hari persekolahan
  function mingguSekolah(m) {
    if (!m || hariBelajar(m) < 2) return null;
    let n = 0; for (let w = 1; w <= m; w++) if (hariBelajar(w) >= 2) n++;
    return n;
  }
  // Draf tanpa isi (hanya tajuk/SK/SP, cth. dipilih pada kad RPH Mingguan) — sama seperti pilih-sp.js
  const kosong = (r) => r.status === "draf" && !["objektif", "kriteria_kejayaan", "set_induksi", "penutup"].some((k) => r[k]?.trim()) &&
    !(r.aktiviti || []).some((x) => (x.isi || "").split("\n").some((l) => l.replace(/^[^:]*:\s*/, "").trim()));
  const kodSp = (t) => [...new Set(String(t || "").match(/\b\d+\.\d+\.\d+\b/g) || [])];

  const cache = new Map();
  async function senarai(k) {
    const id = `${k.nama.toLowerCase()}|${k.tahun}`;
    if (!cache.has(id)) cache.set(id, (async () => {
      let q = sb.from("rph_cadangan").select(RINGKAS).ilike("subjek_app", k.nama.replace(/[%_\\]/g, "\\$&"));
      q = k.tahun ? q.eq("tahun", k.tahun) : q;
      const d = semak(await q.order("minggu").order("urutan").limit(1000));
      // Subjek "Semua Tahun" (cth. GPM): guna tahun 0 jika ada
      return k.tahun ? d : d.filter((x) => x.tahun === 0).concat(d.filter((x) => x.tahun !== 0 && !d.some((y) => y.tahun === 0)));
    })().catch((e) => { cache.delete(id); throw e; }));
    return cache.get(id);
  }
  async function penuh(id) { return semak(await sb.from("rph_cadangan").select("*").eq("id", id).single()); }

  // Pilih contoh terbaik: (1) kod SP sama, (2) kod SK sama, (3) minggu persekolahan yang sama.
  // Bagi (1)/(2): minggu paling dekat dengan mS, kemudian slot ke-n dalam minggu itu (beberapa kelas seminggu dengan SP sama).
  const kodSk = (t) => [...new Set((String(t || "").match(/\b\d+\.\d+\b(?!\.\d)/g) || []))];
  function pilihDari(padan, mS, n) {
    const mg = [...new Set(padan.map((x) => x.minggu))].sort((a, b) => Math.abs(a - (mS || a)) - Math.abs(b - (mS || b)) || a - b)[0];
    const d = padan.filter((x) => x.minggu === mg).sort((a, b) => a.urutan - b.urutan);
    return d[Math.min(Math.max(n || 1, 1), d.length) - 1];
  }
  function terbaik(list, mS, n, sp, sk) {
    if (!list.length) return null;
    const ksp = kodSp(sp), ksk = kodSk(sk).concat(ksp.map((c) => c.split(".").slice(0, 2).join(".")));
    if (ksp.length) {
      const padan = list.filter((x) => kodSp(x.sp_teks).some((c) => ksp.includes(c)));
      if (padan.length) return { ...pilihDari(padan, mS, n), asas: "SP" };
    }
    if (ksk.length) {
      const padan = list.filter((x) => kodSk(x.sk_teks).concat(kodSp(x.sp_teks).map((c) => c.split(".").slice(0, 2).join("."))).some((c) => ksk.includes(c)));
      if (padan.length) return { ...pilihDari(padan, mS, n), asas: "SK" };
    }
    if (ksp.length || ksk.length || !mS) return null; // SP/SK slot tiada contoh sepadan: jangan guna contoh SP lain
    const mg = list.filter((x) => x.minggu === mS);
    return mg.length ? { ...mg[Math.min(Math.max(n, 1), mg.length) - 1], asas: "minggu" } : null;
  }

  /* ---------- Isi borang editor ---------- */
  const SENARAI = ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"];
  // SK/SP slot (daripada RPT) dikekalkan jika contoh yang dipilih sepadan dengan SP/SK itu; jika tidak, SK/SP contoh digunakan
  const sepadan = (c, sp, sk) => { const a = kodSp(sp), b = kodSk(sk).concat(a.map((x) => x.split(".").slice(0, 2).join(".")));
    return kodSp(c.sp_teks).some((x) => a.includes(x)) || kodSk(c.sk_teks).concat(kodSp(c.sp_teks).map((x) => x.split(".").slice(0, 2).join("."))).some((x) => b.includes(x)); };
  // SP slot: teks SP dalam borang, atau SP yang ditanda dalam senarai DSKP (RPH baharu daripada RPT hanya ada tanda)
  const spBorang = (f) => [f?.sp_teks?.value || "", ...$$("#spPilih input[data-sp]:checked").map((i) => i.closest("label")?.textContent || "")].join("\n").trim();
  function isiBorang(c) {
    const f = $("#fRph"); if (!f) return;
    const set = (n, v) => { if (f[n] && !f[n].disabled) f[n].value = v || ""; };
    const sp0 = spBorang(f), kekal = (sp0 || f.sk_teks?.value.trim()) && sepadan(c, sp0, f.sk_teks.value);
    // SP ditanda tetapi teks kosong: minta editor menulis semula teks SK/SP daripada tanda
    const tanda = $("#spPilih input[data-sp]:checked");
    if (kekal && tanda && !f.sp_teks.value.trim()) tanda.dispatchEvent(new Event("change", { bubbles: true }));
    (kekal ? [] : ["sk_teks", "sp_teks"]).concat(["tema", "tajuk"].filter((n) => !kekal || !f[n]?.value.trim())).forEach((n) => set(n, c[n]));
    ["objektif", "kriteria_kejayaan", "set_induksi", "penutup"].forEach((n) => set(n, c[n]));
    const akt = $("#akt"); if (akt) akt.innerHTML = (c.aktiviti || []).map((x, i) => blokAktiviti(x, i)).join("");
    if (typeof setChips === "function") SENARAI.forEach((k) => {
      $$(`[data-chips="${k}"] .chip.pilih`).forEach((x) => x.classList.remove("pilih"));
      setChips(k, c[k] || []);
    });
    $$("#tp [data-tp]").forEach((x) => x.classList.toggle("pilih", (c.tp_sasaran || []).includes(+x.dataset.tp)));
  }

  /* ---------- Dialog pilih ---------- */
  function dialog() {
    let d = $("#dCadangan");
    if (!d) { d = document.createElement("dialog"); d.id = "dCadangan"; document.body.append(d); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); }
    return d;
  }
  const potong = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

  async function bukaPilih({ k, mS, n, sp, sk }) {
    const d = dialog();
    d.innerHTML = `<div class="rc-kepala"><div><h2>${T("RPH cadangan", "Suggested lesson plans")}</h2><p class="kecil">${esc(k.nama)}${k.tahun ? ` · ${T("Tahun", "Year")} ${k.tahun}` : ""} · ${T("sumber", "source")} Cikgu2Cikgu</p></div><button type="button" class="btn garis kecil" data-tutup>✕</button></div><div class="rc-badan"><p class="kecil">${T("Memuatkan…", "Loading…")}</p></div>`;
    d.querySelector("[data-tutup]").onclick = () => d.close();
    if (!d.open) d.showModal();
    let list;
    try { list = await senarai(k); } catch (e) { d.querySelector(".rc-badan").innerHTML = `<p class="amaran">${esc(e.message || e)}</p>`; return; }
    const badan = d.querySelector(".rc-badan");
    if (!list.length) { badan.innerHTML = `<p>${T("Belum ada RPH cadangan bagi subjek dan tahun ini.", "No suggested plans for this subject and year yet.")}</p>`; return; }
    const pilih = terbaik(list, mS, n, sp, sk);
    const mgAda = [...new Set(list.map((x) => x.minggu))];
    const adaSpSk = kodSp(sp).length || kodSk(sk).length;
    let mg = pilih?.minggu || (mS && mgAda.includes(mS) ? mS : mgAda[0]);
    badan.innerHTML = `<div class="rc-alat"><select id="rcMinggu">${mgAda.map((m) => `<option value="${m}">${T("Minggu persekolahan", "School week")} ${m}${m === mS ? T(" (minggu ini)", " (this week)") : ""}</option>`).join("")}</select>
      <input id="rcCari" type="search" placeholder="${T("Cari tajuk atau SP dalam semua minggu…", "Search title or SP in all weeks…")}"></div>
      ${adaSpSk ? `<p class="kecil rc-nota">${pilih ? T(`Dipadankan dengan SP/SK slot ini (${esc(kodSp(sp).concat(kodSk(sk)).slice(0, 4).join(", "))}). SK dan SP anda dikekalkan apabila anda guna contoh yang sepadan.`, `Matched to this slot's SP/SK. Your SK and SP are kept when you use a matching example.`) : T("Tiada contoh dengan SP/SK slot ini. Anda masih boleh memilih contoh lain; SK dan SP contoh itu akan digunakan.", "No example has this slot's SP/SK. You can still pick another; its SK and SP will be used.")}</p>` : ""}<div id="rcSenarai"></div>`;
    const lukis = () => {
      const q = $("#rcCari", d).value.trim().toLowerCase();
      const baris = q ? list.filter((x) => `${x.tema} ${x.tajuk} ${x.sp_teks}`.toLowerCase().includes(q)).slice(0, 60) : list.filter((x) => x.minggu === mg);
      $("#rcSenarai", d).innerHTML = baris.map((x) => `<div class="rc-item ${x.id === pilih?.id ? "rc-utama" : ""}">
        <div><div class="kecil">M${String(x.minggu).padStart(2, "0")} · RPH ${x.urutan}${x.id === pilih?.id ? ` · <b>${pilih.asas === "minggu" ? T("paling sepadan", "best match") : T(`sepadan ${pilih.asas} slot ini`, `matches this slot's ${pilih.asas}`)}</b>` : ""}</div>
        <b>${esc(potong(x.tajuk || x.tema, 120))}</b><div class="kecil">${esc(potong(x.sp_teks, 220))}</div></div>
        <button type="button" class="btn kecil" data-guna="${x.id}">${T("Guna", "Use")}</button></div>`).join("") || `<p class="kecil">${T("Tiada padanan.", "No match.")}</p>`;
    };
    $("#rcMinggu", d).value = mg;
    $("#rcMinggu", d).onchange = (e) => { mg = +e.target.value; $("#rcCari", d).value = ""; lukis(); };
    $("#rcCari", d).oninput = lukis;
    $("#rcSenarai", d).onclick = (e) => cuba(async () => {
      const b = e.target.closest("[data-guna]"); if (!b) return;
      const f = $("#fRph");
      const berisi = ["objektif", "set_induksi", "penutup"].some((x) => f?.[x]?.value.trim()) || $$('[data-akt] [data-k="isi"]').some((t) => t.value.trim());
      if (berisi && !confirm(T("Ganti kandungan RPH ini dengan RPH cadangan? Perubahan hanya disimpan apabila anda tekan Simpan.", "Replace this plan's content with the suggestion? Nothing is saved until you press Save."))) return;
      isiBorang(await penuh(b.dataset.guna));
      d.close(); toast(T("RPH cadangan dimasukkan. Semak dan tekan Simpan.", "Suggestion filled in. Review it and press Save."));
    }, e.target.closest("[data-guna]"));
    lukis();
  }

  // Slot ke-n kelas+subjek ini dalam minggu (ikut jadual guru), untuk padanan urutan
  function urutanSlot(m, kelas, subjekNama, tarikh, mula) {
    const slot = [];
    for (const h of hariSekolah()) {
      const t = tarikhHari(m, h); if (cutiPada(t)) continue;
      S.jadual.filter((j) => j.hari === h && j.kelas === kelas && j.subjek_nama === subjekNama).forEach((j) => slot.push(`${t} ${masa(j.masa_mula)}`));
    }
    slot.sort();
    const i = slot.indexOf(`${tarikh} ${masa(mula)}`);
    return i >= 0 ? i + 1 : 1;
  }

  /* ---------- Editor RPH ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const f = $("#fRph"); if (!f || $("#bCadangan") || f.objektif?.disabled) return r0;
    const b = document.createElement("button");
    b.type = "button"; b.id = "bCadangan"; b.className = "btn garis kecil"; b.textContent = T("📚 RPH cadangan", "📚 Suggested plan");
    b.title = T("Pilih contoh RPH lengkap bagi subjek dan tahun ini", "Pick a complete example plan for this subject and year");
    const kad = $(".kad", f);
    kad?.insertAdjacentHTML("afterbegin", `<div class="rc-jalur"><span>${T("Mahu mula daripada contoh siap?", "Want to start from a ready example?")}</span></div>`);
    $(".rc-jalur", kad)?.append(b);
    b.onclick = () => cuba(async () => {
      const sid = f.subjek_id?.value || null, s = S.subjek.find((x) => x.id === sid);
      // Slot tanpa DSKP (cth. Tasmik): nama subjek daripada jadual guru
      const hari = new Date(f.tarikh.value + "T00:00:00").getDay();
      const j = S.jadual.find((x) => x.id === param().jadual) || S.jadual.find((x) => x.hari === hari && x.kelas === f.kelas.value && masa(x.masa_mula) === f.masa_mula.value);
      const k = kunci(sid, s?.nama || j?.subjek_nama, f.kelas.value);
      if (!k) throw new Error(T("Pilih subjek dahulu", "Choose a subject first"));
      const t = f.tarikh.value, m = mingguKe(t);
      await bukaPilih({ k, mS: mingguSekolah(m), n: urutanSlot(m, f.kelas.value, j?.subjek_nama || s?.nama || "", t, f.masa_mula.value), sp: spBorang(f), sk: f.sk_teks.value });
    }, b);
    return r0;
  };

  /* ---------- Halaman Minggu ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const bJ = $("#bJana"); if (!bJ || $("#bCadanganM")) return r0;
    const m = +($("#pilihM")?.value || param().m || 0);
    const b = document.createElement("button");
    b.type = "button"; b.id = "bCadanganM"; b.className = "btn garis"; b.textContent = T("📚 Guna RPH cadangan", "📚 Use suggested plans");
    b.title = T("Isi slot kosong dan draf yang hanya ada SK/SP dengan contoh RPH cadangan yang sepadan SK/SP (tanpa token AI)", "Fill empty slots and SK/SP-only drafts with matching suggested plans (no AI tokens)");
    bJ.after(b);
    b.onclick = () => cuba(async () => {
      if (!S.jadual.length) throw new Error(T("Masukkan jadual waktu dahulu", "Add your timetable first"));
      const mS = mingguSekolah(m);
      if (!mS) throw new Error(T("Minggu ini bukan minggu persekolahan penuh.", "This is not a regular school week."));
      const dari = tarikhMinggu(m), hingga = tarikhHari(m, 6);
      const ada = semak(await sb.from("rph").select("*").eq("user_id", S.user.id).gte("tarikh", dari).lte("tarikh", hingga));
      const rpt = semak(await sb.from("rpt").select("kelas,subjek_nama,tema,tajuk,sk_ids,sp_ids").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("minggu", m));
      const kira = {}, baru = [], kemas = []; let program = 0, tiada = 0, tiadaSp = 0;
      const slot = [];
      for (const h of hariSekolah()) {
        const t = tarikhHari(m, h); if (cutiPada(t)) continue;
        S.jadual.filter((j) => j.hari === h).sort((x, y) => masa(x.masa_mula).localeCompare(masa(y.masa_mula))).forEach((j) => slot.push({ j, t }));
      }
      const isi = (c) => ({ objektif: c.objektif, kriteria_kejayaan: c.kriteria_kejayaan, set_induksi: c.set_induksi, penutup: c.penutup,
        aktiviti: c.aktiviti || [], bbm: c.bbm || [], emk: c.emk || [], kbat: c.kbat || [], pak21: c.pak21 || [], nilai: c.nilai || [],
        pentaksiran: c.pentaksiran || [], tp_sasaran: c.tp_sasaran || [] });
      const kunciUrut = (j, sp, sk) => `${j.kelas}|${j.subjek_nama}|${kodSp(sp).join(",")}|${kodSk(sk).join(",")}`;
      for (const { j, t } of slot) {
        const r = ada.find((x) => x.tarikh === t && x.kelas === j.kelas && masa(x.masa_mula) === masa(j.masa_mula));
        const k0 = `${j.kelas}|${j.subjek_nama}`; kira[k0] = (kira[k0] || 0) + 1; // waktu ke-n kelas ini minggu ini
        // Slot berisi RPH dibiar (tetapi dikira dalam urutan); draf yang hanya ada SK/SP (dipilih pada kad) diisi ikut SK/SP itu
        if (r && !kosong(r)) { const ku = kunciUrut(j, r.sp_teks, r.sk_teks); kira[ku] = (kira[ku] || 0) + 1; continue; }
        if (window.MINGGU_PERTAMA?.pada?.(t, j.kelas, j.subjek_id) && !/pembentukan karakter/i.test(j.subjek_nama || "")) { program++; continue; }
        const k = kunci(j.subjek_id, j.subjek_nama, j.kelas); if (!k) { tiada++; continue; }
        const list = await senarai(k).catch(() => []);
        const rp = rpt.find((x) => x.kelas === j.kelas && x.subjek_nama === j.subjek_nama);
        // SK & SP slot: draf (pilihan kad) dahulu, kemudian RPT (sama seperti Jana RPH). Contoh dipilih ikut SP, SK, kemudian minggu.
        let sk = r?.sk_teks || "", sp = r?.sp_teks || "", sumber = r && (sk || sp) ? "draf" : "";
        if (!sumber && (rp?.sp_ids?.length || rp?.sk_ids?.length) && j.subjek_id) {
          try { ({ sk, sp } = teksSkSp(await dskp(j.subjek_id), rp.sk_ids || [], rp.sp_ids || [])); sumber = sk || sp ? "rpt" : ""; } catch { /* */ }
        }
        // Urutan: waktu ke-n kelas ini minggu ini dengan SK/SP yang sama (SP boleh dibahagi antara waktu)
        const ku = kunciUrut(j, sp, sk); kira[ku] = (kira[ku] || 0) + 1;
        const c0 = terbaik(list, mS, sp || sk ? kira[ku] : kira[k0], sp, sk);
        if (!c0) { (sp || sk ? tiadaSp++ : tiada++); continue; }
        const c = await penuh(c0.id);
        if (r) { kemas.push({ id: r.id, ...isi(c), tema: r.tema || c.tema, tajuk: r.tajuk || c.tajuk, ...(sumber ? {} : { sk_teks: c.sk_teks, sp_teks: c.sp_teks }) }); continue; }
        const ikut = sumber === "rpt";
        baru.push({ tarikh: t, minggu: m, jadual_id: j.id, masa_mula: j.masa_mula, masa_tamat: j.masa_tamat, kelas: j.kelas,
          subjek_id: j.subjek_id, subjek_nama: j.subjek_nama, bilangan_murid: j.bilangan_murid,
          tema: (ikut && rp?.tema) || c.tema, tajuk: (ikut && rp?.tajuk) || c.tajuk, sk_ids: ikut ? rp.sk_ids || [] : [], sp_ids: ikut ? rp.sp_ids || [] : [],
          sk_teks: ikut ? sk || c.sk_teks : c.sk_teks, sp_teks: ikut ? sp || c.sp_teks : c.sp_teks, ...isi(c) });
      }
      const nota = [program && T(`${program} slot hari program dilangkau`, `${program} programme-day slots skipped`),
        tiadaSp && T(`${tiadaSp} slot tiada contoh dengan SK/SP slot itu (guna Jana RPH)`, `${tiadaSp} slots have no example for their SK/SP (use Generate)`),
        tiada && T(`${tiada} slot tiada RPH cadangan`, `${tiada} slots have no suggestion`)].filter(Boolean).join(", ");
      const n = baru.length + kemas.length;
      if (!n) return toast(nota ? T(`Tiada RPH diisi. ${nota}.`, `Nothing filled. ${nota}.`) : T("Semua slot minggu ini sudah ada RPH", "Every slot this week already has a plan"));
      const apa = [baru.length && T(`cipta ${baru.length} draf baharu`, `create ${baru.length} new drafts`), kemas.length && T(`isi ${kemas.length} draf yang sudah ada SK/SP`, `fill ${kemas.length} drafts that already have SK/SP`)].filter(Boolean).join(T(" dan ", " and "));
      if (!confirm(T(`Guna RPH cadangan untuk ${apa}? SK dan SP slot dikekalkan; RPH lain tidak diubah.${nota ? `\n(${nota})` : ""}`, `Use suggested plans to ${apa}? Slot SK and SP are kept; other plans are not changed.${nota ? `\n(${nota})` : ""}`))) return;
      if (baru.length) semak(await sb.from("rph").insert(baru));
      for (const { id, ...x } of kemas) semak(await sb.from("rph").update(x).eq("id", id).eq("status", "draf"));
      toast(T(`${n} RPH diisi daripada RPH cadangan${nota ? `. ${nota}` : ""}`, `${n} plans filled from suggestions${nota ? `. ${nota}` : ""}`));
      LALUAN.minggu();
    }, b);
    return r0;
  };

  const gaya = document.createElement("style");
  gaya.textContent = `#dCadangan{width:min(760px,94vw);max-height:86vh;border:1px solid var(--garis);border-radius:18px;padding:0;color:var(--teks);background:var(--kad)}
#dCadangan::backdrop{background:rgba(30,30,60,.45)}
.rc-kepala{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:16px 18px 8px;border-bottom:1px solid var(--garis)}.rc-kepala h2{margin:0}.rc-kepala p{margin:2px 0 6px}
.rc-badan{padding:12px 18px 18px}.rc-alat{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.rc-alat select{width:auto;flex:0 1 260px;margin:0}.rc-alat input{flex:1 1 220px;margin:0}
.rc-item{display:flex;gap:12px;align-items:center;justify-content:space-between;border:1px solid var(--garis);border-radius:12px;padding:10px 12px;margin-bottom:8px}
.rc-item>div{min-width:0}.rc-item .kecil{overflow-wrap:anywhere}.rc-item .btn{flex:none}.rc-utama{border-color:var(--ungu);background:color-mix(in srgb,var(--ungu) 7%,var(--kad))}
.rc-nota{margin:-2px 0 10px}.rc-jalur{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:color-mix(in srgb,var(--ungu) 7%,var(--kad));border:1px dashed var(--ungu2);border-radius:12px;padding:8px 12px;margin-bottom:12px;font-size:.88rem}
@media(max-width:640px){.rc-item{flex-direction:column;align-items:stretch}.rc-item .btn{width:100%}}`;
  document.head.append(gaya);
})();
