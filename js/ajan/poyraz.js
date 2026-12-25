import { Yuzey, M, TAKIM_MAL, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, KOL_Y, BACAK_Y, GOVDE_Y, panel, basKoy, boyunKoy, sacKep, tutam, elKoy, botKoy, giysi, isaretKoy, kolY } from './ortak.js';
import { yuzCiz } from './doku.js';
// POYRAZ: hava ve basınç teknolojisi. Hafif, akışkan; tek yana uçan ceket ucu, omuzda yumuşak tüy katları. Üstünde sivri levha yoktur: kesiciler yalnız X'te görünür.
// Yüz: kalp biçimli, geniş elmacık, kısa sivri çene, kalkık küçük burun, iri mavi göz, yoğun çil; sol elmacıkta ışıyan basınç izi
const izler = (x, X, Y) => { x.lineWidth = 5; x.lineCap = 'round'; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(X(-0.1), Y(1.652 - k * 0.0085)); x.lineTo(X(-0.17 + k * 0.022), Y(1.662 - k * 0.0085)); x.stroke(); } };
const YUZ = { cene: 0.8, ceneUcu: 0.8, en: 1.04, elma: 1.7, dolgun: 0.4, burun: 0.78, burunEn: 0.8, kalkik: 1.2, cukur: 0.8, gozU: 0.073, ceneY: 9, agizY: 4, burunY: 4, gozY: -1,
  ten: '#f0c3a6', golge: '#c98464', kas: '#a04c24', kasKal: 3, kasEgim: -2, kasKavis: 11, kasY: 2, goz: '#35a2ee', gozEn: 33, gozBoy: 17, gozR: 7.4, egim: 3, dudak: '#d2716a', dudakBoy: 8, agizEn: 21, gulus: 3, allik: 0.36, kirpik: 3, sac: '#b4562a', sacGuc: 0.6, benek: 0.95, benekRenk: '#a8552e',
  boya(x, X, Y) { x.strokeStyle = '#2a62ff'; x.globalAlpha = 0.95; izler(x, X, Y); }, isik: izler };
