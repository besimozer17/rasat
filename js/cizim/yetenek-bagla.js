// Yetenek dünyasının (js/sim/yetenek) olaylarını efekt motoruna (js/yefekt) ve seslerine bağlar.
// Uçuş canlı sim mermisini izler; temas anında karakterin asıl efekti ilgili aşamadan başlatılır. Yarıçap ve süre hep sim'den gelir.
import * as THREE from 'three';
import { BARUT, bulutIzi, efekt as yefekt, YETENEK } from '../yefekt/yetenekler.js';
import '../yefekt/cakin.js';
import '../yefekt/tutsu.js';
import { ses as yses } from '../yefekt/ses.js';
import { hatAcikMi } from '../sim/yetenek/cakin.js';
import { elKureBoya } from '../yefekt/nesne.js';
import { GeriBildirim } from '../arayuz/geri-bildirim.js';
import { Onizleme } from './onizleme.js';
import { HaritaHedef } from './harita-hedef.js';
import { DURUM } from '../sim/yetenek/durum.js';
import { YETENEK_DUGME } from '../sim/yetenek/girdi.js';
import { DUGME } from '../sim/girdi.js';

// --- oyunun ek tanımları (tablo.js'teki yeteneklere eklenmez, ad kalıbı <karakter>_<iş>)
const YAN_DIS = 4.3; // yanında bekleyen cisim: başkasının omzunda, kendi ekranındakinin bu kadar katı
const EK = {
  // canlı nesneyi izler: sec.canli() -> [x,y,z] | null, sec.nesne: n_ türü, sec.iz: kuyruk kalınlığı, sec.don: dönüş hızı, sec.yatay: yaw döndürür
  izle(e) {
    const s = e.sec, IZ = []; let son = s.canli() || e.k, g = s.yan ? 0 : null /* yanında bekleyen cismin gücü; null: uçuyor */, uc = s.yan ? 0.3 : 1 /* fırlayınca asıl boyuna büyür */, donT = 0, ya = e.aci, yp = 0, once = [...son]; const yer = () => (son = s.canli() || son);
    e.sur(0, 1e6, (k, tl, dt) => { donT += dt; const p = yer(); { const x = p[0] - once[0], y = p[1] - once[1], z = p[2] - once[2], u = Math.hypot(x, z); if (u + Math.abs(y) > 0.02) { ya = Math.atan2(-x, -z); yp = Math.atan2(y, u); once = [...p]; } } if (g === null && s.yan) uc = Math.min(1, uc + dt * 2); if (!IZ.length || Math.hypot(p[0] - IZ[0][0], p[1] - IZ[0][1], p[2] - IZ[0][2]) > 0.02) IZ.unshift([...p]); else if (IZ.length > 1) IZ.pop(); if (IZ.length > 24) IZ.length = 24; g = s.yan ? s.yan() : null;
      if (g !== null) { if (IZ.length > 1) IZ.length = 1; } else if (s.par !== 0) { if (e.R() < dt * 16) e.pc(p, [0, 0, 0], { omur: 0.14, b0: s.par || 0.45, b1: (s.par || 0.45) * 0.8, tip: 0, c0: e.c.a.map((q) => q * 0.4), eki: 1 }); /* zayıf hale: cismin biçimini örtmez */ if (e.R() < dt * 24) e.pc(p, [e.r(-0.6, 0.6), e.r(-0.3, 0.8), e.r(-0.6, 0.6)], { omur: 0.45, b0: 0.08, b1: 0.02, tip: s.kop ?? 0, c0: e.c.p, c1: e.c.a, eki: s.kop === 4 ? 0 : 1, g: -1, donH: 5 }); } });
    if (s.nesne) e.parca('n_' + s.nesne, 0, 1e6, (a, u) => { u.uC3.value.set(1, 1, 1); u.uK.value = 1; }, (a) => { if (g !== null) return e.m.matris(a, 0, son[0], son[1], son[2], 0.35 + 0.25 * Math.sin(donT * 1.1), donT * 1.6, 0.2 * Math.sin(donT * 0.8), s.yb * g + 1e-4); const d = s.don ? donT * s.don : 0; if (s.bak) return e.m.matris(a, 0, son[0], son[1], son[2], yp, ya, 0, uc * (s.boy || 1.2)); e.m.matris(a, 0, son[0], son[1] + (s.yuk || 0), son[2], s.yatay ? 0 : d, s.yatay ? s.yatay() : e.aci, s.yatay ? 0 : d * 0.6, uc * (s.boy || 1.2)); });
    else if (s.kure) e.parca('elkure', 0, 1e6, (a) => elKureBoya(a, ...s.kure), (a) => { a.position.set(...son); a.scale.setScalar((s.boy || 0.16) / 0.03); });
    else e.kure('enerji', 0, 1e6, () => son, (o) => { o.scale.setScalar(g !== null ? s.yb * g + 1e-4 : uc * (s.boy || 0.3)); });
    if (s.yan) for (const y of [0, 1]) e.parca('serit', 0, 1e6, (a, u) => { e.boya(a, e.c.a, e.c.p, [1, 1, 1]); }, (a, u, k, tl) => { a.visible = g !== null; if (g === null) return; u.uKal.value = 0.005 * g; const N = u.uN.value, r = (0.038 + 0.006 * y) * g; for (let i = 0; i < 24; i++) { const w = tl * (y ? -2.4 : 3.1) - i * 0.16, x = Math.cos(w) * r, z = Math.sin(w) * r, eg = (y ? 0.5 : -0.35) + 0.2 * Math.sin(tl * 0.9); N[i].set(son[0] + x, son[1] + z * eg, son[2] + z); } u.uA.value = Math.min(1, 0.9 * g); }); // telekinezi: cismin çevresinde dönen iki ince ışık teli
    if (s.bulut) e.yay(0, 1e6, 46, () => bulutIzi(e, son));
    if (s.iz !== 0) e.parca('serit', 0, 1e6, (a, u) => { u.uKal.value = s.iz || 0.26; if (s.nesne === 'mini' || s.nesne === 'bomba') e.boya(a, ...BARUT); else e.boya(a); }, (a, u) => { const N = u.uN.value; a.visible = g === null; for (let i = 0; i < 24; i++) { const q = IZ[Math.min(i, IZ.length - 1)] || son; N[i].set(q[0], q[1], q[2]); } });
  },
  patlat(e) { e.asama('patlama', 0);
    if (e.sec.parca) { // parçalı bomba: 2 = ana gövde, 1 = havada ayrı ayrı patlayan parça
      const B = e.sec.parca === 2, h = e.h, r = B ? 2.7 : 1.9; e.patla(0, h, r, { guc: B ? 1.5 : 1, top: BARUT, is: [.06, .045, .04], boya: [.10, .07, .06], halka: 0, leke: B ? 4 : 0, omur: B ? .85 : .6, toz: B ? 14 : 0 });
      e.sac(0, B ? 34 : 18, [h[0], h[1] + .3, h[2]], { tip: 1, omur: B ? .9 : .6, b0: .035, b1: .008, uz: .06, h0: 5, h1: B ? 15 : 11, sur: 1.6, g: -11, c0: [1.6, 1.1, .5], c1: [.9, .22, .03], eki: 1, alt: -.4, yer: h[1] - (B ? 0 : 3) });
      e.ses('patla', 0, h, { guc: B ? 1 : .7 }); e.sars(0, h, B ? .6 : .32); return; } e.patla(0, e.h, e.sec.r || 3, { guc: e.sec.guc ?? 1 }); e.ses('patla', 0, e.h, { guc: e.sec.guc ?? 1 }); e.sars(0, e.h, 0.6 * (e.sec.guc ?? 1)); },
  kirilma(e) { const h = e.h; e.ses('kir', 0, h, { guc: 0.8 }); e.sac(0, 34, h, { tip: 4, omur: 0.9, b0: 0.18, b1: 0.05, h0: 1.2, h1: 4.5, g: -8, c0: e.c.p, c1: e.c.a, eki: 0.1, donH: 10, alt: -1, yr: 0.3 }); e.an(0, () => e.pc(h, [0, 0, 0], { tip: 5, omur: 0.4, b0: 0.4, b1: 2.2, c0: e.c.p, c1: e.c.a, eki: 0.7 })); },
  bicak(e) { const a = e.sec.a, b = e.sec.b, u = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), t = Math.min(0.35, u / 95); e.ses('bicak', 0, a); e.ses('sapla', t, b); e.mermi(0, t, (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], { nesne: 'bicak', iz: 0.2, izT: 0.12, par: 0.35, b: 1.1 }); e.sac(t, 12, b, { tip: 0, omur: 0.35, b0: 0.09, b1: 0.02, h0: 1.5, h1: 4, c0: e.c.p, c1: e.c.a, eki: 1, alt: -1 }); },
  // yetenek elden çıkarken: ışık patlaması, basınç halkası, kıvılcım + toz
  atis(e) { const h = e.h, y = e.y; e.an(0, () => { e.pc(h, [0, 0, 0], { tip: 6, omur: 0.13, b0: 0.35, b1: 0.8, c0: e.c.p, eki: 1 }); e.pc(h, [0, 0, 0], { tip: 0, omur: 0.2, b0: 0.6, b1: 0.25, c0: e.c.a, eki: 1 }); for (let i = 0; i < 16; i++) e.pc(h, [y[0] * e.r(1, 6) + e.r(-1.4, 1.4), y[1] * 3 + e.r(-0.6, 1.8), y[2] * e.r(1, 6) + e.r(-1.4, 1.4)], { tip: i % 3 ? 1 : 3, omur: i % 3 ? 0.4 : 0.7, b0: i % 3 ? 0.04 : 0.16, b1: i % 3 ? 0.01 : 0.4, uz: i % 3 ? 0.04 : 0, c0: e.c.p, c1: e.c.a, eki: i % 3 ? 1 : 0, g: i % 3 ? -5 : 0, sur: 2 }); }); e.isikYer(0, 0.45, [h[0], e.k[1], h[2]], 2.6, 1); },
  sonme(e) { e.sac(0, 9, e.h, { tip: 0, omur: 0.5, b0: 0.05, b1: 0.01, h0: 0.2, h1: 0.7, g: 0.8, c0: e.c.p, c1: e.c.a, eki: 1 }); }, // kullanılmayan cisim yanında söner
  // Poyraz'ın C, Q, E'si ve Vektör'ün fırlatışı: ışık ve kıvılcım yerine küçük bir hava üflemesi
  nefes(e) { const h = e.h, y = e.y; e.an(0, () => { for (let i = 0; i < 7; i++) e.pc(h, [y[0] * e.r(1, 3.5) + e.r(-.7, .7), e.r(-.2, .8), y[2] * e.r(1, 3.5) + e.r(-.7, .7)], { tip: 3, omur: e.r(.25, .5), b0: .06, b1: .26, c0: e.c.d[2], c1: e.c.d[1], eki: 0, sur: 3, donH: 1 }); }); },
  // atılma hazırken bacakta ve sırtta dolanan rüzgâr; sec.guc() 0-1: süre biterken titrer
  hazir(e) {
    const q = () => e.sec.izle(), G = () => e.sec.guc(); e.halkalar(0, 1e6, 4, (i, k, tl) => { const p = q(), f = (tl * 0.85 + i / 4) % 1; return [p[0], p[1] + 0.08 + f * 0.85, p[2], Math.PI / 2 + 0.16 * Math.sin(tl * 2.6 + i * 1.9), 0.16 * Math.cos(tl * 2.2 + i), 0, (0.46 - 0.16 * f) * Math.min(1, f * 6) * Math.min(1, (1 - f) * 5) + 0.001]; }, { kal: 0.05, a: () => 0.95 * G() });
    for (const s of [0, Math.PI]) e.parca('serit', 0, 1e6, (a, u) => { u.uKal.value = 0.075; e.boya(a, e.c.a, e.c.v, [1, 1, 1]); }, (a, u, k, tl) => { const p = q(), N = u.uN.value; for (let i = 0; i < 24; i++) { const f = i / 23, w = s + tl * 5 - f * 6.5, r = 0.4 - 0.1 * f; N[i].set(p[0] + Math.cos(w) * r, p[1] + 1.55 - f * 1.45, p[2] + Math.sin(w) * r); } u.uA.value = 0.85 * G(); });
    e.yay(0, 1e6, 26, () => { if (e.R() > G()) return; const p = q(), a = e.r(0, 6.28), r = e.r(0.25, 0.5); e.pc([p[0] + Math.cos(a) * r, p[1] + e.r(0.05, 0.9), p[2] + Math.sin(a) * r], [-Math.sin(a) * 1.6, e.r(0.8, 2.2), Math.cos(a) * 1.6], { tip: 1, omur: 0.4, b0: 0.03, b1: 0.006, uz: 0.13, c0: [1, 1, 1], c1: e.c.v, eki: 0.8, eks: [p[0], p[2], 4] }); });
  },
  // yavaşlatılanın bacaklarından dökülen buz kırıkları ve soğuk buğu (bacaklardaki buz kabuğu gövde malzemesindedir)
  buz(e) { e.yay(0, 1e6, 11, () => { const p = e.sec.izle(), a = e.r(0, 6.28), k = e.R() < 0.5; e.pc([p[0] + Math.cos(a) * 0.2, p[1] + e.r(0.1, k ? 0.5 : 0.25), p[2] + Math.sin(a) * 0.2], [Math.cos(a) * 0.5, k ? e.r(0.4, 1.2) : 0.15, Math.sin(a) * 0.5], k ? { tip: 4, omur: 0.6, b0: 0.07, b1: 0.03, c0: [0.86, 0.98, 1], c1: [0.4, 0.72, 0.84], eki: 0, g: -7, donH: 7, yer: p[1] + 0.02 } : { tip: 3, omur: 0.9, b0: 0.12, b1: 0.34, c0: [0.8, 0.94, 0.98], c1: [0.5, 0.72, 0.8], eki: 0 }); }); },
  bugu(e) { const { a, v, u } = e.sec; e.an(0, () => { for (let s = 1.6; s < u; s += 0.8 + s * 0.03) e.pc([a[0] + v[0] * s, a[1] + v[1] * s, a[2] + v[2] * s], [e.r(-0.12, 0.12), e.r(0, 0.2), e.r(-0.12, 0.12)], { tip: 3, omur: e.r(0.5, 0.9), b0: 0.03 + s * 0.002, b1: 0.16 + s * 0.006, c0: [0.8, 0.8, 0.78], c1: [0.55, 0.56, 0.58], eki: 0.2 }); }); },
  // sersemleyenin başında dönen yıldızlar: herkese görünür, etki sürdükçe
  yildiz(e) { e.sur(0, 12, () => { if (!e.sec.surer()) return; const k = e.sec.izle(); for (let i = 0; i < 5; i++) { const a = e.t * 6 + i * 1.2566; e.pc([k[0] + Math.cos(a) * 0.42, k[1] + e.sec.boy + 0.05 * Math.sin(e.t * 9 + i), k[2] + Math.sin(a) * 0.42], [0, 0, 0], { tip: 6, omur: 0.09, b0: 0.2, b1: 0.14, c0: [1, 0.9, 0.45], c1: [1, 0.7, 0.2], eki: 1 }); } }); },
  // yerel oyuncunun ekranı: değerler her karede sim etkilerinden okunur (sec.oku() -> {uKor, uSer, ...})
  durum(e) { e.sur(0, 1e9, () => { const d = e.sec.oku(); for (const k in d) if (d[k] > 0) e.m.ekranYaz(k, d[k]); }); },
};
for (const k of ['poyraz', 'kor', 'fitil', 'vektor', 'esik', 'maresal', 'mercan', 'perde', 'yas', 'omurgakiran', 'tebdil', 'cakin', 'tutsu']) for (const i in EK) yefekt.tanimlar[k + '_' + i] = { kur: EK[i], p: {} };

