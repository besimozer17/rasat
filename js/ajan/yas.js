import { Yuzey, M, TAKIM_MAL, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, BACAK_TAM, basKoy, boyunKoy, sacKep, elKoy, botKoy, giysi, isaretKoy, kolY, yirtik } from './ortak.js';
import { yuzCiz } from './doku.js';
// YAS: ruh emici. Uçları ışıyan uzun pembe saç, göğüste kaburga kafes (ruhlar efekt.js'te, sayısı ajan.ruhSayisi), belde ruh feneri, yere değmeyen yürüyüş.
// Yüz: ufak, sivri çeneli, çok iri çekik göz (kara göz akı, ışıyan pembe bebek), kaşsız gibi ince kaş, ışıyan gözyaşı izi; ağzı ve burnu yas peçesiyle örtülü
const yaslar = (x, X, Y) => { x.lineWidth = 3.2; x.lineCap = 'round'; for (const s of [-1, 1]) for (const [a, b] of [[0.058, 1.632], [0.074, 1.612], [0.09, 1.638]]) { x.beginPath(); x.moveTo(X(s * a), Y(1.6635)); x.lineTo(X(s * a), Y(b)); x.stroke(); } };
const YUZ = { cene: 0.72, ceneUcu: 0.8, en: 0.95, elma: 1.7, avurt: 0.4, burun: 0.7, burunEn: 0.75, cukur: 1.1, gozU: 0.075, ceneY: 4, agizY: 3, burunY: 2, gozY: -2,
  ten: '#e4d4e2', golge: '#7a4a78', kas: '#8a2a58', kasKal: 2.2, kasEgim: 3, kasBoy: 1.15, kasKavis: 13, kasY: 3, goz: '#ff5fa8', gozAk: '#1c0a18', gozEn: 40, gozBoy: 18, gozR: 7.6, egim: 5, gozUst: 1.3, gozIsik: 1, bebek: 'yarik', dudak: '#8a3058', dudakBoy: 7, agizEn: 16, allik: 0.08, kirpik: 3.4, far: '#8a1f5c', farGuc: 0.6, sac: '#8a1f50',
  boya(x, X, Y) { x.strokeStyle = '#ff7ab8'; x.globalAlpha = 0.95; yaslar(x, X, Y); }, isik: yaslar };
