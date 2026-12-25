import { Yuzey, M, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, KOL_Y, BACAK_Y, basKoy, boyunKoy, sacKep, tutam, elKoy, botKoy, giysi, isaretKoy, kolY } from './ortak.js';
import { yuzCiz } from './doku.js';
// ÇAKIN: tramvay havai hattı bakımcısı. Yalıtkan iş yeleği, baret, emniyet kemeri; sırtında tramvaydan sökülmüş akım toplayıcı (pantograf), kollarında seramik izolatörler.
// Yüz: köşeli çene, kırık burun, kalın kaş, birkaç günlük sakal, kaynak isi; elmacıkta ışık yanığı izi
const YUZ = { cene: 1.06, kose: 0.55, ceneUcu: 1.15, en: 1.02, elma: 1.2, avurt: 0.5, burun: 1.12, burunEn: 1.2, kemer: 1.4, kasKemik: 1.7, cukur: 1.15, gozU: 0.069, ceneY: -1, agizY: -1, burunY: -1, kulak: 1.12,
  ten: '#c08a62', golge: '#6d3d24', kas: '#1d1512', kasKal: 7.5, kasEgim: 1, kasKavis: 6, goz: '#6b4a22', gozEn: 27, gozBoy: 11, gozR: 6.4, egim: 0, dudak: '#9a5644', dudakBoy: 5.5, agizEn: 24, gulus: 3, allik: 0.24, kirpik: 1.4, sac: '#17120f', sacGuc: 0.6, sakal: 0.55, sakalRenk: '#2a1d16', cizgi: 0.22,
  boya(x, X, Y) { x.fillStyle = '#1b1a18'; for (const [u, y, a, b, k] of [[0.12, 1.645, 26, 8, 0.4], [-0.15, 1.7, 20, 7, 0.32], [-0.06, 1.576, 18, 6, 0.3]]) { x.globalAlpha = k; x.beginPath(); x.ellipse(X(u), Y(y), a, b, -0.5, 0, 7); x.fill(); } } };
