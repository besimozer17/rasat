// SİLAH SESLERİ: 18 silahın her biri ayrı reçete. Atış = kuru (çat + gövde + orta + doyma) + mekanik + kuyruk; uzak: ayrı üretilmiş uzak sürüm.
// Katmanlar ayrı tamponlarda durur: motor her mermide başka kuru / mekanik çifti ve ufak perde, düzey, zaman farkı seçer (makineli tüfek tekdüzeliği olmaz).
import { SR, basinc, birim, bitir, bos, dcAl, doyur, ekle, gurluk, gurultu, kipler, olcekle, rng, suz, supur, surtunme, tepeBul, tikirti, tohumla, ton, zarf } from './uret.js';

// cat: T basınç dalgası süresi (ms), hp gürültü tabanı, g · govde: f0 -> f1 Hz, ka düşüş hızı, k sönüm · orta: f0 -> f1 Hz, q, k sönüm
// kuyruk: sn, k sönüm, lp tavan · mek: an (sn), f, boy, g, n (tıkırtı sayısı) · sur: doyma · db: hedef gürlük · cin: [Hz, güç, sönüm] metal çınlaması
const SINIF = {
  tabanca: { sn: 0.26, cat: { T: 0.35, hp: 2600, g: 0.8 }, govde: { f0: 260, f1: 118, ka: 60, k: 34, g: 0.78 }, orta: { f0: 2100, f1: 900, q: 0.7, k: 58, g: 0.85 }, kuyruk: { sn: 0.5, k: 11, lp: 2600, g: 0.2 }, mek: { an: 0.034, f: 2900, boy: 0.7, g: 0.2, n: 2 }, sur: 1.7, db: -15 },
  hafif: { sn: 0.2, cat: { T: 0.3, hp: 3000, g: 0.85 }, govde: { f0: 240, f1: 128, ka: 70, k: 44, g: 0.62 }, orta: { f0: 2700, f1: 1250, q: 0.8, k: 66, g: 0.9 }, kuyruk: { sn: 0.38, k: 14, lp: 3200, g: 0.15 }, mek: { an: 0.026, f: 3300, boy: 0.65, g: 0.26, n: 2 }, sur: 1.6, db: -16 },
  pompali: { sn: 0.5, cat: { T: 0.95, hp: 1700, g: 0.7 }, govde: { f0: 170, f1: 58, ka: 26, k: 13, g: 1 }, orta: { f0: 1300, f1: 380, q: 0.45, k: 23, g: 1 }, kuyruk: { sn: 1, k: 5.5, lp: 1700, g: 0.3 }, mek: { an: 0.05, f: 1500, boy: 1.5, g: 0.13, n: 1 }, sur: 2.3, db: -11.5 },
  tufek: { sn: 0.34, cat: { T: 0.5, hp: 2300, g: 0.9 }, govde: { f0: 215, f1: 82, ka: 42, k: 24, g: 0.95 }, orta: { f0: 1900, f1: 640, q: 0.6, k: 38, g: 0.95 }, kuyruk: { sn: 0.75, k: 7.5, lp: 2300, g: 0.24 }, mek: { an: 0.038, f: 2200, boy: 1, g: 0.2, n: 2 }, sur: 2, db: -13.5 },
  nisanci: { sn: 0.6, cat: { T: 0.7, hp: 2000, g: 1.15 }, govde: { f0: 190, f1: 56, ka: 28, k: 12, g: 0.95 }, orta: { f0: 2500, f1: 420, q: 0.5, k: 24, g: 0.95 }, kuyruk: { sn: 1.7, k: 3.1, lp: 2100, g: 0.34 }, mek: { an: 0.06, f: 1700, boy: 1.3, g: 0.1, n: 1 }, sur: 1.9, db: -11 },
  agir: { sn: 0.32, cat: { T: 0.62, hp: 1900, g: 0.75 }, govde: { f0: 170, f1: 66, ka: 34, k: 22, g: 1.05 }, orta: { f0: 1450, f1: 520, q: 0.55, k: 36, g: 0.9 }, kuyruk: { sn: 0.7, k: 8, lp: 1800, g: 0.22 }, mek: { an: 0.03, f: 1500, boy: 1.7, g: 0.42, n: 3 }, sur: 2.5, db: -13 },
};
const S = (sinif, o = {}) => { const t = SINIF[sinif], s = { sinif, ...t, ...o }; for (const a of ['cat', 'govde', 'orta', 'kuyruk', 'mek']) s[a] = { ...t[a], ...o[a] }; return s; };
// Susturucu: çat ve gövde yutulur, hava 'pıf'ı ile mekanizma öne çıkar
const SUS = { cat: { T: 0.8, hp: 900, g: 0.16 }, kuyruk: { sn: 0.22, k: 22, lp: 1500, g: 0.08 }, sus: true, sur: 1.2 };
const sus = (sinif, o) => S(sinif, { ...SUS, ...o, cat: { ...SUS.cat, ...o.cat }, kuyruk: { ...SUS.kuyruk, ...o.kuyruk } });

