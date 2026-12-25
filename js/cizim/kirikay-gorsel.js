// KIRIKAY'ın görünen katmanı: boşlukta yüzen adalar, aytaşı ve metal rasathane-kent, kristal ışıklar.
// Çarpışma sim/haritalar/kirikay.js'ten gelir; burada yalnız görüntü üretilir. Yerçekimi oyunu yalnız görseldir (kopuk katlar, ters kuleler).
import * as THREE from 'three';
import { KATMAN as K } from './dokular.js';
import { renk, carp, karis } from './orgu.js';
import { dis, merdiven, yuzey, yuzeyCapraz } from './yapi.js';
import { balkonKapisi, balkonlar } from './balkon.js';
import * as V from '../sim/harita-ham.js';

const TON = ['#efe6dc', '#cfdce6', '#f0d3c4'].map(renk), AYTASI = renk('#f1e9e2'), KOYU = renk('#5d6b93'), GECE = renk('#3d456e'), BAKIR = renk('#d08f63'), PIRINC = renk('#d9b36a'), KAYA = [0.92, 0.80, 1.0], KAYA2 = [0.55, 0.46, 0.64], GOVDE = renk('#c4c3d2');
const KEHRIBAR = renk('#ffa04d'), TURKUAZ = renk('#35d8cb'), MOR = renk('#a57bff'), PEMBE = renk('#ff7fa8');
const ISIK = { [KEHRIBAR]: [1.15, 0.52, 0.10], [TURKUAZ]: [0.10, 0.78, 0.72], [MOR]: [0.52, 0.30, 1.05], [PEMBE]: [1.0, 0.35, 0.5] };
export const TABELA = { A: '#e8792c', B: '#0f9c94', yazi: '#fdf4ff', levha: '#34335f', kenar: '#d9b36a', font: '"Trebuchet MS",sans-serif', isik: ['#ffffff', 0.45] };
// Bölgeye göre vurgu rengi: kuzey (A) kehribar, güney (B) turkuaz, orta mor
const vurgu = (x, z) => (z < -13 ? KEHRIBAR : z > 9 ? TURKUAZ : MOR);
const parlak = (c) => ({ k: K.billur, r: c, ao: 1 });

export function kirikayOr(o, r, t, dunya, olc) {
  const ek = { isiklar: [], donen: [] };
  olc('zemin', () => zeminler(o)); olc('yapi', () => V.YAPILAR.forEach((b, i) => bina(o, b, i, r, ek))); olc('balkon', () => sekiler(o));
  olc('kose', () => V.KOSELER.forEach((k) => pah(o, k))); olc('kapi', () => V.KEMERLER.forEach((k) => kapi(o, k, ek))); olc('kule', () => kule(o, ek));
  olc('siper', () => siperler(o, r, ek)); olc('ortu', () => { ortuler(o, ek); korkuluklar(o); }); olc('bitki', () => billurlar(o, r, dunya, ek));
  isaretler(t); olc('dis', () => adalar(o, r)); return ek;
}

// ---- parçalar
// Yontulmuş kristal: a dip, b uç
function kristal(o, a, b, R, s, n = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), e = B.clone().sub(A), L = e.length(); e.divideScalar(L);
  const u = (Math.abs(e.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).cross(e).normalize(), w = e.clone().cross(u), h = (k, q, m) => { const f = k / n * Math.PI * 2; return A.clone().addScaledVector(e, L * m).addScaledVector(u, Math.cos(f) * q).addScaledVector(w, Math.sin(f) * q); };
  for (let k = 0; k < n; k++) for (const [q0, m0, q1, m1] of [[R * 0.72, 0, R, 0.62], [R, 0.62, R * 0.03, 1]]) {
    const P = [h(k, q0, m0), h(k + 1, q0, m0), h(k + 1, q1, m1), h(k, q1, m1)], N = P[1].clone().sub(P[0]).cross(P[3].clone().sub(P[0])).normalize(); if (N.dot(P[0].clone().sub(A).addScaledVector(e, -e.dot(P[0].clone().sub(A)))) < 0) N.negate();
    const q = N.toArray(), f = 0.82 + 0.3 * ((k * 7 + (m0 ? 3 : 0)) % 5) / 5; o.dortgenN(P.map((p) => p.toArray()), [q, q, q, q], [[k * 0.2, m0], [k * 0.2 + 0.2, m0], [k * 0.2 + 0.2, m1], [k * 0.2, m1]], { ...s, r: carp(s.r, f) });
  }
}
function kume(o, x, z, y, R, h, c, r, n = 5) { // R yarıçaplı, h yüksekliğinde kristal kümesi
  o.donel(x, z, [[R, y - 0.05], [R * 0.92, y + 0.16], [R * 0.5, y + 0.3], [0.001, y + 0.34]], 9, { k: K.kaya, r: KAYA, olc: 2 }, { duz: true });
  kristal(o, [x, y, z], [x + (r() - 0.5) * 0.16 * h, y + h, z + (r() - 0.5) * 0.16 * h], R * 0.52, parlak(c));
  for (let i = 0; i < n; i++) { const a = (i + r() * 0.6) / n * 6.283, d = R * (0.42 + r() * 0.12), eg = R * (0.82 - d / R * 0.1), H = h * (0.42 + r() * 0.36); kristal(o, [x + Math.cos(a) * d * 0.7, y, z + Math.sin(a) * d * 0.7], [x + Math.cos(a) * eg, y + H, z + Math.sin(a) * eg], R * (0.2 + r() * 0.12), parlak(karis(c, r() < 0.35 ? PEMBE : c, 0.5))); }
}
// Halka: eğik çember (kesiti kare), m merkez, R yarıçap, e iki eksen vektörü
function halka(o, m, R, k, u, w, s, n = 28, bas = 0, son = 1) {
  const U = new THREE.Vector3(...u).normalize(), W = new THREE.Vector3(...w).normalize(), N = U.clone().cross(W).normalize(), P = (f, q, d) => { const a = f * Math.PI * 2; return new THREE.Vector3(...m).addScaledVector(U, Math.cos(a) * q).addScaledVector(W, Math.sin(a) * q).addScaledVector(N, d).toArray(); };
  for (let i = 0; i < n; i++) { const a = bas + (son - bas) * i / n, b = bas + (son - bas) * (i + 1) / n, c = (a + b) * Math.PI, y = U.clone().multiplyScalar(Math.cos(c)).addScaledVector(W, Math.sin(c)); for (const [q0, d0, q1, d1, nn] of [[R + k, -k, R + k, k, y], [R - k, -k, R - k, k, y.clone().negate()], [R - k, k, R + k, k, N], [R - k, -k, R + k, -k, N.clone().negate()]]) o.dortgen(P(a, q0, d0), P(b, q0, d0), P(b, q1, d1), P(a, q1, d1), nn.toArray(), s); }
}
// Adanın dibi: dikdörtgenin altında daralan kaya kökü
function kok(o, x0, x1, z0, z1, y, d, s) {
  const px = (x1 - x0) * 0.32, pz = (z1 - z0) * 0.32, A = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], B = [[x0 + px, z0 + pz], [x1 - px, z0 + pz], [x1 - px, z1 - pz], [x0 + px, z1 - pz]], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = [(A[i][0] + A[j][0]) / 2 - mx, -2, (A[i][1] + A[j][1]) / 2 - mz]; o.dortgen([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y - d * 0.6, B[j][1]], [B[i][0], y - d * 0.6, B[i][1]], n, s); o.ucg([B[i][0], y - d * 0.6, B[i][1]], [B[j][0], y - d * 0.6, B[j][1]], [mx + px * 0.3, y - d, mz - pz * 0.2], n, s); }
}

