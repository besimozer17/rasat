// ALYAR'ın görünen katmanı: kızıl yarlara oyulmuş kent, su kemeri ve dev çark, demir kubbeli limonluk, asma çatılar, çevrede kanyon.
// Çarpışma sim/haritalar/alyar.js'ten gelir; burada yalnız görüntü üretilir.
import { KATMAN as K } from './dokular.js';
import { renk, carp, karis } from './orgu.js';
import { merdiven, yuzey, yuzeyCapraz } from './yapi.js';
import { balkonKapisi, balkonlar } from './balkon.js';
import { duvarlar, serit, cember, halka, sandik, gecit, ip, arazi, tac, dipler, YUZLER, levhalar } from './susleme.js';
import * as V from '../sim/harita-ham.js';

const KUM = renk('#efb795'), KUMK = renk('#d18e70'), KERPIC = renk('#f0c3a4'), KIREC = renk('#f7efe2'), ACIK = renk('#f6ddbf'), KOYU = renk('#8a4a3a'), YARR = renk('#efa480'), AHSAP = renk('#b98a62'), DEMIR = renk('#4d5a58'), BAKIR = renk('#79b8a4'), TUNC = renk('#dba452');
const CIVIT = renk('#3f63a8'), SAFRAN = renk('#f0a63c'), TURKUAZ = renk('#2fb9a6'), NAR = renk('#c44a4a'), YESIL = renk('#c8e290'), YESIL2 = renk('#a2cc78'), YESIL3 = renk('#e6e79c'), MOR = renk('#d8609c'), SU = [0.16, 0.62, 0.64];
const SICAK = [1.2, 0.62, 0.16], SERIN = [0.10, 0.60, 0.52], FENER = [2.5, 1.35, 0.42];
export const TABELA = { A: '#d9821c', B: '#12917c', yazi: '#fff4e0', levha: '#7a3326', kenar: '#f0c47e', font: 'Georgia,serif', isik: ['#ffe9c8', 0.32] };
const vurgu = (x) => (x < -12 ? SAFRAN : x > 17 ? TURKUAZ : CIVIT), ahsap = (r, ek) => ({ k: K.ahsap, r, ...ek }), duz = (r, ek) => ({ k: K.duz, r, ...ek });
const GOVDE = [{ k: K.kumtasi, r: KUM }, { k: K.siva, r: KERPIC }, { k: K.siva, r: KIREC }];

const SANCAK = [['x', -6, 1, -20.8, 6, SAFRAN], ['x', -6, 1, -17, 6, SAFRAN], ['x', 16, -1, -25, 5.6, SAFRAN], ['x', 14, -1, 29, 3.4, TURKUAZ], ['x', 14, -1, 37, 3.4, TURKUAZ], ['x', -8, 1, 21, 3.6, TURKUAZ], ['x', -38, 1, -6.4, 6.2, NAR], ['x', -38, 1, 10.4, 6.2, NAR]]; // [eksen, düzlem, yön, u, y, renk]
let kapali = () => false;
export function alyarOr(o, r, t, dunya, olc) {
  const ek = { isiklar: [] }; const levha = levhalar(isaretler, t, SANCAK); kapali = (p) => levha(p) || balkonKapisi(p);
  olc('zemin', () => zeminler(o)); olc('yapi', () => V.YAPILAR.forEach((b, i) => bina(o, b, i, r, ek))); olc('balkon', () => cikmalar(o, r)); olc('kose', () => V.KOSELER.forEach((k) => pah(o, k)));
  olc('gecit', () => V.KEMERLER.forEach((k) => kapi(o, k, ek))); olc('kule', () => kule(o, ek)); olc('siper', () => siperler(o, r, ek));
  olc('ortu', () => { ortuler(o, r, ek); revak(o, ek); korkuluk(o, r); }); olc('kemer', () => { suKemeri(o, r); cark(o, r); }); olc('kubbe', () => camKubbe(o, r)); olc('asili', () => asili(o, ek, r)); olc('bitki', () => bitkiler(o, r, dunya)); olc('dis', () => cevre(o, r)); return ek;
}

// ---- parçalar
// Sarkan asma: üst kenardan aşağı dökülen yapraklar
function asma(o, f, u0, u1, y, boy, n, r, d = 0.05, cicek = MOR) {
  for (let i = 0; i < n; i++) { const u = u0 + r() * (u1 - u0), w = (u - u0) / (u1 - u0 || 1), B = boy * (0.35 + 0.65 * Math.abs(Math.sin(w * 7.3 + u0)) ) , h = r() * r() * B, b = 0.17 + r() * 0.13, k = r(), c = k < 0.13 && cicek ? cicek : carp(karis(YESIL2, k > 0.6 ? YESIL : YESIL3, r()), 0.72 + r() * 0.4); o.yaprak(f.W(u, y - h + 0.05, d + r() * 0.12), [f.n[0] + (r() - 0.5) * 0.8, 0.45, f.n[2] + (r() - 0.5) * 0.8], [(r() - 0.5) * 0.7 * Math.abs(f.t[0]) + 0.01, -1, (r() - 0.5) * 0.7 * Math.abs(f.t[2])], b, b * 0.8, { k: K.yaprak + 0.1, r: c, ao: 0.8 + r() * 0.2 }); }
}
function palmiye(o, x, y, z, H, r, R = 2.3) {
  const ex = (r() - 0.5) * 0.9, ez = (r() - 0.5) * 0.9, n = 5; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; o.cubuk([x + ex * a * a, y + H * a, z + ez * a * a], [x + ex * b * b, y + H * b, z + ez * b * b], 0.17 - a * 0.05, { k: K.kaya, r: renk('#e0b48c'), ao: 0.95, olc: 1 }, 7, 0.2 - b * 0.06); }
  const T = [x + ex, y + H, z + ez]; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + r() * 0.3, kk = i % 3 === 0 ? 0.75 : 0.25 + r() * 0.3, C = Math.cos(a), S = Math.sin(a), L = R * (0.8 + r() * 0.35), P = (f) => [T[0] + C * L * f, T[1] + Math.sin(f * 2.4) * L * kk * 0.55 - f * f * L * (0.75 - kk * 0.4), T[2] + S * L * f], c = carp(karis(YESIL2, YESIL, r()), 0.8 + r() * 0.3);
    for (let j = 0; j < 5; j++) { const f0 = j / 5, f1 = (j + 1) / 5, w0 = 0.34 * Math.sin((0.12 + f0 * 0.88) * 3.0), w1 = 0.34 * Math.sin((0.12 + f1 * 0.88) * 3.0), A = P(f0), B = P(f1); for (const e of [-1, 1]) { const D = [B[0] - S * e * w1, B[1] - 0.12, B[2] + C * e * w1], E = [A[0] - S * e * w0, A[1] - 0.12, A[2] + C * e * w0]; for (const q of [1, -1]) o.dortgen(A, B, D, E, [0, q, 0], { k: K.yaprak + 0.25, r: q > 0 ? c : carp(c, 0.7), ao: 1 }); } } }
}
function fener(o, ek, x, y, z, ust, c = SICAK) { if (ust > y) o.cubuk([x, ust, z], [x, y + 0.2, z], 0.014, { k: K.metal, r: DEMIR }, 3); o.donel(x, z, [[0.001, y - 0.26], [0.1, y - 0.2], [0.17, y], [0.1, y + 0.16]], 8, { k: K.duz, r: FENER, ao: 1 }, { duz: true }); o.donel(x, z, [[0.13, y + 0.15], [0.05, y + 0.27], [0.001, y + 0.3]], 8, { k: K.metal, r: TUNC }); ek.isiklar.push([x, y - 0.1, z, c]); }
function duvarFener(o, ek, f, u, y) { const c = f.W(u, 0, 0.36); f.kutu(u - 0.05, u + 0.05, y - 0.1, y + 0.36, 0, 0.03, { k: K.metal, r: DEMIR }); o.cubuk(f.W(u, y + 0.32, 0.02), f.W(u, y + 0.34, 0.36), 0.018, { k: K.metal, r: DEMIR }, 4); fener(o, ek, c[0], y, c[2], y + 0.34); }
// Sivri kemerli niş/pencere: koyu iç, açık taş çerçeve, ahşap kafes
function pencere(o, f, m, y, w, h, c, lit) {
  if (y > 3 && kapali(f.W(m, y + h / 2, 0))) return; const n = 4, T = duz(ACIK, { ao: 0.97 }), p = (t, e) => { const s = Math.abs(1 - 2 * t), yy = Math.sqrt(Math.max(0, 1 - s * s)) * 0.6 + (1 - s) * 0.4; return [m + (1 - 2 * t) * (w + e), y + h + yy * (w * 1.25 + e)]; };
  const ic = lit ? duz([1.95, 0.8, 0.16], { ao: 1 }) : duz(carp(c, 0.32), { ao: 0.95 }); f.duz(m - w, m + w, y, y + h, 0.012, ic); for (let i = 0; i < 2 * n; i++) { const A = p(i / (2 * n), 0), B = p((i + 1) / (2 * n), 0), C = p(i / (2 * n), 0.13), D = p((i + 1) / (2 * n), 0.13); o.dortgen(f.W(A[0], A[1], 0.012), f.W(B[0], B[1], 0.012), f.W(B[0], y + h, 0.012), f.W(A[0], y + h, 0.012), f.n, ic); o.dortgen(f.W(...A, 0.09), f.W(...B, 0.09), f.W(...D, 0.09), f.W(...C, 0.09), f.n, T); o.dortgen(f.W(...C, 0.09), f.W(...D, 0.09), f.W(...D, 0), f.W(...C, 0), [f.n[0] * 0.2, 1, f.n[2] * 0.2], T); }
  f.kutu(m - w - 0.13, m - w, y, y + h, 0, 0.09, T); f.kutu(m + w, m + w + 0.13, y, y + h, 0, 0.09, T); f.kutu(m - w - 0.22, m + w + 0.22, y - 0.13, y, 0, 0.16, T); for (const u of [-w * 0.45, 0, w * 0.45]) f.duz(m + u - 0.03, m + u + 0.03, y, y + h + w * (u ? 0.8 : 1.1), 0.05, ahsap(carp(c, 0.9))); f.duz(m - w, m + w, y + h * 0.48, y + h * 0.48 + 0.06, 0.055, ahsap(carp(c, 0.9)));
}
// Perdedeki sığ sivri niş: açık çerçeve, çini dolgu (çarpışma yüzünden taşmaz)
function nis(o, f, m, y, w, h, c) {
  const n = 4, T = duz(ACIK), I = { k: K.kumtasi, r: karis(KUMK, c, 0.16), olc: 5 }, p = (t, e) => { const s = Math.abs(1 - 2 * t), v = Math.sqrt(Math.max(0, 1 - s * s)) * 0.6 + (1 - s) * 0.4; return [m + (1 - 2 * t) * (w + e), y + h + v * (w * 1.25 + e)]; };
  f.duz(m - w, m + w, y, y + h, 0.004, I); for (let i = 0; i < 2 * n; i++) { const a = i / (2 * n), b = (i + 1) / (2 * n), A = p(a, 0), B = p(b, 0), C = p(a, 0.07), D = p(b, 0.07); o.dortgen(f.W(...A, 0.004), f.W(...B, 0.004), f.W(B[0], y + h, 0.004), f.W(A[0], y + h, 0.004), f.n, I); o.dortgen(f.W(...A, 0.03), f.W(...B, 0.03), f.W(...D, 0.03), f.W(...C, 0.03), f.n, T); }
  f.kutu(m - w - 0.07, m - w, y, y + h, 0, 0.03, T); f.kutu(m + w, m + w + 0.07, y, y + h, 0, 0.03, T); f.kutu(m - w - 0.07, m + w + 0.07, y - 0.07, y, 0, 0.03, T); const q = Math.min(w * 0.62, 0.3), v = y + h * 0.62; f.kutu(m - q, m + q, v - q, v + q, 0, 0.012, { k: K.cini });
}
function kapiKanadi(o, f, m, y, c) { const w = 0.6, h = 1.75; pencere(o, f, m, y + 0.02, w, h, c, false); f.duz(m - w, m + w, y, y + h, 0.03, ahsap(c)); f.kutu(m - 0.02, m + 0.02, y, y + h, 0.03, 0.05, ahsap(carp(c, 0.6))); for (const u of [m - w * 0.5, m + w * 0.5]) for (const q of [0.35, 1.05]) f.kutu(u - 0.17, u + 0.17, y + q, y + q + 0.5, 0.03, 0.055, ahsap(carp(c, 1.25)), 0.012); }
// Kabartma friz: dönüşümlü üçgenler
function friz(o, f, u0, u1, y, h, c) { f.kutu(u0, u1, y, y + h, 0, 0.05, duz(ACIK)); const n = Math.max(1, Math.round((u1 - u0) / 0.74)), a = (u1 - u0) / n; for (let i = 0; i < n; i++) { const u = u0 + a * i; o.ucg(f.W(u + 0.05, y + 0.06, 0.056), f.W(u + a - 0.05, y + 0.06, 0.056), f.W(u + a / 2, y + h - 0.06, 0.056), f.n, { k: K.metal, r: i % 2 ? c : KUMK }); } }

