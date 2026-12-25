// Bir efekt örneği: tohumlu rastgelelik + zaman çizelgesi + ortak yapı taşları (mermi, duman, patlama, flaş, alan ...).
import * as THREE from 'three';
import { hex, rastgele, KALITE, TAKIM } from './cekirdek.js';
import { KARAKTER } from './tablo.js';
import { elKureBoya } from './nesne.js';
export const PAL = {}; for (const k in KARAKTER) { const q = KARAKTER[k]; PAL[k] = { k: hex(q.koyu), a: hex(q.ana), p: hex(q.parlak), v: hex(q.vurgu), d: q.duman.map(hex), ton: q.ton }; }
export const BEYAZ = [1, 1, 1], KURUM = hex('#1b1517');
export const kar = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = (a, b, x) => { x = kis((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const cik = (x) => 1 - Math.pow(1 - kis(x), 3), firla = (x) => { x = kis(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
const T = Math.PI * 2;

export class Etki {
  constructor(m, kimlik, T, sec) { this.m = m; this.kimlik = kimlik; this.T = T; this.p = sec.p ? { ...T.p, ...sec.p } : T.p; this.sec = sec; this.t = 0; this.isler = []; this.canli = []; this.asamalar = []; this.sonuc = 0; this.bitti = false; this.tut = 0; this.R = rastgele(sec.tohum ?? 1); this.karakter = kimlik.split('_')[0]; this.c = PAL[this.karakter]; this.takim = sec.takim === 'dusman' ? 'dusman' : 'dost'; this.tk = TAKIM[this.takim];
    const k = sec.konum || [0, 0, 0], y = sec.yon || [0, 0, -1], l = Math.hypot(y[0], y[2]) || 1; this.k = [...k]; this.y = [y[0] / l, 0, y[2] / l]; this.s = [-this.y[2], 0, this.y[0]]; this.aci = Math.atan2(-this.y[0], -this.y[2]); this.h = sec.hedef ? [...sec.hedef] : this.n(this.p.m || 0, 0, 0); this.sure = sec.sure ?? this.p.sure ?? 0; }
  baslat() { this.T.kur(this, this.p, this.c); this.sonT = this.tut || this.sonuc; this.asamalar.sort((a, b) => a[1] - b[1]); }
  n(i, y = 0, u = 0, k = this.k) { return [k[0] + this.y[0] * i + this.s[0] * y, k[1] + u, k[2] + this.y[2] * i + this.s[2] * y]; }
  r(a = 0, b = 1) { return a + (b - a) * this.R(); }
  asama(ad, t) { this.asamalar.push([ad, t]); }
  // --- zaman çizelgesi ---
  an(t, fn) { this.isler.push({ t0: t, t1: t, fn, tip: 0 }); this.sonuc = Math.max(this.sonuc, t); return this; }
  sur(t0, t1, fn) { this.isler.push({ t0, t1, fn, tip: 1 }); this.sonuc = Math.max(this.sonuc, t1); return this; }
  parca(tur, t0, t1, kur, her) { const j = { t0, t1, tip: 2, tur, kur, her, a: null }; this.isler.push(j); this.sonuc = Math.max(this.sonuc, t1); return j; }
  yay(t0, t1, hiz, fn) { let b = 0; return this.sur(t0, t1, (k, tl, dt) => { b += hiz * KALITE[this.m.kalite].oran * dt; while (b >= 1) { b--; fn(k, tl); } }); }
  ilerle(dt) { if (this.bitti) return; this.t += dt; const t = this.t; for (const j of this.isler) { if (j.bit || t < j.t0) continue;
      if (j.tip === 0) { j.bit = true; j.fn(); continue; } const son = t >= j.t1, k = j.t1 > j.t0 ? kis((t - j.t0) / (j.t1 - j.t0)) : 1, tl = Math.min(t, j.t1) - j.t0;
      if (j.tip === 1) { j.fn(k, tl, dt); if (son) j.bit = true; continue; }
      if (son) { j.bit = true; if (j.a) { this.m.birak(j.a); j.a = null; } continue; }
      if (!j.a) { const a = j.a = this.m.al(j.tur); this.boya(a); a.u.uS.value = this.R(); j.kur?.(a, a.u); } j.a.u.uT.value = tl; j.her?.(j.a, j.a.u, k, tl, dt); }
    if (t > this.sonuc + .02) this.durdur(); }
  bitir() { if (this.t < this.sonT) this.t = this.sonT; }                 // oyun alanı erken kapatırsa: sona erme aşamasına atla
  durdur() { for (const j of this.isler) if (j.a) { this.m.birak(j.a); j.a = null; } this.bitti = true; }
  boya(a, c1 = this.c.k, c2 = this.c.a, c3 = this.c.p) { const u = a.u; u.uC1.value.set(...c1); u.uC2.value.set(...c2); u.uC3.value.set(...c3); u.uTk.value.set(...this.tk); return a; }
  ses(tip, t, konum, o) { this.an(t, () => { if (!this.m.sessiz) this.m.ses?.cal(tip, this.karakter, konum || this.k, o); }); }
  sars(t, konum, guc) { this.an(t, () => this.m.sarsinti(konum, guc)); }
  ekran(alan, t0, t1, fn) { const g = this.sec.ekranGec || 0; t0 += g; t1 += g; this.an(t0, () => { const u = this.m.ekran.material.uniforms; u.uC2.value.set(...this.c.a); u.uC3.value.set(...this.c.p); }); this.sur(t0, t1, (k, tl) => { if (this.sec.ekran !== false) this.m.ekranYaz(alan, fn(k, tl)); }); }
  pc(p, v, o) { if (this.m.atla) return;
    // büyük duman ve alev topakları zemine yarıçapı kadar yukarıda oturur: düz kesik görünmez
    const b = (o.tip === 3 || o.tip === 2) && o.yer === undefined ? Math.max(o.b0 || 0, o.b1 || 0) : 0; if (b > .45) { const u = p[1] + .3, z = Math.max(this.k[1] <= u ? this.k[1] : -9999, this.h[1] <= u ? this.h[1] : -9999); if (z > -9999 && p[1] - z < 4) o = { ...o, yer: z + b * .32 }; }
    this.m.par.ekle(p[0], p[1], p[2], v[0], v[1], v[2], o); }
  say(n) { return Math.max(1, Math.round(n * KALITE[this.m.kalite].oran)); }
  // n parçacığı küresel dağıt. yuk: yukarı eğilim
  sac(t, n, konum, o) { this.an(t, () => { const N = this.say(n), k = typeof konum === 'function' ? konum() : konum; for (let i = 0; i < N; i++) { const a = this.r(0, T), z = this.r(o.alt ?? -.2, 1), q = Math.sqrt(Math.max(0, 1 - z * z)), h = this.r(o.h0 ?? 2, o.h1 ?? 6), b = o.yr || 0; const y = [Math.cos(a) * q, z, Math.sin(a) * q];
        this.pc([k[0] + y[0] * b, k[1] + y[1] * b, k[2] + y[2] * b], [y[0] * h, y[1] * h + (o.yuk || 0), y[2] * h], { ...o, omur: this.r(o.omur * .65, o.omur * 1.2), b0: this.r((o.b0 ?? .1) * .7, (o.b0 ?? .1) * 1.3), don: o.uz ? 0 : this.r(0, T), donH: o.donH ? this.r(-o.donH, o.donH) : 0 }); } }); }
  // --- ortak yapı taşları ---
  // Balistik/kavisli yol: konum(k) fonksiyonu döndürür
  yol(a, b, yuk = 1, yan = 0) { return (k) => { const e = 4 * k * (1 - k); return [a[0] + (b[0] - a[0]) * k + this.s[0] * yan * e, a[1] + (b[1] - a[1]) * k + yuk * e, a[2] + (b[2] - a[2]) * k + this.s[2] * yan * e]; }; }
  mermi(t0, t1, yol, o = {}) { let onc = null; const c = o.c || this.c;
    if (o.kure) this.parca('elkure', t0, t1, (a) => elKureBoya(a, ...o.kure), (a, u, k, tl) => { a.position.set(...yol(k)); a.scale.setScalar((o.b || .16) / .03 * Math.min(1, .3 + tl * 9)); });
    if (o.nesne) this.parca('n_' + o.nesne, t0, t1 + (o.kal || 0), (a, u) => { u.uC3.value.set(1, 1, 1); u.uK.value = 1; }, (a, u, k, tl) => { const q = kis(tl / (t1 - t0)), p = yol(q), v = yol(Math.max(0, q - .02)), w = q < .02 ? yol(.04) : p, d = q < .02 ? yol(0) : v; const ry = Math.atan2(-(w[0] - d[0]), -(w[2] - d[2])), rx = Math.atan2(w[1] - d[1], Math.hypot(w[0] - d[0], w[2] - d[2])); const s = (o.b || 1) * Math.min(1, .3 + tl * 9);
        this.m.matris(a, 0, p[0], p[1], p[2], q >= 1 ? 0 : o.don ? tl * o.don : rx, ry, o.don ? tl * o.don * .6 : 0, s); });
    const ky = o.kuy ?? .32; if (o.iz !== 0) this.parca('serit', t0, t1 + ky, (a, u) => { u.uKal.value = o.iz || .22; this.boya(a, c.k, c.a, c.p); }, (a, u, k, tl) => { const N = u.uN.value, z = o.izT || .30, d = t1 - t0; for (let i = 0; i < 24; i++) { const q = yol(kis((tl - i / 23 * z) / d)); N[i].set(q[0], q[1], q[2]); } u.uA.value = 1 - yum(d, d + ky + .001, tl); });
    this.sur(t0, t1, (k, tl, dt) => { const p = yol(k); if (o.par !== 0) { if (this.R() < dt * 16) this.pc(p, [0, 0, 0], { omur: .14, b0: (o.par || .55), b1: (o.par || .55) * .8, tip: 0, c0: c.a.map((q) => q * .4), eki: 1 }); /* zayıf hale: cismin biçimini örtmez */ if (this.R() < dt * 30 * KALITE[this.m.kalite].oran) this.pc(p, [this.r(-.7, .7), this.r(-.4, .9), this.r(-.7, .7)], { omur: .45, b0: .09, b1: .02, tip: o.kop ?? 0, c0: c.p, c1: c.a, eki: o.kop === 4 ? 0 : 1, g: -1, donH: 5 }); } onc = p; }); }
  duman(t0, konum, r, sure, o = {}) { const ac = o.ac || .45, kap = o.kap || .9, t1 = t0 + ac + sure + kap, d = o.renk || this.c.d, by = o.by ?? r * .62; this.tut = Math.max(this.tut, t0 + ac + sure);
    const buy = (tl) => tl < ac ? .12 + .88 * firla(tl / ac) : 1; const son = (tl) => yum(ac + sure, ac + sure + kap, tl);
    this.parca('duman', t0, t1, (a) => { this.boya(a, ...d); a.position.set(konum[0], konum[1] + by, konum[2]); }, (a, u, k, tl) => { const b = buy(tl) * r; a.scale.set(b, b * (o.bas || 1), b); u.uK.value = o.kabar ?? 1; u.uB.value = son(tl); const kl = ac + sure - tl; u.uE.value = sure > 6 && kl > 0 && kl < 1.5 ? .35 + .65 * Math.pow(Math.sin((1.5 - kl) * Math.PI * 2), 2) : 0; }); // son 1,5 sn: kabuk içten ve dıştan nabız gibi parlar
    if (sure > 6 && o.ses !== 0) this.ses('uyari', t0 + ac + sure - 1.5, konum);
    this.parca('tul', t0, t1, (a) => { this.boya(a, ...d); a.position.set(konum[0], konum[1] + by, konum[2]); }, (a, u, k, tl) => { const b = buy(tl) * r * (1.13 + son(tl) * .10); a.scale.set(b, b * (o.bas || 1), b); u.uB.value = son(tl); u.uA.value = .9; });
    // içerisi: yalnız kamera dumanın içindeyken 1,3 m ötesini kapatan örtü. Kapıdan geçer gibi olmasın diye giriş ve çıkışta duman gövdenin çevresinde kısa süre döner
    const G_ = { ic: false, d: 0 }, M_ = [konum[0], konum[1] + by, konum[2]], uz = (q, b) => Math.hypot(q[0] - M_[0], (q[1] - M_[1]) / (o.bas || 1), q[2] - M_[2]) / b;
    const savur = (q, n, bk) => { for (let i = 0; i < this.say(n); i++) { const a = this.r(0, T), z = this.r(-.7, .5), R_ = this.r(.45, .85); this.pc([q[0] + Math.cos(a) * R_, q[1] + z, q[2] + Math.sin(a) * R_], [-Math.sin(a) * 1.7, this.r(-.1, .5), Math.cos(a) * 1.7], { tip: 3, omur: this.r(.45, .8), b0: .16 * bk, b1: .62 * bk, sur: 1.6, c0: d[2], c1: d[1], eki: 0, donH: 1.6, yer: -9999, eks: [q[0], q[2], 2.2] }); } };
    this.sur(t0, t1, (k, tl, dt) => { G_.d *= Math.exp(-dt * 2.6); const K = this.m.kamera, b = buy(tl) * r; if (K) { const q = K.position, ic = uz([q.x, q.y, q.z], b) < 1.06; if (ic !== G_.ic) { G_.ic = ic; if (tl > .05 && son(tl) < .6) { G_.d = 1; savur([q.x, q.y - .15, q.z], 9, .8); } } } const L = this.sec.kisiler?.(); if (L) { const E = this.icte ||= new Map(); for (const [no, x, y, z] of L) { const ic = uz([x, y + .9, z], b) < 1, e = E.get(no); if (e !== undefined && e !== ic && son(tl) < .6) savur([x, y + 1, z], 7, 1.1); E.set(no, ic); } } });
    for (const [bo, al] of [[1.3, 1]]) this.parca('dumanic', t0, t1, (a) => { this.boya(a, ...d); a.position.set(...M_); }, (a, u, k, tl) => { const b = buy(tl) * r; a.scale.set(b, b * (o.bas || 1), b); a.visible = G_.ic; u.uK.value = bo; u.uR.value = b; u.uB.value = son(tl); u.uA.value = al * (1 - son(tl)); u.uE.value = G_.d; });
    const yr = Math.sqrt(Math.max(.1, r * r - by * by)); this.parca('z_hale', t0, t1, (a, u) => { this.boya(a, d[0], d[1], this.tk); a.scale.setScalar(yr * 2.3); a.position.set(konum[0], konum[1] + .02, konum[2]); u.uR.value = yr * 1.085; }, (a, u, k, tl) => { u.uA.value = Math.min(1, tl * 3) * (1 - son(tl)) * .8; });
    this.sac(t0 + .02, 22, [konum[0], konum[1] + by * .7, konum[2]], { tip: 3, omur: .75, b0: r * .30, b1: r * .55, h0: r * 1.6, h1: r * 2.7, sur: 3.4, c0: d[2], c1: d[1], eki: 0, alt: -.1, donH: .8 });
    this.yay(t0 + ac, t0 + ac + sure, 8, () => { const a = this.r(0, T), z = this.r(.05, .8), q = Math.sqrt(1 - z * z); this.pc([konum[0] + Math.cos(a) * q * r * .92, konum[1] + by + z * r * .92, konum[2] + Math.sin(a) * q * r * .92], [Math.cos(a) * .14, .16, Math.sin(a) * .14], { tip: 3, omur: 1.7, b0: r * .18, b1: r * .36, c0: d[2], c1: d[1], eki: 0, donH: .4, eks: [konum[0], konum[2], .16] }); });
    this.sac(t0 + ac + sure, 20, [konum[0], konum[1] + by, konum[2]], { tip: 3, omur: 1.15, b0: r * .34, b1: r * .5, h0: .3, h1: 1, yr: r * .8, c0: d[2], c1: d[1], eki: 0, yuk: .5 });
    if (o.ses !== 0) { this.ses('duman', t0, konum); this.ses('bitis', t0 + ac + sure, konum); } }
  // Katmanlı patlama: yıldız + çok renkli top + kopuk dış çizgi + dikenler + basınç halkası + leke
  patla(t0, konum, r, o = {}) { const c = o.c || this.c, top = o.top || [c.k.map((x) => x * .42), c.a, c.p], y = o.yuk ?? .35, m = [konum[0], konum[1] + y * r * .5 + .1, konum[2]], g = o.guc ?? 1;
    this.parca('patlak', t0, t0 + (o.omur || .95), (a, u) => { this.boya(a, ...top); a.position.set(m[0], konum[1] + r * .30, m[2]); a.scale.setScalar(r * 1.02); u.uE.value = o.hava || 0; }, (a, u, k) => { u.uK.value = k; });
    this.parca('halka', t0, t0 + .30, (a, u) => { this.boya(a, c.a, c.p, BEYAZ); u.uKal.value = .05; u.uE.value = .9; }, (a, u, k) => { this.m.matris(a, 0, konum[0], konum[1] + .12, konum[2], Math.PI / 2, 0, 0, r * (.25 + .75 * cik(k * 1.4))); u.uA.value = (1 - k) * .9; });
    this.an(t0 + .14, () => { const N = this.say(o.toz ?? 14); for (let i = 0; i < N; i++) { const q = i / N * Math.PI * 2 + this.r(0, .3), h = r * this.r(2.6, 3.6); this.pc([konum[0] + Math.cos(q) * r * .25, konum[1] + .12, konum[2] + Math.sin(q) * r * .25], [Math.cos(q) * h, this.r(.1, .5), Math.sin(q) * h], { tip: 3, omur: this.r(.5, .85), b0: r * .10, b1: r * .30, sur: 3.6, c0: [.72, .66, .60], c1: [.46, .42, .40], eki: 0, donH: 1.2 }); } });
    if (o.halka !== 0) this.parca('z_basinc', t0, t0 + .55, (a, u) => { this.boya(a, c.k, c.v, c.p); a.scale.setScalar(r * 2.12); a.position.set(konum[0], konum[1] + .04, konum[2]); u.uR.value = r; }, (a, u, k) => { u.uK.value = cik(k) * .98; }); // halka gerçek hasar yarıçapında durur
    if (o.leke !== 0) this.parca('z_leke', t0 + .03, t0 + (o.leke || 2.6), (a, u) => { this.boya(a, o.is || KURUM, o.boya || c.a, c.p); a.scale.setScalar(r * 1.5); a.position.set(konum[0], konum[1] + .025, konum[2]); a.rotation.y = this.r(0, 6); u.uR.value = r * .707; u.uE.value = 1; }, (a, u, k, tl) => { u.uK.value = Math.min(1, .4 + tl * 7); u.uE.value = Math.max(0, 1 - tl * 1.6); u.uB.value = yum(.5, 1, k); });
    this.an(t0, () => { this.pc(m, [0, 0, 0], { tip: 6, omur: .10, b0: r * .7, b1: r * 1.0, c0: c.p, eki: .6, don: this.r(0, 1.5) }); this.pc(m, [0, 0, 0], { tip: 0, omur: .20, b0: r * 1.9, b1: r * 1.2, c0: c.a.map((x) => x * .34), c1: c.k.map((x) => x * .3), eki: 1 }); });
    this.sac(t0, 5 * g, m, { tip: 9, omur: .28, b0: r * .10, b1: r * .02, h0: r * 5, h1: r * 8.5, sur: 7, uz: .05, c0: c.p, c1: c.v, eki: .4, alt: 0 });
    this.sac(t0, 22 * g, m, { tip: 1, omur: .6, b0: .045, b1: .01, h0: r * 2, h1: r * 5, sur: 2.2, uz: .035, c0: c.p, c1: c.a, g: -9, yer: konum[1] + .02, alt: 0 });
    this.sac(t0 + .30, 12 * g, m, { yr: r * .45, tip: 3, omur: 1.0, b0: r * .16, b1: r * .42, h0: r * .7, h1: r * 1.7, sur: 2.4, c0: o.is1 || [.40, .36, .36], c1: o.is2 || [.24, .22, .23], eki: 0, yuk: r * .35, donH: .9 });
    this.sac(t0, 9 * g, m, { tip: o.parca ?? 8, omur: .95, b0: r * .05, b1: r * .035, h0: r * 1.4, h1: r * 2.7, g: -11, c0: c.v, c1: c.a, eki: 0, yer: konum[1] + .03, donH: 9, alt: .1 });
    this.sars(t0, konum, .75 * g); this.ses('patla', t0, konum, { guc: g }); }
  flas(t0, konum, r, o = {}) { const c = o.c || this.c;
    this.parca('kabuk', t0, t0 + .40, (a) => { this.boya(a, c.a, c.v, BEYAZ); a.position.set(...konum); }, (a, u, k) => { a.scale.setScalar(r * (.3 + 1.5 * cik(k))); u.uB.value = yum(.15, 1, k); u.uE.value = .8; });
    this.parca('halka', t0, t0 + .45, (a, u) => { this.boya(a, c.a, c.v, BEYAZ); u.uKal.value = .035; u.uE.value = 1; }, (a, u, k) => { for (let i = 0; i < 3; i++) this.m.matris(a, i, konum[0], konum[1], konum[2], .5 + i * 1.05, i * .9 + k, 0, r * (.4 + cik(k) * (1.3 + i * .35))); u.uA.value = 1 - k; });
    this.an(t0, () => { this.pc(konum, [0, 0, 0], { tip: 6, omur: .34, b0: r * 3.4, b1: r * 5.6, c0: BEYAZ, c1: c.v, eki: 1, don: this.r(0, .7) }); this.pc(konum, [0, 0, 0], { tip: 0, omur: .42, b0: r * 4.6, b1: r * 2.6, c0: c.v, c1: c.a, eki: 1 }); this.pc(konum, [0, 0, 0], { tip: 0, omur: .22, b0: r * 1.5, b1: r * 1.9, c0: BEYAZ, eki: .6 }); });
    this.sac(t0, 20, konum, { tip: 9, omur: .3, b0: r * .13, b1: .01, h0: r * 7, h1: r * 13, sur: 6, uz: .055, c0: BEYAZ, c1: c.v, alt: -1 }); this.sac(t0, 18, konum, { tip: 4, omur: .8, b0: .10, b1: .02, h0: 1.5, h1: 4.5, sur: 1.5, g: -5, c0: c.p, c1: c.a, eki: .3, donH: 10, alt: -1 });
    this.ses('flas', t0, konum); this.sars(t0, konum, .25);
    if (this.p.kor) { const K = this.p.kor; this.ekran('uKor', t0 + .02, t0 + K + 1, (k, tl) => tl < K ? 1 + (K - tl) / 1.5 : 1 - (tl - K)); this.an(t0, () => { const u = this.m.ekran.material.uniforms; u.uKorC.value.set(...kar(c.v, BEYAZ, .55)); const v = this.m.kamera; if (v) { const q = new THREE.Vector3(...konum).project(v); u.uKorY.value.set(q.x * v.aspect, q.y); } }); } }
  // Zemin alanı. mod: alev | don | devre | tehlike | perdeyer
  alan(mod, t0, sure, konum, r, o = {}) { const ac = o.ac || .5, kap = o.kap || .7, c = o.renk || [this.c.k, this.c.a, this.c.p]; if (o.tut !== 0) this.tut = Math.max(this.tut, t0 + ac + sure);
    this.parca('z_' + mod, t0, t0 + ac + sure + kap, (a, u) => { this.boya(a, ...c); a.scale.setScalar(r * 2.12); a.position.set(konum[0], konum[1] + .03, konum[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = kis(tl / ac) * (o.kmax || 1.7); u.uB.value = yum(ac + sure, ac + sure + kap, tl); u.uA.value = 1 - yum(ac + sure + kap * .6, ac + sure + kap, tl); }); }
  diller(t0, sure, konum, r, n, o = {}) { const ac = o.ac || .5, kap = .7, c = o.renk || [this.c.k, this.c.a, this.c.p]; this.parca('dil', t0, t0 + ac + sure + kap, (a, u) => { this.boya(a, ...c); a.position.set(...konum); a.geometry.instanceCount = n; const A = a.geometry.attributes.a0, B = a.geometry.attributes.a1;
      for (let i = 0; i < n; i++) { const q = o.nokta ? o.nokta(i, n) : null, ob = (i / 3) | 0, ic = i % 3, oa = ob * 2.39996, od = Math.sqrt((ob + .5) / (n / 3)) * r * .84, ox = Math.cos(oa) * od + (ic ? this.r(-.55, .55) : 0), oz = Math.sin(oa) * od + (ic ? this.r(-.55, .55) : 0), d = Math.min(r * .95, Math.hypot(ox, oz)), an = Math.atan2(oz, ox), h = q ? this.r(o.h0 || .55, o.h1 || 1.15) : (ic ? (o.h0 || .55) * this.r(.5, 1.1) : (o.h1 || 1.15) * this.r(.7, 1.05)) * (1.1 - .35 * d / r); /* öbek: bir uzun dil, çevresinde kısalar */ A.setXYZW(i, q ? q[0] : Math.cos(an) * d, q ? q[1] : 0, q ? q[2] : Math.sin(an) * d, this.R()); B.setXYZW(i, h * (o.en || 1.15), h, q ? i / n * .8 : d / r * .7, this.R()); } A.needsUpdate = B.needsUpdate = true; }, (a, u, k, tl) => { u.uK.value = kis(tl / ac); u.uB.value = yum(ac + sure, ac + sure + kap, tl); }); }
  isikYer(t0, t1, konum, r, guc = .8, c = this.c) { this.parca('z_isik', t0, t1, (a, u) => { this.boya(a, c.k, c.a, c.p); a.scale.setScalar(r * 2.12); a.position.set(konum[0], konum[1] + .035, konum[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uA.value = guc * Math.min(1, tl * 6) * (1 - yum(.75, 1, k)); }); }
  halkalar(t0, t1, n, fn, o = {}) { this.parca('halka', t0, t1, (a, u) => { this.boya(a, this.c.k, o.c2 || this.c.a, o.c3 || this.c.p); u.uKal.value = o.kal || .045; u.uE.value = o.eki ?? .8; }, (a, u, k, tl) => { u.uA.value = o.a ? o.a(k, tl) : 1 - k; for (let i = 0; i < n; i++) { const q = fn(i, k, tl); this.m.matris(a, i, q[0], q[1], q[2], q[3] ?? Math.PI / 2, q[4] ?? 0, q[5] ?? 0, Math.max(.0001, q[6] ?? 1)); } }); }
  kure(tur, t0, t1, konum, fn, o = {}) { this.parca(tur, t0, t1, (a) => { this.boya(a, o.c1 || this.c.k, o.c2 || this.c.a, o.c3 || this.c.p); }, (a, u, k, tl) => { const p = typeof konum === 'function' ? konum(k) : konum; a.position.set(p[0], p[1], p[2]); fn(a, u, k, tl); }); }
  sutun(mod, t0, t1, konum, r, h, fn, o = {}) { this.parca('s_' + mod, t0, t1, (a, u) => { this.boya(a, o.c1 || this.c.k, o.c2 || this.c.a, o.c3 || this.c.p); a.position.set(...konum); a.scale.set(r, h, r); u.uE.value = o.eki ?? .6; u.uR.value = o.n || 3; }, fn); }
  govde(tur, t0, t1, konum, fn, o = {}) { this.parca(tur, t0, t1, (a, u) => { this.boya(a, o.c1 || this.c.k, o.c2 || this.c.a, o.c3 || this.c.p); a.rotation.y = o.aci ?? this.aci; }, (a, u, k, tl) => { const p = typeof konum === 'function' ? konum(k, tl) : konum; a.position.set(p[0], p[1], p[2]); fn(a, u, k, tl); }); }
  ulti() { if (this.p.ulti) this.ses('ulti', .02, this.k); }
}
