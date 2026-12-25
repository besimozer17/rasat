// Siper'in KAPI KANADI: eski kale kapısından kalma oymalı meşe kanat; dövme kuşaklar, kıvrık uçlu menteşe demirleri, halka tokmak. Gövdede küçük ve ikiye katlı (sırt), elde tam boy (iki kanat açık).
// Yetenek ajanı için: kapiGeometrisi(sev) elde / yerde kullanılan tam boy örgü (ajan.mal ile çizilir), kapiSirtta(ajan, acik) sırttaki küçük kanadı gösterir / gizler, kapiTak(ajan, yan) tam boy kanadı ele bağlar.
import * as THREE from 'three';
import { Orucu, M, can, ara } from './govde-orgu.js';
import { eski, boyali } from './kumas-ek.js';
export const KAPI_BOY = { en: 0.94, boy: 1.5, kal: 0.075 };
const mese = eski('#5d4330', { k: 'metal', p: 0.72, koyu: '#33231a', benek: 0.75, olc: 1.7 }), meseA = eski('#6b4e38', { k: 'metal', p: 0.7, koyu: '#3c2a1e', benek: 0.7, olc: 2 }), meseK = M('#2a1c14', 'metal', 0.85), demir = boyali('#3d3c40', { guc: 0.34, p: 0.58, m: 0.55, alt: '#77736f', pas: '#5a3826' }), demirA = M('#8a867f', 'metal', 0.4, 0.8), deri = M('#3f2c1f', 'deri', 0.62);
const daire = (n, r, x = 0, y = 0, a0 = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(a0 + i / n * 6.28318), y + r * Math.sin(a0 + i / n * 6.28318)]);
// Tek kanat: merkez orijin, ön yüz yerel -z. w x h x kal (metre); don: menteşe yanı (+1 sağ)
export function kapiYapragi(o, w, h, kal, { ag, don = 1, sade = false, tokmak = true } = {}) {
  const n = o.sev ? 1 : 3, e = w / n, yuz = -kal / 2; // dikey tahtalar: levha yan çevrilir, damar boya gider
  for (let i = 0; i < n; i++) o.yer({ p: [-w / 2 + e * (i + 0.5), 0, 0], r: [0, 0, Math.PI / 2] }, () => o.levha([[-h / 2, -e / 2 + 0.0008], [h / 2, -e / 2 + 0.0008], [h / 2, e / 2 - 0.0008], [-h / 2, e / 2 - 0.0008]], kal * (i % 2 ? 0.94 : 1), { mal: i % 2 ? meseA : mese, ag, pah: 0.0035 * w / 0.17 }));
  const c = (x, y, W, H, m, z = 0.006, enCok = 2) => o.yer({ p: [x, y, yuz - z * 0.4] }, () => o.blok(W, H, z, { mal: m, ag, pah: z * 0.3, enCok }));
  // demir çerçeve ve kuşaklar
  for (const s of [-1, 1]) { c(0, s * (h / 2 - w * 0.045), w * 1.01, w * 0.09, demir, 0.008); c(s * (w / 2 - w * 0.03), 0, w * 0.06, h, demir, 0.007, 1); }
  if (sade) { c(0, h * 0.24, w, w * 0.1, demir, 0.008); c(0, -h * 0.24, w, w * 0.1, demir, 0.008); return; }
  // dövme menteşe demiri: menteşe yanından çıkar, ucu iki yana kıvrılan yaprak
  for (const y of [h * 0.29, -h * 0.29]) o.yer({ p: [don * w / 2, y, yuz - 0.0025], s: [-don, 1, 1] }, () => { const L = w * 0.86, a = w * 0.075; o.levha([[0, -a], [L * 0.55, -a * 0.72], [L * 0.66, -a * 0.6], [L * 0.76, -a * 1.5], [L * 0.86, -a * 1.35], [L * 0.84, -a * 0.6], [L, 0], [L * 0.84, a * 0.6], [L * 0.86, a * 1.35], [L * 0.76, a * 1.5], [L * 0.66, a * 0.6], [L * 0.55, a * 0.72], [0, a]], 0.008, { mal: demir, ag, pah: 0.0022, enCok: 2 }); if (o.sev < 2) o.boru([[-0.004, -a * 1.5, 0.002, a * 0.62], [-0.004, a * 1.5, 0.002, a * 0.62]], { dil: 10, enaz: 5, mal: demir, ag, ref: [0, 0, 1], kapak: [1, 1] }); if (!o.sev) for (const t of [0.12, 0.32, 0.52]) o.yer({ p: [L * t, 0, -0.004], r: [-Math.PI / 2, 0, 0] }, () => o.boru([[0, 0, 0, a * 0.42], [0, a * 0.2, 0, a * 0.36], [0, a * 0.4, 0, a * 0.1]], { dil: 8, enaz: 6, mal: demirA, ag, kapak: [0, 1] })); });
  if (o.sev < 2) { // ORTA OYMA: iç içe baklava, ortasında dilimli göbek; kıyısında ince silme
    const by = h * 0.155, bx = w * 0.36, cz = (P, r, m) => { for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; o.boru([[x0, y0, yuz, r, r * 0.8], [x1, y1, yuz, r, r * 0.8]], { dil: 5, enaz: 3, mal: m, ag, ref: [0, 0, -1] }); } };
    o.yer({ p: [0, 0, yuz + 0.0015] }, () => o.levha([[0, -by], [bx, 0], [0, by], [-bx, 0]], 0.005, { mal: meseK, ag, pah: 0.001 }));
    cz([[0, -by], [bx, 0], [0, by], [-bx, 0]], w * 0.022, meseA); if (!o.sev) { cz([[0, -by * 0.66], [bx * 0.66, 0], [0, by * 0.66], [-bx * 0.66, 0]], w * 0.014, meseA); for (const s of [-1, 1]) for (const q of [-1, 1]) cz([[s * w * 0.40, q * by * 0.35], [s * w * 0.40, q * by * 1.02], [s * w * 0.13, q * by * 1.02]], w * 0.013, mese); }
    o.yer({ p: [0, 0, yuz - 0.001], r: [-Math.PI / 2, 0, 0] }, () => { const R = w * 0.115, N = o.sev ? 8 : 24; o.izgara((s, t, i, j) => { const a = -s * 6.28318, k = [1, 1, 0.82, 0.5, 0.42, 0.02][j] * R * (j && j < 4 ? 1 - 0.1 * Math.abs(Math.cos(a * 4)) : 1); return [Math.cos(a) * k, [0, 0.0035, 0.0075, 0.0055, 0.009, 0.0105][j] * w / 0.17, Math.sin(a) * k]; }, N, 5, { mal: demir, ag, uv: [2, 1] }); });
    for (const q of [-1, 1]) for (let i = 0; i < (o.sev ? 0 : 4); i++) o.yer({ p: [ara(-0.42, 0.42, i / 3) * w, q * (h / 2 - w * 0.045), yuz - 0.007], r: [-Math.PI / 2, 0, 0] }, () => o.boru([[0, 0, 0, w * 0.028], [0, w * 0.014, 0, w * 0.022], [0, w * 0.024, 0, w * 0.005]], { dil: 8, enaz: 6, mal: demirA, ag, kapak: [0, 1] })); }
  if (tokmak && o.sev < 2) o.yer({ p: [-don * w * 0.33, -h * 0.02, yuz - 0.012], r: [Math.PI / 2 - 0.12, 0, 0] }, () => o.halka(w * 0.105, w * 0.034, w * 0.034, { mal: demir, ag, dil: 18, enaz: 8, enCok: 1 }));
}
// Sırttaki küçük kanat: iki yaprak üst üste katlı, yanda üç menteşe topuzu
export function kapiKatli(o, { w = 0.31, h = 0.52, kal = 0.026, ag } = {}) {
  o.yer({ p: [0, 0, -kal * 0.62] }, () => kapiYapragi(o, w, h, kal, { ag })); if (o.sev < 3) o.yer({ p: [0.004, -0.004, kal * 0.62], r: [0, Math.PI, 0] }, () => kapiYapragi(o, w * 0.985, h * 0.985, kal, { ag, sade: true }));
  if (!o.sev) for (const y of [-0.34, 0, 0.34]) o.boru([[w / 2 + 0.004, y * h - 0.026, 0, 0.0105], [w / 2 + 0.004, y * h + 0.026, 0, 0.0105]], { dil: 10, enaz: 5, mal: demir, ag, ref: [0, 0, 1], kapak: [1, 1] });
}
// Tam boy: iki yaprak yan yana açık. Orijin arkadaki tutamağın ortası, ön yüz -z
export function kapiTam(o, { ag } = {}) {
  const { en, boy, kal } = KAPI_BOY, w = en / 2 - 0.004, z = -0.075; for (const s of [-1, 1]) o.yer({ p: [s * (w / 2 + 0.003), 0, z] }, () => kapiYapragi(o, w, boy, kal, { ag, don: s, tokmak: s > 0 }));
  if (o.sev > 1) return; for (const y of [-0.5, 0, 0.5]) o.yer({ p: [0, y, z + kal / 2] }, () => o.blok(0.17, 0.07, 0.016, { mal: demir, ag, pah: 0.004 })); for (const y of [-0.42, 0.42]) o.yer({ p: [0, y, z + kal / 2 + 0.004] }, () => o.blok(en * 0.94, 0.085, 0.022, { mal: meseA, ag, pah: 0.005 })); // arka kuşaklar
  o.boru([[0, -0.13, z + kal / 2, 0.011], [0, -0.115, -0.006, 0.013], [0, -0.08, 0, 0.0155], [0, 0.08, 0, 0.0155], [0, 0.115, -0.006, 0.013], [0, 0.13, z + kal / 2, 0.011]], { dil: 10, mal: demir, ag, ref: [1, 0, 0] }); if (!o.sev) o.boru([-0.07, -0.05, -0.03, -0.01, 0.01, 0.03, 0.05, 0.07].map((y, i) => [0, y, 0, i % 2 ? 0.0195 : 0.018]), { dil: 12, mal: deri, ag, ref: [1, 0, 0], kapak: [1, 1] });
}
const _g = {};
export function kapiGeometrisi(sev = 1) { if (_g[sev]) return _g[sev]; const o = new Orucu(sev); o.kemikler = { s: 0 }; o.esleme = {}; kapiTam(o, { ag: 's' }); return (_g[sev] = o.bitir(false)); }
// Sırttaki kanat hale3 kemiğine bağlıdır: kemik küçülünce kaybolur (yeni örgü gerekmez)
export const kapiSirtta = (ajan, acik = true) => { if (ajan.kimlik === 'siper') ajan.kemik.hale3.scale.setScalar(acik ? 1 : 0.0001); };
// Elde tam boy kanat: yan 'L' | 'R'. Döner { ag, birak() }
export function kapiTak(ajan, yan = 'L', sev = 1) { const m = new THREE.Mesh(kapiGeometrisi(sev), ajan.mal), y = yan === 'L' ? 1 : -1; m.position.set(y * 0.03, -0.085, 0); m.rotation.set(-Math.PI / 2, 0, 0); /* ön yüz yumruğun baktığı yöne; tutamak avuçta dik */ m.castShadow = true; ajan.baglanti['avuc' + yan].add(m); kapiSirtta(ajan, false); return { ag: m, birak() { m.removeFromParent(); kapiSirtta(ajan, true); } }; }
