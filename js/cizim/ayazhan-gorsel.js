// AYAZHAN'ın görünen katmanı: kar altında taş ve kütük han, çan kulesi, teleferik istasyonu, mavi buzul, çevrede çamlar ve doruklar.
// Çarpışma sim/haritalar/ayazhan.js'ten gelir; burada yalnız görüntü üretilir.
import { KATMAN as K } from './dokular.js';
import { renk, carp, karis } from './orgu.js';
import { merdiven, yuzey, yuzeyCapraz } from './yapi.js';
import { balkonKapisi, balkonlar } from './balkon.js';
import { duvarlar, serit, cember, halka, sandik, gecit, ip, flama, arazi, dipler, YUZLER, levhalar } from './susleme.js';
import * as V from '../sim/harita-ham.js';

const KAR = [0.88, 0.91, 0.96], KARG = [0.74, 0.80, 0.90], TAS = renk('#c6cbd6'), TASK = renk('#a3abbd'), SIVA = renk('#f6ead2'), KUTUK = renk('#d6b08a'), KIRIS = renk('#94705a'), KIZIL = renk('#c23f2c'), YESIL = renk('#4f8a76'), LACI = renk('#46618c'), DEMIR = renk('#4b4f59'), TUNC = renk('#d79a4a'), BUZ = [0.36, 0.66, 0.86], CAMY = renk('#5f9a78');
const A_R = renk('#ff9d3f'), B_R = renk('#43cfe0'), SICAK = [1.3, 0.66, 0.16], SOGUK = [0.12, 0.50, 0.75], FENER = [2.5, 1.3, 0.4];
export const TABELA = { A: '#e07b22', B: '#1687a8', yazi: '#fff6e6', levha: '#7c2c20', kenar: '#e9c98a', font: 'Georgia,serif', isik: ['#ffe6c0', 0.34] };
const vurgu = (x, z) => (x - z > 14 && z > -8 ? B_R : z < -10 && x < 8 ? A_R : KIZIL), ahsap = (r, ek) => ({ k: K.ahsap, r, ...ek });

const SANCAK = [['x', -36, 1, -15.2, 5.4, A_R], ['x', -36, 1, -5, 5.4, A_R], ['z', -20, 1, -25.6, 4.9, A_R], ['z', 15, 1, 9, 4.4, B_R], ['z', 15, 1, 16.4, 4.6, B_R], ['x', 12, -1, -5.6, 5, KIZIL], ['x', -34, 1, 21, 5, LACI], ['x', -34, 1, 29.6, 5, LACI]]; // [eksen, düzlem, yön, u, y, renk]
let kapali = () => false;
export function ayazhanOr(o, r, t, dunya, olc) {
  const ek = { isiklar: [] }; const levha = levhalar(isaretler, t, SANCAK); kapali = (p) => levha(p) || balkonKapisi(p);
  olc('zemin', () => zeminler(o)); olc('yapi', () => V.YAPILAR.forEach((b, i) => bina(o, b, i, r, ek))); olc('balkon', () => hanBalkonlari(o, r));
  olc('kose', () => V.KOSELER.forEach((k) => pah(o, k))); olc('gecit', () => V.KEMERLER.forEach((k) => kapi(o, k, ek))); olc('kule', () => kule(o, ek));
  olc('siper', () => siperler(o, r, ek)); olc('ortu', () => { ortuler(o, ek); sundurma(o, ek); korkuluk(o); }); olc('teleferik', () => teleferik(o, ek)); olc('vinc', () => vinc(o, ek));
  olc('asili', () => asili(o, ek, r)); olc('kar', () => yiginlar(o, r, dunya)); olc('dis', () => cevre(o, r)); return ek;
}

// ---- parçalar
// Kar örtüsü: kenarı yumuşak kalın tabaka
const ortu = (o, x0, x1, y, z0, z1, h = 0.12, tas = 0.05) => o.kutu(x0 - tas, x1 + tas, y - 0.02, y + h, z0 - tas, z1 + tas, { k: K.kar, r: KAR, ao: 0.98 }, h * 0.75, 'xXyYzZ');
function sarkit(o, a, b, y, n, r, en = 0.5) { for (let i = 0; i < n; i++) { const f = (i + r() * 0.8) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, h = 0.14 + r() * r() * en; o.donel(x, z, [[0.001, y - h], [0.02 + h * 0.05, y]], 4, { k: K.duz, r: [0.72, 0.88, 1], ao: 1 }, { duz: true }); } }
function fener(o, ek, f, u, y) { // duvar feneri
  const s = { k: K.metal, r: DEMIR, ao: 0.95 }, c = f.W(u, 0, 0.36); f.kutu(u - 0.05, u + 0.05, y - 0.2, y + 0.24, 0, 0.03, s); o.cubuk(f.W(u, y + 0.2, 0.02), f.W(u, y + 0.24, 0.36), 0.02, s, 4);
  o.donel(c[0], c[2], [[0.07, y - 0.26], [0.12, y - 0.2], [0.13, y + 0.06], [0.08, y + 0.1]], 6, { k: K.duz, r: FENER, ao: 1 }, { duz: true }); o.donel(c[0], c[2], [[0.18, y + 0.08], [0.05, y + 0.22], [0.001, y + 0.24]], 6, s, { duz: true }); o.donel(c[0], c[2], [[0.13, y + 0.13], [0.06, y + 0.26], [0.001, y + 0.29]], 6, { k: K.kar, r: KAR, ao: 1 }); ek.isiklar.push([c[0], y - 0.08, c[2], SICAK]);
}
function pencere(o, f, a, kep, lit, r) {
  const c = ahsap(KIRIS), e = 0.1; f.girinti(a, 0.16, { k: K.duz, r: TASK }); o.dortgen(f.W(a.u0, a.y0, -0.16), f.W(a.u1, a.y0, -0.16), f.W(a.u1, a.y1, -0.16), f.W(a.u0, a.y1, -0.16), f.n, { k: K.cam, r: lit ? [2.6, 2.6, 2.6] : [0.8, 0.95, 1.15], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 0.95 });
  f.kutu(a.u0 - e, a.u0, a.y0, a.y1, 0, 0.06, c); f.kutu(a.u1, a.u1 + e, a.y0, a.y1, 0, 0.06, c); f.kutu(a.u0 - e - 0.08, a.u1 + e + 0.08, a.y1, a.y1 + 0.16, 0, 0.1, c); f.kutu(a.u0 - 0.2, a.u1 + 0.2, a.y0 - 0.12, a.y0, 0, 0.17, c); f.kutu(a.u0 - 0.16, a.u1 + 0.16, a.y0, a.y0 + 0.07, 0.01, 0.16, { k: K.kar, r: KAR, ao: 1 }, 0.03);
  if (kep) for (const [u, v] of [[a.u0 - e - 0.42, a.u0 - e], [a.u1 + e, a.u1 + e + 0.42]]) { f.kutu(u, v, a.y0, a.y1, 0.02, 0.075, ahsap(kep)); f.kutu(u + 0.12, v - 0.12, (a.y0 + a.y1) / 2 - 0.1, (a.y0 + a.y1) / 2 + 0.1, 0.075, 0.09, ahsap(SIVA)); }
}
function kapiKanadi(o, f, m, y, c) { // duvara oturan han kapısı
  const w = 0.62, h = 2.15; f.kutu(m - w, m + w, y, y + h, 0, 0.05, { ...ahsap(c), bol: 1 }); for (const u of [m - w - 0.16, m + w]) f.kutu(u, u + 0.16, y, y + h + 0.05, 0, 0.12, ahsap(KIRIS)); f.kutu(m - w - 0.3, m + w + 0.3, y + h, y + h + 0.24, 0, 0.16, ahsap(KIRIS), 0.02); f.kutu(m - w - 0.26, m + w + 0.26, y + h + 0.24, y + h + 0.34, 0, 0.15, { k: K.kar, r: KAR, ao: 1 }, 0.04);
  for (const q of [0.35, 1.7]) f.kutu(m - w + 0.04, m + w - 0.3, y + q, y + q + 0.09, 0.05, 0.07, { k: K.metal, r: DEMIR }); f.kutu(m + w - 0.2, m + w - 0.14, y + 0.95, y + 1.15, 0.05, 0.1, { k: K.metal, r: TUNC });
}

