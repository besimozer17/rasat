// Tebdil'in dört biçimi (özgün tasarım): kosucu, izsuren, gulle, azman. Her biri kendi küçük iskeleti, ağı (4 LOD, tek çizim), hareketi ve vuruş kutusuyla gelir;
// malzemeyi ajandan alır (takım rengi, düşman hattı, parlama ve çözülme aynen çalışır). Dışarıya arayüz ajan.bicim(ad) ve eller.bicim(ad); bu dosya doğrudan çağrılmaz.
// Eksenler ajanla aynı: y yukarı, ön = -z, sağ = +x, zemin y = 0.
import * as THREE from 'three';
import { Orucu, Yuzey, M, TAKIM_MAL, yum, ara, renk, karis } from './govde-orgu.js';
import { kolYuzey, kolAg, kolY } from './ortak.js';
import { dunyaKapsulleri } from './vurus-kutusu.js';
import { VucutEfekti } from './efekt.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kis = (x, a, b) => (x < a ? a : x > b ? b : x), YAN = [['L', -1], ['R', 1]];
const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _a = V(), _b = V(), _c = V(), _d = V(), _n = V(), _h = V(), _k = V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _s = new THREE.Quaternion(), _g = new THREE.Quaternion();
const acili = (q, x, y = 0, z = 0) => q.setFromEuler(_e.set(x, y, z, 'YXZ'));
function taban(q, d, n) { _x.copy(d).normalize(); _z.copy(n).addScaledVector(_x, -n.dot(_x)).normalize(); _y.copy(_z).cross(_x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }

// --- ad eşlemesi: sim kimlikleri de kabul edilir ---
const ES = { kosucu: 'kosucu', kivilcim: 'kosucu', kivilcimKosusu: 'kosucu', izsuren: 'izsuren', izSuren: 'izsuren', gulle: 'gulle', azman: 'azman' };
export const bicimAdi = (ad) => (ad ? ES[ad] || null : null);
export const BICIMLER = ['kosucu', 'izsuren', 'gulle', 'azman'];

// --- örgü yardımcıları ---
// Catmull-Rom: az düğümden yumuşak boru
function egri(K, n) { const N = []; for (let i = 0; i <= n; i++) { const t = i / n * (K.length - 1), j = Math.min(K.length - 2, Math.floor(t)), f = t - j, p = [K[Math.max(0, j - 1)], K[j], K[j + 1], K[Math.min(K.length - 1, j + 2)]]; N.push([0, 1, 2, 3, 4].map((e) => { const [a, b, c, d] = p.map((r) => r[e] ?? r[3]), v = 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); return e > 2 ? Math.max(0.0008, v) : v; })); } return N; }
// Eklem ağırlığı: f(x,y,z) ekseni boyunca [değer, kemik] sırası (artan)
const zincir = (f, L) => (x, y, z) => { const v = f(x, y, z); if (v <= L[0][0]) return [L[0][1], 1]; for (let i = 0; i < L.length - 1; i++) if (v <= L[i + 1][0]) { const w = yum(L[i][0], L[i + 1][0], v); return [L[i][1], 1 - w, L[i + 1][1], w]; } return [L[L.length - 1][1], 1]; };
const Y_ = (x, y) => y, YAT = [1, 0, 0]; // YAT: sırt-karın düzleminde kıvrılan boru; en = düşey kalınlık, kal = yanal
const kon = (o, a, b, r, mal, ag, { orta = [0, 0, 0], enCok = 3, dil = 5, kal = r } = {}) => o.boru([[...a, r, kal], [ara(a[0], b[0], 0.55) + orta[0], ara(a[1], b[1], 0.55) + orta[1], ara(a[2], b[2], 0.55) + orta[2], r * 0.68, kal * 0.68], [...b, 0.0012, 0.0012]], { dil, mal, ag, enCok });
const bant = (o, p, r, R, mal, ag, w = 0.012, h = 0.03, dil = 16) => o.yer({ p, r }, () => o.halka(R, w, h, { mal, ag, dil }));

// --- ortak malzemeler: insan hâliyle aynı petrol, bakır ve macenta ışık ---
const macun = M('#ff4fe6', 'seramik', 0.4, 0, 1.3), macunS = M('#c238b4', 'seramik', 0.45, 0, 0.65), bakir = M('#c67b46', 'metal', 0.28, 0.9), boynuz = M('#d9c7a4', 'seramik', 0.34), boynuzK = M('#7d6a4c', 'seramik', 0.45), petrol = M('#10444a', 'kumas', 0.7), koyu = M('#12191f', 'deri', 0.48), amber = M('#ffc648', 'seramik', 0.35, 0, 1.5), amberS = M('#ff8f2e', 'seramik', 0.4, 0, 0.8), gozK = M('#090b10', 'seramik', 0.12);
const T3 = (ad, ust, x, y, z) => YAN.map(([Y, s]) => [ad + Y, ust.endsWith('*') ? ust.slice(0, -1) + Y : ust, [s * x, y, z]]);

