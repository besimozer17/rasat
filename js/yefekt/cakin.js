// Özgün fikir: tramvay havai hattı bakımcısı. Duvar = direkli, sarkan telli havai hat; iz = tel kopuğu; ışın = iki kontak eldiveninden burulan kablo.
// ÇAKIN'ın efektleri (elektrik koşucu): akım duvarı, seken şarj, şimşek koşusu, kayma, canlı hat ışını. Gölgelendiricileri burada, tür tablosuna kendisi ekler.
// Oyunda: sec.yol (duvar noktaları), sec.izle (kişi), sec.hat() -> {a: [sol el, sağ el], b: uç, vurdu} | null (ışın kapalı)
import * as THREE from 'three';
import { efekt, TUR, COK } from './cekirdek.js';
import { BEYAZ, kis, yum, cik } from './etki.js';
import { YETENEK } from './tablo.js';
const PI = Math.PI, T = PI * 2;
const ON = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false }, CIFT = { side: THREE.DoubleSide, forceSinglePass: true };

// --- akım duvarı: MOD0 OPAK gövde (görüşü keser), MOD1 gövdenin iki yanında yüzen şimşek tülü
const V_AKIM = /* glsl */`
varying vec2 vU;varying vec3 vP,vW,vN;uniform vec3 uYol[16];uniform float uL;
void main(){float x=uv.x,y=uv.y;vU=vec2(x*uL,y*uR);float q=x*15.;int i=int(min(q,14.));float f=q-float(i);vec3 p=mix(uYol[i],uYol[i+1],f);vec3 t0=uYol[i+1]-uYol[i];vec3 t1=i<14?uYol[i+2]-uYol[i+1]:t0;vec3 tm=i>0?uYol[i]-uYol[i-1]:t0;vec3 t=normalize(mix(tm+t0,t0+t1,f)+1e-5);
 vec3 n=normalize(vec3(-t.z,0.,t.x));float s=g(vec3(x*uL*.07,y*.35-uT*.10,uS)).r-.5;p+=n*s*.42*(.25+y);
 #if MOD==1
 p+=n*uE*(.16+.10*sin(x*uL*.9+uT*3.+uS*9.));
 #endif
 p.y+=y*uR;vP=vec3(x,y,uL);vN=n;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
`;
const F_AKIM = /* glsl */`
varying vec2 vU;varying vec3 vP,vW,vN;
float h1(float n){return fract(sin(n*127.1+uS*31.7)*43758.5453);}
// köşeli kırık çizgi: düğümler arası düz, her düğüm rastgele
float kir(float y,float s){float i=floor(y),f=y-i;return mix(h1(i*1.37+s),h1(i*1.37+1.37+s),f)-.5;}
// dikey şimşek katı: w hücre genişliği (m), hz yenilenme; hal: çevre ışığı
float simsek(vec2 p,float w,float hz,float s,float yog,out float hal){float z=uT*hz+s*7.,ht=floor(z),son=1.-fract(z),k=floor(p.x/w),a=0.;hal=0.;
 for(int i=-1;i<=1;i++){float c=k+float(i),r=h1(c*3.1+ht*1.7+s*11.);if(h1(c*7.7+ht*2.3+s)<yog)continue;
  float kay=(g(vec3(p.y*.13+r*9.,ht*.31,s)).r-.5)*1.7*w+kir(p.y*1.7,r*40.+ht)*.52*w+kir(p.y*5.1,r*70.+ht)*.15*w;float x0=(c+.2+r*.6)*w+kay,d=abs(p.x-x0);
  float dl=abs(p.x-x0-(p.y-r*3.2)*.55*(r>.5?1.:-1.)-kir(p.y*3.6,r*20.+ht+5.)*.32*w);float dal=step(r*3.2,p.y)*step(p.y,r*3.2+1.5); // yan dal
  float g1=.30+.70*son;a+=(smoothstep(.060,.012,d)+smoothstep(.034,.008,dl)*dal*.8)*g1;hal+=(exp(-d*4.2)+exp(-dl*8.)*dal*.5)*g1;}
 return min(a,1.);}
void main(){float x=vU.x,y=vP.y,m=vU.y,on0=uK*vP.z*1.04-x;if(on0<0.)discard;
 vec4 n=g(vec3(x*.055-uT*.16,m*.10,uS)),n2=g(vec3(x*.17-uT*.55,m*.26+uT*.05,uS+.4));float n3=g(vec3(x*.9,uT*1.3,uS+.2)).r;float h0,h2;
 #if MOD==0
 float ust=(.93+(n2.r-.5)*.09+(n3-.5)*.10)*smoothstep(0.,.45,on0);ust=mix(ust,ust*step(uB*1.1,g(vec3(x*.35,m*.35,uS+.6)).r+.08),step(.001,uB));if(y>ust)discard;
 float a1=simsek(vec2(x,m),2.6,5.5,.13,.30,h0),a2=simsek(vec2(x+1.3,m),1.35,8.,.57,.52,h2);
 vec3 kom=mix(uC1*.38,uC1*1.45,smoothstep(.25,.85,n.r*.75+n2.g*.35));                                          // kömür rengi, akan plazma
 float ak=smoothstep(.86,.97,n.a)*.22+smoothstep(.88,.97,n2.a)*.40;vec3 c=mix(kom,uC2*.80,ak*(.30+.70*pow(1.-y,1.5)));
 float ds=fract(x/5.8+.5)-.5,dx=abs(ds)*5.8,sk=1.-4.*pow(abs(fract(x/5.8)-.5),2.);float ray=0.,tl=0.;for(int i=0;i<6;i++){float fi=float(i),yy=.10+fi*.155-sk*(.030+.006*fi),hz=fract(x*(.085+.017*fi)-uT*(1.7+.35*fi)+fi*.37);tl=max(tl,smoothstep(.0060,.0030,abs(y-yy)));ray+=smoothstep(.0065,.0015,abs(y-yy))*smoothstep(.35,.98,hz)*(.5+.5*step(.5,fract(fi*.5)));} // ileri akan akım çizgileri
 c+=uC2*(h0*.26+h2*.13);c=mix(c,uC2*.30,tl*.9);c=mix(c,uC2,clamp(ray*.95,0.,1.));c=mix(c,uC3,clamp(a1+a2*.75,0.,1.));
 {float iz=step(3.05,m)*step(m,3.85),gen=mix(.075,.13+.05*smoothstep(.15,.35,abs(fract(m*7.5)-.5)),iz),dir=smoothstep(gen,gen-.015,dx);vec3 dc=uC1*(.75+1.5*smoothstep(gen,0.,abs(ds*5.8+gen*.35)));dc=mix(dc,mix(uC2*.55,uC3,.35),iz*.75);c=mix(c,dc,dir);c+=uC2*exp(-abs(dx-gen)*16.)*.22*(1.-dir);}
 float dip=exp(-m*2.6),tepe=smoothstep(.055,.0,ust-y);c+=uC2*dip*.55;c=mix(c,uC3,exp(-m*16.)*.85);c=mix(c,mix(uC2,uC3,n3),tepe*.95);c=mix(c,vec3(1.,1.,.94),exp(-on0*2.4)*step(uK,.985));
 gl_FragColor=vec4(c,1.);
 #else
 float a1=simsek(vec2(x+uS*5.,m),3.4,7.,.31,.55,h0);float kes=smoothstep(0.,.5,on0)*smoothstep(1.,.80,y)*(1.-uB);float a=(a1*.95+h0*.16)*kes*uA;gl_FragColor=vec4(mix(uC2,uC3,a1)*a,a*.25);
 #endif
}
`;
// --- ışın: a0 = başlangıç + tohum, a1 = uç + tür (1 hale, 2 çekirdek, 3 tel)
const V_HAT = /* glsl */`
attribute vec4 a0,a1;varying vec3 vI;varying vec2 vU;
void main(){float k=pow(uv.y,1.7),L=distance(a0.xyz,a1.xyz);vec3 d=(a1.xyz-a0.xyz)/max(L,.01);vec3 p=mix(a0.xyz,a1.xyz,k);float tur=a1.w,m=k*L;vec3 y1=normalize(cross(d,vec3(0.,1.,0.))+1e-5),y2=cross(y1,d);
 float zrf=smoothstep(0.,.5,m)*smoothstep(0.,.6,L-m);
 if(tur>2.5){float z=floor(uT*26.+a0.w*13.)*.171;vec3 r1=g(vec3(m*.21+a0.w*7.,z,a0.w)).rgb-.5,r2=g(vec3(m*.83+a0.w*3.,z+.4,a0.w+.3)).rgb-.5;float ge=min(.55,.10+m*.030);p+=(y1*(r1.x*1.7+r2.x*.7)+y2*(r1.y*1.7+r2.y*.7))*ge*zrf*2.;float th=m*1.5-uT*17.+a0.w*6.283;p+=(y1*cos(th)+y2*sin(th))*ge*.30*zrf;}
 else p+=(y1*sin(m*1.1-uT*31.)+y2*cos(m*.9-uT*27.))*.014*zrf;
 float uz=distance(cameraPosition,p);float w=tur<1.5?max(.42*uR,uz*.02):tur<2.5?max(.066*uR,uz*.0046):max(.024*uR,uz*.0021);w*=smoothstep(-.05,.35,m)*.75+.25;
 vec3 n=cross(d,cameraPosition-p);n=length(n)>1e-6?normalize(n):vec3(0.);p+=n*position.x*2.*w;vU=vec2(uv.x*2.-1.,m);vI=vec3(tur,a0.w,L);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(tur<.5)gl_Position=vec4(2.,2.,2.,1.);}
`;
const F_HAT = /* glsl */`
varying vec3 vI;varying vec2 vU;
void main(){float x=abs(vU.x),m=vU.y,a;vec3 c;float n=g(vec3(m*.10-uT*2.6,vI.y,uS)).r,nb=.5+.5*sin(m*2.2-uT*60.);
 if(vI.x<1.5){a=pow(max(0.,1.-x),2.6)*(.26+.20*n);c=mix(uC1,uC2,.55+.45*n);}
 else if(vI.x<2.5){float oz=smoothstep(.62,.30,x);a=smoothstep(1.,.55,x)*(.86+.14*nb);c=mix(uC2,mix(uC3,vec3(1.),.6),oz*(.72+.28*nb));}
 else{float yn=step(.30,fract(sin(floor(uT*26.+vI.y*13.)*12.99+vI.y*78.2)*437.5));float oz=smoothstep(.7,.1,x);a=smoothstep(1.,.3,x)*yn*.95;c=mix(uC2,uC3,oz);}
 a*=uA;gl_FragColor=vec4(c*a,a*(vI.x<1.5?.12:.80));}
`;
Object.assign(TUR, {
  akimduvar: ['serit2', V_AKIM, F_AKIM, { ...CIFT, defines: { MOD: 0 }, yol: 1 }, 0], akimtul: ['serit2', V_AKIM, F_AKIM, { ...ON, ...CIFT, defines: { MOD: 1 }, yol: 1 }, 7],
  hatisin: ['bag', V_HAT, F_HAT, { ...ON, ...CIFT }, 10],
});
Object.assign(COK, { akimduvar: 2, akimtul: 4, yanikiz: 2, ark: 5, hatisin: 1 });

