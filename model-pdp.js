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


  // Selepas Jana RPH minggu ini: AI isi kandungan setiap draf baharu (3 serentak, dikira dalam kuota AI). Panel #janaHidup menunjukkan kemajuan.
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
  const TT = (bm, en) => (EN_UI ? en : bm);
  const SERENTAK = 3; // RPH yang ditulis AI pada masa yang sama
  const WARNA_J = ["#F2994A", "#2FA58B", "#7C6CE6", "#3E8ED0", "#E0679B", "#8DB82E", "#D9825B", "#3AA7B5", "#C16BD8", "#5B6BC9"];

  /* Panel jana: jadual seminggu dengan status setiap RPH dan kandungan yang baru siap */
  function panelJana(sasaran) {
    const el = document.createElement("section"); el.id = "janaHidup"; el.setAttribute("aria-label", TT("AI mengisi RPH", "AI is writing lesson plans"));
    const warna = {}, kad = new Map(), mula = Date.now();
    sasaran.forEach((r) => (warna[r.subjek_nama] ||= WARNA_J[Object.keys(warna).length % WARNA_J.length]));
    const hari = [...new Set(sasaran.map((r) => r.tarikh))].sort();
    const nh = (t) => new Date(t + "T00:00:00").toLocaleDateString(EN_UI ? "en-GB" : "ms-MY", { weekday: "long", day: "numeric", month: "short" });
    el.innerHTML = `<div class="jh-atas"><div class="jh-kira"><b id="jhN">0</b><span>/ ${sasaran.length}</span><small>${TT("RPH siap", "plans ready")}</small></div>
        <div class="jh-teks"><b id="jhT" role="status"></b><div class="jh-bar"><i></i></div><small id="jhS"></small></div></div>
      <div class="jh-grid" style="--h:${hari.length}">${hari.map((t) => `<div><h3>${esc(nh(t))}</h3>${sasaran.filter((r) => r.tarikh === t).sort((a, b) => masa(a.masa_mula).localeCompare(masa(b.masa_mula)))
        .map((r) => `<button type="button" class="jh-kad" data-j="${r.id}" data-st="tunggu" style="--w:${warna[r.subjek_nama]}" disabled><span><em>${masa(r.masa_mula)}</em> <b>${esc(r.subjek_nama || "")}</b> ${esc(r.kelas || "")}</span><small></small></button>`).join("")}</div>`).join("")}</div>
      <article class="jh-lihat" hidden></article>`;
    el.querySelectorAll("[data-j]").forEach((b) => kad.set(b.dataset.j, b));
    const LABEL = { tunggu: TT("Menunggu", "Waiting"), tulis: TT("AI sedang menulis", "AI is writing"), siap: TT("Siap", "Ready"), gagal: TT("Belum siap", "Not done") };
    let dipilih = false, jam = 0, naik = false;
    const set = (r, st) => { const b = kad.get(r.id); if (!b) return; b.dataset.st = st; b.disabled = st !== "siap"; b.querySelector("small").textContent = LABEL[st]; };
    const senaraiTeks = (x) => String(x || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => `<p>${esc(l)}</p>`).join("") || `<p class="kecil">-</p>`;
    const lihat = (r) => {
      const a = el.querySelector(".jh-lihat"); a.hidden = false; a.style.setProperty("--w", warna[r.subjek_nama]);
      kad.forEach((b, id) => b.classList.toggle("dilihat", id === r.id));
      a.innerHTML = `<header><span><b>${esc(r.subjek_nama || "")}, ${esc(r.kelas || "")}</b> ${esc(nh(r.tarikh))}, ${masa(r.masa_mula)}–${masa(r.masa_tamat)}</span><a class="btn kecil garis" href="#rph?id=${r.id}">${TT("Buka RPH", "Open")}</a></header>
        <div class="jh-isi"><div><h4>SP</h4>${senaraiTeks(r.sp_teks)}</div><div><h4>${TT("Objektif", "Objectives")}</h4>${senaraiTeks(r.objektif)}</div>
        <div><h4>${TT("Aktiviti", "Activities")}</h4>${r.set_induksi ? senaraiTeks(r.set_induksi) : ""}${(r.aktiviti || []).map((x) => senaraiTeks(x.isi)).join("")}${r.penutup ? senaraiTeks(r.penutup) : ""}</div></div>`;
    };
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-j]"); if (b && !b.disabled) { dipilih = true; lihat(sasaran.find((r) => r.id === b.dataset.j)); } });
    sasaran.forEach((r) => set(r, "tunggu"));
    const pasang = () => {
      if (!location.hash.startsWith("#minggu") || el.isConnected) return;
      const k = $("#app .hm-kepala"); k && k.parentElement === app() ? k.after(el) : app().prepend(el);
      if (!naik) { naik = true; scrollTo({ top: 0 }); }
    };
    const maju = (n) => {
      el.querySelector("#jhN").textContent = n; el.querySelector(".jh-bar i").style.width = `${(n / sasaran.length) * 100}%`;
      el.querySelector("#jhT").textContent = TT("AI sedang menulis RPH anda. Jangan tutup halaman ini.", "AI is writing your lesson plans. Keep this page open.");
      const purata = n ? (Date.now() - mula) / n : 2400, saat = Math.max(5, Math.ceil((purata * (sasaran.length - n)) / 5000) * 5);
      el.querySelector("#jhS").textContent = TT(`Kira-kira ${saat} saat lagi`, `About ${saat} seconds left`);
      if (!el.isConnected) toast(TT(`✨ AI mengisi RPH ${n}/${sasaran.length}… jangan tutup halaman`, `✨ AI writing ${n}/${sasaran.length}… keep this page open`));
    };
    const halang = (e) => { e.preventDefault(); e.returnValue = ""; };
    pasang(); jam = setInterval(pasang, 300); addEventListener("beforeunload", halang);
    return { el, set, maju, pasang, siap: (r) => { set(r, "siap"); if (!dipilih) lihat(r); },
      tamat(n, sebab) {
        clearInterval(jam); removeEventListener("beforeunload", halang);
        el.classList.add(sebab ? "henti" : "selesai");
        kad.forEach((b) => { if (b.dataset.st !== "siap") { b.dataset.st = "gagal"; b.querySelector("small").textContent = LABEL.gagal; } });
        el.querySelector("#jhT").textContent = sebab ? TT(`AI berhenti selepas ${n} RPH. ${sebab}`, `AI stopped after ${n} plans. ${sebab}`) : TT(`${n} RPH sudah siap`, `${n} lesson plans ready`);
        el.querySelector("#jhS").textContent = n ? TT("Baca setiap RPH sekali, terutama fakta dan pengiraan, sebelum menghantar.", "Read each plan once, especially facts and calculations, before submitting.") : "";
        const baki = sebab && Math.max(0, (S.status?.ai_had || 1) - (S.status?.ai_bulan_ini || 0)) > 0;
        el.querySelector(".jh-teks").insertAdjacentHTML("beforeend", `<div class="jh-butang">${baki ? `<button type="button" class="btn" data-sambung>${TT("Sambung", "Continue")}</button>` : ""}<button type="button" class="btn ${baki ? "garis" : ""}" data-tutup-j>${TT("Lihat senarai RPH", "View plan list")}</button></div>`);
        const tutup = async () => { el.remove(); await LALUAN.minggu(); };
        el.querySelector("[data-tutup-j]").onclick = tutup;
        const sb0 = el.querySelector("[data-sambung]"); if (sb0) sb0.onclick = async () => { await tutup(); setTimeout(() => $("#bJana")?.click(), 200); };
      } };
  }

  async function isiSemua(baris, kModel) {
    const sasaran = baris.filter((r) => !r.objektif && !/^Program (Minggu Pertama|Transisi)/.test(r.tema || ""))
      .sort((a, b) => a.tarikh.localeCompare(b.tarikh) || masa(a.masa_mula).localeCompare(masa(b.masa_mula)));
    if (!sasaran.length) return;
    let siap = 0, sebab = "", i = 0, aktif = 0;
    const panel = panelJana(sasaran); panel.maju(0);
    const bakiAda = () => !S.status?.ai_had || (S.status.ai_bulan_ini || 0) + aktif < S.status.ai_had; // termasuk yang sedang ditulis
    const panggil = async (body) => {
      const { data, error } = await sb.functions.invoke("ai-jana", { body });
      let ralat = data?.ralat, kod = error?.context?.status || 0;
      if (error) { ralat = error.message; try { ralat = (await error.context.json()).ralat || ralat; } catch { /* */ } }
      return { data, ralat, tetap: [401, 402, 429].includes(kod) }; // tetap: log masuk, langganan atau had; tidak berguna dicuba semula
    };
    const satu = async (r) => {
      const s = S.subjek.find((x) => x.id === r.subjek_id), k = kModel(r), en = bahasaEn(s?.nama || r.subjek_nama);
      const body = { mod: "rph", subjek: s?.nama || r.subjek_nama, tahap: s?.tahap, kelas: r.kelas, tema: r.tema, tajuk: r.tajuk,
        sk: r.sk_teks, sp: r.sp_teks, masa_minit: minit(r.masa_mula, r.masa_tamat), bilangan_murid: r.bilangan_murid };
      if (MODEL[k]) Object.assign(body, { model: k, model_nama: MODEL[k].nama, model_fasa: fasa(k, en) });
      panel.set(r, "tulis");
      let j = await panggil(body);
      if (j.ralat && !j.tetap && !sebab) { await new Promise((t) => setTimeout(t, 1500)); j = await panggil(body); } // cuba sekali lagi
      if (j.ralat) throw new Error(j.ralat);
      const h = j.data.hasil || {};
      const kemas = { objektif: h.objektif || null, kriteria_kejayaan: h.kriteria_kejayaan || null, set_induksi: h.set_induksi || null,
        penutup: h.penutup || null, aktiviti: h.aktiviti || [], tp_sasaran: (h.tp_sasaran || []).map(Number).filter(Boolean) };
      ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"].forEach((x) => (kemas[x] = Array.isArray(h[x]) ? h[x] : []));
      if (!r.sk_teks && h.cadangan_sk) kemas.sk_teks = h.cadangan_sk;
      if (!r.sp_teks && h.cadangan_sp) kemas.sp_teks = h.cadangan_sp;
      if (S.status) S.status.ai_bulan_ini = Math.max((S.status.ai_bulan_ini || 0) + 1, S.status.ai_had && Number.isFinite(j.data.baki) ? S.status.ai_had - j.data.baki : 0);
      const { error: e2 } = await sb.from("rph").update(kemas).eq("id", r.id);
      if (e2) throw new Error(TT("Gagal menyimpan: ", "Could not save: ") + e2.message);
      Object.assign(r, kemas); siap++; panel.siap(r); panel.maju(siap); paparBaki();
    };
    const pekerja = async () => {
      while (!sebab && i < sasaran.length) {
        if (!bakiAda()) { if (aktif) break; sebab = TT("Token AI bulan ini sudah habis. RPH yang belum siap boleh diisi sendiri.", "This month's AI tokens are used up. You can fill in the rest yourself."); break; }
        const r = sasaran[i++];
        aktif++;
        try { await satu(r); } catch (e) { panel.set(r, "gagal"); sebab ||= e.message || String(e); } finally { aktif--; }
      }
    };
    await Promise.all(Array.from({ length: Math.min(SERENTAK, sasaran.length) }, pekerja));
    panel.pasang(); panel.tamat(siap, sebab); paparBaki();
    if (!panel.el.isConnected) toast(sebab ? TT(`AI berhenti selepas ${siap} RPH: ${sebab}`, `AI stopped after ${siap}: ${sebab}`) : TT(`✨ AI siap mengisi ${siap} RPH`, `✨ AI finished ${siap} plans`), !!sebab);
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp-alat{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mp-alat select{width:auto;max-width:300px;margin:0;padding:6px 10px;font-size:.85rem}
.mp-nota{font-size:.78rem;color:var(--kelabu);margin:4px 0 0}#modelMinggu{width:auto;max-width:280px;margin:0}
#bakiAI{display:inline-flex;flex-direction:column;justify-content:center;gap:1px;padding:6px 14px;border-radius:12px;background:#E9FBF4;color:#0B5A40;border:1px solid #A9E6CF;line-height:1.25;white-space:nowrap}
#bakiAI b{font-size:.86rem}#bakiAI small{font-size:.74rem;color:inherit;opacity:.85}#bakiAI.sikit{background:#FFF4D6;color:#6B4300;border-color:#F3CF7A}#bakiAI.habis{background:#FDE5E5;color:#8E1B1B;border-color:#F2AFAF}
#app:has(>#janaHidup)>*:not(.hm-kepala):not(#janaHidup),#app:has(>#janaHidup) :is(.hm-bar,.hm-aksi){display:none!important}
body:has(#janaHidup) .fab{display:none!important}
#janaHidup{display:grid;gap:16px}
.jh-atas{display:flex;gap:22px;align-items:center;background:var(--kad);border:1px solid var(--garis);border-radius:18px;padding:18px 22px}
.jh-kira{flex:none;text-align:center;line-height:1.1}.jh-kira b{font:800 2.3rem Sora,sans-serif;color:var(--ungu)}.jh-kira span{font-weight:600;color:var(--kelabu)}.jh-kira small{display:block;margin-top:4px;color:var(--kelabu)}
.jh-teks{flex:1;min-width:0}.jh-teks small{color:var(--kelabu);font-size:.88rem}
.jh-bar{height:8px;border-radius:99px;background:color-mix(in srgb,var(--ungu) 14%,transparent);margin:10px 0 8px;overflow:hidden}.jh-bar i{display:block;height:100%;width:0;border-radius:99px;background:var(--ungu);transition:width .5s}
.jh-butang{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
#janaHidup.selesai .jh-atas{border-color:#8ED9BC;background:color-mix(in srgb,#2BB98F 11%,var(--kad))}#janaHidup.selesai :is(.jh-kira b){color:#12805C}#janaHidup.selesai .jh-bar i{background:#2BB98F}
#janaHidup.henti .jh-atas{border-color:#F3CF7A;background:color-mix(in srgb,#F0B429 12%,var(--kad))}#janaHidup.henti .jh-bar i{background:#F0B429}
.jh-grid{display:grid;grid-template-columns:repeat(var(--h),minmax(0,1fr));gap:12px}.jh-grid>div{display:grid;gap:8px;align-content:start;min-width:0}.jh-grid h3{font-size:.86rem;margin:0 0 2px}
.jh-kad{display:grid;gap:5px;text-align:left;font:inherit;font-size:.84rem;line-height:1.35;color:var(--teks);background:transparent;border:1.5px dashed var(--garis);border-radius:13px;padding:10px 12px;width:100%;min-height:62px;transition:background .4s,border-color .4s;overflow-wrap:anywhere}
.jh-kad em{font-style:normal;color:var(--kelabu);font-size:.78rem}.jh-kad small{display:flex;align-items:center;gap:6px;font-size:.76rem;color:var(--kelabu)}
.jh-kad small::before{content:"";flex:none;width:11px;height:11px;border-radius:50%;border:2px solid var(--garis);box-sizing:border-box}
.jh-kad[data-st=tulis]{border:1.5px solid var(--ungu);background:var(--kad)}.jh-kad[data-st=tulis] small{color:var(--ungu);font-weight:600}.jh-kad[data-st=tulis] small::before{border-color:var(--ungu);border-right-color:transparent;animation:jh-pusing .8s linear infinite}
.jh-kad[data-st=siap]{border:1.5px solid transparent;background:color-mix(in srgb,var(--w) 27%,var(--kad));cursor:pointer}.jh-kad[data-st=siap] :is(em,small){color:var(--teks)}.jh-kad[data-st=siap] small::before{content:"✓";border:0;width:auto;height:auto;font-weight:800}
.jh-kad[data-st=siap]:is(:hover,.dilihat){border-color:var(--w)}.jh-kad:focus-visible{outline:3px solid var(--ungu);outline-offset:2px}
.jh-kad[data-st=gagal]{border-color:#F0B429}.jh-kad[data-st=gagal] small::before{border-color:#F0B429}
@keyframes jh-pusing{to{transform:rotate(1turn)}}
.jh-lihat{border:1px solid var(--garis);border-radius:18px;overflow:hidden;background:var(--kad)}.jh-lihat header{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:11px 18px;background:color-mix(in srgb,var(--w) 27%,var(--kad));font-size:.9rem}
.jh-isi{display:grid;grid-template-columns:1fr 1fr 1.6fr;gap:20px;padding:16px 18px;font-size:.88rem;animation:muat-masuk .5s}.jh-isi h4{margin:0 0 6px;font-size:.86rem}.jh-isi p{margin:0 0 6px}.jh-isi>div{min-width:0;max-height:300px;overflow:auto}
@media(max-width:900px){.jh-grid{grid-template-columns:1fr}.jh-grid>div{grid-template-columns:1fr 1fr}.jh-grid h3{grid-column:1/-1}.jh-isi{grid-template-columns:1fr}.jh-isi>div{max-height:none}.jh-atas{padding:14px 16px;gap:16px}.jh-kira b{font-size:1.8rem}}
@media(prefers-reduced-motion:reduce){.jh-kad small::before,.jh-isi{animation:none!important}}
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