// ---- zemin
const ZK = { kum: K.cakil, tas: K.sakinDoseme, karo: K.karo, cim: K.sakinDoseme }, ZR = { kum: renk('#f0bd96'), tas: renk('#efc6a6'), karo: renk('#f7d8bc'), cim: renk('#e6e8cc') };
function zeminler(o) {
  for (const [x0, x1, z0, z1, y, m] of V.ZEMINLER) {
    o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: ZK[m], r: ZR[m], bol: 0.95 }); const teras = y === 4.6 || y === 1.6, d = teras ? 1.7 : 3.1;
    for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z0], [x1, z1], [1, 0, 0]]]) o.dortgen([a[0], y - d, a[1]], [b[0], y - d, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], n, { k: K.kumtasi, r: KUM, bol: 0.9 });
    if (Math.min(x1 - x0, z1 - z0) >= 4) serit(o, x0, x1, z0, z1, teras ? 0.22 : 0.42, y + 0.006, { k: K.kumtasi, r: carp(m === 'cim' ? KUM : KUMK, 0.95), bol: 0.8 });
  }
  const cz = (c, k = 1) => ({ k: K.metal, r: carp(c, k) }), koyu = { k: K.kumtasi, r: KUMK };
  // A: çarkın yer mozaiği · seyir taşı güneş gülü · B: oluk halkası · doğma alanı halkaları
  const [q0, q1, q2, q3] = V.BOLGELER.A.kurma, ax = (q0 + q1) / 2, az = (q2 + q3) / 2; cember(o, ax, az, 3.008, 4.9, 0.6, koyu); cember(o, ax, az, 3.01, 6.4, 0.25, cz(CIVIT, 0.9), 0, 1, 52); for (let i = 0; i < 24; i++) cember(o, ax, az, 3.009, 5.5, 0.9, cz(i % 2 ? SAFRAN : KIREC, 0.8), i / 24 + 0.004, (i + 1) / 24 - 0.004, 2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, b = (i + 0.5) / 16 * 6.283, c = (i + 1) / 16 * 6.283, P = (f, q) => [-5 + Math.cos(f) * q, 3.009, 2.6 + Math.sin(f) * q]; o.dortgen(P(a, 0.5), P(b, i % 2 ? 2.7 : 2.1), P(c, 0.5), P(b, 0.3), [0, 1, 0], cz(i % 2 ? CIVIT : SAFRAN, 0.85)); }
  const bx = 28, bz = 1.5; cember(o, bx, bz, 0.008, 5.2, 0.35, koyu, 0, 1, 48); cember(o, bx, bz, 0.01, 5.55, 0.55, { k: K.duz, r: carp(SU, 0.8), ao: 0.9 }, 0, 1, 48); cember(o, bx, bz, 0.008, 6.1, 0.35, koyu, 0, 1, 48); cember(o, 2.2, -33.6, 2.008, 2.6, 0.3, koyu); cember(o, 1, 32.4, 2.008, 2.6, 0.3, koyu); cember(o, 2.2, -33.6, 2.009, 2.95, 0.12, cz(NAR)); cember(o, 1, 32.4, 2.009, 2.95, 0.12, cz(CIVIT));
  // Dere Yatağı: ince su çizgisi, iki yanı taş
  const su = (x0, x1, z0, z1) => { const w = 0.3; o.dortgen([x0 - w, 0.007, z0 - (x1 - x0 > z1 - z0 ? w : 0)], [x1 + w, 0.007, z0 - (x1 - x0 > z1 - z0 ? w : 0)], [x1 + w, 0.007, z1 + (x1 - x0 > z1 - z0 ? w : 0)], [x0 - w, 0.007, z1 + (x1 - x0 > z1 - z0 ? w : 0)], [0, 1, 0], { k: K.kumtasi, r: KUMK, bol: 1 }); o.dortgen([x0, 0.012, z0], [x1, 0.012, z0], [x1, 0.012, z1], [x0, 0.012, z1], [0, 1, 0], { k: K.duz, r: SU, bol: 1.2, ao: 0.92 }); }; su(9.7, 10.5, -19.8, 6.6); su(10.5, 27.6, 6.1, 6.6);
  for (const [b, c] of [['A', SAFRAN], ['B', TURKUAZ]]) { const [x0, x1, z0, z1] = V.BOLGELER[b].kurma, y = b === 'A' ? 3 : 0; serit(o, x0, x1, z0, z1, 0.17, y + 0.018, duz(c, { bol: 0.8 })); serit(o, x0 + 0.25, x1 - 0.25, z0 + 0.25, z1 - 0.25, 0.07, y + 0.018, duz(KIREC, { bol: 0.8 })); }
  for (const m of V.MERDIVENLER) merdiven(o, m, K.sakinDoseme, { ust: renk('#f2cdae'), tas: ACIK, task: carp(KUMK, 0.95), yan: K.kumtasi });
}

