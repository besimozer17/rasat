// SİPER'in efektleri. Özgün fikir: sökülmüş bir kale kapısı. Hiçbir şey ışımaz: ağırlık tozla, dayanıklılık kopan kıymıkla, demir kısa kıvılcımla anlatılır.
// Oyunda: sec.izle (kişi) · sec.kendi: kendi ekranı · sec.yalniz: tek seferlik parça · siper_c dönüşü: hasar(oran), kir()
import * as THREE from 'three';
import { efekt, COK } from './cekirdek.js';
import { kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
Object.assign(COK, { n_kapiDik: 6, n_kapiYara: 6, n_tahta: 24, n_demirKusak: 8, n_cubuk: 6 });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const koyM = (a, i, x, y, z, rx, ry, rz, s, sy = s) => { a.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(s, sy, s))); if (a.count <= i) a.count = i + 1; a.instanceMatrix.needsUpdate = true; }; // önce kendi ekseninde yatar, sonra yöne döner
const MESE = [[.42, .27, .15], [.50, .33, .18], [.30, .19, .11]], TAZE = [.80, .62, .39], TOZ0 = [.66, .61, .54], TOZ1 = [.48, .45, .41], K0 = [1.15, .72, .30], K1 = [.8, .26, .04];
const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const toz = (e, p, v, b, omur, o = {}) => e.pc(p, v, { tip: 3, omur, b0: b * .3, b1: b, sur: 2.6, g: .15, c0: TOZ0, c1: TOZ1, eki: 0, don: e.r(0, T), donH: e.r(-1, 1), yer: -9999, ...o });
const kiymik = (e, p, v, o = {}) => e.pc(p, v, { tip: 1, omur: e.r(.45, .95), b0: e.r(.015, .030), b1: .009, uz: e.r(.016, .038), sur: .7, g: -10, c0: e.R() < .4 ? TAZE : MESE[(e.R() * 3) | 0], c1: MESE[2], eki: 0, ...o }); // ince uzun ağaç kıymığı, ışımaz
const yonga = (e, p, v, o = {}) => e.pc(p, v, { tip: 4, omur: e.r(.6, 1.1), b0: e.r(.045, .095), b1: .03, sur: .6, g: -10, c0: e.R() < .35 ? TAZE : MESE[(e.R() * 3) | 0], c1: MESE[2], eki: 0, donH: e.r(-14, 14), ...o });
const kivil = (e, p, v, o = {}) => e.pc(p, v, { tip: 1, omur: e.r(.08, .22), b0: .007, b1: .003, uz: .022, sur: 1.4, g: -9, c0: K0, c1: K1, eki: 1, ...o });
// n yönüne açılan saçılım
const sacil = (e, n, h, yay) => { const a = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z); return [n[0] * h + Math.cos(a) * q * yay, n[1] * h + z * yay + yay * .3, n[2] * h + Math.sin(a) * q * yay]; };
const halkaToz = (e, k, n, r, v, b, omur) => { for (let i = 0; i < e.say(n); i++) { const a = e.r(0, T), h = v * e.r(.6, 1.1); toz(e, [k[0] + Math.cos(a) * r, k[1] + .07, k[2] + Math.sin(a) * r], [Math.cos(a) * h, e.r(.1, .7), Math.sin(a) * h], b * e.r(.7, 1.2), omur * e.r(.7, 1.2)); } };
// kapıya vuran mermi / darbe: kıymık, yonga, ağaç tozu, demire denk gelirse kıvılcım
function vurus(e, h, n, G = 1) { e.an(0, () => {
    for (let i = 0; i < e.say(11 * G); i++) kiymik(e, h, sacil(e, n, e.r(.8, 3.4), 1.7)); for (let i = 0; i < e.say(4 * G); i++) yonga(e, h, sacil(e, n, e.r(.6, 2.2), 1.3));
    if (e.R() < .6 || G > 1.5) for (let i = 0; i < e.say(e.sec.kendi ? 4 : 9 * G); i++) kivil(e, h, sacil(e, n, e.r(1.5, 6), 2.6)); for (let i = 0; i < 3; i++) toz(e, h, sacil(e, n, .9, .4), .36 * G, .6, { c0: [.70, .55, .38], c1: [.45, .38, .30] }); }); }