// mermi türü -> uçuş görünüşü
const UCUS = {
  canta: { nesne: 'canta', don: 7, boy: 1.15, iz: 0.24 }, /* yb: yanında beklerken ölçek; kendi ekranında yüksekliğin en çok %9'u */ capa: { nesne: 'capa', don: 2.2, iz: 0.2, boy: 1.5, yb: 0.19 }, cekim: { yb: 0.23, nesne: 'girdap', don: 5, iz: 0.2, boy: 1.25 }, roketatar: { nesne: 'roket', bak: 1, iz: 0.55, par: 1.1, boy: 1.35 }, parcali: { nesne: 'bomba', don: 9, iz: 0.2 }, altBomba: { nesne: 'mini', don: 11, iz: 0.34, par: 0.9, boy: 1.9 },
  flas: { yb: 0.16, nesne: 'suzgec', bak: 1, iz: 0.24, kop: 4 }, yavas: { nesne: 'jeod', don: 6, iz: 0.26, kop: 4, boy: 1.5 }, guc: { nesne: 'verici', don: 0, iz: 0.22 }, duman: { kure: ['poyraz', 'c'], boy: 0.17, iz: 0, par: 0, bulut: 1 }, ates: { kure: ['kor', 'q'], boy: 0.18, iz: 0.38, par: 0.6, kop: 2 }, kaldir: { yb: 0.029, boy: 0.42, iz: 0.5, par: 1.2 }, agit: { nesne: 'agit', bak: 1, boy: 1.2, iz: 0.5, par: 0.5, kop: 3 }, aynaKirigi: { nesne: 'ayna', don: 14, iz: 0.22, kop: 4, boy: 1.4 },
  sarsinti: { nesne: 'sarj', don: 13, iz: 0.34, par: 1.1, kop: 1, boy: 1.5 }, curume: { nesne: 'buhurdan', don: 5, iz: 0.42, par: 0.5, kop: 3, boy: 1.35 },
};
// Vektör'ün yanında bekleyen cisimler, kendi ekranında: göz uzayında (16:9, 71°) sol altta küçük yay; can çubuğu, küçük harita ve nişan çevresi boş kalır
const YAN_EKRAN = [[-0.48, -0.355, -0.76], [-0.56, -0.27, -0.76], [-0.66, -0.20, -0.76], [-0.78, -0.155, -0.76]];
const _v = new THREE.Vector3(), yonu = (yaw) => [-Math.sin(yaw), 0, -Math.cos(yaw)];
// Atılma penceresi: etki kaydı {kalan, sure}; güç son 1,5 sn'de yumuşakça titreyip söner
const atilmaHazir = (o) => o.etkiler.find((q) => q.tur === 'atilmaHazir'), hazirGucu = (z) => Math.min(1, (z.sure - z.kalan) * 3) * (z.kalan > 1.5 ? 1 : (0.35 + 0.4 * z.kalan / 1.5) + 0.25 * Math.sin(z.kalan * 15));
// Sersemlik: ilk 0,3 sn sert vuruş, sonra süreye orantılı yayılarak azalır (süre uzasa da biçim aynı)
const sersemGucu = (e) => { const S = e.sure || e.kalan, t = Math.max(0, S - e.kalan); return Math.min(1, e.kalan / 0.35) * (0.5 + 0.5 * Math.pow(Math.max(0, e.kalan / S), 0.7) + 0.8 * Math.exp(-Math.max(0, t - 0.12) / 0.12)); };
const ON_SES = { roketatar: 'atar', ates: 'atar' };
// yetenek kimliği -> yanan zemin efekti ve özel mermi görünüşü (yetenek başka karaktere geçerse yalnız burası değişir)
const ATES_EFEKT = { yakiciBomba: 'maresal_q', atesKuresi: 'kor_q' }, UCUS_YETENEK = { kavisliFlas: { nesne: 'hilal', don: 5, iz: 0.28, par: 0.45, kop: 0, boy: 1.1 }, yakiciBomba: { nesne: 'yakici', don: 12, iz: 0.24, kop: 2 } };

