// Çarpışma dünyası: kutu ('k'), rampa ('r'), dik silindir ('s'). three.js'e bağlı değil.
// Oyuncu, ayak noktası + yarıçap + boy ile tanımlı dik silindirdir. Işın sorguları mermi ve ses içindir.
// Parça bayrakları: oyuncu=false -> oyuncu geçer; mermi=false -> mermi geçer (görünmez engel).
const HUCRE = 4;

export const kutu = (x0, x1, y0, y1, z0, z1, ek = {}) => ({ t: 'k', x0, x1, y0, y1, z0, z1, ...ek });
// h0: eksenin küçük ucundaki yükseklik, h1: büyük ucundaki
export const rampa = (x0, x1, z0, z1, eksen, h0, h1, ek = {}) =>
  ({ t: 'r', x0, x1, z0, z1, y0: Math.min(h0, h1) - 3, y1: Math.max(h0, h1), eksen, h0, h1, ...ek });
export const silindir = (x, z, r, y0, y1, ek = {}) =>
  ({ t: 's', x, z, r, x0: x - r, x1: x + r, z0: z - r, z1: z + r, y0, y1, ...ek });

// Dışbükey çokgen prizma (pahlı köşeler). n: [x,z] listesi
export function prizma(n, y0, y1, ek = {}) {
  let al = 0; n.forEach((a, i) => { const b = n[(i + 1) % n.length]; al += a[0] * b[1] - b[0] * a[1]; }); if (al < 0) n = [...n].reverse();
  const k = n.map((a, i) => { const b = n[(i + 1) % n.length], u = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / u, nz = -(b[0] - a[0]) / u; return { a, b, u, nx, nz, d: nx * a[0] + nz * a[1] }; });
  const xs = n.map((p) => p[0]), zs = n.map((p) => p[1]);
  return { t: 'p', k, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0, y1, ...ek };
}
// Noktadan prizmaya: {d: uzaklık (içerideyse eksi), nx, nz}
function prizmaUzak(p, x, z) {
  let en = -Infinity, e = null; for (const k of p.k) { const d = k.nx * x + k.nz * z - k.d; if (d > en) { en = d; e = k; } }
  if (en <= 0) return { d: en, nx: e.nx, nz: e.nz };
  let m = Infinity, nx = 0, nz = 0;
  for (const k of p.k) { const dx = (k.b[0] - k.a[0]) / k.u, dz = (k.b[1] - k.a[1]) / k.u, t = Math.max(0, Math.min(k.u, (x - k.a[0]) * dx + (z - k.a[1]) * dz)), qx = x - k.a[0] - dx * t, qz = z - k.a[1] - dz * t, u = Math.hypot(qx, qz); if (u < m) { m = u; nx = qx / (u || 1); nz = qz / (u || 1); } }
  return { d: m, nx, nz };
}

const sinir = (v, a, b) => (v < a ? a : v > b ? b : v);

export function rampaYuk(p, x, z) {
  const f = p.eksen === 'x' ? (x - p.x0) / (p.x1 - p.x0) : (z - p.z0) / (p.z1 - p.z0);
  return p.h0 + (p.h1 - p.h0) * sinir(f, 0, 1);
}

export class Dunya {
  constructor(parcalar) { this.yukle(parcalar); }
  // Parçaları yerinde değiştirir: harita değişince dünyayı tutan herkes (yetenek katmanı, efektler, ses) yenisini görür
  yukle(parcalar) {
    this.parcalar = parcalar;
    this.izgara = new Map();
    this.damga = new Uint32Array(parcalar.length);
    this.sayac = 0;
    parcalar.forEach((p, i) => {
      for (let a = Math.floor(p.x0 / HUCRE); a <= Math.floor(p.x1 / HUCRE); a++)
        for (let b = Math.floor(p.z0 / HUCRE); b <= Math.floor(p.z1 / HUCRE); b++) {
          const k = a * 1000 + b;
          let l = this.izgara.get(k);
          if (!l) this.izgara.set(k, (l = []));
          l.push(i);
        }
    });
  }

  yakin(x, z, r, cikti = []) {
    cikti.length = 0;
    const d = ++this.sayac;
    for (let a = Math.floor((x - r) / HUCRE); a <= Math.floor((x + r) / HUCRE); a++)
      for (let b = Math.floor((z - r) / HUCRE); b <= Math.floor((z + r) / HUCRE); b++) {
        const l = this.izgara.get(a * 1000 + b);
        if (l) for (const i of l) if (this.damga[i] !== d) { this.damga[i] = d; cikti.push(this.parcalar[i]); }
      }
    return cikti;
  }