const BICIM = {
  // KIVILCIM KOŞUSU: turna gövdeli, geriye kırılan uzun bacaklı koşucu; yassı uzun kuyruğun ucu üç yanan tele ayrılır
  kosucu: {
    T: [['kok', null, [0, 1.02, 0.1]], ['govde', 'kok', [0, 1.12, -0.1]], ['boyun', 'govde', [0, 1.3, -0.29]], ['bas', 'boyun', [0, 1.6, -0.36]], ...T3('kol', 'govde', 0.1, 1.15, -0.24), ...T3('onkol', 'kol*', 0.125, 0.95, -0.17), ...T3('el', 'onkol*', 0.115, 0.8, -0.34), ...T3('uyluk', 'kok', 0.095, 0.99, 0.08), ...T3('baldir', 'uyluk*', 0.11, 0.67, -0.14), ...T3('incik', 'baldir*', 0.11, 0.37, 0.16), ...T3('ayak', 'incik*', 0.11, 0.06, 0.0), ['kuyruk1', 'kok', [0, 1.07, 0.27]], ['kuyruk2', 'kuyruk1', [0, 1.12, 0.55]], ['kuyruk3', 'kuyruk2', [0, 1.2, 0.84]], ['kuyruk4', 'kuyruk3', [0, 1.31, 1.1]]],
    IK: YAN.flatMap(([Y]) => [['uyluk' + Y, 'baldir' + Y, 'incik' + Y, [0, 0, -1]], ['kol' + Y, 'onkol' + Y, 'el' + Y, [0, 0, 1]]]),
    kutu: [['bas', 'kafa', 'bas', [0, 1.66, -0.42], [0, 1.645, -0.5], 0.115], ['boyun', 'govde', 'boyun', [0, 1.34, -0.31], [0, 1.52, -0.36], 0.075], ['gogus', 'govde', 'govde', [0, 1.13, -0.16], [0, 1.09, -0.02], 0.15], ['karin', 'govde', 'kok', [0, 1.06, 0.04], [0, 1.05, 0.22], 0.13]],
    uzuv: [['uyluk', 'baldir', 0.09], ['baldir', 'incik', 0.062], ['incik', 'ayak', 0.05]], adim: (h) => ({ sure: ara(0.72, 0.4, yum(2, 8, h)), D: ara(0.58, 0.3, yum(2, 7, h)), en: 1.12 }), pence: 0.36, r: 1.75,
    or(o) {
      const tuy = { ...M('#a35a2a', 'sac', 0.55), r: (x, y, z) => karis(karis(renk('#5b2a18'), renk('#b9672f'), yum(0.9, 1.25, y + z * 0.12)), renk('#efd2a0'), yum(0.05, -0.05, y - 1.06 + Math.max(0, -z - 0.12) * -1.1) * yum(0.75, 0.95, y) * 0.75) }, kemik = M('#e9d7b2', 'seramik', 0.34), deri = M('#3a1e18', 'deri', 0.42), yele = { ...M('#ffce6a', 'sac', 0.4), r: (x, y, z) => karis(renk('#7c2f1a'), renk('#ffd27a'), 0.5 + 0.5 * Math.sin(y * 26 + z * 9)) };
      const spine = zincir((x, y, z) => y - 0.9 * z, [[0.98, 'kok'], [1.24, 'govde'], [1.58, 'govde'], [1.7, 'boyun'], [1.9, 'boyun'], [1.99, 'bas']]);
      o.boru(egri([[0, 1.08, 0.33, 0.045, 0.04], [0, 1.06, 0.2, 0.105, 0.095], [0, 1.05, 0.06, 0.125, 0.105], [0, 1.08, -0.08, 0.155, 0.115], [0, 1.17, -0.21, 0.14, 0.105], [0, 1.3, -0.29, 0.085, 0.07], [0, 1.44, -0.33, 0.058, 0.05], [0, 1.58, -0.36, 0.052, 0.046], [0, 1.66, -0.39, 0.05, 0.045]], 16), { dil: 12, mal: tuy, ag: spine, ref: YAT, kapak: [1, 1] });
      // baş: uzun ince kama, yanlarda çekik ışıyan göz, arkaya savrulan iki uzun duyarga
      o.boru(egri([[0, 1.67, -0.33, 0.045, 0.04], [0, 1.68, -0.42, 0.07, 0.06], [0, 1.655, -0.52, 0.052, 0.046], [0, 1.625, -0.63, 0.03, 0.027], [0, 1.6, -0.72, 0.012, 0.012]], 9), { dil: 10, mal: tuy, ag: 'bas', ref: YAT, kapak: [1, 1] });
      o.boru(egri([[0, 1.735, -0.38, 0.012, 0.026], [0, 1.735, -0.47, 0.014, 0.03], [0, 1.69, -0.58, 0.012, 0.02], [0, 1.625, -0.71, 0.007, 0.008]], 6), { dil: 6, mal: kemik, ag: 'bas', ref: YAT, enCok: 2 });
      for (const [Y, s] of YAN) {
        o.yer({ p: [s * 0.052, 1.69, -0.475], r: [1.25, s * 0.25, 0] }, () => { o.kristal(0.017, 0.075, { mal: gozK, ag: 'bas', enCok: 1 }); o.yer({ p: [s * 0.006, 0, 0] }, () => o.kristal(0.013, 0.058, { mal: amber, ag: 'bas' })); });
        o.oynak((x, y, z) => { const w = yum(-0.3, 0.15, z); return [0.02 * w, 0.03 * w, 0, 0]; }, () => { o.boru(egri([[s * 0.035, 1.73, -0.4, 0.014, 0.01], [s * 0.075, 1.81, -0.27, 0.012, 0.007], [s * 0.115, 1.83, -0.08, 0.009, 0.005], [s * 0.14, 1.78, 0.12, 0.002]], 7), { dil: 5, mal: yele, ag: 'bas', ref: [0, 1, 0] }); });
        // ince kol: dirsekte tüy, üç uzun parmak
        o.boru(egri([[s * 0.075, 1.17, -0.23, 0.055, 0.04], [s * 0.115, 1.06, -0.2, 0.036, 0.03], [s * 0.125, 0.95, -0.17, 0.024], [s * 0.122, 0.88, -0.25, 0.022], [s * 0.115, 0.8, -0.34, 0.017]], 8), { dil: 7, mal: tuy, ag: zincir((x, y, z) => y + z * 0.55, [[0.615, 'el' + Y], [0.64, 'onkol' + Y], [0.83, 'onkol' + Y], [0.89, 'kol' + Y], [1.0, 'kol' + Y], [1.06, 'govde']]), ref: YAT }); for (let i = 0; i < 3; i++) kon(o, [s * (0.115 + (i - 1) * 0.014), 0.8, -0.34], [s * (0.105 + (i - 1) * 0.03), 0.71 + 0.012 * i, -0.42], 0.0095, kemik, 'el' + Y, { orta: [0, 0.01, -0.012], enCok: 1 }); kon(o, [s * 0.128, 0.96, -0.155], [s * 0.155, 0.99, -0.03], 0.018, yele, 'onkol' + Y, { enCok: 1, kal: 0.008 });
        // bacak: dolgun but, ince baldır, tel gibi incik, iki toynak
        const bag = zincir(Y_, [[0.07, 'ayak' + Y], [0.11, 'incik' + Y], [0.33, 'incik' + Y], [0.41, 'baldir' + Y], [0.62, 'baldir' + Y], [0.72, 'uyluk' + Y], [0.96, 'uyluk' + Y], [1.07, 'kok']]);
        o.boru(egri([[s * 0.07, 1.06, 0.09, 0.1, 0.06], [s * 0.1, 0.93, 0.05, 0.115, 0.068], [s * 0.112, 0.78, -0.07, 0.078, 0.052], [s * 0.112, 0.67, -0.14, 0.05, 0.042], [s * 0.112, 0.57, -0.055, 0.05, 0.038], [s * 0.11, 0.45, 0.08, 0.034, 0.028], [s * 0.11, 0.37, 0.16, 0.029, 0.025], [s * 0.11, 0.25, 0.1, 0.02, 0.019], [s * 0.11, 0.13, 0.035, 0.019, 0.019], [s * 0.11, 0.07, -0.0, 0.024, 0.027]], 15), { dil: 8, mal: { ...tuy, r: (x, y, z) => karis(renk('#3a1e18'), tuy.r(x, Math.max(y, 0.98), z), yum(0.36, 0.62, y)) }, ag: bag, ref: YAT, kapak: [1, 1] });
        o.boru(egri([[s * 0.112, 0.68, -0.19, 0.012, 0.02], [s * 0.112, 0.6, -0.12, 0.014, 0.024], [s * 0.111, 0.48, 0.02, 0.008, 0.012]], 4), { dil: 5, mal: kemik, ag: 'baldir' + Y, ref: YAT, enCok: 1 }); kon(o, [s * 0.11, 0.38, 0.18], [s * 0.112, 0.44, 0.3], 0.017, kemik, 'incik' + Y, { enCok: 2 });
        for (const k of [-1, 1]) o.boru([[s * 0.11 + k * 0.012, 0.085, 0.01, 0.02, 0.015], [s * 0.11 + k * 0.02, 0.045, -0.055, 0.021, 0.015], [s * 0.11 + k * 0.024, 0.018, -0.125, 0.014, 0.011], [s * 0.11 + k * 0.02, 0.008, -0.165, 0.003]], { dil: 5, mal: k > 0 ? kemik : deri, ag: 'ayak' + Y, ref: YAT, kapak: [1, 0] });
        o.serit(new Yuzey([[0.98, 0.12, 0.18, 0.2, 0, -0.03], [1.2, 0.11, 0.16, 0.14, 0, -0.1]]), [[s * 0.18, 1.0], [s * 0.25, 1.08], [s * 0.33, 1.15]], { en: 0.012, off: 0.004, mal: amberS, ag: 'govde', n: 5 });
      }
      // boyun yelesi ve sırt telekleri
      for (let i = 0; i < 9; i++) { const t = i / 8, y = ara(1.12, 1.69, t), z = (t < 0.4 ? ara(0.02, -0.2, t / 0.4) : ara(-0.2, -0.31, (t - 0.4) / 0.6)) - 0.065, h = 0.09 + 0.05 * Math.sin(t * 3.1); kon(o, [0, y + (t < 0.4 ? 0.1 : 0), z], [0.012 * (i % 2 ? 1 : -1), y + (t < 0.4 ? 0.1 : 0) + 0.05 + 0.03 * t, z + h + 0.075], 0.026, yele, spine(0, y, z)[0], { enCok: i % 2 ? 1 : 3, kal: 0.007 }); }
      bant(o, [0, 1.38, -0.312], [-0.28, 0, 0], 0.079, TAKIM_MAL, 'boyun', 0.01, 0.024);
      // kuyruk: yassı kamçı, ucunda üç yanan tel
      const kag = zincir((x, y, z) => z, [[0.24, 'kok'], [0.34, 'kuyruk1'], [0.5, 'kuyruk1'], [0.6, 'kuyruk2'], [0.79, 'kuyruk2'], [0.89, 'kuyruk3'], [1.06, 'kuyruk3'], [1.14, 'kuyruk4']]), yan = { ...M('#ffd25a', 'seramik', 0.35), r: (x, y, z) => karis(renk('#a3491e'), renk('#ffe08a'), yum(0.5, 1.1, z)), i: (x, y, z) => 1.5 * yum(0.62, 1.12, z) };
      o.boru(egri([[0, 1.07, 0.24, 0.05, 0.05], [0, 1.1, 0.42, 0.034, 0.046], [0, 1.14, 0.62, 0.022, 0.042], [0, 1.2, 0.84, 0.016, 0.034], [0, 1.31, 1.1, 0.011, 0.018]], 12), { dil: 7, mal: yan, ag: kag, ref: YAT });
      o.oynak((x, y, z) => { const w = yum(1.02, 1.5, z); return [0.05 * w, 0.045 * w, 0, 0]; }, () => { for (const [k, u] of [[-1, 0.42], [0, 0.52], [1, 0.42]]) o.boru(egri([[k * 0.008, 1.29, 1.06, 0.011], [k * 0.05, 1.36 + 0.02 * (1 - Math.abs(k)), 1.06 + u * 0.4, 0.0085], [k * 0.1, 1.47, 1.06 + u * 0.75, 0.006], [k * 0.12, 1.62 + 0.05 * (1 - Math.abs(k)), 1.06 + u, 0.001]], 6), { dil: 4, mal: amber, ag: 'kuyruk4', enCok: k ? 2 : 3 }); });
    },
    // s: ortak hareket durumu (BicimModeli.guncelle)
    can(R, s) {
      const { z, w, faz, S, D, mx, mz, H, one, sal, nis } = s, kos = yum(3, 7, s.hiz), f2 = faz * 6.28318, bos = 1 - w, v = sal < 0 ? 0 : Math.sin(Math.min(1, sal * 1.6) * 3.1416), nef = Math.sin(z * 2.1);
      R.P.kok.set(-0.012 * Math.sin(z * 0.8) * bos, 1.0 + 0.008 * nef * bos - 0.07 * w - 0.04 * kos + 0.045 * Math.cos(f2 * 2 - 0.8) * w * (1 - H) - 0.35 * s.c - 0.08 * v, 0.1 - 0.1 * v); acili(_q, -0.16 * w * one - 0.2 * kos * one - 0.12 * v + 0.1 * H + s.vur.z, -0.5 * mx * w * 0.35, -0.1 * mx * w); R.koy('kok', _q);
      acili(_r, 0.05 * nef * bos - 0.22 * kos * one - 0.3 * v + nis * 0.35, 0.06 * Math.sin(f2) * w, 0.04 * Math.sin(z * 0.9) * bos); R.koy('govde', _r); acili(_r, nis * 0.55 - 0.42 * kos * one + 0.05 * Math.sin(z * 1.3) * bos - 0.55 * v, 0.12 * Math.sin(z * 0.6) * bos, 0); R.koy('boyun', _r); acili(_r, nis * 0.8 - 0.1 * v + 0.05 * Math.sin(z * 2.6) * bos + 0.05 * Math.cos(f2 * 2) * w, 0.28 * Math.sin(z * 0.55) * Math.sin(z * 0.23) * bos, 0.1 * Math.sin(z * 0.7) * bos); R.koy('bas', _r);
      for (const [Y, sg] of YAN) { const [ile, kalk, it] = adimla((faz + (sg > 0 ? 0.5 : 0)) % 1, D, ara(0.2, 0.36, kos)); _h.set(sg * 0.105 + mx * ile * S * w, 0.06 + kalk * w, 0.0 + (sg < 0 ? -0.06 : 0.07) * bos + mz * ile * S * w); if (H > 0.01) _h.lerp(_a.set(sg * 0.12, R.P.kok.y - 0.62 + sg * 0.1, 0.1 - sg * 0.24), H); if (v > 0 && sg > 0) _h.lerp(_a.set(0.05, 0.75, -0.62), v * (1 - 0.6 * w)); R.bacak(Y, _h, (-0.15 - 0.85 * it) * w - 0.5 * H, (-0.7 * it) * w - 0.6 * H, 'uyluk', 'baldir', 'incik', 'ayak', -1); }
      for (const [Y, sg] of YAN) { R.koy('kol' + Y, R.Q.govde); _h.set(sg * 0.12, -0.32 + 0.02 * Math.sin(z * 1.7 + sg), -0.24 + 0.07 * Math.sin(f2 + (sg > 0 ? 0 : 3.14)) * w + 0.16 * kos).lerp(_a.set(sg * 0.06, 0.0, -0.44), v).applyQuaternion(R.Q.govde).add(R.P.govde); R.ik('kol' + Y, 'onkol' + Y, 'el' + Y, _h, _k.set(sg * 0.3, 0.1, 1), acili(_r, -0.2 - 0.5 * kos)); }
      kuyrukSal(R, ['kuyruk1', 'kuyruk2', 'kuyruk3', 'kuyruk4'], 'kok', z, 0.09 + 0.05 * w, 2.2 + 5 * w, -0.05 + 0.16 * kos, s.ekx, 0.16);
    },
  },
  // İZ SÜREN: alçak omuzlu, geniş burunlu, sırtı diken örtülü dört ayaklı
  izsuren: {
    T: [['kok', null, [0, 0.82, 0.44]], ['bel', 'kok', [0, 0.86, 0.14]], ['govde', 'bel', [0, 0.87, -0.16]], ['boyun', 'govde', [0, 0.92, -0.4]], ['bas', 'boyun', [0, 0.98, -0.58]], ['cene', 'bas', [0, 0.9, -0.62]], ['kuyruk1', 'kok', [0, 0.86, 0.64]], ['kuyruk2', 'kuyruk1', [0, 0.8, 0.82]], ...T3('uyluk', 'kok', 0.13, 0.78, 0.44), ...T3('baldir', 'uyluk*', 0.16, 0.5, 0.3), ...T3('incik', 'baldir*', 0.16, 0.29, 0.56), ...T3('ayak', 'incik*', 0.16, 0.06, 0.47), ...T3('kol', 'govde', 0.15, 0.78, -0.27), ...T3('onkol', 'kol*', 0.175, 0.5, -0.13), ...T3('bilek', 'onkol*', 0.175, 0.2, -0.27), ...T3('pati', 'bilek*', 0.175, 0.06, -0.31)],
    IK: YAN.flatMap(([Y]) => [['uyluk' + Y, 'baldir' + Y, 'incik' + Y, [0, 0, -1]], ['kol' + Y, 'onkol' + Y, 'bilek' + Y, [0, 0, 1]]]),
    kutu: [['bas', 'kafa', 'bas', [0, 1.0, -0.66], [0, 0.97, -0.76], 0.135], ['burun', 'govde', 'bas', [0, 0.92, -0.9], [0, 0.9, -0.97], 0.085], ['gogus', 'govde', 'govde', [0, 0.86, -0.28], [0, 0.86, -0.05], 0.2], ['karin', 'govde', 'bel', [0, 0.85, 0.02], [0, 0.85, 0.22], 0.17], ['kalca', 'govde', 'kok', [0, 0.84, 0.34], [0, 0.83, 0.48], 0.16]],
    uzuv: [['uyluk', 'baldir', 0.095], ['baldir', 'incik', 0.07], ['incik', 'ayak', 0.055], ['kol', 'onkol', 0.09], ['onkol', 'bilek', 0.068], ['bilek', 'pati', 0.06]], adim: (h) => ({ sure: ara(0.8, 0.44, yum(1, 5.4, h)), D: ara(0.62, 0.36, yum(2, 5, h)), en: 0.82 }), pence: 0.38, r: 1.5,
    or(o) {
      const post = { ...M('#4d5a49', 'sac', 0.75), r: (x, y, z) => karis(karis(renk('#8f917a'), renk('#45544a'), yum(0.68, 0.9, y)), renk('#20302f'), yum(0.95, 1.06, y) * 0.8) }, burun = M('#2a1d24', 'deri', 0.5), pence = boynuz, diken = { ...M('#d9c7a4', 'seramik', 0.4), r: (x, y, z) => karis(renk('#1d2a2a'), renk('#e6d6b2'), yum(0.98, 1.2, y)) };
      const spine = zincir((x, y, z) => -z, [[-0.4, 'kok'], [-0.22, 'bel'], [-0.04, 'bel'], [0.12, 'govde'], [0.34, 'govde'], [0.46, 'boyun'], [0.52, 'boyun'], [0.62, 'bas']]);
      o.boru(egri([[0, 0.85, 0.66, 0.045, 0.045], [0, 0.85, 0.56, 0.13, 0.115], [0, 0.84, 0.4, 0.165, 0.145], [0, 0.85, 0.16, 0.16, 0.14], [0, 0.85, -0.06, 0.2, 0.17], [0, 0.87, -0.26, 0.205, 0.175], [0, 0.91, -0.42, 0.15, 0.13], [0, 0.96, -0.56, 0.115, 0.108]], 15), { dil: 12, mal: post, ag: spine, ref: YAT, kapak: [1, 1] });
      // baş: iri kafa, öne açılan çift kovuklu dev burun (kovukların içi ışır)
      o.boru(egri([[0, 0.98, -0.5, 0.09, 0.085], [0, 1.0, -0.6, 0.125, 0.12], [0, 0.985, -0.72, 0.115, 0.112], [0, 0.945, -0.84, 0.082, 0.085], [0, 0.915, -0.94, 0.07, 0.088]], 9), { dil: 12, mal: post, ag: 'bas', ref: YAT, kapak: [1, 1] });
      for (const [Y, s] of YAN) {
        o.boru(egri([[s * 0.03, 0.945, -0.86, 0.045, 0.042], [s * 0.042, 0.938, -0.95, 0.05, 0.046], [s * 0.044, 0.925, -1.01, 0.045, 0.04], [s * 0.044, 0.917, -1.04, 0.028, 0.024]], 6), { dil: 9, mal: burun, ag: 'bas', ref: YAT, kapak: [1, 1] }); o.yer({ p: [s * 0.046, 0.918, -1.038], r: [-Math.PI / 2, 0, 0] }, () => o.kristal(0.02, 0.016, { mal: macun, ag: 'bas', enCok: 2 }));
        o.yer({ p: [s * 0.092, 1.035, -0.735], r: [1.3, s * 0.5, 0] }, () => { o.kristal(0.03, 0.068, { mal: gozK, ag: 'bas', enCok: 1 }); o.yer({ p: [s * 0.007, 0, 0.005] }, () => o.kristal(0.023, 0.052, { mal: amber, ag: 'bas' })); });
        // kısa yuvarlak kulak, yanak püskülü
        o.boru([[s * 0.085, 1.07, -0.57, 0.036, 0.014], [s * 0.125, 1.13, -0.545, 0.04, 0.012], [s * 0.145, 1.175, -0.53, 0.012, 0.005]], { dil: 6, mal: post, ag: 'bas', ref: [0, 0, 1], kapak: [0, 1], enCok: 2 }); for (let i = 0; i < 4; i++) kon(o, [s * 0.1, 0.98 - i * 0.03, -0.56 - i * 0.02], [s * (0.17 - i * 0.012), 0.93 - i * 0.045, -0.46], 0.02, post, 'bas', { enCok: 1, kal: 0.01 });
        for (const k of [0.022, 0.048]) kon(o, [s * k, 0.875, -0.93 + k * 0.6], [s * k * 1.05, 0.815, -0.94 + k * 0.6], 0.009, boynuz, 'bas', { enCok: 1 });
        // arka bacak
        const ab = zincir(Y_, [[0.07, 'ayak' + Y], [0.11, 'incik' + Y], [0.26, 'incik' + Y], [0.33, 'baldir' + Y], [0.45, 'baldir' + Y], [0.55, 'uyluk' + Y], [0.76, 'uyluk' + Y], [0.86, 'kok']]);
        o.boru(egri([[s * 0.09, 0.88, 0.45, 0.13, 0.07], [s * 0.135, 0.74, 0.43, 0.145, 0.082], [s * 0.158, 0.58, 0.34, 0.095, 0.064], [s * 0.162, 0.49, 0.31, 0.066, 0.052], [s * 0.162, 0.38, 0.45, 0.046, 0.04], [s * 0.16, 0.29, 0.555, 0.037, 0.034], [s * 0.16, 0.16, 0.51, 0.033, 0.034], [s * 0.16, 0.075, 0.475, 0.042, 0.048]], 12), { dil: 8, mal: post, ag: ab, ref: YAT, kapak: [1, 1] });
        // ön bacak: arkadan daha kalın
        const ob = zincir(Y_, [[0.07, 'pati' + Y], [0.12, 'bilek' + Y], [0.18, 'bilek' + Y], [0.25, 'onkol' + Y], [0.45, 'onkol' + Y], [0.55, 'kol' + Y], [0.76, 'kol' + Y], [0.88, 'govde']]);
        o.boru(egri([[s * 0.11, 0.9, -0.25, 0.12, 0.07], [s * 0.155, 0.76, -0.26, 0.13, 0.078], [s * 0.175, 0.61, -0.18, 0.085, 0.066], [s * 0.178, 0.49, -0.135, 0.066, 0.058], [s * 0.177, 0.34, -0.2, 0.058, 0.055], [s * 0.176, 0.2, -0.27, 0.046, 0.048], [s * 0.176, 0.075, -0.305, 0.052, 0.058]], 11), { dil: 8, mal: post, ag: ob, ref: YAT, kapak: [1, 1] });
        for (const [b, Z, k] of [['ayak', 0.47, 1], ['pati', -0.31, 1.18]]) for (let i = 0; i < 3; i++) { const x = s * (b === 'ayak' ? 0.16 : 0.176) + (i - 1) * 0.034 * k; o.boru([[x, 0.05, Z + 0.03, 0.026 * k, 0.022 * k], [x + (i - 1) * 0.004, 0.04, Z - 0.05 * k, 0.028 * k, 0.022 * k], [x + (i - 1) * 0.008, 0.028, Z - 0.095 * k, 0.018, 0.016]], { dil: 6, mal: post, ag: b + Y, ref: YAT, kapak: [1, 1], enCok: 2 }); kon(o, [x + (i - 1) * 0.008, 0.034, Z - 0.09 * k], [x + (i - 1) * 0.013, 0.008, Z - 0.165 * k], 0.011, pence, b + Y, { orta: [0, 0.012, 0], enCok: i === 1 ? 3 : 1 }); }
      }
      // alt çene
      o.boru(egri([[0, 0.89, -0.6, 0.03, 0.07], [0, 0.865, -0.72, 0.032, 0.068], [0, 0.862, -0.84, 0.024, 0.05], [0, 0.872, -0.91, 0.01, 0.028]], 5), { dil: 7, mal: { ...post, r: renk('#8f917a') }, ag: 'cene', ref: YAT, kapak: [1, 1] });
      // sırt dikenleri: beş sıra, arkaya yatık; ortadakiler uzun, birkaçının ucu ışır
      const SR = o.sev >= 2 ? [[0, 9]] : [[-2, 9], [-1, 11], [0, 12], [1, 11], [2, 9]]; for (const [k, n] of SR) for (let i = 0; i < n; i++) { const t = (i + (k % 2 ? 0.5 : 0)) / n, z = ara(-0.46, 0.58, t), sirt = 0.87 + 0.17 * Math.sin(Math.min(1, t * 1.15 + 0.12) * 3.1) * 0.5 + 0.085, L = (0.17 + 0.13 * Math.sin(t * 3.1)) * (1 - 0.17 * Math.abs(k)), x = k * 0.058, y = sirt - Math.abs(k) * 0.028; kon(o, [x, y, z], [x * 2.1 + 0.01 * ((i * 7) % 3 - 1), y + L * 0.74, z + L * (0.62 + 0.25 * t)], 0.0125, (i + k + 9) % 4 === 0 ? { ...diken, i: (a, b) => 1.1 * yum(y + L * 0.35, y + L * 0.72, b), r: (a, b) => karis(renk('#1d2a2a'), renk('#ff4fe6'), yum(y + L * 0.2, y + L * 0.6, b)) } : diken, spine(0, 0, z)[0], { enCok: k === 0 ? 3 : (i + k + 8) % 2 ? 1 : 0, dil: 4 }); }
      bant(o, [0, 0.925, -0.45], [Math.PI / 2 - 0.35, 0, 0], 0.152, TAKIM_MAL, 'boyun', 0.012, 0.03, 18); o.yer({ p: [0, 0.78, -0.52], r: [0.2, 0, 0] }, () => o.kristal(0.02, 0.07, { mal: macunS, ag: 'boyun', enCok: 1 }));
      o.boru(egri([[0, 0.87, 0.6, 0.05, 0.05], [0, 0.86, 0.72, 0.056, 0.05], [0, 0.79, 0.85, 0.042, 0.036], [0, 0.7, 0.95, 0.002]], 6), { dil: 7, mal: post, ag: zincir((x, y, z) => z, [[0.58, 'kok'], [0.68, 'kuyruk1'], [0.76, 'kuyruk1'], [0.88, 'kuyruk2']]), ref: YAT });
    },
    can(R, s) {
      const { z, w, faz, S, D, mx, mz, H, one, sal, nis } = s, kos = yum(3, 5, s.hiz), f2 = faz * 6.28318, bos = 1 - w, v = sal < 0 ? 0 : Math.sin(Math.min(1, sal * 1.5) * 3.1416), nef = Math.sin(z * 2.4), kok = bos * (1 - v); // kok: koklama
      const yp = 0.09 * Math.sin(f2) * kos + 0.02 * Math.sin(f2 * 2) * w * (1 - kos); R.P.kok.set(0, 0.8 + 0.006 * nef * bos - 0.03 * w + 0.045 * Math.sin(f2 + 1) * kos - 0.25 * s.c + 0.02 * H, 0.44 - 0.16 * v); acili(_q, yp + 0.1 * H * kis(s.vy / 5, -1, 1) + 0.12 * v + s.vur.z * 0.6, -0.18 * mx * w, -0.05 * mx * w); R.koy('kok', _q); acili(_r, yp * 0.4 + 0.1 * v, 0.03 * Math.sin(z * 0.7) * bos, 0); R.koy('bel', _r); acili(_r, -yp * 0.8 + 0.12 * v + nis * 0.2, 0.05 * Math.sin(z * 0.7) * bos, 0); R.koy('govde', _r);
      const iz = Math.max(0, Math.sin(z * 0.5)) * kok * 0.75 + 0.22 * w; acili(_r, -0.62 * iz - 0.1 * kos * one + nis * 0.45 + 0.25 * v, 0.28 * Math.sin(z * 0.9) * kok, 0); R.koy('boyun', _r); acili(_r, -0.3 * iz + nis * 0.8 + 0.05 * Math.sin(z * 11) * iz - 0.15 * v, 0.42 * Math.sin(z * 0.9 + 0.4) * kok, 0.12 * Math.sin(z * 0.9) * kok); R.koy('bas', _r); acili(_s, -0.08 - 0.05 * Math.max(0, Math.sin(z * 11)) * iz - 0.62 * (sal < 0 ? 0 : yum(0, 0.25, sal) * yum(0.62, 0.45, sal))); _s.premultiply(_r); R.koy('cene', _s);
      const F = [['L', -1, 0, 0], ['R', 1, 0.5, 0.13], ['L', -1, 0.5, 0.52], ['R', 1, 0, 0.64]]; F.forEach(([Y, sg, tr, dn], i) => { const arka = i < 2, [ile, kalk, it] = adimla((faz + ara(tr, dn, kos)) % 1, D, ara(0.1, 0.2, kos)), z0 = arka ? 0.47 : -0.31, x0 = sg * (arka ? 0.16 : 0.176); _h.set(x0 + mx * ile * S * w, 0.06 + kalk * w, z0 + mz * ile * S * w + (arka ? 0.03 : 0.04) * sg * bos); if (H > 0.01) _h.lerp(_a.set(x0, R.P.kok.y - 0.5, z0 + (arka ? 0.16 : -0.18)), H); if (v > 0 && !arka) _h.lerp(_a.set(x0 * 0.9, 0.42 + 0.12 * sg, -0.72), v * (sg > 0 ? 1 : 0.45) * (1 - 0.5 * w)); arka ? R.bacak(Y, _h, -0.7 * it * w - 0.4 * H, -0.8 * it * w - 0.5 * H, 'uyluk', 'baldir', 'incik', 'ayak', -1) : R.bacak(Y, _h, -0.8 * it * w - 0.5 * H + 0.5 * v * w, -1.0 * it * w - 0.6 * H, 'kol', 'onkol', 'bilek', 'pati', 1); });
      kuyrukSal(R, ['kuyruk1', 'kuyruk2'], 'kok', z, 0.2 * bos + 0.08, 3.4, 0.12 + 0.35 * kos, s.ekx, 0);
    },
  },
  // GÜLLE: sekiz bombeli zırh plakası; aralarındaki çekirdek elektrik yüklü. Dururken plakalar aralanır, yuvarlanırken kapanır
  gulle: {
    T: [['kok', null, [0, 0.56, 0]], ['govde', 'kok', [0, 0.56, 0]], ...Array.from({ length: 8 }, (_, i) => ['p' + i, 'govde', [0, 0.56, 0]])], IK: [],
    // Top gövde kutusu; baş kutusu dönmez, topun tepesinden taşar (isabet eden kafa vuruşu tepeden alınır)
    kutu: [['bas', 'kafa', 'kok', [0, 0.955, -0.06], [0, 0.955, 0.02], 0.125], ['gogus', 'govde', 'kok', [0, 0.56, 0], [0, 0.561, 0], 0.47]],
    uzuv: [], adim: () => ({ sure: 1, D: 0.5, en: 1 }), pence: 0.45, r: 0.95,
    or(o) {
      const tas = { ...M('#2b5560', 'metal', 0.36, 0.45), r: (x, y, z) => karis(renk('#1b3f49'), renk('#4b7f86'), yum(0.46, 0.58, Math.hypot(x, y - 0.56, z)) * (0.6 + 0.4 * Math.sin(x * 19 + y * 13 + z * 23))) }, koyuT = M('#152a33', 'seramik', 0.45), cek = M('#5a1c66', 'catlak', 0.4, 0, 1.6);
      o.yer({ p: [0, 0.56, 0] }, () => {
        const K = (r) => new Yuzey([-1, -0.96, -0.82, -0.55, -0.2, 0.2, 0.55, 0.82, 0.96, 1].map((h) => { const w = Math.sqrt(Math.max(0.0004, 1 - h * h)) * r; return [h * r, w, w, w, 0, 0, 2]; })), ic = K(0.43), dis = K(0.47);
        o.loft(ic, { y: [-0.425, -0.4, -0.33, -0.22, -0.08, 0.08, 0.22, 0.33, 0.4, 0.425], dil: 16, mal: cek, ag: 'govde', kapak: [1, 1] });
        // ışıyan ek yerleri
        for (let i = 0; i < 4; i++) o.serit(ic, [[i / 4 + 0.125, -0.41], [i / 4 + 0.125, -0.2], [i / 4 + 0.125, 0.2], [i / 4 + 0.125, 0.41]], { en: 0.03, off: 0.012, mal: macun, ag: 'govde', n: 10, enCok: 2 }); o.halka(0.437, 0.02, 0.034, { mal: macun, ag: 'govde', dil: 28 });
        for (let i = 0; i < 8; i++) { const ust = i > 3, a = (i % 4) / 4, q = (h) => (ust ? h : -h), ag = 'p' + i, u = [a - 0.108, a + 0.108], Y = (p, r) => [Math.min(q(p), q(r)), Math.max(q(p), q(r))];
          // kutba doğru daralan ana plaka, üstünde ikinci bombe ve bakır kenar
          const dar = (s, t) => [0.5 + (s - 0.5) * (1 - 0.1 * (ust ? t : 1 - t)), t]; o.yama(dis, { u, y: Y(0.035, 0.42), nu: 7, nv: 7, off: 0.0, kal: (s, t) => 0.05 + 0.03 * Math.sin(s * 3.14) * Math.sin(t * 3.14), pah: 0.02, kose: 0.05, mal: tas, ag, sekil: dar });
          o.yama(dis, { u: [a - 0.07, a + 0.07], y: Y(0.1, 0.33), nu: 4, nv: 4, off: 0.066, kal: (s, t) => 0.02 + 0.02 * Math.sin(s * 3.14), mal: koyuT, ag, enCok: 1 }); o.serit(dis, [[a - 0.085, q(0.075)], [a, q(0.055)], [a + 0.085, q(0.075)]], { en: 0.014, off: 0.074, mal: bakir, ag, n: 6 });
          const p = dis.nokta(a, q(0.22), 0.1), n = dis.dik(a, q(0.22)); kon(o, p, [p[0] + n[0] * 0.075, p[1] + n[1] * 0.075, p[2] + n[2] * 0.075], 0.036, i % 2 ? bakir : boynuzK, ag, { dil: 6 }); }
        // plakaların iç yüzü (aralanınca görünür) ve iki kutup kapağı
        for (let i = 0; i < 8; i++) { const a = (i % 4) / 4, k = i > 3 ? 1 : -1; o.loft(dis, { y: [0.04, 0.14, 0.24, 0.34, 0.41].map((v) => v * k).sort((p, q) => p - q), dil: 7, enaz: 3, u: [a - 0.104, a + 0.104], off: 0.002, mal: koyuT, ag: 'p' + i, cift: true }); }
        for (const s of [-1, 1]) o.boru([[0, s * 0.4, 0, 0.205], [0, s * 0.455, 0, 0.19], [0, s * 0.495, 0, 0.135], [0, s * 0.515, 0, 0.05]], { dil: 14, mal: tas, ag: 'govde', enaz: 6, kapak: [0, 1] });
        for (const s of [-1, 1]) o.yer({ p: [0, s * 0.51, 0], r: [s < 0 ? Math.PI : 0, 0, 0] }, () => { o.halka(0.075, 0.03, 0.035, { mal: bakir, ag: 'govde', dil: 12, enCok: 2 }); o.kristal(0.045, 0.09, { mal: macun, ag: 'govde' }); });
        // takım rengi kuşağı
        for (let i = 0; i < 4; i++) o.serit(dis, [[i / 4 - 0.07, 0.035], [i / 4, 0.035], [i / 4 + 0.07, 0.035]], { en: 0.022, off: 0.062, mal: TAKIM_MAL, ag: 'p' + (i + 4), n: 5, enCok: 3 });
      });
    },
    can(R, s) {
      const { z, w, dt, H, sal } = s, v = sal < 0 ? 0 : Math.sin(sal * 3.1416), dur = 1 - w; R.P.kok.set(0, 0.56 + 0.012 * Math.sin(z * 2.2) * dur + 0.02 * Math.abs(Math.sin(s.yol * 5)) * w + 0.05 * H, 0); acili(_q, s.vur.z * 0.4, 0, 0.03 * Math.sin(z * 1.4) * dur); R.koy('kok', _q);
      // yuvarlanma: açı = yol / yarıçap; eksen harekete dik
      const top = (R.top ||= new THREE.Quaternion()), h = Math.hypot(s.vx, s.vz); if (h > 0.02) { _a.set(-s.vz / h, 0, -s.vx / h); top.premultiply(_r.setFromAxisAngle(_a, h * dt / 0.54)); } if (v > 0) top.premultiply(_r.setFromAxisAngle(_a.set(0, 1, 0), v * dt * 16)); top.normalize(); _s.copy(R.Q.kok).multiply(top); R.koy('govde', _s);
      const ac = 0.035 * dur * (0.6 + 0.4 * Math.sin(z * 2.2)) + 0.13 * v + 0.006 * Math.sin(z * 40) * w; for (let i = 0; i < 8; i++) { const a = (i % 4) * 1.5708; R.koy('p' + i, R.Q.govde); R.kay['p' + i].set(Math.sin(a) * 0.72, i > 3 ? 0.69 : -0.69, -Math.cos(a) * 0.72).multiplyScalar(ac + 0.008 * Math.sin(z * 3 + i * 1.7) * dur); }
    },
  },
  // AZMAN: iri, öne eğik, kıvrık boynuzlu dövüşçü; bir boynuzu kırık, kırığından ışık sızar. Kol boyu dize iner, dört kalın pençe
  azman: {
    T: [['kok', null, [0, 0.98, 0.08]], ['bel', 'kok', [0, 1.12, 0.06]], ['govde', 'bel', [0, 1.3, 0.01]], ['boyun', 'govde', [0, 1.6, -0.12]], ['bas', 'boyun', [0, 1.7, -0.22]], ['cene', 'bas', [0, 1.65, -0.26]], ...T3('kol', 'govde', 0.32, 1.5, -0.02), ...T3('onkol', 'kol*', 0.46, 1.17, 0.03), ...T3('el', 'onkol*', 0.47, 0.8, -0.1), ...T3('parmak', 'el*', 0.47, 0.68, -0.135), ...T3('uyluk', 'kok', 0.16, 0.92, 0.07), ...T3('baldir', 'uyluk*', 0.19, 0.56, -0.08), ...T3('incik', 'baldir*', 0.19, 0.29, 0.14), ...T3('ayak', 'incik*', 0.19, 0.07, 0.06)],
    IK: YAN.flatMap(([Y]) => [['uyluk' + Y, 'baldir' + Y, 'incik' + Y, [0, 0, -1]], ['kol' + Y, 'onkol' + Y, 'el' + Y, [0, 0, 1]]]),
    kutu: [['bas', 'kafa', 'bas', [0, 1.75, -0.24], [0, 1.72, -0.31], 0.135], ['gogus', 'govde', 'govde', [-0.15, 1.43, -0.01], [0.15, 1.43, -0.01], 0.21], ['karin', 'govde', 'bel', [0, 1.04, 0.07], [0, 1.18, 0.05], 0.2]],
    uzuv: [['uyluk', 'baldir', 0.125], ['baldir', 'incik', 0.09], ['incik', 'ayak', 0.075], ['kol', 'onkol', 0.105], ['onkol', 'el', 0.095]], adim: (h) => ({ sure: ara(1.0, 0.66, yum(1, 5.4, h)), D: ara(0.62, 0.42, yum(2, 5, h)), en: 0.95 }), pence: 0.42, r: 1.75, olc: 1.09,
    or(o) {
      const kaya = { ...M('#3b3a44', 'deri', 0.55), r: (x, y, z) => karis(renk('#2a2a34'), renk('#6a5f66'), yum(0.1, -0.22, z) * yum(1.0, 1.3, y) * 0.75 + 0.12 * Math.sin(x * 21 + y * 17)) }, yele = { ...M('#10444a', 'sac', 0.6), r: (x, y, z) => karis(renk('#0b2b31'), renk('#1f7078'), 0.5 + 0.5 * Math.sin(y * 37 + x * 29 + z * 13)) }, boy = { ...boynuz, r: (x, y, z) => karis(renk('#5d4c38'), renk('#e8d9b8'), yum(0.1, 0.34, Math.abs(x))) };
      const spine = zincir(Y_, [[0.98, 'kok'], [1.08, 'bel'], [1.17, 'bel'], [1.3, 'govde'], [1.56, 'govde'], [1.64, 'boyun'], [1.7, 'boyun'], [1.78, 'bas']]);
      o.boru(egri([[0, 0.88, 0.08, 0.12, 0.15], [0, 0.97, 0.08, 0.175, 0.205], [0, 1.1, 0.06, 0.18, 0.2], [0, 1.24, 0.03, 0.215, 0.255], [0, 1.4, -0.01, 0.25, 0.33], [0, 1.52, -0.04, 0.225, 0.315], [0, 1.62, -0.09, 0.165, 0.2], [0, 1.71, -0.15, 0.12, 0.13]], 14), { dil: 16, mal: kaya, ag: spine, ref: YAT, kapak: [1, 1] });
      // göğüs ve sırt kasları
      for (const [Y, s] of YAN) { o.boru(egri([[s * 0.03, 1.37, -0.235, 0.05, 0.035], [s * 0.12, 1.4, -0.24, 0.1, 0.05], [s * 0.22, 1.44, -0.19, 0.085, 0.05], [s * 0.29, 1.49, -0.1, 0.03, 0.03]], 5), { dil: 7, mal: kaya, ag: 'govde', ref: [0, 0, -1], enCok: 1 }); for (let i = 0; i < 3; i++) o.boru([[s * 0.02, 1.27 - i * 0.075, -0.205 + i * 0.022, 0.037, 0.016], [s * 0.065, 1.27 - i * 0.075, -0.194 + i * 0.022, 0.041, 0.02], [s * 0.125, 1.275 - i * 0.075, -0.15 + i * 0.02, 0.03, 0.012]], { dil: 5, mal: kaya, ag: spine, ref: [0, 0, -1], enCok: 0 }); }
      // göğüste ışıyan mühür
      o.yer({ p: [0, 1.4, -0.268], r: [0.1, 0, 0] }, () => { o.kristal(0.026, 0.1, { mal: macun, ag: 'govde' }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) o.boru([[s * 0.03, 0.03 - i * 0.045, 0, 0.007], [s * (0.09 - i * 0.02), 0.06 - i * 0.05, 0.005, 0.006], [s * (0.15 - i * 0.05), 0.045 - i * 0.05, 0.03, 0.0015]], { dil: 4, mal: macunS, ag: 'govde', enCok: 1 }); });
      // baş: alçak alın, kalın burun, çıkık alt çene, iki alt diş
      o.boru(egri([[0, 1.73, -0.08, 0.1, 0.1], [0, 1.77, -0.17, 0.125, 0.118], [0, 1.755, -0.28, 0.112, 0.108], [0, 1.7, -0.37, 0.075, 0.08], [0, 1.675, -0.42, 0.045, 0.055]], 8), { dil: 12, mal: kaya, ag: 'bas', ref: YAT, kapak: [1, 1] }); o.boru([[-0.115, 1.8, -0.25, 0.026, 0.022], [-0.05, 1.795, -0.345, 0.036, 0.03], [0, 1.775, -0.368, 0.03, 0.026], [0.05, 1.795, -0.345, 0.036, 0.03], [0.115, 1.8, -0.25, 0.026, 0.022]], { dil: 6, mal: boynuzK, ag: 'bas', ref: [0, 1, 0], kapak: [1, 1], enCok: 2 });
      o.boru(egri([[0, 1.65, -0.18, 0.05, 0.1], [0, 1.625, -0.3, 0.048, 0.092], [0, 1.625, -0.4, 0.036, 0.065], [0, 1.64, -0.44, 0.012, 0.03]], 5), { dil: 8, mal: kaya, ag: 'cene', ref: YAT, kapak: [1, 1] });
      for (const [Y, s] of YAN) {
        o.yer({ p: [s * 0.058, 1.752, -0.372], r: [0, 0, s * 1.2] }, () => o.kristal(0.022, 0.07, { mal: macun, ag: 'bas' })); kon(o, [s * 0.045, 1.645, -0.405], [s * 0.06, 1.725, -0.425], 0.015, boynuz, 'cene', { orta: [s * 0.006, 0, -0.012], enCok: 2 });
        // boynuz: yandan çıkıp arkaya, aşağı ve öne kıvrılır (sol tam, sağ kırık)
        const B = [[s * 0.085, 1.82, -0.17, 0.05, 0.044], [s * 0.19, 1.89, -0.12, 0.046, 0.04], [s * 0.29, 1.87, 0.0, 0.039, 0.035], [s * 0.335, 1.76, 0.05, 0.031, 0.028], [s * 0.33, 1.66, -0.02, 0.022, 0.02], [s * 0.315, 1.64, -0.13, 0.002]]; if (s < 0) o.boru(egri(B, 14), { dil: 8, mal: boy, ag: 'bas', ref: [0, 1, 0.3], kapak: [1, 0] }); else { o.boru(egri(B.slice(0, 3), 6), { dil: 8, mal: boy, ag: 'bas', ref: [0, 1, 0.3], kapak: [1, 1] }); o.yer({ p: [0.292, 1.868, 0.004], r: [1.0, 0, -0.7] }, () => o.kristal(0.026, 0.07, { mal: macun, ag: 'bas' })); }
        for (let i = 1; i < 5; i++) { const N = egri(B, 20)[i * 2]; if (s < 0 || i < 4) o.yer({ p: N.slice(0, 3), r: [0, 0, s * (-1.1 - i * 0.25)] }, () => o.halka(N[3] * 0.98, 0.012, 0.014, { mal: boynuzK, ag: 'bas', dil: 9, enCok: 0 })); }
        // kol: iri omuz, kalın önkol, bakır kelepçe, dört pençe
        const kag = zincir(Y_, [[0.78, 'el' + Y], [0.84, 'onkol' + Y], [1.1, 'onkol' + Y], [1.22, 'kol' + Y], [1.46, 'kol' + Y], [1.6, 'govde']]);
        o.boru(egri([[s * 0.22, 1.58, -0.03, 0.08, 0.09], [s * 0.325, 1.52, -0.02, 0.135, 0.12], [s * 0.4, 1.36, 0.005, 0.112, 0.1], [s * 0.45, 1.2, 0.03, 0.08, 0.076], [s * 0.47, 1.06, 0.0, 0.11, 0.098], [s * 0.472, 0.93, -0.055, 0.094, 0.086], [s * 0.47, 0.82, -0.095, 0.064, 0.064]], 11), { dil: 10, mal: kaya, ag: kag, ref: [0, 0, -1], kapak: [1, 1] });
        bant(o, [s * 0.471, 0.875, -0.076], [0.35, 0, s * -0.02], 0.084, bakir, 'onkol' + Y, 0.022, 0.05); if (s < 0) bant(o, [s * 0.385, 1.39, 0.0], [0, 0, s * 0.42], 0.114, TAKIM_MAL, 'kol' + Y, 0.014, 0.032); else bant(o, [s * 0.385, 1.39, 0.0], [0, 0, s * 0.42], 0.114, TAKIM_MAL, 'kol' + Y, 0.014, 0.032);
        for (let i = 0; i < 3; i++) kon(o, [s * (0.36 + i * 0.045), 1.6 - i * 0.06, 0.02], [s * (0.44 + i * 0.06), 1.69 - i * 0.075, 0.1], 0.028, boynuzK, 'kol' + Y, { enCok: i === 1 ? 1 : 2 });
        o.boru([[s * 0.47, 0.83, -0.09, 0.062, 0.05], [s * 0.468, 0.76, -0.11, 0.084, 0.05], [s * 0.465, 0.685, -0.13, 0.08, 0.045]], { dil: 8, mal: koyu, ag: 'el' + Y, ref: [1, 0, 0], kapak: [1, 1] });
        for (let i = 0; i < 4; i++) { const zz = -0.2 + i * 0.048, x = s * 0.465; o.boru([[x, 0.69, zz, 0.024], [x - s * 0.008, 0.63, zz - 0.012, 0.023], [x - s * 0.028, 0.585, zz - 0.018, 0.019]], { dil: 6, mal: kaya, ag: 'parmak' + Y, kapak: [1, 1], enCok: 2 }); kon(o, [x - s * 0.026, 0.592, zz - 0.018], [x - s * 0.085, 0.485 + 0.01 * i, zz - 0.035], 0.019, boynuz, 'parmak' + Y, { orta: [s * 0.022, 0, 0], enCok: i % 3 === 0 ? 3 : 2 }); }
        o.boru([[s * 0.45, 0.78, -0.165, 0.024], [s * 0.42, 0.71, -0.21, 0.022], [s * 0.39, 0.665, -0.215, 0.016]], { dil: 6, mal: kaya, ag: 'el' + Y, kapak: [1, 1], enCok: 1 }); kon(o, [s * 0.392, 0.672, -0.215], [s * 0.345, 0.61, -0.2], 0.016, boynuz, 'el' + Y, { enCok: 1 });
        // bacak
        const bag = zincir(Y_, [[0.08, 'ayak' + Y], [0.14, 'incik' + Y], [0.25, 'incik' + Y], [0.34, 'baldir' + Y], [0.5, 'baldir' + Y], [0.62, 'uyluk' + Y], [0.88, 'uyluk' + Y], [1.0, 'kok']]);
        o.boru(egri([[s * 0.11, 1.0, 0.08, 0.15, 0.1], [s * 0.165, 0.86, 0.05, 0.158, 0.125], [s * 0.188, 0.69, -0.04, 0.118, 0.1], [s * 0.192, 0.55, -0.08, 0.088, 0.08], [s * 0.192, 0.42, 0.03, 0.082, 0.072], [s * 0.19, 0.29, 0.14, 0.055, 0.052], [s * 0.19, 0.17, 0.1, 0.052, 0.054], [s * 0.19, 0.085, 0.07, 0.062, 0.072]], 12), { dil: 10, mal: { ...yele, r: (x, y, z) => karis(kaya.r(x, 1.1, z), yele.r(x, y, z), yum(0.5, 0.62, y)) }, ag: bag, ref: YAT, kapak: [1, 1] }); kon(o, [s * 0.192, 0.57, -0.15], [s * 0.195, 0.66, -0.235], 0.04, boynuzK, 'baldir' + Y, { enCok: 2 });
        for (let i = 0; i < 3; i++) { const x = s * 0.19 + (i - 1) * 0.052; o.boru([[x, 0.06, 0.09, 0.036, 0.03], [x + (i - 1) * 0.007, 0.045, -0.02, 0.036, 0.029], [x + (i - 1) * 0.013, 0.033, -0.085, 0.022, 0.02]], { dil: 6, mal: kaya, ag: 'ayak' + Y, ref: YAT, kapak: [1, 1] }); kon(o, [x + (i - 1) * 0.013, 0.036, -0.078], [x + (i - 1) * 0.02, 0.007, -0.165], 0.018, boynuz, 'ayak' + Y, { orta: [0, 0.012, 0], enCok: 2 }); }
      }
      // yele: enseden sırta ve omuzlara
      const n = o.sev >= 2 ? 9 : 34; for (let i = 0; i < n; i++) { const t = i / n, sr = Math.floor(t * 5), k = (t * 5) % 1, a = (k - 0.5) * 2, y = 1.8 - sr * 0.085, gen = 0.1 + sr * 0.05, z = -0.02 + sr * 0.05 - Math.abs(a) * 0.05; kon(o, [a * gen, y, z], [a * gen * 1.7, y - 0.07 + 0.05 * (i % 2), z + 0.15 + 0.03 * (i % 3)], 0.032, yele, spine(0, y - 0.05, 0)[0], { orta: [0, 0.035, 0], enCok: o.sev >= 2 ? 3 : i % 2 ? 1 : 0, kal: 0.013 }); }
      // kemer örtüsü
      o.boru([[0, 0.955, 0.08, 0.19, 0.22], [0, 1.005, 0.08, 0.196, 0.222]], { dil: 16, mal: koyu, ag: 'kok', ref: YAT, enCok: 2 }); o.oynak(dalga2, () => { for (const [z0, sg] of [[-0.125, -1], [0.28, 1]]) o.izgara((q, t) => [(q - 0.5) * (0.2 - 0.05 * t), 0.99 - 0.42 * t + 0.03 * Math.abs(q - 0.5), z0 + sg * 0.05 * t], o.d(4, 2), o.d(5, 2), { mal: petrol, ag: 'kok', cift: true, uv: [2, 3] }); }); o.yer({ p: [0, 0.985, -0.128] }, () => o.levha([[0, -0.05], [0.05, 0], [0, 0.04], [-0.05, 0]], 0.02, { mal: bakir, ag: 'kok', enCok: 1 }));
    },
    can(R, s) {
      const { z, w, faz, S, D, mx, mz, H, one, sal, nis } = s, kos = yum(3, 5, s.hiz), f2 = faz * 6.28318, bos = 1 - w, nef = Math.sin(z * 1.5), T = sal, sg0 = s.kol, ger = T < 0 ? 0 : yum(0, 0.22, T) * yum(0.42, 0.3, T), vur = T < 0 ? 0 : yum(0.26, 0.48, T) * yum(1, 0.68, T);
      const agir = Math.cos(f2 - 1.3) * w * (1 - H); R.P.kok.set(-0.03 * agir + 0.012 * Math.sin(z * 0.7) * bos, 0.965 + 0.01 * nef * bos - 0.05 * w + 0.035 * Math.cos(f2 * 2 - 0.7) * w * (1 - H) - 0.3 * s.c - 0.05 * vur, 0.08); acili(_q, -0.05 - 0.12 * w * one - 0.1 * kos * one + s.vur.z * 0.4, 0.12 * Math.sin(f2) * w - 0.3 * mx * w * 0.4, 0.035 * agir); R.koy('kok', _q);
      const dy = sg0 * (0.5 * ger * -1 + 0.75 * vur) - 0.12 * Math.sin(f2) * w; acili(_r, -0.08 - 0.14 * kos * one + 0.03 * nef * bos + nis * 0.35 - 0.22 * vur + 0.08 * ger + s.vur.z, dy, 0.05 * agir); _s.copy(R.Q.kok).slerp(_r, 0.5); R.koy('bel', _s); R.koy('govde', _r); acili(_r, nis * 0.6 - 0.06 + 0.02 * nef, dy * 0.4 + 0.1 * Math.sin(z * 0.5) * bos, 0); R.koy('boyun', _r); acili(_r, nis * 0.85 + 0.02 * nef - 0.1 * vur, dy * 0.1 + 0.16 * Math.sin(z * 0.5) * bos, 0.05 * Math.sin(z * 0.37) * bos); R.koy('bas', _r); _s.copy(_r).multiply(acili(_g, -0.05 - 0.03 * nef - 0.4 * Math.max(ger, vur))); R.koy('cene', _s);
      for (const [Y, sg] of YAN) { const [ile, kalk, it] = adimla((faz + (sg > 0 ? 0.5 : 0)) % 1, D, ara(0.12, 0.2, kos)); _h.set(sg * ara(0.21, 0.16, w) + mx * ile * S * w, 0.07 + kalk * w, 0.05 - sg * 0.09 * bos * -1 + mz * ile * S * w); if (H > 0.01) _h.lerp(_a.set(sg * 0.19, R.P.kok.y - 0.66 + sg * 0.05, 0.08 + sg * 0.18), H); R.bacak(Y, _h, -0.65 * it * w - 0.3 * H, -0.75 * it * w - 0.4 * H, 'uyluk', 'baldir', 'incik', 'ayak', -1); }
      for (const [Y, sg] of YAN) { R.koy('kol' + Y, R.Q.govde); const ben = sg === sg0 ? 1 : 0, slk = Math.sin(f2 + (sg > 0 ? 0 : 3.1416)) * w; _h.set(sg * (0.5 + 0.02 * Math.sin(z * 1.1 + sg)), -0.5 + 0.015 * nef, -0.2 - 0.24 * slk - 0.05 * kos); let kapa = 0.25 + 0.1 * Math.sin(z * 1.3 + sg), yo = 0; // gerilme: omuz üstüne; savurma: önde öbür yana süpürür
        if (ben) { _h.lerp(_a.set(sg * 0.62, 0.42, 0.02), ger); const k = T < 0 ? 0 : yum(0.26, 0.6, T); _h.lerp(_a.set(sg * ara(0.55, -0.32, k), ara(0.38, -0.22, k), -0.78 + 0.25 * Math.abs(k - 0.5)), vur); kapa = ara(kapa, 0.05, Math.max(ger, vur)); yo = 1.9 * vur + 2.6 * ger; } _h.applyQuaternion(R.Q.govde).add(R.P.govde); _k.set(sg * 0.8, -0.2, 0.9).applyQuaternion(R.Q.govde); R.ik('kol' + Y, 'onkol' + Y, 'el' + Y, _h, _k, _r.copy(R.Q.govde).multiply(acili(_g, 0.15 + yo * 0.75, sg * -0.3 * vur * ben, 0))); _s.copy(R.Q['el' + Y]).multiply(acili(_g, 0, 0, -sg * kapa)); R.koy('parmak' + Y, _s); }
    },
  },
};
function dalga2(x, y) { const w = yum(0.96, 0.6, y); return [0.01 * w, 0, 0.035 * w, 0]; }
// Adım: p evre 0-1 -> [ileri (-0.5..0.5, adım boyu katı), kalkış (m), iti (0-1: topuk kalkışı ve savurmada bükülme)]
function adimla(p, D, kalk) { if (p < D) { const k = p / D; return [0.5 - k, 0.03 * yum(0.7, 1, k), 0.6 * yum(0.55, 1, k)]; } const k = (p - D) / (1 - D); return [-0.5 + yum(0, 1, k), Math.sin(k * 3.1416) * kalk + 0.03 * (1 - k), 0.6 * (1 - yum(0, 0.3, k)) + Math.sin(k * 3.1416) * yum(1, 0.75, k)]; }
function kuyrukSal(R, L, ust, z, g, h, kalk, ekx, kiv) { let u = ust; L.forEach((k, i) => { _s.copy(R.Q[u]).multiply(acili(_g, (i ? 0.4 : 1) * kalk + g * 0.5 * Math.sin(z * h * 0.7 - i * 0.8) - kiv * 0.0, g * (1 + i * 0.5) * Math.sin(z * h - i * 0.9) + ekx * 0.35, 0)); R.koy(k, _s); u = k; }); }