// dağılan kapı: kalaslar ve demir kuşak düşer, yerde kalıp söner
function dagil(e, k, aci, B, itis = [0, 0, 0], kendi = false) {
  const s = [Math.cos(aci), 0, -Math.sin(aci)], on = [-Math.sin(aci), 0, -Math.cos(aci)], P = [];
  for (let i = 0; i < 9; i++) { const dem = i > 6, x = dem ? 0 : (i % 4 - 1.5) / 4 * B.en, y = dem ? .5 + (i - 7) * .6 : (i < 4 ? .45 : 1.25) * B.boy / 2; P.push({ ad: dem ? 'demirKusak' : 'tahta', p: [k[0] + s[0] * x, k[1] + y, k[2] + s[2] * x], v: [s[0] * (x * 2 + e.r(-.8, .8)) + on[0] * e.r(-1.6, 1.6) + itis[0], e.r(.8, 3.4), s[2] * (x * 2 + e.r(-.8, .8)) + on[2] * e.r(-1.6, 1.6) + itis[2]], a: [e.r(-.3, .3), aci, dem ? 0 : e.r(-.3, .3)], w: [e.r(-7, 7), e.r(-3, 3), e.r(-6, 6)], yer: 0, b: B.boy / 2.1 * e.r(.85, 1.1) }); }
  if (!kendi) for (const q of P) e.parca('n_' + q.ad, 0, 1.6, (a, u) => { u.uC3.value.set(1, 1, 1); }, (a, u, t, tl, dt) => { if (!q.yer) { q.v[1] -= 11 * dt; for (let j = 0; j < 3; j++) { q.p[j] += q.v[j] * dt; q.a[j] += q.w[j] * dt; } if (q.p[1] < k[1] + .05 && q.v[1] < 0) { q.p[1] = k[1] + .05; if (q.v[1] < -2.2) { q.v = [q.v[0] * .5, -q.v[1] * .22, q.v[2] * .5]; q.w = q.w.map((z) => z * .4); } else { q.yer = 1; q.a[0] = PI / 2 * Math.round(q.a[0] / (PI / 2) || 1); } } } else { q.a[0] += (PI / 2 - q.a[0]) * Math.min(1, dt * 12); } koyM(a, 0, q.p[0], q.p[1], q.p[2], q.a[0], q.a[1], q.a[2], q.b * (1 - yum(1.25, 1.6, tl)) + 1e-4); });
  e.an(0, () => { for (let i = 0; i < e.say(kendi ? 14 : 46); i++) { const p = [k[0] + s[0] * e.r(-.5, .5) * B.en, k[1] + e.r(.2, 1) * B.boy, k[2] + s[2] * e.r(-.5, .5) * B.en]; (i % 3 ? kiymik : yonga)(e, p, [e.r(-2.6, 2.6) + itis[0], e.r(0, 3.6), e.r(-2.6, 2.6) + itis[2]], { yer: k[1] + .02 }); if (i % 3 === 0) kivil(e, p, [e.r(-4, 4), e.r(0, 4), e.r(-4, 4)]); if (i % 4 === 0) toz(e, p, [e.r(-.9, .9), e.r(.1, .8), e.r(-.9, .9)], .8, e.r(.8, 1.4)); } });
}

