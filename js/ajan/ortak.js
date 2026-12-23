// Ortak beden parçaları: gövde, kol, bacak, baş yüzeyleri ve ağırlık işlevleri. Karakter dosyaları bunların üstüne giydirir.
import { Yuzey, M, TAKIM_MAL, yum, can, ara } from './govde-orgu.js';
import { yuzX, yuzY } from './doku.js';

// --- eklem ağırlıkları (yerel konumdan) ---
export const govdeAg = (x, y) => {
  if (y > 1.45) { if (y > 1.55) { const w = yum(1.55, 1.6, y); return ['boyun', 1 - w, 'bas', w]; } const w = yum(1.45, 1.53, y); return ['gogus', 1 - w, 'boyun', w]; }
  if (y < 1.11) { const w = yum(0.98, 1.1, y); return ['kok', 1 - w, 'bel', w]; }
  const w = yum(1.11, 1.25, y), k = yum(0.12, 0.2, Math.abs(x)) * yum(1.28, 1.4, y) * 0.55; return ['bel', 1 - w, 'gogus', w * (1 - k), x > 0 ? 'kopruR' : 'kopruL', w * k];
};
export const kolAg = (x, y) => { if (y > -0.12) { const w = yum(0.06, -0.05, y); return ['kopru', 1 - w, 'ustkol', w]; } if (y > -0.42) { const w = yum(-0.235, -0.325, y); return ['ustkol', 1 - w, 'onkol', w]; } const w = yum(-0.525, -0.555, y); return ['onkol', 1 - w, 'el', w]; };
export const bacakAg = (x, y) => { if (y > 0.7) { const w = yum(0.99, 0.85, y); return ['kok', 1 - w, 'uyluk', w]; } if (y > 0.3) { const w = yum(0.56, 0.46, y); return ['uyluk', 1 - w, 'baldir', w]; } const w = yum(0.13, 0.085, y); return ['baldir', 1 - w, 'ayak', w]; };
// Etek / palto ucu: kalçadan sarkar, bacaklara kısmen uyar
export const etekAg = (guc = 0.62, kat = 0) => Object.assign((x, y) => { const w = yum(0.98, 0.79, y) * Math.min(0.95, guc * 1.4), r = yum(-0.07, 0.07, x); return ['kok', 1 - w, 'uylukR', w * r, 'uylukL', w * (1 - r)]; }, { etek: 1 + kat * 0.1 });
// Yırtık uçlu kumaş: alt kenar dişli, uçta ışıyan biye. u: [a,b], ust: üst y, alt: alt y, dis: diş boyu
export function yirtik(o, yz, { u, ust, alt, dis = 0.12, nu = 12, nv = 6, off = 0.008, mal, arkaMal, uc, ag }) {
  const N = o.d(nu, 4), H = o.d(nv, 3), y1 = (i) => alt + (i % 2 ? 0 : dis * (0.6 + 0.4 * Math.sin(i * 2.4))), P = (s, t, i, ek) => { const U = ara(u[0], u[1], s), y = ara(ust, y1(i), t); return yz.nokta(U, y, off + ek + 0.012 * Math.sin(U * 52) * t); };
  o.izgara((s, t, i) => P(s, 1 - t, i, 0), N, H, { mal, arkaMal, ag, cift: true, uvFn: (s, t, p) => [s * 5, p[1] / 0.13] }); if (uc && o.sev < 2) o.izgara((s, t, i) => P(s, 1 - t * 0.035, i, 0.003), N, 1, { mal: uc, ag: Object.assign((x, y) => ag(x, y), { etek: (ag.etek || 1) + 0.1 }), cift: true });
}
// Kumaş dalgası: y0'dan aşağı artan
export const dalga = (y0, y1, g = [0.012, 0, 0.03]) => (x, y) => { const w = yum(y0, y1, y); return [g[0] * w, g[1] * w, g[2] * w, 0]; };

