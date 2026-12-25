// SES KİTABI: silah dışındaki bütün sesler. Her kayıt [çeşit sayısı, üretici(r, i)]; üretici tek kanal ya da [sol, sağ] döndürür.
import { basinc, birim, bitir, bos, dcAl, doyur, ekle, gurultu, kipler, olcekle, rng, supur, surtunme, suz, tikirti, tohumla, ton, zarf } from './uret.js';

const kat = (sn, l) => { const x = bos(sn); for (const [y, at, g] of l) ekle(x, y, at, g); return x; };
const son = (x, t = 0.9, s = 0.015) => birim(bitir(dcAl(x), s), t);
const nefes = (r, sn, tip, f, q, a, k) => birim(zarf(suz(gurultu(sn, r), tip, f, q), a, k)); // süzülmüş gürültü vuruşu
const tok = (sn, f0, f1, k, a = 0.001) => zarf(ton(sn, supur(f0, f1, 55)), a, k); // pes vuruş
const o = (r, p) => 1 + (r() * 2 - 1) * p;
// Can: temel + üst sesler + çok az akortsuz ikizi (canlı titreşim)
const can = (r, sn, f, k, parlak = 1) => birim(kipler(sn, [[f, 1, k], [f * 1.003, 0.55, k * 1.05], [f * 2, 0.5, k * 1.5], [f * 2.76, 0.34 * parlak, k * 2.1], [f * 4.07, 0.22 * parlak, k * 3], [f * 5.4, 0.13 * parlak, k * 4.2]], r));
// Kasklı baş sesi: uyumsuz, parlak metal; ilk 5 ms kırılma
const cin = (r, sn, f, k) => birim(kipler(sn, [[f, 1, k], [f * 1.006, 0.5, k], [f * 1.483, 0.75, k * 1.25], [f * 1.94, 0.5, k * 1.6], [f * 2.57, 0.42, k * 2.3], [f * 0.47, 0.22, k * 2.2]], r));

// Kepenk yolu, 1,5 sn. yon 1: iner (perde alçalır, sonda hızlanan takırtı), -1: kalkar (motor yüklenir, perde yükselir)
const kepenkYol = (r, yon) => {
  const sn = 1.56, x = bos(sn), f = yon > 0 ? (t) => 74 - 14 * t : (t) => 52 + 18 * t; ekle(x, birim(suz(ton(sn, f, 'testere'), 'lp', 420, 0.8)), 0, 0.5); ekle(x, birim(suz(gurultu(sn, r), 'bp', (t) => (yon > 0 ? 520 - 90 * t : 420 + 160 * t), 0.7)), 0, 0.42); ekle(x, surtunme(r, sn, 1900, 1.2, yon > 0 ? 1300 : 2500), 0, 0.2);
  for (let i = 0, t = 0.03; t < sn - 0.14; i++) { const u = t / sn; ekle(x, tikirti(r, { f: (i % 2 ? 760 : 940) * o(r, 0.08), boy: 1.9, k: 46 }), t, 0.55 * (yon > 0 ? 0.7 + 0.5 * u : 1.05 - 0.3 * u)); if (i % 3 === 0) ekle(x, tok(0.1, 150, 84, 40), t, 0.5); t += (yon > 0 ? 0.088 - 0.03 * u : 0.074 + 0.014 * u) * o(r, 0.12); }
  for (let i = 0; i < 900; i++) x[i] *= i / 900; return son(doyur(x, 1.3), 0.85, 0.07);
};

