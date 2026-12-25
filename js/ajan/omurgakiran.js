import { Yuzey, M, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, BACAK_TAM, boyunKoy, panel, elKoy, botKoy, giysi, isaretKoy, kolY, yirtik } from './ortak.js';
// OMURGAKIRAN: ölü bir devin omurgasını zırh diye taşıyan avcı. Sırttan taşan omur dizisi, arkaya açılan kaburga kemerleri, kemik kuyruk, yüzsüz maske; omurga boyunca soluk ışık.
const kz = kolYuzey(0.95, 1.0), bz = bacakYuzey(0.95), gz = govdeYuzey({ omuz: 1.1, gogus: 1.05, bel: 0.8, kalca: 0.92, der: 0.98 }), hz = basYuzey({ duz: 1, en: 0.95, cene: 0.86 });
const deri = M('#12211f', 'deri', 0.42), deriA = M('#1d332e', 'kumas', 0.6), bez = M('#26382f', 'kumas', 0.75), bezI = M('#59702b', 'kumas', 0.7), kemikK = M('#a3906a', 'seramik', 0.5), isik = M('#b8f25a', 'seramik', 0.4, 0, 0.95), isikS = M('#8fc046', 'seramik', 0.4, 0, 0.6);
// kemik: dipte koyu, uçta ağaran (omurgadan uzaklaştıkça açılır)
const kemik = { ...M('#e6dcc0', 'seramik', 0.3), r: (x, y, z) => karis(renk('#b7a57e'), renk('#f0e8d0'), yum(0.09, 0.26, z + Math.abs(x) * 0.45)) }, kemikD = M('#ddd1b2', 'seramik', 0.34);
const etek = new Yuzey([[0.05, 0.25, 0.2, 0.3, 0, 0.04], [0.35, 0.22, 0.175, 0.235, 0, 0.02], [0.7, 0.188, 0.142, 0.168], [0.93, 0.162, 0.115, 0.13], [1.05, 0.126, 0.1, 0.1]]);
const kuyrukAg = (x, y) => { const w = yum(0.95, 0.74, y); return ['kok', 1 - w, 'ek', w]; };
const VY = [0.93, 0.985, 1.04, 1.095, 1.15, 1.205, 1.26, 1.315, 1.37, 1.425, 1.478]; // omur yükseklikleri
const UZ = [0.05, 0.06, 0.075, 0.09, 0.11, 0.135, 0.165, 0.195, 0.205, 0.17, 0.12];  // omur dikeni boyları (kürek kemiği hizasında en uzun)
export default {
  kimlik: 'omurgakiran', kis: [1, 0.46, 0.36, 0.12], kz, efekt: 'omurga', catlak: '#b8f25a', kenar: 0.6, yuz: null,
  susler: { ek: { ust: 'kok', p: [0, 0.93, 0.13] }, hale1: { ust: 'gogus', p: [0, 1.35, 0.16] } },
  eldiven: () => ({ mal: deri, parmakMal: kemikD, ust: kemikK, kalin: 0.9, sivri: 1 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: kolY(o), dil: 11, off: 0.002, mal: deri, ag: kolAg });
    // ön kolda dışarı çıkmış dirsek kemiği: üst üste üç levha, aralarında ışık, sırtında dikenler
    for (const [i, a, b] of [[0, -0.525, -0.44], [1, -0.455, -0.365], [2, -0.38, -0.29]]) o.yama(kz, { u: [0.07, 0.43], y: [a, b], nu: 4, nv: 3, off: 0.005 + i * 0.003, kal: 0.009, mal: i === 1 ? kemikK : kemikD, ag: 'onkol', sekil: (s, t) => [0.5 + (s - 0.5) * (0.62 + 0.38 * t), t - 0.5 * Math.abs(s - 0.5) * (1 - t)] });
    for (const u of [0.045, 0.455]) o.serit(kz, [[u, -0.52], [u + 0.015, -0.4], [u, -0.3]], { en: 0.006, off: 0.005, mal: isik, ag: 'onkol', n: 5 });
    for (let i = 0; i < 3; i++) o.otur(kz, 0.27, -0.475 + i * 0.075, 0.014, () => o.boru([[0, -0.008, 0.004, 0.009], [0, 0.012, -0.022 - i * 0.005, 0.0065], [0, 0.042, -0.04 - i * 0.009, 0.0012]], { dil: 5, mal: kemikD, ag: 'onkol', enCok: 1 }));
    o.serit(kz, [[0.6, -0.5], [0.88, -0.45], [0.6, -0.4], [0.88, -0.35], [0.6, -0.3]], { en: 0.007, off: 0.004, mal: bez, ag: kolAg, n: 8, enCok: 0 });
    if (!o.birinci) { o.yama(kz, { u: [0.08, 0.42], y: [-0.27, -0.2], nu: 3, nv: 2, off: 0.006, kal: 0.01, mal: kemikK, ag: kolAg, enCok: 2 }); isaretKoy(o, kz, 0.008, -0.13); }
  },
  beden(o, kat) {
    giysi(o, gz, { ...deri, r: (x, y) => karis(renk('#12211f'), renk('#22403a'), yum(1.0, 1.35, y)) }, { off: (u, y) => 0.003 - 0.035 * yum(0.99, 0.93, y) });
    // --- OMURGA: ışık kanalı, omur gövdeleri, yan çıkıntılar, dışarı taşan dikenler ---
    o.serit(gz, [[0.5, 0.9], [0.5, 1.1], [0.5, 1.3], [0.5, 1.48]], { en: 0.034, off: 0.011 + o.sev * 0.004, mal: isik, ag: govdeAg, n: 8, enCok: 3 });
    for (const s of [-1, 1]) o.serit(gz, [[0.5 + s * 0.05, 0.95], [0.5 + s * 0.042, 1.12], [0.5 + s * 0.06, 1.28], [0.5 + s * 0.1, 1.42]], { en: 0.008, off: 0.007, mal: isikS, ag: govdeAg, n: 6 });
    VY.forEach((y, i) => { const p = gz.nokta(0.5, y, 0.014), L = UZ[i], g = 0.72 + 0.4 * Math.sin((i + 1) / 12 * 3.14), kaba = i % 2 ? 1 : 3;
      if (o.sev < 2) o.yer({ p: [p[0], p[1], p[2] + 0.004], r: [-0.12, 0, 0] }, () => o.blok(0.046 * g, 0.032, 0.03, { mal: kemikK, ag: govdeAg, pah: 0.007, ust: [0.8, 0.9] }));
      o.boru([[-0.052 * g, y + 0.012, p[2] - 0.004, 0.003], [0, y, p[2] + 0.012, 0.011, 0.01], [0.052 * g, y + 0.012, p[2] - 0.004, 0.003]], { dil: 5, mal: kemikD, ag: govdeAg, enCok: 0 });
      o.boru([[0, y - 0.004, p[2] + 0.004, 0.012 * g, 0.018 * g], [0, y + 0.012, p[2] + L * 0.45, 0.0095 * g, 0.016 * g], [0, y + 0.03 + L * 0.16, p[2] + L * 0.82, 0.006 * g, 0.01 * g], [0, y + 0.045 + L * 0.38, p[2] + L, 0.0012]], { dil: 5, mal: kemik, ag: govdeAg, ref: [0, 1, 0], enCok: kaba }); });
    // sırttan arkaya ve yana taşan kaburga kemerleri (üç çift, sağ yan daha uzun: bakışımsız siluet)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = 1.4 - i * 0.085, k = (s > 0 ? 1.12 : 0.9) * [1, 0.86, 0.68][i], z = gz.nokta(0.5, y, 0.012)[2]; o.boru([[s * 0.018, y, z, 0.012, 0.009], [s * 0.1 * k, y + 0.045, z + 0.085 * k, 0.0125, 0.009], [s * 0.21 * k, y + 0.085 - i * 0.02, z + 0.1 * k, 0.0115, 0.008], [s * 0.3 * k, y + 0.075 - i * 0.03, z + 0.035 * k, 0.0085, 0.006], [s * 0.345 * k, y + 0.02 - i * 0.03, z - 0.055 * k, 0.0012]], { dil: 6, mal: kemik, ag: 'gogus', ref: [0, 1, 0], enCok: i === 1 ? 2 : 3 }); }
    // göğsü saran kaburgalar ve göğüs kemiği
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 1.375 - i * 0.062, N = []; for (let j = 0; j <= 5; j++) { const t = j / 5, U = ara(0.4, 0.035 + i * 0.012, t); N.push([...gz.nokta(s * U, y + 0.03 * Math.sin(t * 3.14) - 0.045 * t, 0.006), 0.0105 * (1 - 0.45 * t), 0.0065]); } o.boru(N, { dil: 5, mal: i % 2 ? kemikK : kemikD, ag: govdeAg, ref: gz.dik(s * 0.2, y), enCok: i % 2 ? 0 : 2, kapak: [0, 1] }); }
    o.yama(gz, { u: [-0.028, 0.028], y: [1.13, 1.41], nu: 2, nv: 5, off: 0.006, kal: 0.012, mal: kemikD, ag: govdeAg, sekil: (s, t) => [0.5 + (s - 0.5) * (0.35 + 0.65 * t), t], enCok: 2 }); o.serit(gz, [[0, 1.17], [0, 1.27], [0, 1.38]], { en: 0.006, off: 0.0195, mal: isik, ag: govdeAg, n: 4 });
    // omuzlar: sağda üst üste omur zırhı, solda kısa kemik dikenler
    for (let i = 0; i < 3; i++) o.yer({ p: [0.165 + i * 0.034, 1.462 - i * 0.034, 0.008], r: [0, 0, -0.55 - i * 0.32] }, () => o.blok(0.085 - i * 0.008, 0.026, 0.135 - i * 0.014, { mal: i === 1 ? kemikK : kemikD, ag: i === 2 ? 'ustkolR' : 'kopruR', pah: 0.011, ust: [0.72, 0.8] }));
    for (let i = 0; i < 3; i++) o.boru([[0.17 + i * 0.03, 1.475 - i * 0.03, 0.01, 0.012], [0.19 + i * 0.045, 1.525 - i * 0.03, 0.025, 0.009], [0.2 + i * 0.062, 1.59 - i * 0.045, 0.06, 0.0012]], { dil: 5, mal: kemikD, ag: i === 2 ? 'ustkolR' : 'kopruR', enCok: i ? 1 : 3 });
    for (let i = 0; i < 2; i++) o.boru([[-0.16 - i * 0.032, 1.45 - i * 0.025, 0.02, 0.015, 0.011], [-0.19 - i * 0.045, 1.49 - i * 0.03, 0.04, 0.011, 0.008], [-0.21 - i * 0.06, 1.535 - i * 0.035, 0.095, 0.0012]], { dil: 5, mal: kemikK, ag: 'kopruL', enCok: 2 });
    // kemer: iç içe omur halkası + kasık levhası
    o.loft(gz, { y: [0.99, 1.0, 1.03, 1.04], dil: 16, off: (u, y) => (y > 0.995 && y < 1.035 ? 0.014 : 0.008), mal: deriA, ag: govdeAg }); for (const u of [0.1, 0.2, 0.3, -0.1, -0.2, -0.3]) o.otur(gz, u, 1.015, 0.018, () => o.blok(0.036, 0.034, 0.016, { mal: kemikK, ag: govdeAg, pah: 0.006, enCok: 0 }));
    o.otur(gz, 0, 1.005, 0.02, () => { o.levha([[0, -0.07], [0.03, -0.02], [0.05, 0.03], [0.016, 0.02], [0, 0.034], [-0.016, 0.02], [-0.05, 0.03], [-0.03, -0.02]], 0.014, { mal: kemikD, ag: 'kok', enCok: 2 }); o.yer({ p: [0, -0.012, -0.009] }, () => o.kristal(0.008, 0.03, { mal: isik, ag: 'kok', enCok: 1 })); });
    // yırtık bel örtüsü (önde ve yanlarda; arkada kuyruğa yer açık)
    const K = { mal: bez, arkaMal: bezI, uc: isikS, ag: etekAg(0.5), ust: 1.01 }; o.oynak(dalga(0.92, 0.2, [0.018, 0.004, 0.034]), () => { yirtik(o, etek, { ...K, u: [-0.085, 0.085], alt: 0.4, dis: 0.16, nu: 5, nv: 5, off: 0.012 }); for (const s of [-1, 1]) { panel(o, etek, { u: s > 0 ? [0.12, 0.38] : [0.62, 0.88], ust: 1.01, alt: 0.76, uc: 0.45, nu: 4, nv: 3, off: 0.004, mal: bez, arkaMal: bezI, ag: etekAg(0.6) }); for (let i = 0; i < 3; i++) panel(o, etek, { u: s > 0 ? [0.15 + i * 0.02, 0.35 - i * 0.02] : [0.65 + i * 0.02, 0.85 - i * 0.02], ust: 0.99 - i * 0.075, alt: 0.895 - i * 0.075, uc: 0.62, nu: 3, nv: 2, off: 0.036 - i * 0.004, kat: 0, mal: i % 2 ? kemikK : kemikD, arkaMal: bezI, kenar: bezI, kenarEn: 0.007, ag: etekAg(0.6), enCok: 2 }); } });
    // KUYRUK: omurganın kalçadan sarkan devamı
    { const N = [], n = 8, kp = (t) => [0.02 * Math.sin(t * 5), 0.92 - 0.6 * t + 0.09 * t * t, 0.125 + 0.24 * Math.sin(t * 1.9)]; for (let i = 0; i <= n; i++) { const t = i / n; N.push([...kp(t), 0.021 * (1 - t) + 0.0015]); } o.boru(N, { dil: 6, mal: deri, ag: kuyrukAg, ref: [1, 0, 0] });
      for (let i = 0; i < 7; i++) { const t = 0.06 + i * 0.13, p = kp(t), k = 1 - 0.62 * t; o.yer({ p, r: [-0.5 - t * 0.35, 0, 0] }, () => { o.blok(0.052 * k, 0.036 * k, 0.05 * k, { mal: i % 2 ? kemikK : kemikD, ag: kuyrukAg, pah: 0.009 * k, ust: [0.75, 0.8], enCok: 1 }); o.boru([[0, 0, 0.012, 0.009 * k, 0.012 * k], [0, -0.012, 0.045 * k, 0.006 * k], [0, -0.03, 0.085 * k, 0.001]], { dil: 4, mal: kemikD, ag: kuyrukAg, ref: [1, 0, 0], enCok: i % 2 ? 1 : 3 }); }); }
      const u = kp(1); o.yer({ p: u, r: [-2.2, 0, 0] }, () => o.kristal(0.017, 0.12, { mal: isik, ag: kuyrukAg, dil: 5 })); }
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, deri, { ust: kemikK, parmakMal: kemikD, sivri: 1, kalin: 0.92 }); });
      o.bacak(yan, () => { o.loft(bz, { y: BACAK_TAM, dil: 11, off: 0.001, mal: deri, ag: bacakAg });
        o.yama(bz, { u: [-0.16, 0.16], y: [0.15, 0.47], nu: 3, nv: 5, off: 0.004 + 0.012 * Math.min(1, o.sev), kal: (s, t) => 0.01 + 0.012 * can(s - 0.5, 0.12), mal: kemikD, ag: 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (0.4 + 0.6 * Math.sin(t * 2.6)), t] }); o.yama(bz, { u: [-0.14, 0.14], y: [0.5, 0.6], nu: 3, nv: 3, off: 0.006, kal: 0.017, mal: kemikK, ag: bacakAg, enCok: 2 });
        o.yama(bz, { u: [0.12, 0.4], y: [0.66, 0.86], nu: 3, nv: 3, off: 0.004, kal: 0.01, mal: kemikK, ag: 'uyluk', enCok: 1, sekil: (s, t) => [s, t + 0.4 * (s - 0.5) * (1 - t)] }); for (const s of [-1, 1]) o.serit(bz, [[s * 0.19, 0.18], [s * 0.21, 0.32], [s * 0.17, 0.46]], { en: 0.006, off: 0.006, mal: isikS, ag: 'baldir', n: 4 });
        botKoy(o, { mal: deri, taban: kemikK, uc: kemikD, en: 1.0, topuk: 0.02, sivri: 0.8, tabanY: 0.014 }); });
    }
    // --- BAŞ: yüzsüz koyu maske, ortadan ikiye ayrılan kemik yanak levhaları, eğik iki ışık yarığı ---
    boyunKoy(o, gz, deriA, 1.45); o.loft(hz, { y: [1.541, 1.57, 1.62, 1.68, 1.73, 1.765, 1.7925], dil: 14, off: 0.004, mal: deri, ag: 'bas' });
    for (const s of [-1, 1]) {
      o.yama(hz, { u: s > 0 ? [0.022, 0.2] : [-0.2, -0.022], y: [1.555, 1.662], nu: 4, nv: 3, off: 0.006, kal: 0.01, mal: kemikD, ag: 'bas', kose: 0.1, sekil: (a, t) => { const d = s > 0 ? a : 1 - a; return [a, t + (1 - t) * 0.75 * d * d]; } }); // yanak
      o.yama(hz, { u: s > 0 ? [0.018, 0.21] : [-0.21, -0.018], y: [1.688, 1.775], nu: 4, nv: 3, off: 0.007, kal: 0.012, mal: kemikD, ag: 'bas', kose: 0.1, sekil: (a, t) => { const d = s > 0 ? a : 1 - a; return [a, t + (1 - t) * 0.42 * d]; } }); // alın
      o.serit(hz, [[s * 0.03, 1.668], [s * 0.085, 1.68], [s * 0.15, 1.7]], { en: 0.013, off: 0.008, mal: isik, ag: 'bas', n: 4, enCok: 3 });
      // geriye süpürülen boynuz
      o.boru([[s * 0.062, 1.745, 0.0, 0.017, 0.014], [s * 0.098, 1.785, 0.05, 0.0145, 0.012], [s * 0.118, 1.83, 0.125, 0.0105, 0.009], [s * 0.104, 1.895, 0.19, 0.006], [s * 0.078, 1.95, 0.215, 0.0012]], { dil: 6, mal: kemik, ag: 'bas', ref: [1, 0, 0] }); o.yer({ p: [s * 0.082, 1.768, 0.026], r: [0.9, 0, -s * 0.5] }, () => o.halka(0.018, 0.005, 0.006, { mal: isik, ag: 'bas', dil: 8, enCok: 0 }));
    }
    o.serit(hz, [[0, 1.56], [0, 1.65], [0, 1.77]], { en: 0.007, off: 0.0075, mal: isikS, ag: 'bas', n: 6 });
    // omurganın başa çıkan devamı: enseden alına ibik
    [[0.5, 1.6, 0.055], [0.5, 1.66, 0.075], [0.5, 1.715, 0.085], [0.5, 1.76, 0.08]].forEach(([u, y, L], i) => { const p = hz.nokta(u, y, 0.002); o.boru([[0, p[1] - 0.006, p[2], 0.011, 0.015], [0, p[1] + 0.012, p[2] + L * 0.6, 0.0075, 0.011], [0, p[1] + 0.035 + i * 0.012, p[2] + L, 0.0012]], { dil: 5, mal: kemikD, ag: 'bas', ref: [0, 1, 0], enCok: i % 2 ? 1 : 2 }); });
    for (const [z, h] of [[0.03, 0.075], [-0.015, 0.06], [-0.05, 0.04]]) o.boru([[0, 1.778 - (z < -0.03 ? 0.012 : 0), z, 0.009, 0.015], [0, 1.79 + h * 0.5, z + 0.014, 0.006, 0.01], [0, 1.785 + h, z + 0.045, 0.0012]], { dil: 5, mal: kemikD, ag: 'bas', ref: [0, 0, 1], enCok: 1 });
    // omurga çevresinde ağır ağır dönen kopuk kemik parçaları
    [[0.2, 1.56, 0.3], [-0.23, 1.44, 0.29], [0.13, 1.2, 0.32], [-0.12, 1.63, 0.27]].forEach(([x, y, z], i) => o.oynak([0, 0.018, 0.012, 0.15 + i * 0.22], () => o.yer({ p: [x, y, z], r: [i, i * 1.4, i * 0.8] }, () => o.kristal(0.009, 0.045, { mal: i % 2 ? isikS : kemikD, ag: 'hale1', dil: 5, enCok: 1 }))));
  },
};
