// Yapı üreticileri: cephe (gerçek girintili pencere/kapı, silme, köşe taşı), çatı, kubbe, kemer, merdiven.
import { KATMAN as K, OLCEK } from './dokular.js';
import { renk, carp, karis } from './orgu.js';
import { rastgele, karma } from '../sim/rastgele.js';
import * as V from '../sim/harita-ham.js';
import { rampaYuk } from '../sim/carpisma.js';
import { balkonKapisi } from './balkon.js';

export const TON = ['#f4ead8', '#f8f2e8', '#ecd0a2', '#eacbb2', '#ebe8de'].map(renk);
const KEPENK = ['#4d8088', '#6f9474', '#86a2b0', '#b06a4c', '#5b7f9c'].map(renk);
export const TAS = renk('#efe3cb'), TASK = renk('#d9c8a8'), DEMIR = renk('#59584f'), BAKIR = renk('#6fae9a'), PIRINC = renk('#d6a552'), AHSAP = renk('#c79a68'), KOYU = renk('#8c6a48');
const TAS_ = TAS, TASK_ = TASK;
export const VURGU = { A: renk('#f08a3c'), B: renk('#2fb8b0') };
const KIR = renk('#ffffff');

// Yerel eksenli yüz: u boyunca, y yukarı, d dışa doğru
export function yuzey(o, ax, sabit, yon) {
  const W = (u, y, d) => (ax === 'x' ? [u, y, sabit + yon * d] : [sabit + yon * d, y, u]), n = ax === 'x' ? [0, 0, yon] : [yon, 0, 0];
  return {
    W, n, ax, sabit, yon, t: ax === 'x' ? [1, 0, 0] : [0, 0, 1],
    kutu(u0, u1, y0, y1, d0, d1, s, pah = 0) {
      const a = sabit + yon * d0, b = sabit + yon * d1, lo = Math.min(a, b), hi = Math.max(a, b);
      if (ax === 'x') o.kutu(u0, u1, y0, y1, lo, hi, s, pah, yon > 0 ? 'xXyYZ' : 'xXyYz'); else o.kutu(lo, hi, y0, y1, u0, u1, s, pah, yon > 0 ? 'zZyYX' : 'zZyYx');
    },
    duz(u0, u1, y0, y1, d, s) { o.dortgen(W(u0, y0, d), W(u1, y0, d), W(u1, y1, d), W(u0, y1, d), n, s); },
    // Delikli duvar: açıklıkların kenarlarından ızgaraya bölünür
    delikli(u0, u1, y0, y1, ac, s) {
      const us = [...new Set([u0, u1, ...ac.flatMap((a) => [a.u0, a.u1])])].filter((v) => v >= u0 && v <= u1).sort((a, b) => a - b);
      for (let i = 0; i < us.length - 1; i++) {
        const a = us[i], b = us[i + 1], m = (a + b) / 2, del = ac.filter((q) => q.u0 < m && q.u1 > m).sort((p, q) => p.y0 - q.y0); let y = y0;
        for (const q of del) { if (q.y0 > y) this.duz(a, b, y, Math.min(q.y0, y1), 0, s); y = Math.max(y, q.y1); if (y >= y1) break; }
        if (y < y1) this.duz(a, b, y, y1, 0, s);
      }
    },
    girinti(a, d, s) { // açıklığın iç yanakları
      const sy = { ...s, ao: 0.5, bol: undefined };
      const q = (p1, p2, p3, p4, nn) => o.dortgen(p1, p2, p3, p4, nn, sy), yan = this.t, ters = yan.map((v) => -v);
      q(W(a.u0, a.y0, 0), W(a.u0, a.y0, -d), W(a.u0, a.y1, -d), W(a.u0, a.y1, 0), yan); q(W(a.u1, a.y0, 0), W(a.u1, a.y0, -d), W(a.u1, a.y1, -d), W(a.u1, a.y1, 0), ters);
      q(W(a.u0, a.y1, 0), W(a.u1, a.y1, 0), W(a.u1, a.y1, -d), W(a.u0, a.y1, -d), [0, -1, 0]); q(W(a.u0, a.y0, 0), W(a.u1, a.y0, 0), W(a.u1, a.y0, -d), W(a.u0, a.y0, -d), [0, 1, 0]);
    },
    // Yarım daire taş kuşak + çini alınlık
    alinlik(um, y, r, s, ic) {
      const n1 = 9;
      for (let i = 0; i < n1; i++) {
        const a = Math.PI * i / n1, b = Math.PI * (i + 1) / n1, p = (f, rr, d) => W(um + Math.cos(f) * rr, y + Math.sin(f) * rr, d), sk = { ...s, r: carp(s.r, i % 2 ? 1.02 : 0.9) };
        o.dortgen(p(a, r, 0.06), p(b, r, 0.06), p(b, r + 0.2, 0.06), p(a, r + 0.2, 0.06), n, sk);
        const m = (a + b) / 2, dis = [Math.cos(m) * this.t[0], Math.sin(m), Math.cos(m) * this.t[2]];
        o.dortgen(p(a, r + 0.2, 0.06), p(b, r + 0.2, 0.06), p(b, r + 0.2, 0), p(a, r + 0.2, 0), dis, sk); o.dortgen(p(a, r, 0.06), p(b, r, 0.06), p(b, r, 0), p(a, r, 0), dis.map((v) => -v), sk);
        if (ic) o.dortgen(p(a, 0, 0.015), p(a, r, 0.015), p(b, r, 0.015), p(b, 0, 0.015), n, { ...ic, ao: 0.85 });
      }
    },
  };
}

