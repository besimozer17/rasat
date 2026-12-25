import {yorungeOr, TABELA as UZAY_TABELA} from './yorunge-gorsel.js';
// Haritanın görünen katmanı. Çarpışma sim/harita-veri.js'ten gelir; burada yalnız görüntü üretilir.
import * as THREE from 'three';
import { KATMAN as K, OLCEK, katmanDokusu, haritaMalzemesi } from './dokular.js';
import { Orgu, renk, carp, karis } from './orgu.js';
import { yapi, pahliKose, kemer, merdiven, kubbe, yuzey, TON, TAS, TASK, DEMIR, BAKIR, PIRINC, AHSAP, KOYU, VURGU } from './yapi.js';
import { Tabelalar } from './tabela.js';
import { balkonlar } from './balkon.js';
import * as V from '../sim/harita-ham.js';
import { rastgele } from '../sim/rastgele.js';
import { Dunya } from '../sim/carpisma.js';
import { BUYUTME } from '../sim/haritalar/buyut.js';
import { kirikayOr, TABELA } from './kirikay-gorsel.js';
import { ayazhanOr, TABELA as AYAZ_TABELA } from './ayazhan-gorsel.js';
import { dokumaOr, alyarOr, TABELA as ALYAR_TABELA } from './alyar-gorsel.js';

// Kendi üreticisi olan haritalar: or(orgu, rastgele, tabelalar, dunya, olc) -> { isiklar }. İskele bu dosyada örülür.
const OZEL = { yorunge:{or:yorungeOr,tabela:UZAY_TABELA,yazi:'İstasyon kuruluyor'}, dokuma: {or:dokumaOr,tabela:{...ALYAR_TABELA,C:'#9258ce'},yazi:'Çarşı kuruluyor'}, kirikay: { or: kirikayOr, tabela: TABELA, yazi: 'Adalar diziliyor' }, ayazhan: { or: ayazhanOr, tabela: AYAZ_TABELA, yazi: 'Han kuruluyor' }, alyar: { or: alyarOr, tabela: ALYAR_TABELA, yazi: 'Kanyon oyuluyor' } };

const YESIL = renk('#cfe0a8'), KOYUYESIL = renk('#9dbb84'), BEYAZ = renk('#ffffff'), MOR = renk('#d86a9c'), TOPRAK = renk('#8a6a4c');

let ortakDoku = null, ortakMalz = null; // iki harita aynı doku dizisini ve malzemeyi paylaşır: harita değişince yeniden boyanmaz
// Etkin haritanın (V.KIMLIK) görüntüsü. Değiştirirken eskisini haritaYokEt ile bırak.
export async function haritaGorseli(ilerleme = () => {}) {
  const dunya = new Dunya(V.carpismaParcalari()); // çizim ölçüsünde
  const ozel = OZEL[V.KIMLIK], o = new Orgu(), t = new Tabelalar(ozel?.tabela), r = rastgele(2024);
  ilerleme(0.05, 'Dokular boyanıyor'); await new Promise((f) => setTimeout(f));
  const doku = ortakDoku ||= katmanDokusu(), malz = ortakMalz ||= haritaMalzemesi(doku);
  ilerleme(0.25, ozel?.yazi || 'Kasaba örülüyor'); await new Promise((f) => setTimeout(f));
  const say = {}, olc = (ad, f) => { const u = o.ucgen; f(); say[ad] = o.ucgen - u; };
  let ek; if (ozel) ek = ozel.or(o, r, t, dunya, olc); else {
  ek = suslemeler(o, r, dunya);
  olc('zemin', () => zeminler(o, r));
  olc('yapi', () => { const cephe = new Dunya(V.carpismaParcalari().filter((p) => !p.balkon)); V.YAPILAR.forEach((b, i) => yapi(o, b, i, cephe, ek)); }); olc('balkon', () => limanBalkonlari(o)); // cephe balkonsuz ölçülür: kat silmesi ve kapılar yerinde kalır
  olc('kose', () => V.KOSELER.forEach((k, i) => pahliKose(o, k, i, ek))); olc('kemer', () => V.KEMERLER.forEach((k) => kemer(o, k)));
  olc('kule', () => kule(o)); olc('siper', () => siperler(o, r, ek, t)); olc('revak', () => { revaklar(o, ek); ortuler(o); cardak(o, ek, r); korkuluklar(o, r); });
  olc('asili', () => asilanlar(o, ek, t, r)); isaretler(t, o);
  olc('dis', () => disCevre(o, r));
  }
  ilerleme(0.4, 'Işık pişiriliyor');
  await o.aoPisir(dunya, (f) => ilerleme(0.4 + f * 0.5, 'Işık pişiriliyor'), ek.isiklar);
  const G = o.ciz(malz); G.add(t.ciz()); G.userData = { ucgen: o.ucgen, say, doku, malz, isiklar: ek.isiklar.map(([x, y, z, ...q]) => [x * BUYUTME, y, z * BUYUTME, ...q]) };
  G.traverse((m) => { if (m.geometry) genislet(m.geometry); });
  return G;
}

// Çizim ölçüsünden oyun ölçüsüne: yatayda büyür, normaller ters katsayıyla düzelir
function genislet(g) {
  const p = g.attributes.position, n = g.attributes.normal, k = BUYUTME;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  if (n) for (let i = 0; i < n.count; i++) { const x = n.getX(i) / k, y = n.getY(i), z = n.getZ(i) / k, u = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / u, y / u, z / u); }
  p.needsUpdate = true; if (n) n.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
}
export function haritaYokEt(G) { G.parent?.remove(G); for (const m of G.children) { m.geometry.dispose(); if (m.material !== ortakMalz) { m.material.map?.dispose(); m.material.dispose(); } } }

// ---- zemin
const ZK = { tas: K.doseme, karo: K.karo, cakil: K.cakil, ahsap: K.doseme };
const ZR = { tas: renk('#f2e6d2'), karo: renk('#f6e8d8'), cakil: renk('#f4ead6'), ahsap: renk('#dccfb8') };
function zeminler(o, r) {
  for (const [x0, x1, z0, z1, y, m] of V.ZEMINLER) {
    const s = { k: ZK[m], r: ZR[m], bol: 0.7 }; o.dortgen([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0], s);
    const teras = y > 3.2, d = teras ? 1.7 : 0.3, e = { k: K.tas, r: TASK, bol: teras ? 0.8 : undefined };
    for (const [a, b, n] of [[[x0, z0], [x1, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z0], [x1, z1], [1, 0, 0]]]) o.dortgen([a[0], y - d, a[1]], [b[0], y - d, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], n, e);
  }
  // kenar bordürü: her meydanın çevresinde koyu taş şerit; geniş avlularda iç çerçeve
  const serit = (x0, x1, z0, z1, w, y, q) => { for (const [a, b, c, d] of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0 + w, z1 - w], [x1 - w, x1, z0 + w, z1 - w]]) o.dortgen([a, y, c], [b, y, c], [b, y, d], [a, y, d], [0, 1, 0], q); };
  for (const [x0, x1, z0, z1, y, m] of V.ZEMINLER) { const en = Math.min(x1 - x0, z1 - z0); if (en < 4) continue; serit(x0, x1, z0, z1, 0.55, y + 0.006, { k: K.tas, r: carp(TASK, m === 'karo' ? 0.72 : 0.78), bol: 0.7 }); if (en > 9) serit(x0 + 2.1, x1 - 2.1, z0 + 2.1, z1 - 2.1, 0.32, y + 0.006, { k: K.duz, r: carp(TASK, 0.82), bol: 0.7 }); }
  // orta meydan: pusula gülü döşemesi
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2, R1 = i % 2 ? 3.1 : 3.1; o.ucg([0, 2.009, 1], [Math.cos(a) * R1, 2.009, 1 + Math.sin(a) * R1], [Math.cos(b) * R1, 2.009, 1 + Math.sin(b) * R1], [0, 1, 0], { k: K.karo, r: i % 2 ? renk('#f2d9b8') : renk('#a8c6c4'), ao: 0.96 }); }
  // savunan avlusu: karo göbek
  o.dortgen([-5, 3.008, -32], [5, 3.008, -32], [5, 3.008, -25], [-5, 3.008, -25], [0, 1, 0], { k: K.karo, r: renk('#e9d8c6'), bol: 0.8 }); serit(-5, 5, -32, -25, 0.3, 3.012, { k: K.duz, r: TAS, bol: 0.9 });
  for (const m of V.MERDIVENLER) merdiven(o, m, K.doseme);
  // teras kenar taşları ve cephe şeritleri
  const kt = { k: K.duz, r: TAS };
  o.kutu(-34.36, -33.94, 3.36, 3.62, -7.5, -1, kt, 0.03); o.kutu(34.94, 35.36, 3.36, 3.62, -15.5, -9, kt, 0.03); o.kutu(35, 36.5, 3.36, 3.62, -9.36, -8.94, kt, 0.03);
  o.kutu(34.94, 35.03, 2.35, 2.75, -15.4, -9, { k: K.cini }); o.kutu(-34.03, -33.94, 2.35, 2.75, -7.4, -1, { k: K.cini, r: renk('#ffd9b0') });
  // kurma alanı: gömme bordür
  for (const [b, vr] of [['A', VURGU.A], ['B', VURGU.B]]) {
    const [x0, x1, z0, z1] = V.BOLGELER[b].kurma, y = 2.012, w = 0.16, s = { k: K.duz, r: vr }, c = { k: K.duz, r: TAS }, Y = [0, 1, 0];
    for (const [g, q, yy] of [[0, s, y], [w + 0.06, c, y]]) { const a0 = x0 + g, a1 = x1 - g, b0 = z0 + g, b1 = z1 - g, ww = g ? 0.07 : w; for (const [p0, p1, q0, q1] of [[a0, a1, b0, b0 + ww], [a0, a1, b1 - ww, b1], [a0, a0 + ww, b0 + ww, b1 - ww], [a1 - ww, a1, b0 + ww, b1 - ww]]) o.dortgen([p0, yy, q0], [p1, yy, q0], [p1, yy, q1], [p0, yy, q1], Y, { ...q, bol: 0.8 }); }
  }
  // su oluğu: sokak ortası ve doğma alanı çizgileri
  o.dortgen([-2.65, 0.012, 22], [-2.35, 0.012, 22], [-2.35, 0.012, 37.8], [-2.65, 0.012, 37.8], [0, 1, 0], { k: K.duz, r: carp(TASK, 0.8), bol: 1 });
}