// --- yüzeyler ---
export const govdeYuzey = ({ omuz = 1, gogus = 1, bel = 1, kalca = 1, der = 1, kadin = 0 } = {}, kab) => new Yuzey([
  [0.83, 0.06 * kalca, 0.06, 0.07], [0.87, 0.132 * kalca, 0.092 * der, 0.105 * der], [0.93, 0.165 * kalca, 0.104 * der, 0.124 * der], [1.0, 0.158 * ara(kalca, bel, 0.4), 0.1 * der, 0.11 * der], [1.08, 0.136 * bel, 0.093 * der, 0.092 * der], [1.14, 0.133 * bel, 0.096 * der, 0.09 * der],
  [1.24, 0.156 * gogus, (0.112 + 0.006 * kadin) * der, 0.105 * der], [1.33, 0.176 * gogus, (0.12 + 0.004 * kadin) * der, 0.115 * der], [1.39, 0.176 * omuz, 0.106 * der, 0.112 * der], [1.43, 0.15 * omuz, 0.086, 0.1, 0, 0.006], [1.46, 0.112 * omuz, 0.07, 0.084, 0, 0.011], [1.485, 0.072, 0.061, 0.068, 0, 0.013], [1.53, 0.053, 0.052, 0.054, 0, 0.008], [1.6, 0.05, 0.045, 0.045, 0, 0.008]], kab);