class Iskelet { // model uzayında kurulan küçük iskelet: koy (yukarıdan aşağı), ik (iki kemik), yaz (yerel dönüşe çevir)
  constructor({ T, IK }) {
    this.ad = T.map((t) => t[0]); this.bag = Object.fromEntries(T.map(([k, u, p]) => [k, { ust: u, p }])); this.b = {}; this.of = {}; this.Q = {}; this.P = {}; this.kay = {}; this.tb = {};
    for (const [k, u, p] of T) { const b = this.b[k] = new THREE.Bone(); b.name = k; this.Q[k] = new THREE.Quaternion(); this.P[k] = V(...p); this.kay[k] = V(); this.of[k] = u ? V(...p).sub(_a.fromArray(this.bag[u].p)) : V(...p); b.position.copy(this.of[k]); if (u) this.b[u].add(b); }
    this.b.kok.updateMatrixWorld(true); this.iskelet = new THREE.Skeleton(this.ad.map((k) => this.b[k]));
    for (const [ust, alt, uc, kutup] of IK) { const A = V(...this.bag[ust].p), B = V(...this.bag[alt].p), C = V(...this.bag[uc].p), n = C.clone().sub(A).cross(V(...kutup)); this.tb[ust] = taban(new THREE.Quaternion(), B.clone().sub(A), n).invert(); this.tb[alt] = taban(new THREE.Quaternion(), C.clone().sub(B), n).invert(); }
  }
  koy(k, q) { this.Q[k].copy(q); const u = this.bag[k].ust; if (u) this.P[k].copy(this.of[k]).applyQuaternion(this.Q[u]).add(this.P[u]); }
  ik(ust, alt, uc, hedef, kutup, hq) {
    const l1 = this.of[alt].length(), l2 = this.of[uc].length(), d = _a.copy(hedef).sub(this.P[ust]), u = kis(d.length(), Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.997); d.normalize(); _n.copy(d).cross(kutup).normalize(); _d.copy(_n).cross(d); const ca = kis((l1 * l1 + u * u - l2 * l2) / (2 * l1 * u), -1, 1), sa = Math.sqrt(1 - ca * ca);
    _b.copy(d).multiplyScalar(ca * l1).addScaledVector(_d, sa * l1); _c.copy(d).multiplyScalar(u).sub(_b); this.Q[ust].copy(taban(_q, _b, _n)).multiply(this.tb[ust]); this.koy(alt, this.Q[alt]); this.Q[alt].copy(taban(_q, _c, _n)).multiply(this.tb[alt]); this.koy(uc, hq);
  }
  // üç parçalı bacak: ayak hedefi h, incik eğimi fi, taban eğimi fp; kutup: diz (-1) ya da dirsek (+1) yönü
  bacak(Y, h, fi, fp, ust, alt, incik, ayak, kutup) { const U = ust + Y, I = incik + Y, A = ayak + Y; this.koy(U, this.Q[this.bag[U].ust]); const hq = acili(_r, fi, 0, 0); _h2.copy(this.of[A]).negate().applyQuaternion(hq).add(h); _k.set(0, 0.05, kutup); this.ik(U, alt + Y, I, _h2, _k, hq); this.koy(A, acili(_r, fp, 0, 0)); }
  yaz(sx, sy) { for (const k of this.ad) { const u = this.bag[k].ust, b = this.b[k]; if (!u) { b.position.copy(this.P[k]).add(this.kay[k]); b.quaternion.copy(this.Q[k]); } else { b.position.copy(this.of[k]).add(this.kay[k]); b.quaternion.copy(_q.copy(this.Q[u]).invert()).multiply(this.Q[k]); } } }
}
const _h2 = V(), GEO = {}, KIS = [0.92, 0.6, 0.36, 0.17];
export function bicimGeometrisi(ad, lod) { const a = ad + lod; if (GEO[a]) return GEO[a]; const B = BICIM[ad], o = new Orucu(lod, KIS[lod]); o.kemikler = Object.fromEntries(B.T.map((t, i) => [t[0], i])); o.esleme = {}; B.or(o); const g = GEO[a] = o.bitir(false); g.boundingSphere = new THREE.Sphere(V(0, 0.95, 0), B.r); return g; }
// Biçimin vuruş kapsülleri (insan tablosuyla aynı alanlar). Baş her biçimde ayrı ve insandakine yakın büyüklükte; diken, kuyruk, boynuz girmez
export const BICIM_KUTU = Object.freeze(Object.fromEntries(BICIMLER.map((ad) => { const B = BICIM[ad], P = Object.fromEntries(B.T.map(([k, , p]) => [k, p])), L = B.kutu.map(([a, bolge, kemik, p, q, r]) => ({ ad: a, bolge, kemik, a: p, b: q, r })); for (const [Y] of YAN) for (const [u, v, r] of B.uzuv) L.push({ ad: u + Y, bolge: /^(kol|onkol)/.test(u) && ad !== 'izsuren' ? 'govde' : 'bacak', kemik: u + Y, a: P[u + Y], b: P[v + Y], r }); return [ad, Object.freeze(L)]; })));

