// Prosedürel dokular: hepsi tohumlu ve kendini döşer. Harita tek malzeme kullansın diye katmanlar
// bir DataArrayTexture'da toplanır (katman no köşe verisinde taşınır).
import * as THREE from 'three';
import { rastgele, karma } from '../sim/rastgele.js';

export const KATMAN = { siva: 0, tas: 1, doseme: 2, karo: 3, kiremit: 4, ahsap: 5, metal: 6, cini: 7, yaprak: 8, cam: 9, kumas: 10, cakil: 11, duz: 12, kaya: 13, aytasi: 14, panel: 15, billur: 16, kar: 17, kutuk: 18, kumtasi: 19, yar: 20, sakinDoseme: 21, sakinTas: 22 };
// Bir tekrarın metre karşılığı
export const OLCEK = [4, 2.4, 3.2, 2, 2, 2, 2, 1.2, 1.6, 1, 2, 3, 2, 7, 3.6, 3, 1.5, 5, 2.4, 3.2, 11, 3.2, 2.4];
const N = 512, M = N - 1;
const kis = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), kar = (a, b, t) => a + (b - a) * t;
const yum = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Döşenen değer gürültüsü tablosu
function gurultu(periyot, oktav, tohum) {
  const c = new Float32Array(N * N); let g = 0.5, top = 0;
  for (let o = 0; o < oktav; o++) {
    const p = periyot << o; if (p > N / 2) break;
    const r = rastgele(karma(tohum, o)), k = new Float32Array(p * p).map(() => r()), a = N / p;
    for (let y = 0; y < N; y++) {
      const fy = y / a, iy = fy | 0; let ty = fy - iy; ty = ty * ty * (3 - 2 * ty); const y0 = (iy % p) * p, y1 = ((iy + 1) % p) * p;
      for (let x = 0; x < N; x++) {
        const fx = x / a, ix = fx | 0; let tx = fx - ix; tx = tx * tx * (3 - 2 * tx); const x0 = ix % p, x1 = (ix + 1) % p;
        const u = k[y0 + x0] + (k[y0 + x1] - k[y0 + x0]) * tx, v = k[y1 + x0] + (k[y1 + x1] - k[y1 + x0]) * tx;
        c[y * N + x] += (u + (v - u) * ty) * g;
      }
    }
    top += g; g *= 0.55;
  }
  for (let i = 0; i < c.length; i++) c[i] /= top;
  return c;
}