// ---- yapılar
function bina(o, b, no, r, ek) {
  const G = GOVDE[b.ton], kaya = b.cati === 'kaya', c0 = [CIVIT, TURKUAZ, NAR][no % 3]; let lamba = 0;
  duvarlar(o, b, (f, u0, u1, d, bas, son) => {
    const y0 = d.alt, y1 = b.y, t0 = d.ust, en = u1 - u0, zemin = d.tur === 'zemin' || d.tur === 'merdiven', orta = f.W((u0 + u1) / 2, 0, 0), c = karis(vurgu(orta[0]), c0, 0.0);
    if (d.tur === 'dis') { f.duz(u0, u1, -6, y1, 0, kaya ? { k: K.yar, r: YARR, bol: 4, ao: 0.95 } : { ...G, bol: 3, ao: 0.95 }); return; }
    if (kaya && zemin) { // oyma yar: altı işlenmiş yüz, üstü ham katman
      const k = Math.min(y1, t0 + 3.2); f.duz(u0, u1, y0, k, 0, { k: K.kumtasi, r: KUM, bol: 0.9 }); f.duz(u0, u1, k, y1, 0, { k: K.yar, r: YARR, bol: 1.4 }); f.kutu(u0, u1, y0, t0 + 0.42, 0, 0.07, { k: K.kumtasi, r: KUMK }, 0.02); if (en > 2) friz(o, f, u0, u1, t0 + 3.0, 0.42, c); f.kutu(u0, u1, t0 + 3.42, t0 + 3.56, 0, 0.13, duz(ACIK));
      const n = Math.max(1, Math.floor(en / 3.4)), a = en / n; for (let i = 0; i <= n; i++) { const m = Math.min(u1 - 0.22, Math.max(u0 + 0.22, u0 + a * i)); if (en > 2) { f.kutu(m - 0.22, m + 0.22, t0 + 0.42, t0 + 3.0, 0, 0.1, { k: K.kumtasi, r: ACIK }, 0.02); } } for (let i = 0; i < n && a > 2; i++) { const m = u0 + a * (i + 0.5); if (t0 + 6 < y1) pencere(o, f, m, t0 + 4.2, 0.42, 0.95, c, (i + no) % 3 === 0); if (d.tur === 'zemin' && (i + no) % 4 === 1) kapiKanadi(o, f, m, t0, c); else if (lamba < 4 && i % 2 === 0) { lamba++; duvarFener(o, ek, f, m, t0 + 2.3); } }
      return;
    }
    f.duz(u0, u1, y0, Math.min(y1, t0 + 3), 0, { ...G, bol: 0.95, kir: zemin && b.ton ? t0 : undefined }); if (t0 + 3 < y1) f.duz(u0, u1, t0 + 3, y1, 0, { ...G, bol: 1.4 }); if (!zemin) { const n = Math.floor(en / 3); for (let i = 0; i < n; i++) if (y1 - y0 > 2.6) pencere(o, f, u0 + en / n * (i + 0.5), y0 + 0.8, 0.36, 0.7, c, false); f.kutu(u0, u1, y1 - 0.2, y1, 0, 0.12, duz(ACIK)); return; }
    f.duz(u0, u1, y0, t0 + 0.95, 0.03, { k: K.kumtasi, r: b.ton ? carp(KUM, 0.95) : KUMK, bol: 0.7 }); f.kutu(u0, u1, t0 + 0.95, t0 + 1.05, 0, 0.06, duz(ACIK));
    const n = Math.max(1, Math.floor(en / 2.9)), a = en / n, kapilar = []; if (d.tur === 'zemin' && en > 4) for (let i = 0; i < n; i++) if ((i + no) % 3 === 1) { kapilar.push(u0 + a * (i + 0.5)); kapiKanadi(o, f, u0 + a * (i + 0.5), t0, c); }
    if (y1 > t0 + 3.6 && en > 1) { if (b.ton === 0 || no % 2) friz(o, f, u0, u1, t0 + 2.95, 0.36, c); else f.kutu(u0, u1, t0 + 2.98, t0 + 3.14, 0, 0.08, duz(ACIK)); }
    if (en > 1.6) for (let i = 0; i < n; i++) { const m = u0 + a * (i + 0.5); for (let y = t0 + 3.75, k = 0; y + 1.55 < y1 - 0.4; y += 2.5, k++) pencere(o, f, m, y, 0.38, 0.85, c, (i * 5 + k * 3 + no) % 4 === 0); }
    if (b.ton && en > 2) for (let u = u0 + 0.5; u < u1 - 0.3; u += 0.95) o.cubuk(f.W(u, y1 - 0.62, 0), f.W(u, y1 - 0.62, 0.42), 0.075, ahsap(AHSAP), 6); // duvardan çıkan hatıllar
    f.kutu(u0, u1, y1 - 0.24, y1, 0, 0.14, duz(b.ton === 2 ? KIREC : ACIK)); if (en > 2.2 && lamba < 4) { lamba++; duvarFener(o, ek, f, Math.min(u1 - 0.4, kapilar[0] !== undefined ? kapilar[0] + 1.05 : u0 + en * 0.5), t0 + 2.3); }
    if (en > 3 && b.cati === 'teras') asma(o, f, u0 + 0.3 + r() * en * 0.3, u1 - 0.3 - r() * en * 0.3, y1 + 0.35, Math.min(3.4, y1 - t0 - 2.6), Math.round(Math.min(84, en * 11)), r, 0.12, [MOR, SAFRAN, null][no % 3]);
    if (kapilar.length && r() < 0.6 && en > 5) tente(o, f, kapilar[0], t0 + 2.95, 1.2, 1.1, c);
  });
  cati(o, b, no, r, G, c0);
}
function tente(o, f, m, y, w, d, c) { const S = { k: K.kumas + 0.25, r: c, ao: 0.97, uv: [[0, 0], [w, 0], [w, 0.6], [0, 0.6]] }, y2 = y - 0.4, A = f.W(m - w, y, 0.02), B = f.W(m + w, y, 0.02), C = f.W(m + w, y2, d), D = f.W(m - w, y2, d); o.dortgen(A, B, C, D, [f.n[0] * 0.3, 1, f.n[2] * 0.3], S); o.dortgen(A, B, C, D, [0, -1, 0], { ...S, ao: 0.7 }); for (const nn of [f.n, f.n.map((v) => -v)]) o.dortgen(f.W(m - w, y2, d), f.W(m + w, y2, d), f.W(m + w, y2 - 0.2, d), f.W(m - w, y2 - 0.2, d), nn, { ...S, uv: [[0, 0], [w, 0], [w, 0.1], [0, 0.1]] }); for (const u of [m - w + 0.04, m + w - 0.04]) o.cubuk(f.W(u, y2, d - 0.02), f.W(u, y2, 0), 0.02, ahsap(AHSAP), 4); }
// Balkonlar: oyma taş çıkma, ahşap kafes korkuluk, altından asma sarkar
function cikmalar(o, r) {
  const A = ahsap(AHSAP, { ao: 0.96 }), c = (b) => vurgu((b.x0 + b.x1) / 2);
  balkonlar(o, { doseme: { k: K.kumtasi, r: ACIK, bol: 1 }, direk: ahsap(KOYU), dikme: A, orta: A, kupeste: ahsap(KOYU, { pah: 0.012 }), payanda: { k: K.kumtasi, r: KUMK, pah: 0.03 } },
    { cerceve: duz(ACIK), kanat: (b) => ahsap(c(b), { ao: 0.92 }), cam: duz([1.7, 0.78, 0.2], { ao: 1 }) },
    (o, b, f, u0, u1, d) => { f.duz(u0, u1, b.y - 0.15, b.y - 0.05, d + 0.004, { k: K.metal, r: c(b), ao: 0.97 }); asma(o, f, u0 + 0.1, u1 - 0.1, b.y - 0.1, 0.55, 26, r, d - 0.02, MOR); });
}
function cati(o, b, no, r, G, c) {
  const { x0, x1, z0, z1, y } = b, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, S = { ...G, ao: 0.97 };
  if (b.cati === 'kaya') return yar(o, b, r);
  o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: K.siva, r: KERPIC, ao: 0.9 });
  const dis = b.cati === 'siper', h = dis ? 0.35 : 0.55; for (const [a, e, g, k] of [[x0, x1, z0, z0 + 0.3], [x0, x1, z1 - 0.3, z1], [x0, x0 + 0.3, z0 + 0.3, z1 - 0.3], [x1 - 0.3, x1, z0 + 0.3, z1 - 0.3]]) { o.kutu(a, e, y, y + h, g, k, S, 0.03, 'xXyYzZ'); const yat = e - a > k - g, L = yat ? e - a : k - g, n = Math.max(1, Math.round(L / 0.95)); if (dis || no % 2) for (let i = 0; i < n; i++) { const u = (yat ? a : g) + L * (i + 0.5) / n; o.kutu(yat ? u - 0.24 : a, yat ? u + 0.24 : e, y + h, y + h + 0.42, yat ? g : u - 0.24, yat ? k : u + 0.24, S, 0.03); } }
  if (b.cati === 'kubbe') { const R = Math.min(w, d) * 0.36, k = y + 0.9; o.donel(mx, mz, [[R + 0.25, y], [R + 0.25, k - 0.1], [R + 0.4, k], [R + 0.1, k + 0.05]], 12, S, { duz: true }); const p = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI / 2; p.push([Math.max(0.001, Math.cos(a) * R * (1 + 0.06 * Math.sin(a * 2))), k + Math.sin(a) * R * 1.18]); } o.donel(mx, mz, p, 20, { k: K.metal, r: [TURKUAZ, KIREC, CIVIT][no % 3], ao: 1 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; for (let j = 0; j < 8; j += 2) o.cubuk([mx + Math.cos(a) * p[j][0] * 1.01, p[j][1], mz + Math.sin(a) * p[j][0] * 1.01], [mx + Math.cos(a) * p[j + 2 > 9 ? 9 : j + 2][0] * 1.01, p[j + 2 > 9 ? 9 : j + 2][1], mz + Math.sin(a) * p[j + 2 > 9 ? 9 : j + 2][0] * 1.01], 0.05, { k: K.metal, r: TUNC, ao: 1 }, 4); } o.donel(mx, mz, [[0.16, k + R * 1.17], [0.06, k + R * 1.17 + 0.4], [0.18, k + R * 1.17 + 0.6], [0.001, k + R * 1.17 + 1.3]], 8, { k: K.metal, r: TUNC, ao: 1 }); }
  else if (b.cati === 'teras') { // çatı bahçesi: çardak ya da palmiye + çalılar
    if (Math.min(w, d) > 4 && no % 2) palmiye(o, mx + (r() - 0.5) * w * 0.4, y, mz + (r() - 0.5) * d * 0.4, 3.4 + r() * 1.6, r); else if (Math.min(w, d) > 4) { const q = 1.7, H = y + 2.6; for (const a of [-q, q]) for (const e of [-q, q]) o.cubuk([mx + a, y, mz + e], [mx + a, H, mz + e], 0.08, ahsap(AHSAP, { ao: 1 }), 5); for (let i = -4; i <= 4; i++) o.kutu(mx + i * 0.46 - 0.05, mx + i * 0.46 + 0.05, H, H + 0.12, mz - q - 0.4, mz + q + 0.4, ahsap(AHSAP, { ao: 1 }), 0, 'xXyYzZ'); for (let i = 0; i < 60; i++) { const a = r() * 6.28; o.yaprak([mx + (r() - 0.5) * 4, H + 0.12 + r() * 0.2, mz + (r() - 0.5) * 4], [r() - 0.5, 1, r() - 0.5], [Math.cos(a), -0.1, Math.sin(a)], 0.45, 0.38, { k: K.yaprak + 0.25, r: r() < 0.2 ? MOR : karis(YESIL2, YESIL, r()), ao: 1 }); } }
    for (let i = 0; i < 4; i++) { const e = r() < 0.5, x = e ? x0 + 0.8 + r() * (w - 1.6) : r() < 0.5 ? x0 + 0.7 : x1 - 0.7, z = e ? (r() < 0.5 ? z0 + 0.7 : z1 - 0.7) : z0 + 0.8 + r() * (d - 1.6); tac(o, [x, y + 0.75, z], 0.6 + r() * 0.35, 0.8, 26, r, [YESIL2, YESIL, i === 1 ? MOR : YESIL3], 0.34); }
  }
}
// Yekpare yar: çatı çizgisinin üstünde kademe kademe geri çekilen katmanlı kaya
function yar(o, b, r) {
  const { x0, x1, z0, z1, y } = b; let P = [x0, x1, z0, z1], h = y - 0.02; const n = 4; const dis = [x0 < -35 ? 0 : 1, x1 > 33 ? 0 : 1, z0 < -40 ? 0 : 1, 1]; // haritaya bakan yanlarda daha çok çekilir
  for (let i = 0; i < n; i++) { const H = 1.4 + r() * 2.6, g = [0.25 + r() * 0.9, 0.25 + r() * 0.9, 0.25 + r() * 0.9, 0.25 + r() * 0.9].map((v, k) => v * (i ? 1 : 0.5) * (dis[k] ? 1 : 0.3)); const Q = [P[0] + g[0], P[1] - g[1], P[2] + g[2], P[3] - g[3]]; if (Q[1] - Q[0] < 1.5 || Q[3] - Q[2] < 1.5) break; o.dortgen([P[0], h, P[2]], [P[1], h, P[2]], [P[1], h, P[3]], [P[0], h, P[3]], [0, 1, 0], { k: K.kaya, r: renk('#f0a078'), ao: 0.95, olc: 6 });
    const adim = 2.6; for (const [ax, sb, yn, a, e] of YUZLER({ x0: Q[0], x1: Q[1], z0: Q[2], z1: Q[3] })) { const f = yuzey(o, ax, sb, yn), m = Math.max(1, Math.round((e - a) / adim)); let p0 = 0, q0 = 0; for (let j = 0; j < m; j++) { const u = a + (e - a) * j / m, v = a + (e - a) * (j + 1) / m, son = j === m - 1, p1 = son ? 0 : (r() - 0.6) * 0.8, q1 = son ? -0.35 : -0.35 - r() * 0.7; if (!j) q0 = -0.35; const A = f.W(u, h, p0), B = f.W(v, h, p1), C = f.W(v, h + H, q1), D = f.W(u, h + H, q0), nn = [f.n[0] - f.t[0] * (p1 - p0) / (v - u), 0.25, f.n[2] - f.t[2] * (p1 - p0) / (v - u)]; o.ucg(A, B, C, nn, { k: K.yar, r: carp(YARR, 0.92 + r() * 0.16), ao: 1 }); o.ucg(A, C, D, nn, { k: K.yar, r: carp(YARR, 0.92 + r() * 0.16), ao: 1 }); p0 = p1; q0 = q1; } }
    P = [Q[0] + 0.25, Q[1] - 0.25, Q[2] + 0.25, Q[3] - 0.25]; h += H - 0.03; }
  o.dortgen([P[0], h, P[2]], [P[1], h, P[2]], [P[1], h, P[3]], [P[0], h, P[3]], [0, 1, 0], { k: K.kaya, r: renk('#f0a078'), ao: 1, olc: 6 });
}

