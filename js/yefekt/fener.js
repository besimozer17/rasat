// FENER'in efektleri. Özgün fikir: deniz feneri ışığı. Omuzdaki pirinç mercekten sıcak, içinde toz yüzen sarı-beyaz bir demet çıkar; kırılır, yayılır, ayrılır. Kırmızı ışın yok, gözden çıkan hiçbir şey yok.
// Nöbet güvenliği: hiçbir ışık saniyede üçten çok yanıp sönmez; parlama bir kez yükselir, yumuşak iner.
// Oyunda: sec.agiz() -> {a: mercek, v: yön} · sec.kollar: [[nokta...]...] · sec.akim() -> {evre: 'dolum' | 'akim', oran, kollar} | null · sec.kendi: kendi ekranı
import { efekt, TUR, COK, ONCARPIM } from './cekirdek.js';
import * as THREE from 'three';
import { kis, yum, cik } from './etki.js';
import * as G from './golge.js';
import { V_FENERISIN, F_FENERISIN, F_FENERYER } from './golge-fener.js';
import { YETENEK } from './tablo.js';
const T = Math.PI * 2, S0 = [1.0, .93, .74], S1 = [1.0, .66, .22], ONGUN = { side: THREE.DoubleSide, forceSinglePass: true };
Object.assign(TUR, { fenerisin: ['dik', V_FENERISIN, F_FENERISIN, { ...ONCARPIM, ...ONGUN, duvar: 1 }, 9], feneryer: ['kare', G.V_DUZ, F_FENERYER, { ...ONCARPIM, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, 2] });
Object.assign(COK, { fenerisin: 10, feneryer: 2, n_mercekDik: 2 });
const uz = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ileri = (a, v, u) => [a[0] + v[0] * u, a[1] + v[1] * u, a[2] + v[2] * u];
const yonu = (a, b) => { const u = uz(a, b) || 1; return [(b[0] - a[0]) / u, (b[1] - a[1]) / u, (b[2] - a[2]) / u]; };
const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.sec.demo && e.kimlik === 'fener_p' ? [e.h[0] + .9, 0, e.h[2] - 1.5] : e.kukla ? e.kukla(e.t) : e.k);
const agiz = (e) => (e.sec.agiz ? e.sec.agiz() : { a: e.n(.05, -.21, 1.55), v: e.y });
const kivil = (e, p, v, o = {}) => e.pc(p, v, { tip: 1, omur: e.r(.25, .6), b0: .022, b1: .004, uz: .035, sur: 1.5, g: -3, c0: S0, c1: S1, eki: 1, ...o });
const parilti = (e, p, b, omur = .3) => { e.pc(p, [0, 0, 0], { tip: 0, omur, b0: b, b1: b * .4, c0: [.9, .7, .36], c1: [.4, .22, .05], eki: 1 }); e.pc(p, [0, 0, 0], { tip: 6, omur: omur * 1.2, b0: b * .9, b1: b * .3, c0: S0, c1: S1, eki: 1 }); };
const sacil = (e, p, n, h) => { for (let i = 0; i < e.say(n); i++) { const a = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z); kivil(e, p, [Math.cos(a) * q * h * e.r(.4, 1), z * h * e.r(.4, 1), Math.sin(a) * q * h * e.r(.4, 1)]); } };
const kisalt = (l) => (l.length > 1 && uz(l[0], l[1]) < .02 ? l.slice(1) : l);
// ışın parçası. yer(k, tl) -> {a, b, r0, r1, g: güç} | null
function isin(e, t0, t1, ince, sonme, yer) {
  e.parca('fenerisin', t0, t1, (o, u) => { e.boya(o, [.5, .3, .08], S1, S0); u.uK.value = ince; u.uB.value = sonme; }, (o, u, k, tl) => { const q = yer(k, tl); o.visible = !!q && q.g > .004 && uz(q.a, q.b) > .05; if (!o.visible) return; u.uP0.value.set(...q.a); u.uP1.value.set(...q.b); u.uR.value = q.r0; u.uE.value = q.r1 ?? q.r0; u.uA.value = q.g; if (q.s != null) u.uB.value = q.s; });
}
// galeride kol yoksa: duvara çarpıp seken örnek yol
const ornek = (e, sek = true) => { const { a } = agiz(e), b = e.n(6.5, 1.2, 1.3); return sek ? [[a, b, e.n(2.5, 4, 1.2)]] : [[a, b]]; };