// ---- süsleme parçaları (hepsi ya 2,7 m üstünde ya da duvara yapışık)
function suslemeler(o, r) {
  const TENTE = ['#e98a4c', '#3aa6a0', '#d9b24c', '#c9604e', '#5a8fb8'].map(renk);
  const e = {
    isiklar: [],
    tente(f, m, y0, q, w = 1.25, c = TENTE[Math.floor(q() * TENTE.length)]) {
      const y = y0 + 3.0, y2 = y0 + 2.66, d = 1.15, s = { k: K.kumas + 0.25, olc: 2, r: c, ao: 0.97, uv: [[0, 0], [w, 0], [w, 0.6], [0, 0.6]] }, A = f.W(m - w, y, 0.02), B = f.W(m + w, y, 0.02), C = f.W(m + w, y2, d), D = f.W(m - w, y2, d);
      o.dortgen(A, B, C, D, [f.n[0] * 0.3, 1, f.n[2] * 0.3], s); o.dortgen(A, B, C, D, [0, -1, 0], { ...s, ao: 0.7 });
      const n = 10; for (let i = 0; i < n; i++) { const u0 = m - w + 2 * w * i / n, u1 = u0 + 2 * w / n, um = (u0 + u1) / 2, c1 = i % 2 ? c : TAS; for (const nn of [f.n, f.n.map((v) => -v)]) { o.dortgen(f.W(u0, y2, d), f.W(u1, y2, d), f.W(u1, y2 - 0.13, d), f.W(u0, y2 - 0.13, d), nn, { k: K.duz, r: c1, ao: 0.95 }); o.ucg(f.W(u0, y2 - 0.13, d), f.W(u1, y2 - 0.13, d), f.W(um, y2 - 0.21, d), nn, { k: K.duz, r: c1, ao: 0.95 }); } }
      for (const u of [m - w + 0.04, m + w - 0.04]) o.cubuk(f.W(u, y2, d - 0.02), f.W(u, y2 - 0.02, 0), 0.018, { k: K.metal, r: DEMIR, ao: 0.9 }, 4);
    },
    lamba(f, u, y) {
      const s = { k: K.metal, r: DEMIR, ao: 0.95 }; f.kutu(u - 0.05, u + 0.05, y - 0.15, y + 0.2, 0, 0.03, s);
      o.cubuk(f.W(u, y + 0.12, 0.02), f.W(u, y + 0.26, 0.38), 0.018, s, 4); const c = f.W(u, 0, 0.38);
      e.isiklar.push([c[0], y - 0.05, c[2]]); o.donel(c[0], c[2], [[0.001, y - 0.2], [0.07, y - 0.17], [0.11, y + 0.1]], 6, { k: K.duz, r: [3, 1.9, 0.8], ao: 1 }, { duz: true }); o.donel(c[0], c[2], [[0.15, y + 0.1], [0.06, y + 0.22], [0.001, y + 0.27]], 6, s, { duz: true });
    },
    boru(f, u, y0, y1, ac) {
      if (ac.some((a) => u > a.u0 - 0.75 && u < a.u1 + 0.75)) return; const s = { k: K.metal, r: BAKIR };
      o.cubuk(f.W(u, y0 + 0.1, 0.09), f.W(u, y1, 0.09), 0.05, s, 6); for (let y = y0 + 1; y < y1; y += 1.7) f.kutu(u - 0.08, u + 0.08, y, y + 0.06, 0, 0.15, { k: K.metal, r: DEMIR });
    },
    sarmasik(f, u0, u1, y0, y1, ac, q) {
      const bas = q() < 0.5 ? u0 + 0.2 : u1 - 0.2, yn = bas < (u0 + u1) / 2 ? 1 : -1, W = Math.min(3.2, (u1 - u0) * 0.5), n = 230, ust = y0 + 3.4 + q() * 1.6, cicek = q() < 0.5;
      for (let i = 0; i < n; i++) {
        const dik = q() < 0.4, u = dik ? bas + yn * q() * q() * 0.7 : bas + yn * W * q(), y = dik ? y0 + 0.2 + q() * (ust - y0) : ust + (q() - 0.6) * (1.3 - Math.abs(u - bas) / W) - Math.abs(u - bas) * 0.12;
        if (y > y1 - 0.4 || y < y0 || ac.some((a) => u > a.u0 - 0.1 && u < a.u1 + 0.1 && y > a.y0 - 0.1 && y < a.y1)) continue;
        const b = 0.13 + q() * 0.12, d = 0.03 + q() * 0.13, c = cicek && !dik && q() < 0.28 ? MOR : carp(karis(YESIL, KOYUYESIL, q()), 0.8 + q() * 0.4), a = -Math.PI / 2 + (q() - 0.5) * 1.8;
        const U = [Math.cos(a) * f.t[0], Math.sin(a), Math.cos(a) * f.t[2]]; o.yaprak(f.W(u, y, d), [f.n[0] + (q() - 0.5) * 0.7, 0.35 + q() * 0.4, f.n[2] + (q() - 0.5) * 0.7], U, b, b * 0.75, { k: K.yaprak, r: c, ao: 0.75 + q() * 0.25 });
      }
    },
    // bitki öbeği: tepesi y+h'yi aşmaz
    cali(x0, x1, z0, z1, y, h, n, q, cicek) {
      for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), z = z0 + q() * (z1 - z0), f = q() * 6.28, b = h * (0.6 + q() * 0.7), eg = 0.35 + q() * 0.8, U = [Math.cos(f) * eg, 1, Math.sin(f) * eg]; const c = q() < 0.22 && cicek ? cicek : carp(karis(YESIL, KOYUYESIL, q()), 0.75 + q() * 0.4); for (const s of [1, -1]) o.yaprak([x, y, z], [Math.cos(f) * s, 0.5, Math.sin(f) * s], U, b, b * 0.5, { k: K.yaprak, r: c, ao: 0.8 + q() * 0.2 }); }
    },
    saksi(x, z, y, b, q) { o.donel(x, z, [[b * 0.62, y], [b * 0.85, y + b * 1.1], [b, y + b * 1.12], [b, y + b * 1.4], [b * 0.85, y + b * 1.4], [b * 0.8, y + b * 1.25], [0.001, y + b * 1.25]], 10, { k: K.duz, r: renk('#cf8458') }); e.cali(x - b * 0.5, x + b * 0.5, z - b * 0.5, z + b * 0.5, y + b * 1.2, b * 2.2, 26, q, q() < 0.6 ? MOR : renk('#ffd36a')); },
  };
  return e;
}