// ---- pahlı köşe, kapı, güvercin kulesi
function pah(o, [x, z, a, b, y0, y1, ton]) {
  const u = Math.hypot(a, b), n = [Math.sign(a) * Math.abs(b) / u, 0, Math.sign(b) * Math.abs(a) / u], f = yuzeyCapraz(o, [x + a, z], [x, z + b], n), G = GOVDE[ton]; f.duz(0, u, y0, y1, 0, { ...G, bol: 0.9 }); f.duz(0, u, y0, y0 + 0.95, 0.03, { k: K.kumtasi, r: ton ? KUM : KUMK, bol: 0.7 }); f.kutu(0, u, y0 + 0.95, y0 + 1.05, 0, 0.06, duz(ACIK)); if (y1 > y0 + 3.5) friz(o, f, 0, u, y0 + 2.95, 0.36, vurgu(x)); f.kutu(-0.04, u + 0.04, y1 - 0.24, y1, 0, 0.14, duz(ACIK)); o.ucg([x + a, y1, z], [x, y1, z + b], [x, y1, z], [0, 1, 0], { k: K.siva, r: KERPIC, ao: 1 });
}
function kapi(o, k, ek) {
  const c = k.ad === 'A' ? SAFRAN : k.ad === 'B' ? TURKUAZ : CIVIT, g = gecit(o, k, { govde: { k: K.kumtasi, r: KUM, bol: 0.8 }, kusak: duz(ACIK), kusak2: { k: K.duz, r: KUMK }, ic: { k: K.kumtasi, r: KUMK }, vurgu: { k: K.duz, r: c }, ayak: { k: K.kumtasi, r: KUMK } });
  const L = g.a1 - g.a0, n = Math.max(3, Math.round(L / 0.95)); for (let i = 0; i < n; i++) { const u = g.a0 + L * (i + 0.5) / n, A = g.P(u - 0.25, k.ust, g.d0 + 0.05), B = g.P(u + 0.25, k.ust, g.d1 - 0.05); o.kutu(Math.min(A[0], B[0]), Math.max(A[0], B[0]), k.ust, k.ust + 0.5, Math.min(A[2], B[2]), Math.max(A[2], B[2]), { k: K.kumtasi, r: KUM, ao: 1 }, 0.04); }
  for (const [d, yn] of [[g.d0, -1], [g.d1, 1]]) { const f = yuzey(o, g.x ? 'x' : 'z', d, yn); if (k.ust - g.tepe > 1.4) friz(o, f, g.a0, g.a1, k.ust - 0.66, 0.36, c); for (const u of [g.a0 + 0.2, g.a1 - 0.2]) f.kutu(u - 0.17, u + 0.17, g.tepe + 0.1, g.tepe + 0.44, 0, 0.05, { k: K.cini }); } for (const e of [g.d0 - 0.45, g.d1 + 0.45]) ek.isiklar.push([...g.P(g.orta, g.tepe - 0.15, e), SICAK]); const p = g.P(g.orta, 0, g.dm); fener(o, ek, p[0], g.tepe - 0.42, p[2], g.tepe);
}
function kule(o, ek) {
  const { x, z, r: R, y1 } = V.KULE, G = { k: K.siva, r: KIREC, bol: 1 }; o.donel(x, z, [[R, -1], [R, 1], [R, 3], [R, 6], [R, 9], [R, y1]], 24, G); const kus = (y, h, g, s) => o.donel(x, z, [[R + 0.001, y], [R + g, y], [R + g, y + h], [R + 0.001, y + h + 0.03]], 24, s); kus(0, 1, 0.05, { k: K.kumtasi, r: KUM }); kus(3, 0.4, 0.07, { k: K.kumtasi, r: KUMK }); kus(6.3, 0.2, 0.12, duz(ACIK)); kus(6.5, 0.5, 0.04, { k: K.cini }); kus(7.0, 0.16, 0.12, duz(ACIK)); kus(y1 - 0.4, 0.4, 0.25, duz(ACIK));
  for (let s = 0; s < 3; s++) for (let i = 0; i < 16; i++) { const a = (i + (s % 2) * 0.5) / 16 * 6.283, C = Math.cos(a), S = Math.sin(a), y = 7.9 + s * 1.35, P = (u, v) => [x + C * (R + 0.01) - S * u, v, z + S * (R + 0.01) + C * u], w = 0.24; o.dortgen(P(-w, y), P(w, y), P(w, y + 0.5), P(-w, y + 0.5), [C, 0, S], duz(carp(KOYU, 0.4), { ao: 1 })); o.ucg(P(-w, y + 0.5), P(w, y + 0.5), P(0, y + 0.86), [C, 0, S], duz(carp(KOYU, 0.4), { ao: 1 })); const Q = (u, v, d) => [x + C * (R + d) - S * u, v, z + S * (R + d) + C * u]; o.dortgen(Q(-0.34, y - 0.02, 0.02), Q(0.34, y - 0.02, 0.02), Q(0.34, y - 0.02, 0.26), Q(-0.34, y - 0.02, 0.26), [0, 1, 0], duz(ACIK, { ao: 1 })); o.dortgen(Q(-0.34, y - 0.12, 0.26), Q(0.34, y - 0.12, 0.26), Q(0.34, y - 0.02, 0.26), Q(-0.34, y - 0.02, 0.26), [C, 0, S], duz(ACIK, { ao: 1 })); }
  const p = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; p.push([Math.max(0.001, Math.cos(a) * (R + 0.05) * (1 + 0.07 * Math.sin(a * 2))), y1 + Math.sin(a) * R * 1.25]); } o.donel(x, z, p, 24, { k: K.metal, r: TURKUAZ, ao: 1 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; for (let j = 0; j < 10; j += 2) o.cubuk([x + Math.cos(a) * p[j][0] * 1.01, p[j][1], z + Math.sin(a) * p[j][0] * 1.01], [x + Math.cos(a) * p[j + 2][0] * 1.01, p[j + 2][1], z + Math.sin(a) * p[j + 2][0] * 1.01], 0.07, { k: K.metal, r: TUNC, ao: 1 }, 4); } const T = y1 + R * 1.24; o.donel(x, z, [[0.25, T], [0.08, T + 0.5], [0.3, T + 0.85], [0.08, T + 1.2], [0.001, T + 2.4]], 8, { k: K.metal, r: TUNC, ao: 1 });
  ek.isiklar.push([x + 1, 2.4, z + R + 0.6, SICAK], [x - R - 0.6, 5.2, z + 1, SICAK]);
}

