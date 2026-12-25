// Tel, tül, dantel ve kürk ekleri (yalnız ek işlevler): serbest yolda saç kartı, saç demeti, post tüyü, delikli kumaş.
// Gölgelendirici sözleşmesi (malzeme.js TEL): saç katında uv.x 20-59 tel kartı; uv.x 100+ tül (birim cm), uv.x 200+ dantel (uv.y: alt kenara uzaklık, cm).
import { Yuzey, yum, ara } from './govde-orgu.js';
const uret = (t) => { let s = t * 71.3; return () => { s++; const v = Math.sin(s * 12.9898) * 43758.5453; return v - Math.floor(v); }; };
const AZ = [1, 0.3, 0.13, 0.07], EN = [1, 1.6, 2.3, 3];
const capr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], birim = (v) => { const L = Math.hypot(...v) || 1; return v.map((x) => x / L); }, fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const teget = (N, i) => birim(fark(N[Math.min(N.length - 1, i + 1)], N[Math.max(0, i - 1)]));
let _s = 0;
// N: orta çizgi noktaları, D: her noktada dış yön
export function telKart(o, N, D, en, { mal, ag = 'bas', uc = 0.7 } = {}) {
  if (o.sev && N.length > 4) { const m = o.sev > 1 ? 2 : 4, q = Array.from({ length: m + 1 }, (_, i) => Math.round(i * (N.length - 1) / m)); D = q.map((i) => D[i]); N = q.map((i) => N[i]); }
  const n = N.length - 1, b = 20 + (_s++ % 37), S = N.map((_, i) => birim(capr(D[i], teget(N, i))));
  o.izgara((s, t, i, j) => { const q = s * 2 - 1, w = en * q * ara(1, uc, t), h = -0.14 * en * q * q; return [0, 1, 2].map((k) => N[j][k] + S[j][k] * w + D[j][k] * h); }, o.sev ? 1 : 2, n, { mal, ag, cift: true, nFn: (s, t, i, j) => { const q = (s * 2 - 1) * 0.35; return [0, 1, 2].map((k) => D[j][k] + S[j][k] * q); }, uvFn: (s, t) => [b + 0.002 + 0.996 * s, t] });
}
export const telSayi = (o, n) => Math.max(4, Math.round(n * AZ[o.sev])), telEn = (o) => EN[o.sev];
// Düğümlerden yumuşak yol
export const yolu = (K) => (t) => { const v = Math.max(0, Math.min(K.length - 1.0001, t * (K.length - 1))), i = Math.floor(v), f = v - i, P = (k) => K[Math.max(0, Math.min(K.length - 1, k))]; return [0, 1, 2].map((k) => { const a = P(i - 1)[k], b = P(i)[k], c = P(i + 1)[k], d = P(i + 2)[k]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); };
// Saç demeti: yol çevresinde dolgu + dışında tel kartları. r(t): kalınlık, dagit: uçta açılma
export function demet(o, K, r, { n = 40, boy = [0.7, 1], en = 0.008, adim = 8, dagit = 0.4, ref = [0, 0, 1], mal, mal2 = mal, ic = mal2, ag = 'bas', tohum = 1, dolgu = 0.78 } = {}) {
  const yol = yolu(K), z = uret(tohum), tt = (t) => birim(fark(yol(Math.min(1, t + 0.02)), yol(Math.max(0, t - 0.02))));
  if (dolgu) o.boru(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 0.86; return [...yol(t), r(t) * dolgu * (i === 8 ? 0.35 : 1)]; }), { dil: 9, enaz: 4, mal: ic, ag, ref, uv: [1, 2], kapak: [1, 1] });
  const N = telSayi(o, n); for (let i = 0; i < N; i++) { const A = (i + z()) / N * 6.28318, L = ara(boy[0], boy[1], z()), t0 = 0.12 * z(), q = 0.8 + 0.35 * z(), P = [], D = []; for (let j = 0; j <= adim; j++) { const t = t0 + (L - t0) * j / adim, T = tt(t), X = birim(capr(T, ref)), Y = capr(X, T), a = A + 0.5 * t, d = [0, 1, 2].map((k) => X[k] * Math.cos(a) + Y[k] * Math.sin(a)), p = yol(t), w = r(t) * q * (1 + dagit * t * t); P.push(p.map((v, k) => v + d[k] * w)); D.push(d); } telKart(o, P, D, en * EN[o.sev] * (0.8 + 0.4 * z()), { mal: z() < 0.35 ? mal2 : mal, ag }); }
}
// Post: yüzeye serpilen kısa tüy kartları. nk(r) -> [u, y]; yat: [du, dy] tüyün yattığı yön (metre dy)
export function post(o, yz, n, nk, { boy = 0.034, en = 0.011, off = 0.006, kalk = 0.014, yat = [0, -1], mal, mal2 = mal, ag, tohum = 1 }) {
  const z = uret(tohum), N = telSayi(o, n), g = [1, 1.25, 1.5, 1.8][o.sev]; for (let i = 0; i < N; i++) { const [u, y] = nk(z, i / N), l = boy * g * (0.7 + 0.6 * z()), k = kalk * (0.5 + z()), e = (z() - 0.5) * 0.08, P = [], D = []; for (let j = 0; j <= 3; j++) { const t = j / 3, U = u + (yat[0] + e) * l * t * 4, Y = y + yat[1] * l * t; P.push(yz.nokta(U, Y, off + k * t * (1.4 - 0.6 * t))); D.push(yz.dik(U, Y)); } telKart(o, P, D, en * EN[o.sev] * (0.8 + 0.4 * z()), { mal: z() < 0.4 ? mal2 : mal, ag }); }
}
// Tül: P(s,t) yüzeyi; cm: [en, boy]. dantel: t=0 alt kenar olan dantel şeridi
export const tul = (o, P, nu, nv, { mal, ag, cm, dantel = false }) => o.izgara(P, o.d(nu, 6), o.d(nv, dantel ? 1 : 3), { mal, ag, cift: true, uvFn: (s, t) => [(dantel ? 200 : 100) + 0.01 + s * cm[0], t * cm[1]] });
// Tül etek katı: kumas-ek.js pliEtek ile AYNI plileri izler (aynı tohum, frek, pli verilirse üstüne oturur). bas: tülün başladığı oran, dan: dantel boyu (metre)
export function tulEtek(o, yz, { u, ust, alt, nu = 40, nv = 9, off = 0.01, pli = 0.012, frek = 7, tohum = 0, mal, ag, bas = 0, dan = 0.03, danMal = mal, tulsuz = false }) {
  const af = typeof alt === 'function' ? alt : () => alt, of = typeof off === 'function' ? off : () => off, cev = Math.abs(u[1] - u[0]) * 6.283 * 21, P = (s, t, dy = 0) => { const U = ara(u[0], u[1], s), y = ara(ust, af(s), t), f = s * frek * 6.28318 + tohum + 0.9 * Math.sin(s * 11 + tohum) + 0.5 * Math.sin(t * 2.4 + s * 5), h = Math.sin(f) + 0.28 * Math.sin(2 * f + 1); return yz.nokta(U, y - dy, of(U, y) + (o.sev > 1 ? 0.3 : 1) * pli * h * (0.12 + 0.88 * t ** 0.8)); };
  if (!tulsuz) tul(o, (s, t) => P(s, ara(1, bas, t)), nu, nv, { mal, ag, cm: [cev, Math.abs(ust - af(0.5)) * 100] }); if (dan && o.sev < 3) tul(o, (s, t) => P(s, 1, dan * (1 - t)), nu, 1, { mal: danMal, ag, cm: [cev, dan * 100], dantel: true });
}