// --- vuruş geri bildirimi
const VURUS = {
  vurGovde: [4, (r) => son(doyur(kat(0.13, [[nefes(r, 0.03, 'bp', 1900 * o(r, 0.1), 0.9, 0.0004, 150), 0, 1], [nefes(r, 0.1, 'lp', 800, 0.8, 0.001, 62), 0.002, 0.7], [tok(0.12, 340 * o(r, 0.05), 160, 46), 0, 0.6]]), 1.6), 0.85)],
  vurBacak: [3, (r) => son(doyur(kat(0.12, [[nefes(r, 0.03, 'bp', 900 * o(r, 0.1), 0.9, 0.0006, 170), 0, 0.4], [nefes(r, 0.1, 'lp', 420, 0.8, 0.001, 66), 0.002, 0.8], [tok(0.11, 250 * o(r, 0.05), 115, 52), 0, 0.8]]), 1.4), 0.78)],
  vurKafa: [3, (r) => son(kat(0.6, [[nefes(r, 0.02, 'hp', 3200, 0.7, 0.0002, 420), 0, 0.75], [nefes(r, 0.05, 'bp', 1300, 1.2, 0.0004, 120), 0.001, 0.4], [cin(r, 0.58, 2350 * o(r, 0.012), 11), 0.003, 0.95], [tok(0.08, 420, 190, 60), 0, 0.42]]), 0.92, 0.06)],
  vurKalkan: [3, (r) => son(kat(0.24, [[nefes(r, 0.02, 'bp', 2600, 1.4, 0.0003, 240), 0, 0.5], [zarf(ton(0.22, supur(1500 * o(r, 0.03), 760, 42)), 0.001, 26), 0, 0.7], [birim(kipler(0.2, [[1720, 1, 34], [2610, 0.6, 46]], r)), 0.002, 0.4], [tok(0.09, 260, 140, 48), 0, 0.4]]), 0.8)],
  kalkanKir: [2, (r) => { const x = kat(0.7, [[nefes(r, 0.06, 'hp', 2400, 0.7, 0.0003, 70), 0, 0.9], [tok(0.16, 300, 90, 28), 0, 0.7], [zarf(ton(0.4, supur(1250, 280, 9)), 0.002, 11), 0, 0.35]]); for (let i = 0; i < 16; i++) ekle(x, birim(kipler(0.16, [[2300 + r() * 4200, 1, 38 + r() * 40], [4100 + r() * 4600, 0.5, 60]], r)), 0.008 + r() * r() * 0.34, 0.3 * (0.35 + 0.65 * r())); return son(x, 0.92, 0.08); }],
  hasar: [3, (r) => son(doyur(kat(0.3, [[tok(0.26, 150 * o(r, 0.06), 58, 19), 0, 1], [nefes(r, 0.2, 'lp', supur(1500, 260, 40), 0.7, 0.001, 30), 0, 0.85], [nefes(r, 0.03, 'bp', 1900, 0.8, 0.0004, 170), 0, 0.35]]), 1.8), 0.9)],
  hasarKafa: [2, (r) => son(kat(1.1, [[doyur(kat(0.3, [[tok(0.28, 130, 48, 15), 0, 1], [nefes(r, 0.2, 'lp', supur(2600, 240, 45), 0.7, 0.0008, 26), 0, 0.9]]), 2), 0, 0.9], [birim(kipler(1.05, [[1480, 1, 4.2], [1487, 0.8, 4.4], [2960, 0.25, 6]], r)), 0.012, 0.3], [cin(r, 0.25, 1150, 24), 0, 0.35]]), 0.95, 0.2)],
  kalp: [2, (r) => { const x = bos(0.42), v = (f, at, g) => { ekle(x, tok(0.16, f * 1.9 * o(r, 0.03), f, 26, 0.003), at, g); ekle(x, nefes(r, 0.09, 'lp', 340, 0.8, 0.004, 48), at, g * 0.45); }; v(62, 0, 1); v(74, 0.17, 0.7); return son(x, 0.85, 0.05); }], // az canda kalp atışı (iki vuruş)
  hasarKalkan: [2, (r) => son(kat(0.3, [[tok(0.2, 190, 84, 26), 0, 0.9], [zarf(ton(0.25, supur(980, 430, 28)), 0.001, 20), 0, 0.5], [nefes(r, 0.08, 'bp', 2200, 0.9, 0.0004, 70), 0, 0.55]]), 0.88)],
};

// --- ölüm
const dusus = (r, x, at, g) => { ekle(x, nefes(r, 0.24, 'lp', 460, 0.8, 0.006, 24), at, g); ekle(x, tok(0.2, 120, 55, 24, 0.003), at + 0.004, g); ekle(x, tikirti(r, { f: 1500, boy: 1.2, k: 70, plastik: 0.4 }), at + 0.035, g * 0.35); ekle(x, nefes(r, 0.16, 'lp', 700, 0.7, 0.004, 34), at + 0.13, g * 0.5); }; // yere düşen gövde ve teçhizat
const OLUM = {
  olum: [1, (r) => { const x = kat(2.2, [[doyur(kat(0.5, [[tok(0.5, 120, 32, 7), 0, 1], [nefes(r, 0.35, 'lp', supur(2400, 150, 26), 0.7, 0.001, 15), 0, 0.9]]), 2), 0, 0.85], [zarf(ton(1.9, supur(290, 73, 2.6)), 0.03, 2.4), 0.03, 0.3], [zarf(ton(1.9, supur(345, 87, 2.5)), 0.05, 2.6), 0.03, 0.2], [birim(zarf(suz(gurultu(1.9, r), 'bp', supur(900, 160, 2.2), 1.6), 0.12, 2.4)), 0.02, 0.22]]); return son(x, 0.95, 0.4); }],
  olumDusman: [2, (r) => { const x = bos(1.1); ekle(x, nefes(r, 0.12, 'lp', 1500, 0.7, 0.001, 42), 0, 0.6); ekle(x, birim(zarf(ton(0.5, supur(620, 210, 7), 'ucgen'), 0.004, 8)), 0, 0.2); dusus(r, x, 0.26, 0.95); return son(x, 0.85, 0.15); }],
  olumDost: [2, (r) => { const x = bos(1.3); ekle(x, nefes(r, 0.12, 'lp', 1500, 0.7, 0.001, 42), 0, 0.5); ekle(x, can(r, 1, 392, 5, 0.3), 0.02, 0.3); ekle(x, can(r, 1, 311, 4.6, 0.3), 0.17, 0.34); dusus(r, x, 0.26, 0.85); return son(x, 0.85, 0.2); }],
};