// Çapraz yüz: aynı arayüz, a noktasından b'ye (dışa bakan normal n)
export function yuzeyCapraz(o, a, b, n) {
  const u = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / u, 0, (b[1] - a[1]) / u], f = yuzey(o, 'x', 0, 1);
  const W = f.W = (q, y, d) => [a[0] + t[0] * q + n[0] * d, y, a[1] + t[2] * q + n[2] * d];
  Object.assign(f, { n, t, en: u });
  f.duz = (u0, u1, y0, y1, d, s) => o.dortgen(W(u0, y0, d), W(u1, y0, d), W(u1, y1, d), W(u0, y1, d), n, { ...s, uv: [[u0, y0], [u1, y0], [u1, y1], [u0, y1]].map((p) => p.map((v) => v / OLCEK[s.k])) });
  f.kutu = (u0, u1, y0, y1, d0, d1, s) => {
    f.duz(u0, u1, y0, y1, d1, s); const T = t, E = t.map((v) => -v);
    for (const [q, m] of [[u0, E], [u1, T]]) o.dortgen(W(q, y0, d0), W(q, y0, d1), W(q, y1, d1), W(q, y1, d0), m, s);
    for (const [y, m] of [[y0, [0, -1, 0]], [y1, [0, 1, 0]]]) o.dortgen(W(u0, y, d0), W(u1, y, d0), W(u1, y, d1), W(u0, y, d1), m, s);
  };
  f.cam = (p, d) => o.dortgen(W(p.u0, p.y0, -d), W(p.u1, p.y0, -d), W(p.u1, p.y1, -d), W(p.u0, p.y1, -d), n, { k: K.cam, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 0.85 });
  return f;
}
export function pahliKose(o, [x, z, a, b, y0, y1, ton], no, ek) {
  const p = [x + a, z], q = [x, z + b], u = Math.hypot(a, b), n = [Math.sign(a) * Math.abs(b) / u, 0, Math.sign(b) * Math.abs(a) / u], f = yuzeyCapraz(o, p, q, n), r = rastgele(karma(no, 91)), c = TON[ton], ac = [];
  if (u > 3 && y1 - y0 > 3.9) ac.push({ u0: u / 2 - 0.45, u1: u / 2 + 0.45, y0: y0 + 2.75, y1: Math.min(y0 + 4.05, y1 - 0.45) });
  f.delikli(0, u, y0, y0 + 1.15, [], { k: K.siva, r: karis(carp(c, 0.9), TASK, 0.3), bol: 0.7, kir: y0 }); f.delikli(0, u, y0 + 1.15, y1, ac, { k: K.siva, r: c, bol: 0.9 });
  f.kutu(0, u, y0, y0 + 0.42, 0, 0.05, { k: K.tas, r: TASK }); for (const k of ac) pencere(f, k, r, c, null); if (!ac.length && y1 - y0 > 3) ek.lamba(f, u / 2, y0 + 2.75);
  f.kutu(-0.1, u + 0.1, y1 - 0.3, y1 - 0.12, 0, 0.1, { k: K.duz, r: TAS }); f.kutu(-0.2, u + 0.2, y1 - 0.12, y1, 0, 0.2, { k: K.duz, r: TAS });
  const L = u / 2 / OLCEK[K.kiremit]; o.ucg(f.W(-0.3, y1, 0.32), f.W(u + 0.3, y1, 0.32), [x, y1 + 0.95, z], [0, 1, 0], { k: K.kiremit, ao: 1, uv: [[-L, 0], [L, 0], [0, L * 1.1], [0, L * 1.1]] });
}

