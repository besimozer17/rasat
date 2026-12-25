import { Yuzey, M, yum, can, ara, renk, karis } from './govde-orgu.js';
import { govdeAg, kolAg, bacakAg, etekAg, dalga, govdeYuzey, kolYuzey, bacakYuzey, basYuzey, basKoy, boyunKoy, sacKep, sacOr, elKoy, giysi, isaretKoy, kolY, dikis, kirisik } from './ortak.js';
import { yuzCiz } from './doku.js';
import { yuzEt, kasKoy, sakalTel, sakalKabuk, percin, kundura } from './yuz-ek.js';
import { eski, kayis, yakin, gur, gur2 } from './kumas-ek.js';
import { kordon, sarkan } from './susu-ek.js';
// FENER: denizi çekilmiş bir burnun son bekçisi. Fildişi mumlu bez yağmurluk, zeytin omuz kapağı ve manşet, halat kemer, arduvaz mavisi örgü balıkçı kazağı ve yün takke.
// Sol omzunda kösele yastığa bağlı DENİZ FENERİ: dört gözlü kademeli (basamaklı) mercek, üstte altta prizma halkaları, pirinç kafes; mercek takımı döner, sıcak ışık yalnız fenerden çıkar.
// Yüz: altmışına yakın, rüzgâr yanığı; gözünü kısarak bakar, dolgun kır sakal
const YUZ = { cene: 1.0, kose: 0.3, ceneUcu: 1.05, en: 1.02, elma: 1.5, avurt: 0.5, burun: 1.18, burunEn: 1.16, kemer: 0.9, kasKemik: 1.35, cukur: 1.15, dudakKal: 0.75, gozU: 0.0695, ceneY: -2, agizY: -1, burunY: -2, tepe: 0, kulak: 1.1,
  ten: '#b07a5e', golge: '#5c3426', kas: '#a39a8e', kasKal: 3.0, kasEgim: -1.4, kasKavis: 8, kasY: -1, goz: '#5d7f8e', gozAk: '#ddd2c6', gozEn: 27, gozBoy: 7.6, gozR: 6.2, gozUst: 0.9, egim: -1, torba: 0.7, dudak: '#8f5546', dudakBoy: 4.6, agizEn: 23, gulus: 1.6, allik: 0.26, kirpik: 1.2, cizgi: 1.2, sac: '#9b9388', sacGuc: 0.3, sacY: 1.75, sakal: 1.2, sakalRenk: '#a39b90', benek: 0.4, benekRenk: '#6e3a26',
  boya(x, X, Y, mm, { leke, oluk }) { leke(0.0, 1.645, 20, 15, '#a24a36', 0.2); leke(0.11, 1.655, 22, 13, '#9c4a36', 0.17); leke(-0.11, 1.655, 22, 13, '#9c4a36', 0.17); leke(0, 1.725, 60, 9, '#93452f', 0.09); for (const s of [-1, 1]) for (const d of [-5, 0, 5]) oluk([[s * 0.118, 1.678 + d * 0.0004], [s * 0.134, 1.678 + d * 0.0011], [s * 0.148, 1.677 + d * 0.0018]], 1.5, 0.4, 30); } };