// --- öldürme onayı: 1..5 yükselen basamak. Perdeler hicaz dizisinden (re - mi bemol - fa diyez - sol - la): oyunun gök temalı 'usturlap çanı'
const SERI = [293.66, 311.13, 369.99, 392, 440];
const oldurAt = (i) => (r) => {
  const f = SERI[i] * 2, sn = 0.75 + i * 0.16, x = bos(sn);
  ekle(x, doyur(tok(0.24, 190, 62, 20), 1.6), 0, 0.75); ekle(x, nefes(r, 0.05, 'bp', 2100, 0.8, 0.0003, 110), 0, 0.5); ekle(x, tikirti(r, { f: 1900, boy: 0.9, k: 70 }), 0.006, 0.35);
  ekle(x, can(r, sn, f, 5.5 - i * 0.4), 0.012, 0.6); ekle(x, can(r, sn - 0.07, f * 1.5, 6 - i * 0.4, 0.8), 0.07, 0.42 + i * 0.03); // temel ve beşlisi
  if (i > 1) ekle(x, can(r, sn - 0.14, f * 2, 6, 1), 0.14, 0.3 + i * 0.03); if (i > 2) ekle(x, birim(zarf(suz(gurultu(sn - 0.1, r), 'bp', (t) => 3000 + 4500 * t, 2.2), 0.1, 5)), 0.08, 0.12);
  if (i > 3) { for (const [an, k, g] of [[0.21, 2.5, 0.34], [0.28, 3, 0.36], [0.35, 4, 0.34]]) ekle(x, can(r, sn - an, f * k / (k > 2.9 ? 1.5 : 1), 3.6, 1), an, g); ekle(x, tok(0.7, 110, 41, 6), 0.02, 0.5); } // takım silme: geniş çözülme
  return son(x, 0.86 + i * 0.02, 0.2);
};
const SERI_SES = Object.fromEntries(SERI.map((_, i) => ['oldur' + (i + 1), [1, oldurAt(i)]]));
SERI_SES.oldurKafa = [2, (r) => son(kat(0.8, [[nefes(r, 0.015, 'hp', 4200, 0.7, 0.0002, 520), 0, 0.6], [cin(r, 0.75, 3130 * o(r, 0.01), 7.5), 0.002, 0.8], [birim(kipler(0.5, [[4699, 1, 12], [6270, 0.5, 18]], r)), 0.028, 0.35]]), 0.8, 0.15)]; // kafadan öldürme katmanı
SERI_SES.takimSil = [1, (r) => { const x = bos(2.6); ekle(x, doyur(tok(1, 95, 36, 4.5), 1.7), 0, 0.8); for (const [f, an, g] of [[146.8, 0, 0.5], [293.7, 0.02, 0.45], [440, 0.04, 0.4], [740, 0.1, 0.3], [880, 0.17, 0.28], [1174.7, 0.25, 0.26]]) ekle(x, can(r, 2.6 - an, f, 1.9, 0.7), an, g); return son(x, 0.85, 0.6); }];

