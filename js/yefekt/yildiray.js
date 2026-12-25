// YILDIRAY'ın efektleri. Özgün fikir: tek tek düşen, gövdeli ve dallı gök yıldırımı (Çakın'ın ince tel akımından ayrı); menekşe renk, beyaz çekirdek.
// Oyunda: sec.izle (kişi), sec.a / sec.b (sıçrama uçları), sec.yalniz: çok aşamalı efektin yalnız bir bölümü ('cikis' | 'inis' | 'uyari' | 'vurus').
import * as THREE from 'three';
import { efekt, TUR, COK } from './cekirdek.js';
import { BEYAZ, kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
// --- fırtına bulutu: basık küre; altı koyu, içinden şimşek aydınlanır (uE), kenarı lif lif dağılır
const V_BULUT = /* glsl */`
varying vec3 vP;varying float vK;
void main(){vec3 p=position;float n=g(vec3(p.xz*.42+uS,uT*.05)).r;p*=.86+.34*n;vP=position;vec4 w=modelMatrix*vec4(p,1.);vec3 N=normalize(mat3(modelMatrix)*normal);vK=abs(dot(N,normalize(cameraPosition-w.xyz)));gl_Position=projectionMatrix*viewMatrix*w;}
`;
const F_BULUT = /* glsl */`
varying vec3 vP;varying float vK;
void main(){float r=length(vP.xz);vec2 q=dn(uT*.20*(1.7-r)+r*1.9)*vP.xz;
 float n=g(vec3(q*.42,uT*.03+uS)).r,n2=g(vec3(q*1.15+4.,uT*.06)).r,n3=g(vec3(q*2.9+9.,uT*.10+uS)).r,y=vP.y*.5+.5;float m=n*.50+n2*.32+n3*.18;
 vec3 gri=mix(uC1,vec3(dot(uC1,vec3(.34))),.35);vec3 c=mix(gri*.42,gri*1.75+.03,smoothstep(.34,.66,m)*(.35+.65*y));
 float ic=smoothstep(.40,.70,n2*.6+n3*.4);c+=(uC2*.55+uC3*.45)*uE*(.12+.88*ic)*max(0.,1.15-r*.7);
 float al=smoothstep(.03,.80,vK)*smoothstep(.24,.50,m+.34*(1.-r)+.10)*uA;gl_FragColor=vec4(c*al,al);}
`;
TUR.firtinabulut = ['kure', V_BULUT, F_BULUT, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }, 4];
Object.assign(COK, { firtinabulut: 1, ark: 10, z_tehlike: 4, z_isik: 5, z_leke: 5 });

