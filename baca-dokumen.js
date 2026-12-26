/* Vyrvo — Pembaca dokumen tanpa AI (takwim, orientasi, transisi)
 * Semua berjalan dalam pelayar. Dokumen tidak dihantar ke mana-mana dan tiada token digunakan.
 * Perlu (dimuat dahulu): pdfjsLib 3.11, JSZip 3.10
 *
 * BACA_DOKUMEN.fail(File)            -> { baris: [[sel, ...], ...], imbasan: bool }
 * BACA_DOKUMEN.takwim(baris, tahun)  -> [{ nama, dari, hingga, jenis }]            jenis: ujian | cuti | program
 * BACA_DOKUMEN.rancangan(baris, th)  -> [{ hari_ke, tarikh, fasa, aktiviti: [{ mula, tamat, tajuk, huraian, catatan }] }]
 *   (bentuk rancangan sama dengan sekolah.minggu_pertama.rancangan[k].hari dalam Vyrvo RPH)
 */
"use strict";
window.BACA_DOKUMEN = (() => {
  const kemas = (s) => String(s ?? "").replace(/[\u00a0\t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").trim();
  const rata = (s) => kemas(s).replace(/\n/g, " ");

  /* ================= 1. FAIL -> BARIS ================= */
  const anak = (el, nama) => [...el.children].filter((c) => c.localName === nama);

  async function docx(buf) {
    const zip = await JSZip.loadAsync(buf), f = zip.file("word/document.xml");
    if (!f) throw new Error("Fail Word ini rosak atau bukan .docx");
    const doc = new DOMParser().parseFromString(await f.async("string"), "application/xml");
    const teksP = (p) => { let t = ""; for (const n of p.getElementsByTagName("*")) {
      if (n.localName === "t") t += n.textContent; else if (n.localName === "br") t += "\n"; else if (n.localName === "tab") t += " "; } return t; };
    const baris = [];
    const jalan = (akar) => { for (const el of akar.children) {
      if (el.localName === "p") { const t = kemas(teksP(el)); if (t) baris.push([t]); }
      else if (el.localName === "sdt") { const c = anak(el, "sdtContent")[0]; if (c) jalan(c); }
      else if (el.localName === "tbl") {
        const atas = {}; // sel bercantum menegak: ulang nilai di atas
        for (const tr of anak(el, "tr")) { const sel = []; let k = 0;
          for (const tc of anak(tr, "tc")) {
            const pr = anak(tc, "tcPr")[0], span = pr && anak(pr, "gridSpan")[0], vm = pr && anak(pr, "vMerge")[0];
            const lebar = span ? +(span.getAttribute("w:val") || 1) : 1;
            let t = kemas([...tc.getElementsByTagName("*")].filter((n) => n.localName === "p").map(teksP).join("\n"));
            if (vm && vm.getAttribute("w:val") !== "restart") t = atas[k] || ""; else atas[k] = vm ? t : "";
            sel.push(t); for (let i = 1; i < lebar; i++) sel.push(""); k += lebar; }
          if (sel.some(Boolean)) baris.push(sel); }
      } } };
    jalan(doc.getElementsByTagName("*")[0].children[0].localName === "body" ? doc.documentElement.children[0] : [...doc.documentElement.children].find((x) => x.localName === "body"));
    return baris;
  }

  async function xlsx(buf) {
    const zip = await JSZip.loadAsync(buf), P = new DOMParser();
    const xml = async (n) => { const f = zip.file(n); return f ? P.parseFromString(await f.async("string"), "application/xml") : null; };
    const tag = (d, n) => (d ? [...d.getElementsByTagName("*")].filter((x) => x.localName === n) : []);
    const ss = tag(await xml("xl/sharedStrings.xml"), "si").map((si) => tag(si, "t").map((t) => t.textContent).join(""));
    const gaya = await xml("xl/styles.xml"), khas = {};
    tag(gaya, "numFmt").forEach((n) => (khas[n.getAttribute("numFmtId")] = n.getAttribute("formatCode") || ""));
    const xfs = tag(tag(gaya, "cellXfs")[0], "xf").map((x) => +x.getAttribute("numFmtId"));
    const jenisNombor = (s) => { const id = xfs[s], k = (khas[id] || "").replace(/\[[^\]]*\]|"[^"]*"/g, "");
      if ((id >= 14 && id <= 17) || id === 22 || /[dy]/i.test(k)) return "tarikh";
      if ((id >= 18 && id <= 21) || /h/i.test(k)) return "masa"; return ""; };
    const lajur = (r) => { let n = 0; for (const c of r.replace(/\d/g, "")) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
    const helaian = Object.keys(zip.files).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.match(/\d+/)[0] - b.match(/\d+/)[0]);
    const baris = [];
    for (const h of helaian) { const d = await xml(h), grid = {};
      for (const c of tag(d, "c")) { const ref = c.getAttribute("r"); if (!ref) continue;
        const t = c.getAttribute("t"), v = tag(c, "v")[0]?.textContent; let nilai = "";
        if (t === "s") nilai = ss[+v] || ""; else if (t === "inlineStr") nilai = tag(c, "t").map((x) => x.textContent).join("");
        else if (v != null) { const j = t && t !== "n" ? "" : jenisNombor(+c.getAttribute("s") || 0), n = +v;
          if (j === "tarikh" && n > 59) { const x = new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5); nilai = `${x.getUTCDate()}/${x.getUTCMonth() + 1}/${x.getUTCFullYear()}`; }
          else if (j === "masa") { const m = Math.round((n % 1) * 1440); nilai = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
          else nilai = v; }
        (grid[+ref.replace(/\D/g, "")] ||= [])[lajur(ref)] = kemas(nilai); }
      for (const m of tag(d, "mergeCell")) { const [a, b] = m.getAttribute("ref").split(":"); if (!b) continue;
        const r1 = +a.replace(/\D/g, ""), r2 = +b.replace(/\D/g, ""), k = lajur(a), n = grid[r1]?.[k];
        if (n && r2 - r1 < 60) for (let r = r1 + 1; r <= r2; r++) if (grid[r]) grid[r][k] ||= n; }
      Object.keys(grid).map(Number).sort((a, b) => a - b).forEach((r) => { const s = Array.from(grid[r], (x) => x || ""); if (s.some(Boolean)) baris.push(s); }); }
    return baris;
  }

  /* PDF: guna garisan jadual jika ada; jika tidak, kumpul ikut kedudukan teks */
  const darab = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  async function garisan(page) {
    const { OPS } = pdfjsLib, ol = await page.getOperatorList(), H = [], V = [], tumpuk = [];
    let m = [1, 0, 0, 1, 0, 0], tunggu = [];
    const lukis = new Set([OPS.stroke, OPS.closeStroke, OPS.fill, OPS.eoFill, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke]);
    const garis = (x1, y1, x2, y2) => { const a = m[0] * x1 + m[2] * y1 + m[4], b = m[1] * x1 + m[3] * y1 + m[5], c = m[0] * x2 + m[2] * y2 + m[4], d = m[1] * x2 + m[3] * y2 + m[5];
      if (Math.abs(b - d) < 1.5 && Math.abs(a - c) > 6) tunggu.push(["h", (b + d) / 2, Math.min(a, c), Math.max(a, c)]);
      else if (Math.abs(a - c) < 1.5 && Math.abs(b - d) > 6) tunggu.push(["v", (a + c) / 2, Math.min(b, d), Math.max(b, d)]); };
    ol.fnArray.forEach((fn, i) => { const g = ol.argsArray[i];
      if (fn === OPS.save) tumpuk.push(m); else if (fn === OPS.restore) m = tumpuk.pop() || m; else if (fn === OPS.transform) m = darab(m, g);
      else if (fn === OPS.paintFormXObjectBegin) { tumpuk.push(m); if (g?.[0]) m = darab(m, g[0]); } else if (fn === OPS.paintFormXObjectEnd) m = tumpuk.pop() || m;
      else if (fn === OPS.constructPath) { const [ops, k] = g; let j = 0, x = 0, y = 0, sx = 0, sy = 0;
        for (const o of ops) {
          if (o === OPS.moveTo) { x = sx = k[j++]; y = sy = k[j++]; } else if (o === OPS.lineTo) { garis(x, y, k[j], k[j + 1]); x = k[j++]; y = k[j++]; }
          else if (o === OPS.rectangle) { const [a, b, w, h] = [k[j], k[j + 1], k[j + 2], k[j + 3]]; j += 4; garis(a, b, a + w, b); garis(a, b + h, a + w, b + h); garis(a, b, a, b + h); garis(a + w, b, a + w, b + h); }
          else if (o === OPS.curveTo) { x = k[j + 4]; y = k[j + 5]; j += 6; } else if (o === OPS.curveTo2 || o === OPS.curveTo3) { x = k[j + 2]; y = k[j + 3]; j += 4; }
          else if (o === OPS.closePath) { garis(x, y, sx, sy); x = sx; y = sy; } } }
      else if (lukis.has(fn)) { tunggu.forEach(([j, ...r]) => (j === "h" ? H : V).push(r)); tunggu = []; } else if (fn === OPS.endPath) tunggu = []; });
    return { H, V };
  }
  const kelompok = (a, t = 3) => { const o = []; [...a].sort((x, y) => x - y).forEach((x) => { if (!o.length || x - o[o.length - 1] > t) o.push(x); }); return o; };
  // gabung serpihan teks (x, y dari atas) menjadi baris bacaan
  function teksItem(items, kanan) {
    const b = []; [...items].sort((p, q) => p.y - q.y || p.x - q.x).forEach((it) => { const l = b[b.length - 1]; if (l && Math.abs(l.y - it.y) < it.h * 0.5) l.i.push(it); else b.push({ y: it.y, i: [it] }); });
    return b.map((l) => { l.i.sort((p, q) => p.x - q.x); let t = "", hujung = null; for (const it of l.i) { if (hujung != null && it.x - hujung > it.h * 0.15 && !/\s$/.test(t)) t += " "; t += it.s; hujung = it.x + it.w; } return { t, hujung, w: l.i[0].w * ((l.i[0].s.trim().split(/\s/)[0].length + 1) / Math.max(1, l.i[0].s.length)) }; })
      // baris yang terpotong kerana petak penuh disambung semula; baris baharu yang disengajakan dikekalkan
      .reduce((s, l, i, a) => (i ? s + (kanan && a[i - 1].hujung + l.w > kanan - 6 ? " " : "\n") + l.t : l.t), "");
  }
  function tanpaGarisan(items) {
    const bl = []; [...items].sort((p, q) => p.y - q.y || p.x - q.x).forEach((it) => { const l = bl[bl.length - 1]; if (l && Math.abs(l.y - it.y) < it.h * 0.5) l.i.push(it); else bl.push({ y: it.y, h: it.h, i: [it] }); });
    bl.forEach((l) => { l.i.sort((p, q) => p.x - q.x); l.s = [];
      for (const it of l.i) { const k = l.s[l.s.length - 1]; if (k && it.x - k.x2 < it.h * 1.3) { k.i.push(it); k.x2 = Math.max(k.x2, it.x + it.w); } else l.s.push({ x: it.x, x2: it.x + it.w, i: [it] }); }
      l.s.forEach((k) => (k.t = teksItem(k.i))); });
    const out = []; let akhir = null;
    for (const l of bl) { const mula = l.s[0].t, sauh = MASA1.test(mula) || adaTarikh(mula) || /^\d{1,2}\.?$/.test(mula) || /^(hari|minggu|bil|masa|tarikh)\b/i.test(mula);
      // baris sambungan: tidak bermula dengan masa/tarikh dan duduk di bawah lajur kedua dan seterusnya
      if (akhir && !sauh && akhir.s.length > 1 && l.y - akhir.y2 < l.h * 2 && l.s[0].x > akhir.s[0].x2 - 2) {
        for (const k of l.s) { let d = akhir.s[0]; for (const c of akhir.s) if (c.x <= k.x + l.h) d = c; d.t += "\n" + k.t; } akhir.y2 = l.y; continue; }
      akhir = { s: l.s.map((k) => ({ ...k })), y2: l.y }; out.push(akhir); }
    return out.map((b) => b.s.map((k) => kemas(k.t)));
  }
  async function pdf(buf, maju) {
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise, baris = [];
    let huruf = 0;
    for (let n = 1; n <= doc.numPages; n++) { maju?.(n, doc.numPages);
      const page = await doc.getPage(n), vp = page.getViewport({ scale: 1 }), tc = await page.getTextContent();
      const T = vp.transform, ke = (x, y) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]];
      const items = tc.items.filter((i) => i.str?.trim()).map((i) => { const [x, y] = ke(i.transform[4], i.transform[5]), h = Math.hypot(i.transform[2], i.transform[3]) || 10; return { s: i.str, x, y, w: i.width, h }; });
      items.forEach((i) => (huruf += i.s.length));
      const g = await garisan(page), H = [], V = [];
      for (const [y, a, b] of g.H) { const p = ke(a, y), q = ke(b, y); (Math.abs(p[1] - q[1]) < 2 ? H : V).push(Math.abs(p[1] - q[1]) < 2 ? [p[1], Math.min(p[0], q[0]), Math.max(p[0], q[0])] : [p[0], Math.min(p[1], q[1]), Math.max(p[1], q[1])]); }
      for (const [x, a, b] of g.V) { const p = ke(x, a), q = ke(x, b); (Math.abs(p[0] - q[0]) < 2 ? V : H).push(Math.abs(p[0] - q[0]) < 2 ? [p[0], Math.min(p[1], q[1]), Math.max(p[1], q[1])] : [p[1], Math.min(p[0], q[0]), Math.max(p[0], q[0])]); }
      const xs = kelompok(V.map((v) => v[0])), guna = new Set(), blok = [];
      if (xs.length >= 3 && H.length >= 3) {
        // setiap teks dimasukkan ke petak yang dibatasi garisan mendatar & menegak terdekat
        const petak = new Map();
        items.forEach((it, idx) => { const cx = it.x + Math.min(it.w, it.h) / 2, cy = it.y - it.h * 0.3;
          const hx = H.filter((h) => h[1] <= cx + 1 && h[2] >= cx - 1).map((h) => h[0]), vy = V.filter((v) => v[1] <= cy + 1 && v[2] >= cy - 1).map((v) => v[0]);
          const a = Math.max(...hx.filter((y) => y <= cy)), b = Math.min(...hx.filter((y) => y > cy)), l = Math.max(...vy.filter((x) => x <= cx)), r = Math.min(...vy.filter((x) => x > cx));
          if (![a, b, l, r].every(Number.isFinite)) return;
          guna.add(idx); const kol = xs.findIndex((x) => Math.abs(x - l) <= 3.5), k = `${Math.round(a / 2)}|${kol}`;
          const jir = [...petak.values()].find((p) => Math.abs(p.a - a) < 3 && p.kol === kol); (jir || petak.set(k, { a, b, r, kol, i: [] }).get(k)).i.push(it); });
        const sel = [...petak.values()], ys = kelompok(sel.map((s) => s.a));
        ys.forEach((y) => { const r = []; sel.forEach((s) => { const sama = Math.abs(s.a - y) <= 3; if (sama || (s.a < y && s.b > y + 4)) r[s.kol] = kemas(teksItem(s.i, s.r)); });
          blok.push({ y, r: [Array.from({ length: xs.length - 1 }, (_, i) => r[i] || "")] }); });
      }
      const lebih = items.filter((_, i) => !guna.has(i));
      if (blok.length) { const grup = []; [...lebih].sort((p, q) => p.y - q.y).forEach((it) => { const l = grup[grup.length - 1]; if (l && Math.abs(l.y - it.y) < it.h * 0.5) l.i.push(it); else grup.push({ y: it.y, i: [it] }); });
        grup.forEach((l) => blok.push({ y: l.y - 4, r: [[kemas(teksItem(l.i))]] }));
        blok.sort((p, q) => p.y - q.y).forEach((b) => baris.push(...b.r)); }
      else baris.push(...tanpaGarisan(lebih)); }
    return { baris, imbasan: huruf < 25 * doc.numPages };
  }

  async function fail(f, maju) {
    const buf = await f.arrayBuffer(), n = f.name.toLowerCase();
    if (/\.pdf$/.test(n) || f.type === "application/pdf") return pdf(buf, maju);
    if (/\.docx$/.test(n)) return { baris: await docx(buf), imbasan: false };
    if (/\.xlsx$/.test(n)) return { baris: await xlsx(buf), imbasan: false };
    if (/\.doc$|\.xls$/.test(n)) throw new Error("Format lama (.doc/.xls). Simpan semula sebagai .docx, .xlsx atau PDF.");
    if (/\.(csv|txt)$/.test(n)) return { baris: dariTeks(new TextDecoder().decode(buf)), imbasan: false };
    if (/^image\//.test(f.type)) return { baris: [], imbasan: true };
    throw new Error("Guna fail PDF, Word (.docx) atau Excel (.xlsx).");
  }
  const dariTeks = (t) => t.split(/\r?\n/).map((l) => l.split(/\t|\s{3,}|\s*\|\s*/).map(kemas)).filter((r) => r.some(Boolean));

  /* ================= 2. TARIKH & MASA ================= */
  const BLN = { jan: 1, feb: 2, mac: 3, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, ogo: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dis: 12, dec: 12 };
  const B = "(?:jan(?:uari|uary)?|feb(?:ruari|ruary)?|mac|march|mar|apr(?:il)?|mei|may|jun(?:e)?|jul(?:ai|y)?|ogos|ogo|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|dis(?:ember)?|dec(?:ember)?)\\b\\.?";
  const HR = "(?:\\(?\\b(?:ahad|isnin|selasa|rabu|khamis|jumaat|sabtu|ahd|isn|sel|rab|kha|jum|sab)\\b\\)?,?\\s*)?", S = "\\s*(?:-|–|—|hingga|sehingga|sampai|to|hb\\.?\\s*-)\\s*", TH = "(?:,?\\s*(20\\d\\d))?";
  const bln = (s) => BLN[s.toLowerCase().slice(0, 3)];
  const ok = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return m >= 1 && m <= 12 && x.getUTCDate() === +d ? x.toISOString().slice(0, 10) : null; };
  const th = (y, l) => (y ? (y.length === 2 ? 2000 + +y : +y) : l);
  const N = "(\\d{1,2})[./-](\\d{1,2})[./-](20\\d\\d|\\d\\d)(?!\\d)";
  const POLA = [ // susunan penting: julat dahulu
    [`${N}\\s*\\)?${S}${HR}${N}`, (m, t) => [ok(th(m[3], t), m[2], m[1]), ok(th(m[6], t), m[5], m[4])]],
    [`(\\d{1,2})[./](\\d{1,2})${S}${HR}${N}`, (m, t) => [ok(th(m[5], t), m[2], m[1]), ok(th(m[5], t), m[4], m[3])]],
    [`\\b(\\d{1,2})${S}${HR}${N}`, (m, t) => [ok(th(m[4], t), m[3], m[1]), ok(th(m[4], t), m[3], m[2])]],
    [`\\b(\\d{1,2})\\s*(?:hb\\.?)?\\s*(${B})${TH}\\s*(?:\\([a-z]+\\))?${S}${HR}(\\d{1,2})\\s*(?:hb\\.?)?\\s*(${B})${TH}`, (m, t) => { const y2 = th(m[6], t), y1 = m[3] ? +m[3] : bln(m[2]) > bln(m[5]) ? y2 - 1 : y2; return [ok(y1, bln(m[2]), m[1]), ok(y2, bln(m[5]), m[4])]; }],
    [`\\b(\\d{1,2})\\s*(?:hb\\.?)?${S}${HR}(\\d{1,2})\\s*(?:hb\\.?)?\\s*(${B})${TH}`, (m, t) => [ok(th(m[4], t), bln(m[3]), m[1]), ok(th(m[4], t), bln(m[3]), m[2])]],
    [`\\b(\\d{1,2})\\s*(?:,|&|dan)\\s*(\\d{1,2})\\s*(?:hb\\.?)?\\s*(${B})${TH}`, (m, t) => [ok(th(m[4], t), bln(m[3]), m[1]), ok(th(m[4], t), bln(m[3]), m[2])]],
    [`(?<!\\d)${N}`, (m, t) => { const d = ok(th(m[3], t), m[2], m[1]); return [d, d]; }],
    [`(?<!\\d)(20\\d\\d)-(\\d\\d)-(\\d\\d)`, (m) => { const d = ok(+m[1], +m[2], +m[3]); return [d, d]; }],
    [`\\b(\\d{1,2})\\s*(?:hb\\.?)?\\s*(${B})${TH}`, (m, t) => { const d = ok(th(m[3], t), bln(m[2]), m[1]); return [d, d]; }],
  ].map(([p, f]) => [new RegExp(p, "i"), f]);
  function tarikh(teks, tahun) {
    const s = rata(teks);
    for (const [re, f] of POLA) { const m = re.exec(s); if (!m) continue; const [a, b] = f(m, tahun); if (a && b && b >= a) return { dari: a, hingga: b, mula: m.index, tamat: m.index + m[0].length, padan: m[0] }; }
    return null;
  }
  const adaTarikh = (t) => !!tarikh(t, 2027);

  const J = "(\\d{1,2})(?:[.:](\\d{2}))?\\s*(pagi|pg|a\\.?m\\.?|tengah\\s*hari|tgh\\.?(?:\\s*hari)?|t\\.?hari|tghari|petang|ptg|p\\.?m\\.?|malam|mlm)?";
  const MASA2 = new RegExp(`(?<![\\d/])${J}\\s*(?:-|–|—|hingga|sehingga|to)\\s*${J}(?![\\d/])`, "i"), MASA1 = new RegExp(`^\\s*(\\d{1,2})[.:](\\d{2})(?![.\\d/])\\s*(pagi|pg|a\\.?m\\.?|tengah\\s*hari|tgh\\.?(?:\\s*hari)?|petang|ptg|p\\.?m\\.?|malam)?`, "i"), MASA0 = /(?<![\d/.])(\d{2})(\d{2})\s*(?:-|–|—|hingga)\s*(\d{2})(\d{2})(?!\d)/;
  const jam = (h, m, tanda) => { h = +h; m = +(m || 0); if (h > 23 || m > 59) return null; const t = (tanda || "").toLowerCase().replace(/[.\s]/g, "");
    if (/^(petang|ptg|pm|malam|mlm)$/.test(t)) { if (h < 12) h += 12; } else if (/^(pagi|pg|am)$/.test(t)) { if (h === 12) h = 0; } else if (/^(t|tgh)/.test(t)) { if (h < 7) h += 12; } else if (h >= 1 && h <= 5) h += 12; // waktu sekolah: 1.00 = 13:00
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
  function masa(teks) {
    const s = rata(teks); let m = MASA0.exec(s);
    if (m && +m[1] < 24 && +m[3] < 24 && +m[2] < 60 && +m[4] < 60) return { mula: `${m[1]}:${m[2]}`, tamat: `${m[3]}:${m[4]}`, i: m.index, j: m.index + m[0].length };
    m = MASA2.exec(s);
    if (m && (m[2] || m[5] || m[3] || m[6])) { const a = jam(m[1], m[2], m[3] || (/(pagi|pg|a\.?m)/i.test(m[6] || "") ? m[6] : "")), b = jam(m[4], m[5], m[6]); if (a && b && b > a) return { mula: a, tamat: b, i: m.index, j: m.index + m[0].length }; }
    m = MASA1.exec(s); if (m) { const a = jam(m[1], m[2], m[3]); if (a) return { mula: a, tamat: "", i: m.index, j: m.index + m[0].length }; }
    return null;
  }

  /* ================= 3. TAKWIM ================= */
  const HARIPENUH = /^\(?(ahad|isnin|selasa|rabu|khamis|jumaat|sabtu)(\s*(-|–|hingga)\s*(ahad|isnin|selasa|rabu|khamis|jumaat|sabtu))?\)?$/i;
  const KEPALA = /^(bil\.?|no\.?|tarikh|masa|hari|minggu|bulan|aktiviti|program|perkara|catatan|tindakan|tempat|pic|penyelaras|guru bertanggungjawab|tanggungjawab|unit|bidang|jumlah( hari)?|sasaran|peserta|acara|cuti|peristiwa|butiran)(\s*[/&]\s*\w+)*$/i;
  const jenis = (t) => (/\bcuti\b|hari raya|tahun ba(?:ha)?ru|deepavali|\bwesak\b|krismas|\bgawai\b|awal muharram|maulidur rasul|hari malaysia|hari kebangsaan|hari pekerja|good friday|hari sarawak/i.test(t) && !/\bmohon\b|sambutan|majlis|jamuan|perayaan|program|gotong/i.test(t) ? "cuti"
    : /\bujian\b|peperiksaan|pentaksiran|\buasa\b|\bupsa\b|\bppt\b|\bpat\b|\bspm\b|\bpercubaan\b/i.test(t) && !/\bsegak\b|psikometrik|pasca|penetapan sasaran|latihan|kem\b|perjumpaan|majlis|ceramah|dialog|mesyuarat|taklimat|bengkel|analisis|post.?mortem|kursus|penyediaan/i.test(t) ? "ujian" : "program");
  // kedudukan lajur berdasarkan baris kepala jadual
  function lajurKepala(r) {
    const isi = r.filter(Boolean); if (isi.length < 2 || isi.filter((c) => KEPALA.test(rata(c))).length < Math.min(2, isi.length)) return null;
    const cari = (re) => r.findIndex((c) => re.test(rata(c || "")));
    return { label: r.map((c) => (/^(sasaran|peserta|tempat|lokasi|tindakan|pic|penyelaras)/i.test(rata(c)) ? rata(c).toLowerCase().replace(/^./, (x) => x.toUpperCase()) : "")), tarikh: cari(/^tarikh/i), nama: cari(/^(aktiviti|program|perkara|acara|cuti|peristiwa|butiran)/i), masa: cari(/^masa/i), bulan: cari(/^bulan/i), catatan: cari(/^(catatan|tindakan|tempat|pic|penyelaras|guru)/i) };
  }
  // Format grid setahun: satu lajur bagi setiap bulan, satu baris bagi setiap hari
  function takwimGrid(baris, tahun) {
    const reB = new RegExp(`^(${B})(?:\\s*(20\\d\\d))?$`, "i"), hari = [];
    let kol = null;
    for (const r0 of baris) {
      const r = Array.from(r0, (c) => c || ""), kb = r.map((c, i) => { const m = reB.exec(rata(c)); return m && { i, b: bln(m[1]), y: +m[2] || tahun }; }).filter(Boolean);
      if (new Set(kb.map((k) => k.b)).size >= 3) { const beza = kb.slice(1).map((k, n) => k.i - kb[n].i).sort((a, b) => a - b), lebar = beza[beza.length >> 1]; kol = kb.map((k, n) => ({ ...k, h: Math.min(kb[n + 1]?.i ?? Infinity, k.i + Math.max(lebar, 2)) })); continue; }
      if (!kol) continue;
      for (const k of kol) { const d = /^(\d{1,2})(?:\.0)?(?=\s|$|\()/.exec(rata(r[k.i])), t = d && ok(k.y, k.b, d[1]); if (!t) continue;
        const teks = [rata(r[k.i]).slice(d[0].length), ...r.slice(k.i + 1, k.h)].filter((c) => c && !/^\*?\s*(ahad?|isn(in)?|sel(asa)?|rab(u)?|kha(mis)?|jum(aat)?|sab(tu)?)\.?$/i.test(rata(c)));
        for (const c of teks) { const g = []; for (const l of c.split("\n").map((x) => rata(x).replace(/ {2,}/g, " ")).filter(Boolean)) {
            if (g.length && (/^(masa|tempat|jam|tarikh|lokasi)\b\s*:?|^[(\[&/+-]|^\d{1,2}[.:]\d{2}|^(dan|bagi|untuk|peringkat|sempena)\b/i.test(l) || (/^[a-z]/.test(l)) || /[-–:,&/(]$|\b(dan|untuk|bagi|sempena)$/i.test(g[g.length - 1]))) g[g.length - 1] += " " + l; else g.push(l); }
          g.forEach((nama) => nama.replace(/[^a-z]/gi, "").length > 2 && hari.push({ t, nama })); } }
    }
    if (!hari.length) return null;
    // hari berturutan dengan perkara yang sama digabung menjadi satu julat (hujung minggu dilangkau)
    const kunci = (n) => n.toLowerCase().replace(/[^a-z0-9]/g, ""), out = [], akhir = new Map();
    hari.sort((a, b) => a.t.localeCompare(b.t)).forEach(({ t, nama }) => { const k = kunci(nama), e = akhir.get(k);
      if (e) { const a = new Date(e.hingga), b = new Date(t), jarak = (b - a) / 864e5; if (jarak === 0) return; if (jarak === 1 || (jarak === 3 && a.getUTCDay() === 5) || (jarak === 2 && [5, 6].includes(a.getUTCDay()))) { e.hingga = t; return; } }
      const x = { nama, dari: t, hingga: t, jenis: jenis(nama) }; akhir.set(k, x); out.push(x); });
    out.tinggal = []; return out;
  }
  function takwim(baris, tahun = 2027) {
    const grid = takwimGrid(baris, tahun); if (grid) return grid;
    const out = [], tinggal = []; let kep = null, bulan = 0;
    for (const r0 of baris) {
      const r = r0.map((c) => c || ""), k = lajurKepala(r); if (k) { kep = k; continue; }
      const isi = r.filter(Boolean);
      const bm = isi.length && isi.length <= 2 && new RegExp(`^(?:bulan\\s*)?(${B})(?:\\s*20\\d\\d)?$`, "i").exec(rata(isi[0])); if (bm) { bulan = bln(bm[1]); if (isi.length === 1) continue; }
      if (kep?.bulan >= 0) { const m = new RegExp(`(${B})`, "i").exec(rata(r[kep.bulan] || "")); if (m) bulan = bln(m[1]); }
      // satu sel boleh mempunyai beberapa baris "tarikh - perkara"
      let it = kep?.tarikh >= 0 && r[kep.tarikh] ? kep.tarikh : r.findIndex((c) => tarikh(c, tahun));
      if (it < 0) { // hari sahaja di bawah tajuk bulan: "12" atau "12 - 14"
        const x = bulan ? r.findIndex((c, i) => /^\d{1,2}(\s*(-|–|hingga)\s*\d{1,2})?(\s*\(?(ahad|isnin|selasa|rabu|khamis|jumaat|sabtu)\)?)?$/i.test(rata(c)) && (kep?.tarikh >= 0 ? i === kep.tarikh : false)) : -1; if (x < 0) { if (kep && isi.length > 1) tinggal.push(isi.map(rata).join(" | ")); continue; } it = x; }
      const namaSel = () => (kep?.nama >= 0 && r[kep.nama] ? r[kep.nama] : r.filter((c, i) => i !== it && c && !/^\d+\.?$/.test(c) && !HARIPENUH.test(rata(c)) && !masaSahaja(c) && !tarikh(c, tahun) && !/^(minggu\s*)?\d+$/i.test(c) && !/^\d+\s*hari$/i.test(rata(c)))[0] || "");
      const tambah = (t, nama) => { nama = rata(nama).replace(/^[\s:;,.\-–•()]+|[\s:;,\-–(]+$/g, ""); if (t && nama.length > 2 && !HARIPENUH.test(nama) && !KEPALA.test(nama)) out.push({ nama, dari: t.dari, hingga: t.hingga, jenis: jenis(nama) }); };
      const garisT = r[it].split("\n").map((g) => tarikh(g, tahun)).filter(Boolean), nm = namaSel(), garisN = nm.split("\n").filter(Boolean);
      let t = tarikh(r[it], tahun);
      if (!t && bulan) { const m = /^(\d{1,2})(?:\s*(?:-|–|hingga)\s*(\d{1,2}))?/.exec(rata(r[it])); if (m) { const a = ok(tahun, bulan, m[1]), b = ok(tahun, bulan, m[2] || m[1]); if (a && b && b >= a) t = { dari: a, hingga: b, mula: 0, tamat: m[0].length }; } }
      if (!t) { tinggal.push(isi.map(rata).join(" | ")); continue; }
      if (nm && garisT.length > 1 && garisT.length === garisN.length) garisT.forEach((g, i) => tambah(g, garisN[i]));
      else if (nm) tambah(t, nm);
      else r[it].split("\n").forEach((g, i, sm) => { const x = tarikh(g, tahun); if (!x) return; const s = rata(g);
        let sisa = (s.slice(0, x.mula) + " " + s.slice(x.tamat)).replace(/\(?\b(ahad|isnin|selasa|rabu|khamis|jumaat|sabtu)\b\)?(\s*(-|–|hingga)\s*\(?\b(ahad|isnin|selasa|rabu|khamis|jumaat|sabtu)\b\)?)?/gi, " ").replace(/\(\s*\)/g, "").replace(/^\s*\d+[.)]\s+/, "");
        if (rata(sisa).length < 3 && sm[i + 1] && !tarikh(sm[i + 1], tahun)) sisa = sm[i + 1]; tambah(x, sisa); });
    }
    const ada = new Set(), hasil = out.filter((e) => { const k = e.nama.toLowerCase() + e.dari + e.hingga; return !ada.has(k) && ada.add(k); }).sort((a, b) => a.dari.localeCompare(b.dari) || a.hingga.localeCompare(b.hingga)); hasil.tinggal = tinggal; return hasil;
  }
  const masaSahaja = (c) => { const s = rata(c), m = masa(s); return !!m && (s.slice(0, m.i) + s.slice(m.j)).replace(/[^a-z0-9]/gi, "").length < 3; };

  /* ================= 4. RANCANGAN ORIENTASI / TRANSISI ================= */
  const NAMA_HARI = /\b(isnin|selasa|rabu|khamis|jumaat|ahad)\b/i;
  const HARIKE = /\bhari\s*(?:ke\s*-?\s*)?(\d{1,2}|pertama|kedua|ketiga|keempat|kelima|keenam|ketujuh|kelapan|kesembilan|kesepuluh)\b/i;
  const ORD = ["", "pertama", "kedua", "ketiga", "keempat", "kelima", "keenam", "ketujuh", "kelapan", "kesembilan", "kesepuluh"];
  const FASA = /fasa\s*(penyesuaian|kesediaan)/i;
  function kepalaHari(t, tahun) { // teks yang memperkenalkan satu hari
    const s = rata(t); if (!s || masa(s)?.tamat) return null;
    const h = HARIKE.exec(s), d = tarikh(s, tahun), n = NAMA_HARI.exec(s);
    if (!h && !d && !n) return null;
    if (d && d.dari !== d.hingga) return null; // julat minggu, bukan satu hari
    let sisa = s; [h?.[0], d?.padan, n?.[0]].filter(Boolean).forEach((x) => (sisa = sisa.replace(x, " ")));
    sisa = sisa.replace(FASA, "").replace(/minggu\s*(ke-?)?\s*\d*/gi, "").replace(/\b(tarikh|hari|bil)\b/gi, "").replace(/[^a-z0-9]/gi, "");
    if (sisa.length > (h ? 30 : 6)) return null;
    return { ke: h ? (+h[1] || ORD.indexOf(h[1].toLowerCase())) : 0, tarikh: d?.dari || "", nama: n?.[1]?.toLowerCase() || "" };
  }
  const buangButir = (s) => kemas(s).replace(/^[\s•▪●○\-–*]+/gm, "").trim();
  function pecah(sel) { // baris pertama = tajuk, selebihnya = huraian
    const g = buangButir(sel).split("\n").filter(Boolean); if (!g.length) return null;
    // tajuk yang terpotong ke baris berikut disambung semula
    while (g.length > 1 && /(^[a-z(&]|^dan\b)/.test(g[1])) g.splice(0, 2, g[0] + " " + g[1]);
    let tajuk = g.shift(); const m = /^(.{4,60}?)\s*[:：]\s*(.{70,})$/.exec(tajuk); if (m) { tajuk = m[1]; g.unshift(m[2]); }
    return { tajuk: tajuk.slice(0, 160), huraian: g.join("\n") };
  }
  function rancangan(baris, tahun = 2027) {
    const hari = [], tinggal = []; let kini = null, lajurHari = null, lajurMasa = null, fasa = "", kep = null, minggu = 0, isnin = "";
    const cariHari = (h) => { let x = hari.find((y) => (h.tarikh && y.tarikh === h.tarikh) || (!h.tarikh && h.ke && y.ke === h.ke && y.minggu === minggu && (!h.nama || !y.nama || y.nama === h.nama)) || (!h.tarikh && !h.ke && h.nama && y.nama === h.nama && y.minggu === minggu));
      if (!x) { x = { ...h, minggu, fasa, aktiviti: [] }; if (!x.tarikh && x.nama && isnin) { const d = new Date(isnin + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + ["isnin", "selasa", "rabu", "khamis", "jumaat"].indexOf(x.nama)); if (x.nama !== "ahad") x.tarikh = d.toISOString().slice(0, 10); } hari.push(x); } return x; };
    const letak = (h, m, isi, catatan) => { const p = pecah(isi); if (p && !KEPALA.test(p.tajuk)) h.aktiviti.push({ mula: m?.mula || "", tamat: m?.tamat || "", tajuk: p.tajuk, huraian: p.huraian, catatan: rata(catatan || "") }); };
    for (const r0 of baris) {
      const r = r0.map((c) => c || ""), isi = r.filter(Boolean), semua = rata(isi.join(" "));
      const f = FASA.exec(semua); if (f && isi.length <= 2) fasa = "Fasa " + f[1][0].toUpperCase() + f[1].slice(1).toLowerCase();
      const mg = /\bminggu\s*(?:ke\s*-?\s*)?(\d{1,2}|pertama|kedua|ketiga|keempat)\b/i.exec(semua);
      if (mg && isi.length <= 2 && !masa(semua)?.tamat) { minggu = +mg[1] || ORD.indexOf(mg[1].toLowerCase()); const j = tarikh(semua, tahun); isnin = ""; if (j && j.dari !== j.hingga) { const d = new Date(j.dari + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); isnin = d.toISOString().slice(0, 10); } if (!HARIKE.test(semua) && !NAMA_HARI.test(semua)) { kini = null; continue; } }
      // a) kepala grid: beberapa hari sebaris
      const kh = r.map((c) => kepalaHari(c, tahun)), bil = kh.filter(Boolean).length;
      if (bil >= 2) { if (lajurHari && kh.every((h, i) => !h || (lajurHari[i] && !h.nama && !h.ke))) kh.forEach((h, i) => { if (h?.tarikh) lajurHari[i].tarikh = h.tarikh; }); // baris kedua kepala: tarikh sahaja
        else lajurHari = kh.map((h) => h && cariHari(h)); lajurMasa = null; kep = null; continue; }
      // b) kepala grid: beberapa masa sebaris
      const km = r.map((c) => (masaSahaja(c) ? masa(c) : null)); if (km.filter((x) => x?.tamat).length >= 2) { lajurMasa = km; lajurHari = null; continue; }
      const k = lajurKepala(r); if (k) { kep = k; if (!lajurHari || k.nama >= 0) lajurHari = null; continue; }
      if (lajurMasa) { const ih = kh.findIndex(Boolean); if (ih >= 0) { const h = cariHari(kh[ih]); r.forEach((c, i) => { if (c && lajurMasa[i]) letak(h, lajurMasa[i], c); }); continue; } if (isi.length > 1) continue; }
      const im = r.findIndex((c) => masa(c));
      if (lajurHari && im >= 0 && isi.length > 1) { const m = masa(r[im]), lain = r.map((c, i) => [c, i]).filter(([c, i]) => c && i !== im);
        if (lain.length === 1) { const h = lajurHari.filter(Boolean); if (h.length) h.forEach((x) => letak(x, m, lain[0][0])); } // sel merentas semua hari, cth REHAT
        else lain.forEach(([c, i]) => lajurHari[i] && letak(lajurHari[i], m, c)); continue; }
      // c) senarai: tajuk hari, kemudian baris masa | aktiviti
      const ih = kh.findIndex(Boolean); if (ih >= 0) { const h = cariHari(kh[ih]); if (h !== kini) { kini = h; lajurHari = null; if (fasa) kini.fasa ||= fasa; } if (isi.length === 1) continue; }
      if (!kini && im >= 0 && masa(r[im]).tamat) kini = cariHari({ ke: 1, tarikh: "", nama: "" });
      if (!kini) { if (isi.length > 1) tinggal.push(semua); continue; }
      const m = im >= 0 ? masa(r[im]) : null, sisaMasa = im >= 0 ? rata(r[im]).slice(masa(r[im]).j).replace(/^[\s:\-–]+/, "") : "";
      const lain = r.filter((c, i) => c && i !== im && i !== ih && !/^\d+\.?$/.test(c));
      const label = (c) => { const n = kep?.label?.[r.indexOf(c)]; return n ? `${n}: ${rata(c)}` : rata(c); };
      if (m && kep?.nama >= 0 && !r[kep.nama] && lain.length) { letak(kini, m, "Aktiviti (tidak dinyatakan)", lain.map(label).join(" · ")); continue; }
      const utama = (kep?.nama >= 0 && kep.nama !== im && kep.nama !== ih && r[kep.nama]) || lain[0] || (sisaMasa.length > 2 ? sisaMasa : "");
      if (!utama) continue;
      const ekor = lain.filter((c) => c !== utama);
      if (!m && isi.length === 1) { const a = kini.aktiviti[kini.aktiviti.length - 1]; if (a && a.mula && /^[•▪●\-–*a-z(]/.test(utama)) a.huraian = kemas(a.huraian + "\n" + buangButir(utama)); else if (/^\d+[.)]|^[•▪●\-–*]/.test(utama)) letak(kini, null, utama.replace(/^\d+[.)]\s*/, "")); continue; }
      if (m || kep || ih >= 0) letak(kini, m, utama, ekor.map(label).join(" · "));
    }
    const penuh = hari.filter((h) => h.aktiviti.length); if (penuh.every((h) => h.tarikh)) penuh.sort((a, b) => a.tarikh.localeCompare(b.tarikh));
    const hasil = penuh.map((h, i) => { const a = h.aktiviti; a.forEach((x, j) => { if (x.mula && !x.tamat && a[j + 1]?.mula > x.mula) x.tamat = a[j + 1].mula; });
      return { hari_ke: h.minggu || penuh.some((y, j) => j !== i && y.ke === h.ke) ? i + 1 : h.ke || i + 1, tarikh: h.tarikh, fasa: h.fasa, aktiviti: a }; }); hasil.tinggal = tinggal; return hasil;
  }

  // Teka jenis dokumen: takwim atau rancangan harian
  function teka(baris, tahun) { const r = rancangan(baris, tahun), t = takwim(baris, tahun), akt = r.reduce((n, h) => n + h.aktiviti.filter((a) => a.mula).length, 0);
    return akt >= 3 && akt >= t.length ? "rancangan" : t.length ? "takwim" : "rancangan"; }

  return { fail, dariTeks, takwim, rancangan, teka, tarikh, masa };
})();