// ---- zemin
const ZK = { kar: K.kar, tas: K.sakinDoseme, ahsap: K.ahsap, buz: K.sakinDoseme }, ZR = { kar: KARG, tas: renk('#ced5e6'), ahsap: renk('#c4a689'), buz: renk('#bcdcf2') };
function zeminler(o) {
  for (const [x0, x1, z0, z1, y, m] of V.ZEMINLER) {
    o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: ZK[m], r: ZR[m], bol: 0.7 }); const teras = m === 'ahsap' && y !== 2, d = teras ? 1.7 : 0.4;
    for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z0], [x1, z1], [1, 0, 0]]]) o.dortgen([a[0], y - d, a[1]], [b[0], y - d, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], n, { k: teras ? K.kutuk : K.sakinTas, r: teras ? KUTUK : TASK, bol: 0.9 });
    if (teras) serit(o, x0, x1, z0, z1, 0.18, y + 0.008, ahsap(KIRIS));
  }
  // süpürülmüş taş yol: kar zeminlerin ortasından geçer, yürüyüş yönünü okutur
  const yol = (x0, x1, z0, z1, y) => { // kenarları kırık: kar düzensizce taşar
    const yat = x1 - x0 > z1 - z0, u0 = yat ? x0 : z0, u1 = yat ? x1 : z1, w0 = yat ? z0 : x0, w1 = yat ? z1 : x1, n = Math.max(2, Math.round((u1 - u0) / 0.8)), g = (i, t) => (Math.sin(i * 2.3 + t * 5 + u0) + Math.sin(i * 5.1 + t * 3 + w0) * 0.7) * 0.22, P = (u, w) => (yat ? [u, y + 0.007, w] : [w, y + 0.007, u]);
    for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, uc = (j) => (j === 0 || j === n ? 0.45 : 0); o.dortgen(P(a, w0 + g(i, 1) + uc(i)), P(b, w0 + g(i + 1, 1) + uc(i + 1)), P(b, w1 + g(i + 1, 2) - uc(i + 1)), P(a, w1 + g(i, 2) - uc(i)), [0, 1, 0], { k: K.sakinDoseme, r: renk('#c3cbdd'), bol: 0.9 }); }
  };
  yol(-32.6, -29.4, -9, 15, 2); yol(-32.2, -21, -19.8, -16.4, 3); yol(-16, 9.6, 28.9, 31.6, 0); yol(12.4, 19.6, 27.4, 30.6, 0); yol(16.8, 20.2, 20, 27.4, 0); yol(-28.4, -22, 21.2, 24, 1); yol(-10.8, -4.4, 6.6, 9.8, 2); yol(-3.2, 7.6, 6.6, 9.8, 2); yol(-10.8, -8, -4.8, 6.6, 2); yol(-8, 8, -4.9, -1.8, 2); yol(19, 31.4, -27.4, -24.6, 2); yol(25.4, 28.6, -24.6, -16, 2);
  // A: çan halkaları, B: buz gözü, orta: çark halkası
  const [q0, q1, q2, q3] = V.BOLGELER.A.kurma, koyu = { k: K.duz, r: carp(TASK, 0.62) }, ax = (q0 + q1) / 2, az = (q2 + q3) / 2; cember(o, ax, az, 3.009, 4.7, 0.45, koyu); cember(o, ax, az, 3.009, 7.2, 0.25, koyu, 0, 1, 52); for (let i = 0; i < 12; i++) cember(o, ax, az, 3.01, 5.3, 1.6, koyu, i / 12 - 0.006, i / 12 + 0.006, 1);
  const bx = 25, bz = 8; for (const [R0, R1, c] of [[0, 3.6, [0.34, 0.60, 0.78]], [3.6, 6.4, [0.46, 0.70, 0.84]], [6.4, 6.9, KAR]]) cember(o, bx, bz, 0.009, R0 + 0.001, R1 - R0, { k: R1 > 6.5 ? K.kar : K.metal, r: c, olc: 5 }, 0, 1, 44);
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, u = [Math.cos(a), Math.sin(a)], s = 0.03; o.dortgen([bx + u[0] * 0.6 - u[1] * s, 0.014, bz + u[1] * 0.6 + u[0] * s], [bx + u[0] * 5.8 - u[1] * s * 0.2, 0.014, bz + u[1] * 5.8 + (i % 2 ? 0.5 : -0.5)], [bx + u[0] * 5.8 + u[1] * s * 0.2, 0.014, bz + u[1] * 5.8 + (i % 2 ? 0.54 : -0.46)], [bx + u[0] * 0.6 + u[1] * s, 0.014, bz + u[1] * 0.6 - u[0] * s], [0, 1, 0], { k: K.duz, r: [0.86, 0.95, 1], ao: 1 }); }
  for (const [b, c] of [['A', A_R], ['B', B_R]]) { const [x0, x1, z0, z1] = V.BOLGELER[b].kurma, y = b === 'A' ? 3 : 0; serit(o, x0, x1, z0, z1, 0.17, y + 0.018, { k: K.duz, r: c, bol: 0.8 }); serit(o, x0 + 0.25, x1 - 0.25, z0 + 0.25, z1 - 0.25, 0.07, y + 0.018, { k: K.duz, r: KAR, bol: 0.8 }); }
  for (const m of V.MERDIVENLER) merdiven(o, m, K.sakinDoseme, { ust: renk('#b3bac9'), tas: renk('#d5dcea'), task: carp(TASK, 0.8), yan: K.sakinTas });
}

