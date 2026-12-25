// Kostüm süsü ekleri (yalnız ek işlevler): bükümlü kordon, püskül, saçak, çerçeveli eski ayna parçası, oyma kemik rengi.
import { M, renk, karis, yum, can, ara } from './govde-orgu.js';
import { gur, gur2 } from './kumas-ek.js';
const egri = (Y, t, q) => { const m = Y.length - 1, v = Math.max(0, Math.min(m - 1e-6, t * m)), i = Math.floor(v), f = v - i, b = Y[i][q], c = Y[i + 1][q], a = i ? Y[i - 1][q] : 2 * b - c, d = i < m - 1 ? Y[i + 2][q] : 2 * c - b; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
// Serbest kordon: P(t) nokta, D(t) dış yön; yakında iki kollu büküm, uzakta tek boru
export function ip(o, P, D, { r = 0.004, n = 40, buk = 10, mal, mal2 = mal, ag, enCok = 2 }) {
  if (o.sev > enCok) return; if (o.sev) { const m = Math.max(3, Math.round(n * [0, 0.3, 0.16, 0.12][o.sev])), q = o.q; o.q = 1; o.boru(Array.from({ length: m + 1 }, (_, i) => [...P(i / m), r * (1 + 0.15 * o.sev)]), { dil: o.sev > 1 ? 3 : 4, mal, ag, ref: D(0.5), uv: [1, buk] }); o.q = q; return; }
  const K = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = P(t), a = P(Math.max(0, t - 0.01)), b = P(Math.min(1, t + 0.01)), T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = D(t), s = [d[1] * T[2] - d[2] * T[1], d[2] * T[0] - d[0] * T[2], d[0] * T[1] - d[1] * T[0]], L = Math.hypot(...s) || 1; return [p, s.map((v) => v / L), d, t]; });
  for (const k of [0, 1]) o.boru(K.map(([p, s, d, t]) => { const w = t * buk * 6.28318 + k * 3.14159, x = Math.cos(w) * r * 0.5, z = Math.sin(w) * r * 0.5; return [p[0] + s[0] * x + d[0] * z, p[1] + s[1] * x + d[1] * z, p[2] + s[2] * x + d[2] * z, r * 0.62]; }), { dil: 5, mal: k ? mal2 : mal, ag, ref: D(0.5), uv: [1, buk] });
}
// Yüzeyde kordon. yol: [[u, y], ...]
export function kordon(o, yz, yol, { off = 0.01, sik = 90, boy = null, n = null, r = 0.004, ...e }) {
  const of = typeof off === 'function' ? off : () => off, uy = (t) => [egri(yol, t, 0), egri(yol, t, 1)], P = (t) => { const [u, y] = uy(t); return yz.nokta(u, y, of(u, y)); }; let L = boy; if (!L) { L = 0; let a = P(0); for (let i = 1; i <= 12; i++) { const b = P(i / 12); L += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); a = b; } }
  ip(o, P, (t) => yz.dik(...uy(t)), { r, buk: L * sik * 0.004 / r, n: n || Math.max(8, Math.round(L * 110)), ...e });
}
// Asılı kordon: iki nokta arasında sarkan
export const sarkan = (o, a, b, sark, { dis = [0, 0, -1], r = 0.004, ...e }) => { const L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + sark; ip(o, (t) => [ara(a[0], b[0], t), ara(a[1], b[1], t) - sark * 4 * t * (1 - t), ara(a[2], b[2], t)], () => dis, { r, n: Math.max(6, Math.round(L * 110)), buk: L * 0.36 / r, ...e }); };
// Püskül: düğüm, boyunluk, tel tel açılan etek. Yerel y aşağı doğru
export function puskul(o, h, r, { mal, mal2 = mal, ag, enCok = 2 }) {
  if (o.sev > enCok) return; const B = (N, m, d = 10) => o.boru(N, { dil: d, enaz: 5, mal: m, ag, kapak: [1, 1] }); B([[0, 0.004, 0, r * 0.35], [0, -r * 0.4, 0, r * 0.85], [0, -r * 1.2, 0, r * 0.95], [0, -r * 1.9, 0, r * 0.6]], mal); const y0 = -r * 1.8, n = o.sev ? 8 : 22;
  o.izgara((s, t, i) => { const a = s * 6.28318, q = r * ara(0.62, 1.12, t ** 0.7) * (1 + (i % 2 ? -0.13 : 0.1) * (0.4 + 0.6 * t)); return [Math.sin(a) * q, y0 - (h + y0) * t * (1 - (i % 3) * 0.03 * t), Math.cos(a) * q]; }, n, 3, { mal: mal2, ag, cift: true, uv: [3, 1], ton: (s, t, i) => (i % 2 ? 0.62 : 1.08) });
}
// Saçak: P(s, t) t 0 üst, 1 alt; tel tel koyu-açık şerit
export function sacak(o, P, nu, { mal, ag, enCok = 1 }) { if (o.sev > enCok) return; const N = o.sev ? Math.round(nu * 0.35) : nu; o.izgara((s, t, i) => { const p = P(s, 1 - t); if (!o.sev) p[1] -= (1 - t) * 0.004 * ((i * 7) % 3); return p; }, N, 1, { mal, ag, cift: true, uv: [nu / 6, 0.2], ton: (s, t, i) => (i % 2 ? 0.5 : 1.1) }); }
// Eskitilmiş ayna: sırrı kenardan dökülmüş gümüş. uzak: güneşte bakış
export const ESKI_AYNA = (hex = '#9a9da8', koyu = '#3b3940') => { const T = renk(hex), D = renk(koyu), A = renk('#c4c2cf'); return { ...M(hex, 'seramik', 0.15, 0.62), r: (x, y, z) => { const n = 0.55 * gur2(x * 2.6, y * 2.4, z * 2.6) + 0.45 * gur(x * 6 + 1, y * 5.2, z * 6); return karis(karis(T, A, 0.55 * yum(0.55, 0.2, n)), D, 0.9 * yum(0.6, 0.86, n)); } }; };
// Kırık ayna parçası: donuk gümüş çerçeve içinde cam; köşelerinde dikiş boncuğu. Yerel -z dışarı. bic: biçim sırası
const BIC = [[[-0.5, -0.32], [0.08, -0.5], [0.5, -0.12], [0.34, 0.42], [-0.22, 0.5]], [[-0.4, -0.5], [0.42, -0.38], [0.5, 0.28], [-0.06, 0.5], [-0.5, 0.12]], [[-0.3, -0.5], [0.36, -0.3], [0.44, 0.5], [-0.46, 0.34]], [[-0.46, -0.1], [-0.05, -0.5], [0.48, -0.24], [0.3, 0.5], [-0.3, 0.38]]];
export function aynaParca(o, w, h, bic, { ayna, cerceve, ip: ipM = cerceve, ag, enCok = 2, kal = 0.0055 }) {
  if (o.sev > enCok) return; const B = BIC[bic % 4].map(([x, y]) => [x * w, y * h]), k = 1 - 0.007 / Math.min(w, h), Q = B.map(([x, y]) => [x * k * 0.92, y * k * 0.94]);
  if (o.sev > 1) { o.levha(B, kal, { mal: ayna, ag, pah: 0.001 }); return; } o.levha(B, kal, { mal: cerceve, ag, pah: 0.0022 }); o.yer({ p: [0, 0, -kal * 0.42] }, () => o.levha(Q, kal * 0.55, { mal: ayna, ag, pah: 0.0014 }));
  if (!o.sev) for (const [x, y] of B) o.yer({ p: [x * 0.97, y * 0.97, -kal * 0.35], r: [0, 0, Math.atan2(y, x)] }, () => o.blok(0.007, 0.0032, 0.005, { mal: ipM, ag, pah: 0.001 }));
}
// Yaşlı kemik / boynuz rengi: oluklarda koyu, çıkıntıda aşınmış, dipte topraklı
export const kemikRengi = (hex, koyu, { y0 = null, p = 0.62, olc = 1.6, uc = null } = {}) => { const T = renk(hex), D = renk(koyu), K = renk('#4a4a30'); return { ...M(hex, 'seramik', p), r: (x, y, z) => { const n = gur2(x * olc, y * olc, z * olc), l = Math.sin(y * 310 + x * 160 + 5 * gur(x, y, z)) * 0.5 + 0.5; let c = karis(T, D, 0.62 * yum(0.35, 0.95, n) + 0.16 * l * n); c = karis(c, K, 0.4 * yum(0.6, 0.9, gur(x * 1.7 + 4, y * 1.3, z * 1.9))); return y0 ? karis(c, uc || D, 0.7 * yum(y0[0], y0[1], y)) : c; } }; };
