/* Vyrvo RPH — RPT templat (jadual rpt_templat)
 * Halaman guru (#rpt): pilih RPT siap → lihat dalam format asal (tajuk, nota, jadual, kaki) → cetak, atau "Guna" untuk isi Tema/Tajuk/SK/SP/Catatan setiap minggu.
 * Panel superadmin: import fail JSON (rpt-templat-2027.json), lencana "RPT ✓" pada senarai DSKP, ringkasan subjek x tahap.
 * Kredit penyedia (cth. "RPT ini disediakan oleh SmartRPH") dikekalkan dalam paparan & cetakan.
 */
"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
    .rt-kad{border:1px solid rgba(109,74,255,.25);background:rgba(109,74,255,.04)}
    .rt-kad select{max-width:460px}
    .rt-dialog{width:min(1240px,96vw);max-height:92vh}
    .rt-dok{font-size:.8rem;line-height:1.4;color:#1d2140}
    .rt-tajuk{border:2px solid #111633;border-radius:10px;padding:12px 16px;margin-bottom:10px;white-space:pre-line;text-align:center;font-weight:600}
    .rt-tajuk .rt-t1{font-size:1rem;font-weight:800;letter-spacing:.02em}
    .rt-sah{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px;text-align:center;font-weight:400;font-size:.74rem;white-space:pre-line}
    .rt-nota{background:#f4f3ff;border-left:4px solid #6D4AFF;padding:8px 12px;margin:0 0 10px;white-space:pre-line}
    .rt-jadual{border-collapse:collapse;width:100%;font-size:.8rem;line-height:1.35}
    .rt-jadual th,.rt-jadual td{border:1px solid #b9bcd0;padding:5px 6px;vertical-align:top;text-align:left;white-space:pre-line}
    .rt-jadual thead th{background:#111633;color:#fff;position:sticky;top:0;z-index:1;font-size:.74rem}
    .rt-jadual td.rt-m{font-weight:700;width:96px;background:#f4f3ff}
    .rt-jadual tr.rt-ban td{background:#fff6d8;font-weight:700;text-align:center}
    .rt-jadual tr.rt-ini td{outline:2px solid #2ED3A2;outline-offset:-2px}
    .rt-kaki{margin-top:12px;white-space:pre-line}
    .rt-kaki p{margin:4px 0}
    .rt-kaki .rt-lamp{border-collapse:collapse;width:100%;margin:6px 0;font-size:.78rem}
    .rt-kaki .rt-lamp td{border:1px solid #d5d7e5;padding:4px 6px;vertical-align:top;white-space:pre-line}
    .rt-kaki .rt-lamp tr:first-child td{font-weight:700;background:#f4f3ff}
    .rt-kredit{margin-top:8px;font-size:.72rem;color:#6b7090}
    .rt-rtl{direction:rtl;text-align:right}
    .rt-cari{width:100%;margin:6px 0}
    .rt-sp{margin-top:6px}
    .rt-sp summary{cursor:pointer;color:var(--ungu,#6D4AFF);font-weight:600}
    @media print{.rt-cetak{page:rtlandskap}.rt-cetak .rt-jadual{font-size:8.5pt}.rt-cetak .rt-jadual thead th{position:static;color:#000;background:#ddd}
      .rt-cetak .rt-jadual tr{break-inside:avoid}}
    @page rtlandskap{size:A4 landscape;margin:10mm}`;
  document.head.append(css);

  const cache = { senarai: null, isi: {} };
  const dialog = (html) => {
    const d = document.createElement("dialog");
    d.style.cssText = "border:0;border-radius:16px;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.3)";
    d.innerHTML = html; document.body.append(d);
    d.addEventListener("close", () => setTimeout(() => d.remove(), 0));
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
    d.showModal(); return d;
  };
  const rtl = (t) => /[؀-ۿ]/.test(t || "");
  const cRtl = (t) => (rtl(t) ? ' class="rt-rtl"' : "");
  const tahunKelas = (k) => { const m = String(k || "").match(/(\d)/); return m ? +m[1] : null; };
  // Kunci nama subjek: "Bahasa Inggeris (SJK)" = "BAHASA INGGERIS SJKC 华校英语", "Seni Muzik (SSeM)" = "SENI MUZIK SSEM"
  const norm = (s) => String(s || "").toLowerCase().replace(/[()]/g, " ").replace(/\bsk\b/g, " ").replace(/sjk[ct]\b/g, "sjk").replace(/[^a-z]/g, "");
  const kumpSaya = () => { try { return typeof kumpulan === "function" ? kumpulan() : ""; } catch { return ""; } };
  const labelT = (x) => `${x.subjek_nama} · ${x.tahap}${x.kumpulan ? " · Kump " + x.kumpulan : ""}`;

  async function senarai() {
    if (cache.senarai) return cache.senarai;
    const s = semak(await sb.from("rpt_templat").select("id,subjek_nama,tahap,kumpulan,penyedia").eq("sesi", TAHUN).order("tahap").order("subjek_nama").order("kumpulan"));
    const k = kumpSaya();
    // Tunjuk versi kumpulan sekolah sahaja (jika ada versi A/B)
    return (cache.senarai = s.filter((x) => !x.kumpulan || !k || x.kumpulan === k));
  }
  async function isi(id) {
    if (cache.isi[id]) return cache.isi[id];
    return (cache.isi[id] = semak(await sb.from("rpt_templat").select("*").eq("id", id).single()));
  }

  function jadualHtml(t, mSemasa) {
    const n = t.lajur.length;
    let lastM = null;
    const badan = t.baris.map((r) => {
      const kelas = mSemasa && (r.m === mSemasa || (r.ms || []).includes(mSemasa)) ? " rt-ini" : "";
      if (r.j === "banner") {
        lastM = null;
        return `<tr class="rt-ban${kelas}" data-m="${r.m ?? ""}">${r.mk ? `<td class="rt-m">${esc(r.mk)}</td><td colspan="${n}"${cRtl(r.t)}>${esc(r.t)}</td>` : `<td colspan="${n + 1}"${cRtl(r.t)}>${esc(r.t)}</td>`}</tr>`;
      }
      const tunjukM = r.m !== lastM; lastM = r.m;
      return `<tr class="${kelas.trim()}" data-m="${r.m ?? ""}"><td class="rt-m">${tunjukM ? esc(r.mk || (r.m ? "Minggu " + r.m : "")) : ""}</td>${r.c.map((c) => `<td${cRtl(c)}>${esc(c)}</td>`).join("")}</tr>`;
    }).join("");
    return `<table class="rt-jadual"><thead><tr><th>${rtl(t.lajur.join("")) ? "ميڠݢو" : "MINGGU"}</th>${t.lajur.map((h) => `<th${cRtl(h)}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${badan}</tbody></table>`;
  }

  // Kotak tajuk asal (cth. SmartRPH: KURIKULUM PERSEKOLAHAN 2027 / RPT / subjek / kumpulan + blok tandatangan)
  function tajukHtml(t, kelas) {
    const sek = S.sekolah;
    if (!t.kepala?.length) {
      return `<div class="rt-tajuk"><div class="rt-t1">RANCANGAN PENGAJARAN TAHUNAN (RPT) ${TAHUN}</div>
        <div>${esc(t.subjek_nama)} · ${esc(t.tahap)}${kelas ? " · " + esc(kelas) : ""}</div>${sek?.nama ? `<div>${esc(sek.nama)}</div>` : ""}</div>`;
    }
    const teks = t.kepala.join("\n");
    const i = teks.search(/\n(Disediakan oleh|Prepared by)/i);
    let atas = i > 0 ? teks.slice(0, i) : teks;
    const sah = i > 0 ? teks.slice(i + 1) : "";
    if (sek?.nama) atas = atas.replace(/NAMA SEKOLAH:\s*\.{3,}/i, "NAMA SEKOLAH: " + sek.nama);
    const baris = atas.split("\n");
    const blok = sah ? sah.split(/\n(?=(?:Disemak|Disahkan|Diluluskan) oleh)/i) : [];
    return `<div class="rt-tajuk"><div class="rt-t1">${esc(baris[0])}</div>${esc(baris.slice(1).join("\n"))}
      ${blok.length ? `<div class="rt-sah">${blok.map((b) => `<div>${esc(b)}</div>`).join("")}</div>` : ""}</div>`;
  }
  function kakiHtml(t) {
    const kaki = (t.kaki || []).map((k) => typeof k === "string"
      ? `<p${cRtl(k)}>${esc(k)}</p>`
      : `<table class="rt-lamp">${k.jadual.map((r) => `<tr>${r.map((c) => `<td${cRtl(c)}>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`).join("");
    const kredit = t.penyedia && !(t.kaki || []).some((k) => typeof k === "string" && k.includes(t.penyedia))
      ? `<div class="rt-kredit">RPT ini disediakan oleh ${esc(t.penyedia)}</div>` : "";
    return kaki || kredit ? `<div class="rt-kaki">${kaki}${kredit}</div>` : "";
  }
  function dokHtml(t, kelas, mS) {
    return `<div class="rt-dok">${tajukHtml(t, kelas)}${t.nota ? `<div class="rt-nota">${esc(t.nota)}</div>` : ""}${jadualHtml(t, mS)}${kakiHtml(t)}</div>`;
  }

  function cetakTemplat(t, kelas) {
    $("#cetak").innerHTML = `<div class="halaman rt-cetak">${dokHtml(t, kelas)}</div>`;
    setTimeout(() => window.print(), 50);
  }

  // Kenal pasti lajur SK / SP mengikut tajuk lajur asal
  const ialahSP = (h) => /PEMBELAJARAN|LEARNING|ڤمبلاجرن|التعلّم|التعلم/i.test(h) && !/AKTIVITI|ACTIVIT|اكتيؤيتي|KANDUNGAN PEMBELAJARAN/i.test(h);
  const ialahSK = (h) => /KANDUNGAN|CONTENT|كاندوڠن|المحتوى/i.test(h) && !/KANDUNGAN PEMBELAJARAN/i.test(h);
  // Kod SK (cth. "1.1\nNilai Nombor" atau "1.1 Nilai nombor.") dalam sel bukan SP
  const kodSk = (c) => {
    const l = c.split("\n").map((x) => x.trim()), out = [];
    l.forEach((x, i) => {
      if (/^\d+\.\d+$/.test(x) && l[i + 1]) out.push(x + " " + l[i + 1]);
      else if (/^\d+\.\d+(?!\.\d)\s+\S/.test(x)) out.push(x);
      else if (/^\d+\.\d+(?![.\d])[^\s\d.,;:)]/.test(x)) out.push(x.replace(/^(\d+\.\d+)/, "$1 ")); // "1.1Number value." (tiada jarak)
    });
    return out;
  };
  const SAMB = /^\s*\((sambungan|سامبوڠن|تابع|continued|续|தொடர்ச்சி)/i;
  const ialahCuti = (c) => /^\s*CUTI\b/i.test(c || "");
  // Lajur struktur (sebelum lajur SK/SP), cth. TAJUK, SUBTAJUK / BIDANG, SUBBIDANG / TEMA/UNIT
  const lajurStruktur = (t) => { const i = t.lajur.findIndex((h) => ialahSK(h) || ialahSP(h)); return i < 0 ? [0] : [...Array(i).keys()]; };
  // Baris kepala dalam jadual (cth. RPT Rozayus): lajur minggu "LEARNING AREA: …" / "BIDANG PEMBELAJARAN: …" / "TEMA: …"
  // dan sel "TOPIC: 1.0 …" / "TAJUK: 1.0 …" / "UNIT 1: …". Nilai ini dibawa ke baris minggu yang berikutnya.
  const KEPALA = /^\s*(LEARNING AREA|BIDANG PEMBELAJARAN|TEMA|THEME)\s*:+\s*/i;
  const ialahKepala = (r) => r.j === "r" && !String(r.c?.[0] || "").trim() && KEPALA.test(r.mk || "");
  const PRA_TOPIK = /^\s*(TOPIC|TAJUK|TOPIK)\b\s*:?\s*/i;
  function bacaKepala(r) {
    const l = String(r.mk).split("\n").map((x) => x.trim()).filter(Boolean);
    const sel = (r.c || []).map((c) => String(c || "").split("\n").map((x) => x.trim()).filter(Boolean)[0] || "").find(Boolean);
    return { tema: l[0].replace(KEPALA, "").trim(), topik: (l[1] || sel || "").replace(PRA_TOPIK, "").trim() };
  }
  // Isi sel struktur yang kosong / "(sambungan …)" dengan nilai terakhir sebelumnya
  function barisLengkap(t) {
    if (t._lengkap) return t._lengkap;
    const st = [...lajurStruktur(t), ...t.lajur.map((h, i) => (ialahSK(h) && !ialahSP(h) ? i : -1)).filter((i) => i >= 0)], akhir = {};
    let kp = { tema: "", topik: "" };
    return (t._lengkap = t.baris.map((r) => {
      if (r.j !== "r") return r;
      if (ialahKepala(r)) { kp = bacaKepala(r); return { ...r, _kepala: true }; }
      const c = r.c.slice();
      st.forEach((i) => {
        if (ialahCuti(c[i])) return;
        if (!c[i] || SAMB.test(c[i])) { if (akhir[i]) c[i] = akhir[i]; }
        else akhir[i] = c[i];
      });
      return { ...r, c, _tema: kp.tema, _topik: kp.topik };
    }));
  }
  // Ringkas isi satu minggu → { tema, tajuk, catatan, sk, sp } untuk RPT guru
  function ringkasMinggu(t, m) {
    const baris = barisLengkap(t).filter((r) => r.m === m || (r.ms || []).includes(m));
    const barisPertama = (x) => { const l = x.split("\n").map((y) => y.trim()).filter(Boolean); return /^\d+(\.\d+)*$/.test(l[0] || "") && l[1] ? l[0] + " " + l[1] : l[0] || ""; };
    const unikBaris = (arr) => [...new Set(arr.map(barisPertama).filter(Boolean))];
    const unik = (arr) => [...new Set(arr.map((x) => x.trim()).filter(Boolean))];
    const r = baris.filter((x) => x.j === "r" && !x._kepala), b = baris.filter((x) => x.j === "banner");
    const cuti = b.map((x) => x.t);
    const sk = [], sp = [], skLain = [];
    const adaLajurSk = t.lajur.some(ialahSK), st = lajurStruktur(t);
    r.forEach((x) => x.c.forEach((c, i) => {
      const h = t.lajur[i] || "";
      if (!c) return;
      if (ialahCuti(c)) { if (st.includes(i) || !ialahSP(h)) cuti.push(c.split("\n")[0]); return; }
      if (SAMB.test(c) && !ialahSP(h)) return;
      if (ialahSP(h) && ialahSK(h)) { sp.push(c); kodSk(c).forEach((k) => sk.push(k)); }
      else if (ialahSP(h)) sp.push(c);
      else if (ialahSK(h)) sk.push(c);
      else if (!adaLajurSk && st.includes(i)) kodSk(c).forEach((k) => skLain.push(k));
    }));
    if (!sk.length) sk.push(...skLain);
    const nilai = (i) => unikBaris(r.map((x) => x.c[i] || "").filter((c) => c && !ialahCuti(c) && !SAMB.test(c)));
    const tema = st.length ? nilai(st[0]) : [];
    const tajuk = st.length > 1 ? nilai(st[st.length - 1]) : [];
    const skBaris = unik(sk.flatMap((x) => (kodSk(x).length ? kodSk(x) : [barisPertama(x)])));
    // Templat tanpa lajur struktur (cth. Rozayus): tema = bidang/tema baris kepala, tajuk = tajuk SK setiap sel
    // (baris pertama sel SK/SP jika tiada kod), atau TOPIC/TAJUK baris kepala. Baris program (cth. ORIENTATION WEEK,
    // UASA) yang hanya ada lajur pertama: baris pertamanya menjadi tema & tajuk.
    const program = (x) => !st.length && x.c[0] && !ialahCuti(x.c[0]) && x.c.slice(1).every((c) => !String(c || "").trim());
    const kandungan = r.filter((x) => !program(x) && x.c.some((c) => String(c || "").trim() && !ialahCuti(c)));
    const prog = unikBaris(r.filter(program).map((x) => x.c[0]));
    // Tajuk SK dalam sel: baris pertama + sambungannya (baris seterusnya bermula huruf kecil), cth. "Relationship between fractions,\ndecimals and percentages."
    const judul = (c) => {
      const l = c.split("\n").map((y) => y.trim()).filter(Boolean), kodSahaja = /^\d+(\.\d+)*$/.test(l[0] || "") && l[1];
      if (kodSahaja && /^\d+(\.\d+)*$/.test(l[1])) return ""; // senarai kod sahaja, tiada tajuk
      let j = kodSahaja ? l[0] + " " + l[1] : l[0] || "";
      for (let i = kodSahaja ? 2 : 1; i < l.length && !/[.:]$/.test(j) && /^[a-z]/.test(l[i]); i++) j += " " + l[i];
      return j;
    };
    const kTema = unik(kandungan.map((x) => x._tema || "")), kTopik = unik(kandungan.map((x) => x._topik || ""));
    const tajukSk = !st.length && kTema.length ? unik(kandungan.flatMap((x) => x.c.map((c, i) => {
      const h = t.lajur[i] || "";
      if (!c || ialahCuti(c) || !(ialahSK(h) || (ialahSP(h) && !adaLajurSk))) return [];
      const k = kodSk(c); return k.length > 1 ? k : k.length || ialahSK(h) ? [judul(c)] : [];
    }).flat()).filter(Boolean).map((x) => x.replace(/^(\d+\.\d+)(?=[^\s\d.])/, "$1 ").replace(/\s*[.:]\s*$/, ""))) : [];
    const temaAkhir = tema.length ? tema : kTema.length ? kTema : skBaris.length ? skBaris : prog;
    const tajukAkhir = tajuk.length ? tajuk : tajukSk.length ? tajukSk : skBaris.length ? skBaris : kTopik.length ? kTopik : prog;
    return {
      tema: temaAkhir.join(" / ").slice(0, 250),
      tajuk: tajukAkhir.join("; ").slice(0, 300),
      catatan: unik(cuti).join(" / ").slice(0, 250),
      sk: unik(sk).join("\n"), sp: unik(sp).join("\n"), nota: unik(cuti),
    };
  }

  // Anjak kandungan RPT siap supaya minggu ujian sekolah kosong. Kandungan bergerak ke minggu kosong berikutnya:
  // minggu ujian / semakan kemajuan / ulangkaji / pengurusan akhir tahun dalam RPT asal, atau minggu tanpa isi. Tiada SK/SP dibuang.
  const TEKS_LAPANG = /^\s*(minggu\s+)?(ujian (akhir|pertengahan)|uasa\b|upsa\b|semakan kemajuan|pengukuhan, pemulihan|ulang ?kaji|revision\b|pengurusan akhir|(final|mid|end)[- ]?(of[- ])?(year|term) (exam|assess|manag)|consolidation, remed|المراجعة|复习|巩固)/i;
  const NOTA_LAPANG = /\b(ujian (akhir|pertengahan)|uasa|upsa|semakan kemajuan|pengukuhan, pemulihan|ulang ?kaji|pengurusan akhir)\b/i; // baris penuh, mungkin didahului label Arab/Cina/Tamil
  const satuBaris = (x) => String(x || "").replace(/\s*\n\s*/g, " · ").trim();
  function susunUjian(minggu, ujian, cuti = () => false) {
    const out = minggu.map((w) => ({ ...w, nota: w.nota || [] })), KUNCI = ["tema", "tajuk", "sk", "sp"], SELA = { tema: " / ", tajuk: "; ", sk: "\n", sp: "\n" };
    const lapangRpt = (w) => TEKS_LAPANG.test(w.tema || "") || (!w.tema && w.nota.some((n) => NOTA_LAPANG.test(n))), adaIsi = (w) => !lapangRpt(w) && KUNCI.some((k) => w[k]) && !(w.m === 1 && !w.sk && !/\d\.\d/.test(w.sp));
    const lapang = (w) => w.m > 1 && !cuti(w.m) && !ujian[w.m] && !adaIsi(w) && (lapangRpt(w) || (!w.nota.length && !w.tema));
    const tambah = (w, x) => KUNCI.forEach((k) => { if (x[k]) w[k] = w[k] ? [...new Set([...w[k].split(SELA[k]), ...x[k].split(SELA[k])])].join(SELA[k]) : x[k]; });
    // Isi yang benar-benar perlu diajar dalam minggu lapang (cth. SK yang terselit pada minggu ulangkaji) dikekalkan
    const sisa = (w) => { const kod = (x) => /\d\.\s?\d/.test(x || "") && !TEKS_LAPANG.test(x); return { sk: kod(w.sk) ? w.sk : "", sp: kod(w.sp) ? w.sp : "", tajuk: kod(w.sk) || kod(w.sp) ? (TEKS_LAPANG.test(w.tajuk) ? "" : w.tajuk) : "" }; };
    const ambil = (w) => ({ ...Object.fromEntries(KUNCI.map((k) => [k, w[k]])) }), kosongkan = (w) => KUNCI.forEach((k) => (w[k] = "")), giliran = [];
    let anjak = 0, akhir = null;
    out.forEach((w) => {
      const isi = adaIsi(w), lap = lapang(w);
      if (ujian[w.m]) {
        if (isi) giliran.push(ambil(w)); else { const x = sisa(w); if (x.sk || x.sp) giliran.push({ tema: "", ...x }); }
        kosongkan(w); w.nota = [ujian[w.m], ...w.nota.filter((n) => ialahCuti(n))];
      } else if (giliran.length && isi) {
        giliran.push(ambil(w)); kosongkan(w); tambah(w, giliran.shift()); anjak++; akhir = w;
      } else if (giliran.length && lap) {
        const x = sisa(w); kosongkan(w); tambah(w, giliran.shift()); tambah(w, x); anjak++; akhir = w;
        w.nota = w.nota.filter((n) => !NOTA_LAPANG.test(n));
      } else if (isi) akhir = w;
    });
    // Tidak cukup minggu kosong: baki digabung ke minggu pengajaran terakhir supaya tiada SP hilang, dan guru diberitahu
    const baki = akhir ? giliran.length : 0;
    if (baki) giliran.forEach((x) => tambah(akhir, x));
    return { minggu: out, anjak, baki, akhir: akhir?.m || 0 };
  }

  async function bukaDialog(id, kelas, ctx) {
    const bolehGuna = !!ctx;
    const d = dialog(`<div class="baris ruang"><h2 style="margin:0">Memuatkan…</h2><button type="button" class="btn kecil garis" data-tutup>✕</button></div><div class="muat">Memuatkan…</div>`);
    d.classList.add("rt-dialog");
    await cuba(async () => {
      const t = await isi(id), mS = typeof mingguSemasa === "function" ? mingguSemasa() : null;
      d.innerHTML = `<div class="baris ruang"><div><h2 style="margin:0">${esc(labelT(t))}</h2>
        <span class="kecil">RPT ${TAHUN}${t.penyedia ? " · oleh " + esc(t.penyedia) : ""} · minggu semasa ditanda hijau</span></div>
        <div class="baris">${bolehGuna ? `<button type="button" class="btn kecil" id="rtGuna">Guna untuk ${esc(kelas)}</button>` : ""}
        <button type="button" class="btn kecil garis" id="rtCetak">🖨️ Cetak</button>
        <button type="button" class="btn kecil garis" data-tutup>✕</button></div></div>
        <input class="rt-cari" placeholder="Cari dalam RPT (cth. 2.1.3, tajuk, minggu)…">
        <div style="overflow:auto;max-height:70vh" id="rtIsi">${dokHtml(t, kelas, mS)}</div>`;
      $$("[data-tutup]", d).forEach((b) => (b.onclick = () => d.close()));
      $("#rtCetak", d).onclick = () => cetakTemplat(t, kelas);
      $(".rt-cari", d).oninput = (e) => {
        const q = e.target.value.trim().toLowerCase();
        $$("#rtIsi .rt-jadual tbody tr", d).forEach((tr) => (tr.hidden = q && !tr.textContent.toLowerCase().includes(q)));
      };
      $("tr.rt-ini", d)?.scrollIntoView({ block: "center" });
      if (bolehGuna) $("#rtGuna", d).onclick = () => { d.close(); cuba(() => gunaTemplat(t, ctx)); };
    });
  }

  // Isi & simpan RPT kelas ini daripada templat (Tema, Tajuk, SK, SP, Catatan)
  async function gunaTemplat(t, ctx) {
    const ada = $$("tr[data-m] [data-f=tema], tr[data-m] [data-f=tajuk]").some((x) => x.value.trim());
    if (ada && !confirm("Ganti isi RPT kelas ini (Tema, Tajuk, SK, SP, Catatan) dengan RPT templat?")) return;
    const senaraiSk = ctx.subjek_id && typeof dskp === "function" ? await dskp(ctx.subjek_id) : [];
    const data = [], TU = window.TAKWIM_UJIAN, ujian = (!/pembentukan karakter/i.test(t.subjek_nama) && TU?.mingguUjian?.(ctx.kelas)) || {}; // Program Karakter ikut tarikh, tidak dianjak
    const susun = susunUjian($$("#app tr[data-m]").map((tr) => ({ m: +tr.dataset.m, ...ringkasMinggu(t, +tr.dataset.m) })), ujian, (m) => !TU?.hariBelajar?.(m).length);
    susun.minggu.forEach((w) => {
      const m = w.m; w.catatan = w.nota.map(satuBaris).filter(Boolean).join(" / ").slice(0, 250); w.tema = w.tema.slice(0, 250); w.tajuk = w.tajuk.slice(0, 300);
      if (!w.tema && !w.tajuk && !w.catatan && !w.sp) return;
      const kod = new Set((w.sk + "\n" + w.sp).match(/\b\d+\.\d+\b/g) || []);
      const skIds = senaraiSk.filter((k) => kod.has(String(k.kod).trim())).map((k) => k.id);
      data.push({ tahun: TAHUN, kelas: ctx.kelas, subjek_nama: ctx.subjek_nama, subjek_id: ctx.subjek_id || null, minggu: m,
        tema: w.tema, tajuk: w.tajuk, catatan: w.catatan, sk_teks: w.sk || null, sp_teks: w.sp || null, sk_ids: skIds, sp_ids: [] });
    });
    if (!data.length) return toast("Tiada minggu yang sepadan dalam RPT templat", true);
    semak(await sb.from("rpt").upsert(data, { onConflict: "user_id,tahun,kelas,subjek_nama,minggu" }));
    const mU = Object.keys(ujian).map((m) => "M" + m).join(", "), selepas = TU?.ujianAkhir?.(ctx.kelas);
    toast(`RPT disimpan: ${data.length} minggu termasuk SK & SP${susun.anjak ? `. Tajuk dianjak kerana minggu ujian (${mU})` : ""}`);
    await LALUAN.rpt();
    const lewat = selepas && susun.anjak ? susun.minggu.filter((w) => (w.sp || w.sk) && tarikhHari(w.m, hariSekolah()[0]) > (selepas.hingga || selepas.dari)).length : 0;
    if (susun.baki || lewat) dialog(`<h2 style="margin:0 0 8px">Sila semak susunan RPT</h2>
      ${susun.baki ? `<p>Minggu kosong tidak cukup untuk menggantikan minggu ujian (${esc(mU)}). Kandungan ${susun.baki} minggu digabungkan dalam <b>M${susun.akhir}</b>. Tiada SP dibuang. Sila agihkan semula jika perlu.</p>` : ""}
      ${lewat ? `<p>Kandungan ${lewat} minggu berada selepas <b>${esc(selepas.nama || "ujian akhir")}</b>.</p>` : ""}
      <p class="baris"><button type="button" class="btn" data-tutup>Faham</button></p>`).style.maxWidth = "480px";
  }

  // Papar SK/SP (daripada templat) di bawah setiap minggu dalam jadual RPT guru
  async function paparSp(ctx) {
    const rows = semak(await sb.from("rpt").select("minggu,sk_teks,sp_teks").eq("user_id", S.user.id).eq("tahun", TAHUN)
      .eq("kelas", ctx.kelas).eq("subjek_nama", ctx.subjek_nama));
    rows.forEach((r) => {
      if (!r.sp_teks && !r.sk_teks) return;
      const tr = $(`#app tr[data-m="${r.minggu}"]`); if (!tr) return;
      const td = tr.querySelector("[data-f=tajuk]")?.parentElement; if (!td || $(".rt-sp", td)) return;
      const d = document.createElement("details"); d.className = "rt-sp";
      d.innerHTML = `<summary class="kecil">SK & SP minggu ini</summary><div class="kecil ${rtl(r.sp_teks) ? "rt-rtl" : ""}" style="white-space:pre-line;margin-top:4px">${
        r.sk_teks ? `<b>SK:</b>\n${esc(r.sk_teks)}\n` : ""}${r.sp_teks ? `<b>SP:</b>\n${esc(r.sp_teks)}` : ""}</div>`;
      td.append(d);
    });
  }

  /* ---------- Halaman guru: tambah kad di atas jadual RPT ---------- */
  if (typeof LALUAN !== "undefined" && LALUAN.rpt) {
    const asal = LALUAN.rpt;
    LALUAN.rpt = async () => {
      await asal();
      const tab = $("#app .tab"); if (!tab) return;
      const k = decodeURIComponent(param().k || $("#app .tab button.aktif")?.dataset.k || "");
      const [kelas, subjekNama] = k.split("|");
      const j = S.jadual.find((x) => x.kelas === kelas && x.subjek_nama === subjekNama);
      const sj = S.subjek.find((x) => x.id === j?.subjek_id);
      const ctx = { kelas, subjek_nama: subjekNama, subjek_id: j?.subjek_id || null };
      cuba(() => paparSp(ctx));
      const s = await senarai();
      if (!s.length) return;
      const tahap = sj?.tahap || (tahunKelas(kelas) ? "Tahun " + tahunKelas(kelas) : "");
      const ns = norm(sj?.nama || subjekNama);
      const cadang = s.find((x) => x.tahap === tahap && norm(x.subjek_nama) === ns)
        || s.find((x) => x.tahap === tahap && (norm(x.subjek_nama).includes(ns) || ns.includes(norm(x.subjek_nama))));
      const tahapSemua = [...new Set(s.map((x) => x.tahap))].sort((a, b) => (a.startsWith("Ting") - b.startsWith("Ting")) || a.localeCompare(b, "ms", { numeric: true }));
      const kad = document.createElement("div");
      kad.className = "kad rt-kad";
      kad.innerHTML = `<div class="baris ruang"><div><h2 style="margin:0">📘 RPT siap ${TAHUN}</h2>
        <span class="kecil">Format asal ikut subjek. Lihat, cetak, atau guna untuk isi RPT kelas ini (termasuk SK & SP).</span></div></div>
        <div class="baris" style="margin-top:8px"><select id="rtPilih"><option value="">— pilih RPT —</option>${
          tahapSemua.map((th) => `<optgroup label="${esc(th)}">${s.filter((x) => x.tahap === th)
            .map((x) => `<option value="${x.id}" ${cadang?.id === x.id ? "selected" : ""}>${esc(labelT(x))}${x.penyedia ? " (" + esc(x.penyedia) + ")" : ""}</option>`).join("")}</optgroup>`).join("")
        }</select><button class="btn garis kecil" id="rtLihat">Lihat / Cetak</button><button class="btn kecil" id="rtGunaTerus">Guna untuk ${esc(kelas)}</button></div>`;
      tab.after(kad);
      const id = () => { const v = $("#rtPilih").value; if (!v) toast("Pilih RPT dahulu", true); return v; };
      $("#rtLihat").onclick = () => { const v = id(); if (v) bukaDialog(v, kelas, ctx); };
      $("#rtGunaTerus").onclick = (e) => { const v = id(); if (v) cuba(async () => gunaTemplat(await isi(v), ctx), e.target); };
    };
  }

  /* ---------- Panel superadmin: import JSON + tanda subjek ada RPT ---------- */
  if (/superadmin(\.html)?\/?$/.test(location.pathname)) {
    let rptAda = null, sedangTanda = false;
    const tambahButang = () => {
      if ($("#rtImport")) return;
      const tempat = $$("#app h1").find((h) => /^\s*DSKP\s*$/i.test(h.textContent)); if (!tempat) return;
      const k = document.createElement("div");
      k.className = "kad"; k.id = "rtImport";
      k.innerHTML = `<h2 style="margin:0 0 4px">RPT templat</h2>
        <p class="kecil">Pilih fail <code>rpt-templat-2027.json</code>. RPT sedia ada (subjek + tahap + kumpulan sama) akan diganti.</p>
        <div class="baris"><input type="file" id="rtFail" accept=".json,application/json"><button class="btn kecil" id="rtMula">Import</button></div>
        <div class="kecil" id="rtStatus"></div><div id="rtRingkas"></div>`;
      tempat.after(k);
      $("#rtMula").onclick = (e) => cuba(async () => {
        const f = $("#rtFail").files[0]; if (!f) throw new Error("Pilih fail JSON dahulu");
        const data = JSON.parse(await f.text());
        if (!Array.isArray(data) || !data[0]?.lajur) throw new Error("Format fail tidak dikenali");
        let ok = 0;
        for (const o of data) {
          const tahap = o.tahap || "Tahun " + o.tahun;
          $("#rtStatus").textContent = `Mengimport ${ok + 1}/${data.length}: ${o.subjek} ${tahap}${o.kumpulan ? " Kump " + o.kumpulan : ""}…`;
          semak(await sb.from("rpt_templat").upsert({ sesi: 2027, subjek_nama: o.subjek, tahap, kumpulan: o.kumpulan || "",
            tahun_darjah: /^Tahun/.test(tahap) ? +tahap.replace(/\D/g, "") : null,
            aliran: /SJK/.test(o.subjek) ? "SJK" : "SK", lajur: o.lajur, baris: o.baris, sumber: o.fail, penyedia: o.penyedia || null,
            kepala: o.kepala || [], nota: o.nota || null, kaki: o.kaki || [], landskap: o.landskap !== false },
            { onConflict: "sesi,subjek_nama,tahap,kumpulan" }));
          ok++;
        }
        $("#rtStatus").textContent = `✔ ${ok} RPT diimport.`; toast(`${ok} RPT diimport`);
        rptAda = null; $("#rtRingkas").dataset.siap = ""; $$("#app tr[data-rpt]").forEach((tr) => { delete tr.dataset.rpt; $(".rt-lencana", tr)?.remove(); }); tandaRpt();
      }, e.target);
    };
    // Tanda subjek DSKP yang sudah ada RPT templat + ringkasan ikut subjek
    const TAHAP = ["Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6", "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"];
    const pendek = (t) => t.replace("Tahun ", "T").replace("Tingkatan ", "Ting ");
    const tandaRpt = async () => {
      if (sedangTanda || !$("#rtImport")) return;
      sedangTanda = true;
      try {
        if (!rptAda) rptAda = semak(await sb.from("rpt_templat").select("subjek_nama,tahap,kumpulan,penyedia").eq("sesi", 2027));
        const set = new Set(rptAda.map((x) => norm(x.subjek_nama) + "|" + x.tahap));
        const subjek = typeof S !== "undefined" && Array.isArray(S.subjek) ? S.subjek : [];
        $$("#app .jadual-data tbody tr").forEach((tr, i) => {
          const sj = subjek[i]; if (!sj || tr.dataset.rpt) return;
          if (!set.has(norm(sj.nama) + "|" + sj.tahap)) return;
          tr.dataset.rpt = "1";
          const td = tr.children[2] || tr.lastElementChild;
          td.insertAdjacentHTML("beforeend", ' <span class="rt-lencana" title="RPT templat tersedia">RPT ✓</span>');
        });
        const ring = $("#rtRingkas");
        if (ring && !ring.dataset.siap) {
          const kump = {};
          rptAda.forEach((x) => { (kump[x.subjek_nama] ||= {})[x.tahap] = true; });
          const nama = Object.keys(kump).sort();
          const tahapAda = TAHAP.filter((t) => rptAda.some((x) => x.tahap === t));
          ring.dataset.siap = "1";
          ring.innerHTML = nama.length ? `<details open><summary class="kecil"><b>${rptAda.length} RPT · ${nama.length} subjek</b></summary>
            <table class="rt-ringkas"><thead><tr><th>Subjek</th>${tahapAda.map((t) => `<th>${pendek(t)}</th>`).join("")}</tr></thead><tbody>${
              nama.map((n) => `<tr><td>${esc(n)}</td>${tahapAda.map((t) => `<td>${kump[n][t] ? "✓" : "–"}</td>`).join("")}</tr>`).join("")
            }</tbody></table></details>` : '<p class="kecil">Belum ada RPT diimport.</p>';
        }
      } catch (e) { console.warn(e); } finally { sedangTanda = false; }
    };
    const css2 = document.createElement("style");
    css2.textContent = `.rt-lencana{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:#e9e5ff;color:#5b3fe0;font-size:.72rem;font-weight:700;vertical-align:middle}
      .rt-ringkas{border-collapse:collapse;margin-top:8px;font-size:.82rem}.rt-ringkas th,.rt-ringkas td{border:1px solid rgba(0,0,0,.08);padding:4px 10px;text-align:center}
      .rt-ringkas td:first-child,.rt-ringkas th:first-child{text-align:left}.rt-ringkas td{color:#1a9c74;font-weight:700}`;
    document.head.append(css2);
    new MutationObserver(() => { tambahButang(); tandaRpt(); }).observe($("#app"), { childList: true, subtree: true });
    tambahButang(); tandaRpt();
    window.addEventListener("hashchange", () => setTimeout(tambahButang, 300));
  }
})();