const kz = kolYuzey(1.08, 1.06), bz = bacakYuzey(1.04), gz = govdeYuzey({ omuz: 1.04, gogus: 1.06, bel: 1.12, kalca: 1.02, der: 1.08, kas: 0.3, boyun: 1.08 }), hz = yuzEt(basYuzey(YUZ), 1.3);
const ten = M('#aa7052', 'ten', 0.62);
// mumlu bez: fildişi, kıvrımda sararmış; etekte tuz ve çamur
const FI = { p: 0.62, koyu: '#8f8360', benek: 0.62 }, fil = eski('#cdc3a4', { ...FI, sol: '#dcd4bb', solY: [1.1, 1.4], solG: 0.35, kir: '#7d7053', kirY: [0.75, 0.48], kirG: 0.6 }), filK = eski('#cdc3a4', { ...FI, sol: '#dcd4bb', solY: [-0.2, 0.0], solG: 0.35 }), filA = eski('#8d8568', { p: 0.8, koyu: '#5c553f', benek: 0.6 });
const zey = eski('#666b3f', { p: 0.64, koyu: '#393d20', benek: 0.62, sol: '#888b5e', solY: [1.28, 1.47], solG: 0.45 }), zeyK = eski('#5f643a', { p: 0.64, koyu: '#373b1f', benek: 0.62 }), zeyA = eski('#40442a', { p: 0.85, koyu: '#262917', benek: 0.6 });
const yun = eski('#4c6170', { p: 0.98, koyu: '#28343e', benek: 0.6 }), yunA = eski('#5b7180', { p: 0.98, koyu: '#33424d', benek: 0.6 }), halat = eski('#ab9468', { p: 0.92, koyu: '#665433', benek: 0.6, olc: 2 }), halatK = eski('#8c7850', { p: 0.92, koyu: '#544427', benek: 0.6, olc: 2 }), pan = eski('#343a40', { koyu: '#1c2024', benek: 0.6, kir: '#575143', kirY: [0.6, 0.4], kirG: 0.35 });
const cizme = eski('#3a3228', { k: 'deri', p: 0.42, koyu: '#1c1813', benek: 0.7, olc: 1.3, kir: '#6d6450', kirY: [0.22, 0.06], kirG: 0.5 }), deri = eski('#6b4a2c', { k: 'deri', p: 0.58, koyu: '#38240f', benek: 0.75, olc: 1.4 }), deriK = eski('#46301f', { k: 'deri', p: 0.6, koyu: '#241710', benek: 0.7, olc: 1.4 }), eld = eski('#6e5a3e', { k: 'deri', p: 0.66, koyu: '#3e3020', benek: 0.7, olc: 1.5 }), boynuz = eski('#5a4630', { k: 'seramik', p: 0.4, koyu: '#2c2014', benek: 0.8, olc: 3 });
const PR = renk('#a07c3c'), PD = renk('#4a3718'), PA = renk('#cda85e'), pirinc = { ...M('#a07c3c', 'metal', 0.34, 0.75), r: (x, y, z) => karis(karis(PR, PD, 0.7 * gur2(x * 1.8, y * 1.7, z * 1.8)), PA, 0.5 * yum(0.65, 0.95, gur(x * 2, y * 2.2 + 1, z * 1.9))) }, pirincK = eski('#6d5228', { k: 'metal', p: 0.45, m: 0.65, koyu: '#33250f', benek: 0.8, olc: 2 });
const camI = M('#e8cf95', 'seramik', 0.09, 0.1, 0.42), camK = M('#8f7440', 'seramik', 0.12, 0.1, 0.14), camP = M('#cdb98a', 'seramik', 0.1, 0.1, 0.24), alev = M('#ffdf9a', 'seramik', 0.4, 0, 2.0);
const kir = M('#a8a096', 'sac', 0.58), kirA = M('#c6bfb4', 'sac', 0.52), kirK = M('#756d63', 'sac', 0.62);
const pal = new Yuzey([[0.42, 0.268, 0.21, 0.236, 0, 0.014], [0.6, 0.255, 0.196, 0.226, 0, 0.01], [0.8, 0.23, 0.17, 0.2, 0, 0.004], [0.93, 0.212, 0.15, 0.174], [1.0, 0.184, 0.133, 0.136], [1.06, 0.174, 0.127, 0.124], [1.13, 0.182, 0.133, 0.128], [1.24, 0.198, 0.145, 0.144], [1.33, 0.209, 0.149, 0.152], [1.39, 0.198, 0.136, 0.149], [1.43, 0.182, 0.112, 0.13, 0, 0.006], [1.465, 0.146, 0.092, 0.11, 0, 0.011]]);
const kap = new Yuzey([[1.12, 0.304, 0.19, 0.208, 0, 0.008, 2.2], [1.22, 0.297, 0.184, 0.198, 0, 0.006, 2.25], [1.33, 0.284, 0.174, 0.186, 0, 0.005, 2.3], [1.4, 0.262, 0.155, 0.17, 0, 0.007, 2.3], [1.44, 0.222, 0.132, 0.15, 0, 0.009, 2.2], [1.47, 0.164, 0.108, 0.126, 0, 0.011], [1.49, 0.124, 0.098, 0.112, 0, 0.012]]);
const cAg = (x, y) => { const s = x > 0 ? 'R' : 'L', d = yum(0.13, 0.27, Math.abs(x)) * yum(1.46, 1.26, y) * 0.8; return ['gogus', 1 - d, 'ustkol' + s, d]; };
const eA = etekAg(0.62), pAg = Object.assign((x, y) => (y > 0.98 ? govdeAg(x, y) : eA(x, y)), { etek: 1.07 }), pOff = (u, y) => 0.005 + kirisik(u, y, 1.12, 0.05, 0.0065) + 0.005 * Math.sin(u * 37.7 + Math.sin(y * 11)) * can(y - 1.03, 0.09);
export const FENER_YERI = [-0.212, 1.545, 0.012];
// Omuz feneri: gövdesi göğse bağlı, mercek takımı hale1 kemiğinde döner
function fenerKoy(o) {
  const g = 'gogus', d = 'hale1', T = (L, mal, ag, dil = 22, e = {}) => o.boru(L.map(([y, r]) => [0, y, 0, r]), { dil, enaz: 7, mal, ag, ref: [0, 0, 1], ...e });
  o.yer({ p: FENER_YERI }, () => {
    T([[-0.09, 0.052], [-0.082, 0.056], [-0.07, 0.056], [-0.066, 0.049], [-0.06, 0.049], [-0.056, 0.054], [-0.05, 0.054], [-0.0485, 0.03]], pirinc, g, 26, { kapak: [1, 1] }); // taban
    T([[0.05, 0.03], [0.0515, 0.0545], [0.057, 0.0545], [0.061, 0.046], [0.074, 0.031], [0.08, 0.0165], [0.092, 0.0145], [0.094, 0.0185], [0.099, 0.0175], [0.103, 0.004]], pirinc, g, 26, { kapak: [1, 1] }); // kubbe, baca
    if (o.sev < 2) for (let i = 0; i < 4; i++) { const a = (i + 0.5) * Math.PI / 2; o.boru([[Math.sin(a) * 0.0515, -0.054, Math.cos(a) * 0.0515, 0.0026], [Math.sin(a) * 0.0515, 0.055, Math.cos(a) * 0.0515, 0.0026]], { dil: 6, enaz: 4, mal: pirincK, ag: g }); }
    if (!o.sev) o.boru([[-0.0, 0.1, -0.03, 0.0022], [0, 0.118, -0.022, 0.0026], [0, 0.126, 0, 0.0028], [0, 0.118, 0.022, 0.0026], [0, 0.1, 0.03, 0.0022]], { dil: 6, mal: pirincK, ag: g, ref: [1, 0, 0] }); // kulp
    // dönen takım: içte alev, çevresinde dört göz
    T([[-0.046, 0.034], [-0.043, 0.0445], [-0.039, 0.0445], [-0.037, 0.034]], pirincK, d, 20); T([[0.037, 0.034], [0.039, 0.0445], [0.043, 0.0445], [0.046, 0.034]], pirincK, d, 20);
    if (o.sev > 1) { T([[-0.038, 0.034], [0, 0.042], [0.038, 0.034]], camI, d, 8); return; }
    T([[-0.04, 0.032], [0.04, 0.032]], camK, d, 16); // iç dolgu: merceklerin arasından derin görünür
    for (let i = 0; i < 4; i++) o.yer({ r: [0, i * Math.PI / 2, 0] }, () => {
      // kademeli göz: ortada bombeli boğa gözü, çevresinde testere dişi basamaklar (her basamak dışa dik, içe eğik)
      const H = o.sev ? [[0.03, 0.0465], [0.45, 0.0445], [0.5, 0.041], [1, 0.036]] : [[0.02, 0.0478], [0.2, 0.0472], [0.34, 0.0452], [0.38, 0.0422], [0.4, 0.0452], [0.56, 0.0428], [0.575, 0.0398], [0.595, 0.0432], [0.74, 0.0405], [0.755, 0.0375], [0.775, 0.0412], [0.93, 0.0382], [1, 0.034]], KA = [1.05, 1, 0.85, 0.35, 1, 0.85, 0.3, 1, 0.85, 0.3, 1, 0.8, 0.4];
      o.izgara((s, t, k, j) => { const a = -s * 6.28318, [r, z] = H[j], q = 1 / Math.max(Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5, 1e-6) ** 0.2, m = ara(1, q, yum(0.75, 1, r)); return [Math.cos(a) * r * 0.0285 * m, Math.sin(a) * r * 0.031 * m, -z]; }, o.sev ? 10 : 28, H.length - 1, { mal: camI, ag: d, uv: [1, 0.3], ...(o.sev ? {} : { ton: (s, t, k, j) => KA[j] }) });
      if (!o.sev) for (const y of [-0.0345, 0.0345]) o.yer({ p: [0, y, -0.039] }, () => o.blok(0.05, 0.0045, 0.007, { pah: 0.0016, mal: camP, ag: d })); // üst ve alt prizma sırası
      o.yer({ r: [0, Math.PI / 4, 0] }, () => o.boru([[0, -0.04, -0.0445, 0.0028], [0, 0.04, -0.0445, 0.0028]], { dil: 6, enaz: 4, mal: pirinc, ag: d }));
      if (!o.sev) o.yer({ p: [0, 0, -0.0483] }, () => o.yer({ r: [-Math.PI / 2, 0, 0] }, () => o.boru([[0, -0.001, 0, 0.0085], [0, 0.0006, 0, 0.0062], [0, 0.0014, 0, 0.0004]], { dil: 12, mal: alev, ag: d })));
    });
  });
}
export default {
  kimlik: 'fener', kis: [1, 0.26, 0.32, 0.14], kz, efekt: 'fener', catlak: '#ffcf7a', yuz: yuzCiz(YUZ), kenar: 0.42,
  susler: { hale1: { ust: 'gogus', p: FENER_YERI } },
  eldiven: () => ({ mal: eld, parmakMal: ten, ust: deriK, kalin: 1.08 }),
  kolGiydir(o, yan) {
    // kazak bileği: kaba örgü lastik
    o.loft(kz, { y: [-0.556, -0.553, -0.54, -0.52, -0.5, -0.48], dil: 20, off: (u, y) => (y < -0.555 ? 0.004 : 0.0085 + 0.0022 * Math.sin(u * 126)), mal: yun, ag: 'onkol' });
    o.loft(kz, { y: o.birinci ? [-0.5, -0.47, -0.44, -0.41, ...kolY(o).filter((y) => y > -0.39)] : [-0.5, -0.47, -0.44, -0.41, -0.375, -0.34, -0.31, -0.285, -0.26, -0.23, -0.19, -0.14, -0.09, -0.04, 0.01, 0.045], dil: 17, off: (u, y) => 0.0145 - 0.004 * yum(-0.06, 0.03, y) - 0.019 * yum(-0.21, -0.1, y) + kirisik(u, y, -0.285, 0.055, 0.0095) + kirisik(u, y, -0.16, 0.045, 0.0055) + kirisik(u, y, -0.44, 0.03, 0.004), mal: filK, ag: kolAg });
    // zeytin manşet: devrik, kemik düğmeli kulak
    o.loft(kz, { y: [-0.514, -0.511, -0.49, -0.465, -0.44, -0.422, -0.419], dil: 18, off: (u, y) => (y < -0.512 || y > -0.421 ? 0.011 : 0.0235 + 0.004 * yum(-0.43, -0.51, y) + 0.001 * Math.sin(u * 19)), mal: zeyK, ag: 'onkol' });
    kayis(o, kz, [[0.1, -0.466], [0.25, -0.462], [0.4, -0.466]], { en: 0.022, kal: 0.004, off: 0.026, mal: zeyA, ag: 'onkol', n: 9, enCok: 1 }); o.otur(kz, 0.36, -0.4655, 0.031, () => o.yer({ r: [-Math.PI / 2, 0, 0] }, () => o.boru([[0, -0.002, 0, 0.0085], [0, 0.003, 0, 0.0085], [0, 0.004, 0, 0.005]], { dil: 12, mal: boynuz, ag: 'onkol', kapak: [0, 1], enCok: 1 }))); if (!o.sev) for (const y of [-0.505, -0.428]) dikis(o, kz, [[0, y], [0.25, y], [0.5, y], [0.75, y], [1, y]], { mal: halat, off: 0.0285, ag: 'onkol', n: 44, en: 0.0014 });
    if (o.birinci) return;
    isaretKoy(o, kz, 0.0235, -0.215);
  },
  beden(o, kat) {
    // KAZAK: kaba saç örgüsü; yağmurluğun açık önünden görünür
    giysi(o, gz, yun, { dil: 48, off: (u, y) => 0.006 + 0.0014 * Math.sin(u * 75.4) });
    if (o.sev < 2) for (const u of [-0.045, 0.045]) for (const k of [0, 1]) o.boru(Array.from({ length: o.sev ? 12 : 40 }, (_, i, n = o.sev ? 11 : 39) => { const y = ara(1.06, 1.45, i / n), a = i / n * 26 + k * Math.PI; return [...gz.nokta(u + 0.011 * Math.sin(a), y, 0.0095 + 0.0028 * Math.cos(a)), 0.0052]; }), { dil: 5, enaz: 3, mal: yunA, ag: govdeAg, ref: [1, 0, 0] });
    // YAĞMURLUK: diz boyu, önü göğse kadar açık, belde halatla büzülü; etek ucu zeytin
    { const nu = o.d(52, 15), nv = o.d(24, 9), a0 = (y) => ara(0.082, 0.03, yum(1.38, 1.12, y)) + 0.052 * yum(0.96, 0.5, y), P = (s, t, ek = 0) => { const y = ara(0.475 + 0.008 * Math.sin(s * 14), 1.462, t ** 0.94), a = a0(y), u = ara(a, 1 - a, s), e = yum(1.0, 0.55, y); return pal.nokta(u, y, 0.004 + pOff(u, y) + ek + 0.0125 * e * Math.sin(s * 38 + 0.9 * Math.sin(y * 7)) * (o.sev > 1 ? 0.3 : 1) - 0.018 * can(s - 0.5, 0.02) * yum(0.86, 0.6, y)); };
      o.oynak(dalga(0.95, 0.46, [0.009, 0.003, 0.02]), () => { o.izgara((s, t) => P(s, t), nu, nv, { mal: fil, arkaMal: filA, ag: pAg, cift: true, uvFn: (s, t, p) => [s * 11, p[1] / 0.13] });
        const B = [[0, -0.003], [0, 0.0055], [0.055, 0.0055], [0.057, 0.0005]]; if (o.sev < 3) o.izgara((s, t, i, j) => P(s, B[j][0], B[j][1]), nu, 3, { mal: zeyK, ag: pAg, uv: [11, 0.5] });
        if (o.sev < 2) for (const e of [0, 1]) o.izgara((q, t, I) => { const i = e ? 3 - I : I, k = [0, 0.0005, 0.024, 0.0255][i], h = [-0.003, 0.0055, 0.0055, 0.0005][i]; return P(e ? 1 - k : k, t, h); }, 3, nv, { mal: filA, ag: pAg, uv: [0.3, 7] });
        if (!o.sev) for (const e of [0, 1]) for (let i = 0; i < 60; i++) { const t = 0.06 + i * 0.0155, A = P(e ? 0.968 : 0.032, t, 0.0025), C = P(e ? 0.968 : 0.032, t + 0.009, 0.0025); o.boru([[...A, 0.001], [...C, 0.001]], { dil: 3, mal: filA, ag: pAg }); } });
      // kapaklı iki cep
      for (const s of [-1, 1]) if (o.sev < 3) o.otur(pal, s * 0.17, 0.83, 0.02, () => { o.blok(0.115, 0.125, 0.012, { pah: 0.004, mal: fil, ag: (x, y) => eA(x, y), enCok: 1 }); o.yer({ p: [0, 0.05, -0.006] }, () => o.blok(0.124, 0.042, 0.009, { pah: 0.003, mal: zeyK, ag: (x, y) => eA(x, y) })); }); }
    // HALAT KEMER: iki tur, önde kaba düğüm ve sarkan iki uç
    for (const [y, f] of [[1.018, 0.017], [1.046, 0.018]]) kordon(o, pal, [[0, y], [0.25, y - 0.006], [0.5, y], [0.75, y - 0.006], [1, y]], { off: f, r: 0.0125, mal: halat, mal2: halatK, ag: govdeAg, enCok: 3 });
    { const p = pal.nokta(-0.02, 1.03, 0.034), e = (x, y) => eA(x, y), hz2 = (L) => { const q = o.q; o.boru(L, { dil: 9, enaz: 5, mal: halat, ag: e, kapak: [1, 1], uv: [1, 5], enCok: 2 }); o.q = q; }; o.yer({ p, r: [0, 0, 0.35] }, () => o.boru([[-0.03, 0, 0, 0.01], [-0.022, 0.005, -0.004, 0.025], [0, 0, -0.01, 0.03], [0.022, -0.005, -0.004, 0.025], [0.03, 0, 0, 0.01]], { dil: 12, enaz: 5, mal: halatK, ag: 'kok', kapak: [1, 1] }));
      for (const [dx, L, k] of [[-0.024, 0.27, 0], [0.016, 0.19, 1]]) { const Q = [0, 0.25, 0.5, 0.75, 1].map((t) => { const y = 1.02 - L * t, u = dx * (0.55 + 0.25 * t); const n = pal.nokta(u, y, 0.03 - 0.004 * t); return [n[0], n[1], n[2], 0.0105]; }); hz2(Q); const u = Q[4]; if (o.sev < 2) { o.boru([[u[0], u[1] + 0.024, u[2], 0.0122], [u[0], u[1] + 0.004, u[2], 0.0128]], { dil: 9, mal: deriK, ag: e, kapak: [1, 1] }); if (!o.sev) for (let i = 0; i < 9; i++) { const a = i * 0.7, c = Math.cos(a), s = Math.sin(a); o.boru([[u[0] + c * 0.006, u[1] + 0.006, u[2] + s * 0.006, 0.003], [u[0] + c * 0.012, u[1] - 0.026 - 0.004 * (i % 3), u[2] + s * 0.012, 0.0012]], { dil: 4, mal: halat, ag: e }); } } } }
    // OMUZ KAPAĞI: zeytin mumlu bez, ağır; önü açık
    { const N = o.d(54, 15), H = o.d(12, 5), aA = (y) => ara(0.088, 0.112, yum(1.45, 1.25, y)), P = (s, t, ek = 0) => { const q = ara(0.1, 0.9, s), y = ara(1.205 - 0.045 * yum(0.3, 0.5, yakin(q)) + 0.012 * Math.sin(s * 17), 1.488, t), a = aA(y), u = ara(a, 1 - a, s); return kap.nokta(u, y, ek + (o.sev > 1 ? 0.4 : 1) * 0.0085 * Math.sin(s * 47 + 1.2 * Math.sin(s * 9)) * yum(0.75, 0, t)); }; o.oynak(dalga(1.32, 1.16, [0.005, 0.002, 0.01]), () => { o.izgara((s, t) => P(s, t), N, H, { mal: zey, arkaMal: zeyA, ag: cAg, cift: true, uv: [9, 2.6] });
      const K = [[0, -0.003], [0, 0.005], [0.07, 0.005], [0.074, 0.0005]]; if (o.sev < 2) { o.izgara((s, t, i, j) => P(s, K[j][0], K[j][1]), N, 3, { mal: zeyK, ag: cAg, uv: [9, 0.3] }); for (const e of [0, 1]) o.izgara((q, t, i) => { const [k, h] = K[e ? 3 - i : i]; return P(e ? 1 - k * 0.32 : k * 0.32, t, h); }, 3, H, { mal: zeyK, ag: cAg, uv: [0.3, 2] }); } }); }
    // göğüste iki kemik kapsül düğme, halat ilikli
    if (o.sev < 2) for (const y of [1.16, 1.09]) o.otur(pal, 0.0, y, 0.026, () => { o.yer({ r: [0, 0, Math.PI / 2 + 0.12] }, () => o.boru([[0, -0.03, 0, 0.002], [0, -0.024, 0, 0.0065], [0, 0, 0, 0.0085], [0, 0.024, 0, 0.0065], [0, 0.03, 0, 0.002]], { dil: 9, mal: boynuz, ag: govdeAg })); for (const s of [-1, 1]) o.boru([[s * 0.006, 0, 0.004, 0.0032], [s * 0.034, 0.004, 0.008, 0.0032], [s * 0.056, 0, 0.012, 0.0032]], { dil: 5, mal: halat, ag: govdeAg }); });
    // FENER ASKISI: omuzda kösele yastık; göğüsten ve sırttan çapraz iner
    kayis(o, kap, [[-0.128, 1.27], [-0.14, 1.36], [-0.185, 1.42], [-0.25, 1.442], [-0.33, 1.43], [-0.38, 1.37], [-0.41, 1.27]], { en: 0.046, kal: 0.006, off: 0.011, mal: deri, ag: 'gogus', n: 26, enCok: 3 }); for (const [u, y] of [[-0.133, 1.32], [-0.395, 1.32]]) o.otur(kap, u, y, 0.02, () => { o.blok(0.056, 0.032, 0.007, { pah: 0.002, mal: pirinc, ag: 'gogus', enCok: 1 }); o.yer({ p: [0, 0, -0.003] }, () => o.blok(0.036, 0.014, 0.006, { pah: 0.001, mal: deriK, ag: 'gogus', enCok: 1 })); });
    kayis(o, pal, [[-0.12, 1.3], [-0.06, 1.22], [0.02, 1.15], [0.1, 1.09], [0.17, 1.05]], { en: 0.036, kal: 0.005, off: (u, y) => 0.016 + pOff(u, y), mal: deri, ag: govdeAg, n: 20 }); kayis(o, pal, [[-0.41, 1.3], [-0.5, 1.2], [-0.62, 1.12], [-0.72, 1.05]], { en: 0.036, kal: 0.005, off: (u, y) => 0.012 + pOff(u, y), mal: deri, ag: govdeAg, n: 18 });
    o.yer({ p: [FENER_YERI[0], FENER_YERI[1] - 0.105, FENER_YERI[2]], r: [0, 0, 0.12] }, () => o.boru([[0, -0.022, 0, 0.05], [0, -0.012, 0, 0.062], [0, 0.004, 0, 0.0635], [0, 0.013, 0, 0.055]], { dil: 20, enaz: 7, mal: deriK, ag: 'gogus', ref: [0, 0, 1], kapak: [1, 1] })); fenerKoy(o);
    // BOYUN: katlanmış kalın balıkçı yaka
    boyunKoy(o, gz, ten, 1.535); { const by = new Yuzey([[1.44, 0.138, 0.096, 0.114, 0, 0.009], [1.475, 0.116, 0.092, 0.106, 0, 0.01], [1.51, 0.083, 0.083, 0.088, 0, 0.008], [1.556, 0.078, 0.08, 0.083, 0, 0.006]]), A = (x, y) => (y > 1.5 ? ['gogus', 0.55, 'boyun', 0.45] : ['gogus', 1]), rb = (u) => 0.0026 * Math.sin(u * 100.53); o.loft(by, { y: [1.44, 1.46, 1.48, 1.5, 1.52], dil: 64, enaz: 10, off: (u) => 0.002 + rb(u), mal: yun, ag: A }); o.loft(by, { y: [1.493, 1.495, 1.505, 1.525, 1.543, 1.551, 1.553], dil: 64, enaz: 10, off: (u, y) => (y < 1.494 || y > 1.552 ? 0.001 : 0.0095 + 0.003 * Math.sin((y - 1.49) / 0.062 * 3.14) + rb(u)), mal: yunA, ag: A }); }
    for (const yan of ['L', 'R']) {
      o.kol(yan, () => { this.kolGiydir(o, yan); elKoy(o, eld, { ust: deriK, parmakMal: ten, kalin: 1.08 }); });
      o.bacak(yan, () => { o.loft(bz, { y: [0.36, 0.42, 0.455, 0.49, 0.525, 0.565, 0.62, 0.7, 0.79, 0.87, 0.94], dil: 16, off: (u, y) => 0.007 + kirisik(u, y, 0.5, 0.05, 0.007) + kirisik(u, y, 0.7, 0.05, 0.004) - 0.008 * yum(0.8, 0.9, y), mal: pan, ag: bacakAg });
        // diz altı lastik-deri çizme, ağzı devrik
        o.loft(bz, { y: [0.068, 0.095, 0.12, 0.15, 0.19, 0.24, 0.29, 0.34, 0.385, 0.39], dil: 18, off: (u, y) => (y > 0.387 ? 0.005 : 0.0125 + 0.007 * yum(0.2, 0.38, y) + kirisik(u, y, 0.13, 0.035, 0.007) + kirisik(u, y, 0.2, 0.04, 0.004)), mal: cizme, ag: bacakAg }); o.loft(bz, { y: [0.345, 0.348, 0.365, 0.39, 0.408, 0.412], dil: 18, off: (u, y) => (y < 0.346 || y > 0.41 ? 0.008 : 0.0245 + 0.001 * Math.sin(u * 19)), mal: deriK, ag: bacakAg });
        kundura(o, { mal: cizme, taban: M('#14110d', 'seramik', 0.92), serit: deriK, uc: null, en: 1.08, tabanY: 0.028 }); });
    }
    // BAŞ: kır saçın üstünde örgü takke; dolgun, kabarık kır sakal
    basKoy(o, hz, kat, ten); kasKoy(o, hz, kir, { n: 52, kal: 1.5, en: 0.0026, boy: 0.0115 });
    const cz = (u) => { const a = Math.abs(u); return 1.752 - 0.05 * yum(0.12, 0.18, a) - 0.07 * yum(0.25, 0.33, a) - 0.02 * yum(0.36, 0.5, a); }; sacKep(o, hz, cz, () => (o.sev ? 0.011 : 0.005), kirK, { nu: 40, nv: 6 });
    sacOr(o, hz, 200, (r, q) => { const s = q < 0.5 ? 1 : -1, a = 0.15 + 0.35 * r(), y0 = cz(a); return { u: s * a, y: y0 + (1.735 - y0) * r(), git: [s * 0.02 * r(), -0.018 - 0.012 * r()], off: 0.005, kalk: 0.004 + 0.005 * r(), en: 0.007 + 0.002 * r(), kal: 0.0007, n: 4, altY: 1.585 }; }, { mal: kir, mal2: kirA, tohum: 7 });
    { const T = hz.T, alt = (u) => T(1.74 - 0.028 * yum(0.12, 0.42, Math.abs(u - Math.round(u)))), B = [[0, 0.004], [0.002, 0.0125], [0.012, 0.0145], [0.03, 0.0145], [0.034, 0.0115]], n = o.d(60, 14), rb = (u) => 0.0016 * Math.sin(u * 94.25); o.izgara((s, t, i, j) => { const u = s; return hz.nokta(u, alt(u) + B[j][0], B[j][1] + rb(u)); }, n, 4, { mal: yunA, ag: 'bas', uv: [5, 0.4] });
      const ust = T(1.7925), H = o.d(9, 4); o.izgara((s, t) => { const u = s, y = ara(alt(u) + 0.03, ust, 1 - (1 - t) ** 1.6), g = (o.sev ? 0.016 : 0.0125) + 0.0085 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 0.0012 * Math.sin(u * 126) * (1 - t); const p = hz.nokta(u, y, g * (1 - 0.35 * t)); return [p[0], p[1] + 0.012 * yum(0.25, 1, t), p[2] + 0.01 * t]; }, n, H, { mal: yun, ag: 'bas', uv: [4, 1] }); }
    sakalKabuk(o, hz, kir, 0.013); sakalTel(o, hz, kir, { n: 560, boy: 0.024, en: 0.0046, off: 0.002, kalk: 0.0075, mal2: kirA, biyik: 130, tohum: 8, ust: (a) => 1.59 + 0.014 * yum(0.05, 0.12, a) + 0.075 * yum(0.15, 0.222, a) }); sakalTel(o, hz, kirA, { n: 170, boy: 0.03, en: 0.0046, off: 0.005, kalk: 0.009, mal2: kir, biyik: 26, tohum: 21, enU: 0.12, ust: (a) => 1.584 });
  },
};
