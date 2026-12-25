import { Yuzey, M, yum, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, BACAK_TAM, basKoy, boyunKoy, sacKep, tutam, panel, elKoy, botKoy, giysi, isaretKoy, kolY, yirtik } from './ortak.js';
import { yuzCiz } from './doku.js';
// TEBDİL: tek bir bedende durmayı öğrenememiş gezgin. Üstündeki her parça bir biçiminden kalma: sol omuzda post, sağ omuzda zırh plakası, kemerde boynuz ve kıvılcım tılsımı.
// Biçim değiştirmeyi sezdiren ayrıntı: sağ yanağı ve sağ kolu pullanmış, pulları durmadan yerinden kalkıp yerine oturur; göz bebekleri dik yarık.
// Yüz: ince uzun çene, yüksek elmacık, sivri kulak, esmer-zeytin ten; sağ şakaktan çeneye inen, kenarları ışıyan pullar
const pullar = (x, X, Y, dolu) => { x.lineCap = 'round'; const R = (Y(1.6) - Y(1.612)) * 0.62; for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const y = 1.742 - j * 0.0145, s = 0.232 - i * 0.026 - (j % 2) * 0.013, sinir = 0.105 + 0.05 * Math.sin(j * 1.35 + 0.6); if (s < sinir) continue; const k = Math.min(1, (s - sinir) / 0.05); x.globalAlpha = 0.35 + 0.65 * k; x.beginPath(); x.arc(X(s), Y(y), R * (0.75 + 0.25 * k), 0.15, Math.PI - 0.15); if (dolu) { x.closePath(); x.fill(); } else x.stroke(); } x.globalAlpha = 1; };
const YUZ = { cene: 0.84, en: 0.96, sakak: 0.98, ceneUcu: 1.25, elma: 2.0, avurt: 0.75, burun: 0.95, burunEn: 0.8, kemer: 0.35, kasKemik: 1.05, cukur: 1.2, dudakKal: 1.05, gozU: 0.069, ceneY: -2, gozY: 1, tepe: 1, kulak: 1.1, kulakSivri: 0.02,
  ten: '#a8744a', golge: '#4a2616', kas: '#1d1a26', kasKal: 5, kasEgim: 9, kasBoy: 31, kasKavis: 5, goz: '#ff5cf0', gozAk: '#efe6da', gozEn: 29, gozBoy: 11.5, gozR: 1.1, egim: 4.5, bebek: 'yarik', gozIsik: 0.85, far: '#0f3a40', farGuc: 0.6, dudak: '#7d4038', dudakBoy: 7, agizEn: 23, gulus: 3, allik: 0.08, sac: '#15131d', sacGuc: 0.6,
  boya(x, X, Y) { x.fillStyle = '#16484e'; pullar(x, X, Y, true); x.strokeStyle = '#ff7af2'; x.lineWidth = 2.6; pullar(x, X, Y, false); }, isik(x, X, Y) { x.strokeStyle = '#fff'; x.lineWidth = 2.6; pullar(x, X, Y, false); } };
