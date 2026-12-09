/* Vyrvo RPH — Semakan RPH dikumpul ikut guru
 * Senarai semakan memaparkan kad guru (nama + bilangan RPH). Klik guru → senarai RPH guru itu sahaja,
 * dan "Sahkan semua" hanya untuk guru tersebut. Dimuatkan selepas gred.js / level.js / sekolah.js.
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
.sg-kembali{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;font-weight:600;color:var(--ungu);text-decoration:none}
.sg-tajuk{display:flex;align-items:center;gap:10px;margin:0 0 10px}`;
  document.head.append(css);

  const inisial = (n) => (n || "?").split(/\s+/).filter((w) => !/^(bin|binti|bt|b|a\/l|a\/p)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  const asal = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    const r0 = await asal(...a);
    try {
      const p = param(), st = p.s || "dihantar", gid = p.g;
      const ul = [...document.querySelectorAll("#app ul.senarai")].find((u) => u.querySelector('a[href^="#semak?id="]'));
      if (!ul) return r0;
      const [{ data: rph }, { data: guru }] = await Promise.all([
        sb.from("rph").select("id,user_id,tarikh").neq("user_id", S.user.id).eq("status", st).order("tarikh", { ascending: false }).limit(200),
        sb.from("profil").select("id,nama").eq("sekolah_id", S.profil.sekolah_id),
      ]);
      const pemilik = new Map((rph || []).map((r) => [r.id, r.user_id]));
      const nama = (id) => guru?.find((g) => g.id === id)?.nama || "-";
      const kadSenarai = ul.closest(".kad");
      const sah = document.getElementById("bSahSemua");
      const blokSah = sah?.closest("p");
      const pilihGred = blokSah?.previousElementSibling?.querySelector?.("label") ? blokSah.previousElementSibling : null;
      const ke = (o) => { const n = { ...param(), ...o }; Object.keys(n).forEach((k) => n[k] == null && delete n[k]); location.hash = "#semakan?" + new URLSearchParams(n); };

      if (!gid) {
        // Paparan kumpulan: satu kad bagi setiap guru
        const kump = {};
        (rph || []).forEach((r) => { (kump[r.user_id] ||= []).push(r); });
        const senarai = Object.entries(kump).map(([id, rs]) => ({ id, nama: nama(id), n: rs.length, akhir: rs[0].tarikh }))
          .sort((x, y) => x.nama.localeCompare(y.nama));
        kadSenarai.hidden = true; if (blokSah) blokSah.hidden = true; if (pilihGred) pilihGred.hidden = true;
        const grid = document.createElement("div"); grid.className = "sg-grid";
        grid.innerHTML = senarai.length
          ? senarai.map((g) => `<a class="sg-guru" href="#" data-g="${g.id}"><span class="sg-av">${esc(inisial(g.nama))}</span>
              <span><b>${esc(g.nama)}</b><small>Terkini: ${tarikhBM(g.akhir)}</small></span><span class="sg-bil">${g.n}</span></a>`).join("")
          : `<div class="kad kecil" style="grid-column:1/-1">Tiada RPH.</div>`;
        kadSenarai.before(grid);
        grid.querySelectorAll("[data-g]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); ke({ g: x.dataset.g }); }));
      } else {
        // Paparan seorang guru: tapis senarai, Sahkan semua hanya untuk guru ini
        let n = 0;
        ul.querySelectorAll("li").forEach((li) => {
          const id = li.querySelector('a[href^="#semak?id="]')?.getAttribute("href").split("id=")[1];
          if (!id) return;
          const milik = pemilik.get(id) === gid; li.hidden = !milik; if (milik) n++;
        });
        if (sah) { sah.textContent = `✔ Sahkan semua (${n})`; if (!n) blokSah.hidden = true; }
        // gred.js membaca semua pautan dalam .senarai — buang yang tersembunyi supaya hanya RPH guru ini disahkan
        ul.querySelectorAll("li[hidden]").forEach((li) => li.remove());
        if (!n) ul.innerHTML = `<li class="kecil">Tiada RPH.</li>`;
        const atas = document.createElement("div");
        atas.innerHTML = `<a class="sg-kembali" href="#">← Semua guru</a>
          <div class="sg-tajuk"><span class="sg-av">${esc(inisial(nama(gid)))}</span><div><b>${esc(nama(gid))}</b><div class="kecil">${n} RPH</div></div></div>`;
        (pilihGred || blokSah || kadSenarai).before(atas);
        atas.querySelector(".sg-kembali").onclick = (e) => { e.preventDefault(); ke({ g: null }); };
      }
      // Tukar tab kekalkan guru yang dipilih
      document.querySelectorAll("#app .tab button[data-s]").forEach((b) => (b.onclick = () => ke({ s: b.dataset.s })));
    } catch (e) { console.warn("semakan-guru", e); }
    return r0;
  };
})();
