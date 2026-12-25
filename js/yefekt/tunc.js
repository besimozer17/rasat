// TUNÇ'un efektleri. Özgün fikir: kor yakan pirinç kazandan kaçan gerçek su buharı: ağızda ince ve hızlı, uzaklaştıkça yavaşlar, kabarır, incelir ve yükselir. Güç ışımaz; ışık yalnız kordan gelir.
// Oyunda: sec.izle (kişi) · sec.agiz() -> {a: hortum ucu, v: yön} · sec.sirt() -> kazan bacası · sec.guc() 0-1 · sec.akim() -> {evre: 'dolum' | 'akim', oran, L: duvara uzaklık} | null · sec.kendi: kendi ekranı (gözün önü boş bırakılır)
import * as THREE from 'three';
import { efekt, COK } from './cekirdek.js';
import { kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
Object.assign(COK, { n_kor: 4, z_leke: 5, z_isik: 5, s_akim: 4 });
const B0 = [.95, .97, .97], B1 = [.66, .70, .71], B2 = [.44, .46, .47], K0 = [1.15, .44, .10], K1 = [.62, .12, .02];
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m4 = new THREE.Matrix4();
const kopuk = (e) => { const q = e.r(.74, .96); return [q * .985, q, q * 1.005]; }; // topaklar aynı beyazda değil: iç içe geçince hacim okunur
const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
// hedefin yönüne dik iki eksen
const eksen = (v) => { const u = Math.hypot(v[0], v[2]) || 1, s = [-v[2] / u, 0, v[0] / u]; return [s, [s[1] * v[2] - s[2] * v[1], s[2] * v[0] - s[0] * v[2], s[0] * v[1] - s[1] * v[0]]]; };
const koniYon = (e, v, aci) => { const [s, y] = eksen(v), a = e.r(0, T), t = Math.tan(aci) * Math.sqrt(e.R()), c = Math.cos(a) * t, d = Math.sin(a) * t, q = [v[0] + s[0] * c + y[0] * d, v[1] + s[1] * c + y[1] * d, v[2] + s[2] * c + y[2] * d], u = Math.hypot(...q); return q.map((k) => k / u); };
// tek buhar topağı: beyaz ve sıkı doğar, grileşip kabarır
const topak = (e, p, v, b0, b1, omur, o = {}) => e.pc(p, v, { tip: 3, omur, b0, b1, sur: 2.2, g: .9, c0: B0, c1: B1, eki: 0, don: e.r(0, T), donH: e.r(-1.2, 1.2), yer: -9999, ...o });
const kivil = (e, p, v, o = {}) => e.pc(p, v, { tip: 1, omur: e.r(.3, .8), b0: .017, b1: .004, uz: .028, sur: 1.1, g: -6, c0: K0, c1: K1, eki: 1, ...o });
const damla = (e, p, v) => e.pc(p, v, { tip: 1, omur: e.r(.25, .5), b0: .011, b1: .005, uz: .01, sur: 1.4, g: -9, c0: [.86, .92, .94], c1: [.6, .68, .7], eki: 0 });

// Uçan korun kendisi: kabuğu kararmış, içi yanan kömür; ardında kıvılcım ve ince is (yetenek-bagla.js 'izle' çağırır)
export function korSusu(e, yer) {
  e.yay(0, 1e6, 46, () => { const p = yer(); kivil(e, [p[0] + e.r(-.05, .05), p[1] + e.r(-.05, .05), p[2] + e.r(-.05, .05)], [e.r(-.9, .9), e.r(-.2, 1.1), e.r(-.9, .9)], { omur: e.r(.25, .7), g: -2.5 }); });
  e.yay(0, 1e6, 26, () => { const p = yer(); e.pc(p, [e.r(-.2, .2), e.r(.1, .5), e.r(-.2, .2)], { tip: 2, omur: .2, b0: .065, b1: .02, c0: K0, c1: K1, eki: .7, donH: 4, yer: -9999 }); });
  e.yay(0, 1e6, 15, () => { const p = yer(); e.pc(p, [e.r(-.15, .15), e.r(.1, .4), e.r(-.15, .15)], { tip: 3, omur: e.r(.5, .9), b0: .05, b1: .24, c0: [.30, .28, .27], c1: [.46, .45, .44], eki: 0, donH: 1, yer: -9999 }); });
}
function korPat(e, t, h, r) { // közün dağılması: kıvılcım saçağı, kısa alev, yükselen is, yerde yanık
  e.an(t, () => { for (let i = 0; i < e.say(30); i++) { const a = e.r(0, T), k = e.r(1.6, 5.4) * r / 1.6; kivil(e, h, [Math.cos(a) * k, e.r(-.1, 1) * k * .9, Math.sin(a) * k], { omur: e.r(.35, 1.05), g: -10, yer: h[1] - 1.2 }); }
    for (let i = 0; i < e.say(9); i++) { const a = e.r(0, T), k = e.r(.4, 1.7) * r; e.pc(h, [Math.cos(a) * k, e.r(.1, 1) * k, Math.sin(a) * k], { tip: 2, omur: e.r(.18, .36), b0: r * .22, b1: r * .07, sur: 3, c0: K0, c1: K1, eki: .8, donH: 3, yer: -9999 }); }
    for (let i = 0; i < e.say(8); i++) { const a = e.r(0, T), k = e.r(.5, 1.5); e.pc(h, [Math.cos(a) * k, e.r(.3, 1.1), Math.sin(a) * k], { tip: 3, omur: e.r(.7, 1.4), b0: r * .1, b1: r * .42, sur: 2.4, g: .5, c0: [.34, .32, .31], c1: [.52, .51, .50], eki: 0, donH: 1, yer: -9999 }); }
    e.pc(h, [0, 0, 0], { tip: 0, omur: .16, b0: r * .8, b1: r * .4, c0: [.9, .38, .1], c1: K1, eki: 1 }); });
  e.isikYer(t, t + .4, [h[0], e.k[1], h[2]], r * 1.6, .7); e.ses('korPat', t, h); e.sars(t, h, .5);
}
// Gürültüyle akan buhar gövdesi: ağızdan uca uzanan, ekseni çevresinde hep kameraya dönen şerit. ayar() -> {a, v, L boy, r uç yarıçapı, g koyuluk, kor 0-1} | null
function govde(e, t0, t1, hiz, incel, ayar) {
  e.parca('s_akim', t0, t1, (o, u) => { e.boya(o, [.60, .64, .655], [.955, .97, .97], [1.25, .47, .10]); u.uE.value = incel; u.uR.value = hiz; u.uS.value = e.r(0, 9); }, (o, u, k, tl) => { const q = ayar(k, tl); o.visible = !!q && q.L > .2; if (!o.visible) return; const { a, v } = q; o.position.set(...a); _z.set(-v[0], -v[1], -v[2]); _y.copy(e.m.kamera.position).sub(o.position); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); o.quaternion.setFromRotationMatrix(_m4.makeBasis(_x, _y, _z)); o.scale.set(q.r, q.r, q.L); u.uK.value = q.L; u.uA.value = q.g; u.uB.value = q.kor || 0; });
}
// Hortumdan püsküren buhar. her: saniyedeki topak; r: erim; aci: yarım açı
function puskur(e, t0, t1, r, aci, her, agiz) {
  const kendi = e.sec.kendi, bas = kendi ? 1.1 : .1; // kendi gözünün önünde topak doğmaz; ağızdaki ince buharı koni gövdesi çizer
  govde(e, t0, t1 + .3, 17, .25, (k, tl) => { const { a, v } = agiz(), L = r * (kendi ? .4 : .95) * cik(kis(tl / .22)); return { a, v, L, r: Math.tan(aci) * L * .9, g: (kendi ? .75 : .6) * (1 - yum(t1 - t0 - .05, t1 - t0 + .3, tl)) }; });
  e.yay(t0, t1, her, (k) => { const { a, v } = agiz(), y = koniYon(e, v, aci), h = r * e.r(1.5, 2.6) * (1 - .35 * k), d = bas + e.r(0, .5); topak(e, [a[0] + v[0] * d, a[1] + v[1] * d, a[2] + v[2] * d], y.map((q) => q * h), kendi ? .3 : .12, e.r(1.1, 2.1) * (kendi ? .9 : 1), e.r(.6, 1.35), { sur: 2.5, c0: kopuk(e), c1: [.70, .73, .74] }); });
  e.yay(t0, t1, her * .2, () => { const { a, v } = agiz(), y = koniYon(e, v, aci * .5), h = r * e.r(2.2, 3.4); e.pc([a[0] + v[0] * .15, a[1] + v[1] * .15, a[2] + v[2] * .15], y.map((q) => q * h), { tip: 1, omur: .2, b0: .012, b1: .03, uz: .012, sur: 2, c0: B0, c1: B1, eki: 0 }); });
  e.yay(t0, t1, her * .35, () => { const { a, v } = agiz(), y = koniYon(e, v, aci), h = r * e.r(.8, 1.7); damla(e, [a[0] + v[0] * .3, a[1] + v[1] * .3, a[2] + v[2] * .3], y.map((q) => q * h)); });
}
const agizi = (e) => (e.sec.agiz ? e.sec.agiz() : { a: e.n(.7, .2, 1.25), v: e.y }), sirti = (e) => { if (e.sec.sirt) return e.sec.sirt(); const p = kisi(e); return [p[0] - e.y[0] * .34, p[1] + 1.3, p[2] - e.y[2] * .34]; };

