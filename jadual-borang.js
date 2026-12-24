/* Vyrvo RPH — borang "Tambah waktu mengajar" yang lebih mesra.
 * - Hari: butang (boleh pilih banyak, "Semua hari") menggantikan senarai Ctrl.
 * - Masa mula: butang masa cepat + input masa. Tempoh: 30/60/90/120 minit (masa tamat dikira sendiri).
 * - Bilangan murid diisi sendiri ikut kelas. Kelas, subjek & tempoh terakhir diingati selepas Tambah.
 * - Senarai jadual: kad berwarna ikut subjek, butang Ubah & Padam.
 * Dimuat selepas app.js, jadual-ai.js dan sebelum kelas.js (kelas.js menukar #jKelas kepada senarai kelas).
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
.jb-cip{display:flex;flex-wrap:wrap;gap:6px}
.jb-cip button{border:1.5px solid var(--garis);background:var(--kad);color:var(--teks);border-radius:999px;padding:7px 13px;font:600 .82rem Sora,sans-serif;cursor:pointer;transition:background .12s,border-color .12s}
.jb-cip button:hover{border-color:var(--ungu2)}
.jb-cip button.pilih{background:var(--ungu);border-color:var(--ungu);color:#fff}
.jb-cip button.lain{border-style:dashed;color:var(--ungu)}
.jb-masa{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.jb-ringkas{margin-top:8px;font-size:.85rem;color:var(--kelabu)}
.jb-ringkas b{color:var(--teks)}
.jb-hari{display:grid;grid-template-columns:repeat(var(--n,5),minmax(150px,1fr));gap:10px;overflow-x:auto}
.jb-hari>div{background:color-mix(in srgb,var(--ungu) 4%,var(--kad));border-radius:16px;padding:10px;min-height:80px}
.jb-hari h4{margin:0 0 8px;font-size:.85rem;display:flex;justify-content:space-between}
.jb-hari h4 span{color:var(--kelabu);font-weight:500}
.jb-slot{border-radius:12px;padding:8px 10px;margin-bottom:6px;color:#fff;font-size:.8rem;line-height:1.35;position:relative}
.jb-slot b{display:block;font-size:.86rem}
.jb-slot .masa{opacity:.9}
.jb-slot .aksi{display:flex;gap:4px;margin-top:6px}
.jb-slot .aksi button{border:0;background:rgba(255,255,255,.22);color:#fff;border-radius:8px;padding:3px 9px;font:600 .72rem Sora,sans-serif;cursor:pointer}
.jb-slot .aksi button:hover{background:rgba(255,255,255,.35)}
.jb-kosong{font-size:.8rem;color:var(--kelabu);text-align:center;padding:12px 0}
@media (max-width:700px){.jb-masa{grid-template-columns:1fr}.jb-hari{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  const WARNA = ["#7C6CE6", "#3E8ED0", "#2FA58B", "#E0A43A", "#E07A7A", "#C16BD8", "#4BAF7A", "#5B6BC9", "#D9825B", "#3AA7B5"];
  const peta = {};
  const warna = (j) => (peta[j.subjek_id || j.subjek_nama] ||= WARNA[Object.keys(peta).length % WARNA.length]);
  const minit = (t) => { const [h, m] = String(t || "0:0").slice(0, 5).split(":").map(Number); return h * 60 + m; };
  const jam = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const kunci = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const TEMPOH = [30, 60, 90, 120];
  const INGAT = "vyrvo-jadual-ingat";
  const ingat = () => { try { return JSON.parse(sessionStorage.getItem(INGAT) || "{}"); } catch { return {}; } };
  const simpanIngat = (o) => { try { sessionStorage.setItem(INGAT, JSON.stringify(o)); } catch { /* */ } };
  let ubahId = null;

  function masaCepat() {
    // Masa mula yang pernah digunakan + setiap 30 minit 07:30–13:00
    const set = new Set(S.jadual.map((j) => masa(j.masa_mula)));
    for (let t = minit("07:30"); t <= minit("13:00"); t += 30) set.add(jam(t));
    return [...set].sort();
  }

  function tingkatkan() {
    const kad = $$("#app .kad").find((k) => /Tambah waktu mengajar/.test(k.querySelector("h2")?.textContent || ""));
    if (!kad || kad.dataset.jb) return;
    kad.dataset.jb = "1";
    const hs = hariSekolah(), sel = $("#jHari"), mula = $("#jMula"), tamat = $("#jTamat");
    const im = ingat();

    // ---- Hari ----
    const hariKotak = sel.parentElement;
    sel.hidden = true; hariKotak.querySelector(".kecil")?.remove();
    hariKotak.insertAdjacentHTML("beforeend", `<div class="jb-cip" id="jbHari">${hs.map((h) => `<button type="button" data-h="${h}">${HARI[h]}</button>`).join("")}<button type="button" class="lain" id="jbSemua">Semua hari</button></div>`);
    const segerakHari = () => {
      const pilih = new Set([...sel.options].filter((o) => o.selected).map((o) => o.value));
      $$("#jbHari [data-h]").forEach((b) => b.classList.toggle("pilih", pilih.has(b.dataset.h)));
      $("#jbSemua").textContent = pilih.size === hs.length ? "Kosongkan" : "Semua hari";
      ringkas();
    };
    $$("#jbHari [data-h]").forEach((b) => (b.onclick = () => { const o = [...sel.options].find((x) => x.value === b.dataset.h); o.selected = !o.selected; segerakHari(); }));
    $("#jbSemua").onclick = () => { const semua = [...sel.options].every((o) => o.selected); [...sel.options].forEach((o) => (o.selected = !semua)); segerakHari(); };

    // ---- Masa mula + tempoh ----
    const masaKotak = mula.parentElement;
    let tempoh = im.tempoh || 60;
    masaKotak.innerHTML = `<label>Masa mula</label><div class="jb-cip" id="jbMula">${masaCepat().map((t) => `<button type="button" data-t="${t}">${t}</button>`).join("")}</div>
      <div class="jb-masa" style="margin-top:8px"><div><label style="margin-top:0">Atau taip masa mula</label></div><div><label style="margin-top:0">Masa tamat</label></div></div>
      <div class="jb-masa"><div id="jbMulaIn"></div><div id="jbTamatIn"></div></div>
      <label>Tempoh</label><div class="jb-cip" id="jbTempoh">${TEMPOH.map((n) => `<button type="button" data-m="${n}">${n} minit</button>`).join("")}</div>`;
    $("#jbMulaIn").appendChild(mula); $("#jbTamatIn").appendChild(tamat);
    if (im.mulaSeterus) mula.value = im.mulaSeterus;
    const kiraTamat = () => { if (mula.value) tamat.value = jam(minit(mula.value) + tempoh); segerakMasa(); };
    const segerakMasa = () => {
      $$("#jbMula [data-t]").forEach((b) => b.classList.toggle("pilih", b.dataset.t === mula.value));
      const t = minit(tamat.value) - minit(mula.value);
      $$("#jbTempoh [data-m]").forEach((b) => b.classList.toggle("pilih", +b.dataset.m === t));
      ringkas();
    };
    $$("#jbMula [data-t]").forEach((b) => (b.onclick = () => { mula.value = b.dataset.t; kiraTamat(); }));
    $$("#jbTempoh [data-m]").forEach((b) => (b.onclick = () => { tempoh = +b.dataset.m; kiraTamat(); }));
    mula.addEventListener("change", kiraTamat);
    tamat.addEventListener("change", () => { const t = minit(tamat.value) - minit(mula.value); if (t > 0) tempoh = t; segerakMasa(); });
    kiraTamat();

    // ---- Kelas, murid, subjek ----
    const isiMurid = () => {
      const k = $("#jKelas")?.value?.trim();
      const m = S.jadual.find((j) => kunci(j.kelas) === kunci(k) && j.bilangan_murid)?.bilangan_murid;
      if (m && !$("#jMurid").value) $("#jMurid").value = m;
    };
    document.addEventListener("change", (e) => { if (e.target.id === "jKelas") { $("#jMurid").value = ""; isiMurid(); ringkas(); } if (e.target.id === "jSub") ringkas(); });
    // Pulihkan pilihan terakhir (selepas kelas.js menukar #jKelas kepada senarai)
    setTimeout(() => {
      const k = $("#jKelas");
      if (im.kelas && k) { k.value = im.kelas; k.dispatchEvent(new Event("change", { bubbles: true })); }
      if (im.subjek && $("#jSub")) $("#jSub").value = im.subjek;
      isiMurid(); ringkas();
    }, 60);

    // ---- Ringkasan & butang ----
    const btn = $("#bTambahJ");
    btn.insertAdjacentHTML("beforebegin", `<div class="jb-ringkas" id="jbRingkas"></div>`);
    btn.insertAdjacentHTML("afterend", ` <button class="btn garis" type="button" id="jbBatalUbah" style="display:none">Batal ubah</button>`);
    function ringkas() {
      const el = $("#jbRingkas"); if (!el) return;
      const hari = [...sel.options].filter((o) => o.selected).map((o) => HARI[+o.value]);
      const k = $("#jKelas")?.value?.trim(), s = $("#jSub")?.selectedOptions?.[0];
      const sub = s && s.value ? s.textContent.replace(/\s*\(.*\)$/, "") : "";
      el.innerHTML = hari.length && k && sub ? `Akan ${ubahId ? "dikemas kini" : "ditambah"}: <b>${esc(k)} · ${esc(sub)}</b>, ${esc(hari.join(", "))}, <b>${esc(mula.value)}–${esc(tamat.value)}</b>` : "Pilih hari, masa, kelas dan subjek.";
    }
    // Ingat pilihan selepas Tambah (jalankan sebelum pengendali asal yang memuat semula halaman)
    btn.addEventListener("click", () => {
      simpanIngat({ kelas: $("#jKelas")?.value, subjek: $("#jSub")?.value, tempoh, mulaSeterus: tamat.value });
    }, true);
    segerakHari();

    // ---- Mod ubah ----
    if (ubahId) {
      const j = S.jadual.find((x) => x.id === ubahId);
      if (j) {
        kad.querySelector("h2").textContent = "Ubah waktu mengajar";
        [...sel.options].forEach((o) => (o.selected = +o.value === j.hari)); segerakHari();
        mula.value = masa(j.masa_mula); tamat.value = masa(j.masa_tamat); tempoh = minit(tamat.value) - minit(mula.value); segerakMasa();
        $("#jMurid").value = j.bilangan_murid || "";
        setTimeout(() => {
          const k = $("#jKelas"); if (k) { if (![...(k.options || [])].some((o) => o.value === j.kelas) && k.tagName === "SELECT") k.insertAdjacentHTML("afterbegin", `<option value="${esc(j.kelas)}">${esc(j.kelas)}</option>`); k.value = j.kelas; k.dispatchEvent(new Event("change", { bubbles: true })); }
          $("#jSub").value = j.subjek_id || ""; $("#jMurid").value = j.bilangan_murid || ""; ringkas();
        }, 80);
        btn.textContent = "Simpan perubahan";
        const baru = btn.cloneNode(true); btn.replaceWith(baru);
        baru.onclick = (e) => cuba(async () => {
          const hari = [...sel.options].filter((o) => o.selected).map((o) => +o.value), sid = $("#jSub").value, kelas = $("#jKelas").value.trim();
          if (hari.length !== 1) throw new Error("Pilih satu hari sahaja semasa mengubah");
          if (!sid || !kelas) throw new Error("Pilih kelas dan subjek");
          if (minit(tamat.value) <= minit(mula.value)) throw new Error("Masa tamat mesti selepas masa mula");
          const sub = S.subjek.find((s) => s.id === sid);
          semak(await sb.from("jadual").update({ hari: hari[0], masa_mula: mula.value, masa_tamat: tamat.value, kelas, subjek_id: sid, subjek_nama: sub.nama, bilangan_murid: +$("#jMurid").value || null }).eq("id", ubahId));
          ubahId = null;
          S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula")); toast("Jadual dikemas kini"); LALUAN.jadual();
        }, e.currentTarget);
        $("#jbBatalUbah").style.display = "";
        $("#jbBatalUbah").onclick = () => { ubahId = null; LALUAN.jadual(); };
        kad.scrollIntoView({ behavior: "smooth", block: "start" });
      } else ubahId = null;
    }
  }

  function senarai() {
    const jadualKad = $("#app table.jadual-minggu")?.closest(".kad");
    if (!jadualKad) return;
    const hs = hariSekolah();
    const jum = (h) => S.jadual.filter((j) => j.hari === h).reduce((a, j) => a + Math.max(0, minit(j.masa_tamat) - minit(j.masa_mula)), 0);
    jadualKad.style.overflow = "visible";
    jadualKad.innerHTML = `<h2>Jadual minggu saya</h2>
      <p class="kecil" style="margin-top:-4px">${S.jadual.length} waktu mengajar seminggu · ${Math.round(S.jadual.reduce((a, j) => a + Math.max(0, minit(j.masa_tamat) - minit(j.masa_mula)), 0) / 60 * 10) / 10} jam</p>
      <div class="jb-hari" style="--n:${hs.length}">${hs.map((h) => {
        const isi = S.jadual.filter((j) => j.hari === h).sort((a, b) => minit(a.masa_mula) - minit(b.masa_mula));
        return `<div><h4>${HARI[h]} <span>${isi.length ? Math.round(jum(h) / 6) / 10 + " j" : ""}</span></h4>${isi.map((j) => `<div class="jb-slot" style="background:${warna(j)}">
          <b>${esc(j.kelas)}</b>${esc(j.subjek_nama || "")}<div class="masa">${masa(j.masa_mula)}–${masa(j.masa_tamat)}${j.bilangan_murid ? ` · ${j.bilangan_murid} murid` : ""}</div>
          <div class="aksi"><button type="button" data-ubah="${j.id}">Ubah</button><button type="button" data-padam="${j.id}">Padam</button></div></div>`).join("") || `<div class="jb-kosong">Tiada kelas</div>`}</div>`;
      }).join("")}</div>`;
    jadualKad.querySelectorAll("[data-ubah]").forEach((b) => (b.onclick = () => { ubahId = b.dataset.ubah; LALUAN.jadual(); }));
    jadualKad.querySelectorAll("[data-padam]").forEach((b) => (b.onclick = () => cuba(async () => {
      const j = S.jadual.find((x) => x.id === b.dataset.padam);
      if (!confirm(`Padam ${j?.kelas || ""} · ${j?.subjek_nama || ""} pada ${HARI[j?.hari] || ""}?`)) return;
      semak(await sb.from("jadual").delete().eq("id", b.dataset.padam));
      S.jadual = S.jadual.filter((x) => x.id !== b.dataset.padam); LALUAN.jadual();
    })));
  }

  const asal = LALUAN.jadual;
  LALUAN.jadual = async (...a) => { await asal(...a); tingkatkan(); senarai(); };
})();