export class YetenekBagi {
  // o: {sahne: THREE.Scene, r, kam, dunya: () => YetenekDunyasi, ben: 1, ajan: {kopyaEkle, kopyaSil}}
  constructor(o) { Object.assign(this, o); this.atis = new Map(); this.ucus = new Map(); this.gudum = new Map(); /* mermi -> {no, yuva, kip, yan: bekliyor, bas, kayma} */ this.alan = new Map(); this.kisi = new Map(); this.robot = new Map(); this.ruh = new Map(); this.sutun = []; yefekt.bagla(this.sahne, this.r, this.kam); yefekt.ses = yses; this.f = 0; this.tep = 0; this.tepZ = 0; this.on = new Onizleme(this.sahne); this.geriB = new GeriBildirim({ dunya: this.dunya, ben: this.ben, cal: (tip, guc = 0.8) => yses.cal(tip, null, null, { guc }) }); }
  temizle() { this.geriB.temizle(); this.on.gizle(); this.tep = this.tepZ = 0; yefekt.temizle(); for (const m of [this.atis, this.ucus, this.gudum, this.alan, this.kisi, this.robot, this.ruh]) m.clear(); this.sutun.length = 0; this.dur = null; }
  kar(no) { return this.dunya().oyuncu(no)?.karakter || 'poyraz'; }
  takim(no) { return this.dunya().oyuncu(no)?.takim === this.dunya().oyuncu(this.ben)?.takim ? 'dost' : 'dusman'; }
  yuva(ornek, no) { const a = this.atis.get(ornek); return a ? a.yuva.toLowerCase() : null; }
  ayak(no) { const h = this.dunya().oyuncu(no).h; return [h.x, h.y, h.z]; }
  // k: kullanan oyuncu no; sec: efekt seçenekleri
  oynat(id, no, sec) { const o = this.dunya().oyuncu(no); return yefekt.oynat(this.sahne, id, { konum: this.ayak(no), yon: yonu(o.yaw), takim: this.takim(no), tohum: 1, ekran: false, ...sec }); }
  sesCal(tip, no, konum, o) { yses.cal(tip, this.kar(no), konum, o); }
  kimlik(o) { return this.atis.get(o.kok)?.yetenek ?? this.dunya().oyuncu(o.sahip)?.set?.Q?.id; } // olayı doğuran yetenek
  izleyici(no) { return () => this.ayak(no); }

  olaylar(l) { for (const o of l) { try { this[o.tip]?.(o); } catch (h) { console.error('yetenek efekti', o.tip, h); } } if (this.sutun.length) this.sutunlar(); this.geriB.olaylar(l); }