const pece = new Yuzey([[1.44, 0.088, 0.122, 0.1, 0, -0.012, 2], [1.54, 0.08, 0.116, 0.1, 0, -0.008, 2], [1.6, 0.077, 0.112, 0.1, 0, -0.006, 2], [1.64, 0.075, 0.106, 0.1, 0, -0.005, 2], [1.675, 0.074, 0.1, 0.1, 0, -0.004, 2]], (u, y) => 0.012 * can(u, 0.022) * can(y - 1.636, 0.016) - 0.006 * can(Math.abs(u) - 0.11, 0.04) * can(y - 1.6, 0.03));
const kz = kolYuzey(0.84, 0.88), bz = bacakYuzey(0.87), gz = govdeYuzey({ omuz: 0.96, gogus: 0.95, bel: 0.78, kalca: 0.98, der: 0.95, kadin: 0.6 }, (u, y) => -0.045 * can(u, 0.075) * can(y - 1.315, 0.065)), hz = basYuzey(YUZ);
const ten = M('#dcc3c8', 'ten', 0.55), gece = M('#3a1a3c', 'kumas', 0.6), geceA = M('#421c3e', 'kumas', 0.55), ic = M('#7a1f55', 'kumas', 0.6), eld = M('#1d0f1f', 'deri', 0.35), zirh = M('#5b4560', 'metal', 0.24, 0.85), zirhK = M('#36263c', 'metal', 0.3, 0.8), kemik = M('#d9cdd6', 'seramik', 0.22), pembe = M('#ff5fa8', 'seramik', 0.4, 0, 1.1), ruh = M('#7fe8dc', 'seramik', 0.3, 0, 0.9), bosluk = M('#0c0610', 'kumas', 0.95);
// saç: dipte koyu macenta, ortada pembe, uçta ışıyan açık pembe (uzunluğa göre)
const sacR = (x, y, z) => { const t = yum(1.72, 1.02, y - 0.35 * Math.max(0, Math.abs(x) - 0.14)); return t < 0.55 ? karis(renk('#b0205f'), renk('#ff4f9c'), t / 0.55) : karis(renk('#ff4f9c'), renk('#ffb9dc'), (t - 0.55) / 0.45); };
const sac = { ...M('#ff4f9c', 'sac', 0.4), r: sacR, i: (x, y, z) => 0.75 * yum(1.42, 1.02, y - 0.35 * Math.max(0, Math.abs(x) - 0.14)) };
const etek = new Yuzey([[0.05, 0.27, 0.21, 0.38, 0, 0.07], [0.35, 0.225, 0.18, 0.27, 0, 0.03], [0.7, 0.186, 0.142, 0.176], [0.93, 0.158, 0.112, 0.128], [1.05, 0.124, 0.098, 0.098]]);
const yaka = new Yuzey([[1.44, 0.125, 0.085, 0.1, 0, 0.008], [1.5, 0.08, 0.074, 0.084, 0, 0.01], [1.555, 0.082, 0.078, 0.085, 0, 0.006]]);
const sacAg = (x, y) => { if (y > 1.56) return ['bas', 1]; const w = yum(1.56, 1.36, y); return ['bas', 1 - w, 'ek', w]; };
const sacDal = (x, y) => { const w = yum(1.66, 1.05, y); return [0.034 * w, 0.012 * w, 0.04 * w, 0]; };
// uzun saç kütlesi: baş yüzeyinden çıkar, dışa kabarır, uçta süzülür. u başlangıç açısı, y1 uç yüksekliği, a uçta dışa açılma
function lule(o, u, y0, y1, a, en, dal, enCok) {
  const p0 = hz.nokta(u, y0, 0.012), q = u * 6.28318, dx = Math.sin(q), dz = -Math.cos(q), n = 8, N = [];
  for (let i = 0; i <= n; i++) { const t = i / n, k = Math.sin(Math.min(1, t * 1.25) * 1.5708), d = 0.035 * Math.sin(t * 3.14) + a * t * t, s = Math.sin(t * 7.5 + dal) * 0.026 * t, g = (0.55 + 0.75 * Math.sin(Math.min(1, t * 1.15) * 2.55)) * (t > 0.99 ? 0.06 : 1); N.push([p0[0] + dx * d - dz * s, ara(p0[1], y1, t ** 1.12) + (t < 0.2 ? 0.012 * Math.sin(t * 15.7) : 0), p0[2] + dz * d * 0.9 + dx * s + 0.03 * k * (dz > 0 ? 1 : 0.4), en * g, en * 0.5 * g]); }
  o.boru(N, { dil: 6, mal: sac, ag: sacAg, ref: [dx, 0.15, dz], uv: [1, 2], enCok });
}
export default {
  kimlik: 'yas', kis: [1, 0.62, 0.36, 0.12], kz, efekt: 'ruh', catlak: '#ff5fa8', kenar: 0.6, susler: { ek: { ust: 'gogus', p: [0, 1.5, 0.06] }, hale1: { ust: 'gogus', p: [0, 1.44, 0] }, hale2: { ust: 'kok', p: [0.235, 0.96, -0.02] } },
  yuz: yuzCiz(YUZ),
  eldiven: () => ({ mal: eld, parmakMal: eld, ust: zirh, kalin: 0.86, sivri: 1 }),
  kolGiydir(o, yan) {
    o.loft(kz, { y: [...kolY(o).filter((y) => y < -0.215), -0.194], dil: 11, off: 0.002, mal: eld, ag: kolAg }); o.loft(kz, { y: [-0.196, ...kolY(o).filter((y) => y > -0.18)], dil: 11, off: 0.001, mal: ten, ag: kolAg });
    o.loft(kz, { y: [-0.205, -0.196, -0.187], dil: 11, off: 0.005, mal: pembe, ag: kolAg, enaz: 6 });
    o.yama(kz, { u: [0.08, 0.42], y: [-0.5, -0.3], nu: 4, nv: 4, off: 0.004, kal: 0.008, mal: zirh, ag: 'onkol', sekil: (s, t) => [0.5 + (s - 0.5) * (0.45 + 0.55 * Math.sin(t * 2.6)), t] }); o.serit(kz, [[0.25, -0.49], [0.25, -0.31]], { en: 0.005, off: 0.0135, mal: pembe, ag: 'onkol' });
    o.serit(kz, [[0.6, -0.5], [0.9, -0.44], [0.6, -0.38], [0.9, -0.32], [0.6, -0.26]], { en: 0.004, off: 0.004, mal: ic, ag: kolAg, n: 8, enCok: 0 });
    if (!o.birinci) { for (const [a, b, m] of [[-0.02, 0.06, zirh], [-0.085, 0.0, zirhK]]) o.yama(kz, { u: [0.03, 0.47], y: [a - 0.03, b], nu: 5, nv: 3, off: 0.012 + (a < -0.05 ? 0 : 0.008), kal: 0.009, mal: m, ag: kolAg, sekil: (s, t) => [s, t + (1 - t) * 0.9 * Math.abs(s - 0.5)] }); isaretKoy(o, kz, 0.007, -0.16); }
  },
  beden(o, kat) {
    giysi(o, gz, { ...gece, r: (x, y, z) => karis(renk('#2b1229'), [0.004, 0.002, 0.006], can(x, 0.06) * can(y - 1.315, 0.07) * (z < 0 ? 1 : 0)) }, { off: (u, y) => 0.003 - 0.035 * yum(0.99, 0.93, y) });
    // korse levhaları ve ışıyan dikişler
    for (const s of [-1, 1]) { o.yama(gz, { u: s > 0 ? [0.02, 0.2] : [-0.2, -0.02], y: [1.03, 1.2], nu: 4, nv: 3, off: 0.005, kal: 0.008, mal: zirhK, ag: govdeAg, sekil: (a, t) => [a, t - 0.35 * (s > 0 ? a : 1 - a) * (1 - t)], enCok: 2 }); o.serit(gz, [[s * 0.21, 1.02], [s * 0.2, 1.16], [s * 0.17, 1.28], [s * 0.2, 1.42]], { en: 0.005, off: 0.006, mal: pembe, ag: govdeAg, n: 6, enCok: 1 }); o.serit(gz, [[s * 0.4, 1.02], [s * 0.42, 1.2], [s * 0.38, 1.4]], { en: 0.006, off: 0.005, mal: geceA, ag: govdeAg, n: 4, enCok: 0 }); }
    // KAFES: göğüs kemiği + dört çift kaburga, içi boş
    o.boru([[0, 1.215, -0.2, 0.007], [0, 1.26, -0.232, 0.01], [0, 1.33, -0.24, 0.0105], [0, 1.4, -0.222, 0.012], [0, 1.43, -0.17, 0.008]], { dil: 6, mal: kemik, ag: 'gogus', kapak: [1, 1], enaz: 4 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 1.235 + i * 0.052, w = [0.1, 0.118, 0.122, 0.108][i], z0 = [-0.215, -0.234, -0.238, -0.22][i]; o.boru([[0, y, z0, 0.006], [s * w * 0.5, y + 0.006, z0 + 0.012, 0.0072], [s * w * 0.93, y + 0.014, z0 + 0.055, 0.0075], [s * w * 1.05, y + 0.022, z0 + 0.105, 0.006], [s * w * 0.98, y + 0.026, z0 + 0.15, 0.003]], { dil: 5, mal: kemik, ag: 'gogus', enCok: i % 2 ? 1 : 3 }); }
    // boyun, yaka, ince omuz bıçakları
    boyunKoy(o, gz, ten, 1.45); o.loft(yaka, { y: [1.445, 1.5, 1.55], dil: 12, u: [0.1, 0.9], off: 0.004, mal: geceA, arkaMal: ic, ag: (x, y) => (y > 1.52 ? ['gogus', 0.5, 'boyun', 0.5] : ['gogus', 1]), cift: true }); o.serit(yaka, [[0.1, 1.55], [0.35, 1.552], [0.65, 1.552], [0.9, 1.55]], { en: 0.005, off: 0.007, mal: pembe, ag: 'gogus', n: 8, enCok: 0 });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) o.yer({ p: [s * (0.155 + i * 0.035), 1.465 - i * 0.03, 0.03], r: [0, -s * 0.35, -s * (0.75 + i * 0.4)] }, () => o.levha([[-0.03, -0.02], [0.03, -0.02], [0.028, 0.06], [0.004, 0.17 - i * 0.04], [-0.024, 0.07]].map(([a, b]) => [a * 1.35, b * 1.35]), 0.016, { mal: i ? zirhK : zirh, ag: s > 0 ? 'kopruR' : 'kopruL', pah: 0.005 }));
    // kemer ve yırtmaçlı uzun giysi
    o.loft(gz, { y: [0.995, 1.003, 1.03, 1.038], dil: 16, off: (u, y) => (y > 1 && y < 1.034 ? 0.016 : 0.01), mal: zirh, ag: govdeAg }); o.otur(gz, 0, 1.012, 0.02, () => { o.levha([[0, -0.045], [0.026, -0.005], [0.034, 0.022], [0, 0.014], [-0.034, 0.022], [-0.026, -0.005]], 0.012, { mal: kemik, ag: 'kok', enCok: 2 }); o.yer({ p: [0, -0.008, -0.007] }, () => o.kristal(0.008, 0.028, { mal: ruh, ag: 'kok', enCok: 1 })); });
    const ea = etekAg(0.42), K = { mal: { ...gece, r: (x, y) => karis(renk('#4a2152'), renk('#8a2462'), yum(0.55, 0.08, y) * 0.8) }, arkaMal: ic, uc: pembe, ag: ea, ust: 1.02 };
    o.oynak(dalga(0.92, 0.1, [0.024, 0.008, 0.05]), () => { yirtik(o, etek, { ...K, u: [0.32, 0.7], alt: 0.06, dis: 0.1, nu: 11, nv: 7 }); yirtik(o, etek, { ...K, u: [0.11, 0.33], alt: 0.36, dis: 0.12, nu: 6, nv: 5, off: 0.014 }); yirtik(o, etek, { ...K, u: [-0.32, -0.12], alt: 0.12, dis: 0.12, nu: 6, nv: 6, off: 0.012 }); yirtik(o, etek, { ...K, u: [-0.06, 0.06], alt: 0.3, dis: 0.1, nu: 4, nv: 5, off: 0.018 }); });
    // RUH FENERİ (sağ kalça, zincirle sallanır; alev efektte)
    o.boru([[0.13, 1.015, -0.02, 0.008], [0.19, 1.012, -0.02, 0.008], [0.235, 0.985, -0.02, 0.006]], { dil: 5, mal: zirh, ag: 'kok', enCok: 2 }); o.boru([[0.235, 0.99, -0.02, 0.0045], [0.245, 0.95, -0.02, 0.0045], [0.25, 0.9, -0.02, 0.0045], [0.25, 0.835, -0.02, 0.0045]], { dil: 4, mal: zirh, ag: 'hale2', enCok: 1 });
    o.yer({ p: [0.25, 0.765, -0.02] }, () => { const ag = 'hale2'; o.boru([[0, 0.052, 0, 0.034], [0, 0.066, 0, 0.026], [0, 0.085, 0, 0.007]], { dil: 6, mal: zirh, ag, kapak: [1, 1], sert: true, enaz: 4 }); o.boru([[0, -0.085, 0, 0.004], [0, -0.062, 0, 0.022], [0, -0.05, 0, 0.034]], { dil: 6, mal: zirh, ag, kapak: [1, 1], sert: true, enaz: 4 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; o.boru([[Math.sin(a) * 0.029, -0.052, Math.cos(a) * 0.029, 0.0032], [Math.sin(a) * 0.038, 0, Math.cos(a) * 0.038, 0.0032], [Math.sin(a) * 0.029, 0.054, Math.cos(a) * 0.029, 0.0032]], { dil: 4, mal: kemik, ag, enCok: 1 }); } });
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, eld, { ust: zirh, sivri: 1, kalin: 0.86 }); });
      o.bacak(yan, () => { o.loft(bz, { y: BACAK_TAM, dil: 11, off: 0.001, mal: eld, ag: bacakAg }); if (yan === 'R') o.loft(bz, { y: [0.695, 0.78, 0.86, 0.94], dil: 11, off: 0.0025, mal: ten, ag: bacakAg }); if (yan === 'R') o.loft(bz, { y: [0.685, 0.695, 0.705], dil: 11, off: 0.004, mal: pembe, ag: 'uyluk', enaz: 6 });
        o.yama(bz, { u: [-0.17, 0.17], y: [0.17, 0.56], nu: 4, nv: 5, off: 0.004, kal: (s, t) => 0.008 + 0.012 * can(t - 0.84, 0.08), mal: zirh, ag: 'baldir', sekil: (s, t) => [0.5 + (s - 0.5) * (0.35 + 0.65 * Math.sin(t * 2.7)), t] }); o.serit(bz, [[0, 0.2], [0, 0.44]], { en: 0.006, off: 0.014, mal: pembe, ag: 'baldir' }); botKoy(o, { mal: eld, taban: zirhK, uc: zirh, en: 0.8, topuk: 0.05, sivri: 1.3, tabanY: 0.008 }); });
    }
    // baş ve SAÇ
    basKoy(o, hz, kat, ten, { kulak: 0 }); const cz = (u) => { const a = Math.abs(u); return ara(1.758, 1.70, yum(0.07, 0.17, a)) - 0.08 * yum(0.18, 0.24, a) - 0.04 * yum(0.3, 0.44, a); };
    sacKep(o, hz, cz, (u, t) => 0.008 + 0.026 * Math.sin(Math.min(1, t * 1.2) * 1.57) - 0.01 * can(u, 0.018) + 0.002 * Math.sin(u * 60), sac, { nu: 18, nv: 5 });
    o.oynak(sacDal, () => {
      for (let i = 0; i < 9; i++) { const u = 0.24 + i * 0.065; lule(o, u, 1.735 + 0.02 * (i % 2), [1.08, 0.95, 1.02, 0.84, 0.9, 0.8, 1.0, 0.93, 1.1][i], 0.13 + 0.07 * ((i * 5) % 3) / 2, 0.05 + 0.008 * (i % 2), i * 1.9, i % 2 ? 3 : 3); }
      for (const s of [-1, 1]) { lule(o, s * 0.185, 1.74, s > 0 ? 1.2 : 1.1, 0.1, 0.03, s * 2, 2); lule(o, s * 0.225, 1.75, s > 0 ? 1.0 : 1.16, 0.19, 0.036, s + 3, 1); }
    });
    // YAS PEÇESİ: göz altından göğse inen koyu tül, dişli ucu ve üst kenarı ışıyan biyeli; alında ruh damlası
    { const ust = (a) => 1.6515 + 0.016 * yum(0.04, 0.19, a), alt = (u) => 1.462 + 0.33 * Math.max(0, Math.abs(u) - 0.02) + 0.012 * Math.abs(Math.sin(u * 47)), PN = (s, t, ek = 0) => { const u = ara(-0.215, 0.215, s), y = ara(alt(u), ust(Math.abs(u)), t); return pece.nokta(u, hz.T(y), 0.002 + ek + 0.008 * Math.sin(u * 58) * (1 - 0.75 * t)); }, N = o.d(18, 6), tul = { ...gece, r: (x, y, z) => karis(renk('#8a2a6c'), renk('#34122f'), yum(1.47, 1.62, y)) };
      o.oynak((x, y) => { const w = yum(1.58, 1.46, y); return [0.008 * w, 0, 0.012 * w, 0]; }, () => { o.izgara((s, t) => PN(s, t), N, o.d(6, 3), { mal: tul, arkaMal: ic, ag: 'bas', cift: true, uv: [4, 2] }); for (const [a, b] of [[0, 0.045], [0.965, 1]]) if (o.sev < 3) o.izgara((s, t) => PN(s, ara(a, b, t), 0.002), N, 1, { mal: pembe, ag: 'bas', uv: [2, 0.2] }); });
      o.otur(hz, 0, hz.T(1.712), 0.004, () => o.yer({ r: [0, 0, Math.PI] }, () => o.kristal(0.007, 0.034, { mal: ruh, ag: 'bas', enCok: 1 }))); }
    for (const [u, d, e, y] of [[0.02, 0.15, 0.03, 1.775], [-0.015, -0.17, 0.032, 1.775], [-0.03, -0.11, 0.02, 1.768]]) { const N = []; for (let i = 0; i <= 5; i++) { const t = i / 5, p = hz.nokta(u + d * t ** 0.8, y - 0.1 * t ** 1.6, 0.014 + 0.018 * Math.sin(t * 3)); N.push([...p, e * (t > 0.99 ? 0.08 : 0.7 + 0.4 * Math.sin(t * 2.8)), 0.011 * (1 - 0.7 * t)]); } o.boru(N, { dil: 5, mal: sac, ag: 'bas', ref: hz.dik(u + d * 0.5, 1.73), uv: [1, 1], enCok: 2 }); }
  },
};