// ---- yapılar
function bina(o, b, no, r, ek) {
  const { ton } = b, kep = [KIZIL, YESIL, LACI][no % 3], govde = ton === 0 ? { k: K.sakinTas, r: TAS } : ton === 1 ? { k: K.kutuk, r: KUTUK } : ton === 3 ? ahsap(KIZIL) : { k: K.siva, r: SIVA }; let lamba = 0;
  if (b.cati === 'buzul') return buzul(o, b, r, ek);
  duvarlar(o, b, (f, u0, u1, d, bas, son) => {
    const y0 = d.alt, y1 = b.y, t0 = d.ust, en = u1 - u0, zemin = d.tur === 'zemin' || d.tur === 'merdiven', orta = f.W((u0 + u1) / 2, 0, 0), c = vurgu(orta[0], orta[2]);
    if (d.tur === 'dis') { f.duz(u0, u1, -4, y1, 0, { ...govde, bol: 3, ao: 0.95 }); if (en > 3) { const n = Math.round(en / 3.2); f.kutu(u0, u1, y1 - 0.28, y1, 0, 0.14, ahsap(KIRIS)); f.kutu(u0, u1, y1 - 3.1, y1 - 2.9, 0, 0.1, ahsap(KIRIS)); for (let i = 0; i < n; i++) { const m = u0 + en / n * (i + 0.5); f.kutu(m - 0.55, m + 0.55, y1 - 2.2, y1 - 0.85, 0, 0.07, ahsap(KIRIS)); f.duz(m - 0.42, m + 0.42, y1 - 2.08, y1 - 0.97, 0.075, { k: K.cam, r: [0.8, 0.95, 1.15], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 1 }); if (ton === 2) f.kutu(m + en / n / 2 - 0.08, m + en / n / 2 + 0.08, y1 - 6, y1 - 0.28, 0, 0.05, ahsap(KIRIS)); } } return; }
    const ac = [], n = Math.max(1, Math.floor(en / 2.7)), ad = en / n, kapilar = [];
    if (en > 1.6) for (let i = 0; i < n; i++) { const m = u0 + ad * (i + 0.5); for (let y = t0 + (zemin ? 3.5 : 0.8), k = 0; y + 1.5 < y1 - 0.35; y += 2.5, k++) if (!kapali(f.W(m, y + 0.58, 0))) ac.push({ u0: m - 0.42, u1: m + 0.42, y0: y, y1: y + 1.15, lit: (i * 5 + k * 3 + no) % 5 < 3 }); if (d.tur === 'zemin' && en > 4 && (i + no) % 3 === 1) kapilar.push(m); }
    const S = { ...govde, bol: 0.95 }, U = { ...govde, bol: 1.5 };
    if (zemin) {
      const kaide = Math.min(y1, t0 + (ton === 2 ? 1.5 : 0.95)); f.duz(u0, u1, y0, kaide, 0, { k: K.sakinTas, r: carp(TAS, ton ? 0.94 : 0.86), bol: 0.7 }); f.delikli(u0, u1, kaide, Math.min(y1, t0 + 3), [], S); if (t0 + 3 < y1) f.delikli(u0, u1, t0 + 3, y1, ac, U);
      f.kutu(u0, u1, y0, t0 + 0.3, 0, 0.06, { k: K.sakinTas, r: TASK }, 0.02); f.kutu(u0, u1, kaide - 0.07, kaide + 0.07, 0, 0.07, ton ? ahsap(KIRIS) : { k: K.duz, r: TASK });
    } else f.delikli(u0, u1, y0, y1, ac, U);
    for (const a of ac) pencere(o, f, a, ton === 0 ? (no % 2 ? kep : null) : kep, a.lit, r);
    if (zemin && y1 > t0 + 3.3) { f.kutu(u0, u1, t0 + 2.9, t0 + 3.14, 0, 0.12, ahsap(KIRIS)); f.kutu(u0, u1, t0 + 3.14, t0 + 3.21, 0, 0.11, { k: K.kar, r: KAR, ao: 1 }, 0.03); }
    if (ton === 2 && en > 1.2) { // ahşap çatkı: dikmeler ve çaprazlar
      const w = 0.08, B = ahsap(KIRIS), a0 = zemin ? t0 + 1.57 : y0; for (let i = 0; i <= n; i++) { const m = Math.min(u1 - w, Math.max(u0 + w, u0 + ad * i)); f.kutu(m - w, m + w, a0, y1 - 0.3, 0, 0.05, B); } if (zemin && ad > 1.6) for (let i = 0; i < n; i++) if (!kapilar.some((k) => Math.abs(k - u0 - ad * (i + 0.5)) < 0.1)) { const p = u0 + ad * i + w, q = u0 + ad * (i + 1) - w, yy = t0 + 1.6, e = 0.13, ters = i % 2, L = ters ? q : p, R = ters ? p : q, s = ters ? -1 : 1; o.dortgen(f.W(L, yy, 0.03), f.W(L + e * 1.5 * s, yy, 0.03), f.W(R, t0 + 2.9, 0.03), f.W(R - e * 1.5 * s, t0 + 2.9, 0.03), f.n, { ...B, uv: [[0, 0], [0.07, 0], [0.07, 0.9], [0, 0.9]] }); }
    }
    if (ton === 1) for (const [v, k, yn] of [[u0, bas, 1], [u1, son, -1]]) if (k) for (let y = (zemin ? t0 + 1.1 : y0 + 0.1); y < y1 - 0.5; y += 0.6) o.cubuk(f.W(v + yn * 0.18, y + 0.15, 0), f.W(v + yn * 0.18, y + 0.15, 0.09), 0.14, { k: K.ahsap, r: carp(KUTUK, 0.95), ao: 0.95 }, 7), [0, 1.571].forEach((c0) => o.dortgen(...[0, 1, 2, 3].map((q) => { const A = c0 + q * 0.7854 + (c0 ? 1.571 : 0); return f.W(v + yn * 0.18 + Math.cos(A) * 0.13, y + 0.15 + Math.sin(A) * 0.13, 0.092); }), f.n, { k: K.ahsap, r: renk('#f0cfa4') })); // kütük başları
    if (ton === 0 && zemin) for (const [v, k, yn] of [[u0, bas, 1], [u1, son, -1]]) if (k) for (let y = t0 + 0.32, i = 0; y + 0.4 < y1 - 0.4; y += 0.42, i++) { const w = i % 2 ? 0.34 : 0.54; f.kutu(Math.min(v, v + yn * w), Math.max(v, v + yn * w), y, y + 0.39, 0, 0.04, { k: K.duz, r: carp(TAS, 1.0 + (i % 3) * 0.05) }); }
    for (const m of kapilar) kapiKanadi(o, f, m, t0, kep);
    if (zemin && en > 2.4 && lamba < 4) { lamba++; const m = kapilar[0] !== undefined ? kapilar[0] + 1.05 : u0 + ad * 0.5 + (n > 1 ? ad / 2 : 0); fener(o, ek, f, Math.min(u1 - 0.3, m), t0 + 2.35); }
    f.kutu(u0, u1, y1 - 0.28, y1, 0, 0.14, ahsap(KIRIS));
  });
  cati(o, b, no, r, ek, govde);
}
// Balkonlar: kütük döşeme, boyalı tahtalar, küpeştede kar. Hepsi basılır; yalnız süs olan (çarpışmasız) balkon yoktur.
function hanBalkonlari(o, r) {
  const B = ahsap(KIRIS), renkler = [KIZIL, SIVA, YESIL];
  balkonlar(o, { doseme: { k: K.ahsap, r: renk('#a8764e'), bol: 1.2 }, direk: B, kupeste: { ...B, pah: 0.012 }, payanda: { ...B, pah: 0.02 }, dikme: (p) => ahsap(renkler[Math.abs(Math.round((p.x0 + p.z0) / 0.44)) % 2 ? 0 : 1], { ao: 0.95 }) },
    { cerceve: B, kanat: (b) => ahsap([KIZIL, YESIL, LACI][Math.abs(Math.round(b.x0 + b.z0)) % 3]), cam: { k: K.cam, r: [2.6, 2.6, 2.6], ao: 0.95 } },
    (o, b, f, u0, u1, d) => {
      f.kutu(u0, u1, b.y + 0.95, b.y + 0.975, d - 0.08, d, { k: K.kar, r: KAR, ao: 1 }, 0.012); f.kutu(u0 + 0.1, u1 - 0.1, b.y, b.y + 0.02, d - 0.24, d - 0.08, { k: K.kar, r: KAR, ao: 0.98 }, 0.01); // ince kar: basılan yüzeyi değiştirmez
      const A = f.W(u0, 0, d - 0.02), C = f.W(u1, 0, d - 0.02); sarkit(o, [A[0], A[2]], [C[0], C[2]], b.y - 0.2, Math.round((u1 - u0) * 2.4), r, 0.3);
    });
}
function cati(o, b, no, r, ek, govde) {
  const { x0, x1, z0, z1, y } = b, w = x1 - x0, d = z1 - z0, yat = w >= d; const kar = { k: K.kar, r: KAR, bol: 1.6, ao: 1 }, B = ahsap(KIRIS);
  o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: K.kar, r: KAR, ao: 0.9 });
  if (b.cati === 'duz' || Math.min(w, d) < 2.2) { for (const [a, e, g, h] of [[x0, x1, z0, z0 + 0.35], [x0, x1, z1 - 0.35, z1], [x0, x0 + 0.35, z0, z1], [x1 - 0.35, x1, z0, z1]]) { o.kutu(a, e, y, y + 0.5, g, h, { k: K.sakinTas, r: TAS, ao: 0.97 }); ortu(o, a, e, y + 0.5, g, h, 0.16); } return; }
  const s = 0.55, hw = Math.min(w, d) / 2 + s, egim = b.cati === 'kirma' ? 0.62 : 0.78, H = y + hw * egim - 0.25, y0 = y - 0.25, L0 = (yat ? x0 : z0) - s * 0.8, L1 = (yat ? x1 : z1) + s * 0.8, m = yat ? (z0 + z1) / 2 : (x0 + x1) / 2, P = (l, e, h) => (yat ? [l, h, m + e] : [m + e, h, l]), kal = 0.34, ic = b.cati === 'kirma' ? Math.min(hw, (L1 - L0) / 2 - 0.4) : 0;
  for (const yn of [-1, 1]) {
    o.dortgen(P(L0, yn * hw, y0 + kal), P(L1, yn * hw, y0 + kal), P(L1 - ic, 0, H + kal), P(L0 + ic, 0, H + kal), [0, 1, 0], kar); // kar yüzü
    o.dortgen(P(L0, yn * (hw + 0.03), y0 + 0.05), P(L1, yn * (hw + 0.03), y0 + 0.05), P(L1, yn * hw, y0 + kal), P(L0, yn * hw, y0 + kal), yat ? [0, 0.2, yn] : [yn, 0.2, 0], kar); o.dortgen(P(L0, yn * hw, y0 - 0.1), P(L1, yn * hw, y0 - 0.1), P(L1, yn * hw, y0 + 0.06), P(L0, yn * hw, y0 + 0.06), yat ? [0, 0, yn] : [yn, 0, 0], B); // saçak
    o.dortgen(P(L0, yn * hw, y0 - 0.1), P(L1, yn * hw, y0 - 0.1), P(L1, yn * (ic ? hw - s - 0.05 : 0), y0 - 0.1 + (ic ? s : hw) * egim), P(L0, yn * (ic ? hw - s - 0.05 : 0), y0 - 0.1 + (ic ? s : hw) * egim), [0, -1, 0], { ...B, ao: 0.7 });
    for (let l = L0 + 0.5; l < L1; l += 1.15) { const q = P(l, yn * (hw - 0.3), y0 + 0.02), e = P(l, yn * (hw + 0.12), y0 - 0.1); o.cubuk(q, e, 0.055, B, 4); } sarkit(o, [P(L0, yn * hw, 0)[0], P(L0, yn * hw, 0)[2]], [P(L1, yn * hw, 0)[0], P(L1, yn * hw, 0)[2]], y0 - 0.08, Math.round((L1 - L0) * 1.1), r);
  }
  for (const [L, yn] of [[L0, -1], [L1, 1]]) {
    const nn = yat ? [yn, 0, 0] : [0, 0, yn]; if (ic) { o.ucg(P(L, -hw, y0 + kal), P(L, hw, y0 + kal), P(L - yn * ic, 0, H + kal), [nn[0], 0.8, nn[2]], kar); o.dortgen(P(L, -hw, y0 - 0.1), P(L, hw, y0 - 0.1), P(L, hw, y0 + kal), P(L, -hw, y0 + kal), nn, kar); sarkit(o, [P(L, -hw, 0)[0], P(L, -hw, 0)[2]], [P(L, hw, 0)[0], P(L, hw, 0)[2]], y0, Math.round(hw * 2), r); continue; }
    const D = yn < 0 ? (yat ? x0 : z0) : (yat ? x1 : z1); o.ucg(P(D, -(hw - s), y), P(D, hw - s, y), P(D, 0, H - 0.1), nn, { ...(govde.k === K.sakinTas ? ahsap(renk('#a8744c')) : govde), ao: 0.95 }); // alınlık üçgeni
    for (const e of [-1, 1]) { o.dortgen(P(L, e * hw, y0 - 0.16), P(L, e * hw, y0 + 0.1), P(L, 0, H + 0.1), P(L, 0, H - 0.2), nn, ahsap(no % 2 ? KIZIL : KIRIS, { ao: 1 })); o.dortgen(P(L, e * hw, y0 + 0.08), P(L, e * hw, y0 + kal), P(L, 0, H + kal), P(L, 0, H + 0.08), nn, kar); }
    const wy = y + 0.35, f = yuzey(o, yat ? 'z' : 'x', D, yn); if (H - y > 2.1) { f.duz(m - 0.4, m + 0.4, wy, wy + 1, 0.03, { k: K.cam, r: [2.6, 2.6, 2.6], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 1 }); f.kutu(m - 0.55, m + 0.55, wy + 1, wy + 1.12, 0, 0.1, B); f.kutu(m - 0.55, m + 0.55, wy - 0.12, wy, 0, 0.12, B); }
  }
  o.cubuk(P(L0 + ic, 0, H + kal - 0.02), P(L1 - ic, 0, H + kal - 0.02), 0.13, kar, 6);
  if (b.cati === 'ocak' || r() < 0.5) { const bu = b.cati === 'ocak', l = L0 + (L1 - L0) * (0.25 + r() * 0.5), e = hw * 0.35 * (r() < 0.5 ? 1 : -1), c = P(l, e, 0), g = bu ? 0.75 : 0.42, T = H + (bu ? 2 : 0.9); o.kutu(c[0] - g, c[0] + g, y, T, c[2] - g, c[2] + g, { k: K.sakinTas, r: TAS, ao: 1 }, 0.05); o.kutu(c[0] - g - 0.12, c[0] + g + 0.12, T, T + 0.2, c[2] - g - 0.12, c[2] + g + 0.12, { k: K.duz, r: TASK, ao: 1 }, 0.03, 'xXyYzZ'); ortu(o, c[0] - g, c[0] + g, T + 0.2, c[2] - g, c[2] + g, 0.18, 0.1); if (bu) for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) o.kutu(c[0] + p * g - (p ? 0.02 : 0.22), c[0] + p * g + (p ? 0.02 : 0.22), T - 0.6, T - 0.2, c[2] + q * g - (q ? 0.02 : 0.22), c[2] + q * g + (q ? 0.02 : 0.22), { k: K.duz, r: [3, 1.4, 0.4], ao: 1 }); }
}
// B'nin arkasındaki buzul: oyun yüzü düz buz duvar, üstü kademeli mavi kütleler
function buzulParca(o, x0, x1, y0, y1, z0, z1, r, c, yuz = 'xXYzZ') { const e = 0.5 + r() * 0.5; o.kutu(x0, x1, y0, y1, z0, z1, { k: K.billur, r: c, olc: 13, ao: 0.95 }, e, yuz); o.kutu(x0 + e * 0.7, x1 - e * 0.7, y1 - 0.04, y1 + 0.18, z0 + e * 0.7, z1 - e * 0.7, { k: K.kar, r: KAR, ao: 1 }, 0.14, 'xXyYzZ'); }
function buzul(o, b, r, ek) {
  duvarlar(o, b, (f, u0, u1, d) => { const dis = d.tur === 'dis', y0 = dis ? -4 : d.alt; f.duz(u0, u1, y0, dis ? b.y : Math.min(b.y, d.ust + 2.7), 0, { k: K.sakinTas, r: carp(TAS, 0.9), bol: dis ? 3 : 0.9 }); if (dis) return; f.duz(u0, u1, d.ust + 2.7, b.y, 0, { k: K.sakinTas, r: carp(TAS, 0.95), bol: 1.4 }); f.kutu(u0, u1, y0, d.ust + 0.35, 0, 0.06, { k: K.sakinTas, r: TASK }); f.kutu(u0, u1, d.ust + 2.7, d.ust + 2.9, 0, 0.1, { k: K.duz, r: TASK }); for (let u = u0 + 1.4; u < u1 - 0.6; u += 3.4) { f.kutu(u - 0.22, u + 0.22, y0, b.y - 0.2, 0, 0.16, { k: K.sakinTas, r: TAS, bol: 1 }, 0.03); } f.kutu(u0, u1, b.y - 0.35, b.y, 0, 0.22, { k: K.duz, r: TAS }); f.kutu(u0, u1, b.y, b.y + 0.14, -0.4, 0.2, { k: K.kar, r: KAR, ao: 1 }, 0.05); });
  for (let z = b.z0 - 2; z < b.z1 + 2;) { const w = 2.2 + r() * 2.4; for (let k = 0; k < 4; k++) { const x = b.x0 + 1.1 + k * 2.6 + r() * 0.8, h = 1.6 + k * 2.3 + r() * 2.6 + 2.4 * Math.sin((z + 6) / 24 * 3.14); buzulParca(o, x, x + 3.4, b.y - 1, b.y + h, z + r() * 0.5, z + w + 0.5, r, karis(BUZ, [0.62, 0.88, 1.0], r() * 0.8)); } z += w; }
  for (const z of [0, 8, 16]) ek.isiklar.push([b.x0 - 0.7, 3.6, z, SOGUK]);
}

