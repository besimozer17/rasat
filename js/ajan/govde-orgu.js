// Karakter örgücüsü: kesit yüzeyleri, yüzeye oturan levhalar, borular, pahlı parçalar. Hepsi tek örgüde toplanır (1 çizim çağrısı).
// Eksenler: y yukarı, ön = -z, sağ = +x. Yüzey açısı u: 0 ön, 0.25 dış/sağ, 0.5 arka, 0.75 iç/sol.
import * as THREE from 'three';
import { KN, YANLI, KOL_M, KALCA_X } from './iskelet.js';

export const KAT = { desen: 0.3 /* desenli kumaş: rengi doku dizisinin desen katından gelir (ebru-desen.js) */, kumas: 0, deri: 1, metal: 2, seramik: 3, sac: 4, ten: 5, catlak: 6, yuz: 7 };
export const yum = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
export const can = (x, s) => Math.exp(-x * x / (2 * s * s));
export const ara = (a, b, t) => a + (b - a) * t;
export const isaretli = (u) => u - Math.round(u); // -0.5 .. 0.5
const _c = new THREE.Color();
export const renk = (h) => { _c.set(h); return [_c.r, _c.g, _c.b]; };
export const karis = (a, b, t) => [ara(a[0], b[0], t), ara(a[1], b[1], t), ara(a[2], b[2], t)];
// Malzeme: r renk (ya da (x,y,z)=>doğrusal renk), k doku katı, p pürüz, m metal, i ışıma, t: 1 takım rengi, eksi değer = bölgesel saydamlaşma
export const M = (r, k = 'kumas', p = 0.85, m = 0, i = 0, t = 0) => ({ r: typeof r === 'string' ? renk(r) : r, k: KAT[k] ?? k, p, m, i, t });
export const TAKIM_MAL = M('#ffffff', 'seramik', 0.55, 0, 0.6, 1);

export class Yuzey {
  // k: [y, yarıEn, önDerinlik, arkaDerinlik, x, z, üs] (y artan). kabart(u,y): metre cinsinden şişme
  constructor(k, kabart) {
    this.k = k.map((a) => [a[0], a[1], a[2], a[3], a[4] || 0, a[5] || 0, a[6] || 2.25]); this.kabart = kabart; const K = this.k, n = K.length;
    this.e = K.map((a, i) => a.map((_, j) => { if (!j) return 0; const s0 = i ? (a[j] - K[i - 1][j]) / (a[0] - K[i - 1][0]) : null, s1 = i < n - 1 ? (K[i + 1][j] - a[j]) / (K[i + 1][0] - a[0]) : null; if (s0 === null) return s1; if (s1 === null) return s0; return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); }));
    this._ = new Array(7);
  }
  par(y) {
    const K = this.k, o = this._, n = K.length - 1; let i = 0; if (y <= K[0][0]) { for (let j = 1; j < 7; j++) o[j] = K[0][j]; return o; } if (y >= K[n][0]) { for (let j = 1; j < 7; j++) o[j] = K[n][j]; return o; }
    while (y > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = (y - a[0]) / h, t2 = t * t, t3 = t2 * t, ea = this.e[i], eb = this.e[i + 1];
    for (let j = 1; j < 7; j++) o[j] = (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * h * ea[j] + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * h * eb[j]; return o;
  }
  ham(u, y) { const q = this.par(y), t = u * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), us = 2 / q[6]; return [q[4] + Math.sign(s) * Math.abs(s) ** us * q[1], y, q[5] - Math.sign(c) * Math.abs(c) ** us * (c > 0 ? q[2] : q[3])]; }
  dik(u, y) { const e = 0.006, h = 0.004, a = this.ham(u - e, y), b = this.ham(u + e, y), c = this.ham(u, y - h), d = this.ham(u, y + h), px = b[0] - a[0], py = b[1] - a[1], pz = b[2] - a[2], qx = d[0] - c[0], qy = d[1] - c[1], qz = d[2] - c[2], x = qy * pz - qz * py, Y = qz * px - qx * pz, z = qx * py - qy * px, L = Math.hypot(x, Y, z) || 1; return [x / L, Y / L, z / L]; }
  nokta(u, y, o = 0) { const p = this.ham(u, y); if (this.kabart) o += this.kabart(isaretli(u), y); if (o) { const n = this.dik(u, y); p[0] += n[0] * o; p[1] += n[1] * o; p[2] += n[2] * o; } return p; }
}