// --- ayak: topuk + burun + zemin dokusu. Tiz ayrıntı yönü ele verir, bu yüzden 1,5-5 kHz bilerek korunur
const ZEMIN = {
  tas: { t: [170, 74, 44], s: [2300, 0.8, 95, 0.55], d: [3600, 60, 0.28] },
  karo: { t: [210, 96, 52], s: [3000, 1.1, 110, 0.7], d: [4600, 80, 0.3], c: [[1050, 0.5, 70], [1730, 0.3, 90]] },
  ahsap: { t: [150, 88, 30], s: [1300, 0.8, 80, 0.45], d: [2600, 70, 0.16], c: [[196, 1, 34], [318, 0.7, 42], [505, 0.4, 60]] },
  metal: { t: [180, 90, 40], s: [2800, 1, 90, 0.5], d: [4200, 60, 0.25], c: [[520, 0.8, 24], [1130, 0.6, 28], [1870, 0.4, 36]] },
  cakil: { t: [140, 66, 46], s: [2600, 0.6, 60, 0.4], d: [3900, 30, 0.3], tane: 15 },
};
const adimAt = (z) => (r) => {
  const q = ZEMIN[z], x = bos(0.3), an = 0.052 + r() * 0.02;
  for (const [at, g] of [[0, 1], [an, 0.62]]) { ekle(x, tok(0.14, q.t[0] * o(r, 0.08), q.t[1], q.t[2]), at, 0.5 * g); ekle(x, nefes(r, 0.09, 'bp', q.s[0] * o(r, 0.14), q.s[1], 0.0012, q.s[2]), at, q.s[3] * 1.7 * g); ekle(x, nefes(r, 0.14, 'lp', 520, 0.7, 0.002, 50), at, 0.4 * g); }
  ekle(x, birim(zarf(suz(gurultu(0.13, r), 'bp', q.d[0], 0.7), 0.02, q.d[1])), 0.015, q.d[2] * 1.5); // taban sürtmesi
  if (q.c) ekle(x, birim(kipler(0.18, q.c.map(([f, g, k]) => [f * o(r, 0.03), g, k]), r)), 0.002, 0.42);
  for (let i = 0; i < (q.tane || 0); i++) ekle(x, nefes(r, 0.02, 'bp', 1900 + r() * 4200, 2.2, 0.0004, 300), r() * 0.15, 0.16 + 0.34 * r());
  return son(doyur(birim(x), 1.3), 0.85, 0.05);
};
const AYAK = Object.fromEntries(Object.keys(ZEMIN).map((z) => ['adim_' + z, [6, adimAt(z)]]));
Object.assign(AYAK, {
  zipla: [3, (r) => son(kat(0.24, [[nefes(r, 0.08, 'lp', 700, 0.7, 0.002, 60), 0, 0.7], [tok(0.1, 150, 85, 44), 0, 0.5], [surtunme(r, 0.18, 1500, 0.7, 2600), 0.02, 0.35]]), 0.7)],
  inis: [3, (r) => son(doyur(kat(0.4, [[tok(0.26, 135 * o(r, 0.06), 52, 20), 0, 1], [nefes(r, 0.16, 'lp', supur(1900, 320, 40), 0.7, 0.001, 32), 0, 0.85], [nefes(r, 0.12, 'bp', 2400, 0.8, 0.002, 60), 0.012, 0.35], [tikirti(r, { f: 1700, boy: 1, plastik: 0.5 }), 0.05, 0.22]]), 1.5), 0.9)],
});

// --- mermi isabeti, kovan, bıçak, silah düşmesi
const FIZIK = {
  sekme_siva: [3, (r) => { const x = kat(0.3, [[nefes(r, 0.08, 'lp', 1500 * o(r, 0.2), 0.7, 0.0005, 62), 0, 0.9], [tok(0.07, 280, 130, 60), 0, 0.5]]); for (let i = 0; i < 6; i++) ekle(x, nefes(r, 0.02, 'bp', 1500 + r() * 2600, 1.6, 0.0005, 260), 0.05 + r() * 0.2, 0.14); return son(x); }],
  sekme_tas: [4, (r, i) => son(kat(0.42, [[nefes(r, 0.05, 'bp', 2800 * o(r, 0.15), 0.6, 0.0003, 120), 0, 0.9], [birim(kipler(0.1, [[1450 * o(r, 0.1), 1, 70], [2900, 0.6, 90]], r)), 0, 0.4], ...(i % 2 ? [[birim(zarf(ton(0.36, supur(2900 * o(r, 0.15), 1300, 7)), 0.006, 12)), 0.01, 0.24]] : [])]))], // arada bir seken mermi ıslığı
  sekme_ahsap: [3, (r) => son(kat(0.2, [[nefes(r, 0.04, 'bp', 1700, 0.8, 0.0004, 130), 0, 0.7], [birim(kipler(0.18, [[285 * o(r, 0.08), 1, 42], [470, 0.7, 55], [820, 0.4, 75]], r)), 0, 0.9]]))],
  sekme_metal: [3, (r) => son(kat(0.5, [[nefes(r, 0.03, 'hp', 2400, 0.7, 0.0003, 170), 0, 0.6], [birim(kipler(0.48, [[880 * o(r, 0.1), 0.8, 14], [1610 * o(r, 0.06), 1, 13], [2740, 0.6, 19], [4120, 0.35, 28]], r)), 0, 0.8]]))],
  kovan: [5, (r) => { const f = 4300 * o(r, 0.12), x = bos(0.5); let t = 0, g = 1; for (let i = 0; i < 5; i++) { ekle(x, birim(kipler(0.1, [[f * o(r, 0.03), 1, 62], [f * 1.61, 0.6, 80], [f * 0.63, 0.35, 70]], r)), t, g); t += 0.11 * g * o(r, 0.2) + 0.012; g *= 0.55; } return son(x, 0.6, 0.06); }],
  kovanFisek: [4, (r) => { const x = bos(0.5); let t = 0, g = 1; for (let i = 0; i < 4; i++) { ekle(x, tikirti(r, { f: 1500 * o(r, 0.1), boy: 0.9, k: 70, plastik: 0.7 }), t, g); t += 0.13 * g * o(r, 0.2) + 0.015; g *= 0.5; } return son(x, 0.6, 0.06); }],
  savur: [4, (r) => { const x = suz(gurultu(0.3, r), 'bp', (t) => 500 + 2600 * Math.sin(Math.min(1, t / 0.24) * 3.1416) * o(r, 0.01), 1.3); for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] *= Math.sin(3.1416 * Math.min(1, u * 1.15)) ** 2; } ekle(x, birim(kipler(0.25, [[3100 * o(r, 0.05), 1, 22], [4700, 0.5, 30]], r)), 0.05, 0.03); return son(x, 0.75, 0.05); }],
  bicakVur: [3, (r) => son(doyur(kat(0.26, [[nefes(r, 0.1, 'lp', 1300 * o(r, 0.1), 0.8, 0.0008, 46), 0, 0.9], [nefes(r, 0.05, 'bp', 3600, 1, 0.002, 90), 0.004, 0.45], [tok(0.16, 210, 82, 34), 0, 0.8]]), 1.6))],
  bicakDuvar: [3, (r) => son(kat(0.4, [[nefes(r, 0.03, 'hp', 2600, 0.7, 0.0002, 190), 0, 0.7], [birim(kipler(0.38, [[2240 * o(r, 0.03), 1, 17], [3630, 0.7, 22], [5420, 0.4, 32]], r)), 0, 0.7], [tok(0.05, 320, 180, 80), 0, 0.4]]), 0.85)],
  silahDus: [3, (r) => son(kat(0.55, [[tikirti(r, { f: 1100, boy: 1.8, k: 60 }), 0, 1], [tikirti(r, { f: 1500, boy: 1.3 }), 0.1 * o(r, 0.2), 0.6], [tikirti(r, { f: 1900, boy: 1 }), 0.19 * o(r, 0.15), 0.35], [tok(0.12, 130, 70, 36), 0, 0.6]]))],
};