const kz = kolYuzey(0.94, 0.98), bz = bacakYuzey(0.93), gz = govdeYuzey({ omuz: 1.06, gogus: 1.02, bel: 0.86, kalca: 0.93, der: 1.0 }), hz = basYuzey(YUZ);
const ten = M('#a8744a', 'ten', 0.6), sac = M('#1a1724', 'sac', 0.45), petrol = M('#155d64', 'kumas', 0.8), petrolA = M('#2a8a8c', 'kumas', 0.76), koyu = M('#12191f', 'deri', 0.48), post = M('#7a4028', 'sac', 0.75), postA = M('#d08a50', 'sac', 0.7), bakir = M('#c67b46', 'metal', 0.28, 0.9), macun = M('#ff4fe6', 'seramik', 0.4, 0, 1.25), macunS = M('#c238b4', 'seramik', 0.45, 0, 0.6), astar = M('#7c1f74', 'kumas', 0.7), boynuz = M('#d9c7a4', 'seramik', 0.36), amber = M('#ffc648', 'seramik', 0.35, 0, 1.3);
// pul: açıya ve yüksekliğe göre petrolden mora kayan, ne metal ne deri bir yüzey
const pul = { ...M('#1a6a70', 'seramik', 0.24, 0.25), r: (x, y, z) => karis(renk('#125860'), renk('#7a2c86'), 0.5 + 0.5 * Math.sin(y * 31 + x * 17 - z * 23)) }, pulK = M('#0c2f36', 'seramik', 0.4);
const etek = new Yuzey([[0.1, 0.27, 0.22, 0.32, 0, 0.05], [0.4, 0.228, 0.185, 0.25, 0, 0.024], [0.72, 0.19, 0.146, 0.176], [0.94, 0.162, 0.116, 0.132], [1.06, 0.13, 0.102, 0.102]]);
export default {
  kimlik: 'tebdil', kis: [1, 0.5, 0.36, 0.13], kz, efekt: 'tebdil', catlak: '#ff4fe6', kenar: 0.6, yuz: yuzCiz(YUZ),
  susler: { ek: { ust: 'gogus', p: [0, 1.45, 0.11] }, hale1: { ust: 'gogus', p: [0.2, 1.42, 0.05] } },
  eldiven: (yan) => (yan === 'R' ? { mal: pulK, parmakMal: pul, ust: pul, kalin: 1.06, sivri: 1, pence: { mal: boynuz, boy: 0.014 } } : { mal: koyu, parmakMal: ten, ust: null, kalin: 0.94 }),
  kolGiydir(o, yan) {
    if (yan === 'R') { // pullanmış kol: el tarafına doğru sıklaşan sıralar, dışta birkaç pul yerinden oynar
      o.loft(kz, { y: kolY(o), dil: 11, off: 0.003, mal: pulK, ag: kolAg });
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const y = -0.525 + j * 0.042, u = -0.08 + i * 0.15 + (j % 2) * 0.07, oyn = (i + j * 2) % 5 === 0; o.oynak(oyn ? [0.022, 0.012, -0.008, 0.1 + ((i * 7 + j * 3) % 9) * 0.1] : null, () => o.yama(kz, { u: [u - 0.072, u + 0.072], y: [y, y + 0.058], nu: 2, nv: 2, off: 0.004 + j * 0.0008, kal: (s, t) => 0.004 + 0.008 * (1 - t), mal: oyn ? macunS : pul, ag: 'onkol', kose: 0, sekil: (s, t) => [0.5 + (s - 0.5) * (0.35 + 0.65 * Math.min(1, t * 1.8)), t], enCok: (i + j) % 2 ? 0 : 1 })); }
      if (o.sev >= 2) o.yama(kz, { u: [0, 0.5], y: [-0.52, -0.29], nu: 4, nv: 3, off: 0.005, kal: 0.012, mal: pul, ag: 'onkol' });
      o.serit(kz, [[-0.12, -0.5], [-0.06, -0.41], [-0.13, -0.31]], { en: 0.006, off: 0.006, mal: macun, ag: 'onkol', n: 6 });
    } else { // sargılı kol, bakır bilezik, post manşet
      o.loft(kz, { y: kolY(o), dil: 11, off: (u, y) => 0.004 + 0.003 * Math.sin(y * 120 + u * 6.28), mal: petrol, ag: kolAg });
      o.serit(kz, [[-0.4, -0.52], [0.0, -0.485], [0.45, -0.45], [0.9, -0.415], [1.35, -0.38], [1.8, -0.345]], { en: 0.024, off: 0.0085, mal: koyu, ag: 'onkol', n: 22, enCok: 1 });
      o.loft(kz, { y: [-0.545, -0.54, -0.522, -0.517], dil: 14, off: (u, y) => (y > -0.542 && y < -0.519 ? 0.012 : 0.006), mal: bakir, ag: 'onkol' });
      for (let i = 0; i < 9; i++) { const u = i / 9; o.otur(kz, u, -0.3, 0.006, () => o.boru([[0, 0.012, 0, 0.012, 0.006], [0, -0.022, -0.012, 0.01, 0.005], [0.004, -0.055 - 0.012 * (i % 3), -0.014, 0.0012]], { dil: 4, mal: i % 2 ? post : postA, ag: 'onkol', enCok: i % 2 ? 0 : 1 })); }
    }
    if (!o.birinci) isaretKoy(o, kz, 0.012, -0.12);
  },
  beden(o, kat) {
    giysi(o, gz, { ...petrol, r: (x, y) => karis(renk('#0e3a40'), renk('#17595f'), yum(1.0, 1.4, y)) }, { off: (u, y) => 0.003 - 0.034 * yum(0.99, 0.93, y) });
    // göğüste çaprazlanan iki yaka: post kenarlı; aralarında pullu ten
    o.yama(gz, { u: [-0.07, 0.07], y: [1.24, 1.44], nu: 3, nv: 4, off: 0.003, kal: 0.006, mal: pul, ag: govdeAg, sekil: (s, t) => [0.5 + (s - 0.5) * (0.12 + 0.88 * t), t], enCok: 2 });
    for (const s of [-1, 1]) { o.yama(gz, { u: s > 0 ? [0.02, 0.2] : [-0.2, -0.02], y: [1.02, 1.44], nu: 4, nv: 6, off: 0.006 + (s > 0 ? 0.004 : 0), kal: 0.009, mal: s > 0 ? petrolA : koyu, ag: govdeAg, kose: 0, sekil: (a, t) => { const d = s > 0 ? a : 1 - a, D = d + (1 - d) * 0.42 * t - 0.28 * (1 - t) * (1 - d); return [s > 0 ? D : 1 - D, t]; }, enCok: 2 }); o.serit(gz, [[s * -0.028, 1.04], [s * 0.012, 1.2], [s * 0.062, 1.32], [s * 0.1, 1.44]], { en: 0.013, off: 0.019, mal: s > 0 ? bakir : postA, ag: govdeAg, n: 8 }); }
    // sırtta dört biçimin dört ışıyan izi
    for (let i = 0; i < 4; i++) o.serit(gz, [[0.5 - 0.075 + i * 0.05, 1.12 + 0.02 * (i % 2)], [0.5 + (i - 1.5) * 0.012, 1.24], [0.5 + (i - 1.5) * 0.06, 1.4]], { en: 0.007, off: 0.007, mal: i % 2 ? macunS : macun, ag: govdeAg, n: 6 });
    // kemer ve dört tılsım: kıvılcım taşı, diken demeti, plakalı küre, boynuz
    o.loft(gz, { y: [0.985, 0.995, 1.04, 1.05], dil: 16, off: (u, y) => (y > 0.99 && y < 1.045 ? 0.018 : 0.01), mal: koyu, ag: govdeAg }); o.serit(gz, [[-0.5, 1.018], [-0.25, 1.018], [0, 1.018], [0.25, 1.018], [0.5, 1.018]], { en: 0.01, off: 0.0195, mal: bakir, ag: govdeAg, n: 14 });
    const asili = (u, f) => o.otur(gz, u, 1.0, 0.03, () => { o.boru([[0, 0.01, 0, 0.004], [0, -0.05, -0.006, 0.004]], { dil: 4, mal: koyu, ag: 'kok', enCok: 0 }); o.yer({ p: [0, -0.078, -0.012] }, f); });
    asili(-0.045, () => o.kristal(0.017, 0.06, { mal: amber, ag: 'kok', enCok: 2 })); asili(0.055, () => { for (let i = 0; i < 4; i++) o.boru([[(i - 1.5) * 0.007, 0.02, 0, 0.005], [(i - 1.5) * 0.013, -0.045 - 0.008 * (i % 2), -0.004, 0.0008]], { dil: 4, mal: i % 2 ? postA : boynuz, ag: 'kok', enCok: 1 }); });
    asili(0.13, () => { o.boru([[0, -0.026, 0, 0.004], [0, -0.016, 0, 0.022], [0, 0.004, 0, 0.026], [0, 0.022, 0, 0.004]], { dil: 7, mal: pulK, ag: 'kok', enCok: 1 }); o.yer({ p: [0, 0, 0] }, () => o.halka(0.027, 0.004, 0.006, { mal: macun, ag: 'kok', dil: 10, enCok: 1 })); });
    asili(-0.125, () => o.boru([[0, 0.022, 0, 0.012], [0.004, -0.014, -0.01, 0.0105], [0.018, -0.04, -0.004, 0.007], [0.036, -0.045, 0.004, 0.001]], { dil: 6, mal: boynuz, ag: 'kok', enCok: 1 }));
    // eşit olmayan üç eteklik: solda uzun, sağda kısa, arkada çatal (içi mor astar)
    const K = { mal: petrol, arkaMal: astar, uc: macunS, ag: etekAg(0.55), ust: 1.02 }; o.oynak(dalga(0.92, 0.2, [0.016, 0.004, 0.038]), () => { yirtik(o, etek, { ...K, u: [-0.43, -0.09], alt: 0.2, dis: 0.1, nu: 8, nv: 6 }); for (let i = 0; i < 3; i++) panel(o, etek, { u: [0.13 + i * 0.015, 0.37 - i * 0.015], ust: 1.0 - i * 0.08, alt: 0.895 - i * 0.08, uc: 0.62, nu: 4, nv: 2, off: 0.034 - i * 0.007, kat: 0.002, mal: i === 1 ? pulK : pul, arkaMal: pulK, ag: etekAg(0.7) }); });
    // sol omuz: kabarık post (iz sürenden); sağ omuz: üst üste zırh plakası (gülleden)
    const T = o.sev ? 11 : 20; for (let i = 0; i < T; i++) { const t = i / T, sr = i % 3, a = t * 5.2 - 1.3, x = -0.17 - 0.052 * sr, y = 1.485 - 0.05 * sr, z = 0.02 + 0.095 * Math.sin(a) * (1 - 0.12 * sr); o.boru([[x, y, z, 0.036, 0.018], [x - 0.055, y + 0.006 + 0.014 * (i % 2), z * 1.35 + 0.012, 0.032, 0.015], [x - 0.115 - 0.016 * (i % 4), y - 0.07, z * 1.65 + 0.04, 0.0015]], { dil: 5, mal: i % 3 ? post : postA, ag: sr === 2 ? 'ustkolL' : 'kopruL', ref: [0, 1, 0.2], enCok: i % 2 ? 1 : 3 }); }
    for (let i = 0; i < 3; i++) o.yer({ p: [0.158 + i * 0.04, 1.474 - i * 0.036, 0.004], r: [0, 0, -0.5 - i * 0.34] }, () => { o.blok(0.115 - i * 0.004, 0.034, 0.19 - i * 0.016, { mal: i === 1 ? pulK : pul, ag: i === 2 ? 'ustkolR' : 'kopruR', pah: 0.012, ust: [0.7, 0.76], enCok: 3 }); o.yer({ p: [0, 0.016, 0] }, () => o.blok(0.012, 0.007, 0.1, { mal: bakir, ag: i === 2 ? 'ustkolR' : 'kopruR', pah: 0.002, enCok: 1 })); });
    // omuzdan kopup dönen birkaç pul
    [[0.26, 1.56, 0.05], [0.31, 1.44, 0.11], [0.19, 1.6, -0.03], [0.3, 1.34, 0.04]].forEach(([x, y, z], i) => o.oynak([0.03, 0.02, 0.014, 0.12 + i * 0.22], () => o.yer({ p: [x, y, z], r: [i, i * 1.3, i * 0.7] }, () => o.levha([[-0.014, 0.012], [-0.01, -0.012], [0, -0.02], [0.01, -0.012], [0.014, 0.012]], 0.005, { mal: i % 2 ? macunS : pul, ag: 'hale1', enCok: 1, pah: 0.002 }))));
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); const E = this.eldiven(yan); elKoy(o, E.mal, { parmakMal: E.parmakMal, ust: E.ust || undefined, sivri: E.sivri || 0, kalin: E.kalin }); });
      o.bacak(yan, () => { o.loft(bz, { y: BACAK_TAM, dil: 11, off: 0.002, mal: yan === 'R' ? { ...pulK, r: (x, y) => karis(renk('#0c2f36'), renk('#12191f'), yum(0.55, 0.75, y)) } : koyu, ag: bacakAg });
        if (yan === 'R') for (let j = 0; j < 4; j++) o.yama(bz, { u: [-0.13 + 0.03 * (j % 2), 0.17 + 0.03 * (j % 2)], y: [0.17 + j * 0.085, 0.285 + j * 0.085], nu: 3, nv: 2, off: 0.004 + j * 0.0015, kal: (s, t) => 0.006 + 0.008 * (1 - t), mal: pul, ag: 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (0.4 + 0.6 * Math.min(1, t * 1.7)), t], enCok: j % 2 ? 1 : 2 });
        else { o.serit(bz, [[0, 0.16], [0.5, 0.21], [1, 0.26], [1.5, 0.31], [2, 0.36], [2.5, 0.41]], { en: 0.026, off: 0.007, mal: petrolA, ag: 'baldir', n: 24, enCok: 1 }); for (let i = 0; i < 8; i++) o.otur(bz, i / 8, 0.46, 0.006, () => o.boru([[0, 0.012, 0, 0.018, 0.008], [0, -0.03, -0.014, 0.015, 0.007], [0, -0.075 - 0.014 * (i % 2), -0.014, 0.0015]], { dil: 4, mal: i % 2 ? post : postA, ag: 'baldir', enCok: i % 2 ? 0 : 1 })); }
        botKoy(o, { mal: koyu, taban: M('#0b0f13', 'deri', 0.7), uc: yan === 'R' ? pul : bakir, en: 1.04, sivri: 0.5, tabanY: 0.026 }); });
    }
    // --- BAŞ: bir yana yatan tüy gibi yassı saç bıçakları, enseden inen uzun örgü ---
    boyunKoy(o, gz, ten, 1.45); basKoy(o, hz, kat, ten);
    const cz = (u) => { const a = Math.abs(u); return ara(1.757 + 0.006 * Math.sin(u * 20), 1.712, yum(0.08, 0.17, a)) - 0.055 * yum(0.2, 0.25, a) - 0.085 * yum(0.29, 0.44, a); };
    sacKep(o, hz, cz, (u, t) => 0.006 + 0.012 * Math.min(1, t * 2.5), sac, { nu: 18, nv: 5 });
    const ucSac = { ...sac, r: (x, y, z) => karis(renk('#1a1724'), renk('#1f7f86'), yum(1.74, 1.88, y - x * 0.35)) };
    for (let i = 0; i < 9; i++) { const u = -0.13 + i * 0.045, k = Math.sin((i + 1.2) / 9.5 * 3.14); tutam(o, hz, { u, y: 1.752 + 0.02 * k, git: [-0.12, 0.03], off: 0.012, kalk: 0.02, savur: [-0.05 - 0.05 * k, 0.045 + 0.055 * k, 0.045 + 0.012 * i], en: 0.022, kal: 0.006, n: 5, mal: i % 3 === 1 ? petrolA : ucSac, enCok: i % 2 ? 1 : 3 }); }
    for (const [u, L] of [[0.21, -0.09], [-0.2, -0.13]]) tutam(o, hz, { u, y: 1.725, git: [0.012, L], off: 0.01, kalk: 0.012, savur: [u * 0.05, 0, -0.012], en: 0.015, kal: 0.006, n: 5, mal: sac, enCok: 1 });
    { const orgu = (x, y) => { const w = yum(1.5, 1.38, y); return y > 1.56 ? ['bas', 1] : ['gogus', 1 - w, 'ek', w]; }, N = []; for (let i = 0; i <= 14; i++) { const t = i / 14; N.push([0.012 * Math.sin(t * 9), 1.68 - 0.72 * t, 0.1 + 0.05 * Math.sin(t * 2.6) + 0.03 * t, (0.024 - 0.012 * t) * (i % 2 ? 1.15 : 0.82), (0.021 - 0.011 * t) * (i % 2 ? 1.15 : 0.82)]); } o.boru(N, { dil: 6, mal: sac, ag: orgu, ref: [0, 0, 1] });
      for (const t of [0.35, 0.7, 0.96]) o.yer({ p: [0.012 * Math.sin(t * 9), 1.68 - 0.72 * t, 0.1 + 0.05 * Math.sin(t * 2.6) + 0.03 * t] }, () => o.halka(0.024 - 0.009 * t, 0.007, 0.014, { mal: t > 0.9 ? macun : bakir, ag: orgu, dil: 9, enCok: 1 })); for (let i = 0; i < 3; i++) o.boru([[0, 0.97, 0.155, 0.009], [(i - 1) * 0.018, 0.92, 0.16, 0.008], [(i - 1) * 0.03, 0.85 - 0.015 * (i % 2), 0.15, 0.001]], { dil: 4, mal: macunS, ag: 'ek', enCok: 1 }); }
    // sol kulakta boynuz küpe, sağ şakakta küçük çıkıntı
    o.boru([[-0.078, 1.645, 0.006, 0.005], [-0.084, 1.615, 0.002, 0.0045], [-0.074, 1.592, -0.008, 0.0008]], { dil: 5, mal: boynuz, ag: 'bas', enCok: 0 }); for (let i = 0; i < 3; i++) o.boru([[...hz.nokta(0.19 + i * 0.03, hz.T(1.735 - i * 0.016), 0), 0.008], [...hz.nokta(0.2 + i * 0.035, hz.T(1.75 - i * 0.012), 0.024 - i * 0.004), 0.0008]], { dil: 4, mal: i === 1 ? macunS : pul, ag: 'bas', enCok: 1 });
  },
};
