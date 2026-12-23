// Örgü toplayıcı: bütün durağan harita geometrisi buraya yazılır, 24 m hücrelerde tek malzemeyle birleştirilir.
import * as THREE from 'three';
import { OLCEK } from './dokular.js';

const HUCRE = 24, v3 = (a) => new THREE.Vector3(...a);
const _r = new THREE.Color();
export const renk = (h) => { _r.set(h); return [_r.r, _r.g, _r.b]; }; // doğrusal uzay
export const carp = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
export const karis = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const BEYAZ = [1, 1, 1];
const SICAK = [1.25, 0.62, 0.08]; // fener ışığının varsayılan tonu; ışık [x,y,z,ton] verirse kendi tonu geçerli

export class Orgu {
  constructor() { this.h = new Map(); this.ucgen = 0; }
  hucre(x, z) {
    const uzak = Math.abs(x) > 50 || z < -46 || z > 46, H = uzak ? 130 : HUCRE, k = (uzak ? 'u' : '') + Math.floor((x + 6) / H) + ',' + Math.floor(z / H); let c = this.h.get(k);
    if (!c) this.h.set(k, (c = { p: [], n: [], u: [], c: [], a: [], o: [], i: [] })); // a: AO kipi (0: ışın at, >0: sabit), o: örnekleme noktası kayması
    return c;
  }