// ---- siperler
function siperler(o, r, ek) {
  for (const s of V.SIPERLER) {
    const { y, h } = s, x = s.r ? s.x : (s.x0 + s.x1) / 2, z = s.r ? s.z : (s.z0 + s.z1) / 2, Y = y + h, c = vurgu(x), yat = !s.r && s.x1 - s.x0 > s.z1 - s.z0, yuzler = s.r ? [] : yat ? [['x', s.z0, -1], ['x', s.z1, 1]] : [['z', s.x0, -1], ['z', s.x1, 1]], a = yat ? s.x0 : s.z0, b = yat ? s.x1 : s.z1;
    if (s.tur === 'kasa') sandik(o, s, renk('#f0cc9c'), renk('#cf9a68'), { k: K.duz, r: c });
    else if (s.tur === 'blok' || s.tur === 'saksi') { const sk = s.tur === 'saksi'; o.kutu(s.x0 + 0.02, s.x1 - 0.02, y, Y - 0.14, s.z0 + 0.02, s.z1 - 0.02, { k: K.kumtasi, r: sk ? KIREC : KUM, bol: 0.6 }, 0.03); for (const [ax, sb, yn] of yuzler) yuzey(o, ax, sb, yn).kutu(a + 0.2, b - 0.2, y + 0.68, y + 0.94, -0.02, 0.006, { k: K.cini, r: karis([1, 1, 1], c, 0.2) });
      if (!sk) o.kutu(s.x0, s.x1, Y - 0.14, Y, s.z0, s.z1, duz(ACIK), 0.035); else { const w = 0.12; for (const [p, q, e, g] of [[s.x0, s.x1, s.z0, s.z0 + w], [s.x0, s.x1, s.z1 - w, s.z1], [s.x0, s.x0 + w, s.z0 + w, s.z1 - w], [s.x1 - w, s.x1, s.z0 + w, s.z1 - w]]) o.kutu(p, q, Y - 0.14, Y, e, g, duz(ACIK), 0.02); o.dortgen([s.x0, Y - 0.07, s.z0], [s.x1, Y - 0.07, s.z0], [s.x1, Y - 0.07, s.z1], [s.x0, Y - 0.07, s.z1], [0, 1, 0], { k: K.kaya, r: KOYU }); for (let i = 0; i < (b - a) * 60; i++) { const f = r() * 6.28, q = 0.16 + r() * 0.16; o.yaprak([s.x0 + 0.15 + r() * (s.x1 - s.x0 - 0.3), Y - 0.08, s.z0 + 0.15 + r() * (s.z1 - s.z0 - 0.3)], [Math.cos(f), 0.6, Math.sin(f)], [Math.cos(f) * 0.6, 1, Math.sin(f) * 0.6], q, q * 0.5, { k: K.yaprak, r: r() < 0.25 ? MOR : karis(YESIL2, YESIL, r()), ao: 0.95 }); } } }
    else if (s.tur === 'perde') { // oyma taş perde: kenar pervazı, sivri kemerli kör nişler, renkli çini kuşak
      o.kutu(s.x0 + 0.04, s.x1 - 0.04, y, Y - 0.2, s.z0 + 0.04, s.z1 - 0.04, { k: K.kumtasi, r: KUM, bol: 0.7 }); o.kutu(s.x0, s.x1, y, y + 0.34, s.z0, s.z1, { k: K.kumtasi, r: KUMK }, 0.02); o.kutu(s.x0, s.x1, Y - 0.2, Y, s.z0, s.z1, duz(ACIK), 0.05); const n = Math.max(1, Math.round((b - a) / 1.3)), q = (b - a) / n; for (const [ax, sb, yn] of yuzler) { const f = yuzey(o, ax, sb - yn * 0.04, yn); f.kutu(a + 0.04, b - 0.04, Y - 0.62, Y - 0.3, 0, 0.03, { k: K.cini, r: karis([1, 1, 1], c, 0.15) }); for (let i = 0; i <= n; i++) { const m = Math.min(b - 0.14, Math.max(a + 0.14, a + q * i)); f.kutu(m - 0.1, m + 0.1, y + 0.34, Y - 0.62, 0, 0.04, duz(ACIK)); } for (let i = 0; i < n; i++) { const m = a + q * (i + 0.5), w = q * 0.27; nis(o, f, m, y + 0.62, w, Y - 1.05 - w * 1.25 - y - 0.62, c); } } }
    else if (s.tur === 'kup') { const q = s.r, P = [[q * 0.5, y], [q * 0.72, y + h * 0.12], [q * 0.98, y + h * 0.42], [q, y + h * 0.58], [q * 0.86, y + h * 0.78], [q * 0.5, y + h * 0.9], [q * 0.62, Y], [q * 0.5, Y], [q * 0.42, Y - 0.12], [0.001, Y - 0.14]]; o.donel(x, z, P, 18, { k: K.siva, r: renk('#e08d62'), kir: y }); for (const [e, g, k] of [[0.46, 0.99, c], [0.60, 0.995, KIREC]]) o.donel(x, z, [[q * g, y + h * e], [q * (g + 0.012), y + h * e + 0.01], [q * (g + 0.012), y + h * e + 0.16], [q * (g - 0.02), y + h * e + 0.18]], 18, { k: K.metal, r: k }); for (const a2 of [0.6, 3.74]) halka(o, [x + Math.cos(a2) * q * 0.82, y + h * 0.82, z + Math.sin(a2) * q * 0.82], 0.16, 0.045, [Math.cos(a2), 0, Math.sin(a2)], [0, 1, 0], { k: K.siva, r: renk('#e08d62') }, 10); }
    else if (s.tur === 'dikit') { const q = s.r, p = [[q, y], [q * 0.97, y + h * 0.18], [q * 0.84, y + h * 0.3], [q * 0.92, y + h * 0.42], [q * 0.78, y + h * 0.6], [q * 0.88, y + h * 0.74], [q, y + h * 0.84], [q * 0.9, Y], [q * 0.4, Y + 0.18], [0.001, Y + 0.2]]; o.donel(x, z, p, 11, { k: K.yar, r: YARR, olc: 6 }, { duz: true, faz: x }); if (x === 28.6) dev(o, x, z, Y, r); else { tac(o, [x, Y + 0.35, z], q * 0.75, 0.6, 60, r, [YESIL2, YESIL, MOR], 0.36); } }
    else if (s.tur === 'kuyu') { const q = s.r, F = { faz: 0.13 }; o.donel(x, z, [[q, y], [q, y + 0.25], [q - 0.07, y + 0.3], [q - 0.07, Y - 0.2], [q, Y - 0.16], [q, Y], [q - 0.4, Y], [q - 0.42, Y - 0.25]], 24, { k: K.kumtasi, r: KIREC, kir: y }, F); o.donel(x, z, [[q - 0.065, y + 0.42], [q - 0.05, y + 0.43], [q - 0.05, Y - 0.32], [q - 0.065, Y - 0.31]], 24, { k: K.cini }, F); o.donel(x, z, [[q - 0.4, Y - 0.16], [0.001, Y - 0.16]], 24, duz(SU, { ao: 1 }), F); // ince ayaklı kubbecik (baş üstünde)
      for (let i = 0; i < 4; i++) { const a2 = i * 1.571 + 0.785; o.cubuk([x + Math.cos(a2) * (q - 0.2), Y, z + Math.sin(a2) * (q - 0.2)], [x + Math.cos(a2) * (q - 0.2), Y + 2, z + Math.sin(a2) * (q - 0.2)], 0.07, { k: K.metal, r: TUNC }, 6); } halka(o, [x, Y + 2.05, z], q - 0.2, 0.09, [1, 0, 0], [0, 0, 1], { k: K.metal, r: TUNC, ao: 1 }, 20); for (let i = 0; i < 8; i++) { const a2 = i / 8 * 6.283, P = (f) => [x + Math.cos(a2) * (q - 0.2) * Math.cos(f), Y + 2.05 + Math.sin(f) * 1.35, z + Math.sin(a2) * (q - 0.2) * Math.cos(f)]; for (let j = 0; j < 4; j++) o.cubuk(P(j / 4 * 1.571), P((j + 1) / 4 * 1.571), 0.04, { k: K.metal, r: TUNC, ao: 1 }, 4); } o.donel(x, z, [[0.001, Y + 3.3], [0.2, Y + 3.5], [0.001, Y + 3.9]], 8, { k: K.metal, r: TUNC, ao: 1 }); }
    else if (s.tur === 'hali') { const n = 5, q = h / n; for (let i = 0; i < n; i++) { const g = (i * 7 % 3) * 0.03, k = [NAR, CIVIT, SAFRAN, TURKUAZ, NAR][i]; o.kutu(s.x0 + g, s.x1 - g, y + q * i, y + q * (i + 1) - 0.015, s.z0 + g, s.z1 - g, { k: K.kumas, r: carp(k, 1.1), uv: undefined }, 0.05); } o.dortgen([s.x0 + 0.15, Y - 0.005, s.z0 + 0.15], [s.x1 - 0.15, Y - 0.005, s.z0 + 0.15], [s.x1 - 0.15, Y - 0.005, s.z1 - 0.15], [s.x0 + 0.15, Y - 0.005, s.z1 - 0.15], [0, 1, 0], { k: K.cini, r: [1.1, 0.8, 0.7] }); }
  }
}
// Limonluğun ortasındaki dev ağaç: gövdesi kaya dikitinden çıkar, tacı kubbenin altında
function dev(o, x, z, Y, r) {
  const g = { k: K.kaya, r: renk('#c79a78'), olc: 1.6, ao: 0.95 }; o.donel(x, z, [[1.05, Y - 0.6], [0.72, Y + 0.3], [0.5, Y + 1.6], [0.42, Y + 3.2]], 10, g); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; o.cubuk([x + Math.cos(a) * 0.55, Y + 0.3, z + Math.sin(a) * 0.55], [x + Math.cos(a) * 1.05, Y - 1.5, z + Math.sin(a) * 1.05], 0.16, g, 5, 0.06); }
  const R = [YESIL2, YESIL, YESIL, YESIL3]; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + r() * 0.4, u = 2.6 + r() * 1.7, p = [x + Math.cos(a) * u, Y + 4.4 + r() * 2.2, z + Math.sin(a) * u]; o.cubuk([x, Y + 2.2 + i * 0.12, z], p, 0.24, g, 6, 0.09); tac(o, p, 1.75 + r() * 0.5, 0.66, 150, r, i % 4 === 1 ? [YESIL2, YESIL, MOR] : R, 0.5); } tac(o, [x, Y + 6.8, z], 2.2, 0.7, 190, r, R, 0.5);
}