// ---- zemin
const ZK = { tas: K.aytasi, karo: K.aytasi, metal: K.panel, cakil: K.kaya }, ZR = { tas: renk('#cfcae6'), karo: renk('#ece2ee'), metal: renk('#8f90b8'), cakil: [1.25, 1.2, 1.75] };
function zeminler(o) {
  const serit = (x0, x1, z0, z1, w, y, q) => { for (const [a, b, c, d] of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) o.dortgen([a, y, c], [b, y, c], [b, y, d], [a, y, d], [0, 1, 0], q); };
  for (const [x0, x1, z0, z1, y, m] of V.ZEMINLER) {
    o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: ZK[m], r: ZR[m], bol: 0.7, olc: m === 'cakil' ? 4 : undefined });
    const teras = V.ZEMINLER.some((q) => q[4] < y && q[0] <= x0 && q[1] >= x1 && q[2] <= z0 && q[3] >= z1), d = teras ? 1.7 : 1.1;
    for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z0], [x1, z1], [1, 0, 0]]]) o.dortgen([a[0], y - d, a[1]], [b[0], y - d, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], n, { k: K.panel, r: GOVDE, bol: 0.9 });
    if (!teras) kok(o, x0, x1, z0, z1, y - d, 5 + Math.min(9, Math.min(x1 - x0, z1 - z0) * 0.7), { k: K.kaya, r: KAYA2, ao: 0.9, bol: 4 });
    if (Math.min(x1 - x0, z1 - z0) >= 4) serit(x0, x1, z0, z1, 0.42, y + 0.006, { k: K.panel, r: carp(KOYU, 1.5), bol: 0.7 });
  }
  // A: kırık merceğin yer halkaları; B: billur damarları; çukur: yörünge çizgileri; liman: yıldız gülü
  const cember = (x, z, y, R, w, s, a0 = 0, a1 = 1, n = 40) => { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / n) * 6.2832, b = (a0 + (a1 - a0) * (i + 1) / n) * 6.2832, P = (f, q) => [x + Math.cos(f) * q, y, z + Math.sin(f) * q]; o.dortgen(P(a, R), P(b, R), P(b, R + w), P(a, R + w), [0, 1, 0], s); } }, cz = (c, k = 0.55) => ({ k: K.duz, r: carp(c, k), ao: 0.95 }), koyu = { k: K.panel, r: carp(KOYU, 1.25), ao: 0.95 };
  const [q0, q1, q2, q3] = V.BOLGELER.A.kurma, ax = (q0 + q1) / 2, az = (q2 + q3) / 2; cember(ax, az, 3.008, 4.6, 0.5, koyu); cember(ax, az, 3.012, 4.78, 0.12, cz(KEHRIBAR, 0.8)); cember(ax, az, 3.008, 7.4, 0.3, koyu, 0.05, 0.9, 56);
  const [p0, p1, p2, p3] = V.BOLGELER.B.kurma, bx = (p0 + p1) / 2, bz = (p2 + p3) / 2; cember(bx, bz, 0.008, 4.9, 0.4, koyu); cember(bx, bz, 0.012, 5.04, 0.12, cz(TURKUAZ, 0.8));
  for (const [R, w, k] of [[2.6, 0.12, 1], [4.1, 0.22, 0], [4.15, 0.08, 1], [6.1, 0.12, 0]]) cember(3.2, 0.4, k ? 0.012 : 0.008, R, w, k ? cz(MOR, 0.75) : koyu, 0, 1, 48);
  cember(36.6, 0, 2.008, 2.2, 0.28, koyu); cember(-31.6, 0, 2.008, 2.2, 0.28, koyu); cember(-31.6, 0, 2.012, 2.3, 0.08, cz(PIRINC, 0.9));
  for (const [b, c] of [['A', KEHRIBAR], ['B', TURKUAZ]]) { const [x0, x1, z0, z1] = V.BOLGELER[b].kurma, y = V.ZEMINLER.find((q) => q[0] <= x0 && q[1] >= x1 && q[2] <= z0 && q[3] >= z1)[4]; serit(x0, x1, z0, z1, 0.16, y + 0.014, { k: K.duz, r: c, bol: 0.8 }); serit(x0 + 0.24, x1 - 0.24, z0 + 0.24, z1 - 0.24, 0.07, y + 0.014, { k: K.duz, r: AYTASI, bol: 0.8 }); }
  for (const m of V.MERDIVENLER) merdiven(o, m, K.panel, { ust: renk('#b9b8dc'), tas: carp(AYTASI, 1.05), task: KOYU, yan: K.panel });
}

