// EBRU'nun efektleri. Özgün fikir: su üstünde yürütülen boya. Her şey opak çivit ve safran boya: yayılır, taranır, damlar, çözülür; hiçbir şey ışımaz ya da çakmaz.
// Oyunda: sec.izle (kişi) · sec.kendi: kendi ekranı · sec.yalniz: tek seferlik parça · ebru_perde dönüşü: degdi([x, y, z])
import * as THREE from 'three';
import { efekt } from './cekirdek.js';
import { kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
const BOYA = [[.15, .255, .56], [.90, .61, .15], [.055, .085, .215], [.945, .895, .77], [.215, .47, .52]];
const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const renk = (e) => BOYA[[0, 0, 1, 1, 2, 3, 4][(e.R() * 7) | 0]];
// boya damlası: opak, uçarken uzar, yerde kalıp söner
export const damla = (e, p, v, o = {}) => { const c = renk(e); e.pc(p, v, { tip: 12, omur: e.r(.45, .9), b0: e.r(.035, .075), b1: .02, uz: .018, sur: .5, g: -9, c0: c, c1: c, eki: 0, ...o }); };
const sacil = (e, n, h, yay) => { const a = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z); return [n[0] * h + Math.cos(a) * q * yay, n[1] * h + z * yay, n[2] * h + Math.sin(a) * q * yay]; };
// yerde yayılıp çözülen küçük ebru
const birikinti = (e, t0, sure, k, r, o = {}) => e.parca('ebruyer', t0, t0 + sure, (a, u) => { a.position.set(k[0], k[1] + .03, k[2]); a.scale.setScalar(r * 2.12); a.rotation.y = o.aci ?? e.r(0, T); u.uR.value = r; u.uE.value = 0; }, (a, u, q, tl) => { if (o.izle) { const m = o.izle(); a.position.set(m[0], m[1] + .03, m[2]); } u.uK.value = cik(tl / (o.ac || .3)); u.uB.value = yum(o.erir ?? .55, 1, q); });
// 24 noktalı kurdele: yaz(i 0-1, zaman) -> nokta
const kurdele = (e, t0, t1, kal, yaz, son = .3) => e.parca('ebruserit', t0, t1 + son, (a, u) => { u.uKal.value = kal; }, (a, u, k, tl) => { const N = u.uN.value; for (let i = 0; i < 24; i++) { const q = yaz(i / 23, tl); N[i].set(q[0], q[1], q[2]); } u.uA.value = Math.min(1, tl * 6 + .1) * (1 - yum(t1 - t0, t1 - t0 + son, tl)); });
// fırlatılan damlanın ardından dökülenler (EK.izle'nin süsü)
export function ebruSusu(e, yer) { const b = e.sec.dolu || 0; e.parca('ebrudamla', 0, 1e6, (a, u) => { u.uR.value = 1; }, (a, u, k, tl) => { a.position.set(...yer()); a.scale.setScalar((.11 + .13 * b) * Math.min(1, .5 + tl * 5)); }); e.yay(0, 1e6, 26 + 26 * b, () => { const p = yer(); damla(e, [p[0] + e.r(-.08, .08), p[1] + e.r(-.08, .08), p[2] + e.r(-.08, .08)], [e.r(-.5, .5), e.r(-.4, .6), e.r(-.5, .5)], { omur: .5, b0: e.r(.03, .06) }); }); }