// ---- pahlı köşe, kapı, çan kulesi
function pah(o, [x, z, a, b, y0, y1, ton]) {
  const u = Math.hypot(a, b), n = [Math.sign(a) * Math.abs(b) / u, 0, Math.sign(b) * Math.abs(a) / u], f = yuzeyCapraz(o, [x + a, z], [x, z + b], n);
  f.duz(0, u, y0, y0 + 0.95, 0, { k: K.sakinTas, r: carp(TAS, 0.9), bol: 0.7 }); f.duz(0, u, y0 + 0.95, y1, 0, ton === 1 ? { k: K.kutuk, r: KUTUK, bol: 0.9 } : { k: K.sakinTas, r: TAS, bol: 0.9 }); f.kutu(0, u, y0, y0 + 0.3, 0, 0.06, { k: K.sakinTas, r: TASK }); if (y1 > y0 + 3.2) f.kutu(0, u, y0 + 2.9, y0 + 3.14, 0, 0.12, ahsap(KIRIS)); f.kutu(-0.05, u + 0.05, y1 - 0.25, y1, 0, 0.14, ahsap(KIRIS));
  o.ucg(f.W(-0.15, y1 + 0.02, 0.18), f.W(u + 0.15, y1 + 0.02, 0.18), [x, y1 + 0.9, z], [0, 1, 0], { k: K.kar, r: KAR, ao: 1 });
}
function kapi(o, k, ek) {
  const c = k.ad === 'A' ? A_R : k.ad === 'B' ? B_R : KIZIL, g = gecit(o, k, { govde: { k: K.sakinTas, r: TAS, bol: 0.8 }, kusak: { k: K.duz, r: renk('#d3d8e2') }, kusak2: { k: K.duz, r: TASK }, ic: { k: K.sakinTas, r: TASK }, vurgu: { k: K.duz, r: c }, ayak: { k: K.sakinTas, r: TASK } });
  // üstünde karlı küçük beşik çatı
  const y = k.ust, h = 0.8, s = 0.4; for (const yn of [-1, 1]) { const e = yn < 0 ? g.d0 - s : g.d1 + s; o.dortgen(g.P(g.a0, y + 0.02, e), g.P(g.a1, y + 0.02, e), g.P(g.a1, y + h, g.dm), g.P(g.a0, y + h, g.dm), [0, 1, 0], { k: K.kar, r: KAR, ao: 1 }); o.dortgen(g.P(g.a0, y - 0.22, e), g.P(g.a1, y - 0.22, e), g.P(g.a1, y + 0.04, e), g.P(g.a0, y + 0.04, e), g.x ? [0, 0, yn] : [yn, 0, 0], ahsap(k.ad ? c : KIRIS)); }
  for (const e of [g.d0 - 0.45, g.d1 + 0.45]) { const p = g.P(g.orta, g.tepe - 0.15, e); ek.isiklar.push([...p, SICAK]); }
  const p = g.P(g.orta, 0, g.dm); o.cubuk([p[0], g.tepe, p[2]], [p[0], g.tepe - 0.25, p[2]], 0.015, { k: K.metal, r: DEMIR }, 4); o.donel(p[0], p[2], [[0.08, g.tepe - 0.6], [0.14, g.tepe - 0.52], [0.13, g.tepe - 0.28], [0.05, g.tepe - 0.2]], 6, { k: K.duz, r: FENER, ao: 1 }, { duz: true });
}
function can(o, x, y, z, R, s) { o.donel(x, z, [[R, y], [R * 0.98, y + R * 0.12], [R * 0.80, y + R * 0.42], [R * 0.66, y + R * 0.95], [R * 0.58, y + R * 1.35], [R * 0.36, y + R * 1.58], [0.001, y + R * 1.64]], 18, s); for (const [a, q] of [[0.1, 1.0], [0.36, 0.86], [1.22, 0.625]]) o.donel(x, z, [[R * q, y + R * a], [R * (q + 0.035), y + R * (a + 0.02)], [R * (q + 0.02), y + R * (a + 0.08)], [R * (q - 0.03), y + R * (a + 0.1)]], 18, { ...s, r: carp(s.r, 1.2) }); }
function kule(o, ek) {
  const { x, z, r: R, y0, y1 } = V.KULE, T = { k: K.sakinTas, r: TAS, bol: 1, olc: 2.4 }; o.donel(x, z, [[R, -2], [R, y0 + 1.2], [R, y0 + 3], [R, 8], [R, y1 - 0.6], [R, y1]], 20, T, { duz: true });
  for (const [y, h, g, c] of [[y0, 0.4, 0.07, TASK], [y0 + 2.9, 0.24, 0.12, KIRIS], [8.6, 0.24, 0.14, KIRIS], [y1 - 0.5, 0.5, 0.3, KIRIS]]) o.donel(x, z, [[R + 0.001, y], [R + g, y], [R + g, y + h], [R + 0.001, y + h + 0.05]], 20, { k: c === TASK ? K.sakinTas : K.ahsap, r: c }, { duz: true }); o.donel(x, z, [[R + 0.12, y0 + 3.15], [R + 0.11, y0 + 3.24], [R, y0 + 3.3]], 20, { k: K.kar, r: KAR, ao: 1 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.314, C = Math.cos(a), S = Math.sin(a), q = R * 0.988, P = (u, y, d) => [x + C * (q + d) - S * u, y, z + S * (q + d) + C * u]; for (const [ya, yb, w] of [[6.9, 8.1, 0.32], [9.9, 11.9, 0.42]]) { o.dortgen(P(-w, ya, 0.04), P(w, ya, 0.04), P(w, yb, 0.04), P(-w, yb, 0.04), [C, 0, S], { k: K.cam, r: [2.6, 2.6, 2.6], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 1 }); for (const [p, e, f, g] of [[-w - 0.12, -w, ya, yb], [w, w + 0.12, ya, yb], [-w - 0.2, w + 0.2, yb, yb + 0.18], [-w - 0.2, w + 0.2, ya - 0.14, ya]]) o.dortgen(P(p, f, 0.1), P(e, f, 0.1), P(e, g, 0.1), P(p, g, 0.1), [C, 0, S], ahsap(KIRIS)); } }
  // açık çan katı: ahşap dikmeler, tunç çan, sivri karlı külah
  const Y = y1, B = ahsap(KIZIL, { ao: 1 }), H = 4.4; o.donel(x, z, [[R + 0.3, Y], [0.001, Y + 0.05]], 20, { k: K.kar, r: KAR, ao: 0.95 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, p = [x + Math.cos(a) * (R - 0.3), z + Math.sin(a) * (R - 0.3)], a2 = (i + 1) / 8 * 6.283, q = [x + Math.cos(a2) * (R - 0.3), z + Math.sin(a2) * (R - 0.3)]; o.cubuk([p[0], Y, p[1]], [p[0], Y + H, p[1]], 0.2, B, 6); o.cubuk([p[0], Y + 1, p[1]], [q[0], Y + 1, q[1]], 0.09, B, 4); o.cubuk([p[0], Y + H - 1.1, p[1]], [q[0], Y + H, q[1]], 0.09, B, 4); }
  o.cubuk([x - R + 0.4, Y + H - 0.3, z], [x + R - 0.4, Y + H - 0.3, z], 0.17, ahsap(KIRIS, { ao: 1 }), 6); can(o, x, Y + 0.95, z, 1.75, { k: K.metal, r: TUNC, ao: 1 }); o.donel(x, z, [[0.001, Y + 0.5], [0.24, Y + 0.7], [0.12, Y + 1.1]], 8, { k: K.metal, r: DEMIR, ao: 1 });
  o.donel(x, z, [[R + 0.7, Y + H - 0.15], [R + 0.72, Y + H + 0.1]], 16, B, { duz: true }); o.donel(x, z, [[R + 0.72, Y + H + 0.08], [R + 0.62, Y + H + 0.42], [R * 0.55, Y + H + 3.2], [0.32, Y + H + 7.4], [0.001, Y + H + 7.6]], 16, { k: K.kar, r: KAR, ao: 1 }); o.cubuk([x, Y + H + 7.3, z], [x, Y + H + 9.4, z], 0.06, { k: K.metal, r: TUNC, ao: 1 }, 6); o.donel(x, z, [[0.001, Y + H + 8.2], [0.28, Y + H + 8.5], [0.001, Y + H + 8.8]], 8, { k: K.metal, r: TUNC, ao: 1 });
  ek.isiklar.push([x - 1.5, y0 + 2.4, z + R + 0.7, SICAK], [x - R - 0.7, y0 + 2.4, z + 1.6, SICAK], [x, Y + 0.6, z, SICAK]);
}

// ---- siperler
function siperler(o, r, ek) {
  for (const s of V.SIPERLER) {
    const { y, h } = s, x = s.r ? s.x : (s.x0 + s.x1) / 2, z = s.r ? s.z : (s.z0 + s.z1) / 2, Y = y + h, c = vurgu(x, z), yat = !s.r && s.x1 - s.x0 > s.z1 - s.z0;
    if (s.tur === 'kasa') sandik(o, s, renk('#f0cfa2'), renk('#d8ab7c'), { k: K.duz, r: c });
    else if (s.tur === 'blok') { o.kutu(s.x0, s.x1, y, Y - 0.1, s.z0, s.z1, { k: K.sakinTas, r: TAS, bol: 0.6 }, 0.03); ortu(o, s.x0, s.x1, Y - 0.12, s.z0, s.z1, 0.13, 0.03); }
    else if (s.tur === 'perde') { // kütük perde: dikmeler arasında yatay kütükler, kar şapkası, renkli kuşak
      o.kutu(s.x0 + 0.05, s.x1 - 0.05, y, Y - 0.1, s.z0 + 0.05, s.z1 - 0.05, { k: K.kutuk, r: KUTUK, bol: 0.8 }); o.kutu(s.x0, s.x1, y, y + 0.3, s.z0, s.z1, { k: K.sakinTas, r: TASK }, 0.02); const L = yat ? s.x1 - s.x0 : s.z1 - s.z0, n = Math.max(1, Math.round(L / 1.9)); for (let i = 0; i <= n; i++) { const u = (yat ? s.x0 : s.z0) + 0.12 + (L - 0.24) * i / n; if (yat) o.kutu(u - 0.12, u + 0.12, y, Y - 0.08, s.z0 - 0.02, s.z1 + 0.02, ahsap(KIRIS), 0.02); else o.kutu(s.x0 - 0.02, s.x1 + 0.02, y, Y - 0.08, u - 0.12, u + 0.12, ahsap(KIRIS), 0.02); }
      o.kutu(s.x0 - 0.005, s.x1 + 0.005, Y - 0.55, Y - 0.38, s.z0 - 0.005, s.z1 + 0.005, { k: K.duz, r: carp(c, 0.85) }); ortu(o, s.x0, s.x1, Y - 0.12, s.z0, s.z1, 0.22, 0.06); }
    else if (s.tur === 'odun') { // odun istifi: uçları görünen kütükler
      const R = 0.15; o.kutu(s.x0 + 0.06, s.x1 - 0.06, y, Y - 0.12, s.z0 + 0.06, s.z1 - 0.06, { k: K.ahsap, r: carp(KIRIS, 0.75) }); const u0 = yat ? s.x0 : s.z0, u1 = yat ? s.x1 : s.z1, w0 = yat ? s.z0 : s.x0, w1 = yat ? s.z1 : s.x1, P = (u, yy, w) => (yat ? [u, yy, w] : [w, yy, u]);
      for (let j = 0, yy = y + R; yy < Y - 0.16; yy += R * 1.74, j++) for (let u = u0 + R + (j % 2 ? R : 0); u < u1 - R + 0.02; u += R * 2) { const q = 0.9 + r() * 0.2, k = carp(karis(KUTUK, renk('#9a7a5c'), r()), 0.7 + r() * 0.3); for (const [w, yn] of [[w0, -1], [w1, 1]]) { o.cubuk(P(u, yy, w), P(u, yy, w - yn * 0.12), R * q, { k: K.ahsap, r: k }, 7); const m = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.push(P(u + Math.cos(a) * R * q, yy + Math.sin(a) * R * q, w + yn * 0.004)); } const N = yat ? [0, 0, yn] : [yn, 0, 0], kes = { k: K.duz, r: carp(renk('#e2bd8c'), 0.8 + r() * 0.3) }; o.dortgen(m[0], m[1], m[2], m[3], N, kes); o.dortgen(m[0], m[3], m[4], m[5], N, kes); } }
      for (const u of [u0, u1 - 0.1]) for (const w of [w0, w1 - 0.1]) { const A = P(u, 0, w), C = P(u + 0.1, 0, w + 0.1); o.kutu(A[0], C[0], y, Y, A[2], C[2], ahsap(KIRIS)); } ortu(o, s.x0, s.x1, Y - 0.14, s.z0, s.z1, 0.2, 0.05); }
    else if (s.tur === 'buz') { o.kutu(s.x0, s.x1, y, Y - 0.03, s.z0, s.z1, { k: K.billur, r: carp(BUZ, 0.85), olc: 7, bol: 1 }, 0.09); if (h > 2) o.kutu(s.x0 - 0.012, s.x1 + 0.012, y + h / 2 - 0.03, y + h / 2 + 0.03, s.z0 - 0.012, s.z1 + 0.012, { k: K.duz, r: [0.75, 0.9, 1] }); for (const f of [0.25, 0.75]) { const q = 0.05; if (yat || Math.abs(s.x1 - s.x0 - s.z1 + s.z0) < 0.1) { const u = s.x0 + (s.x1 - s.x0) * f; o.kutu(u - q, u + q, y, Y, s.z0 - 0.02, s.z1 + 0.02, { k: K.ahsap, r: renk('#b8935e') }); } } ortu(o, s.x0 + 0.05, s.x1 - 0.05, Y - 0.05, s.z0 + 0.05, s.z1 - 0.05, 0.08, 0); ek.isiklar.push([x, y + 1, s.z1 + 0.7, SOGUK]); }
    else if (s.tur === 'soba') { const R = s.r; o.donel(x, z, [[R * 0.9, y], [R * 0.9, y + 0.15], [R * 0.45, y + 0.3], [R * 0.4, y + 0.62], [R * 0.98, y + 0.86], [R, y + 1.05], [R * 0.86, y + 1.05], [R * 0.7, y + 0.95]], 10, { k: K.metal, r: DEMIR }, { duz: true }); o.donel(x, z, [[R * 0.84, y + 0.98], [R * 0.4, y + 1.12], [0.001, y + 1.16]], 8, { k: K.duz, r: [1.9, 0.45, 0.04], ao: 1 }, { duz: true }); for (let i = 0; i < 6; i++) { const a = i * 1.05, q = R * 0.4; o.donel(x + Math.cos(a) * q, z + Math.sin(a) * q, [[0.13, y + 1.02], [0.08, y + 1.22], [0.001, y + 1.4 + (i % 3) * 0.1]], 4, { k: K.duz, r: [1.95, 0.62, 0.06], ao: 1 }, { duz: true }); } for (let i = 0; i < 4; i++) { const a = i * 1.57; ek.isiklar.push([x + Math.cos(a) * (R + 0.4), y + 1.2, z + Math.sin(a) * (R + 0.4), SICAK]); } }
    else if (s.tur === 'can') { const R = s.r; o.donel(x, z, [[R, y], [R, y + 0.32], [R * 0.96, y + 0.36], [0.001, y + 0.36]], 16, { k: K.sakinTas, r: TASK }, { duz: true }); can(o, x, y + 0.36, z, R * 0.95, { k: K.metal, r: TUNC }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = R * 0.76; o.donel(x + Math.cos(a) * q, z + Math.sin(a) * q, [[0.001, y + 1.02], [0.14, y + 1.12], [0.14, y + 1.24], [0.001, y + 1.34]], 6, { k: K.metal, r: carp(TUNC, 1.35) }); } o.donel(x, z, [[R * 0.35, y + 1.84], [R * 0.2, y + 2.04], [0.001, y + 2.1]], 12, { k: K.kar, r: KAR, ao: 1 }); halka(o, [x, y + 2.2, z], 0.26, 0.07, [1, 0, 0], [0, 1, 0], { k: K.metal, r: DEMIR }, 12); }
    else if (s.tur === 'vagon') vagon(o, x, y, z, s.x1 - s.x0, h, s.z1 - s.z0, c === B_R ? YESIL : KIZIL, false);
    else if (s.tur === 'cam') { const R = s.r; o.donel(x, z, [[R, y], [R, y + 0.95], [R * 0.95, y + 1.05], [R * 0.86, y + 1.05]], 10, { k: K.sakinTas, r: TAS }, { duz: true }); o.donel(x, z, [[R * 0.88, y + 1.02], [R * 0.4, y + 1.16], [0.001, y + 1.2]], 10, { k: K.kar, r: KAR }); o.cubuk([x, y + 1, z], [x, y + 4, z], 0.16, { k: K.ahsap, r: KIRIS }, 6); camAgaci(o, x, y + 2.7, z, 6.2, 1.9, r, 10); }
  }
}
function vagon(o, x, y, z, w, h, d, c, asili) { // teleferik kabini
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, S = ahsap(c, { bol: 0.8, ...(asili && { ao: 1 }) }), Y = y + h - 0.12, C = ahsap(SIVA, asili && { ao: 1 });
  o.kutu(x0, x1, y + (asili ? 0 : 0.12), y + 1.15, z0, z1, S, 0.06, 'xXyYzZ'); o.kutu(x0 + 0.05, x1 - 0.05, y + 1.15, Y - 0.25, z0 + 0.05, z1 - 0.05, ahsap(carp(c, 0.7), asili && { ao: 1 })); o.kutu(x0, x1, Y - 0.3, Y - 0.05, z0, z1, S, 0.04); o.kutu(x0 - 0.02, x1 + 0.02, y + 1.08, y + 1.2, z0 - 0.02, z1 + 0.02, C); if (!asili) o.kutu(x0 + 0.1, x1 - 0.1, y, y + 0.14, z0 + 0.1, z1 - 0.1, { k: K.metal, r: DEMIR });
  for (const xx of [x0, x1 - 0.12]) for (const zz of [z0, z1 - 0.12]) o.kutu(xx, xx + 0.12, y + 0.12, Y, zz, zz + 0.12, C);
  for (const [ax, sb, yn, a, b] of YUZLER({ x0: x0 + 0.05, x1: x1 - 0.05, z0: z0 + 0.05, z1: z1 - 0.05 })) { const f = yuzey(o, ax, sb, yn), n = Math.max(1, Math.round((b - a) / 0.95)), q = (b - a) / n; for (let i = 0; i < n; i++) f.duz(a + q * i + 0.13, a + q * (i + 1) - 0.13, y + 1.3, Y - 0.38, 0.012, { k: K.cam, r: [2.4, 2.4, 2.4], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 1 }); }
  ortu(o, x0 + 0.02, x1 - 0.02, Y - 0.06, z0 + 0.02, z1 - 0.02, 0.18, 0.02);
}
function camAgaci(o, x, y, z, H, R, r, dilim = 8, u = false) { // karlı çam: iç içe etekler, üstleri kar
  const n = u ? 3 : 5, f = r() * 3; for (let i = 0; i < n; i++) { const a = i / n, y0 = y + H * a * 0.82, q = R * (1 - a * 0.80), h = H * (u ? 0.42 : 0.30); o.donel(x, z, [[q * 0.45, y0 + h * 0.10], [q, y0 - h * 0.05], [q * 0.52, y0 + h * 0.5]], dilim, { k: K.yaprak, r: carp(CAMY, 0.75 + a * 0.35), ao: 0.95, olc: 2.4 }, { duz: true, faz: f + i }); o.donel(x, z, [[q * 0.60, y0 + h * 0.44], [q * 0.44, y0 + h * 0.66], [q * 0.08, y0 + h * 1.02]], dilim, { k: K.kar, r: KAR, ao: 1 }, { duz: true, faz: f + i }); }
}

// ---- örtülü geçit, sundurma, korkuluk
function ortuler(o, ek) {
  for (const q of V.ORTULER) {
    const m = (q.z0 + q.z1) / 2, T = q.ust + 1.5; o.kutu(q.x0, q.x1, q.y, q.ust, q.z0, q.z1, ahsap(renk('#a8764e'), { bol: 1.2 }), 0, 'xXyYzZ'); for (let x = q.x0 + 0.5; x < q.x1; x += 1.6) o.kutu(x - 0.11, x + 0.11, q.y - 0.22, q.y, q.z0, q.z1, ahsap(KIRIS, { ao: 0.8 }), 0.02, 'xXyzZ');
    for (const z of [q.z0 - 0.3, q.z1 + 0.3]) o.dortgen([q.x0 - 0.3, q.ust + 0.1, z], [q.x1 + 0.3, q.ust + 0.1, z], [q.x1 + 0.3, T, m], [q.x0 - 0.3, T, m], [0, 1, 0], { k: K.kar, r: KAR, ao: 1 }); for (const [x, n] of [[q.x0 - 0.1, -1], [q.x1 + 0.1, 1]]) { o.ucg([x, q.ust, q.z0], [x, q.ust, q.z1], [x, T - 0.1, m], [n, 0, 0], ahsap(KIZIL)); o.kutu(Math.min(x, x + n * 0.1), Math.max(x, x + n * 0.1), q.y - 0.12, q.ust + 0.1, q.z0, q.z1, ahsap(KIRIS), 0, 'xXyYzZ'); }
    // Fırın Geçidi: duvarda kor ağızlar, tavanda fenerler
    for (const x of [-24.4, -17.6]) { const f = yuzey(o, 'x', q.z0, 1); f.kutu(x - 0.95, x + 0.95, 2, 4.1, 0, 0.14, { k: K.duz, r: renk('#a65a44') }, 0.03); f.kutu(x - 1.1, x + 1.1, 4.1, 4.3, 0, 0.2, { k: K.duz, r: TASK }); f.duz(x - 0.5, x + 0.5, 2.75, 3.55, 0.15, { k: K.duz, r: [1.95, 0.6, 0.06], ao: 1 }); for (const u of [-0.3, 0, 0.3]) f.kutu(x + u - 0.03, x + u + 0.03, 2.75, 3.55, 0.15, 0.18, { k: K.metal, r: DEMIR }); ek.isiklar.push([x - 0.3, 3.1, q.z0 + 0.7, SICAK], [x + 0.3, 3.1, q.z0 + 0.7, SICAK]); }
    for (const x of [-26, -21, -14.4]) { o.cubuk([x, q.y, m], [x, q.y - 0.4, m], 0.014, { k: K.metal, r: DEMIR }, 4); o.donel(x, m, [[0.08, q.y - 0.78], [0.15, q.y - 0.7], [0.13, q.y - 0.44], [0.04, q.y - 0.36]], 6, { k: K.duz, r: FENER, ao: 1 }, { duz: true }); ek.isiklar.push([x, q.y - 0.75, m, SICAK]); }
  }
}
function sundurma(o, ek) {
  for (const v of V.REVAKLAR) {
    const B = ahsap(KIRIS), x = v.sutunX; for (const z of v.sutunZ) { o.donel(x, z, [[v.r * 1.25, v.y], [v.r * 1.25, v.y + 0.4], [v.r, v.y + 0.45], [v.r * 0.92, v.tavan]], 8, ahsap(renk('#8c5c3c')), { duz: true }); for (const e of [-1, 1]) if (z + e > v.z0 && z + e < v.z1) o.cubuk([x, v.tavan - 1, z], [x, v.tavan - 0.05, z + e * 0.95], 0.08, B, 4); }
    o.kutu(v.x0 - 0.02, v.x0 + 0.5, v.tavan - 0.3, v.tavan, v.z0, v.z1, B, 0.02, 'xXyYzZ'); o.kutu(v.x0, v.x1, v.tavan, v.ust - 0.1, v.z0, v.z1, ahsap(renk('#a8764e'), { bol: 1.2 }), 0, 'xXyYzZ'); for (let z = v.z0 + 0.4; z < v.z1; z += 1.3) o.kutu(v.x0, v.x1, v.tavan - 0.18, v.tavan, z - 0.08, z + 0.08, { ...B, ao: 0.75 }, 0, 'xXyzZ');
    o.dortgen([v.x0 - 0.35, v.ust - 0.05, v.z0 - 0.3], [v.x0 - 0.35, v.ust - 0.05, v.z1], [v.x1, v.ust + 1.3, v.z1], [v.x1, v.ust + 1.3, v.z0 - 0.3], [-0.4, 1, 0], { k: K.kar, r: KAR, ao: 1, bol: 1.5 }); o.dortgen([v.x0 - 0.36, v.ust - 0.32, v.z0 - 0.3], [v.x0 - 0.36, v.ust - 0.32, v.z1], [v.x0 - 0.36, v.ust - 0.04, v.z1], [v.x0 - 0.36, v.ust - 0.04, v.z0 - 0.3], [-1, 0, 0], ahsap(LACI)); o.ucg([v.x0, v.ust - 0.1, v.z0 - 0.02], [v.x1, v.ust - 0.1, v.z0 - 0.02], [v.x1, v.ust + 1.2, v.z0 - 0.02], [0, 0, -1], ahsap(renk('#a8764e')));
    let i = 0; for (const z of [9.6, 16.4]) { const X = v.x0 + 0.4; o.cubuk([X, v.tavan - 0.3, z], [X, v.tavan - 0.6, z], 0.014, { k: K.metal, r: DEMIR }, 4); o.donel(X, z, [[0.08, v.tavan - 0.98], [0.15, v.tavan - 0.9], [0.13, v.tavan - 0.64], [0.04, v.tavan - 0.56]], 6, { k: K.duz, r: FENER, ao: 1 }, { duz: true }); ek.isiklar.push([X, v.tavan - 0.95, z, SICAK]); i++; }
  }
}
function korkuluk(o) {
  for (const k of V.KORKULUKLAR) { const Y = k.y + k.h, w = k.x1 - k.x0 > k.z1 - k.z0, L = w ? k.x1 - k.x0 : k.z1 - k.z0, n = Math.max(1, Math.round(L / 3)); o.kutu(k.x0 + 0.03, k.x1 - 0.03, k.y - 2.5, Y - 0.12, k.z0 + 0.03, k.z1 - 0.03, { k: K.sakinTas, r: TAS, bol: 0.8 }); ortu(o, k.x0, k.x1, Y - 0.14, k.z0, k.z1, 0.15, 0.03); for (let i = 0; i <= n; i++) { const u = (w ? k.x0 : k.z0) + 0.2 + (L - 0.4) * i / n, q = 0.24, X = w ? u : (k.x0 + k.x1) / 2, Z = w ? (k.z0 + k.z1) / 2 : u; o.kutu(X - q, X + q, k.y - 2.5, Y + 0.12, Z - q, Z + q, { k: K.duz, r: TASK }, 0.03); ortu(o, X - q, X + q, Y + 0.1, Z - q, Z + q, 0.14, 0.02); } }
}

// ---- teleferik: istasyon çatısındaki dev çark, haritayı çaprazlayan halat, kırmızı kabinler
const HAT = [[-78, 21, 74], [-33, 17, 36], [-0.25, 12.4, 2.75], [38, 23, -36], [88, 52, -88]];
function teleferik(o, ek) {
  const [x, y, z] = HAT[2], M = { k: K.metal, r: DEMIR, ao: 1 }, T = V.YAPILAR.find((b) => b.cati === 'istasyon'), Y = T.y; // çatı: tek eğimli kırmızı sundurma + çark kulesi
  for (const [a, b] of [[T.x0 + 0.5, T.z0 + 0.5], [T.x1 - 0.5, T.z0 + 0.5], [T.x0 + 0.5, T.z1 - 0.5], [T.x1 - 0.5, T.z1 - 0.5]]) { o.cubuk([a, Y, b], [x + (a - x) * 0.5, y - 0.5, z + (b - z) * 0.5], 0.2, ahsap(KIZIL, { ao: 1 }), 6, 0.16); } for (const q of [0.35, 0.7]) { const h = Y + (y - 0.5 - Y) * q, k = 1 - 0.5 * q, X = (T.x1 - T.x0) / 2 - 0.5, Z = (T.z1 - T.z0) / 2 - 0.5, C = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(([p, e]) => [x + p * k, h, z + e * k]); for (let i = 0; i < 4; i++) o.cubuk(C[i], C[(i + 1) % 4], 0.1, ahsap(KIRIS, { ao: 1 }), 4); }
  o.donel(x, z, [[0.5, y - 0.9], [0.5, y + 0.5], [0.001, y + 0.7]], 10, M); halka(o, [x, y, z], 3.1, 0.24, [1, 0, 0], [0, 0, 1], ahsap(KIZIL, { ao: 1 }), 32, 0.2); halka(o, [x, y, z], 3.36, 0.06, [1, 0, 0], [0, 0, 1], { k: K.metal, r: TUNC, ao: 1 }, 32, 0.26); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; o.cubuk([x + Math.cos(a) * 0.4, y, z + Math.sin(a) * 0.4], [x + Math.cos(a) * 3, y, z + Math.sin(a) * 3], 0.09, ahsap(SIVA, { ao: 1 }), 5); } ortu(o, x - 1.2, x + 1.2, y + 0.5, z - 1.2, z + 1.2, 0.2, 0);
  const L = Math.hypot(HAT[3][0] - HAT[1][0], HAT[3][2] - HAT[1][2]), nx = -(HAT[3][2] - HAT[1][2]) / L, nz = (HAT[3][0] - HAT[1][0]) / L;
  for (const e of [-1, 1]) for (let i = 0; i < HAT.length - 1; i++) { const a = HAT[i], b = HAT[i + 1], k = e * 3.1, S = 1.4 + i % 3, P = (f) => [a[0] + (b[0] - a[0]) * f + nx * k, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * S, a[2] + (b[2] - a[2]) * f + nz * k]; ip(o, P(0), P(1), S * 0, M, 1, null, 0.001); for (let q = 0; q < 12; q++) o.cubuk(P(q / 12), P((q + 1) / 12), 0.05, M, 4); for (const f of e > 0 ? [0.35, 0.85] : [0.18, 0.62]) { const p = P(f); if (Math.hypot(p[0] - x, p[2] - z) < 7) continue; vagon(o, p[0], p[1] - 4.3, p[2], 2, 2.7, 2, e > 0 ? KIZIL : [KIZIL, YESIL][i % 2], true); o.cubuk([p[0], p[1] - 1.75, p[2]], [p[0], p[1] + 0.1, p[2]], 0.09, M, 5); } }
  for (const [px, py, pz] of [HAT[1], HAT[3]]) direk(o, px, py, pz, nx, nz, py > 20 ? 2 : -14);
}
function direk(o, x, y, z, nx, nz, y0) { const S = { k: K.metal, r: KIZIL, ao: 1 }; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) o.cubuk([x + a * 1.6, y0, z + b * 1.6], [x + a * 0.4, y, z + b * 0.4], 0.16, S, 5, 0.1); for (let h = y0 + 2.5; h < y - 1; h += 2.8) { const k = 1.6 - 1.2 * (h - y0) / (y - y0), k2 = 1.6 - 1.2 * (Math.min(y, h + 2.8) - y0) / (y - y0), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const p = C[i], q = C[(i + 1) % 4]; o.cubuk([x + p[0] * k, h, z + p[1] * k], [x + q[0] * k2, Math.min(y, h + 2.8), z + q[1] * k2], 0.06, S, 4); } } o.cubuk([x - nx * 3.6, y, z - nz * 3.6], [x + nx * 3.6, y, z + nz * 3.6], 0.2, S, 6); }

