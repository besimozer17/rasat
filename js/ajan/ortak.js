// Ortak beden parçaları: gövde, kol, bacak, baş yüzeyleri ve ağırlık işlevleri. Karakter dosyaları bunların üstüne giydirir.
import { Yuzey, M, TAKIM_MAL, yum, can, ara, isaretli } from './govde-orgu.js';
import { yuzX, yuzY, dudakEn } from './doku.js';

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
  const N = o.d(nu, 4), H = o.d(nv, 3), hz = (i) => { const v = Math.sin(i * 12.99 + u[0] * 78.2) * 43758.5; return v - Math.floor(v); }, y1 = (i) => alt + dis * (i % 2 ? 0.3 * hz(i) : 0.25 + 0.6 * hz(i)), P = (s, t, i, ek) => { const U = ara(u[0], u[1], s), y = ara(ust, y1(i), t); return yz.nokta(U, y, off + ek + 0.012 * Math.sin(U * 52) * t); };
  o.izgara((s, t, i) => P(s, 1 - t, i, 0), N, H, { mal, arkaMal, ag, cift: true, uvFn: (s, t, p) => [s * 5, p[1] / 0.13] }); if (uc && o.sev < 2) o.izgara((s, t, i) => P(s, 1 - t * (0.012 + 0.03 * hz(i + 40)), i, 0.003), N, 1, { mal: uc, ag, cift: true });
}
// Kumaş dalgası: y0'dan aşağı artan
export const dalga = (y0, y1, g = [0.012, 0, 0.03]) => (x, y) => { const w = yum(y0, y1, y); return [g[0] * w, g[1] * w, g[2] * w, 0]; };

// --- yüzeyler ---
// Gövde kabartması: göğüs kasları, karın çizgisi, kanat (sırt) kası, kürek kemikleri, omurga oluğu, kalça. Üstüne giyilen her şey bu biçimi izler.
const govdeKas = (kas, kadin) => (u, y) => { const a = Math.abs(u), k = kas * (1 - 0.45 * kadin); let h = 0;
  if (a < 0.3) h += (0.011 * k * can(a - 0.1, 0.055) * can(y - 1.335, 0.042) + 0.015 * kadin * can(a - 0.1, 0.042) * can(y - 1.3, 0.034)) - 0.006 * can(a, 0.018) * yum(1.2, 1.28, y) * yum(1.44, 1.4, y) - 0.005 * k * can(a - 0.1, 0.07) * can(y - 1.25, 0.014) - 0.003 * k * can(a, 0.012) * yum(1.24, 1.18, y) * yum(1.0, 1.06, y);
  h += 0.009 * k * can(a - 0.27, 0.05) * can(y - 1.29, 0.06); if (a > 0.25) h += 0.009 * k * can(a - 0.4, 0.05) * can(y - 1.365, 0.045) - 0.008 * can(a - 0.5, 0.022) * yum(1.0, 1.08, y) * yum(1.45, 1.38, y) + 0.013 * can(a - 0.42, 0.05) * can(y - 0.915, 0.04); return h; };
export const govdeYuzey = ({ omuz = 1, gogus = 1, bel = 1, kalca = 1, der = 1, kadin = 0, kas = 1, boyun = 1 } = {}, kab) => { const kk = govdeKas(kas, kadin); return new Yuzey([
  [0.83, 0.06 * kalca, 0.06, 0.07], [0.87, 0.136 * kalca, 0.092 * der, 0.103 * der], [0.93, 0.17 * kalca, 0.105 * der, 0.118 * der], [1.0, 0.158 * ara(kalca, bel, 0.4), 0.1 * der, 0.106 * der], [1.08, 0.133 * bel, 0.093 * der, 0.088 * der], [1.14, 0.134 * bel, 0.097 * der, 0.088 * der],
  [1.24, 0.162 * gogus, 0.114 * der, 0.108 * der], [1.33, 0.185 * gogus, 0.122 * der, 0.12 * der], [1.39, 0.19 * omuz, 0.108 * der, 0.118 * der], [1.43, 0.178 * omuz, 0.088, 0.106, 0, 0.006], [1.46, 0.146 * omuz, 0.072, 0.09, 0, 0.011], [1.49, 0.088 * boyun, 0.063, 0.074, 0, 0.013], [1.53, 0.064 * boyun, 0.056 * boyun, 0.061 * boyun, 0, 0.008], [1.6, 0.06 * boyun, 0.05, 0.052, 0, 0.008]], kab ? (u, y) => kk(u, y) + kab(u, y) : kk); };