  kusanildi(o) { this.sesCal(o.yuva === 'X' && o.yetenek !== 'haritaIsinlanma' ? 'ulti' : 'kusan', o.oyuncu, [...this.ayak(o.oyuncu)]); }
  atildi(o) {
    this.atis.set(o.ornek, o); if (this.atis.size > 80) this.atis.delete(this.atis.keys().next().value);
    const ben = o.oyuncu === this.ben, no = o.oyuncu, h = this.dunya().oyuncu(no), v = yonu(h.yaw), ulti = o.yuva === 'X';
    { const p = ben ? [h.h.x + v[0] * 0.75 - v[2] * 0.22, h.h.y + 1.25, h.h.z + v[2] * 0.75 + v[0] * 0.22] : [h.h.x + v[0] * 0.5, h.h.y + 1.3, h.h.z + v[2] * 0.5]; const bekler = h.set[o.yuva]?.bekle > 0; if (!bekler) this.oynat(this.kar(no) + (this.kar(no) === 'poyraz' && !ulti ? '_nefes' : '_atis'), no, { hedef: p }); this.sesCal('agirlik', no, ben ? null : p, { guc: ulti ? 1.1 : ben ? 0.8 : 0.6 }); }
    if (o.yetenek === 'golgeDumani' || o.yetenek === 'haritaDumani') this.sesCal('golge', no, ben ? null : this.ayak(no), { sure: 0.6, guc: 0.8 });
    if (ben) { this.tep += ulti ? 0.05 : 0.028; this.tepZ += (o.ornek % 2 ? 1 : -1) * 0.014; yefekt.sarsinti([this.kam.position.x, this.kam.position.y, this.kam.position.z], ulti ? 0.6 : 0.34); }
    if (o.yetenek === 'canPayi') this.tut('pay' + no, this.oynat('tutsu_c', no, { izle: this.izleyici(no), kendi: ben, yaw: () => this.dunya().oyuncu(no).yaw, sure: h.set.C.sure, ekran: ben })); if (o.yetenek === 'buhur') this.sesCal('golge', no, ben ? null : this.ayak(no), { sure: 0.6, guc: 0.8 });
    if (o.yetenek === 'ruhIcme') this.kisi.set('ic' + no, this.oynat('yas_e', no, { izle: this.izleyici(no), ekran: ben }));
  }
  mermiDogdu(o) {
    const kar = this.kar(o.sahip), q = UCUS[o.tur] || {}, y = UCUS_YETENEK[this.kimlik(o)] || q; if (!o.bekleyen && o.tur !== 'altBomba') this.sesCal(ON_SES[o.tur] || 'firlat', o.sahip, [o.x, o.y, o.z]);
    { const S = this.dunya().oyuncu(o.sahip)?.set || {}, y = o.yuva || ['C', 'Q', 'E', 'X'].find((k) => S[k]?.son === o.tur), kip = S[y]?.mermi?.kavis?.kip; if (kip || o.bekleyen) this.gudum.set(o.mermi, { no: o.sahip, yuva: y, kip, yan: !!o.bekleyen, bas: performance.now(), kayma: null }); }
    const elden = o.tur === 'duman' && o.sahip === this.ben ? _v.set(0.2, -0.12, -0.35).applyQuaternion(this.kam.quaternion).toArray() : null; // kendi ekranında bulut avuçtan ayrılır, sonra gerçek yoluna oturur
    let bipT = 0; const canli = () => { const m = this.dunya().mermiler.find((p) => p.no === o.mermi); if (!m) return null;
      if (o.tur === 'canta' && m.omur) { const kal = m.omur - m.yas, u = this.ucus.get(o.mermi); if (kal < 1.6 && m.yas - bipT > 0.08 + kal * 0.2) { bipT = m.yas; yses.cal('bip', kar, [m.x, m.y, m.z], { guc: 0.8 }); } if (u && kal < 1.6) u.sec.boy = 1.15 + 0.35 * Math.max(0, 1 - (m.yas - bipT) * 7) + 0.25 * (1 - kal / 1.6); } /* süre biterken hızlanan bip, atan gövde */
      if (this.gudum.get(o.mermi)?.bas && o.bekleyen) return this.yanYer(o.mermi, m);
      const f = elden ? Math.max(0, 1 - m.yas / 0.22) ** 2 : 0; return f ? [m.x + elden[0] * f, m.y + elden[1] * f, m.z + elden[2] * f] : [m.x, m.y, m.z]; };
    this.ucus.set(o.mermi, this.oynat(kar + '_izle', o.sahip, { konum: [o.x, o.y, o.z], ...y, boy: y.boy || 1.2, yan: o.bekleyen ? () => this.yanGuc(o.mermi) : null, canli, yatay: y.yatay ? () => Math.atan2(-o.vx, -o.vz) : undefined }));
  }
  mermiYon(o) {
    if (!o.vx && !o.vy && !o.vz) { this.gudum.delete(o.mermi); const u = this.ucus.get(o.mermi); if (u) { u.sec.don = (u.sec.don || 6) * 2.5; u.sec.par = 0.95; yses.cal('guclen', u.karakter, [o.x, o.y, o.z], { guc: 0.6 }); } return; } // durdu, açılmaya hazırlanıyor
    const y = this.gudum.get(o.mermi); if (o.firladi && y) { y.yan = false; y.firT = performance.now(); if (y.son) y.kayma = [y.son[0] - o.x, y.son[1] - o.y, y.son[2] - o.z]; this.oynat(this.kar(y.no) + '_nefes', y.no, { hedef: y.son || [o.x, o.y, o.z] }); if (y.no === this.ben) { this.tep += 0.022; yefekt.sarsinti(this.kam.position.toArray(), 0.3); } }
    this.dunya().mermiler.find((m) => m.no === o.mermi) && yses.cal('firlat', 'poyraz', [o.x, o.y, o.z], { guc: 0.7 });
  }
  yanindaBitti(o) { if (o.neden === 'atildi') this.dunya().oyuncu(o.oyuncu).ikinciGor = { yuva: o.yuva }; else { const y = this.gudum.get(o.mermi); if (y?.son) yefekt.oynat(this.sahne, 'vektor_sonme', { hedef: y.son, ekran: false }); } }
  // Bekleyen cismin gücü: 0-1; çağrılınca büyür, son 1,5 sn'de titreyip solar. Uçarken null
  yanGuc(no) { const y = this.gudum.get(no); if (!y?.yan) return null; const e = this.dunya().oyuncu(y.no)?.etkiler.find((q) => q.tur === 'yanindaHazir' && q.anahtar === y.yuva), k = e ? e.kalan : 9, a = Math.min(1, (performance.now() - y.bas) / 350); return (y.no === this.ben ? Math.tan(this.kam.fov * Math.PI / 360) / 0.71 : YAN_DIS) * (1 - (1 - a) ** 3) * (k > 1.5 ? 1 : 0.6 + 0.4 * k / 1.5 + 0.09 * Math.sin(k * 17)); }
  // Kendi ekranında göz uzayında, başkalarında omuz yanında; ikisi de yavaşça süzülür. Fırlayınca görünen yerinden gerçek yoluna kayar
  yanYer(no, m) {
    const y = this.gudum.get(no); if (!y) return [m.x, m.y, m.z]; const t = performance.now();
    if (!y.yan) { const f = y.kayma ? Math.max(0, 1 - (t - y.firT) / 220) ** 2 : 0; return f ? [m.x + y.kayma[0] * f, m.y + y.kayma[1] * f, m.z + y.kayma[2] * f] : [m.x, m.y, m.z]; }
    const g = this.yanGuc(no) / (y.no === this.ben ? 1 : YAN_DIS), a = t / 1000 + y.yuva.charCodeAt(0), tit = g < 0.99 && t - y.bas > 400 ? 0.0025 : 0, s = [Math.sin(a * 1.3) * 0.006 + Math.sin(a * 31) * tit, Math.sin(a * 1.9) * 0.008 - 0.2 * (1 - Math.min(1, (t - y.bas) / 350)) ** 3, Math.cos(a * 1.1) * 0.006];
    if (y.no === this.ben) { let i = 0; for (const [k, q] of this.gudum) { if (k === no) break; if (q.yan && q.no === this.ben) i++; } const h = YAN_EKRAN[Math.min(i, 3)]; y.yer ||= [...h]; for (let j = 0; j < 3; j++) y.yer[j] += (h[j] - y.yer[j]) * 0.12; const f = Math.tan(this.kam.fov * Math.PI / 360) / 0.71, en = f * Math.min(1, this.kam.aspect / 1.778); _v.set(y.yer[0] * en + s[0], y.yer[1] * f + s[1], y.yer[2] + s[2]).applyQuaternion(this.kam.quaternion).add(this.kam.position); return (y.son = _v.toArray()); }
    return (y.son = [m.x + s[0] * 5, m.y + s[1] * 5, m.z + s[2] * 5]);
  }
  mermiSekti(o) { if (this.ucus.get(o.mermi)?.karakter === 'cakin') { yses.cal('simsek', 'cakin', [o.x, o.y, o.z], { guc: 0.45 }); return; } yses.cal('sek', 'poyraz', [o.x, o.y, o.z], { guc: 0.8 }); }
  mermiCarpti(o) {
    this.gudum.delete(o.mermi); const u = this.ucus.get(o.mermi), kar = u?.karakter || 'poyraz';
    if (o.neden === 'yapisti') { yses.cal('yapis', kar, [o.x, o.y, o.z]); if (u) { u.sec.don = 0; } return; }
    u?.durdur(); this.ucus.delete(o.mermi); if (o.neden === 'kirildi') yefekt.oynat(this.sahne, kar + '_kirilma', { hedef: [o.x, o.y, o.z], ekran: false });
  }
  nesneKirildi() {}
  yer(x, y, z) { return this.dunya().carp.zemin(x, z, 0.05, y + 0.3)?.y ?? y; } // altındaki zemin
  tepe(x, y, z) { return Math.max(y, this.dunya().carp.zemin(x, z, 0.05, 60)?.y ?? y); } // o noktanın üstündeki en yüksek yüzey (çatı)
  patlama(o) {
    const no = o.sahip, p = [o.x, o.y, o.z], z = [o.x, this.yer(o.x, o.y, o.z), o.z], kar = this.kar(no);
    if (o.tur === 'flas') this.oynat(kar === 'vektor' ? 'vektor_q' : 'kor_e', no, { hedef: p, asamadan: 'flaş' });
    else if (o.tur === 'cekim') this.oynat('vektor_e', no, { hedef: z, asamadan: 'çekim', sure: 1, p: { r: o.r } });
    else if (o.tur === 'kaldirma') this.oynat('vektor_x', no, { hedef: z, asamadan: 'kaldırma', p: { r: o.r } });
    else if (o.tur === 'curume') this.oynat('tutsu_q', no, { hedef: z, asamadan: 'patlama', p: { r: o.r } });
    else if (o.tur === 'canta') this.oynat('fitil_q', no, { hedef: p, asamadan: 'patlama', p: { r: o.r } });
    else if (o.tur === 'roketatar') this.oynat('fitil_x', no, { hedef: z, asamadan: 'patlama', p: { r: o.r } });
    else if (o.tur === 'parcaliBomba') this.oynat(kar + '_patlat', no, { hedef: o.r > 5.3 ? z : p, r: o.r, parca: o.r > 5.3 ? 2 : 1 });
    else this.oynat(kar + '_patlat', no, { hedef: z, r: o.r, guc: o.tur === 'parcaliBomba' ? 0.9 : 1 });
  }

