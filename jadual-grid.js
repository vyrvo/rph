/* Vyrvo RPH — jadual waktu cara "grid ketik".
 * - Waktu loceng: sekolah.tetapan_loceng (admin sekolah) atau profil.tetapan.loceng (guru individu).
 * - Grid hari × waktu. Ketik petak kosong → pilih kelas & subjek (cip), tempoh (1–4 waktu), salin ke hari lain.
 * - Ketik petak berisi → ubah atau padam. Borang lama disimpan dalam "Tambah dengan masa sendiri".
 * Dimuat selepas app.js, kelas.js dan jadual-ai.js.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
.jg-alat{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px}
.jg-alat h2{margin:0}
.jg-bungkus{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px;padding:0 4px 6px}
.jg{border-collapse:separate;border-spacing:4px;width:100%;min-width:640px;table-layout:fixed}
.jg th{font-size:.72rem;font-weight:700;color:var(--kelabu);padding:4px 2px;text-align:center;line-height:1.25}
.jg th b{display:block;color:var(--teks);font-size:.8rem}
.jg th.hari{width:74px;text-align:left;font-size:.85rem;color:var(--teks);padding-left:6px}
.jg td{height:64px;border-radius:12px;vertical-align:top;padding:0}
.jg td.kosong{background:color-mix(in srgb,var(--ungu) 4%,var(--kad));border:1.5px dashed var(--garis);cursor:pointer;transition:background .15s,border-color .15s}
.jg td.kosong:hover{background:color-mix(in srgb,var(--ungu) 10%,var(--kad));border-color:var(--ungu2)}
.jg td.kosong:hover::after{content:"+";display:grid;place-items:center;height:100%;color:var(--ungu);font-size:1.3rem;font-weight:700}
.jg td.rehat{background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--kelabu) 8%,transparent) 0 6px,transparent 6px 12px);text-align:center;vertical-align:middle;font-size:.7rem;color:var(--kelabu);font-weight:700}
.jg td.isi{cursor:pointer}
.jg-slot{height:100%;border-radius:12px;padding:7px 9px;font-size:.78rem;line-height:1.3;color:#fff;overflow:hidden;box-shadow:0 4px 12px -6px rgba(0,0,0,.35);transition:transform .12s}
.jg td.isi:hover .jg-slot{transform:translateY(-1px)}
.jg-slot b{display:block;font-size:.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jg-slot span{display:block;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jg-luar{margin-top:10px;font-size:.82rem}
.jg-lapik{position:fixed;inset:0;z-index:80;background:rgba(20,22,45,.5);display:flex;align-items:flex-end;justify-content:center;padding:0}
@media (min-width:700px){.jg-lapik{align-items:center;padding:16px}}
.jg-dialog{background:var(--kad);color:var(--teks);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:20px 20px 16px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5)}
@media (min-width:700px){.jg-dialog{border-radius:22px}}
.jg-dialog h3{margin:0 0 2px;font-size:1.1rem}
.jg-dialog .lbl{font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--kelabu);margin:16px 0 6px}
.jg-cip{display:flex;flex-wrap:wrap;gap:6px}
.jg-cip button{border:1.5px solid var(--garis);background:var(--kad);color:var(--teks);border-radius:999px;padding:7px 12px;font:600 .82rem Sora,sans-serif;cursor:pointer}
.jg-cip button.pilih{background:var(--ungu);border-color:var(--ungu);color:#fff}
.jg-cip button.baru{border-style:dashed;color:var(--ungu)}
.jg-dialog .baris{display:flex;gap:8px;justify-content:flex-end;margin-top:18px;flex-wrap:wrap}
.jg-dialog .baris .kiri{margin-right:auto}
.jg-loceng table{width:100%;border-collapse:collapse;font-size:.85rem}
.jg-loceng td{padding:4px}
.jg-loceng input[type=time]{padding:6px 8px}
.jg-loceng .gen{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;background:color-mix(in srgb,var(--ungu) 5%,var(--kad));border-radius:14px;padding:10px;margin-bottom:10px}
.jg-loceng .gen div{flex:1;min-width:90px}
.jg-loceng .gen label{margin-top:0}`;
  document.head.appendChild(css);

  const WARNA = ["#7C6CE6", "#3E8ED0", "#2FA58B", "#E0A43A", "#E07A7A", "#C16BD8", "#4BAF7A", "#5B6BC9", "#D9825B", "#3AA7B5"];
  const kunci = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const minit = (t) => { const [h, m] = String(t).slice(0, 5).split(":").map(Number); return h * 60 + m; };
  const jam = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const admin = () => S.profil?.peranan === "admin_sekolah";
  const bolehUbahLoceng = () => !S.sekolah || admin();

  /* ---------- Waktu loceng ---------- */
  function jana(mula = "07:30", tempoh = 30, bil = 12, rehatSelepas = 5, tempohRehat = 30) {
    const out = []; let t = minit(mula);
    for (let i = 1; i <= bil; i++) {
      out.push({ m: jam(t), t: jam(t + tempoh) }); t += tempoh;
      if (i === rehatSelepas && tempohRehat > 0) { out.push({ m: jam(t), t: jam(t + tempohRehat), r: true }); t += tempohRehat; }
    }
    return out;
  }
  function loceng() {
    const l = S.sekolah ? S.sekolah.tetapan_loceng : S.profil?.tetapan?.loceng;
    return Array.isArray(l) && l.length ? l : null;
  }
  const lalai = () => {
    // Anggar daripada jadual sedia ada (masa mula terawal) jika belum ditetapkan
    const awal = S.jadual.length ? jam(Math.min(...S.jadual.map((j) => minit(j.masa_mula)))) : "07:30";
    return jana(awal < "07:00" || awal > "08:30" ? "07:30" : awal);
  };
  async function simpanLoceng(l) {
    if (S.sekolah) S.sekolah = semak(await sb.from("sekolah").update({ tetapan_loceng: l }).eq("id", S.sekolah.id).select().single());
    else {
      const tetapan = { ...(S.profil.tetapan || {}), loceng: l };
      semak(await sb.from("profil").update({ tetapan }).eq("id", S.profil.id));
      S.profil.tetapan = tetapan;
    }
  }

  /* ---------- Subjek ikut kelas (selaras kelas.js) ---------- */
  const PASANGAN_DLP = { "Matematik": "MATHEMATICS DLP", "MATEMATIK DPK": "MATHEMATICS DPK DLP", "Sains": "SCIENCE DLP", "SAINS DPK": "SCIENCE DPK DLP" };
  const DLP_KE_BM = Object.fromEntries(Object.entries(PASANGAN_DLP).map(([a, b]) => [b, a]));
  const kumpulanKelas = () => (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).filter((d) => d.kelas?.length);
  const kelasDlp = (k) => kumpulanKelas().some((d) => (d.dlp || []).some((x) => kunci(x) === kunci(k)));
  function subjekKelas(kelas) {
    const n = (String(kelas).match(/^(\d)/) || [])[1];
    const menengah = S.sekolah?.peringkat === "menengah" || /tingkatan/i.test(S.profil?.tetapan?.peringkat || ""), dlp = kelasDlp(kelas);
    return S.subjek.filter((s) => {
      if (!n) return true;
      if (n === "0") return /prasekolah/i.test(s.tahap);
      const ok = (menengah ? /^tingkatan/i : /^tahun/i).test(s.tahap) && new RegExp(`\\b${n}\\b`).test(s.tahap);
      return ok && !(dlp ? PASANGAN_DLP[s.nama] : DLP_KE_BM[s.nama]);
    });
  }
  const senaraiKelas = () => {
    const a = kumpulanKelas().flatMap((d) => d.kelas);
    for (const j of S.jadual) if (j.kelas && !a.some((k) => kunci(k) === kunci(j.kelas))) a.push(j.kelas);
    return a;
  };

  /* ---------- Grid ---------- */
  const warnaSubjek = {};
  const warna = (j) => (warnaSubjek[j.subjek_id || j.subjek_nama] ||= WARNA[Object.keys(warnaSubjek).length % WARNA.length]);
  function petakan(L, hs) {
    // Untuk setiap hari: senarai sel [{w (indeks waktu), span, j}] ; baris di luar waktu loceng dikumpul
    const peta = {}, luar = [];
    for (const h of hs) peta[h] = {};
    for (const j of S.jadual) {
      if (!peta[j.hari]) continue;
      const a = minit(j.masa_mula), b = minit(j.masa_tamat);
      const idx = L.map((w, i) => (!w.r && minit(w.m) < b && minit(w.t) > a ? i : -1)).filter((i) => i >= 0);
      if (!idx.length || idx.some((i) => peta[j.hari][i])) { luar.push(j); continue; }
      peta[j.hari][idx[0]] = { j, span: idx[idx.length - 1] - idx[0] + 1 };
      for (const i of idx.slice(1)) peta[j.hari][i] = { tutup: true };
    }
    return { peta, luar };
  }
  function lukis(kad) {
    const hs = hariSekolah(), L = loceng() || lalai(), { peta, luar } = petakan(L, hs);
    let nWaktu = 0;
    const kepala = L.map((w) => (w.r ? `<th>${w.l ? esc(w.l) : "Rehat"}</th>` : `<th><b>${++nWaktu}</b>${w.m}</th>`)).join("");
    const baris = hs.map((h) => `<tr><th class="hari">${HARI[h]}</th>${L.map((w, i) => {
      if (w.r) return `<td class="rehat">${h === hs[0] ? esc(w.l || "REHAT") : ""}</td>`;
      const c = peta[h][i];
      if (c?.tutup) return "";
      if (c) return `<td class="isi" colspan="${c.span}" data-edit="${c.j.id}"><div class="jg-slot" style="background:${warna(c.j)}"><b>${esc(c.j.kelas)}</b><span>${esc(c.j.subjek_nama || "")}</span><span>${masa(c.j.masa_mula)}–${masa(c.j.masa_tamat)}</span></div></td>`;
      return `<td class="kosong" data-hari="${h}" data-w="${i}" title="${HARI[h]} ${w.m}–${w.t}"></td>`;
    }).join("")}</tr>`).join("");
    kad.innerHTML = `<div class="jg-alat"><h2>Jadual minggu saya</h2>
        <div class="baris" style="display:flex;gap:6px;flex-wrap:wrap">
          ${bolehUbahLoceng() ? `<button class="btn garis kecil" id="jgLoceng">⏰ ${loceng() ? "Ubah" : "Tetapkan"} waktu loceng</button>` : ""}
          ${S.jadual.length ? `<button class="btn garis kecil" id="jgSalinHari">📋 Salin hari</button>` : ""}
        </div></div>
      ${!loceng() ? `<p class="amaran kecil" style="margin:0 0 10px">${bolehUbahLoceng() ? "Waktu loceng belum ditetapkan. Grid di bawah guna waktu 30 minit bermula " + L[0].m + ". Tekan <b>Tetapkan waktu loceng</b> supaya sama dengan sekolah anda." : "Admin sekolah belum menetapkan waktu loceng. Grid guna waktu 30 minit sementara."}</p>` : ""}
      <p class="kecil" style="margin:0 0 8px">Ketik petak kosong untuk tambah kelas. Ketik kelas untuk ubah atau padam.</p>
      <div class="jg-bungkus"><table class="jg"><thead><tr><th class="hari"></th>${kepala}</tr></thead><tbody>${baris}</tbody></table></div>
      ${luar.length ? `<div class="jg-luar kecil"><b>Di luar waktu loceng:</b> ${luar.map((j) => `<a href="#" data-edit="${j.id}">${HARI[j.hari]} ${masa(j.masa_mula)}–${masa(j.masa_tamat)} ${esc(j.kelas)} · ${esc(j.subjek_nama || "")}</a>`).join(" · ")}</div>` : ""}`;
    kad.querySelectorAll("td.kosong").forEach((td) => (td.onclick = () => dialogSlot({ hari: +td.dataset.hari, w: +td.dataset.w, L })));
    kad.querySelectorAll("[data-edit]").forEach((el) => (el.onclick = (e) => { e.preventDefault(); dialogSlot({ j: S.jadual.find((x) => x.id === el.dataset.edit), L }); }));
    kad.querySelector("#jgLoceng")?.addEventListener("click", () => dialogLoceng(L));
    kad.querySelector("#jgSalinHari")?.addEventListener("click", dialogSalinHari);
  }

  /* ---------- Dialog umum ---------- */
  function buka(html) {
    const lapik = document.createElement("div");
    lapik.className = "jg-lapik";
    lapik.innerHTML = `<div class="jg-dialog" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(lapik);
    const tutup = () => { lapik.remove(); document.removeEventListener("keydown", esc_); };
    const esc_ = (e) => { if (e.key === "Escape") tutup(); };
    document.addEventListener("keydown", esc_);
    lapik.addEventListener("click", (e) => { if (e.target === lapik) tutup(); });
    lapik.querySelectorAll("[data-tutup]").forEach((b) => (b.onclick = tutup));
    return { d: lapik.firstElementChild, tutup };
  }
  async function muatSemula() {
    S.jadual = semak(await sb.from("jadual").select("*").order("hari").order("masa_mula"));
    LALUAN.jadual();
  }

  /* ---------- Tambah / ubah satu slot ---------- */
  function dialogSlot({ hari, w, j, L }) {
    const hs = hariSekolah();
    const ubah = !!j;
    if (ubah) {
      hari = j.hari;
      w = L.findIndex((x) => !x.r && minit(x.t) > minit(j.masa_mula));
      if (w < 0) w = 0;
    }
    // Tempoh maksimum: waktu berturutan sehingga rehat / slot berisi / hujung
    const berisi = (h, i) => S.jadual.some((x) => x.id !== j?.id && x.hari === h && minit(x.masa_mula) < minit(L[i].t) && minit(x.masa_tamat) > minit(L[i].m));
    let maks = 0;
    for (let i = w; i < L.length && !L[i].r && !berisi(hari, i) && maks < 4; i++) maks++;
    let tempoh = ubah ? Math.max(1, L.filter((x) => !x.r && minit(x.m) >= minit(j.masa_mula) && minit(x.t) <= minit(j.masa_tamat)).length) : Math.min(2, maks) || 1;
    tempoh = Math.min(tempoh, Math.max(1, maks));
    let kelas = j?.kelas || "", subjekId = j?.subjek_id || "";
    const hariLain = new Set();
    const kelasArr = senaraiKelas();
    const muridKelas = (k) => S.jadual.find((x) => kunci(x.kelas) === kunci(k) && x.bilangan_murid)?.bilangan_murid || "";

    const { d, tutup } = buka(`<h3>${ubah ? "Ubah kelas" : "Tambah kelas"}</h3>
      <p class="kecil" id="jgMasa"></p>
      <div class="lbl">Kelas</div><div class="jg-cip" id="jgKelas"></div>
      <div id="jgKelasBaru" hidden style="margin-top:8px"><input id="jgKelasTeks" placeholder="cth. 2 Bestari"></div>
      <div class="lbl">Subjek</div><div class="jg-cip" id="jgSubjek"><span class="kecil">Pilih kelas dahulu</span></div>
      <div class="lbl">Tempoh</div><div class="jg-cip" id="jgTempoh"></div>
      ${ubah ? "" : `<div class="lbl">Juga pada hari</div><div class="jg-cip" id="jgHari">${hs.filter((h) => h !== hari).map((h) => `<button type="button" data-h="${h}">${HARI[h]}</button>`).join("")}</div>`}
      <div class="lbl">Bilangan murid (pilihan)</div><input id="jgMurid" type="number" min="1" value="${j?.bilangan_murid || ""}" style="max-width:140px">
      <div class="baris">${ubah ? `<button class="btn merah kecil kiri" id="jgPadam">Padam</button>` : ""}<button class="btn garis" data-tutup>Batal</button><button class="btn" id="jgSimpan">${ubah ? "Simpan" : "Tambah"}</button></div>`);

    const tulisMasa = () => {
      const a = L[w], b = L[w + tempoh - 1];
      d.querySelector("#jgMasa").textContent = `${HARI[hari]} · ${a.m}–${b.t} (${tempoh} waktu)`;
    };
    const lukisKelas = () => {
      d.querySelector("#jgKelas").innerHTML = kelasArr.map((k) => `<button type="button" data-k="${esc(k)}" class="${kunci(k) === kunci(kelas) ? "pilih" : ""}">${esc(k)}</button>`).join("") +
        `<button type="button" class="baru" id="jgKelasLain">+ Kelas lain</button>`;
      d.querySelectorAll("#jgKelas [data-k]").forEach((b) => (b.onclick = () => { kelas = b.dataset.k; d.querySelector("#jgKelasBaru").hidden = true; pilihKelas(); }));
      d.querySelector("#jgKelasLain").onclick = () => { d.querySelector("#jgKelasBaru").hidden = false; d.querySelector("#jgKelasTeks").focus(); };
    };
    const lukisSubjek = () => {
      const el = d.querySelector("#jgSubjek");
      if (!kelas) { el.innerHTML = `<span class="kecil">Pilih kelas dahulu</span>`; return; }
      const senarai = subjekKelas(kelas);
      // subjek yang pernah diajar untuk kelas ini di atas
      const pernah = new Set(S.jadual.filter((x) => kunci(x.kelas) === kunci(kelas)).map((x) => x.subjek_id));
      senarai.sort((a, b) => (pernah.has(b.id) - pernah.has(a.id)) || a.nama.localeCompare(b.nama));
      el.innerHTML = senarai.length ? senarai.map((s) => `<button type="button" data-s="${s.id}" class="${s.id === subjekId ? "pilih" : ""}">${esc(s.nama)}${/\b\d\b/.test(kelas) ? "" : ` <small>(${esc(s.tahap)})</small>`}</button>`).join("")
        : `<span class="kecil">Tiada subjek DSKP untuk kelas ini.</span>`;
      el.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { subjekId = b.dataset.s; lukisSubjek(); }));
    };
    const pilihKelas = () => {
      lukisKelas();
      if (subjekId && !subjekKelas(kelas).some((s) => s.id === subjekId)) subjekId = "";
      const pernah = S.jadual.filter((x) => kunci(x.kelas) === kunci(kelas) && x.subjek_id).map((x) => x.subjek_id);
      if (!subjekId && pernah.length === 1) subjekId = pernah[0];
      if (!d.querySelector("#jgMurid").value) d.querySelector("#jgMurid").value = muridKelas(kelas);
      lukisSubjek();
    };
    const lukisTempoh = () => {
      d.querySelector("#jgTempoh").innerHTML = Array.from({ length: Math.max(1, maks) }, (_, i) => i + 1)
        .map((n) => `<button type="button" data-t="${n}" class="${n === tempoh ? "pilih" : ""}">${n} waktu</button>`).join("");
      d.querySelectorAll("#jgTempoh [data-t]").forEach((b) => (b.onclick = () => { tempoh = +b.dataset.t; lukisTempoh(); tulisMasa(); }));
    };
    d.querySelector("#jgKelasTeks").addEventListener("input", (e) => { kelas = e.target.value.trim(); d.querySelectorAll("#jgKelas .pilih").forEach((b) => b.classList.remove("pilih")); lukisSubjek(); });
    d.querySelectorAll("#jgHari [data-h]").forEach((b) => (b.onclick = () => { const h = +b.dataset.h; hariLain.has(h) ? hariLain.delete(h) : hariLain.add(h); b.classList.toggle("pilih", hariLain.has(h)); }));
    if (!kelasArr.length) d.querySelector("#jgKelasBaru").hidden = false;
    pilihKelas(); lukisTempoh(); tulisMasa();

    d.querySelector("#jgSimpan").onclick = (e) => cuba(async () => {
      if (!kelas) throw new Error("Pilih atau taip kelas");
      const sub = S.subjek.find((s) => s.id === subjekId);
      if (!sub) throw new Error("Pilih subjek");
      const mula = L[w].m, tamat = L[w + tempoh - 1].t, murid = +d.querySelector("#jgMurid").value || null;
      const data = { masa_mula: mula, masa_tamat: tamat, kelas, subjek_id: sub.id, subjek_nama: sub.nama, bilangan_murid: murid };
      if (ubah) semak(await sb.from("jadual").update(data).eq("id", j.id));
      else {
        const lain = [...hariLain].filter((h) => !S.jadual.some((x) => x.hari === h && minit(x.masa_mula) < minit(tamat) && minit(x.masa_tamat) > minit(mula)));
        const langkau = hariLain.size - lain.length;
        semak(await sb.from("jadual").insert([hari, ...lain].map((h) => ({ hari: h, ...data }))));
        if (langkau) toast(`${langkau} hari dilangkau kerana waktu itu sudah berisi`);
      }
      tutup(); await muatSemula(); toast(ubah ? "Jadual dikemas kini" : "Kelas ditambah");
    }, e.currentTarget);
    d.querySelector("#jgPadam")?.addEventListener("click", (e) => cuba(async () => {
      if (!confirm(`Padam ${j.kelas} · ${j.subjek_nama} pada ${HARI[j.hari]}?`)) return;
      semak(await sb.from("jadual").delete().eq("id", j.id));
      tutup(); await muatSemula(); toast("Dipadam");
    }, e.currentTarget));
  }

  /* ---------- Salin satu hari ke hari lain ---------- */
  function dialogSalinHari() {
    const hs = hariSekolah().filter((h) => S.jadual.some((x) => x.hari === h));
    const semua = hariSekolah();
    let dari = hs[0];
    const ke = new Set();
    const { d, tutup } = buka(`<h3>Salin hari</h3><p class="kecil">Salin semua kelas satu hari ke hari lain. Waktu yang sudah berisi di hari sasaran tidak diganti.</p>
      <div class="lbl">Salin dari</div><div class="jg-cip" id="jgDari">${hs.map((h) => `<button type="button" data-h="${h}" class="${h === dari ? "pilih" : ""}">${HARI[h]}</button>`).join("")}</div>
      <div class="lbl">Ke hari</div><div class="jg-cip" id="jgKe"></div>
      <div class="baris"><button class="btn garis" data-tutup>Batal</button><button class="btn" id="jgSalin">Salin</button></div>`);
    const lukisKe = () => {
      d.querySelector("#jgKe").innerHTML = semua.filter((h) => h !== dari).map((h) => `<button type="button" data-h="${h}" class="${ke.has(h) ? "pilih" : ""}">${HARI[h]}</button>`).join("");
      d.querySelectorAll("#jgKe [data-h]").forEach((b) => (b.onclick = () => { const h = +b.dataset.h; ke.has(h) ? ke.delete(h) : ke.add(h); lukisKe(); }));
    };
    d.querySelectorAll("#jgDari [data-h]").forEach((b) => (b.onclick = () => { dari = +b.dataset.h; ke.delete(dari); d.querySelectorAll("#jgDari button").forEach((x) => x.classList.toggle("pilih", x === b)); lukisKe(); }));
    lukisKe();
    d.querySelector("#jgSalin").onclick = (e) => cuba(async () => {
      if (!ke.size) throw new Error("Pilih hari sasaran");
      const sumber = S.jadual.filter((x) => x.hari === dari);
      const baris = [];
      for (const h of ke) for (const s of sumber) {
        if (S.jadual.some((x) => x.hari === h && minit(x.masa_mula) < minit(s.masa_tamat) && minit(x.masa_tamat) > minit(s.masa_mula))) continue;
        baris.push({ hari: h, masa_mula: s.masa_mula, masa_tamat: s.masa_tamat, kelas: s.kelas, subjek_id: s.subjek_id, subjek_nama: s.subjek_nama, bilangan_murid: s.bilangan_murid });
      }
      if (!baris.length) throw new Error("Tiada waktu kosong untuk disalin");
      semak(await sb.from("jadual").insert(baris));
      tutup(); await muatSemula(); toast(`${baris.length} kelas disalin`);
    }, e.currentTarget);
  }

  /* ---------- Tetapkan waktu loceng ---------- */
  function dialogLoceng(semasa) {
    let L = semasa.map((x) => ({ ...x }));
    const { d, tutup } = buka(`<h3>Waktu loceng ${S.sekolah ? "sekolah" : "saya"}</h3>
      <p class="kecil">${S.sekolah ? "Digunakan oleh semua guru di sekolah ini." : "Digunakan untuk grid jadual anda."} Jana dahulu, kemudian ubah masa jika perlu.</p>
      <div class="jg-loceng">
        <div class="gen">
          <div><label>Mula</label><input id="gMula" type="time" value="${L[0]?.m || "07:30"}"></div>
          <div><label>Minit / waktu</label><input id="gTempoh" type="number" min="10" max="90" value="30"></div>
          <div><label>Bil. waktu</label><input id="gBil" type="number" min="1" max="16" value="${L.filter((x) => !x.r).length || 12}"></div>
          <div><label>Rehat selepas waktu</label><input id="gRehat" type="number" min="0" max="16" value="5"></div>
          <div><label>Minit rehat</label><input id="gRehatMin" type="number" min="0" max="90" value="30"></div>
          <div style="flex:0"><button class="btn garis kecil" id="gJana" type="button">Jana</button></div>
        </div>
        <div id="gSenarai"></div>
      </div>
      <div class="baris"><button class="btn garis" data-tutup>Batal</button><button class="btn" id="gSimpan">Simpan waktu loceng</button></div>`);
    const lukis = () => {
      let n = 0;
      d.querySelector("#gSenarai").innerHTML = `<table>${L.map((x, i) => `<tr>
        <td style="width:70px;font-weight:700">${x.r ? "Rehat" : "Waktu " + ++n}</td>
        <td><input type="time" data-i="${i}" data-f="m" value="${x.m}"></td><td>–</td>
        <td><input type="time" data-i="${i}" data-f="t" value="${x.t}"></td>
        <td><label style="display:flex;gap:4px;align-items:center;margin:0;font-size:.75rem"><input type="checkbox" data-i="${i}" data-f="r" ${x.r ? "checked" : ""} style="width:auto"> Rehat</label></td>
        <td><button class="btn merah kecil" type="button" data-buang="${i}">✕</button></td></tr>`).join("")}</table>
        <button class="btn garis kecil" type="button" id="gTambah" style="margin-top:6px">+ Tambah waktu</button>`;
      d.querySelectorAll("#gSenarai [data-f]").forEach((el) => (el.onchange = () => { const x = L[+el.dataset.i]; if (el.dataset.f === "r") x.r = el.checked || undefined; else x[el.dataset.f] = el.value; lukis(); }));
      d.querySelectorAll("[data-buang]").forEach((b) => (b.onclick = () => { L.splice(+b.dataset.buang, 1); lukis(); }));
      d.querySelector("#gTambah").onclick = () => { const akhir = L[L.length - 1]?.t || "07:30"; L.push({ m: akhir, t: jam(minit(akhir) + 30) }); lukis(); };
    };
    d.querySelector("#gJana").onclick = () => {
      L = jana(d.querySelector("#gMula").value || "07:30", +d.querySelector("#gTempoh").value || 30, +d.querySelector("#gBil").value || 12, +d.querySelector("#gRehat").value || 0, +d.querySelector("#gRehatMin").value || 0);
      lukis();
    };
    lukis();
    d.querySelector("#gSimpan").onclick = (e) => cuba(async () => {
      const bersih = L.filter((x) => x.m && x.t && minit(x.t) > minit(x.m)).sort((a, b) => minit(a.m) - minit(b.m))
        .map((x) => (x.r ? { m: x.m, t: x.t, r: true } : { m: x.m, t: x.t }));
      if (!bersih.some((x) => !x.r)) throw new Error("Tambah sekurang-kurangnya satu waktu");
      for (let i = 1; i < bersih.length; i++) if (minit(bersih[i].m) < minit(bersih[i - 1].t)) throw new Error(`Waktu ${bersih[i].m} bertindih dengan waktu sebelumnya`);
      await simpanLoceng(bersih);
      tutup(); LALUAN.jadual(); toast("Waktu loceng disimpan");
    }, e.currentTarget);
  }

  /* ---------- Pasang pada halaman Jadual ---------- */
  const asal = LALUAN.jadual;
  LALUAN.jadual = async (...a) => {
    await asal(...a);
    const kadBorang = $$("#app .kad").find((k) => /Tambah waktu mengajar/.test(k.querySelector("h2")?.textContent || ""));
    const kadJadual = $("#app table.jadual-minggu")?.closest(".kad");
    if (!kadJadual || !kadBorang) return;
    const grid = document.createElement("div");
    grid.className = "kad";
    kadBorang.before(grid);
    kadJadual.remove();
    // Borang lama disimpan sebagai pilihan lanjutan
    const det = document.createElement("details");
    det.className = "kad";
    det.innerHTML = `<summary style="cursor:pointer;font-weight:700">Tambah dengan masa sendiri (di luar waktu loceng)</summary>`;
    kadBorang.before(det);
    kadBorang.querySelector("h2")?.remove();
    kadBorang.classList.remove("kad");
    kadBorang.style.marginTop = "10px";
    det.appendChild(kadBorang);
    lukis(grid);
  };
})();