// ---- örtüler: Asma Tüneli ve iki taş köprü; çark altı revak; güney korkuluk
function ortuler(o, r, ek) {
  for (const q of V.ORTULER) {
    if (q.ad === 'asma') { o.kutu(q.x0, q.x1, q.y, q.ust, q.z0, q.z1, ahsap(AHSAP, { bol: 1.2 }), 0, 'xXyYzZ'); for (let x = q.x0 + 0.3; x < q.x1; x += 1.1) o.kutu(x - 0.09, x + 0.09, q.y - 0.2, q.y, q.z0, q.z1, ahsap(carp(AHSAP, 0.85), { ao: 0.85 }), 0.02, 'xXyzZ'); for (const [x, n] of [[q.x0, -1], [q.x1, 1]]) { const f = yuzey(o, 'z', x, n); asma(o, f, q.z0 + 0.2, q.z1 - 0.2, q.ust + 0.1, 1.0, 60, r, 0.05, MOR); } for (let i = 0; i < 170; i++) { const a = r() * 6.28; o.yaprak([q.x0 + r() * (q.x1 - q.x0), q.y - 0.05 - r() * 0.3, r() < 0.5 ? q.z0 + r() * 1.2 : q.z1 - r() * 1.2], [r() - 0.5, 0.4, r() - 0.5], [Math.cos(a) * 0.6, -1, Math.sin(a) * 0.6], 0.24, 0.2, { k: K.yaprak + 0.1, r: r() < 0.15 ? MOR : karis(YESIL2, YESIL3, r()), ao: 0.95 }); } for (const x of [13.4, 15.8]) fener(o, ek, x, q.y - 0.55, (q.z0 + q.z1) / 2, q.y, SERIN); continue; }
    // taş köprü: iki sokak evini bağlar; altı basık kemer görünümlü
    o.kutu(q.x0, q.x1, q.y, q.ust - 0.3, q.z0, q.z1, { k: K.kumtasi, r: KUM, bol: 0.9 }, 0, 'xXyYzZ'); for (const [z, n] of [[q.z0, -1], [q.z1, 1]]) { const f = yuzey(o, 'x', z, n); f.kutu(q.x0, q.x1, q.y, q.y + 0.2, 0, 0.1, duz(ACIK)); friz(o, f, q.x0, q.x1, q.y + 0.75, 0.36, CIVIT); f.kutu(q.x0, q.x1, q.ust - 0.3, q.ust - 0.12, 0, 0.12, duz(ACIK)); for (let x = q.x0 + 0.5; x < q.x1; x += 1) o.kutu(x - 0.24, x + 0.24, q.ust - 0.12, q.ust + 0.35, Math.min(z, z - n * 0.3), Math.max(z, z - n * 0.3), { k: K.kumtasi, r: KUM, ao: 1 }, 0.03); asma(o, f, q.x0 + 0.4, q.x0 + 2.4, q.ust, 1.5, 46, r, 0.14, SAFRAN); } o.dortgen([q.x0, q.ust - 0.1, q.z0], [q.x1, q.ust - 0.1, q.z0], [q.x1, q.ust - 0.1, q.z1], [q.x0, q.ust - 0.1, q.z1], [0, 1, 0], { k: K.sakinDoseme, r: ACIK }); fener(o, ek, (q.x0 + q.x1) / 2, q.y - 0.35, (q.z0 + q.z1) / 2, q.y);
  }
}
function revak(o, ek) {
  for (const v of V.REVAKLAR) {
    const T = duz(ACIK), x = v.sutunX, yb = v.tavan - 1.1; for (const z of v.sutunZ) { o.donel(x, z, [[v.r * 1.5, v.y], [v.r * 1.5, v.y + 0.3], [v.r * 1.1, v.y + 0.4], [v.r, v.y + 0.5], [v.r * 0.9, yb - 0.35], [v.r * 1.5, yb - 0.1], [v.r * 1.5, yb]], 12, T); o.donel(x, z, [[v.r * 1.02, v.y + 1.5], [v.r * 1.06, v.y + 1.52], [v.r * 1.06, v.y + 1.95], [v.r * 1.02, v.y + 1.97]], 12, { k: K.cini }); }
    const S = { k: K.kumtasi, r: KUM, bol: 1 }, w = 0.28, zs = [v.z0, ...v.sutunZ, v.z1]; for (let i = 0; i < v.sutunZ.length - 1; i++) { const a = v.sutunZ[i], b = v.sutunZ[i + 1], m = (a + b) / 2, R = (b - a) / 2 - 0.2, n = 12; for (let k = 0; k < n; k++) { const e = (t) => [m + Math.cos(t) * R, yb + Math.sin(t) * 0.85], A = e(Math.PI * k / n), B = e(Math.PI * (k + 1) / n); for (const [q, nn] of [[x - w, -1], [x + w, 1]]) o.dortgen([q, A[1], A[0]], [q, B[1], B[0]], [q, v.tavan, B[0]], [q, v.tavan, A[0]], [nn, 0, 0], S); o.dortgen([x - w, A[1], A[0]], [x + w, A[1], A[0]], [x + w, B[1], B[0]], [x - w, B[1], B[0]], [0, -1, 0], { ...S, ao: 0.75 }); } for (const [q, nn] of [[x - w, -1], [x + w, 1]]) for (const [p, u] of [[a, a + 0.2], [b - 0.2, b]]) o.dortgen([q, yb, p], [q, yb, u], [q, v.tavan, u], [q, v.tavan, p], [nn, 0, 0], S); }
    for (const [a, b] of [[zs[0], zs[1]], [zs[zs.length - 2], zs[zs.length - 1]]]) o.kutu(x - w, x + w, yb, v.tavan, a, b, S, 0, 'xXyzZ'); o.kutu(v.x0, v.x1 + 0.3, v.tavan, v.ust, v.z0, v.z1, S, 0, 'xXyYzZ'); friz(o, yuzey(o, 'z', v.x1 + 0.3, 1), v.z0, v.z1, v.tavan + 0.02, 0.36, SAFRAN); for (const z of [-2.1, 2.8]) fener(o, ek, -36.1, v.tavan - 1.1, z, v.tavan);
  }
}
function korkuluk(o, r) { for (const k of V.KORKULUKLAR) { const Y = k.y + k.h; o.kutu(k.x0, k.x1, k.y - 4, Y - 0.14, k.z0 + 0.03, k.z1 - 0.03, { k: K.kumtasi, r: KUM, bol: 0.8 }); o.kutu(k.x0, k.x1, Y - 0.14, Y, k.z0, k.z1, duz(ACIK), 0.03); const n = 8, L = k.x1 - k.x0; for (let i = 0; i <= n; i++) { const x = k.x0 + 0.3 + (L - 0.6) * i / n; o.kutu(x - 0.26, x + 0.26, k.y - 4, Y + 0.14, k.z0 - 0.05, k.z1 + 0.05, { k: K.kumtasi, r: KUMK }, 0.03); if (i % 2) { o.donel(x, k.z0 + 0.2, [[0.16, Y + 0.14], [0.26, Y + 0.42], [0.2, Y + 0.5]], 10, duz(renk('#e08d62'))); tac(o, [x, Y + 0.75, k.z0 + 0.2], 0.4, 0.8, 34, r, [YESIL2, YESIL, MOR], 0.26); } } } }