const Y = {
  // Derin Yankı: vurulanın çevresinden yayılan iki ince basınç halkası; yalnız takım görür
  tunc_p(e, p) { const q = () => kisi(e); e.asama('yankı', 0); e.halkalar(0, p.sure, 3, (i, k, tl) => { const m = q(), f = (tl / .62 + i / 3) % 1; return [m[0], m[1] + 1.05, m[2], PI / 2, 0, 0, .3 + .85 * cik(f)]; }, { kal: .022, a: (k) => .75 * (1 - yum(.6, 1, k)), eki: .5 }); if (!e.sec.sessiz) e.ses('derinYanki', 0, null, { guc: .7 }); },

  // Buhar Püskürtme: hortumdan açılan koni; sonra dağılıp yükselen ince tabaka
  tunc_c(e, p) { const S = p.sure, r = p.r, A = () => agizi(e); e.asama('püskürme', 0); e.asama('dağılma', S); e.tut = S;
    puskur(e, 0, S, r, p.aci || .42, 210, A); e.an(0, () => { const s = sirti(e); if (!e.sec.kendi) for (let i = 0; i < e.say(8); i++) topak(e, s, [e.r(-.8, .8), e.r(1.2, 3), e.r(-.8, .8)], .08, e.r(.5, .9), e.r(.5, .9)); });
    e.an(S * .7, () => { const { a, v } = A(); for (let i = 0; i < e.say(18); i++) { const d = r * e.r(.3, .95), w = Math.tan(p.aci || .42) * d * .8; topak(e, [a[0] + v[0] * d + e.r(-w, w), a[1] + v[1] * d + e.r(-w, w) * .5, a[2] + v[2] * d + e.r(-w, w)], [v[0] * 1.5 + e.r(-.4, .4), e.r(.1, .6), v[2] * 1.5 + e.r(-.4, .4)], .5, e.r(1.1, 1.9), e.r(.8, 1.5), { c0: B1, c1: B2 }); } });
    e.ses('buharFis', 0, A().a, { sure: S, guc: 1.3 }); e.sars(0, A().a, .7); },
  // Buğu: yüzüne buhar yiyenin başından tüten nem; kendi ekranında 8 m ötesini kapatan süt beyazı örtü
  tunc_nem(e, p) { const S = e.sure; e.asama('buğu', 0);
    if (e.sec.kendi) e.kure('ortu', 0, S + .5, [0, 0, 0], (o, u, k, tl) => { if (e.m.kamera) o.position.copy(e.m.kamera.position); const s = yum(S - .5, S + .4, tl); o.scale.setScalar((p.gor || 8) * (1 + 1.4 * (1 - yum(0, .3, tl)) + 2 * s)); u.uA.value = yum(0, .22, tl) * (1 - s); }, { c1: [.74, .77, .78], c2: [.97, .98, .98] });
    else e.yay(0, S, 13, () => { const q = kisi(e), a = e.r(0, T); topak(e, [q[0] + Math.cos(a) * .22, q[1] + e.r(1.1, 1.8), q[2] + Math.sin(a) * .22], [Math.cos(a) * .25, e.r(.3, .8), Math.sin(a) * .25], .1, e.r(.35, .6), e.r(.6, 1.1), { sur: 1 }); }); },

  // Kor Şişeleri. sec.yalniz: 'atis' (kapakların açılması) | 'pat' (közün dağılması); galeride tamamı
  tunc_q(e, p) { const d = e.sec.yalniz, h = e.h, r = p.r;
    if (d === 'pat') { e.asama('dağılma', 0); korPat(e, 0, h, r); return; }
    e.asama('atış', 0); const s0 = sirti(e); e.an(0, () => { if (e.sec.kendi) return; for (let i = 0; i < e.say(12); i++) topak(e, s0, [e.r(-1.4, 1.4), e.r(.8, 2.6), e.r(-1.4, 1.4)], .08, e.r(.4, .8), e.r(.4, .8)); for (let i = 0; i < e.say(12); i++) kivil(e, s0, [e.r(-2, 2), e.r(1, 3.6), e.r(-2, 2)]); }); e.ses('korAt', 0, s0); if (d) return;
    const U = .8; e.asama('dağılma', U); for (const i of [-2, -1, 0, 1, 2]) { const yol = e.yol(s0, [h[0] + i * .5, h[1] + 1.1, h[2]], .9, i * 1.4); e.mermi(0, U + (i + 1) * .09, yol, { nesne: 'kor', b: 1.2, don: 9, iz: 0, par: 0 }); e.yay(0, U + (i + 1) * .09, 46, (k) => kivil(e, yol(k), [e.r(-.8, .8), e.r(-.2, 1), e.r(-.8, .8)], { g: -2.5 })); korPat(e, U + (i + 1) * .09, [h[0] + i * .5, h[1] + 1.1, h[2]], r); } },

  // Kazan Kalkışı: kazanın iki alt memesinden yere vuran buhar. sec.yalniz: 'kalk' | 'in' tek seferlik; yoksa sürekli
  tunc_e(e, p) { const d = e.sec.yalniz, kendi = e.sec.kendi;
    if (d) { const k = e.k, G = d === 'kalk' ? 1 : .7; e.asama(d, 0); e.an(0, () => { for (let i = 0; i < e.say(26 * G); i++) { const a = e.r(0, T), v = e.r(2.2, 5.5) * G; topak(e, [k[0] + Math.cos(a) * .35, k[1] + .12, k[2] + Math.sin(a) * .35], [Math.cos(a) * v, e.r(.1, .7), Math.sin(a) * v], .14, e.r(.7, 1.3) * G, e.r(.5, 1.1), { sur: 2.8 }); } }); e.ses(d === 'kalk' ? 'kazanKalk' : 'kazanIn', 0, k); e.sars(0, k, d === 'kalk' ? .35 : .2); return; }
    const S = e.sec.izle ? 1e6 : e.sure, Gu = () => (e.sec.guc ? e.sec.guc() : 1), M = (i) => { const p0 = sirti(e), y = e.sec.yaw ? e.sec.yaw() : e.aci, x = i * .17; return [p0[0] + Math.cos(y) * x, p0[1] - .38, p0[2] - Math.sin(y) * x]; }; e.asama('itiş', 0); if (!e.sec.izle) { e.asama('sönüş', S); e.sure = S; }
    e.yay(0, S, 170, () => { const g = Gu(); if (e.R() > .25 + .75 * g) return; const i = e.R() < .5 ? -1 : 1, m = M(i), v = 5 + 5 * g; if (kendi) m[1] -= .75; topak(e, m, [e.r(-.7, .7), -v * e.r(.8, 1.1), e.r(-.7, .7)], .13, e.r(.75, 1.35) * (.5 + .5 * g), e.r(.5, 1), { sur: 1.9, g: 1.4, c0: kopuk(e) }); });
    if (kendi && e.m.kamera) e.yay(0, S, 30, () => { if (e.R() > Gu()) return; const K = e.m.kamera, y = e.R() < .5 ? -1 : 1, p0 = _x.set(y * e.r(.72, 1.05), e.r(-.25, .55), e.r(-1.15, -.75)).applyQuaternion(K.quaternion).add(K.position).toArray(), v = _y.set(y * e.r(.1, .5), 0, e.r(.6, 1.4)).applyQuaternion(K.quaternion); topak(e, p0, [v.x, e.r(.8, 2.2), v.z], .10, e.r(.30, .5), e.r(.35, .6), { sur: 1.2, c0: kopuk(e), c1: [.72, .75, .76] }); }); // kendi gözünde: omuzların yanından geçen buhar, nişanın çevresi boş
    e.yay(0, S, 34, () => { const g = Gu(); if (e.R() > g) return; const m = M(e.R() < .5 ? -1 : 1); if (kendi) m[1] -= .75; e.pc(m, [e.r(-.3, .3), -11, e.r(-.3, .3)], { tip: 3, omur: .16, b0: .1, b1: .34, c0: B0, c1: B1, eki: 0, yer: -9999 }); });
    e.yay(0, S, 9, () => { const m = M(e.R() < .5 ? -1 : 1); if (kendi) m[1] -= .9; if (e.R() < Gu()) kivil(e, m, [e.r(-.6, .6), e.r(-5, -2), e.r(-.6, .6)]); });
    e.yay(0, S, 40, () => { const q = kisi(e), z = e.sec.zemin ? e.sec.zemin() : e.k[1], u = q[1] - z, g = Gu(); if (u > 4.5 || e.R() > g * (1 - u / 5)) return; const a = e.r(0, T), v = e.r(1.6, 3.6); topak(e, [q[0] + Math.cos(a) * .3, z + .1, q[2] + Math.sin(a) * .3], [Math.cos(a) * v, e.r(.05, .5), Math.sin(a) * v], .16, e.r(.6, 1.2), e.r(.5, 1), { c0: B1, c1: B2, sur: 2.4 }); }); // yere çarpıp yayılan
    if (!kendi) e.sur(0, S, () => { const g = Gu(); for (const i of [-1, 1]) e.pc(M(i), [0, 0, 0], { tip: 0, omur: .08, b0: .24 * g + .02, b1: .1 * g + .02, c0: [.55, .22, .06], c1: K1, eki: 1 }); });
    { let sn = 0; e.sur(0, S, (k, tl, dt) => { if ((sn -= dt) > 0) return; sn = .42; if (!e.m.sessiz) e.m.ses?.cal('kazanHis', 'tunc', kendi ? null : kisi(e), { sure: .55, guc: (kendi ? .55 : .9) * (.35 + .65 * Gu()) }); }); } },

  // Basınç Topu: dolarken vanalar kaçırır ve kazan kızarır; akarken hortumdan duvara kadar kalın buhar + kor
  tunc_x(e, p) { const D = p.hazir, kendi = e.sec.kendi, oyun = !!e.sec.akim, S = oyun ? 1e6 : D + e.sure, bak = oyun ? e.sec.akim : () => ({ evre: e.t < D ? 'dolum' : 'akim', oran: kis(e.t / D), L: p.m }); e.asama('dolum', 0); if (!oyun) { e.asama('akım', D); e.asama('sönme', S); e.ulti(); }
    const A = () => agizi(e), hiz = 34; let on = null, sn = 0;
    e.sur(0, S, (k, tl, dt) => { const q = bak(), ev = q?.evre || null;
      if (ev !== on) { if (ev === 'dolum') { e.m.sessiz || e.m.ses?.cal('basincDol', 'tunc', kendi ? null : kisi(e), { sure: D }); } else if (on === 'akim' || on === 'dolum') { e.m.sessiz || e.m.ses?.cal('basincSus', 'tunc', kendi ? null : kisi(e)); const s = sirti(e); if (!kendi) for (let i = 0; i < e.say(14); i++) topak(e, s, [e.r(-1.6, 1.6), e.r(.6, 2.6), e.r(-1.6, 1.6)], .1, e.r(.5, 1), e.r(.5, 1)); } if (ev === 'akim') { sn = 0; e.m.sarsinti(A().a, .5); } on = ev; }
      if (!ev) return; const s = sirti(e), o = ev === 'dolum' ? q.oran : 1;
      if (!kendi) e.pc(s, [0, 0, 0], { tip: 0, omur: .09, b0: .3 + .8 * o, b1: .25 + .6 * o, c0: [.75 * o, .27 * o, .05 * o], c1: K1, eki: 1 }); // kızaran kazan
      if (ev === 'akim' && (sn -= dt) <= 0) { sn = .4; if (!e.m.sessiz) e.m.ses?.cal('basincAk', 'tunc', kendi ? null : A().a, { sure: .55 }); e.m.sarsinti(A().a, kendi ? .16 : .22); } });
    e.yay(0, S, 95, () => { const q = bak(); if (!q) return; const o = q.evre === 'dolum' ? q.oran : .5; if (e.R() > .15 + o * .85) return; const s = sirti(e), a = e.r(0, T), v = 1.2 + 4 * o; if (kendi) { if (e.R() < .3) { const { a: g, v: w } = A(); topak(e, g, [w[0] + e.r(-.5, .5), e.r(.3, 1), w[2] + e.r(-.5, .5)], .02, .11, .3); } return; } topak(e, [s[0] + Math.cos(a) * .2, s[1] + e.r(-.25, .25), s[2] + Math.sin(a) * .2], [Math.cos(a) * v, e.r(.2, 1.6), Math.sin(a) * v], .07, .3 + .75 * o, e.r(.35, .9), { c0: kopuk(e) }); }); // vanalardan yana kaçan
    e.yay(0, S, 40, () => { const q = bak(); if (q?.evre !== 'dolum' || e.R() > q.oran) return; const { a, v } = A(); kivil(e, a, [v[0] * 2 + e.r(-.8, .8), e.r(-.4, 1), v[2] * 2 + e.r(-.8, .8)], { b0: kendi ? .012 : .03, uz: .03 }); });
    let ak = 0; govde(e, 0, S, 26, .1, (k, tl) => { const q = bak(); if (q?.evre !== 'akim') { ak = 0; return null; } ak = Math.min(1, ak + .12); const { a, v } = A(), L = q.L * cik(ak); return { a, v, L: L + .35, r: Math.tan(p.kol ?? .032) * L + (kendi ? .5 : .4), g: 1.3 * ak, kor: .9 }; }); // akımın kesintisiz gövdesi
    const cik_ = (b) => { const q = bak(); if (q?.evre !== 'akim') return null; const { a, v } = A(), [s, y] = eksen(v), w = e.r(0, T), z = Math.sqrt(e.R()), g = Math.tan(p.kol ?? .032), t = [v[0] + (s[0] * Math.cos(w) + y[0] * Math.sin(w)) * g * z, v[1] + (s[1] * Math.cos(w) + y[1] * Math.sin(w)) * g * z, v[2] + (s[2] * Math.cos(w) + y[2] * Math.sin(w)) * g * z], d = Math.min(b, q.L * .6); return { p: [a[0] + v[0] * d, a[1] + v[1] * d, a[2] + v[2] * d], t, L: Math.max(.3, q.L - d) }; };
    e.yay(0, S, 90, () => { const c = cik_((kendi ? 1.7 : .1) + e.r(0, 1.1)); if (!c) return; const o = c.L / hiz, f = Math.min(1, c.L / 20); topak(e, c.p, c.t.map((q) => q * hiz * e.r(.92, 1.04)), kendi ? .16 : .1, .2 + 1 * f, o, { sur: 0, g: 0, c0: [1, .93, .86], c1: B1 }); }); // gövde
    e.yay(0, S, 60, () => { const c = cik_((kendi ? 1.2 : .1) + e.r(0, .8)); if (!c) return; const o = c.L / (hiz * 1.1); e.pc(c.p, c.t.map((q) => q * hiz * 1.1), { tip: 2, omur: Math.min(.4, o), b0: .05, b1: .16, sur: 0, c0: K0, c1: K1, eki: .35, donH: 5, yer: -9999 }); kivil(e, c.p, c.t.map((q) => q * hiz * e.r(.9, 1.15) + e.r(-.7, .7)), { omur: o, sur: 0, g: -1.5, b0: .028, b1: .01, uz: .014 }); }); // içindeki kor
    e.yay(0, S, 46, () => { const q = bak(); if (q?.evre !== 'akim') return; const { a, v } = A(), u = q.L - .15, h = [a[0] + v[0] * u, a[1] + v[1] * u, a[2] + v[2] * u]; topak(e, h, [-v[0] * e.r(.5, 3) + e.r(-3, 3), e.r(-.6, 3), -v[2] * e.r(.5, 3) + e.r(-3, 3)], .3, e.r(.9, 1.6), e.r(.4, .9)); kivil(e, h, [-v[0] * e.r(1, 5) + e.r(-4, 4), e.r(0, 4), -v[2] * e.r(1, 5) + e.r(-4, 4)]); }); // duvara vuran uç
    e.yay(0, S, 26, () => { const q = bak(); if (q?.evre !== 'akim') return; const { a, v } = A(), u = e.r(Math.min(3, q.L * .5), q.L); topak(e, [a[0] + v[0] * u, a[1] + v[1] * u + .1, a[2] + v[2] * u], [v[0] * 3 + e.r(-.5, .5), e.r(.4, 1.1), v[2] * 3 + e.r(-.5, .5)], .2, e.r(.7, 1.2), e.r(.6, 1.1), { c0: B1, c1: B2 }); }); }, // ardında kalan ince buhar
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] };
