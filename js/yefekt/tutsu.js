// Özgün fikir: gezgin buhurcu. Her yetenek yanan tütsünün bir hâli: burulan ip, buhurdan, köz, kül.
// TÜTSÜ'nün efektleri (tütsü ustası): can payı, çürüten tütsü, buhur perdesi, küllerden dönüş, kül borcu, ardında kalan koku.
import * as THREE from 'three';
import { efekt, TUR, COK } from './cekirdek.js';
import { BEYAZ, kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
const ON = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false };
const KOZ = [[.42, .10, .03], [1, .48, .16], [1, .88, .56]]; // kor rengi: köz ve kül

// --- çürüten bulut: kürenin içinde yürüyen yarı saydam gaz (dışarıdan da içeriden de görünür)
const V_CURUK = /* glsl */`
varying vec3 vP,vW,vN,vK;void main(){vP=position;vK=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
const F_CURUK = /* glsl */`
varying vec3 vP,vW,vN,vK;
void main(){vec3 K=vK;bool ic=dot(K,K)<1.;if(!ic&&!gl_FrontFacing)discard;vec3 d=normalize(vP-K);float b=dot(K,d),D=b*b-dot(K,K)+1.;if(D<=0.)discard;float s=sqrt(D),t0=max(0.,-b-s),t1=-b+s,ad=(t1-t0)/14.;
 float a=0.;vec3 c=vec3(0.);float z=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 for(int i=0;i<14;i++){vec3 q=K+d*(t0+ad*(float(i)+z));float r=length(q);vec3 y=q;y.xz=dn(r*2.2-uT*1.3)*y.xz;vec4 n=g(y*.34+vec3(uS,-uT*.10,0.));vec4 n2=g(y*.95+vec3(0.,-uT*.22,uS));
  float yg=smoothstep(.30,.66,n.r*.66+n2.g*.36)*smoothstep(1.,.86,r)*smoothstep(uB*1.25-.25,uB*1.25+.05,n2.r*.7+.3*(1.-r));float dam=smoothstep(.70,.86,n2.a);
  vec3 e=mix(uC1,uC2,smoothstep(.25,.75,n.b+.25*q.y));e=mix(e,uC3,dam*.75+smoothstep(.80,.97,r)*.35);float w=yg*ad*2.3*(1.-a);c+=e*w;a+=w;}
 a=min(a,1.);float ken=pow(1.-abs(dot(normalize(vN),-normalize(vW-cameraPosition))),3.)*(ic?0.:.22)*(1.-uB);c+=uC3*ken;a=min(1.,a+ken*.5);gl_FragColor=vec4(c*uA,a*uA);}