// ---- su kemeri: haritayı doğudan batıya aşar, çarka su taşır
const KZ = -12;
function suKemeri(o, r) {
  const T = 15.6, S = { k: K.kumtasi, r: KUM, ao: 0.98, bol: 1.4 }, A = duz(ACIK, { ao: 1 }), w = 0.85, ayak = [[-38, 13], [-28.4, 9], [-19.4, 9], [-10, 8.4], [1.6, 0], [12, 7.4], [20.4, 8.6], [29.6, 0], [38, 8]].map(([x, y]) => [x, y]); // 1.6: kule omuzlar
  for (const [x, y] of ayak) { if (x === 1.6) continue; if (x === 29.6) continue; o.kutu(x - 0.75, x + 0.75, y - 0.4, T - 2.4, KZ - w, KZ + w, S, 0.05); o.kutu(x - 0.95, x + 0.95, T - 2.6, T - 2.35, KZ - w - 0.18, KZ + w + 0.18, A, 0.03, 'xXyYzZ'); o.kutu(x - 1, x + 1, y - 0.3, y + 0.5, KZ - w - 0.25, KZ + w + 0.25, { ...S, r: KUMK }, 0.05); }
  const P = [-38, -28.4, -19.4, -10, 1.6, 12, 20.4, 29.2, 38]; for (let i = 0; i < P.length - 1; i++) { const a = P[i] + 0.75, b = P[i + 1] - 0.75, m = (a + b) / 2, R = (b - a) / 2, n = 14, H = Math.min(2.6, R), y0 = T - 0.55 - H, e = (t) => [m + Math.cos(t) * R, y0 + Math.sin(t) * H]; for (let k = 0; k < n; k++) { const p = e(Math.PI * k / n), q = e(Math.PI * (k + 1) / n), c = Math.PI * (k + 0.5) / n; for (const [z, nz] of [[KZ - w, -1], [KZ + w, 1]]) { o.dortgen([p[0], p[1], z], [q[0], q[1], z], [q[0], T, z], [p[0], T, z], [0, 0, nz], S); const u = 1 + 0.32 / R, g = (v) => [m + (v[0] - m) * u, y0 + (v[1] - y0) * (1 + 0.32 / H), z + nz * 0.06], G = g(p), Q = g(q); o.dortgen([p[0], p[1], z + nz * 0.06], [q[0], q[1], z + nz * 0.06], Q, G, [0, 0, nz], duz(k % 2 ? ACIK : KUMK, { ao: 1 })); } o.dortgen([p[0], p[1], KZ - w], [q[0], q[1], KZ - w], [q[0], q[1], KZ + w], [p[0], p[1], KZ + w], [-Math.cos(c), -Math.sin(c), 0], { ...S, r: KUMK, ao: 0.85 }); } for (const [x0, x1] of [[P[i], a], [b, P[i + 1]]]) for (const [z, nz] of [[KZ - w, -1], [KZ + w, 1]]) o.dortgen([x0, y0 - 0.1, z], [x1, y0 - 0.1, z], [x1, T, z], [x0, T, z], [0, 0, nz], S); }
  o.kutu(-39, 38, T, T + 0.75, KZ - w - 0.1, KZ - w + 0.25, S, 0.04); o.kutu(-39, 38, T, T + 0.75, KZ + w - 0.25, KZ + w + 0.1, S, 0.04); for (const z of [KZ - w - 0.16, KZ + w + 0.0]) o.kutu(-39, 38, T - 0.02, T + 0.16, z, z + 0.16, A, 0, 'xXyYzZ'); o.dortgen([-39, T + 0.5, KZ - w], [38, T + 0.5, KZ - w], [38, T + 0.5, KZ + w], [-39, T + 0.5, KZ + w], [0, 1, 0], duz(SU, { ao: 1 }));
  for (const [x, n] of [[-24, 80], [-5, 70], [6, 60], [16, 70], [34, 60]]) { const f = yuzey(o, 'x', KZ + w + 0.1, 1); asma(o, f, x - 1.8, x + 1.8, T + 0.6, 2.4, n, r, 0.05, x > 0 ? MOR : SAFRAN); }
}
// Dev su çarkı: A'nın batı yarında, revakın üstünde
function cark(o, r) {
  const X = -37.1, Y = 13.4, Z = 0.4, R = 5.3, A = ahsap(renk('#c9905e'), { ao: 1 }), D = ahsap(renk('#9a6a48'), { ao: 1 }), M = { k: K.metal, r: TUNC, ao: 1 }, n = 20;
  for (const dx of [-0.75, 0.75]) { halka(o, [X + dx, Y, Z], R, 0.2, [0, 0, 1], [0, 1, 0], A, 32, 0.1); halka(o, [X + dx, Y, Z], R * 0.62, 0.12, [0, 0, 1], [0, 1, 0], D, 28, 0.08); for (let i = 0; i < n / 2; i++) { const a = i / (n / 2) * 6.283; o.cubuk([X + dx, Y + Math.sin(a) * 0.4, Z + Math.cos(a) * 0.4], [X + dx, Y + Math.sin(a) * R, Z + Math.cos(a) * R], 0.11, i % 2 ? A : D, 5); } } o.cubuk([X - 1.2, Y, Z], [X + 1.5, Y, Z], 0.5, M, 12); o.cubuk([X + 1.45, Y, Z], [X + 1.75, Y, Z], 0.75, M, 12, 0.3);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, C = Math.cos(a), S = Math.sin(a), P = (q, dx, t) => [X + dx, Y + S * q + C * t, Z + C * q - S * t]; for (const s of [1, -1]) o.dortgen(P(R - 0.75, -0.75, 0), P(R - 0.75, 0.75, 0), P(R + 0.45, 0.75, 0.25), P(R + 0.45, -0.75, 0.25), [0, C * s, -S * s], i % 5 ? D : { k: K.metal, r: SAFRAN, ao: 1 }); o.cubuk(P(R, -0.8, 0), P(R, 0.8, 0), 0.09, M, 5); }
  // taşıyıcı ayaklar + revak üstü tekne + dökülen su
  for (const e of [-1, 1]) { o.cubuk([X + 1.35, 7.6, Z + e * 2.6], [X + 1.35, Y + 0.2, Z], 0.24, D, 6); } o.kutu(-37.9, -34.6, 7.6, 8.25, Z - 6.2, Z + 5.1, { k: K.kumtasi, r: KIREC, ao: 0.97 }, 0.05); o.dortgen([-37.7, 8.27, Z - 6], [-34.8, 8.27, Z - 6], [-34.8, 8.27, Z + 4.9], [-37.7, 8.27, Z + 4.9], [0, 1, 0], duz(SU, { ao: 1 }));
  const kol = { k: K.kumtasi, r: KUM, ao: 1 }; o.kutu(-38.6, -36, 15.6, 16.35, -12.9, Z - 4.4, kol, 0.05, 'xXyYzZ'); o.dortgen([-38.3, 16.37, -12.9], [-36.3, 16.37, -12.9], [-36.3, 16.37, Z - 4.4], [-38.3, 16.37, Z - 4.4], [0, 1, 0], duz(SU, { ao: 1 })); for (const z of [-8.4, -5]) o.kutu(-38, -36.4, 8, 15.7, z - 0.5, z + 0.5, kol, 0.05);
  for (let i = 0; i < 9; i++) { const x = -36.05 - i * 0.24, w = 0.10 + r() * 0.05, z = Z - 4.35 + r() * 0.12; for (const s of [1, -1]) o.dortgen([x - w, 8.2, z + 0.35], [x + w, 8.2, z + 0.35], [x + w * 0.7, 16.3, z], [x - w * 0.7, 16.3, z], [0, 0, s], duz(karis([0.62, 0.92, 0.94], [0.95, 1, 1], r()), { ao: 1 })); }
}
// B: demir kaburgalı kubbe iskeleti, yer yer kalmış camlar, kenarından sarkan asmalar
function camKubbe(o, r) {
  const X = 29, Z = 3, Y = 9.2, RX = 11.2, RZ = 11.2, H = 8.4, M = { k: K.metal, r: BAKIR, ao: 1 }, n = 16, m = 5, P = (a, b) => [X + Math.cos(a) * Math.cos(b) * RX, Y + Math.sin(b) * H, Z + Math.sin(a) * Math.cos(b) * RZ];
  halka(o, [X, Y, Z], RX, 0.24, [1, 0, 0], [0, 0, 1], M, 40, 0.3); for (let i = 0; i < n; i++) { const a = i / n * 6.283; for (let k = 0; k < m; k++) o.cubuk(P(a, k / m * 1.4), P(a, (k + 1) / m * 1.4), i % 2 ? 0.1 : 0.17, M, 5); o.cubuk([X + Math.cos(a) * RX, Y - 2.2, Z + Math.sin(a) * RZ], [X + Math.cos(a) * RX, Y, Z + Math.sin(a) * RZ], 0.13, M, 5); }
  for (let k = 1; k <= m; k++) for (let i = 0; i < n; i++) o.cubuk(P(i / n * 6.283, k / m * 1.4), P((i + 1) / n * 6.283, k / m * 1.4), 0.075, M, 4); o.donel(X, Z, [[1.95, Y + H * 0.985], [1.95, Y + H + 0.3], [1.3, Y + H + 1.2], [0.3, Y + H + 1.6], [0.12, Y + H + 2.6], [0.001, Y + H + 3.4]], 12, M);
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) if (r() < 0.24) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, u = k / m * 1.4, v = (k + 1) / m * 1.4, N = [Math.cos((a + b) / 2) * Math.cos((u + v) / 2), Math.sin((u + v) / 2), Math.sin((a + b) / 2) * Math.cos((u + v) / 2)]; for (const s of [1, -1]) o.dortgen(P(a, u), P(b, u), P(b, v), P(a, v), N.map((q) => q * s), { k: K.billur, r: [0.36, 0.72, 0.64], olc: 9, ao: 1 }); }
  for (let i = 0; i < 520; i++) { const a = Math.floor(r() * n) / n * 6.283 + (r() - 0.5) * 0.10, b = r() * r() * 1.2, p = P(a, b), c = r() < 0.16 ? MOR : karis(YESIL2, YESIL3, r()), q = 0.3 + r() * 0.2; o.yaprak([p[0], p[1] - r() * r() * 1.8, p[2]], [Math.cos(a) * (r() - 0.3), 0.6, Math.sin(a) * (r() - 0.3)], [(r() - 0.5) * 0.7, -1, (r() - 0.5) * 0.7], q, q * 0.75, { k: K.yaprak + 0.25, r: c, ao: 1 }); }
}

// ---- sokak üstü: gölgelik bezler, fener ipleri, sancaklar
function asili(o, ek, r) {
  const S = duz(DEMIR, { ao: 1 }), bez = (x0, x1, z0, z1, y, sark, c, yat) => { const n = 8, Q = (i) => { const f = i / n, s = Math.sin(f * Math.PI) * sark; return yat ? [[x0, y - s, z0 + (z1 - z0) * f], [x1, y - s + 0.12, z0 + (z1 - z0) * f]] : [[x0 + (x1 - x0) * f, y - s, z0], [x0 + (x1 - x0) * f, y - s + 0.12, z1]]; }; for (let i = 0; i < n; i++) { const [a, b] = Q(i), [d, e] = Q(i + 1), u = i / n * 2.2, v = (i + 1) / n * 2.2; for (const s of [1, -1]) o.dortgen(a, d, e, b, [0, s, 0], { k: K.kumas + 0.25, r: s > 0 ? c : carp(c, 0.85), uv: [[u, 0], [v, 0], [v, 0.9], [u, 0.9]], ao: 1 }); } };
  bez(-6, -1, -25.6, -23.4, 7.4, 0.7, CIVIT); bez(-6, -1, -12.8, -11, 7.7, 0.8, SAFRAN); bez(-12, -7, 8.2, 10.4, 7.6, 0.8, NAR); bez(-12, -7, 15, 17.2, 7.5, 0.7, CIVIT); bez(6, 11, -24, -21.6, 6.8, 0.7, NAR); bez(2, 7, 17, 19.2, 7.2, 0.8, SAFRAN); bez(-20, -14, 21.6, 24, 7.6, 0.8, SAFRAN); bez(18, 24, 17, 19.4, 7.2, 0.8, TURKUAZ); bez(28, 34, -21, -18.4, 7.6, 0.8, TURKUAZ); bez(-36, -30, -18, -15.4, 8, 0.8, NAR);
  for (const [a, b, sark] of [[[-1, 7.6, -2], [12, 7.2, -4], 1.1], [[-12, 7, 4.4], [-1, 7.6, 4.8], 0.9], [[-1, 7.4, 8.8], [12, 7, 8], 1], [[-9, 7.6, -28.4], [13, 7.4, -28.8], 1.2], [[-12, 6.6, 26.2], [14, 7, 26], 1.2]]) ip(o, a, b, sark, S, 10, (i, m) => { if (i % 2) o.donel(m[0], m[2], [[0.001, m[1] - 0.42], [0.13, m[1] - 0.32], [0.13, m[1] - 0.14], [0.001, m[1] - 0.04]], 6, duz(i % 4 === 1 ? FENER : [2.6, 1.0, 0.5], { ao: 1 }), { duz: true }); });
  for (const [x, y, z] of [[4, 5.6, -3], [-6, 6, 4], [5, 5.6, 8], [2, 5.8, -28], [2, 5.4, 26]]) ek.isiklar.push([x, y, z, SICAK]);
  for (const [ax, sb, yn, u, y, c] of SANCAK) { const f = yuzey(o, ax, sb, yn), w = 0.62; f.kutu(u - w - 0.1, u + w + 0.1, y + 2.6, y + 2.7, 0.02, 0.24, ahsap(AHSAP)); o.dortgen(f.W(u - w, y + 2.6, 0.18), f.W(u + w, y + 2.6, 0.18), f.W(u + w, y + 0.4, 0.2), f.W(u - w, y + 0.4, 0.2), f.n, { k: K.kumas + 0.25, uv: [[0.51, 0], [0.61, 0], [0.61, 0.5], [0.51, 0.5]], r: c, ao: 1 }); o.dortgen(f.W(u, y + 0.75, 0.21), f.W(u + 0.38, y + 1.35, 0.21), f.W(u, y + 1.95, 0.21), f.W(u - 0.38, y + 1.35, 0.21), f.n, duz(KIREC, { ao: 1 })); }
}