export function dokuVerisi(ilerleme = () => {}) {
  const S = Object.keys(KATMAN).length, veri = new Uint8Array(N * N * 4 * S);
  const iri = gurultu(3, 6, 1), orta = gurultu(10, 5, 2), ince = gurultu(48, 3, 3), iri2 = gurultu(4, 5, 9);
  const r0 = rastgele(5), gren = new Float32Array(N * N).map(() => r0() - 0.5);
  const oku = (t, x, y) => t[(y & M) * N + (x & M)];
  const katman = (no, f) => {
    let i = no * N * N * 4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { const c = f(x, y, y * N + x); veri[i] = kis(c[0], 0, 255); veri[i + 1] = kis(c[1], 0, 255); veri[i + 2] = kis(c[2], 0, 255); veri[i + 3] = 255; }
  };
  const R = [0, 0, 0], renk = (a, b, c) => { R[0] = a; R[1] = b; R[2] = c; return R; };
  const ton = (r, g, b, k, isi = 0) => renk(r * k + isi, g * k, b * k - isi);

  // sıva: mala izleri, büyük leke, seyrek kılcal çatlak
  katman(KATMAN.siva, (x, y, i) => {
    const l = iri[i], m = oku(orta, x * 2, y), c = Math.abs(iri2[i] - 0.5);
    let k = 0.93 + (l - 0.5) * 0.24 + (m - 0.5) * 0.12 + gren[i] * 0.05 + (ince[i] - 0.5) * 0.08;
    if (c < 0.004 && orta[i] > 0.55) k *= 0.86;
    const dok = yum(0.66, 0.74, oku(iri2, x + 90, y + 40)); // dökülmüş sıva: altından kum rengi
    return ton(kar(250, 226, dok), kar(245, 205, dok), kar(236, 178, dok), k * (1 - dok * 0.08), (l - 0.5) * 10);
  });

  // kesme taş duvar: 4 sıra, değişken blok eni
  {
    const sira = 4, h = N / sira, bl = []; const r = rastgele(21);
    for (let s = 0; s < sira; s++) { const n = 3 + (s & 1), k = []; let x = r() * 60; const e = []; for (let j = 0; j < n; j++) e.push(0.8 + r() * 0.5); const t = e.reduce((a, b) => a + b);
      for (let j = 0; j < n; j++) { const w = e[j] / t * N; k.push([x, w, 0.86 + r() * 0.2, (r() - 0.5) * 16]); x += w; } bl.push(k); }
    katman(KATMAN.tas, (x, y, i) => {
      const bx = x + (orta[i] - 0.5) * 9, by = y + (oku(orta, x + 77, y + 31) - 0.5) * 9, s = (((by / h) | 0) + sira) % sira, yy = ((by % h) + h) % h;
      let q = null, u = 0; for (const b of bl[s]) { u = ((bx - b[0]) % N + N) % N; if (u < b[1]) { q = b; break; } }
      const d = Math.min(u, q[1] - u, yy, h - yy), derz = yum(1, 5, d), kenar = yum(16, 5, d) * derz;
      const k = (q[2] + (iri[i] - 0.5) * 0.22 + (ince[i] - 0.5) * 0.2 + gren[i] * 0.07 + kenar * 0.06) * kar(0.62, 1, derz);
      return ton(222, 206, 180, k, q[3] * 0.5);
    });
  }
  // zemin döşemesi: düzensiz levhalar (döşenen hücre gürültüsü)
  const hucre = (n, tohum, oyn) => {
    const r = rastgele(tohum), p = []; for (let i = 0; i < n * n; i++) p.push([(i % n + 0.5 + (r() - 0.5) * oyn) / n * N, (((i / n) | 0) + 0.5 + (r() - 0.5) * oyn) / n * N, r(), r()]);
    return (x, y) => {
      const a = Math.floor(x / N * n), b = Math.floor(y / N * n); let e1 = 1e9, e2 = 1e9, q = null;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) {
        const c = p[((b + v + n) % n) * n + (a + u + n) % n]; let dx = Math.abs(c[0] - x), dy = Math.abs(c[1] - y); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy;
        const d = Math.max(dx, dy) * 0.62 + Math.hypot(dx, dy) * 0.38; if (d < e1) { e2 = e1; e1 = d; q = c; } else if (d < e2) e2 = d;
      }
      return [e2 - e1, q];
    };
  };
  {
    const h = hucre(6, 33, 0.55);
    katman(KATMAN.doseme, (x, y, i) => {
      const [d, q] = h((x + (orta[i] - 0.5) * 14 + N) % N, (y + (oku(orta, x + 50, y + 90) - 0.5) * 14 + N) % N), derz = yum(1.5, 7, d), kenar = yum(20, 8, d) * derz;
      const k = (0.86 + q[2] * 0.17 + (iri[i] - 0.5) * 0.24 + (ince[i] - 0.5) * 0.15 + gren[i] * 0.06 + kenar * 0.05) * kar(0.66, 1, derz);
      const yosun = (1 - derz) * yum(0.45, 0.65, iri2[i]);
      return renk(210 * k + q[3] * 10 - yosun * 26, 194 * k + yosun * 2, 168 * k - q[3] * 8 - yosun * 26);
    });
  }
  // karo: pişmiş toprak kareler, köşelerinde küçük açık taş
  {
    const n = 5, a = N / n;
    katman(KATMAN.karo, (x, y, i) => {
      const cx = (x / a) | 0, cy = (y / a) | 0, u = x - cx * a, v = y - cy * a, t = karma(cx, cy, 4) / 4294967296, t2 = karma(cx, cy, 9) / 4294967296;
      const ku = Math.min(u, a - u), kv = Math.min(v, a - v), kose = ku + kv, tas = kose < 21, d = tas ? 21 - kose : Math.min(ku, kv, (kose - 21) * 0.7), derz = yum(0.5, 3, d);
      const k = (0.88 + t * 0.16 + (iri[i] - 0.5) * 0.3 + (ince[i] - 0.5) * 0.14 + gren[i] * 0.05) * kar(0.68, 1, derz);
      return tas ? renk(226 * k, 212 * k, 186 * k) : renk((212 + t2 * 12) * k, (158 + t2 * 16) * k, (122 + t2 * 16) * k);
    });
  }
  // alaturka kiremit: oluk kabartısı ve bindirme gölgesi
  {
    const s = 8, r = 5, a = N / s, b = N / r;
    katman(KATMAN.kiremit, (x, y, i) => {
      const cx = (x / a) | 0, u = (x % a) / a, ky = y + (cx & 1) * 6 + (orta[i] - 0.5) * 5, cy = (Math.floor(ky / b) + r) % r, v = (((ky % b) + b) % b) / b, t = karma(cx, cy, 2) / 4294967296, t2 = karma(cx, cy, 3) / 4294967296;
      const kab = Math.sin(u * Math.PI), k = (0.56 + 0.5 * Math.pow(kab, 0.7)) * (0.78 + 0.28 * yum(0, 0.22, v)) * (0.86 + t * 0.26) + (iri[i] - 0.5) * 0.22 + gren[i] * 0.06;
      const y2 = yum(0.6, 0.72, iri2[i]) * 0.35;
      return renk(kar(214, 170, y2) * k, kar(112 + t2 * 26, 150, y2) * k, kar(78 + t2 * 16, 110, y2) * k);
    });
  }
  // ahşap: dikey tahtalar
  {
    const s = 7, a = N / s;
    katman(KATMAN.ahsap, (x, y, i) => {
      const c = (x / a) | 0, u = x % a, t = karma(c, 1, 6) / 4294967296, d = Math.min(u, a - u), lif = oku(orta, x * 5 + c * 131, (y >> 2) + c * 57), lif2 = oku(ince, x * 3 + c * 71, y >> 3);
      let k = 0.8 + t * 0.22 + (lif - 0.5) * 0.42 + (lif2 - 0.5) * 0.28 + (iri[i] - 0.5) * 0.12; k *= kar(0.45, 1, yum(0.3, 3.5, d));
      const civi = Math.hypot(u - a / 2, (y % 256) - 20); if (civi < 3.2) k *= 0.5;
      return ton(214, 180, 138, k, (t - 0.5) * 12);
    });
  }
  // metal: yağmur izli, lekeli; renk köşeden gelir
  katman(KATMAN.metal, (x, y, i) => { const ak = oku(orta, x * 3, y >> 3), k = 0.84 + (ak - 0.5) * 0.3 + (iri[i] - 0.5) * 0.34 + gren[i] * 0.05 - (x % 128 < 2 ? 0.16 : 0) + (x % 128 === 3 ? 0.08 : 0); return ton(238, 240, 236, k, (iri2[i] - 0.5) * 30); });
  // çini: sekiz kollu yıldız ve bağlantı bezemesi
  {
    const n = 4, a = N / n;
    katman(KATMAN.cini, (x, y, i) => {
      const u = (x % a) / a - 0.5, v = (y % a) / a - 0.5, au = Math.abs(u), av = Math.abs(v), kare = Math.max(au, av), elmas = (au + av) * 0.7071, yildiz = Math.min(kare, elmas);
      const ku = 0.5 - au, kv = 0.5 - av, kk = Math.min(Math.max(ku, kv), (ku + kv) * 0.7071), d = Math.min(ku, kv) * a;
      let c = [236, 240, 234]; if (yildiz < 0.33) c = [28, 92, 150]; if (yildiz < 0.29) c = [66, 186, 190]; if (yildiz < 0.17) c = [240, 242, 232]; if (yildiz < 0.13) c = [30, 78, 140]; if (yildiz < 0.055) c = [226, 150, 72];
      if (kk < 0.17) c = [38, 140, 160]; if (kk < 0.11) c = [240, 242, 232];
      const k = (0.92 + (iri[i] - 0.5) * 0.16 + (karma((x / a) | 0, (y / a) | 0, 8) / 4294967296 - 0.5) * 0.1 + gren[i] * 0.03) * kar(0.6, 1, yum(0.5, 3, d));
      return renk(c[0] * k, c[1] * k, c[2] * k);
    });
  }
  { const h = hucre(18, 61, 0.9); katman(KATMAN.yaprak, (x, y, i) => { const [d, q] = h(x, y), k = 0.62 + q[2] * 0.4 + yum(0, 12, d) * 0.12 + gren[i] * 0.1; return renk((132 + q[3] * 34) * k, (164 + q[3] * 14) * k, 84 * k); }); }
  // pencere: doğrama + cam (uv 0..1)
  katman(KATMAN.cam, (x, y, i) => {
    const u = x / N, v = y / N, cu = Math.min(Math.abs(u - 0.5), u, 1 - u), cv = Math.min(v, 1 - v, Math.abs(v - 0.36), Math.abs(v - 0.68));
    if (cu < 0.035 || cv < 0.026) { const k = 0.9 + (iri[i] - 0.5) * 0.2 - (cu < 0.006 || cv < 0.005 ? 0.12 : 0); return renk(232 * k, 224 * k, 206 * k); }
    const yans = yum(0.3, 0.75, (u + v) * 0.5 + (iri[i] - 0.5) * 0.3), g = cu < 0.05 || cv < 0.04 ? 0.7 : 1; return renk(kar(62, 158, yans) * g, kar(82, 178, yans) * g, kar(98, 190, yans) * g);
  });
  katman(KATMAN.kumas, (x, y, i) => { const s = Math.floor(x / 64) & 1, k = 0.92 + (oku(orta, x, y >> 2) - 0.5) * 0.22 + gren[i] * 0.05 + ((x + y) & 1 ? 0.012 : -0.012); return s ? renk(250 * k, 244 * k, 228 * k) : renk(196 * k, 196 * k, 196 * k); });
  { const h = hucre(26, 71, 0.95); katman(KATMAN.cakil, (x, y, i) => { const [d, q] = h((x + ince[i] * 6) % N, (y + orta[i] * 6) % N), k = (0.8 + q[2] * 0.26 + (iri[i] - 0.5) * 0.24 + gren[i] * 0.05) * kar(0.78, 1, yum(0, 6, d)); return renk(222 * k + q[3] * 6, 208 * k, 178 * k - q[3] * 8); }); }
  katman(KATMAN.duz, (x, y, i) => { const k = 0.95 + (iri[i] - 0.5) * 0.16 + (ince[i] - 0.5) * 0.08 + gren[i] * 0.04; return renk(248 * k, 246 * k, 240 * k); });
  katman(KATMAN.kaya, (x, y, i) => { const k = 0.5 + iri[i] * 0.5 + (oku(orta, x, y * 3) - 0.5) * 0.4 + gren[i] * 0.05; return renk(206 * k, 190 * k, 158 * k); });
  // --- Kırıkay katmanları. aytasi: altıgen levhalar; panel: perçinli metal kaplama; billur: kristal damarı (kendinden ışır)
  {
    const n = 4, a = N / n, b = N / (n + 1); // altıgen: tek satırlar yarım kayık; iki eksende de döşenir
    katman(KATMAN.aytasi, (x, y, i) => {
      let e1 = 1e9, e2 = 1e9, cx = 0, cy = 0; const s0 = Math.floor(y / (b / 1.0));
      for (let s = s0 - 1; s <= s0 + 1; s++) { const kay = (((s % 5) + 5) % 5 & 1) * 0.5, c0 = Math.round(x / a - 0.5 - kay); for (let c = c0 - 1; c <= c0 + 1; c++) { const dx = (c + 0.5 + kay) * a - x, dy = (s + 0.5) * b - y, d = Math.hypot(dx, dy); if (d < e1) { e2 = e1; e1 = d; cx = ((c % n) + n) % n; cy = ((s % 5) + 5) % 5; } else if (d < e2) e2 = d; } }
      const d = e2 - e1, derz = yum(1.5, 5, d), kenar = yum(16, 6, d) * derz, t = karma(cx, cy, 41) / 4294967296, dm = Math.abs(iri2[i] - 0.5), pul = ince[i] > 0.72 ? 0.07 : 0;
      const k = (0.86 + t * 0.12 + (iri[i] - 0.5) * 0.18 + (orta[i] - 0.5) * 0.1 + gren[i] * 0.06 + kenar * 0.07 + pul - (dm < 0.006 ? 0.09 : 0)) * kar(0.5, 1, derz);
      return renk(226 * k, 224 * k, 244 * k);
    });
  }
  katman(KATMAN.panel, (x, y, i) => {
    const sat = (y / 128) | 0, kx = (x + (sat & 1) * 85) % N, su = (kx / 170.67) | 0, u = kx - su * 170.67, v = y % 128, d = Math.min(u, 170.67 - u, v, 128 - v), derz = yum(0.8, 2.6, d), t = karma(su, sat, 55) / 4294967296;
    const pu = Math.min(u, 170.67 - u) - 11, pv = Math.min(v, 128 - v) - 11, per = Math.hypot(pu, pv); let k = (0.86 + t * 0.12 + (oku(orta, x * 2, y >> 2) - 0.5) * 0.14 + (iri[i] - 0.5) * 0.2 + gren[i] * 0.05) * kar(0.55, 1, derz) + yum(6, 3, d) * derz * 0.05;
    if (per < 3.4) k *= per < 2 ? 1.12 : 0.72; return renk(236 * k, 236 * k, 246 * k);
  });
  { const h = hucre(7, 83, 0.95); katman(KATMAN.billur, (x, y, i) => { const [d, q] = h(x, y), k = 0.66 + q[2] * 0.26 + yum(9, 0, d) * 0.3 + (iri[i] - 0.5) * 0.3 + gren[i] * 0.04; return renk(236 * k, 240 * k, 250 * k); }); }
  // --- Ayazhan: kar (rüzgâr dalgası, basılmış pullar), kutuk (yatay kütük duvar). Alyar: kumtasi (iri kesme taş), yar (katmanlı kaya)
  katman(KATMAN.kar, (x, y, i) => {
    const dal = Math.sin((y / N * 9 + (iri[i] - 0.5) * 2.4) * Math.PI * 2) * 0.5 + 0.5, ez = yum(0.60, 0.70, oku(orta, x * 2 + 60, y * 2)), k = 0.93 + (iri[i] - 0.5) * 0.12 + (dal - 0.5) * 0.035 + (ince[i] - 0.5) * 0.09 + gren[i] * 0.035 - ez * 0.07 + (gren[i] > 0.492 ? 0.08 : 0);
    return renk(240 * k - (1 - k) * 60, 245 * k - (1 - k) * 20, 253 * k);
  });
  {
    const s = 8, h = N / s;
    katman(KATMAN.kutuk, (x, y, i) => {
      const c = (y / h) | 0, v = (y % h) / h, t = karma(c, 3, 77) / 4294967296, yuv = Math.sin(v * Math.PI), lif = oku(orta, (x >> 2) + c * 91, y * 4 + c * 57), lif2 = oku(ince, (x >> 2) + c * 31, y * 2);
      let k = (0.42 + 0.62 * Math.pow(yuv, 0.55)) * (0.82 + t * 0.22) + (lif - 0.5) * 0.34 + (lif2 - 0.5) * 0.2 + (v > 0.5 ? 0.05 : -0.05); const bx = ((x + c * 173) % N) / N, bd = Math.hypot((bx - 0.5) * 9, (v - 0.5) * 1.6); if (bd < 0.34) k *= 0.62 + bd; if (v < 0.09 || v > 0.93) k = 0.66 + (ince[i] - 0.5) * 0.3; // araları kireç harç
      return v < 0.09 || v > 0.93 ? renk(214 * k, 204 * k, 188 * k) : renk(206 * k, (164 + t * 12) * k, (120 + t * 10) * k);
    });
  }
  {
    const sira = 5, h = N / sira;
    katman(KATMAN.kumtasi, (x, y, i) => {
      const by = y + (orta[i] - 0.5) * 6, s = (((by / h) | 0) + sira) % sira, yy = ((by % h) + h) % h, w = N / 3, bx = (x + (oku(orta, x + 77, y + 31) - 0.5) * 6 + (s & 1) * w * 0.5 + N) % N, c = Math.min(2, (bx / w) | 0), u = bx - c * w, t = karma(c, s, 63) / 4294967296, t2 = karma(c, s, 64) / 4294967296;
      const d = Math.min(u, w - u, yy, h - yy), derz = yum(0.8, 4, d), kenar = yum(14, 4, d) * derz, kat = Math.sin((yy / h * (3 + t2 * 3) + (iri[i] - 0.5) * 3 + t * 6) * 6.283) * 0.5 + 0.5, oyuk = ince[i] < 0.24 ? 0.05 : 0;
      const k = (0.86 + t * 0.15 + (kat - 0.5) * 0.025 + (iri[i] - 0.5) * 0.12 + (ince[i] - 0.5) * 0.12 + gren[i] * 0.07 + kenar * 0.06 - oyuk) * kar(0.78, 1, derz);
      return renk(243 * k, (214 + (kat - 0.5) * 5 + t2 * 5) * k, (190 + (kat - 0.5) * 7 - t2 * 10) * k);
    });
  }
  katman(KATMAN.yar, (x, y, i) => { // yatay tortu katları: her kat kendi tonunda, aralarında gölgeli çatlak
    const yy = (y + (iri[i] - 0.5) * 46 + (orta[i] - 0.5) * 14 + N) % N, q = yy / N * 13, c = q | 0, v = q - c, t = karma(c, 5, 91) / 4294967296, t2 = karma(c, 6, 92) / 4294967296, dik = yum(0.60, 0.72, oku(orta, x * 3 + c * 40, y >> 2)), catlak = v < 0.07 + t2 * 0.05 ? 0.62 : 1;
    const k = (0.72 + t * 0.32 + (ince[i] - 0.5) * 0.2 + (oku(orta, x, y * 3) - 0.5) * 0.26 + gren[i] * 0.05 + yum(0.5, 1, v) * 0.08 - dik * 0.16) * catlak;
    return renk(246 * k, kar(178, 214, t2) * k, kar(142, 186, t2) * k);
  });
  // Sakin döşeme ve taş: aynı desen, ortalamasına çekilmiş karşıtlık (Ayazhan, Alyar: göz hizası ve yer siluet okutsun)
  for (const [k, h, guc] of [[KATMAN.doseme, KATMAN.sakinDoseme, 0.46], [KATMAN.tas, KATMAN.sakinTas, 0.55]]) {
    const a = k * N * N * 4, b = h * N * N * 4, n = N * N * 4, o = [0, 0, 0]; for (let i = 0; i < n; i += 4) for (let c = 0; c < 3; c++) o[c] += veri[a + i + c]; for (let c = 0; c < 3; c++) o[c] = o[c] / (N * N) * 1.04;
    for (let i = 0; i < n; i += 4) { for (let c = 0; c < 3; c++) veri[b + i + c] = Math.min(255, o[c] + (veri[a + i + c] - o[c]) * guc); veri[b + i + 3] = veri[a + i + 3]; }
  }
  // Göz hizası ve zemin sakinliği: derz, çatlak ve damar aynı yerde kalır, karşıtlık ortalamaya çekilir; düşman silueti kolay seçilir
  for (const [k, guc] of [[KATMAN.doseme, 0.58], [KATMAN.tas, 0.62], [KATMAN.karo, 0.66], [KATMAN.cakil, 0.66], [KATMAN.aytasi, 0.48], [KATMAN.panel, 0.52], [KATMAN.billur, 0.45], [KATMAN.kumtasi, 0.74]]) {
    const a = k * N * N * 4, n = a + N * N * 4, o = [0, 0, 0]; for (let i = a; i < n; i += 4) for (let c = 0; c < 3; c++) o[c] += veri[i + c]; for (let c = 0; c < 3; c++) o[c] /= N * N;
    for (let i = a; i < n; i += 4) for (let c = 0; c < 3; c++) veri[i + c] = Math.min(255, o[c] + (veri[i + c] - o[c]) * guc);
  }
  ilerleme();
  return { veri, boyut: N, sayi: S };
}

