/* Vyrvo RPH — Senarai kelas sekolah
 * - Admin sistem tetapkan nama kelas bagi setiap darjah/tingkatan (Sekolah → Kelas).
 * - Semua medan "Kelas" (jadual, RPH, import jadual AI) bertukar menjadi dropdown.
 * Dimuatkan selepas app.js, sekolah.js, utama.js & drive.js.
 */
"use strict";
(() => {
  const gaya = document.createElement("style");
  gaya.textContent = `
.kl-baris{display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;align-items:start;padding:12px 0;border-bottom:1px solid var(--garis,#E3E5EF)}
.kl-baris:last-child{border-bottom:0}
.kl-baris>b{padding-top:10px}
.kl-baris input{margin:0}
.kl-cip{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;min-height:22px}
.kl-cip span{font-size:.78rem;padding:3px 10px;border-radius:99px;background:rgba(109,74,255,.1);color:#4a2fd1;font-weight:600}
.kl-cip em{font-size:.78rem;color:var(--kelabu)}
.kl-cip span[data-k]{cursor:pointer;user-select:none;border:1px solid transparent}
.kl-cip span[data-k]:hover{border-color:rgba(109,74,255,.4)}
.kl-cip span.dlp{background:#e2f4ec;color:#0f7b4f}
.kl-cip span.dlp::after{content:" · DLP";font-weight:800}
.kl-ringkas{display:flex;gap:16px;flex-wrap:wrap;margin:6px 0 4px;font-size:.85rem;color:var(--kelabu)}
.kl-ringkas b{color:var(--malam)}
select.kl-luar{background:#fff7dc;border-color:#ffd166}
@media (max-width:600px){.kl-baris{grid-template-columns:1fr;gap:4px}.kl-baris>b{padding-top:0}}`;
  document.head.append(gaya);

  /* ---------- Data ---------- */
  const DARJAH = (peringkat) => peringkat === "menengah"
    ? [["P", "Peralihan"], ["1", "Tingkatan 1"], ["2", "Tingkatan 2"], ["3", "Tingkatan 3"], ["4", "Tingkatan 4"], ["5", "Tingkatan 5"], ["6", "Tingkatan 6"]]
    : [["0", "Prasekolah"], ["1", "Tahun 1"], ["2", "Tahun 2"], ["3", "Tahun 3"], ["4", "Tahun 4"], ["5", "Tahun 5"], ["6", "Tahun 6"]];
  const kumpulan = () => (Array.isArray(S.sekolah?.kelas) ? S.sekolah.kelas : []).filter((d) => d.kelas?.length);
  const semuaKelas = () => kumpulan().flatMap((d) => d.kelas);
  const kunci = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

  // "Bestari, Cerdik" -> ["1 Bestari","1 Cerdik"]; nama yang bermula dengan nombor dikekalkan
  function urai(teks, darjah) {
    const awalan = /^\d$/.test(darjah) && darjah !== "0" ? darjah + " " : "";
    const lihat = new Set();
    return String(teks || "").split(/[,;\n]+/).map((x) => x.trim().replace(/\s+/g, " ")).filter(Boolean)
      .map((x) => (awalan && !/^\d/.test(x) ? awalan + x : x))
      .filter((x) => (lihat.has(kunci(x)) ? false : lihat.add(kunci(x))));
  }
  const tanpaAwalan = (k, darjah) => (/^\d$/.test(darjah) && k.startsWith(darjah + " ") ? k.slice(darjah.length + 1) : k);

  /* ---------- Dropdown kelas ---------- */
  function pilihan(nilai) {
    const ada = semuaKelas();
    let padan = ada.find((k) => k === nilai) || ada.find((k) => kunci(k) === kunci(nilai)) || "";
    const luar = nilai && !padan ? nilai : "";
    return {
      luar,
      html: `<option value="">— Pilih kelas —</option>` +
        (luar ? `<option value="${esc(luar)}" selected>${esc(luar)} (tiada dalam senarai)</option>` : "") +
        kumpulan().map((d) => `<optgroup label="${esc(d.label)}">${d.kelas.map((k) => `<option value="${esc(k)}" ${k === padan ? "selected" : ""}>${esc(k)}</option>`).join("")}</optgroup>`).join(""),
    };
  }
  function jadiSelect(inp) {
    if (inp.tagName !== "INPUT" || inp.dataset.klSiap) return;
    const sel = document.createElement("select");
    for (const a of inp.attributes) if (!["type", "value", "placeholder"].includes(a.name)) sel.setAttribute(a.name, a.value);
    const p = pilihan(inp.value.trim());
    sel.innerHTML = p.html;
    sel.classList.toggle("kl-luar", !!p.luar);
    sel.onchange = () => sel.classList.toggle("kl-luar", !!sel.selectedOptions[0]?.textContent.includes("tiada dalam senarai"));
    sel.dataset.klSiap = "1";
    inp.replaceWith(sel);
  }
  const SASARAN = "#jKelas, input[name=kelas], input[data-k=kelas]";
  let tunda = 0;
  function tukarSemua() {
    tunda = 0;
    if (!semuaKelas().length) return;
    document.querySelectorAll(SASARAN).forEach(jadiSelect);
  }
  new MutationObserver(() => { if (!tunda) tunda = requestAnimationFrame(tukarSemua); })
    .observe(document.body, { childList: true, subtree: true });

  /* ---------- Jadual: tapis subjek DSKP ikut kelas yang dipilih ---------- */
  const PASANGAN_DLP = { "Matematik": "MATHEMATICS DLP", "MATEMATIK DPK": "MATHEMATICS DPK DLP", "Sains": "SCIENCE DLP", "SAINS DPK": "SCIENCE DPK DLP" };
  const DLP_KE_BM = Object.fromEntries(Object.entries(PASANGAN_DLP).map(([a, b]) => [b, a]));
  const kelasDlp = (k) => kumpulan().some((d) => (d.dlp || []).some((x) => kunci(x) === kunci(k)));
  function tapisSubjek() {
    const kelas = $("#jKelas")?.value?.trim() || "", sub = $("#jSub"); if (!sub) return;
    const n = (kelas.match(/^(\d)/) || [])[1];
    const menengah = S.sekolah?.peringkat === "menengah", dlp = kelasDlp(kelas);
    const tahapOk = (t) => {
      if (!n) return true;
      if (n === "0") return /prasekolah/i.test(t);
      const awalan = menengah ? /^tingkatan/i : /^tahun/i;
      return awalan.test(t) && new RegExp(`\\b${n}\\b`).test(t);
    };
    let ada = 0;
    sub.querySelectorAll("optgroup").forEach((g) => {
      let nampak = 0;
      g.querySelectorAll("option").forEach((o) => {
        const s = S.subjek.find((x) => x.id === o.value);
        const ok = !s || (tahapOk(s.tahap) && !(n && (dlp ? PASANGAN_DLP[s.nama] : DLP_KE_BM[s.nama])));
        o.hidden = o.disabled = !ok; if (ok) nampak++;
      });
      g.hidden = !nampak; ada += nampak;
    });
    if (sub.selectedOptions[0]?.disabled) sub.value = "";
    const nota = $("#jSubNota") || (() => { const p = document.createElement("div"); p.id = "jSubNota"; p.className = "kecil"; sub.after(p); return p; })();
    nota.textContent = n ? `Dipaparkan ${ada} subjek DSKP untuk kelas ${kelas}${dlp ? " (kelas DLP)" : ""}.` : "";
  }
  document.addEventListener("change", (e) => { if (e.target.id === "jKelas") tapisSubjek(); });
  document.addEventListener("input", (e) => { if (e.target.id === "jKelas") tapisSubjek(); });

  /* ---------- Sekolah → tab Kelas ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r;
    const bil = semuaKelas().length;
    const ikon = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>';
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=kelas";
    pautan.innerHTML = `${ikon}<span>Kelas</span>${bil ? `<b>${bil}</b>` : `<b class="amaran-b">!</b>`}`;
    const selepas = menu.querySelector('a[href="#sekolah?t=guru"]');
    selepas ? selepas.after(pautan) : menu.prepend(pautan);
    if (param().t !== "kelas") return r;

    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    menu.scrollLeft = 0; pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const sek = S.sekolah, simpan = new Map((Array.isArray(sek.kelas) ? sek.kelas : []).map((d) => [d.darjah, d.kelas || []]));
    const darjah = DARJAH(sek.peringkat);
    const dlp = new Set((Array.isArray(sek.kelas) ? sek.kelas : []).flatMap((d) => (Array.isArray(d.dlp) ? d.dlp : [])).map(kunci));
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Senarai kelas</h2>
      <p class="kecil">Tetapkan nama kelas bagi setiap ${sek.peringkat === "menengah" ? "tingkatan" : "darjah"}. Guru akan memilih kelas daripada senarai ini (dropdown) semasa mengisi jadual waktu dan RPH.
        Taip nama kelas dipisahkan dengan koma, contoh <b>Bestari, Cerdik, Dinamik</b>. Nombor ${sek.peringkat === "menengah" ? "tingkatan" : "tahun"} ditambah secara automatik.</p>
      <p class="kecil"><b>Kelas DLP:</b> klik nama kelas untuk menandakannya sebagai kelas DLP (hijau). Bagi kelas DLP, subjek Matematik dan Sains guru ditukar secara automatik kepada <b>MATHEMATICS DLP</b> dan <b>SCIENCE DLP</b>. Kelas bukan DLP kekal Matematik dan Sains (Bahasa Melayu).</p>
      <div class="kl-ringkas" id="klRingkas"></div>
      <div id="klSenarai">${darjah.map(([d, label]) => `<div class="kl-baris" data-d="${d}" data-l="${esc(label)}">
          <b>${esc(label)}</b>
          <div><input data-kl value="${esc((simpan.get(d) || []).map((k) => tanpaAwalan(k, d)).join(", "))}" placeholder="${d === "0" || d === "P" ? "cth. Prasekolah Ceria, Prasekolah Bijak" : "cth. Bestari, Cerdik, Dinamik"}">
          <div class="kl-cip"></div></div></div>`).join("")}</div>
      <p class="baris" style="margin-top:14px"><button class="btn" id="bSimpanKelas">Simpan senarai kelas</button>
        <button class="btn garis" id="bKelasJadual" title="Ambil nama kelas yang sudah digunakan dalam jadual guru">Ambil dari jadual guru</button></p></div>`;

    const kira = () => {
      let jum = 0;
      $$(".kl-baris").forEach((b) => {
        const k = urai($("[data-kl]", b).value, b.dataset.d); jum += k.length;
        $(".kl-cip", b).innerHTML = k.length ? k.map((x) => `<span data-k="${esc(x)}" class="${dlp.has(kunci(x)) ? "dlp" : ""}" title="Klik untuk tanda / buang DLP">${esc(x)}</span>`).join("") : "<em>Tiada kelas</em>";
      });
      const bilDlp = $$(".kl-cip span.dlp").length;
      $("#klRingkas").innerHTML = `<span><b>${jum}</b> kelas</span><span><b>${bilDlp}</b> kelas DLP</span>`;
    };
    $("#klSenarai").onclick = (e) => {
      const c = e.target.closest(".kl-cip span[data-k]"); if (!c) return;
      const k = kunci(c.dataset.k); dlp.has(k) ? dlp.delete(k) : dlp.add(k); kira();
    };
    $$("[data-kl]").forEach((i) => (i.oninput = kira)); kira();

    $("#bSimpanKelas").onclick = (e) => cuba(async () => {
      const data = $$(".kl-baris").map((b) => { const kelas = urai($("[data-kl]", b).value, b.dataset.d);
        return { darjah: b.dataset.d, label: b.dataset.l, kelas, dlp: kelas.filter((k) => dlp.has(kunci(k))) }; })
        .filter((d) => d.kelas.length);
      S.sekolah = semak(await sb.from("sekolah").update({ kelas: data }).eq("id", sek.id).select().single());
      await sb.rpc("selaras_kelas_dlp"); // tukar Matematik/Sains dalam jadual guru mengikut tetapan DLP
      const { data: j } = await sb.from("jadual").select("*").order("hari").order("masa_mula"); if (j) S.jadual = j;
      toast(`${data.reduce((n, d) => n + d.kelas.length, 0)} kelas disimpan · ${data.reduce((n, d) => n + d.dlp.length, 0)} kelas DLP`); LALUAN.sekolah(...a);
    }, e.target);

    $("#bKelasJadual").onclick = (e) => cuba(async () => {
      const { data, error } = await sb.from("jadual").select("kelas, user_id, profil!inner(sekolah_id)").eq("profil.sekolah_id", sek.id);
      let nama = [];
      if (!error) nama = (data || []).map((x) => x.kelas);
      else nama = S.jadual.map((x) => x.kelas); // jika tidak dibenarkan membaca jadual guru lain
      nama = [...new Set(nama.map((x) => String(x || "").trim()).filter(Boolean))];
      if (!nama.length) throw new Error("Belum ada kelas dalam jadual guru");
      let tambah = 0;
      for (const n of nama) {
        const d = (n.match(/^(\d)/) || [])[1];
        const b = d && $(`.kl-baris[data-d="${d}"]`);
        if (!b) continue;
        const inp = $("[data-kl]", b), ada = urai(inp.value, d);
        if (ada.some((x) => kunci(x) === kunci(n))) continue;
        inp.value = [...ada.map((x) => tanpaAwalan(x, d)), tanpaAwalan(n, d)].join(", "); tambah++;
      }
      kira(); toast(tambah ? `${tambah} kelas ditambah daripada jadual. Semak dan tekan Simpan.` : "Semua kelas dalam jadual sudah ada dalam senarai");
    }, e.target);
    return r;
  };
})();