function pencere(f, a, r, ton, kep) {
  const g = f.girinti, s = { k: K.siva, r: ton };
  g.call(f, a, 0.2, s);
  const c = f.W; f.cam(a, 0.2);
  const t = { k: K.duz, r: TAS }, e = 0.12;
  f.kutu(a.u0 - e, a.u0, a.y0, a.y1, 0, 0.05, t); f.kutu(a.u1, a.u1 + e, a.y0, a.y1, 0, 0.05, t);
  f.kutu(a.u0 - e - 0.06, a.u1 + e + 0.06, a.y1, a.y1 + 0.17, 0, 0.09, t); f.kutu(a.u0 - 0.2, a.u1 + 0.2, a.y0 - 0.1, a.y0, 0, 0.16, t);
  if (kep) {
    const w = (a.u1 - a.u0) / 2, sk = { k: K.ahsap, r: kep };
    for (const [u, v] of [[a.u0 - e - w, a.u0 - e], [a.u1 + e, a.u1 + e + w]]) {
      f.kutu(u, v, a.y0, a.y1, 0.03, 0.075, sk);
      for (const y of [a.y0 + 0.15, a.y1 - 0.25]) f.kutu(u + 0.02, v - 0.02, y, y + 0.09, 0.075, 0.1, { ...sk, r: carp(kep, 1.15) });
    }
  }
}

function kapi(f, a, r, renkK, cinili) {
  f.girinti(a, 0.16, { k: K.duz, r: TASK });
  const s = { k: K.ahsap, r: renkK, ao: 0.8 }, m = (a.u0 + a.u1) / 2; f.duz(a.u0, a.u1, a.y0, a.y1, -0.16, s);
  for (const [u, v] of [[a.u0, m - 0.02], [m + 0.02, a.u1]]) for (const [y0, y1] of [[0.18, 0.95], [1.1, 2.0]]) f.kutu(u + 0.1, v - 0.1, a.y0 + y0, a.y0 + y1, -0.16, -0.12, { k: K.ahsap, r: carp(renkK, 1.14), ao: 0.9 }, 0.02);
  f.kutu(m + 0.06, m + 0.1, a.y0 + 1.0, a.y0 + 1.12, -0.12, -0.06, { k: K.metal, r: PIRINC, ao: 1 });
  const t = { k: K.duz, r: TAS }; f.kutu(a.u0 - 0.2, a.u0, a.y0, a.y1, 0, 0.05, t); f.kutu(a.u1, a.u1 + 0.2, a.y0, a.y1, 0, 0.05, t); f.kutu(a.u0 - 0.26, a.u1 + 0.26, a.y1, a.y1 + 0.16, 0, 0.09, t);
  if (cinili) f.alinlik(m, a.y1 + 0.16, (a.u1 - a.u0) / 2 - 0.02, { k: K.tas, r: TAS }, { k: cinili === 2 ? K.cini : K.siva, r: cinili === 2 ? KIR : TON[2] });
}

const kapsar = (r, x, z, p = 0) => x > r.x0 - p && x < r.x1 + p && z > r.z0 - p && z < r.z1 + p;
export function dis(x, z) { // dışarıdaki zemin ya da komşu yapı
  let y = -Infinity, tur = 'dis';
  for (const b of V.YAPILAR) if (kapsar(b, x, z) && b.y > y) { y = b.y; tur = 'yapi'; }
  if (tur === 'yapi') return { alt: y, ust: y, tur };
  for (const [x0, x1, z0, z1, h] of V.ZEMINLER) if (x > x0 && x < x1 && z > z0 && z < z1 && h > y) { y = h; tur = 'zemin'; }
  if (tur === 'zemin') return { alt: y, ust: y, tur };
  for (const m of V.MERDIVENLER) if (x > m[0] && x < m[1] && z > m[2] && z < m[3]) return { alt: Math.min(m[5], m[6]) - 0.1, ust: Math.max(m[5], m[6]), tur: 'merdiven' };
  return { alt: -2.5, ust: 0, tur };
}