// B üstünde köprülü vinç: raylar duvarlarda, ortada zincirle asılı dev buz kalıbı
function vinc(o, ek) {
  const Y = 9.6, S = ahsap(KIZIL, { ao: 1 }), M = { k: K.metal, r: DEMIR, ao: 1 }; for (const z of [2.4, 5]) o.kutu(14.6, 37.4, Y, Y + 0.55, z - 0.16, z + 0.16, S, 0.03, 'xXyYzZ'); for (let x = 15.4; x < 37; x += 1.5) o.cubuk([x, Y + 0.3, 2.4], [x + 0.75, Y + 0.3, 5], 0.07, ahsap(KIRIS, { ao: 1 }), 4); ortu(o, 14.6, 37.4, Y + 0.55, 2.24, 2.56, 0.1, 0); ortu(o, 14.6, 37.4, Y + 0.55, 4.84, 5.16, 0.1, 0);
  for (const x of [14.6, 36.6]) { o.kutu(x, x + 0.8, 6, Y, 2, 5.4, ahsap(KIRIS, { ao: 0.95 }), 0.04); } const cx = 25, cz = 3.7; o.kutu(cx - 1.1, cx + 1.1, Y + 0.5, Y + 1.7, cz - 1.5, cz + 1.5, S, 0.06, 'xXyYzZ'); ortu(o, cx - 1.1, cx + 1.1, Y + 1.7, cz - 1.5, cz + 1.5, 0.2, 0.05); o.donel(cx, cz, [[0.45, Y - 0.35], [0.45, Y + 0.3]], 10, M);
  for (const [a, b] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) o.cubuk([cx, Y - 0.3, cz], [cx + a, 7.7, cz + b], 0.045, M, 4); o.kutu(cx - 1.25, cx + 1.25, 5.2, 7.7, cz - 1.25, cz + 1.25, { k: K.billur, r: carp(BUZ, 0.95), olc: 7, ao: 1 }, 0.14, 'xXyYzZ'); for (const q of [-0.5, 0.5]) { o.kutu(cx + q - 0.07, cx + q + 0.07, 5.17, 7.74, cz - 1.28, cz + 1.28, M, 0, 'xXyYzZ'); } sarkit(o, [cx - 1.1, cz - 1.1], [cx + 1.1, cz + 1.1], 5.22, 8, () => 0.6); ek.isiklar.push([cx, 4.9, cz, SOGUK]);
}