const kz = kolYuzey(0.9, 1.0), bz = bacakYuzey(0.92), gz = govdeYuzey({ omuz: 1.02, gogus: 1.0, bel: 0.85, kalca: 0.94, kadin: 0.7 }), hz = basYuzey(YUZ);
const ten = M('#f0c3a6', 'ten', 0.6), sac = M('#b4562a', 'sac', 0.5), sacA = M('#e08a4a', 'sac', 0.45), fume = M('#2f3d5c', 'kumas', 0.8), fumeA = M('#c3ccd8', 'kumas', 0.8), ic = M('#1e2a4a', 'deri', 0.5), koyu = M('#272c38', 'deri', 0.55), ser = M('#d3d8dc', 'seramik', 0.2), kob = M('#2a62ff', 'seramik', 0.4, 0, 1.5), met = M('#aab6c6', 'metal', 0.28, 0.9), bakir = M('#c57a4a', 'metal', 0.3, 0.9);
const etek = new Yuzey([[0.5, 0.25, 0.2, 0.42, 0, 0.05], [0.74, 0.2, 0.155, 0.26, 0, 0.02], [0.9, 0.184, 0.128, 0.15], [1.04, 0.142, 0.112, 0.112]]);
const yaka = new Yuzey([[1.44, 0.118, 0.085, 0.1, 0, 0.008], [1.5, 0.092, 0.082, 0.09, 0, 0.008], [1.585, 0.108, 0.108, 0.1, 0, 0.004]]);
export default {
  kimlik: 'poyraz', kis: [1, 0.5, 0.32, 0.15], kz, efekt: 'hava', catlak: '#2a62ff',
  susler: { ek: { ust: 'gogus', p: [-0.09, 1.45, 0.1] } },
  yuz: yuzCiz(YUZ),
  eldiven: (yan) => ({ mal: koyu, parmakMal: koyu, ust: ser, kalin: 0.9 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: (u, y) => (yan === 'L' ? 0.003 : 0.008 + 0.004 * can(y + 0.28, 0.03)), mal: yan === 'L' ? ic : fume, ag: kolAg });
    if (yan === 'L') { o.loft(kz, { y: [-0.21, -0.2, -0.1, -0.02, 0.045], dil: 11, off: 0.013, mal: fume, ag: kolAg }); o.loft(kz, { y: [-0.222, -0.205, -0.196], dil: 11, off: 0.017, mal: ser, ag: kolAg }); }
    o.serit(kz, [[0.25, -0.47], [0.24, -0.33], [0.2, -0.24], [0.25, -0.17]], { en: 0.009, off: yan === 'L' ? 0.006 : 0.014, mal: kob, ag: kolAg, n: 6 });
    // bilek basınç cihazı: üç halka, dört yuvarlak hava memesi
    o.yer({ p: [0, -0.475, 0.001] }, () => { o.halka(0.043, 0.012, 0.02, { mal: ser, ag: 'onkol', dil: 14 }); o.yer({ p: [0, 0.052, 0] }, () => o.halka(0.05, 0.01, 0.014, { mal: met, ag: 'onkol', dil: 14, enCok: 1 })); o.yer({ p: [0, 0.026, 0] }, () => o.halka(0.044, 0.006, 0.028, { mal: kob, ag: 'onkol', dil: 12, enCok: 1 }));
      for (const a of [0.6, 1.57, 2.54, 4.71]) o.yer({ p: [Math.sin(a) * 0.05, 0.026, -Math.cos(a) * 0.05] }, () => o.boru([[0, -0.017, 0, 0.004], [0, -0.012, 0, 0.0085], [0, 0.012, 0, 0.0085], [0, 0.017, 0, 0.004]], { dil: 8, mal: ser, ag: 'onkol', kapak: [1, 1], enaz: 5 })); });
    if (!o.birinci) { o.yama(kz, { u: [0.02, 0.48], y: [-0.085, 0.035], nu: 5, nv: 3, off: 0.012, kal: 0.012, mal: ser, ag: kolAg, sekil: (s, t) => [s, t + (1 - t) * 0.5 * Math.abs(s - 0.5)] }); isaretKoy(o, kz, 0.018); }
  },
  beden(o, kat) {
    giysi(o, gz, ic, { off: 0.002 }); // belden kesik kısa ceket: kenarı dışa açılır, altında ince bel kuşağı
    o.loft(gz, { y: [1.135, 1.145, 1.2, 1.26, 1.33, 1.39, 1.43, 1.47], dil: 18, off: (u, y) => 0.014 + 0.022 * yum(1.22, 1.14, y), mal: fumeA, arkaMal: fume, ag: govdeAg, cift: true }); o.loft(gz, { y: [1.137, 1.141, 1.163, 1.168], dil: 18, off: (u, y) => 0.0365 - 0.02 * yum(1.15, 1.2, y), mal: kob, ag: govdeAg, enaz: 8 });
    for (const y of [1.05, 1.085, 1.12]) o.loft(gz, { y: [y - 0.013, y - 0.009, y + 0.009, y + 0.013], dil: 14, off: (u, Y) => (Math.abs(Y - y) < 0.011 ? 0.012 : 0.003), mal: fume, ag: govdeAg, enaz: 7 });
    o.yama(gz, { u: [-0.3, 0.02], y: [1.2, 1.44], nu: 6, nv: 5, off: 0.02, kal: 0.014, mal: ser, ag: govdeAg, kose: 0, sekil: (s, t) => [s * (0.55 + 0.45 * t), t] }); // çapraz kapak
    o.yama(gz, { u: [0.045, 0.235], y: [1.25, 1.43], nu: 5, nv: 4, off: 0.018, kal: 0.014, mal: fume, ag: govdeAg, kose: 0, sekil: (s, t) => [s, 0.45 * (1 - s) * (1 - s) + t * (1 - 0.45 * (1 - s) * (1 - s)) - 0.18 * s * t] });
    o.serit(gz, [[-0.02, 1.2], [-0.01, 1.26], [0.03, 1.36], [0.03, 1.45]], { en: 0.012, off: 0.036, mal: kob, ag: govdeAg, n: 7, enCok: 2 }); for (const s of [-1, 1]) { o.serit(gz, [[s * 0.21, 1.17], [s * 0.22, 1.22], [s * 0.27, 1.28], [s * 0.36, 1.37]], { en: 0.008, off: 0.026, mal: kob, ag: govdeAg, n: 6 }); o.serit(gz, [[s * 0.42, 1.18], [s * 0.43, 1.25], [s * 0.44, 1.32], [s * 0.4, 1.42]], { en: 0.004, off: 0.022, mal: koyu, ag: govdeAg, n: 5, enCok: 0 }); }
    o.yama(gz, { u: [0.42, 0.58], y: [1.16, 1.4], nu: 3, nv: 4, off: 0.018, kal: 0.022, mal: ser, ag: 'gogus', sekil: (s, t) => [0.5 + (s - 0.5) * (0.35 + 0.65 * t), t] }); o.serit(gz, [[0.5, 1.19], [0.5, 1.37]], { en: 0.012, off: 0.041, mal: kob, ag: 'gogus' });
    // kemer + tek yana uçan ceket ucu
    o.loft(gz, { y: [0.99, 1.0, 1.03, 1.04], dil: 16, off: (u, y) => (y > 0.995 && y < 1.035 ? 0.024 : 0.018), mal: koyu, ag: govdeAg }); o.otur(gz, 0.04, 1.015, 0.026, () => o.blok(0.05, 0.036, 0.014, { mal: met, ag: 'kok', enCok: 1 }));
    // kırlangıç kuyruk: arkada iki uzun sivri uç (soldaki daha uzun), yanda kısa kapaklar
    o.oynak(dalga(0.9, 0.42, [0.024, 0.01, 0.07]), () => { panel(o, etek, { u: [0.5, 0.8], ust: 1.02, alt: 0.36, uc: 0.16, kay: -0.02, nv: 8, off: 0.022, mal: fumeA, arkaMal: M('#2a4fc0', 'kumas', 0.8), kenar: kob, ag: etekAg(0.45) }); panel(o, etek, { u: [0.27, 0.5], ust: 1.02, alt: 0.5, uc: 0.16, kay: 0.03, nv: 7, off: 0.022, mal: fume, arkaMal: M('#2a4fc0', 'kumas', 0.8), kenar: kob, ag: etekAg(0.45) }); });
    // tek yanda yüksek yaka
    boyunKoy(o, gz, ten, 1.47); o.loft(yaka, { y: [1.44, 1.5, 1.575], dil: 12, u: [0.12, 0.92], off: (u, y) => 0.012 * can(u - 0.7, 0.12), mal: fumeA, arkaMal: ic, ag: (x, y) => (y > 1.52 ? ['gogus', 0.55, 'boyun', 0.45] : ['gogus', 1]), cift: true }); o.serit(yaka, [[0.13, 1.572], [0.4, 1.578], [0.7, 1.578], [0.91, 1.572]], { en: 0.007, off: 0.006, mal: kob, ag: 'gogus', n: 8 });
    // rüzgâr şeritleri
    for (const [i, x, l, w] of [[0, 0, 0.62, 0.05], [1, 0.05, 0.46, 0.034]]) o.oynak((X, y, z) => { const t = yum(0.1, 0.6, z); return [0.05 * t, 0.07 * t, 0.01 * t, 0]; }, () => o.boru([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [-0.09 + x - 0.07 * t, 1.455 - 0.24 * t * t - 0.03 * i, 0.1 + l * t * 0.9, w * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.6) * 1.57)) * (t > 0.95 ? 0.3 : 1), 0.0035]), { dil: 4, mal: i ? kob.i ? M('#5a86ff', 'kumas', 0.5, 0, 0.25) : fume : fumeA, ag: 'ek', ref: [0.3, 1, 0.1], enCok: i ? 1 : 2 }));
    // omuz tüyleri: geriye yatan, ucu yuvarlak yumuşak kumaş katları (solda uzun, sağda kısa)
    const tuy = (L, w) => [[-0.05, -0.8 * w], [0.35 * L, -w], [0.78 * L, -0.72 * w], [0.95 * L, -0.3 * w], [L, 0.12 * w], [0.95 * L, 0.55 * w], [0.8 * L, 0.85 * w], [0.4 * L, w], [-0.05, 0.75 * w]];
    for (const [s, k] of [[-1, 1], [1, 0.72]]) { const ag = s > 0 ? 'kopruR' : 'kopruL'; [[0.30, 0.044, 0.34, 0, fumeA], [0.25, 0.038, 0.10, 0.016, fume], [0.19, 0.032, -0.14, 0.030, M('#5a86ff', 'kumas', 0.6, 0, 0.2)]].forEach(([L, w, a, d, mal], i) => o.yer({ p: [s * (0.215 + d * 0.4), 1.475 - d * 1.7, 0.02], r: [0, -Math.PI / 2 + s * (0.62 - 0.1 * i), 0], s: [k, k, k] }, () => o.yer({ r: [-s * 0.3, 0, a] }, () => o.levha(tuy(L, w), 0.014 - 0.002 * i, { mal, ag, pah: 0.006, enCok: i > 1 ? 1 : 2 })))); }
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, koyu, { ust: ser, kalin: 0.9 }); });
      o.bacak(yan, () => {
        o.loft(bz, { y: BACAK_Y, dil: 12, off: 0.003, mal: (yan === 'L' ? koyu : ic), ag: bacakAg }); o.serit(bz, [[0.27, 0.86], [0.22, 0.7], [0.3, 0.58]], { en: 0.008, off: 0.006, mal: kob, ag: bacakAg, n: 5 });
        o.yama(bz, { u: [-0.17, 0.17], y: [0.43, 0.64], nu: 4, nv: 5, off: 0.006, kal: (s, t) => 0.012 + 0.016 * can(t - 0.38, 0.16), mal: ser, ag: (x, y) => (y > 0.54 ? ['uyluk', 0.5, 'baldir', 0.5] : ['baldir', 1]), sekil: (s, t) => [0.5 + (s - 0.5) * (1 - 0.75 * t * t), t] }); // sivri diz seramiği
        o.loft(bz, { y: [0.09, 0.16, 0.24, 0.33, 0.345], dil: 11, off: 0.011, mal: fumeA, ag: bacakAg }); o.yama(bz, { u: [-0.12, 0.12], y: [0.13, 0.38], nu: 3, nv: 3, off: 0.012, kal: 0.01, mal: ser, ag: 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (0.5 + 0.5 * t), t] });
        botKoy(o, { mal: fumeA, taban: kob, uc: ser, en: 0.9, topuk: 0.03, sivri: 0.6, tabanY: 0.012 }); o.yer({ p: [0, 0.075, 0.06], r: [0, 0, Math.PI / 2] }, () => o.halka(0.036, 0.012, 0.03, { mal: met, ag: 'ayak', dil: 12, enCok: 1 }));
      });
    }
    basKoy(o, hz, kat, ten); const cz = (u) => { const a = Math.abs(u); return ara(1.752, 1.69, yum(0.1, 0.17, a)) - 0.06 * yum(0.2, 0.26, a) - 0.055 * yum(0.3, 0.42, a); };
    // rüzgârın yatırdığı saç: sağ şakak kısa, bütün hacim sola ve geriye savrulur
    sacKep(o, hz, cz, (u, t) => (0.005 + 0.016 * Math.sin(Math.min(1, t * 1.3) * 1.57)) * ara(1, 0.35, yum(0.08, 0.2, u) * (1 - t)) + 0.003 * Math.sin(u * 70 + t * 5), sac, { nu: 18, nv: 5 });
    [[0.13, 1.752, -0.2, 0.03, 0.05, [-0.05, 0.02, -0.02], 0.034, 3], [0.06, 1.764, -0.22, 0.015, 0.05, [-0.085, 0.025, 0.0], 0.036, 3], [0.16, 1.77, -0.3, 0.012, 0.045, [-0.1, 0.05, 0.03], 0.036, 3], [-0.06, 1.758, -0.15, -0.012, 0.04, [-0.085, 0.0, 0.02], 0.03, 1], [-0.13, 1.742, -0.1, -0.05, 0.03, [-0.06, -0.01, 0.045], 0.028, 1], [0.35, 1.778, 0.12, 0.004, 0.04, [-0.12, 0.055, 0.07], 0.034, 3], [0.45, 1.76, 0.1, -0.02, 0.04, [-0.1, 0.02, 0.09], 0.032, 1], [-0.42, 1.735, 0.05, -0.05, 0.03, [-0.08, -0.005, 0.07], 0.028, 1], [-0.22, 1.71, -0.04, -0.07, 0.014, [-0.03, 0, 0.03], 0.018, 1], [-0.17, 1.725, 0.01, -0.095, 0.006, [-0.008, 0, 0], 0.013, 1]].forEach(([u, y, du, dy, k, s, en, ec], i) => tutam(o, hz, { u, y, git: [du, dy], off: 0.014, kalk: k, savur: s, en, kal: 0.012, mal: i % 3 === 1 ? sacA : sac, enCok: ec }));
  },
};
