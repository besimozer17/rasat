// SARKAÇ'ın efektleri. Özgün fikir: ahşap makaradan boşalan iki renk bükümlü ipek kordon (hardal + turkuaz); ışık saçmaz, kumaş gibi mat ve parlak iplikli.
// Oyunda: sec.ip() -> {a: el, b: [elden bağlantıya noktalar], g: gergin mi} | null, sec.el(): bırakınca kordonun toplandığı el · sec.izle (kişi) · sec.bag() -> kordonun öbür ucu | null · sec.uc: Gergi'nin iki ucu.
import { efekt, TUR, COK } from './cekirdek.js';
import { kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
// --- bükümlü kordon: kameraya dönük şerit, silindir gibi gölgelenir. a0: başlangıç + tohum, a1: bitiş + uzanma (0-1). uR kalınlık · uE sarkma (m) · uK dalga (m) · uB incelme
const V_IPEK = /* glsl */`
attribute vec4 a0,a1;varying vec2 vU;varying float vT;varying float vG;
void main(){float k=uv.y*a1.w,L=distance(a0.xyz,a1.xyz);vec3 d=a1.xyz-a0.xyz,p=a0.xyz+d*k;float y=sin(k*PI);
 p.y-=y*uE;vec3 yn=normalize(cross(d,vec3(.13,1.,.07))+1e-5),yk=normalize(cross(yn,d)+1e-5);float f=k*L*2.6-uT*21.+a0.w*6.283;p+=(yn*sin(f)+yk*cos(f*.8))*uK*y;
 float en=max(uR,distance(cameraPosition,p)*.0021)*(1.-uB);vec3 n=cross(d,cameraPosition-p);n=length(n)>1e-6?normalize(n):vec3(0.);p+=n*position.x*en;
 vU=vec2(uv.x*2.-1.,k*L);vT=a0.w;vG=uR;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(a1.w<=.001||uB>=.99)gl_Position=vec4(2.,2.,2.,1.);}
`;
const F_IPEK = /* glsl */`
varying vec2 vU;varying float vT;varying float vG;
void main(){float x=vU.x,n=sqrt(max(0.,1.-x*x)),s=vU.y/(vG*3.2)+x*.55+vT*3.,w=fwidth(s),z=fract(s),tk=step(.5,fract(s*.5));
 float ag=smoothstep(.0,.16,z)*smoothstep(1.,.84,z),uz=smoothstep(.35,.9,w);bool ters=fract(vT*7.31)>.5;vec3 c1=ters?uC3:uC2,c2=ters?uC2:uC3;
 vec3 c=mix(mix(c1,c2,tk*.85),mix(c1,c2,.40),uz);c*=mix(.42+.58*ag,.86,uz);
 float lif=.93+.07*sin((vU.y/vG*9.+x*7.)*3.);c*=mix(lif,1.,uz)*(.46+.62*n);c+=vec3(1.,.95,.82)*pow(max(0.,1.-abs(x+.28)*1.7),4.)*.34*mix(ag,.6,uz);
 gl_FragColor=vec4(mix(c,uC1,smoothstep(.80,1.,abs(x))*.55),1.);}
`;
TUR.ipek = ['bag', V_IPEK, F_IPEK, {}, 0];
Object.assign(COK, { ipek: 6, n_makara: 2 });

const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const yaz = (a, i, p, q, toh, k = 1) => { const G = a.geometry.attributes; G.a0.setXYZW(i, p[0], p[1], p[2], toh); G.a1.setXYZW(i, q[0], q[1], q[2], k); G.a0.needsUpdate = G.a1.needsUpdate = true; };
const ara = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], uzun = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// her karede dizilen kordonlar; diz(koy, u, tl, dt) içinde koy(bas, son, tohum, uzanma)
const kordon = (e, t0, t1, r, diz) => e.parca('ipek', t0, t1, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.v); u.uR.value = r; u.uB.value = u.uE.value = u.uK.value = 0; a.geometry.instanceCount = 0; }, (a, u, k, tl, dt) => { let i = 0; diz((p, q, toh = .1, uz = 1) => { if (i < 64) yaz(a, i++, p, q, toh, uz); }, u, tl, dt); a.geometry.instanceCount = i; });
// kopan ipekten savrulan lifler (ışımaz)
const lif = (e, p, n, h = 2.4, o = {}) => { for (let i = 0; i < e.say(n); i++) { const a = e.r(0, T), v = h * e.r(.3, 1); e.pc([p[0] + e.r(-.08, .08), p[1] + e.r(-.08, .08), p[2] + e.r(-.08, .08)], [Math.cos(a) * v, e.r(-.1, 1) * h * .7, Math.sin(a) * v], { tip: 1, omur: e.r(.4, .95), b0: .026, b1: .012, uz: .07, sur: 2.6, c0: i % 2 ? e.c.a : e.c.v, c1: i % 2 ? e.c.a : e.c.v, eki: 0, g: -4.5, yer: o.yer ?? p[1] - 3 }); } };
const toz = (e, p, n, r = .3) => { for (let i = 0; i < e.say(n); i++) { const a = e.r(0, T); e.pc([p[0] + Math.cos(a) * r * .4, p[1] + e.r(0, .1), p[2] + Math.sin(a) * r * .4], [Math.cos(a) * r * 2.4, e.r(.2, .8), Math.sin(a) * r * 2.4], { tip: 3, omur: e.r(.4, .8), b0: .1, b1: .3 + r * .3, sur: 3, c0: e.c.d[2], c1: e.c.d[1], eki: 0, donH: 1 }); } };
// bir şeyin çevresine sarılı halka: N kısa parça
const halka = (koy, m, r, egim, faz, N, toh, dolu = 1) => { const q = (i) => { const w = faz + i / N * T; return [m[0] + Math.cos(w) * r, m[1] + Math.sin(w + faz) * egim, m[2] + Math.sin(w) * r]; }; for (let i = 0; i < Math.ceil(N * dolu); i++) koy(q(i), q(i + 1.04), toh); };