export function katmanDokusu() {
  const { veri, boyut, sayi } = dokuVerisi();
  const t = new THREE.DataArrayTexture(veri, boyut, boyut, sayi);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

export const HAVA_Z = { value: 0 }; // rüzgâr/ıslaklık zamanı
export const NAMLU_ISIK = { value: new THREE.Vector4() }, NAMLU_RENK = { value: new THREE.Color('#ffc27a') }; // namlu parlaması: yer (xyz) + güç (w); w = 0 iken bedelsiz
// Harita malzemesi: Lambert + doku dizisi. Büyük ölçekli ikinci örnekleme tekrarı kırar.
export const ISLAK = { value: 1 }; // zemin ıslaklığı: 0 kuru, 1 yağmur altında
export function haritaMalzemesi(doku, ek = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...ek });
  m.onBeforeCompile = (s) => {
    s.uniforms.uDoku = { value: doku }; s.uniforms.uZ = HAVA_Z; s.uniforms.uIs = ISLAK; s.uniforms.uNi = NAMLU_ISIK; s.uniforms.uNr = NAMLU_RENK;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dk; varying vec3 vDk, vWp; varying float vNy; uniform float uZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDk = dk; if (fract(dk.z + .01) > .2) transformed += vec3(sin(uZ * 2.1 + position.x * 1.7 + position.z), sin(uZ * 3.3 + position.x * 2.3 + position.z * 2.) * .7, cos(uZ * 2.6 + position.z * 1.9)) * .035; vWp = position; vNy = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `float yanar = smoothstep(1.9, 2.1, vColor.r); diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb, vec3(1.)) * vec3(.62, .52, .40), yanar);
        if (kt == 9.0) totalEmissiveRadiance += yanar * smoothstep(0.0, 0.05, t1.b - t1.r) * vec3(1.15, 0.50, 0.12) * (0.45 + t1.g * 1.6); else totalEmissiveRadiance += yanar * vec3(1.25, 0.70, 0.24) * (0.70 + 0.55 * t1.g);
        if (kt == 12.0) { float dg = max(max(vColor.r, vColor.g), vColor.b), dk2 = min(min(vColor.r, vColor.g), vColor.b); totalEmissiveRadiance += (1. - yanar) * diffuseColor.rgb * smoothstep(0.55, 0.9, (dg - dk2) / max(dg, .01)) * 0.55; }
        if (kt == 16.0) totalEmissiveRadiance += diffuseColor.rgb * (0.62 + 0.10 * sin(uZ * 1.3 + vWp.x * .6 + vWp.z * .4));
        if (uNi.w > 0.) { float nq = max(0., 1. - distance(vWp, uNi.xyz) / 6.); totalEmissiveRadiance += diffuseColor.rgb * uNr * uNi.w * nq * nq; }`)
      .replace('#include <opaque_fragment>', `if (isl > 0.) { vec3 bk = normalize(vWp - cameraPosition), rf = reflect(bk, normalize(vec3((t1.r - .5) * .05 * (1. - birik), 1., (t1.g - .5) * .05 * (1. - birik)))); float fr = 0.03 + 0.97 * pow(1. - max(-bk.y, 0.), 5.); vec3 gk = mix(vec3(.185, .225, .26), vec3(.06, .08, .11), smoothstep(.0, .5, rf.y)); float ap = smoothstep(.3, .85, vColor.g); float halka = birik * (sin(length(fract(vWp.xz * 1.7) - .5) * 60. - uZ * 9.) * .012); outgoingLight = mix(outgoingLight, gk + halka + max(0., vColor.r - 1.) * vec3(.34, .20, .08), clamp(fr * mix(.30, .95, birik) + birik * .12, 0., mix(.18, .62, birik)) * ap * mix(smoothstep(.12, .45, t1.g), 1., birik)); }
        #include <opaque_fragment>`).replace('#include <common>', '#include <common>\nuniform sampler2DArray uDoku; varying vec3 vDk, vWp; varying float vNy; uniform float uZ; uniform vec4 uNi; uniform vec3 uNr; uniform float uIs;')
      .replace('#include <map_fragment>', `float kt = floor(vDk.z + 0.5);
        vec3 t1 = texture(uDoku, vec3(vDk.xy, kt)).rgb;
        float buyuk = texture(uDoku, vec3(vDk.yx * 0.137 + 0.31, 12.0)).g;
        diffuseColor.rgb *= t1 * mix(0.78, 1.12, smoothstep(0.72, 1.0, buyuk));
        if (vNy > 0.8) { float a = texture(uDoku, vec3(vWp.xz * 0.043 + 0.17, 13.0)).g, b = texture(uDoku, vec3(vWp.zx * 0.13, 13.0)).g; float leke = smoothstep(0.5, 0.36, a) * 0.6 + smoothstep(0.46, 0.34, b) * 0.4; diffuseColor.rgb *= mix(vec3(1.06), kt == 17. ? vec3(0.78, 0.86, 0.97) : vec3(0.66, 0.64, 0.66), leke); }
        else if (kt == 0.0) { float a = texture(uDoku, vec3((vWp.x + vWp.z) * 0.33, vWp.y * 0.035, 13.0)).g; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.76, 0.70, 0.66), smoothstep(0.47, 0.36, a) * 0.75); }
        float isl = 0., birik = 0.; if (uIs > .01 && vNy > 0.8 && (kt == 2. || kt == 3. || kt == 11. || kt == 1.)) { isl = 1.; float p = texture(uDoku, vec3(vWp.xz * 0.029 + 0.4, 13.0)).g + (texture(uDoku, vec3(vWp.zx * 0.11, 13.0)).g - 0.45) * 0.35; birik = smoothstep(0.415, 0.375, p) * smoothstep(0.35, 0.75, vColor.g); birik *= uIs; diffuseColor.rgb *= mix(vec3(1.), mix(vec3(0.74, 0.77, 0.82), vec3(0.42, 0.46, 0.52), birik), uIs); }`);
  };
  return m;
}
