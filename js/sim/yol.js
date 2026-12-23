// Izgara üstünde yol bulma. Bu blokta süre ölçümü ve harita denetimi için; botlar da bunu kullanacak.
import { HAREKET as H } from './ayar.js';
const KOMSU = [];
for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
  const g = (x, y) => (y ? g(y, x % y) : x); if ((a || b) && g(Math.abs(a), Math.abs(b)) === 1) KOMSU.push([a, b, Math.hypot(a, b)]);
}

export class YolIzgarasi {
  constructor(dunya, { x0 = -48, x1 = 50, z0 = -46, z1 = 46, adim = 0.5 } = {}) {
    Object.assign(this, { dunya, x0, z0, adim, nx: Math.round((x1 - x0) / adim) + 1, nz: Math.round((z1 - z0) / adim) + 1 });
    this.y = new Float32Array(this.nx * this.nz).fill(NaN);
  }
  no(x, z) { return Math.round((x - this.x0) / this.adim) + Math.round((z - this.z0) / this.adim) * this.nx; }
  konum(i) { return [this.x0 + (i % this.nx) * this.adim, this.z0 + Math.floor(i / this.nx) * this.adim]; }

  // Başlangıçtan yürünerek (zıplamadan) ulaşılan hücreleri doldurur
  doldur(x, y, z) {
    const s = [this.no(x, z)]; this.y[s[0]] = y; const r = H.yaricap - 0.05;
    while (s.length) {
      const i = s.pop(), a = i % this.nx, b = (i - a) / this.nx, y0 = this.y[i];
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = a + u, q = b + v, j = p + q * this.nx;
        if (p < 0 || q < 0 || p >= this.nx || q >= this.nz || !Number.isNaN(this.y[j])) continue;
        const [kx, kz] = this.konum(j), zz = this.dunya.zemin(kx, kz, 0.05, y0 + H.basamak);
        if (!zz || zz.y < y0 - 1.2) continue;
        const k = { x: kx, z: kz, vx: 0, vz: 0 }; this.dunya.it(k, r, zz.y + H.basamak, zz.y + H.boy);
        if (Math.hypot(k.x - kx, k.z - kz) > 0.02) continue;
        this.y[j] = zz.y; s.push(j);
      }
    }
    return this;
  }
  say() { let n = 0; for (const v of this.y) if (!Number.isNaN(v)) n++; return n; }

  // [x,z] -> bütün hücrelere uzaklık (Dijkstra, 32 yön)
  uzakliklar(x, z) {
    const u = new Float32Array(this.y.length).fill(Infinity), kova = [[]], b = this.no(x, z); u[b] = 0; kova[0].push(b);
    const G = 0.25;
    for (let k = 0; k < kova.length; k++) for (const i of kova[k] || []) {
      if (Math.floor(u[i] / G) < k) continue;
      const a = i % this.nx, c = (i - a) / this.nx;
      for (const [p, q, m] of KOMSU) {
        const A = a + p, C = c + q; if (A < 0 || C < 0 || A >= this.nx || C >= this.nz) continue;
        const j = A + C * this.nx; if (Number.isNaN(this.y[j]) || Math.abs(this.y[j] - this.y[i]) > 0.5 * m) continue;
        const n = Math.max(Math.abs(p), Math.abs(q)); let acik = true;
        for (let t = 1; t < n && acik; t++) for (const f of [Math.floor, Math.ceil])
          if (Number.isNaN(this.y[a + f(p * t / n) + (c + f(q * t / n)) * this.nx])) acik = false;
        if (!acik) continue;
        const d = u[i] + m * this.adim;
        if (d < u[j] - 1e-4) { u[j] = d; const h = Math.floor(d / G); (kova[h] ||= []).push(j); }
      }
    }
    return u;
  }
}