// Uçan makaranın ardında boşalan kordon (yetenek-bagla.js 'izle' çağırır)
export function makaraSusu(e, yer) { const Y = []; kordon(e, 0, 1e6, .034, (koy, u, tl) => { const p = [...yer()]; if (!Y.length || uzun(p, Y[0]) > .32) Y.unshift(p); else Y[0] = Y.length > 1 && uzun(p, Y[1]) < .32 ? p : Y[0]; if (Y.length > 22) Y.length = 22; let s = p; for (let i = 0; i < Y.length; i++) { const f = i / 22, w = tl * 17 - i * .9, q = [Y[i][0] + Math.cos(w) * .13 * f, Y[i][1] + Math.sin(w) * .13 * f - f * f * .35, Y[i][2] + Math.sin(w * .8) * .13 * f]; koy(s, q, .1); s = q; } }); }

const Y = {
  // Gergin İp: iki el yukarıdaki iki düğüme asılı; bırakınca kordon toplanır. sec.duvar: {nx, nz}
  sarkac_p(e, p) { const S = e.sure, n = e.sec.duvar || { nx: e.y[0], nz: e.y[2] }, y = [-n.nz, 0, n.nx]; e.tut = S; e.asama('asılı', 0); e.asama('sıçrama', S);
    const nok = (s, u, a) => { const k = kisi(e); return [k[0] - n.nx * a + y[0] * s, k[1] + u, k[2] - n.nz * a + y[2] * s]; }; let D = null;
    kordon(e, 0, S + .22, e.sec.kendi ? .013 : .036, (koy, u, tl) => { const ya = e.sec.kendi ? .24 : .36; D ||= [nok(-.34, 2.5, ya), nok(.34, 2.62, ya)]; const c = kis((tl - S) / .2); u.uE.value = .04 * (1 - kis(tl * 6)); u.uK.value = c * .16; D.forEach((d, i) => { const el = e.sec.kendi && e.sec.el ? e.sec.el(i) : nok(i ? .26 : -.26, 1.62, .2); koy(d, el, i ? .3 : .1, (1 - c) * kis(tl / .07)); for (let j = 0; j < 4; j++) koy([d[0] + y[0] * (j - 1.5) * .035, d[1] + (j % 2 ? .05 : -.05), d[2] + y[2] * (j - 1.5) * .035], [d[0] + y[0] * (j - .5) * .035, d[1] + (j % 2 ? -.05 : .05), d[2] + y[2] * (j - .5) * .035], .1); }); });
    e.an(0, () => toz(e, nok(0, .5, .3), 7, .3)); e.ses('kordonGer', 0, null, { guc: .8 }); e.ses('ipGicirti', .5, null, { guc: .5 }); e.an(S, () => toz(e, nok(0, .4, .3), 8, .4)); e.ses('kordonSal', S, null, { guc: .6 }); },

  // Sarkaç: elden bağlandığı noktaya tek kalın kordon; köşeye dolanırsa kırılır. Bırakınca dalgalanıp makaraya toplanır
  sarkac_e(e, p) {
    if (!e.sec.ip) { // galeri: gerçek sarkaç gibi bir salınım
      const S = p.sure, L = 4.2, A = e.n(p.m * .5, 0, 6.2), aci = (z) => -1.05 * Math.cos(Math.min(z, S * .8) * Math.sqrt(12 / L)); e.sure = S * .8;
      e.kukla = (z) => { const w = aci(z), q = Math.max(0, z - S * .8); return [A[0] + e.y[0] * (Math.sin(w) * L + q * 6), Math.max(0, A[1] - Math.cos(w) * L - 1.6 + q * 4 - q * q * 9), A[2] + e.y[2] * (Math.sin(w) * L + q * 6)]; };
      e.sec.ip = () => { if (e.t > S * .8) return null; const k = kisi(e); return { a: [k[0], k[1] + 1.75, k[2]], b: [A], g: 1 }; };
    }
    e.tut = e.sure; e.asama('takılma', 0); e.asama('salınım', .1); let son = null, cik0 = 0, gT = 0, sesT = .5, ilk = null;
    kordon(e, 0, e.sure + .4, .05, (koy, u, tl, dt) => {
      const y = e.sec.ip(); if (y) { son = { a: [...y.a], b: y.b.map((q) => [...q]) }; cik0 = 0; gT += ((y.g ? 1 : 0) - gT) * Math.min(1, dt * 14); } else cik0 += dt; u.uT.value = tl % 60; if (!son) return; const c = kis(cik0 / .32); if (c >= 1) return;
      const N = [son.a, ...son.b], uzan = y ? kis(tl / .09) : 1; // b: elden bağlantı yerine doğru dizili
      if (!y) { const e2 = e.sec.el?.(); if (e2) son.a = N[0] = e2; }
      u.uE.value = y ? (1 - gT) * .5 * kis(tl / .2) : 0; u.uK.value = y ? .16 * (1 - kis(tl / .28)) : .05 + .35 * Math.sin(c * PI);
      if (!y) { const A = N[N.length - 1], g = ara(A, N[0], cik(c)); g[1] -= Math.sin(c * PI) * .5; koy(N[0], g, .1); return; } // ucu yüzeyden çözülür, ele döner
      for (let i = 0; i < N.length - 1; i++) koy(N[i], N[i + 1], .1, N.length === 2 ? uzan : 1);
      const A = N[N.length - 1]; ilk ||= A; if (uzan >= 1) for (let j = 0; j < 7; j++) { const w = j / 7 * T, w2 = (j + 1.1) / 7 * T; koy([A[0] + Math.cos(w) * .085, A[1] + .03 * (j % 2), A[2] + Math.sin(w) * .085], [A[0] + Math.cos(w2) * .085, A[1] + .03 * ((j + 1) % 2), A[2] + Math.sin(w2) * .085], .3); } // tutunduğu düğüm
      if (y.g && (sesT -= dt) < 0) { sesT = e.r(.7, 1.2); e.m.ses?.cal('ipGicirti', e.karakter, e.sec.kendi ? null : son.a, { guc: .35 }); }
    });
    e.an(.09, () => { if (ilk) { toz(e, ilk, 8, .3); lif(e, ilk, 6, 1.6); } }); e.ses('kordonAt', 0, null, { guc: .9 }); e.ses('kordonGer', .1, null, { guc: .8 }); },

  // Düğüm: galeri gösterimi (oyunda makara 'izle' ile uçar, bağ sarkac_bag ile çizilir)
  sarkac_c(e, p) { const V = p.ucus, h = e.h, yol = e.yol(e.n(.4, .2, 1.4), [h[0], h[1] + .9, h[2]], .5); e.hedefKukla = () => [...h, 0]; e.asama('atış', 0); e.asama('bağ', V); e.ses('firlat', 0); e.ses('makaraDon', 0, null, { sure: V });
    e.mermi(0, V, yol, { nesne: 'makara', don: 16, iz: 0, par: 0, b: 1.4 }); kordon(e, 0, V, .034, (koy, u, tl) => { u.uE.value = .1; const f = kis(tl / V); for (let i = 0; i < 12; i++) koy(yol(f * i / 12), yol(f * (i + 1) / 12), .1); }); e.an(V, () => e.m.oynat(e.m.kok.parent, 'sarkac_bag', { konum: h, izle: () => h, sure: p.sure, ayak: true, tohum: 3, takim: e.takim })); e.sur(V, V + p.sure, () => {}); },

  // Bağ: kişiye dolanan kordon. sec.ayak: yalnız bilekler (Düğüm), yoksa gövde + makaraya giden gergin kordon (Dolama)
  sarkac_bag(e, p) { const S = e.sure, ay = e.sec.ayak; e.tut = S; e.asama('sarılma', 0); e.asama('çözülme', S);
    kordon(e, 0, S + .28, ay ? .042 : .046, (koy, u, tl) => { const k = kisi(e), c = kis((tl - S) / .26), d = kis(tl / .22), g = 1 + c * .9, cek = .012 * Math.sin(tl * 19) * (1 - c); u.uB.value = c * .9;
      if (ay) { halka(koy, [k[0], k[1] + .14 - c * .1, k[2]], .235 * g + cek, .03, tl < .22 ? tl * 24 : .4, 13, .1, d); halka(koy, [k[0], k[1] + .23 - c * .16, k[2]], .225 * g - cek, .035, 2.1, 13, .3, d); for (let i = 0; i < 3; i++) { const w = i * 2.094 + .5; koy([k[0] + Math.cos(w) * .23, k[1] + .18, k[2] + Math.sin(w) * .23], [k[0] + Math.cos(w) * .62, k[1] + .02, k[2] + Math.sin(w) * .62], .1, d * (1 - c)); } }
      else { [[.5, .27], [.72, .285], [1.02, .3]].forEach(([y, r], i) => halka(koy, [k[0], k[1] + y - c * y * .8, k[2]], r * g + cek * (i % 2 ? 1 : -1), .05, i * 1.7 + (tl < .22 ? tl * 24 : 0), 13, i % 2 ? .3 : .1, d)); const b = e.sec.bag?.(); if (b && !c) koy(b[0], b[1], .1, kis(tl / .1)); } });
    e.an(0, () => { const k = kisi(e); toz(e, k, 6, .4); }); e.ses('dugum', 0); e.yay(.6, S, 1.1, () => e.m.ses?.cal('ipGicirti', e.karakter, e.sec.kendi ? null : kisi(e), { guc: .45 })); e.an(S, () => { const k = kisi(e); lif(e, [k[0], k[1] + (ay ? .25 : .8), k[2]], 14, 2.2, { yer: k[1] + .02 }); }); e.ses('kordonKop', S, null, { guc: .8 }); },

  // Gergi: iki duvar arasına gerilen kordondan sarkan ipek saçak (kapı perdesi gibi): görüşü kesmez, geçeni belli eder
  sarkac_q(e, p) { const S = e.sure, U = e.sec.uc || [e.n(p.m, -2.2, 0), e.n(p.m, 2.2, 0)], Hh = e.p.boy, [a, b] = U.map((q) => [q[0], q[1], q[2]]), L = Math.hypot(b[0] - a[0], b[2] - a[2]), y = [(b[2] - a[2]) / L, -(b[0] - a[0]) / L], n = Math.min(46, Math.max(5, Math.round(L / .19))); e.tut = S; e.asama('gerilme', 0); e.asama('perde', .4); e.asama('kopma', S); let carp = 0, cx = .5; e.titre = (q) => { carp = 1; cx = q ? kis(((q[0] - a[0]) * (b[0] - a[0]) + (q[2] - a[2]) * (b[2] - a[2])) / (L * L)) : .5; };
    const ust = (f, tl, c) => { const q = ara(a, b, f); q[1] += Hh - Math.sin(f * PI) * (.05 + c * Hh * .75) - c * .5; const s = carp * .2 * Math.exp(-Math.pow((f - cx) * L / 1.2, 2)) * Math.sin(tl * 26); q[0] += y[0] * s; q[2] += y[1] * s; return q; };
    kordon(e, 0, S + .5, .05, (koy, u, tl, dt) => { carp *= Math.exp(-dt * 2.4); const g = kis(tl / .22), c = kis((tl - S) / .45); u.uB.value = c * c * .96; for (let i = 0; i < 12; i++) if (i / 12 < g) koy(ust(i / 12, tl, c), ust(Math.min(g, (i + 1) / 12), tl, c), .1); for (const q of [a, b]) for (let j = 0; j < 4; j++) koy([q[0], q[1] + Hh - .09 + j * .06, q[2]], [q[0] + y[0] * (j % 2 ? .07 : -.07), q[1] + Hh - .06 + j * .06, q[2] + y[1] * (j % 2 ? .07 : -.07)], .3); });
    kordon(e, .1, S + .5, .03, (koy, u, tl) => { const z = tl + .1, c = kis((z - S) / .45); u.uB.value = c * c * .96; for (let i = 0; i < n; i++) { const f = (i + .5) / n, d = cik(kis((z - .15 - f * .18) / .3)), t = ust(f, z, c), ucg = Math.exp(-Math.pow((f - cx) * L / 1, 2)), s = Math.sin(z * 1.7 + i * .8) * .035 + carp * .5 * ucg * Math.sin(z * 11), uz = (Hh - .14 - .06 * (i % 3)) * d * (1 - c * .6), m = [t[0] + y[0] * s * .4, t[1] - uz * .5, t[2] + y[1] * s * .4]; if (i < 23) { koy(t, m, i % 2 ? .1 : .3); } koy(i < 23 ? m : t, [t[0] + y[0] * s, Math.max(a[1] + .04, t[1] - uz), t[2] + y[1] * s], i % 2 ? .1 : .3); } });
    e.ses('dokuma', 0, ara(a, b, .5)); e.an(S, () => { for (let i = 0; i < 5; i++) lif(e, ust((i + .5) / 5, S, 0), 5, 1.6, { yer: a[1] + .02 }); }); e.ses('kordonKop', S, ara(a, b, .5)); },

  // Dolama: makara yerde fırıl fırıl döner, kordonlar sarmal çizerek yarıçapa kadar savrulur, sonra geri sarılır
  sarkac_x(e, p) { const z = p.hazir, r = p.r, U = r / p.hiz, S = e.sure, h = e.h, son = z + U + S; e.tut = son; if (!e.sec.dugum) e.ulti(); /* aynı ağın küçüğü Düğüm'de (C) de açılır */ e.asama('gerilme', 0); e.asama('savrulma', z); e.asama('bağ', z + U); e.asama('toplanma', son);
    e.parca('z_tehlike', 0, z + U + .5, (a, u) => { e.boya(a, e.c.k, e.takim === 'dusman' ? [1, .3, .24] : e.c.a, e.c.v); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .04, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = kis(tl / z); u.uA.value = (e.sec.dugum ? 1.7 : .8) * kis(tl * 6) * (1 - yum(z + U + .1, z + U + .5, tl)); });
    e.parca('n_makara', 0, son + .3, (a, u) => { u.uC3.value.set(1, 1, 1); u.uK.value = 1; }, (a, u, k, tl) => { const d = tl < z + U ? tl * tl * 60 : 60 * (z + U) ** 2 + (tl - z - U) * 2; e.m.matris(a, 0, h[0], h[1] + .55, h[2], 0, d, 0, 2.6 * kis(tl / .12) * (1 - yum(son, son + .3, tl))); });
    kordon(e, z * .4, z + U + .75, .05, (koy, u, tl) => { const t = tl + z * .4, f = kis((t - z) / U), c = yum(z + U + .12, z + U + .7, t), R = (t < z ? .7 * t / z : .7 + (r - .7) * f) * (1 - c); u.uK.value = .05 + .1 * c; u.uB.value = c * .7; for (let i = 0; i < 9; i++) { const w0 = i / 9 * T + t * 3; let s = [h[0], h[1] + .55, h[2]]; for (let j = 1; j <= 7; j++) { const g = j / 7, w = w0 - g * (1.1 - .5 * f), y = h[1] + .55 + Math.sin(g * PI) * .55 * (1 - .4 * f) - g * .25 + .1 * Math.sin(i * 2.4), q = [h[0] + Math.cos(w) * R * g, y, h[2] + Math.sin(w) * R * g]; koy(s, q, i % 2 ? .1 : .3); s = q; } } });
    e.an(z, () => { toz(e, h, 16, 1.4); e.halkaVur?.(); }); e.halkalar(z, z + .4, 1, (i, k) => [h[0], h[1] + .3, h[2], PI / 2, 0, 0, r * cik(k)], { a: (k) => (1 - k) * .6, kal: .03, eki: .2 });
    e.ses('makaraDon', 0, h, { sure: z + .5, guc: 1.1 }); e.ses('dolama', z, h, { guc: 1.2 }); e.sars(z, h, .5); },

  // Kordonun kesildiği yer: savrulan lifler, kısa gergin ses
  sarkac_kop(e) { const h = e.h; e.asama('kopma', 0); e.an(0, () => { lif(e, h, 14, 3); e.pc(h, [0, 0, 0], { tip: 3, omur: .35, b0: .1, b1: .35, c0: e.c.d[2], c1: e.c.d[1], eki: 0 }); }); e.ses('kordonKop', 0, h); e.sur(0, 1, () => {}); },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] };