// ---- yapılar: kaplama, dikme, ışık kuşağı, yarık pencereler, kornişler
function bina(o, b, no, r, ek) {
  const ton = TON[b.ton], mz = (b.z0 + b.z1) / 2, A = 0.25; let lamba = 0;
  for (const [ax, sabit, yon, a0, a1] of [['x', b.z0, -1, b.x0, b.x1], ['x', b.z1, 1, b.x0, b.x1], ['z', b.x0, -1, b.z0, b.z1], ['z', b.x1, 1, b.z0, b.z1]]) {
    const f = yuzey(o, ax, sabit, yon), bak = (u) => { const p = f.W(u, 0, 0.12); return dis(p[0], p[2]); }; let bas = a0, ilk = bak(a0 + A / 2);
    for (let u = a0 + A * 1.5; ; u += A) { const q = u < a1 ? bak(u) : null; if (q && q.alt === ilk.alt && q.tur === ilk.tur) continue; const son = q ? u - A / 2 : a1; if (ilk.alt < b.y - 0.05) parca(f, bas, son, ilk); bas = son; ilk = q; if (!q) break; }
  }
  function parca(f, u0, u1, d) {
    const zemin = d.tur === 'zemin' || d.tur === 'merdiven', y1 = b.y, en = u1 - u0, orta = f.W((u0 + u1) / 2, 0, 0), c = vurgu(orta[0], orta[2]);
    if (d.tur === 'dis') { f.duz(u0, u1, -2.5, y1, 0, { k: K.panel, r: carp(ton, 0.86), bol: 3, ao: 0.95 }); f.kutu(u0, u1, y1 - 0.3, y1, 0, 0.16, { k: K.duz, r: KOYU, ao: 1 }); for (let u = u0 + 1.6; u < u1 - 1; u += 2.6) f.duz(u, u + 0.4, y1 - 3.2 - (Math.round(u) % 3), y1 - 1.4, 0.02, parlak(carp(c, 0.8))); return; }
    const t0 = d.ust, y0 = d.alt, alt = Math.min(y1, t0 + 2.9), s = { k: K.panel, r: carp(ton, 0.97), bol: 0.95, kir: undefined };
    f.duz(u0, u1, y0, alt, 0, zemin ? { ...s, r: carp(ton, 0.93) } : s); if (alt < y1) f.duz(u0, u1, alt, y1, 0, { k: K.aytasi, r: karis(ton, AYTASI, 0.45), bol: 1.4, olc: 5 });
    f.kutu(u0, u1, y1 - 0.42, y1 - 0.16, 0, 0.1, { k: K.duz, r: BAKIR, ao: 0.95 }); f.kutu(u0, u1, y1 - 0.16, y1, 0, 0.2, { k: K.duz, r: KOYU, ao: 1 });
    if (!zemin) return;
    f.kutu(u0, u1, y0, t0 + 0.34, 0, 0.05, { k: K.panel, r: KOYU }); if (en < 0.9) return;
    if (y1 > t0 + 3.5) { f.kutu(u0, u1, t0 + 2.84, t0 + 3.0, 0, 0.07, { k: K.duz, r: KOYU }); f.duz(u0 + 0.05, u1 - 0.05, t0 + 2.895, t0 + 2.945, 0.075, parlak(c)); }
    const n = Math.max(1, Math.round(en / 3.1)), ad = en / n;
    for (let i = 0; i <= n; i++) { const m = Math.min(u1 - 0.16, Math.max(u0 + 0.16, u0 + ad * i)); f.kutu(m - 0.16, m + 0.16, t0 + 0.34, y1 - 0.42, 0, 0.06, { k: K.panel, r: GOVDE, bol: 1.2 }); }
    for (let i = 0; i < n; i++) {
      const m = u0 + ad * (i + 0.5); if (ad < 1.5) continue;
      for (let y = t0 + 3.55, k = 0; y + 1.7 < y1 - 0.5; y += 2.5, k++) { if (balkonKapisi(f.W(m, y + 0.8, 0))) continue; const lit = (i * 5 + k * 3 + no) % 7 < 3, g = 0.24; f.kutu(m - g - 0.1, m + g + 0.1, y - 0.1, y + 1.7, 0, 0.05, { k: K.duz, r: KOYU }); f.duz(m - g, m + g, y, y + 1.6, 0.055, lit ? parlak(karis(c, AYTASI, 0.25)) : { k: K.duz, r: carp(GECE, 1.25), ao: 0.95 }); f.duz(m - g, m + g, y + 0.98, y + 1.04, 0.06, { k: K.duz, r: KOYU }); }
      if ((i + no) % 2 === 0 && lamba < 5) { lamba++; const y = t0 + 2.35, p = f.W(m, y, 0.16); f.kutu(m - 0.09, m + 0.09, y - 0.3, y + 0.02, 0, 0.08, { k: K.duz, r: BAKIR }); f.kutu(m - 0.06, m + 0.06, y - 0.24, y + 0.26, 0.08, 0.16, parlak(karis(c, AYTASI, 0.35))); const l = f.W(m, y, 0.42); ek.isiklar.push([l[0], y, l[2], ISIK[c]]); }
    }
  }
  tepe(o, b, r, ton, mz < -13 ? KEHRIBAR : mz > 9 ? TURKUAZ : MOR);
}
// Balkonlar: metal gözlem sekisi, ışıklı ara kuşak, alnında bölge renginde ışık şeridi
function sekiler(o) {
  const c = (b) => vurgu((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2), koyu = { k: K.duz, r: KOYU, ao: 0.97 };
  balkonlar(o, { doseme: { k: K.panel, r: GOVDE, bol: 1 }, direk: koyu, orta: (p, b) => parlak(carp(c(b), 0.85)), kupeste: { k: K.duz, r: BAKIR, ao: 1, pah: 0.012 }, payanda: { k: K.panel, r: KOYU } },
    { cerceve: { k: K.duz, r: BAKIR }, kanat: () => ({ k: K.panel, r: KOYU }), cam: { k: K.billur, r: carp(MOR, 0.8), ao: 1 } },
    (o, b, f, u0, u1, d) => { f.duz(u0 + 0.04, u1 - 0.04, b.y - 0.12, b.y - 0.07, d + 0.004, parlak(c(b))); });
}
function tepe(o, b, r, ton, c) {
  const { x0, x1, z0, z1, y } = b, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, k = Math.min(w, d), S = { k: K.panel, r: carp(ton, 0.95), ao: 1 };
  o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], { k: K.panel, r: carp(ton, 0.8), ao: 0.95 });
  if (b.cati === 'yuzen') { // kopuk üst kat: binadan ayrılmış, altında ışık
    const p = k * 0.12, h = 2.4 + r() * 1.6, a = y + 1.7; o.kutu(x0 + p, x1 - p, a, a + h, z0 + p, z1 - p, S, 0.12, 'xXyYzZ'); o.kutu(x0 + p - 0.12, x1 - p + 0.12, a + h - 0.3, a + h - 0.1, z0 + p - 0.12, z1 - p + 0.12, { k: K.duz, r: BAKIR, ao: 1 }); o.kutu(x0 + p - 0.03, x1 - p + 0.03, a + 0.5, a + 0.62, z0 + p - 0.03, z1 - p + 0.03, parlak(c));
    kristal(o, [mx, a + 0.1, mz], [mx, y + 0.15, mz], Math.min(1, k * 0.14), parlak(c)); for (let i = 0; i < 5; i++) { const f = r() * 6.28, q = 0.3 + r() * 0.5; o.donel(mx + Math.cos(f) * k * 0.3, mz + Math.sin(f) * k * 0.3, [[0.001, y + 0.4 + q * 0.2], [q * 0.6, y + 0.7 + q * 0.4], [q * 0.35, y + 0.95 + q * 0.6], [0.001, y + 1.1 + q * 0.7]], 5, { k: K.kaya, r: KAYA, ao: 1 }, { duz: true }); }
    if (r() < 0.7) kristal(o, [mx, a + h, mz], [mx + r() - 0.5, a + h + 3 + r() * 2, mz], 0.6, parlak(c));
  } else if (b.cati === 'billur') { for (let i = 0; i < 6; i++) { const f = i / 6 * 6.283 + r(), q = i ? k * 0.26 : 0, h = (i ? 1.8 : 4) + r() * 2; kristal(o, [mx + Math.cos(f) * q, y - 0.1, mz + Math.sin(f) * q], [mx + Math.cos(f) * q * 1.7, y + h, mz + Math.sin(f) * q * 1.7], k * (i ? 0.09 : 0.14), parlak(i % 3 ? c : karis(c, PEMBE, 0.5))); } }
  else if (b.cati === 'halka') { const R = Math.min(4.2, k * 0.55), m = [mx, y + R + 1.4, mz]; o.kutu(mx - 0.5, mx + 0.5, y, y + 1.2, mz - 0.5, mz + 0.5, S, 0.08); halka(o, m, R, 0.16, [1, 0.25, 0], [0, 0.35, 1], { k: K.metal, r: PIRINC, ao: 1 }, 32); halka(o, m, R * 0.72, 0.12, [0.3, 1, 0], [0.2, 0, 1], { k: K.metal, r: BAKIR, ao: 1 }, 28); o.donel(m[0], m[2], [[0.001, m[1] - 0.9], [0.65, m[1] - 0.6], [0.9, m[1]], [0.65, m[1] + 0.6], [0.001, m[1] + 0.9]], 8, parlak(c), { duz: true }); }
  else { for (const [a, e, g, h] of [[x0, x1, z0, z0 + 0.3], [x0, x1, z1 - 0.3, z1], [x0, x0 + 0.3, z0, z1], [x1 - 0.3, x1, z0, z1]]) o.kutu(a, e, y, y + 0.55, g, h, S); const ax = x0 + 0.8 + r() * (w - 1.6), az = z0 + 0.8 + r() * (d - 1.6); o.cubuk([ax, y, az], [ax, y + 4.2, az], 0.07, { k: K.metal, r: KOYU, ao: 1 }, 5, 0.03); kristal(o, [ax, y + 4, az], [ax, y + 5, az], 0.16, parlak(c)); }
}

