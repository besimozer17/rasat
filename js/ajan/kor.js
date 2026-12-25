import { Yuzey, M, TAKIM_MAL, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, KOL_Y, BACAK_Y, GOVDE_Y, basKoy, sakalKoy, boyunKoy, sacKep, tutam, elKoy, botKoy, giysi, isaretKoy, kolY, yirtik } from './ortak.js';
import { yuzCiz } from './doku.js';
// KOR: içten yanan köz. Soğumuş lav kabuğu, çatlaklardan sızan kızıl ışık, yanık uçlu palto.
// Yüz: köşeli geniş çene, ağır kaş kemiği, geniş burun, koyu ten; şakaktan çeneye inen ışıyan köz çatlakları, kısa gür sakal
const catlaklar = (x, X, Y) => { x.lineJoin = 'round'; for (const [w, P] of [[5, [[0.21, 1.735], [0.165, 1.712], [0.15, 1.688], [0.118, 1.66], [0.128, 1.64], [0.1, 1.622]]], [3.4, [[0.15, 1.688], [0.19, 1.67], [0.2, 1.648]]], [3, [[0.118, 1.66], [0.085, 1.65]]], [4.2, [[-0.05, 1.742], [-0.062, 1.725], [-0.04, 1.712]]], [2.8, [[-0.062, 1.725], [-0.1, 1.718]]], [3.6, [[-0.2, 1.66], [-0.165, 1.645], [-0.15, 1.622]]]]) { x.lineWidth = w; x.beginPath(); P.forEach(([s, y], i) => (i ? x.lineTo(X(s), Y(y)) : x.moveTo(X(s), Y(y)))); x.stroke(); } };
const YUZ = { cene: 1.24, kose: 1, ceneUcu: 1.6, en: 1.08, elma: 1.3, burun: 1.15, burunEn: 1.4, kemer: 0.5, kasKemik: 2.6, cukur: 1.35, dudakKal: 1.6, gozU: 0.07, ceneY: -3, tepe: -3,
  ten: '#75452c', golge: '#1c0b07', kas: '#120907', kasKal: 8, kasEgim: 6, kasKavis: 6, goz: '#ff9a2a', gozAk: '#d8c4b0', gozEn: 27, gozBoy: 10, egim: 1.5, gozIsik: 0.9, dudak: '#7a4034', dudakBoy: 8.5, agizEn: 27, gulus: -2, allik: 0.06, sac: '#140b09', sacGuc: 0.7,
  boya(x, X, Y) { x.strokeStyle = '#1a0806'; x.globalAlpha = 0.8; x.save(); x.translate(1.5, 1.5); catlaklar(x, X, Y); x.restore(); x.strokeStyle = '#ff6a1e'; x.globalAlpha = 1; catlaklar(x, X, Y); }, isik: catlaklar };
