/* Vyrvo RPH — Semakan RPH dikumpul ikut guru
 * Senarai semakan memaparkan kad guru (nama + bilangan RPH). Klik guru → senarai RPH guru itu sahaja,
 * dan "Sahkan semua" hanya untuk guru tersebut. Admin sekolah: tab "Semua guru" (menunggu, pindaan, disahkan).
 * Bilangan datang daripada RPC semakan_ringkas supaya tiada guru tertinggal apabila RPH banyak. Dimuatkan selepas gred.js / level.js / sekolah.js.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `.sg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin:0 0 14px}
.sg-guru{display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--garis);border-radius:14px;background:var(--kad);text-decoration:none;color:var(--teks);transition:transform .12s,box-shadow .12s}
.sg-guru:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(17,22,51,.08)}
.sg-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--ungu);color:#fff;font-weight:700;flex:none}
.sg-guru b{display:block;font-size:.92rem;line-height:1.25}
.sg-guru small{color:var(--kelabu);font-size:.76rem}
.sg-bil{margin-left:auto;background:var(--kuning);color:var(--malam);font-weight:700;border-radius:99px;padding:2px 10px;font-size:.8rem;flex:none}
.sg-isi{min-width:0;flex:1}.sg-guru small{display:block}.sg-st{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}.sg-st .lencana{font-size:.7rem;margin:0}
.sg-n{display:inline-block;min-width:18px;padding:0 6px;margin-left:4px;border-radius:99px;background:color-mix(in srgb,var(--ungu) 14%,transparent);color:var(--ungu);font-size:.72rem;font-weight:700;text-align:center}
.sg-kembali{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;font-weight:600;color:var(--ungu);text-decoration:none}
.sg-tajuk{display:flex;align-items:center;gap:10px;margin:0 0 10px}`;
  document.head.append(css);

  const inisial = (n) => (n || "?").split(/\s+/).filter((w) => !/^(bin|binti|bt|b|a\/l|a\/p)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  const asal = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    const r0 = await asal(...a);
    try {
      const p = param(), gid = p.g, admin = S.profil?.peranan === "admin_sekolah";
      const semua = admin && !p.s && !gid, st = p.s || "dihantar"; // admin sekolah: paparan asal ialah semua guru yang sudah menghantar
      const tab = document.querySelector("#app .tab"), ul = tab && [...document.querySelectorAll("#app ul.senarai")].find((u) => tab.compareDocumentPosition(u) & 4);
      if (!ul) return r0;
      const [{ data: ringkas, error }, { data: guru }, { data: tetap }] = await Promise.all([
        sb.rpc("semakan_ringkas"),
        sb.from("profil").select("id,nama").eq("sekolah_id", S.profil.sekolah_id),
        admin ? sb.from("penyemak_guru").select("penyemak_id,guru_id").eq("sekolah_id", S.profil.sekolah_id) : { data: [] },
      ]);
      if (error) throw error;
      const nama = (id) => guru?.find((g) => g.id === id)?.nama || "-";
      const kira = new Map();
      (ringkas || []).forEach((x) => { const k = kira.get(x.id) || { id: x.id, nama: nama(x.id), dihantar: 0, pindaan: 0, disahkan: 0, akhir: {}, hantar: "" }; k[x.status] = x.n; k.akhir[x.status] = x.tarikh; if ((x.hantar || "") > k.hantar) k.hantar = x.hantar; kira.set(x.id, k); });
      const kadSenarai = ul.closest(".kad");
      const sah = document.getElementById("bSahSemua");
      const blokSah = sah?.closest("p");
      const pilihGred = blokSah?.previousElementSibling?.querySelector?.("label") ? blokSah.previousElementSibling : null;
      const ke = (o) => { const n = { ...param(), ...o }; Object.keys(n).forEach((k) => n[k] == null && delete n[k]); location.hash = "#semakan?" + new URLSearchParams(n); };

      // Tab status: bilangan RPH (seorang guru atau semua) + tab "Semua guru" untuk admin sekolah
      const LABEL = { dihantar: "Dihantar", pindaan: "Perlu pindaan", disahkan: "Disahkan" }, skop = gid ? [kira.get(gid)].filter(Boolean) : [...kira.values()];
      tab.querySelectorAll("button[data-s]").forEach((b) => {
        const n = skop.reduce((j, g) => j + (g[b.dataset.s] || 0), 0); if (n) b.insertAdjacentHTML("beforeend", ` <span class="sg-n">${n}</span>`);
        if (semua) b.classList.remove("aktif"); b.onclick = () => ke({ s: b.dataset.s });
      });
      if (admin) {
        tab.insertAdjacentHTML("afterbegin", `<button type="button" class="${semua ? "aktif" : ""}" id="sgSemua">Semua guru${kira.size ? ` <span class="sg-n">${kira.size}</span>` : ""}</button>`);
        document.getElementById("sgSemua").onclick = () => ke({ s: null, g: null });
      }

      if (!gid) {
        // Paparan kumpulan: satu kad bagi setiap guru
        const senarai = [...kira.values()].filter((g) => semua || g[st]).sort((x, y) => (semua ? !!y.dihantar - !!x.dihantar : 0) || x.nama.localeCompare(y.nama));
        const penyemak = (id) => (tetap || []).filter((t) => t.guru_id === id).map((t) => nama(t.penyemak_id)).join(", ");
        kadSenarai.hidden = true; if (blokSah) blokSah.hidden = true; if (pilihGred) pilihGred.hidden = true;
        const grid = document.createElement("div"); grid.className = "sg-grid";
        const kosong = semua || st === "dihantar" ? `<b>${semua ? "Belum ada guru menghantar RPH." : "Tiada RPH menunggu semakan."}</b><br>RPH yang masih draf tidak dipaparkan. Nama guru muncul di sini selepas mereka menekan <b>Hantar untuk semakan</b>.` : "Tiada RPH.";
        grid.innerHTML = senarai.length
          ? senarai.map((g) => `<a class="sg-guru" href="#" data-g="${g.id}"><span class="sg-av">${esc(inisial(g.nama))}</span>
              <span class="sg-isi"><b>${esc(g.nama)}</b><small>${semua ? `Hantar terakhir: ${g.hantar ? tarikhBM(iso(new Date(g.hantar))) : "-"}` : `Terkini: ${tarikhBM(g.akhir[st])}`}</small>${admin ? `<small>Penyemak: ${esc(penyemak(g.id) || "belum ditetapkan")}</small>` : ""}
              ${semua ? `<span class="sg-st">${Object.keys(LABEL).filter((k) => g[k]).map((k) => `<span class="lencana ${k}">${g[k]} ${k === "dihantar" ? "menunggu" : LABEL[k].toLowerCase()}</span>`).join("")}</span>` : ""}</span>${semua ? "" : `<span class="sg-bil">${g[st]}</span>`}</a>`).join("")
          : `<div class="kad kecil" style="grid-column:1/-1">${kosong}</div>`;
        kadSenarai.before(grid);
        grid.querySelectorAll("[data-g]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); const g = kira.get(x.dataset.g); ke({ g: g.id, s: semua ? Object.keys(LABEL).find((k) => g[k]) : st }); }));
      } else {
        // Paparan seorang guru: ambil senarai guru ini sahaja; Sahkan semua hanya untuk guru ini
        const rph = semak(await sb.from("rph").select("id,tarikh,kelas,subjek_nama,tajuk").eq("user_id", gid).eq("status", st).order("tarikh", { ascending: false }).limit(200)), n = rph.length;
        ul.innerHTML = rph.map((r) => `<li><div><b>${esc(r.kelas)}</b> · ${esc(r.subjek_nama)}<br><span class="kecil">${tarikhBM(r.tarikh)} · ${esc(r.tajuk || "")}</span></div>
          <div class="baris"><a class="btn kecil garis" href="#semak?id=${r.id}">Buka</a></div></li>`).join("") || `<li class="kecil">Tiada RPH.</li>`;
        if (sah) { sah.textContent = `✔ Sahkan semua (${n})`; if (!n) { blokSah.hidden = true; if (pilihGred) pilihGred.hidden = true; } }
        const atas = document.createElement("div");
        atas.innerHTML = `<a class="sg-kembali" href="#">← Semua guru</a>
          <div class="sg-tajuk"><span class="sg-av">${esc(inisial(nama(gid)))}</span><div><b>${esc(nama(gid))}</b><div class="kecil">${n} RPH</div></div></div>`;
        (pilihGred || blokSah || kadSenarai).before(atas);
        atas.querySelector(".sg-kembali").onclick = (e) => { e.preventDefault(); ke(admin ? { g: null, s: null } : { g: null }); };
      }
    } catch (e) { console.warn("semakan-guru", e); }
    return r0;
  };
})();