// ---- pahlı köşe, kapı, kule
function pah(o, [x, z, a, b, y0, y1, ton]) {
  const u = Math.hypot(a, b), n = [Math.sign(a) * Math.abs(b) / u, 0, Math.sign(b) * Math.abs(a) / u], f = yuzeyCapraz(o, [x + a, z], [x, z + b], n), c = vurgu(x, z);
  f.duz(0, u, y0, y1, 0, { k: K.panel, r: carp(TON[ton], 0.95), bol: 0.9 }); f.kutu(0, u, y0, y0 + 0.34, 0, 0.05, { k: K.panel, r: KOYU }); if (y1 > y0 + 3.4) f.duz(0.05, u - 0.05, y0 + 2.895, y0 + 2.945, 0.03, parlak(c));
  f.duz(u / 2 - 0.05, u / 2 + 0.05, y0 + 0.6, Math.min(y1 - 0.5, y0 + 2.6), 0.02, parlak(carp(c, 0.8))); f.kutu(-0.05, u + 0.05, y1 - 0.18, y1, 0, 0.12, { k: K.duz, r: KOYU });
  o.ucg([x + a, y1, z], [x, y1, z + b], [x, y1, z], [0, 1, 0], { k: K.panel, r: carp(TON[ton], 0.8), ao: 1 });
}
function kapi(o, k, ek) {
  const x = k.eksen === 'x', { orta, r, basik } = V.kemerProfili(k), a0 = x ? k.x0 : k.z0, a1 = x ? k.x1 : k.z1, d0 = x ? k.z0 : k.x0, d1 = x ? k.z1 : k.x1, bas = k.y + k.bas, n = 16, c = k.ad === 'A' ? KEHRIBAR : k.ad === 'B' ? TURKUAZ : MOR, S = { k: K.panel, r: GOVDE, bol: 0.9 }, P = (u, y, d) => (x ? [u, y, d] : [d, y, u]);
  const q = (i, e) => { const t = Math.PI * i / n; return [orta + Math.cos(t) * (r + e), bas + Math.sin(t) * (basik + e)]; };
  for (const [d, yon] of [[d0, -1], [d1, 1]]) {
    const f = yuzey(o, x ? 'x' : 'z', d, yon); f.duz(a0, orta - r, k.y, k.ust, 0, S); f.duz(orta + r, a1, k.y, k.ust, 0, S);
    for (let i = 0; i < n; i++) { const A = q(i, 0), B = q(i + 1, 0), C = q(i, 0.09), E = q(i + 1, 0.09), F = q(i, 0.34), G = q(i + 1, 0.34), dd = d + yon * 0.05; o.dortgen(P(...A, d), P(...B, d), P(B[0], k.ust, d), P(A[0], k.ust, d), f.n, S); o.dortgen(P(...A, dd), P(...B, dd), P(...E, dd), P(...C, dd), f.n, parlak(c)); o.dortgen(P(...C, dd), P(...E, dd), P(...G, dd), P(...F, dd), f.n, { k: K.duz, r: KOYU }); }
    for (const u of [orta - r, orta + r - 0.09]) f.duz(u + (u < orta ? -0.09 : 0.09), u + (u < orta ? 0 : 0.18), k.y, bas, 0.05, parlak(c));
    f.kutu(a0, a1, k.ust - 0.3, k.ust, 0, 0.16, { k: K.duz, r: KOYU }); f.kutu(a0, a1, k.ust - 0.62, k.ust - 0.5, 0, 0.08, { k: K.duz, r: BAKIR });
  }
  for (let i = 0; i < n; i++) { const A = q(i, 0), B = q(i + 1, 0), m = Math.PI * (i + 0.5) / n; o.dortgen(P(...A, d0), P(...B, d0), P(...B, d1), P(...A, d1), x ? [-Math.cos(m), -Math.sin(m), 0] : [0, -Math.sin(m), -Math.cos(m)], { k: K.panel, r: KOYU, ao: 0.8 }); }
  for (const [u, yn] of [[orta - r, 1], [orta + r, -1]]) o.dortgen(P(u, k.y, d0), P(u, k.y, d1), P(u, bas, d1), P(u, bas, d0), x ? [yn, 0, 0] : [0, 0, yn], S);
  o.dortgen(P(a0, k.ust, d0), P(a1, k.ust, d0), P(a1, k.ust, d1), P(a0, k.ust, d1), [0, 1, 0], { k: K.duz, r: KOYU, ao: 1 });
  const dm = (d0 + d1) / 2; kristal(o, P(orta, k.ust - 0.05, dm), P(orta, k.ust + 1.3, dm), 0.26, parlak(c)); for (const d of [d0 - 0.5, d1 + 0.5]) ek.isiklar.push([...P(orta, bas + basik - 0.3, d), ISIK[c]]);
}
function kule(o, ek) {
  const { x, z, r: R, y0, y1 } = V.KULE; o.donel(x, z, [[R, -2], [R, y0 + 3], [R, y1 - 0.6], [R, y1]], 24, { k: K.panel, r: TON[1], bol: 1 });
  for (const [y, h, c] of [[y0, 0.36, KOYU], [y0 + 3, 0.16, KOYU], [y1 - 0.5, 0.5, BAKIR]]) o.donel(x, z, [[R + 0.001, y], [R + 0.06, y], [R + 0.06, y + h], [R + 0.001, y + h]], 24, { k: K.duz, r: c });
  o.donel(x, z, [[R + 0.03, y0 + 3.2], [R + 0.03, y0 + 3.28]], 24, parlak(KEHRIBAR)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, C = Math.cos(a), S = Math.sin(a), P = (u, y) => [x + C * (R + 0.03) - S * u, y, z + S * (R + 0.03) + C * u]; o.dortgen(P(-0.22, y0 + 4), P(0.22, y0 + 4), P(0.22, y0 + 6.4), P(-0.22, y0 + 6.4), [C, 0, S], i % 3 ? parlak(karis(KEHRIBAR, AYTASI, 0.2)) : { k: K.duz, r: GECE }); }
  // yarık kubbe: yarımküre + dışarı bakan mercek; çevresinde kopuk halka
  const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; p.push([Math.max(0.001, Math.cos(a) * (R - 0.1)), y1 + Math.sin(a) * R]); } o.donel(x, z, p, 24, { k: K.panel, r: TON[0], ao: 1 });
  o.cubuk([x, y1 + 1.6, z], [x - 4.6, y1 + 5.2, z - 1.6], 1.05, { k: K.panel, r: KOYU, ao: 1 }, 14, 1.3); o.cubuk([x - 4.6, y1 + 5.2, z - 1.6], [x - 4.9, y1 + 5.43, z - 1.7], 1.45, { k: K.duz, r: BAKIR, ao: 1 }, 14, 1.45); o.cubuk([x - 4.86, y1 + 5.4, z - 1.69], [x - 5.0, y1 + 5.5, z - 1.74], 1.2, parlak(KEHRIBAR), 14, 0.01);
  halka(o, [x, y1 + 2.2, z], R + 1.7, 0.2, [1, 0.16, 0], [0, -0.12, 1], { k: K.metal, r: PIRINC, ao: 1 }, 36, 0.08, 0.86); ek.isiklar.push([x, y0 + 2.6, z - R - 0.6, ISIK[KEHRIBAR]], [x, 2.6, z + R + 0.5, ISIK[MOR]]);
}

