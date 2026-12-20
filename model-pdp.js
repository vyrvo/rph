/* Vyrvo RPH — Model PdP dalam editor RPH & jana RPH mingguan
 * - Editor RPH: dropdown "Model" di sebelah butang Jana AI; butang "Isi rangka" ikut model; pilihan diingat ikut subjek.
 * - AI (ai-jana) menerima `model`, `model_nama` & `model_fasa` dan menjana aktiviti ikut fasa model.
 * - Halaman Minggu: dropdown model di sebelah "Jana RPH minggu ini"; draf yang dijana terus diisi rangka fasa model.
 * Dimuatkan selepas app.js.
 */
"use strict";
(() => {
  // [label BM, panduan BM, label EN, panduan EN]
  const MODEL = {
    "5e": { nama: "Inkuiri 5E", fasa: [
      ["Penglibatan (Engage)", "Rangsang minat dengan soalan pencetus / situasi / video; cungkil pengetahuan sedia ada.", "Engage", "Spark interest with a trigger question / situation / video; elicit prior knowledge."],
      ["Penerokaan (Explore)", "Murid menyiasat / memerhati / berbincang dalam kumpulan; guru sebagai fasilitator.", "Explore", "Pupils investigate / observe / discuss in groups; teacher facilitates."],
      ["Penerangan (Explain)", "Murid membentangkan dapatan; guru memperjelas konsep dan istilah.", "Explain", "Pupils present findings; teacher clarifies concepts and vocabulary."],
      ["Pengembangan (Elaborate)", "Murid mengaplikasi konsep dalam situasi baharu (KBAT).", "Elaborate", "Pupils apply the concept in a new situation (HOTS)."],
      ["Penilaian (Evaluate)", "Semak kefahaman melalui kuiz / lembaran kerja / soal jawab.", "Evaluate", "Check understanding through a quiz / worksheet / Q&A."]] },
    "7e": { nama: "Inkuiri 7E", fasa: [
      ["Pencungkilan (Elicit)", "Cungkil pengetahuan sedia ada dan miskonsepsi murid.", "Elicit", "Draw out pupils' prior knowledge and misconceptions."],
      ["Penglibatan (Engage)", "Rangsang minat dan rasa ingin tahu murid.", "Engage", "Spark pupils' interest and curiosity."],
      ["Penerokaan (Explore)", "Murid menyiasat / mengeksperimen dalam kumpulan.", "Explore", "Pupils investigate / experiment in groups."],
      ["Penerangan (Explain)", "Murid membentang; guru memperjelas konsep.", "Explain", "Pupils present; teacher clarifies concepts."],
      ["Pengembangan (Elaborate)", "Aplikasi konsep dalam situasi baharu.", "Elaborate", "Apply the concept in a new situation."],
      ["Penilaian (Evaluate)", "Nilai kefahaman murid.", "Evaluate", "Assess pupils' understanding."],
      ["Pelanjutan (Extend)", "Kaitkan konsep dengan kehidupan / bidang lain.", "Extend", "Link the concept to daily life / other fields."]] },
    needham: { nama: "Konstruktivisme 5 Fasa Needham", fasa: [
      ["Orientasi", "Tarik perhatian dan minat murid terhadap topik.", "Orientation", "Draw pupils' attention and interest to the topic."],
      ["Pencetusan Idea", "Murid menyatakan idea / pengetahuan sedia ada.", "Eliciting Ideas", "Pupils share their ideas / prior knowledge."],
      ["Penstrukturan Semula Idea", "Murid menguji, membanding dan membina idea baharu melalui aktiviti.", "Restructuring Ideas", "Pupils test, compare and build new ideas through activities."],
      ["Aplikasi Idea", "Murid menggunakan idea baharu untuk menyelesaikan masalah.", "Application of Ideas", "Pupils use new ideas to solve problems."],
      ["Refleksi", "Murid membanding idea asal dengan idea baharu.", "Reflection", "Pupils compare their original and new ideas."]] },
    eksplisit: { nama: "Pengajaran Eksplisit (Saya–Kita–Kamu)", fasa: [
      ["Saya Buat (Tunjuk Cara Guru)", "Guru menerang dan menunjuk cara langkah demi langkah sambil berfikir secara lisan.", "I Do (Modelling)", "Teacher explains and models step by step, thinking aloud."],
      ["Kita Buat (Latihan Terbimbing)", "Guru dan murid melakukan bersama; guru memberi bimbingan dan maklum balas.", "We Do (Guided Practice)", "Teacher and pupils do it together with guidance and feedback."],
      ["Kamu Buat (Latihan Kendiri)", "Murid melakukan sendiri; guru memantau dan membantu murid yang lemah.", "You Do (Independent Practice)", "Pupils work independently; teacher monitors and supports."]] },
    terbeza: { nama: "Pembelajaran Terbeza (3 Kumpulan)", nama_en: "Differentiated Learning (3 Groups)", fasa: [
      ["Pengenalan Seluruh Kelas", "Semua murid bersama: rangsang minat, nyatakan objektif yang SAMA untuk semua murid dan tunjuk cara konsep utama.", "Whole-Class Introduction", "All pupils together: spark interest, state the SAME objective for everyone and model the key concept."],
      ["Kumpulan Asas (Bimbingan Guru)", "Murid yang perlukan sokongan: tugasan asas dengan bahan konkrit / visual; guru membimbing secara langsung.", "Support Group (Teacher-Guided)", "Pupils who need support: basic task with concrete / visual materials; teacher guides directly."],
      ["Kumpulan Sederhana", "Murid aras sederhana: latihan berpasangan / berkumpulan pada aras biasa; guru memantau.", "Core Group", "Pupils at the expected level: pair / group practice; teacher monitors."],
      ["Kumpulan Cekap (Cabaran)", "Murid yang sudah menguasai: tugasan pengayaan / KBAT, cth. masalah cerita atau cipta soalan sendiri untuk rakan.", "Extension Group (Challenge)", "Pupils who have mastered it: enrichment / HOTS task, e.g. word problems or creating questions for peers."],
      ["Perkongsian & Tiket Keluar", "Kumpulan berkongsi hasil; tiket keluar mengikut aras kumpulan untuk menyemak pencapaian objektif.", "Sharing & Exit Ticket", "Groups share their work; exit ticket at each group's level to check the objective."]] },
    gagne: { nama: "Model Gagné (9 Peristiwa)", fasa: [
      ["Tarik Perhatian", "Rangsangan awal untuk menarik perhatian murid.", "Gain Attention", "Initial stimulus to gain pupils' attention."],
      ["Maklumkan Objektif", "Nyatakan objektif pembelajaran kepada murid.", "Inform Objectives", "State the learning objectives."],
      ["Imbas Kembali", "Kaitkan dengan pengetahuan sedia ada.", "Stimulate Recall", "Link to prior knowledge."],
      ["Persembahan Isi", "Sampaikan isi pelajaran baharu.", "Present Content", "Present the new content."],
      ["Bimbingan Pembelajaran", "Beri contoh dan panduan.", "Provide Guidance", "Give examples and guidance."],
      ["Latihan", "Murid berlatih / melakukan aktiviti.", "Elicit Performance", "Pupils practise."],
      ["Maklum Balas", "Guru memberi maklum balas.", "Provide Feedback", "Teacher gives feedback."],
      ["Penilaian", "Nilai pencapaian objektif.", "Assess Performance", "Assess achievement of objectives."],
      ["Pengukuhan & Pemindahan", "Pengukuhan dan aplikasi dalam situasi lain.", "Enhance Retention & Transfer", "Reinforce and apply in other situations."]] },
    pra: { nama: "Pra–Semasa–Pasca", fasa: [
      ["Pra-membaca / Pra-mendengar", "Bina konteks, perkenalkan kosa kata, ramal kandungan.", "Pre-reading / Pre-listening", "Build context, pre-teach vocabulary, predict content."],
      ["Semasa membaca / mendengar", "Murid membaca / mendengar teks dan melaksanakan tugasan kefahaman.", "While-reading / While-listening", "Pupils read / listen and complete comprehension tasks."],
      ["Pasca-membaca / Pasca-mendengar", "Aktiviti lanjutan: rumusan, perbincangan, penulisan atau lakonan.", "Post-reading / Post-listening", "Follow-up: summary, discussion, writing or role play."]] },
    ppp: { nama: "PPP (Presentation–Practice–Production)", fasa: [
      ["Pembentangan (Presentation)", "Guru memperkenalkan bahasa / struktur sasaran dalam konteks.", "Presentation", "Teacher introduces the target language / structure in context."],
      ["Latihan (Practice)", "Latihan terkawal: latih tubi, padanan, isi tempat kosong.", "Practice", "Controlled practice: drills, matching, gap-filling."],
      ["Penghasilan (Production)", "Murid menggunakan bahasa secara bebas: dialog, lakonan, penulisan.", "Production", "Free use of language: dialogue, role play, writing."]] },
    talaqqi: { nama: "Talaqqi Musyafahah", fasa: [
      ["Guru Membaca (Talaqqi)", "Guru membaca / menyebut dengan bacaan yang betul (makhraj & tajwid).", "Teacher Recites", "Teacher recites with correct pronunciation."],
      ["Murid Mengikut", "Murid mengikut bacaan guru secara kelas / kumpulan.", "Pupils Repeat", "Pupils repeat after the teacher."],
      ["Murid Membaca Sendiri (Musyafahah)", "Murid membaca secara individu di hadapan guru.", "Individual Recitation", "Pupils recite individually to the teacher."],
      ["Pembetulan & Pengukuhan", "Guru membetulkan kesalahan dan memberi pengukuhan.", "Correction & Reinforcement", "Teacher corrects errors and reinforces."]] },
    pbm: { nama: "Pembelajaran Berasaskan Masalah (PBM)", fasa: [
      ["Kenal Pasti Masalah", "Guru membentangkan situasi / masalah sebenar; murid mengenal pasti isu.", "Identify the Problem", "Teacher presents a real problem; pupils identify the issue."],
      ["Rancang Penyelesaian", "Murid merancang strategi dan membahagi tugas dalam kumpulan.", "Plan", "Pupils plan strategies and divide tasks."],
      ["Siasat & Kumpul Maklumat", "Murid mencari maklumat dan menganalisis.", "Investigate", "Pupils gather and analyse information."],
      ["Bina Penyelesaian", "Murid menghasilkan cadangan penyelesaian.", "Develop Solutions", "Pupils develop possible solutions."],
      ["Bentang & Nilai", "Kumpulan membentang; refleksi dan penilaian.", "Present & Evaluate", "Groups present; reflect and evaluate."]] },
    pbp: { nama: "Pembelajaran Berasaskan Projek (PBP)", fasa: [
      ["Soalan Utama", "Kemukakan soalan / cabaran utama projek.", "Driving Question", "Pose the driving question / challenge."],
      ["Rancang Projek", "Murid merancang langkah, bahan dan tugasan.", "Plan the Project", "Pupils plan steps, materials and roles."],
      ["Laksana Projek", "Murid melaksanakan projek; guru memantau kemajuan.", "Carry Out", "Pupils carry out the project; teacher monitors."],
      ["Hasilkan Produk", "Murid menyiapkan produk / hasil projek.", "Create the Product", "Pupils complete the product."],
      ["Bentang & Nilai", "Murid membentang hasil; penilaian rakan dan guru.", "Present & Assess", "Pupils present; peer and teacher assessment."]] },
    stem: { nama: "STEM / Design Thinking", fasa: [
      ["Empati", "Fahami pengguna dan masalah sebenar.", "Empathise", "Understand the user and the real problem."],
      ["Definisi", "Takrifkan masalah dengan jelas.", "Define", "Define the problem clearly."],
      ["Penjanaan Idea", "Sumbang saran pelbagai idea penyelesaian.", "Ideate", "Brainstorm possible solutions."],
      ["Prototaip", "Bina model / prototaip ringkas.", "Prototype", "Build a simple model / prototype."],
      ["Uji & Tambah Baik", "Uji prototaip dan tambah baik.", "Test", "Test and improve the prototype."]] },
  };
  const INKUIRI = ["5e", "7e"];
  // nama_en: label EN dalam dropdown bagi model yang tiada dalam kamus i18n.js (tukar bahasa memuat semula halaman)
  const EN_UI = (() => { try { return window.I18N?.bahasa?.() === "en"; } catch { return false; } })();
  const SENARAI = `<option value="biasa">Model: Biasa</option>${Object.entries(MODEL).map(([k, m]) => `<option value="${k}">Model: ${EN_UI && m.nama_en ? m.nama_en : m.nama}</option>`).join("")}`;
  const kunci = (s) => "vyrvo-model-" + (s || "umum");
  const ingat = (subjekId) => { try { return localStorage.getItem(kunci(subjekId)) || "biasa"; } catch { return "biasa"; } };
  const bahasaEn = (nama) => /inggeris|english|\bDLP\b|mathematics|science/i.test(nama || "");
  const fasa = (k, en) => (MODEL[k]?.fasa || []).map((f) => (en ? [f[2], f[3]] : [f[0], f[1]]));
  // Rangka diseragamkan: SATU blok "Aktiviti (model)" dengan setiap fasa sebagai baris "Fasa: "
  const rangka = (k, en) => { const f = fasa(k, en); if (!f.length) return [];
    return [{ langkah: `Aktiviti (${MODEL[k].nama.split(" (")[0]})`, isi: f.map(([l]) => `${l}: `).join("\n"), catatan: "", panduan: f.map(([l, p]) => `${l}: ${p}`).join("\n") }]; };
  const kesan = (aktiviti) => { const a = aktiviti || []; if (!a.length) return null;
    const m = /^Aktiviti \((.+)\)$/.exec(a[0].langkah || "");
    if (m) return Object.keys(MODEL).find((k) => MODEL[k].nama.split(" (")[0] === m[1]) || null;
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
  let modelMinggu = null;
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
        }), o0, ...o).select().then((res) => { if (!res.error && res.data?.length) setTimeout(() => isiAI(res.data, kModel), 300); return res; }); };
      }
      return q;
    };
  }


  // Selepas Jana RPH minggu ini: AI isi kandungan setiap draf baharu (satu demi satu, dikira dalam kuota AI)
  async function isiAI(baris, kModel) {
    const sasaran = baris.filter((r) => !r.objektif && !/^Program (Minggu Pertama|Transisi)/.test(r.tema || ""));
    if (!sasaran.length) return;
    let siap = 0;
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
      if (ralat) { toast(`AI berhenti selepas ${siap} RPH: ${ralat}`, true); break; }
      const h = data.hasil || {};
      const kemas = { objektif: h.objektif || null, kriteria_kejayaan: h.kriteria_kejayaan || null, set_induksi: h.set_induksi || null,
        penutup: h.penutup || null, aktiviti: h.aktiviti || [], tp_sasaran: (h.tp_sasaran || []).map(Number).filter(Boolean) };
      ["bbm", "emk", "kbat", "pak21", "nilai", "pentaksiran"].forEach((x) => (kemas[x] = Array.isArray(h[x]) ? h[x] : []));
      if (!r.sk_teks && h.cadangan_sk) kemas.sk_teks = h.cadangan_sk;
      if (!r.sp_teks && h.cadangan_sp) kemas.sp_teks = h.cadangan_sp;
      const { error: e2 } = await sb.from("rph").update(kemas).eq("id", r.id);
      if (e2) { toast(`Gagal simpan isi AI: ${e2.message}`, true); break; }
      siap++; papar();
      if (S.status) S.status.ai_bulan_ini = (S.status.ai_bulan_ini || 0) + 1;
      if (data.baki <= 0 && siap < sasaran.length) { toast(`Kuota AI bulan ini habis selepas ${siap} RPH`, true); break; }
    }
    if (siap) { toast(`✨ AI siap mengisi ${siap} RPH`); if (location.hash.startsWith("#minggu")) LALUAN.minggu(); }
  }

  const gaya = document.createElement("style");
  gaya.textContent = `.mp-alat{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mp-alat select{width:auto;max-width:300px;margin:0;padding:6px 10px;font-size:.85rem}
.mp-nota{font-size:.78rem;color:var(--kelabu);margin:4px 0 0}#modelMinggu{width:auto;max-width:280px;margin:0}`;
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
    bAI.before(alat); alat.append(bAI);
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
      if (b) { b.hidden = !m; b.textContent = m ? `Isi rangka ${m.nama.split(" (")[0]}` : ""; }
      const n = $("#mpNota"); if (n) n.textContent = m ? `${m.nama}: ${fasa(k, en()).map((f) => f[0]).join(" → ")}. Jana AI akan ikut fasa ini.` : "";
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
    try { s.value = localStorage.getItem("vyrvo-model-minggu") || "subjek"; } catch { /* */ }
    s.onchange = () => { try { localStorage.setItem("vyrvo-model-minggu", s.value); } catch { /* */ } };
    bJ.after(s);
    // Isi semua draf minggu ini yang masih kosong dengan AI (draf sedia ada)
    const m = +(new URLSearchParams(location.hash.split("?")[1] || "").get("m") || $("#pilihM")?.value || 0);
    if (m) try {
      const kosong = semak(await sb.from("rph").select("*").eq("user_id", S.user.id).eq("minggu", m).eq("status", "draf").is("objektif", null))
        .filter((r) => !/^Program (Minggu Pertama|Transisi)/.test(r.tema || ""));
      if (kosong.length) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn"; b.id = "bIsiAI";
        b.textContent = `✨ Isi ${kosong.length} RPH kosong dengan AI`;
        s.after(b);
        b.onclick = async () => {
          if (!confirm(`AI akan mengisi ${kosong.length} RPH draf yang masih kosong minggu ini (dikira dalam kuota AI). Teruskan?`)) return;
          b.disabled = true;
          const pilih = s.value;
          await isiAI(kosong, (r) => (pilih === "subjek" ? ingat(r.subjek_id) : pilih));
          b.disabled = false;
        };
      }
    } catch (e) { console.warn("Isi AI:", e); }
    bJ.addEventListener("click", () => { modelMinggu = s.value; setTimeout(() => { modelMinggu = null; }, 20000); }, true);
    return r0;
  };
})();