const Y = {
  // Ağır Adım: tabanın altından halka toz ve taş kırığı
  siper_p(e, p) { const k = e.k; e.asama('iniş', 0); e.an(0, () => { halkaToz(e, k, 26, .3, 3.4, .7, .8); for (let i = 0; i < e.say(12); i++) { const a = e.r(0, T), v = e.r(.8, 2.4); e.pc([k[0], k[1] + .05, k[2]], [Math.cos(a) * v, e.r(1, 2.8), Math.sin(a) * v], { tip: 4, omur: .7, b0: .045, b1: .02, g: -11, sur: .5, c0: [.55, .51, .46], c1: [.38, .35, .32], eki: 0, donH: 10, yer: k[1] + .02 }); } }); e.ses('agirIn', 0, k); e.sars(0, k, .45); },

  // Eşik Taşı: kanat yukarıdan iner, taş eşiğe oturur, sallanıp durur; süre bitince payandası kayar, kendi üstüne çöker
  siper_c(e, p) { const S = e.sure, k = e.h, D = { can: 1, sar: -9, yon: 1, vurT: -9 }; e.asama('dikiliş', 0); e.asama('duruyor', .5); e.asama('çöküş', S); e.tut = S; const s = [Math.cos(e.aci), 0, -Math.sin(e.aci)], OTUR = .10;
    e.hasar = (o) => { D.can = o; D.vurT = e.t; D.yon = -D.yon; };
    const koy = (yara) => (a, u, q, tl) => { const v = D.can < .55; a.visible = yara === v; if (!a.visible) return; const i = 1 - kis(tl / OTUR), z = tl - OTUR, w = z > 0 ? .07 * Math.exp(-z * 9) * Math.sin(z * 34) : -.09 * i, g = e.t - D.vurT, vr = g < .4 ? .022 * Math.exp(-g * 11) * Math.sin(g * 60) * D.yon : 0, c = yum(S, S + .55, tl); koyM(a, 0, k[0], k[1] + .62 * i * i - 2.05 * c * c, k[2], w + vr + .16 * c, e.aci, .10 * c, 1); u.uC3.value.setScalar(1 - .16 * (1 - D.can)); };
    for (const y of [false, true]) e.parca('n_' + (y ? 'kapiYara' : 'kapiDik'), 0, S + .55, (a, u) => { u.uC3.value.set(1, 1, 1); }, koy(y));
    e.an(OTUR, () => { for (let i = 0; i < e.say(30); i++) { const x = e.r(-.85, .85), y = e.R() < .5 ? -1 : 1, v = e.r(.6, 2.4); toz(e, [k[0] + s[0] * x, k[1] + .08, k[2] + s[2] * x], [e.y[0] * v * y + s[0] * x, e.r(.1, .9), e.y[2] * v * y + s[2] * x], e.r(.45, .85), e.r(.7, 1.3)); } for (let i = 0; i < e.say(12); i++) { const x = e.r(-.8, .8); e.pc([k[0] + s[0] * x, k[1] + .1, k[2] + s[2] * x], [e.r(-1.8, 1.8), e.r(1, 2.8), e.r(-1.8, 1.8)], { tip: 4, omur: .7, b0: .05, b1: .02, g: -11, sur: .5, c0: [.58, .54, .48], c1: [.4, .37, .33], eki: 0, donH: 10, yer: k[1] + .02 }); } });
    e.ses('kapiDik', Math.max(0, OTUR - .03), k); e.sars(OTUR, k, .4); e.ses('kapiCok', S, k); e.yay(S, S + .5, 60, () => { const x = e.r(-.85, .85); toz(e, [k[0] + s[0] * x, k[1] + .1, k[2] + s[2] * x], [e.r(-1.3, 1.3), e.r(.1, .7), e.r(-1.3, 1.3)], .7, 1); }); },
  // Kırılan kapı (dikili ya da eldeki). sec.p.boy yükseklik, sec.p.en genişlik
  siper_kir(e, p) { const k = e.h; e.asama('dağılma', 0); dagil(e, k, e.aci, { en: e.sec.en || 1.7, boy: e.sec.boy || 2.1 }, e.sec.itis, e.sec.kendi); e.ses('kapiKir', 0, e.sec.kendi ? null : [k[0], k[1] + 1, k[2]]); e.sars(0, k, .55); },

  // Kapı Hamlesi. sec.yalniz: 'yuk' yüklenme | 'carp' çarpma; yoksa koşu
  siper_q(e, p) { const d = e.sec.yalniz, kendi = e.sec.kendi, q = () => kisi(e), yer = () => (e.sec.zemin ? e.sec.zemin() : q()[1]);
    if (d === 'carp') { const n = e.sec.n || [-e.y[0], 0, -e.y[2]]; e.asama('çarpma', 0); vurus(e, e.h, n, kendi ? 1.6 : 2.6); e.an(0, () => { for (let i = 0; i < e.say(12); i++) toz(e, e.h, sacil(e, n, 1.2, 2), .8, e.r(.5, 1)); }); e.ses('hamleCarp', 0, e.h); e.sars(0, e.h, .8); return; }
    const Yk = d === 'yuk' ? e.sure : 0, on = () => (e.sec.yaw ? [-Math.sin(e.sec.yaw()), 0, -Math.cos(e.sec.yaw())] : e.y);
    if (d === 'yuk' || !e.sec.izle) { const S = d === 'yuk' ? Yk : p.hazir; e.asama('yüklenme', 0); e.ses('hamleYuk', 0, kendi ? null : q(), { sure: S }); e.yay(0, S, 34, (k) => { const m = q(), v = on(); if (e.R() > .3 + k) return; toz(e, [m[0] + e.r(-.3, .3) - v[0] * .3, yer() + .06, m[2] + e.r(-.3, .3) - v[2] * .3], [-v[0] * e.r(.8, 2.4) + e.r(-.5, .5), e.r(.1, .6), -v[2] * e.r(.8, 2.4) + e.r(-.5, .5)], .5, .7); }); if (d) return; }
    const t0 = e.sec.izle ? 0 : p.hazir, S = e.sec.izle ? 1e6 : t0 + p.sure; e.asama('hamle', t0); e.ses('hamleKos', t0, kendi ? null : q(), { sure: p.sure });
    e.yay(t0, S, 80, () => { const m = q(), v = on(); toz(e, [m[0] + e.r(-.4, .4), yer() + .08, m[2] + e.r(-.4, .4)], [v[0] * e.r(1, 3) + e.r(-1, 1), e.r(.2, 1.1), v[2] * e.r(1, 3) + e.r(-1, 1)], e.r(.4, .9), e.r(.5, 1)); }); // ayak altından kalkan toz
    e.yay(t0, S, 46, () => { const m = q(), v = on(), x = (e.R() < .5 ? -1 : 1) * e.r(.5, .66), y = e.r(.4, 1.8); if (kendi && y > 1.25) return; e.pc([m[0] + v[0] * .7 - v[2] * x, m[1] + y, m[2] + v[2] * .7 + v[0] * x], [v[0] * 5, 0, v[2] * 5], { tip: 1, omur: .16, b0: .010, b1: .004, uz: .05, sur: 0, g: 0, c0: [.86, .82, .74], c1: [.5, .47, .42], eki: 0 }); }); // kapının kenarından sıyrılan hava
    if (!e.sec.izle) { const n = [-e.y[0], 0, -e.y[2]], h = e.n(p.m, 0, 1.1); e.an(S, () => { for (let i = 0; i < e.say(24); i++) kiymik(e, h, sacil(e, n, 2.4, 2)); }); e.ses('hamleCarp', S, h); e.asama('çarpma', S); } },

  // Kapıyı Kaldır. sec.yalniz: 'kalk' | 'in' | 'vur'
  siper_e(e, p) { const d = e.sec.yalniz, k = e.k;
    if (d === 'vur') { vurus(e, e.h, e.sec.n || [-e.y[0], 0, -e.y[2]], e.sec.guc || 1); e.ses('tahtaVur', 0, e.h); return; }
    const kalk = (t) => { e.an(t, () => { const h = e.n(.55, 0, .1); for (let i = 0; i < e.say(9); i++) toz(e, [h[0] + e.r(-.4, .4), h[1], h[2] + e.r(-.4, .4)], [e.r(-.9, .9), e.r(.2, .9), e.r(-.9, .9)], .42, .6); }); e.ses('kapiKalk', t, e.sec.kendi ? null : k); };
    if (d === 'in') { e.asama('iniş', 0); e.ses('kapiIn', 0, e.sec.kendi ? null : k); e.sonuc = .05; return; }
    e.asama('kalkış', 0); kalk(0); if (d) return; e.asama('mermi', .5); for (let i = 0; i < 4; i++) { const h = e.n(.6, e.r(-.35, .35), e.r(.7, 1.6)); e.an(.5 + i * .16, () => { for (let j = 0; j < e.say(12); j++) (j % 4 ? kiymik : kivil)(e, h, sacil(e, [-e.y[0], 0, -e.y[2]], 2, 1.7)); }); e.ses('tahtaVur', .5 + i * .16, h); } },

  // Toplan: son tokmak vuruşuyla kapıdan yayılan tok basınç halkası; dostların çevresinde bir an demir kafes çubukları yükselir. sec.kisiler: () -> [[x,y,z]]
  siper_x(e, p) { const k = e.k, oyun = !!e.sec.kisiler; e.asama('çağrı', 0); if (!oyun) e.ulti(); e.ses('toplan', 0, e.sec.kendi ? null : k); e.sars(0, k, .55);
    e.an(0, () => { halkaToz(e, k, 34, .5, 5.5, .9, 1); const h = e.n(.6, 0, 1.1); for (let i = 0; i < e.say(10); i++) kiymik(e, h, sacil(e, e.y, 1.6, 1.5)); });
    const L = oyun ? e.sec.kisiler() : [e.k, e.n(4, 2), e.n(3, -3)];
    L.forEach((f0, i) => { const yer = typeof f0 === 'function' ? f0 : () => f0, m0 = yer(), t = Math.min(.45, Math.hypot(m0[0] - k[0], m0[2] - k[2]) / p.hiz), ben = e.sec.ben === i, N = 8;
      if (!ben) e.parca('n_cubuk', t, t + .95, (a, u) => { u.uC3.value.set(1, 1, 1); }, (a, u, q, tl) => { const m = yer(), H = cik(tl / .16) * (1 - yum(.5, .95, tl)); for (let c = 0; c < N; c++) { const w = c / N * T; koyM(a, c, m[0] + Math.cos(w) * .58, m[1], m[2] + Math.sin(w) * .58, 0, -w, 0, 1, Math.max(1e-3, H)); } }); // yerden çıkıp geri inen demir çubuklar
      e.an(t, () => { const m = yer(); halkaToz(e, m, ben ? 6 : 12, .5, 1.6, .45, .7); for (let j = 0; j < e.say(ben ? 5 : 12); j++) { const a = e.r(0, T); kivil(e, [m[0] + Math.cos(a) * .56, m[1] + e.r(.2, 1.7), m[2] + Math.sin(a) * .56], [Math.cos(a) * 1.4, e.r(.2, 1.8), Math.sin(a) * 1.4], { omur: e.r(.2, .45) }); } }); }); },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] };