const kz = kolYuzey(1.12, 1.12), bz = bacakYuzey(1.04), gz = govdeYuzey({ omuz: 1.1, gogus: 1.1, bel: 1.0, kas: 1.2, boyun: 1.12, kalca: 0.96 }), hz = basYuzey(YUZ);
const ten = M('#75452c', 'ten', 0.6), sac = M('#1a0f0d', 'sac', 0.5), bordo = M('#7a1826', 'deri', 0.42), koyuB = M('#430d18', 'deri', 0.5), siyah = M('#1b1719', 'deri', 0.55), lav = M('#2c2526', 'catlak', 0.5, 0, 1.5), koz = M('#ff5416', 'seramik', 0.5, 0, 1.7), kumas = M('#2a2326', 'kumas', 0.85), altin = M('#c98a4a', 'metal', 0.3, 0.9);
// yanık metal: çelikten mavi-kahve ısı lekesine
const yanik = { ...M('#8a8a90', 'metal', 0.32, 0.92), r: (x, y, z) => { const n = 0.5 + 0.5 * Math.sin(y * 46 + x * 60 + Math.sin(z * 70) * 1.6); return karis(karis([0.30, 0.29, 0.30], [0.16, 0.2, 0.42], yum(0.45, 0.75, n)), [0.36, 0.14, 0.05], yum(0.72, 1, n)); } };
const ucSac = { ...sac, r: (x, y, z) => karis([0.05, 0.018, 0.012], [1, 0.22, 0.03], yum(1.8, 1.87, y + z * 0.45) * 0.95), i: (x, y, z) => 0.5 * yum(1.83, 1.9, y + z * 0.45) };
const palto = new Yuzey([[0.16, 0.315, 0.25, 0.39, 0, 0.05], [0.42, 0.262, 0.21, 0.29, 0, 0.024], [0.66, 0.222, 0.175, 0.215, 0, 0.008], [0.86, 0.192, 0.14, 0.16], [1.03, 0.166, 0.118, 0.122]]);
const korUc = { ...M('#ff5416', 'seramik', 0.6, 0, 1.1), r: (x, y, z) => { const n = 0.5 + 0.5 * Math.sin(x * 61 + z * 47 + Math.sin(y * 90) * 1.7); return karis([0.05, 0.012, 0.008], [1, 0.16, 0.02], yum(0.3, 0.85, n)); }, i: (x, y, z) => 1.5 * yum(0.35, 0.9, 0.5 + 0.5 * Math.sin(x * 61 + z * 47 + Math.sin(y * 90) * 1.7)) };
const yanikPalto = { ...bordo, r: (x, y, z) => { const e = 0.4 + 0.03 * Math.sin(x * 40 + z * 31), t = yum(e + 0.1, e - 0.06, y); return karis(renk('#7a1826'), [0.012, 0.008, 0.009], t); } };
const yaka = new Yuzey([[1.43, 0.175, 0.105, 0.122, 0, 0.004], [1.5, 0.128, 0.105, 0.112, 0, 0.012], [1.6, 0.165, 0.13, 0.14, 0, 0.026]]);
export default {
  kimlik: 'kor', kz, efekt: 'koz', catlak: '#ff4a10', susler: { ek: { ust: 'kok', p: [0, 0.95, 0.12] }, hale1: { ust: 'gogus', p: [0.2, 1.5, 0.02] } },
  yuz: yuzCiz(YUZ),
  eldiven: () => ({ mal: siyah, parmakMal: lav, ust: yanik, kalin: 1.08 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: (u, y) => 0.008 + 0.005 * can(y + 0.27, 0.03) + 0.004 * can(y + 0.2, 0.02), mal: yan === 'R' ? bordo : siyah, ag: kolAg });
    // yanık metal önkol: üst üste binen üç kabuk, aralarından köz
    o.loft(kz, { y: [-0.505, -0.5, -0.4, -0.31, -0.3], dil: 12, off: (u, y) => (y < -0.5 || y > -0.305 ? 0.006 : 0.013), mal: lav, ag: 'onkol' });
    [[-0.5, -0.425], [-0.435, -0.355], [-0.37, -0.275]].forEach(([a, b], i) => o.yama(kz, { u: [0.02, 0.52], y: [a, b], nu: 6, nv: 2, off: 0.012 + i * 0.002, kal: 0.012 + i * 0.002, mal: yanik, ag: 'onkol', sekil: (s, t) => [s, t + (t - 0.4) * 0.5 * (1 - Math.abs(2 * s - 1))], enCok: i === 1 ? 2 : 1 }));
    o.serit(kz, [[0.02, -0.42], [0.27, -0.4], [0.52, -0.42]], { en: 0.01, off: 0.0165, mal: koz, ag: 'onkol', n: 6 });
    if (!o.birinci) { if (yan === 'L') { o.yama(kz, { u: [0, 0.5], y: [-0.12, 0.042], nu: 6, nv: 4, off: 0.018, kal: 0.022, mal: yanik, ag: kolAg, sekil: (s, t) => [s, t + (1 - t) * 0.5 * Math.abs(s - 0.5)] }); for (let i = 0; i < 3; i++) o.serit(kz, [[0.17 + i * 0.05, -0.052], [0.18 + i * 0.045, 0.0]], { en: 0.009, off: 0.0425, mal: koz, ag: kolAg }); } isaretKoy(o, kz, 0.02, -0.15); }
  },
  beden(o, kat) {
    if (o.sev < 2) giysi(o, gz, kumas, { off: (u, y) => 0.003 - 0.03 * yum(0.99, 0.93, y) }); else o.loft(gz, { y: [0.86, 1.0, 1.15, 1.32, 1.43, 1.47], dil: 18, off: 0.014, mal: { ...bordo, r: (x, y, z) => (y < 1.0 || (z < -0.02 && Math.abs(x) < 0.07) ? kumas.r : bordo.r) }, ag: govdeAg, kapak: [1, 0] });
    if (o.sev < 2) o.loft(gz, { y: [1.0, 1.08, 1.16, 1.24, 1.32, 1.385, 1.43, 1.465], dil: 18, u: [0.09, 0.91], off: 0.016, mal: bordo, ag: govdeAg });
    // göğüs: çatlak kabuk + köz yarığı
    o.yama(gz, { u: [-0.12, 0.12], y: [1.16, 1.43], nu: 6, nv: 5, off: 0.006, kal: 0.018, mal: lav, ag: govdeAg, sekil: (s, t) => [0.5 + (s - 0.5) * (0.5 + 0.5 * t), t] }); o.serit(gz, [[0.005, 1.18, 0.004], [-0.012, 1.24, 0.016], [0.012, 1.3, 0.02], [-0.006, 1.36, 0.014], [0.012, 1.415, 0.004]], { off: 0.0255, mal: koz, ag: govdeAg, enCok: 2 });
    for (const s of [-1, 1]) { o.yama(gz, { u: s > 0 ? [0.085, 0.215] : [-0.215, -0.085], y: [1.0, 1.44], nu: 3, nv: 6, off: 0.017, kal: 0.011, mal: siyah, ag: govdeAg, kose: 0.05, enCok: 1 }); o.serit(gz, [[s * 0.082, 1.0], [s * 0.085, 1.2], [s * 0.085, 1.44]], { en: 0.007, off: 0.031, mal: altin, ag: govdeAg, n: 5, enCok: 0 }); o.serit(gz, [[s * 0.3, 1.02], [s * 0.3, 1.2], [s * 0.36, 1.36]], { en: 0.005, off: 0.018, mal: koyuB, ag: govdeAg, n: 5, enCok: 0 }); }
    o.yama(gz, { u: [0.4, 0.6], y: [1.12, 1.4], nu: 4, nv: 4, off: 0.017, kal: 0.014, mal: lav, ag: govdeAg, sekil: (s, t) => [0.5 + (s - 0.5) * (0.4 + 0.6 * t), t] });
    // kemer + enerji tüpleri
    o.loft(gz, { y: [0.985, 0.995, 1.035, 1.045], dil: 16, off: (u, y) => (y > 0.99 && y < 1.04 ? 0.03 : 0.022), mal: siyah, ag: govdeAg }); o.otur(gz, 0, 1.015, 0.03, () => o.levha([[0, -0.032], [0.04, 0], [0, 0.032], [-0.04, 0]], 0.016, { mal: altin, ag: 'kok' }));
    for (const u of [0.12, 0.17, -0.12, -0.17]) o.otur(gz, u, 1.005, 0.044, () => { o.boru([[0, -0.04, 0, 0.011], [0, 0.035, 0, 0.011]], { dil: 7, mal: koz, ag: 'kok', enCok: 1 }); for (const y of [-0.044, 0.038]) o.yer({ p: [0, y, 0] }, () => o.blok(0.028, 0.014, 0.028, { mal: yanik, ag: 'kok', enCok: 0 })); });
    // yanık uçlu yırtmaçlı palto (önü açık)
    o.oynak(dalga(0.9, 0.25, [0.016, 0.006, 0.05]), () => { for (const [a, b] of [[0.13, 0.485], [0.515, 0.87]]) yirtik(o, palto, { u: [a, b], ust: 1.01, alt: 0.2, dis: 0.13, nu: 17, nv: 7, mal: yanikPalto, arkaMal: M('#2a0a10', 'kumas', 0.9), uc: korUc, ag: etekAg(0.55) }); });
    boyunKoy(o, gz, ten, 1.46); o.loft(yaka, { y: [1.43, 1.5, 1.59], dil: 14, u: [0.12, 0.88], off: (u, y) => 0.012 * yum(1.5, 1.6, y) * can(u - 0.5, 0.2), mal: bordo, arkaMal: siyah, ag: (x, y) => (y > 1.53 ? ['gogus', 0.65, 'boyun', 0.35] : ['gogus', 1]), cift: true });
    // sağ omuz: soğumuş lav sırtı (yukarı ve dışa açılan kabuklar)
    [[0.01, 0.26, -0.3, 1.5], [0.075, 0.23, -0.68, 1.3], [0.12, 0.18, -1.08, 1.1]].forEach(([x, L, a, w], i) => o.yer({ p: [0.165 + x, 1.455 - i * 0.03, 0.01 + i * 0.01], r: [0, 0.45, 0] }, () => o.yer({ r: [0, 0, a] }, () => { o.levha([[-0.075 * w, -0.03], [0.07 * w, -0.03], [0.082 * w, L * 0.4], [0.03, L * 0.62], [0.045, L], [-0.012, L * 0.72], [-0.05, L * 0.86], [-0.08 * w, L * 0.36]], 0.04, { mal: lav, ag: ['kopruR', 'ustkolR'][i > 0 ? 1 : 0], pah: 0.008 }); o.yer({ p: [0, 0.03, i === 2 ? 0.021 : -0.021] }, () => o.blok(0.09 * w, 0.01, 0.004, { mal: koz, ag: ['kopruR', 'ustkolR'][i > 0 ? 1 : 0], pah: 0.001, enCok: 1 })); })));
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, siyah, { ust: yanik, parmakMal: lav, kalin: 1.08 }); });
      o.bacak(yan, () => {
        o.loft(bz, { y: BACAK_Y, dil: 12, off: 0.004, mal: kumas, ag: bacakAg }); 
        o.yama(bz, { u: [-0.2, 0.2], y: [0.15, 0.55], nu: 5, nv: 6, off: 0.012, kal: (s, t) => 0.012 + 0.016 * can(t - 0.86, 0.09), mal: lav, ag: (x, y) => ['baldir', 1], sekil: (s, t) => [0.5 + (s - 0.5) * (0.7 + 0.3 * Math.sin(t * 3)), t] });
        o.oynak([0, 0, 0, 0], () => { for (const [q, L] of [[-0.09, 0.09], [0, 0.13], [0.09, 0.09]]) o.otur(bz, q, 0.53, 0.024, () => o.levha([[-0.022, -0.04], [0.022, -0.04], [0.014, L * 0.4], [0, L], [-0.014, L * 0.4]], 0.02, { mal: lav, ag: 'baldir', pah: 0.006, enCok: 1 })); });
        o.loft(bz, { y: [0.09, 0.17, 0.27, 0.355, 0.37], dil: 11, off: 0.012, mal: siyah, ag: bacakAg }); for (const y of [0.2, 0.3]) o.loft(bz, { y: [y - 0.013, y + 0.013], dil: 11, off: 0.0165, mal: koyuB, ag: 'baldir', enaz: 6 });
        botKoy(o, { mal: siyah, taban: M('#141112', 'deri', 0.7), uc: yanik, en: 1.2, tabanY: 0.038 });
      });
    }
    basKoy(o, hz, kat, ten); const cz = (u) => { const a = Math.abs(u); return ara(1.756, 1.70, yum(0.1, 0.18, a)) - 0.05 * yum(0.2, 0.25, a) - 0.05 * yum(0.3, 0.44, a); };
    // yanları kazınmış; alından enseye alev ibiği (uçları köz)
    sacKep(o, hz, cz, (u, t) => 0.0055 + 0.009 * yum(0.1, 0.03, Math.abs(Math.abs(u) - (Math.abs(u) > 0.25 ? 0.5 : 0))) * Math.min(1, t * 3), sac, { nu: 18, nv: 4 });
    const koyuS = { ...sac, r: (x, y, z) => karis([0.02, 0.009, 0.007], [0.5, 0.1, 0.02], yum(1.585, 1.545, y) * 0.7) }; sakalKoy(o, hz, koyuS, { kal: 0.013, lif: 0.0025, nu: 18, nv: 4 });
    [[-0.07, 1.768, 0.07, 0.0], [-0.056, 1.778, 0.105, 0.012], [-0.035, 1.785, 0.13, 0.03], [0.0, 1.79, 0.14, 0.05], [0.035, 1.784, 0.13, 0.065], [0.066, 1.765, 0.11, 0.075], [0.088, 1.735, 0.085, 0.07], [0.096, 1.7, 0.06, 0.05]].forEach(([z, y, h, gz2], i) => { const x = (i % 2 ? 0.006 : -0.006); o.boru([[0, y - 0.012, z, 0.021, 0.024], [x, y + h * 0.38, z + gz2 * 0.25, 0.016, 0.026], [-x * 1.6, y + h * 0.72, z + gz2 * 0.65, 0.01, 0.016], [x * 1.5, y + h, z + gz2 * 1.15, 0.001, 0.001]], { dil: 5, mal: ucSac, ag: 'bas', ref: [0, 0, 1], uv: [1, 1], enCok: i % 2 ? 3 : 1 }); });
  },
};