export const GOVDE_Y = [0.84, 0.875, 0.93, 1.0, 1.08, 1.15, 1.24, 1.32, 1.385, 1.43, 1.46, 1.483];
export const kolYuzey = (k = 1, o = 1, kab) => new Yuzey([[-0.57, 0.021, 0.026, 0.028], [-0.53, 0.024 * k, 0.027 * k, 0.029 * k], [-0.48, 0.03 * k, 0.03 * k, 0.032 * k], [-0.4, 0.039 * k, 0.038 * k, 0.04 * k], [-0.33, 0.043 * k, 0.043 * k, 0.041 * k], [-0.28, 0.039 * k, 0.04 * k, 0.041 * k], [-0.2, 0.044 * k, 0.048 * k, 0.046 * k], [-0.1, 0.048 * k, 0.054 * k, 0.052 * k], [-0.03, 0.054 * o, 0.059 * o, 0.059 * o], [0.02, 0.048 * o, 0.053 * o, 0.055 * o], [0.05, 0.022, 0.03, 0.03]], kab);
export const KOL_Y = [-0.55, -0.5, -0.42, -0.34, -0.28, -0.22, -0.13, -0.05, 0.01, 0.045];
export const bacakYuzey = (k = 1, kab) => new Yuzey([[0.05, 0.036, 0.04, 0.044, 0, 0.01], [0.12, 0.039, 0.044, 0.047, 0, 0.012], [0.2, 0.046 * k, 0.05 * k, 0.062 * k, 0, 0.014], [0.32, 0.055 * k, 0.055 * k, 0.076 * k, 0, 0.012], [0.42, 0.052 * k, 0.054 * k, 0.062 * k, 0, 0.005], [0.5, 0.056 * k, 0.062 * k, 0.056 * k, 0, -0.002], [0.57, 0.06 * k, 0.066 * k, 0.062 * k], [0.68, 0.071 * k, 0.078 * k, 0.073 * k], [0.8, 0.082 * k, 0.09 * k, 0.086 * k], [0.89, 0.084 * k, 0.096, 0.1], [0.96, 0.068, 0.088, 0.09]], kab);
export const BACAK_TAM = [0.09, 0.16, 0.26, 0.38, 0.45, 0.5, 0.55, 0.64, 0.75, 0.86, 0.94], BACAK_Y = [0.24, 0.3, 0.38, 0.45, 0.5, 0.55, 0.64, 0.75, 0.86, 0.94];
// Yüz tanımı: her karakter TEK parametre seti verir; hem kafa biçimini (basYuzey) hem yüz boyasını (doku.js yuzCiz) besler.
// Kemik: cene, en, sakak (şakak), der (arka derinlik), kose (köşeli çene), ceneUcu, elma (elmacık), dolgun (yanak), avurt (çökük yanak), kasKemik, cukur (göz çukuru), gozU (göz aralığı),
//   burun (çıkıntı), burunEn, kemer, kalkik, dudakKal. Oran (mm, + yukarı): ceneY, agizY, burunY, gozY, tepe. kulak (boy), kulakSivri. duz: yüzsüz baş, kabuk: maske için pürüzsüz yüzey.
// T: ortak yüz yüksekliği -> bu karakterin yüksekliği, TI: tersi. Saç çizgisi, tutam ve boya ortak yükseklikle verilir.
const DUGUM = [1.54, 1.6005, 1.6235, 1.6755, 1.742, 1.793];
export const basYuzey = (P = {}) => {
  const { cene = 1, en = 1, sakak = 1, der = 1, kose = 0, ceneUcu = 1, elma = 1, dolgun = 0, avurt = 0, kasKemik = 1, cukur = 1, gozU = 0.066, burun = 1, burunEn = 1, kemer = 0, kalkik = 0, dudakKal = 1, ceneY = 0, agizY = 0, burunY = 0, gozY = 0, tepe = 0, duz = 0, kabuk = 0 } = P;
  const E = [ceneY, agizY, burunY, gozY, (gozY + tepe) / 2, tepe].map((v) => v / 1000), H = DUGUM.map((y, i) => y + E[i]), cevir = (A, B) => (y) => { if (y <= A[0]) return y + B[0] - A[0]; for (let i = 1; i < 6; i++) if (y <= A[i]) return B[i - 1] + (B[i] - B[i - 1]) * (y - A[i - 1]) / (A[i] - A[i - 1]); return y + B[5] - A[5]; }, T = cevir(DUGUM, H), TI = cevir(H, DUGUM), us = 2.25 + 0.9 * kose, uc = 0.007 * (ceneUcu - 1), c = cene * (1 + 0.1 * kose);
  const yz = new Yuzey([
    [1.540, 0.016, 0.018, 0.02, 0, -0.045], [1.552, 0.034 * c, 0.036 + uc, 0.03, 0, -0.043, us], [1.570, 0.047 * c, 0.052 + uc, 0.072, 0, -0.033, us], [1.595, 0.057 * c, 0.068, 0.091 * der, 0, -0.02, us], [1.625, 0.0645 * (en + (duz ? 0 : (c - 1) * 0.35)), 0.077, 0.096 * der, 0, -0.012, 2.25 + 0.4 * kose], [1.660, 0.0705 * en, 0.083, 0.092 * der, 0, -0.006], [1.700, 0.074 * en * sakak, 0.086, 0.1 * der, 0, -0.004], [1.735, 0.072 * en * sakak, 0.082, 0.098 * der, 0, -0.004], [1.765, 0.059 * en * sakak, 0.064, 0.081 * der, 0, -0.002], [1.783, 0.039, 0.042, 0.054], [1.793, 0.003, 0.003, 0.004]].map((r) => [T(r[0]), ...r.slice(1)]),
  duz || kabuk ? null : (u, Y) => { const a = Math.abs(u), y = TI(Y); if (a > 0.24) return 0; let h = 0;
    const by = yum(1.69, 1.638, y) * yum(1.617, 1.632, y); h += burun * 0.024 * by * can(u, 0.012 + 0.011 * burunEn * yum(1.66, 1.63, y)) + kemer * 0.005 * can(y - 1.66, 0.009) * can(u, 0.014) + kalkik * 0.005 * can(y - 1.639, 0.006) * can(u, 0.014) + Math.max(0, burunEn - 1) * 0.008 * can(a - 0.034, 0.012) * can(y - 1.63, 0.006);
    h -= 0.0085 * cukur * can(a - gozU, 0.03) * can(y - 1.676, 0.012); h += 0.0045 * kasKemik * can(y - 1.698, 0.007) * yum(0.15, 0.08, a);
    h += 0.0045 * elma * can(a - 0.115, 0.035) * can(y - 1.652, 0.013) + 0.006 * dolgun * can(a - 0.1, 0.045) * can(y - 1.625, 0.02) - (0.004 + 0.006 * avurt) * can(a - 0.12, 0.04) * can(y - 1.612, 0.016); h += 0.0055 * dudakKal * can(u, 0.036) * can(y - 1.6015, 0.0075) - 0.003 * can(u, 0.05) * can(y - 1.587, 0.005); h += 0.006 * ceneUcu * can(u, 0.036) * can(y - 1.567, 0.009); return h; });
  yz.T = T; yz.TI = TI; yz.P = P; return yz;
};
const BD = [0, 0.018, 0.04, 0.067, 0.1, 0.145, 0.2, 0.27, 0.36, 0.45], BAS_D = [...BD.slice().reverse().map((v) => -v), ...BD.slice(1)].map((v) => v); BAS_D[0] = -0.5; BAS_D[BAS_D.length - 1] = 0.5;
const BAS_Y = [1.541, 1.553, 1.567, 1.587, 1.6, 1.609, 1.62, 1.631, 1.641, 1.66, 1.677, 1.688, 1.699, 1.722, 1.75, 1.775, 1.792];
// Baş: yüz boyası dokudan (kat = 7 + karakter sırası)
export function basKoy(o, yz, yuzKat, tenMal, { kulak = 1 } = {}) {
  const T = yz.T; o.loft(yz, { y: BAS_Y.map(T), dil: BAS_D, mal: M('#ffffff', yuzKat, 0.62), ag: 'bas', uv: (s, t, p) => { const q = yz.par(p[1]), su = Math.atan2(p[0] / q[1], (q[5] - p[2]) / q[2]) / 6.28318; return [yuzX(su), Math.max(0.004, Math.min(0.996, yuzY(yz.TI(p[1]))))]; } });
  const kb = yz.P.kulak ?? 1, ks = yz.P.kulakSivri || 0; if (kulak && o.sev < 2) for (const s of [-1, 1]) o.yer({ p: [s * yz.par(T(1.668))[1] * 1.02, T(1.668), 0.004], s: [s, kb, kb], r: [0, 0, 0] }, () => o.boru([[0, -0.028, -0.004, 0.004, 0.003], [0.004, -0.02, 0, 0.0095, 0.006], [0.009, 0, 0.004, 0.0125, 0.007], [0.0105, 0.018, 0.004, 0.0145, 0.007], ks ? [0.018, 0.034, 0.012, 0.008, 0.004] : [0.006, 0.029, 0.002, 0.007, 0.004], ...(ks ? [[0.03, 0.034 + ks, 0.03, 0.001, 0.001]] : [])], { dil: 6, mal: tenMal, ag: 'bas', ref: [1, 0, 0.4], kapak: [1, 1] }));
}
export const boyunKoy = (o, yz, mal, y0 = 1.44) => o.loft(yz, { y: [y0, 1.485, 1.53, 1.59], dil: 10, mal, ag: govdeAg });
// Saç kabuğu: cizgi(|u|)-> saç çizgisi yüksekliği, kal(u,t) -> kabarma
export function sacKep(o, yz, cizgi, kal, mal, { nu = 16, nv = 6 } = {}) {
  o.izgara((s, t, i, j) => { const u = s - 0.5, y0 = cizgi(u), tt = j ? (j - 1) / (o.d(nv, 3) - 1) : 0, y = ara(y0, 1.7925, 1 - (1 - tt) ** 1.9); return yz.nokta(u, yz.T(y), j ? kal(u, tt) : -0.002); }, o.d(nu, 7), o.d(nv, 3), { mal, ag: 'bas', uv: [3, 1] });
}
// Saç tutamı: baş yüzeyi boyunca kıvrılan hacimli parça. git: [du, dy], kalk: uçta yükselme, savur: [x,y,z] uçta ek kayma
export function tutam(o, yz, { u, y, git, off = 0.012, kalk = 0.01, savur = [0, 0, 0], en = 0.016, kal = 0.007, n = 4, mal, ag = 'bas', enCok = 1, altY = 1.6 }) {
  const N = [], m = n; for (let i = 0; i <= m; i++) { const t = i / m, Y = y + git[1] * t, p = yz.nokta(u + git[0] * t, yz.T(Math.max(altY, Y)), off + kalk * t * t), k = t * t, g = t < 0.15 ? 0.75 : (1 - t) ** 0.55 + 0.02; N.push([p[0] + savur[0] * k, p[1] + Math.min(0, Y - altY) + savur[1] * k, p[2] + savur[2] * k, en * g, kal * g]); }
  const c = yz.dik(u + git[0] * 0.5, yz.T(Math.max(altY, y + git[1] * 0.5))); o.boru(N, { dil: 5, mal, ag, ref: c, uv: [1, 1], enCok });
}
// Sakal: yanak çizgisinden çeneye inen kabuk. ust(|u|) üst kenar; uzun > 0: çeneden aşağı uzar (metre), uc: uçtaki daralma, ileri: uçta öne kayma
const SAKAL_UST = (a) => 1.587 + 0.02 * yum(0.04, 0.075, a) + 0.018 * yum(0.1, 0.16, a) + 0.045 * yum(0.17, 0.22, a);
export function sakalKoy(o, yz, mal, { ust = SAKAL_UST, kal = 0.008, uzun = 0, uc = 0.2, ileri = 0, enU = 0.225, nu = 16, nv = 5, lif = 0.0015 } = {}) {
  const k = uzun ? 0.5 : 1; o.izgara((s, w) => { const t = 1 - w, u = (s - 0.5) * 2 * enU, a = Math.abs(u), q = Math.min(1, t / k), y = ara(ust(a), ara(1.55, 1.578, yum(0.07, 0.2, a)), q), p = yz.nokta(u, yz.T(y), t ? kal * (0.45 + 0.55 * q) * yum(enU * 1.03, enU * 0.75, a) + lif * Math.sin(u * 170) : -0.002);
    if (t > k) { const r = (t - k) / (1 - k), g = 1 - 0.75 * a / enU; p[0] *= ara(1, uc, r ** 0.8); p[1] -= uzun * r * g; p[2] = ara(p[2], -0.062 - ileri, r * 0.8); } return p; }, o.d(nu, 6), o.d(nv, uzun ? 3 : 2), { mal, ag: 'bas', uv: [3, 1.5], cift: !!uzun });
}
// Bıyık: burun altından iki yana. boy: u uzunluğu, sark: uçta düşme (eksi: yukarı kıvrık)
export function biyikKoy(o, yz, mal, { boy = 0.075, sark = 0.02, en = 0.008, kal = 0.006, enCok = 2 } = {}) {
  for (const s of [-1, 1]) { const N = []; for (let i = 0; i <= 5; i++) { const t = i / 5; N.push([...yz.nokta(s * (0.002 + boy * t), yz.T(1.6125 - sark * t * t), 0.004 + 0.004 * t), en * (0.75 + 0.6 * Math.sin(t * 3)) * (t > 0.95 ? 0.15 : 1), kal * (1 - 0.6 * t)]); } o.boru(N, { dil: 5, mal, ag: 'bas', ref: yz.dik(s * boy * 0.5, yz.T(1.61)), uv: [1, 1], enCok }); }
}
// Kıvırcık topuz: p merkez, r yarıçap
export const topuz = (o, p, r, mal, { ag = 'bas', bas = 0.94, dil = 10, enCok = 3 } = {}) => o.yer({ p }, () => o.boru([-1, -0.8, -0.35, 0.2, 0.7, 0.93, 1].map((h, i) => [0, h * r * bas, 0, Math.sqrt(Math.max(0.0004, 1 - h * h)) * r * (i % 2 ? 1.05 : 0.97)]), { dil, mal, ag, uv: [3, 2], enCok }));
// Başlık: yz çevresinde, önü yüz için açık örtü. acik(y): açıklığın yarı açısı
export function baslikKoy(o, yz, { y, acik, mal, arkaMal, kenar, ag = 'bas', nu = 16, nv = 8, off = 0 }) {
  const N = o.d(nu, 6), H = o.d(nv, 4), P = (s, t, ek = 0) => { const Y = ara(y[0], y[1], t), a = acik(Y), u = ara(a, 1 - a, s); return yz.nokta(u, Y, (typeof off === 'function' ? off(u, Y) : off) + ek); };
  o.izgara((s, t) => P(s, t), N, H, { mal, arkaMal, ag, cift: true, uv: [5, 3] }); if (kenar && o.sev < 2) for (const s of [0, 1]) o.izgara((q, t) => P(s ? 1 - 0.022 * q : 0.022 * (1 - q), t, 0.003), 1, H, { mal: kenar, ag, uv: [0.3, 3] });
}
// Üçüncü şahıs eli: avuç + kıvrık parmaklar (parmak eklemi 'parmak')
export function elKoy(o, mal, { parmakMal = mal, sivri = 0, kalin = 1, ust } = {}) {
  const k = kalin, yz = new Yuzey([[-0.64, 0.012 * k, 0.041 * k, 0.038 * k, 0, 0, 3], [-0.61, 0.0155 * k, 0.043 * k, 0.039 * k, 0, 0, 2.8], [-0.57, 0.017 * k, 0.034 * k, 0.032 * k, 0, 0, 2.5], [-0.535, 0.0205 * k, 0.026 * k, 0.027 * k]]); o.loft(yz, { y: [-0.64, -0.615, -0.575, -0.535], dil: 8, mal, ag: (x, y) => { const w = yum(-0.525, -0.55, y); return ['onkol', 1 - w, 'el', w]; }, kapak: [1, 0] });
  if (o.sev >= 2) { o.boru([[0, -0.63, 0, 0.038, 0.013], [-0.022, -0.672, 0, 0.036, 0.012], [-0.05, -0.655, 0, 0.026, 0.009]], { dil: 5, mal: parmakMal, ag: 'parmak', ref: [1, 0, 0], kapak: [0, 1] }); return yz; }
  const L = [0.92, 1, 0.94, 0.78]; for (let i = 0; i < 4; i++) { const z = -0.0305 + i * 0.0205, l = L[i], r = 0.0112 * k; o.boru([[0.002, -0.628, z, r, r], [-0.007, -0.628 - 0.036 * l, z, r * 0.98], [-0.022, -0.628 - 0.062 * l, z, r * 0.92], [-0.042 - 0.004 * sivri, -0.628 - 0.07 * l - sivri * 0.02, z, r * (sivri ? 0.15 : 0.72)]], { dil: 5, mal: parmakMal, ag: 'parmak', ref: [0, 0, 1], kapak: [0, 1] }); }
  o.boru([[-0.002, -0.562, -0.024, 0.0125], [-0.012, -0.592, -0.046, 0.0118], [-0.028, -0.618, -0.052, 0.0095], [-0.042, -0.632, -0.044, sivri ? 0.002 : 0.007]], { dil: 5, mal: parmakMal, ag: 'el', kapak: [0, 1] }); if (ust) o.yama(yz, { u: [0.13, 0.37], y: [-0.632, -0.56], nu: 2, nv: 2, off: 0.002, kal: 0.006, mal: ust, ag: 'el', enCok: 1 }); return yz;
}
// Bot: taban, gövde, ayak ucu; konç bacak yüzeyinde
export function botKoy(o, { mal, taban, uc, en = 1, topuk = 0, sivri = 0, tabanY = 0.024 }) {
  o.yer({ p: [0, 0.05 + topuk * 0.4, 0], r: [-Math.PI / 2, 0, 0] }, () => { const yz = new Yuzey([[-0.078, 0.024 * en, 0.03, 0.028], [-0.055, 0.037 * en, 0.032, 0.06], [-0.01, 0.041 * en, 0.034, 0.072], [0.045, 0.043 * en, 0.034, 0.05], [0.1, 0.047 * en, 0.034, 0.026], [0.15, 0.043 * en * (1 - sivri * 0.3), 0.033, 0.014], [0.182 + sivri * 0.02, 0.022 * en * (1 - sivri * 0.6), 0.03, 0.002]].map((r) => [...r, 0, 0, 2.7])); o.loft(yz, { y: [-0.078, -0.055, -0.005, 0.045, 0.1, 0.15, 0.182 + sivri * 0.02], dil: 10, mal, ag: 'ayak', kapak: [1, 1] }); if (uc) o.yama(yz, { u: [0.28, 0.72], y: [0.095, 0.178], nu: 4, nv: 2, off: 0.001, kal: 0.007, mal: uc, ag: 'ayak', enCok: 1 }); });
  const a = tabanY, tz = new Yuzey([[0, 0.043 * en, 0.178 + sivri * 0.02, 0.078, 0, 0, 2.5], [a, 0.05 * en, 0.192 + sivri * 0.02, 0.086, 0, 0, 2.5]]); o.loft(tz, { y: [0, a], dil: 12, mal: taban, ag: 'ayak', kapak: [1, 1] }); return tz;
}
export const giysi = (o, yz, mal, { dil = 18, off = 0.004, y = GOVDE_Y } = {}) => o.loft(yz, { y, dil, off: o.sev >= 2 ? (typeof off === 'function' ? (u, v) => off(u, v) - 0.02 : off - 0.02) : off, mal, ag: govdeAg, kapak: [1, 0] });
// Omuz takım işareti: iki kolda ok biçimli şerit (dost / düşman rengi)
export const isaretKoy = (o, kz, off = 0.014, y = -0.13) => { o.serit(kz, [[0.06, y + 0.02], [0.25, y - 0.012], [0.44, y + 0.02]], { en: 0.017, off, mal: TAKIM_MAL, ag: kolAg, n: 6, enCok: 2 }); };
// Birinci şahısta yalnız dirsek altı sık örülür
export const kolY = (o) => (o.birinci ? [-0.55, -0.525, -0.49, -0.45, -0.41, -0.37, -0.33, -0.29, -0.25, -0.2, -0.14] : KOL_Y);