const kisi = (e) => (e.sec.izle ? e.sec.izle() : e.kukla ? e.kukla(e.t) : e.k);
const bagYaz = (a, i, p, q, toh, uz) => { const A = a.geometry.attributes.a0, B = a.geometry.attributes.a1; A.setXYZW(i, p[0], p[1], p[2], toh); B.setXYZW(i, q[0], q[1], q[2], uz); A.needsUpdate = B.needsUpdate = true; };
// Kıvılcım demeti: kısa çizgiler, yerden seker gibi söner
const kivilcim = (e, p, n, h = 4, o = {}) => { for (let i = 0; i < n; i++) { const a = e.r(0, T), y = e.r(.1, 1); e.pc(p, [Math.cos(a) * h * e.r(.3, 1) + (o.v?.[0] || 0), y * h * .8 + (o.v?.[1] || 0), Math.sin(a) * h * e.r(.3, 1) + (o.v?.[2] || 0)], { tip: 1, omur: e.r(.22, .55) * (o.o || 1), b0: .036, b1: .008, uz: .04, c0: BEYAZ, c1: e.c.a, eki: .95, g: -10, yer: o.yer ?? p[1] - 2 }); } };
// her 'ara' saniyede yeniden dizilen ark takımı; diz(yaz) içinde yaz(bas, son) çağrılır
function arklar(e, t0, t1, r, diz, o = {}) { let sn = 0; return e.parca('ark', t0, t1, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); u.uR.value = r; sn = 0; a.geometry.instanceCount = 0; }, (a, u, k, tl, dt) => { u.uA.value = o.a ? o.a(k, tl) : 1; if ((sn -= dt) > 0) return; sn = o.ara || .06; let i = 0; diz((p, q) => { if (i < 36) bagYaz(a, i++, p, q, e.R(), 1); }, k, tl); a.geometry.instanceCount = i; }); }