const _v = new THREE.Vector3();
export class Orucu {
  // sev: 0 vitrin (seçim ekranı), 1 oyun yakın, 2 orta, 3 uzak. q: bölünme çarpanı
  constructor(sev = 0, q = [1, 0.62, 0.36, 0.2][sev]) { this.sev = sev; this.q = q; this.P = []; this.N = []; this.C = []; this.U = []; this.O = []; this.K = []; this.SI = []; this.SW = []; this.X = []; this.G = []; this.taban = new THREE.Matrix4(); this.ic = new THREE.Matrix4(); this.yan = ''; this.kop = null; this.esleme = null; }
  d(n, az = 3) { if (this.sev >= 2) az = Math.min(az, this.sev === 3 ? 4 : 5); return Math.max(az, Math.round(n * this.q)); }
  // kop: köşe hareketi [dx,dy,dz,w]; w>0 kopup birleşme fazı, w<=0 kumaş dalgası. Sabit ya da (x,y,z)=>dizi
  oynak(k, f) { const e = this.kop; this.kop = k; f(); this.kop = e; }
  yer(t, f) { const e = this.ic.clone(); this.ic.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...(t.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(t.r || [0, 0, 0]), t.sira || 'YXZ')), new THREE.Vector3(...(Array.isArray(t.s) ? t.s : [t.s || 1, t.s || 1, t.s || 1])))); f(); this.ic.copy(e); }
  // Yüzeyin üstüne oturt: yerel y = yüzey boyunca yukarı, yerel -z = dışarı
  otur(yz, u, y, off, f, don = 0) { const n = yz.dik(u, y), p = yz.nokta(u, y, off), z = new THREE.Vector3(-n[0], -n[1], -n[2]), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), Y = z.clone().cross(x), e = this.ic.clone(); this.ic.multiply(new THREE.Matrix4().makeBasis(x, Y, z).setPosition(...p)); if (don) this.ic.multiply(new THREE.Matrix4().makeRotationZ(don)); f(); this.ic.copy(e); }
  kol(yan, f) { this._uzuv(yan, this.serbest ? new THREE.Matrix4().makeScale(yan === 'R' ? 1 : -1, 1, 1) : KOL_M[yan], f); }
  bacak(yan, f) { const s = yan === 'R' ? 1 : -1; this._uzuv(yan, new THREE.Matrix4().makeScale(s, 1, 1).setPosition(s * KALCA_X, 0, 0), f); }
  _uzuv(yan, m, f) { const a = this.taban, b = this.ic, y = this.yan; this.taban = m; this.ic = new THREE.Matrix4(); this.yan = yan; f(yan); this.taban = a; this.ic = b; this.yan = y; }
  _kemik(ad) { if (this.esleme) ad = this.esleme[ad] ?? ad; if (YANLI.has(ad)) ad += this.yan || 'R'; const i = (this.kemikler || KN)[ad]; if (i === undefined) throw new Error('kemik yok: ' + ad); return i; }
  // ton: köşe başına parlaklık (kenar pahı açık, dip koyu; aşınma ve temas gölgesi dokusuz verilir)
  _ekle(P, X, U, mal, ag, sert, arka, ton, vm, nr) { // nr: hazır normal (saç kartı kafa yüzeyinin normalini taşır, iki yüzü de aynı ışığı alır)
    if (sert) { if (ton) ton = X.map((i) => ton[i]); const p = [], u = [], x = []; for (const i of X) { x.push(p.length / 3); p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); u.push(U[i * 2], U[i * 2 + 1]); } P = p; U = u; X = x; }
    const n = P.length / 3, t0 = this.P.length / 3, Q = new Float64Array(n * 3), N = new Float64Array(n * 3), ters = this.taban.determinant() * this.ic.determinant() < 0;
    for (let i = 0; i < n; i++) {
      if (vm) mal = vm[i]; _v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(this.ic); const _x0 = _v.x, _y0 = _v.y, _z0 = _v.z, w = typeof ag === 'function' ? ag(_v.x, _v.y, _v.z) : [ag, 1], c = typeof mal.r === 'function' ? mal.r(_v.x, _v.y, _v.z) : mal.r, kp = typeof this.kop === 'function' ? this.kop(_v.x, _v.y, _v.z) : this.kop; _v.applyMatrix4(this.taban); _v.toArray(Q, i * 3);
      this.P.push(_v.x, _v.y, _v.z); const tn = ton ? ton[i] : 1; this.C.push(c[0] * tn, c[1] * tn, c[2] * tn); this.U.push(U[i * 2], U[i * 2 + 1]); this.O.push(typeof mal.i === 'function' ? mal.i(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : mal.i, mal.t, mal.m, typeof mal.p === 'function' ? mal.p(_x0, _y0, _z0) : mal.p); this.K.push(mal.k); const et = ag.etek ? -ag.etek - (arka ? 1 : 0) : 0; /* etek köşesi: gölgelendiricide bacağın dışına itilir */ if (kp) this.G.push(kp[0], kp[1], kp[2], et || kp[3] || 0); else this.G.push(0, 0, 0, et);
      const a = []; for (let j = 0; j < w.length; j += 2) if (w[j + 1] > 0.004) a.push([this._kemik(w[j]), w[j + 1]]); let s = 0; for (const r of a) s += r[1]; for (let j = 0; j < 4; j++) { this.SI.push(a[j] ? a[j][0] : 0); this.SW.push(a[j] ? a[j][1] / s : 0); }
    }
    const ana = new Int32Array(n); if (sert) for (let i = 0; i < n; i++) ana[i] = i; else { const h = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(Q[i * 3] * 2e4) + ',' + Math.round(Q[i * 3 + 1] * 2e4) + ',' + Math.round(Q[i * 3 + 2] * 2e4); if (!h.has(k)) h.set(k, i); ana[i] = h.get(k); } }
    for (let i = 0; i < X.length; i += 3) {
      const a = X[i], b = ters ? X[i + 2] : X[i + 1], c = ters ? X[i + 1] : X[i + 2], A = ana[a], B = ana[b], D = ana[c]; if (!sert && (A === B || B === D || A === D)) continue;
      const ux = Q[b * 3] - Q[a * 3], uy = Q[b * 3 + 1] - Q[a * 3 + 1], uz = Q[b * 3 + 2] - Q[a * 3 + 2], vx = Q[c * 3] - Q[a * 3], vy = Q[c * 3 + 1] - Q[a * 3 + 1], vz = Q[c * 3 + 2] - Q[a * 3 + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (x * x + y * y + z * z < 1e-16) continue;
      for (const k of [A, B, D]) { N[k * 3] += x; N[k * 3 + 1] += y; N[k * 3 + 2] += z; } this.X.push(t0 + a, t0 + b, t0 + c);
    }
    for (let i = 0; i < n; i++) { const k = ana[i], L = Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) || 1; this.N.push(N[k * 3] / L, N[k * 3 + 1] / L, N[k * 3 + 2] / L); }
    if (nr) { const m = new THREE.Matrix3().setFromMatrix4(this.taban.clone().multiply(this.ic)); for (let i = 0; i < n; i++) _v.set(nr[i * 3], nr[i * 3 + 1], nr[i * 3 + 2]).applyMatrix3(m).normalize().toArray(this.N, (t0 + i) * 3); }
  }
  // fn(s,t) -> [x,y,z]; s çevre, t boy. Dış yön = dt x ds. cift: arka yüzü de ör (ince kumaş)
  izgara(fn, nu, nv, { mal, ag, uv = [1, 1], sert, kapak = [0, 0], uvFn, cift, arkaMal, ton, malFn, nFn }) { // malFn(i,j,arka): köşe başına malzeme (biye gibi ince bölgeler; ayrı parça olmadığı için kumaştan kopmaz)
    const nr = nFn && []; if (nFn) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) nr.push(...nFn(i / nu, j / nv, i, j)); const P = [], U = [], X = [], w = nu + 1, to = ton && [], vm = malFn && [[], []]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv, i, j); P.push(p[0], p[1], p[2]); if (to) to.push(ton(i / nu, j / nv, i, j)); if (vm) { vm[0].push(malFn(i, j, 0)); vm[1].push(malFn(i, j, 1)); } const q = uvFn ? uvFn(i / nu, j / nv, p) : [i / nu * uv[0], j / nv * uv[1]]; U.push(q[0], q[1]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; X.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } this._ekle(P, X, U, mal, ag, sert, false, to, vm?.[0], nr);
    if (cift) { const Y = []; for (let i = 0; i < X.length; i += 3) Y.push(X[i], X[i + 2], X[i + 1]); this._ekle(P, Y, U, arkaMal || mal, ag, sert, true, null, vm?.[1], nr); }
    for (const e of [0, 1]) if (kapak[e]) { const p = [0, 0, 0], u = [0, 0], x = [], o = (e ? nv : 0) * w; for (let i = 0; i < nu; i++) for (let k = 0; k < 3; k++) p[k] += P[(o + i) * 3 + k] / nu; for (let i = 0; i <= nu; i++) { p.push(P[(o + i) * 3], P[(o + i) * 3 + 1], P[(o + i) * 3 + 2]); u.push(Math.cos(i), Math.sin(i)); } for (let i = 1; i <= nu; i++) e ? x.push(0, i + 1, i) : x.push(0, i, i + 1); this._ekle(p, x, u, mal, ag, sert); }
  }
  // Gövde kabuğu: y listesi ya da n ile [y0, y1]
  loft(yz, { y, n, dil = 12, off = 0, mal, ag, kapak, u = [0, 1], enaz = 5, uv, cift, arkaMal, tam }) { // tam: y ve dil listesi seyreltilmeden kullanılır
    let L = y; if (n) { const m = this.d(n, 2); L = Array.from({ length: m + 1 }, (_, i) => ara(y[0], y[1], i / m)); } else if (this.sev && y.length > 4 && !tam) { const m = this.d(y.length - 1, 3); L = Array.from({ length: m + 1 }, (_, i) => y[Math.round(i * (y.length - 1) / m)]); }
    const D = Array.isArray(dil) ? (this.sev && !tam ? dil.filter((_, i) => i === 0 || i === dil.length - 1 || i % (this.sev + 1) === 0) : dil) : null, kusak = this.sev && Math.abs(L[L.length - 1] - L[0]) < 0.13 && !cift && dil >= 14 && u[0] === 0 && u[1] === 1, nu = D ? D.length - 1 : this.d(kusak ? 18 : dil, enaz), ek = this.sev && Math.abs(L[L.length - 1] - L[0]) < 0.13 && !cift ? 0.004 + 0.002 * this.sev : 0, o = typeof off === 'function' ? (a, b) => off(a, b) + ek : () => off + ek, q = yz.par(L[L.length >> 1]), cevre = Math.max(1, Math.round((q[1] + (q[2] + q[3]) / 2) * 3.14 / 0.13));
    this.izgara((s, t, i, j) => { const uu = D ? D[i] : ara(u[0], u[1], s); return yz.nokta(uu, L[j], o(uu, L[j])); }, nu, L.length - 1, { mal, ag, kapak, cift, arkaMal, uvFn: uv || ((s, t, p) => [s * cevre, p[1] / 0.13]) });
  }
  // Yüzeye oturan pahlı levha: u ve y aralığı, off taban, kal kalınlık. sekil(s,t) -> [s,t], kose köşe kırma
  yama(yz, { u, y, nu = 4, nv = 4, off = 0.004, kal = 0.012, pah = 0.006, kose = 0.18, mal, yan, ag, sekil, enCok = 3 }) {
    if (this.sev > enCok) return; const a = this.d(nu, 1), b = this.d(nv, 1), q = yz.par((y[0] + y[1]) / 2), W = Math.abs(u[1] - u[0]) * 6.28 * (q[1] + (q[2] + q[3]) / 2) / 2, H = Math.abs(y[1] - y[0]), es = Math.min(0.3, pah / W), et = Math.min(0.3, pah / H);
    const kf = typeof kal === 'function' ? kal : () => kal, of = typeof off === 'function' ? off : () => off, f = (s, t, h) => { let S = s, T = t; if (kose) { const m = Math.abs(2 * t - 1); S = 0.5 + (s - 0.5) * (1 - kose * m * m * m * m); } if (sekil) [S, T] = sekil(S, T); const U = ara(u[0], u[1], S), Y = ara(y[0], y[1], T); return yz.nokta(U, Y, h < 0 ? of(U, Y) - 0.003 : of(U, Y) + kf(S, T)); };
    this.izgara((s, t) => f(ara(es, 1 - es, s), ara(et, 1 - et, t), 1), a, b, { mal, ag, uv: [W / 0.13, H / 0.13], ton: (s, t) => 0.9 + 0.18 * t }); if (this.sev >= 2) return;
    const c = [], C = (s, t) => c.push([s, t]); for (let i = 0; i < a; i++) C(i / a, 0); for (let j = 0; j < b; j++) C(1, j / b); for (let i = 0; i < a; i++) C(1 - i / a, 1); for (let j = 0; j <= b; j++) C(0, 1 - j / b);
    const koyu = yan || { ...mal, r: typeof mal.r === 'function' ? (x, Y, z) => mal.r(x, Y, z).map((v) => v * 0.85) : mal.r.map((v) => v * 0.85) }; this.izgara((_, t, i) => { const [s, r] = c[i]; return t ? f(ara(es, 1 - es, s), ara(et, 1 - et, r), 1) : f(s, r, -1); }, c.length - 1, 1, { mal: koyu, ag, uv: [2, 0.1], ton: (s, t) => (t ? 1.5 : 0.45) });
  }
  // Boru: [x,y,z,en,kalınlık]; ref: kalınlık yönü
  boru(N, { dil = 6, mal, ag, ref = [0, 0, -1], enaz = 3, sert, kapak, uv, enCok = 3 }) {
    if (this.sev > enCok) return; if (this.sev && N.length > 3) { const m = this.d(N.length - 1, 2), E = N; N = Array.from({ length: m + 1 }, (_, i) => E[Math.round(i * (E.length - 1) / m)]); }
    const R = new THREE.Vector3(...ref), hal = N.map((p, j) => { const a = N[j - 1] || p, b = N[j + 1] || p, d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), s = d.clone().cross(R); if (s.lengthSq() < 1e-5) s.set(1, 0, 0); s.normalize(); return [p, s, s.clone().cross(d)]; });
    this.izgara((s, t, i, j) => { const [p, y, h] = hal[j], a = s * Math.PI * 2, c = Math.cos(a) * p[3], q = Math.sin(a) * (p[4] ?? p[3]); return [p[0] + y.x * c + h.x * q, p[1] + y.y * c + h.y * q, p[2] + y.z * c + h.z * q]; }, this.d(dil, enaz), N.length - 1, { mal, ag, sert, kapak, uv: uv || [2, N.length / 2] });
  }
  // Yüzeyde ince şerit (dikiş, fermuar, kenar biyesi, ışıyan kanal): yol [[u,y,en?],...]
  serit(yz, yol, { en = 0.008, off = 0.008, mal, ag, n = 0, enCok = 1 }) {
    if (this.sev > enCok) return; if (n) { const Y = yol; yol = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * (Y.length - 1), k = Math.min(Y.length - 2, Math.floor(t)), f = t - k; return [ara(Y[k][0], Y[k + 1][0], f), ara(Y[k][1], Y[k + 1][1], f), ara(Y[k][2] ?? en, Y[k + 1][2] ?? en, f)]; }); }
    if (this.sev && yol.length > 3) { const E = yol, m = this.d(E.length - 1, 2); yol = Array.from({ length: m + 1 }, (_, i) => E[Math.round(i * (E.length - 1) / m)]); }
    const P = yol.map(([u, y]) => yz.nokta(u, y, off)), S = yol.map(([u, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = yz.dik(u, y), s = [k[1] * t[2] - k[2] * t[1], k[2] * t[0] - k[0] * t[2], k[0] * t[1] - k[1] * t[0]], L = Math.hypot(...s) || 1; return s.map((v) => v / L); });
    this.izgara((s, t, i, j) => { const w = (yol[j][2] ?? en) * (s - 0.5); return [P[j][0] + S[j][0] * w, P[j][1] + S[j][1] * w, P[j][2] + S[j][2] * w]; }, 1, P.length - 1, { mal, ag, uv: [0.2, P.length * 0.3] });
  }
  // Pahlı blok: merkezde; ust: üst yüzün [x,z] daralması
  blok(w, h, d, { pah = 0.008, ust = [1, 1], mal, ag, ustZ = 0, enCok = 2 }) {
    if (this.sev > enCok) return; w /= 2; d /= 2; const c = Math.min(pah, w * 0.8, d * 0.8, h * 0.45), hal = this.sev >= 2 ? [[-h / 2, 0, 0], [h / 2, 0, 1]] : [[-h / 2, c, 0], [-h / 2 + c, 0, 0], [h / 2 - c, 0, 1], [h / 2, c, 1]];
    this.izgara((s, t, i, j) => { const [y, k, us] = hal[j], W = (w - k) * (us ? ust[0] : 1), D = (d - k) * (us ? ust[1] : 1), a = W - c * 0.8, b = D - c * 0.8, z = us ? ustZ : 0, p = [[-a, -D], [a, -D], [W, -b], [W, b], [a, D], [-a, D], [-W, b], [-W, -b]][i % 8]; return [p[0], y, p[1] + z]; }, 8, hal.length - 1, { mal, ag, sert: true, kapak: [1, 1], uv: [2, 1], ton: (s, t) => 0.72 + 0.42 * t });
  }
  // Düzlem profil (saat yönü tersine xy), kalınlık z
  levha(pts, kal, { pah = 0.004, mal, ag, enCok = 3 }) {
    if (this.sev > enCok) return; const n = pts.length, ic = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], ux = p[0] - a[0], uy = p[1] - a[1], vx = b[0] - p[0], vy = b[1] - p[1], l = Math.hypot(ux, uy), m = Math.hypot(vx, vy), nx = -uy / l - vy / m, ny = ux / l + vx / m, L = Math.hypot(nx, ny) || 1; return [p[0] + nx / L * pah, p[1] + ny / L * pah]; });
    const h = kal / 2, hal = this.sev >= 2 ? [[h, pts], [-h, pts]] : [[h, ic], [h - Math.min(pah, h * 0.8), pts], [-h + Math.min(pah, h * 0.8), pts], [-h, ic]]; this.izgara((s, t, i, j) => [hal[j][1][i % n][0], hal[j][1][i % n][1], hal[j][0]], n, hal.length - 1, { mal, ag, sert: true, uv: [2, 0.2], ton: (s, t, i, j) => (j === 0 || j === 3 ? 1.35 : 0.95) });
    const S = this.sev >= 2 ? pts : ic, tri = THREE.ShapeUtils.triangulateShape(S.map((p) => new THREE.Vector2(...p)), []), P = [], U = [], X = []; for (const z of [h, -h]) for (const p of S) { P.push(p[0], p[1], z); U.push(p[0] / 0.13, p[1] / 0.13); } for (const [a, b, c] of tri) X.push(a, b, c, a + n, c + n, b + n); this._ekle(P, X, U, mal, ag, true);
  }
  kristal(r, h, { mal, ag, dil = 6, orta = 0.35, enCok = 3 }) { if (this.sev > enCok) return; const n = this.sev >= 2 ? 3 : this.sev ? 4 : dil, H = [[-h * 0.35, 0.0006], [-h * 0.35 + h * orta * 0.5, r], [h * 0.3, r * 0.82], [h * 0.65, 0.0006]]; this.izgara((s, t, i, j) => { const a = s * 6.28318; return [Math.sin(a) * H[j][1], H[j][0], -Math.cos(a) * H[j][1]]; }, n, 3, { mal, ag, sert: true }); }
  // Halka: xz düzleminde, a..b tur; kesit w (radyal) x h
  halka(Rr, w, h, { mal, ag, dil = 20, a = 0, b = 1, pah = 0.3, enaz = 7, enCok = 2 }) { if (this.sev > enCok) return; const k = this.sev ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[1 - pah, -1], [1, -1 + pah], [1, 1 - pah], [1 - pah, 1], [-1, 1], [-1, -1]], m = k.length; this.izgara((s, t, i, j) => { const q = ara(a, b, s) * 6.28318, e = k[j % m], r = Rr + e[0] * w / 2; return [Math.sin(q) * r, e[1] * h / 2, -Math.cos(q) * r]; }, this.d(dil, enaz), m, { mal, ag, sert: true, uv: [8, 0.3] }); }
  // Bağlama duruşundaki kapsüllere göre köşe karartması
  _ortul() {
    const kap = [[0, 0.95, 0.01, 0, 1.36, 0.01, 0.125], [0, 1.6, 0, 0, 1.72, 0, 0.08]]; for (const s of [-1, 1]) kap.push([s * 0.092, 0.12, 0.01, s * 0.092, 0.86, 0, 0.07], [s * 0.2, 1.4, 0, s * 0.44, 0.98, 0, 0.045]);
    const { P, N, C, O } = this; for (let i = 0; i < P.length; i += 3) { if (O[i / 3 * 4] > 0.2) continue; let k = 1; for (const c of kap) { const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], t = Math.max(0, Math.min(1, ((P[i] - c[0]) * dx + (P[i + 1] - c[1]) * dy + (P[i + 2] - c[2]) * dz) / (dx * dx + dy * dy + dz * dz))), x = c[0] + dx * t - P[i], y = c[1] + dy * t - P[i + 1], z = c[2] + dz * t - P[i + 2], D = x * x + y * y + z * z, L = Math.sqrt(D) || 1, n = (N[i] * x + N[i + 1] * y + N[i + 2] * z) / L; if (n > 0 && L > c[6] * 0.75) k *= 1 - 0.75 * Math.min(1, n * c[6] * c[6] / D); } for (let j = 0; j < 3; j++) C[i + j] *= k; }
  }
  bitir(ortulme = true) {
    if (ortulme) this._ortul(); const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('color', f(this.C, 3)); g.setAttribute('uv', f(this.U, 2)); g.setAttribute('ozel', f(this.O, 4)); g.setAttribute('katman', f(this.K, 1)); g.setAttribute('kop', f(this.G, 4));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.SI), 4)); g.setAttribute('skinWeight', f(this.SW, 4)); 
    // Üçgen sırası: önce katı yüzey, sonra kırpılan (saç kartı, tül, eriyen uç). Gölge ve düşman hattı yalnız katı kısmı çizer
    const kirp = (i) => { const u = this.U[i * 2], k = this.K[i]; return u > 99 || (u > 15 && k > 3.5 && k < 4.5) || this.O[i * 4 + 1] < 0; }, A = [], B = []; for (let i = 0; i < this.X.length; i += 3) (kirp(this.X[i]) || kirp(this.X[i + 1]) || kirp(this.X[i + 2]) ? B : A).push(this.X[i], this.X[i + 1], this.X[i + 2]);
    g.setIndex(A.concat(B)); g.userData.kati = A.length; g.userData.ucgen = this.X.length / 3; return g;
  }
}