const Y = {
  // Sezgi: duvarın ardında yayılan leke; kabaca nerede olduğunu söyler, kim ve tam nerede olduğunu söylemez. Yalnız Ebru'nun ekranında
  ebru_p(e, p) { const S = e.sure, h = e.h; e.asama('leke', 0); e.parca('ebruleke', 0, S, (a, u) => { u.uR.value = 1; }, (a, u, k, tl) => { const K = e.m.kamera; a.position.set(...h); if (K) a.quaternion.copy(K.quaternion); const d = K ? K.position.distanceTo(a.position) : 6; a.scale.setScalar(p.r * 2 * Math.max(.75, d / 9)); u.uK.value = cik(tl / .5); u.uB.value = yum(.55, 1, k); u.uA.value = .92; }); e.ses('sezgi', 0, e.sec.kendi ? null : h); },

  // Boya Bağı. yalniz 'leke': yerde açılan leke (H sn kenarı görünür, sonra dolup içindekini kaldırır) · izle: tutulan kişi, ayağının altından kalkıp gövdesine dolanan kurdeleler · hiçbiri yoksa galeri: ikisi birden
  ebru_c(e, p) { const leke = e.sec.yalniz === 'leke', kisiMi = !!e.sec.b, H = kisiMi ? 0 : p.hazir, S = leke ? p.tut : e.sure, h = e.h, r = p.r, ic = e.sec.kendi === 'hedef';
    if (!kisiMi) { const el = e.sec.a ? e.sec.a() : e.n(.45, .1, 1.35), son = H + S; e.asama('leke', 0); e.tut = son; e.ses('damlaAt', 0, e.k); e.ses('ebruYay', Math.max(0, H - .25), h, { guc: .8 });
      kurdele(e, 0, .22, .12, (k, t) => { const q = Math.max(0, kis(t / .16) - .3 * (1 - k)); return [el[0] + (h[0] - el[0]) * q, el[1] + (h[1] + .1 - el[1]) * q + Math.sin(q * PI) * .7, el[2] + (h[2] - el[2]) * q]; }, .12);
      e.parca('ebruyer', .1, son + .6, (a, u) => { a.position.set(h[0], h[1] + .035, h[2]); a.scale.setScalar(r * 2.12); u.uR.value = r; u.uE.value = 0; }, (a, u, k, tl) => { u.uK.value = tl < H - .1 ? .72 * cik(tl / .3) : .72 + .28 * cik((tl - H + .1) / .14); u.uB.value = yum(son - .1, son + .5, tl); });
      e.parca('ebrukenar', .04, H + .4, (a, u) => { a.position.set(h[0], h[1] + .02, h[2]); u.uR.value = r; }, (a, u, k, tl) => { a.scale.set(r * .985, tl < H ? .5 : .5 + 1.9 * cik((tl - H) / .2), r * .985); a.rotation.y = tl * .5; u.uK.value = yum(0, .1, tl); u.uB.value = yum(H + .05, H + .36, tl); }); // sınırı ilk andan görünür: kaçma payı
      e.yay(.1, H, 50, () => { const a = e.r(0, T), d = Math.sqrt(e.R()) * r * .9; damla(e, [h[0] + Math.cos(a) * d, h[1] + .05, h[2] + Math.sin(a) * d], [0, e.r(.6, 1.6), 0], { omur: .4, b0: e.r(.03, .05) }); });
      e.an(H, () => { for (let i = 0; i < e.say(70); i++) { const a = e.r(0, T), d = Math.sqrt(e.R()) * r * .95; damla(e, [h[0] + Math.cos(a) * d, h[1] + .06, h[2] + Math.sin(a) * d], [e.r(-.5, .5), e.r(3, 6.5), e.r(-.5, .5)], { b0: e.r(.05, .12), omur: e.r(.6, 1), yer: h[1] + .03 }); } }); e.asama('kaldırma', H); e.ses('damlaPat', H, h, { guc: 1 }); e.sars(H, h, 1); }
    if (leke) return;
    const m = () => (kisiMi ? e.sec.b() : [h[0], h[1] + 2.2 * yum(H, H + .4, e.t) * (1 - yum(H + S - .1, H + S + .1, e.t)), h[2]]), z = () => (e.sec.zemin ? e.sec.zemin() : h[1]); if (kisiMi) e.tut = S; e.ses('boyaBag', H, ic ? null : m(), { sure: S });
    for (const s of [-1, 1]) kurdele(e, H, H + S, .16, (k, t) => { const b = m(), y0 = z(), w = k * 5 * s + t * 2.2 * s + (s > 0 ? 0 : PI), R = (.95 - .55 * k) * (ic ? 1.15 : 1), q = k * kis(t / .16); return [b[0] + Math.cos(w) * R, y0 + .05 + (b[1] + .5 - y0) * q, b[2] + Math.sin(w) * R]; }, .2);
    for (let i = 0; i < 2; i++) kurdele(e, H + .08, H + S, ic ? .05 : .13, (k, t) => { const b = m(), w = t * 2.4 + i * PI + k * 4.4, R = (ic ? .62 : .46) + .05 * Math.sin(t * 3 + k * 5); return [b[0] + Math.cos(w) * R, b[1] + (ic ? .25 + k * .75 : .28 + k * 1.25) + .06 * Math.sin(t * 2.6 + i), b[2] + Math.sin(w) * R]; }, .25);
    e.yay(H + .05, H + S, 30, () => { const q = m(), a = e.r(0, T), d = e.r(.15, .7); damla(e, [q[0] + Math.cos(a) * d, z() + .05, q[2] + Math.sin(a) * d], [Math.cos(a) * .15, e.r(1.4, 2.8), Math.sin(a) * .15], { g: -.6, omur: e.r(.5, .9), b0: e.r(.025, .05), sur: 1 }); });
    e.an(H + S, () => { const b = m(); for (let i = 0; i < e.say(ic ? 8 : 26); i++) damla(e, [b[0] + e.r(-.4, .4), b[1] + e.r(.3, 1.5), b[2] + e.r(-.4, .4)], [e.r(-1.4, 1.4), e.r(-.4, 1.8), e.r(-1.4, 1.4)], { yer: z() + .02 }); }); e.asama('çözülme', H + S); e.ses('boyaDus', H + S, ic ? null : m()); },

  // Boya Damlası. yalniz: 'pat' patlama; oyunda uçuş ebruSusu ile çizilir
  ebru_q(e, p) { const pat = e.sec.yalniz === 'pat', G = e.sec.guc ?? 1, t0 = pat ? 0 : p.ucus, h = e.h, z = e.sec.zeminde ?? [h[0], pat ? h[1] : e.k[1], h[2]], r = p.r;
    if (!pat) { const y = e.yol(e.n(.5, .15, 1.3), h, .5); e.asama('uçuş', 0); e.parca('ebrudamla', 0, t0, (a, u) => { u.uR.value = 1; }, (a, u, k) => { a.position.set(...y(k)); a.scale.setScalar(.22); }); e.yay(0, t0, 40, (k) => damla(e, y(k), [e.r(-.5, .5), e.r(-.3, .5), e.r(-.5, .5)])); e.ses('damlaAt', 0, e.k); }
    e.asama('patlama', t0); e.parca('ebrudamla', t0, t0 + .12, (a, u) => { u.uR.value = 1.5; a.position.set(h[0], h[1] + .1, h[2]); }, (a, u, k) => { const b = .25 + r * .42 * cik(k); a.scale.set(b, b * (1 - .6 * k), b); });
    if (e.sec.zeminde !== null) birikinti(e, t0, 2.6 + 1.2 * G, z, r * .92, { ac: .22, erir: .5 });
    e.an(t0, () => { const n = e.say(26 + 42 * G); for (let i = 0; i < n; i++) { const a = e.r(0, T), q = e.r(.25, 1), v = r * e.r(1.6, 3.4); damla(e, [h[0], h[1] + .12, h[2]], [Math.cos(a) * v * q, e.r(1.2, 3 + 3 * G), Math.sin(a) * v * q], { b0: e.r(.05, .10 + .07 * G), omur: e.r(.5, 1), yer: z[1] + .03 }); } });
    // taç: yerden kalkıp dağılan kısa boya telleri
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + e.r(0, .8), c = Math.cos(a), s = Math.sin(a); kurdele(e, t0, t0 + .32, .16 + .12 * G, (k, t) => { const u = cik(t / .4) * r * (.35 + .6 * k); return [h[0] + c * u - s * k * .3, h[1] + .1 + Math.sin(k * PI * .9) * (.5 + .7 * G) * (1 - t * 1.1), h[2] + s * u + c * k * .3]; }, .2); }
    e.ses('damlaPat', t0, h, { guc: .9 + .7 * G }); e.sars(t0, h, .45 + 1.1 * G); },
  // Damla büyürken: çevreden avuca çekilen boya; dolunca tek halka damla. sec.yer: damlanın yeri
  ebru_dol(e, p) { const S = e.sure, y = () => (e.sec.yer ? e.sec.yer() : e.n(.5, .15, 1.3)), b = e.sec.kendi ? .5 : 1; e.asama('dolum', 0); e.ses('damlaDol', 0, e.sec.kendi ? null : y(), { sure: S });
    if (!e.sec.yer) e.parca('ebrudamla', 0, S + .6, (a, u) => { u.uR.value = 1; }, (a, u, k, tl) => { a.position.set(...y()); a.scale.setScalar(.06 + .15 * kis(tl / S)); });
    e.yay(0, e.sec.izle ? 1e6 : S + .5, 34, (k, tl) => { if (tl > S && e.R() < .75) return; const q = y(), a = e.r(0, T), z = e.r(-1, 1), w = Math.sqrt(1 - z * z), R = e.r(.28, .5) * b, o = e.r(.22, .34), v = [Math.cos(a) * w * R, z * R, Math.sin(a) * w * R]; damla(e, [q[0] + v[0], q[1] + v[1], q[2] + v[2]], v.map((x) => -x / o), { g: 0, sur: 0, omur: o, b0: .035 * b, b1: .015 * b }); });
    e.an(S, () => { const q = y(); for (let i = 0; i < 14; i++) { const a = i / 14 * T; damla(e, q, [Math.cos(a) * 1.3 * b, .35 * b, Math.sin(a) * 1.3 * b], { g: -2, omur: .35, b0: .05 * b }); } }); e.ses('damlaDolu', S, e.sec.kendi ? null : y()); },

  // Süzülüş: ayağının altında akan boya izi
  ebru_e(e, p) { const S = p.ucus, q = () => (e.sec.izle ? e.sec.izle() : e.n(p.m * kis(e.t / S))), I = [], kendi = e.sec.kendi, y0 = () => (e.sec.zemin ? e.sec.zemin() : e.k[1]); e.asama('süzülüş', 0); e.ses('boyaSuz', 0, kendi ? null : e.k); let son = null;
    e.sur(0, S, () => { const m = q(), z = y0(); if (!son || Math.hypot(m[0] - son[0], m[2] - son[2]) > .95) { son = [m[0], z, m[2]]; I.push(son); if (m[1] - z < 1.2 && I.length < 9) birikinti(e, e.t, 1.5, son, .62 + .12 * (I.length % 2), { ac: .16, erir: .35 }); } });
    if (!kendi) { const H = []; e.sur(0, S, () => { const m = q(); H.unshift([m[0], m[1], m[2]]); if (H.length > 40) H.pop(); }); for (const s of [-1, 1]) kurdele(e, 0.03, S, .22, (k) => { const m = H[Math.min(H.length - 1, Math.round(k * 24))] || q(); return [m[0] + e.s[0] * s * .25, m[1] + .95 + s * .3 + .14 * Math.sin(k * 8 + s), m[2] + e.s[2] * s * .25]; }, .35); }
    e.yay(0, S, 60, () => { const m = q(); damla(e, [m[0] + e.r(-.35, .35), y0() + .1, m[2] + e.r(-.35, .35)], [-e.y[0] * e.r(.5, 2) + e.r(-.8, .8), e.r(.6, 2), -e.y[2] * e.r(.5, 2) + e.r(-.8, .8)], { omur: .5, yer: y0() + .02 }); }); if (!e.sec.izle) Y.ebru_perde(e, { sure: 2.4 }); },
  // Önünde taşıdığı perde. sec.izle/yaw: kişi ve bakışı; degdi(p): değen mermi halkası
  ebru_perde(e, p) { const S = e.sec.izle ? e.sure : p.sure, kendi = e.sec.kendi, D = [0, 1, 2, 3].map(() => [0, 0, -9]), q = () => (e.sec.izle ? e.sec.izle() : e.n(p.m === 0 ? 0 : 7 * kis(e.t / .5))), aci = () => (e.sec.yaw ? e.sec.yaw() : e.aci); let sira = 0, ag = null; const O = .95; e.asama('perde', 0); e.tut = S;
    e.degdi = (n) => { const y = aci(), m = q(), x = (n[0] - m[0]) * Math.cos(y) - (n[2] - m[2]) * Math.sin(y); D[sira++ % 4] = [kis(x, -1.4, 1.4), kis(n[1] - m[1] - 1.17, -1.2, 1.2), e.t]; for (let i = 0; i < e.say(kendi ? 5 : 10); i++) damla(e, n, sacil(e, [-Math.sin(y), 0, -Math.cos(y)], 1.2, 1.3), { omur: .4, b0: .035 }); };
    if (!e.sec.izle) for (let i = 0; i < 4; i++) e.an(.8 + i * .3, () => { const m = q(), y = aci(); e.degdi([m[0] - Math.sin(y) * O + Math.cos(y) * e.r(-.8, .8), m[1] + e.r(.6, 1.9), m[2] - Math.cos(y) * O - Math.sin(y) * e.r(-.8, .8)]); });
    e.parca('ebruperde', 0, S + .4, (a, u) => { u.uE.value = kendi ? 1 : 0; for (let i = 0; i < 4; i++) u.uDg.value[i].set(0, 0, -1, 0); }, (a, u, k, tl) => { const m = q(), y = aci(); a.position.set(m[0] - Math.sin(y) * O, m[1] + 1.17, m[2] - Math.cos(y) * O); a.rotation.y = y; u.uK.value = cik(tl / .3); u.uB.value = yum(S - .55, S + .3, tl); for (let i = 0; i < 4; i++) u.uDg.value[i].set(D[i][0], D[i][1], e.t - D[i][2] < .6 ? (e.t - D[i][2]) / .6 : -1, 0); }); },

  // Gerçeklik Kırılması: yukarıdan inen üç damla, yayılan ebru, kenarından yükselen boya buğusu
  ebru_x(e, p) { const H = p.hazir, S = e.sure || 6, h = e.h, r = p.r; e.asama('çağrı', 0); if (!e.sec.oyunda) e.ulti(); e.ses('ebruYay', Math.max(0, H - .25), h);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, d = i ? r * .4 : 0, k = [h[0] + Math.cos(a) * d, h[1], h[2] + Math.sin(a) * d], t = H * (.45 + i * .25); e.parca('ebrudamla', Math.max(0, t - .4), t, (x, u) => { u.uR.value = 1; }, (x, u, q) => { x.position.set(k[0], k[1] + 5.5 * (1 - q * q), k[2]); x.scale.set(.2, .26, .2); }); e.an(t, () => { for (let j = 0; j < e.say(12); j++) { const b = e.r(0, T); damla(e, [k[0], k[1] + .06, k[2]], [Math.cos(b) * e.r(.6, 2), e.r(1.4, 3.2), Math.sin(b) * e.r(.6, 2)], { yer: k[1] + .03 }); } }); if (t < H) birikinti(e, t, H - t + .35, k, 1, { ac: .2, erir: .75 }); e.ses('boyaDus', t, k, { guc: .6 }); }
    e.asama('yayılma', H); e.tut = H + S; e.parca('ebruyer', H, H + S + .7, (a, u) => { a.position.set(h[0], h[1] + .04, h[2]); a.scale.setScalar(r * 2.12); u.uR.value = r; u.uE.value = 1; }, (a, u, k, tl) => { u.uK.value = cik(tl / (p.yayil || .4)); u.uB.value = yum(S, S + .7, tl); });
    e.parca('ebrukenar', H, H + S + .6, (a, u) => { a.position.set(h[0], h[1] + .02, h[2]); u.uR.value = r; }, (a, u, k, tl) => { const b = cik(tl / (p.yayil || .4)); a.scale.set(r * b * .985, 2.1, r * b * .985); a.rotation.y = tl * .05; u.uK.value = yum(.1, .6, tl); u.uB.value = yum(S, S + .6, tl); });
    e.yay(H + .2, H + S, 26, () => { const a = e.r(0, T), d = Math.sqrt(e.R()) * r * .95; damla(e, [h[0] + Math.cos(a) * d, h[1] + .06, h[2] + Math.sin(a) * d], [e.r(-.1, .1), e.r(.5, 1.3), e.r(-.1, .1)], { g: 0, sur: .4, omur: e.r(1, 1.8), b0: e.r(.03, .07), b1: .01, uz: .01, eks: [h[0], h[2], .22] }); });
    for (let t = H; t < H + S - .5; t += 2) e.ses('ebruAk', t, h, { sure: Math.min(2.2, H + S - t) }); e.sars(H, h, 1.1); e.ses('bitis', H + S, h); },
  // Yönü ve görüntüsü bozulan kişinin başında ve göğsünde ağır dönen kurdeleler. Kendi ekranında yok (orada bütün görüntü bozulur)
  ebru_kirik(e, p) { const S = e.sec.izle ? 1e6 : e.sure, m = () => kisi(e); e.asama('kırık', 0); for (let i = 0; i < 2; i++) kurdele(e, 0, S, .11 - .02 * i, (k, t) => { const b = m(), w = (i ? -1 : 1) * (t * 1.5 + k * 4.2), R = i ? .44 : .30; return [b[0] + Math.cos(w) * R, b[1] + (i ? 1.12 : 1.72) + .10 * Math.sin(w * 1.0 + t * .7 + i), b[2] + Math.sin(w) * R]; }, .3);
    e.yay(0, S, 7, () => { const b = m(), a = e.r(0, T); damla(e, [b[0] + Math.cos(a) * .35, b[1] + e.r(.9, 1.8), b[2] + Math.sin(a) * .35], [0, -.3, 0], { g: -3, omur: .6, b0: e.r(.025, .045) }); }); },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] };