// ---- sokak üstü: flamalar, fener dizileri
function asili(o, ek, r) {
  const S = { k: K.duz, r: DEMIR, ao: 1 }, A = [A_R, SIVA, KIZIL], B = [B_R, SIVA, LACI], O = [KIZIL, SIVA, YESIL, renk('#e0b24a')];
  flama(o, [-34, 7.4, 12.6], [-28, 7.6, 11.6], 0.5, A, S); flama(o, [-34, 7.2, -7.6], [-28, 7.4, -8.6], 0.5, A, S); flama(o, [-12, 7.8, -14.8], [-19.6, 7.2, -21.6], 0.6, A, S); flama(o, [15, 6.8, 19.4], [22, 6.8, 21], 0.5, B, S); flama(o, [24, 7, -9], [30, 7, -10], 0.4, B, S); flama(o, [-7, 5.6, 27], [-6.6, 6, 33], 0.5, O, S);
  // orta meydan: istasyondan saçaklara yayılan ampul dizileri
  for (const [a, b] of [[[-4, 7.4, 5.3], [-12, 7, 10]], [[-4, 7.4, 0.2], [-12, 7.4, -5]], [[3.5, 7.4, 0.2], [9, 7.2, -1.2]], [[3.5, 7.4, 5.3], [9, 7.2, 11]], [[-12, 6.8, 18], [-7, 6.8, 17]], [[-20, 5.4, 25], [-15, 6.6, 19.5]]]) ip(o, a, b, 0.7, S, 9, (i, m) => o.donel(m[0], m[2], [[0.001, m[1] - 0.24], [0.08, m[1] - 0.16], [0.05, m[1] - 0.04]], 5, { k: K.duz, r: FENER, ao: 1 }, { duz: true }));
  for (const [x, y, z] of [[-10, 6, -3.4], [-8.6, 6.1, 7.7], [6.4, 6.1, 8], [6.4, 6, -2.6]]) ek.isiklar.push([x, y, z, SICAK]);
  // uzun bölge sancakları: üst duvarlarda
  for (const [ax, sb, yn, u, y, c] of SANCAK) { const f = yuzey(o, ax, sb, yn), w = 0.62; f.kutu(u - w - 0.1, u + w + 0.1, y + 2.6, y + 2.7, 0.02, 0.24, ahsap(KIRIS)); o.dortgen(f.W(u - w, y + 2.6, 0.18), f.W(u + w, y + 2.6, 0.18), f.W(u + w, y + 0.4, 0.2), f.W(u - w, y + 0.4, 0.2), f.n, { k: K.kumas + 0.25, uv: [[0.51, 0], [0.61, 0], [0.61, 0.5], [0.51, 0.5]], r: c, ao: 1 }); o.ucg(f.W(u - w, y + 0.4, 0.2), f.W(u + w, y + 0.4, 0.2), f.W(u, y - 0.1, 0.2), f.n, { k: K.kumas + 0.25, uv: [[0.51, 0], [0.61, 0], [0.56, 0.1], [0.56, 0.1]], r: c, ao: 1 }); f.kutu(u - w * 0.45, u + w * 0.45, y + 1.35, y + 1.5, 0.2, 0.3, { k: K.duz, r: SIVA }); f.kutu(u - 0.08, u + 0.08, y + 0.95, y + 1.9, 0.2, 0.3, { k: K.duz, r: SIVA }); }
}