  // Dörtgen (4 köşe, sırayla). n verilirse yön ona göre düzeltilir. s: {k: katman, r: renk, bol: bölme boyu, ao, uv: [[u,v]x4] ya da yok, kir: taban y, olc}
  dortgen(a, b, c, d, n, s) {
    const A = v3(a), B = v3(b), C = v3(c), E = v3(d);
    let N = B.clone().sub(A).cross(E.clone().sub(A)); if (N.lengthSq() < 1e-10) N = C.clone().sub(B).cross(E.clone().sub(B)); if (N.lengthSq() < 1e-12) return;
    N.normalize(); let uv = s.uv;
    if (n && N.dot(v3(n)) < 0) { N.negate(); const t = b; b = d; d = t; if (uv) uv = [uv[0], uv[3], uv[2], uv[1]]; }
    const un = [N.x, N.y, N.z], olc = s.olc || OLCEK[s.k], izd = (p) => izdusum(p, un, olc); uv = uv || [izd(a), izd(b), izd(c), izd(d)];
    const u1 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u2 = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    const bol = s.bol || 1e9, na = Math.max(1, Math.round(u1 / bol)), nb = Math.max(1, Math.round(u2 / bol));
    const mx = (a[0] + b[0] + c[0] + d[0]) / 4, mz = (a[2] + b[2] + c[2] + d[2]) / 4;
    if (na * nb > 1 && (u1 > HUCRE || u2 > HUCRE)) { // uzun yüzeyi hücrelere pay et
      const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), y = u1 > u2;
      const t = y ? Math.round(na / 2) / na : Math.round(nb / 2) / nb;
      if (y) { const m1 = L(a, b, t), m2 = L(d, c, t), w1 = L(uv[0], uv[1], t), w2 = L(uv[3], uv[2], t); this.dortgen(a, m1, m2, d, un, { ...s, uv: [uv[0], w1, w2, uv[3]] }); this.dortgen(m1, b, c, m2, un, { ...s, uv: [w1, uv[1], uv[2], w2] }); }
      else { const m1 = L(a, d, t), m2 = L(b, c, t), w1 = L(uv[0], uv[3], t), w2 = L(uv[1], uv[2], t); this.dortgen(a, b, m2, m1, un, { ...s, uv: [uv[0], uv[1], w2, w1] }); this.dortgen(m1, m2, c, d, un, { ...s, uv: [w1, w2, uv[2], uv[3]] }); }
      return;
    }
    const g = this.hucre(mx, mz), t0 = g.p.length / 3, kl = s.k, rr = s.r || BEYAZ;
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) {
      const x = i / na, y = j / nb, w = [(1 - x) * (1 - y), x * (1 - y), x * y, (1 - x) * y], P = [0, 1, 2].map((q) => a[q] * w[0] + b[q] * w[1] + c[q] * w[2] + d[q] * w[3]);
      g.p.push(...P); g.n.push(...(s.nk ? s.nk[w.indexOf(Math.max(...w))] : un));
      g.u.push(uv[0][0] * w[0] + uv[1][0] * w[1] + uv[2][0] * w[2] + uv[3][0] * w[3], uv[0][1] * w[0] + uv[1][1] * w[1] + uv[2][1] * w[2] + uv[3][1] * w[3], kl);
      let R = rr; if (s.kir !== undefined) { const f = Math.max(0, 1 - (P[1] - s.kir) / 1.25), ust = 0.88 + 0.14 * Math.min(1, Math.max(0, P[1] - s.kir) / 5); R = karis([rr[0] * ust, rr[1] * ust, rr[2] * ust], [rr[0] * 0.56, rr[1] * 0.46, rr[2] * 0.36], f * f * 0.85); }
      g.c.push(...R); g.a.push(s.ao ?? 0);
      const kx = mx - P[0], ky = (a[1] + c[1]) / 2 - P[1], kz = mz - P[2], ku = Math.hypot(kx, ky, kz) || 1, m = Math.min(0.07, ku * 0.5) / ku; g.o.push(kx * m, ky * m, kz * m);
    }
    const W = na + 1;
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const q = t0 + j * W + i; g.i.push(q, q + 1, q + W + 1, q, q + W + 1, q + W); }
    this.ucgen += na * nb * 2;
  }
  ucg(a, b, c, n, s) { this.dortgen(a, b, c, c, n, s); }

  // Eksen hizalı kutu. pah: kırık kenar payı. yuz: çizilecek yüzler ('xXyYzZ' küçük = eksi yön)
  kutu(x0, x1, y0, y1, z0, z1, s, pah = 0, yuz = 'xXYzZ') {
    const p = Math.min(pah, (x1 - x0) / 2.2, (y1 - y0) / 2.2, (z1 - z0) / 2.2), q = p, Y = (c) => yuz.includes(c), D = (a, b, c, d, n) => this.dortgen(a, b, c, d, n, s);
    if (Y('x')) D([x0, y0, z0 + q], [x0, y0, z1 - q], [x0, y1 - q, z1 - q], [x0, y1 - q, z0 + q], [-1, 0, 0]);
    if (Y('X')) D([x1, y0, z0 + q], [x1, y0, z1 - q], [x1, y1 - q, z1 - q], [x1, y1 - q, z0 + q], [1, 0, 0]);
    if (Y('z')) D([x0 + q, y0, z0], [x1 - q, y0, z0], [x1 - q, y1 - q, z0], [x0 + q, y1 - q, z0], [0, 0, -1]);
    if (Y('Z')) D([x0 + q, y0, z1], [x1 - q, y0, z1], [x1 - q, y1 - q, z1], [x0 + q, y1 - q, z1], [0, 0, 1]);
    if (Y('Y')) D([x0 + q, y1, z0 + q], [x1 - q, y1, z0 + q], [x1 - q, y1, z1 - q], [x0 + q, y1, z1 - q], [0, 1, 0]);
    if (Y('y')) D([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    if (!p) return;
    const acik = { ...s, r: carp(s.r || BEYAZ, 1.13) }, P = (a, b, c, d, n) => this.dortgen(a, b, c, d, n, acik); // aşınmış açık kenar
    for (const [xs, xo, nx] of [[x0, x0 + p, -1], [x1, x1 - p, 1]]) {
      P([xs, y1 - p, z0 + p], [xs, y1 - p, z1 - p], [xo, y1, z1 - p], [xo, y1, z0 + p], [nx, 1, 0]);
      for (const [zs, zo, nz] of [[z0, z0 + p, -1], [z1, z1 - p, 1]]) { P([xs, y0, zo], [xo, y0, zs], [xo, y1 - p, zs], [xs, y1 - p, zo], [nx, 0, nz]); this.ucg([xs, y1 - p, zo], [xo, y1 - p, zs], [xo, y1, zo], [nx, 1, nz], acik); }
    }
    for (const [zs, zo, nz] of [[z0, z0 + p, -1], [z1, z1 - p, 1]]) P([x0 + p, y1 - p, zs], [x1 - p, y1 - p, zs], [x1 - p, y1, zo], [x0 + p, y1, zo], [0, 1, nz]);
  }

  // Dönel yüzey: profil [[r,y],...] aşağıdan yukarı; dilim: köşe sayısı; duz: köşeli gölgeleme
  donel(x, z, prof, dilim, s, { duz = false, faz = 0, uvKat = 0 } = {}) {
    const n = prof.length, nr = [];
    for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], dy = b[1] - a[1], dr = b[0] - a[0], u = Math.hypot(dy, dr) || 1; nr.push([dy / u, -dr / u]); }
    let yol = 0; const olc = s.olc || OLCEK[s.k], enR = Math.max(...prof.map((p) => p[0])), tur = uvKat || Math.max(1, Math.round(2 * Math.PI * enR / olc));
    for (let i = 0; i < n - 1; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], L = Math.hypot(r1 - r0, y1 - y0);
      for (let k = 0; k < dilim; k++) {
        const a = faz + k / dilim * Math.PI * 2, b = faz + (k + 1) / dilim * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), m = (a + b) / 2;
        const no = (c, sn, q) => [c * nr[q][0], nr[q][1], sn * nr[q][0]], dn = [(Math.cos(m) * (y1 - y0)) / (L || 1), (r0 - r1) / (L || 1), (Math.sin(m) * (y1 - y0)) / (L || 1)];
        const P = [[x + ca * r0, y0, z + sa * r0], [x + cb * r0, y0, z + sb * r0], [x + cb * r1, y1, z + sb * r1], [x + ca * r1, y1, z + sa * r1]], u0 = k / dilim * tur, u1 = (k + 1) / dilim * tur, w0 = yol / olc, w1 = (yol + L) / olc;
        this.dortgenN(P, duz ? [dn, dn, dn, dn] : [no(ca, sa, i), no(cb, sb, i), no(cb, sb, i + 1), no(ca, sa, i + 1)], [[u0, w0], [u1, w0], [u1, w1], [u0, w1]], s);
      }
      yol += L;
    }
  }
  // Köşe normalleri verilmiş dörtgen (yön normale göre)
  dortgenN(P, Nn, uv, s) {
    const g = this.hucre(P[0][0], P[0][2]), t = g.p.length / 3;
    for (let i = 0; i < 4; i++) { g.p.push(...P[i]); g.n.push(...Nn[i]); g.u.push(uv[i][0], uv[i][1], s.k); g.c.push(...(s.r || BEYAZ)); g.a.push(s.ao ?? 0); g.o.push(0, 0, 0); }
    const A = v3(P[0]), f = v3(P[1]).sub(A).cross(v3(P[2]).sub(A)); if (f.lengthSq() < 1e-12) f.copy(v3(P[2]).sub(A).cross(v3(P[3]).sub(A)));
    if (f.dot(v3(Nn[0]).add(v3(Nn[2]))) >= 0) g.i.push(t, t + 1, t + 2, t, t + 2, t + 3); else g.i.push(t, t + 2, t + 1, t, t + 3, t + 2);
    this.ucgen += 2;
  }
  // İki nokta arasında ince çubuk (boru, kablo, direk)
  cubuk(a, b, r, s, dilim = 6, r2 = r) {
    const A = v3(a), B = v3(b), y = B.clone().sub(A), L = y.length(); y.divideScalar(L);
    const t = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), u = t.cross(y).normalize(), w = y.clone().cross(u);
    for (let k = 0; k < dilim; k++) {
      const h = (q) => { const f = q / dilim * Math.PI * 2; return u.clone().multiplyScalar(Math.cos(f)).addScaledVector(w, Math.sin(f)); }, n0 = h(k), n1 = h(k + 1), q = (o, n, rr) => o.clone().addScaledVector(n, rr).toArray();
      this.dortgenN([q(A, n0, r), q(A, n1, r), q(B, n1, r2), q(B, n0, r2)], [n0.toArray(), n1.toArray(), n1.toArray(), n0.toArray()], [[k / dilim, 0], [(k + 1) / dilim, 0], [(k + 1) / dilim, L / 2], [k / dilim, L / 2]], s);
    }
  }
  // Tek yaprak: iki yüzlü baklava (malzeme DoubleSide değil, iki yön yazılır)
  yaprak(p, n, u, boy, en, s) {
    const N = v3(n).normalize(), U = v3(u).normalize(), W = N.clone().cross(U), P = v3(p), q = (a, b, c) => P.clone().addScaledVector(U, a).addScaledVector(W, b).addScaledVector(N, c).toArray();
    const K = [q(0, 0, 0), q(boy * 0.45, en / 2, en * 0.18), q(boy, 0, 0), q(boy * 0.45, -en / 2, en * 0.18)], uv = [[p[0] + p[1], p[2]], [p[0] + p[1] + 0.05, p[2]], [p[0] + p[1] + 0.05, p[2] + 0.05], [p[0] + p[1], p[2] + 0.05]], a = N.toArray();
    this.dortgenN(K, [a, a, a, a], uv, s);
  }

  // Pişmiş ortam kapanması: her köşeden yarımküreye kısa ışınlar
  async aoPisir(dunya, ilerleme = () => {}, isiklar = []) {
    const YON = [], M = 9, UZ = 2.6, altin = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < M; i++) { const y = Math.sqrt(1 - (i + 0.5) / M), r = Math.sqrt(1 - y * y), f = i * altin; YON.push([Math.cos(f) * r, y, Math.sin(f) * r]); }
    const hs = [...this.h.values()], onbellek = new Map(); let son = performance.now();
    for (let hi = 0; hi < hs.length; hi++) {
      const g = hs[hi], n = g.p.length / 3, k0 = [1e9, 1e9, 1e9], k1 = [-1e9, -1e9, -1e9]; for (let i = 0; i < g.p.length; i++) { const e = i % 3, v = g.p[i]; if (v < k0[e]) k0[e] = v; if (v > k1[e]) k1[e] = v; }
      const yakin = isiklar.filter((L) => k0.every((v, e) => L[e] > v - 5.5 && L[e] < k1[e] + 5.5)); // ışık 5,5 m'den öteye etki etmez
      for (let i = 0; i < n; i++) {
        let ao = g.a[i];
        if (!ao) {
          const nx = g.n[i * 3], ny = g.n[i * 3 + 1], nz = g.n[i * 3 + 2], x = g.p[i * 3] + g.o[i * 3] + nx * 0.05, y = g.p[i * 3 + 1] + g.o[i * 3 + 1] + ny * 0.05, z = g.p[i * 3 + 2] + g.o[i * 3 + 2] + nz * 0.05;
          const an = Math.round(x * 16) + '|' + Math.round(y * 16) + '|' + Math.round(z * 16) + '|' + Math.round(nx * 3 + ny * 20 + nz * 90); ao = onbellek.get(an);
          if (ao === undefined) {
            const T = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let ux = T[1] * nz - T[2] * ny, uy = T[2] * nx - T[0] * nz, uz = T[0] * ny - T[1] * nx; const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
            const wx = ny * uz - nz * uy, wy = nz * ux - nx * uz, wz = nx * uy - ny * ux; let t = 0;
            if (ny > 0.9 && dunya.dolu(x, z, 0.02, y + 0.05, y + 0.1)) t = M * 0.6;
            else for (const d of YON) { const dx = ux * d[0] + nx * d[1] + wx * d[2], dy = uy * d[0] + ny * d[1] + wy * d[2], dz = uz * d[0] + nz * d[1] + wz * d[2], c = dunya.isin(x, y, z, dx, dy, dz, UZ); if (c) t += 1 - 0.75 * c.t / UZ; }
            ao = Math.pow(1 - 0.84 * t / M, 1.3); onbellek.set(an, ao);
          }
        }
        // gölgede kalan yüzey ılık kalır (sekme ışığı)
        // fener ışığı: yakın köşelere pişmiş sıcak ton (dinamik ışık yok)
        let sicak = 0, sr = 0, sg = 0, sb = 0; const X = g.p[i * 3], Y = g.p[i * 3 + 1], Z = g.p[i * 3 + 2]; if (g.c[i * 3] < 1.6) for (const L of yakin) { const dx = L[0] - X, dy = L[1] - Y, dz = L[2] - Z, u2 = dx * dx + dy * dy + dz * dz; if (u2 > 30) continue; const u = Math.sqrt(u2) || 1, c = (dx * g.n[i * 3] + dy * g.n[i * 3 + 1] + dz * g.n[i * 3 + 2]) / u; if (c > -0.05) { const k = (0.25 + 0.75 * Math.max(0, c)) * (1 - u2 / 30) ** 2 / (0.45 + u2 * 0.22); if (k > 0.03 && dunya.goruyor([X + g.n[i * 3] * 0.06, Y + g.n[i * 3 + 1] * 0.06, Z + g.n[i * 3 + 2] * 0.06], L)) { const T = L[3] || SICAK; sicak += k; sr += k * T[0]; sg += k * T[1]; sb += k * T[2]; } } }
        if (sicak) { const q = Math.min(0.95, sicak * 1.35) / sicak; g.c[i * 3] = Math.min(1.85, g.c[i * 3] * (1 + sr * q)); g.c[i * 3 + 1] *= 1 + sg * q; g.c[i * 3 + 2] *= 1 + sb * q; }
        g.c[i * 3] *= Math.pow(ao, 0.85); g.c[i * 3 + 1] *= ao; g.c[i * 3 + 2] *= Math.pow(ao, 1.08);
      }
      if (performance.now() - son > 40) { ilerleme(hi / hs.length); await new Promise((r) => setTimeout(r)); son = performance.now(); }
    }
  }

  ciz(malzeme) {
    const G = new THREE.Group();
    for (const g of this.h.values()) {
      if (!g.i.length) continue; const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Int8BufferAttribute(g.n.map((v) => Math.round(Math.max(-1, Math.min(1, v)) * 127)), 3, true));
      b.setAttribute('dk', new THREE.Float32BufferAttribute(g.u, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3));
      b.setIndex(g.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(g.i, 1) : new THREE.Uint16BufferAttribute(g.i, 1)); b.computeBoundingSphere();
      const m = new THREE.Mesh(b, malzeme); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; G.add(m);
    }
    this.h.clear(); return G;
  }
}

function izdusum(p, n, olc) {
  const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
  if (ay > 0.75) return [p[0] / olc, p[2] / olc];
  return ax > az ? [p[2] / olc, p[1] / olc] : [p[0] / olc, p[1] / olc];
}
