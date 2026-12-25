/* ---------- Superadmin: Langganan (seperti panel "Sekolah pelanggan" ActivKo) ----------
   Satu paparan untuk semua pelanggan berbayar (lesen sekolah + guru individu):
   statistik, tapisan, ubah tarikh tamat, gantung / aktifkan semula, dan tab Permohonan
   (bayaran QR / Shopee menunggu, belian checkout perlu semak).
   Dipasang tanpa mengubah superadmin.js. */
(function () {
  if (typeof LALUAN === "undefined") return;
  const HARGA = { individu: 3900, sekolah: 500 };   // sen; sekolah = setiap guru setahun
  IKON.langganan = '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>';
  if (!MENU.some((m) => m[0] === "langganan")) MENU.splice(1, 0, ["langganan", "Langganan"]);

  const hariIni = () => iso(new Date());
  const bakiHari = (t) => Math.round((new Date(t + "T00:00:00") - new Date(hariIni() + "T00:00:00")) / 864e5);
  function status(x) {
    if (x.digantung_pada) return { k: "gantung", l: "Digantung", c: "pindaan" };
    const b = bakiHari(x.tamat);
    if (b < 0) return { k: "tamat", l: "Tamat", c: "pindaan" };
    if (b <= 30) return { k: "hampir", l: b === 0 ? "Tamat hari ini" : `Tamat dalam ${b} hari`, c: "dihantar" };
    return { k: "aktif", l: "Aktif", c: "disahkan" };
  }
  const tambahBulan = (d, n) => { const x = new Date(d + "T00:00:00"); x.setMonth(x.getMonth() + n); return iso(x); };

  LALUAN.langganan = async () => {
    const p = param(), tab = p.t || "pelanggan";
    const [senarai, bayaran, belian] = await Promise.all([sb.rpc("admin_langganan_senarai"), sb.rpc("admin_bayaran"), sb.rpc("admin_belian_awam")]).then((x) => x.map(semak));
    senarai.forEach((x) => (x.st = status(x)));
    const menunggu = bayaran.filter((b) => b.status === "menunggu" && b.kaedah !== "stripe" && b.kaedah !== "toyyibpay");
    const semakB = belian.filter((b) => b.status === "perlu_semak");
    const nMohon = menunggu.length + semakB.length;
    S.menunggu = bayaran.filter((b) => b.status === "menunggu").length; binaNav();

    const kepala = `<div class="baris ruang"><div><h1>Langganan</h1><p class="kecil">Pelanggan berbayar Vyrvo RPH: lesen sekolah dan guru individu, tempoh langganan dan akses.</p></div>
      <div class="baris"><button class="btn kecil" data-tambah-sekolah>+ Tambah sekolah</button><button class="btn kecil garis" data-tambah-pelanggan>+ Tambah guru</button></div></div>
      <div class="tab">${[["pelanggan", `Pelanggan (${senarai.length})`], ["mohon", `Permohonan${nMohon ? ` <b class="sisi-bil" style="position:static;margin-left:4px">${nMohon}</b>` : ""}`]]
        .map(([k, l]) => `<button class="${k === tab ? "aktif" : ""}" data-tab="${k}">${l}</button>`).join("")}</div>`;
    if (tab === "mohon") { app().innerHTML = kepala + paparMohon(menunggu, semakB, belian); ikatMohon(); }
    else { app().innerHTML = kepala + paparPelanggan(senarai, p); ikatPelanggan(senarai); }
    $$("[data-tab]").forEach((b) => (b.onclick = () => ke("langganan", { t: b.dataset.tab === "pelanggan" ? "" : b.dataset.tab, q: "", st: "", jn: "" })));
  };

  /* ---------- Tab Pelanggan ---------- */
  function paparPelanggan(L, p) {
    const q = (p.q || "").toLowerCase(), st = p.st || "", jn = p.jn || "";
    const padan = L.filter((x) => (!jn || x.jenis === jn) && (!st || x.st.k === st) &&
      (!q || [x.nama, x.kod, x.email, x.telefon, x.negeri].join(" ").toLowerCase().includes(q)));
    const takAktif = (x) => x.st.k === "tamat" || x.st.k === "gantung";
    const aktifL = padan.filter((x) => !takAktif(x)).sort((a, b) => a.tamat.localeCompare(b.tamat));
    const tidakL = padan.filter(takAktif).sort((a, b) => b.tamat.localeCompare(a.tamat));
    const bil = (f) => L.filter(f).length;
    const nilai = L.filter((x) => x.st.k === "aktif" || x.st.k === "hampir")
      .reduce((a, x) => a + (x.jenis === "sekolah" ? (x.kuota_guru || 0) * HARGA.sekolah : HARGA.individu), 0);
    const kadTapis = (k, label, nilaiK, nota, warna) => `<button class="kad stat" data-st="${p.st === k ? "" : k}" style="text-align:left;cursor:pointer;font:inherit;${p.st === k ? "outline:2px solid var(--ungu);" : ""}"><div class="kecil">${label}</div><div class="statistik" ${warna ? `style="color:${warna}"` : ""}>${nilaiK}</div><div class="kecil">${nota}</div></button>`;
    return `<div class="grid g-stat">
      ${kad("Pelanggan", L.length, `${bil((x) => x.jenis === "sekolah")} sekolah · ${bil((x) => x.jenis === "individu")} guru individu`)}
      ${kadTapis("aktif", "Langganan aktif", bil((x) => x.st.k === "aktif" || x.st.k === "hampir"), "tekan untuk tapis", "#0b8a65")}
      ${kadTapis("hampir", "Tamat ≤ 30 hari", bil((x) => x.st.k === "hampir"), "perlu diperbaharui", "#8a6100")}
      ${kadTapis("tamat", "Tamat", bil((x) => x.st.k === "tamat"), "akses ditutup", "#b42318")}
      ${kadTapis("gantung", "Digantung", bil((x) => x.st.k === "gantung"), "akses disekat", "#b42318")}
      ${kad("Jumlah diterima", RM(L.reduce((a, x) => a + (+x.dibayar_sen || 0), 0)), `Nilai pembaharuan setahun ${RM(nilai)}`, "var(--ungu)")}
    </div>
    <div class="kad">
      <div class="tab" style="margin:0 0 10px">${[["", "Semua", L.length], ["sekolah", "Lesen sekolah", bil((x) => x.jenis === "sekolah")], ["individu", "Guru individu", bil((x) => x.jenis === "individu")]]
        .map(([k, l, n]) => `<button class="${jn === k ? "aktif" : ""}" data-jn="${k}">${l} (${n})</button>`).join("")}</div>
      <div class="baris" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <input id="lCari" placeholder="Cari nama, kod sekolah, e-mel, telefon…" value="${esc(p.q || "")}" style="flex:1 1 260px">
        <select id="lSt" style="width:auto"><option value="">Semua status</option>${[["aktif", "Aktif"], ["hampir", "Hampir tamat"], ["tamat", "Tamat"], ["gantung", "Digantung"]].map(([k, l]) => `<option value="${k}" ${st === k ? "selected" : ""}>${l}</option>`).join("")}</select>
        <button class="btn garis kecil" id="lCsv">⬇ Eksport CSV</button>
      </div>
      ${jadual(aktifL, L.length ? (tidakL.length ? "Tiada pelanggan aktif yang sepadan. Pelanggan tidak aktif disenaraikan di bawah." : "Tiada padanan. Ubah tapisan atau kata carian.") : "Belum ada pelanggan berbayar. Tambah sekolah atau guru, atau tunggu belian pertama.")}
    </div>
    ${tidakL.length ? `<div class="kad"><div class="baris ruang"><h2>Pelanggan tidak aktif</h2><span class="lencana pindaan">${tidakL.length}</span></div>
      <p class="kecil">Langganan tamat atau akses digantung. Guru boleh log masuk dan melihat RPH, tetapi tidak boleh menyimpan atau menjana RPH baharu. Data tidak dipadam. Ubah tarikh tamat atau tekan Aktifkan semula selepas pembaharuan.</p>
      ${jadual(tidakL, "")}</div>` : ""}
    <p class="kecil">Menggantung lesen sekolah menyekat semua guru dalam sekolah itu. Langganan guru individu dan percubaan juga disekat bagi akaun yang digantung.</p>`;
  }
  function jadual(L, kosong) {
    if (!L.length) return kosong ? `<p class="kecil">${esc(kosong)}</p>` : "";
    return `<div class="jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Pelanggan</th><th>Jenis</th><th>Tempoh</th><th>Status</th><th>Penggunaan</th><th>Dibayar</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
    ${L.map((x) => {
      const b = bakiHari(x.tamat), gantung = x.st.k === "gantung";
      return `<tr>
      <td><b>${esc(x.nama)}</b><br><span class="kecil">${[x.kod, x.email, x.telefon].filter(Boolean).map(esc).join(" · ") || "-"}</span>${x.negeri ? `<br><span class="kecil">${esc(x.negeri)}</span>` : ""}</td>
      <td>${x.jenis === "sekolah" ? `Lesen sekolah<br><span class="kecil">${x.kuota_guru} guru${x.bil_guru != null ? ` · ${x.bil_guru} berdaftar` : ""}</span>` : "Guru individu"}</td>
      <td class="kecil">${tkh(x.mula)} → <b>${tkh(x.tamat)}</b><br>${b >= 0 ? `baki ${b} hari` : `tamat ${-b} hari lalu`}</td>
      <td><span class="lencana ${x.st.c}">${x.st.l}</span>${gantung && x.sebab_gantung ? `<br><span class="kecil">${esc(x.sebab_gantung)}</span>` : ""}</td>
      <td class="kecil">${x.aktif_terakhir ? "aktif " + tkh(x.aktif_terakhir) : "belum guna"}</td>
      <td>${RM(x.dibayar_sen)}</td>
      <td style="text-align:right;white-space:nowrap">
        <button class="btn kecil" data-ubah="${x.jenis}:${x.id}">Ubah tamat</button>
        ${gantung ? `<button class="btn kecil hijau" data-aktif="${x.jenis}:${x.id}">Aktifkan semula</button>`
                  : `<button class="btn kecil merah" data-gantung="${x.jenis}:${x.id}">Gantung</button>`}</td></tr>`;
    }).join("")}</tbody></table></div>`;
  }
  function ikatPelanggan(L) {
    const cari = (k) => { const [j, id] = k.split(":"); return L.find((x) => x.jenis === j && x.id === id); };
    $$("[data-jn]").forEach((b) => (b.onclick = () => ke("langganan", { jn: b.dataset.jn })));
    $$("[data-st]").forEach((b) => (b.onclick = () => ke("langganan", { st: b.dataset.st })));
    $("#lSt").onchange = (e) => ke("langganan", { st: e.target.value });
    $("#lCari").onchange = (e) => ke("langganan", { q: e.target.value.trim() });
    $("#lCsv").onclick = () => muatTurunCSV(`langganan-vyrvo-${hariIni()}.csv`,
      [["Jenis", "Nama", "Kod sekolah", "E-mel", "Telefon", "Negeri", "Kuota guru", "Guru berdaftar", "Mula", "Tamat", "Status", "Dibayar (RM)", "Aktif terakhir"],
       ...L.map((x) => [x.jenis, x.nama, x.kod, x.email, x.telefon, x.negeri, x.kuota_guru, x.bil_guru, x.mula, x.tamat, x.st.l, (x.dibayar_sen / 100).toFixed(2), x.aktif_terakhir ? iso(x.aktif_terakhir) : ""])]);
    $$("[data-ubah]").forEach((b) => (b.onclick = () => bukaUbah(cari(b.dataset.ubah))));
    $$("[data-gantung]").forEach((b) => (b.onclick = () => bukaGantung(cari(b.dataset.gantung))));
    $$("[data-aktif]").forEach((b) => (b.onclick = () => cuba(async () => {
      const x = cari(b.dataset.aktif);
      if (!confirm(`Aktifkan semula akses ${x.nama}?${bakiHari(x.tamat) < 0 ? "\n\nNota: langganan ini sudah tamat. Ubah tarikh tamat juga supaya guru boleh menyimpan semula." : ""}`)) return;
      semak(await sb.rpc("admin_gantung", { p_jenis: x.jenis, p_id: x.id, p_gantung: false }));
      toast("Akses diaktifkan semula"); LALUAN.langganan();
    }, b)));
  }
  function bukaUbah(x) {
    const asas = bakiHari(x.tamat) >= 0 ? x.tamat : hariIni();
    const d = dialog(`<form id="fUbah">
      <div class="baris ruang"><h2>Ubah tarikh tamat</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil"><b>${esc(x.nama)}</b> · ${x.jenis === "sekolah" ? "lesen sekolah" : "guru individu"} · kini tamat <b>${tkh(x.tamat)}</b></p>
      <label>Lanjutkan dengan cepat (dari ${tkh(asas)})</label>
      <div class="baris" style="flex-wrap:wrap;gap:6px">${[[1, "+1 bulan"], [3, "+3 bulan"], [6, "+6 bulan"], [12, "+1 tahun"]].map(([n, l]) => `<button type="button" class="btn kecil garis" data-tambah="${n}">${l}</button>`).join("")}</div>
      <div class="grid ${x.jenis === "sekolah" ? "g2" : ""}"><div><label>Tarikh tamat baharu</label><input name="tamat" type="date" required value="${x.tamat}"></div>
      ${x.jenis === "sekolah" ? `<div><label>Kuota guru</label><input name="kuota" type="number" min="1" max="2000" value="${x.kuota_guru}"></div>` : ""}</div>
      <label>Catatan</label><input name="catatan" placeholder="cth. bayar pembaharuan melalui pindahan bank">
      <p class="kecil" id="uNota"></p>
      <div class="baris" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn" id="bUbah">Simpan</button></div>
    </form>`);
    const f = $("#fUbah", d);
    const nota = () => { const b = bakiHari(f.tamat.value); $("#uNota", d).textContent = f.tamat.value ? (b < 0 ? "Tarikh ini sudah lepas: langganan akan tamat serta-merta." : `Baki ${b} hari selepas disimpan.`) : ""; };
    $$("[data-tambah]", d).forEach((b) => (b.onclick = () => { f.tamat.value = tambahBulan(asas, +b.dataset.tambah); nota(); }));
    f.tamat.oninput = nota; nota();
    f.onsubmit = (e) => {
      e.preventDefault();
      cuba(async () => {
        const t = semak(await sb.rpc("admin_set_tamat", { p_jenis: x.jenis, p_id: x.id, p_tamat: f.tamat.value,
          p_kuota: f.kuota ? +f.kuota.value || null : null, p_catatan: f.catatan.value || null }));
        d.close(); toast(`Tarikh tamat kini ${tkh(t)}`); LALUAN.langganan();
      }, $("#bUbah", d));
    };
  }
  function bukaGantung(x) {
    const d = dialog(`<form id="fGantung">
      <div class="baris ruang"><h2>Gantung akses</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div>
      <p class="kecil"><b>${esc(x.nama)}</b>${x.jenis === "sekolah" ? ` · semua ${x.bil_guru ?? ""} guru dalam sekolah ini` : ""} tidak akan dapat menyimpan atau menjana RPH sehingga diaktifkan semula. Data tidak dipadam dan tarikh tamat tidak berubah.</p>
      <label>Sebab (dipaparkan kepada pengguna)</label><input name="sebab" required maxlength="160" placeholder="cth. Bayaran pembaharuan belum diterima">
      <div class="baris" style="margin-top:14px;justify-content:flex-end"><button type="button" class="btn garis" data-tutup>Batal</button><button class="btn merah" id="bGantung">Gantung</button></div>
    </form>`);
    const f = $("#fGantung", d);
    f.onsubmit = (e) => {
      e.preventDefault();
      cuba(async () => {
        semak(await sb.rpc("admin_gantung", { p_jenis: x.jenis, p_id: x.id, p_gantung: true, p_sebab: f.sebab.value }));
        d.close(); toast("Akses digantung"); LALUAN.langganan();
      }, $("#bGantung", d));
    };
    f.sebab.focus();
  }

  /* ---------- Tab Permohonan ---------- */
  const labelKaedah = (b) => b.kaedah === "qr" ? "QR Pay" : b.kaedah === "shopee" ? `Shopee #${esc(b.order_no || "")}` : esc(b.kaedah || "-");
  function paparMohon(menunggu, semakB, belian) {
    const terkini = belian.slice(0, 30);
    const lencanaB = (s) => `<span class="lencana ${s === "berjaya" ? "disahkan" : s === "perlu_semak" ? "dihantar" : s === "gagal" ? "pindaan" : ""}">${{ berjaya: "berjaya", perlu_semak: "perlu semak", gagal: "dibatalkan", menunggu: "belum bayar" }[s] || esc(s)}</span>`;
    return `<div class="kad"><div class="baris ruang"><h2>Bayaran manual menunggu kelulusan</h2><span class="lencana dihantar">${menunggu.length}</span></div>
      <p class="kecil">Resit QR Pay dan No. Pesanan Shopee yang dihantar pelanggan. Semak wang telah diterima sebelum mengesahkan. Langganan aktif sebaik disahkan.</p>
      ${menunggu.length ? `<div class="jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Tarikh</th><th>Pembayar</th><th>Pakej</th><th>Jumlah</th><th>Bukti</th><th style="text-align:right">Tindakan</th></tr></thead><tbody>
      ${menunggu.map((b) => `<tr><td class="kecil">${new Date(b.created_at).toLocaleString("ms-MY")}</td>
        <td><b>${esc(b.nama)}</b><br><span class="kecil">${[b.email, b.telefon].filter(Boolean).map(esc).join(" · ")}</span></td>
        <td>${b.jenis === "sekolah" ? `Lesen sekolah (${b.kuota_guru})<br><span class="kecil">${esc(b.sekolah || "")}</span>` : "Guru individu"}</td>
        <td><b>${RM(b.jumlah_sen)}</b></td>
        <td>${labelKaedah(b)}${b.kaedah === "qr" && b.resit_path ? `<br><button class="btn garis kecil" data-resit="${esc(b.resit_path)}">Lihat resit</button>` : ""}</td>
        <td style="text-align:right;white-space:nowrap"><button class="btn kecil hijau" data-sah="${b.id}">Sahkan</button> <button class="btn kecil merah" data-tolak="${b.id}">Tolak</button></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="kecil">Tiada bayaran menunggu. 👍</p>`}</div>

    <div class="kad"><div class="baris ruang"><h2>Belian checkout perlu semak</h2><span class="lencana dihantar">${semakB.length}</span></div>
      <p class="kecil">Bayaran Stripe dari vyrvo.my/rph/checkout yang berjaya tetapi tidak dapat diaktifkan automatik (contohnya pembeli lesen sekolah ialah guru biasa di sekolah lain). Aktifkan secara manual di tab Pelanggan atau Sekolah, kemudian tandakan selesai.</p>
      ${semakB.length ? `<ul class="senarai">${semakB.map((b) => `<li><div><b>${esc(b.nama)}</b> · ${b.jenis === "sekolah" ? `lesen sekolah ${b.kuota_guru} guru${b.sekolah_nama ? ` (${esc(b.sekolah_nama)})` : ""}` : "guru individu"} · <b>${RM(b.jumlah_sen)}</b><br>
        <span class="kecil">${[b.email, b.telefon].filter(Boolean).map(esc).join(" · ")} · dibayar ${b.dibayar_pada ? new Date(b.dibayar_pada).toLocaleString("ms-MY") : "-"}</span>${b.catatan ? `<br><span class="kecil">${esc(b.catatan)}</span>` : ""}</div>
        <div class="baris"><button class="btn kecil hijau" data-selesai="${b.id}">Tandakan selesai</button><button class="btn kecil merah" data-balik="${b.id}">Bayaran balik</button></div></li>`).join("")}</ul>` : `<p class="kecil">Tiada. 👍</p>`}</div>

    <div class="kad"><h2>Belian checkout terkini</h2>
      ${terkini.length ? `<div class="jadual-data-bekas"><table class="jadual-data"><thead><tr><th>Tarikh</th><th>Pembeli</th><th>Pakej</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>
      ${terkini.map((b) => `<tr><td class="kecil">${new Date(b.created_at).toLocaleString("ms-MY")}</td><td><b>${esc(b.nama)}</b><br><span class="kecil">${esc(b.email)}</span></td>
        <td>${b.jenis === "sekolah" ? `Lesen sekolah (${b.kuota_guru})${b.sekolah_nama ? `<br><span class="kecil">${esc(b.sekolah_nama)}</span>` : ""}` : "Guru individu"}</td><td>${RM(b.jumlah_sen)}</td><td>${lencanaB(b.status)}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="kecil">Belum ada belian melalui halaman checkout.</p>`}</div>`;
  }
  function ikatMohon() {
    $$("[data-resit]").forEach((x) => (x.onclick = () => cuba(async () => {
      const { data, error } = await sb.storage.from("resit").createSignedUrl(x.dataset.resit, 600);
      if (error) throw error; window.open(data.signedUrl, "_blank", "noopener");
    }, x)));
    $$("[data-sah]").forEach((x) => (x.onclick = () => cuba(async () => {
      if (!confirm("Sahkan bayaran ini? Pastikan wang sudah diterima dalam akaun bank.")) return;
      const t = semak(await sb.rpc("admin_sahkan_bayaran", { p_bayaran: x.dataset.sah }));
      toast(`Disahkan · langganan hingga ${tkh(t)}`); LALUAN.langganan();
    }, x)));
    $$("[data-tolak]").forEach((x) => (x.onclick = () => cuba(async () => {
      const sebab = prompt("Sebab tolak (dipapar kepada pengguna):", "Bayaran tidak dijumpai"); if (sebab === null) return;
      semak(await sb.rpc("admin_tolak_bayaran", { p_bayaran: x.dataset.tolak, p_sebab: sebab.trim() || "Ditolak" }));
      toast("Bayaran ditolak"); LALUAN.langganan();
    }, x)));
    const tanda = (st, soalan, mesej) => (x) => (x.onclick = () => cuba(async () => {
      const c = prompt(soalan, ""); if (c === null) return;
      semak(await sb.rpc("admin_belian_tanda", { p_id: x.dataset.selesai || x.dataset.balik, p_status: st, p_catatan: c.trim() || null }));
      toast(mesej); LALUAN.langganan();
    }, x));
    $$("[data-selesai]").forEach(tanda("berjaya", "Catatan tindakan (cth. lesen sekolah diberi kepada SK X):", "Ditandakan selesai"));
    $$("[data-balik]").forEach(tanda("gagal", "Catatan bayaran balik (buat bayaran balik di Stripe Dashboard dahulu):", "Ditandakan bayaran balik"));
  }
})();