`;
Object.assign(TUR, { curuk: ['kure', V_CURUK, F_CURUK, { ...ON, side: THREE.DoubleSide, forceSinglePass: true }, 7] });
Object.assign(COK, { curuk: 1, serit: 8, icme: 3 });

const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const duman = (e, p, v, o) => e.pc(p, v, { tip: 3, omur: 1.2, b0: .12, b1: .5, c0: e.c.d[2], c1: e.c.d[1], eki: 0, donH: 1, ...o });
const koz = (e, p, v, o) => e.pc(p, v, { tip: 0, omur: .9, b0: .06, b1: .01, c0: KOZ[2], c1: KOZ[1], eki: 1, ...o });
// Burulan tütsü ipi: yer(i 0..23, tl) -> [x,y,z]
const ip = (e, t0, t1, kal, yer, alfa, renk, bas = 0) => e.parca('serit', t0, t1, (a, u) => { e.boya(a, ...(renk || [e.c.d[0], e.c.d[1], e.c.d[2]])); u.uKal.value = kal; }, (a, u, k, tl) => { const N = u.uN.value; for (let i = 0; i < 24; i++) { const q = yer(i / 23, tl, k); N[i].set(q[0], q[1], q[2]); } u.uA.value = alfa(k, tl); u.uE.value = .25; if (bas) { const q = yer(0, tl, k), c = renk || [e.c.k, e.c.a, e.c.p]; e.pc(q, [0, 0, 0], { tip: 0, omur: .08, b0: kal * 1.9, b1: kal * 1.4, c0: c[2], c1: c[1], eki: 1 }); } });

const Y = {
  // Ardında Kalan Koku: düştüğü yerden ince ince tüten iki tütsü ipi (öldükten sonra duman kurabildiği süre)
  tutsu_p(e, p) { const S = e.sure, h = e.k; e.tut = S; e.asama('tütme', 0); e.asama('sönüş', S); e.ses('kul', 0, h, { guc: .5 });
    for (const y of [0, 1]) ip(e, 0, S + .4, .16, (f, tl) => { const u = 2.4 * f * kis(tl * 1.2), a = f * 6 - tl * 1.6 + y * PI, d = .03 + .20 * f; return [h[0] + Math.cos(a) * d, h[1] + .12 + u, h[2] + Math.sin(a) * d]; }, (k, tl) => .75 * kis(tl * 2) * (1 - yum(S - .3, S + .4, tl)));
    e.yay(0, S, 7, () => koz(e, [h[0] + e.r(-.5, .5), h[1] + .08, h[2] + e.r(-.5, .5)], [e.r(-.1, .1), e.r(.3, .9), e.r(-.1, .1)], { omur: 1.3 })); e.isikYer(0, S, h, .9, .5, { k: KOZ[0], a: KOZ[1], p: KOZ[2] }); },

  // Can Payı: üç jade ip dışarıdan göğse dolanır, gövde ince bir kabuk giyer
  tutsu_c(e, p) { const S = e.sure, g = .32; e.tut = S; e.asama('pay', 0); e.asama('kabuk', g); e.asama('sönüş', S); e.ses('icme', 0); e.kukla = (z) => e.n(p.m * kis(z / S));
    for (let j = 0; j < 3; j++) { const a0 = j / 3 * T + .5; ip(e, 0, g + .35, .20, (f, tl) => { const q = kisi(e), k = kis(tl / g - f * .55), d = 1.9 * (1 - k) + .16 * k, a = a0 + k * 4.4; return [q[0] + Math.cos(a) * d, q[1] + .35 + .85 * k + .25 * Math.sin(a * 2), q[2] + Math.sin(a) * d]; }, (k) => 1 - yum(.65, 1, k), [e.c.k, e.c.a, e.c.p], 1); }
    e.sutun('sifa', .1, 1.1, [0, 0, 0], .75, 2.3, (a, u, k) => { const q = kisi(e); a.position.set(q[0], q[1], q[2]); u.uA.value = .8 * yum(0, .2, k) * (1 - yum(.6, 1, k)); });
    e.govde('icme', g * .6, S + .5, () => kisi(e), (a, u, k, tl) => { u.uE.value = 1; u.uB.value = yum(S - .5, S + .4, tl + g * .6); u.uA.value = .55 + .45 * Math.exp(-tl * 2.2); if (e.sec.yaw) a.rotation.y = e.sec.yaw(); a.visible = !e.sec.kendi; a.scale.setScalar(1.05); });
    e.an(g, () => { const q = kisi(e); e.pc([q[0], q[1] + 1.15, q[2]], [0, 0, 0], { tip: 6, omur: .22, b0: 1, b1: 1.7, c0: e.c.p, eki: 1 }); e.sac; for (let i = 0; i < e.say(16); i++) { const a = e.r(0, T); e.pc([q[0], q[1] + 1.1, q[2]], [Math.cos(a) * e.r(.8, 2.4), e.r(-.4, 2), Math.sin(a) * e.r(.8, 2.4)], { tip: 0, omur: e.r(.4, .8), b0: .09, b1: .02, c0: e.c.p, c1: e.c.a, eki: 1, sur: 2 }); } });
    e.yay(g, S, 10, () => { const q = kisi(e), a = e.r(0, T); duman(e, [q[0] + Math.cos(a) * .25, q[1] + .08, q[2] + Math.sin(a) * .25], [0, e.r(.2, .5), 0], { omur: .8, b0: .10, b1: .32, c0: e.c.a, c1: e.c.k, eki: .35 }); });
    e.ekran('uIyi', 0, 1.1, (k) => .8 * Math.sin(kis(k * 1.2) * PI)); },

  // Çürüten Tütsü: buhurdan yerde tüter (hazir), sonra bulut bir anda açılır
  tutsu_q(e, p) { const z = p.hazir, S = p.sure, h = e.h, r = p.r, m = [h[0], h[1] + r * .32, h[2]]; e.asama('tütme', 0); e.asama('patlama', z); e.asama('dağılma', z + S * .55); e.tut = z;
    e.yay(0, z, 26, (k) => { const a = e.r(0, T); duman(e, [h[0], h[1] + .15, h[2]], [Math.cos(a) * .6, e.r(.8, 1.8), Math.sin(a) * .6], { omur: .5, b0: .08, b1: .38, c0: e.c.p, c1: e.c.a }); koz(e, [h[0], h[1] + .15, h[2]], [Math.cos(a) * 1.4, e.r(1, 2.4), Math.sin(a) * 1.4], { omur: .35 }); });
    e.kure('curuk', z, z + S, m, (a, u, k, tl) => { const b = r * (.22 + .78 * cik(tl / .22)); a.scale.setScalar(b); u.uB.value = yum(.45, 1, k); u.uT.value = tl * 1.5 + 2; u.uA.value = 1; }, { c1: [.05, .17, .11], c2: [.20, .52, .30], c3: [.90, .97, .62] });
    e.kure('kabuk', z, z + .20, m, (a, u, k) => { a.scale.setScalar(r * (.3 + .72 * cik(k * 1.5))); u.uB.value = yum(.2, 1, k); u.uE.value = .5; }, { c1: e.c.a, c2: e.c.a, c3: e.c.p });
    e.parca('z_basinc', z, z + .5, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .04, h[2]); u.uR.value = r; }, (a, u, k) => { u.uK.value = cik(k) * .98; });
    e.parca('z_leke', z, z + 3, (a, u) => { e.boya(a, [.06, .10, .07], [.24, .50, .28], e.c.p); a.scale.setScalar(r * 1.7); a.position.set(h[0], h[1] + .025, h[2]); a.rotation.y = e.r(0, 6); u.uR.value = r * .8; }, (a, u, k, tl) => { u.uK.value = Math.min(1, .3 + tl * 5); u.uE.value = Math.max(0, 1 - tl * .8); u.uB.value = yum(.4, 1, k); });
    // dışa kıvrılan diller, sonra yere çöken solgun tanecikler
    for (let j = 0; j < 5; j++) { const a0 = j / 5 * T + .3; ip(e, z, z + .8, .34, (f, tl) => { const k = cik(kis(tl / .5 - f * .35)), a = a0 + k * 1.5, d = r * .92 * k; return [h[0] + Math.cos(a) * d, h[1] + .3 + Math.sin(k * PI) * 1.3, h[2] + Math.sin(a) * d]; }, (k) => .9 * (1 - yum(.45, 1, k)), [e.c.k, e.c.a, e.c.p], 1); }
    e.an(z, () => { e.pc(m, [0, 0, 0], { tip: 6, omur: .16, b0: r * .8, b1: r * 1.3, c0: e.c.p, eki: 1 }); for (let i = 0; i < e.say(22); i++) { const a = e.r(0, T), d = r * e.r(.2, .95); e.pc([h[0] + Math.cos(a) * d, h[1] + e.r(.6, 2.6), h[2] + Math.sin(a) * d], [e.r(-.3, .3), -e.r(.3, .9), e.r(-.3, .3)], { tip: 4, omur: e.r(1, 1.9), b0: .06, b1: .02, c0: e.c.p, c1: [.30, .48, .26], eki: .2, donH: 5, yer: h[1] + .02 }); } });
    e.sac(z, 14, m, { tip: 3, omur: .8, b0: r * .16, b1: r * .42, h0: r * 1.4, h1: r * 2.6, sur: 3.2, c0: [.55, .72, .48], c1: [.16, .32, .20], eki: 0, alt: 0, donH: 1 });
    e.sars(z, h, .5); e.ses('curu', z, h); },

  // Çürüyen kişi: gövdeden yukarı sökülen solgun ışık; can geri akarken söner
  tutsu_curume(e, p) { const S = e.sure; e.tut = S; e.asama('erime', 0); e.ses('curu', 0, null, { guc: .45 });
    e.govde('icme', 0, S, () => kisi(e), (a, u, k, tl) => { u.uE.value = 0; u.uK.value = 1.4; u.uT.value = tl; u.uA.value = .85 * kis(tl * 6) * (1 - .8 * k); if (e.sec.yaw) a.rotation.y = e.sec.yaw(); a.visible = !e.sec.kendi; a.scale.setScalar(1.04); }, { c1: [.10, .25, .14], c2: [.45, .75, .35], c3: [.93, .97, .66] });
    e.yay(0, S * .7, 20, () => { const q = kisi(e), a = e.r(0, T); e.pc([q[0] + Math.cos(a) * .24, q[1] + e.r(.3, 1.6), q[2] + Math.sin(a) * .24], [Math.cos(a) * .5, e.r(.2, .8), Math.sin(a) * .5], { tip: 4, omur: .8, b0: .06, b1: .015, c0: e.c.p, c1: [.30, .5, .26], eki: .2, donH: 6 }); }); },

  // Buhur Perdesi: gökten dönerek inen köz, sonra OPAK jade duman; yüzeyinde ağır ağır dolanan fildişi ipler
  tutsu_e(e, p) { const t = .25, v = t + p.ucus, S = e.sure, h = e.h, r = p.r, by = e.sec.by ?? r * .62; e.asama('iniş', t); e.asama('açılma', v); e.asama('yoğun duman', v + .5); e.asama('sona erme', v + .5 + S); e.ses('inis', t, h, { sure: p.ucus, guc: .8 });
    e.parca('z_tehlike', 0, v + .1, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .03, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = k; u.uA.value = .7 * kis(tl * 5); });
    const yk = (k) => 13 * (1 - k * k) + .4; for (const y of [0, 1]) ip(e, t, v + .3, .55, (f, tl) => { const k = kis(tl / p.ucus), u = yk(k) + f * 5.5 * (1 - .6 * k), a = u * 1.5 + y * PI + tl * 5, d = .18 + f * .85; return [h[0] + Math.cos(a) * d, h[1] + u, h[2] + Math.sin(a) * d]; }, (k, tl) => kis(tl * 5) * (1 - yum(p.ucus, p.ucus + .3, tl)));
    e.yay(t, v, 46, (k) => { const q = [h[0] + e.r(-.15, .15), h[1] + yk(k), h[2] + e.r(-.15, .15)]; koz(e, q, [e.r(-.8, .8), e.r(0, 2), e.r(-.8, .8)], { b0: .12, omur: .5 }); }); e.sur(t, v, (k) => e.pc([h[0], h[1] + yk(k), h[2]], [0, 0, 0], { tip: 0, omur: .09, b0: 1, b1: .8, c0: KOZ[1], eki: 1 }));
    e.duman(v, h, r, S, { ac: .42, by });
    const s0 = v + .5; for (const [y, hz, eg] of [[0, .22, .55], [1, -.17, .30], [2, .13, .80]]) ip(e, s0, s0 + S + .3, .11, (f, tl) => { const a = tl * hz * T / 2 + y * 2.1 + f * 2.6 * Math.sign(hz), z = Math.sin(a * 1.3 + y) * eg * .5 + .25, q = Math.sqrt(Math.max(.02, 1 - z * z)), d = r * 1.015; return [h[0] + Math.cos(a) * q * d, Math.max(h[1] + .06, h[1] + by + z * d), h[2] + Math.sin(a) * q * d]; }, (k, tl) => .85 * kis(tl) * (1 - yum(S - .2, S + .25, tl)), [e.c.d[1], e.c.d[2], [1, .97, .86]]);
    e.yay(s0, s0 + S, 6, () => { const a = e.r(0, T); koz(e, [h[0] + Math.cos(a) * r, h[1] + .15, h[2] + Math.sin(a) * r], [Math.cos(a) * .2, e.r(.5, 1.1), Math.sin(a) * .2], { omur: 1.5, b0: .07 }); });
    e.halkalar(v, v + .5, 2, (i, k) => [h[0], h[1] + .06 + i * .9, h[2], PI / 2, 0, 0, r * (.2 + (.95 + .2 * i) * cik(k))], { a: (k) => (1 - k) * .8, kal: .05 }); e.sars(v, h, .3); },

  // Küllerden Dönüş: kül halkası → köz hortumu → gövde parça parça toplanır → 'hayalet' süresince içinden ışık akar → sönüş çınlaması (artık vurulabilir)
  tutsu_x(e, p) { const g = p.hazir, S = g + e.sure, h = e.k, K = { k: KOZ[0], a: KOZ[1], p: KOZ[2] }; e.ulti(); e.tut = S; e.asama('kül', 0); e.asama('kalkış', g); e.asama('vurulabilir', S); e.ses('kul', 0, h); e.ses('varis', g * .5, h, { guc: .8 });
    e.parca('z_leke', 0, S + 2, (a, u) => { e.boya(a, [.09, .085, .08], [.34, .30, .27], KOZ[1]); a.scale.setScalar(2.6); a.position.set(h[0], h[1] + .025, h[2]); u.uR.value = 1.2; }, (a, u, k, tl) => { u.uK.value = Math.min(1, .5 + tl * 4); u.uE.value = Math.max(0, 1 - tl * .5); u.uB.value = yum(.6, 1, k); });
    e.isikYer(0, S, h, 2.6, 1, K); e.sutun('hortum', 0, g + .35, h, 1.15, 3.1, (a, u, k) => { u.uA.value = yum(0, .15, k) * (1 - yum(.6, 1, k)); a.scale.set(1.15 - .5 * k, 3.1, 1.15 - .5 * k); }, { c1: KOZ[0], c2: KOZ[1], c3: KOZ[2] });
    e.govde('govde', 0, g + .22, h, (a, u, k) => { u.uB.value = 1 - yum(0, .62, k); u.uA.value = 1 - yum(.78, 1, k); u.uE.value = 1; if (e.sec.yaw) a.rotation.y = e.sec.yaw(); a.visible = !e.sec.kendi; }, { c1: [.16, .10, .07], c2: KOZ[1], c3: KOZ[2] });
    for (let j = 0; j < 3; j++) { const a0 = j / 3 * T; ip(e, 0, g + .5, .26, (f, tl) => { const k = kis(tl / (g + .2) - f * .3), a = a0 + k * 8, d = 1.5 * (1 - k) + .3; return [h[0] + Math.cos(a) * d, h[1] + .05 + 2.1 * k, h[2] + Math.sin(a) * d]; }, (k) => 1 - yum(.7, 1, k), j ? [e.c.k, e.c.a, e.c.p] : KOZ, 1); }
    e.yay(0, g + .1, 110, () => { const a = e.r(0, T), d = e.r(.5, 1.7); koz(e, [h[0] + Math.cos(a) * d, h[1] + .05, h[2] + Math.sin(a) * d], [-Math.cos(a) * d * 1.8, e.r(1.5, 4.5), -Math.sin(a) * d * 1.8], { omur: e.r(.4, .8), b0: .10, eks: [h[0], h[2], 4] }); });
    e.an(g, () => { const m = [h[0], h[1] + 1.05, h[2]]; e.pc(m, [0, 0, 0], { tip: 6, omur: .25, b0: 1.8, b1: 3.2, c0: KOZ[2], eki: 1 }); e.pc(m, [0, 0, 0], { tip: 0, omur: .4, b0: 3.4, b1: 2, c0: KOZ[1], c1: KOZ[0], eki: 1 }); for (let i = 0; i < e.say(20); i++) { const a = e.r(0, T); e.pc(m, [Math.cos(a) * e.r(1, 4), e.r(-.5, 3), Math.sin(a) * e.r(1, 4)], { tip: i % 3 ? 4 : 0, omur: e.r(.6, 1.3), b0: .08, b1: .02, c0: i % 3 ? [.42, .39, .35] : KOZ[2], c1: i % 3 ? [.2, .19, .18] : KOZ[1], eki: i % 3 ? 0 : 1, g: -2, sur: 1.5, donH: 7 }); } }); e.sars(g, h, .5);
    e.halkalar(g, g + .5, 2, (i, k) => [h[0], h[1] + .06 + i, h[2], PI / 2, 0, 0, .3 + (2 - .6 * i) * cik(k)], { a: (k) => 1 - k, kal: .05, c2: KOZ[1], c3: KOZ[2] });
    e.kukla = (z) => (z < g ? [h[0], h[1], h[2], 0, 0] : [h[0], h[1], h[2], 0, 1]);
    e.govde('icme', g, S + .25, () => kisi(e), (a, u, k, tl) => { u.uE.value = 0; u.uK.value = 1.4; u.uA.value = kis(tl * 8) * (1 - yum(S - g - .15, S - g + .25, tl)); if (e.sec.yaw) a.rotation.y = e.sec.yaw(); a.visible = !e.sec.kendi; a.scale.setScalar(1.06); }, { c1: e.c.k, c2: e.c.a, c3: e.c.p });
    e.yay(g, S, 22, () => { const q = kisi(e), a = e.r(0, T); e.pc([q[0] + Math.cos(a) * .4, q[1] + e.r(.05, .6), q[2] + Math.sin(a) * .4], [0, e.r(1, 2.2), 0], { tip: 0, omur: .8, b0: .09, b1: .01, c0: e.c.p, c1: e.c.a, eki: 1, eks: [q[0], q[2], 2.5] }); });
    e.an(S, () => { const q = kisi(e); for (let i = 0; i < e.say(18); i++) { const a = e.r(0, T); koz(e, [q[0] + Math.cos(a) * .3, q[1] + e.r(.2, 1.7), q[2] + Math.sin(a) * .3], [Math.cos(a) * 2, e.r(-.5, 1.5), Math.sin(a) * 2], { omur: .6, b0: .1, sur: 2 }); } }); e.halkalar(S, S + .3, 1, (i, k) => { const q = kisi(e); return [q[0], q[1] + .9, q[2], PI / 2, 0, 0, 1.3 - .9 * k]; }, { a: (k) => 1 - k, c2: KOZ[1], c3: KOZ[2] }); e.ses('kir', S, null, { guc: .5 }); },

  // Kül borcu: borç bitene kadar gövdeden dökülen köz (herkese görünür: "bu kişinin süresi var")
  tutsu_borc(e, p) { const S = e.sure; e.tut = S; e.asama('borç', 0); e.yay(0, S, 15, (k) => { if (e.sec.kendi) return; const q = kisi(e), a = e.r(0, T); koz(e, [q[0] + Math.cos(a) * .22, q[1] + e.r(.5, 1.6), q[2] + Math.sin(a) * .22], [Math.cos(a) * .3, e.r(-.3, .6), Math.sin(a) * .3], { omur: e.r(.6, 1.1), b0: .055 + .04 * k, g: -1.4, yer: q[1] + .02 }); if (e.R() < .3) duman(e, [q[0], q[1] + e.r(.8, 1.7), q[2]], [0, .5, 0], { omur: .9, b0: .07, b1: .26, c0: [.45, .42, .38], c1: [.2, .19, .18] }); }); },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] || {} };