// --- arayüz
const ARAYUZ = {
  dugme: [2, (r) => son(kat(0.07, [[birim(kipler(0.06, [[1180, 1, 120], [2360, 0.4, 170]], r)), 0, 0.8], [nefes(r, 0.01, 'bp', 3000, 1, 0.0003, 500), 0, 0.4]]), 0.5)],
  satin: [1, (r) => son(kat(0.5, [[tikirti(r, { f: 2000, boy: 0.9 }), 0, 0.6], [can(r, 0.4, 587, 12, 0.5), 0.02, 0.4], [can(r, 0.4, 880, 11, 0.6), 0.09, 0.45]]), 0.7)],
  geriSat: [1, (r) => son(kat(0.45, [[tikirti(r, { f: 1700, boy: 1 }), 0, 0.5], [can(r, 0.35, 880, 13, 0.5), 0.02, 0.4], [can(r, 0.35, 587, 12, 0.4), 0.09, 0.4]]), 0.65)],
  red: [1, (r) => son(kat(0.26, [[zarf(suz(ton(0.12, 155, 'testere'), 'lp', 900), 0.004, 26), 0, 0.8], [zarf(suz(ton(0.12, 131, 'testere'), 'lp', 800), 0.004, 24), 0.09, 0.8]]), 0.55)],
  menuAc: [1, (r) => son(kat(0.3, [[surtunme(r, 0.26, 700, 0.8, 3000), 0, 0.7], [tikirti(r, { f: 2200, boy: 0.7 }), 0.17, 0.35]]), 0.55)],
  kalkanTak: [1, (r) => son(kat(0.7, [[tikirti(r, { f: 1300, boy: 1.4 }), 0, 0.6], [zarf(ton(0.6, (t) => 330 + 420 * Math.min(1, t * 5)), 0.03, 6), 0.03, 0.5], [can(r, 0.5, 1175, 9, 0.5), 0.17, 0.22]]), 0.75, 0.1)],
  telsizAc: [2, (r) => son(kat(0.09, [[nefes(r, 0.05, 'bp', 2300, 1.4, 0.001, 70), 0, 0.6], [birim(kipler(0.05, [[1750, 1, 90]], r)), 0, 0.4]]), 0.4)],
  telsizKapat: [2, (r) => son(kat(0.12, [[nefes(r, 0.1, 'bp', 1900, 1.1, 0.003, 42), 0, 0.7]]), 0.35)],
};