// ---- siperler
function siperler(o, r, ek) {
  for (const s of V.SIPERLER) {
    const { y, h } = s, x = s.r ? s.x : (s.x0 + s.x1) / 2, z = s.r ? s.z : (s.z0 + s.z1) / 2, c = vurgu(x, z), Y = y + h;
    if (s.tur === 'kasa') {
      const S = { k: K.ahsap, r: [1.15, 1.02, 1.6], bol: 0.6 }, T = { k: K.duz, r: BAKIR }, e = 0.1, i = 0.035; o.kutu(s.x0 + i, s.x1 - i, y, Y - 0.02, s.z0 + i, s.z1 - i, S);
      for (const [a, b] of [[y, y + e], [Y - e, Y]]) o.kutu(s.x0, s.x1, a, b, s.z0, s.z1, { k: K.duz, r: KOYU }, 0.02); for (const xx of [s.x0, s.x1 - e]) for (const zz of [s.z0, s.z1 - e]) o.kutu(xx, xx + e, y, Y, zz, zz + e, T);
      if (h > 2) o.kutu(s.x0 + 0.005, s.x1 - 0.005, y + 1.14, y + 1.24, s.z0 + 0.005, s.z1 - 0.005, { k: K.duz, r: KOYU }); for (const yy of h > 2 ? [y + 0.62, y + 1.72] : [y + 0.55]) o.kutu(x - 0.2, x + 0.2, yy - 0.09, yy + 0.09, s.z0 + 0.015, s.z1 - 0.015, parlak(c));
    } else if (s.tur === 'blok') { o.kutu(s.x0, s.x1, y, Y, s.z0, s.z1, { k: K.aytasi, r: AYTASI, bol: 0.6, olc: 2.2 }, 0.05); const w = s.x1 - s.x0 > s.z1 - s.z0; for (const yy of [y + 0.92]) o.kutu(s.x0 + (w ? 0.12 : -0.006), s.x1 - (w ? 0.12 : -0.006), yy, yy + 0.06, s.z0 + (w ? -0.006 : 0.12), s.z1 - (w ? -0.006 : 0.12), parlak(c)); }
    else if (s.tur === 'perde') { o.kutu(s.x0, s.x1, y, Y, s.z0, s.z1, { k: K.panel, r: TON[1], bol: 0.7 }, 0.04); const p = 0.02; o.kutu(s.x0 - p, s.x1 + p, y, y + 0.3, s.z0 - p, s.z1 + p, { k: K.duz, r: KOYU }); o.kutu(s.x0 - p, s.x1 + p, Y - 0.26, Y, s.z0 - p, s.z1 + p, { k: K.duz, r: KOYU }, 0.03); o.kutu(s.x0 - p - 0.006, s.x1 + p + 0.006, Y - 0.17, Y - 0.11, s.z0 - p - 0.006, s.z1 + p + 0.006, parlak(c)); }
    else if (s.tur === 'billur') { kume(o, x, z, y, s.r, h, c, r); ek.isiklar.push([x, y + 1.3, z, ISIK[c]]); }
    else if (s.tur === 'yorunge') { const R = s.r, m = Y - R * 0.98; o.donel(x, z, [[R, y], [R, y + 0.5], [R * 0.86, y + 0.62], [R * 0.7, y + 0.95], [0.001, y + 1]], 12, { k: K.panel, r: GOVDE }, { duz: true }); o.donel(x, z, [[R + 0.01, y + 0.24], [R + 0.01, y + 0.32]], 12, parlak(c)); const p = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; p.push([Math.max(0.001, Math.cos(a) * R * 0.95), Math.max(y + 0.6, m + Math.sin(a) * R * 0.95)]); } o.donel(x, z, p, 20, { k: K.kaya, r: [1.45, 1.4, 1.95], olc: 3 }); // kırık ayın küçük eşi
      for (const [u, w] of [[[1, 0, 0], [0, 0, 1]], [[1, 0.5, 0], [0, -0.35, 1]]]) halka(o, [x, m, z], R * 0.985, 0.035, u, w, { k: K.metal, r: PIRINC, ao: 1 }, 30); o.donel(x, z, [[R * 0.953, m - 0.05], [R * 0.953, m + 0.05]], 20, parlak(c)); ek.isiklar.push([x + R + 0.4, y + 1, z, ISIK[c]], [x - R - 0.4, y + 1, z, ISIK[c]]); }
    else if (s.tur === 'mercek') { const R = s.r; o.donel(x, z, [[R, y], [R, y + 1.15], [R * 0.93, y + 1.25], [R * 0.93, y + 1.5]], 16, { k: K.panel, r: KOYU }, { duz: true }); o.donel(x, z, [[R + 0.02, y + 0.85], [R + 0.02, y + 1.0]], 16, { k: K.metal, r: PIRINC }); o.donel(x, z, [[R * 0.9, y + 1.5], [R * 0.78, y + 1.9], [R * 0.45, y + 2.2], [0.001, y + 2.32]], 16, parlak(KEHRIBAR), { duz: true }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; kristal(o, [x + Math.cos(a) * R * 0.3, y + 1.9, z + Math.sin(a) * R * 0.3], [x + Math.cos(a) * R * 0.5, y + h + 0.1, z + Math.sin(a) * R * 0.5], 0.16, parlak(PEMBE)); } ek.isiklar.push([x, y + 2, z + R + 0.5, ISIK[KEHRIBAR]], [x, y + 2, z - R - 0.5, ISIK[KEHRIBAR]]); }
  }
}