// ---- gözlemevi kulesi
function kule(o) {
  const { x, z, r, y1 } = V.KULE, s = { k: K.siva, r: TON[1], kir: 2 }, D = 32, y0 = 1.9;
  const p = []; for (let y = y0; y < y1 - 0.1; y += 0.75) p.push([r, y]); p.push([r, y1]); o.donel(x, z, p, D, s);
  const halka = (a, b, d, q, dl = D) => o.donel(x, z, [[r, a - 0.001], [r + d, a], [r + d, b], [r, b + d * 0.5]], dl, q);
  halka(2, 2.5, 0.06, { k: K.tas, r: TASK }); halka(5.2, 5.4, 0.12, { k: K.duz, r: TAS, ao: 0.95 }); halka(5.44, 5.95, 0.03, { k: K.cini, r: renk('#ffe0c0'), ao: 0.95 }); halka(6.0, 6.12, 0.1, { k: K.duz, r: TAS, ao: 0.95 });
  halka(y1 - 0.5, y1 - 0.25, 0.18, { k: K.duz, r: TAS, ao: 0.95 }); halka(y1 - 0.25, y1 + 0.05, 0.36, { k: K.duz, r: TAS, ao: 1 });
  for (let i = 0; i < 12; i++) { // yarım sütunlar ve kemerli pencereler
    const a = i / 12 * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), b = a + Math.PI / 12, cb = Math.cos(b), sb = Math.sin(b);
    o.donel(x + ca * r, z + sa * r, [[0.2, 6.1], [0.2, 6.3], [0.14, 6.4], [0.13, y1 - 0.85], [0.21, y1 - 0.65], [0.21, y1 - 0.5]], 8, { k: K.duz, r: TAS, ao: 0.95 });
    const T = [-sb, 0, cb], P = (u, y, d) => [x + cb * (r * 0.992 + d) + T[0] * u, y, z + sb * (r * 0.992 + d) + T[2] * u], n = [cb, 0, sb], C = { k: K.duz, r: TAS, ao: 0.95 }, w = 0.5, ya = 6.6, yb = 8.0;
    o.dortgen(P(-w, ya, 0.02), P(w, ya, 0.02), P(w, yb, 0.02), P(-w, yb, 0.02), n, { k: K.cam, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 0.9 });
    for (const u of [-w - 0.13, w]) { o.dortgen(P(u, ya, 0.1), P(u + 0.13, ya, 0.1), P(u + 0.13, yb, 0.1), P(u, yb, 0.1), n, C); for (const [q, k] of [[u, -1], [u + 0.13, 1]]) o.dortgen(P(q, ya, 0.1), P(q, ya, -0.05), P(q, yb, -0.05), P(q, yb, 0.1), T.map((v) => v * k), C); }
    for (let k = 0; k < 8; k++) { const t0 = Math.PI * k / 8, t1 = Math.PI * (k + 1) / 8, q = (t, R, d) => P(Math.cos(t) * R, yb + Math.sin(t) * R, d); o.dortgen(q(t0, w, 0.1), q(t1, w, 0.1), q(t1, w + 0.13, 0.1), q(t0, w + 0.13, 0.1), n, C); o.dortgen(q(t0, w + 0.13, 0.1), q(t1, w + 0.13, 0.1), q(t1, w + 0.13, -0.05), q(t0, w + 0.13, -0.05), [Math.cos((t0 + t1) / 2) * T[0], Math.sin((t0 + t1) / 2), Math.cos((t0 + t1) / 2) * T[2]], C); o.dortgen(q(t0, 0, 0.03), q(t0, w, 0.03), q(t1, w, 0.03), q(t1, 0, 0.03), n, { k: K.duz, r: renk('#5d8a94'), ao: 0.9 }); }
  }
  // kubbe: bakır, kaburgalı, açık yarığından dürbün çıkar
  const R = r + 0.1, prof = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; prof.push([Math.max(0.001, Math.cos(a) * R), y1 + 0.35 + Math.sin(a) * R * 0.94]); }
  o.donel(x, z, [[R + 0.15, y1 + 0.02], [R + 0.15, y1 + 0.35], [R, y1 + 0.35]], D, { k: K.metal, r: PIRINC, ao: 1 });
  o.donel(x, z, prof, D, { k: K.metal, r: BAKIR, ao: 1 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; for (let k = 0; k < 10; k += 2) { const q = (j) => [x + Math.cos(a) * prof[j][0] * 1.005, prof[j][1], z + Math.sin(a) * prof[j][0] * 1.005]; o.cubuk(q(k), q(k + 2), 0.07, { k: K.metal, r: carp(BAKIR, 0.8), ao: 1 }, 4); } }
  const A = 2.3, c = Math.cos(A), s2 = Math.sin(A), yy = y1 + 3.2; o.cubuk([x + c * 2.5, yy, z + s2 * 2.5], [x + c * 7.2, yy + 3.1, z + s2 * 7.2], 0.62, { k: K.metal, r: PIRINC, ao: 1 }, 14, 0.75); o.cubuk([x + c * 6.9, yy + 2.9, z + s2 * 6.9], [x + c * 7.5, yy + 3.3, z + s2 * 7.5], 0.86, { k: K.metal, r: carp(DEMIR, 1.2), ao: 1 }, 14);
  o.donel(x + c * 7.45, z + s2 * 7.45, [[0.8, yy + 3.24], [0.001, yy + 3.3]], 14, { k: K.duz, r: renk('#86b7c9'), ao: 1 });
}

// ---- balkonlar: ahşap döşeme, demir parmaklık, çini alın
function limanBalkonlari(o) {
  const demir = { k: K.metal, r: DEMIR, ao: 0.95 }, KANAT = ['#4d8088', '#6f9474', '#b06a4c'].map(renk);
  balkonlar(o, { doseme: { k: K.ahsap, r: AHSAP, bol: 1.2 }, direk: demir, dikme: demir, orta: demir, kupeste: { k: K.ahsap, r: KOYU, ao: 0.97, pah: 0.012 }, payanda: { k: K.ahsap, r: KOYU, pah: 0.012 } },
    { cerceve: { k: K.duz, r: TAS }, kanat: (b) => ({ k: K.ahsap, r: KANAT[Math.abs(Math.round(b.x0 + b.z0)) % 3], ao: 0.9 }), cam: { k: K.cam, r: [2.2, 2.2, 2.2], ao: 0.95 } },
    (o, b, f, u0, u1, d) => { f.duz(u0, u1, b.y - 0.16, b.y - 0.04, d + 0.004, { k: K.cini, r: b.x0 < 0 ? renk('#ffd9b0') : undefined, ao: 0.97 }); });
}

