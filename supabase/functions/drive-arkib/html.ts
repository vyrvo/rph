// Susun atur RPH untuk PDF (diimport sebagai Google Doc, kemudian dieksport ke PDF)
// deno-lint-ignore no-explicit-any
type Rph = Record<string, any>;
type Sekolah = { nama?: string; nama_gb?: string; logo_url?: string };

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const nl = (s: unknown) => esc(s).replace(/\n/g, "<br>");
const masa = (t: unknown) => (t ? String(t).slice(0, 5) : "");
const senarai = (a: unknown) => (Array.isArray(a) && a.length ? esc(a.join(", ")) : "-");
export const tarikhBM = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const tarikhPendek = (t: string) => new Date(t).toLocaleDateString("ms-MY", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Asia/Kuala_Lumpur" });

const TH = 'style="background:#eef0f7;text-align:left;vertical-align:top;width:22%;font-size:9.5pt"';
const TD = 'style="vertical-align:top;font-size:10pt"';

function halaman(r: Rph, sek: Sekolah) {
  const baris = (k: string, v: string) => `<tr><th ${TH}>${k}</th><td ${TD} colspan="3">${v}</td></tr>`;
  const dua = (k1: string, v1: string, k2: string, v2: string) =>
    `<tr><th ${TH}>${k1}</th><td ${TD}>${v1}</td><th ${TH}>${k2}</th><td ${TD}>${v2}</td></tr>`;
  const refleksi = r.tidak_dilaksanakan
    ? `<b>PdP tidak dilaksanakan:</b> ${esc(r.sebab_tidak)}`
    : `${r.murid_capai != null ? `${r.murid_capai}/${r.bilangan_murid ?? (r.murid_capai + (r.murid_tidak_capai || 0))} murid mencapai objektif. ` : ""}${nl(r.refleksi)}` +
      (r.tindakan_susulan ? `<br><b>Tindakan susulan:</b> ${nl(r.tindakan_susulan)}` : "");
  return `<table style="width:100%;border:0"><tr>
  ${sek.logo_url ? `<td style="width:70px;border:0"><img src="${esc(sek.logo_url)}" width="60" height="60"></td>` : ""}
  <td style="border:0"><p style="font-size:13pt;margin:0"><b>RANCANGAN PENGAJARAN HARIAN (RPH)</b></p><p style="margin:0">${esc(sek.nama)}</p></td>
</tr></table>
<table border="1" cellpadding="5" cellspacing="0" style="border-collapse:collapse;width:100%;border-color:#999">
${dua("Tarikh / Hari", tarikhBM(r.tarikh), "Minggu", esc(r.minggu ?? "-"))}
${dua("Masa", `${masa(r.masa_mula)} – ${masa(r.masa_tamat)}`, "Kelas", esc(r.kelas))}
${dua("Mata pelajaran", esc(r.subjek_nama), "Murid", esc(r.bilangan_murid ?? "-"))}
${baris("Tema / Unit", esc(r.tema || "-"))}
${baris("Tajuk", esc(r.tajuk || "-"))}
${baris("Standard Kandungan", nl(r.sk_teks || "-"))}
${baris("Standard Pembelajaran", nl(r.sp_teks || "-"))}
${baris("Objektif", nl(r.objektif || "-"))}
${baris("Kriteria Kejayaan", nl(r.kriteria_kejayaan || "-"))}
${baris("Set Induksi", nl(r.set_induksi || "-"))}
${(Array.isArray(r.aktiviti) ? r.aktiviti : []).map((a: Rph) => baris(esc(a.langkah), nl(a.isi) + (a.catatan ? `<br><i>${esc(a.catatan)}</i>` : ""))).join("\n")}
${baris("Penutup", nl(r.penutup || "-"))}
${baris("BBM", senarai(r.bbm))}
${dua("EMK", senarai(r.emk), "Nilai", senarai(r.nilai))}
${dua("KBAT / i-Think", senarai(r.kbat), "PAK21", senarai(r.pak21))}
${dua("Pentaksiran", senarai(r.pentaksiran), "TP", Array.isArray(r.tp_sasaran) && r.tp_sasaran.length ? r.tp_sasaran.map((t: number) => "TP" + t).join(", ") : "-")}
${baris("Refleksi", refleksi)}
${r.ulasan_penyemak ? baris("Ulasan penyemak", nl(r.ulasan_penyemak)) : ""}
</table>
<p></p>
<table style="width:100%;border:0"><tr>
  <td style="width:50%;border:0;vertical-align:top">Disediakan oleh:<br><br>……………………………<br>${esc(r.guru_nama)}<br>${esc(r.guru_jawatan || "")}</td>
  <td style="width:50%;border:0;vertical-align:top">Disemak oleh:<br><b>✔ DISAHKAN ${r.disemak_pada ? tarikhPendek(r.disemak_pada) : ""}</b><br>……………………………<br>${esc(r.penyemak_nama || sek.nama_gb || "Guru Besar / Pengetua / PK")}</td>
</tr></table>
<p style="font-size:8pt;color:#888">Dijana oleh Vyrvo RPH</p>`;
}

/** Dokumen HTML untuk satu RPH (satu halaman). Google Docs tidak mengikut pemisah halaman HTML,
 *  jadi setiap RPH ditukar ke PDF berasingan dan digabungkan (lihat gabungPdf). */
export function htmlRph(r: Rph, sek: Sekolah) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>RPH</title></head>
<body style="font-family:Arial,sans-serif;font-size:10pt">
${halaman(r, sek)}
</body></html>`;
}