const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const bagYaz = (a, i, p, q, toh) => { const A = a.geometry.attributes.a0, B = a.geometry.attributes.a1; A.setXYZW(i, p[0], p[1], p[2], toh); B.setXYZW(i, q[0], q[1], q[2], 1); A.needsUpdate = B.needsUpdate = true; };
const kivilcim = (e, p, n, h = 4, o = {}) => { for (let i = 0; i < n; i++) { const a = e.r(0, T), k = h * e.r(.3, 1); e.pc(p, [Math.cos(a) * k, e.r(.1, 1) * h * .9, Math.sin(a) * k], { tip: 1, omur: e.r(.22, .6), b0: .042, b1: .008, uz: .05, c0: BEYAZ, c1: e.c.a, eki: .95, g: -11, yer: o.yer ?? p[1] - 2 }); } };
// 'ara' saniyede bir yeniden dizilen yıldırım parçaları; diz(yaz, k, tl) içinde yaz(bas, son)
function arklar(e, t0, t1, r, diz, o = {}) { let sn = 0; return e.parca('ark', t0, t1, (a, u) => { e.boya(a, o.c1 || e.c.k, e.c.a, o.c3 || e.c.p); u.uR.value = r; sn = 0; a.geometry.instanceCount = 0; }, (a, u, k, tl, dt) => { u.uA.value = o.a ? o.a(k, tl) : 1; if ((sn -= dt) > 0) return; sn = o.ara || .06; let i = 0; diz((p, q) => { if (i < 36) { bagYaz(a, i, p, q, o.toh === undefined ? e.R() : (o.toh + i * .137) % 1); i++; } }, k, tl); a.geometry.instanceCount = i; }); }
// Gök yıldırımı: köşeli kalın gövde + aşağı sarkan ince dallar. Yol bir kez kurulur (titremez), dallar yenilenir
function yildirim(e, t0, sure, ust, alt, r = .2, sap = 1.1) {
  const N = 7, L = []; for (let i = 0; i <= N; i++) { const f = i / N, s = Math.sin(f * PI) * sap + (i && i < N ? .15 : 0); L.push([ust[0] + (alt[0] - ust[0]) * f + e.r(-s, s), ust[1] + (alt[1] - ust[1]) * f, ust[2] + (alt[2] - ust[2]) * f + e.r(-s, s)]); }
  const son = (k) => (k < .18 ? 1 : k < .28 ? .35 : k < .42 ? .95 : 1 - yum(.42, 1, k)); // çift çakım: parlar, kısılır, yeniden parlar, söner
  const toh = e.R(); /* hale ile çekirdek aynı kırıklardan geçer */ for (const [w, c3] of [[r * 2.4, e.c.a], [r, BEYAZ]]) arklar(e, t0, t0 + sure, w, (yaz) => { for (let i = 0; i < N; i++) yaz(L[i], L[i + 1]); }, { ara: .5, a: (k) => son(k) * (c3 === BEYAZ ? 1 : .55), c3, toh });
  arklar(e, t0, t0 + sure * .6, r * .42, (yaz) => { for (let i = 1; i < N; i++) { const p = L[i], a = e.r(0, T), u = e.r(.8, 2.1), m = [p[0] + Math.cos(a) * u, p[1] - e.r(.6, 1.7), p[2] + Math.sin(a) * u]; yaz(p, m); if (e.R() < .6) yaz(m, [m[0] + Math.cos(a) * u * .7, m[1] - e.r(.5, 1.4), m[2] + Math.sin(a + .5) * u * .7]); } }, { ara: .09, a: (k) => 1 - k });
}
// Yere çarpma: yayılan yıldırım kökleri, basınç, yanık, ışık
function carpma(e, t, h, r, guc = 1) {
  arklar(e, t, t + .34 * guc, .075 * guc, (yaz) => { for (let i = 0; i < 9; i++) { const a = i / 9 * T + e.r(-.25, .25), d = r * e.r(.45, 1), m = [h[0] + Math.cos(a + .3) * d * .5, h[1] + .06, h[2] + Math.sin(a + .3) * d * .5]; yaz([h[0], h[1] + .08, h[2]], m); yaz(m, [h[0] + Math.cos(a) * d, h[1] + .05, h[2] + Math.sin(a) * d]); } }, { ara: .07, a: (k) => 1 - k * k });
  e.parca('z_basinc', t, t + .4, (a, u) => { e.boya(a, e.c.k, e.c.v, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .045, h[2]); u.uR.value = r; }, (a, u, k) => { u.uK.value = cik(k) * .98; });
  e.parca('z_leke', t + .02, t + 1.9, (a, u) => { e.boya(a, [.05, .04, .07], e.c.a, e.c.p); a.scale.setScalar(r * 1.4); a.position.set(h[0], h[1] + .025, h[2]); a.rotation.y = e.r(0, 6); u.uR.value = r * .66; }, (a, u, k, tl) => { u.uK.value = Math.min(1, .5 + tl * 8); u.uE.value = Math.max(0, 1 - tl * 1.8); u.uB.value = yum(.4, 1, k); });
  e.isikYer(t, t + .35, h, r * 2, 1);
  e.an(t, () => { if (!e.sec.kendi) e.pc([h[0], h[1] + .5, h[2]], [0, 0, 0], { tip: 6, omur: .16, b0: r * 1.1, b1: r * 1.6, c0: e.c.p, eki: 1, don: e.r(0, 1) }); if (!e.sec.kendi) e.pc([h[0], h[1] + .4, h[2]], [0, 0, 0], { tip: 0, omur: .24, b0: r * 2, b1: r * 1.1, c0: e.c.a, c1: e.c.k, eki: 1 }); kivilcim(e, [h[0], h[1] + .2, h[2]], e.say(12 * guc), 6 * guc, { yer: h[1] + .02 });
    const N = e.say(7 * guc); for (let i = 0; i < N; i++) { const a = i / N * T + e.r(-.3, .3), v = r * e.r(1, 2.2); e.pc([h[0] + Math.cos(a) * .3, h[1] + .15, h[2] + Math.sin(a) * .3], [Math.cos(a) * v, e.r(.4, 1.4), Math.sin(a) * v], { tip: 3, omur: e.r(.5, 1), b0: r * .16, b1: r * .48, sur: 3, c0: e.c.d[1], c1: e.c.d[0], eki: 0, donH: 1.1 }); } });
}
// Uçan topun çevresinde dolanan kısa yıldırımlar (yetenek-bagla.js 'izle' çağırır)
export function topSusu(e, yer) {
  arklar(e, 0, 1e6, .05, (yaz) => { const p = yer(); for (let i = 0; i < 8; i++) { const a = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z), d = e.r(.38, .78), b = a + e.r(.5, 1.1); const f = (e.sec.boy || .3) / .3, i = .26 * f; yaz([p[0] + Math.cos(a) * q * i, p[1] + z * i, p[2] + Math.sin(a) * q * i], [p[0] + Math.cos(b) * q * d * f, p[1] + z * d * f, p[2] + Math.sin(b) * q * d * f]); } }, { ara: .045 });
  e.yay(0, 1e6, 26, () => { const p = yer(); e.pc([p[0] + e.r(-.2, .2), p[1] + e.r(-.2, .2), p[2] + e.r(-.2, .2)], [e.r(-1.2, 1.2), e.r(-.6, 1.4), e.r(-1.2, 1.2)], { tip: 1, omur: e.r(.2, .45), b0: .034, b1: .008, uz: .05, c0: BEYAZ, c1: e.c.a, eki: .95, g: -5 }); });
}

