// Hilal'in savurma koreografisi: birinci (cizim/elde.js) ve üçüncü şahıs (animasyon.js) aynı anahtarları kullanır.
// Satır: [sn, konum x y z, dönüş x y z, dirsek x y z]; hepsi boştaki duruşa göre fark. Vuruş anı simdeki 'an' (hafif 0,13 · ağır 0,32).
// Kol ekranın sağ altında kalır, namlu bütün savurma boyunca kadrajda okunur.
const KES = [
  // 0: sağ omuzdan sola çapraz iniş
  [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0.055, 0.045, 0.038, -0.01, 0.3, -0.6, -0.45, 0.06, 0.02, 0.04], [0.13, -0.095, 0.038, -0.1, -0.45, 0.1, -0.9, 0, 0, -0.04], [0.2, -0.215, 0.008, -0.08, -0.77, 0.9, -1.05, -0.1, -0.02, -0.04], [0.31, -0.215, -0.007, -0.07, -0.8, 1, -0.95, -0.1, -0.02, -0.02], [0.58, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  // 1: elin tersiyle soldan sağa yatay biçiş
  [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0.06, -0.165, 0.008, -0.06, -0.6, 0.9, 1, -0.02, -0.12, 0.02], [0.13, -0.095, 0.038, -0.11, -0.45, 0.15, 1.15, 0.08, -0.12, -0.02], [0.2, -0.025, 0.033, -0.1, -0.25, -0.8, 1.05, 0.16, -0.1, 0.04], [0.31, -0.015, 0.023, -0.08, -0.15, -0.86, 0.8, 0.14, -0.08, 0.04], [0.6, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  // 2: sağ alttan sol üste kaldırış
  [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0.06, -0.035, -0.037, -0.05, -0.97, 0.2, -1.1, 0.02, -0.03, 0.06], [0.13, -0.095, 0.013, -0.11, -0.45, 0.25, -1.7, -0.02, 0, -0.04], [0.2, -0.135, 0.063, -0.09, 0.2, 0.25, -1.8, -0.04, 0, -0.02], [0.31, -0.125, 0.053, -0.07, 0.27, 0.2, -1.5, -0.03, 0, 0], [0.6, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
];
// Ağır: omuz geri çekilir, gövdeyle birlikte öne saplanır, burgulanıp çıkar
const SAPLA = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0.12, 0.01, -0.017, 0.03, -0.35, 0, 0.2, 0.04, 0.02, 0.06], [0.24, 0.015, -0.012, 0.06, -0.53, 0.02, 0.4, 0.06, 0.03, 0.1], [0.32, -0.095, 0.028, -0.17, -0.57, -0.08, 0, -0.04, 0, -0.08], [0.38, -0.1, 0.028, -0.2, -0.57, -0.08, -0.4, -0.05, 0, -0.1], [0.52, -0.085, 0.018, -0.1, -0.5, -0.05, -0.4, -0.03, 0, -0.04], [0.92, 0, 0, 0, 0, 0, 0, 0, 0, 0]];
export const BICAK_AN = { hafif: 0.13, agir: 0.32 };
const tablo = (agir, no) => (agir ? SAPLA : KES[((no % 3) + 3) % 3]);
export const bicakSure = (agir, no) => tablo(agir, no).at(-1)[0];
// Anahtarlar arasında hızı kesilmeyen (kübik) geçiş: kesme anında durmaz. o: 9 sayı [konum, dönüş, dirsek]
export function bicakPoz(agir, no, t, o) {
  const K = tablo(agir, no); t = Math.max(0, Math.min(K.at(-1)[0], t)); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1], n = K[i + 2], u = b[0] - a[0], k = (t - a[0]) / u, k2 = k * k, k3 = k2 * k;
  for (let e = 1; e < 10; e++) { const m0 = p ? (b[e] - p[e]) / (b[0] - p[0]) * u : 0, m1 = n ? (n[e] - a[e]) / (n[0] - a[0]) * u : 0; o[e - 1] = (2 * k3 - 3 * k2 + 1) * a[e] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[e] + (k3 - k2) * m1; } return o;
}