const LEVHA = [[-21.9, 5], [-38, -13.7], [22.7, 4], [40, -12.6], [29.6, -18]]; // bölge harfi asılı cepheler: buraya pencere açılmaz
export function yapi(o, b, no, dunya, ek) {
  const r = rastgele(karma(no, 11)), ton = TON[b.ton], kep = KEPENK[Math.floor(r() * KEPENK.length)], kapiRenk = karis(KEPENK[Math.floor(r() * KEPENK.length)], KOYU, r() * 0.5);
  for (const [ax, sabit, yon, a0, a1] of [['x', b.z0, -1, b.x0, b.x1], ['x', b.z1, 1, b.x0, b.x1], ['z', b.x0, -1, b.z0, b.z1], ['z', b.x1, 1, b.z0, b.z1]]) {
    const f = yuzey(o, ax, sabit, yon);
    f.cam = (a, d) => o.dortgen(f.W(a.u0, a.y0, -d), f.W(a.u1, a.y0, -d), f.W(a.u1, a.y1, -d), f.W(a.u0, a.y1, -d), f.n, { k: K.cam, r: karma(no, Math.round(a.u0 * 8), Math.round(a.y0 * 8)) % 100 < 38 ? [2.6, 2.6, 2.6] : undefined, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 0.85 });
    let bas = a0, ilk = null; const A = 0.25;
    const bak = (u) => { const p = f.W(u, 0, 0.12); return dis(p[0], p[2]); };
    for (let u = a0 + A / 2; ; u += A) {
      const q = u < a1 ? bak(u) : null;
      if (!ilk) { ilk = q; continue; }
      if (!q || q.alt !== ilk.alt || q.tur !== ilk.tur) { const son = q ? u - A / 2 : a1; if (ilk.alt < b.y - 0.05) parca(f, b, bas, son, ilk, bas === a0, !q); bas = son; ilk = q; if (!q) break; }
    }
  }
  function bosMu(f, u0, u1, y0, y1, d = 0.35) { for (let u = u0; u <= u1 + 1e-6; u += (u1 - u0) / 3) for (let y = y0; y <= y1 + 1e-6; y += (y1 - y0) / 3) { const p = f.W(u, y, d); if (dunya.dolu(p[0], p[2], 0.05, y - 0.02, y + 0.02) && !ustAcik(p, y)) return false; } return true; }
  function ustAcik(p, y) { return dunya.yakin(p[0], p[2], 0.05).every((q) => q.engel || q.y0 > y || q.y1 < y || dunya.ust(q, p[0], p[2], 0.05) < y); }
  function parca(f, b, u0, u1, d, solKose, sagKose) {
    const y0 = d.alt, y1 = b.y, en = u1 - u0, zemin = d.tur === 'zemin' || d.tur === 'merdiven', t0 = d.ust;
    if (d.tur === 'dis') { f.duz(u0, u1, y0, y1, 0, { k: K.siva, r: ton, bol: 4, ao: 0.95 }); return; }
    const ac = [], n = Math.max(1, Math.floor(en / 2.9)), adim = en / n;
    if (en > 1.7) for (let i = 0; i < n; i++) {
      const m = u0 + adim * (i + 0.5);
      if (zemin && d.tur === 'zemin' && (i + no) % 3 === 1 && en > 3 && bosMu(f, m - 0.75, m + 0.75, t0 + 0.6, t0 + 2.9, 0.5)) ac.push({ u0: m - 0.6, u1: m + 0.6, y0: t0, y1: t0 + 2.15, tip: 'kapi' });
      for (let k = 0; k < 3; k++) {
        const y = t0 + (zemin ? 3.65 : 0.9) + k * 2.75; if (y + 1.95 > y1) break;
        if (LEVHA.some(([lx, lz]) => { const p = f.W(m, 0, 0); return Math.hypot(p[0] - lx, p[2] - lz) < 2.35; }) || balkonKapisi(f.W(m, y + 0.7, 0))) continue;
        if (bosMu(f, m - 0.95, m + 0.95, y - 0.1, y + 1.5) && !(k === 0 && r() < 0.12)) ac.push({ u0: m - 0.45, u1: m + 0.45, y0: y, y1: y + 1.4, tip: 'pencere' });
      }
    }
    const s = { k: K.siva, r: ton, bol: 0.95, kir: zemin ? t0 : undefined }, ust = { k: K.siva, r: ton, bol: 1.4, kir: t0 };
    if (zemin) {
      const b1 = Math.min(y1, t0 + 1.15), b2 = Math.min(y1, t0 + 3), alt = { ...s, r: karis(carp(ton, 0.9), TASK, 0.3) };
      f.delikli(u0, u1, y0, b1, ac, alt); f.delikli(u0, u1, b1, b2, ac, s); if (b2 < y1) f.delikli(u0, u1, b2, y1, ac, ust);
      // süpürgelik (kapılarda kesik), kat silmesi
      let u = u0; for (const k of ac.filter((q) => q.tip === 'kapi')) { if (k.u0 - 0.2 > u) f.kutu(u, k.u0 - 0.2, y0, t0 + 0.42, 0, 0.05, { k: K.tas, r: TASK }, 0.02); u = k.u1 + 0.2; }
      if (u < u1) f.kutu(u, u1, y0, t0 + 0.42, 0, 0.05, { k: K.tas, r: TASK }, 0.02);
      if (y1 > t0 + 3.6 && bosMu(f, u0 + 0.1, u1 - 0.1, t0 + 3.02, t0 + 3.1, 0.1)) f.kutu(u0, u1, t0 + 3, t0 + 3.16, 0, 0.08, { k: K.duz, r: TAS });
    } else f.delikli(u0, u1, y0, y1, ac, ust);
    for (const a of ac) if (a.tip === 'kapi') { kapi(f, a, r, kapiRenk, Math.floor(r() * 3)); if (r() < 0.45) ek.tente(f, (a.u0 + a.u1) / 2, t0, r); else ek.lamba(f, a.u1 + 0.55, t0 + 2.75); } else pencere(f, a, r, ton, r() < 0.8 ? kep : null);
    // köşe taşları
    if (zemin) for (const [v, var1, yn] of [[u0, solKose, 1], [u1, sagKose, -1]]) if (var1) {
      const p = f.W(v - yn * 0.15, 0, -0.15); if (dis(p[0], p[2]).alt >= y1 - 0.1) continue;
      for (let y = t0 + 0.42, i = 0; y + 0.36 < y1 - 0.3; y += 0.38, i++) { const w = i % 2 ? 0.34 : 0.52; f.kutu(Math.min(v, v + yn * w), Math.max(v, v + yn * w), y, y + 0.355, 0, 0.035, { k: K.duz, r: carp(TAS, 0.93 + r() * 0.1) }); }
    }
    // saçak altı silmesi
    f.kutu(u0, u1, y1 - 0.34, y1 - 0.16, 0, 0.1, { k: K.duz, r: TAS }); f.kutu(u0, u1, y1 - 0.16, y1, 0, 0.2, { k: K.duz, r: TAS });
    if (zemin && en > 3.4) { if (r() < 0.5) ek.boru(f, r() < 0.5 ? u0 + 0.75 : u1 - 0.75, y0, y1 - 0.2, ac); if (r() < 0.5) ek.sarmasik(f, u0, u1, t0, y1, ac, r); }
  }
  cati(o, b, r, ton);
}