// ---- duvar dibi kar yığınları (alçak, takılmaz)
function yiginlar(o, r, dunya) {
  const alan = [...V.ZEMINLER.filter((q) => q[5] !== 'ahsap').map(([a, b, c, d, y]) => [a, b, c, d, y, Math.round((b - a + d - c) * 0.6)])];
  dipler(dunya, r, alan, (x, y, z) => { if (!dunya.dolu(x, z, 0.5, y + 3.35, y + 3.6)) return; const R = 0.5 + r() * 0.6, h = 0.12 + r() * 0.2; o.donel(x, z, [[R, y - 0.02], [R * 0.82, y + h * 0.42], [R * 0.5, y + h * 0.82], [0.001, y + h]], 11, { k: K.kar, r: KAR, ao: 0.97 }, { faz: r() * 3 }); }, 0.55);
}

function isaretler(t) {
  const D = 0.1, e = (ad, a, b, h, n) => t.ekle(ad, a, b, h, n);
  e('A', [-11.6, 6.4, -36 + D], [-8.6, 6.4, -36 + D], 3, [0, 0, 1]); e('A', [-20 + 0.62, 6.2, -20], [-20 + 0.62, 6.2, -17.2], 0.01, [1, 0, 0]); e('A', [-20.8, 6, -19.4], [-20.8, 6, -17.6], 1.4, [-1, 0, 0]); e('A', [-2.3, 5.55, -14.4], [-0.7, 5.55, -14.4], 1.3, [0, 0, 1]);
  e('B', [36 - D, 3.2, -2.8], [36 - D, 3.2, 0], 2.8, [-1, 0, 0]); e('B', [15 + D, 4.6, 5.2], [15 + D, 4.6, 7.6], 2.4, [1, 0, 0]); e('B', [17.6, 4.7, 20.6], [19.4, 4.7, 20.6], 1.5, [0, 0, 1]); e('B', [14.4, 4.5, 0.8], [14.4, 4.5, 2.2], 1.4, [-1, 0, 0]);
  e('A^', [-28 + D, 0, 0], [-28 + D, 0, 1], 0.01, [1, 0, 0]); e('A>', [-26.6, 4.2, 20 + D], [-25, 4.2, 20 + D], 1.6, [0, 0, 1]); e('<A', [-5.6, 5, -6 + D], [-4.2, 5, -6 + D], 1.4, [0, 0, 1]); e('B>', [9 - D, 4.8, 4.6], [9 - D, 4.8, 6.2], 1.5, [-1, 0, 0]); e('B>', [-19.6, 3.2, 33.6], [-19, 3.2, 33.6], 0.01, [0, 0, -1]);
  e('KIZAK ALANI', [-24.4, 4.5, 20 + D], [-21, 4.5, 20 + D], 0.9, [0, 0, 1]); e('TELEFERİK', [-2.4, 5.6, 5.5 + D], [1.9, 5.6, 5.5 + D], 1.1, [0, 0, 1]); e('TELEFERİK', [-2.4, 5.6, -D], [1.9, 5.6, -D], 1.1, [0, 0, -1]); e('ÇAN AVLUSU', [-16.8, 5.2, -36 + D], [-12.8, 5.2, -36 + D], 0.01, [0, 0, 1]); e('BUZ AMBARI', [36 - D, 5.0, 2], [36 - D, 5.0, 5.6], 1, [-1, 0, 0]); e('FIRIN GEÇİDİ', [-28.12, 5.3, 1], [-28.12, 5.3, 4], 0.8, [-1, 0, 0]); e('KAR YOLU', [-18, 4.1, 27.5 + D], [-15, 4.1, 27.5 + D], 0.8, [0, 0, 1]);
}

