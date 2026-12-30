/* Vyrvo RPH — sokongan untuk notifikasi & pintasan MejaGuru
 * (Notifikasi push dan butang loceng berada dalam MejaGuru, mejaguru.vyrvo.my.)
 * 1) Simpan senarai tarikh hantar RPH 10 minggu ke depan (window.tarikhHantarRph: takwim KPM + ubahan admin) ke
 *    sekolah.tarikh_hantar_cache melalui RPC simpan_tarikh_hantar, supaya MejaGuru boleh memberi peringatan pukul 7 pagi.
 *    Dikemas kini apabila guru sekolah membuka aplikasi (paling kerap sekali sejam bagi setiap peranti, atau bila senarai berubah).
 * 2) Laluan #kelas-kini?kelas=1A&mula=07:30[&t=YYYY-MM-DD]: dibuka dari pintasan / notifikasi MejaGuru.
 *    Mencari RPH kelas itu pada tarikh tersebut dan membukanya, atau membuka borang RPH baharu daripada jadual.
 * Dimuatkan selepas rekod-hantar.js.
 */
"use strict";
(() => {
  const KUNCI = "vyrvo-tarikh-hantar-simpan";
  const sedia = () => S.user && S.profil && S.sesi && Array.isArray(S.jadual);

  function senaraiHantar() {
    if (!S.profil?.sekolah_id || !S.sesi || typeof window.tarikhHantarRph !== "function") return null;
    const hariIni = iso(new Date()), jm = jumlahMinggu(), kini = mingguSemasa(), out = [];
    for (let m = Math.max(1, kini - 1); m <= Math.min(jm, kini + 10); m++) {
      const h = window.tarikhHantarRph(m);
      if (h?.nilai && h.nilai.slice(0, 10) >= hariIni) out.push({ minggu: m, nilai: h.nilai });
    }
    return out;
  }
  async function simpanTarikh() {
    const s = senaraiHantar(); if (!s) return;
    const jejak = JSON.stringify(s);
    let lama = {}; try { lama = JSON.parse(localStorage.getItem(KUNCI) || "{}"); } catch { /* abaikan */ }
    if (lama.jejak === jejak && Date.now() - (lama.masa || 0) < 36e5) return;
    const { error } = await sb.rpc("simpan_tarikh_hantar", { p_senarai: s });
    if (!error) try { localStorage.setItem(KUNCI, JSON.stringify({ jejak, masa: Date.now() })); } catch { /* storan disekat */ }
  }

  const minitDari = (t) => { const [h, m] = String(t || "0:0").slice(0, 5).split(":").map(Number); return h * 60 + (m || 0); };
  async function bukaKelasKini() {
    if (!/^#kelas-kini\b/.test(location.hash)) return;
    if (!sedia()) return setTimeout(bukaKelasKini, 400);
    const p = new URLSearchParams(location.hash.split("?")[1] || "");
    const tarikh = /^\d{4}-\d{2}-\d{2}$/.test(p.get("t") || "") ? p.get("t") : iso(new Date());
    const kelas = (p.get("kelas") || "").trim().toLowerCase(), mula = (p.get("mula") || "").slice(0, 5);
    const hari = new Date(tarikh + "T00:00:00").getDay();
    const calon = S.jadual.filter((j) => j.hari === hari && (!kelas || String(j.kelas || "").trim().toLowerCase() === kelas));
    const j = calon.sort((a, b) => Math.abs(minitDari(a.masa_mula) - minitDari(mula)) - Math.abs(minitDari(b.masa_mula) - minitDari(mula)))[0];
    let tujuan = "#utama";
    if (j) {
      const { data } = await sb.from("rph").select("id,masa_mula").eq("user_id", S.user.id).eq("tarikh", tarikh).eq("kelas", j.kelas);
      const r = (data || []).find((x) => masa(x.masa_mula) === masa(j.masa_mula)) || (data || [])[0];
      tujuan = r ? `#rph?id=${r.id}` : `#rph?jadual=${j.id}&t=${tarikh}`;
    } else if (typeof toast === "function") toast(`Tiada kelas ${p.get("kelas") || ""} dalam jadual RPH anda pada hari itu`, true);
    location.replace(location.pathname + location.search + tujuan);
  }
  window.addEventListener("hashchange", bukaKelasKini);
  bukaKelasKini();

  // Semak setiap 5 minit (perbandingan tempatan; RPC hanya bila senarai berubah atau sejam berlalu), cth. selepas admin mengubah tarikh hantar
  const cuba_ = () => { if (sedia()) simpanTarikh().catch((e) => console.warn("Simpan tarikh hantar gagal", e)); };
  const tunggu = setInterval(() => { if (!sedia()) return; clearInterval(tunggu); cuba_(); setInterval(cuba_, 5 * 6e4); }, 1500);
})();