export class BicimModeli {
  constructor(ad, { mal, lod = 1, golge = true, efekt = true }) {
    this.ad = ad; this.B = BICIM[ad]; this.olc = this.B.olc || 1; /* grup ölçeği: hız buna bölünür, ayak kaymaz */ this.kok = new THREE.Group(); this.kok.name = 'bicim-' + ad; this.R = new Iskelet(this.B); this.kok.add(this.R.b.kok); this.mal = mal; this.golge = golge; this.aglar = [null, null, null, null]; this.lod = -1; this.t = Math.random() * 9;
    this.s = { z: 0, dt: 0, hiz: 0, vx: 0, vz: 0, w: 0, faz: 0, S: 0, D: 0.5, mx: 0, mz: -1, H: 0, one: 0, sal: -1, kol: 1, nis: 0, c: 0, vy: 0, yol: 0, ekx: 0, vur: V(), vurV: V() }; if (efekt) { this.efekt = new VucutEfekti('b_' + ad, this.R); this.kok.add(this.efekt.ag); } this.lodSec(lod);
  }
  _ag(mal) { const m = new THREE.SkinnedMesh(bicimGeometrisi(this.ad, Math.max(0, this.lod)), mal); m.bind(this.R.iskelet, new THREE.Matrix4()); m.computeBoundingSphere = () => {}; m.boundingSphere = m.geometry.boundingSphere; this.kok.add(m); return m; }
  lodSec(l) { if (l === this.lod) return; this.lod = l; if (!this.aglar[l]) { const m = this.aglar[l] = this._ag(this.mal); m.castShadow = this.golge; m.receiveShadow = true; } this.aglar.forEach((m, i) => { if (m) m.visible = i === l; }); if (this.hat) this.hat.geometry = this.aglar[l].geometry; }
  hatSec(mal, gorunur) { if (mal && gorunur && !this.hat) this.hat = this._ag(mal); if (this.hat) this.hat.visible = !!gorunur; }
  oynat() { this.s.sal = 0; this.s.kol *= -1; }
  vuruldu(x = 0, z = -1, guc = 1) { this.s.vurV.z -= z * 3 * guc; this.s.vurV.x -= x * 3 * guc; }
  get salliyor() { return this.s.sal >= 0; }
  guncelle(d, dt) {
    dt = Math.min(dt, 0.05); const s = this.s, h = 1 - Math.exp(-dt * 12), h8 = 1 - Math.exp(-dt * 8); s.dt = dt; s.z = this.t += dt; s.vx += ((d.vx || 0) / this.olc - s.vx) * h; s.vz += ((d.vz || 0) / this.olc - s.vz) * h; s.nis += ((d.nisan || 0) - s.nis) * h; s.c += ((d.comel || 0) - s.c) * h; s.vy = d.vy || 0; s.hiz = Math.hypot(s.vx, s.vz); s.w = yum(0.12, 1, s.hiz); s.H += ((d.yerde === false ? 1 : 0) - s.H) * (1 - Math.exp(-dt * 14));
    if (s.hiz > 0.05) { s.mx = s.vx / s.hiz; s.mz = -s.vz / s.hiz; } s.one = kis(s.vz / 5.4, -1, 1); const A = this.B.adim(s.hiz); let sure = A.sure; s.D = A.D; s.S = s.hiz * sure * A.D; if (s.S > A.en) { s.S = A.en; sure = A.en / (s.hiz * A.D); } if (s.hiz > 0.05) s.faz = (s.faz + dt / sure) % 1; s.yol += s.hiz * dt;
    s.ekx += (kis(s.vx * 0.12, -0.6, 0.6) - s.ekx) * h8; for (const e of ['x', 'z']) { s.vurV[e] += (-130 * s.vur[e] - 13 * s.vurV[e]) * dt; s.vur[e] += s.vurV[e] * dt; } if (s.sal >= 0) { s.sal += dt / this.B.pence; if (s.sal >= 1) s.sal = -1; }
    this.B.can(this.R, s); this.R.yaz();
  }
  efektGuncelle(yog, guc) { this.efekt?.guncelle(this.kok, this.t, yog, guc); }
  kutular(cikis) { return dunyaKapsulleri(this.R.b, cikis, BICIM_KUTU[this.ad], this.R.bag); }
  yokEt() { this.R.iskelet.dispose(); this.efekt?.ag.material.dispose(); this.kok.removeFromParent(); }
}
export const DONUSUM_SURE = { kosucu: 0.5, izsuren: 0.5, gulle: 0.4, azman: 0.8 };