// ---- örtüler, korkuluklar
function ortuler(o, ek) {
  for (const q of V.ORTULER) {
    const sera = q.ad === 'sera', n = Math.round((q.x1 - q.x0) / 2.8), a = (q.x1 - q.x0) / n; o.kutu(q.x0, q.x1, q.y + 0.12, q.ust - 0.04, q.z0, q.z1, sera ? { k: K.billur, r: carp(TURKUAZ, 0.42), bol: 2, ao: 0.95 } : { k: K.panel, r: KOYU, bol: 1.5 }, 0, 'xXyYzZ');
    for (let i = 0; i <= n; i++) { const x = Math.min(q.x1 - 0.12, Math.max(q.x0 + 0.12, q.x0 + a * i)); o.kutu(x - 0.12, x + 0.12, q.y - 0.02, q.ust + 0.05, q.z0, q.z1, { k: K.duz, r: sera ? BAKIR : KOYU }, 0, 'xXyYzZ'); } for (let z = q.z0 + 0.1; z < q.z1; z += 2.6) o.kutu(q.x0, q.x1, q.y + 0.04, q.ust, z, z + 0.14, { k: K.duz, r: KOYU }, 0, 'xXyYzZ');
    for (let i = 0; i < n; i += sera ? 2 : 1) for (const z of sera ? [q.z0 + 2.6, q.z1 - 2.6] : [q.z0 + 1.5, q.z1 - 1.5]) { const x = q.x0 + a * (i + 0.5); if (sera) kristal(o, [x, q.y + 0.1, z], [x, q.y - 0.7, z], 0.16, parlak(TURKUAZ)); else o.kutu(x - 0.5, x + 0.5, q.y + 0.02, q.y + 0.12, z - 0.06, z + 0.06, parlak(TURKUAZ), 0, 'xXyzZ'); ek.isiklar.push([x, q.y - 0.8, z, ISIK[TURKUAZ]]); }
  }
}
function korkuluklar(o) {
  for (const k of V.KORKULUKLAR) { const Y = k.y + k.h, w = k.x1 - k.x0 > k.z1 - k.z0, c = vurgu((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2); o.kutu(k.x0 + 0.05, k.x1 - 0.05, k.y - 1, Y - 0.12, k.z0 + 0.05, k.z1 - 0.05, { k: K.panel, r: GOVDE, bol: 0.8 }); o.kutu(k.x0, k.x1, Y - 0.12, Y, k.z0, k.z1, { k: K.duz, r: BAKIR }, 0.03); o.kutu(k.x0 + (w ? 0 : 0.04), k.x1 - (w ? 0 : 0.04), Y - 0.3, Y - 0.25, k.z0 + (w ? 0.04 : 0), k.z1 - (w ? 0.04 : 0), parlak(c)); const L = w ? k.x1 - k.x0 : k.z1 - k.z0, n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) { const u = (w ? k.x0 : k.z0) + 0.12 + (L - 0.24) * i / n; if (w) o.kutu(u - 0.12, u + 0.12, k.y, Y + 0.04, k.z0 - 0.01, k.z1 + 0.01, { k: K.duz, r: KOYU }); else o.kutu(k.x0 - 0.01, k.x1 + 0.01, k.y, Y + 0.04, u - 0.12, u + 0.12, { k: K.duz, r: KOYU }); } }
}

