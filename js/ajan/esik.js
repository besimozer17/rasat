import { Yuzey, M, TAKIM_MAL, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, KOL_Y, BACAK_Y, BACAK_TAM, GOVDE_Y, basKoy, boyunKoy, sacKep, tutam, elKoy, botKoy, giysi, isaretKoy, kolY } from './ortak.js';
import { yuzCiz } from './doku.js';
// EŞİK: yarı gölge varlık. Yüzsüz bronz maske, gövdeden kopup birleşen siyah seramik kabuklar, soluk kızıl çekirdek.
const kz = kolYuzey(0.9, 0.98), bz = bacakYuzey(0.9), gz = govdeYuzey({ omuz: 1.0, gogus: 1.0, bel: 0.82, kalca: 0.9 }), hz = basYuzey({ duz: 1, en: 0.96 });
const hic = M('#3a3048', 'kumas', 0.8, 0, 0, -0.5), hicT = M('#352c44', 'kumas', 0.8), ser = M('#3a3744', 'seramik', 0.12), serA = M('#5a5468', 'seramik', 0.16), bronz = M('#8a5a2a', 'metal', 0.24, 0.95), bronzK = M('#5a3820', 'metal', 0.38, 0.9), kizil = M('#ff3a34', 'seramik', 0.4, 0, 1.3), kristal = M('#2a1830', 'seramik', 0.08, 0.2, 0.12), karaK = M('#0c090f', 'kumas', 0.95);
const maske = new Yuzey([[1.505, 0.012, 0.05, 0.02, 0, -0.045], [1.55, 0.036, 0.07, 0.03, 0, -0.035], [1.61, 0.06, 0.088, 0.05, 0, -0.018], [1.67, 0.074, 0.094, 0.06, 0, -0.008], [1.73, 0.077, 0.088, 0.07, 0, -0.004], [1.79, 0.062, 0.062, 0.05, 0.006, -0.004], [1.835, 0.03, 0.028, 0.02, 0.016, 0]], (u, y) => { const a = Math.abs(u); return 0.013 * can(u, 0.014) - 0.009 * can(a - 0.07, 0.03) * can(y - 1.672, 0.012) + 0.007 * can(a - 0.075, 0.05) * can(y - 1.697, 0.006) - 0.004 * can(a - 0.05, 0.012) * can(y - 1.6, 0.03); });
const pelerin = new Yuzey([[0.42, 0.27, 0.16, 0.34, 0, 0.04], [0.7, 0.245, 0.15, 0.26, 0, 0.03], [1.05, 0.215, 0.14, 0.18, 0, 0.02], [1.3, 0.225, 0.14, 0.15, 0, 0.01], [1.44, 0.16, 0.1, 0.12, 0, 0.008]]);
const parca = (w, h, e = 0) => [[-w * 0.5, h * 0.1], [-w * 0.1 + e, -h * 0.62], [w * 0.5, h * 0.02], [w * 0.36, h * 0.38], [-w * 0.32, h * 0.42]];
export default {
  kimlik: 'esik', kz, efekt: 'golge', catlak: '#ff3a34', kesiciYuz: 1, susler: { ek: { ust: 'gogus', p: [0, 1.38, 0.13] }, hale1: { ust: 'gogus', p: [0, 1.25, 0] }, hale2: { ust: 'kok', p: [0, 1.0, 0] } }, yuz: null,
  eldiven: () => ({ mal: hicT, parmakMal: ser, ust: bronzK, sivri: 1, kalin: 0.92 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: 0.002, mal: yan === 'L' && !o.birinci ? hic : hicT, ag: kolAg });
    [[-0.51, -0.4, 0.03, 0.47, 0.0], [-0.43, -0.31, 0.12, 0.6, 0.002], [-0.24, -0.13, 0.0, 0.45, 0]].forEach(([a, b, c, d, e], i) => o.oynak([0.02 + i * 0.008, 0.008, (i % 2 ? 0.02 : -0.016), 0.13 + i * 0.29 + (yan === 'L' ? 0.17 : 0)], () => o.yama(kz, { u: [c, d], y: [a, b], nu: 5, nv: 2, off: 0.005 + e, kal: 0.014, mal: i === 1 ? serA : ser, ag: i < 2 ? 'onkol' : 'ustkol', sekil: (s, t) => [s, t + (t > 0.5 ? 0.35 : -0.35) * (s - 0.5)] })));
    o.serit(kz, [[0.1, -0.41], [0.3, -0.395], [0.5, -0.415]], { en: 0.007, off: 0.006, mal: kizil, ag: 'onkol', n: 5 }); o.otur(kz, 0.25, -0.44, 0.02, () => o.kristal(0.012, 0.055, { mal: kristal, ag: 'onkol', enCok: 0 }));
    if (!o.birinci) isaretKoy(o, kz, 0.018, -0.105);
  },
  beden(o, kat) {
    giysi(o, gz, hicT, { off: 0 });
    // göğüs: çekirdek yuvası çevresinde kırık kabuklar
    o.otur(gz, 0, 1.31, 0.006, () => { o.kristal(0.026, 0.085, { mal: kizil, ag: 'gogus' }); for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.3; o.oynak([Math.sin(a) * 0.02, Math.cos(a) * 0.02, -0.02, 0.1 + i * 0.137], () => o.yer({ p: [Math.sin(a) * 0.072, Math.cos(a) * 0.072, 0.002], r: [0, 0, -a + Math.PI] }, () => o.levha(parca(0.075, 0.085, 0.01), 0.022, { mal: i % 3 === 1 ? serA : ser, ag: 'gogus', pah: 0.007 }))); } });
    [[0.17, 1.35, 0.15, 0.14, 0.5], [-0.18, 1.33, 0.14, 0.17, -0.4], [0.2, 1.2, 0.1, 0.13, 0.2], [-0.19, 1.17, 0.1, 0.12, -0.3], [0.03, 1.13, 0.1, 0.12, 0.1], [0.5, 1.36, 0.16, 0.18, 0], [0.42, 1.2, 0.11, 0.14, 0.3], [0.58, 1.18, 0.1, 0.14, -0.3], [0.1, 1.02, 0.1, 0.1, 0.2], [-0.1, 1.02, 0.1, 0.11, -0.2]].forEach(([u, y, w, h, d], i) => o.oynak((x, Y, z) => [x * 0.16, 0.012, (z > 0 ? 0.03 : -0.026), 0.05 + i * 0.093], () => o.otur(gz, u, y, 0.012, () => o.levha(parca(w, h, i % 2 ? 0.02 : -0.01), 0.02, { mal: i % 3 ? ser : serA, ag: y > 1.25 ? 'gogus' : y > 1.08 ? 'bel' : 'kok', pah: 0.007, enCok: i < 6 ? 2 : 1 }), d)));
    o.serit(gz, [[0.05, 1.24], [0.14, 1.17], [0.1, 1.08], [0.16, 0.98]], { en: 0.007, off: 0.003, mal: kizil, ag: govdeAg, n: 7 }); o.serit(gz, [[-0.06, 1.24], [-0.1, 1.14], [-0.2, 1.06]], { en: 0.006, off: 0.003, mal: kizil, ag: govdeAg, n: 5 });
    // parçalanan gölge pelerini
    o.oynak(dalga(1.2, 0.45, [0.018, 0.006, 0.05]), () => o.loft(pelerin, { y: [0.46, 0.6, 0.76, 0.92, 1.08, 1.24, 1.38, 1.44], dil: 11, u: [0.2, 0.8], off: (u, y) => 0.01 * Math.sin(u * 44) * yum(1.4, 0.8, y), mal: { ...M('#40304f', 'kumas', 0.85, 0, 0, -0.6) }, arkaMal: { ...M('#6a1c2a', 'kumas', 0.85, 0, 0, -0.6) }, ag: (x, y) => { const w = yum(1.3, 0.95, y); return ['gogus', 1 - w, 'kok', w * 0.6, 'ek', w * 0.4]; }, cift: true }));
    // omuz: asimetrik sivri kabuk demeti
    [[1, 0.2, 1.47, -0.75, 0.19, 0.24], [1, 0.25, 1.42, -1.25, 0.15, 0.2], [1, 0.16, 1.5, -0.35, 0.12, 0.2], [-1, 0.21, 1.45, -1.0, 0.16, 0.17], [-1, 0.25, 1.4, -1.6, 0.13, 0.14]].forEach(([s, x, y, a, w, h], i) => o.oynak([s * 0.035, 0.03, 0.0, 0.07 + i * 0.19], () => o.yer({ p: [s * x, y, 0.01], s: [s, 1, 1] }, () => o.yer({ r: [0, 0.5, 0] }, () => o.yer({ r: [0, 0, a] }, () => o.levha([[-w * 0.5, -0.05], [w * 0.45, -0.05], [w * 0.5, h * 0.35], [w * 0.08, h], [-w * 0.1, h * 0.55], [-w * 0.5, h * 0.4]], 0.026, { mal: i % 2 ? serA : ser, ag: i === 2 ? (s > 0 ? 'kopruR' : 'kopruL') : s > 0 ? 'ustkolR' : 'ustkolL', pah: 0.008 }))))));
    // yörüngedeki karanlık kristaller
    [[0.34, 1.52, 0.1, 0.022, 0.12], [-0.36, 1.3, 0.12, 0.018, 0.1], [0.12, 1.66, 0.33, 0.016, 0.09], [-0.22, 1.62, 0.26, 0.014, 0.075], [0.38, 1.12, 0.14, 0.015, 0.08]].forEach(([x, y, z, r, h], i) => o.yer({ p: [x, y, z], r: [0.3, i, 0.25 * (i % 2 ? 1 : -1)] }, () => { o.kristal(r, h, { mal: i % 2 ? kristal : ser, ag: 'hale1', dil: 5 }); if (i < 2) o.kristal(r * 0.4, h * 1.08, { mal: kizil, ag: 'hale1', dil: 4, enCok: 0 }); }));
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, hicT, { ust: bronzK, parmakMal: ser, sivri: 1, kalin: 0.95 }); });
      o.bacak(yan, () => {
        o.loft(bz, { y: BACAK_TAM, dil: 11, off: 0, mal: yan === 'R' ? hic : hicT, ag: bacakAg });
        [[-0.17, 0.2, 0.62, 0.84, 0], [-0.17, 0.17, 0.42, 0.6, 1], [-0.2, 0.14, 0.17, 0.4, 0], [0.32, 0.68, 0.24, 0.44, 1], [0.2, 0.5, 0.56, 0.74, 0]].forEach(([a, b, c, d, e], i) => o.oynak([0.018, 0, i > 2 ? 0.03 : -0.028, 0.09 + i * 0.17 + (yan === 'L' ? 0.4 : 0)], () => o.yama(bz, { u: [a, b], y: [c, d], nu: 4, nv: 3, off: 0.006, kal: (s, t) => 0.012 + (i === 1 ? 0.014 * can(t - 0.6, 0.2) : 0), mal: e ? serA : ser, ag: i === 0 || i === 4 ? 'uyluk' : 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (0.35 + 0.65 * Math.sin(0.5 + t * 2)), t + (s - 0.5) * 0.25 * (t - 0.5)], enCok: i < 3 ? 2 : 1 })));
        o.serit(bz, [[0.1, 0.61], [0, 0.605], [-0.1, 0.612]], { en: 0.006, off: 0.004, mal: kizil, ag: 'uyluk' }); botKoy(o, { mal: hicT, taban: ser, uc: ser, en: 0.86, topuk: 0.035, sivri: 1.4, tabanY: 0.012 });
      });
    }
    // baş: karanlık boşluk + bronz maske
    o.loft(hz, { y: [1.541, 1.57, 1.62, 1.68, 1.74, 1.775, 1.7925], dil: 12, off: 0.004, mal: karaK, ag: 'bas' }); boyunKoy(o, gz, karaK, 1.47);
    const MD = [-0.27, -0.2, -0.14, -0.1, -0.066, -0.035, -0.014, 0, 0.014, 0.035, 0.066, 0.1, 0.14, 0.2, 0.27], my = [1.51, 1.55, 1.59, 1.63, 1.66, 1.675, 1.69, 1.7, 1.74, 1.79, 1.832], yirik = (x, y) => (x < -0.004 ? 1 : 0);
    o.loft(maske, { y: my, dil: MD, off: 0.008, mal: { ...bronz, r: (x, y) => karis(renk('#9a6630'), renk('#3f2516'), Math.max(yirik(x) * yum(1.7, 1.6, y) * 0.9, can(y - 1.676, 0.008) * can(Math.abs(x) - 0.033, 0.012) * 0.9)) }, ag: 'bas', kapak: [1, 1] });
    // tek göz yarığı + maskeyi kesen kızıl çatlak
    o.serit(maske, [[0.03, 1.665, 0.004], [0.065, 1.675, 0.016], [0.115, 1.692, 0.003]], { off: 0.0105, mal: kizil, ag: 'bas', enCok: 2, n: 4 }); o.serit(maske, [[-0.02, 1.8, 0.003], [-0.05, 1.735, 0.006], [-0.03, 1.69, 0.007], [-0.075, 1.65, 0.005], [-0.05, 1.59, 0.002]], { off: 0.0105, mal: kizil, ag: 'bas' });
    for (const [a, y] of [[0.04, 1.6], [0.075, 1.62], [0.11, 1.64]]) o.serit(maske, [[a, y + 0.018], [a + 0.01, y - 0.026]], { en: 0.005, off: 0.0105, mal: karaK, ag: 'bas', enCok: 0 });
    o.boru([[0.05, 1.745, -0.03, 0.022, 0.016], [0.088, 1.795, -0.01, 0.019, 0.014], [0.112, 1.85, 0.028, 0.014, 0.011], [0.108, 1.91, 0.066, 0.008, 0.007], [0.09, 1.95, 0.085, 0.001, 0.001]], { dil: 6, mal: bronz, ag: 'bas', sert: true, uv: [1, 2] }); o.boru([[-0.055, 1.755, -0.02, 0.018, 0.013], [-0.085, 1.79, 0.0, 0.013, 0.01], [-0.095, 1.812, 0.018, 0.009, 0.009]], { dil: 6, mal: bronzK, ag: 'bas', sert: true, kapak: [0, 1] }); // kırık boynuz
    o.oynak([-0.02, 0.03, 0.01, 0.4], () => o.yer({ p: [-0.108, 1.855, 0.03], r: [0.3, 0, 0.35] }, () => o.kristal(0.01, 0.06, { mal: bronzK, ag: 'bas', dil: 4, enCok: 1 })));
  },
};