// ---- siperler: dış yüzey çarpışmayla aynı
function siperler(o, r, ek, t) {
  const sandik = (x0, x1, y0, y1, z0, z1, c) => {
    const g = 0.035, s = { k: K.ahsap, r: carp(c, 0.86), bol: 0.7 }, k = { k: K.ahsap, r: c, bol: 0.9 }, w = 0.13; o.kutu(x0 + g, x1 - g, y0, y1 - g, z0 + g, z1 - g, s);
    for (const x of [x0, x1 - w]) for (const z of [z0, z1 - w]) o.kutu(x, x + w, y0, y1, z, z + w, k, 0.018);
    for (const y of [y0 + 0.01, y1 - w]) { for (const z of [z0, z1 - w]) o.kutu(x0 + w, x1 - w, y, y + w, z, z + w, k, 0.018, 'yYzZ'); for (const x of [x0, x1 - w]) o.kutu(x, x + w, y, y + w, z0 + w, z1 - w, k, 0.018, 'yYxX'); }
    for (const [ax, sb, yn, a0, a1] of [['x', z0, -1, x0, x1], ['x', z1, 1, x0, x1], ['z', x0, -1, z0, z1], ['z', x1, 1, z0, z1]]) { const f = yuzey(o, ax, sb, yn), e = 0.09, A = f.W(a0 + w, y0 + w, -0.008), B = f.W(a0 + w + e * 1.4, y0 + w, -0.008), C = f.W(a1 - w, y1 - w, -0.008), D = f.W(a1 - w - e * 1.4, y1 - w, -0.008); o.dortgen(A, B, C, D, f.n, { ...k, r: carp(c, 1.08), uv: [[0, 0], [0.07, 0], [0.07, 0.8], [0, 0.8]] }); }
  };
  for (const s of V.SIPERLER) {
    const { x, z, y, h } = s, Y = y + h;
    if (s.tur === 'sandik') {
      const c = [AHSAP, renk('#b98f66'), renk('#cfae7e')][Math.floor(r() * 3)];
      if (h > 1.5) { const m = y + h * 0.5; sandik(s.x0, s.x1, y, m, s.z0, s.z1, c); sandik(s.x0, s.x1, m, Y, s.z0, s.z1, carp(c, 1.1)); } else sandik(s.x0, s.x1, y, Y, s.z0, s.z1, c);
    } else if (s.tur === 'duvarcik' || s.tur === 'saksiduvar') {
      const b = { k: K.tas, r: TASK, bol: 0.65, kir: y }, sk = s.tur === 'saksiduvar'; o.kutu(s.x0 + 0.02, s.x1 - 0.02, y, Y - 0.14, s.z0 + 0.02, s.z1 - 0.02, b, 0.03);
      const vr = s.x0 < 0 ? VURGU.A : VURGU.B, uz = s.x1 - s.x0 > s.z1 - s.z0;
      if (!sk) o.kutu(s.x0, s.x1, Y - 0.14, Y, s.z0, s.z1, { k: K.duz, r: TAS }, 0.035);
      else { const w = 0.12; for (const [a, bb, c, d] of [[s.x0, s.x1, s.z0, s.z0 + w], [s.x0, s.x1, s.z1 - w, s.z1], [s.x0, s.x0 + w, s.z0 + w, s.z1 - w], [s.x1 - w, s.x1, s.z0 + w, s.z1 - w]]) o.kutu(a, bb, Y - 0.14, Y, c, d, { k: K.duz, r: TAS }, 0.02); o.dortgen([s.x0, Y - 0.07, s.z0], [s.x1, Y - 0.07, s.z0], [s.x1, Y - 0.07, s.z1], [s.x0, Y - 0.07, s.z1], [0, 1, 0], { k: K.kaya, r: TOPRAK }); ek.cali(s.x0 + 0.18, s.x1 - 0.18, s.z0 + 0.2, s.z1 - 0.2, Y - 0.08, 0.2, Math.round((s.x1 - s.x0) * 85), r, s.x0 < 0 ? renk('#ffb45e') : renk('#8fd8ff')); }
      for (const [ax, sb, yn] of uz ? [['x', s.z0 + 0.02, -1], ['x', s.z1 - 0.02, 1]] : [['z', s.x0 + 0.02, -1], ['z', s.x1 - 0.02, 1]]) yuzey(o, ax, sb, yn).kutu((uz ? s.x0 : s.z0) + 0.25, (uz ? s.x1 : s.z1) - 0.25, y + 0.78, y + 0.98, -0.02, 0.012, { k: K.cini, r: karis(BEYAZ, vr, 0.25) });
    } else if (s.tur === 'fici') { const q = s.r; o.donel(x, z, [[q * 0.8, y], [q * 0.93, y + h * 0.25], [q, y + h * 0.5], [q * 0.93, y + h * 0.75], [q * 0.82, Y], [q * 0.74, Y], [q * 0.74, Y - 0.05], [0.001, Y - 0.05]], 14, { k: K.ahsap, r: KOYU }); for (const f of [0.1, 0.3, 0.66, 0.86]) { const u = q * (0.83 + 0.18 * Math.sin((f + 0.03) * Math.PI)); o.donel(x, z, [[u, y + h * f], [u + 0.008, y + h * f + 0.005], [u + 0.008, y + h * f + 0.055], [u, y + h * f + 0.06]], 14, { k: K.metal, r: DEMIR }); }
    } else if (s.tur === 'kup') { const q = s.r; o.donel(x, z, [[q * 0.45, y], [q * 0.75, y + h * 0.2], [q, y + h * 0.52], [q * 0.85, y + h * 0.75], [q * 0.45, y + h * 0.88], [q * 0.58, Y], [q * 0.46, Y], [q * 0.4, Y - 0.15]], 16, { k: K.duz, r: renk('#d08c60') }); o.donel(x, z, [[q * 0.99, y + h * 0.5], [q * 1.01, y + h * 0.53], [q * 0.95, y + h * 0.63]], 16, { k: K.cini });
    } else if (s.tur === 'cinar') {
      const q = s.r; o.donel(x, z, [[q, y], [q, Y - 0.16], [q + 0.0, Y - 0.12], [q, Y], [q - 0.24, Y], [q - 0.26, Y - 0.12], [0.001, Y - 0.05]], 16, { k: K.duz, r: TAS, kir: y }); o.donel(x, z, [[q * 1.002, y + 0.35], [q * 1.008, y + 0.36], [q * 1.008, y + 0.72], [q * 1.002, y + 0.73]], 16, { k: K.cini }); ek.cali(x - 0.7, x + 0.7, z - 0.7, z + 0.7, Y - 0.08, 0.18, 90, r, renk('#8fd8ff'));
      const g = { k: K.kaya, r: renk('#d9c6a4'), olc: 1.6 }, T = y + 5.4; o.donel(x, z, [[0.72, Y - 0.1], [0.55, Y + 0.35], [0.47, Y + 1.6], [0.46, T], [0.36, T + 1.2]], 10, g); const dal = [];
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + r() * 0.5, u = 2.2 + r() * 1.6, p = [x + Math.cos(a) * u, T + 1.2 + r() * 1.8, z + Math.sin(a) * u]; o.cubuk([x, T - 0.4 + i * 0.12, z], p, 0.24, g, 6, 0.09); dal.push(p); } dal.push([x, T + 3.4, z], [x + 1.2, T + 3, z - 1]);
      for (const p of dal) { const R = 1.7 + r() * 0.7, kr = carp(KOYUYESIL, 0.75 + r() * 0.2), pr = []; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI; pr.push([Math.max(0.001, Math.cos(a) * R * 0.86), p[1] + Math.sin(a) * R * 0.62]); } o.donel(p[0], p[2], pr, 9, { k: K.yaprak, r: kr, ao: 0.8, olc: 1.6 });
        for (let i = 0; i < 210; i++) { const a = r() * 6.283, e = Math.asin(r() * 1.7 - 0.7), c = Math.cos(e), n = [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c], R2 = R * (0.86 + r() * 0.3), b = 0.34 + r() * 0.22; o.yaprak([p[0] + n[0] * R2, p[1] + n[1] * R2 * 0.72, p[2] + n[2] * R2], [n[0] + (r() - 0.5) * 0.8, n[1] + 0.5, n[2] + (r() - 0.5) * 0.8], [r() - 0.5, -0.5 - r() * 0.4, r() - 0.5], b, b * 0.85, { k: K.yaprak, r: carp(karis(YESIL, renk('#e6d48a'), r() * 0.5), 0.7 + r() * 0.35 + n[1] * 0.15), ao: 0.85 + n[1] * 0.15 }); } }
    } else if (s.tur === 'teleskop') {
      const q = s.r; o.donel(x, z, [[q, y], [q, y + 0.4], [q * 0.93, y + 0.46], [q * 0.93, Y - 0.35], [q, Y - 0.28], [q, Y], [0.001, Y]], 16, { k: K.tas, r: TASK, kir: y }, { duz: true, faz: Math.PI / 16 }); o.donel(x, z, [[q * 0.935, y + 1.3], [q * 0.945, y + 1.32], [q * 0.945, y + 1.72], [q * 0.935, y + 1.74]], 16, { k: K.cini, r: renk('#ffd2a0') }, { duz: true, faz: Math.PI / 16 });
      const M = { k: K.metal, r: PIRINC }, C = { k: K.metal, r: BAKIR }; o.donel(x, z, [[0.7, Y], [0.62, Y + 0.12], [0.3, Y + 0.3], [0.24, Y + 0.9], [0.4, Y + 1.0]], 14, C); for (const k of [-1, 1]) o.kutu(x + k * 0.42 - 0.07, x + k * 0.42 + 0.07, Y + 0.95, Y + 1.75, z - 0.2, z + 0.2, C, 0.03); o.kutu(x - 0.49, x + 0.49, Y + 0.9, Y + 1.05, z - 0.25, z + 0.25, C, 0.03);
      const c = [x, Y + 1.55, z], u = [0, 0.62, 0.78], P = (d) => c.map((v, i) => v + u[i] * d); o.cubuk(P(-1.0), P(1.5), 0.24, M, 14, 0.31); o.cubuk(P(1.35), P(1.62), 0.37, C, 14); o.cubuk(P(-1.3), P(-0.95), 0.12, { k: K.metal, r: DEMIR }, 10); o.cubuk(P(-0.35), P(-0.2), 0.285, C, 14); o.cubuk(P(0.5), P(0.65), 0.31, C, 14); o.cubuk([x - 0.45, Y + 1.55, z], [x + 0.45, Y + 1.55, z], 0.11, C, 8);
    } else if (s.tur === 'havuz') {
      const q = s.r, F = { faz: Math.PI / 24 }; o.donel(x, z, [[q, y], [q, y + 0.3], [q - 0.06, y + 0.36], [q - 0.06, Y - 0.26], [q, Y - 0.2], [q, Y], [q - 0.32, Y], [q - 0.34, Y - 0.25]], 24, { k: K.duz, r: TAS, kir: y }, F); o.donel(x, z, [[q - 0.055, y + 0.45], [q - 0.045, y + 0.46], [q - 0.045, Y - 0.34], [q - 0.055, Y - 0.33]], 24, { k: K.cini, r: renk('#d8fff8') }, F); o.donel(x, z, [[q - 0.3, Y - 0.16], [0.001, Y - 0.16]], 24, { k: K.duz, r: renk('#49b9b4'), ao: 1 }, F);
      o.donel(x, z, [[0.32, Y - 0.2], [0.2, Y], [0.17, y + 1.95], [0.3, y + 2.05], [0.75, y + 2.3], [0.8, y + 2.4], [0.7, y + 2.4], [0.3, y + 2.28], [0.001, y + 2.28]], 14, { k: K.duz, r: TAS }); o.donel(x, z, [[0.09, y + 2.28], [0.07, y + 2.55], [0.16, y + 2.65], [0.001, y + 2.85]], 8, { k: K.metal, r: PIRINC });
    } else if (s.tur === 'gunessaati') {
      const q = s.r, F = { duz: true, faz: Math.PI / 8 }; o.donel(x, z, [[q, y], [q, y + 0.4], [q * 0.94, y + 0.45], [q * 0.94, y + 1.2], [q * 0.94, y + 2.1], [q * 0.94, Y - 0.5], [q * 1.0, Y - 0.38], [q * 1.0, Y - 0.05], [q * 0.98, Y], [0.001, Y]], 8, { k: K.tas, r: TON[1], kir: y }, F); o.donel(x, z, [[q * 0.945, Y - 0.98], [q * 0.95, Y - 0.96], [q * 0.95, Y - 0.56], [q * 0.945, Y - 0.54]], 8, { k: K.cini }, F);
      for (const [a, yy] of [[Math.PI / 2, 0], [-Math.PI / 2, 0]]) { const zz = z + Math.sin(a) * q * 0.94 * Math.cos(Math.PI / 8), n = Math.sin(a); t.ekle('saat', [x - 0.6, y + 1.55, zz + n * 0.012], [x + 0.6, y + 1.55, zz + n * 0.012], 1.2, [0, 0, n]); }
      const g = { k: K.metal, r: PIRINC, ao: 1 }; o.donel(x, z, [[q * 0.8, Y], [q * 0.8, Y + 0.12], [0.001, Y + 0.12]], 20, { k: K.duz, r: TAS, ao: 1 }); for (const k of [-1, 1]) o.ucg([x + k * 0.03, Y + 0.12, z + 0.9], [x + k * 0.03, Y + 0.12, z - 0.9], [x + k * 0.03, Y + 1.5, z - 0.9], [k, 0, 0], g); o.dortgen([x - 0.03, Y + 0.12, z + 0.9], [x + 0.03, Y + 0.12, z + 0.9], [x + 0.03, Y + 1.5, z - 0.9], [x - 0.03, Y + 1.5, z - 0.9], [0, 0.6, 0.8], g); o.dortgen([x - 0.03, Y + 0.12, z - 0.9], [x + 0.03, Y + 0.12, z - 0.9], [x + 0.03, Y + 1.5, z - 0.9], [x - 0.03, Y + 1.5, z - 0.9], [0, 0, -1], g);
    } else if (s.tur === 'cesme') {
      o.kutu(s.x0 + 0.02, s.x1 - 0.02, y, Y - 0.3, s.z0 + 0.02, s.z1 - 0.02, { k: K.tas, r: TON[0], bol: 0.7, kir: y }, 0.04); o.kutu(s.x0 - 0.06, s.x1 + 0.06, Y - 0.3, Y - 0.12, s.z0 - 0.06, s.z1 + 0.06, { k: K.duz, r: TAS }, 0.03, 'xXyYzZ'); o.kutu(s.x0 - 0.12, s.x1 + 0.12, Y - 0.12, Y, s.z0 - 0.12, s.z1 + 0.12, { k: K.duz, r: TAS }, 0.03, 'xXyYzZ');
      const m = (s.z0 + s.z1) / 2, w = (s.z1 - s.z0) / 2; for (const [sb, yn] of [[s.x0 + 0.02, -1], [s.x1 - 0.02, 1]]) { const f = yuzey(o, 'z', sb, yn); const R = Math.min(0.95, w - 0.55); f.kutu(m - R, m + R, y + 0.35, y + 1.5, -0.02, 0.015, { k: K.cini, bol: 0.8 }); f.kutu(m - R - 0.28, m + R + 0.28, y + 0.35, y + 0.5, 0, 0.34, { k: K.duz, r: TAS }, 0.03); for (const u of [m - R - 0.2, m + R]) f.kutu(u, u + 0.2, y, y + 1.5, -0.02, 0.06, { k: K.duz, r: TAS }); f.alinlik(m, y + 1.5, R, { k: K.duz, r: TAS }, { k: K.cini }); f.kutu(m - 0.03, m + 0.03, y + 0.95, y + 1.01, 0, 0.09, { k: K.metal, r: PIRINC }); }
    } else if (s.tur === 'tezgah') {
      sandik(s.x0, s.x1, y, Y - 0.06, s.z0, s.z1, renk('#c08a5c')); o.kutu(s.x0, s.x1, Y - 0.06, Y, s.z0, s.z1, { k: K.ahsap, r: AHSAP }, 0.02);
      const RN = ['#e5863a', '#d8b63c', '#b9502f', '#8fae4a'].map(renk); for (let i = 0; i < 4; i++) { const zz = s.z0 + 0.12 + i * 0.47; o.kutu(s.x0 + 0.12, s.x1 - 0.15, Y, Y + 0.1, zz, zz + 0.4, { k: K.ahsap, r: KOYU }, 0.01); for (let j = 0; j < 16; j++) { const xx = s.x0 + 0.22 + (j % 8) * 0.165, z2 = zz + 0.11 + ((j / 8) | 0) * 0.18; o.donel(xx, z2, [[0.04, Y + 0.08], [0.075, Y + 0.13], [0.05, Y + 0.185], [0.001, Y + 0.2]], 6, { k: K.duz, r: carp(RN[i], 0.85 + r() * 0.3), ao: 1 }); } }
      for (const xx of [s.x0 + 0.06, s.x1 - 0.06]) for (const zz of [s.z0 + 0.06, s.z1 - 0.06]) o.cubuk([xx, Y, zz], [xx, Y + 1.75, zz], 0.028, { k: K.ahsap, r: KOYU }, 5); // ince direk
      const f = yuzey(o, 'z', s.x0 - 0.15, 1); ek.tente(f, (s.z0 + s.z1) / 2, Y - 1.05, r, 1.35, renk('#e98a4c')); ek.tente(yuzey(o, 'z', s.x1 + 0.75, -1), (s.z0 + s.z1) / 2, Y - 1.05, r, 1.35, renk('#e98a4c'));
    } else if (s.tur === 'kulube') {
      o.kutu(s.x0 + 0.03, s.x1 - 0.03, y, Y, s.z0 + 0.03, s.z1 - 0.03, { k: K.ahsap, r: renk('#a9c3c4'), bol: 0.8, kir: y }); for (const a of [s.x0, s.x1 - 0.16]) for (const b of [s.z0, s.z1 - 0.16]) o.kutu(a, a + 0.16, y, Y, b, b + 0.16, { k: K.ahsap, r: TON[1] }, 0.02);
      // düz kalas dam (üstünde durulur): kenar kuşağı ve kurumaya serilmiş ağ yüzeye yapışıktır, dış ölçü çarpışmayla aynı
      const D = { k: K.ahsap, r: AHSAP, bol: 1.2 }; o.dortgen([s.x0, Y, s.z0], [s.x1, Y, s.z0], [s.x1, Y, s.z1], [s.x0, Y, s.z1], [0, 1, 0], D); for (const [a, b, c, d] of [[s.x0, s.x1, s.z0, s.z0 + 0.14], [s.x0, s.x1, s.z1 - 0.14, s.z1], [s.x0, s.x0 + 0.14, s.z0 + 0.14, s.z1 - 0.14], [s.x1 - 0.14, s.x1, s.z0 + 0.14, s.z1 - 0.14]]) o.kutu(a, b, Y - 0.22, Y + 0.012, c, d, { k: K.ahsap, r: KOYU }, 0, 'xXYzZ');
      for (const [ax, sb, yn] of [['x', s.z0, -1], ['x', s.z1, 1], ['z', s.x0, -1], ['z', s.x1, 1]]) { const q = yuzey(o, ax, sb, yn), a = ax === 'x' ? s.x0 : s.z0, b = ax === 'x' ? s.x1 : s.z1; for (let u = a + 0.45; u < b - 0.2; u += 0.75) q.kutu(u - 0.05, u + 0.05, Y - 0.36, Y - 0.24, 0, 0.1, { k: K.ahsap, r: KOYU }); }
      { const N = { k: K.duz, r: renk('#4f7f80'), ao: 1 }, a = s.x0 + 0.7, b = s.x1 - 1.3, c = s.z0 + 0.8, d = s.z1 - 1.5, e = 0.012, yy = Y + 0.014; for (let u = a; u <= b + 0.01; u += 0.3) o.dortgen([u - e, yy, c], [u + e, yy, c], [u + e + 0.25, yy, d], [u - e + 0.25, yy, d], [0, 1, 0], N); for (let v = c; v <= d + 0.01; v += 0.3) o.dortgen([a + 0.25 * (v - c) / (d - c), yy, v - e], [b + 0.25 * (v - c) / (d - c), yy, v - e], [b + 0.25 * (v - c) / (d - c), yy, v + e], [a + 0.25 * (v - c) / (d - c), yy, v + e], [0, 1, 0], N); }
      const f = yuzey(o, 'x', s.z1 - 0.03, 1); f.kutu(3.2, 4.8, y, y + 2.2, -0.02, 0.02, { k: K.ahsap, r: renk('#5b8a92') }); f.kutu(3.05, 4.95, y + 2.2, y + 2.34, -0.02, 0.05, { k: K.ahsap, r: TON[1] }); t.ekle('AĞ EVİ', [3.1, 2.55, s.z1 + 0.02], [4.9, 2.55, s.z1 + 0.02], 0.45, [0, 0, 1]);
    } else if (s.tur === 'terazi') {
      const g = { k: K.tas, r: TASK, bol: 0.8, kir: y }; o.kutu(s.x0, s.x1, y, Y, s.z0, s.z1, g, 0.08); const m = [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2];
      for (const yy of [y + 2.6, y + 5.2]) { o.kutu(s.x0 - 0.1, s.x1 + 0.1, yy, yy + 0.2, s.z0 - 0.1, s.z1 + 0.1, { k: K.duz, r: TAS }, 0.03, 'xXyYzZ'); o.kutu(s.x0 - 0.015, s.x1 + 0.015, yy + 0.2, yy + 0.65, s.z0 - 0.015, s.z1 + 0.015, { k: K.cini }); }
      o.kutu(s.x0 - 0.2, s.x1 + 0.2, Y, Y + 0.2, s.z0 - 0.2, s.z1 + 0.2, { k: K.duz, r: TAS, ao: 1 }, 0.03, 'xXyYzZ'); kubbe(o, m[0], m[1], 1.05, Y + 0.2, 0.3, { k: K.metal, r: BAKIR }, 12);
    }
  }
}