// ---- duvar dibi billurları ve ışıldayan yapraklar (alçak, takılmaz) + çukurun üstünde asılı duran taşlar
function billurlar(o, r, dunya, ek) {
  for (const [bx0, bx1, bz0, bz1, y, n, c] of [[-16, 8, 15, 37, 0, 46, TURKUAZ], [-14, 10, -36, -14, 3, 16, KEHRIBAR], [-4, 14, -8, 8, 0, 14, MOR], [22, 36, 14, 22, 0, 18, TURKUAZ], [-32, -26, 14, 27, 0, 9, TURKUAZ]]) for (let i = 0, d = 0; i < n && d < 900; d++) {
    const x = bx0 + r() * (bx1 - bx0), z = bz0 + r() * (bz1 - bz0); if (Math.abs((dunya.zemin(x, z, 0.1, y + 0.3)?.y ?? 99) - y) > 0.01 || dunya.dolu(x, z, 0.14, y + 0.1, y + 0.6) || !dunya.dolu(x, z, 0.42, y + 0.2, y + 0.6)) continue; i++;
    if (r() < 0.45) for (let k = 0; k < 3; k++) { const a = r() * 6.28, h = 0.2 + r() * 0.34; kristal(o, [x, y - 0.03, z], [x + Math.cos(a) * h * 0.4, y + h, z + Math.sin(a) * h * 0.4], 0.05 + r() * 0.04, parlak(r() < 0.3 ? PEMBE : c), 5); }
    else for (let k = 0; k < 16; k++) { const a = r() * 6.28, h = 0.24 + r() * 0.36, U = [Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6]; for (const s of [1, -1]) o.yaprak([x + Math.cos(a) * 0.05, y, z + Math.sin(a) * 0.05], [Math.cos(a) * s, 0.5, Math.sin(a) * s], U, h, h * 0.32, { k: K.yaprak + 0.25, r: karis([0.55, 1.5, 1.9], [1.5, 0.75, 1.9], r()), ao: 0.95 }); }
  }
  const tas = (x, y, z, q) => { o.donel(x, z, [[0.001, y - q * 1.5], [q * 0.55, y - q * 0.6], [q, y], [q * 0.7, y + q * 0.35], [0.001, y + q * 0.45]], 6, { k: K.kaya, r: KAYA, ao: 0.95, olc: 3 }, { duz: true, faz: r() * 3 }); if (r() < 0.6) kristal(o, [x, y + q * 0.3, z], [x + 0.2, y + q * 1.5, z], q * 0.22, parlak(r() < 0.5 ? MOR : PEMBE)); };
  for (let i = 0; i < 16; i++) tas(-4 + r() * 18, 8.5 + r() * 8, -8 + r() * 16, 0.4 + r() * 0.9); for (let i = 0; i < 8; i++) tas(-12 + r() * 18, 10 + r() * 6, 17 + r() * 18, 0.4 + r() * 0.8); for (let i = 0; i < 6; i++) tas(-10 + r() * 18, 12 + r() * 6, -34 + r() * 12, 0.5 + r() * 0.8);
  // kuzey boşluğundaki adacıklar: köprüden aşağı bakınca
  for (const [x, z, y, q] of [[19, -25, -2, 2.4], [26.5, -25.5, -5, 1.7], [15.5, -20, -7, 1.8], [22, -18, -3.5, 1.5], [20, 12.5, -6, 1.5], [27, 7.7, -4, 0.9]]) tas(x, y, z, q);
}