// ---- duvar dibi otları, palmiyeler
function bitkiler(o, r, dunya) {
  dipler(dunya, r, [[18, 40, -8, 14, 0, 46], [-38, -14, -6, 16, 3, 18], [-1, 12, -8, 10, 0, 18], [28, 34, -17, -8, 0, 8], [-12, -1, -6, 6, 3, 9], [-9, 13, -38, -27, 2, 12], [-12, 14, 25, 37, 2, 12], [6, 11, -20, -8, 0, 8], [18, 24, 14, 20, 0, 7]], (x, y, z) => { const cic = r() < 0.4 ? [MOR, SAFRAN, KIREC][Math.floor(r() * 3)] : null, n = 15; for (let k = 0; k < n; k++) { const a = r() * 6.28, h = 0.22 + r() * 0.34, U = [Math.cos(a) * 0.65, 1, Math.sin(a) * 0.65]; for (const s of [1, -1]) o.yaprak([x + Math.cos(a) * 0.08, y, z + Math.sin(a) * 0.08], [Math.cos(a) * s, 0.5, Math.sin(a) * s], U, h, h * 0.3, { k: K.yaprak + 0.1, r: cic && k % 4 === 0 ? cic : carp(karis(YESIL2, YESIL3, r()), 0.8 + r() * 0.3), ao: 0.95 }); } });
}

function isaretler(t) {
  const D = 0.12, e = (ad, a, b, h, n) => t.ekle(ad, a, b, h, n);
  e('A', [-38 + D, 8.7, 11.2], [-38 + D, 8.7, 14.4], 3.2, [1, 0, 0]); e('A', [-23.5, 7.3, -6 + D], [-21, 7.3, -6 + D], 0.01, [0, 0, 1]); e('A', [-33.8, 6.8, -7 - D], [-32.2, 6.8, -7 - D], 0.01, [0, 0, -1]); e('A', [-12.36, 5.9, -2.2], [-12.36, 5.9, -0.8], 0.01, [1, 0, 0]); e('A', [-24.4, 7.2, 16 - D], [-21.6, 7.2, 16 - D], 0.01, [0, 0, -1]); e('A', [-30, 6.5, -6 + D], [-27.6, 6.5, -6 + D], 2.4, [0, 0, 1]);
  e('B', [40 - D, 4.2, -5.6], [40 - D, 4.2, -2.6], 3, [-1, 0, 0]); e('B', [30.4, 4.0, 14 - D], [33, 4.0, 14 - D], 2.6, [0, 0, -1]); e('B', [20.6, 4.2, -8 + D], [23, 4.2, -8 + D], 2.4, [0, 0, 1]);
  e('<A', [-7.6, 0, 0], [-6, 0, 0], 0.01, [0, 0, 1]); e('A>', [-0.88, 5.2, -29], [-0.88, 5.2, -28], 0.01, [1, 0, 0]); e('A>', [-0.6, 5.7, -27 - D], [1, 5.7, -27 - D], 1.5, [0, 0, -1]); e('<B', [3.6, 5.7, -27 - D], [5.2, 5.7, -27 - D], 1.5, [0, 0, -1]); e('B>', [12 - D, 5.2, 0.6], [12 - D, 5.2, 2.2], 1.5, [-1, 0, 0]); e('<A', [-11.7, 0, 25], [-11, 0, 25], 0.01, [0, 0, 1]); e('B>', [8.4, 5, 25 + D], [10, 5, 25 + D], 1.5, [0, 0, 1]); e('<A', [-5.4, 5.4, 25 + D], [-3.8, 5.4, 25 + D], 1.5, [0, 0, 1]);
  e('ÜST SOKAK', [-5.2, 5.9, -20.16], [-1.8, 5.9, -20.16], 0.8, [0, 0, -1]); e('DERE AĞZI', [6.9, 5.2, -19.16], [10.1, 5.2, -19.16], 0.8, [0, 0, -1]); e('ASMA TÜNELİ', [12 - D, 5.0, 4.6], [12 - D, 5.0, 8.4], 0.95, [-1, 0, 0]); e('KERVAN DÜZLÜĞÜ', [-0.4, 4.4, -27 - D], [5.0, 4.4, -27 - D], 0.01, [0, 0, -1]); e('LİMONLUK', [40 - D, 3.0, -6], [40 - D, 3.0, -2.2], 0.95, [-1, 0, 0]); e('ÇARK AVLUSU', [-26.8, 7.1, -6 + D], [-22.6, 7.1, -6 + D], 1.05, [0, 0, 1]);
}

// ---- çevre: kademeli kanyon, masa dağları, doğal kemer
function cevre(o, r) {
  const T = Math.PI * 2, d = (a, f, p) => Math.sin(a * T * f + p), guney = (a) => { const q = Math.abs(((a - 0.25 + 1.5) % 1) - 0.5); return Math.max(0, 1 - q / 0.16); }; // güney: kanyon açıklığı
  const kade = (h) => { const k = 9, q = h / k, f = q - Math.floor(q); return (Math.floor(q) + Math.min(1, Math.max(0, (f - 0.35) / 0.3))) * k; }; // basamaklı yamaç
  const yuk = (a, q) => { if (q <= 0) return -5; const v = guney(a), t = Math.max(0, q - 14) * (0.62 + 0.22 * d(a, 3, 1) + 0.16 * d(a, 8, 2) + 0.10 * d(a, 17, 4)) * (1 - 0.92 * v); return -5 - Math.min(1, q / 14) * (6 + 14 * v) + kade(Math.min(70 + 16 * d(a, 5, 3), t)); };
  arazi(o, [-44, 45, -44, 41], [0, 7, 14, 22, 30, 40, 50, 62, 76, 92, 110, 132, 160, 200, 260], 72, yuk, (y, ny, q) => (ny < 0.62 ? { k: K.yar, r: carp(YARR, 0.95), olc: 26 } : { k: K.kaya, r: karis(renk('#f2a67e'), renk('#e8c49a'), Math.min(1, q / 120)), olc: 22 }));
  const masa = (x, z, R, H, y0) => { const f = r() * 3, p = [[R * 1.45, y0], [R * 1.15, y0 + H * 0.28], [R * 1.0, y0 + H * 0.34], [R * 0.95, y0 + H * 0.66], [R * 1.02, y0 + H * 0.7], [R * 0.86, y0 + H * 0.97], [R * 0.7, y0 + H], [0.001, y0 + H * 1.01]]; o.donel(x, z, p, 13, { k: K.yar, r: karis(YARR, renk('#e8b8a0'), 0.25), olc: 30, ao: 1 }, { duz: true, faz: f }); };
  for (const [x, z, R, H, y0] of [[-20, 118, 13, 58, -26], [34, 142, 18, 78, -26], [4, 196, 24, 96, -26], [-66, 170, 20, 74, -26], [84, 190, 26, 104, -26], [12, 84, 4.5, 34, -24], [-12, 70, 3, 22, -24]]) masa(x, z, R, H, y0);
  for (let i = 0; i < 34; i++) { const a = 0.13 + r() * 0.24, q = 4 + r() * 26, an = a * T, c = Math.cos(an), s = Math.sin(an), tt = Math.min(44.5 / Math.max(1e-6, Math.abs(c)), 42.5 / Math.max(1e-6, Math.abs(s))); palmiye(o, 0.5 + c * (tt + q), yuk(a, q) - 0.4, -1.5 + s * (tt + q), 5 + r() * 4, r, 3); }
}

// Dokuma, çarşı cephelerini Alyar ile paylaşır.
export function dokumaOr(o,r,t,dunya,olc) {
  const ek={isiklar:[]};
  kapali=()=>false;
  olc('zemin',()=>{
    for(const [a,b,c,d,y] of V.ZEMINLER)
      o.kutu(a,b,-3,y,c,d,{k:K.sakinDoseme,r:renk(y?'#d79968':'#dccbb5')});
    for(const m of V.MERDIVENLER) merdiven(o,m,K.sakinDoseme);
  });
  olc('yapi',()=>V.YAPILAR.forEach((b,i)=>bina(o,b,i,r,ek)));
  const boya=x=>duz(renk(x<-10?'#ff9349':x>10?'#ba91ff':'#31d5bd'));
  for(const s of V.SIPERLER) sandik(o,s,renk('#cc9767'),renk('#775244'),boya(s.x0));
  for(const {x0,x1,z0,z1,y,ust} of V.ORTULER){
    o.kutu(x0,x1,y,ust,z0,z1,{k:K.kumtasi,r:KUM});
    for(let z=z0+.4;z<z1;z+=2){
      o.kutu(x0,x1,y-.12,y,z,z+.18,ahsap(AHSAP));
      o.kutu(x0+.4,x1-.4,y-.14,y-.12,z+.04,z+.14,duz([2,1.5,.7],{ao:1}));
      ek.isiklar.push([(x0+x1)/2,y-.25,z,SICAK]);
    }
  }
  for(const [id,q] of Object.entries(V.BOLGELER)){
    const [a,b,c,d]=q.kurma, x=(a+b)/2,z=(c+d)/2;
    serit(o,a,b,c,d,.18,.014,boya(x));
    cember(o,x,z,.012,2.7,.09,boya(x));
    const [u,v]={A:[-29,17],B:[0,16],C:[30,17]}[id];
    t.ekle(id,[u-1.6,3.6,v-.24],[u+1.6,3.6,v-.24],3.2,[0,0,-1]);
    ip(o,[u-5,7.2,v-.3],[u+5,7.2,v-.3],.7,duz(DEMIR),16,(i,m)=>{
      if(i%2) o.donel(m[0],m[2],[[.02,m[1]-.55],[.18,m[1]-.4],[.18,m[1]-.12],[.01,m[1]]],8,boya(x));
    });
  }
  return ek;
}
