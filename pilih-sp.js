/* Vyrvo RPH — Pilih SK dan SP terus pada kad RPH Mingguan, sebelum AI menulis.
 * - Sumber: RPT kelas itu (mana-mana minggu) atau DSKP subjek.
 * - Pilihan disimpan sebagai draf kosong (tajuk, SK, SP sahaja). "Jana RPH minggu ini" mengisi draf kosong seperti biasa.
 * - Boleh digunakan untuk satu waktu, semua waktu kelas itu, atau SP dibahagikan antara waktu.
 * Dipanggil oleh rph-plus.js (kad) dan model-pdp.js (nota waktu untuk AI).
 */
"use strict";
window.PILIH_SP = (() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
#dPilihSp{width:min(720px,calc(100vw - 24px));padding:0;max-height:min(880px,calc(100dvh - 24px));overflow:hidden}
#dPilihSp[open]{display:flex;flex-direction:column}
#dPilihSp header,#dPilihSp footer{padding:16px 20px;flex:none}#dPilihSp header{display:flex;justify-content:space-between;gap:12px;align-items:start;border-bottom:1px solid var(--garis)}
#dPilihSp footer{border-top:1px solid var(--garis)}#dPilihSp h2{margin:0;font-size:1.1rem}#dPilihSp header p{margin:3px 0 0;font-size:.86rem;color:var(--kelabu)}
#dPilihSp .ps-isi{padding:14px 20px;overflow:auto;flex:1;min-height:0}#dPilihSp label.ps-l{display:block;font-weight:600;font-size:.86rem;margin:12px 0 5px}
#dPilihSp .ps-isi :is(select,input[type=text],input[type=search]){width:100%;margin:0}
.ps-tab{display:flex;gap:4px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--kelabu) 12%,var(--kad))}
.ps-tab button{flex:1;border:0;background:none;font:inherit;font-weight:600;font-size:.88rem;color:var(--kelabu);padding:9px 10px;border-radius:9px;cursor:pointer}.ps-tab button[aria-pressed=true]{background:var(--kad);color:var(--teks);box-shadow:0 1px 4px rgba(20,24,60,.15)}
.ps-senarai{border:1px solid var(--garis);border-radius:12px;margin-top:6px;overflow:hidden}
.ps-senarai h4{margin:0;padding:9px 13px;font-size:.84rem;background:color-mix(in srgb,var(--ungu) 8%,var(--kad))}
.ps-senarai label{display:flex;gap:11px;align-items:flex-start;padding:10px 13px;margin:0;font-size:.89rem;font-weight:400;line-height:1.45;color:var(--teks);cursor:pointer;border-top:1px solid color-mix(in srgb,var(--garis) 60%,transparent)}
.ps-senarai label:has(:checked){background:color-mix(in srgb,var(--ungu) 7%,var(--kad))}.ps-senarai input{width:18px!important;height:18px;flex:none;margin:2px 0 0!important;accent-color:var(--ungu)}
.ps-senarai em{display:block;font-style:normal;font-size:.78rem;color:var(--kelabu)}.ps-kosong{padding:14px;color:var(--kelabu);font-size:.88rem;margin:0}
.ps-skop{display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 12px;padding:0;border:0}.ps-skop label{display:flex;gap:8px;align-items:center;margin:0;font-size:.88rem;color:var(--teks);font-weight:500;cursor:pointer}.ps-skop input{width:auto!important;margin:0;accent-color:var(--ungu)}
.ps-awas{margin:0 0 12px;padding:9px 12px;border-radius:10px;background:#FFF4D6;color:#6B4300;font-size:.84rem}
#dPilihSp footer .baris{gap:8px;flex-wrap:wrap}
@media(max-width:640px){#dPilihSp header,#dPilihSp footer,#dPilihSp .ps-isi{padding-left:15px;padding-right:15px}#dPilihSp footer .btn{justify-content:center;text-align:center}#dPilihSp footer .btn:first-child{flex:1 1 100%}}`;
  document.head.append(gaya);

  const en = () => window.I18N?.bahasa?.() === "en", T = (bm, e) => (en() ? e : bm);
  const PPK = /^Program Pembentukan Karakter/i;
  const ikutSlot = (a, b) => a.tarikh.localeCompare(b.tarikh) || masa(a.masa_mula).localeCompare(masa(b.masa_mula));
  const samaKelas = (a, b) => a.kelas === b.kelas && (a.subjek_id && b.subjek_id ? a.subjek_id === b.subjek_id : a.subjek_nama === b.subjek_nama);

  // Draf yang belum ada isi (hanya tajuk, SK dan SP): AI akan mengisinya
  const kosong = (r) => r.status === "draf" && !["objektif", "kriteria_kejayaan", "set_induksi", "penutup"].some((k) => r[k]?.trim()) &&
    !(r.aktiviti || []).some((x) => (x.isi || "").split("\n").some((l) => l.replace(/^[^:]*:\s*/, "").trim()));
  // Kelas program (minggu pertama / transisi) dan Karakter tidak menggunakan pilihan SK/SP
  const boleh = (x) => !PPK.test(x.subjek_nama || "") && !/^Program (Minggu Pertama|Transisi)/.test(x.tema || "") && !MINGGU_PERTAMA.pada(x.tarikh, x.kelas, x.subjek_id);

  /* Pecahkan teks SP dalam RPT kepada item yang boleh ditanda. Tajuk kecil ("…:", "1.1 …") kekal bersama itemnya. */
  function pecah(sp, sk) {
    const skB = new Set(String(sk || "").split("\n").map((l) => l.replace(/\s+/g, "").toLowerCase()).filter(Boolean)), out = [];
    let kepala = [];
    const baris = String(sp || "").split("\n").map((l) => l.trim());
    baris.forEach((l, i) => {
      if (!l) { if (kepala.length > 1) kepala = kepala.slice(0, 1); return; }
      const lepas = baris.slice(i + 1).find(Boolean) || "";
      if (/^[A-Z][A-Z ]{2,24}$/.test(l) && lepas) { kepala = [l]; return; } // cth. "HP PKJR"
      const ialahSk = skB.has(l.replace(/\s+/g, "").toLowerCase()) || /^\d+\.\d+(?![.\d])/.test(l), anak = /^\(?[ivx]+\)|^\([a-z]\)/i.test(l);
      if (ialahSk && lepas) { kepala = [l]; return; }
      if (anak && out.length) { out[out.length - 1].teks += "\n" + l; return; }
      if (/:$/.test(l) && lepas && !/^\(?[ivx]+\)|^\([a-z]\)/i.test(lepas)) { kepala = [...kepala.filter((k) => !/:$/.test(k)), l]; return; }
      out.push({ kepala, teks: l });
    });
    return out;
  }
  // Sesetengah RPT hanya menyenaraikan kod SP ("1.1.1"): ambil ayatnya daripada DSKP
  function lengkap(item, senarai) {
    const KOD = /^\d+(?:\.\d+){2}$/, kod = [...new Set(item.map((x) => x.teks.trim()).filter((t) => KOD.test(t)))]; if (!kod.length) return item;
    const ada = new Map(); senarai.forEach((k) => k.dskp_sp.forEach((p) => kod.includes(p.kod) && !ada.has(p.kod) && ada.set(p.kod, { kepala: [`${k.kod} ${k.huraian}`], teks: `${p.kod} ${p.huraian}` })));
    return ada.size === kod.length ? [...ada.values()] : item;
  }
  const gabung = (item) => { const out = []; let lama = []; item.forEach((x) => { x.kepala.forEach((k, i) => { if (lama[i] !== k || (i && lama[0] !== x.kepala[0])) out.push(k); }); lama = x.kepala; out.push(x.teks); }); return out.join("\n"); };
  // SK yang berkaitan dengan SP dipilih sahaja, jika kodnya boleh dipadankan
  function skBagi(sk, item) {
    const kod = new Set(item.flatMap((x) => [x.teks, ...x.kepala]).map((l) => l.match(/^(\d+\.\d+)/)?.[1]).filter(Boolean));
    const baris = String(sk || "").split("\n").filter((l) => l.trim()), padan = baris.filter((l) => kod.has(l.match(/^\s*(\d+\.\d+)/)?.[1]));
    return (padan.length ? padan : baris).join("\n") || null;
  }
  // Bahagi item berturutan kepada n waktu; jika item kurang daripada waktu, item terakhir disambung
  const bahagi = (item, n) => Array.from({ length: n }, (_, i) => (item.length >= n ? item.slice(Math.floor((i * item.length) / n), Math.floor(((i + 1) * item.length) / n)) : [item[Math.floor((i * item.length) / n)]]));

  async function buka(x, minggu, semula) {
    const waktu = minggu.filter((y) => samaKelas(y, x) && boleh(y)).sort(ikutSlot), sasar = waktu.filter((y) => y.baru || y.kosong);
    const [rpt, senarai] = await Promise.all([
      sb.from("rpt").select("minggu,tema,tajuk,sk_teks,sp_teks,sk_ids,sp_ids").eq("user_id", S.user.id).eq("tahun", TAHUN).eq("kelas", x.kelas).eq("subjek_nama", x.subjek_nama).order("minggu").then(semak),
      dskp(x.subjek_id)]);
    const adaRpt = rpt.filter((r) => (r.sp_teks || "").trim() && !/^(minggu orientasi|orientation week)/i.test(r.tajuk || r.tema || ""));
    const m = x.minggu, rM = adaRpt.find((r) => r.minggu === m);
    let sumber = rM || (adaRpt.length && !senarai.length) ? "rpt" : "dskp", mR = (rM || adaRpt.find((r) => r.minggu > m) || adaRpt[0])?.minggu, skD = "", tajukSendiri = false;
    const pilihD = new Map(); // id SP → { sk, sp }
    const isiLama = !x.baru && !x.kosong;
    (x.sp_ids || []).forEach((id) => senarai.forEach((k) => k.dskp_sp.forEach((p) => p.id === id && pilihD.set(id, { k, p }))));
    if (pilihD.size) { sumber = "dskp"; skD = [...pilihD.values()][0].k.id; }
    skD ||= senarai[0]?.id || "";

    let d = $("#dPilihSp"); if (!d) { d = document.createElement("dialog"); d.id = "dPilihSp"; d.className = "dialog"; document.body.append(d); }
    const ke = waktu.findIndex((y) => y === x) + 1, hari = (t) => new Date(t + "T00:00:00").toLocaleDateString(en() ? "en-GB" : "ms-MY", { weekday: "long", day: "numeric", month: "short" });
    d.innerHTML = `<header><div><h2>${esc(x.subjek_nama)}, ${esc(x.kelas)}</h2><p>${esc(hari(x.tarikh))}, ${masa(x.masa_mula)}${waktu.length > 1 ? ` · ${T(`waktu ${ke} daripada ${waktu.length} minggu ini`, `lesson ${ke} of ${waktu.length} this week`)}` : ""}</p></div>
        <button type="button" class="btn kecil garis" data-tutup aria-label="${T("Tutup", "Close")}">✕</button></header>
      <div class="ps-isi"><div class="ps-tab"><button type="button" data-sumber="rpt">${T("Daripada RPT", "From yearly plan")}</button><button type="button" data-sumber="dskp">${T("Daripada DSKP", "From DSKP")}</button></div><div id="psBadan"></div></div>
      <footer>${isiLama ? `<p class="ps-awas">${T("RPH ini sudah ada isi. Jika disimpan, objektif dan aktiviti lama dibuang, dan AI menulisnya semula apabila anda tekan Jana (1 token).", "This plan already has content. Saving removes the old objectives and activities, and AI rewrites them when you press Generate (1 token).")}</p>` : ""}
        ${!isiLama && sasar.length > 1 ? `<fieldset class="ps-skop"><label><input type="radio" name="psSkop" value="satu" checked>${T("Waktu ini sahaja", "This lesson only")}</label>
          <label><input type="radio" name="psSkop" value="sama">${T(`Sama untuk ${sasar.length} waktu`, `Same for ${sasar.length} lessons`)}</label><label><input type="radio" name="psSkop" value="bahagi">${T(`Bahagikan SP kepada ${sasar.length} waktu`, `Split SP across ${sasar.length} lessons`)}</label></fieldset>` : ""}
        <div class="baris"><button type="button" class="btn" id="psSimpan">${T("Simpan pilihan", "Save choice")}</button>
        ${x.kosong ? `<button type="button" class="btn garis" id="psAsal">${T("Kembali ikut RPT", "Back to yearly plan")}</button>` : ""}
        <a class="btn garis" href="${x.id && !x.baru ? `#rph?id=${x.id}` : `#rph?jadual=${x.jadual_id}&t=${x.tarikh}`}" data-tutup>${isiLama ? T("Buka RPH", "Open plan") : T("Tulis sendiri", "Write it myself")}</a></div></footer>`;
    d.querySelectorAll("[data-tutup]").forEach((b) => b.addEventListener("click", () => d.close()));
    const badan = d.querySelector("#psBadan");
    let item = [], tanda = new Set();

    const tajukAuto = () => (sumber === "rpt" ? rpt.find((r) => r.minggu === mR)?.tajuk || "" : [...new Map([...pilihD.values()].map(({ k }) => [k.id, `${k.kod} ${k.huraian}`])).values()].join("; "));
    const setTajuk = () => { const t = d.querySelector("#psTajuk"); if (t && !tajukSendiri) t.value = tajukAuto(); };
    const medanTajuk = () => `<label class="ps-l" for="psTajuk">${T("Tajuk", "Topic")}</label><input type="text" id="psTajuk">`;
    function lukisSp() {
      const q = (d.querySelector("#psCari")?.value || "").trim().toLowerCase(), k0 = senarai.find((k) => k.id === skD);
      const papar = q ? senarai.map((k) => [k, k.dskp_sp.filter((p) => `${p.kod} ${p.huraian} ${k.kod} ${k.huraian}`.toLowerCase().includes(q))]).filter((y) => y[1].length).slice(0, 30)
        : [...new Map([k0, ...[...pilihD.values()].map((y) => y.k)].filter(Boolean).map((k) => [k.id, [k, k === k0 ? k.dskp_sp : k.dskp_sp.filter((p) => pilihD.has(p.id))]])).values()];
      d.querySelector("#psSp").innerHTML = papar.map(([k, sp]) => `<h4>${esc(k.kod)} ${esc(k.huraian)}</h4>${sp.map((p) => `<label><input type="checkbox" data-p="${p.id}" ${pilihD.has(p.id) ? "checked" : ""}><span><b>${esc(p.kod)}</b> ${nl(p.huraian)}</span></label>`).join("")}`).join("") || `<p class="ps-kosong">${T("Tiada padanan.", "No match.")}</p>`;
    }
    function lukis() {
      d.querySelectorAll("[data-sumber]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sumber === sumber));
      if (sumber === "rpt") {
        const r = rpt.find((y) => y.minggu === mR); item = lengkap(pecah(r?.sp_teks, r?.sk_teks), senarai); tanda = new Set(item.map((_, i) => i));
        let lama = "";
        badan.innerHTML = adaRpt.length ? `<label class="ps-l" for="psM">${T("Minggu dalam RPT", "Week in yearly plan")}</label><select id="psM" class="no-i18n">${adaRpt.map((y) => `<option value="${y.minggu}" ${y.minggu === mR ? "selected" : ""}>M${y.minggu}${y.minggu === m ? T(" (minggu ini)", " (this week)") : ""} · ${esc((y.tajuk || y.tema || "-").slice(0, 90))}</option>`).join("")}</select>
          ${medanTajuk()}<label class="ps-l">${T("SP yang diajar", "SP to teach")}</label><div class="ps-senarai">${item.map((y, i) => { const h = y.kepala.join(" · "), ada = h && h !== lama; lama = h; return `${ada ? `<h4>${esc(h)}</h4>` : ""}<label><input type="checkbox" data-i="${i}" checked><span>${nl(y.teks)}</span></label>`; }).join("")}</div>`
          : `<p class="ps-kosong">${T("Tiada RPT bagi kelas ini. Pilih daripada DSKP.", "No yearly plan for this class. Choose from DSKP.")}</p>`;
      } else {
        const unit = new Map(); senarai.forEach((k) => { const u = [k.tema, k.unit].filter(Boolean).join(" · ") || "DSKP"; (unit.get(u) || unit.set(u, []).get(u)).push(k); });
        badan.innerHTML = senarai.length ? `<label class="ps-l" for="psSk">SK</label><select id="psSk" class="no-i18n">${[...unit].map(([u, ks]) => `<optgroup label="${esc(u)}">${ks.map((k) => `<option value="${k.id}" ${k.id === skD ? "selected" : ""}>${esc(k.kod)} ${esc(k.huraian.slice(0, 100))}</option>`).join("")}</optgroup>`).join("")}</select>
          <input type="search" id="psCari" style="margin-top:8px" placeholder="${T("Cari SP, cth. 2.4.1 atau bahagi", "Search SP, e.g. 2.4.1 or division")}"><label class="ps-l">SP</label><div class="ps-senarai" id="psSp"></div>${medanTajuk()}`
          : `<p class="ps-kosong">${T("DSKP subjek ini belum dimuatkan. Pilih daripada RPT.", "DSKP for this subject is not available. Choose from the yearly plan.")}</p>`;
        if (senarai.length) lukisSp();
      }
      setTajuk();
    }
    d.onclick = (e) => { const b = e.target.closest("[data-sumber]"); if (b) { sumber = b.dataset.sumber; tajukSendiri = false; lukis(); } };
    d.oninput = (e) => { if (e.target.id === "psTajuk") tajukSendiri = true; if (e.target.id === "psCari") lukisSp(); };
    d.onchange = (e) => {
      const c = e.target;
      if (c.id === "psM") { mR = +c.value; tajukSendiri = false; lukis(); }
      else if (c.id === "psSk") { skD = c.value; d.querySelector("#psCari").value = ""; lukisSp(); }
      else if (c.dataset.i) c.checked ? tanda.add(+c.dataset.i) : tanda.delete(+c.dataset.i);
      else if (c.dataset.p) { const k = senarai.find((y) => y.dskp_sp.some((p) => p.id === c.dataset.p)); c.checked ? pilihD.set(c.dataset.p, { k, p: k.dskp_sp.find((p) => p.id === c.dataset.p) }) : pilihD.delete(c.dataset.p); setTajuk(); }
    };
    lukis();

    d.querySelector("#psSimpan").onclick = (e) => cuba(async () => {
      const rptM = rpt.find((r) => r.minggu === mR), semua = sumber === "rpt" ? item.filter((_, i) => tanda.has(i)) : senarai.flatMap((k) => k.dskp_sp.filter((p) => pilihD.has(p.id)).map((p) => ({ k, p })));
      if (!semua.length) throw new Error(T("Pilih sekurang-kurangnya satu SP", "Choose at least one SP"));
      const skop = d.querySelector('[name="psSkop"]:checked')?.value || "satu", tajuk = d.querySelector("#psTajuk").value.trim();
      const ke = skop === "satu" ? [x] : sasar, kumpulan = skop === "bahagi" ? bahagi(semua, ke.length) : ke.map(() => semua);
      const isi = (g) => {
        if (sumber === "rpt") return { tema: rptM?.tema || null, tajuk: tajuk || null, sk_teks: skBagi(rptM?.sk_teks, g) || tajuk || null, sp_teks: gabung(g), sk_ids: [], sp_ids: [] };
        const sk = [...new Set(g.map((y) => y.k))], auto = sk.map((k) => `${k.kod} ${k.huraian}`).join("; ");
        return { tema: sk[0].tema || null, tajuk: (tajukSendiri && tajuk) || auto, sk_ids: sk.map((k) => k.id), sp_ids: g.map((y) => y.p.id), ...(({ sk: a, sp: b }) => ({ sk_teks: a, sp_teks: b }))(teksSkSp(senarai, sk.map((k) => k.id), g.map((y) => y.p.id))) };
      };
      const baru = [];
      for (const [i, y] of ke.entries()) {
        const v = isi(kumpulan[i]);
        if (y.baru) baru.push({ tarikh: y.tarikh, minggu: m, jadual_id: y.jadual_id, masa_mula: y.masa_mula, masa_tamat: y.masa_tamat, kelas: y.kelas, subjek_id: y.subjek_id, subjek_nama: y.subjek_nama, bilangan_murid: y.bilangan_murid ?? null, ...v });
        else semak(await sb.from("rph").update({ ...v, ...(isiLama ? { objektif: null, kriteria_kejayaan: null, set_induksi: null, penutup: null, aktiviti: [] } : {}) }).eq("id", y.id).eq("user_id", S.user.id));
      }
      if (baru.length) semak(await sb.from("rph").insert(baru));
      d.close(); toast(T(`Pilihan disimpan untuk ${ke.length} waktu`, `Saved for ${ke.length} lesson${ke.length > 1 ? "s" : ""}`)); await semula();
    }, e.target);
    const bA = d.querySelector("#psAsal"); if (bA) bA.onclick = (e) => cuba(async () => {
      semak(await sb.from("rph").delete().eq("id", x.id).eq("user_id", S.user.id).eq("status", "draf").is("objektif", null));
      d.close(); toast(T("Kembali ikut RPT", "Back to yearly plan")); await semula();
    }, e.target);
    if (!d.open) d.showModal();
    badan.parentElement.scrollTop = 0;
  }

  /* Nota untuk AI: waktu ke berapa dan apa yang diajar pada waktu lain, supaya RPH bersambung dan tidak berulang */
  function nota(r, semua, bi) {
    const hari = (t) => new Date(t + "T00:00:00").getDay(), slot = S.jadual.filter((j) => samaKelas(j, r)).sort((a, b) => hariSekolah().indexOf(a.hari) - hariSekolah().indexOf(b.hari) || masa(a.masa_mula).localeCompare(masa(b.masa_mula)));
    const ke = slot.findIndex((j) => j.hari === hari(r.tarikh) && masa(j.masa_mula) === masa(r.masa_mula)) + 1; if (!ke || slot.length < 2) return undefined;
    const lain = semua.filter((y) => y.id !== r.id && samaKelas(y, r) && ikutSlot(y, r) < 0), sama = semua.some((y) => y.id !== r.id && samaKelas(y, r) && y.sp_teks === r.sp_teks);
    const dulu = lain.filter((y) => y.sp_teks !== r.sp_teks).map((y) => String(y.sp_teks || "").replace(/\s+/g, " ").slice(0, 160)).join(" | ");
    return bi ? `This is lesson ${ke} of ${slot.length} for this class this week.${sama ? ` Other lessons share the same learning standards: cover only the part that suits lesson ${ke} (early lessons introduce, later lessons practise and apply) and use different activities.` : ""}${dulu ? ` Already taught earlier this week: ${dulu}. Build on it, do not repeat it.` : ""}`
      : `Ini waktu ${ke} daripada ${slot.length} bagi kelas ini minggu ini.${sama ? ` Waktu lain menggunakan SP yang sama: ajar bahagian yang sesuai untuk waktu ${ke} sahaja (waktu awal memperkenalkan, waktu akhir latihan dan aplikasi) dengan aktiviti yang berbeza.` : ""}${dulu ? ` Sudah diajar awal minggu ini: ${dulu}. Sambung daripadanya, jangan ulang.` : ""}`;
  }
  return { buka, boleh, kosong, nota, pecah, lengkap, gabung, bahagi, skBagi };
})();
