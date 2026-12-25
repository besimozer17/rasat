// Birinci şahıs yetenek ışığı: elde tutulan nesnenin halesi, çevresindeki tanecikler ve ellere vuran ışık. Üç çizim: hale, tanecik, (ışık çizim değildir).
// Işık sahnede hep durur (şiddeti 0 olur): ışık sayısı değişmediği için gölgelendirici yeniden derlenmez.
import * as THREE from 'three';
// eşyanın ışık rengi; kürelerde yetenek tablosundaki `renk` geçerli
const ESYA_RENK = { canta: '#ffd62e', koz: '#ff7a24', robot: '#59f0d8', bomba: '#ffa53a', duman: '#8f7bff', capa: '#8fc0ff', prizma: '#ffd873', goz: '#ff4a3a', siringa: '#7dffb0', parca: '#ff9a3a', kristal: '#ffa52c', cicek: '#ffc46a', ayna: '#b79cff', yoldas: '#b8f25a', omur: '#b8f25a', roket: '#59f0d8', atar: '#ffb63a', sarj: '#e6ff3a', alevlik: '#ff6a1c', hilal: '#ffc24a', suzgec: '#ffd873', girdap: '#6cc8ff', kapi: '#a04cc8', dalga: '#7a4cd8', verici: '#ffc65a', jeod: '#2fcfc3', nilufer: '#5ff0c0', agit: '#59e0d2', ruh: '#59e0d2', maske: '#b79cff', kazik: '#e6ff3a', kilik: '#f04ae0', buhurdan: '#ff9a4a', canak: '#ff8a34', makara: '#e8c070', biz: '#5a4320', damla: '#3a4468', tarak: '#5a4320' };
// karakterin tek hareket fikri: 0 içe sarmal (rüzgâr) · 1 yükselen köz · 2 yavaş yörünge · 3 yükselen iplik
const AKIS = { poyraz: 0, kor: 1, fitil: 1, vektor: 2, esik: 0, maresal: 3, mercan: 2, perde: 2, yas: 3, omurgakiran: 3, tebdil: 1, cakin: 2, tutsu: 3, yildiray: 2, sarkac: 2, ebru: 2, fener: 3 };
const KISI = { poyraz: '#7fb0ff', kor: '#ff6a1c', fitil: '#ffb02c', vektor: '#8fc0ff', esik: '#8a3bb0', maresal: '#ffc65a', mercan: '#ffa52c', perde: '#b79cff', yas: '#59e0d2', omurgakiran: '#b8f25a', tebdil: '#f04ae0', cakin: '#e6ff3a', tutsu: '#ffb052', yildiray: '#a58cff', sarkac: '#5e4a2a', ebru: '#33406a', fener: '#6a4a16' };
const N = 26, EK = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
const _r = new THREE.Color();
export class ElIsik {
  constructor() {
    this.kok = new THREE.Group(); this.guc = 0; this.parla = 0; const u = this.u = { r: { value: new THREE.Color() }, t: { value: 0 }, g: { value: 0 }, p: { value: 0 }, m: { value: 0 }, c: { value: 0 }, h: { value: 720 }, y: { value: 0.1 } };
    this.hale = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.ShaderMaterial({ ...EK, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform vec3 r; uniform float t,g,p,c;
void main(){ float d=length(v), a=atan(v.y,v.x); float isi=exp(-d*d*11.)*.26+exp(-d*d*3.4)*.055*smoothstep(1.,.55,d);
 float o=isi*(1.+1.6*p)*g; gl_FragColor=vec4((r*.9+vec3(.12)*p)*o,1.);\n#include <colorspace_fragment>\n }` }));
    const geo = new THREE.BufferGeometry(), s = new Float32Array(N * 3); for (let i = 0; i < N; i++) { s[i * 3] = (i * 0.618034) % 1; s[i * 3 + 1] = (i * 0.754878 + 0.13) % 1; s[i * 3 + 2] = (i * 0.569841 + 0.41) % 1; } geo.setAttribute('position', new THREE.BufferAttribute(s, 3));
    this.toz = new THREE.Points(geo, new THREE.ShaderMaterial({ ...EK, uniforms: u, vertexShader: `uniform float t,g,p,m,h,y; varying float o; void main(){ vec3 s=position; float f=fract(t*(.45+.4*s.y)+s.x), a=6.2832*s.z, R; vec3 q;
 if(m<.5){ R=mix(.125,.022,f*f); a+=t*2.2+f*5.; q=vec3(cos(a)*R,(s.y-.5)*.12*(1.-f),sin(a)*R); o=smoothstep(0.,.25,f)*smoothstep(1.,.85,f); }
 else if(m<1.5){ R=.022+.030*s.y; q=vec3(cos(a)*R+sin(t*3.+a)*.012*f,-.02+f*.17,sin(a)*R); o=smoothstep(0.,.1,f)*(1.-f); }
 else if(m<2.5){ R=.062+.035*s.y; a+=t*(.7+.5*s.x); q=vec3(cos(a)*R,sin(a*1.+s.x*6.)*.045,sin(a)*R); o=.45+.55*sin(t*3.+s.x*40.); o*=.8; }
 else { R=.030+.045*s.y; a+=f*2.4; q=vec3(cos(a)*R,-.06+f*.16,sin(a)*R); o=sin(f*3.1416); }
 q*=y; q+=normalize(q+vec3(1e-4))*p*(.05+.16*s.x); o*=g; vec4 w=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*w; gl_PointSize=(.0035+.0045*s.y*s.y)*(1.+p)*h/-w.z; }`, fragmentShader: 'varying float o; uniform vec3 r; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=smoothstep(1.,.1,d); gl_FragColor=vec4(mix(r,vec3(1.),.45*k*k)*k*o,1.);\n#include <colorspace_fragment>\n }' }));
    this.hale2 = this.hale.clone(); this.toz2 = this.toz.clone(); for (const x of [this.hale, this.toz, this.hale2, this.toz2]) { x.frustumCulled = false; x.renderOrder = 5; this.kok.add(x); } this.isik = new THREE.PointLight('#fff', 0, 0.75, 1.6); this.kok.add(this.isik); this.kok.visible = true; this.hale.visible = this.toz.visible = this.hale2.visible = this.toz2.visible = false;
  }
  // akis: YetenekAkisi · yer: nesnenin sahnedeki yeri · g: nesnenin kurulma payı (0-1), nesnesiz duruşta el payı
  guncelle(akis, kimlik, yer, g, dt, yer2 = null) { // yer2: nesnesiz iki elli duruşta öbür avuç
    const T = akis.asama ? akis.T : null, u = this.u; u.t.value += dt; if (T && akis.atti !== this.atti) { this.atti = akis.atti; if (akis.atti) this.parla = 1; } if (!T) this.atti = false;
    this.parla *= Math.exp(-dt * 9); const arac = !!T?.arac, esya = !!T?.esya && !akis.hizli, h = !T || arac || T.don ? 0 : esya ? g : T.esya ? 0 : akis.hizli ? 0.3 : 0.42; this.guc += (h - this.guc) * (1 - Math.exp(-dt * 12)); const gc = this.guc + this.parla * 0.7, ac = gc > 0.015;
    this.hale.visible = this.toz.visible = ac; this.hale2.visible = this.toz2.visible = ac && !!yer2; if (!ac) { this.isik.intensity = 0; return; } if (T) { _r.set(T.renkI || (T.esya === 'kure' ? T.renk : ESYA_RENK[T.esya]) || KISI[kimlik] || '#ffffff'); u.r.value.copy(_r); this.isik.color.copy(_r); u.m.value = T.akis ?? AKIS[kimlik] ?? 2; u.c.value = T.esya ? 1 : 0; u.y.value = T.yer === 'G' ? 0.75 : T.yer === 'iki' ? 1.35 : T.esya ? 1 : 0.85; }
    u.g.value = gc; u.p.value = this.parla; u.h.value = (globalThis.innerHeight || 720) * 0.96; this.hale.position.copy(yer); this.hale.position.z -= 0.012; this.hale.scale.setScalar(T?.yer === 'G' ? 0.8 : T?.yer === 'iki' ? 1.3 : T?.esya ? 1 : 0.62); this.toz.position.copy(yer); if (yer2) { this.hale2.position.copy(yer2); this.hale2.position.z -= 0.012; this.hale2.scale.copy(this.hale.scale); this.toz2.position.copy(yer2); } this.isik.position.copy(yer); if (yer2) this.isik.position.lerp(yer2, 0.5); this.isik.position.z += 0.03; this.isik.position.y += 0.02;
    this.isik.intensity = (0.055 * this.guc + 0.10 * this.parla) * (0.92 + 0.08 * Math.sin(u.t.value * 7));
  }
}