function revaklar(o, ek) {
  for (const v of V.REVAKLAR) {
    const T = { k: K.duz, r: TAS }, xs = v.sutunX, y = v.y;
    for (const z of v.sutunZ) o.donel(xs, z, [[v.r * 1.02, y], [v.r * 1.02, y + 0.16], [v.r * 0.9, y + 0.24], [v.r * 0.84, y + 1.2], [v.r * 0.78, v.tavan - 1.15], [v.r * 0.85, v.tavan - 1.08], [v.r * 1.25, v.tavan - 0.92], [v.r * 1.25, v.tavan - 0.82]], 12, T);
    const f = yuzey(o, 'z', xs + 0.24, 1), g = yuzey(o, 'z', xs - 0.24, -1), yb = v.tavan - 0.82, S = { k: K.siva, r: TON[1], bol: 1 }; // sütunlar arası sivri olmayan basık kemer
    for (let i = 0; i < v.sutunZ.length - 1; i++) {
      const a = v.sutunZ[i], b = v.sutunZ[i + 1], m = (a + b) / 2, w = (b - a) / 2, n = 12, h = 0.66;
      for (let k = 0; k < n; k++) { const t0 = Math.PI * k / n, t1 = Math.PI * (k + 1) / n, A = [m + Math.cos(t0) * w, yb + Math.sin(t0) * h], B = [m + Math.cos(t1) * w, yb + Math.sin(t1) * h];
        for (const q of [f, g]) { q.o; o.dortgen(q.W(A[0], A[1], 0), q.W(B[0], B[1], 0), q.W(B[0], v.tavan + 0.02, 0), q.W(A[0], v.tavan + 0.02, 0), q.n, S); }
        o.dortgen([xs - 0.24, A[1], A[0]], [xs + 0.24, A[1], A[0]], [xs + 0.24, B[1], B[0]], [xs - 0.24, B[1], B[0]], [0, -Math.sin((t0 + t1) / 2), -Math.cos((t0 + t1) / 2)], { k: K.siva, r: TON[1], ao: 0.75 }); }
    }
    o.kutu(v.x0, v.x1 + 0.12, v.tavan, v.ust, v.z0, v.z1, { k: K.siva, r: TON[1], bol: 1 }, 0.03, 'xXyYzZ'); o.kutu(v.x1 + 0.12, v.x1 + 0.26, v.ust - 0.2, v.ust + 0.04, v.z0, v.z1, T);
    for (let z = v.z0 + 0.5; z < v.z1; z += 1) o.kutu(v.x0, v.x1 - 0.1, v.tavan - 0.16, v.tavan, z - 0.07, z + 0.07, { k: K.ahsap, r: AHSAP, ao: 0.7 }, 0, 'xXyzZ');
    for (const z of [-3.6, 3.2]) { o.cubuk([-6.8, v.tavan, z], [-6.8, v.tavan - 0.5, z], 0.012, { k: K.metal, r: DEMIR }, 4); ek.isiklar.push([-6.8, v.tavan - 0.8, z]); o.donel(-6.8, z, [[0.001, v.tavan - 0.95], [0.1, v.tavan - 0.88], [0.15, v.tavan - 0.68], [0.05, v.tavan - 0.48]], 8, { k: K.duz, r: [3, 1.9, 0.8], ao: 1 }); }
  }
}
function ortuler(o) {
  for (const v of V.ORTULER) {
    const A = { k: K.ahsap, r: AHSAP, bol: 1.5 }; o.kutu(v.x0, v.x1, v.y, v.ust, v.z0, v.z1, A, 0, 'xXyYzZ');
    for (let x = v.x0 + 1; x < v.x1; x += 1.9) o.kutu(x - 0.1, x + 0.1, v.y - 0.24, v.y, v.z0, v.z1, { k: K.ahsap, r: carp(AHSAP, 0.9), ao: 0.72 }, 0.02, 'xXyzZ');
    const m = (v.z0 + v.z1) / 2, T = v.ust + 1.5, x0 = v.x0 - 0.2, x1 = v.x1 + 0.2, L = 2; for (const z of [v.z0 - 0.4, v.z1 + 0.4]) o.dortgen([x0, v.ust, z], [x1, v.ust, z], [x1, T, m], [x0, T, m], [0, 1, 0], { k: K.kiremit, ao: 1, bol: 2, uv: [[x0 / 2, 0], [x1 / 2, 0], [x1 / 2, L], [x0 / 2, L]] });
    if (!v.ad) continue;
    // askıda sandal ve kürekler: baş hizasının üstünde
    const cx = 24, cz = 19.4, y = 3.05, s = { k: K.ahsap, r: renk('#5fa3a6') }, n = 8, W = (t) => 0.62 * Math.sqrt(Math.max(0.02, 1 - Math.pow(Math.abs(t), 2.4)));
    for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = -1 + 2 * (i + 1) / n; for (const k of [-1, 1]) { const P = (t, u, h) => [cx + t * 1.9, y + h + Math.abs(t) ** 3 * 0.2, cz + k * u]; o.dortgen(P(a, 0.02, 0), P(b, 0.02, 0), P(b, W(b), 0.5), P(a, W(a), 0.5), [0, -0.6, k], s); o.dortgen(P(a, 0.02, 0.02), P(b, 0.02, 0.02), P(b, W(b), 0.5), P(a, W(a), 0.5), [0, 0.6, -k], { ...s, r: AHSAP }); } }
    for (const xx of [22.9, 25.1]) o.cubuk([xx, y + 0.45, cz], [xx, v.y, cz], 0.02, { k: K.metal, r: DEMIR }, 4);
    for (const z of [22.7, 22.45]) o.cubuk([28.5, 3.2, z], [31.6, 3.35, z], 0.035, { k: K.ahsap, r: AHSAP }, 5);
  }
}
function cardak(o, ek, r) {
  const c = V.CARDAK, y = c.y + c.h, s = { k: K.ahsap, r: AHSAP }; for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) o.kutu(x - 0.08, x + 0.08, c.y, y, z - 0.08, z + 0.08, s, 0.015);
  for (const z of [c.z0, c.z1]) o.kutu(c.x0 - 0.4, c.x1 + 0.4, y, y + 0.16, z - 0.07, z + 0.07, s, 0.02, 'xXyYzZ'); for (let x = c.x0 - 0.2; x <= c.x1 + 0.3; x += 0.55) o.kutu(x - 0.04, x + 0.04, y + 0.16, y + 0.28, c.z0 - 0.35, c.z1 + 0.35, s, 0, 'xXyYzZ');
  for (let i = 0; i < 900; i++) { const x = c.x0 - 0.4 + r() * (c.x1 - c.x0 + 0.8), z = c.z0 - 0.4 + r() * (c.z1 - c.z0 + 0.8), k = Math.sin(x * 2.1) * Math.cos(z * 1.7); if (k < -0.35) continue; const a = r() * 6.28, d = r() < 0.2; o.yaprak([x, y + 0.24 + r() * 0.2 - (d ? 0.35 : 0), z], [(r() - 0.5), d ? 0.5 : 1, (r() - 0.5)], [Math.cos(a), d ? -1.2 : -0.1, Math.sin(a)], 0.22, 0.17, { k: K.yaprak, r: d && r() < 0.5 ? renk('#a98adf') : carp(karis(YESIL, KOYUYESIL, r()), 0.8 + r() * 0.4), ao: 0.95 }); }
}
function korkuluklar(o, r) {
  for (const k of V.KORKULUKLAR) { const Y = k.y + k.h, s = { k: K.tas, r: TASK, bol: 0.9, kir: k.y }; o.kutu(k.x0, k.x1, k.y - 1, Y - 0.16, k.z0, k.z1, s); o.kutu(k.x0 - 0.06, k.x1 + 0.06, Y - 0.16, Y, k.z0 - 0.06, k.z1 + 0.06, { k: K.duz, r: TAS }, 0.03, 'xXyYzZ'); }
}

