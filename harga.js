/* Vyrvo RPH — harga semasa: individu RM39/tahun, lesen sekolah RM5/guru/tahun (min. 10 guru).
 * Mengemas kini teks harga dalam fungsi app.js tanpa menyunting app.js. Mesti dimuat terus selepas app.js. */
(() => {
  const ganti = (src) => src.replace(/RM25\b/g, "RM39").replace(/\* 20\}/g, "* 5}").replace(/RM20\/guru/g, "RM5/guru");
  const g = (0, eval);
  for (const nama of ["binaNav", "halamanMasuk", "bannerLangganan"]) {
    try { const f = g(nama); if (typeof f === "function") g(`${nama} = ${ganti(f.toString())}`); } catch (e) { console.error("harga.js", nama, e); }
  }
  for (const k of ["akaun", "sekolah"]) {
    try { if (typeof LALUAN[k] === "function") LALUAN[k] = g(`(${ganti(LALUAN[k].toString())})`); } catch (e) { console.error("harga.js", k, e); }
  }
})();