const Y = {
  // Tarama: fenerin hüzmesi gizleneni yakaladı; mercekten kişiye ince bir ışık iner, çevresinde iki ışık halkası açılır
  fener_p(e, p) { const S = p.sure, h = () => { const q = kisi(e); return [q[0], q[1] + 1.05, q[2]]; }; e.asama('yakalama', 0); if (e.sec.agiz) isin(e, 0, .5, 3, 0, (k) => ({ a: agiz(e).a, b: h(), r0: .05, r1: .28, g: .55 * (1 - yum(.4, 1, k)) })); e.halkalar(0, S, 2, (i, k, tl) => { const q = h(); return [q[0], q[1] - .8 + 1.5 * cik(kis(tl / .5 - i * .25)), q[2], Math.PI / 2, 0, 0, .52 + .06 * i]; }, { kal: .045, a: (k) => .9 * (1 - yum(.55, 1, k)), eki: .6 }); e.yay(0, S * .6, 22, () => { const q = h(), a = e.r(0, T); kivil(e, [q[0] + Math.cos(a) * .45, q[1] + e.r(-.8, .7), q[2] + Math.sin(a) * .45], [0, e.r(.2, .8), 0], { g: 0, b0: .03 }); }); if (!e.sec.sessiz) e.ses('taramaBul', 0, null, { guc: .8 }); },

  // Kırık Işık: ince ışın bir anda yolunu doldurur, sektiği yerde cam gibi çakar, yavaşça söner
  fener_c(e, p) {
    const S = p.sure, kollar = (e.sec.kollar || ornek(e)).map((l) => kisalt(l.map((q) => [...q]))), kendi = e.sec.kendi; if (e.sec.agiz) kollar[0][0] = agiz(e).a; e.asama('ışık', 0); e.asama('sönme', S * .4); e.sure = S;
    kollar.slice(0, 4).forEach((l, i) => { let yol = 0; for (let j = 0; j < l.length - 1; j++) { const a = l[j], b = l[j + 1], t0 = yol / 260; yol += uz(a, b); isin(e, t0, S, 4.2, 0, (k, tl) => ({ a, b, r0: i || j ? .17 : .12, r1: .17, g: 1.5 * (1 - yum(.12, 1, k)) + .5 * Math.exp(-tl * 14) }));
      const v = yonu(a, b), u = uz(a, b); e.an(t0, () => { for (let s = kendi && !i && !j ? 2 : .4; s < u; s += 1.1) e.pc(ileri(a, v, s + e.r(0, .8)), [e.r(-.15, .15), e.r(.02, .3), e.r(-.15, .15)], { tip: 0, omur: e.r(.4, 1), b0: .035, b1: .01, c0: S0, c1: S1, eki: 1 }); }); // ardında kalan ışıklı toz
      const son = j === l.length - 2; e.an(t0 + .01, () => { parilti(e, b, son ? .7 : 1.1, .28); sacil(e, b, son ? 10 : 18, son ? 3 : 5); }); if (!e.sec.sessiz) e.ses(son ? 'isikVur' : 'isikSek', t0 + .02 + j * .05, b, { guc: i ? .5 : 1 }); } });
    if (!e.sec.sessiz) e.ses('isikKir', 0, kendi ? null : kollar[0][0]); const q = kollar[0][kollar[0].length - 1]; e.isikYer(0, S, [q[0], Math.max(e.k[1], q[1] - 1.5), q[2]], 1.6, .5);
  },

  // İtiş Hüzmesi: mercek kapağı açılır, geniş ışık bir dalga gibi önünü süpürür; kollar mercekten de çıkar. sec.ek: [[x, y, z, vx, vy, vz]...]
  fener_q(e, p) {
    const S = p.sure, r = p.r, A = p.aci, { a, v } = agiz(e), kendi = e.sec.kendi, K = [{ a, v, r, aci: A }, ...(e.sec.ek || []).map((q) => ({ a: q.slice(0, 3), v: q.slice(3), r: p.r2 || 10, aci: p.aci2 || .35, ek: 1 }))]; e.asama('açılma', 0); e.asama('sönme', S * .5); e.sure = S;
    for (const c of K) {
      const s = [-c.v[2], 0, c.v[0]], L = Math.hypot(...s) || 1; for (let i = 0; i < 3; i++) s[i] /= L; const y = [s[1] * c.v[2] - s[2] * c.v[1], s[2] * c.v[0] - s[0] * c.v[2], s[0] * c.v[1] - s[1] * c.v[0]], yon = (x, w) => { const t = Math.tan(c.aci), q = c.v.map((n, i) => n + s[i] * x * t + y[i] * w * t), u = Math.hypot(...q); return q.map((n) => n / u); }, on = (tl) => c.r * cik(kis(tl / .2));
      if (!kendi || c.ek) isin(e, 0, S, 1.1, .8, (k, tl) => { const u = on(tl); return { a: c.a, b: ileri(c.a, c.v, u), r0: .06, r1: Math.tan(c.aci) * u, g: .75 * (1 - yum(.3, 1, k)) }; }); // gövde
      const n = c.ek ? 3 : 7; for (let i = 0; i < n; i++) { const d = yon((i / (n - 1) * 2 - 1) * .86, (i % 2 ? .22 : -.1) + e.r(-.08, .08)); isin(e, 0, S, 1.6, .7, (k, tl) => { const u = on(tl); return { a: c.a, b: ileri(c.a, d, u), r0: .03, r1: .1 * u, g: (kendi ? .42 : .55) * (1 - yum(.25, 1, k)) }; }); } // demetler
      e.an(.02, () => { for (let i = 0; i < e.say(c.ek ? 20 : 54); i++) { const x = e.r(-1, 1), w = e.r(-.35, .35), d = yon(x, w), b = e.r(.5, 2), h = c.r * e.r(2.2, 4.2); e.pc(ileri(c.a, d, b), d.map((q) => q * h), i % 3 ? { tip: 1, omur: e.r(.25, .5), b0: .03, b1: .008, uz: .03, sur: 3, c0: S0, c1: S1, eki: 1 } : { tip: 3, omur: e.r(.5, .9), b0: .12, b1: .6, sur: 3.4, c0: [.86, .8, .66], c1: [.6, .55, .45], eki: .15, donH: 1, yer: -9999 }); } }); // ışığın önünde savrulan toz
      { const o = ileri(c.a, c.v, c.r * .5); e.isikYer(0, S, [o[0], e.k[1], o[2]], c.r * .55, .55); }
    }
    if (!kendi) e.an(0, () => parilti(e, a, .7, .35)); e.ses('huzmeVur', 0, kendi ? null : a); e.sars(0, a, .8);
  },

  // Mercek Kur: üç ayaklı sehpada pirinç çerçeveli kademeli mercek; önündeki yerde ışık yelpazesi. e.parla(): birini gördü
  fener_e(e, p) {
    const h = e.h, S = e.sec.izle || e.sec.oyunda ? 1e6 : e.sure, yaw = () => (e.sec.yaw ? e.sec.yaw() : e.aci), cam = [h[0], h[1] + (p.boy || 1.35), h[2]]; let g = 0, son = 0; e.asama('kurulum', 0); if (S < 1e5) e.asama('sönme', S); e.tut = S;
    e.parca('n_mercekDik', 0, S + .15, (o, u) => { u.uC3.value.set(1, 1, 1); u.uK.value = 1; }, (o, u, k, tl) => { const b = cik(kis(tl / .22)); e.m.matris(o, 0, h[0], h[1], h[2], 0, yaw(), 0, Math.max(.001, b * (1 - yum(S, S + .15, tl)))); });
    e.parca('feneryer', .1, S, (o, u) => { e.boya(o, [.5, .3, .08], S1, S0); u.uE.value = p.aci || .785; o.scale.setScalar(2 * (p.yer || 4.5)); o.position.set(h[0], h[1] + .035, h[2]); }, (o, u, k, tl) => { o.rotation.y = yaw(); u.uA.value = kis(tl / .4) * (1 - yum(S - .3, S, tl)); u.uB.value = g; });
    e.sur(0, S, (k, tl, dt) => { g = Math.max(0, g - dt * 1.4); if ((son -= dt) <= 0) { son = .12; e.pc(cam, [0, 0, 0], { tip: 0, omur: .3, b0: .30 + .35 * g, b1: .26 + .3 * g, c0: [.22 + .3 * g, .15 + .2 * g, .05], c1: [.1, .06, .01], eki: 1 }); } });
    e.yay(0, S, 3, () => { const y = yaw() + e.r(-.6, .6), u = e.r(.4, 3); e.pc([cam[0] - Math.sin(y) * u, cam[1] + e.r(-.5, .4), cam[2] - Math.cos(y) * u], [0, e.r(-.08, .1), 0], { tip: 0, omur: e.r(.9, 1.6), b0: .022, b1: .006, c0: S0, c1: S1, eki: 1 }); });
    e.an(.06, () => sacil(e, [h[0], h[1] + .08, h[2]], 8, 1.6)); e.ses('mercekKur', 0, h); e.parla = () => { g = 1; };
  },
  // Kırılan mercek: cam kıymığı ve pirinç
  fener_kir(e) { const h = e.h; e.sur(0, 1, () => {}); e.asama('kırılma', 0); e.an(0, () => { parilti(e, h, .9, .35); for (let i = 0; i < e.say(26); i++) { const a = e.r(0, T), v = e.r(.8, 3.6); e.pc(h, [Math.cos(a) * v, e.r(.2, 3), Math.sin(a) * v], { tip: 4, omur: e.r(.5, 1), b0: e.r(.04, .11), b1: .03, g: -9, c0: i % 3 ? [1, .93, .72] : [.70, .50, .20], c1: i % 3 ? [.8, .62, .3] : [.4, .27, .1], eki: 0, donH: 11, yer: h[1] - 1.3 }); } }); e.sac(0, 12, [h[0], h[1] - .5, h[2]], { tip: 3, omur: .6, b0: .1, b1: .4, h0: .4, h1: 1.4, c0: [.6, .56, .48], c1: [.45, .42, .38], eki: 0, donH: 1 }); e.ses('mercekKir', 0, h); },

  // Omuz merceğinin parlaması: C ve Q'nun ön uyarısı. Kendi ekranında yalnız sol kenarda sıcak bir ışık
  fener_isi(e, p) { const S = p.sure; e.asama('parlama', 0); e.sur(0, S, (k) => { const { a, v } = agiz(e), g = yum(0, .8, k); e.pc(ileri(a, v, .08), [0, 0, 0], { tip: 0, omur: .08, b0: (e.sec.kendi ? .3 : .4) * g + .05, b1: (e.sec.kendi ? .25 : .34) * g + .05, c0: [.55 * g, .4 * g, .16 * g], c1: [.2, .12, .02], eki: 1 }); }); e.ses('fenerParla', 0, e.sec.kendi ? null : agiz(e).a, { sure: S }); },
  // Omuzdan öne düşen kısa hüzme: pasifin nereye baktığını herkes görür
  fener_oyuk(e) { isin(e, 0, 1e6, 1.5, 1, (k, tl) => { const q = agiz(e), u = e.sec.boy ? e.sec.boy() : 3; return { a: q.a, b: ileri(q.a, q.v, u), r0: .03, r1: .24 * u, g: .3 * kis(tl / .4) }; }); },

  // Fener Taraması: mercekler ısınır, sonra kalın ışın akar; deldiği duvarın iki yüzünde ışık halkası, delemediğinde saçılan parıltı
  fener_x(e, p) {
    const D = p.hazir, oyun = !!e.sec.akim, S = oyun ? 1e6 : D + e.sure, kendi = e.sec.kendi, bak = oyun ? e.sec.akim : () => ({ evre: e.t < D ? 'dolum' : 'akim', oran: kis(e.t / D), kollar: ornek(e, false).map((l) => [{ a: l[0], b: l[1] }]) }); e.asama('ısınma', 0); if (!oyun) { e.asama('ışın', D); e.asama('sönme', S); e.ulti(); }
    let q = null, on = null, ak = 0, sn = 0, L = []; e.sur(0, S, (k, tl, dt) => {
      q = bak(); const ev = q?.evre || null; if (ev !== on) { const sus = e.m.sessiz; if (!sus) { if (ev === 'dolum') e.m.ses?.cal('taramaDol', 'fener', kendi ? null : kisi(e), { sure: D }); else if (!ev && on) e.m.ses?.cal('taramaSus', 'fener', kendi ? null : kisi(e)); } if (ev === 'akim') { sn = 0; e.m.sarsinti(agiz(e).a, .5); } on = ev; }
      ak = ev === 'akim' ? Math.min(1, ak + dt * 9) : Math.max(0, ak - dt * 7); if (ev === 'akim') L = q.kollar.flat().slice(0, 9); if (!ev) return; const { a, v } = agiz(e), o = ev === 'dolum' ? q.oran : 1;
      e.pc(ileri(a, v, .06), [0, 0, 0], { tip: 0, omur: .08, b0: (kendi ? .32 : .52) * (.25 + .75 * o), b1: (kendi ? .28 : .44) * (.25 + .75 * o), c0: [.6 * o, .43 * o, .17 * o], c1: [.2, .12, .03], eki: 1 });
      if (ev === 'akim' && (sn -= dt) <= 0) { sn = .4; if (!e.m.sessiz) e.m.ses?.cal('taramaAk', 'fener', kendi ? null : a, { sure: .55 }); } });
    for (let i = 0; i < 9; i++) isin(e, 0, S, 2.1, 0, () => { const s = L[i]; if (!s || ak < .01) return null; const ilk = i === 0; return { a: s.a, b: s.b, r0: ilk ? (kendi ? .07 : .16) : .5, r1: s.cam ? .3 : .55, g: ak * (s.delik ? .95 : 1.35), s: s.duvar || s.cam ? 0 : .7 }; });
    e.halkalar(0, S, 8, (i) => { const s = L.filter((z) => z.cikis)[i >> 1]; if (!s || ak < .3) return [0, -99, 0, 0, 0, 0, .001]; const u = i % 2 ? s.cikis : s.b, n = s.duvar ? [s.duvar.nx, s.duvar.ny, s.duvar.nz] : [0, 0, 1], f = i % 2 ? -.04 : .04, yat = Math.abs(n[1]) > .7; return [u[0] + n[0] * f, u[1] + n[1] * f, u[2] + n[2] * f, yat ? Math.PI / 2 : 0, yat ? 0 : Math.atan2(n[0], n[2]), 0, .42]; }, { kal: .16, a: () => .95 * ak, eki: .8 }); // delinen duvarın iki yüzü
    e.yay(0, S, 70, () => { if (q?.evre !== 'akim' || !L.length) return; const s = L[(e.R() * L.length) | 0], v = yonu(s.a, s.b), U = uz(s.a, s.b), b = ileri(s.b, v, -.08); if (e.R() < .5) { if (s.cam) return; kivil(e, b, [-v[0] * e.r(1, 4) + e.r(-2.6, 2.6), e.r(-1, 3), -v[2] * e.r(1, 4) + e.r(-2.6, 2.6)]); if (e.R() < .3) e.pc(b, [0, 0, 0], { tip: 0, omur: .25, b0: .9, b1: .7, c0: [.35, .24, .09], c1: [.1, .06, .01], eki: 1 }); } else e.pc(ileri(s.a, v, e.r(kendi && s === L[0] ? 2 : .2, U)).map((z) => z + e.r(-.35, .35)), v.map((z) => z * e.r(1, 5)), { tip: 0, omur: e.r(.3, .8), b0: .04, b1: .01, c0: S0, c1: S1, eki: 1 }); });
  },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] || {} };