// --- birinci şahıs elleri: eller.js elGeo ile aynı arayüz (kolGiydir + eldiven); pence: parmak ucuna eklenen tırnak ---
const E1 = kolYuzey(0.72, 0.8), E2 = kolYuzey(1.18, 1.2), E3 = kolYuzey(1.12, 1.15), E4 = kolYuzey(1.5, 1.5), tuyE = { ...M('#b9672f', 'sac', 0.55), r: (x, y) => karis(renk('#5b2a18'), renk('#c97a3b'), yum(-0.55, -0.25, y)) }, postE = { ...M('#4d5a49', 'sac', 0.75), r: (x, y) => karis(renk('#8f917a'), renk('#45544a'), yum(-0.55, -0.36, y)) }, kayaE = M('#4a4650', 'deri', 0.55), tasE = M('#2b5560', 'metal', 0.36, 0.45);
const killi = (o, kz, mal, n, boy, r) => { for (let i = 0; i < n; i++) { const t = i / n, u = (i * 0.38) % 1, y = -0.5 + 0.27 * t; o.otur(kz, u, y, 0.002, () => o.boru([[0, -0.01, 0, r, r * 0.5], [0, 0.03 * boy, -0.012 * boy, r * 0.8, r * 0.4], [0, 0.075 * boy, -0.016 * boy, 0.0008]], { dil: 4, mal, ag: 'onkol' })); } };
export const BICIM_EL = {
  kosucu: { eldiven: () => ({ mal: M('#3a1e18', 'deri', 0.42), parmakMal: M('#3a1e18', 'deri', 0.42), kalin: 0.78, sivri: 1, pence: { mal: M('#e9d7b2', 'seramik', 0.34), boy: 0.026 } }), kolGiydir(o) { o.loft(E1, { y: kolY(o), dil: 11, off: 0.002, mal: tuyE, ag: kolAg }); killi(o, E1, amberS, 9, 0.8, 0.008); for (const u of [0.12, 0.38]) o.serit(E1, [[u, -0.5], [u + 0.03, -0.4], [u, -0.3]], { en: 0.007, off: 0.005, mal: amber, ag: 'onkol', n: 6 }); } },
  izsuren: { eldiven: () => ({ mal: postE, parmakMal: postE, kalin: 1.22, pence: { mal: boynuz, boy: 0.034 } }), kolGiydir(o) { o.loft(E2, { y: kolY(o), dil: 12, off: (u, y) => 0.003 * Math.sin(y * 90 + u * 19), mal: postE, ag: kolAg }); killi(o, E2, postE, 26, 0.75, 0.014); for (let i = 0; i < 5; i++) o.otur(E2, 0.27, -0.47 + i * 0.05, 0.004, () => kon(o, [0, -0.01, 0], [0, 0.07, -0.05], 0.009, i % 2 ? macunS : boynuz, 'onkol')); } },
  gulle: { eldiven: () => ({ mal: koyu, parmakMal: M('#152a33', 'seramik', 0.45), ust: tasE, kalin: 1.15 }), kolGiydir(o) { o.loft(E3, { y: kolY(o), dil: 12, off: 0.0, mal: M('#5a1c66', 'catlak', 0.4, 0, 1.5), ag: kolAg }); for (let i = 0; i < 4; i++) { const y = -0.53 + i * 0.078; for (const u of [[-0.13, 0.36], [0.39, 0.85]]) o.yama(E3, { u, y: [y, y + 0.066], nu: 7, nv: 3, off: 0.008, kal: (s, t) => 0.014 + 0.014 * Math.sin(s * 3.14) * Math.sin(t * 3.14), mal: tasE, ag: 'onkol', kose: 0.1 }); o.serit(E3, [[-0.04, y + 0.071], [0.25, y + 0.071], [0.54, y + 0.071]], { en: 0.008, off: 0.012, mal: macun, ag: 'onkol', n: 7 }); o.otur(E3, 0.25, y + 0.033, 0.034, () => kon(o, [0, 0, 0], [0, 0, -0.032], 0.015, bakir, 'onkol', { dil: 6 })); } } },
  azman: { eldiven: () => ({ mal: kayaE, parmakMal: kayaE, ust: boynuzK, kalin: 1.5, pence: { mal: boynuz, boy: 0.062 } }), kolGiydir(o, yan) { o.loft(E4, { y: kolY(o), dil: 13, off: (u, y) => 0.004 * Math.sin(u * 25) * yum(-0.5, -0.4, y), mal: kayaE, ag: kolAg }); o.loft(E4, { y: [-0.5, -0.494, -0.452, -0.446], dil: 16, off: (u, y) => (y > -0.496 && y < -0.45 ? 0.018 : 0.006), mal: bakir, ag: 'onkol' }); o.loft(E4, { y: [-0.436, -0.426], dil: 14, off: 0.008, mal: TAKIM_MAL, ag: 'onkol' }); for (let i = 0; i < 3; i++) o.otur(E4, 0.25, -0.41 + i * 0.05, 0.004, () => kon(o, [0, -0.012, 0], [0, 0.035, -0.055], 0.02, boynuzK, 'onkol')); killi(o, E4, petrol, 10, 1, 0.016); o.serit(E4, [[0.02, -0.42], [0.06, -0.36], [0.0, -0.3]], { en: 0.01, off: 0.006, mal: macun, ag: 'onkol', n: 6 }); } },
};