export const RECETE = {
  tabanca: S('tabanca'), // Fecir: kuru, küçük, temiz
  sihap: S('pompali', { sn: 0.42, cat: { T: 0.8, g: 0.85 }, govde: { f0: 205, f1: 74, k: 16 }, orta: { f0: 1750, f1: 520, k: 27 }, kuyruk: { sn: 0.8, k: 7 }, mek: { g: 0 }, cift: 0.007, db: -12.5 }), // Şihap: kesik çifte, iki namlu arası 7 ms
  simsek: S('tabanca', { sn: 0.2, cat: { T: 0.26, hp: 3400, g: 0.95 }, govde: { f0: 300, f1: 150, k: 48, g: 0.6 }, orta: { f0: 3300, f1: 1500, q: 0.9, k: 72 }, kuyruk: { sn: 0.35, k: 15, lp: 3600 }, mek: { an: 0.022, f: 3700, boy: 0.55, g: 0.3 }, zirt: 0.16, db: -16 }), // Şimşek: keskin, elektrikli
  suha: sus('tabanca', { sn: 0.22, govde: { f0: 230, f1: 130, k: 46, g: 0.42 }, orta: { f0: 2100, f1: 3400, q: 0.85, k: 60, g: 0.8 }, mek: { an: 0.03, f: 3600, boy: 0.7, g: 0.62 }, db: -23 }), // Süha: susturuculu tabanca
  zuhal: S('tabanca', { sn: 0.42, cat: { T: 0.6, hp: 2000, g: 1 }, govde: { f0: 205, f1: 72, ka: 34, k: 17, g: 1 }, orta: { f0: 1700, f1: 480, q: 0.55, k: 30, g: 0.95 }, kuyruk: { sn: 1, k: 5.2, lp: 2300, g: 0.3 }, mek: { an: 0.07, f: 1800, boy: 1.1, g: 0.1, n: 1 }, sur: 2.1, cin: [1180, 0.1, 13], db: -12 }), // Zuhal: toplu tabanca, ağır ve çınlayan
  ulker: S('hafif'), // Ülker: çok hızlı, ince
  gurup: sus('hafif', { sn: 0.17, govde: { f0: 195, f1: 108, k: 52, g: 0.46 }, orta: { f0: 1000, f1: 1650, q: 0.8, k: 62, g: 0.8 }, mek: { an: 0.022, f: 2500, boy: 0.85, g: 0.6, n: 2 }, db: -23.5 }), // Gurup: susturuculu, tıkırtılı
  bolit: S('pompali'), // Bolit: pompalı, geniş ve alçak
  saganak: S('pompali', { sn: 0.32, cat: { T: 0.65, hp: 2100, g: 0.8 }, govde: { f0: 205, f1: 84, ka: 36, k: 25, g: 0.92 }, orta: { f0: 1850, f1: 690, q: 0.55, k: 39 }, kuyruk: { sn: 0.55, k: 10.5 }, mek: { an: 0.05, f: 1550, boy: 1.6, g: 0.46, n: 3 }, db: -12.5 }), // Sağanak: otomatik pompalı, kısa
  tulu: S('tufek', { sn: 0.28, cat: { T: 0.4, hp: 2700 }, govde: { f0: 235, f1: 100, k: 30, g: 0.8 }, orta: { f0: 2500, f1: 950, q: 0.7, k: 46 }, kuyruk: { sn: 0.6, k: 9, lp: 2800 }, mek: { an: 0.03, f: 2700, boy: 0.85, g: 0.24 }, sur: 1.8, db: -14.5 }), // Tulu: hafif, parlak tüfek
  sekstant: S('tufek', { sn: 0.42, cat: { T: 0.55, hp: 2500, g: 1.2 }, govde: { f0: 200, f1: 70, ka: 36, k: 18 }, orta: { f0: 2900, f1: 600, q: 0.55, k: 32 }, kuyruk: { sn: 1.1, k: 4.8, lp: 2600, g: 0.3 }, mek: { an: 0.055, f: 1900, boy: 1.2, g: 0.18, n: 1 }, sur: 1.8, cin: [1720, 0.06, 18], db: -12.5 }), // Sekstant: tek tek, sert çat
  ufuk: sus('tufek', { sn: 0.24, cat: { T: 1, g: 0.14 }, govde: { f0: 165, f1: 92, k: 42, g: 0.5 }, orta: { f0: 1050, f1: 2300, q: 0.8, k: 50, g: 0.95 }, kuyruk: { sn: 0.24, k: 20, lp: 1200, g: 0.08 }, mek: { an: 0.03, f: 2900, boy: 0.8, g: 0.58 }, sur: 1.3, db: -21 }), // Ufuk: susturuculu; kısa hava fısıltısı + ince mekanizma tıkırtısı
  tufek: S('tufek', { sn: 0.38, cat: { T: 0.6, hp: 2100, g: 1.1 }, govde: { f0: 196, f1: 72, k: 21, g: 1.1 }, orta: { f0: 1350, f1: 520, k: 33 }, kuyruk: { sn: 0.85, k: 6.8, g: 0.28 }, mek: { f: 1900, boy: 1.2, g: 0.26 }, sur: 2.5, tahta: 0.55, db: -12.5 }), // Meridyen: açık namlu, ahşap tokluğu, uzun yankı
  rasit: S('nisanci', { sn: 0.42, cat: { T: 0.45, hp: 2800 }, govde: { f0: 225, f1: 82, ka: 38, k: 19, g: 0.85 }, orta: { f0: 3100, f1: 700, q: 0.6, k: 34 }, kuyruk: { sn: 1.2, k: 4.4, lp: 2700, g: 0.3 }, mek: { g: 0 }, sur: 1.6, db: -12.5 }), // Rasıt: hafif, kuru kırbaç
  kutup: S('nisanci', { sn: 0.52, cat: { T: 0.65, hp: 2100 }, govde: { f0: 180, f1: 60, k: 14 }, orta: { f0: 2100, f1: 480, k: 26 }, kuyruk: { sn: 1.5, k: 3.6 }, mek: { an: 0.09, f: 1450, boy: 1.6, g: 0.22, n: 2 }, cin: [930, 0.08, 9], db: -11.5 }), // Kutup: yarı otomatik, soğuk çınlama
  zenit: S('nisanci', { sn: 1.1, cat: { T: 1.25, hp: 1700, g: 1.45 }, govde: { f0: 145, f1: 38, ka: 16, k: 6.5, g: 1.2 }, orta: { f0: 2100, f1: 260, q: 0.42, k: 15 }, kuyruk: { sn: 3.4, k: 1.35, lp: 1700, g: 0.42, vadi: [[0.24, 0.75], [0.47, 0.5], [0.83, 0.34], [1.35, 0.2]] }, mek: { g: 0 }, tok: 0.85, sur: 2.3, db: -8.5 }), // Zenit: keskin çatlama, göğse vuran alt gövde, vadiden dönen yankılar
  kuyruklu: S('agir', { govde: { f0: 185, f1: 80, k: 25 }, orta: { f0: 1750, f1: 700, k: 40 }, mek: { f: 1800, boy: 1.45, an: 0.026 }, db: -14 }), // Kuyruklu: orta ağır, takırtılı
  kehkesan: S('agir', { sn: 0.42, cat: { T: 0.95, hp: 1500, g: 0.8 }, govde: { f0: 128, f1: 46, ka: 26, k: 15, g: 1.35 }, orta: { f0: 980, f1: 320, k: 27 }, kuyruk: { sn: 0.95, k: 6, lp: 1500, g: 0.28 }, mek: { f: 1050, boy: 2.2, an: 0.036, g: 0.42 }, tok: 0.5, sur: 2.9, db: -11 }), // Kehkeşan: iri mermi, göğse vuran tok gövde, zincir
};
export const KURU = 4, MEKANIK = 3; // her silahta ayrı üretilen çeşit sayısı