  // Parçanın (x,z) çevresindeki r yarıçaplı daireye değen üst yüzeyi; değmiyorsa -Infinity
  ust(p, x, z, r) {
    if (p.t === 's') {
      const dx = x - p.x, dz = z - p.z, t = p.r + r;
      return dx * dx + dz * dz < t * t ? p.y1 : -Infinity;
    }
    if (p.t === 'p') return prizmaUzak(p, x, z).d < r ? p.y1 : -Infinity;
    const nx = sinir(x, p.x0, p.x1), nz = sinir(z, p.z0, p.z1);
    const dx = x - nx, dz = z - nz;
    if (dx * dx + dz * dz >= r * r) return -Infinity;
    return p.t === 'r' ? rampaYuk(p, nx, nz) : p.y1;
  }

  // En yüksek zemin (yMax'ı aşmayan). Yoksa null.
  zemin(x, z, r, yMax) {
    let y = -Infinity, parca = null;
    for (const p of this.yakin(x, z, r, this._z ||= [])) {
      if (p.oyuncu === false || p.engel) continue;
      const u = this.ust(p, x, z, r);
      if (u <= yMax + (p.t === 'r' ? 0.15 : 1e-6) && u > y) { y = u; parca = p; }
    }
    return parca ? { y, parca } : null;
  }

  // Baş üstündeki en alçak tavan
  tavan(x, z, r, yBas) {
    let y = Infinity;
    for (const p of this.yakin(x, z, r, this._t ||= [])) {
      if (p.oyuncu === false || p.t === 'r') continue; // görünmez engel de tavandır: içine yükselen yana fırlatılmasın
      if (p.y0 >= yBas - 0.3 && p.y0 < y && this.ust(p, x, z, r) > -Infinity) y = p.y0;
    }
    return y;
  }

  // Yatay itme: k = {x,z,vx,vz}; [yAlt,yUst] aralığıyla kesişen parçalardan çıkarır
  it(k, r, yAlt, yUst) {
    let degdi = false;
    const l = this.yakin(k.x, k.z, r + 0.1, this._i ||= []);
    for (let tur = 0; tur < 4; tur++) {
      let oynadi = false;
      for (const p of l) {
        if (p.oyuncu === false || p.y0 >= yUst || p.y1 <= yAlt) continue;
        let nx, nz, d;
        if (p.t === 's') {
          const dx = k.x - p.x, dz = k.z - p.z, u = Math.hypot(dx, dz);
          if (u >= p.r + r) continue;
          nx = u > 1e-6 ? dx / u : 1; nz = u > 1e-6 ? dz / u : 0; d = p.r + r - u;
        } else if (p.t === 'p') {
          const q = prizmaUzak(p, k.x, k.z); if (q.d >= r) continue; nx = q.nx; nz = q.nz; d = r - q.d;
        } else {
          const qx = sinir(k.x, p.x0, p.x1), qz = sinir(k.z, p.z0, p.z1);
          if (p.t === 'r' && rampaYuk(p, qx, qz) <= yAlt + 0.15) continue;
          const dx = k.x - qx, dz = k.z - qz, u2 = dx * dx + dz * dz;
          if (u2 >= r * r) continue;
          if (u2 > 1e-10) { const u = Math.sqrt(u2); nx = dx / u; nz = dz / u; d = r - u; }
          else { // merkez içeride: başka engele (duvarın öbür yanına) çıkarmayan en kısa çıkış
            const l4 = [[k.x - p.x0, -1, 0], [p.x1 - k.x, 1, 0], [k.z - p.z0, 0, -1], [p.z1 - k.z, 0, 1]].sort((a, b) => a[0] - b[0]);
            const c = l4.find(([m, a, b]) => !this.dolu(k.x + a * (m + r), k.z + b * (m + r), r * 0.9, yAlt + 0.15, yUst)) || l4[0];
            nx = c[1]; nz = c[2]; d = c[0] + r;
          }
        }
        k.x += nx * (d + 1e-5); k.z += nz * (d + 1e-5);
        const v = k.vx * nx + k.vz * nz;
        if (v < 0) { k.vx -= v * nx; k.vz -= v * nz; }
        oynadi = degdi = true;
      }
      if (!oynadi) break;
    }
    return degdi;
  }

  // Dik silindir bir parçanın içinde mi (doğma noktası denetimi, ayağa kalkma)
  dolu(x, z, r, yAlt, yUst) {
    for (const p of this.yakin(x, z, r, this._d ||= [])) {
      if (p.oyuncu === false || p.y0 >= yUst - 1e-6) continue;
      if (this.ust(p, x, z, r) > yAlt + 1e-4) return true;
    }
    return false;
  }

