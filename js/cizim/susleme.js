// Yeni haritaların (Ayazhan, Alyar) ortak çizim parçaları: duvarı dışındaki zemine göre bölme, geçit, sandık, çember, ip, dağ halkası, tepe tacı.
// Hepsi Orgu'ya yazar; ölçüler çizim ölçüsündedir. Çarpışması olmayan süsler ya 2,7 m üstünde ya da duvara yapışıktır.
import * as THREE from 'three';
import { KATMAN as K } from './dokular.js';
import { carp, karis } from './orgu.js';
import { dis, yuzey } from './yapi.js';
import * as V from '../sim/harita-ham.js';

export const YUZLER = (b) => [['x', b.z0, -1, b.x0, b.x1], ['x', b.z1, 1, b.x0, b.x1], ['z', b.x0, -1, b.z0, b.z1], ['z', b.x1, 1, b.z0, b.z1]];
// Yapının dört yüzünü önündeki zemine göre parçalar: is(f, u0, u1, d, bas, son)  d: {alt, ust, tur}  bas/son: yapı köşesinde mi
export function duvarlar(o, b, is) {
  const A = 0.25;
  for (const [ax, sabit, yon, a0, a1] of YUZLER(b)) {
    const f = yuzey(o, ax, sabit, yon), bak = (u) => { const p = f.W(u, 0, 0.12); return dis(p[0], p[2]); }; let bas = a0, ilk = bak(a0 + A / 2);
    for (let u = a0 + A * 1.5; ; u += A) { const q = u < a1 ? bak(u) : null; if (q && q.alt === ilk.alt && q.tur === ilk.tur) continue; const son = q ? u - A / 2 : a1; if (ilk.alt < b.y - 0.05) is(f, bas, son, ilk, bas === a0, !q); bas = son; ilk = q; if (!q) break; }
  }
}
export function serit(o, x0, x1, z0, z1, w, y, q) { for (const [a, b, c, d] of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) o.dortgen([a, y, c], [b, y, c], [b, y, d], [a, y, d], [0, 1, 0], q); }
export function cember(o, x, z, y, R, w, s, a0 = 0, a1 = 1, n = 40) { for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / n) * 6.2832, b = (a0 + (a1 - a0) * (i + 1) / n) * 6.2832, P = (f, q) => [x + Math.cos(f) * q, y, z + Math.sin(f) * q]; o.dortgen(P(a, R), P(b, R), P(b, R + w), P(a, R + w), [0, 1, 0], s); } }
// Halka: m merkez, R yarıçap, k yarı kalınlık, u ve w düzlemin iki ekseni
export function halka(o, m, R, k, u, w, s, n = 28, d = k) {
  const U = new THREE.Vector3(...u).normalize(), W = new THREE.Vector3(...w).normalize(), N = U.clone().cross(W).normalize(), P = (f, q, e) => { const a = f * Math.PI * 2; return new THREE.Vector3(...m).addScaledVector(U, Math.cos(a) * q).addScaledVector(W, Math.sin(a) * q).addScaledVector(N, e).toArray(); };
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, c = (a + b) * Math.PI, y = U.clone().multiplyScalar(Math.cos(c)).addScaledVector(W, Math.sin(c)); for (const [q0, d0, q1, d1, nn] of [[R + k, -d, R + k, d, y], [R - k, -d, R - k, d, y.clone().negate()], [R - k, d, R + k, d, N], [R - k, -d, R + k, -d, N.clone().negate()]]) o.dortgen(P(a, q0, d0), P(b, q0, d0), P(b, q1, d1), P(a, q1, d1), nn.toArray(), s); }
}
// Sandık: çerçeveli, çapraz kuşaklı; dış yüzü çarpışmayla aynı
export function sandik(o, s, govde, cerceve, vurgu) {
  const { x0, x1, z0, z1, y } = s, kat = s.h > 1.5 ? 2 : 1, h = s.h / kat;
  for (let i = 0; i < kat; i++) {
    const a = y + h * i, b = a + h, g = 0.04, w = 0.12, S = { k: K.ahsap, r: carp(govde, i ? 1.08 : 0.94), bol: 0.7 }, C = { k: K.ahsap, r: cerceve, bol: 0.9 };
    o.kutu(x0 + g, x1 - g, a, b - g, z0 + g, z1 - g, S); for (const x of [x0, x1 - w]) for (const z of [z0, z1 - w]) o.kutu(x, x + w, a, b, z, z + w, C, 0.018);
    for (const e of [a + 0.01, b - w]) { for (const z of [z0, z1 - w]) o.kutu(x0 + w, x1 - w, e, e + w, z, z + w, C, 0.018, 'yYzZ'); for (const x of [x0, x1 - w]) o.kutu(x, x + w, e, e + w, z0 + w, z1 - w, C, 0.018, 'yYxX'); }
    for (const [ax, sb, yn, p, q] of YUZLER(s)) { const f = yuzey(o, ax, sb, yn), e = 0.12; o.dortgen(f.W(p + w, a + w, -0.012), f.W(p + w + e, a + w, -0.012), f.W(q - w, b - w, -0.012), f.W(q - w - e, b - w, -0.012), f.n, { ...C, uv: [[0, 0], [0.07, 0], [0.07, 0.8], [0, 0.8]] }); if (vurgu) f.kutu((p + q) / 2 - 0.17, (p + q) / 2 + 0.17, a + h / 2 - 0.12, a + h / 2 + 0.12, -0.03, -0.002, vurgu); }
  }
}
// Geçit: kemer çarpışmasına birebir oturan gövde, eğri iç yüz ve taş kuşak. q: {govde, kusak, kusak2, ic, vurgu, sivri}
export function gecit(o, k, q) {
  const x = k.eksen === 'x', { orta, r, basik } = V.kemerProfili(k), a0 = x ? k.x0 : k.z0, a1 = x ? k.x1 : k.z1, d0 = x ? k.z0 : k.x0, d1 = x ? k.z1 : k.x1, bas = k.y + k.bas, n = 16, S = q.govde, P = (u, y, d) => (x ? [u, y, d] : [d, y, u]);
  const e = (i, g) => { const t = Math.PI * i / n; return [orta + Math.cos(t) * (r + g), bas + Math.sin(t) * (basik + g)]; };
  for (const [d, yon] of [[d0, -1], [d1, 1]]) {
    const f = yuzey(o, x ? 'x' : 'z', d, yon), dd = d + yon * 0.06; for (const [u, v] of [[a0, orta - r], [orta + r, a1]]) f.duz(u, v, k.y, k.ust, 0, S);
    for (let i = 0; i < n; i++) { const A = e(i, 0), B = e(i + 1, 0), C = e(i, 0.32), E = e(i + 1, 0.32), s = i % 2 ? q.kusak : q.kusak2 || q.kusak, m = Math.PI * (i + 0.5) / n; o.dortgen(P(...A, d), P(...B, d), P(B[0], k.ust, d), P(A[0], k.ust, d), f.n, S); o.dortgen(P(...A, dd), P(...B, dd), P(...E, dd), P(...C, dd), f.n, s); o.dortgen(P(...C, dd), P(...E, dd), P(...E, d), P(...C, d), x ? [Math.cos(m), Math.sin(m), 0] : [0, Math.sin(m), Math.cos(m)], s); }
    if (q.ayak) for (const [u, v] of [[a0, orta - r], [orta + r, a1]]) { f.kutu(u, v, k.y, k.y + 0.4, 0, 0.05, q.ayak); f.kutu(u, v, bas - 0.16, bas, 0, 0.08, q.kusak); }
    f.kutu(orta - 0.22, orta + 0.22, bas + basik - 0.02, bas + basik + 0.6, 0, 0.15, q.vurgu || q.kusak, 0.03); f.kutu(a0, a1, k.ust - 0.2, k.ust, 0, 0.16, q.kusak);
  }
  for (let i = 0; i < n; i++) { const A = e(i, 0), B = e(i + 1, 0), m = Math.PI * (i + 0.5) / n; o.dortgen(P(...A, d0), P(...B, d0), P(...B, d1), P(...A, d1), x ? [-Math.cos(m), -Math.sin(m), 0] : [0, -Math.sin(m), -Math.cos(m)], { ...q.ic, ao: 0.78 }); }
  for (const [u, yn] of [[orta - r, 1], [orta + r, -1]]) o.dortgen(P(u, k.y, d0), P(u, k.y, d1), P(u, bas, d1), P(u, bas, d0), x ? [yn, 0, 0] : [0, 0, yn], S);
  o.dortgen(P(a0, k.ust, d0), P(a1, k.ust, d0), P(a1, k.ust, d1), P(a0, k.ust, d1), [0, 1, 0], { ...q.kusak, ao: 1 });
  return { orta, tepe: bas + basik, P, a0, a1, d0, d1, dm: (d0 + d1) / 2, x };
}
// Sarkan ip; parca(i, orta nokta, ux, uz) her aralıkta çağrılır
export function ip(o, a, b, sark, s, n = 14, parca = null, kal = 0.013) {
  const P = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * sark, a[2] + (b[2] - a[2]) * f], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L;
  for (let i = 0; i < n; i++) { o.cubuk(P(i / n), P((i + 1) / n), kal, s, 3); if (parca) parca(i, P((i + 0.5) / n), ux, uz); }
}
// Üçgen flama dizisi
export const flama = (o, a, b, sark, renkler, ipS) => ip(o, a, b, sark, ipS, 14, (i, m, ux, uz) => { const w = 0.15; for (const s of [1, -1]) o.ucg([m[0] - ux * w, m[1], m[2] - uz * w], [m[0] + ux * w, m[1], m[2] + uz * w], [m[0], m[1] - 0.38, m[2]], [uz * s, 0, -ux * s], { k: K.kumas + 0.25, uv: [[0.52, 0.1], [0.6, 0.1], [0.56, 0.2], [0.56, 0.2]], r: renkler[i % renkler.length], ao: 1 }); });
// Çevre arazisi: haritanın kutusundan dışa halkalar. yuk(açı, uzaklık) -> y, boya(y, dikliğin y bileşeni, uzaklık, açı) -> örgü ayarı
export function arazi(o, kutu, halkalar, dilim, yuk, boya) {
  const [x0, x1, z0, z1] = kutu, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  const P = (i, q) => { const a = i / dilim * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), t = Math.min(hx / Math.max(1e-6, Math.abs(c)), hz / Math.max(1e-6, Math.abs(s))), kay = 1 + 0.12 * Math.sin(i * 12.9 + q) * Math.min(1, q / 30); return [mx + c * (t + q * kay), yuk(i / dilim, q), mz + s * (t + q * kay)]; };
  for (let j = 0; j < halkalar.length - 1; j++) for (let i = 0; i < dilim; i++) {
    const A = P(i, halkalar[j]), B = P(i + 1 === dilim ? 0 : i + 1, halkalar[j]), C = P(i + 1 === dilim ? 0 : i + 1, halkalar[j + 1]), D = P(i, halkalar[j + 1]);
    for (const T of (i + j) % 2 ? [[A, B, C], [A, C, D]] : [[A, B, D], [B, C, D]]) { const n = new THREE.Vector3(...T[1]).sub(new THREE.Vector3(...T[0])).cross(new THREE.Vector3(...T[2]).sub(new THREE.Vector3(...T[0]))).normalize(); if (n.y < 0) n.negate(); const y = (T[0][1] + T[1][1] + T[2][1]) / 3; o.ucg(...T, n.toArray(), { ao: 1, ...boya(y, n.y, halkalar[j], (i + 0.5) / dilim, n) }); }
  }
}
// Yapraklı taç: iç dolgu + dışta yaprak kabuğu
export function tac(o, p, R, basik, n, r, renkler, b = 0.42) {
  const pr = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI; pr.push([Math.max(0.001, Math.cos(a) * R * 0.86), p[1] + Math.sin(a) * R * basik * 0.86]); } o.donel(p[0], p[2], pr, 8, { k: K.yaprak, r: carp(renkler[0], 0.6), ao: 0.85, olc: 1.6 });
  for (let i = 0; i < n; i++) { const a = r() * 6.283, e = Math.asin(r() * 1.75 - 0.75), c = Math.cos(e), q = [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c], R2 = R * (0.86 + r() * 0.28), h = b * (0.8 + r() * 0.5); o.yaprak([p[0] + q[0] * R2, p[1] + q[1] * R2 * basik, p[2] + q[2] * R2], [q[0] + (r() - 0.5) * 0.8, q[1] + 0.5, q[2] + (r() - 0.5) * 0.8], [r() - 0.5, -0.5 - r() * 0.4, r() - 0.5], h, h * 0.85, { k: K.yaprak + 0.25, r: carp(renkler[Math.floor(r() * renkler.length)], 0.72 + r() * 0.35 + q[1] * 0.18), ao: 0.86 + q[1] * 0.14 }); }
}
// Duvar dibi süsleri: boş, alçak ve bir duvara yakın noktalarda is(x, y, z) çağrılır (yürüyene takılmaz, çarpışması yok)
export function dipler(dunya, r, alanlar, is, yakin = 0.5) {
  for (const [bx0, bx1, bz0, bz1, y, n, ek] of alanlar) for (let i = 0, d = 0; i < n && d < 1400; d++) { const x = bx0 + r() * (bx1 - bx0), z = bz0 + r() * (bz1 - bz0); if (Math.abs((dunya.zemin(x, z, 0.1, y + 0.3)?.y ?? 99) - y) > 0.01 || dunya.dolu(x, z, 0.14, y + 0.1, y + 0.6) || !dunya.dolu(x, z, yakin, y + 0.2, y + 0.6)) continue; i++; is(x, y, z, ek); }
}
export const karisik = karis;
// Tabela ve sancakların kapladığı yerler: pencereler buraya açılmaz. doldur(isaretler, t, sancaklar) -> kapali(nokta)
export function levhalar(isaretler, t, sancaklar) {
  const L = []; isaretler({ ekle: (ad, a, b, h, n) => { if (h > 0.05) { L.push([(a[0] + b[0]) / 2, a[1] + h / 2, (a[2] + b[2]) / 2, Math.hypot(b[0] - a[0], b[2] - a[2]) / 2 + 0.65, h / 2 + 0.7]); t.ekle(ad, a, b, h, n); } } });
  for (const [ax, sb, , u, y] of sancaklar) L.push(ax === 'x' ? [u, y + 1.3, sb, 1.35, 2.1] : [sb, y + 1.3, u, 1.35, 2.1]);
  return (p) => L.some(([x, y, z, w, h]) => Math.hypot(p[0] - x, p[2] - z) < w && Math.abs(p[1] - y) < h);
}