const oyna = (r, p) => 1 + (r() * 2 - 1) * p;
function kuruAt(c, r) { // çat + gövde + orta bant, doyurulmuş
  const x = bos(c.sn), n = 0.03;
  const tek = (at, g) => {
    ekle(x, basinc(n, c.cat.T / 1000 * oyna(r, 0.12)), at, c.cat.g * 1.2 * g);
    ekle(x, birim(zarf(suz(gurultu(n, r), 'hp', c.cat.hp * oyna(r, 0.1)), 0.0002, c.sus ? 260 : 520)), at, c.cat.g * 0.75 * g);
    ekle(x, zarf(ton(c.sn, supur(c.govde.f0 * oyna(r, 0.04), c.govde.f1 * oyna(r, 0.03), c.govde.ka)), 0.0015, c.govde.k * oyna(r, 0.06)), at, c.govde.g * 0.62 * g);
    const o = zarf(suz(gurultu(c.sn, r), 'bp', supur(c.orta.f0 * oyna(r, 0.07), c.orta.f1, 45), c.orta.q), c.sus ? 0.004 : 0.0007, c.orta.k * oyna(r, 0.07)); ekle(x, birim(o), at, c.orta.g * 1.3 * g);
    ekle(x, birim(zarf(suz(gurultu(c.sn, r), 'lp', supur(1400, c.govde.f1 * 2.2, 22)), 0.002, c.govde.k * 0.9)), at, c.govde.g * 0.38 * g); // hava itişi: tonun 'davul' gibi kalmasını önler
  };
  tek(0, 1); if (c.cift) tek(c.cift, 0.8);
  if (c.tahta) ekle(x, birim(kipler(0.1, [[310, 1, 60], [545, 0.8, 70], [890, 0.5, 90]], r)), 0.002, c.tahta); // dipçik tokluğu
  if (c.zirt) { const z = ton(0.09, supur(5200, 1500, 38), 'testere'); for (let i = 0; i < z.length; i++) if (i % 90 < 28 * r()) z[i] = 0; ekle(x, birim(zarf(suz(z, 'hp', 1800), 0.001, 46)), 0.004, c.zirt); }
  if (c.cin) ekle(x, birim(kipler(c.sn, [[c.cin[0], 1, c.cin[2]], [c.cin[0] * 1.52, 0.6, c.cin[2] * 1.4], [c.cin[0] * 2.31, 0.4, c.cin[2] * 2]], r)), 0.004, c.cin[1]);
  if (c.tok) { ekle(x, zarf(ton(c.sn, supur(92, 31, 8)), 0.004, 5), 0.005, c.tok); ekle(x, birim(zarf(suz(gurultu(0.3, r), 'lp', supur(2800, 260, 18)), 0.001, 13)), 0.013, c.tok * 0.8); } // çatlamanın 13 ms arkasından gelen namlu patlaması + alt bas
  birim(x); doyur(x, c.sur * 0.8, 0.08); suz(x, 'tepe', 2700, 0.7, c.sus ? 1 : 5); if (c.sus) suz(x, 'lp', 5200);
  return bitir(dcAl(x), 0.04);
}
function mekanikAt(c, r) { const m = c.mek, x = bos(0.1 + 0.05 * m.n + 0.05 * m.boy); for (let i = 0; i < m.n; i++) ekle(x, tikirti(r, { f: m.f * oyna(r, 0.07) * (i % 2 ? 0.82 : 1), boy: m.boy, k: 80, sn: 0.1 }), i * (0.024 + 0.012 * m.boy) * oyna(r, 0.12), i ? 0.75 : 1); ekle(x, surtunme(r, 0.04 + 0.02 * m.boy, 3200 / m.boy, 0.9), 0.004, 0.25); return bitir(birim(x)); }
function kuyrukAt(c, r) { // iki kanal ayrı gürültü: geniş, dağılan artçı
  const k = c.kuyruk, x = zarf(suz(suz(gurultu(k.sn, r), 'lp', supur(k.lp, k.lp * 0.18, k.k * 0.7), 0.6), 'hp', 95), 0.018, k.k); for (let i = 1; i < 4; i++) ekle(x, birim(zarf(suz(gurultu(0.09, r), 'lp', k.lp * (1 - i * 0.2)), 0.003, 48)), 0.03 + i * 0.043 * oyna(r, 0.25), 0.3 / i);
  for (const [an, g] of k.vadi || []) ekle(x, birim(zarf(suz(suz(gurultu(Math.min(0.9, k.sn - an), r), 'lp', supur(k.lp * (1 - an * 0.45), 260, 5), 0.6), 'hp', 70), 0.03, 6)), an * oyna(r, 0.06), g); // tek tek duyulan yankılar
  return bitir(birim(x), Math.min(0.2, k.sn * 0.3));
}
function uzakAt(c, r) { // uzaktan: çat yok, tiz yok, yuvarlanan gümbürtü
  const sn = Math.min(2.4, 0.5 + c.kuyruk.sn * 0.9), x = bos(sn); ekle(x, zarf(ton(0.5, supur(c.govde.f0 * 0.8, c.govde.f1, 24)), 0.006, c.govde.k * 0.7), 0, 0.8 * c.govde.g);
  ekle(x, birim(zarf(suz(suz(gurultu(0.4, r), 'lp', supur(c.orta.f0 * 0.75, 420, 16), 0.6), 'hp', 120), 0.004, c.orta.k * 0.5)), 0, 0.9); ekle(x, birim(zarf(suz(gurultu(sn, r), 'lp', supur(900, 220, 3)), 0.05, c.kuyruk.k * 0.75)), 0.03, 0.3);
  for (let i = 0; i < 4; i++) ekle(x, birim(zarf(suz(gurultu(0.2, r), 'lp', 800 - i * 130), 0.008, 22)), 0.09 + i * 0.1 * oyna(r, 0.35), 0.3 * 0.65 ** i);
  return bitir(dcAl(doyur(birim(x), 1.4)), 0.15);
}
// Dönen: {kuru: [..], mekanik: [..], kuyruk: [sol, sağ], uzak, mekGuc, kuyGuc, uzakGuc, mekAn}. Düzeyler buraya pişer: motor 1 ile çalar
export function silahUret(ad) {
  const c = RECETE[ad]; if (!c) return null; const kuru = [], mekanik = [];
  for (let i = 0; i < KURU; i++) { const x = kuruAt(c, rng(tohumla(ad, i))), g = 10 ** ((c.db - gurluk(x)) / 20); olcekle(x, Math.min(g, 0.97 / tepeBul(x))); kuru.push(x); }
  if (c.mek.g > 0) for (let i = 0; i < MEKANIK; i++) mekanik.push(mekanikAt(c, rng(tohumla(ad + 'm', i))));
  const t = tepeBul(kuru[0]), uz = uzakAt(c, rng(tohumla(ad + 'u'))); olcekle(uz, Math.min(10 ** ((c.db - 8 - gurluk(uz)) / 20), 0.97 / tepeBul(uz))); return { kuru, mekanik, kuyruk: [0, 1].map((k) => olcekle(kuyrukAt(c, rng(tohumla(ad + 'k', k))), t * c.kuyruk.g)), uzak: uz, mekGuc: t * c.mek.g, mekAn: c.mek.an, sus: !!c.sus };
}
// Tek tampon hâli (ölçüm ve test): motorun yakın atışta çaldığı toplam, sol kanal
export function birlesik(ad, n = 0) { const s = silahUret(ad), x = bos(Math.max(s.kuru[n].length, s.kuyruk[0].length) / SR + 0.05); ekle(x, s.kuru[n]); if (s.mekanik.length) ekle(x, s.mekanik[n % s.mekanik.length], s.mekAn, s.mekGuc); ekle(x, s.kuyruk[0]); return x; }