// ---- sokak üstü: ipler, flamalar, saksılar, dükkân tenteleri
function asilanlar(o, ek, t, r) {
  const ip = (a, b, sark, renkler) => {
    const n = 14, P = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * sark, a[2] + (b[2] - a[2]) * f], L = Math.hypot(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L;
    for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n); o.cubuk(p, q, 0.012, { k: K.duz, r: DEMIR, ao: 1 }, 3); if (renkler) { const m = P((i + 0.5) / n), w = 0.13, c = renkler[i % renkler.length]; for (const s of [1, -1]) o.ucg([m[0] - ux * w, m[1], m[2] - uz * w], [m[0] + ux * w, m[1], m[2] + uz * w], [m[0], m[1] - 0.34, m[2]], [uz * s, 0, -ux * s], { k: K.duz + 0.25, olc: 2, r: c, ao: 1 }); } }
  };
  const A = [VURGU.A, TON[1], renk('#e0b24a'), renk('#c9604e')], B = [VURGU.B, TON[1], renk('#6fa3d0'), renk('#e0b24a')], O = [renk('#e98a4c'), TON[1], VURGU.B, renk('#e0b24a')];
  ip([-6, 5.6, 23.5], [1, 5.9, 22.6], 0.6, O); ip([-6, 5.9, 18], [1, 5.6, 17.2], 0.6, O); ip([-6, 6.4, 9.6], [1, 6.2, 8.9], 0.5, O); ip([-28, 6.6, 26.8], [-22.5, 6.2, 26.2], 0.4, A); ip([-33.5, 7, 14.5], [-28, 7, 15.5], 0.4, A);
  ip([21, 5.4, 27], [27, 5.4, 26], 0.5, B); ip([-20, 4.9, 28], [-20.5, 4.9, 33.5], 0.4, A); ip([16, 5.2, 30], [16.5, 5.2, 35.6], 0.4, B); ip([4, 7.4, -17], [8, 7.4, -16], 0.3, O); ip([-20, 7.8, -20], [-19, 7.4, -25], 0.4, A); ip([17, 7.4, -23], [17.3, 7.6, -28], 0.4, B); ip([-5.2, 6, 6.4], [8, 6.4, 7.2], 0.7, O);
  o.cubuk([16.5, 0, 35.7], [16.5, 5.3, 35.7], 0.05, { k: K.ahsap, r: KOYU }, 6);
  // sokak dükkânı tenteleri (sabit yüzler)
  for (const [ax, sb, yn, u, y, c] of [['z', 1, -1, 23.4, 0, '#3aa6a0'], ['z', 1, -1, 20.6, 0.5, '#e98a4c'], ['z', -12, 1, 27, 0, '#d9b24c'], ['z', 12, -1, 28, 0, '#3aa6a0'], ['x', 8, -1, 4.6, 2, '#c9604e'], ['x', -37, 1, -6.5, 3, '#d9b24c'], ['x', -37, 1, 6.5, 3, '#3aa6a0'], ['x', 26, 1, 8.5, 0, '#e98a4c']]) ek.tente(yuzey(o, ax, sb, yn), u, y + 0.12, r, 1.4, renk(c));
  // duvar dibi saksıları (alçak, takılmaz)
  for (const [x, z, y] of [[-11.7, 27.8, 0], [-11.7, 28.3, 0], [11.7, 27, 0], [-5.75, 21.7, 0.2], [0.75, 16.3, 1], [0.75, 18.6, 1], [-5.75, 9, 2], [7.75, 4.4, 2], [7.75, 3.8, 2], [39.7, -5, 2], [30.6, -17.7, 2], [27.6, -17.7, 2], [-5, -36.7, 3], [5, -36.7, 3], [4.25, -19.6, 3], [-16.4, -16.6, 2]]) ek.saksi(x, z, y, 0.17 + r() * 0.06, r);
}

