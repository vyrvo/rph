// Vyrvo RPH — laporan Rekod penghantaran RPH (PDF A4 landskap).
// Logik minggu & tarikh hantar disalin daripada app.js dan rekod-hantar.js supaya laporan sama dengan paparan di Semakan RPH.
// pdf-lib dihantar masuk (lib) supaya fail ini boleh diuji di luar Deno.

type Rec = Record<string, any>;
export type Data = {
  tahun: number; sekolah: Rec; sesi: Rec; cuti: Rec[]; guru: Rec[]; peta: Rec[]; rph: Rec[]; kini?: Date;
};

const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const SEHARI = 864e5;
const tarikhUTC = (d: string) => new Date(d.slice(0, 10) + "T00:00:00Z");
const isoUTC = (x: Date) => x.toISOString().slice(0, 10);
const tambahHari = (d: string, n: number) => isoUTC(new Date(tarikhUTC(d).getTime() + n * SEHARI));
const purataTeks = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const masaMYT = (dt: Date) => new Date(dt.getTime() + 8 * 36e5); // baca dengan getUTC*
const fmtJam = (masa: string) => {
  const [h, m] = masa.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "pagi" : h < 14 ? "tengah hari" : h < 19 ? "petang" : "malam"}`;
};
const fmtTarikhMasa = (dt: Date) => {
  const x = masaMYT(dt);
  const hh = String(x.getUTCHours()).padStart(2, "0"), mm = String(x.getUTCMinutes()).padStart(2, "0");
  return `${HARI[x.getUTCDay()]}, ${x.getUTCDate()} ${BULAN[x.getUTCMonth()]} ${x.getUTCFullYear()}, ${fmtJam(`${hh}:${mm}`)}`;
};

export function kira(d: Data) {
  const kini = d.kini ?? new Date();
  const kump = d.sekolah.kumpulan === "A" ? "A" : "B";
  const mulaKe = kump === "A" ? 0 : 1;
  const hariSekolah = kump === "A" ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5];
  const awalMinggu = (t: string) => { const x = tarikhUTC(t); return tambahHari(t, -((x.getUTCDay() - mulaKe + 7) % 7)); };
  const mula = awalMinggu(d.sesi.mula);
  const mingguKe = (t: string) => Math.floor((tarikhUTC(awalMinggu(t)).getTime() - tarikhUTC(mula).getTime()) / (7 * SEHARI)) + 1;
  const tarikhMinggu = (m: number) => tambahHari(mula, (m - 1) * 7);
  const negeri = d.sekolah.negeri;
  const cutiPada = (t: string) => d.cuti.find((c) => t >= c.dari && t <= c.hingga && (!c.kumpulan || c.kumpulan === kump) && (!c.negeri || c.negeri === negeri));
  const jm = mingguKe(kump === "A" ? d.sesi.tamat_a : d.sesi.tamat_b);
  const hariIni = isoUTC(masaMYT(kini));
  const mNow = hariIni < d.sesi.mula ? 1 : Math.min(Math.max(mingguKe(hariIni), 1), 52);

  const t0 = d.sekolah.tetapan_hantar || {};
  const t = {
    hari: Number.isInteger(t0.hari) && t0.hari >= 0 && t0.hari <= 6 ? t0.hari : hariSekolah[0],
    masa: /^\d{2}:\d{2}$/.test(t0.masa || "") ? t0.masa : "08:00",
    minggu: t0.minggu === "sebelum" ? "sebelum" : "sama",
    ubah: t0.ubah && typeof t0.ubah === "object" ? t0.ubah : {},
  };
  const tarikhHantar = (m: number) => {
    const manual = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t.ubah[m] || "") ? t.ubah[m] : null;
    let auto = tambahHari(tarikhMinggu(m), (t.hari - mulaKe + 7) % 7);
    if (t.minggu === "sebelum") auto = tambahHari(auto, -7);
    const nilai = manual || `${auto}T${t.masa}`;
    return { nilai, manual: !!manual, cuti: cutiPada(nilai.slice(0, 10)) || null, masa: new Date(nilai + ":00+08:00") };
  };

  // Minggu yang dilaporkan: minggu 1 hingga minggu semasa
  const akhir = Math.max(1, Math.min(jm, mNow));
  const minggu = Array.from({ length: akhir }, (_, i) => ({ m: i + 1, ...tarikhHantar(i + 1) }));

  const ikut = new Map<string, Map<number, Rec[]>>();
  for (const x of d.rph) {
    if (x.status === "draf" || x.tarikh < d.sesi.mula) continue;
    const m = mingguKe(x.tarikh); if (m < 1 || m > jm) continue;
    const u = ikut.get(x.user_id) ?? ikut.set(x.user_id, new Map()).get(x.user_id)!;
    (u.get(m) ?? u.set(m, []).get(m)!).push(x);
  }
  const baris = (g: Rec) => {
    const jum = { tepat: 0, lewat: 0, tiada: 0 };
    const sel = minggu.map((h) => {
      const list = ikut.get(g.id)?.get(h.m) ?? [];
      if (list.length) {
        const masa = list.map((x) => (x.dihantar_pada ? new Date(x.dihantar_pada).getTime() : 0)).filter(Boolean);
        const lewat = masa.length > 0 && Math.max(...masa) > h.masa.getTime();
        const g5 = list.filter((x) => x.gred);
        const pur = g5.length ? Math.round((g5.reduce((s, x) => s + x.gred, 0) / g5.length) * 10) / 10 : 0;
        jum[lewat ? "lewat" : "tepat"]++;
        return { jenis: lewat ? "lewat" : "tepat", bintang: g5.length ? purataTeks(pur) : "" };
      }
      if (kini.getTime() > h.masa.getTime()) { jum.tiada++; return { jenis: "tiada", bintang: "" }; }
      return { jenis: "", bintang: "" };
    });
    return { nama: g.nama || "-", jum, sel };
  };

  // Susun ikut penyemak (sama seperti skrin)
  const ikutNama = (a: Rec, b: Rec) => (a.nama || "").localeCompare(b.nama || "", "ms");
  const peti = new Map(d.guru.map((g) => [g.id, g]));
  const ahli = new Map<string, Rec[]>();
  d.peta.forEach((x) => { const g = peti.get(x.guru_id); if (g) (ahli.get(x.penyemak_id) ?? ahli.set(x.penyemak_id, []).get(x.penyemak_id)!).push(g); });
  const adaPy = new Set(d.peta.filter((x) => peti.has(x.guru_id)).map((x) => x.guru_id));
  const bukanGuru = (g: Rec) => ["penyemak", "admin_sekolah"].includes(g.peranan);
  const tanpa = d.guru.filter((g) => !adaPy.has(g.id));
  const kumpulan = [
    ...[...ahli.entries()].map(([id, s]) => ({ label: `Penyemak: ${peti.get(id)?.nama || "Penyemak lain"}`, nama: peti.get(id)?.nama || "~", s }))
      .sort((a, b) => a.nama.localeCompare(b.nama, "ms")),
    { label: "Belum ada penyemak (disemak oleh admin sistem)", nama: "", s: tanpa.filter((g) => !bukanGuru(g)) },
    { label: "Pentadbir", nama: "", s: tanpa.filter(bukanGuru) },
  ].filter((k) => k.s.length).map((k) => ({ label: `${k.label} · ${k.s.length} guru`, baris: [...k.s].sort(ikutNama).map(baris) }));

  return {
    tahun: d.tahun, sekolah: d.sekolah.nama || "Sekolah", minggu, kumpulan, mNow: akhir, kini,
    tetapan: `${HARI[t.hari]}, ${fmtJam(t.masa)} (${t.minggu === "sebelum" ? "minggu sebelum PdP" : "minggu yang sama"})`,
  };
}

// Huruf yang boleh dicetak oleh fon standard PDF (WinAnsi)
const bersih = (s: string) => String(s ?? "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-")
  .replace(/[^\x20-\x7E\xA0-\xFF·]/g, "");

export async function binaPdf(lib: any, r: ReturnType<typeof kira>): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = lib;
  const doc = await PDFDocument.create();
  doc.setTitle(`Rekod penghantaran RPH ${r.tahun} - ${bersih(r.sekolah)}`);
  doc.setProducer("Vyrvo RPH");
  const f = await doc.embedFont(StandardFonts.Helvetica), fb = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 841.89, H = 595.28, M = 28;
  const WARNA = {
    teks: rgb(0.18, 0.21, 0.34), kelabu: rgb(0.48, 0.5, 0.62), garis: rgb(0.88, 0.87, 0.95), ungu: rgb(0.486, 0.424, 0.902),
    hijau: rgb(0.122, 0.663, 0.443), merah: rgb(0.851, 0.325, 0.31), amber: rgb(0.86, 0.55, 0.05), kump: rgb(0.95, 0.94, 0.99),
    kini: rgb(0.965, 0.955, 1), tiada: rgb(0.72, 0.73, 0.82), putih: rgb(1, 1, 1),
  };
  const tulis = (p: any, s: string, x: number, y: number, o: { saiz?: number; tebal?: boolean; warna?: any; maks?: number; tengah?: boolean } = {}) => {
    const fon = o.tebal ? fb : f, saiz = o.saiz ?? 8;
    let teks = bersih(s);
    if (o.maks) while (teks.length > 1 && fon.widthOfTextAtSize(teks, saiz) > o.maks) teks = teks.slice(0, -2) + ".";
    const lebar = fon.widthOfTextAtSize(teks, saiz);
    p.drawText(teks, { x: o.tengah ? x - lebar / 2 : x, y, size: saiz, font: fon, color: o.warna ?? WARNA.teks });
  };
  const tick = (p: any, cx: number, cy: number, warna: any) => {
    p.drawCircle({ x: cx, y: cy, size: 5, color: warna });
    p.drawLine({ start: { x: cx - 2.4, y: cy + 0.1 }, end: { x: cx - 0.6, y: cy - 1.8 }, thickness: 1.2, color: WARNA.putih });
    p.drawLine({ start: { x: cx - 0.6, y: cy - 1.8 }, end: { x: cx + 2.6, y: cy + 2 }, thickness: 1.2, color: WARNA.putih });
  };

  const SEKALI = 20; // minggu setiap halaman
  const bahagian: (typeof r.minggu)[] = [];
  for (let i = 0; i < r.minggu.length; i += SEKALI) bahagian.push(r.minggu.slice(i, i + SEKALI));
  const NAMA = 170, JUM = 26, TINGGI = 19, KEPALA = 26, KUMP = 15;
  const halaman: any[] = [];

  for (const wk of bahagian) {
    const lebarM = Math.min(34, (W - 2 * M - NAMA - 3 * JUM) / wk.length);
    const lebarJadual = NAMA + 3 * JUM + lebarM * wk.length;
    let p: any, y = 0;
    const halamanBaru = () => {
      p = doc.addPage([W, H]); halaman.push(p);
      y = H - M;
      tulis(p, `Rekod Penghantaran RPH ${r.tahun}`, M, y - 14, { saiz: 15, tebal: true });
      tulis(p, r.sekolah, M, y - 29, { saiz: 10, warna: WARNA.kelabu });
      const kanan = `Dijana: ${fmtTarikhMasa(r.kini)}`;
      tulis(p, kanan, W - M - f.widthOfTextAtSize(bersih(kanan), 8), y - 12, { warna: WARNA.kelabu });
      const julat = `Minggu ${wk[0].m}-${wk[wk.length - 1].m}`;
      tulis(p, julat, W - M - fb.widthOfTextAtSize(julat, 9), y - 27, { saiz: 9, tebal: true, warna: WARNA.ungu });
      y -= 44;
      tulis(p, `Tarikh hantar: ${r.tetapan}. Tarikh di bawah setiap minggu ialah tarikh hantar minggu itu.`, M, y, { warna: WARNA.kelabu });
      // petunjuk
      let x = M; y -= 14;
      tick(p, x + 5, y + 3, WARNA.hijau); tulis(p, "Hantar sebelum tarikh hantar", x + 13, y, { saiz: 7.5 }); x += 138;
      tick(p, x + 5, y + 3, WARNA.merah); tulis(p, "Hantar selepas tarikh hantar", x + 13, y, { saiz: 7.5 }); x += 138;
      tulis(p, "4.5", x, y, { saiz: 7.5, tebal: true, warna: WARNA.amber }); tulis(p, "Purata bintang (gred) minggu itu", x + 14, y, { saiz: 7.5 }); x += 150;
      tulis(p, "-", x + 2, y, { saiz: 9, tebal: true, warna: WARNA.tiada }); tulis(p, "Tiada RPH dihantar", x + 10, y, { saiz: 7.5 }); x += 100;
      tulis(p, "!", x + 2, y, { saiz: 8, tebal: true, warna: WARNA.amber }); tulis(p, "Tarikh hantar jatuh pada cuti", x + 8, y, { saiz: 7.5 });
      y -= 10;
      // kepala jadual
      const atas = y;
      p.drawRectangle({ x: M, y: atas - KEPALA, width: lebarJadual, height: KEPALA, color: WARNA.kump });
      tulis(p, "Guru", M + 6, atas - 16, { tebal: true });
      ["Tepat", "Lewat", "Tiada"].forEach((s, i) => tulis(p, s, M + NAMA + JUM * i + JUM / 2, atas - 16, { saiz: 6.5, tebal: true, tengah: true, warna: [WARNA.hijau, WARNA.merah, WARNA.kelabu][i] }));
      wk.forEach((h, i) => {
        const cx = M + NAMA + 3 * JUM + lebarM * i + lebarM / 2;
        if (h.m === r.mNow) p.drawRectangle({ x: cx - lebarM / 2, y: atas - KEPALA, width: lebarM, height: KEPALA, color: rgb(0.91, 0.89, 1) });
        tulis(p, `M${h.m}${h.cuti && !h.manual ? "!" : ""}`, cx, atas - 11, { saiz: 7, tebal: true, tengah: true, warna: h.cuti && !h.manual ? WARNA.amber : WARNA.teks });
        const x2 = masaMYT(h.masa);
        tulis(p, `${x2.getUTCDate()}/${x2.getUTCMonth() + 1}`, cx, atas - 21, { saiz: 6, tengah: true, warna: WARNA.kelabu });
      });
      y = atas - KEPALA;
    };
    const garisBawah = () => p.drawLine({ start: { x: M, y }, end: { x: M + lebarJadual, y }, thickness: 0.5, color: WARNA.garis });
    const lajurGaris = (dari: number, ke: number) => {
      const xs = [M, M + NAMA, ...[1, 2, 3].map((i) => M + NAMA + JUM * i), ...wk.map((_, i) => M + NAMA + 3 * JUM + lebarM * (i + 1))];
      xs.forEach((x) => p.drawLine({ start: { x, y: dari }, end: { x, y: ke }, thickness: 0.5, color: WARNA.garis }));
    };
    halamanBaru();
    let mulaLajur = y;
    const ruang = (perlu: number) => {
      if (y - perlu >= M + 18) return;
      lajurGaris(mulaLajur, y); halamanBaru(); mulaLajur = y;
    };
    if (!r.kumpulan.length) { y -= 20; tulis(p, "Tiada guru.", M + 6, y + 6, { warna: WARNA.kelabu }); }
    for (const k of r.kumpulan) {
      ruang(KUMP + TINGGI);
      p.drawRectangle({ x: M, y: y - KUMP, width: lebarJadual, height: KUMP, color: WARNA.kump });
      tulis(p, k.label, M + 6, y - 10.5, { saiz: 7.5, tebal: true, maks: lebarJadual - 12 });
      y -= KUMP; garisBawah();
      for (const b of k.baris) {
        ruang(TINGGI);
        const atas = y;
        wk.forEach((h, i) => { if (h.m === r.mNow) p.drawRectangle({ x: M + NAMA + 3 * JUM + lebarM * i, y: atas - TINGGI, width: lebarM, height: TINGGI, color: WARNA.kini }); });
        tulis(p, b.nama, M + 6, atas - 12.5, { saiz: 7.5, maks: NAMA - 10 });
        [b.jum.tepat, b.jum.lewat, b.jum.tiada].forEach((n, i) => tulis(p, String(n), M + NAMA + JUM * i + JUM / 2, atas - 12.5, { saiz: 8, tebal: i < 2, tengah: true, warna: [WARNA.hijau, WARNA.merah, WARNA.tiada][i] }));
        wk.forEach((h, i) => {
          const s = b.sel[h.m - 1], cx = M + NAMA + 3 * JUM + lebarM * i + lebarM / 2;
          if (s.jenis === "tepat" || s.jenis === "lewat") {
            tick(p, cx, atas - (s.bintang ? 7 : 9.5), s.jenis === "tepat" ? WARNA.hijau : WARNA.merah);
            if (s.bintang) tulis(p, s.bintang, cx, atas - 17, { saiz: 5.5, tebal: true, tengah: true, warna: WARNA.amber });
          } else if (s.jenis === "tiada") tulis(p, "-", cx, atas - 12.5, { saiz: 9, tebal: true, tengah: true, warna: WARNA.tiada });
        });
        y -= TINGGI; garisBawah();
      }
    }
    lajurGaris(mulaLajur, y);
  }
  halaman.forEach((p, i) => {
    const s = `Vyrvo RPH · Halaman ${i + 1}/${halaman.length}`;
    p.drawText(bersih(s), { x: W - M - f.widthOfTextAtSize(bersih(s), 7), y: M - 10, size: 7, font: f, color: WARNA.kelabu });
  });
  return await doc.save();
}