export const GOVDE_Y = [0.84, 0.875, 0.93, 1.0, 1.08, 1.15, 1.24, 1.32, 1.385, 1.43, 1.46, 1.483];
export const kolYuzey = (k = 1, o = 1, kab) => new Yuzey([[-0.57, 0.022, 0.027, 0.029], [-0.53, 0.0235 * k, 0.028 * k, 0.03 * k], [-0.47, 0.032 * k, 0.034 * k, 0.035 * k], [-0.39, 0.043 * k, 0.043 * k, 0.044 * k, 0.003], [-0.33, 0.044 * k, 0.044 * k, 0.042 * k, 0.003], [-0.285, 0.038 * k, 0.039 * k, 0.043 * k], [-0.22, 0.043 * k, 0.05 * k, 0.045 * k, 0, -0.001], [-0.15, 0.049 * k, 0.057 * k, 0.054 * k, 0.001, -0.002], [-0.09, 0.053 * k, 0.057 * k, 0.058 * k, 0.004], [-0.04, 0.060 * o, 0.061 * o, 0.063 * o, 0.005], [0.012, 0.049 * o, 0.053 * o, 0.056 * o, 0.0], [0.05, 0.022, 0.03, 0.03, -0.006]], kab);
export const KOL_Y = [-0.55, -0.5, -0.42, -0.34, -0.28, -0.22, -0.13, -0.05, 0.01, 0.045];
export const bacakYuzey = (k = 1, kab) => { const diz = (u, y) => 0.007 * can(u, 0.075) * can(y - 0.505, 0.026) - 0.004 * can(Math.abs(u) - 0.5, 0.06) * can(y - 0.5, 0.03); return new Yuzey([[0.05, 0.036, 0.04, 0.044, 0, 0.01], [0.12, 0.033, 0.037, 0.041, 0, 0.009], [0.2, 0.04 * k, 0.043 * k, 0.055 * k, 0, 0.008], [0.33, 0.053 * k, 0.053 * k, 0.073 * k, 0.001, 0.005], [0.42, 0.053 * k, 0.056 * k, 0.064 * k, 0, 0.001], [0.5, 0.054 * k, 0.063 * k, 0.054 * k, 0, -0.003], [0.57, 0.062 * k, 0.071 * k, 0.062 * k, 0.001, -0.002], [0.68, 0.077 * k, 0.087 * k, 0.079 * k, 0.003], [0.8, 0.088 * k, 0.099 * k, 0.094 * k, 0.005], [0.89, 0.089 * k, 0.103, 0.107, 0.004], [0.96, 0.07, 0.09, 0.093]], kab ? (u, y) => diz(u, y) + kab(u, y) : diz); };
export const BACAK_TAM = [0.09, 0.16, 0.26, 0.38, 0.45, 0.5, 0.55, 0.64, 0.75, 0.86, 0.94], BACAK_Y = [0.24, 0.3, 0.38, 0.45, 0.5, 0.55, 0.64, 0.75, 0.86, 0.94];
// Yüz tanımı: her karakter TEK parametre seti verir; hem kafa biçimini (basYuzey) hem yüz boyasını (doku.js yuzCiz) besler.
// Kemik: cene, en, sakak (şakak), der (arka derinlik), kose (köşeli çene), ceneUcu, elma (elmacık), dolgun (yanak), avurt (çökük yanak), kasKemik, cukur (göz çukuru), gozU (göz aralığı),
//   burun (çıkıntı), burunEn, kemer, kalkik, dudakKal. Oran (mm, + yukarı): ceneY, agizY, burunY, gozY, tepe. kulak (boy), kulakSivri. duz: yüzsüz baş, kabuk: maske için pürüzsüz yüzey.
// T: ortak yüz yüksekliği -> bu karakterin yüksekliği, TI: tersi. Saç çizgisi, tutam ve boya ortak yükseklikle verilir.
const DUGUM = [1.54, 1.6005, 1.6235, 1.6755, 1.742, 1.793];
export const basYuzey = (P = {}) => {
  const { cene = 1, en = 1, sakak = 1, der = 1, kose = 0, ceneUcu = 1, elma = 1, dolgun = 0, avurt = 0, kasKemik = 1, cukur = 1, gozU = 0.066, burun = 1, burunEn = 1, kemer = 0, kalkik = 0, dudakKal = 1, ceneY = 0, agizY = 0, burunY = 0, gozY = 0, tepe = 0, duz = 0, kabuk = 0 } = P;
  const E = [ceneY + 15, agizY + 6.5, burunY + 4.5, gozY, (gozY + tepe) / 2, tepe] /* temel yüz üçte birleri insan ölçüsünde: saç çizgisi, kaş, burun altı, çene */.map((v) => v / 1000), H = DUGUM.map((y, i) => y + E[i]), cevir = (A, B) => (y) => { if (y <= A[0]) return y + B[0] - A[0]; for (let i = 1; i < 6; i++) if (y <= A[i]) return B[i - 1] + (B[i] - B[i - 1]) * (y - A[i - 1]) / (A[i] - A[i - 1]); return y + B[5] - A[5]; }, T = cevir(DUGUM, H), TI = cevir(H, DUGUM), us = 2.25 + 0.9 * kose, uc = 0.007 * (ceneUcu - 1), c = cene * (1 + 0.1 * kose);
  const yz = new Yuzey([
    [1.540, 0.016, 0.018, 0.02, 0, -0.045], [1.552, 0.034 * c, 0.036 + uc, 0.03, 0, -0.043, us], [1.570, 0.047 * c, 0.052 + uc, 0.072, 0, -0.033, us], [1.595, 0.057 * c, 0.068, 0.091 * der, 0, -0.02, us], [1.625, 0.0645 * (en + (duz ? 0 : (c - 1) * 0.35)), 0.077, 0.096 * der, 0, -0.012, 2.25 + 0.4 * kose], [1.660, 0.0705 * en, 0.083, 0.092 * der, 0, -0.006], [1.700, 0.074 * en * sakak, 0.086, 0.1 * der, 0, -0.004], [1.735, 0.072 * en * sakak, 0.082, 0.098 * der, 0, -0.004], [1.765, 0.059 * en * sakak, 0.064, 0.081 * der, 0, -0.002], [1.783, 0.039, 0.042, 0.054], [1.793, 0.003, 0.003, 0.004]].map((r) => [T(r[0]), ...r.slice(1)]),
  duz || kabuk ? null : (u, Y) => {
    // Yüz düzlemleri (metre; x yanal, y ortak yükseklik). Her satır tek anatomik bölge.
    const a = Math.abs(u), y = TI(Y); if (a > 0.27) return 0; const sg = u < 0 ? -1 : 1, x = 0.072 * Math.sin(Math.min(0.25, a) * 6.28318), xn = Math.abs(sg * x - 0.0007), q = (v, k = 0.6) => Math.max(0, v) ** k; let h = 0;
    { // burun: kök, sırt, yuvarlak uç, kanat, delik. yay: uçtan alta elips dönüş (düz raf olmaz)
      const yay = (m, r) => (y < m ? Math.sqrt(Math.max(0, 1 - ((m - y) / r) ** 2)) : 1);
      const t = Math.max(0, Math.min(1, (1.688 - y) / 0.053)), pr = (0.0022 + 0.0178 * t ** 1.12 + 0.003 * kemer * can(y - 1.663, 0.0075) + 0.0028 * kalkik * can(y - 1.6405, 0.005) + 0.0016 * can(y - 1.6365, 0.0055)) * yum(1.700, 1.686, y) * yay(1.6358 - 0.0026 * can(xn, 0.0055), 0.0135), w = (0.0052 + 0.0022 * t) * ara(1, burunEn, t), r = xn / w; h += q(burun, 0.8) * pr * (0.62 * Math.exp(-r * r * 0.62) + 0.38 * Math.exp(-r * r / 4.2)) ;
      const wk = 0.0118 * burunEn ** 0.8; h += 0.0064 * can(xn - wk, 0.0044) * can(y - 1.6312, 0.0058) * yay(1.6326, 0.0078) - 0.0016 * can(xn - wk - 0.0062, 0.003) * can(y - 1.6325, 0.007) - 0.0014 * can(xn - wk * 0.86, 0.0022) * can(y - 1.6385, 0.003) - 0.0034 * can(xn - 0.0062 * burunEn, 0.0024) * can(y - 1.6252, 0.0022); } // kanat, üst oluk, delik
    { // göz çukuru, kaş kemiği, göz altı
      const ex = 0.072 * Math.sin(gozU * 6.28318); h -= 0.0118 * q(cukur) * can(x - ex, 0.016) * can(y - 1.6785, y < 1.6785 ? 0.0078 : 0.0112) + 0.0042 * can(x - ex + 0.0145, 0.005) * can(y - 1.679, 0.007);
      h += 0.0052 * q(kasKemik, 0.5) * can(y - 1.6995 + 0.1 * Math.max(0, x - 0.03), 0.0062) * yum(0.054, 0.042, x) * (0.6 + 0.4 * yum(0.003, 0.014, x)); }
    h += 0.0054 * q(elma) * Math.exp(-((x - 0.047) ** 2) / 0.00026 - ((y - 1.6545 - (x - 0.047) * 0.4) ** 2) / 0.00015); // elmacık
    h += 0.0024 * can(x - 0.029, 0.011) * can(y - 1.645, 0.012) + 0.0045 * dolgun * can(x - 0.042, 0.014) * can(y - 1.624, 0.016) - (0.0016 + 0.0032 * avurt) * can(x - 0.051, 0.011) * can(y - 1.617, 0.014); // yanak
    h -= 0.0036 * can(a - 0.19, 0.035) * can(y - 1.713, 0.016); h += 0.0016 * can(x - 0.024, 0.014) * can(y - 1.727, 0.012); // şakak, alın
    h += 0.0032 * (1 - 0.55 * (P.yumusak || 0)) * can(x, 0.026) * can(y - 1.603, 0.015); // diş kemeri (yumusak: genç, dolgun yüz; kıvrımlar silikleşir)
    { const t = (1.630 - y) / 0.032, d = x - 0.0185 - 0.0115 * t, e = yum(-0.1, 0.15, t) * yum(1.25, 0.8, t) * (1 + 0.5 * (P.cizgi || 0)) * (1 - 0.75 * (P.yumusak || 0)); h += e * (-0.0008 * can(d, 0.0034) + 0.0011 * can(d - 0.008, 0.0065)); } // burun-ağız kıvrımı
    { // dudak, burun altı oluğu, dudak altı
      const W = dudakEn(P), l = x / W, k = q(1 - l * l, 0.6), b = yum(1.6085, 1.612, y) * yum(1.6225, 1.618, y), kd = q(dudakKal); const l2 = Math.min(1, l * l), ua = 1.6054 - 0.0032 * l2 - 0.0009 * can(x, 0.0022) + 0.0006 * can(x - 0.0052, 0.003); h += 0.0042 * kd * k * can(y - ua, 0.0030 - 0.0009 * l2) * (1 - 0.25 * can(x, 0.0025)) + 0.0054 * kd * q(1 - (l * 1.12) ** 2, 0.75) * can(y - 1.5945 - 0.0028 * l2, 0.0037) * (1 - 0.1 * can(x, 0.003)) - 0.0034 * q(1 - l2 * 0.8, 0.5) * (l < 1.05 ? 1 : 0) * can(y - 1.6003 + 0.0008 * can(x, 0.004), 0.0012) - 0.0014 * can(x - W - 0.001, 0.0042) * can(y - 1.6, 0.0045) - 0.0010 * b * can(x, 0.0024) + 0.0008 * b * can(x - 0.0048, 0.002) - 0.0034 * can(x, 0.018) * can(y - 1.5832, 0.0044); }
    h += 0.0055 * q(ceneUcu, 0.8) * can(x, 0.0145) * can(y - 1.567, 0.0085) + 0.0022 * kose * can(x - 0.052, 0.012) * can(y - 1.583, 0.009); // çene
    return h * yum(0.27, 0.215, a) * (1 + 0.045 * sg); }); // sağ-sol küçük fark
  yz.T = T; yz.TI = TI; yz.P = P; return yz;
};
// Baş örgüsü satır ve sütunları: göz, burun ve ağızda sık, tepede seyrek. [yakın, oyun, orta, uzak]
const cift = (L) => [...L.slice(1).reverse().map((v) => -v), ...L];
const BAS_U = [[0, 0.005, 0.0095, 0.0138, 0.018, 0.0225, 0.0275, 0.0335, 0.04, 0.049, 0.058, 0.067, 0.077, 0.088, 0.1, 0.113, 0.128, 0.146, 0.168, 0.195, 0.23, 0.275, 0.33, 0.41, 0.5], [0, 0.016, 0.032, 0.055, 0.085, 0.12, 0.17, 0.25, 0.36, 0.5], [0, 0.03, 0.075, 0.145, 0.27, 0.5], [0, 0.07, 0.22, 0.5]].map(cift);
const BAS_Y = [[1.541, 1.548, 1.556, 1.5635, 1.571, 1.5785, 1.584, 1.589, 1.593, 1.5965, 1.5988, 1.6003, 1.6018, 1.6045, 1.608, 1.6125, 1.617, 1.6205, 1.6225, 1.6242, 1.6258, 1.6276, 1.6296, 1.632, 1.6346, 1.6374, 1.641, 1.646, 1.652, 1.658, 1.664, 1.669, 1.674, 1.679, 1.684, 1.689, 1.694, 1.699, 1.705, 1.713, 1.724, 1.738, 1.752, 1.768, 1.781, 1.7925], [1.541, 1.556, 1.571, 1.584, 1.5945, 1.6003, 1.6055, 1.6155, 1.6235, 1.632, 1.643, 1.657, 1.676, 1.689, 1.699, 1.722, 1.75, 1.775, 1.7925], [1.541, 1.567, 1.6, 1.622, 1.633, 1.657, 1.677, 1.699, 1.75, 1.792], [1.541, 1.58, 1.622, 1.633, 1.677, 1.735, 1.792]];
const yansit = (u) => (Math.abs(u) > 0.245 ? Math.sign(u) * (0.2 + Math.abs((Math.abs(u) - 0.245) % 0.09 - 0.045)) : u); // boya yüzün yanında biter; arkada yalnız yanak kenarı gidip gelir (enseye ağız, burun yansımaz)
const YAG = (x, y) => (Math.abs(x) < 0.026 && y > 1.588 && y < 1.612 ? 0.46 : 0.62 - 0.15 * can(x, 0.02) * yum(1.62, 1.635, y)); // yüz pürüzü: alın ve burun yağlı, yanak mat
// Baş: yüz boyası dokudan (kat = 7 + karakter sırası)
export function basKoy(o, yz, yuzKat, tenMal, { kulak = 1 } = {}) {
  const T = yz.T, U = BAS_U[o.sev], H = BAS_Y[o.sev], mal = { ...M('#ffffff', yuzKat, 0.6), p: YAG };
  o.izgara((s, t, i, j) => yz.nokta(U[i], T(H[j])), U.length - 1, H.length - 1, { mal, ag: 'bas', uvFn: (s, t) => [yuzX(yansit(U[Math.round(s * (U.length - 1))])), Math.max(0.004, Math.min(0.996, yuzY(H[Math.round(t * (H.length - 1))])))] });
  if (o.sev < 3) gozKoy(o, yz, yuzKat);
  const kb = (yz.P.kulak ?? 1) * 0.93, ks = yz.P.kulakSivri || 0; if (!kulak || o.sev > 1) return; const kizil = { ...tenMal, r: tenMal.r.map((v, i) => v * [1, 0.8, 0.76][i]) };
  for (const s of [-1, 1]) o.yer({ p: [s * yz.par(T(1.662))[1] * 0.985, T(1.662), 0.012], s: [s, kb, kb], r: [0, 0, 0] }, () => {
    if (o.sev) return o.boru([[0, -0.028, -0.004, 0.004, 0.003], [0.004, -0.02, 0, 0.0095, 0.006], [0.009, 0, 0.004, 0.0125, 0.007], [0.0105, 0.018, 0.004, 0.0145, 0.007], ks ? [0.018, 0.034, 0.012, 0.008, 0.004] : [0.006, 0.029, 0.002, 0.007, 0.004], ...(ks ? [[0.03, 0.034 + ks, 0.03, 0.001, 0.001]] : [])], { dil: 6, mal: kizil, ag: 'bas', ref: [1, 0, 0.4], kapak: [1, 1] });
    // kulak kepçesi: [halka oranı, dışa]: çukur, iç kıvrım, oluk, dış kıvrım, arka
    const R = [[0.02, -0.0035], [0.3, -0.0045], [0.46, 0.0012], [0.58, 0.0028], [0.72, 0.0004], [0.86, 0.0036], [0.95, 0.0058], [1, 0.0036], [0.95, -0.001], [0.5, -0.0105]], n = 28;
    o.izgara((q, t, i, j) => { const A = -q * 6.28318, c = Math.cos(A), si = Math.sin(A), [r, d] = R[j], ry = si > 0 ? 0.031 : 0.03, rz = 0.0175 * (0.72 + 0.28 * yum(-0.9, 0.2, si)), z = c * rz * r + 0.0015 * si, Y = si * ry * r + (ks ? ks * yum(0.55, 1, si) * r * 0.9 : 0), dis = d * (c < -0.5 && j > 3 && j < 8 ? 0.4 : j > 1 && j < 5 ? ara(0.1, 1.15, yum(-0.35, 0.5, c)) : 1) + (j > 1 && j < 6 ? 0.0042 * can(c + 1, 0.16) * can(si + 0.12, 0.3) : 0) - (j < 3 ? 0.0025 * can(si + 0.15, 0.35) : 0); /* iç kıvrım arkada, tragus önde */ return [0.005 + dis + (z + 0.014) * 0.33, Y, z + 0.004]; }, n, R.length - 1, { mal: kizil, ag: 'bas', uv: [1, 1], ton: (q, t, i, j) => [0.34, 0.45, 0.8, 0.95, 0.72, 1, 1.05, 1, 0.8, 0.6][j] });
  });
}
// Göz: yakında gerçek küre (parlak kornea, renkli iris, bebek), üstünde ayrı göz kapakları ve kirpik; oyunda badem parça. Üst kapak kop.w = -0.25 ile işaretlidir: gölgelendirici uKirp ile kapatır.
export function gozKoy(o, yz, yuzKat) {
  const { goz = '#5a4630', gozAk = '#e4ded6', gozEn = 27, gozBoy = 10.5, gozR = 6.4, gozUst = 1.4, egim = 1.5, bebek = 'yuvarlak', gozIsik = 0, korGoz = 0, torba = 0, kirpik = 2.2, gozU = 0.066, kas = '#2a1a12', cukur = 1 } = yz.P, T = yz.T, gy = T(1.6765), R = 0.0136, kr = (h, k) => M(h, 'seramik', 0.2).r.map((v) => v * k);
  const yuz = M('#ffffff', yuzKat, 0.55), tenli = (k, kiz = 1) => ({ ...yuz, r: [k, k * kiz, k * kiz] }), parla = (r, i = 0) => ({ r, k: 3, p: 0.17, m: 0, i, t: 0 }), kirp = { ...yuz, r: [0.035, 0.026, 0.024] };
  for (const s of [-1, 1]) {
    const kor = korGoz === s, ak = kr(gozAk, 0.5).map((v, i) => v * [1, 0.955, 0.9][i]), ir = kor ? kr('#aebcc2', 0.7) : kr(goz, 0.62), isi = kor ? 0 : gozIsik;
    if (o.sev) { const Q = o.sev === 1 ? [-1, -0.5, -0.4, 0, 0.4, 0.5, 1] : [-1, -0.42, 0.42, 1], w = 0.0128, H = 0.0052 * (gozBoy / 10.5) ** 0.4, um = xUa(yz, gozU), koyu = parla([0.03, 0.022, 0.02]), akM = parla(ak.map((v) => v * 0.85)), irM = parla(ir.map((v) => v * 0.55), isi);
      o.izgara((a, t, i, j) => { const q = s * Q[i], X = um + q * w * (gozEn / 27) ** 0.4, k = 1 - Math.abs(q) ** 2.2, y = 1.6752 + egim * 0.0006 * q /* q dışa doğru +; iki göz de aynı yöne sarılır */ + [-H * 0.95 * k, H * 0.75 * k, H * 1.05 * k + 0.0016][j]; return yz.nokta(s * Math.asin(Math.min(1, X / 0.072)) / 6.28318, T(y), 0.0052); }, Q.length - 1, 2, { mal: akM, ag: 'bas', malFn: (i, j) => (j === 2 ? koyu : Math.abs(Q[i]) < 0.45 ? irM : akM) }); continue; }
    const p = yz.ham(gozU, gy), n = yz.dik(gozU, gy), L = Math.hypot(n[0], n[2]), c = [p[0] - n[0] / L * (R + 0.0046), gy, p[2] - n[2] / L * (R + 0.0046)], yn = 0.10, F = [Math.sin(yn), 0, -Math.cos(yn)], e = egim * 0.028, S = [Math.cos(yn) * Math.cos(e), Math.sin(e), Math.sin(yn) * Math.cos(e)], Y = [-Math.sin(e) * Math.cos(yn), Math.cos(e), -Math.sin(e) * Math.sin(yn)];
    const pt = (az, el, r) => { const a = Math.cos(el) * Math.sin(az), b = Math.sin(el), d = Math.cos(el) * Math.cos(az); return [0, 1, 2].map((k) => c[k] + r * (a * S[k] + b * Y[k] + d * F[k])); }, bol = (q) => { const v = [0, 1, 2].map((k) => q[k] - c[k]), a = v[0] * S[0] + v[1] * S[1] + v[2] * S[2], b = v[0] * Y[0] + v[1] * Y[1] + v[2] * Y[2], d = v[0] * F[0] + v[1] * F[1] + v[2] * F[2], r = Math.hypot(a, b, d); return [Math.atan2(a, d), Math.asin(b / r), r]; };
    const RD = Math.PI / 180, ac = Math.max(0.82, Math.min(1.2, 0.95 + (gozBoy - 10.5) * 0.028)), en = Math.max(0.94, Math.min(1.1, (gozEn / 27) ** 0.5)), A0 = -60 * RD * en, A1 = 66 * RD * en, qa = (az) => Math.max(0, Math.min(1, (az - A0) / (A1 - A0))), kav = (q, m) => Math.max(0, 1 - Math.abs((q - m) / (q < m ? m : 1 - m)) ** 2.3) ** 0.8, kose = -3 * RD, ust = (az) => ara(kose, 16.5 * RD * ac * (gozUst / 1.4) ** 0.5, kav(qa(az), 0.46)), alt = (az) => ara(kose, -23 * RD * (0.6 + 0.4 * ac), kav(qa(az), 0.56));
    // yuzde: noktanın önündeki yüz yüzeyi (kapağın dış kenarı yüze kaynar, halka gibi durmaz)
    const yuzde = (q, off) => { let u = Math.asin(Math.min(0.99, q[0] / 0.072)) / 6.28318, y = q[1], p; for (let i = 0; i < 6; i++) { p = yz.nokta(s * u, y, off); u += (q[0] - s * p[0]) / 0.45; y += q[1] - p[1]; } return [s * p[0], p[1], p[2]]; }, kaynas = (q, w, off) => { if (w <= 0) return q; const y = yuzde(q, off); return q.map((v, k) => ara(v, y[k], w)); };
    const by = -0.014, bF = [Math.sin(by), 0, -Math.cos(by)], bS = [Math.cos(by), 0, Math.sin(by)]; // bakış: iki iris uzaktaki aynı noktaya (kapak ekseninden ayrı)
    o.yer({ s: [s, 1, 1] }, () => {
      // küre: [yarıçap, renk]
      const ri = 0.0062 * (gozR / 6.4) ** 0.35, sr = [[0, 0], [0.0019, 0], [0.0021, 1], [ri * 0.62, 2], [ri * 0.9, 3], [ri, 4], [ri * 1.1, 5], [0.0104, 5], [0.0132, 6]], M_ = [parla([0.006, 0.005, 0.005]), parla(ir.map((v) => v * 0.55), isi), parla(ir, isi), parla(ir.map((v) => v * 0.8), isi), parla(ir.map((v) => v * 0.22)), parla(ak), parla([ak[0] * 0.75, ak[1] * 0.5, ak[2] * 0.46])]; if (kor) M_[0] = parla(kr('#dfe6e8', 0.8));
      const kn_ = (x, y, d) => [0, 1, 2].map((k) => c[k] + x * bS[k] + y * (k === 1) + d * bF[k]);
      o.izgara((a, t, i, j) => { let [r] = sr[j]; const A = a * 6.28318, yk = bebek === 'yarik' && j && j < 3, x = Math.sin(A) * r * (yk ? 0.42 : 1), y = Math.cos(A) * r * (yk ? 2 : 1), d = Math.sqrt(Math.max(0, R * R - x * x - y * y)) + (r < ri ? 0.0011 * (1 - (r / ri) ** 2) : 0); return kn_(x, y, d); }, 24, sr.length - 1, { mal: M_[5], ag: 'bas', malFn: (i, j) => M_[sr[j][1]], ton: (a, t, i, j) => { const r = sr[j][0], A = a * 6.28318, [az, el] = bol(kn_(Math.sin(A) * r, Math.cos(A) * r, Math.sqrt(Math.max(0, R * R - r * r)))); return (0.34 + 0.66 * yum(0, 13 * RD, ust(az) - el)) * (0.7 + 0.3 * yum(0, 7 * RD, el - alt(az))) * (j > 5 ? 1 - 0.3 * yum(16 * RD, 55 * RD, Math.abs(az)) : 1); } }); // kapak gölgesi
      { const h = kn_(-0.0021 * s, 0.0027, Math.sqrt(R * R - 0.0021 ** 2 - 0.0027 ** 2) + 0.001); o.izgara((a, t) => { const A = a * 6.28318, r = 0.00085 * t; return [h[0] + bS[0] * Math.sin(A) * r, h[1] + Math.cos(A) * r, h[2] + bS[2] * Math.sin(A) * r - 0.0001]; }, 7, 1, { mal: { ...parla([0.75, 0.78, 0.8], 0.55) }, ag: 'bas' }); } // ıslak parlama
      const son = 66 * RD, AC = 38 * RD, kopK = (x, y, z) => { const [az, el, r] = bol([x * s, y, z]), m = ust(az), h = alt(az) + 1.5 * RD, f = Math.max(0, (el - m) / AC); if (f >= 1) return [0, 0, 0, -0.25]; const q = pt(az, h + f * (m + AC - h), r), p0 = pt(az, el, r); return [(q[0] - p0[0]) * s, q[1] - p0[1], q[2] - p0[2], -0.25]; };
      const uvK = (a, t, p) => [yuzX(s * Math.asin(Math.min(0.99, Math.abs(p[0]) / 0.072)) / 6.28318), yuzY(yz.TI(p[1]))], gen = (a) => ara(A0 - 0.16, A1 + 0.2, a);
      // üst kapak: kirpik dibi, kapak kenarı, göz küresini saran deri, kıvrım, kaş altına kaynayan deri. [açı, küreden kabarıklık, ton, yüze kaynama, yüz payı]
      const UR = [[0, 0.0001, 0, 0], [0, 0.0011, 0, 0], [1.4, 0.0014, 1, 0], [6, 0.0016, 2, 0], [12, 0.0016, 3, 0], [17, 0.0011, 4, 0.1], [22, 0.0013, 3, 0.45], [30, 0.001, 3, 1, 0.0003], [42, 0.001, 3, 1, -0.0009]], um = [kirp, tenli(0.62, 0.8), tenli(0.88, 0.93), tenli(0.96, 0.97), tenli(0.72, 0.84)];
      o.oynak(kopK, () => o.izgara((a, t, i, j) => { const az = gen(a), [d, r, , w, f = 0.0003] = UR[j]; return kaynas(pt(az, Math.min(son, ust(az) + d * RD), R + r), Math.max(w, j > 1 ? yum(0.1, 0, Math.min(a, 1 - a)) : 0), f); }, 20, UR.length - 1, { mal: yuz, ag: 'bas', malFn: (i, j) => um[UR[j][2]], uvFn: uvK }));
      const KB = 0.0028 + 0.0016 * Math.max(0, kirpik - 1.3), kb = 20 + (s > 0 ? 5 : 11); // kirpik: saç kartı gibi tek tek kıl
      o.oynak(kopK, () => o.izgara((a, t, i, j) => { const az = ara(A0 * 0.86, A1 * 1.04, a), b = KB * t * (0.4 + 0.75 * a); return pt(az, ust(az) + (0.6 + b * 1100 * (0.3 + t)) * RD, R + 0.0011 + b); }, 14, 2, { mal: { r: [0.02, 0.014, 0.012], k: 4, p: 0.7, m: 0, i: 0, t: 0 }, ag: 'bas', cift: true, uvFn: (a, t) => [kb + 0.002 + a * 3.99, t] }));
      const AR = [[-46, 0.001, 2, 1, -0.0009], [-33, 0.001, 2, 1, 0.0003], [-22, 0.0005 + 0.0012 * torba, 2, 0.6], [-11, 0.0009 + 0.0009 * torba, 3, 0.12], [-3, 0.001, 1, 0], [-0.6, 0.0008, 4, 0], [0, 0, 4, 0]], am = [0, tenli(0.86, 0.9), tenli(1, 0.99), tenli(0.93, 0.95), { ...tenli(0.6, 0.72), p: 0.28 }];
      o.izgara((a, t, i, j) => { const az = gen(a), [d, r, , w, f = 0.0003] = AR[j]; return kaynas(pt(az, Math.max(-son, alt(az) + d * RD), R + r), Math.max(w, j < AR.length - 2 ? yum(0.1, 0, Math.min(a, 1 - a)) : 0), f); }, 20, AR.length - 1, { mal: yuz, ag: 'bas', malFn: (i, j) => am[AR[j][2]], uvFn: uvK });
    });
  }
}
const xUa = (yz, u) => 0.072 * Math.sin(u * 6.28318);
export const boyunKoy = (o, yz, mal, y0 = 1.44) => o.loft(yz, { y: [y0, 1.475, 1.495, 1.515, 1.535, 1.553, 1.57, 1.588, 1.606, 1.625], dil: 22, off: (u, y) => { const a = Math.abs(isaretli(u)); return -0.036 * yum(1.538, 1.6, y) * yum(0.44, 0.26, a) - 0.012 * yum(1.57, 1.63, y) + 0.0018 * can(a - (0.05 + (y - 1.47) * 1.1), 0.04) * yum(1.55, 1.52, y) + 0.0010 * can(a, 0.04) * can(y - 1.523, 0.011); }, mal, ag: govdeAg }); // yanda ve önde çenenin içine girer, arkada enseye çıkar
// Saç kabuğu: cizgi(|u|)-> saç çizgisi yüksekliği, kal(u,t) -> kabarma
export function sacKep(o, yz, cizgi, kal, mal, { nu = 16, nv = 6 } = {}) { // uv 60+: gölgelendirici kenarı tel tel seyreltir (uv.y = saç çizgisine uzaklık, cm)
  const V = (j) => (j ? (j - 1) / (o.d(nv, 3) - 1) : 0), Y = (u, j) => { const y0 = cizgi(u) - 0.004; return [ara(y0, 1.7925, 1 - (1 - V(j)) ** 1.9), y0]; };
  o.izgara((s, t, i, j) => { const u = s - 0.5, [y, y0] = Y(u, j); return yz.nokta(u, yz.T(y), j ? kal(u, V(j)) * ara(0.3, 1, yum(0, 0.016, y - y0)) : -0.001); }, o.d(nu, 7), o.d(nv, 3), { mal, ag: 'bas', uvFn: (s, t) => { const [y, y0] = Y(s - 0.5, Math.round(t * o.d(nv, 3))); return [60 + s, (y - y0) * 100]; } });
}
// Saç kartı: yüzeye yatık ince levha; gölgelendirici onu boyu ve kalınlığı değişen tellere ayırır (uv.x = 20 + tohum + en, uv.y = dipten uca)
let _kt = 0;
export function kart(o, yz, { u, y, git, off = 0.008, kalk = 0.004, savur = [0, 0, 0], en = 0.009, kal = 0.0015, n = 5, mal, ag = 'bas', altY = 1.6 }) {
  n = o.sev ? Math.min(n, 3) : n; const N = []; for (let i = 0; i <= n; i++) { const t = i / n, Y = y + git[1] * t, U = u + git[0] * t, p = yz.nokta(U, yz.T(Math.max(altY, Y)), off * yum(-0.25, 0.3, t) + kalk * t * t), k = t * t; N.push([[p[0] + savur[0] * k, p[1] + Math.min(0, Y - altY) + savur[1] * k, p[2] + savur[2] * k], yz.dik(U, yz.T(Math.max(altY, Y)))]); }
  const b = 20 + (_kt++ % 37), F = N.map(([p, d], i) => { const a = N[Math.max(0, i - 1)][0], c = N[Math.min(n, i + 1)][0], t = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], s = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], L = Math.hypot(...s) || 1; return [p, s.map((v) => v / L), d]; });
  o.izgara((s, t, i, j) => { const q = s * 2 - 1, [p, S, d] = F[j], w = en * q * (1 - 0.3 * t), h = -kal * q * q; return [0, 1, 2].map((k) => p[k] + S[k] * w + d[k] * h); }, o.sev ? 1 : 2, n, { mal, ag, cift: true, nFn: (s, t, i, j) => { const [, S, d] = F[j], q = (s * 2 - 1) * 0.35; return [0, 1, 2].map((k) => d[k] + S[k] * q); }, uvFn: (s, t) => [b + 0.002 + 0.996 * s, t] });
}
// Saç tutamı: baş yüzeyi boyunca kıvrılan hacimli parça. git: [du, dy], kalk: uçta yükselme, savur: [x,y,z] uçta ek kayma
export function tutam(o, yz, { u, y, git, off = 0.012, kalk = 0.01, savur = [0, 0, 0], en = 0.016, kal = 0.007, n = 4, mal, ag = 'bas', enCok = 1, altY = 1.6 }) {
  const N = [], m = n; for (let i = 0; i <= m; i++) { const t = i / m, Y = y + git[1] * t, p = yz.nokta(u + git[0] * t, yz.T(Math.max(altY, Y)), off * yum(-0.1, 0.22, t) + kalk * t * t), k = t * t, g = (0.3 + 0.7 * yum(0, 0.25, t)) * ((1 - t) ** 0.6 + 0.02); /* dip saçın içine gömülür, uç incelir */ N.push([p[0] + savur[0] * k, p[1] + Math.min(0, Y - altY) + savur[1] * k, p[2] + savur[2] * k, en * g, kal * g]); }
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
  const L = [0.92, 1, 0.94, 0.78]; for (let i = 0; i < 4; i++) { const z = -0.0285 + i * 0.0188, l = L[i], r = 0.0102 * k; o.boru([[0.002, -0.628, z, r, r], [-0.007, -0.628 - 0.036 * l, z, r * 0.98], [-0.022, -0.628 - 0.062 * l, z, r * 0.92], [-0.042 - 0.004 * sivri, -0.628 - 0.07 * l - sivri * 0.02, z, r * (sivri ? 0.15 : 0.72)]], { dil: 7, mal: parmakMal, ag: 'parmak', ref: [0, 0, 1], kapak: [0, 1] }); }
  o.boru([[-0.002, -0.562, -0.024, 0.0125], [-0.012, -0.592, -0.046, 0.0118], [-0.028, -0.618, -0.052, 0.0095], [-0.042, -0.632, -0.044, sivri ? 0.002 : 0.007]], { dil: 5, mal: parmakMal, ag: 'el', kapak: [0, 1] }); if (ust) o.yama(yz, { u: [0.13, 0.37], y: [-0.632, -0.56], nu: 2, nv: 2, off: 0.002, kal: 0.006, mal: ust, ag: 'el', enCok: 1 }); return yz;
}
// Bot: taban, gövde, ayak ucu; konç bacak yüzeyinde
export function botKoy(o, { mal, taban, uc, en = 1, topuk = 0, sivri = 0, tabanY = 0.024 }) {
  en *= 1.07;
  o.yer({ p: [0, 0.05 + topuk * 0.4, 0], r: [-Math.PI / 2, 0, 0] }, () => { const yz = new Yuzey([[-0.08, 0.03 * en, 0.04, 0.028], [-0.055, 0.042 * en, 0.055, 0.045], [-0.01, 0.046 * en, 0.076, 0.045], [0.045, 0.046 * en, 0.058, 0.04], [0.1, 0.051 * en, 0.04, 0.026], [0.15, 0.047 * en * (1 - sivri * 0.3), 0.034, 0.014], [0.184 + sivri * 0.02, 0.028 * en * (1 - sivri * 0.6), 0.02, 0.004]].map((r) => [r[0], r[1], r[2], r[3], 0, 0, 2.7])); o.loft(yz, { y: [-0.08, -0.055, -0.005, 0.045, 0.1, 0.15, 0.184 + sivri * 0.02], dil: 10, mal, ag: 'ayak', kapak: [1, 1] }); if (uc) o.yama(yz, { u: [0.28, 0.72], y: [0.095, 0.178], nu: 4, nv: 2, off: 0.001, kal: 0.007, mal: uc, ag: 'ayak', enCok: 1 }); });
  const a = tabanY, tz = new Yuzey([[0, 0.046 * en * (1 - sivri * 0.15), 0.176 + sivri * 0.018, 0.078, 0, 0, 2.7], [a, 0.052 * en * (1 - sivri * 0.18), 0.187 + sivri * 0.018, 0.085, 0, 0, 2.7]]); o.loft(tz, { y: [0, a], dil: 12, mal: taban, ag: 'ayak', kapak: [1, 1] }); return tz;
}
// Sarkan kumaş paneli (etek yaprağı, kuyruk, önlük): u aralığı, ust - alt yükseklik; uc: uçtaki en oranı, kay: uçta yana kayma (u), sivri: ortası uzun uç (metre), kenar: biye malzemesi
export function panel(o, yz, { u, ust, alt, uc = 1, kay = 0, sivri = 0, us = 1.4, nu = 6, nv = 6, off = 0.01, kat = 0.012, frek = 3, mal, arkaMal, kenar, kenarEn = 0.016, ag, enCok = 3 }) {
  if (o.sev > enCok) return; const m = (u[0] + u[1]) / 2, w = (u[1] - u[0]) / 2, P = (s, t, ek = 0) => { const q = 2 * s - 1, U = m + kay * t * t + q * w * ara(1, uc, t ** us), y = ara(ust, alt + sivri * Math.abs(q), t); return yz.nokta(U, y, off + ek + kat * Math.sin(q * frek * 3.1416 + 0.6) * t); };
  const bi = kenar && o.sev < 2, N = o.d(nu, 2), H = o.d(nv, 3), S = Array.from({ length: N + 1 }, (_, i) => i / N), T = Array.from({ length: H + 1 }, (_, i) => 1 - i / H); let ns = 0, nt = 0;
  if (bi) { const e = Math.min(0.8 / N, 0.2, kenarEn / (w * 2 * 6.28 * 0.2)), f = Math.min(0.8 / H, 0.15, kenarEn / Math.abs(ust - alt)); S.splice(1, 0, e, e * 1.08); S.splice(S.length - 1, 0, 1 - e * 1.08, 1 - e); T.splice(1, 0, 1 - f, 1 - f * 1.08); ns = S.length - 1; nt = 1; }
  // biye eni uçta daralan kumaşta da sabit kalır; aradaki sütunlar iki biyenin arasına sıkışır (birbirini aşmaz)
  o.izgara((s, t, i, j) => { const tt = T[j]; let d = S[i]; if (bi) { const g = ara(1, uc, tt ** us), e1 = Math.min(0.3, S[1] / g), e2 = Math.min(0.33, S[2] / g), K = [0, e1, e2]; d = i < 3 ? K[i] : i > ns - 3 ? 1 - K[ns - i] : e2 + (d - S[2]) / (1 - 2 * S[2]) * (1 - 2 * e2); } return P(d, tt); }, S.length - 1, T.length - 1, { mal, arkaMal, ag, cift: true, uvFn: (s, t, p) => [s * w * 9, p[1] / 0.13], malFn: bi ? (i, j, ark) => (i < 2 || i > ns - 2 || j <= nt ? kenar : ark ? arkaMal || mal : mal) : undefined });
}
export const giysi = (o, yz, mal, { dil = 18, off = 0.004, y = GOVDE_Y } = {}) => o.loft(yz, { y, dil, off: o.sev >= 2 ? (typeof off === 'function' ? (u, v) => off(u, v) - 0.02 : off - 0.02) : off, mal, ag: govdeAg, kapak: [1, 0] });
// Omuz takım işareti: iki kolda ok biçimli şerit (dost / düşman rengi)
export const isaretKoy = (o, kz, off = 0.014, y = -0.13) => { o.serit(kz, [[0.06, y + 0.02], [0.25, y - 0.012], [0.44, y + 0.02]], { en: 0.017, off, mal: TAKIM_MAL, ag: kolAg, n: 6, enCok: 2 }); };
// Birinci şahısta yalnız dirsek altı sık örülür
export const kolY = (o) => (o.birinci ? [-0.55, -0.525, -0.49, -0.45, -0.41, -0.37, -0.33, -0.29, -0.25, -0.2, -0.14] : KOL_Y);
// Dikiş: yüzeyde kesik kesik iplik (yalnız yakın örgü). yol: [[u,y],...]
export function dikis(o, yz, yol, { mal, off = 0.006, ag, n = 20, en = 0.0016 } = {}) {
  if (o.sev) return; const m = yol.length - 1, P = (t) => { const v = Math.min(m - 1e-6, t * m), k = Math.floor(v), f = v - k; return [ara(yol[k][0], yol[k + 1][0], f), ara(yol[k][1], yol[k + 1][1], f)]; };
  for (let i = 0; i < n; i++) o.serit(yz, [P((i + 0.2) / n), P((i + 0.78) / n)], { en, off, mal, ag });
}
// Saç örgüsü: çok sayıda ince tutam. kok(r, i, n) -> tutam ayarı (r: 0-1 rastgele üretici). Uzakta az ve geniş tutam.
export function sacOr(o, yz, n, kok, { mal, mal2 = mal, tohum = 1 } = {}) {
  const N = Math.max(5, Math.round(n * [1, 0.3, 0.13, 0.07][o.sev])), k = [1, 1.6, 2.2, 2.8][o.sev]; for (let i = 0; i < N; i++) { let s = tohum * 71 + Math.round(i * n / N) * 13; const r = () => { s++; const v = Math.sin(s * 12.9898) * 43758.5453; return v - Math.floor(v); }, c = kok(r, i / N); const ua = c && Math.abs(c.u + c.git[0] * 0.5); if (c && !(ua > 0.205 && ua < 0.285 && c.y < 1.694)) /* kulağın içinden saç geçmez */ kart(o, yz, { mal: r() < 0.3 ? mal2 : mal, ...c, en: (c.en || 0.009) * k }); }
}
// Kumaş kırışığı: eklem çevresinde sıklaşan yatık dalgalar. m: merkez y, s: yayılma
export const kirisik = (u, y, m, s, g = 0.004) => g * can(y - m, s) * (Math.sin((y - m) * 165 + Math.sin(u * 12.6) * 2.1) * 0.6 + Math.sin((y - m) * 95 - Math.sin(u * 6.3 + 1) * 2.4) * 0.4);