const kz = kolYuzey(1.0, 1.02), bz = bacakYuzey(1.0), gz = govdeYuzey({ omuz: 1.04, gogus: 1.03, bel: 1.02, kalca: 0.98 }), hz = basYuzey(YUZ);
const ten = M('#c08a62', 'ten', 0.6), sac = M('#1b1512', 'sac', 0.5), sacA = M('#3a2a20', 'sac', 0.45), is = M('#30363a', 'kumas', 0.85), isA = M('#4b5355', 'kumas', 0.8), kara = M('#1a1e20', 'deri', 0.6), lastik = M('#23282c', 'deri', 0.42), asit = M('#cfe51c', 'kumas', 0.7), asitP = M('#d9f216', 'seramik', 0.28), akim = M('#eaff5a', 'seramik', 0.4, 0, 1.5), celik = M('#8d979b', 'metal', 0.3, 0.9), koyuC = M('#474f54', 'metal', 0.42, 0.85), bakir = M('#b8683a', 'metal', 0.28, 0.95), izol = M('#6e3420', 'seramik', 0.14), izolA = M('#8b4a2e', 'seramik', 0.14), yansit = M('#dfe6e4', 'metal', 0.22, 0.35, 0.12);
const baret = new Yuzey([[1.714, 0.099, 0.112, 0.124, 0, -0.002], [1.735, 0.097, 0.11, 0.122, 0, -0.002], [1.77, 0.09, 0.101, 0.112, 0, 0], [1.805, 0.069, 0.077, 0.086, 0, 0.002], [1.825, 0.041, 0.046, 0.05, 0, 0.002], [1.832, 0.004, 0.004, 0.004, 0, 0.002]]);
// seramik izolatör: üst üste çan etekler, ortada pirinç gibi bakır mil; y boyunca
const izolator = (o, n, r, ara_, ag, enCok = 2) => { const N = []; for (let i = 0; i < n; i++) { const y = i * ara_; N.push([0, y, 0, r * 0.55], [0, y + ara_ * 0.28, 0, r], [0, y + ara_ * 0.44, 0, r * 0.94], [0, y + ara_ * 0.62, 0, r * 0.5]); } if (o.sev >= 1) o.boru([[0, 0, 0, r * 0.9], [0, n * ara_, 0, r * 0.8]], { dil: 7, mal: izol, ag, kapak: [1, 1], enCok }); else o.boru(N, { dil: 14, mal: izol, ag, kapak: [1, 1] }); o.boru([[0, -0.012, 0, r * 0.3], [0, n * ara_ + 0.012, 0, r * 0.3]], { dil: 6, mal: bakir, ag, kapak: [1, 1], enCok: 1 }); };
const cubuk = (o, a, b, r, mal, ag, enCok = 3) => o.boru([[...a, r], [...b, r]], { dil: 6, mal, ag, kapak: [1, 1], enCok, ref: [0, 0, 1] });
export default {
  kimlik: 'cakin', kis: [1, 0.6, 0.36, 0.15], kz, efekt: 'akim', catlak: '#d9f216', susler: { ek: { ust: 'kok', p: [0.17, 0.98, 0.04] }, hale1: { ust: 'gogus', p: [0, 1.4, 0.22] } },
  yuz: yuzCiz(YUZ),
  eldiven: () => ({ mal: lastik, parmakMal: lastik, ust: bakir, kalin: 1.16 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: (u, y) => 0.007 + 0.005 * can(y + 0.27, 0.03) + 0.002 * Math.sin(y * 150 + u * 9) * yum(-0.32, -0.2, y), mal: is, ag: kolAg });
    // dirseğe çıkan yalıtkan eldiven koncu: geniş ağızlı, asit sarısı kenarlı
    const kon = new Yuzey([[-0.55, 0.036, 0.037, 0.039], [-0.51, 0.04, 0.041, 0.043], [-0.43, 0.051, 0.052, 0.053], [-0.36, 0.06, 0.061, 0.06], [-0.325, 0.068, 0.07, 0.067]]);
    o.loft(kon, { y: [-0.55, -0.51, -0.43, -0.36, -0.325], dil: 13, mal: lastik, arkaMal: kara, ag: 'onkol', cift: true }); o.loft(kon, { y: [-0.347, -0.343, -0.325, -0.319], dil: 13, off: (u, y) => (y > -0.345 && y < -0.321 ? 0.006 : 0.0), mal: asitP, ag: 'onkol', enaz: 7 });
    o.loft(kon, { y: [-0.528, -0.524, -0.506, -0.502], dil: 13, off: (u, y) => (y > -0.526 && y < -0.504 ? 0.008 : 0), mal: bakir, ag: 'onkol', enaz: 7 });
    // önkol dışında yatan bakır temas rayı ve ucundaki küçük izolatör
    o.otur(kon, 0.25, -0.43, 0.012, () => { o.blok(0.024, 0.13, 0.012, { mal: koyuC, ag: 'onkol', pah: 0.003 }); o.yer({ p: [0, 0.0, -0.0085] }, () => o.blok(0.01, 0.112, 0.006, { mal: akim, ag: 'onkol', pah: 0.002, enCok: 1 })); for (const y of [-0.056, 0.056]) o.yer({ p: [0, y, -0.006] }, () => o.blok(0.034, 0.014, 0.014, { mal: bakir, ag: 'onkol', pah: 0.003, enCok: 1 })); });
    if (o.birinci) for (const s of [-1, 1]) o.otur(kon, 0.25 + s * 0.13, -0.41, 0.002, () => o.blok(0.012, 0.07, 0.006, { mal: asitP, ag: 'onkol', pah: 0.002 }));
    if (!o.birinci) { o.loft(kz, { y: [-0.215, -0.21, -0.185, -0.18], dil: 12, off: (u, y) => (y > -0.213 && y < -0.182 ? 0.0125 : 0.008), mal: yansit, ag: kolAg, enaz: 7 }); isaretKoy(o, kz, 0.013, -0.125); }
  },
  beden(o, kat) {
    giysi(o, gz, is, { off: (u, y) => 0.006 + 0.003 * Math.sin(y * 110 + u * 12) * yum(1.2, 1.0, y) });
    // yalıtkan iş yeleği: önü açık değil, asit sarısı; geniş koyu yanlar, iki yansıtıcı kuşak
    o.loft(gz, { y: [1.03, 1.042, 1.1, 1.17, 1.25, 1.33, 1.39, 1.435], dil: 20, off: (u, y) => 0.02 + 0.004 * Math.sin(u * 50) * yum(1.2, 1.05, y) + 0.006 * yum(1.06, 1.03, y), mal: { ...asit, r: (x, y) => karis(renk('#a9bd12'), renk('#d6ec22'), yum(1.02, 1.3, y)) }, ag: govdeAg, kapak: [1, 0] });
    for (const s of [-1, 1]) for (const [a, b] of [[1.055, 1.108], [1.165, 1.345]]) o.yama(gz, { u: s > 0 ? [0.165, 0.335] : [-0.335, -0.165], y: [a, b], nu: 5, nv: 3, off: 0.02, kal: 0.005, mal: isA, ag: govdeAg, kose: 0.05, enCok: 2 }); // file yanlar
    o.loft(gz, { y: [1.115, 1.119, 1.151, 1.155], dil: 20, off: (u, y) => (y > 1.117 && y < 1.153 ? 0.0265 : 0.02), mal: yansit, ag: govdeAg, enaz: 8 }); for (const s of [-1, 1]) { o.serit(gz, [[s * 0.12, 1.155], [s * 0.125, 1.28], [s * 0.13, 1.4], [s * 0.15, 1.45]], { en: 0.03, off: 0.0275, mal: yansit, ag: govdeAg, n: 7, enCok: 2 }); o.serit(gz, [[s * 0.38, 1.155], [s * 0.375, 1.28], [s * 0.37, 1.4], [s * 0.35, 1.45]], { en: 0.03, off: 0.0275, mal: yansit, ag: govdeAg, n: 7, enCok: 1 }); }
    o.serit(gz, [[0, 1.05], [0, 1.2], [0, 1.42]], { en: 0.014, off: 0.0285, mal: kara, ag: govdeAg, n: 5, enCok: 1 }); for (const y of [1.09, 1.21, 1.29, 1.37]) o.otur(gz, 0, y, 0.031, () => o.blok(0.02, 0.012, 0.008, { mal: celik, ag: govdeAg, pah: 0.002, enCok: 0 }));
    // göğüste gerilim ölçer: kadranı ışır
    o.otur(gz, -0.075, 1.32, 0.032, () => { o.blok(0.058, 0.07, 0.022, { mal: kara, ag: 'gogus', pah: 0.006 }); o.yer({ p: [0, 0.01, -0.0125] }, () => o.blok(0.044, 0.03, 0.004, { mal: akim, ag: 'gogus', pah: 0.002, enCok: 1 })); for (const x of [-0.014, 0.014]) o.yer({ p: [x, -0.02, -0.012], r: [Math.PI / 2, 0, 0] }, () => o.boru([[0, -0.004, 0, 0.007], [0, 0.005, 0, 0.006]], { dil: 8, mal: bakir, ag: 'gogus', kapak: [1, 1], enCok: 0 })); });
    // emniyet kuşağı: omuz ve bacak kolanları, halkalar
    for (const s of [-1, 1]) { o.serit(gz, [[s * 0.045, 1.05], [s * 0.05, 1.18], [s * 0.085, 1.32], [s * 0.11, 1.45]], { en: 0.024, off: 0.031, mal: kara, ag: govdeAg, n: 8, enCok: 2 }); o.otur(gz, s * 0.052, 1.19, 0.036, () => o.yer({ r: [Math.PI / 2, 0, 0] }, () => o.halka(0.018, 0.007, 0.008, { mal: celik, ag: govdeAg, dil: 12, enCok: 1 }))); }
    o.loft(gz, { y: [0.975, 0.985, 1.03, 1.04], dil: 18, off: (u, y) => (y > 0.98 && y < 1.035 ? 0.036 : 0.026), mal: kara, ag: govdeAg }); o.otur(gz, 0, 1.008, 0.04, () => { o.blok(0.066, 0.044, 0.014, { mal: celik, ag: 'kok', pah: 0.005 }); o.yer({ p: [0, 0, -0.009] }, () => o.blok(0.036, 0.018, 0.006, { mal: kara, ag: 'kok', pah: 0.002, enCok: 0 })); });
    for (const [u, w, h] of [[-0.16, 0.07, 0.09], [-0.26, 0.06, 0.11], [0.36, 0.075, 0.085]]) o.otur(gz, u, 0.965, 0.045, () => { o.blok(w, h, 0.04, { mal: M('#3b3128', 'deri', 0.65), ag: 'kok', pah: 0.008 }); o.yer({ p: [0, h * 0.32, -0.021] }, () => o.blok(w * 0.96, h * 0.34, 0.006, { mal: M('#54453a', 'deri', 0.6), ag: 'kok', pah: 0.003, enCok: 1 })); });
    // cepten çıkan pense ve anahtar
    o.otur(gz, -0.26, 1.03, 0.052, () => { for (const x of [-0.011, 0.011]) cubuk(o, [x, -0.02, 0], [x * 1.5, 0.045, 0], 0.0062, asitP, 'kok', 1); });
    // sağ kalçada sarılı kablo kangalı
    o.yer({ p: [0.215, 0.92, 0.02], r: [0.1, 0, Math.PI / 2 - 0.12] }, () => { for (const [r, y] of [[0.078, 0], [0.071, 0.017], [0.085, 0.015], [0.078, 0.03]]) o.yer({ p: [0, -y, 0] }, () => o.halka(r, 0.013, 0.013, { mal: y === 0.015 ? asitP : lastik, ag: 'ek', dil: 20, enCok: y ? 1 : 3 })); o.yer({ p: [0.078, -0.014, 0] }, () => o.blok(0.03, 0.05, 0.02, { mal: bakir, ag: 'ek', pah: 0.004, enCok: 1 })); });
    // boyun, dik iş yakası
    const yaka = new Yuzey([[1.435, 0.13, 0.09, 0.105, 0, 0.008], [1.49, 0.09, 0.082, 0.09, 0, 0.008], [1.535, 0.09, 0.09, 0.092, 0, 0.006]]);
    boyunKoy(o, gz, ten, 1.47); o.loft(yaka, { y: [1.435, 1.485, 1.53], dil: 13, u: [0.06, 0.94], off: 0.006, mal: isA, arkaMal: is, ag: (x, y) => (y > 1.5 ? ['gogus', 0.6, 'boyun', 0.4] : ['gogus', 1]), cift: true }); o.serit(yaka, [[0.065, 1.528], [0.3, 1.532], [0.5, 1.533], [0.7, 1.532], [0.935, 1.528]], { en: 0.011, off: 0.015, mal: asitP, ag: 'gogus', n: 14, enCok: 1 });
    // --- PANTOGRAF: sırt plakası, dört izolatör ayak, katlanan eşkenar kollar, tepede temas çubuğu ---
    o.yer({ p: [0, 1.3, 0.158], r: [-0.05, 0, 0] }, () => { const ag = 'gogus';
      o.blok(0.21, 0.24, 0.036, { mal: koyuC, ag, pah: 0.01, enCok: 3 }); o.yer({ p: [0, -0.01, 0.024] }, () => { o.blok(0.1, 0.15, 0.03, { mal: kara, ag, pah: 0.008 }); for (let i = 0; i < 4; i++) o.yer({ p: [0, -0.05 + i * 0.033, 0.017] }, () => o.blok(0.074, 0.014, 0.006, { mal: akim, ag, pah: 0.002, enCok: i % 2 ? 0 : 1 })); });
      for (const s of [-1, 1]) for (const y of [-0.075, 0.085]) o.yer({ p: [s * 0.086, y, 0.018], r: [Math.PI / 2, 0, 0] }, () => izolator(o, 2, 0.021, 0.021, ag, 1)); });
    { const T = 'hale1', z = 0.238, dip = [0.09, 1.225], dir = [0.262, 1.475], tep = [0.05, 1.772];
      for (const s of [-1, 1]) for (const dz of [0, 0.03]) { cubuk(o, [s * dip[0], dip[1], z + dz], [s * dir[0], dir[1], z + dz + 0.01], 0.0095, asitP, T, dz ? 1 : 3); cubuk(o, [s * dir[0], dir[1], z + dz + 0.01], [s * tep[0], tep[1], z + dz], 0.0075, celik, T, dz ? 1 : 3); }
      for (const s of [-1, 1]) { o.yer({ p: [s * dir[0], dir[1], z + 0.025], r: [Math.PI / 2, 0, 0] }, () => o.boru([[0, -0.034, 0, 0.018], [0, 0.034, 0, 0.018]], { dil: 9, mal: bakir, ag: T, kapak: [1, 1], enCok: 2 })); }
      cubuk(o, [-dir[0] * 0.98, dir[1] - 0.012, z + 0.025], [dir[0] * 0.98, dir[1] - 0.012, z + 0.025], 0.005, koyuC, T, 1); // gergi mili
      for (let i = 0; i < 9 && o.sev < 1; i++) o.yer({ p: [0, 1.25 + i * 0.012, z + 0.02] }, () => o.halka(0.017, 0.005, 0.005, { mal: celik, ag: T, dil: 10, enCok: 0 })); // yay
      // temas çubuğu: iki paralel karbon ray, uçları aşağı kıvrık
      for (const dz of [-0.012, 0.042]) o.boru([[-0.355, 1.7, z + dz, 0.009, 0.008], [-0.318, 1.757, z + dz, 0.011, 0.009], [-0.255, 1.783, z + dz, 0.012, 0.01], [0, 1.79, z + dz, 0.012, 0.01], [0.255, 1.783, z + dz, 0.012, 0.01], [0.318, 1.757, z + dz, 0.011, 0.009], [0.355, 1.7, z + dz, 0.009, 0.008]], { dil: 6, mal: dz > 0 ? koyuC : asitP, ag: T, kapak: [1, 1], ref: [0, 0, 1], enCok: dz > 0 ? 2 : 3 });
      o.boru([[-0.24, 1.8, z + 0.015, 0.02, 0.005], [0, 1.806, z + 0.015, 0.02, 0.005], [0.24, 1.8, z + 0.015, 0.02, 0.005]], { dil: 4, mal: akim, ag: T, kapak: [1, 1], ref: [0, 1, 0], enCok: 2 }); for (const s of [-1, 0, 1]) o.yer({ p: [s * 0.22, 1.786, z + 0.015] }, () => o.blok(0.022, 0.018, 0.075, { mal: bakir, ag: T, pah: 0.004, enCok: 1 })); }
    // omuz izolatörleri: solda uzun, sağda kısa
    for (const [s, n, r] of [[-1, 4, 0.04], [1, 2, 0.036]]) { const ag = s > 0 ? 'kopruR' : 'kopruL'; o.yer({ p: [s * 0.186, 1.478, 0.004], r: [0, 0, -s * 0.62] }, () => { o.blok(0.09, 0.02, 0.1, { mal: koyuC, ag, pah: 0.007 }); o.yer({ p: [0, 0.018, 0] }, () => izolator(o, n, r, 0.028, ag, 3)); }); }
    o.boru([[-0.24, 1.57, 0.01, 0.006], [-0.235, 1.6, 0.07, 0.006], [-0.17, 1.56, 0.16, 0.006], [-0.1, 1.42, 0.19, 0.006]], { dil: 5, mal: lastik, ag: 'gogus', enCok: 1 });
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, lastik, { ust: bakir, kalin: 1.15 }); });
      o.bacak(yan, () => {
        o.loft(bz, { y: BACAK_Y, dil: 12, off: (u, y) => 0.012 + 0.008 * can(y - 0.425, 0.03) + 0.01 * can(y - 0.7, 0.09) + 0.004 * can(y - 0.3, 0.02), mal: is, ag: bacakAg }); o.yama(bz, { u: [-0.19, 0.19], y: [0.43, 0.6], nu: 4, nv: 4, off: 0.022, kal: (s, t) => 0.012 + 0.012 * can(t - 0.5, 0.25), mal: kara, ag: (x, y) => (y > 0.52 ? ['uyluk', 0.5, 'baldir', 0.5] : ['baldir', 1]) });
        o.yama(bz, { u: [0.13, 0.36], y: [0.62, 0.77], nu: 3, nv: 3, off: 0.026, kal: 0.02, mal: isA, ag: 'uyluk', kose: 0 }); o.loft(bz, { y: [0.79, 0.795, 0.82, 0.825], dil: 12, off: (u, y) => (y > 0.792 && y < 0.823 ? 0.03 : 0.02), mal: kara, ag: bacakAg, enaz: 7 });
        o.loft(bz, { y: [0.335, 0.34, 0.368, 0.373], dil: 12, off: (u, y) => (y > 0.337 && y < 0.371 ? 0.025 : 0.016), mal: yansit, ag: 'baldir', enaz: 7 });
        // yüksek konçlu yalıtkan bot: kalın taban, bakır ökçe pabucu
        o.loft(bz, { y: [0.09, 0.15, 0.22, 0.27, 0.285], dil: 12, off: (u, y) => 0.014 + 0.009 * yum(0.262, 0.278, y), mal: lastik, ag: bacakAg }); for (const y of [0.15, 0.185, 0.22]) o.serit(bz, [[-0.09, y], [0, y + 0.006], [0.09, y]], { en: 0.008, off: 0.021, mal: asitP, ag: 'baldir', n: 3, enCok: 0 });
        botKoy(o, { mal: lastik, taban: asitP, uc: koyuC, en: 1.24, tabanY: 0.04 }); o.yer({ p: [0, 0.05, 0.088] }, () => o.blok(0.05, 0.052, 0.016, { mal: bakir, ag: 'ayak', pah: 0.004, enCok: 2 }));
      });
    }
    // baş: baret (geniş siper, tepe kaburgası), çene kayışı, yanlardan çıkan kısa kıvırcık saç
    basKoy(o, hz, kat, ten); const cz = (u) => { const a = Math.abs(u); return ara(1.752, 1.71, yum(0.09, 0.16, a)) - 0.05 * yum(0.18, 0.24, a) - 0.07 * yum(0.3, 0.44, a); };
    sacKep(o, hz, cz, (u, t) => 0.007 + 0.003 * Math.sin(u * 90 + t * 9), sac, { nu: 18, nv: 5 }); for (let i = 0; i < 15; i++) { const u = 0.2 + i * 0.043; tutam(o, hz, { u, y: 1.705 - 0.012 * (i % 3), git: [i % 2 ? 0.03 : -0.03, -0.04 - 0.02 * can(u - 0.5, 0.12)], off: 0.012, kalk: 0.016, savur: [0, 0.006, 0], en: 0.013, kal: 0.01, mal: i % 3 ? sac : sacA, enCok: i % 2 ? 1 : 2 }); }
    o.loft(baret, { y: [1.714, 1.735, 1.77, 1.805, 1.825, 1.832], dil: 20, off: (u, y) => 0.005 * can(u - Math.round(u), 0.03) * yum(1.74, 1.77, y) + 0.003 * (can(Math.abs(u - Math.round(u)) - 0.12, 0.018) + can(Math.abs(u - Math.round(u)) - 0.36, 0.018)) * yum(1.74, 1.77, y), mal: asitP, arkaMal: kara, ag: 'bas', cift: true, enaz: 8 });
    o.izgara((s, t) => { const q = s * 6.28318, on = Math.max(0, Math.cos(q)), p = baret.nokta(s, 1.722, t * (0.013 + 0.036 * on * on)); p[1] -= 0.012 * t * (0.4 + on); return p; }, o.d(24, 9), 1, { mal: asitP, arkaMal: kara, ag: 'bas', cift: true });
    o.loft(baret, { y: [1.733, 1.736, 1.752, 1.755], dil: 20, off: (u, y) => (y > 1.734 && y < 1.754 ? 0.003 : -0.001), mal: kara, ag: 'bas', enaz: 8 }); o.otur(baret, 0, 1.768, 0.006, () => { o.blok(0.036, 0.03, 0.016, { mal: kara, ag: 'bas', pah: 0.005, enCok: 1 }); o.yer({ p: [0, 0, -0.009] }, () => o.blok(0.022, 0.016, 0.005, { mal: akim, ag: 'bas', pah: 0.002, enCok: 1 })); });
    for (const s of [-1, 1]) o.serit(hz, [[s * 0.215, 1.72], [s * 0.2, 1.64], [s * 0.15, 1.585], [s * 0.06, 1.556]], { en: 0.009, off: 0.004, mal: kara, ag: 'bas', n: 7, enCok: 0 });
  },
};