// ---- yazılar
function isaretler(t) {
  const D = 0.1, e = (ad, a, b, h, n) => t.ekle(ad, a, b, h, n);
  // bölge harfleri: uzaktan görünür
  e('A', [-7.6, 7.2, -36 + D], [-4.4, 7.2, -36 + D], 3.2, [0, 0, 1]); e('A', [11 + D, 6.6, -32.4], [11 + D, 6.6, -30.1], 1.5, [1, 0, 0]); e('A', [-14 + D, 7.2, -16.8], [-14 + D, 7.2, -14.6], 2.2, [1, 0, 0]);
  e('B', [-13.4, 5.2, 15 + D], [-10.6, 5.2, 15 + D], 2.8, [0, 0, 1]); e('B', [8 - D, 5.4, 21], [8 - D, 5.4, 24], 3, [-1, 0, 0]); e('B', [9 + D, 4.6, 29.6], [9 + D, 4.6, 31.4], 1.7, [1, 0, 0]);
  // yön okları: limanda ve ortada
  e('A>', [26 + D, 6.4, -2.4], [26 + D, 6.4, -0.6], 1.5, [1, 0, 0]); e('<B', [26 + D, 6.4, -0.4], [26 + D, 6.4, 1.4], 1.5, [1, 0, 0]); e('<A', [8.6, 5.2, -8 + D], [10.2, 5.2, -8 + D], 1.5, [0, 0, 1]); e('B>', [3.6, 5.2, 8 - D], [5.4, 5.2, 8 - D], 1.6, [0, 0, -1]);
  e('B>', [-26 - D, 5.6, 5.4], [-26 - D, 5.6, 7], 1.5, [-1, 0, 0]); e('<A', [-26 - D, 5.6, -7], [-26 - D, 5.6, -5.4], 1.5, [-1, 0, 0]);
  // yer adları
  e('VARIŞ LİMANI', [26 + D, 5.2, -2.4], [26 + D, 5.2, 1.4], 0.95, [1, 0, 0]); e('YÖRÜNGE ÇUKURU', [14 - D, 4.6, -2.4], [14 - D, 4.6, 1.4], 0.95, [-1, 0, 0]); e('HALKA YOLU', [18, 6.9, -34 + D], [22.4, 6.9, -34 + D], 1.1, [0, 0, 1]); e('BİLLUR SERA', [23, 4.95, 14.05], [29, 4.95, 14.05], 0.01, [0, 0, 1]);
  e('BİLLUR SERA', [31, 5.3, 14 - 0.12], [35, 5.3, 14 - 0.12], 1, [0, 0, -1]); e('KÖK YOLU', [14, 3.6, 28 + D], [18, 3.6, 28 + D], 1, [0, 0, 1]); e('KIRIK MERCEK', [-1.8, 7.6, -36 + D], [2.6, 7.6, -36 + D], 1.1, [0, 0, 1]); e('BİLLUR BAHÇE', [-9.6, 5.6, 15 + D], [-5.2, 5.6, 15 + D], 1.1, [0, 0, 1]); e('GÖZCÜ MEYDANI', [-26 - D, 4.6, 3.4], [-26 - D, 4.6, 7], 0.9, [-1, 0, 0]);
}

// ---- çevre: yüzen adalar, ters kuleler, moloz kuşağı
function adalar(o, r) {
  const ada = (x, z, y, R, n) => {
    const S = { k: K.kaya, r: karis(KAYA, KAYA2, r()), ao: 1, olc: 14 }, H = R * (1.1 + r() * 0.7), p = [[0.001, y - H], [R * 0.16, y - H * 0.8], [R * 0.42, y - H * 0.5], [R * 0.5, y - H * 0.38], [R * 0.86, y - H * 0.14], [R, y - R * 0.05], [R * 0.93, y]], f = r() * 3; o.donel(x, z, p, 11, S, { duz: true, faz: f }); o.donel(x, z, [[R * 0.93, y], [R * 0.5, y + R * 0.04], [0.001, y + R * 0.05]], 11, { k: K.aytasi, r: carp(AYTASI, 0.85), ao: 1, olc: 8 }, { duz: true, faz: f });
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = R * r() * 0.62, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, w = 1 + r() * R * 0.12, h = 3 + r() * R * 0.9, c = [KEHRIBAR, TURKUAZ, MOR][Math.floor(r() * 3)], t = TON[Math.floor(r() * 3)], ters = r() < 0.3, Y0 = ters ? y - H * 0.35 - h : y, Y1 = ters ? y - H * 0.1 : y + h; o.kutu(X - w, X + w, Y0, Y1, Z - w, Z + w, { k: K.panel, r: carp(t, 0.9), ao: 1 }, 0.2, 'xXyYzZ'); for (let q = Y0 + 1.6; q < Y1 - 1; q += 2.8) o.kutu(X - w - 0.05, X + w + 0.05, q, q + 0.28, Z - w - 0.05, Z + w + 0.05, parlak(carp(c, 0.85))); if (ters) kristal(o, [X, Y0, Z], [X, Y0 - w * 3, Z], w * 0.7, parlak(c)); else if (r() < 0.6) kristal(o, [X, Y1, Z], [X, Y1 + w * 3, Z], w * 0.6, parlak(c)); }
    if (n && r() < 0.5) halka(o, [x, y + R * 0.75, z], R * 1.25, R * 0.02 + 0.12, [1, 0.2 * r(), 0], [0, 0.4 * (r() - 0.5), 1], { k: K.metal, r: PIRINC, ao: 1 }, 40, 0.05, 0.95);
  };
  for (const [x, z, y, R, n] of [[74, -34, -6, 15, 6], [92, 20, 8, 18, 7], [66, 34, -16, 11, 4], [48, -72, 2, 17, 7], [4, -92, 14, 24, 10], [-48, -78, -8, 18, 7], [-84, -30, 10, 20, 8], [-98, 24, -12, 24, 9], [-62, 56, 4, 14, 5], [-20, 82, -14, 20, 8], [30, 88, 8, 22, 9], [72, 70, 20, 14, 5], [150, -60, 34, 30, 9], [-150, -90, 40, 34, 9], [-40, 160, 30, 34, 10], [120, 130, -20, 34, 9], [-160, 80, 20, 30, 8]]) ada(x, z, y, R, n);
  for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 52 + r() * 90, y = -24 + r() * 60, q = 0.6 + r() * r() * 3.4, x = Math.cos(a) * d, z = Math.sin(a) * d; o.donel(x, z, [[0.001, y - q * 1.3], [q * 0.6, y - q * 0.5], [q, y], [q * 0.6, y + q * 0.5], [0.001, y + q * 0.7]], 6, { k: K.kaya, r: karis(KAYA, KAYA2, r()), ao: 1, olc: 6 }, { duz: true, faz: r() * 3 }); }
  // haritanın altından sarkan dev kristaller
  for (const [x, z, h, c] of [[0, -25, 22, KEHRIBAR], [5, 0, 18, MOR], [-4, 26, 24, TURKUAZ], [33, 0, 17, MOR], [-32, 0, 17, MOR], [28, 26, 15, TURKUAZ], [34, -26, 15, KEHRIBAR], [-22, -21, 13, KEHRIBAR]]) kristal(o, [x, -4, z], [x + (r() - 0.5) * 4, -4 - h, z + (r() - 0.5) * 4], 2.2 + r(), parlak(carp(c, 0.9)));
}