function cati(o, b, r, ton) {
  if (b.cati === 'kirma') {
    const s = 0.42, x0 = b.x0 - s, x1 = b.x1 + s, z0 = b.z0 - s, z1 = b.z1 + s, w = x1 - x0, d = z1 - z0, y = b.y - 0.02, k = Math.min(w, d) / 2, h = y + k * 0.46, L = Math.hypot(k, h - y);
    const kr = karis(renk('#ffffff'), renk('#ffd9c4'), r()), S = { k: K.kiremit, r: carp(kr, 0.92 + r() * 0.14), bol: 1.6, ao: 1 }, q = OLCEK[K.kiremit];
    const yuz = w >= d
      ? [[[x0, y, z0], [x1, y, z0], [x1 - k, h, z0 + k], [x0 + k, h, z0 + k]], [[x1, y, z1], [x0, y, z1], [x0 + k, h, z1 - k], [x1 - k, h, z1 - k]], [[x0, y, z1], [x0, y, z0], [x0 + k, h, z0 + k], [x0 + k, h, z0 + k]], [[x1, y, z0], [x1, y, z1], [x1 - k, h, z1 - k], [x1 - k, h, z1 - k]]]
      : [[[x0, y, z1], [x0, y, z0], [x0 + k, h, z0 + k], [x0 + k, h, z1 - k]], [[x1, y, z0], [x1, y, z1], [x1 - k, h, z1 - k], [x1 - k, h, z0 + k]], [[x0, y, z0], [x1, y, z0], [x1 - k, h, z0 + k], [x1 - k, h, z0 + k]], [[x1, y, z1], [x0, y, z1], [x0 + k, h, z1 - k], [x0 + k, h, z1 - k]]];
    for (const p of yuz) {
      const E = Math.hypot(p[1][0] - p[0][0], p[1][2] - p[0][2]), ux = (p[1][0] - p[0][0]) / E, uz = (p[1][2] - p[0][2]) / E, t = (c) => (c[0] - p[0][0]) * ux + (c[2] - p[0][2]) * uz;
      o.dortgen(p[0], p[1], p[2], p[3], [0, 1, 0], { ...S, uv: p.map((c, i) => [t(c) / q, i < 2 ? 0 : L / q]) });
      o.cubuk([p[1][0], y + 0.05, p[1][2]], [p[2][0], h + 0.05, p[2][2]], 0.11, { k: K.kiremit, r: carp(kr, 0.95), ao: 1 }, 5);
      o.cubuk([p[0][0], y - 0.03, p[0][2]], [p[1][0], y - 0.03, p[1][2]], 0.07, { k: K.metal, r: BAKIR, ao: 1 }, 5); // oluk
    }
    if (Math.abs(w - d) > 0.2) o.cubuk(w > d ? [x0 + k, h + 0.04, z0 + k] : [x0 + k, h + 0.04, z0 + k], w > d ? [x1 - k, h + 0.04, z0 + k] : [x0 + k, h + 0.04, z1 - k], 0.13, { k: K.kiremit, r: carp(kr, 0.95), ao: 1 }, 5);
    o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], { k: K.ahsap, r: AHSAP, ao: 0.6 });
    if (r() < 0.7) { const cx = b.x0 + 1 + r() * (b.x1 - b.x0 - 2), cz = b.z0 + 1 + r() * (b.z1 - b.z0 - 2); o.kutu(cx - 0.35, cx + 0.35, b.y, h + 0.9, cz - 0.3, cz + 0.3, { k: K.siva, r: ton, ao: 1 }, 0.03); o.kutu(cx - 0.42, cx + 0.42, h + 0.9, h + 1.02, cz - 0.37, cz + 0.37, { k: K.duz, r: TASK, ao: 1 }); }
    return;
  }
  const S = { k: K.duz, r: carp(ton, 0.92), ao: 0.95 }; o.dortgen([b.x0, b.y, b.z0], [b.x1, b.y, b.z0], [b.x1, b.y, b.z1], [b.x0, b.y, b.z1], [0, 1, 0], S);
  const t = 0.3, h = b.cati === 'kubbeler' ? 0.25 : 0.6, P = { k: K.siva, r: ton, ao: 0.97 }, Q = { k: K.duz, r: TAS, ao: 1 }, dd = 0.13;
  for (const [x0, x1, z0, z1] of [[b.x0, b.x1, b.z0, b.z0 + t], [b.x0, b.x1, b.z1 - t, b.z1], [b.x0, b.x0 + t, b.z0 + t, b.z1 - t], [b.x1 - t, b.x1, b.z0 + t, b.z1 - t]]) { o.kutu(x0, x1, b.y, b.y + h, z0, z1, P); o.kutu(x0 - dd, x1 + dd, b.y + h, b.y + h + 0.1, z0 - dd, z1 + dd, Q, 0.03, 'xXyYzZ'); }
  if (b.cati === 'kubbeler') {
    const n = Math.round((b.z1 - b.z0) / 5.5), m = (b.z1 - b.z0) / n;
    for (let i = 0; i < n; i++) kubbe(o, (b.x0 + b.x1) / 2, b.z0 + m * (i + 0.5), 2.35, b.y, 0.7, { k: K.metal, r: BAKIR }, 16);
  } else if (r() < 0.8) { const cx = b.x0 + 1.5 + r() * (b.x1 - b.x0 - 3), cz = b.z0 + 1.5 + r() * (b.z1 - b.z0 - 3); o.kutu(cx - 0.8, cx + 0.8, b.y, b.y + 1.7, cz - 0.8, cz + 0.8, { k: K.siva, r: ton, ao: 0.95 }, 0.04); o.donel(cx, cz, [[1.0, b.y + 1.7], [0.9, b.y + 1.95], [0.6, b.y + 2.3], [0, b.y + 2.5]], 8, { k: K.kiremit, ao: 1 }); }
}