const Y = {
  // Aldığı kayma hakkı / dolan pil: gövdeyi saran kısa halka ve arklar
  cakin_p(e, p) { const S = p.sure; e.asama('şarj', 0); e.ses('guclen', 0, null, { sure: .5 });
    e.halkalar(0, S, 2, (i, k) => { const q = kisi(e); return [q[0], q[1] + .15 + 1.6 * kis(k * 1.3 - i * .2), q[2], PI / 2, 0, 0, .62 - .18 * k]; }, { a: (k) => 1 - k, kal: .05 });
    arklar(e, 0, S, .035, (yaz) => { const q = kisi(e); for (let i = 0; i < 6; i++) { const a = e.r(0, T), b = a + e.r(.6, 1.6), y = e.r(.2, 1.6); yaz([q[0] + Math.cos(a) * .38, q[1] + y, q[2] + Math.sin(a) * .38], [q[0] + Math.cos(b) * .38, q[1] + y + e.r(-.3, .5), q[2] + Math.sin(b) * .38]); } }, { a: (k) => 1 - k }); e.an(0, () => { const q = kisi(e); kivilcim(e, [q[0], q[1] + 1, q[2]], e.say(12), 3); }); },

  // Akım Koridoru: tek hat (sec.yol) ya da galeride iki paralel hat
  cakin_c(e, p) { const d = p.yayil, S = e.sure, son = d + S; e.asama('akım', 0); e.asama('duvar', d); e.asama('sönüş', son); e.tut = son; e.ses('simsek', 0); e.ses('elektrik', .05, e.n(6, 0, 1), { sure: son - .1, guc: .75 });
    const hat = (N) => { const nok = Array.from({ length: 16 }, (_, i) => { const h = i / 15 * (N.length - 1), j = Math.min(N.length - 2, h | 0), f = h - j; return [0, 1, 2].map((n) => N[j][n] + (N[j + 1][n] - N[j][n]) * f); }); // sim noktaları eşit aralıklıdır
      const boy = () => { let L = 0; for (let i = 1; i < 16; i++) L += Math.hypot(nok[i][0] - nok[i - 1][0], nok[i][2] - nok[i - 1][2]); return L; }, yol = (k) => { const q = kis(k) * 15, i = Math.min(14, q | 0), f = q - i; return [0, 1, 2].map((n) => nok[i][n] + (nok[i + 1][n] - nok[i][n]) * f); };
      const yerles = (u) => { nok.forEach((q, i) => u.uYol.value[i].set(...q)); u.uL.value = boy(); u.uR.value = p.r; };
      e.parca('akimduvar', 0, son + .55, (a, u) => yerles(u), (a, u, k, tl) => { u.uK.value = kis(tl / d); u.uB.value = yum(son, son + .5, tl); });
      for (const y of [-1, 1]) e.parca('akimtul', 0, son + .3, (a, u) => { yerles(u); u.uE.value = y; }, (a, u, k, tl) => { u.uE.value = y; u.uK.value = kis(tl / d); u.uB.value = yum(son - .1, son + .25, tl); });
      e.parca('yanikiz', 0, son + .9, (a, u) => { yerles(u); e.boya(a, e.c.k, e.c.a, e.c.p); }, (a, u, k, tl) => { u.uE.value = .8 * (1 - yum(son, son + .3, tl)); u.uK.value = kis(tl / d); u.uB.value = yum(son, son + .9, tl); });
      // hattın önünde koşan kıvılcım başı
      arklar(e, 0, d, .07, (yaz, k) => { const q = yol(k), g = yol(Math.max(0, k - .05)); for (let i = 0; i < 7; i++) yaz([q[0], q[1] + e.r(.2, p.r), q[2]], [g[0] + e.r(-1.1, 1.1), g[1] + e.r(0, p.r * .8), g[2] + e.r(-1.1, 1.1)]); }, { ara: .035 });
      e.sur(0, d, (k) => { const q = yol(k); e.pc([q[0], q[1] + p.r * .45, q[2]], [0, 0, 0], { tip: 0, omur: .09, b0: 2.6, b1: 2, c0: e.c.a, eki: 1 }); kivilcim(e, [q[0], q[1] + e.r(.1, 2), q[2]], e.R() < .7 ? 2 : 1, 5, { yer: q[1] + .02 }); });
      e.yay(d * .3, son, 16, () => { const k = e.r(0, Math.min(1, e.t / d)), q = yol(k); e.pc([q[0] + e.r(-.25, .25), q[1] + e.r(.2, p.r), q[2] + e.r(-.25, .25)], [e.r(-2.4, 2.4), e.r(-.5, 2.5), e.r(-2.4, 2.4)], { tip: 1, omur: e.r(.25, .6), b0: .035, b1: .008, uz: .045, c0: e.c.p, c1: e.c.a, eki: .95, g: -9, yer: q[1] + .02 }); });
      return nok; };
    if (e.sec.yol) e.duvarYolu = hat(e.sec.yol); else for (const y of [-1, 1]) e.duvarYolu = hat(Array.from({ length: 16 }, (_, i) => e.n(1.2 + i / 15 * p.m, y * p.ara)));
    e.sars(0, e.k, .35); },

  // Seken Şarj: iki temas noktasının her biri ayrı örnek. İşaret → 1 sn dolan alan → yıldırım
  cakin_q(e, p) { const z = p.hazir, h = e.h, r = p.r, m = [h[0], h[1] + .55, h[2]]; e.asama('işaret', 0); e.asama('patlama', z); e.asama('sönüş', z + .5); e.tut = z;
    e.ses('yapis', 0, h); e.ses('elektrik', 0, h, { sure: z, guc: .55 }); e.ses('uyari2', 0, h, { sure: z }); e.an(0, () => kivilcim(e, [h[0], h[1] + .1, h[2]], e.say(12), 4.5, { yer: h[1] + .02 }));
    e.parca('z_elektrik', 0, z + .45, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .04, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = cik(tl / .22) * 1.2; u.uA.value = .75 + .25 * kis(tl / z); u.uB.value = yum(z, z + .45, tl); });
    e.parca('z_tehlike', 0, z, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .035, h[2]); u.uR.value = r; }, (a, u, k, tl) => { u.uK.value = k; u.uA.value = .8 * kis(tl * 8); });
    e.kure('enerji', 0, z, m, (a, u, k, tl) => { a.scale.setScalar(.10 + .42 * k * k + .03 * Math.sin(tl * 40)); u.uE.value = .3; });
    arklar(e, 0, z, .055, (yaz, k) => { const n = 3 + (k * 9 | 0); for (let i = 0; i < n; i++) { const a = e.r(0, T), d = r * e.r(.25, .45 + .5 * k); yaz(m, [h[0] + Math.cos(a) * d, h[1] + .05, h[2] + Math.sin(a) * d]); } }, { ara: .07 });
    e.sur(0, z, (k) => e.pc(m, [0, 0, 0], { tip: 0, omur: .08, b0: .8 + 1.6 * k, b1: .8 + 1.4 * k, c0: e.c.a, eki: 1 }));
    // patlama: gökten inen dallar + kubbe + yere yayılan basınç
    e.kure('kabuk', z, z + .26, [h[0], h[1] + .4, h[2]], (a, u, k) => { a.scale.setScalar(r * (.25 + .75 * cik(k * 1.5))); u.uB.value = yum(.2, 1, k); u.uE.value = .8; }, { c1: e.c.a, c2: e.c.p, c3: BEYAZ });
    arklar(e, z, z + .34, .15, (yaz, k) => { for (let i = 0; i < 6; i++) { const a = i / 6 * T + e.r(-.4, .4), d = r * e.r(.45, .95); yaz([h[0] + Math.cos(a) * d * .3, h[1] + 5.5, h[2] + Math.sin(a) * d * .3], [h[0] + Math.cos(a) * d, h[1] + .03, h[2] + Math.sin(a) * d]); } yaz([h[0], h[1] + 7, h[2]], [h[0], h[1], h[2]]); yaz([h[0] + .2, h[1] + 7, h[2]], [h[0], h[1], h[2]]); }, { ara: .05, a: (k) => 1 - k * k });
    arklar(e, z, z + .5, .10, (yaz) => { for (let i = 0; i < 16; i++) { const a = i / 16 * T + e.r(-.2, .2), d = r * e.r(.6, 1); yaz([h[0], h[1] + .4, h[2]], [h[0] + Math.cos(a) * d, h[1] + e.r(.05, 1.8), h[2] + Math.sin(a) * d]); } }, { ara: .045, a: (k) => 1 - k * k });
    e.parca('z_basinc', z, z + .5, (a, u) => { e.boya(a, e.c.k, e.c.v, e.c.p); a.scale.setScalar(r * 2.12); a.position.set(h[0], h[1] + .045, h[2]); u.uR.value = r; }, (a, u, k) => { u.uK.value = cik(k) * .98; });
    e.parca('z_leke', z + .03, z + 2.4, (a, u) => { e.boya(a, [.09, .09, .08], e.c.a, e.c.p); a.scale.setScalar(r * 1.5); a.position.set(h[0], h[1] + .025, h[2]); a.rotation.y = e.r(0, 6); u.uR.value = r * .707; }, (a, u, k, tl) => { u.uK.value = Math.min(1, .4 + tl * 7); u.uE.value = Math.max(0, 1 - tl * 1.3); u.uB.value = yum(.45, 1, k); });
    e.isikYer(z, z + .5, h, r * 1.4, 1);
    e.an(z, () => { e.pc([h[0], h[1] + 1, h[2]], [0, 0, 0], { tip: 6, omur: .20, b0: r * 1.3, b1: r * 1.9, c0: e.c.p, eki: 1, don: e.r(0, 1) }); e.pc([h[0], h[1] + .8, h[2]], [0, 0, 0], { tip: 0, omur: .28, b0: r * 2, b1: r * 1.2, c0: e.c.a, c1: e.c.k, eki: 1 }); kivilcim(e, [h[0], h[1] + .6, h[2]], e.say(26), 10, { yer: h[1] + .02 }); const N = e.say(22); for (let i = 0; i < N; i++) { const q = i / N * T + e.r(-.2, .2), v = r * e.r(1.6, 3.4); e.pc([h[0] + Math.cos(q) * .6, h[1] + .15, h[2] + Math.sin(q) * .6], [Math.cos(q) * v, e.r(.3, 1.6), Math.sin(q) * v], { tip: 3, omur: e.r(.5, 1.1), b0: e.r(.3, .6), b1: e.r(1.2, 2.2), sur: 3.2, c0: [.62, .63, .56], c1: [.40, .41, .38], eki: 0, donH: 1.2 }); } });
    e.sars(z, h, .85); e.ses('simsek', z, h, { guc: 1.2 }); e.ses('patla', z, h, { guc: .7 }); },

  // Şimşek Koşu: arkada çatırdayan akım izi; bitir() ile kesilir
  cakin_e(e, p) { const S = e.sure; e.tut = S; e.asama('koşu', 0); e.asama('sönüş', S); e.kukla = (z) => e.n(p.m * kis(z / Math.min(S, 3))); e.ses('kos', 0);
    e.halkalar(0, .30, 2, (i, k) => { const q = kisi(e); return [q[0], q[1] + .06 + i * .5, q[2], PI / 2, 0, 0, .3 + (1.1 + i * .4) * cik(k)]; }, { a: (k) => 1 - k, kal: .05 }); e.an(0, () => { const q = kisi(e); kivilcim(e, [q[0], q[1] + .2, q[2]], e.say(14), 4, { yer: q[1] + .02 }); });
    const IZ = []; let yon = [...e.y], dur = 0; e.sur(0, S, (k, tl, dt) => { const q = kisi(e), o = IZ[0]; if (!o) { IZ.push([q[0], q[1], q[2]]); return; } const dx = q[0] - o[0], dz = q[2] - o[2], u = Math.hypot(dx, dz); if (u > .22 || Math.abs(q[1] - o[1]) > .3) { if (u > .02) yon = [dx / u, 0, dz / u]; dur = 0; IZ.unshift([q[0], q[1], q[2]]); if (IZ.length > 24) IZ.pop(); } else if ((dur += dt) > .05) { dur = 0; if (IZ.length > 1) IZ.pop(); } });
    for (const [y, kal, yn] of [[1.05, .15, 0], [.10, .17, .16], [.10, .17, -.16]]) e.parca('serit', .02, S + .25, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); u.uKal.value = kal; }, (a, u, k, tl) => { const N = u.uN.value, q = kisi(e); for (let i = 0; i < 24; i++) { const w = i ? IZ[Math.min(i, IZ.length - 1)] || q : q, f = Math.sin(i * 2.3 - tl * 38 + yn * 9) * .10 * Math.min(1, i / 4); N[i].set(w[0] - yon[2] * (yn + f) - yon[0] * .18, w[1] + y + f, w[2] + yon[0] * (yn + f) - yon[2] * .18); } u.uA.value = kis(IZ.length / 8) * (1 - yum(S, S + .25, tl + .02)) * (y > .5 ? .7 : 1); });
    arklar(e, .02, S + .12, .075, (yaz) => { const q = kisi(e), n = IZ.length; for (let t = 0; t < 2; t++) for (let i = 0; i < n - 3 && i < 21; i += 3) { const a = IZ[i], b = IZ[i + 3], y = e.r(.1, 1.2) * (1 - i / 30); yaz([a[0], a[1] + y, a[2]], [b[0], b[1] + e.r(.08, 1), b[2]]); } for (let i = 0; i < 4; i++) { const w = e.r(0, T), d = e.r(.5, 1.2); yaz([q[0] + yon[2] * (i % 2 ? .12 : -.12), q[1] + e.r(.1, .55), q[2] - yon[0] * (i % 2 ? .12 : -.12)], [q[0] + Math.cos(w) * d + yon[0] * .4, q[1] + .03, q[2] + Math.sin(w) * d + yon[2] * .4]); } }, { ara: .05, a: (k, tl) => 1 - yum(S, S + .12, tl + .02) });
    e.yay(0, S, 46, () => { const q = kisi(e); if (IZ.length < 3 && e.R() < .7) return; e.pc([q[0] + e.r(-.2, .2), q[1] + e.r(.03, .4), q[2] + e.r(-.2, .2)], [-yon[0] * e.r(1, 5) + e.r(-1.3, 1.3), e.r(.6, 3.2), -yon[2] * e.r(1, 5) + e.r(-1.3, 1.3)], { tip: 1, omur: e.r(.25, .6), b0: .034, b1: .008, uz: .04, c0: BEYAZ, c1: e.c.a, eki: .95, g: -10, yer: q[1] + .02 }); });
    e.ekran('uHiz', 0, S, (k, tl) => .55 * kis(tl * 9) * kis(IZ.length / 9)); },

  // Kayma: iki topuktan fışkıran kıvılcım yelpazesi, yerde kızgın iz, önde basınç
  cakin_kay(e, p) { const S = e.sure, y = e.y; e.asama('kayma', 0); e.kukla = (z) => { const k = kis(z / S); return e.n(p.m * (k * 1.35 - .35 * k * k)); }; const bas = [...kisi(e)]; e.ses('kay', 0, null, { sure: S }); e.ses('atilma', 0, null, { guc: .6 });
    e.halkalar(0, .32, 1, (i, k) => { const q = kisi(e); return [q[0] + y[0] * .5, q[1] + .5, q[2] + y[2] * .5, 0, e.aci, 0, .3 + 1.2 * cik(k)]; }, { a: (k) => (1 - k) * .8, kal: .045 });
    for (const s of [-.17, .17]) e.parca('serit', 0, S + .9, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); u.uKal.value = .15; }, (a, u, k, tl) => { const q = tl < S ? kisi(e) : a.sonYer; a.sonYer = [...q]; const N = u.uN.value; for (let i = 0; i < 24; i++) { const f = i / 23; N[i].set(q[0] + (bas[0] - q[0]) * f + e.s[0] * s, q[1] + (bas[1] - q[1]) * f + .035, q[2] + (bas[2] - q[2]) * f + e.s[2] * s); } u.uA.value = 1 - yum(S * .8, S + .9, tl); });
    e.yay(0, S * .92, 170, (k) => { const q = kisi(e), s = e.R() < .5 ? -.17 : .17, a = e.r(-.75, .75); e.pc([q[0] + e.s[0] * s + y[0] * .35, q[1] + .04, q[2] + e.s[2] * s + y[2] * .35], [-y[0] * e.r(1, 5) * (1 - k * .5) + e.s[0] * (a * 4 + s * 8), e.r(1, 4.6) * (1 - k * .5), -y[2] * e.r(1, 5) * (1 - k * .5) + e.s[2] * (a * 4 + s * 8)], { tip: 1, omur: e.r(.3, .75), b0: .06, b1: .012, uz: .06, c0: BEYAZ, c1: e.c.a, eki: .95, g: -11, yer: q[1] + .015 }); });
    e.yay(0, S, 16, () => { const q = kisi(e); e.pc([q[0], q[1] + .1, q[2]], [-y[0] + e.r(-.6, .6), e.r(.3, .9), -y[2] + e.r(-.6, .6)], { tip: 3, omur: .7, b0: .22, b1: .75, c0: e.c.d[2], c1: e.c.d[1], eki: 0, donH: 1 }); });
    arklar(e, 0, S, .05, (yaz) => { const q = kisi(e); for (let i = 0; i < 6; i++) { const w = e.r(0, T), d = e.r(.4, 1.1); yaz([q[0], q[1] + e.r(.1, .5), q[2]], [q[0] + Math.cos(w) * d, q[1] + .03, q[2] + Math.sin(w) * d]); } });
    e.ekran('uHiz', 0, S, (k, tl) => .8 * kis(tl * 12) * (1 - k * k)); },

  // Canlı Hat: iki elden çıkıp tek noktada birleşen ışın. Oyunda sec.hat() her karede uçları verir
  cakin_x(e, p) { const S = e.sure, bas = e.sec.hat ? 0 : p.hazir; e.tut = S; e.ulti(); e.asama('yüklenme', 0); e.asama('ışın', bas); e.asama('sönüş', S);
    const ornek = () => { if (e.t < bas) return null; const q = Math.sin(e.t * 2.2) * .45; return { a: [e.n(.55, -.16, 1.28), e.n(.55, .16, 1.28)], b: e.n(p.m, q, 1.15 + .15 * Math.sin(e.t * 3)), vurdu: true }; }, oku = e.sec.hat || ornek; let H = null, g = 0;
    if (bas) { e.ses('kusan', 0); arklar(e, 0, bas, .04, (yaz) => { for (let i = 0; i < 6; i++) yaz(e.n(.5, -.16, 1.28 + e.r(-.05, .05)), e.n(.5 + e.r(-.1, .1), .16, 1.28 + e.r(-.05, .05))); }); }
    let snS = 0; e.sur(bas, S, (k, tl, dt) => { const y = oku(); g = y ? Math.min(1, g + dt * 14) : Math.max(0, g - dt * 9); if (y) { if (!H || g < .2) { if (!e.m.sessiz) e.m.ses?.cal('simsek', e.karakter, e.sec.kendi ? null : y.a[0], { guc: .8 }); snS = 0; } H = y; } if (!y) return;
      if ((snS -= dt) <= 0) { snS = .42; if (!e.m.sessiz) e.m.ses?.cal('elektrik', e.karakter, e.sec.kendi ? null : y.a[0], { sure: .62, guc: 1 }); }
      e.m.sarsinti(e.sec.kendi ? e.m.kamera.position.toArray() : y.a[0], .22);
      for (const q of y.a) if (!e.sec.kendi) e.pc(q, [0, 0, 0], { tip: 0, omur: .07, b0: .55, b1: .45, c0: e.c.a, eki: 1 });
      const b = y.b; e.pc(b, [0, 0, 0], { tip: 0, omur: .07, b0: y.vurdu ? 1.5 : 1, b1: .8, c0: e.c.a, eki: 1 }); if (e.R() < .5) e.pc(b, [0, 0, 0], { tip: 6, omur: .09, b0: e.r(.5, 1), b1: .3, c0: BEYAZ, eki: 1 }); if (e.R() < .75) kivilcim(e, b, y.vurdu ? 3 : 2, 5, { yer: b[1] - 3 }); if (e.R() < .16) e.pc(b, [e.r(-.4, .4), .7, e.r(-.4, .4)], { tip: 3, omur: .8, b0: .15, b1: .6, c0: e.c.d[1], c1: e.c.d[0], eki: 0 }); });
    e.parca('hatisin', bas, S + .15, (a, u) => { e.boya(a, e.c.k, e.c.a, e.c.p); a.geometry.instanceCount = 0; }, (a, u) => { u.uA.value = g; if (!H || g <= 0) { a.geometry.instanceCount = 0; return; } let i = 0; for (const q of H.a) { bagYaz(a, i, q, H.b, i * .37, 1); i++; bagYaz(a, i, q, H.b, i * .37, 2); i++; for (let j = 0; j < 4; j++) { bagYaz(a, i, q, H.b, (i * .618) % 1, 3); i++; } } a.geometry.instanceCount = i; u.uR.value = .75 + .25 * g; });
    arklar(e, bas, S, .05, (yaz) => { if (!H || g < .3) return; const b = H.b; for (let i = 0; i < 6; i++) { const w = e.r(0, T), z = e.r(-1, 1), q = Math.sqrt(1 - z * z), d = e.r(.35, .95); yaz(b, [b[0] + Math.cos(w) * q * d, b[1] + z * d, b[2] + Math.sin(w) * q * d]); } }, { ara: .05 }); },
};
for (const k in Y) efekt.tanimlar[k] = { kur: Y[k], p: YETENEK[k] || {} };