  alanOlustu(o) {
    const no = o.sahip, kar = this.kar(no), p = [o.x, o.y, o.z], sec = { hedef: p, sure: o.sure, tohum: o.tohum % 1e6, p: { r: o.r } }; let e = null;
    switch (o.tur) {
      case 'duman': { const y = kar === 'esik' ? 'esik_e' : kar === 'maresal' ? 'maresal_e' : kar === 'tutsu' ? 'tutsu_e' : 'poyraz_c'; const zy = this.yer(o.x, o.y, o.z); if (kar === 'maresal') sec.ust = this.tepe(o.x, o.y, o.z); sec.by = Math.min(o.y - zy, o.r * 0.9); sec.hedef = [o.x, o.y - sec.by, o.z]; // çember ve hale zeminde, gövde sim'in merkezinde
        e = this.oynat(y, no, { ...sec, asamadan: 'açılma', geri: o.gecikme || 0, p: { r: o.r, ...(y !== 'poyraz_c' && o.gecikme ? { ucus: o.gecikme } : {}) } }); break; }
      case 'ates': e = this.oynat(ATES_EFEKT[this.kimlik(o)] || 'maresal_q', no, { ...sec, asamadan: 'tutuşma' }); break;
      case 'yavas': e = this.oynat('mercan_q', no, { ...sec, asamadan: 'yayılma' }); break;
      case 'guc': e = this.oynat('maresal_c', no, { ...sec, asamadan: 'kurulum' }); break;
      case 'agit': sec.hedef = [o.x, this.yer(o.x, o.y, o.z), o.z]; e = this.oynat('yas_c', no, { ...sec, asamadan: 'yapıştı' }); break;
      case 'perde': e = this.oynat('perde_x', no, { ...sec, asamadan: 'sınır çiziliyor', dostlar: [], ekran: false }); break;
      case 'dalga': e = this.oynat('esik_q', no, { ...sec, hedef: undefined, sure: undefined, yon: o.yon, asamadan: 'dalga', p: { ucus: o.uzunluk / o.hiz, m: o.uzunluk, r: o.rSon } }); break;
      case 'nabiz': e = this.oynat('perde_e', no, { ...sec, sure: undefined, konum: p, asamadan: 'nabız dalgası', dusmanlar: [], p: { ucus: o.sure, r: o.r } }); break;
      case 'tehlike': e = this.oynat('maresal_x', no, { ...sec, ust: this.tepe(o.x, o.y, o.z), sure: o.sure - (o.sonme || 0), asamadan: 'hedefleme', p: { r: o.r, hazir: o.gecikme || 2 } }); break;
      case 'kristal': e = this.oynat('mercan_c', no, { ...sec, yon: yonu(o.yaw), sure: o.sure - o.t.buyume, buyume: o.t.buyume, kalinlik: o.t.kalinlik, asamadan: 'büyüme', p: { boy: o.t.parca * o.t.genislik, r: o.t.yukseklik, guc: Math.max(0, o.t.guclenme - o.t.buyume) } }); break;
      case 'akimDuvari': { const c = o.cekirdek, v = yonu(c.yaw), N = [[c.x, this.yer(c.x, c.y, c.z), c.z]]; e = this.oynat('cakin_c', no, { ...sec, konum: N[0], yon: v, yol: this.uzat(N, v, o.r, true), asamadan: 'akım', p: { yayil: o.r / o.hiz, r: o.yukseklik, m: o.r }, sure: Math.max(0.5, o.sure - o.r / o.hiz) }); e.duvar = { N, v, L: o.r, delip: true }; break; }
      case 'sarsinti': e = this.oynat('cakin_q', no, { ...sec, hedef: [o.x, this.yer(o.x, o.y, o.z), o.z], sure: undefined, asamadan: 'işaret', p: { r: o.r, hazir: o.gecikme || 1 } }); break;
      case 'atesDuvari': { // çekirdek ilerlerken yol canlı güncellenir
        const c = o.cekirdek, v = yonu(c.yaw); this.yol = null; const N = [[c.x, this.yer(c.x, c.y, c.z), c.z]]; e = this.oynat('kor_c', no, { ...sec, yon: v, yol: this.uzat(N, v, o.r), asamadan: 'yayılma', p: { yayil: o.r / o.hiz, r: o.yukseklik, boy: o.r }, sure: Math.max(1, o.sure - o.r / o.hiz) }); e.duvar = { N, v, L: o.r }; break; }
    }
    if (e) this.alan.set(o.alan, e);
  }
  uzat(N, v, L, delip = false) { // döşenen noktalar + kalan yolun düz tahmini. delip: engelin içinden geçen perde (Çakın) kesilmez, sandığın üstüne tırmanmaz
    const l = N.map((q) => [...q]); let u = 0; for (let i = 1; i < l.length; i++) u += Math.hypot(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2]); let s = l[l.length - 1];
    for (let k = L - u; k > 0.6; k -= 1) { const x = s[0] + v[0], z = s[2] + v[2], y0 = this.yer(x, s[1] + (delip ? 0.3 : 1), z), y = delip && Math.abs(y0 - s[1]) > 0.6 ? s[1] : y0; if (!delip && this.dunya().carp.dolu(x, z, 0.05, y + 0.1, y + 1)) break; s = [x, y, z]; l.push(s); }
    if (l.length < 2) l.push([s[0] + v[0] * 0.5, s[1], s[2] + v[2] * 0.5]); return l;
  }
  duvarNoktasi(o) {
    const e = this.alan.get(o.alan), d = e?.duvar; if (!d) return; const s = d.N[d.N.length - 1], x = o.x - s[0], z = o.z - s[2], u = Math.hypot(x, z); if (u > 0.05) d.v = [x / u, 0, z / u]; d.N.push([o.x, o.y, o.z]);
    const l = this.uzat(d.N, d.v, d.L, d.delip), U = [0]; for (let i = 1; i < l.length; i++) U.push(U[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][2] - l[i - 1][2])); const T = U[U.length - 1] || 1; let j = 0;
    e.duvarYolu.forEach((q, i) => { const h = T * i / 15; while (j < l.length - 2 && U[j + 1] < h) j++; const f = Math.min(1, (h - U[j]) / (U[j + 1] - U[j] || 1)); for (let n = 0; n < 3; n++) q[n] = l[j][n] + (l[j + 1][n] - l[j][n]) * f; });
    for (const is of e.isler) if (is.a?.u.uYol) { e.duvarYolu.forEach((q, i) => is.a.u.uYol.value[i].set(...q)); is.a.u.uL.value = T; }
  }
  alanKalkti(o) { const e = this.alan.get(o.alan); this.alan.delete(o.alan); if (e && !e.bitti && o.neden !== 'sure') o.neden === 'raunt' ? e.durdur() : e.bitir(); }
  parcaKirildi(o) { this.alan.get(o.alan)?.kir?.(o.i); }
  parcaGuclendi(o) { if (o.i === 0) { const e = this.alan.get(o.alan); if (e) yses.cal('guclen', 'mercan', e.h); } }

  hareketBasladi(o) {
    const no = o.oyuncu, ben = no === this.ben, izle = this.izleyici(no);
    if (o.tur === 'atilma') { const h = this.dunya().oyuncu(no); h.ikinciGor = { yuva: 'E' }; h.atilmaGor = { yon: o.yon, bit: performance.now() + 1000 * (h.set.E?.sure || 0.4) }; this.oynat('poyraz_e', no, { yon: [o.yon[0], 0, o.yon[1]], izle, ekran: ben, asamadan: 'atılma', p: { ucus: h.set.E?.sure || 0.4, m: h.set.E?.mesafe || 11 } }); }
    else if (o.tur === 'dikeySicrama') this.oynat('poyraz_q', no, { izle, ekran: ben, asamadan: 'sıçrama' });
    else if (o.tur === 'capa') this.oynat('vektor_c', no, { izle, ekran: ben, hedef: [o.x, o.y, o.z], asamadan: 'çekilme', geri: o.havada ? 0.35 : 0.2 });
  }
  atilmaHazirBitti(o) { this.birak('ruzgar' + o.oyuncu, 1); }
  geriKayit(o) { this.geri = { [o.oyuncu]: this.oynat('kor_x', o.oyuncu, { konum: [o.x, o.y, o.z], hedef: [o.x, o.y, o.z], sure: o.sure + 0.5, asamadan: 'işaret' }), yer: [o.x, o.y, o.z] }; }
  geriDondu(o) { this.geri?.[o.oyuncu]?.durdur(); }
  isinlandi(o) {
    const ben = o.oyuncu === this.ben;
    if (o.tur === 'kisa') this.oynat('esik_c', o.oyuncu, { konum: o.nereden, hedef: o.nereye, yon: [o.nereye[0] - o.nereden[0], 0, o.nereye[2] - o.nereden[2]], asamadan: 'parçalanma', ekran: ben });
    else if (o.tur === 'geriDonus') this.oynat('kor_x', o.oyuncu, { konum: o.nereye, hedef: o.nereden, sure: 0.1, asamadan: 'dağılma', ekran: ben });
  }
  golgeOlustu(o) { this.kisi.set('golge' + o.golge, this.oynat('esik_x', o.oyuncu, { hedef: [o.x, o.y, o.z], sure: o.sure, asamadan: 'kristal gölge (vurulabilir)', ekran: o.oyuncu === this.ben })); } // olay hazırlık bitince gelir
  golgeKalkti(o) { const e = this.kisi.get('golge' + o.golge); this.kisi.delete('golge' + o.golge); if (e && o.neden !== 'tamam') e.iptal?.(); }
  etkiBasladi(o) {
    if (o.tur === 'iyilesme' && this.atis.get(o.ornek)?.yetenek === 'iyilestirme') { const s = this.atis.get(o.ornek); this.oynat('mercan_e', s.oyuncu, { hedef: this.ayak(o.oyuncu), sure: o.sure, asamadan: 'aktarma' }); }
    else if (o.tur === 'isaretli' && o.oyuncu !== this.ben) { const p = this.ayak(o.oyuncu); yses.cal('yakala', 'perde', p); }
    else if (o.tur === 'curume') { const h = this.dunya().oyuncu(o.oyuncu), ben = o.oyuncu === this.ben; this.tut('cur' + o.oyuncu, this.oynat('tutsu_curume', o.oyuncu, { izle: this.izleyici(o.oyuncu), kendi: ben, yaw: () => h.yaw, sure: o.sure })); if (ben) yefekt.sarsinti([this.kam.position.x, this.kam.position.y, this.kam.position.z], 0.6); }
    else if (o.tur === 'yakinGorus' && o.oyuncu === this.ben) yefekt.oynat(this.sahne, 'ekran_yakin', { konum: this.ayak(o.oyuncu) });
    else if (o.tur === 'sersem') { const h = this.dunya().oyuncu(o.oyuncu), ben = o.oyuncu === this.ben; yses.cal(ben ? 'sersem' : 'yakala', 'poyraz', ben ? null : this.ayak(o.oyuncu), { sure: o.sure, guc: ben ? 1 : 0.7 }); if (ben) yefekt.sarsinti([this.kam.position.x, this.kam.position.y, this.kam.position.z], 1.4); else this.oynat('poyraz_yildiz', o.oyuncu, { izle: this.izleyici(o.oyuncu), boy: 2.05, surer: () => h.canli && h.etkiler.some((q) => q.tur === 'sersem') }); }
    else if (['yavas', 'isaretli', 'bastirilmis', 'askida'].includes(o.tur) && o.oyuncu === this.ben) yses.cal('tehdit', null, null, { guc: 0.5 });
  }
  dirilisBasladi(o) { this.oynat('mercan_x', o.sahip, { hedef: [o.x, o.y, o.z], sure: o.sure, asamadan: 'çağrı' }); }
  aynaBakis(o) {
    if (!o.acik) { this.kisi.get('ayna' + o.oyuncu)?.bitir(); this.kisi.delete('ayna' + o.oyuncu); return; }
    this.ucus.get(o.mermi)?.durdur(); this.ucus.delete(o.mermi); this.kisi.set('ayna' + o.oyuncu, this.oynat('perde_q', o.oyuncu, { hedef: [o.x, o.y - 1.9, o.z], yon: [-o.nx, 0, -o.nz || 1e-6], sure: o.sure, asamadan: 'aynadan bakış', dusman: [0, -50, 0] }));
  }
  bicakAtildi(o) { const k = this.kar(o.oyuncu), h = this.dunya().oyuncu(o.oyuncu), s = Math.cos(h.yaw), c = Math.sin(h.yaw), a = [o.a[0] + s * 0.25, o.a[1] - 0.16, o.a[2] - c * 0.25]; this.oynat(k + '_bicak', o.oyuncu, { a, b: o.b }); }

  // Azman (tebdil): biçimler, iz, gülle çarpması
  bicimBasladi(o) { const no = o.oyuncu, k = { gulle: 'tebdil_c', kivilcim: 'tebdil_q', izSuren: 'tebdil_e', azman: 'tebdil_x' }[o.bicim]; this.kisi.get('bicim' + no)?.durdur(); if (k) this.kisi.set('bicim' + no, this.oynat(k, no, { izle: this.izleyici(no), sure: o.sure ?? 600, ekran: no === this.ben, p: { hazir: o.donusum, ...(o.bicim === 'azman' ? { r: this.dunya().oyuncu(no).set.X.etki?.r || 15 } : {}) } })); }
  bicimOldu(o) { this.sesCal('guclen', o.oyuncu, o.oyuncu === this.ben ? null : [o.x, o.y + 1, o.z]); }
  bicimBitti(o) { const a = 'bicim' + o.oyuncu, e = this.kisi.get(a); this.kisi.delete(a); if (e && !e.bitti) { e.bitir(); e.durdur(); } this.oynat('tebdil_donusum', o.oyuncu, { izle: this.izleyici(o.oyuncu) }); this.sesCal('bitis', o.oyuncu, [o.x, o.y + 1, o.z]); }
  gulleCarpti(o) { this.oynat('tebdil_carpma', o.oyuncu, { hedef: [o.x, o.y, o.z] }); this.sesCal('patla', o.oyuncu, [o.x, o.y + 1, o.z], { guc: 0.5 }); }
  izYolu(o) { if (o.oyuncu === this.ben) this.kisi.get('bicim' + o.oyuncu)?.yolYaz?.(o.yol); }
  // ekran görüntüsü (uIzl, uSus) ana.js ekranOku'da etkilerden okunur; burada yalnız sesi
  izlenmeBasladi(o) { if (o.oyuncu === this.ben) yses.cal('nabiz', 'tebdil', null, { guc: 1 }); }
  susturmaGirdi(o) { if (o.oyuncu === this.ben) yses.cal('kisit', 'tebdil', null, { sure: 1.5 }); }
  // Ağır tek atış nişancı: kamera tepmesi, sarsıntı ve havada kalan mermi buğusu (yalnız görüntü; isabeti sim belirler)
  agirAtis(o, kam) {
    this.tep += 0.055; this.tepZ += (Math.random() - 0.5) * 0.03; const k = kam.position, v = kam.getWorldDirection(new THREE.Vector3()), u = Math.min(60, this.dunya().carp.isin(k.x, k.y, k.z, v.x, v.y, v.z, 60)?.t ?? 60); yefekt.sarsinti([k.x, k.y, k.z], 0.6);
    this.oynat(this.kar(o.no) + '_bugu', o.no, { a: [k.x, k.y - 0.12, k.z], v: [v.x, v.y, v.z], u });
  }
  // küçük olaylar
  robotSekti(o) { const n = this.dunya().robotlar.find((q) => q.no === o.robot); if (n) yses.cal('sek', 'fitil', [n.x, n.y, n.z], { guc: 0.7 }); }
  robotSicradi(o) { const n = this.dunya().robotlar.find((q) => q.no === o.robot); if (n) yses.cal('sicra', 'fitil', [n.x, n.y, n.z]); }
  kristalAdim(o) { yses.cal('kir', 'mercan', [o.x, o.y, o.z], { guc: 0.22 }); }
  yeniden(o) { const ben = o.oyuncu === this.ben; this.sesCal('agirlik', o.oyuncu, ben ? null : this.ayak(o.oyuncu), { guc: 0.55 }); if (ben) this.tep += 0.016; }
  dirildi(o) { if (o.kul) return; this.sesCal('varis', o.oyuncu, [o.x, o.y + 1, o.z]); }
  yoldasTasindi(o) { this.sesCal('isinlan', o.sahip, [o.x, o.y, o.z], { guc: 0.6 }); }

  // yerde giden nesneler
  robotKuruldu(o) { const bul = () => this.dunya().robotlar.find((n) => n.no === o.robot), kar = this.kar(o.sahip); this.robot.set(o.robot, this.oynat(kar + '_izle', o.sahip, { konum: [o.x, o.y, o.z], nesne: 'robot', boy: 1, iz: 0, par: 0, yuk: 0, yatay: () => bul()?.yaw ?? 0, canli: () => { const n = bul(); return n ? [n.x, n.y, n.z] : null; } })); yses.cal('robot', kar, [o.x, o.y, o.z], { sure: 2 }); }
  robotAlarm(o) { const n = this.dunya().robotlar.find((q) => q.no === o.robot); if (n) yses.cal('alarm', this.kar(n.sahip), [n.x, n.y, n.z]); }
  robotKalkti(o) { const e = this.robot.get(o.robot); this.robot.delete(o.robot); e?.durdur(); if (o.neden !== 'patladi') yefekt.oynat(this.sahne, (e?.karakter || 'fitil') + '_kirilma', { hedef: [o.x, o.y + 0.3, o.z], ekran: false }); }
  kopyaOlustu(o) { this.ajan?.kopyaEkle(o); }
  kopyaKalkti(o) { this.ajan?.kopyaSil(o.kopya); yefekt.oynat(this.sahne, 'perde_kirilma', { hedef: [o.x, o.y + 1, o.z], ekran: false }); }

  // Yas
  ruhOlustu(o) { const sec = { konum: [o.x, o.y, o.z], olumler: [[o.x, o.y, o.z]], sure: o.sure, ekran: false, takim: 'dost' }; sec.izle = () => this.ayak(sec.alan || this.ben); const e = yefekt.oynat(this.sahne, 'yas_p', sec); this.ruh.set(o.ruh, e); }
  ruhToplandi(o) { const e = this.ruh.get(o.ruh); this.ruh.delete(o.ruh); if (!e) return; e.sec.alan = o.oyuncu; e.sec.ruh = o.sayi - 1; e.topla?.(); }
  ruhSondu(o) { this.ruh.delete(o.ruh); }
  hayaletBelirdi(o) {
    const y = this.dunya(), d = [...y.oyuncular.values()].filter((h) => h.takim !== o.takim && h.canli).map((h) => () => (h.canli ? [h.h.x, h.h.y, h.h.z] : [0, -50, 0]));
    this.oynat('yas_q', o.sahip, { olumler: [[o.x, o.y, o.z]], dusmanlar: d, sure: o.sure, asamadan: 'yükseliş' });
  }
  sutunOlustu(o) { this.sutun.push(o); }
  sutunlar() { // aynı adımda yükselen sütunlar tek efektte toplanır
    const l = this.sutun.splice(0);
    for (const sahip of new Set(l.map((q) => q.sahip))) for (let k = l.filter((q) => q.sahip === sahip); k.length; k = k.slice(8)) { // efekt en çok 8 sütun çizer
      const b = k.slice(0, 8), o = b[0], e = this.oynat('yas_x', sahip, { olumler: b.map((q) => [q.x, q.y, q.z]), hedef: [o.x, o.y, o.z], sure: 1e6, p: { r: o.r, menzil: Math.max(30, ...b.map((q) => Math.hypot(q.x - o.x, q.z - o.z) + 0.1)) } }); // süresiz: sutunSondu bitirir
      if (e) { e.sutunNo = b.map((q) => q.sutun); this.kisi.set('mezar' + o.sutun, e); }
    }
  }
  sutunSondu(o) { for (const [k, e] of this.kisi) if (e.sutunNo?.includes(o.sutun)) { this.kisi.delete(k); if (!e.bitti) o.neden === 'raunt' ? e.durdur() : e.bitir(); } }

  // Omurgakıran
  tut(ad, e) { this.kisi.get(ad)?.durdur(); this.kisi.set(ad, e); }
  birak(ad, dur) { const e = this.kisi.get(ad); this.kisi.delete(ad); if (e && !e.bitti) dur ? e.durdur() : e.bitir(); }
  tepeBasladi(o) { this.tut('tepe' + o.oyuncu, this.oynat('omurgakiran_q', o.oyuncu, { konum: [o.x, o.y, o.z], hedef: [o.x, o.y, o.z], sure: o.bakis })); }
  tepeIniyor(o) { this.birak('tepe' + o.oyuncu); } // iniş halkası efektin kendi iniş aşamasındadır; raunt bitince erken gelir
  donmaBasladi(o) { const ben = o.oyuncu === this.ben; this.tut('don' + o.oyuncu, this.oynat('omurgakiran_e', o.oyuncu, { konum: [o.x, o.y, o.z], sure: o.sure, izle: this.izleyici(o.oyuncu), havada: !this.dunya().oyuncu(o.oyuncu).h.yerde, ekran: ben })); }
  donmaBitti(o) { this.birak('don' + o.oyuncu); }
  yoldasKuruldu(o) { let son = [o.x, o.y, o.z]; this.ajan?.yoldasEkle(o); this.robot.set('y' + o.yoldas, this.oynat('omurgakiran_c', o.sahip, { hedef: son, sure: 1e6, izle: () => { const n = this.dunya().yoldaslar.find((q) => q.no === o.yoldas); return (son = n ? [n.x, n.y, n.z] : son); } })); }
  yoldasHasar(o) { const n = this.dunya().yoldaslar.find((q) => q.no === o.yoldas); if (n) yses.cal('kir', 'omurgakiran', [n.x, n.y + 0.5, n.z], { guc: 0.35 }); }
  yoldasKalkti(o) { this.ajan?.yoldasSil(o.yoldas); const e = this.robot.get('y' + o.yoldas); this.robot.delete('y' + o.yoldas); if (e && !e.bitti) o.neden === 'raunt' ? e.durdur() : e.bitir(); }
  omurgaUyari(o) {
    const y = this.dunya(), d = [...y.oyuncular.values()].filter((h) => h.takim !== o.takim && h.canli && !h.tepe).slice(0, 8).map((h) => () => [h.h.x, h.h.y, h.h.z, h.yaw]), b = y.oyuncu(this.ben);
    this.oynat('omurgakiran_x', o.oyuncu, { izle: this.izleyici(o.oyuncu), dusmanlar: d }); if (b.canli && b.takim !== o.takim) yefekt.oynat(this.sahne, 'ekran_omurga', { konum: this.ayak(this.ben) });
  }

  // Çakın: koşu ve kayma. BEN'in olayları hareket adımından gelir (yerel()), dünyadan gelen eşleri atlanır: çift çalmaz
  yerel(e) { const no = this.ben; if (e.tip === 'kosuBasladi') this.kosu(no); else if (e.tip === 'kosuBitti') this.birak('kosu' + no); else if (e.tip === 'kaymaBasladi') this.kay(no, e.yon); }
  kosu(no) { this.tut('kosu' + no, this.oynat('cakin_e', no, { izle: this.izleyici(no), sure: 1e5, ekran: no === this.ben })); }
  kay(no, yon) { const h = this.dunya().oyuncu(no); if (h) h.kayBit = performance.now() + 700; this.tut('kay' + no, this.oynat('cakin_kay', no, { izle: this.izleyici(no), yon: [yon[0], 0, yon[1]], ekran: no === this.ben })); if (no === this.ben) { this.tep += 0.03; yefekt.sarsinti([this.kam.position.x, this.kam.position.y, this.kam.position.z], 0.45); } }
  kosuBasladi(o) { if (o.oyuncu !== this.ben) this.kosu(o.oyuncu); }
  kosuBitti(o) { if (o.oyuncu !== this.ben) this.birak('kosu' + o.oyuncu); }
  kaymaBasladi(o) { if (o.oyuncu !== this.ben) this.kay(o.oyuncu, o.yon); }
  hatBasladi() {} // ışın her karede hatlar() içinde tuş durumundan çizilir: basıldığı karede görünür
  hatBitti() {}
  hatDegdi(o) { const e = this.kisi.get('hat' + o.oyuncu); if (e) e.vurT = 0.14; if (o.hedefKisi === this.ben) { yses.cal('simsek', 'cakin', null, { guc: 0.5 }); yefekt.sarsinti([this.kam.position.x, this.kam.position.y, this.kam.position.z], 0.4); } }
  hatYenilendi(o) { this.oynat('cakin_p', o.oyuncu, { izle: this.izleyici(o.oyuncu) }); }
  hatlar(kam, dt) { // Canlı Hat: açık olan her oyuncu için iki elden tek noktaya
    const w = this.dunya(); for (const o of w.oyuncular.values()) {
      const ad = 'hat' + o.no, acik = o.set?.X?.tur === 'canliHat' && hatAcikMi(o); let e = this.kisi.get(ad); if (!e && !acik) continue;
      if (!e || e.bitti) { if (!acik) { this.kisi.delete(ad); continue; } let y = null; e = this.oynat('cakin_x', o.no, { sure: 1e5, kendi: o.no === this.ben, asamadan: 'ışın', hat: () => y }); e.ucYaz = (q) => { y = q; }; e.vurT = 0; this.kisi.set(ad, e); }
      e.vurT = Math.max(0, e.vurT - dt); e.ucYaz(acik ? this.hatUcu(o, kam, e) : null); if (!acik && !(o.canli && o.elde === 'X')) this.birak(ad);
    }
  }
  hatUcu(o, kam, e) {
    const w = this.dunya(), ben = o.no === this.ben, cp = Math.cos(o.pitch), v = [-Math.sin(o.yaw) * cp, Math.sin(o.pitch), -Math.cos(o.yaw) * cp], s = [Math.cos(o.yaw), 0, -Math.sin(o.yaw)]; let g = [o.h.x, o.h.y + 1.62 - 0.5 * (o.h.comel || 0), o.h.z];
    if (ben) { const d = kam.getWorldDirection(_v); g = [kam.position.x, kam.position.y, kam.position.z]; v[0] = d.x; v[1] = d.y; v[2] = d.z; }
    let t = w.carp.isin(...g, ...v, o.set.X.menzil)?.t ?? o.set.X.menzil; for (const q of w.oyuncular.values()) { if (!q.canli || q.takim === o.takim) continue; const dx = q.h.x - g[0], dy = q.h.y + 0.95 - g[1], dz = q.h.z - g[2], u = dx * v[0] + dy * v[1] + dz * v[2]; if (u > 0 && u < t && Math.hypot(dx - v[0] * u, dz - v[2] * u) < 0.38 && Math.abs(dy - v[1] * u) < 0.95) t = u - 0.15; }
    const y = [s[1] * v[2] - s[2] * v[1], s[2] * v[0] - s[0] * v[2], s[0] * v[1] - s[1] * v[0]], el = (yan) => { const [i, a, q] = ben ? [0.62, -0.215, 0.20] : [0.55, -0.22, 0.16]; return [0, 1, 2].map((n) => g[n] + v[n] * i + s[n] * q * yan + (ben ? y[n] : n === 1 ? 1 : 0) * a); };
    return { a: [el(-1), el(1)], b: [g[0] + v[0] * t, g[1] + v[1] * t, g[2] + v[2] * t], vurdu: e.vurT > 0 };
  }
  // Tütsü: küllerden dönüş, borç, ardında kalan koku
  kulBasladi(o) { const no = o.oyuncu, ben = no === this.ben, h = this.dunya().oyuncu(no); this.birak('koku' + no, 1); this.tut('kul' + no, this.oynat('tutsu_x', no, { konum: [o.x, o.y, o.z], izle: () => (h.canli ? this.ayak(no) : [o.x, o.y, o.z]), kendi: ben, yaw: () => h.yaw, sure: h.set.X.hayalet, p: { hazir: o.sure } })); }
  kulOdendi(o) { this.birak('borc' + o.oyuncu, 1); this.oynat('tutsu_c', o.oyuncu, { izle: this.izleyici(o.oyuncu), kendi: o.oyuncu === this.ben, yaw: () => this.dunya().oyuncu(o.oyuncu).yaw, sure: 1.2, ekran: o.oyuncu === this.ben }); }
  firsatDogdu(o) { if (o.oyuncu === this.ben) yses.cal('icme', 'tutsu', null, { guc: 0.45 }); }
  tutsuKare(dt) { // borç: etkilerden okunur (olay kaçsa da doğru); son saniyelerde sıklaşan kalp
    for (const o of this.dunya().oyuncular.values()) {
      if (o.set?.pasif?.id !== 'sonBuhur') continue; const b = o.canli && o.etkiler.find((q) => q.tur === 'kulBorcu'), ad = 'borc' + o.no;
      if (b && !this.kisi.has(ad)) this.kisi.set(ad, this.oynat('tutsu_borc', o.no, { izle: this.izleyici(o.no), kendi: o.no === this.ben, sure: b.kalan })); else if (!b && this.kisi.has(ad)) this.birak(ad, 1);
      if (b && o.no === this.ben) { this.kalpT = (this.kalpT || 0) - dt; if (this.kalpT <= 0) { const k = b.kalan; this.kalpT = k < 4 ? 0.42 : k < 8 ? 0.8 : 1.4; yses.cal('kalp', 'tutsu', null, { guc: k < 4 ? 1.2 : 0.7 }); } }
    }
  }
  oldu(o) { const no = o.oyuncu, h = this.dunya().oyuncu(no); for (const a of ['kosu', 'kay', 'pay', 'cur', 'borc']) this.birak(a + no, 1); if (h?.set?.pasif?.id === 'sonBuhur' && o.tur !== 'kulBorcu') this.tut('koku' + no, this.oynat('tutsu_p', no, { sure: h.set.pasif.sure })); }

  // --- her karede: süzülme, ekran etkileri, dinleyici
  kare(dt, kam, oku) {
    if (!this.dur || this.dur.bitti) this.dur = yefekt.oynat(this.sahne, 'poyraz_durum', { oku: () => { const d = this.ekO = oku(); d.uSer = this.ser > 0.01 ? this.ser : 0; d.uRuz = this.ruz || 0; d.uDon = this.don || 0; return d; } });
    this.hatlar(kam, dt); this.tutsuKare(dt);
    for (const o of this.dunya().oyuncular.values()) { // etkilerden okunur (olay kaçsa da doğru): atılma hazırken rüzgâr, yavaşken buz; kendi gövden görünmez
      const z = o.canli && atilmaHazir(o); for (const [ad, var_, ef] of [['ruzgar', z, 'poyraz_hazir'], ['buz', o.canli && o.etkiler.some((q) => q.tur === 'yavas'), 'mercan_buz']]) { const k = ad + o.no, e = this.kisi.get(k); if (var_ && o.no !== this.ben && (!e || e.bitti)) this.kisi.set(k, this.oynat(ef, o.no, { izle: this.izleyici(o.no), guc: () => { const h = atilmaHazir(o); return h ? hazirGucu(h) : 0; } })); else if (!var_ && e) this.birak(k, 1); }
      const d = o.g?.d || 0; o.gudumGor = false; for (const y of this.gudum.values()) if (y.no === o.no && !y.yan && y.kip) { const bas = !!(d & YETENEK_DUGME[y.yuva]); if (y.kip === 'tus' && !bas) y.birakti = true; if (bas && !y.birakti || (y.kip === 'tut' && d & DUGME.nisan)) o.gudumGor = true; } // el, cismi yönlendirdiği sürece havada kalır
    }
    for (const o of this.dunya().oyuncular.values()) { const a = 'suz' + o.no, e = this.kisi.get(a); if (o.hy.suzuluyor && (!e || e.bitti)) this.kisi.set(a, this.oynat('poyraz_p', o.no, { izle: this.izleyici(o.no) })); else if (!o.hy.suzuluyor && e) { e.bitir(); if (e.t < e.sonuc - 0.6) e.durdur(); this.kisi.delete(a); } }
    { const o = this.dunya().oyuncu(this.ben), s = o?.elde && o.yuva[o.elde], hh = HaritaHedef.canli; if (hh && o) hh.bilgi = { yaw: o.yaw, yuva: o.elde, hak: s?.hak, hazir: s?.durum === DURUM.NISAN };
      this.on.kare(this.dunya(), o); this.geriB.kare();
      { const q = o?.silah; if (q?.elde === 'zenit' && q.atistan < (this.sonAtis ?? 9)) this.agirAtis(o, kam); this.sonAtis = q?.elde === 'zenit' ? q.atistan ?? 9 : 9; }
      this.tep *= Math.exp(-dt * 9); this.tepZ *= Math.exp(-dt * 8); kam.rotation.x += this.tep; kam.rotation.z += this.tepZ;
      this.serT = (this.serT || 0) + dt; const e = o?.canli && o.etkiler.find((q) => q.tur === 'sersem'), h = e ? sersemGucu(e) : 0; this.ser = (this.ser || 0) + (h - (this.ser || 0)) * Math.min(1, dt * (h > (this.ser || 0) ? 26 : e ? 12 : 4)); // yumuşak toparlanma
      { const z = o?.canli && atilmaHazir(o), y = o?.canli && o.etkiler.some((q) => q.tur === 'yavas'), k = 1 - Math.exp(-dt * 7); this.ruz = (this.ruz || 0) + ((z ? hazirGucu(z) : 0) - (this.ruz || 0)) * (z ? k * 1.6 : k); this.don = (this.don || 0) + ((y ? 1 : 0) - (this.don || 0)) * k; }
      if (this.ser > 0.004) { const s = Math.min(1.35, this.ser); kam.rotation.z += Math.sin(this.serT * 1.9) * 0.1 * s; kam.rotation.x += Math.sin(this.serT * 2.7 + 1) * 0.03 * s; } } // atışın bedene vuruşu: dönüş her kare yeniden kurulur, birikmez
    yses.dinleyici(kam); yefekt.guncelle(dt); if (this.ekO) { const b = this.dunya().carpanlar(this.ben).sesBoguk ? 0.8 : 0; this.ekO.uBog = Math.max(this.ekO.uBog || 0, b, 0.8 * Math.min(1, this.ser || 0)); } // ses süzgeci ana.js'te uBog'u okur; sis çizimi bundan önce okudu
    const G = this.geri; // işaretin içindeyken sütun ve siluet ekranı kaplamasın
    if (G) { const e = G[this.ben], ic = Math.hypot(kam.position.x - G.yer[0], kam.position.z - G.yer[2]) < 1.3; if (e && !e.bitti) for (const j of e.isler) if (j.a && j.tur !== 'z_gecit') j.a.visible = !ic; }
    return yefekt.sarsV;
  }
}
export { yefekt, yses, YETENEK };
