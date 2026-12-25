// Gerçek kumaş ekleri (yalnız ek işlevler; ortak.js değişmeden kullanılır): eskimiş malzeme rengi, yüzeyi izleyen kayış, sarılı ip, örgülü topuz, omuz askısı.
import { M, renk, karis, yum, can, ara, isaretli } from './govde-orgu.js';
import { orgu } from './yuz-ek.js';
export const gur = (x, y, z) => Math.sin(x * 47 + Math.sin(y * 39) * 1.9) * Math.sin(y * 43 + z * 51) * 0.5 + 0.5, gur2 = (x, y, z) => 0.6 * gur(x, y, z) + 0.4 * gur(x * 2.3 + 1, y * 2.1, z * 2.4 + 2);
// Eskimiş malzeme: renk köşede hesaplanır (ek doku, ek çizim yok). koyu: kıvrım ve kullanım koyuluğu, sol: güneşte solan yer (solY aralığı), kir: alttan tırmanan toz / is (kirY aralığı)
// leke: [x, y, yayılma, renk, güç, z işareti (0: iki yan)], olc: benek sıklığı
export function eski(hex, { k = 'kumas', p = 0.9, m = 0, koyu = null, benek = 0.6, sol = null, solY = [1.3, 1.47], solG = 0.6, kir = null, kirY = [0.6, 0.2], kirG = 0.7, leke = [], olc = 1 } = {}) {
  const T = renk(hex), D = koyu ? renk(koyu) : T.map((v) => v * 0.55), S = sol && renk(sol), G = kir && renk(kir), L = leke.map(([x, y, s, h, g, z = 0]) => [x, y, s, renk(h), g, z]);
  return { ...M(hex, k, p, m), r: (x, y, z) => { const n = gur2(x * olc, y * olc, z * olc); let c = karis(T, D, benek * n); if (S) c = karis(c, S, solG * yum(solY[0], solY[1], y) * (0.45 + 0.55 * gur(x * 0.8, y, z))); if (G) c = karis(c, G, kirG * yum(kirY[0], kirY[1], y) * (0.35 + 0.65 * gur(x * 1.6, y * 1.2, z * 1.6))); for (const [a, b, s, q, g, w] of L) { if (w && w * z < 0) continue; const d = can(x - a, s) * can(y - b, s * 1.3); if (d > 0.02) c = karis(c, q, g * yum(0.2, 0.85, d + 0.25 * (n - 0.5))); } return c; } };
}
// Boyalı, dökülmüş metal: boya / açık metal / pas. guc: ne kadar dökülmüş
export function boyali(hex, { alt = '#6f6a62', pas = '#5a3320', guc = 0.4, p = 0.55, m = 0.35, olc = 1 } = {}) {
  const T = renk(hex), D = T.map((v) => v * 0.6), A = renk(alt), P = renk(pas); return { ...M(hex, 'metal', p, m), r: (x, y, z) => { const n = 0.5 * gur2(x * 1.6 * olc, y * 1.5 * olc, z * 1.6 * olc) + 0.5 * gur2(x * 4.1 * olc + 2, y * 3.7 * olc, z * 4.3 * olc), e = 0.92 - 0.45 * guc; let c = karis(T, D, 0.7 * gur(x * 0.9, y * 0.8 + 1, z)); c = karis(c, P, 0.85 * yum(e - 0.13, e - 0.02, n)); return karis(c, A, 0.9 * yum(e - 0.01, e + 0.05, n)); } };
}
// Yolun iki noktası arasında yumuşak geçiş (Catmull-Rom)
const eg = (Y, i, f, q) => { const n = Y.length - 1, b = Y[i][q], c = Y[i + 1][q], a = i ? Y[i - 1][q] : 2 * b - c, d = i < n - 1 ? Y[i + 2][q] : 2 * c - b; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
// Kayış: yüzeyi (ve üstündeki kumaşı, off işleviyle) izleyen, kenarı pahlı şerit. yol: [[u, y], ...]
export function kayis(o, yz, yol, { en = 0.03, kal = 0.004, off = 0.01, mal, ag, n = 14, enCok = 2 }) {
  if (o.sev > enCok) return; const m = yol.length - 1, N = o.d(n, 4), of = typeof off === 'function' ? off : () => off, Q = Array.from({ length: N + 1 }, (_, i) => { const v = Math.min(m - 1e-6, i / N * m), k = Math.floor(v), f = v - k, u = eg(yol, k, f, 0), y = eg(yol, k, f, 1); return [yz.nokta(u, y, of(u, y)), yz.dik(u, y)]; });
  const S = Q.map(([, d], i) => { const a = Q[Math.max(0, i - 1)][0], b = Q[Math.min(N, i + 1)][0], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], s = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], L = Math.hypot(...s) || 1; return s.map((v) => v / L); });
  const E = o.sev > 1 ? [[-0.5, 1], [0.5, 1]] : o.sev ? [[-0.5, -0.6], [-0.46, 1], [0.46, 1], [0.5, -0.6]] : [[-0.5, -0.6], [-0.485, 0.75], [-0.43, 1], [0.43, 1], [0.485, 0.75], [0.5, -0.6]]; o.izgara((s, t, i, j) => { const [p, d] = Q[j], [w, h] = E[i]; return [0, 1, 2].map((q) => p[q] + S[j][q] * w * en + d[q] * h * kal); }, E.length - 1, N, { mal, ag, uv: [en / 0.13, N * 0.25] });
}
// Kol, bel ya da bacağa sarılı ip: yüzeyde sarmal tüp
export function sarim(o, yz, { y, tur = 4, r = 0.004, off = 0.01, mal, ag, u0 = 0, enCok = 1, dil = 6 }) {
  if (o.sev > enCok) return; const n = Math.round(tur * (o.sev ? 9 : 18)), q = o.q, of = typeof off === 'function' ? off : () => off; if (o.sev) o.q = 1; o.boru(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = u0 + tur * t, Y = ara(y[0], y[1], t); return [...yz.nokta(u, Y, of(u, Y) + r * 0.6), r]; }), { dil: o.sev ? 4 : dil, mal, ag, ref: [0, 1, 0], kapak: [1, 1], uv: [1, tur * 6], enCok }); o.q = q;
}
// Asılı kangal: aynı eksende birkaç tur ip
export function kangal(o, { R = 0.045, r = 0.0045, tur = 4, mal, ag, enCok = 1, bas = 1 }) {
  if (o.sev > enCok) return; const n = o.sev ? 12 : 26, T = o.sev ? 1 : tur; for (let k = 0; k < T; k++) { const a = k * 2.3, q = R + r * 1.1 * Math.sin(a * 1.7), z = (k - (T - 1) / 2) * r * 1.5, e = o.sev ? 2 : 1; o.izgara((s, t) => { const A = s * 6.28318, B = -t * 6.28318, w = q + Math.cos(B) * r * e + 0.002 * Math.sin(A * 2 + a); return [Math.sin(A) * w, Math.cos(A) * w * bas, z + Math.sin(B) * r * e]; }, n, o.sev ? 4 : 6, { mal, ag, uv: [10, 1] }); }
}
// Topuz: kafaya sarılmış örgü (yakında üç kollu örgü, uzakta dolgu)
export function sarmaTopuz(o, p, r, mal, mal2, { tur = 2.3, egik = [0, 0, 0], ag = 'bas' } = {}) {
  o.yer({ p, r: egik }, () => { const R = r * (o.sev ? 1.1 : 0.8), q0 = o.q; if (o.sev === 1) o.q = 0.75; o.boru([-1, -0.75, -0.3, 0.25, 0.7, 0.93, 1].map((h) => [0, h * R * 0.86, 0, Math.sqrt(Math.max(0.0004, 1 - h * h)) * R]), { dil: 12, enaz: 6, mal, ag, uv: [3, 2] }); o.q = q0; if (o.sev) return;
    const f = (t) => { const a = t * tur * 6.28318, h = ara(-0.55, 0.72, t); return [Math.sin(a), h, Math.cos(a), Math.sqrt(1 - h * h * 0.9)]; }; orgu(o, (t) => { const [s, h, c, w] = f(t); return [s * w * r * 0.78, h * r * 0.86, c * w * r * 0.78]; }, (t) => { const [s, h, c, w] = f(t), L = Math.hypot(s * w, h, c * w); return [s * w / L, h / L, c * w / L]; }, () => r * 0.40, { bogum: tur * 5, n: Math.round(tur * 30), mal, mal2, ag, dil: 6, enCok: 1 }); });
}
export const yakin = (u) => Math.abs(isaretli(u)); // önden uzaklık (0 ön, 0.5 arka)
// Düzensiz taş: köşeli, kırık yüzlü; uv çatlak dokusuna göre ölçülür
export function tas(o, r, h, { mal, ag, tohum = 1, dil = 7, enCok = 3, uv = [0.8, 0.5] } = {}) {
  if (o.sev > enCok) return; const rs = (i) => { const v = Math.sin((i + tohum * 7.3) * 12.9898) * 43758.5453; return v - Math.floor(v); }, n = o.sev ? 5 : dil, H = [[0, 0.75], [0.3, 1], [0.68, 0.72], [1, 0.05]]; o.izgara((s, t, i, j) => { const k = i % n, a = -(k + 0.5 * (rs(k) - 0.5)) / n * 6.28318, q = r * H[j][1] * (0.78 + 0.44 * rs(k * 3 + j * 11)); return [Math.cos(a) * q + 0.12 * h * H[j][0] * (rs(50) - 0.5), h * (H[j][0] + (j > 0 && j < 3 ? 0.16 * (rs(k * 5 + j) - 0.5) : 0)), Math.sin(a) * q]; }, n, 3, { mal, ag, sert: true, uv });
}
// İşlenmemiş kristal: altı yüzlü, yüzleri eşit olmayan, ucu eğik; dibi yuvaya gömülür
export function cevher(o, r, h, { mal, ag, tohum = 1, enCok = 3 } = {}) {
  if (o.sev > enCok) return; const rs = (i) => { const v = Math.sin((i + tohum * 5.1) * 12.9898) * 43758.5453; return v - Math.floor(v); }, n = o.sev > 1 ? 4 : 6, ux = r * 0.5 * (rs(9) - 0.5), uz = r * 0.5 * (rs(8) - 0.5); o.izgara((s, t, i, j) => { const k = i % n, a = -k / n * 6.28318, q = [0.82, 1, 0.94, 0.02][j] * r * (0.82 + 0.32 * rs(k)), y = [-0.12, 0.1, 0.62 + 0.14 * (rs(k + 20) - 0.5), 1][j] * h; return [Math.cos(a) * q + ux * (j > 2 ? 1 : 0), y, Math.sin(a) * q + uz * (j > 2 ? 1 : 0)]; }, n, 3, { mal, ag, sert: true, uv: [0.5, 0.5] });
}
// Yanmış etek: alt kenarı düzensiz kemirilmiş, ucunda tel tel sarkan lif. kenar(s): 0-1 yanma payı eklenir
export function yanikEtek(o, yz, { u, ust, alt, dis = 0.09, nu = 24, nv = 11, off = 0.01, kat = 0.01, mal, arkaMal, ag, lif = 70, lifMal, tohum = 1 }) {
  const rs = (i) => { const v = Math.sin((i + tohum * 9.7) * 12.9898) * 43758.5453; return v - Math.floor(v); }, y1 = (s) => alt + dis * (0.42 + 0.3 * Math.sin(s * 9 + tohum * 2) + 0.2 * Math.sin(s * 23 + tohum) + 0.14 * Math.sin(s * 61 + tohum * 3)), P = (s, t, ek = 0) => { const U = ara(u[0], u[1], s), y = ara(ust, y1(s), t); return yz.nokta(U, y, (typeof off === 'function' ? off(U, y) : off) + ek + kat * Math.sin(s * 15 + 0.8 * Math.sin(t * 3 + tohum)) * t); };
  const NU = o.d(nu, 7); o.izgara((s, t) => P(s, 1 - t), NU, o.d(nv, 3), { mal, arkaMal, ag, cift: true, uvFn: (s, t, p) => [s * (u[1] - u[0]) * 11, p[1] / 0.13] }); if (o.sev) return; const uc = (s) => { const v = Math.min(NU - 1e-6, s * NU), k = Math.floor(v), A = P(k / NU, 1), B = P((k + 1) / NU, 1); return A.map((a, q) => ara(a, B[q], v - k) + (q === 1 ? 0.004 : 0)); }; // lif, örülmüş kenarın tam üstünden sarkar
  for (let i = 0; i < lif; i++) { const s = (i + rs(i)) / lif, l = 0.012 + 0.03 * rs(i + 90) ** 2, w = 0.0016 + 0.0024 * rs(i + 40), a = uc(s), nr = yz.dik(ara(u[0], u[1], s), y1(s)), k = (rs(i + 7) - 0.5) * 0.014, z = (rs(i + 17) - 0.5) * 0.01, c = uc(Math.min(1, s + 0.004)), dx = c[0] - a[0], dz = c[2] - a[2], L = Math.hypot(dx, dz) || 1; o.izgara((q, t) => { const e = w * (1 - 0.85 * t) * (2 * q - 1); return [a[0] + dx / L * e + k * t * t, a[1] - l * t, a[2] + dz / L * e + z * t * t]; }, 1, 2, { mal: lifMal || mal, ag, cift: true, nFn: () => nr }); }
}
// Dökümlü etek / pelerin: aşağı indikçe derinleşen, eşit olmayan pliler. alt(s): alt kenar yüksekliği (sayı ya da işlev), pli: metre
export function pliEtek(o, yz, { u, ust, alt, nu = 28, nv = 11, off = 0.01, pli = 0.012, frek = 7, mal, arkaMal, kenar, kenarEn = 0.01, ag, tohum = 0, uclar = [], tek = false }) {
  const af = typeof alt === 'function' ? alt : () => alt, of = typeof off === 'function' ? off : () => off, P = (s, t, ek = 0) => { const U = ara(u[0], u[1], s), y = ara(ust, af(s), t), f = s * frek * 6.28318 + tohum + 0.9 * Math.sin(s * 11 + tohum) + 0.5 * Math.sin(t * 2.4 + s * 5), h = Math.sin(f) + 0.28 * Math.sin(2 * f + 1); return yz.nokta(U, y, of(U, y) + ek + (o.sev > 1 ? 0.3 : 1) * pli * h * (0.12 + 0.88 * t ** 0.8)); };
  const N = o.d(nu, 7), H = o.d(nv, 3); for (const w of uclar) if (o.sev < 3) o.izgara((s, t) => { const S = ara(w.s[0], w.s[1], s) + 0.01 * (s - 0.5) * (1 - t), Y = ara(ust, w.alt + 0.012 * s, 1 - t); return P(S, (ust - Y) / (ust - af(S)), w.ek + 0.004 * Math.sin(s * 5 + t * 6)); }, o.d(5, 2), o.d(10, 3), { mal: w.mal, arkaMal: w.mal, ag: Object.assign((x, y, z) => ag(x, y, z), { etek: (ag.etek || 1) + w.ek * 2 }), cift: true, uv: [0.5, 2] }); // eteğe yatan kuşak uçları: aynı plilerle kıvrılır
  o.izgara((s, t) => P(s, 1 - t), N, H, { mal, arkaMal: tek ? undefined : arkaMal, ag, cift: !tek, uvFn: (s, t, p) => [s * (u[1] - u[0]) * 11, p[1] / 0.13] }); if (kenar && o.sev < 2) { const g = kenarEn / Math.max(0.1, Math.abs(ust - af(0.5))); o.izgara((s, t, i, j) => P(s, [1.002, 1 - g * 0.5, 1 - g][j], [0.0015, 0.0042, 0.0012][j]), N, 2, { mal: kenar, ag: ag.etek ? Object.assign((x, y, z) => ag(x, y, z), { etek: ag.etek + 0.012 }) : ag, uv: [9, 0.2] }); }
}
