/* Vyrvo RPH — Refleksi selepas kelas (#refleksi)
 * Senarai RPH yang kelasnya sudah tamat tetapi refleksi belum diisi, dengan borang pantas:
 * bilangan murid capai, ayat refleksi & tindakan susulan yang boleh dipilih dan diubah, atau "PdP tidak dilaksanakan".
 * Tab di RPH Mingguan dan notis di Utama memaparkan bilangan yang tertunggak.
 * Refleksi bukan kandungan PdP: RPH yang dihantar atau disahkan kekal statusnya (lihat private.kawal_rph).
 * bilangan_murid TIDAK dikemas kini di sini kerana ia akan membatalkan pengesahan.
 * Dimuatkan selepas pilihan.js dan sebelum utama-moden.js / halaman-moden.js.
 */
"use strict";
(() => {
  const EN = (() => { try { return window.I18N?.bahasa?.() === "en"; } catch { return false; } })();
  const T = (bm, en) => (EN ? en : bm);
  const subjekEn = (n) => /inggeris|english|\bDLP\b|mathematics|science/i.test(n || "");
  const AYAT = {
    bm: {
      refleksi: [["Tercapai", "Objektif pembelajaran tercapai. Murid aktif dan dapat menyiapkan tugasan."],
        ["Kebanyakan capai", "Kebanyakan murid mencapai objektif. Beberapa orang murid masih memerlukan bimbingan."],
        ["Sebahagian capai", "Sebahagian murid mencapai objektif. Murid yang lain belum menguasai kemahiran yang diajar."],
        ["Belum tercapai", "Objektif belum tercapai sepenuhnya. Pengajaran perlu diulang."],
        ["Masa tidak cukup", "Aktiviti tidak sempat disiapkan dalam masa yang diperuntukkan."]],
      susulan: [["Pengayaan", "Pengayaan: latihan tambahan yang lebih mencabar."], ["Latihan pengukuhan", "Pemulihan: latihan pengukuhan."],
        ["Bimbingan kumpulan kecil", "Pemulihan: bimbingan dalam kumpulan kecil."], ["Ulang pengajaran", "Pengajaran diulang pada PdP yang berikutnya."], ["Sambung aktiviti", "Aktiviti disambung pada PdP yang berikutnya."]],
    },
    en: {
      refleksi: [["Achieved", "The learning objectives were achieved. Pupils were active and completed the tasks."],
        ["Most achieved", "Most pupils achieved the objectives. A few pupils still need guidance."],
        ["Some achieved", "Some pupils achieved the objectives. The others have not yet mastered the skill."],
        ["Not yet achieved", "The objectives were not fully achieved. The lesson needs to be repeated."],
        ["Ran out of time", "The activities could not be completed in the time given."]],
      susulan: [["Enrichment", "Enrichment: more challenging exercises."], ["Reinforcement", "Remedial: reinforcement exercises."],
        ["Small group guidance", "Remedial: guidance in small groups."], ["Repeat lesson", "The lesson will be repeated in the next class."], ["Continue activity", "The activity will continue in the next class."]],
    },
  };
  const SEBAB = ["Mesyuarat", "Kursus / bengkel", "Program sekolah", "Cuti peristiwa", "Lawatan sambil belajar", "Sukan / kokurikulum", "Peperiksaan / ujian", "Guru bercuti sakit", "Guru bertugas luar", "Majlis rasmi sekolah"];

  const gaya = document.createElement("style");
  gaya.textContent = `.rf-tab{margin:0 0 14px}.rf-tab .rf-n{display:inline-block;min-width:20px;margin-left:6px;padding:0 7px;border-radius:99px;background:#FFD166;color:#3d2c00;font-size:.76rem;font-weight:700;text-align:center}
.rf-hari{margin:18px 0 8px;font-size:.95rem}
.rf-kad{border:1px solid var(--garis);border-radius:16px;background:var(--kad);margin:8px 0;overflow:hidden}
.rf-kad>summary{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:12px;align-items:center;padding:13px 16px;cursor:pointer;list-style:none;min-height:56px;box-sizing:border-box}
.rf-kad>summary::-webkit-details-marker{display:none}.rf-kad>summary:focus-visible{outline:3px solid var(--ungu);outline-offset:-3px;border-radius:16px}
.rf-kad>summary b{display:block}.rf-kad>summary .kecil{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rf-kad>summary em{font-style:normal;font-weight:700;font-size:.84rem;color:var(--ungu)}.rf-kad[open]>summary em{display:none}.rf-kad[open]{border-color:var(--ungu)}
.rf-isi{padding:2px 16px 16px;border-top:1px solid var(--garis)}
.rf-isi label{display:block;margin:14px 0 6px;font-weight:600;font-size:.88rem;color:var(--teks)}
.rf-bil{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.rf-bil input{width:84px;margin:0;text-align:center;font-size:1.05rem}
.rf-pilih{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 8px}
.rf-pilih button{font:inherit;font-size:.84rem;min-height:38px;padding:7px 14px;border-radius:99px;border:1px solid var(--garis);background:var(--kad);color:var(--teks);cursor:pointer}
.rf-pilih button[aria-pressed=true]{background:var(--ungu);border-color:var(--ungu);color:#fff}.rf-pilih button:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.rf-isi textarea{margin:0;min-height:70px}
.rf-isi .rf-tidak{display:flex;align-items:center;gap:10px;font-weight:500;cursor:pointer;margin-top:16px;min-height:32px}.rf-tidak input{width:20px;height:20px;margin:0;accent-color:var(--ungu)}
.rf-kosong{text-align:center;padding:34px 20px}.rf-kosong b{display:block;font-size:1.1rem;margin-bottom:6px}
@media(max-width:640px){.rf-kad>summary{grid-template-columns:54px minmax(0,1fr) auto;padding:12px}.rf-isi{padding:2px 12px 14px}.rf-isi .baris .btn{flex:1}}`;
  document.head.append(gaya);

  const kosong = (r) => !String(r.refleksi || "").trim() && !r.tidak_dilaksanakan;
  // RPH kelas yang sudah tamat dan belum ada refleksi (sesi ini, belum diarkib ke Drive)
  async function tertunggak() {
    const kini = new Date(), hariIni = iso(kini), jam = `${String(kini.getHours()).padStart(2, "0")}:${String(kini.getMinutes()).padStart(2, "0")}`;
    const mula = S.sesi?.mula || `${TAHUN}-01-01`; if (hariIni < mula) return [];
    const d = semak(await sb.from("rph").select("id,tarikh,masa_mula,masa_tamat,kelas,subjek_nama,tema,tajuk,bilangan_murid,murid_capai,murid_tidak_capai,refleksi,tindakan_susulan,tidak_dilaksanakan,status")
      .eq("user_id", S.user.id).gte("tarikh", mula).lte("tarikh", hariIni).is("diarkib_pada", null).eq("tidak_dilaksanakan", false).or("refleksi.is.null,refleksi.eq.")
      .order("tarikh", { ascending: false }).order("masa_mula").limit(500));
    return d.filter((r) => kosong(r) && !/^Program Pembentukan Karakter/i.test(r.subjek_nama || "") && (r.tarikh < hariIni || masa(r.masa_tamat || r.masa_mula) <= jam));
  }
  const tab = (aktif, n) => `<div class="tab rf-tab"><button type="button" class="${aktif === "minggu" ? "aktif" : ""}" data-rf="minggu">${T("RPH seminggu", "Weekly plans")}</button><button type="button" class="${aktif === "refleksi" ? "aktif" : ""}" data-rf="refleksi">${T("Refleksi selepas kelas", "After-class reflection")}${n ? `<span class="rf-n">${n}</span>` : ""}</button></div>`;
  const pasangTab = (akar) => akar.querySelectorAll("[data-rf]").forEach((b) => (b.onclick = () => (location.hash = "#" + b.dataset.rf)));

  function borang(r) {
    const a = AYAT[subjekEn(r.subjek_nama) ? "en" : "bm"], jum = r.bilangan_murid;
    return `<div class="rf-isi"><div data-laksana>
      <label for="c-${r.id}">${T("Bilangan murid mencapai objektif", "Pupils who achieved the objectives")}</label>
      <div class="rf-bil"><input type="number" inputmode="numeric" min="0" ${jum ? `max="${jum}"` : ""} id="c-${r.id}" data-capai value="${r.murid_capai ?? ""}">
        ${jum ? `<span>/ ${jum}</span><button type="button" class="btn kecil garis" data-semua>${T("Semua capai", "All achieved")}</button>` : `<span>${T("belum capai", "not yet")}</span><input type="number" inputmode="numeric" min="0" data-belum aria-label="${T("Bilangan murid belum capai", "Pupils not yet achieved")}" value="${r.murid_tidak_capai ?? ""}">`}</div>
      <label for="r-${r.id}">${T("Refleksi", "Reflection")}</label>
      <div class="rf-pilih" data-untuk="refleksi">${a.refleksi.map(([l, t]) => `<button type="button" aria-pressed="false" data-t="${esc(t)}">${l}</button>`).join("")}</div>
      <textarea id="r-${r.id}" data-refleksi placeholder="${T("Pilih ayat di atas atau tulis sendiri", "Choose above or write your own")}"></textarea>
      <label for="s-${r.id}">${T("Tindakan susulan (jika perlu)", "Follow-up (if needed)")}</label>
      <div class="rf-pilih" data-untuk="susulan">${a.susulan.map(([l, t]) => `<button type="button" aria-pressed="false" data-t="${esc(t)}">${l}</button>`).join("")}</div>
      <textarea id="s-${r.id}" data-susulan rows="2">${esc(r.tindakan_susulan)}</textarea></div>
      <div data-sebabkan hidden><label for="b-${r.id}">${T("Sebab kelas tidak berjalan", "Why the class did not run")}</label>
        <div class="rf-pilih" data-untuk="sebab">${SEBAB.map((x) => `<button type="button" aria-pressed="false" data-t="${esc(x)}">${esc(x)}</button>`).join("")}</div>
        <input id="b-${r.id}" data-sebab placeholder="${T("Pilih di atas atau tulis sebab lain", "Choose above or write another reason")}"></div>
      <label class="rf-tidak"><input type="checkbox" data-tidak> ${T("PdP tidak dilaksanakan", "Lesson not conducted")}</label>
      <div class="baris" style="margin-top:14px"><button type="button" class="btn" data-simpan>${T("Simpan", "Save")}</button><a class="btn garis" href="#rph?id=${r.id}">${T("Buka RPH", "Open plan")}</a></div></div>`;
  }

  LALUAN.refleksi = async () => {
    const senarai = await tertunggak(), kump = new Map(), hariIni = iso(new Date());
    senarai.forEach((r) => (kump.get(r.tarikh) || kump.set(r.tarikh, []).get(r.tarikh)).push(r));
    const kad = (r) => `<details class="rf-kad" data-id="${r.id}"><summary><span><b>${masa(r.masa_mula)}</b><span class="kecil">${masa(r.masa_tamat)}</span></span>
      <span style="min-width:0"><b>${esc(r.subjek_nama || "")} · ${esc(r.kelas || "")}</b><span class="kecil">${esc(r.tajuk || r.tema || "")}</span></span><em>${T("Isi", "Fill in")} ▾</em></summary></details>`;
    app().innerHTML = `<h1>${T("Refleksi selepas kelas", "After-class reflection")}</h1><p class="kecil">${T("Kelas yang sudah tamat dan belum ada refleksi.", "Classes that have ended without a reflection.")}</p>
      ${tab("refleksi", senarai.length)}<div id="rfSenarai">${[...kump].map(([t, rs]) => `<section data-tarikh><h3 class="rf-hari">${t === hariIni ? T("Hari ini", "Today") : esc(tarikhBM(t))}</h3>${rs.map(kad).join("")}</section>`).join("")}</div>
      <div class="kad rf-kosong" ${senarai.length ? "hidden" : ""}><b>${T("Tiada refleksi tertunggak", "No reflections outstanding")}</b>${T("Kelas akan muncul di sini selepas waktunya tamat.", "Classes appear here once they end.")}</div>`;
    const akar = app(); pasangTab(akar);
    const buka = (d) => {
      const r = senarai.find((x) => x.id === d.dataset.id); if (!r || d.querySelector(".rf-isi")) return;
      d.insertAdjacentHTML("beforeend", borang(r));
      const q = (s) => d.querySelector(s), capai = q("[data-capai]"), ruang = { refleksi: q("[data-refleksi]"), susulan: q("[data-susulan]"), sebab: q("[data-sebab]") };
      // Cip: tekan untuk tambah ayat, tekan lagi untuk buang. Sebab: satu pilihan sahaja.
      const tanda = (k) => d.querySelectorAll(`[data-untuk="${k}"] button`).forEach((b) => b.setAttribute("aria-pressed", ruang[k].value.includes(b.dataset.t)));
      d.querySelectorAll("[data-untuk]").forEach((g) => { const k = g.dataset.untuk; ruang[k].oninput = () => tanda(k);
        g.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const t = b.dataset.t, v = ruang[k].value;
          ruang[k].value = k === "sebab" ? t : v.includes(t) ? v.replace(t, "").replace(/ {2,}/g, " ").trim() : [v.trim(), t].filter(Boolean).join(" "); tanda(k); }; });
      const sm = q("[data-semua]"); if (sm) sm.onclick = () => { capai.value = r.bilangan_murid; };
      q("[data-tidak]").onchange = (e) => { q("[data-laksana]").hidden = e.target.checked; q("[data-sebabkan]").hidden = !e.target.checked; };
      q("[data-simpan]").onclick = (e) => cuba(async () => {
        let isi;
        if (q("[data-tidak]").checked) {
          const s = ruang.sebab.value.trim(); if (!s) throw new Error(T("Pilih sebab dahulu", "Choose a reason first"));
          isi = { tidak_dilaksanakan: true, sebab_tidak: s };
        } else {
          const ref = ruang.refleksi.value.trim(), n = capai.value === "" ? null : Number(capai.value), jum = r.bilangan_murid;
          if (!ref) throw new Error(T("Pilih atau tulis refleksi dahulu", "Choose or write a reflection first"));
          if (n != null && (!Number.isInteger(n) || n < 0 || (jum && n > jum))) throw new Error(jum ? T(`Bilangan murid mesti antara 0 dan ${jum}`, `Number must be between 0 and ${jum}`) : T("Semak bilangan murid", "Check the number of pupils"));
          const b = q("[data-belum]"), belum = n == null ? null : jum ? jum - n : b && b.value !== "" ? Math.max(0, Math.trunc(Number(b.value))) : null;
          isi = { murid_capai: n, murid_tidak_capai: belum, refleksi: ref, tindakan_susulan: ruang.susulan.value.trim() || null };
        }
        semak(await sb.from("rph").update(isi).eq("id", r.id).select("id").single());
        toast(T("Refleksi disimpan", "Reflection saved"));
        senarai.splice(senarai.indexOf(r), 1);
        const sek = d.closest("section"), seterusnya = d.nextElementSibling?.matches(".rf-kad") ? d.nextElementSibling : sek.nextElementSibling?.querySelector(".rf-kad");
        d.remove(); if (!sek.querySelector(".rf-kad")) sek.remove();
        const bil = akar.querySelector(".rf-n"); if (bil) { if (senarai.length) bil.textContent = senarai.length; else bil.remove(); }
        akar.querySelector(".rf-kosong").hidden = senarai.length > 0;
        if (seterusnya) { seterusnya.open = true; seterusnya.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      }, e.target);
    };
    akar.querySelectorAll(".rf-kad").forEach((d) => (d.ontoggle = () => { if (d.open) { akar.querySelectorAll(".rf-kad[open]").forEach((x) => { if (x !== d) x.open = false; }); buka(d); } }));
    const mula = akar.querySelector(`.rf-kad[data-id="${CSS.escape(param().id || "")}"]`) || akar.querySelector(".rf-kad"); if (mula) mula.open = true;
  };

  /* Tab di RPH Mingguan */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const [r0, n] = await Promise.all([asalMinggu(...a), tertunggak().then((x) => x.length).catch(() => 0)]);
    const bar = $("#bJana")?.closest(".baris"); if (!bar || $("#app .rf-tab")) return r0;
    bar.insertAdjacentHTML("afterend", tab("minggu", n)); pasangTab(app());
    return r0;
  };
  /* Notis di Utama */
  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const [r0, n] = await Promise.all([asalUtama(...a), tertunggak().then((x) => x.length).catch(() => 0)]);
    const hero = $("#app .ut-hero"); if (n && hero && !$("#app .rf-notis"))
      hero.insertAdjacentHTML("afterend", `<div class="ut-semak rf-notis"><div><b>${n} ${T("kelas", n === 1 ? "class" : "classes")}</b> ${T("belum ada refleksi", "without a reflection")}</div><a class="btn kecil" href="#refleksi">${T("Isi refleksi", "Fill in")}</a></div>`);
    return r0;
  };
  /* Menu: #refleksi ialah sebahagian daripada RPH Mingguan */
  const asalNav = binaNav;
  binaNav = function (...a) { const r = asalNav.apply(this, a); if (location.hash.startsWith("#refleksi")) $('#sisi a.sisi-item[href="#minggu"]')?.classList.add("aktif"); return r; };
})();