export function kubbe(o, x, z, r, y, kasnak, s, dilim = 24) {
  o.donel(x, z, [[r + 0.12, y], [r + 0.12, y + kasnak * 0.8], [r + 0.28, y + kasnak * 0.85], [r + 0.28, y + kasnak]], dilim, { k: K.duz, r: TAS, ao: 0.97 });
  const p = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI / 2; p.push([Math.cos(a) * (r + 0.1), y + kasnak + Math.sin(a) * r * 1.02]); } p[9][0] = 0.001;
  o.donel(x, z, p, dilim, { ...s, ao: 1 });
  const t = y + kasnak + r * 1.02; o.donel(x, z, [[0.16, t - 0.05], [0.07, t + 0.15], [0.17, t + 0.3], [0.05, t + 0.48], [0.1, t + 0.6], [0.001, t + 1.0]], 8, { k: K.metal, r: PIRINC, ao: 1 });
}

// Kemer: gövde, eğri iç yüz, tek tek kemer taşları, kilit taşı, üst harpuşta
export function kemer(o, k) {
  const x = k.eksen === 'x', { orta, r, basik } = V.kemerProfili(k), a0 = x ? k.x0 : k.z0, a1 = x ? k.x1 : k.z1, d0 = x ? k.z0 : k.x0, d1 = x ? k.z1 : k.x1, bas = k.y + k.bas, S = { k: K.tas, r: TASK, bol: 0.8, kir: k.y }, n = 18;
  const v = k.ad ? VURGU[k.ad] : null;
  const P = (u, y, d) => (x ? [u, y, d] : [d, y, u]);
  for (const [d, yon] of [[d0, -1], [d1, 1]]) {
    const f = yuzey(o, x ? 'x' : 'z', d, yon), nn = f.n;
    f.duz(a0, orta - r, k.y, bas, 0, S); f.duz(orta + r, a1, k.y, bas, 0, S); f.duz(a0, orta - r, bas, k.ust, 0, S); f.duz(orta + r, a1, bas, k.ust, 0, S);
    for (let i = 0; i < n; i++) {
      const t0 = Math.PI * i / n, t1 = Math.PI * (i + 1) / n, q = (t, e) => [orta + Math.cos(t) * (r + e), bas + Math.sin(t) * (basik + e)], A = q(t0, 0), B = q(t1, 0);
      o.dortgen(P(A[0], A[1], d), P(B[0], B[1], d), P(B[0], k.ust, d), P(A[0], k.ust, d), nn, { ...S, kir: undefined, bol: 1.2 });
      const C = q(t0, 0.36), E = q(t1, 0.36), s = { k: K.duz, r: carp(TAS, i % 2 ? 1 : 0.86) }, dd = d + yon * 0.05;
      o.dortgen(P(...A, dd), P(...B, dd), P(...E, dd), P(...C, dd), nn, s); const m = (t0 + t1) / 2; o.dortgen(P(...C, dd), P(...E, dd), P(...E, d), P(...C, d), x ? [Math.cos(m), Math.sin(m), 0] : [0, Math.sin(m), Math.cos(m)], s);
    }
    f.kutu(orta - 0.2, orta + 0.2, bas + basik - 0.02, bas + basik + 0.62, 0, 0.14, { k: K.duz, r: v || TAS }, 0.03);
    for (const [u, w] of [[a0, orta - r], [orta + r, a1]]) { f.kutu(u, w, bas - 0.16, bas, 0, 0.08, { k: K.duz, r: TAS }); f.kutu(u, w, k.y, k.y + 0.4, 0, 0.04, { k: K.duz, r: TASK }, 0.015); }
    f.kutu(a0, a1, k.ust - 0.55, k.ust - 0.4, 0, 0.1, { k: K.duz, r: TAS }); f.kutu(a0, a1, k.ust - 0.14, k.ust, 0, 0.18, { k: K.duz, r: TAS });
  }
  for (let i = 0; i < n; i++) { const q = (t) => [orta + Math.cos(t) * r, bas + Math.sin(t) * basik], A = q(Math.PI * i / n), B = q(Math.PI * (i + 1) / n), m = Math.PI * (i + 0.5) / n; o.dortgen(P(A[0], A[1], d0), P(B[0], B[1], d0), P(B[0], B[1], d1), P(A[0], A[1], d1), x ? [-Math.cos(m), -Math.sin(m), 0] : [0, -Math.sin(m), -Math.cos(m)], { k: K.tas, r: TASK, ao: 0.72 }); }
  for (const [u, yn] of [[orta - r, 1], [orta + r, -1]]) o.dortgen(P(u, k.y, d0), P(u, k.y, d1), P(u, bas, d1), P(u, bas, d0), x ? [yn, 0, 0] : [0, 0, yn], S);
  // iki yana eğimli küçük kiremit örtü
  const dm = (d0 + d1) / 2, y = k.ust, h = 0.42;
  for (const [d, yn] of [[d0 - 0.25, -1], [d1 + 0.25, 1]]) { const w = Math.hypot(d - dm, h); o.dortgen(P(a0, y, d), P(a1, y, d), P(a1, y + h, dm), P(a0, y + h, dm), [0, 1, 0], { k: K.kiremit, uv: [[a0 / 2, 0], [a1 / 2, 0], [a1 / 2, w / 2], [a0 / 2, w / 2]], ao: 1 }); }
  o.cubuk(P(a0, y + h, dm), P(a1, y + h, dm), 0.1, { k: K.kiremit, ao: 1 }, 5);
}

