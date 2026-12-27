/* Vyrvo RPH — Model PdP dalam editor RPH & jana RPH mingguan
 * - Editor RPH: dropdown "Model" (tiada butang AI; AI hanya melalui Jana RPH minggu ini); butang "Isi rangka" ikut model; pilihan diingat ikut subjek.
 * - AI (ai-jana) menerima `model`, `model_nama` & `model_fasa` dan menjana aktiviti ikut fasa model.
 * - Halaman Minggu: dropdown model di sebelah "Jana RPH minggu ini"; draf yang dijana terus diisi rangka fasa model.
 * Dimuatkan selepas app.js.
 */
"use strict";
(() => {
  // [label BM, panduan BM, label EN, panduan EN]
  // Lima templat sahaja (pilihan guru, 20 Dis 2026). Model lama dibuang daripada senarai; RPH tersimpan tidak berubah.
  const MODEL = {
    pak21: { nama: "PAK21 (Pembelajaran Abad ke-21)", nama_en: "21st Century Learning (PAK21)", fasa: [
      ["Pencetus Minat", "Seluruh kelas: soalan pencetus / video / permainan ringkas; kaitkan dengan pengetahuan sedia ada.", "Hook", "Whole class: trigger question / video / quick game; link to prior knowledge."],
      ["Think-Pair-Share", "Murid berfikir sendiri, berbincang berpasangan, kemudian berkongsi dengan kelas.", "Think-Pair-Share", "Pupils think alone, discuss in pairs, then share with the class."],
      ["Aktiviti Kolaboratif (Round Table / Gallery Walk)", "Kumpulan menghasilkan kerja bersama (Round Table), kemudian bergerak menilai hasil kumpulan lain (Gallery Walk).", "Collaborative Task (Round Table / Gallery Walk)", "Groups build work together (Round Table), then move around to review other groups' work (Gallery Walk)."],
      ["Hot Seat / Pembentangan", "Wakil kumpulan duduk di kerusi panas dan menjawab soalan rakan / membentang hasil.", "Hot Seat / Presentation", "A group representative takes the hot seat and answers peers' questions / presents."],
      ["Refleksi & Tiket Keluar", "Murid menulis refleksi ringkas (cth. 3-2-1) atau tiket keluar untuk menyemak pencapaian objektif.", "Reflection & Exit Ticket", "Pupils write a short reflection (e.g. 3-2-1) or an exit ticket to check the objective."]] },
    "5e": { nama: "Inkuiri 5E", fasa: [
      ["Penglibatan (Engage)", "Rangsang minat dengan soalan pencetus / situasi / video; cungkil pengetahuan sedia ada.", "Engage", "Spark interest with a trigger question / situation / video; elicit prior knowledge."],
      ["Penerokaan (Explore)", "Murid menyiasat / memerhati / berbincang dalam kumpulan; guru sebagai fasilitator.", "Explore", "Pupils investigate / observe / discuss in groups; teacher facilitates."],
      ["Penerangan (Explain)", "Murid membentangkan dapatan; guru memperjelas konsep dan istilah.", "Explain", "Pupils present findings; teacher clarifies concepts and vocabulary."],
      ["Pengembangan (Elaborate)", "Murid mengaplikasi konsep dalam situasi baharu (KBAT).", "Elaborate", "Pupils apply the concept in a new situation (HOTS)."],
      ["Penilaian (Evaluate)", "Semak kefahaman melalui kuiz / lembaran kerja / soal jawab.", "Evaluate", "Check understanding through a quiz / worksheet / Q&A."]] },
    pbp: { nama: "Pembelajaran Berasaskan Projek & Inkuiri", nama_en: "Project-Based & Inquiry Learning", alias: ["Pembelajaran Berasaskan Projek"], fasa: [
      ["Soalan Inkuiri / Cabaran", "Kemukakan soalan utama atau masalah sebenar yang perlu disiasat / diselesaikan.", "Driving Question / Challenge", "Pose the driving question or a real problem to investigate / solve."],
      ["Siasat & Rancang", "Murid membuat ramalan, mencari maklumat dan merancang langkah dalam kumpulan.", "Investigate & Plan", "Pupils predict, gather information and plan their steps in groups."],
      ["Laksana & Hasilkan", "Murid melaksanakan siasatan / projek dan menghasilkan produk; guru memantau dan membimbing.", "Carry Out & Create", "Pupils carry out the investigation / project and create a product; teacher monitors and guides."],
      ["Bentang & Nilai", "Kumpulan membentang dapatan / produk; penilaian rakan dan guru.", "Present & Assess", "Groups present findings / products; peer and teacher assessment."],
      ["Refleksi & Kaitkan", "Murid merumus apa yang dipelajari dan mengaitkannya dengan kehidupan sebenar.", "Reflect & Connect", "Pupils summarise what they learnt and link it to real life."]] },
    terbeza: { nama: "Pembelajaran Terbeza (3 Kumpulan)", nama_en: "Differentiated Learning (3 Groups)", fasa: [
      ["Pengenalan Seluruh Kelas", "Semua murid bersama: rangsang minat, nyatakan objektif yang SAMA untuk semua murid dan tunjuk cara konsep utama.", "Whole-Class Introduction", "All pupils together: spark interest, state the SAME objective for everyone and model the key concept."],
      ["Kumpulan Asas (Bimbingan Guru)", "Murid yang perlukan sokongan: tugasan asas dengan bahan konkrit / visual; guru membimbing secara langsung.", "Support Group (Teacher-Guided)", "Pupils who need support: basic task with concrete / visual materials; teacher guides directly."],
      ["Kumpulan Sederhana", "Murid aras sederhana: latihan berpasangan / berkumpulan pada aras biasa; guru memantau.", "Core Group", "Pupils at the expected level: pair / group practice; teacher monitors."],
      ["Kumpulan Cekap (Cabaran)", "Murid yang sudah menguasai: tugasan pengayaan / KBAT, cth. masalah cerita atau cipta soalan sendiri untuk rakan.", "Extension Group (Challenge)", "Pupils who have mastered it: enrichment / HOTS task, e.g. word problems or creating questions for peers."],
      ["Perkongsian & Tiket Keluar", "Kumpulan berkongsi hasil; tiket keluar mengikut aras kumpulan untuk menyemak pencapaian objektif.", "Sharing & Exit Ticket", "Groups share their work; exit ticket at each group's level to check the objective."]] },
    berbalik: { nama: "Kelas Berbalik (Flipped Classroom)", nama_en: "Flipped Classroom", fasa: [
      ["Sebelum Kelas (Di Rumah)", "Murid menonton video / membaca bahan ringkas di rumah dan menjawab 2-3 soalan semakan (tidak dikira dalam masa PdP).", "Before Class (At Home)", "Pupils watch a video / read short material at home and answer 2-3 check questions (not counted in lesson time)."],
      ["Semak Kefahaman", "Kuiz ringkas / soal jawab tentang bahan pra-kelas; kenal pasti salah faham.", "Check Understanding", "Short quiz / Q&A on the pre-class material; identify misconceptions."],
      ["Aktiviti Aplikasi", "Murid menyelesaikan tugasan / latihan berkumpulan menggunakan konsep; guru membimbing.", "Application Activity", "Pupils solve tasks / practice in groups using the concept; teacher guides."],
      ["Perbincangan & Pengukuhan", "Kumpulan berkongsi jawapan; guru memperjelas salah faham dan mengukuhkan konsep.", "Discussion & Reinforcement", "Groups share answers; teacher clarifies misconceptions and reinforces the concept."],
      ["Tugasan Seterusnya", "Maklumkan bahan pra-kelas untuk pelajaran berikutnya.", "Next Task", "Assign the pre-class material for the next lesson."]] },
  };
  const INKUIRI = ["5e"];
  // nama_en: label EN dalam dropdown bagi model yang tiada dalam kamus i18n.js (tukar bahasa memuat semula halaman)
  const EN_UI = (() => { try { return window.I18N?.bahasa?.() === "en"; } catch { return false; } })();
  const SENARAI = `<option value="biasa">Model: Biasa</option>${Object.entries(MODEL).map(([k, m]) => `<option value="${k}">Model: ${EN_UI && m.nama_en ? m.nama_en : m.nama}</option>`).join("")}`;
  const kunci = (s) => "vyrvo-model-" + (s || "umum");
  // Pilihan yang diingat tetapi modelnya sudah dibuang -> kembali ke "biasa"
  const ingat = (subjekId) => { try { const k = localStorage.getItem(kunci(subjekId)); return k && MODEL[k] ? k : "biasa"; } catch { return "biasa"; } };
  const bahasaEn = (nama) => /inggeris|english|\bDLP\b|mathematics|science/i.test(nama || "");
  const fasa = (k, en) => (MODEL[k]?.fasa || []).map((f) => (en ? [f[2], f[3]] : [f[0], f[1]]));
  // Rangka diseragamkan: SATU blok "Aktiviti (model)" dengan setiap fasa sebagai baris "Fasa: "
  const rangka = (k, en) => { const f = fasa(k, en); if (!f.length) return [];
    return [{ langkah: `Aktiviti (${MODEL[k].nama.split(" (")[0]})`, isi: f.map(([l]) => `${l}: `).join("\n"), catatan: "", panduan: f.map(([l, p]) => `${l}: ${p}`).join("\n") }]; };
  const kesan = (aktiviti) => { const a = aktiviti || []; if (!a.length) return null;
    const m = /^Aktiviti \((.+)\)$/.exec(a[0].langkah || "");
    if (m) return Object.keys(MODEL).find((k) => MODEL[k].nama.split(" (")[0] === m[1] || (MODEL[k].alias || []).includes(m[1])) || null;
    const l = a.map((x) => x.langkah || "");
    return Object.keys(MODEL).find((k) => MODEL[k].fasa.length === l.length && MODEL[k].fasa.every((f, i) => l[i] === f[0] || l[i] === f[2])) || null; };

  // Jana AI dalam editor: ganti pilihan elemen (BBM, EMK, ...) — jangan tambah kepada pilihan lama
  if (typeof setChips === "function") {
    const asalChips = setChips;
    setChips = function (nama, nilai = []) {
      $$(`[data-chips="${nama}"] .chip.pilih`).forEach((c) => c.classList.remove("pilih"));
      return asalChips(nama, nilai);
    };
  }

  // Tambah model pada panggilan AI jana RPH (editor)
  // Nota: sb.functions ialah getter yang memulangkan objek BAHARU setiap kali — balut getter itu sendiri.
  if (typeof sb !== "undefined" && sb.functions?.invoke) {
    let pr = Object.getPrototypeOf(sb), d = null;
    while (pr && !(d = Object.getOwnPropertyDescriptor(pr, "functions"))) pr = Object.getPrototypeOf(pr);
    const dapat = d?.get ? () => d.get.call(sb) : (() => { const f = sb.functions; return () => f; })();
    Object.defineProperty(sb, "functions", { configurable: true, get() {
      const f = dapat(), asal = f.invoke.bind(f);
      f.invoke = (nama, opsyen = {}) => {
        const k = $("#modelPdp")?.value;
        if (nama === "ai-jana" && opsyen.body && (opsyen.body.mod || "rph") === "rph" && !opsyen.body.model_fasa && k && MODEL[k]) {
          const en = bahasaEn(opsyen.body.subjek);
          opsyen.body = { ...opsyen.body, model: k, model_nama: MODEL[k].nama, model_fasa: fasa(k, en) };
        }
        return asal(nama, opsyen);
      };
      return f;
    } });
  }
  // Jana RPH minggu ini: isi rangka model pada draf baharu
  let modelMinggu = null, sediaIsi = [], mengisi = false;
  if (typeof sb !== "undefined" && sb.from) {
    const asalFrom = sb.from.bind(sb);
    sb.from = (jadual) => {
      const q = asalFrom(jadual);
      if (jadual === "rph") {
        const ins = q.insert.bind(q);
        // defaultToNull:false — lajur yang tiada pada sesetengah baris guna nilai lalai DB (cth. aktiviti = '[]'), bukan null
        q.insert = (baris, o0, ...o) => { o0 = { defaultToNull: false, ...(o0 || {}) }; const pilih = modelMinggu; if (!pilih) return ins(baris, o0, ...o); modelMinggu = null;
          const kModel = (r) => (pilih === "subjek" ? ingat(r.subjek_id) : pilih);
          return ins((Array.isArray(baris) ? baris : [baris]).map((r) => {
          if (r.aktiviti?.length) return r;
          const k = kModel(r);
          return MODEL[k] ? { ...r, aktiviti: rangka(k, bahasaEn(r.subjek_nama)).map(({ panduan, ...a }) => a) } : r;
        }), o0, ...o).select().then((res) => { if (!res.error && res.data?.length) { const semua = res.data.concat(sediaIsi); sediaIsi = []; setTimeout(() => isiAI(semua, kModel), 300); } return res; }); };
      }
      return q;
    };
  }


  // Selepas Jana RPH minggu ini: AI isi kandungan setiap draf baharu (satu demi satu, dikira dalam kuota AI)
  // Baki token AI di sebelah butang Jana (1 token = 1 RPH diisi AI). Had bulanan datang daripada status_akaun().ai_had.
  function paparBaki() {
    const had = Number(S.status?.ai_had), bJ = $("#bJana"); if (!had || !bJ) return;
    let b = $("#bakiAI");
    if (!b) { b = document.createElement("span"); b.id = "bakiAI"; b.setAttribute("role", "status"); bJ.after(b); }
    const baki = Math.max(0, had - (S.status.ai_bulan_ini || 0)), en = EN_UI, d = new Date(), t = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const semula = t.toLocaleDateString(en ? "en-GB" : "ms-MY", { day: "numeric", month: "short" });
    b.className = baki === 0 ? "habis" : baki <= had * 0.15 ? "sikit" : "";
    b.innerHTML = `<b>${en ? "AI tokens left" : "Baki token AI"}: ${baki} / ${had}</b><small>${baki === 0 ? (en ? `Resets on ${semula}` : `Diset semula ${semula}`) : (en ? "1 token = 1 lesson plan" : "1 token = 1 RPH")}</small>`;
    b.title = en ? `Used this month: ${S.status.ai_bulan_ini || 0}. Resets on ${semula}.` : `Diguna bulan ini: ${S.status.ai_bulan_ini || 0}. Diset semula ${semula}.`;
  }
  async function isiAI(baris, kModel) {
    if (mengisi) return;
    mengisi = true;
    try { await isiSemua(baris, kModel); } finally { mengisi = false; }
  }
  async function isiSemua(baris, kModel) {
    const sasaran = baris.filter((r) => !r.objektif && !/^Program (Minggu Pertama|Transisi)/.test(r.tema || ""));
    if (!sasaran.length) return;
    let siap = 0, henti = false;
    const papar = () => toast(`✨ AI mengisi RPH ${siap}/${sasaran.length}… jangan tutup halaman`);
    papar();
    for (const r of sasaran) {
      const s = S.subjek.find((x) => x.id === r.subjek_id), k = kModel(r), en = bahasaEn(s?.nama || r.subjek_nama);
      const body = { mod: "rph", subjek: s?.nama || r.subjek_nama, tahap: s?.tahap, kelas: r.kelas, tema: r.tema, tajuk: r.tajuk,
        sk: r.sk_teks, sp: r.sp_teks, masa_minit: minit(r.masa_mula, r.masa_tamat), bilangan_murid: r.bilangan_murid };
      if (MODEL[k]) Object.assign(body, { model: k, model_nama: MODEL[k].nama, model_fasa: fasa(k, en) });
      const { data, error } = await sb.functions.invoke("ai-jana", { body });
      let ralat = data?.ralat;
      if (error) { ralat = error.message; try { ralat = (await error.context.json()).ralat || ralat; } catch { /* */ } }
      if (ralat) { henti = true; toast(`AI berhenti selepas ${siap} RPH: ${ralat} Tekan Jana RPH minggu ini untuk menyambung.`, true); break; }
      const h = data.hasil || {};
      const kemas = { objektif: h.objektif || null, kriteria_kejayaan: h.kriteria_kejayaan || null, set_induksi: h.set_induksi || null,
        penutup: h.penutup || null, aktiviti: h.aktiviti || [], tp_sasaran: (h.tp_sasaran || []).map(Number).filter(Boolean) };
      ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"].forEach((x) => (kemas[x] = Array.isArray(h[x]) ? h[x] : []));
      if (!r.sk_teks && h.cadangan_sk) kemas.sk_teks = h.cadangan_sk;
      if (!r.sp_teks && h.cadangan_sp) kemas.sp_teks = h.cadangan_sp;
      const { error: e2 } = await sb.from("rph").update(kemas).eq("id", r.id);
      if (e2) { henti = true; toast(`Gagal simpan isi AI: ${e2.message}`, true); break; }
      siap++; papar();
      if (S.status) S.status.ai_bulan_ini = S.status.ai_had && Number.isFinite(data.baki) ? S.status.ai_had - data.baki : (S.status.ai_bulan_ini || 0) + 1;
      paparBaki();
      if (data.baki <= 0 && siap < sasaran.length) { henti = true; toast(`Kuota AI bulan ini habis selepas ${siap} RPH`, true); break; }
    }
    if (siap) { if (!henti) toast(`✨ AI siap mengisi ${siap} RPH`); if (location.hash.startsWith("#minggu")) LALUAN.minggu(); }
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp-alat{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mp-alat select{width:auto;max-width:300px;margin:0;padding:6px 10px;font-size:.85rem}
.mp-nota{font-size:.78rem;color:var(--kelabu);margin:4px 0 0}#modelMinggu{width:auto;max-width:280px;margin:0}
#bakiAI{display:inline-flex;flex-direction:column;justify-content:center;gap:1px;padding:6px 14px;border-radius:12px;background:#E9FBF4;color:#0B5A40;border:1px solid #A9E6CF;line-height:1.25;white-space:nowrap}
#bakiAI b{font-size:.86rem}#bakiAI small{font-size:.74rem;color:inherit;opacity:.85}#bakiAI.sikit{background:#FFF4D6;color:#6B4300;border-color:#F3CF7A}#bakiAI.habis{background:#FDE5E5;color:#8E1B1B;border-color:#F2AFAF}
/* telefon: senarai minggu mengecil supaya butang minggu depan kelihatan */@media(max-width:640px){html body #app .hm-kepala #pilihM{min-width:0;flex:1 1 0;width:0}.hm-aksi>.baris:has(#pilihM){width:100%;min-width:0;flex-wrap:nowrap}}`;
  document.head.append(gaya);

  /* ---------- Editor RPH ---------- */
  const asalRph = LALUAN.rph;
  LALUAN.rph = async (...a) => {
    const r0 = await asalRph(...a);
    const bAI = $("#bAI"); if (!bAI || $("#modelPdp")) return r0;
    const pilihS = $('[name="subjek_id"]');
    const en = () => bahasaEn(pilihS?.selectedOptions?.[0]?.textContent);
    const alat = document.createElement("div");
    alat.className = "mp-alat";
    alat.innerHTML = `<select id="modelPdp" title="Model PdP">${SENARAI}</select>`;
    bAI.before(alat);
    // AI hanya melalui "Jana RPH minggu ini" (keputusan pemilik, 27 Dis 2026): tiada butang AI dalam borang RPH.
    bAI.remove(); $("#bAIRef")?.remove();
    const info = $("#dskpInfo");
    if (info) { const betul = () => { if (/ atau guna AI/.test(info.textContent)) info.textContent = info.textContent.replace(" atau guna AI", ""); }; betul(); new MutationObserver(betul).observe(info, { childList: true, characterData: true, subtree: true }); }
    const sel = $("#modelPdp");
    sel.value = kesan($$("[data-akt]").map((d) => ({ langkah: $('[data-k="langkah"]', d).value }))) || ingat(pilihS?.value);
    const tambah = $("#bTambahAkt");
    let b = null;
    if (tambah) {
      b = document.createElement("button");
      b.type = "button"; b.className = "btn garis kecil"; b.id = "bRangka"; b.style.marginLeft = "6px";
      tambah.after(b);
      const nota = document.createElement("p"); nota.className = "mp-nota"; nota.id = "mpNota"; b.after(nota);
      b.onclick = () => {
        const k = sel.value, akt = $("#akt"); if (!MODEL[k] || !akt) return;
        const berisi = $$('[data-akt] [data-k="isi"]').some((t) => t.value.trim());
        if (berisi && !confirm(`Ganti langkah aktiviti sedia ada dengan rangka ${MODEL[k].nama}?`)) return;
        const r = rangka(k, en());
        akt.innerHTML = r.map((x, i) => blokAktiviti(x, i)).join("");
        $$('[data-akt] [data-k="isi"]', akt).forEach((t, i) => (t.placeholder = r[i].panduan));
        toast(`Rangka ${MODEL[k].nama} dimasukkan`);
      };
    }
    const kemas = () => {
      const k = sel.value, m = MODEL[k];
      if (b) { b.hidden = !m; b.style.display = m ? "" : "none"; b.textContent = m ? `Isi rangka ${m.nama.split(" (")[0]}` : ""; }
      const n = $("#mpNota"); if (n) n.textContent = m ? `${m.nama}: ${fasa(k, en()).map((f) => f[0]).join(" → ")}. Tekan Isi rangka untuk memasukkan fasa ini.` : "";
    };
    // Model Inkuiri (5E/7E): Penglibatan/Engage menggantikan set induksi, Penilaian/Evaluate menggantikan penutup
    const simpanan = {};
    const inkuiri = () => {
      const ya = INKUIRI.includes(sel.value);
      ["set_induksi", "penutup"].forEach((n) => {
        const ta = $(`[name="${n}"]`); if (!ta) return;
        if (ya && !ta.disabled) { simpanan[n] = ta.value; ta.value = ""; }
        if (!ya && ta.disabled && simpanan[n] != null && !ta.value) ta.value = simpanan[n];
        ta.disabled = ya; ta.placeholder = ya ? "Tidak digunakan dalam model Inkuiri — fasa Penglibatan & Penilaian menggantikannya" : "";
        ta.style.opacity = ya ? ".55" : "";
      });
    };
    sel.onchange = () => { try { localStorage.setItem(kunci(pilihS?.value), sel.value); } catch { /* */ } kemas(); inkuiri(); };
    pilihS?.addEventListener("change", () => { sel.value = ingat(pilihS.value); kemas(); inkuiri(); });
    kemas(); inkuiri();
    return r0;
  };

  /* ---------- Halaman Minggu ---------- */
  const asalMinggu = LALUAN.minggu;
  LALUAN.minggu = async (...a) => {
    const r0 = await asalMinggu(...a);
    const bJ = $("#bJana"); if (!bJ || $("#modelMinggu")) return r0;
    const s = document.createElement("select");
    s.id = "modelMinggu"; s.title = "Model PdP untuk RPH yang dijana";
    s.innerHTML = `<option value="subjek">Model: ikut pilihan setiap subjek</option>${SENARAI}`;
    try { const k = localStorage.getItem("vyrvo-model-minggu"); s.value = k && (k === "subjek" || k === "biasa" || MODEL[k]) ? k : "subjek"; } catch { /* */ }
    s.onchange = () => { try { localStorage.setItem("vyrvo-model-minggu", s.value); } catch { /* */ } };
    bJ.after(s);
    paparBaki();
    // Satu butang AI sahaja: jika ada draf kosong (cth. AI terhenti separuh jalan), tekan Jana sekali lagi untuk menyambung.
    const m = +(new URLSearchParams(location.hash.split("?")[1] || "").get("m") || $("#pilihM")?.value || 0);
    const drafKosong = async () => semak(await sb.from("rph").select("*").eq("user_id", S.user.id).eq("minggu", m).eq("status", "draf").is("objektif", null))
      .filter((r) => !/^Program (Minggu Pertama|Transisi)/.test(r.tema || "") && !/^Program Pembentukan Karakter/i.test(r.subjek_nama || "")
        && !["kriteria_kejayaan", "set_induksi", "penutup"].some((k) => r[k]?.trim()) && !(r.aktiviti || []).some((x) => (x.isi || "").split("\n").some((l) => l.replace(/^[^:]*:\s*/, "").trim())));
    const jana = bJ.onclick;
    bJ.onclick = async (e) => {
      if (mengisi) return toast("AI masih mengisi RPH. Tunggu sehingga siap.");
      const pilih = s.value;
      try { sediaIsi = m ? await drafKosong() : []; } catch (x) { sediaIsi = []; console.warn("Draf kosong:", x); }
      modelMinggu = pilih;
      try { await jana(e); } finally {
        const belumGuna = modelMinggu; modelMinggu = null; // masih ada = tiada RPH baharu dicipta
        if (belumGuna && sediaIsi.length) { const k = sediaIsi; sediaIsi = []; await isiAI(k, (r) => (pilih === "subjek" ? ingat(r.subjek_id) : pilih)); }
      }
    };
    return r0;
  };
})();