const Y = {
  // Statik Yük: vurulandan yakındakine sıçrayan yıldırım
  yildiray_p(e, p) { const S = p.sure, cift = e.sec.a ? [[e.sec.a, e.sec.b]] : [-1, 1].map((y) => [e.n(3, 0, 1.1), e.n(5.5, y * 2.6, 1.1)]); e.asama('sıçrama', 0);
    for (const [a, b] of cift) { const o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .55, (a[2] + b[2]) / 2]; arklar(e, 0, S, .12, (yaz) => { yaz(a, o); yaz(o, b); }, { ara: .08, a: (k) => 1 - k * k, c3: BEYAZ });
      arklar(e, 0, S, .04, (yaz) => { yaz(a, o); yaz(o, b); for (let i = 0; i < 6; i++) { const w = e.r(0, T), y = e.r(-.8, .7); yaz([b[0] + Math.cos(w) * .3, b[1] + y, b[2] + Math.sin(w) * .3], [b[0] + Math.cos(w + 1) * .42, b[1] + y + e.r(-.4, .4), b[2] + Math.sin(w + 1) * .42]); } }, { ara: .05, a: (k) => 1 - k });
      e.an(0, () => { kivilcim(e, b, e.say(12), 4); e.pc(b, [0, 0, 0], { tip: 0, omur: .22, b0: 1.5, b1: .7, c0: e.c.a, eki: 1 }); }); e.ses('sicrama', 0, b); } },

  // Yıldırım Topu: galeri gösterimi. Oyunda top 'izle' efektiyle çizilir; sec.yalniz 'don': dönüş çatlaması, 'el': ele varış
  yildiray_c(e, p) { const S = p.sure, h = e.h, d = e.sec.yalniz;
    if (d) { e.asama(d, 0); e.halkalar(0, .3, 2, (i, k) => [h[0], h[1], h[2], .6 + i * 1.3, i, 0, (d === 'don' ? .25 + 1.1 * cik(k) : .8 - .65 * cik(k))], { a: (k) => 1 - k, kal: .05 }); arklar(e, 0, .26, .06, (yaz) => { for (let i = 0; i < 8; i++) { const a = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z), u = e.r(.6, 1.2); yaz(h, [h[0] + Math.cos(a) * q * u, h[1] + z * u, h[2] + Math.sin(a) * q * u]); } }, { a: (k) => 1 - k }); e.an(0, () => kivilcim(e, h, e.say(d === 'don' ? 14 : 8), 4)); e.ses(d === 'don' ? 'sicrama' : 'guclen', 0, h, { guc: .7, sure: .4 }); return; }
    e.asama('gidiş', 0); e.asama('dönüş', S / 2); const yer = () => { const k = e.t / S; return e.n(.8 + (p.m - .8) * (k < .5 ? k * 2 : 2 - k * 2), 0, 1.25); }; e.kure('enerji', 0, S, yer, (a) => a.scale.setScalar(.34)); e.sur(0, S, () => { const q = yer(); e.pc(q, [0, 0, 0], { tip: 0, omur: .12, b0: .9, b1: .6, c0: e.c.a, eki: 1 }); });
    arklar(e, 0, S, .05, (yaz) => { const q = yer(); for (let i = 0; i < 8; i++) { const a = e.r(0, T), z = e.r(-1, 1), w = Math.sqrt(1 - z * z), u = e.r(.4, .85); yaz(q, [q[0] + Math.cos(a) * w * u, q[1] + z * u, q[2] + Math.sin(a) * w * u]); } }, { ara: .045 }); e.ses('topUgul', 0, null, { sure: S }); },

  // Gök İnişi: kalkış (yerden göğe) ve iniş (gökten yere, sersemletme çemberi)
  yildiray_q(e, p) { const V = p.ucus, kendi = e.sec.kendi /* kendi gözünün içinde ışık patlamaz: şimşekler çevresine iner */, d = e.sec.yalniz, k0 = e.k, h = d ? e.k : e.h, r = p.r;
    if (d !== 'inis') { e.asama('kalkış', 0); if (!kendi) yildirim(e, 0, .5, [k0[0], k0[1] + 26, k0[2]], k0, .2, .8); carpma(e, 0, k0, 1.7, .8);
      if (!kendi) e.kure('kabuk', 0, .22, [k0[0], k0[1] + .9, k0[2]], (a, u, k) => { a.scale.set(.5 + .4 * k, 1 + 2.6 * cik(k), .5 + .4 * k); u.uB.value = yum(.1, 1, k); u.uE.value = .9; }, { c1: e.c.a, c2: e.c.p, c3: BEYAZ });
      e.yay(0, .35, 60, () => e.pc([k0[0] + e.r(-.4, .4), k0[1] + e.r(.1, 1.6), k0[2] + e.r(-.4, .4)], [e.r(-.3, .3), e.r(9, 18), e.r(-.3, .3)], { tip: 9, omur: .4, b0: .07, b1: .01, uz: .05, c0: BEYAZ, c1: e.c.a, eki: 1 })); e.ses('gogeCik', 0, k0); e.sars(0, k0, .5); }
    if (d !== 'cikis') { const t = d ? 0 : V; e.asama('iniş', t); if (kendi) for (let i = 0; i < 3; i++) { const a = e.aci + (i - 1) * .9, q = [h[0] - Math.sin(a) * r * .8, h[1], h[2] - Math.cos(a) * r * .8]; yildirim(e, t + i * .03, .45, [q[0], q[1] + 22, q[2]], q, .13, 1); } else { yildirim(e, t, .55, [h[0], h[1] + 26, h[2]], h, .3, 1.2); yildirim(e, t + .03, .4, [h[0] + 1.6, h[1] + 24, h[2] - 1.1], h, .12, 1.8); } carpma(e, t, h, r, 1.5);
      if (!kendi) e.kure('kabuk', t, t + .32, [h[0], h[1] + .3, h[2]], (a, u, k) => { a.scale.set(r * (.2 + .8 * cik(k * 1.3)), r * .55 * (.3 + .7 * cik(k)), r * (.2 + .8 * cik(k * 1.3))); u.uB.value = yum(.15, 1, k); u.uE.value = .8; }, { c1: e.c.a, c2: e.c.p, c3: BEYAZ });
      e.parca('z_elektrik', t, t + .9, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .04, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = cik(tl / .18) * 1.2; u.uA.value = .95; u.uB.value = yum(.35, .9, tl); });
      e.ses('gokten', t, h, { guc: 1.25 }); e.ses('gokGurle', t + .12, h, { sure: 1.6, guc: .8 }); e.sars(t, h, 1); } },

  // Şimşek Adımı: başlangıçla gövde arasında kırık yıldırım izi. Gerçek varış (duvar kısaltabilir) sec.izle'den okunur
  yildiray_e(e, p) { const S = p.sure, b = [...e.k], V = p.ucus; e.kukla = (z) => e.n(p.m * kis(z / V)); let L = null, u = null; e.asama('adım', 0); e.ses('simsek', 0, null, { guc: .8 }); e.ses('sicrama', .02);
    const son = () => { if (e.t < V + .03 || !u) u = [...kisi(e)]; return u; }, kur = () => { const q = son(); L = []; for (let i = 0; i <= 5; i++) { const f = i / 5, s = i && i < 5 ? .34 : 0; L.push([b[0] + (q[0] - b[0]) * f + e.r(-s, s), b[1] + (q[1] - b[1]) * f + 1.0 + e.r(-s, s), b[2] + (q[2] - b[2]) * f + e.r(-s, s)]); } };
    for (const [w, y, g] of [[.34, 0, .75], [.13, 0, 1]]) arklar(e, .01, S * .8, w, (yaz) => { if (g < 1 || !L || e.t < V + .05) kur(); for (let i = 0; i < 5; i++) yaz(L[i], L[i + 1]); }, { ara: .055, a: (k) => (1 - k) * g, c3: g === 1 ? BEYAZ : e.c.a });
    arklar(e, .01, S, .035, (yaz) => { const q = son(); for (let i = 0; i < 10; i++) { const f = e.R(), x = b[0] + (q[0] - b[0]) * f, z = b[2] + (q[2] - b[2]) * f, y = b[1] + (q[1] - b[1]) * f; yaz([x, y + e.r(.5, 1.4), z], [x + e.r(-.6, .6), y + .04, z + e.r(-.6, .6)]); } }, { ara: .06, a: (k) => 1 - k });
    for (const s of [.25, 1.55]) e.parca('serit', .01, S * .7, (a, v) => { e.boya(a, e.c.k, e.c.a, e.c.p); v.uKal.value = .1; }, (a, v, k) => { const q = son(), N = v.uN.value; for (let i = 0; i < 24; i++) { const f = i / 23; N[i].set(q[0] + (b[0] - q[0]) * f, q[1] + (b[1] - q[1]) * f + s, q[2] + (b[2] - q[2]) * f); } v.uA.value = (1 - k) * .85; });
    if (e.sec.ekran) for (const s of [-1, 1]) arklar(e, .02, .6, .1, (yaz) => { const q = son(), y = e.y; for (let i = 0; i < 6; i++) { const f = -.6 + i * 1.05, g = f + 1.05, w = s * (.95 + e.r(-.25, .35)), x = s * (.95 + e.r(-.25, .35)); yaz([q[0] + y[0] * f - y[2] * w, q[1] + e.r(.05, .9), q[2] + y[2] * f + y[0] * w], [q[0] + y[0] * g - y[2] * x, q[1] + e.r(.05, .9), q[2] + y[2] * g + y[0] * x]); } }, { ara: .05, a: (k) => (1 - k) * .95 }); /* kendi gözünde: iki yanından ileri kaçan yıldırım; asıl iz arkada kalır */
    e.halkalar(0, .32, 2, (i, k) => [b[0] + e.y[0] * (.3 + i * .6), b[1] + 1, b[2] + e.y[2] * (.3 + i * .6), 0, e.aci, 0, .35 + (1 - i * .3) * cik(k)], { a: (k) => (1 - k) * .9, kal: .05 }); e.an(0, () => kivilcim(e, [b[0], b[1] + .6, b[2]], e.say(16), 5, { yer: b[1] + .02 })); e.an(V + .02, () => { const q = son(); kivilcim(e, [q[0], q[1] + .3, q[2]], e.say(12), 4, { yer: q[1] + .02 }); });
    e.ekran('uHiz', 0, .5, (k) => 1 - k * k); },

  // Fırtına: kararma + alanın üstünde dönen bulut + sınır çizgisi. Oyunda yıldırımlar ayrı gelir (yildiray_dus)
  yildiray_x(e, p) { const z = p.hazir, S = e.sure, son = z + S, h = e.h, r = p.r, y = e.sec.tavan ?? 13; e.tut = son; e.ulti(); e.asama('kararma', 0); e.asama('yağış', z); e.asama('dağılma', son); let cak = 0; e.cak = (g) => { cak = Math.max(cak, g); };
    const ac = (tl) => kis(tl / z) * (1 - yum(son, son + 1.1, tl));
    e.parca('firtinabulut', 0, son + 1.1, (a) => { e.boya(a, e.c.d[0], e.c.a, e.c.p); a.position.set(h[0], h[1] + y, h[2]); }, (a, u, k, tl, dt) => { const g = ac(tl), b = r * (.55 + .65 * yum(0, 1, g)); a.scale.set(b, 1.5 + 1.1 * g, b); u.uA.value = Math.min(1, g * 1.3) * .96; cak *= Math.exp(-dt * 7); u.uE.value = cak + .12 * Math.max(0, Math.sin(tl * 9.1) * Math.sin(tl * 3.7)); });
    e.parca('z_tehlike', 0, son + .3, (a, u) => { e.boya(a, e.c.k, e.takim === 'dusman' ? [1, .25, .22] : e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .03, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = kis(tl / z); u.uA.value = .5 * kis(tl * 4) * (1 - yum(son, son + .3, tl)); });
    e.yay(.2, son, 15, () => { const a = e.r(0, T), d = r * Math.sqrt(e.R()); e.pc([h[0] + Math.cos(a) * d, h[1] + y - e.r(.8, 2), h[2] + Math.sin(a) * d], [.7, -17, .4], { tip: 1, omur: .75, b0: .022, b1: .018, uz: .05, c0: e.c.d[2], c1: e.c.d[1], eki: .35 }); }); // seyrek yağmur
    e.yay(.4, son, 9, () => { const a = e.r(0, T), d = r * Math.sqrt(e.R()); e.pc([h[0] + Math.cos(a) * d, h[1] + .1, h[2] + Math.sin(a) * d], [0, e.r(1.5, 3.5), 0], { tip: 1, omur: .6, b0: .03, b1: .008, uz: .05, c0: BEYAZ, c1: e.c.a, eki: 1 }); }); // yerden kalkan statik
    arklar(e, z * .5, son, .06, (yaz) => { for (let i = 0; i < 4; i++) { const a = e.r(0, T), d = r * e.r(.2, .9), b = a + e.r(.3, .7); yaz([h[0] + Math.cos(a) * d, h[1] + y - .9, h[2] + Math.sin(a) * d], [h[0] + Math.cos(b) * d, h[1] + y - e.r(.6, 1.6), h[2] + Math.sin(b) * d]); } }, { ara: .13, a: () => .8 });
    e.ses('gokGurle', 0, h, { sure: 2.4 }); for (let t = z + 1.2; t < son; t += 1.6) e.ses('gokGurle', t, h, { sure: 1.8, guc: .6 }); if (!e.sec.izle && e.sec.gosteri !== false && !e.sec.oyunda) for (let i = 0; i < S / .4; i++) { const t = z + i * .4, a = e.r(0, T), d = r * Math.sqrt(e.R()) * .9, q = [h[0] + Math.cos(a) * d, h[1], h[2] + Math.sin(a) * d]; yildirim(e, t, .4, [q[0], q[1] + y - 1, q[2]], q); carpma(e, t, q, 1.7); e.ses('gokten', t, q, { guc: .8 }); e.an(t, () => e.cak(1)); } },

  // Fırtınanın tek yıldırımı: yerde dolan parlak daire, sonra vuruş
  yildiray_dus(e, p) { const z = p.hazir, d = e.sec.yalniz, h = e.h, r = p.r, y = e.sec.tavan ?? 13;
    if (d !== 'vurus') { e.asama('uyarı', 0); e.parca('z_tehlike', 0, z + .05, (a, u) => { e.boya(a, e.c.k, e.takim === 'dusman' ? [1, .3, .26] : e.c.a, BEYAZ); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .05, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = k; u.uA.value = .75 + .5 * k; });
      e.parca('z_isik', 0, z + .05, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .06, h[2]); u.uR.value = r; }, (a, u, k) => { u.uA.value = .35 + .75 * k * k; });
      e.yay(0, z, 30, (k) => { const a = e.r(0, T), q = r * e.r(.1, .9); e.pc([h[0] + Math.cos(a) * q, h[1] + .06, h[2] + Math.sin(a) * q], [0, 2 + 4 * k, 0], { tip: 1, omur: .3, b0: .035, b1: .008, uz: .06, c0: BEYAZ, c1: e.c.a, eki: 1 }); }); e.ses('uyari2', 0, h, { sure: z, guc: .5 }); }
    if (d !== 'uyari') { const t = d ? 0 : z; e.asama('vuruş', t); yildirim(e, t, .42, [h[0] + e.r(-1.2, 1.2), h[1] + y, h[2] + e.r(-1.2, 1.2)], h, .19, .8); carpma(e, t, h, r); e.ses('gokten', t, h, { guc: .95 }); e.sars(t, h, .5); } },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] || {} };