// Rampa çarpışmasının üstüne oturan gerçek basamaklar
// g: başka haritanın renkleri {ust, tas, task, yan (katman)}
export function merdiven(o, m, malz, g = {}) {
  const TAS = g.tas || TAS_, TASK = g.task || TASK_, KY = g.yan ?? K.tas;
  const [x0, x1, z0, z1, e, h0, h1] = m, dh = Math.abs(h1 - h0), n = Math.max(2, Math.round(dh / 0.18)), L = e === 'x' ? x1 - x0 : z1 - z0, alt = Math.min(h0, h1), yuk = h1 > h0, s = { k: malz, r: g.ust, bol: 0.9 }, bu = { k: K.duz, r: TAS };
  for (let i = 0; i < n; i++) {
    const a = (yuk ? i : n - 1 - i) / n * L, b = a + L / n, y1 = alt + (i + 0.75) / n * dh, y0 = y1 - dh / n, bas = (e === 'x' ? x0 : z0), p = bas + a, q = bas + b;
    const on = yuk ? p : q, bu0 = yuk ? p : q - 0.09, bu1 = yuk ? p + 0.09 : q, nn = yuk ? -1 : 1;
    if (e === 'x') {
      o.dortgen([p, y1, z0], [q, y1, z0], [q, y1, z1], [p, y1, z1], [0, 1, 0], s); o.dortgen([on, y0 - 0.02, z0], [on, y0 - 0.02, z1], [on, y1, z1], [on, y1, z0], [nn, 0, 0], { ...s, k: K.duz, r: TASK });
      o.kutu(bu0, bu1, y1 - 0.04, y1 + 0.012, z0 + 0.04, z1 - 0.04, bu); for (const [z, nz] of [[z0, -1], [z1, 1]]) o.dortgen([p, alt - 0.05, z], [q, alt - 0.05, z], [q, y1, z], [p, y1, z], [0, 0, nz], { k: KY, r: TASK });
    } else {
      o.dortgen([x0, y1, p], [x1, y1, p], [x1, y1, q], [x0, y1, q], [0, 1, 0], s); o.dortgen([x0, y0 - 0.02, on], [x1, y0 - 0.02, on], [x1, y1, on], [x0, y1, on], [0, 0, nn], { ...s, k: K.duz, r: TASK });
      o.kutu(x0 + 0.04, x1 - 0.04, y1 - 0.04, y1 + 0.012, bu0, bu1, bu); for (const [x, nx] of [[x0, -1], [x1, 1]]) o.dortgen([x, alt - 0.05, p], [x, alt - 0.05, q], [x, y1, q], [x, y1, p], [nx, 0, 0], { k: KY, r: TASK });
    }
  }
}
export { rampaYuk };