// --- Nova ve raunt
const islem = (sn, f0, adim) => (r) => { // kurma boyunca süren iş sesi: sık tıkırtı + yavaş yükselen uğultu
  const x = bos(sn); ekle(x, zarf(suz(ton(sn, (t) => f0 * 2 ** (0.8 * t / sn), 'ucgen'), 'lp', 1400), 0.25, 0), 0, 0.22); let t = 0.02, i = 0;
  while (t < sn - 0.12) { ekle(x, tikirti(r, { f: 1900 * o(r, 0.12), boy: 0.8 + 0.5 * r(), k: 80 }), t, 0.5 + 0.4 * r()); if (i % 3 === 2) ekle(x, birim(kipler(0.12, [[f0 * 4 * 2 ** (0.8 * t / sn), 1, 34]], r)), t + 0.05, 0.4); t += adim * o(r, 0.25); i++; }
  return son(x, 0.75, 0.08);
};
const NOVA = {
  // düğmeli kapı (kepenk): düğme, 1,5 sn'lik iniş / kalkış (motor + zincir + dilim takırtısı), yere vuruş, sıkışma, ezilme, kırılma
  kepenkBas: [2, (r) => son(kat(0.3, [[tikirti(r, { f: 1300, boy: 1.7, k: 60 }), 0, 1], [tok(0.12, 220, 110, 34), 0, 0.7], [tikirti(r, { f: 2100, boy: 1 }), 0.075, 0.5], [zarf(ton(0.18, 740), 0.004, 18), 0.05, 0.22]]), 0.8)],
  kepenkRed: [1, (r) => son(kat(0.24, [[tikirti(r, { f: 800, boy: 1.7, k: 90, plastik: 0.6 }), 0, 1], [zarf(suz(ton(0.14, 140, 'testere'), 'lp', 800), 0.004, 24), 0.03, 0.6]]), 0.6)],
  kepenkIn: [2, (r) => kepenkYol(r, 1)],
  kepenkKalk: [2, (r) => kepenkYol(r, -1)],
  kepenkVur: [2, (r) => { const x = bos(1.6); ekle(x, doyur(kat(0.7, [[tok(0.7, 150, 38, 7), 0, 1], [nefes(r, 0.4, 'lp', supur(2600, 200, 24), 0.7, 0.001, 14), 0, 0.8]]), 1.9), 0, 1); ekle(x, birim(kipler(1.5, [[118 * o(r, 0.03), 1, 4], [197, 0.7, 5], [331, 0.55, 6.5], [563, 0.4, 9], [921, 0.25, 13]], r)), 0, 0.55); for (let i = 0; i < 6; i++) ekle(x, tikirti(r, { f: 900 + r() * 900, boy: 1.6, k: 50 }), 0.03 + i * 0.045 * o(r, 0.4), 0.42 * 0.75 ** i); return son(x, 0.92, 0.3); }],
  kepenkTak: [2, (r) => son(kat(0.8, [[doyur(tok(0.3, 190, 70, 16), 1.7), 0, 0.9], [cin(r, 0.6, 410 * o(r, 0.05), 11), 0, 0.5], [surtunme(r, 0.4, 1500, 1.4, 700), 0.03, 0.5], [tikirti(r, { f: 1000, boy: 1.8 }), 0.12, 0.6], [tikirti(r, { f: 1200, boy: 1.6 }), 0.2, 0.45]]), 0.9, 0.12)],
  kepenkEz: [2, (r) => son(kat(0.9, [[birim(kipler(0.85, [[173 * o(r, 0.05), 1, 6], [291, 0.8, 8], [467, 0.6, 10], [1010, 0.3, 16]], r)), 0, 0.8], [doyur(tok(0.3, 210, 80, 18), 1.6), 0, 0.8], [zarf(suz(ton(0.5, (t) => 300 + 160 * Math.sin(t * 31), 'testere'), 'bp', 900, 1.6), 0.03, 8), 0.05, 0.35]]), 0.85, 0.15)],
  kepenkKir: [1, (r) => { const x = bos(2.2); ekle(x, doyur(kat(0.8, [[tok(0.8, 170, 34, 6), 0, 1], [nefes(r, 0.6, 'lp', supur(5200, 240, 12), 0.7, 0.001, 8), 0, 0.95]]), 2), 0, 1); ekle(x, birim(kipler(1.8, [[141, 1, 3.6], [233, 0.8, 4.4], [389, 0.6, 5.6], [702, 0.4, 8]], r)), 0, 0.5); for (let i = 0; i < 11; i++) ekle(x, tikirti(r, { f: 700 + r() * 1500, boy: 1.9, k: 34, sn: 0.3 }), 0.12 + r() * 1.2, 0.5 * (1 - i / 16)); return son(x, 0.95, 0.4); }],
  novaBip: [1, (r) => son(kat(0.26, [[nefes(r, 0.01, 'hp', 3000, 0.7, 0.0002, 500), 0, 0.3], [can(r, 0.25, 1244, 19, 0.6), 0, 0.8], [tok(0.08, 240, 150, 50), 0, 0.4]]), 0.8)],
  novaKurSur: [1, islem(4, 165, 0.21)], 
  novaCozBas: [1, (r) => son(kat(1.25, [[tikirti(r, { f: 1700, boy: 1.6 }), 0, 0.9], [tok(0.25, 210, 90, 16), 0, 0.6], [tikirti(r, { f: 2700, boy: 1 }), 0.16, 0.6], [tikirti(r, { f: 3100, boy: 1 }), 0.3, 0.6], [zarf(suz(ton(0.8, supur(330, 990, 2.2), 'ucgen'), 'lp', 2600), 0.02, 3.4), 0.12, 0.45], [can(r, 0.8, 988, 6, 0.6), 0.42, 0.55]]), 0.9)], // çözme başlangıcı: bir kez çalar; sürerken de bırakılınca da başka ses yok
  novaKur: [1, (r) => son(kat(1.8, [[tikirti(r, { f: 1100, boy: 1.9 }), 0, 0.9], [tok(0.6, 120, 48, 8), 0, 0.8], [can(r, 1.6, 587, 3.6, 0.6), 0.08, 0.4], [can(r, 1.5, 622, 3.4, 0.6), 0.22, 0.42], [can(r, 1.4, 1175, 4, 0.8), 0.36, 0.3], [birim(zarf(suz(gurultu(1.4, r), 'bp', (t) => 500 + 2600 * t, 2), 0.3, 3)), 0.05, 0.16]]), 0.88, 0.4)],
  novaCoz: [1, (r) => son(kat(1.9, [[tikirti(r, { f: 1700, boy: 1.3 }), 0, 0.8], [zarf(ton(0.9, supur(880, 110, 4)), 0.004, 4.5), 0, 0.42], [can(r, 1.5, 440, 3.4, 0.6), 0.3, 0.36], [can(r, 1.5, 587, 3.2, 0.6), 0.42, 0.36], [can(r, 1.4, 880, 3.2, 0.7), 0.54, 0.34]]), 0.88, 0.4)],
  novaYuksel: [1, (r) => { const sn = 2.4, x = bos(sn); ekle(x, suz(ton(sn, (t) => 90 * 2 ** (t * 1.5), 'testere'), 'lp', (t) => 400 + 2600 * t / sn, 1.2), 0, 0.4); ekle(x, suz(gurultu(sn, r), 'bp', (t) => 400 * 2 ** (t * 1.6), 2.4), 0, 0.9); for (let i = 0; i < x.length; i++) x[i] *= (i / x.length) ** 2; return son(x, 0.8, 0.02); }],
  novaPatla: [1, (r) => [0, 1].map((k) => { const x = bos(4.2), q = rng(tohumla('novaPatla', k)); ekle(x, basinc(0.05, 0.004), 0, 1); ekle(x, tok(2.6, 105, 24, 1.7, 0.003), 0, 1); ekle(x, birim(zarf(suz(gurultu(3.4, q), 'lp', supur(6500, 160, 3.2), 0.6), 0.004, 1.9)), 0, 1); ekle(x, birim(zarf(suz(gurultu(4, q), 'lp', 260), 0.25, 1)), 0.1, 0.45); for (let i = 0; i < 26; i++) ekle(x, nefes(q, 0.05, 'bp', 700 + q() * 2800, 1.2, 0.0006, 90), 0.25 + q() * q() * 3, 0.16 * q()); ekle(x, birim(kipler(3.5, [[1175, 1, 1.6], [1244, 0.8, 1.7], [1865, 0.5, 2.2]], q)), 0.02, 0.1); return son(doyur(birim(x), 2.2), 0.97, 1); })],
  kureAl: [1, (r) => son(kat(0.9, [[surtunme(r, 0.4, 900, 1.4, 4200), 0, 0.4], [can(r, 0.7, 740, 6, 0.9), 0.16, 0.45], [can(r, 0.6, 1109, 6, 0.9), 0.24, 0.4]]), 0.75, 0.2)],
  rauntBas: [1, (r) => son(kat(2, [[doyur(tok(0.9, 92, 41, 6), 1.5), 0, 0.8], [can(r, 1.9, 293.7, 2.6, 0.5), 0.01, 0.5], [can(r, 1.8, 440, 2.8, 0.5), 0.02, 0.32], [nefes(r, 0.4, 'lp', 900, 0.7, 0.01, 11), 0, 0.3]]), 0.85, 0.5)],
  evreBas: [1, (r) => son(kat(0.9, [[tikirti(r, { f: 1300, boy: 1.6 }), 0, 0.7], [tok(0.4, 130, 58, 12), 0, 0.7], [can(r, 0.8, 587, 6, 0.7), 0.01, 0.45], [can(r, 0.7, 880, 6, 0.7), 0.06, 0.35]]), 0.85, 0.2)],
  rauntAl: [1, (r) => son(kat(2.4, [[tok(0.6, 100, 46, 8), 0, 0.6], ...[[293.7, 0], [370, 0.13], [440, 0.26], [587.3, 0.39]].map(([f, an]) => [can(r, 2, f, 2.4, 0.6), an, 0.42]), [can(r, 1.8, 1174.7, 3, 0.8), 0.42, 0.16]]), 0.85, 0.6)],
  rauntVer: [1, (r) => son(kat(2.3, [[tok(0.9, 90, 36, 6), 0, 0.7], ...[[440, 0], [392, 0.17], [311.1, 0.34], [293.7, 0.54]].map(([f, an]) => [can(r, 1.7, f / 2, 2.6, 0.35), an, 0.46])]), 0.82, 0.6)],
  macAl: [1, (r) => son(kat(4, [[tok(1.2, 90, 36, 4), 0, 0.7], ...[[293.7, 0], [440, 0.16], [587.3, 0.32], [740, 0.5], [880, 0.7], [1174.7, 0.9]].map(([f, an]) => [can(r, 3, f, 1.4, 0.6), an, 0.36]), [can(r, 3, 146.8, 1.2, 0.3), 0.9, 0.5]]), 0.86, 1)],
  macVer: [1, (r) => son(kat(3.6, [[tok(1.4, 80, 32, 3.4), 0, 0.8], ...[[293.7, 0], [261.6, 0.3], [233.1, 0.6], [196, 0.95]].map(([f, an]) => [can(r, 2.6, f, 1.5, 0.3), an, 0.42])]), 0.82, 1)],
  sonSn: [1, (r) => son(kat(0.4, [[can(r, 0.38, 740, 13, 0.4), 0, 0.7], [can(r, 0.3, 740, 14, 0.4), 0.11, 0.5]]), 0.65, 0.08)],
  gurle: [2, (r) => { const x = suz(suz(gurultu(5.5, r), 'lp', 260, 0.6), 'lp', 180, 0.6); let e = 0, z = 0; for (let i = 0; i < x.length; i++) { const t = i / 44100; if (r() < 0.00012) z = 1; z *= 0.99996; e += (z - e) * 0.0006; x[i] *= Math.min(1, t * 2.4) * (Math.exp(-0.75 * t) + e * 1.6 * Math.exp(-0.5 * t)); } return son(x, 0.85, 1); }],
  kor: [1, (r) => son(kat(1.6, [[nefes(r, 0.2, 'hp', 1800, 0.7, 0.0004, 22), 0, 0.8], [birim(kipler(1.5, [[3150, 1, 2.4], [3161, 0.7, 2.6], [4720, 0.3, 3.4]], r)), 0, 0.35]]), 0.85, 0.4)],
};