// ---- çevre: karlı yamaç, çam ormanı, doruklar
function cevre(o, r) {
  const T = Math.PI * 2, d = (a, f, p) => Math.sin(a * T * f + p), sirt = (a) => 0.55 + 0.22 * d(a, 3, 1) + 0.18 * d(a, 7, 2.2) + 0.12 * d(a, 13, 4) + 0.10 * d(a, 23, 0.6), vadi = (a) => { const q = Math.abs(((a - 0.36 + 1.5) % 1) - 0.5); return Math.max(0, 1 - q / 0.24); }; // güneybatı: vadi açıklığı
  const yuk = (a, q) => { if (q <= 0) return -3; const v = vadi(a), in_ = -3 - Math.min(1, q / 45) * (8 + 26 * v), dag = Math.pow(Math.max(0, (q - 70) / 170), 0.9) * 150 * sirt(a) * (1 - 0.55 * v); return in_ + (q > 70 ? dag * (q > 235 ? 0.8 : 1) + (Math.sin(a * 311 + q) * 5) : Math.sin(a * 97 + q * 0.3) * Math.min(3, q * 0.08)); };
  arazi(o, [-43, 44, -42, 40], [0, 6, 16, 30, 48, 72, 98, 126, 156, 190, 224, 262], 88, yuk, (y, ny, q) => { const kaya = q > 60 && ny < 0.70; return { k: kaya ? K.kaya : K.kar, r: kaya ? carp([0.62, 0.66, 0.86], 0.85) : q > 60 ? [0.86, 0.90, 1.0] : KAR, olc: kaya ? 24 : 20 }; });
  for (let i = 0, n = 0; n < 150 && i < 900; i++) { const a = r(), q = 4 + r() * r() * 74, an = a * T, c = Math.cos(an), s = Math.sin(an), tt = Math.min(43.5 / Math.max(1e-6, Math.abs(c)), 41 / Math.max(1e-6, Math.abs(s))), x = 0.5 + c * (tt + q), z = -1 + s * (tt + q); if (q < 14 && x > 30) continue; n++; camAgaci(o, x, yuk(a, q) - 0.8, z, 6 + r() * 6, 1.9 + r() * 1.3, r, 6, true); }
}