function isaretler(t, o) {
  const D = 0.1, e = (ad, a, b, h, n) => t.ekle(ad, a, b, h, n);
  e('A>', [-24.3, 1.45, 28 - 0 + D], [-22.7, 1.45, 28 + D], 1.6, [0, 0, 1]); e('A^', [-28 + D, 3.4, 17.9], [-28 + D, 3.4, 19.9], 2, [1, 0, 0]); e('<A', [-5.9, 0.9, 26 + D], [-4.6, 0.9, 26 + D], 0.01, [0, 0, 1]);
  e('A', [-28, 0, 0], [-28, 0, 0], 0.01, [0, 0, 1]);
  e('B>', [18.6, 1.3, 30 + D], [20.4, 1.3, 30 + D], 1.8, [0, 0, 1]); e('B^', [28 - D, 1.1, 14.1], [28 - D, 1.1, 14.1], 0.01, [-1, 0, 0]);
  // bölge harfleri: uzaktan görünür, baş hizasının üstünde
  e('A', [-23.2, 4.6, 5 - D], [-20.6, 4.6, 5 - D], 2.6, [0, 0, -1]); e('A', [-38 + D, 4.9, -14.8], [-38 + D, 4.9, -12.6], 2.2, [1, 0, 0]); e('B', [21.4, 4.3, 4 - D], [24, 4.3, 4 - D], 2.6, [0, 0, -1]); e('B', [40 - D, 5.0, -13.6], [40 - D, 5.0, -11.6], 2, [-1, 0, 0]); e('B', [28.4, 5.6, -18 + D], [30.8, 5.6, -18 + D], 2.4, [0, 0, 1]);
  e('REVAKLI SOKAK', [-3.9, 4.45, 26 + D], [-1.1, 4.45, 26 + D], 0.7, [0, 0, 1]); e('<A', [-7.95 + 0, 5.0, -5.0], [-7.95, 5.0, -2.6], 1.2, [1, 0, 0]); e('B>', [8 - D, 5.6, 0.6], [8 - D, 5.6, 2.9], 1.15, [-1, 0, 0]);
  e('KAYIKHANE', [22.6, 4.62, 23.42], [25.6, 4.62, 23.42], 0.7, [0, 0, 1]); e('RASATHANE', [-3.4, 7.2, -37 + D], [3.4, 7.2, -37 + D], 1.35, [0, 0, 1]);
  e('<A', [-6.4, 4.9, -37 + D], [-4.4, 4.9, -37 + D], 1, [0, 0, 1]); e('B>', [4.4, 4.9, -37 + D], [6.4, 4.9, -37 + D], 1, [0, 0, 1]);
}