// --- görünüm tınıları (skinler.js ses.tini) ve karakter imzaları (konuşmadan önceki kısa işaret)
const TINI = {
  tini_can: [2, (r) => olcekle(can(r, 0.45, 587, 11, 0.8), 0.4)], tini_cam: [2, (r) => son(kat(0.45, [[birim(kipler(0.42, [[2637, 1, 11], [3951, 0.6, 15], [5274, 0.4, 21]], r)), 0, 0.8], [nefes(r, 0.02, 'hp', 5000, 0.7, 0.0003, 260), 0, 0.3]]), 0.3)],
  tini_seramik: [2, (r) => son(kipler(0.2, [[1390, 1, 38], [2230, 0.7, 46], [3480, 0.4, 62]], r), 0.38)], tini_yutan: [2, (r) => son(kat(0.6, [[doyur(zarf(ton(0.55, supur(260, 44, 9)), 0.004, 7), 2.4), 0, 0.8], [birim(zarf(suz(gurultu(0.5, r), 'lp', supur(1800, 120, 9), 1.6), 0.08, 7)), 0, 0.4]]), 0.45, 0.1)],
};
const IMZA = { poyraz: [880, 1320, 'h'], kor: [220, 165, 'a'], fitil: [660, 990, 't'], vektor: [523, 784, 's'], esik: [185, 196, 'a'], maresal: [294, 392, 't'], mercan: [698, 1047, 's'], perde: [1244, 932, 's'], yas: [415, 392, 'h'], omurgakiran: [110, 82, 'a'], tebdil: [247, 370, 'h'], cakin: [784, 1175, 't'], tutsu: [330, 494, 'h'], yildiray: [147, 220, 'a'], sarkac: [587, 440, 't'], tunc: [131, 98, 'a'], siper: [196, 131, 't'], ebru: [349, 523, 'h'], fener: [262, 392, 'a'] };
const IMZA_SES = Object.fromEntries(Object.entries(IMZA).map(([k, [a, b, t]]) => ['imza_' + k, [1, (r) => { const x = bos(0.55), ek = t === 'h' ? surtunme(r, 0.4, a * 1.5, 1.6, b * 3) : t === 'a' ? nefes(r, 0.4, 'lp', 700, 0.8, 0.02, 12) : t === 't' ? tikirti(r, { f: a * 3, boy: 0.9 }) : birim(kipler(0.4, [[a * 4, 1, 14], [b * 4, 0.7, 16]], r)); ekle(x, can(r, 0.4, a, 13, 0.6), 0, 0.5); ekle(x, can(r, 0.4, b, 11, 0.6), 0.09, 0.5); ekle(x, ek, 0, 0.35); return son(x, 0.6, 0.12); }]]));

export const KITAP = { ...VURUS, ...OLUM, ...SERI_SES, ...AYAK, ...FIZIK, ...ARAYUZ, ...NOVA, ...TINI, ...IMZA_SES };
export const ZEMINLER = Object.keys(ZEMIN);
// Bir sesin bütün çeşitleri: [[kanal, ...], ...]
export function sesUret(ad) { const q = KITAP[ad]; if (!q) return null; return Array.from({ length: q[0] }, (_, i) => { const x = q[1](rng(tohumla(ad, i)), i); return Array.isArray(x) ? x : [x]; }); }