// --- ELLE KULLANIM: adımlar silahın boyuna ve malzemesine göre. boy: ağırlık, f: metal perdesi, pl: plastiklik
const EL = {
  tabanca: [0.75, 2700, 0.35], sihap: [1.15, 1700, 0], simsek: [0.7, 3300, 0.5], suha: [0.78, 2900, 0.4], zuhal: [1.1, 2000, 0], ulker: [0.85, 2900, 0.55], gurup: [0.95, 2400, 0.5], bolit: [1.5, 1350, 0.1], saganak: [1.6, 1250, 0.3],
  tulu: [1.05, 2350, 0.4], sekstant: [1.25, 1900, 0.15], ufuk: [1.1, 2150, 0.45], tufek: [1.3, 1700, 0], rasit: [1.1, 2050, 0], kutup: [1.45, 1550, 0.15], zenit: [1.75, 1250, 0], kuyruklu: [1.8, 1300, 0.2], kehkesan: [2.1, 1050, 0], bicak: [0.6, 3600, 0],
};
// adım: [an, boy çarpanı, perde çarpanı, güç] tıkırtılar; sur: [an, süre, Hz, güç] sürtünmeler
const ADIMLAR = {
  cikar: { sn: 0.3, t: [[0, 0.7, 1.25, 0.55], [0.055, 1.1, 0.7, 0.45]], s: [[0.02, 0.16, 1900, 0.5]] },
  tak: { sn: 0.3, t: [[0.07, 1.25, 0.62, 1], [0.078, 0.8, 1.2, 0.5]], s: [[0, 0.08, 2300, 0.4]] },
  kurma: { sn: 0.36, t: [[0.09, 1, 0.85, 0.6], [0.2, 1.15, 0.72, 1], [0.21, 0.7, 1.3, 0.45]], s: [[0, 0.1, 2700, 0.5], [0.12, 0.08, 3200, 0.45]] },
  kir: { sn: 0.34, t: [[0, 0.9, 1, 0.7], [0.14, 1.3, 0.6, 0.9]], s: [[0.02, 0.13, 1600, 0.45]] },
  kapan: { sn: 0.26, t: [[0.045, 1.4, 0.6, 1], [0.055, 0.8, 1.25, 0.5]], s: [[0, 0.05, 1900, 0.35]] },
  makara: { sn: 0.5, t: [0, 0.045, 0.092, 0.143, 0.2, 0.27, 0.36].map((a, i) => [a, 0.55, 1.35 - i * 0.03, 0.6 - i * 0.05]), s: [] },
  fisek: { sn: 0.24, t: [[0.03, 0.8, 0.9, 0.5], [0.1, 1.1, 0.6, 0.9]], s: [[0, 0.1, 1500, 0.55]] },
  pompa: { sn: 0.5, t: [[0.09, 1.2, 0.62, 0.9], [0.27, 1.35, 0.56, 1], [0.283, 0.8, 1.1, 0.5]], s: [[0, 0.1, 1500, 0.6], [0.16, 0.12, 1900, 0.65]] },
  cek: { sn: 0.42, t: [[0.2, 0.8, 0.95, 0.5], [0.27, 1, 0.75, 0.6]], s: [[0, 0.2, 1100, 0.6]] },
  bos: { sn: 0.12, t: [[0, 0.75, 1.15, 0.9], [0.028, 0.5, 1.5, 0.3]], s: [] },
  durbun: { sn: 0.18, t: [[0.01, 0.5, 1.1, 0.35], [0.075, 0.6, 0.85, 0.5]], s: [[0, 0.08, 3600, 0.3]] },
};
export const EL_ADIMLARI = Object.keys(ADIMLAR);
export function elUret(ad, adim, n = 0, sure = 0) {
  const [boy, f, plastik] = EL[ad] || EL.tufek, r = rng(tohumla(ad + adim, n)); let q = ADIMLAR[adim];
  if (adim === 'surgu') { const s = sure || 0.5; q = { sn: s + 0.12, t: [[s * 0.1, 0.8, 1.1, 0.6], [s * 0.38, 1.25, 0.62, 0.9], [s * 0.7, 1.2, 0.6, 1], [s * 0.86, 0.8, 1.15, 0.6]], s: [[s * 0.16, s * 0.24, 2300, 0.6], [s * 0.46, s * 0.26, 2900, 0.6]] }; }
  const agir = ad === 'zenit'; // iki aşamalı ağır sürgü (kolu kaldır + geri çek, it + kilitle) ve oturaklı dürbün
  if (agir && adim === 'surgu') { const s = sure || 0.72; q = { sn: s + 0.16, t: [[s * 0.06, 0.9, 1.05, 0.7], [s * 0.3, 1.45, 0.5, 1], [s * 0.31, 0.7, 1.4, 0.4], [s * 0.72, 1.5, 0.46, 1], [s * 0.735, 0.8, 1.2, 0.5], [s * 0.93, 1, 0.8, 0.85]], s: [[s * 0.1, s * 0.2, 1700, 0.8], [s * 0.5, s * 0.22, 2200, 0.8]] }; }
  if (agir && adim === 'durbun') q = { sn: 0.3, t: [[0.012, 0.8, 0.85, 0.5], [0.115, 1.15, 0.55, 0.9]], s: [[0, 0.13, 1900, 0.55]] };
  const x = bos(q.sn); for (const [an, b, p, g] of q.t) ekle(x, tikirti(r, { f: f * p * oyna(r, 0.03), boy: boy * b, plastik, sn: 0.14 }), an, g); for (const [an, sn, hz, g] of q.s) ekle(x, surtunme(r, sn, hz / Math.sqrt(boy), 0.9), an, g * 0.55);
  if (agir && (adim === 'surgu' || adim === 'durbun')) for (const [an, , , g] of q.t) if (g >= 0.9) ekle(x, zarf(ton(0.14, supur(150, 62, 30)), 0.003, 26), an, 0.7); // çeliğin gövdeye oturması
  return olcekle(bitir(birim(x)), agir ? 0.92 : 0.55 + 0.1 * Math.min(2, boy));
}