// ---- harita dışı: rıhtım, yamaç, uzak evler, serviler, adalar, tekneler
function disCevre(o, r) {
  const S = { k: K.tas, r: TASK, ao: 0.95, bol: 6 };
  o.kutu(-34, 60, -4, -0.02, 38.4, 41, S); o.kutu(12, 60, -4, -0.02, 35.9, 38.4, S); o.kutu(-60, -38.4, -4, 1.2, -10, 5, { ...S, k: K.kaya });
  const yam = (x, z) => { const d = Math.max(0, -z - 40), e = Math.max(0, Math.abs(x) - 46); return 1 + d * 0.34 + e * 0.12 + Math.sin(x * 0.09) * 2.4 + Math.cos(z * 0.11 + x * 0.05) * 2; };
  for (let x = -110; x < 120; x += 10) for (let z = -130; z < -30; z += 10) { if (z > -45 && x > -46 && x < 44) continue; const h = (a, b) => (b > -38 ? Math.min(yam(a, b), 2) : yam(a, b)), g = karis(renk('#d9cf9c'), renk('#a9b87c'), r()); o.dortgen([x, h(x, z), z], [x + 10, h(x + 10, z), z], [x + 10, h(x + 10, z + 10), z + 10], [x, h(x, z + 10), z + 10], [0, 1, 0], { k: K.kaya, r: g, ao: 1 }); }
  for (let x = 47; x < 120; x += 10) for (let z = -30; z < 40; z += 10) { const h = (a, b) => 1 + (a - 47) * 0.2 * Math.max(0, Math.min(1, (38 - b) / 30)) + Math.sin(b * 0.2 + a * 0.1) * 0.8; o.dortgen([x, h(x, z), z], [x + 10, h(x + 10, z), z], [x + 10, h(x + 10, z + 10), z + 10], [x, h(x, z + 10), z + 10], [0, 1, 0], { k: K.kaya, r: renk('#c3c08c'), ao: 1 }); }
  const ev = (x, z, y) => { const w = 5 + r() * 5, d = 5 + r() * 4, h = 5 + r() * 5, t = TON[Math.floor(r() * 5)], x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, Y = y + h; o.kutu(x0, x1, y - 3, Y, z0, z1, { k: K.siva, r: t, ao: 1 }); const m = Math.min(w, d) / 2, T = Y + m * 0.6, k = { k: K.kiremit, ao: 1 }; o.dortgen([x0 - 0.3, Y, z0 - 0.3], [x1 + 0.3, Y, z0 - 0.3], [x1 - m, T, z], [x0 + m, T, z], [0, 1, -0.5], k); o.dortgen([x0 - 0.3, Y, z1 + 0.3], [x1 + 0.3, Y, z1 + 0.3], [x1 - m, T, z], [x0 + m, T, z], [0, 1, 0.5], k); o.ucg([x0 - 0.3, Y, z0 - 0.3], [x0 - 0.3, Y, z1 + 0.3], [x0 + m, T, z], [-0.5, 1, 0], k); o.ucg([x1 + 0.3, Y, z0 - 0.3], [x1 + 0.3, Y, z1 + 0.3], [x1 - m, T, z], [0.5, 1, 0], k); for (let u = x0 + 1; u < x1 - 1; u += 2) for (let v = y + 1.5; v < Y - 1.4; v += 2.6) o.dortgen([u, v, z1 + 0.03], [u + 0.8, v, z1 + 0.03], [u + 0.8, v + 1.2, z1 + 0.03], [u, v + 1.2, z1 + 0.03], [0, 0, 1], { k: K.cam, uv: [[0, 0], [1, 0], [1, 1], [0, 1]], ao: 1 }); };
  for (let i = 0; i < 46; i++) { const x = -90 + r() * 185, z = -52 - r() * 55; ev(x, z, yam(x, z)); } for (let i = 0; i < 16; i++) { const x = 54 + r() * 40, z = -28 + r() * 58; ev(x, z, 1 + (x - 47) * 0.15); }
  kubbe(o, -52, -62, 6, yam(-52, -62) + 9, 1.2, { k: K.metal, r: BAKIR }); o.kutu(-58.5, -45.5, yam(-52, -62) - 4, yam(-52, -62) + 9, -68.5, -55.5, { k: K.siva, r: TON[1], ao: 1 });
  const servi = (x, z, y, h) => { o.donel(x, z, [[h * 0.06, y], [h * 0.12, y + h * 0.18], [h * 0.1, y + h * 0.5], [h * 0.05, y + h * 0.82], [0.001, y + h]], 7, { k: K.yaprak, r: renk('#7f9a6c'), ao: 1, olc: 3 }); };
  for (let i = 0; i < 70; i++) { const x = -95 + r() * 190, z = -48 - r() * 60; servi(x, z, yam(x, z) - 0.5, 7 + r() * 5); } for (const [x, z] of [[-41, -13], [-42, 3], [46, 8], [45, 20], [-46, -20], [-30, -30], [35, -33]]) servi(x, z, 1.5, 11 + r() * 3);
  // adalar ve deniz feneri
  for (const [x, z, w, h] of [[-160, 60, 46, 16], [-90, 190, 60, 20], [60, 230, 80, 26], [160, 160, 50, 15], [-210, -30, 60, 24]]) o.donel(x, z, [[w, -3], [w * 0.8, h * 0.35], [w * 0.5, h * 0.7], [w * 0.2, h * 0.95], [0.001, h]], 11, { k: K.kaya, r: renk('#b9b79a'), ao: 1, olc: 20 }, { duz: true });
  const fx = -58, fz = 72; o.donel(fx, fz, [[9, -3], [7, 0.8], [0.001, 1.4]], 10, { k: K.kaya, ao: 1 }, { duz: true }); for (let i = 0; i < 6; i++) o.donel(fx, fz, [[2.2 - i * 0.16, 1 + i * 2.4], [2.04 - i * 0.16, 3.4 + i * 2.4]], 14, { k: K.duz, r: i % 2 ? renk('#d5654a') : TON[1], ao: 1 }); o.donel(fx, fz, [[1.7, 15.4], [1.7, 15.7], [0.8, 15.7], [0.8, 17.2], [1.1, 17.3], [0.001, 18.6]], 12, { k: K.metal, r: DEMIR, ao: 1 });
  // bağlı yelkenliler
  for (const [x, z, f, c] of [[-7, 46, 0.2, '#4c8f98'], [6, 49, -0.15, '#d06a4c'], [19, 44, 0.1, '#e8dfca'], [33, 48, 0.3, '#5a78a0']]) { const L = 4.2, n = 8, C = Math.cos(f), Q = Math.sin(f), P = (t, u, h) => [x + (t * L) * C - u * Q, -1.5 + h + Math.abs(t) ** 3 * 0.5, z + t * L * Q + u * C], W = (t) => 1.3 * Math.sqrt(Math.max(0.01, 1 - Math.abs(t) ** 2.6)); for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n; for (const k of [-1, 1]) o.dortgen(P(a, k * W(a) * 0.5, -0.3), P(b, k * W(b) * 0.5, -0.3), P(b, k * W(b), 1), P(a, k * W(a), 1), [-Q * k, 0, C * k], { k: K.ahsap, r: renk(c), ao: 1 }); o.dortgen(P(a, -W(a), 0.9), P(b, -W(b), 0.9), P(b, W(b), 0.9), P(a, W(a), 0.9), [0, 1, 0], { k: K.ahsap, r: AHSAP, ao: 1 }); } o.cubuk(P(0.1, 0, 0.9), P(0.1, 0, 9), 0.09, { k: K.ahsap, r: AHSAP, ao: 1 }, 6, 0.05); o.cubuk(P(0.1, 0, 2), P(-0.8, 0, 2.2), 0.12, { k: K.kumas, r: TON[1], ao: 1 }, 6); o.cubuk(P(0.1, 0, 8.8), P(0.98, 0, 1.3), 0.015, { k: K.duz, r: DEMIR, ao: 1 }, 3); o.cubuk(P(0.1, 0, 8.8), P(-0.98, 0, 1.3), 0.015, { k: K.duz, r: DEMIR, ao: 1 }, 3); }
}
export { OLCEK };
