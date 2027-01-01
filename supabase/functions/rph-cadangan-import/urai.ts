// Vyrvo RPH — urai fail Word RPH cadangan (format "RPH 2027 <SUBJEK> Tahun N Kump B.docx", Cikgu2Cikgu)
// Setiap RPH bermula dengan jadual berlogo; medan dibaca ikut kedudukan (label boleh BM, Jawi atau Arab).
// Tiada kebergantungan: zip dibaca sendiri, inflate guna DecompressionStream (Deno & Node 18+).

export type Cadangan = {
  minggu: number; urutan: number; tema: string | null; tajuk: string | null; sk_teks: string | null; sp_teks: string | null;
  objektif: string | null; kriteria_kejayaan: string | null; set_induksi: string | null; penutup: string | null;
  aktiviti: { langkah: string; isi: string; catatan: string }[];
  bbm: string[]; emk: string[]; kbat: string[]; pak21: string[]; nilai: string[]; pentaksiran: string[]; tp_sasaran: number[];
  lain: Record<string, string>;
};

async function inflate(b: Uint8Array): Promise<Uint8Array> {
  const s = new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

export async function bacaZip(buf: Uint8Array, nama: string): Promise<string> {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let e = buf.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("Bukan fail zip/docx");
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("Direktori zip rosak");
    const kaedah = dv.getUint16(p + 10, true), saizM = dv.getUint32(p + 20, true);
    const ln = dv.getUint16(p + 28, true), lx = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const f = td.decode(buf.subarray(p + 46, p + 46 + ln));
    if (f === nama) {
      const mula = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      const data = buf.subarray(mula, mula + saizM);
      return td.decode(kaedah === 0 ? data : await inflate(data));
    }
    p += 46 + ln + lx + lc;
  }
  throw new Error(`${nama} tiada dalam docx`);
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const nyah = (s: string) => s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (m, k) =>
  k[0] === "#" ? String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : +k.slice(1)) : ENT[k] ?? m);
function teksSel(xml: string): string {
  const ps = xml.match(/<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g) || [];
  return ps.map((p) => {
    let t = "";
    for (const m of p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:br\/>|<w:tab\/>/g)) t += m[1] !== undefined ? nyah(m[1]) : m[0] === "<w:br/>" ? "\n" : "\t";
    return t.trim();
  }).join("\n").trim();
}

const senarai = (s: string) => s.split(/[,،;\n]/).map((x) => x.trim()).filter(Boolean);
const kosong = (s: string) => (s && s.trim() ? s.trim() : null);

export function uraiXml(xml: string): Cadangan[] {
  const badan = xml.slice(xml.indexOf("<w:body>"));
  const jadual = badan.match(/<w:tbl>[\s\S]*?<\/w:tbl>/g) || [];
  const rph: [string, string][][] = [];
  let cur: [string, string][] | null = null;
  for (const t of jadual) {
    if (t.includes("<w:drawing>")) { cur = []; rph.push(cur); continue; }
    if (!cur) continue;
    for (const tr of t.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) || []) {
      const c = (tr.match(/<w:tc[ >][\s\S]*?<\/w:tc>/g) || []).map(teksSel);
      for (let i = 0; i + 1 < c.length; i += 2) cur.push([c[i].replace(/\n/g, " "), c[i + 1]]);
    }
  }
  const keluar: Cadangan[] = [], kiraM: Record<number, number> = {};
  for (const x of rph) {
    let p = x.map((y) => y[1]), k = x.map((y) => y[0]);
    const lain: Record<string, string> = {};
    if (p.length >= 37) { // minggu pendidikan sivik: 3 medan tambahan
      lain.sivik_minggu = p[9]; lain.sivik_nilai_teras = p[14]; lain.sivik_tajuk = p[15];
      p = p.filter((_, i) => ![9, 14, 15].includes(i)); k = k.filter((_, i) => ![9, 14, 15].includes(i));
    }
    if (p.length < 31) continue;
    const m = +(/M?(\d+)/.exec(p[2])?.[1] || 0); if (!m) continue;
    const urutan = (kiraM[m] = (kiraM[m] || 0) + 1);
    // Aktiviti: baris pertama set induksi, "X n:" langkah, baris terakhir tanpa nombor = penutup
    const baris = p[15].split("\n").map((s) => s.trim()).filter(Boolean);
    let set_induksi: string | null = null, penutup: string | null = null;
    const aktiviti: Cadangan["aktiviti"] = [];
    baris.forEach((b, i) => {
      const lk = /^([^:：]{1,30}?\s*\d+)\s*[:：]\s*([\s\S]*)$/.exec(b);
      const bl = /^([^:：]{1,25})[:：]\s*([\s\S]*)$/.exec(b);
      if (lk) aktiviti.push({ langkah: lk[1].trim(), isi: lk[2].trim(), catatan: "" });
      else if (i === 0 && !aktiviti.length) set_induksi = bl ? bl[2].trim() : b;
      else if (i === baris.length - 1) penutup = bl ? bl[2].trim() : b;
      else if (aktiviti.length) aktiviti[aktiviti.length - 1].isi += "\n" + b;
      else set_induksi = (set_induksi ? set_induksi + "\n" : "") + b;
    });
    if (kosong(p[28]) && aktiviti.length) aktiviti[aktiviti.length - 1].catatan = "KBAT: " + p[28].trim().replace(/\n/g, " ");
    if (kosong(p[16])) aktiviti.push({ langkah: k[16] ? k[16].charAt(0) + k[16].slice(1).toLowerCase() : "Pembelajaran terbeza", isi: p[16].trim(), catatan: "" });
    const tp = [...p[21].matchAll(/TP\s*([1-6])/g)].map((y) => +y[1]);
    const penilaian = p[26].split("\n").map((s) => s.trim()).filter(Boolean);
    Object.assign(lain, {
      strategi: p[17], kaedah: p[18], tahap_penguasaan: p[21], kemahiran_berfikir: p[24], kecerdasan: p[25],
      penilaian: p[26], pbd: p[27], soalan_kbat: p[28], catatan: p[29], rujukan: p[30],
    });
    for (const k of Object.keys(lain)) if (!lain[k]?.trim()) delete lain[k];
    keluar.push({
      minggu: m, urutan, tema: kosong(p[9]), tajuk: kosong(p[10]), sk_teks: kosong(p[11]), sp_teks: kosong(p[12]),
      objektif: kosong(p[13]), kriteria_kejayaan: kosong(p[14]), set_induksi, penutup, aktiviti,
      bbm: senarai(p[19]), emk: senarai(p[22]), kbat: senarai(p[24]),
      pak21: senarai(p[20]).map((s) => s.replace(/^PAK21\s*[-–:]\s*/i, "")), nilai: senarai(p[23]),
      pentaksiran: penilaian.length > 1 ? [penilaian[penilaian.length - 1]] : [], tp_sasaran: [...new Set(tp)],
      lain,
    });
  }
  return keluar;
}

export async function uraiDocx(buf: Uint8Array): Promise<Cadangan[]> {
  return uraiXml(await bacaZip(buf, "word/document.xml"));
}
