// Yetenek duruşlarının ortak yardımcıları. Her karakterin duruşu durus/<grup>.js'te; yetenek.js hepsini birleştirir.
//
// YET[kimlik][yuva]: yetenek.js'teki satırı tamamlar / değiştirir. Anahtar pozlu akış 'z' ile verilir:
//   z: { kusan: [[t, poz, hz], ...], at: [...], etkin: [...], topluAt: [...], alt: [...] }
//   t: evrenin başından saniye. YALNIZ at / topluAt / alt'ta t BIRAKMA ANINA göredir (0 = eşya elden çıkar; eksi = gerilme; oyunda atma 0,02-0,1 sn olduğu için eksi bölüm çok kısadır).
//   hz: o poza varma hızı (1/sn). 6 ağır · 10 olağan · 16 canlı · 26-40 şaklama. Verilmezse 14.
//   dongu: {etkin: sn} o evrenin anahtarlarını bu sürede bir başa sarar (kusan da olur; ilk poz tekrar etmesin diye kusanBas: döngünün başladığı an).
// P3 (üçüncü şahıs): {L, R: [x, y, z, yön, parmak]} göğse göre metre (x sağ, y yukarı, z arka = eksi ön); R yoksa sağ el silahı indirilmiş tutar.
//   g: gövde [eğim (eksi öne), dönüş (artı sola), yan] · b: baş [eğim, dönüş] · c: çökme 0-1 · k: kalça kayması [x, y, z] · a: {L, R: [dx, dz, kalkma, burun]} ayak kayması (dururken) · dal: [x, y, z, hız] elde bekleme salınımı
// EL (birinci şahıs): S(p bilek, d parmak yönü, n avuç yönü, e dirsek, k parmak pozu); tek() silah alçakta kalır ve ekranın SAĞINA aynalanır, cift() iki el. dal: aynı.
export const S = (p, d, n, e, k) => ({ p, d, n, e, k });
export const ayna = (s) => S([-s.p[0], s.p[1], s.p[2]], [-s.d[0], s.d[1], s.d[2]], [-s.n[0], s.n[1], s.n[2]], [-s.e[0], s.e[1], s.e[2]], s.k);
const SI = S([0.2, -0.3, -0.24], [-0.1, -0.45, -1], [-1, 0.1, 0], [0.3, -0.38, 0], 'kabza');
export const tek = (L, ek) => ({ silah: 0.35, tek: 1, R: SI, L: S([L.p[0] - 0.06, L.p[1] - 0.004, L.p[2]], L.d, L.n, [L.e[0] - 0.075, L.e[1], L.e[2]], L.k), ...ek }); // aynı yeteneğin bütün pozları ya tek ya cift olmalı
export const cift = (L, R, ek) => ({ silah: 0, L, R: R || ayna(L), ...ek });
export const iki = (x, y, z, d, p, ek) => ({ L: [-x, y, z, d, p], R: [x, y, z, d, p], ...ek });
