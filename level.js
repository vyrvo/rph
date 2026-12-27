/* Vyrvo RPH — Level guru (gamifikasi)
 * Level 1 Rookie      : lalai
 * Level 2 Challenger  : Maklumat Guru lengkap + ada jadual waktu
 * Level 3 Pro         : N minggu persekolahan terakhir, semua RPH dihantar tidak lewat (sebelum/pada tarikh PdP)
 * Level 4 Elite       : Pro + sekurang-kurangnya X RPH bergred 5 bintang dalam sesi
 * Level 5 Legend      : Elite + purata gred sesi >= Y
 * Level boleh turun (dikira semula setiap kali). Admin sekolah ubah N/X/Y di Sekolah → Level guru.
 * Lencana di hero Utama; papan level guru di Semakan RPH (penyemak/admin) dan Rekod RPH (guru).
 * Dimuatkan selepas utama.js, gred.js.
 */
"use strict";
(() => {
  const LEVEL = [
    null,
    { n: 1, nama: "Rookie", ikon: "🌱", warna: "#9aa0b8", syarat: "Lengkapkan Maklumat Guru dan jadual waktu" },
    { n: 2, nama: "Challenger", ikon: "🎯", warna: "#2ed3a2", syarat: "Maklumat Guru dan jadual waktu lengkap" },
    { n: 3, nama: "Pro", ikon: "⏱️", warna: "#4aa3ff", syarat: "RPH dihantar tidak lewat beberapa minggu berturut-turut" },
    { n: 4, nama: "Elite", ikon: "⭐", warna: "#f5a524", syarat: "Banyak RPH mendapat 5 bintang" },
    { n: 5, nama: "Legend", ikon: "🏆", warna: "#a78bfa", syarat: "Purata gred tinggi sepanjang sesi" },
  ];
  const W={1:["#8a90a8","#c9cddc"],2:["#13a57d","#7fe8c8"],3:["#2f7fd6","#9cc9ff"],4:["#d98a0b","#ffd27a"],5:["#7652e0","#cbb8ff"]};
  function lencanaLama(n,s=44){const[a,b]=W[n];const id="lg"+n+Math.random().toString(36).slice(2,6);
  const perisai="M24 3 L42 9 V22 C42 34 34 42 24 46 C14 42 6 34 6 22 V9 Z";
  const bintang=(k)=>Array.from({length:k},(_,i)=>{const x=24+(i-(k-1)/2)*5.4;return `<path transform="translate(${x} 35.5) scale(.75)" d="M0 -3.4l1.05 2.13 2.35.34-1.7 1.66.4 2.34L0 1.97l-2.1 1.1.4-2.34-1.7-1.66 2.35-.34z" fill="#fff"/>`}).join("");
  const mahkota=n===5?`<path d="M14 6l4 5 6-7 6 7 4-5v7H14z" fill="#ffd27a" stroke="#fff" stroke-width="1"/>`:"";
  const daun=(sisi)=>Array.from({length:5},(_,i)=>{const t=i/4,y=40-t*26,x=24+sisi*(22.5-t*t*3);return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="1.6" ry="3.4" transform="rotate(${sisi*(35-t*30)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${n===5?"#ffd27a":b}"/>`}).join("");
  const sayap=n>=4?daun(-1)+daun(1):"";
  return `<svg viewBox="-3 0 54 48" width="${s}" height="${s}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>${sayap}<path d="${perisai}" fill="url(#${id})" stroke="#fff" stroke-width="2"/><path d="M24 8 L37 12.5 V22 C37 30.5 31.5 36.5 24 40" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>${mahkota}<text x="24" y="${n>=2?28:30}" text-anchor="middle" font-family="Sora,Arial,sans-serif" font-weight="800" font-size="17" fill="#fff">${n}</text>${n>=2?bintang(n-1):""}</svg>`;}
  const ADA={};[1,2,3,4,5].forEach((n)=>{const im=new Image();im.onload=()=>{ADA[n]=1};im.src=`lencana/level-${n}.webp`;});
  function lencanaSVG(n,s=44){return ADA[n]?`<img class="lv-img" src="lencana/level-${n}.webp" width="${s}" height="${s}" alt="Level ${n}" draggable="false">`:lencanaLama(n,s);}
  const LALAI = { minggu_tepat: 4, rph5: 10, purata: 4.5 };
  const tetapan = () => ({ ...LALAI, ...(S.sekolah?.tetapan_level || {}) });

  const gaya = document.createElement("style");
  gaya.textContent = `
.lv-lencana{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px;margin-bottom:12px;cursor:pointer;color:#fff;text-align:left;width:100%;font:inherit}
.lv-lencana:hover{background:rgba(255,255,255,.12)}
.lv-ikon{flex:none;display:grid;place-items:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}.lv-ikon svg,.lv-cip svg{display:block}
.lv-teks{flex:1;min-width:0}.lv-teks small{display:block;font-size:.7rem;color:#cfd3ef;letter-spacing:.04em}
.lv-teks b{font-size:.98rem}
.lv-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.15);margin:6px 0 3px;overflow:hidden}.lv-bar i{display:block;height:100%;border-radius:99px;background:var(--lv,#9aa0b8)}
.lv-nota{font-size:.7rem;color:#cfd3ef}
.lv-dlg{border:0;border-radius:18px;padding:22px;width:min(620px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;box-shadow:0 24px 60px rgba(17,22,51,.3)}
.lv-dlg::backdrop{background:rgba(17,22,51,.45)}
.lv-tangga{display:grid;gap:8px;margin-top:12px}
.lv-anak{display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--garis,#E3E5EF);border-radius:12px}
.lv-anak.capai{background:#f6fbf9}.lv-anak.kini{border:2px solid var(--lv);background:#fff}

.lv-anak.belum .lv-ikon{filter:grayscale(1);opacity:.5}
.lv-anak b{display:block}.lv-anak small{color:var(--kelabu)}
.lv-semak{list-style:none;padding:0;margin:8px 0 0;font-size:.85rem}.lv-semak li{padding:3px 0}
.lv-cip{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;padding:3px 10px;border-radius:99px;color:#111633;background:color-mix(in srgb,var(--lv) 22%,#fff)}
.lv-papan{width:100%;border-collapse:collapse;font-size:.88rem}.lv-papan th,.lv-papan td{padding:8px 6px;border-bottom:1px solid var(--garis,#E3E5EF);text-align:left}
.lv-papan th{font-size:.75rem;color:var(--kelabu)}.lv-papan tr.saya td{background:color-mix(in srgb,var(--ungu) 9%,var(--kad));font-weight:600}.lv-papan .lv-cip{white-space:nowrap}
.lv-ringkas{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
.lv-tahniah{position:fixed;left:50%;top:22%;transform:translate(-50%,0) scale(.8);z-index:99;background:#111633;color:#fff;border-radius:20px;padding:22px 28px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);opacity:0;transition:.35s}
.lv-tahniah.tunjuk{opacity:1;transform:translate(-50%,0) scale(1)}.lv-tahniah div{font-size:2.6rem}
.lv-img{display:block;object-fit:contain}
#lvLencana .lv-ikon{animation:lvNafas 3s ease-in-out infinite}
@keyframes lvNafas{0%,100%{filter:drop-shadow(0 0 4px var(--lv,#F5A524))}50%{filter:drop-shadow(0 0 12px var(--lv,#F5A524))}}
.lv-tahniah div .lv-img{margin:0 auto;animation:lvMuncul .9s cubic-bezier(.2,1.6,.4,1) both,lvCahaya 1.6s ease-in-out .9s infinite}
@keyframes lvMuncul{0%{transform:scale(.2) rotate(-20deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes lvCahaya{0%,100%{filter:drop-shadow(0 0 8px #F5A524)}50%{filter:drop-shadow(0 0 26px #6D4AFF)}}`;
  document.head.append(gaya);

  /* ---------- Kiraan ---------- */
  async function ambilRph(pertapis) {
    const out = [], dari = S.sesi?.mula || `${TAHUN}-01-01`;
    for (let i = 0; ; i += 1000) {
      const d = semak(await pertapis(sb.from("rph").select("user_id,tarikh,status,dihantar_pada,gred,tema").gte("tarikh", dari)).order("tarikh").range(i, i + 999));
      out.push(...d); if (d.length < 1000) break;
    }
    return out;
  }
  const lengkap = (mk) => !!(mk && mk.no_kp && mk.jantina && mk.opsyen);
  // aras: tahap syarat gred daripada pelayan (1 = cukup RPH 5 bintang, 2 = purata juga cukup) apabila gred guru lain disembunyikan
  function kira(rph, mk, adaJadual, aras = null) {
    const t = tetapan(), hariIni = iso(new Date());
    const st = { maklumat: lengkap(mk), jadual: adaJadual, tepat: 0, rph5: 0, purata: 0, bilGred: 0 };
    // minggu tepat masa berturut (minggu lengkap terakhir)
    const mNow = S.sesi && hariIni >= S.sesi.mula ? mingguSemasa() : 0;
    const tepat = (x) => x.status !== "draf" && x.dihantar_pada && x.dihantar_pada.slice(0, 10) <= x.tarikh;
    for (let m = mNow - 1; m >= 1; m--) {
      const a = tarikhMinggu(m), b = tarikhHari(m, 6);
      const r = rph.filter((x) => x.tarikh >= a && x.tarikh <= b && !/^Program (Minggu Pertama|Transisi)/.test(x.tema || ""));
      if (!r.length && rph.some((x) => x.tarikh >= a && x.tarikh <= b)) continue;
      if (!r.length || !r.every(tepat)) break;
      st.tepat++;
    }
    const g = rph.filter((x) => x.gred);
    st.bilGred = g.length; st.rph5 = g.filter((x) => x.gred === 5).length;
    st.purata = g.length ? g.reduce((s, x) => s + x.gred, 0) / g.length : 0;
    let lv = 1;
    if (st.maklumat && st.jadual) lv = 2;
    if (lv === 2 && st.tepat >= t.minggu_tepat) lv = 3;
    if (lv === 3 && (aras === null ? st.rph5 >= t.rph5 : aras >= 1)) lv = 4;
    if (lv === 4 && (aras === null ? st.purata >= t.purata : aras >= 2)) lv = 5;
    // kemajuan ke level seterusnya
    let maju = 1, nota = "Level tertinggi dicapai 🎉";
    if (lv === 1) { const n = (st.maklumat ? 1 : 0) + (st.jadual ? 1 : 0); maju = n / 2; nota = !st.maklumat ? "Lengkapkan Maklumat Guru ke Level 2" : "Masukkan jadual waktu ke Level 2"; }
    else if (lv === 2) { maju = st.tepat / t.minggu_tepat; nota = `${st.tepat}/${t.minggu_tepat} minggu hantar RPH tidak lewat ke Level 3`; }
    else if (lv === 3) { maju = st.rph5 / t.rph5; nota = `${st.rph5}/${t.rph5} RPH 5 bintang ke Level 4`; }
    else if (lv === 4) { maju = Math.min(1, st.purata / t.purata); nota = `Purata ${st.purata.toFixed(1)}/${t.purata} bintang ke Level 5`; }
    return { lv, st, maju: Math.max(0, Math.min(1, maju)), nota };
  }
  async function kiraSaya() {
    const [rph, mk] = await Promise.all([
      ambilRph((q) => q.eq("user_id", S.user.id)),
      sb.from("maklumat_guru").select("*").eq("user_id", S.user.id).maybeSingle().then((x) => x.data),
    ]);
    return kira(rph, mk, S.jadual.length > 0);
  }

  /* ---------- Paparan ---------- */
  function senaraiSyarat(h) {
    const t = tetapan(), s = h.st, ok = (b) => (b ? "✅" : "⬜");
    return `<ul class="lv-semak">
      <li>${ok(s.maklumat)} Maklumat Guru lengkap (No. KP, jantina, opsyen)</li>
      <li>${ok(s.jadual)} Jadual waktu diisi</li>
      <li>${ok(s.tepat >= t.minggu_tepat)} ${t.minggu_tepat} minggu berturut RPH dihantar tidak lewat <span class="kecil">(kini ${s.tepat})</span></li>
      <li>${ok(s.rph5 >= t.rph5)} ${t.rph5} RPH mendapat 5 bintang <span class="kecil">(kini ${s.rph5})</span></li>
      <li>${ok(s.purata >= t.purata && s.bilGred)} Purata gred ${t.purata} bintang ke atas <span class="kecil">(kini ${s.purata ? s.purata.toFixed(1) : "-"})</span></li></ul>
      <p class="kecil" style="margin-top:8px">"Tidak lewat" = RPH dihantar untuk semakan sebelum atau pada hari PdP. Level dikira semula setiap hari dan boleh turun.</p>`;
  }
  function bukaTangga(h) {
    let d = $("#lvDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "lvDlg"; d.className = "lv-dlg"; document.body.append(d); }
    d.style.setProperty("--lv", LEVEL[h.lv].warna);
    d.innerHTML = `<div class="baris ruang"><h2 style="margin:0">Level guru</h2><button class="btn kecil garis" id="lvTutup">✕</button></div>
      <div class="lv-tangga">${LEVEL.slice(1).reverse().map((L) => `<div class="lv-anak ${L.n === h.lv ? "kini" : L.n < h.lv ? "capai" : "belum"}" style="--lv:${L.warna}">
        <span class="lv-ikon">${lencanaSVG(L.n, 38)}</span><div><b>Level ${L.n} · ${L.nama}${L.n === h.lv ? " (anda)" : ""}</b><small>${L.syarat}</small></div></div>`).join("")}</div>
      <h3 style="margin:16px 0 0">Kemajuan anda</h3>${senaraiSyarat(h)}`;
    $("#lvTutup", d).onclick = () => d.close();
    d.showModal();
  }
  function tahniah(lv) {
    const L = LEVEL[lv], el = document.createElement("div");
    el.className = "lv-tahniah"; el.innerHTML = `<div>${lencanaSVG(lv, 140)}</div><b>Tahniah!</b><br>Anda kini Level ${lv} · ${L.nama}`;
    document.body.append(el); requestAnimationFrame(() => el.classList.add("tunjuk"));
    setTimeout(() => { el.classList.remove("tunjuk"); setTimeout(() => el.remove(), 400); }, 3200);
  }

  const asalUtama = LALUAN.utama;
  LALUAN.utama = async (...a) => {
    const r0 = await asalUtama(...a);
    const tempat = $("#app .ut-kemajuan"); if (!tempat) return r0;
    try {
      const h = await kiraSaya(), L = LEVEL[h.lv];
      tempat.insertAdjacentHTML("afterbegin", `<button type="button" class="lv-lencana" id="lvLencana" style="--lv:${L.warna}">
        <span class="lv-ikon">${lencanaSVG(h.lv, 46)}</span><span class="lv-teks"><small>LEVEL ${h.lv}</small><b>${L.nama}</b>
        <span class="lv-bar"><i style="width:${Math.round(h.maju * 100)}%"></i></span><span class="lv-nota">${esc(h.nota)}</span></span></button>`);
      $("#lvLencana").onclick = () => bukaTangga(h);
      const k = "vyrvo-level-" + S.user.id;
      let lama = 0; try { lama = +localStorage.getItem(k) || 0; localStorage.setItem(k, h.lv); } catch { /* */ }
      if (lama && h.lv > lama) tahniah(h.lv);
    } catch (e) { console.warn("level", e); }
    return r0;
  };

  /* ---------- Papan level (Semakan RPH) ---------- */
  const asalSemakan = LALUAN.semakan;
  LALUAN.semakan = async (...a) => {
    const r0 = await asalSemakan(...a);
    if (!["penyemak", "admin_sekolah"].includes(S.profil?.peranan) || !S.profil.sekolah_id) return r0;
    await papanLevel();
    return r0;
  };
  // Ringkasan penghantaran semua guru sekolah (RPC rekod_sekolah; tiada isi RPH, ulasan atau draf). Dikongsi dengan rekod-hantar.js.
  let cacheRekod = null;
  window.rekodSekolah = () => {
    if (cacheRekod && Date.now() - cacheRekod.pada < 15000) return cacheRekod.janji;
    const janji = sb.rpc("rekod_sekolah", { p_dari: S.sesi?.mula || `${TAHUN}-01-01` }).then((x) => {
      const d = semak(x) || {};
      return { aras: d.aras || {}, maklumat: new Set(d.maklumat || []), jadual: new Set(d.jadual || []),
        rph: (d.rph || []).flatMap(([user_id, tarikh, n, dihantar_pada, gred, prog]) => Array.from({ length: n }, (_, i) =>
          ({ user_id, tarikh, status: "dihantar", dihantar_pada, gred: gred[i] || null, tema: prog ? "Program Minggu Pertama" : null }))) };
    });
    cacheRekod = { pada: Date.now(), janji };
    janji.then(null, () => { cacheRekod = null; });
    return janji;
  };
  async function papanLevel() {
    const [guru, rek, saya] = await Promise.all([
      sb.from("profil").select("id,nama").eq("sekolah_id", S.profil.sekolah_id).then((x) => x.data || []),
      window.rekodSekolah(), kiraSaya(),
    ]);
    const guruSahaja = S.profil.peranan === "guru"; // guru tidak nampak gred guru lain
    const penuh = { no_kp: 1, jantina: 1, opsyen: 1 };
    const baris = guru.map((g) => ({ g, h: g.id === S.user.id ? saya : kira(rek.rph.filter((x) => x.user_id === g.id), rek.maklumat.has(g.id) ? penuh : null, rek.jadual.has(g.id), guruSahaja ? rek.aras[g.id] || 0 : null) }))
      .sort((x, y) => y.h.lv - x.h.lv || (guruSahaja ? y.h.st.tepat - x.h.st.tepat : y.h.st.purata - x.h.st.purata) || (x.g.nama || "").localeCompare(y.g.nama || "", "ms"));
    const bil = [0, 0, 0, 0, 0, 0]; baris.forEach((b) => bil[b.h.lv]++);
    app().insertAdjacentHTML("beforeend", `<div class="kad"><div class="baris ruang"><h2>Papan level guru</h2>
      ${S.profil.peranan === "admin_sekolah" ? `<a class="btn kecil garis" href="#sekolah?t=level">⚙ Tetapan level</a>` : ""}</div>
      <div class="lv-ringkas">${LEVEL.slice(1).reverse().map((L) => `<span class="lv-cip" style="--lv:${L.warna}">${lencanaSVG(L.n, 20)} ${L.nama} · ${bil[L.n]}</span>`).join("")}</div>
      <div style="overflow-x:auto"><table class="lv-papan"><thead><tr><th>Guru</th><th>Level</th><th>Minggu tepat</th>${guruSahaja ? "" : "<th>RPH ★5</th><th>Purata</th><th>Seterusnya</th>"}</tr></thead><tbody>
      ${baris.map(({ g, h }) => `<tr${g.id === S.user.id ? ' class="saya"' : ""}><td>${esc(g.nama)}${g.id === S.user.id ? " <small>(anda)</small>" : ""}</td><td><span class="lv-cip" style="--lv:${LEVEL[h.lv].warna}">${lencanaSVG(h.lv, 20)} ${h.lv} · ${LEVEL[h.lv].nama}</span></td>
        <td>${h.st.tepat}</td>${guruSahaja ? "" : `<td>${h.st.rph5}</td><td>${h.st.bilGred ? h.st.purata.toFixed(1) : "-"}</td><td class="kecil">${esc(h.nota)}</td>`}</tr>`).join("")}
      </tbody></table></div></div>`);
  }
  window.papanLevel = papanLevel;

  /* ---------- Sekolah → Level guru (tetapan) ---------- */
  const asalSekolah = LALUAN.sekolah;
  LALUAN.sekolah = async (...a) => {
    const r0 = await asalSekolah(...a);
    const menu = $(".sek-menu");
    if (!menu || S.profil?.peranan !== "admin_sekolah") return r0;
    const pautan = document.createElement("a");
    pautan.href = "#sekolah?t=level";
    pautan.innerHTML = `<span style="font-size:15px">🏆</span><span>Level guru</span>`;
    menu.append(pautan);
    if (param().t !== "level") return r0;
    menu.querySelectorAll("a").forEach((x) => x.classList.toggle("aktif", x === pautan));
    pautan.scrollIntoView({ block: "nearest", inline: "nearest" });
    const t = tetapan();
    $(".sek-isi").innerHTML = `<div class="kad"><h2>Tetapan level guru</h2>
      <p class="kecil">Level dikira automatik setiap hari dan boleh naik atau turun. Ubah syarat ikut keperluan sekolah.</p>
      <div class="lv-tangga">
        <div class="lv-anak" style="--lv:${LEVEL[1].warna}"><span class="lv-ikon">${lencanaSVG(1, 38)}</span><div><b>Level 1 · Rookie</b><small>Semua guru bermula di sini</small></div></div>
        <div class="lv-anak" style="--lv:${LEVEL[2].warna}"><span class="lv-ikon">${lencanaSVG(2, 38)}</span><div><b>Level 2 · Challenger</b><small>Maklumat Guru lengkap (No. KP, jantina, opsyen) dan jadual waktu diisi</small></div></div>
        <div class="lv-anak" style="--lv:${LEVEL[3].warna}"><span class="lv-ikon">${lencanaSVG(3, 38)}</span><div style="flex:1"><b>Level 3 · Pro</b><small>Bilangan minggu berturut RPH dihantar tidak lewat</small></div><input id="lvM" type="number" min="1" max="20" value="${t.minggu_tepat}" style="width:80px;margin:0"></div>
        <div class="lv-anak" style="--lv:${LEVEL[4].warna}"><span class="lv-ikon">${lencanaSVG(4, 38)}</span><div style="flex:1"><b>Level 4 · Elite</b><small>Bilangan RPH mendapat 5 bintang dalam sesi</small></div><input id="lvR" type="number" min="1" max="500" value="${t.rph5}" style="width:80px;margin:0"></div>
        <div class="lv-anak" style="--lv:${LEVEL[5].warna}"><span class="lv-ikon">${lencanaSVG(5, 38)}</span><div style="flex:1"><b>Level 5 · Legend</b><small>Purata gred minimum sepanjang sesi</small></div><input id="lvP" type="number" min="1" max="5" step="0.1" value="${t.purata}" style="width:80px;margin:0"></div>
      </div>
      <p class="baris" style="margin-top:14px"><button class="btn" id="bLvSimpan">Simpan tetapan</button><button class="btn garis" id="bLvLalai">Tetapkan semula</button><a class="btn garis" href="#semakan">Lihat papan level</a></p></div>`;
    $("#bLvLalai").onclick = () => { $("#lvM").value = LALAI.minggu_tepat; $("#lvR").value = LALAI.rph5; $("#lvP").value = LALAI.purata; };
    $("#bLvSimpan").onclick = (e) => cuba(async () => {
      const v = { minggu_tepat: Math.max(1, +$("#lvM").value || 4), rph5: Math.max(1, +$("#lvR").value || 10), purata: Math.min(5, Math.max(1, +$("#lvP").value || 4.5)) };
      S.sekolah = semak(await sb.from("sekolah").update({ tetapan_level: v }).eq("id", S.sekolah.id).select().single());
      toast("Tetapan level disimpan");
    }, e.target);
    return r0;
  };
})();