  // Işın: ilk çarpma {t, nx, ny, nz, parca} ya da null. Parça içinden başlayan ışın o parçayı yok sayar.
  isin(ox, oy, oz, dx, dy, dz, azami = 200) {
    let en = azami, sonuc = null;
    const d = ++this.sayac;
    let cx = Math.floor(ox / HUCRE), cz = Math.floor(oz / HUCRE);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const adx = Math.abs(dx) > 1e-9 ? HUCRE / Math.abs(dx) : Infinity, adz = Math.abs(dz) > 1e-9 ? HUCRE / Math.abs(dz) : Infinity;
    let tx = adx === Infinity ? Infinity : ((dx > 0 ? (cx + 1) * HUCRE - ox : ox - cx * HUCRE) / Math.abs(dx));
    let tz = adz === Infinity ? Infinity : ((dz > 0 ? (cz + 1) * HUCRE - oz : oz - cz * HUCRE) / Math.abs(dz));
    let t = 0;
    while (t <= en) {
      const l = this.izgara.get(cx * 1000 + cz);
      if (l) for (const i of l) {
        if (this.damga[i] === d) continue;
        this.damga[i] = d;
        const p = this.parcalar[i];
        if (p.mermi === false) continue;
        const c = isinParca(p, ox, oy, oz, dx, dy, dz, en);
        if (c) { en = c.t; sonuc = c; }
      }
      if (tx < tz) { t = tx; tx += adx; cx += sx; } else { t = tz; tz += adz; cz += sz; }
      if (t === Infinity) break;
    }
    return sonuc;
  }

  goruyor(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = Math.hypot(dx, dy, dz) || 1e-6;
    return !this.isin(a[0], a[1], a[2], dx / u, dy / u, dz / u, u - 0.01);
  }
}

export function isinParca(p, ox, oy, oz, dx, dy, dz, azami) {
  if (p.t === 's') {
    const ax = ox - p.x, az = oz - p.z, a = dx * dx + dz * dz, b = ax * dx + az * dz, c = ax * ax + az * az - p.r * p.r;
    let t0 = -Infinity, t1 = Infinity;
    if (a < 1e-12) { if (c > 0) return null; } else {
      const D = b * b - a * c; if (D < 0) return null;
      const k = Math.sqrt(D); t0 = (-b - k) / a; t1 = (-b + k) / a;
    }
    let y0 = -Infinity, y1 = Infinity;
    if (Math.abs(dy) < 1e-12) { if (oy < p.y0 || oy > p.y1) return null; } else {
      y0 = (p.y0 - oy) / dy; y1 = (p.y1 - oy) / dy; if (y0 > y1) [y0, y1] = [y1, y0];
    }
    const g = Math.max(t0, y0), cik = Math.min(t1, y1);
    if (g > cik || g < 0 || g >= azami) return null;
    if (y0 > t0) return { t: g, nx: 0, ny: dy > 0 ? -1 : 1, nz: 0, parca: p };
    return { t: g, nx: (ax + dx * g) / p.r, ny: 0, nz: (az + dz * g) / p.r, parca: p };
  }
  let g = -Infinity, cik = Infinity, nx = 0, ny = 0, nz = 0;
  const duzlem = (a, b, c, k) => { // iç: a*x+b*y+c*z <= k
    const s = a * dx + b * dy + c * dz, m = k - (a * ox + b * oy + c * oz);
    if (Math.abs(s) < 1e-12) return m >= 0;
    const t = m / s;
    if (s < 0) { if (t > g) { g = t; nx = a; ny = b; nz = c; } } else if (t < cik) cik = t;
    return true;
  };
  if (p.t === 'p') {
    if (!duzlem(0, 1, 0, p.y1) || !duzlem(0, -1, 0, -p.y0)) return null;
    for (const k of p.k) if (!duzlem(k.nx, 0, k.nz, k.d)) return null;
    return g > cik || g < 0 || g >= azami ? null : { t: g, nx, ny, nz, parca: p };
  }
  if (!duzlem(1, 0, 0, p.x1) || !duzlem(-1, 0, 0, -p.x0) || !duzlem(0, 0, 1, p.z1) || !duzlem(0, 0, -1, -p.z0) || !duzlem(0, -1, 0, -p.y0)) return null;
  if (p.t === 'r') {
    const e = p.eksen === 'x', a0 = e ? p.x0 : p.z0, a1 = e ? p.x1 : p.z1, m = (p.h1 - p.h0) / (a1 - a0), u = Math.hypot(1, m);
    if (!duzlem(e ? -m / u : 0, 1 / u, e ? 0 : -m / u, (p.h0 - m * a0) / u)) return null;
  } else if (!duzlem(0, 1, 0, p.y1)) return null;
  if (g > cik || g < 0 || g >= azami) return null;
  return { t: g, nx, ny, nz, parca: p };
}
