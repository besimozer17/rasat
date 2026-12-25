// Efekt altyapısı: tek havuzlu parçacık sistemi, mermi izi, delik, kovan, alan/küre/duvar şablonları.
// Yetenekler (sonraki blok) aynı havuzu ve şablonları kullanacak.
import * as THREE from 'three';
import { NAMLU_ISIK, NAMLU_RENK } from './dokular.js';
export const PARCA_BUTCE = 420;
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), rk = new THREE.Color();
const ras = (a, b) => a + Math.random() * (b - a); // yalnız görüntü: simülasyonu etkilemez
// tur: 0 yumuşak duman, 1 parlak kıvılcım, 2 köşeli kırık, 3 yıldız
const TUR = { duman: 0, kivilcim: 1, kirik: 2, yildiz: 3 };

class Parcaciklar {
  constructor(sahne) {
    const n = PARCA_BUTCE, g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.b = new Float32Array(n * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('renk', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('bt', new THREE.BufferAttribute(this.b, 2).setUsage(THREE.DynamicDrawUsage));
    this.u = { h: { value: 700 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 renk; attribute vec2 bt; varying vec4 c; varying float t; uniform float h; void main(){ c=renk; t=bt.y; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=min(bt.x*h/max(.1,-p.z),bt.y>1.5&&bt.y<2.5?h*.045:h*.35); c.a*=smoothstep(.25,1.3,-p.z); }' /* dibindeki düşmanda parçacık ekranı kapatmaz: kırıntı küçük kalır, göze değen söner */,
      fragmentShader: 'varying vec4 c; varying float t; void main(){ vec2 q=gl_PointCoord*2.-1.; float a; if(t<.5) a=pow(max(0.,1.-dot(q,q)),1.5); else if(t<1.5) a=max(0.,1.-length(q))*1.6; else if(t<2.5) a=step(abs(q.x)*.9+abs(q.y+q.x*.35),.62); else { float r=length(q); a=max(0.,1.-r)*.6+max(0.,1.-abs(q.x*q.y)*26.)*max(0.,1.-r); } a=clamp(a,0.,1.)*c.a; if(a<.004) discard; float ek=(t>.5&&t<1.5)||t>2.5?0.:1.; gl_FragColor=vec4(c.rgb*a,a*ek); }' });
    this.ag = new THREE.Points(g, m); this.ag.frustumCulled = false; this.ag.renderOrder = 20; sahne.add(this.ag); this.l = Array.from({ length: n }, () => ({ t: 0 })); this.i = 0; this.aktif = 0;
  }
  at(o) { const p = this.l[this.i]; this.i = (this.i + 1) % PARCA_BUTCE; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: 1, boy: 0.05, boy2: 0, a: 1, tur: 0, yer: -99 }, o); p.t = p.omur; rk.set(o.renk || '#fff'); p.r = rk.r; p.gr = rk.g; p.bl = rk.b; }
  guncelle(dt) {
    let n = 0; const { p, c, b } = this;
    for (const q of this.l) { if (q.t <= 0) continue; q.t -= dt; if (q.t <= 0) continue; const k = Math.exp(-q.s * dt); q.vx *= k; q.vy = q.vy * k - q.g * dt; q.vz *= k; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.yer) { q.y = q.yer; q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; }
      const f = q.t / q.omur; p[n * 3] = q.x; p[n * 3 + 1] = q.y; p[n * 3 + 2] = q.z; c[n * 4] = q.r; c[n * 4 + 1] = q.gr; c[n * 4 + 2] = q.bl; c[n * 4 + 3] = q.a * (q.tur === 0 ? f * Math.min(1, (1 - f) * 8) : Math.min(1, f * 1.8)); b[n * 2] = q.boy + (q.boy2 ? (q.boy2 - q.boy) * (1 - f) : 0); b[n * 2 + 1] = q.tur; n++; }
    this.aktif = n; const g = this.ag.geometry; g.setDrawRange(0, n); this.ag.visible = n > 0; if (n) for (const a of ['position', 'renk', 'bt']) g.attributes[a].needsUpdate = true;
  }
}

// Zamanlı bölge şablonları: küre (duman), alan (yer halkası), duvar (enerji perdesi)
const BOLGE_FS = `varying vec3 p; varying vec3 n; varying vec3 w; uniform float z,o,kip; uniform vec3 r;
  float h(vec2 q){ return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5); } float g(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ float a; vec3 c=r; vec3 v=normalize(cameraPosition-w); float fr=1.-abs(dot(normalize(n),v));
    if(kip<.5){ float s=g(p.xy*2.6+z*.25)+g(p.zy*3.1-z*.2)*.7; a=.97; c=mix(r*.42,r*1.05,clamp(s*.55+p.y*.28,0.,1.)); c+=r*pow(fr,2.5)*.5; }
    else if(kip<1.5){ float d=length(p.xz); float e=smoothstep(.93,.98,d)*(1.-smoothstep(.99,1.,d)); float dl=pow(max(0.,sin(d*16.-z*5.)),6.)*.3; a=(e+dl+.16+.16*g(p.xz*7.+z*.7))*step(d,1.); c=r*(1.+e); }
    else { float s=g(vec2(p.x*3.+p.z*3.,p.y*2.-z*1.4)); float e=smoothstep(.42,.5,abs(p.y)); a=.42+.38*s+e*.5+.4*pow(fr,3.); c=r*(.7+s*.7+e); }
    gl_FragColor=vec4(c,a*o); }`;
class Bolgeler {
  constructor(sahne) { this.s = sahne; this.l = []; this.havuz = { kure: [], alan: [], duvar: [] }; }
  ac(tur, { x, y, z, r = 3, en = 6, boy = 3, yaw = 0, renk = '#8fd0ff', sure = 6 }) {
    let m = this.havuz[tur].pop();
    if (!m) { const g = tur === 'kure' ? new THREE.SphereGeometry(1, 28, 18) : tur === 'alan' ? new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2) : new THREE.BoxGeometry(1, 1, 0.06, 1, 1, 1); m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: tur === 'kure', side: tur === 'kure' ? THREE.DoubleSide : THREE.DoubleSide, uniforms: { z: { value: 0 }, o: { value: 1 }, kip: { value: { kure: 0, alan: 1, duvar: 2 }[tur] }, r: { value: new THREE.Color() } }, vertexShader: 'varying vec3 p; varying vec3 n; varying vec3 w; void main(){ p=position; vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: BOLGE_FS })); m.renderOrder = 15; }
    m.material.uniforms.r.value.set(renk); m.position.set(x, y + (tur === 'alan' ? 0.03 : tur === 'duvar' ? boy / 2 : 0), z); m.rotation.y = yaw; const o = { m, tur, t: 0, sure, h: tur === 'duvar' ? [en, boy, 1] : [r, r, r] }; m.scale.setScalar(0.01); this.s.add(m); this.l.push(o); return o;
  }
  guncelle(dt) { this.l = this.l.filter((o) => { o.t += dt; const a = Math.min(1, o.t / 0.35), e = 1 - (1 - a) ** 3, k = Math.min(1, (o.sure - o.t) / 0.5), u = o.m.material.uniforms; if (k <= 0) { this.s.remove(o.m); this.havuz[o.tur].push(o.m); return false; } u.z.value += dt; u.o.value = k; if (o.tur === 'duvar') o.m.scale.set(o.h[0], o.h[1] * e, 1); else o.m.scale.set(o.h[0] * e, o.h[1] * e, o.h[2] * e); return true; }); }
}

const YUZEY = { // malzemeye göre isabet
  siva: { toz: '#efe4d0', kirik: '#d9c9ac', n: 7, kiv: 2, iz: '#f2e6d2' }, tas: { toz: '#cbbd9f', kirik: '#a8987a', n: 6, kiv: 4, iz: '#d8cbb4' }, karo: { toz: '#d8a888', kirik: '#b9714a', n: 7, kiv: 2, iz: '#e8b898' }, cakil: { toz: '#d6c8a6', kirik: '#a99a78', n: 8, kiv: 1, iz: '#d8cbb4' }, ahsap: { toz: '#c9a87c', kirik: '#9a6b3e', n: 9, kiv: 0, iz: '#c98f52' }, metal: { toz: '#bbbbbb', kirik: '#ffd9a0', n: 2, kiv: 12, iz: '#c8d2dc', boy: 0.8 } };

export class Efektler {
  constructor(sahne, dunya, olay = () => {}) {
    this.sahne = sahne; this.dunya = dunya; this.olay = olay; this.p = new Parcaciklar(sahne); this.b = new Bolgeler(sahne);
    // mermi izleri: kameraya dönük ışıklı şeritler. Her iz üç nokta: namlu -> gerçek ışın -> çarpma noktası
    const n = this.N = 56, g = new THREE.BufferGeometry(); this.iz = Array.from({ length: n }, () => ({ t: -1, bos: true })); this.izI = 0; this.izKalin = 1; this.sayac = { iz: 0, delik: 0 }; this.ip = new Float32Array(n * 18); this.ic = new Float32Array(n * 18); this.ik = new Float32Array(n * 24); for (const [ad, d, k] of [['position', this.ip, 3], ['c', this.ic, 3], ['k', this.ik, 4]]) g.setAttribute(ad, new THREE.BufferAttribute(d, k).setUsage(THREE.DynamicDrawUsage)); const ix = []; for (let i = 0; i < n; i++) for (const a of [i * 6, i * 6 + 2]) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); g.setIndex(ix);
    this.izAg = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, vertexShader: 'attribute vec3 c; attribute vec4 k; varying vec3 r; varying vec4 q; void main(){ r=c; q=k; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', // k: enine (-1..1), yol (m), ışık başı (m), sönüm
      fragmentShader: 'varying vec3 r; varying vec4 q; void main(){ float a=q.z-q.y; if(a<0.) discard; float y=min(1.,abs(q.x)), g=q.w*.62+exp(-a/5.)*.75*min(1.,q.w*3.), h=(1.-y)*(1.-y), c=smoothstep(.42,.1,y); gl_FragColor=vec4((r*h*1.5+vec3(1.,.97,.92)*c*.9)*g,min(1.,g)*max(h*.6,c*.8)); }' })); this.izAg.frustumCulled = false; this.izAg.renderOrder = 21; this.izAg.visible = false; sahne.add(this.izAg);
    // isabet noktaları (antrenman ayarı): son 40 merminin çarpma yeri, uzaktan da aynı boyda
    this.nk = new Float32Array(40 * 3); this.nr = new Float32Array(40 * 3); const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(this.nk, 3)); ng.setAttribute('color', new THREE.BufferAttribute(this.nr, 3)); ng.setDrawRange(0, 0); this.noktaN = 0; this.noktaAg = new THREE.Points(ng, new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, fog: false, toneMapped: false, transparent: true, depthWrite: false })); this.noktaAg.frustumCulled = false; this.noktaAg.renderOrder = 22; sahne.add(this.noktaAg); this.goz = new THREE.Vector3(); this.isikYeni = false;
    // mermi delikleri
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(22,17,14,1)'); gr.addColorStop(0.22, 'rgba(38,30,24,.95)'); gr.addColorStop(0.34, 'rgba(120,104,84,.6)'); gr.addColorStop(1, 'rgba(120,104,84,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); q.strokeStyle = 'rgba(40,32,26,.5)'; for (let i = 0; i < 9; i++) { const a = i * 0.72; q.beginPath(); q.moveTo(32 + Math.cos(a) * 7, 32 + Math.sin(a) * 7); q.lineTo(32 + Math.cos(a + 0.2) * (14 + (i * 7) % 11), 32 + Math.sin(a + 0.2) * (14 + (i * 7) % 11)); q.stroke(); } const dt = new THREE.CanvasTexture(c); dt.colorSpace = THREE.SRGBColorSpace;
    this.delik = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: dt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 72); this.delik.frustumCulled = false; this.delik.count = 0; this.delik.setColorAt(0, rk.set('#fff')); /* renk dizisi baştan var: ilk delikte program değişmez */ this.delikI = 0; sahne.add(this.delik);
    // kovanlar
    this.kovan = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0045, 0.005, 0.024, 7), new THREE.MeshLambertMaterial({ color: '#ffc864', emissive: '#6b4312' }), 18); this.kovan.frustumCulled = false; this.kovan.count = 0; this.kv = []; sahne.add(this.kovan);
  }
  // a: namlu ucu, b: çarpma noktası. goz + v verilirse iz birkaç metrede gerçek mermi ışınına kavuşur ve onun üstünden gider.
  mermiIzi(a, b, renk, { kalin = 1, goz, v } = {}) {
    if (!this.izKalin) return; const u = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (u < 0.3) return; const o = this.iz[this.izI]; this.izI = (this.izI + 1) % this.N; this.sayac.iz++; rk.set(renk);
    const t = goz ? Math.min(3.5, u * 0.5) : u * 0.5, m = goz ? [0, 1, 2].map((i) => goz[i] + v[i] * t) : [0, 1, 2].map((i) => (a[i] + b[i]) / 2); o.p = [a, m, b]; const u1 = Math.hypot(m[0] - a[0], m[1] - a[1], m[2] - a[2]); o.s = [0, u1, u1 + Math.hypot(b[0] - m[0], b[1] - m[1], b[2] - m[2])]; o.hiz = Math.max(420, o.s[2] / 0.05); o.t = 0; o.k = kalin; o.r = rk.r; o.g = rk.g; o.b = rk.b; o.bos = false;
  }
  nokta(p, renk) { const i = this.noktaN++ % 40; this.nk.set(p, i * 3); rk.set(renk); this.nr.set([rk.r, rk.g, rk.b], i * 3); const g = this.noktaAg.geometry; g.setDrawRange(0, Math.min(40, this.noktaN)); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }
  noktaSil() { this.noktaN = 0; this.noktaAg.geometry.setDrawRange(0, 0); }
  // Namlu parlaması: çevredeki duvar ve zemini bir iki kare aydınlatır (harita malzemesindeki tek ışık)
  namluIsigi(p, renk, guc = 1) { const q = NAMLU_ISIK.value; if (q.w > guc) return; q.set(p[0], p[1], p[2], guc); NAMLU_RENK.value.set(renk); this.isikYeni = true; }
  yuzeyIsabet(p, n, malz, ses = true) {
    const y = YUZEY[malz] || YUZEY.tas, i = this.delikI; this.delikI = (i + 1) % 72; this.delik.count = Math.max(this.delik.count, i + 1); _q.setFromUnitVectors(Z, _v.set(...n)); const uz = Math.hypot(p[0] - this.goz.x, p[1] - this.goz.y, p[2] - this.goz.z), b = Math.min(3, Math.max(1, uz / 9)), s = ras(0.085, 0.11) * (y.boy || 1) * Math.min(2.4, Math.max(1, uz / 11)); this.sayac.delik++; _m.compose(_v.set(p[0] + n[0] * 0.004, p[1] + n[1] * 0.004, p[2] + n[2] * 0.004), _q.multiply(new THREE.Quaternion().setFromAxisAngle(Z, ras(0, 6.28))), _s.set(s, s, 1)); this.delik.setMatrixAt(i, _m); this.delik.instanceMatrix.needsUpdate = true; this.delik.setColorAt(i, rk.set(y.iz)); this.delik.instanceColor.needsUpdate = true;
    this.p.at({ x: p[0] + n[0] * 0.04, y: p[1] + n[1] * 0.04, z: p[2] + n[2] * 0.04, omur: 0.07, boy: 0.16 * b, boy2: 0.3 * b, tur: 3, renk: malz === 'metal' ? '#fff0c8' : '#ffdf9e' });
    for (let k = 0; k < 3; k++) this.p.at({ x: p[0], y: p[1], z: p[2], vx: n[0] * ras(0.5, 1.7) + ras(-0.3, 0.3), vy: n[1] * ras(0.5, 1.7) + ras(0, 0.5), vz: n[2] * ras(0.5, 1.7) + ras(-0.3, 0.3), s: 3.4, omur: ras(0.35, 0.65), boy: 0.34 * b, boy2: ras(0.9, 1.3) * Math.min(1.6, b), a: 0.75, tur: 0, renk: k === 1 ? '#7d6f5a' : y.toz }); // bir bulut koyu: aynı renk duvarda da seçilir
    for (let k = 0; k < y.n; k++) this.p.at({ x: p[0], y: p[1], z: p[2], vx: n[0] * ras(1, 3.4) + ras(-1.2, 1.2), vy: n[1] * ras(1, 3) + ras(-0.2, 2), vz: n[2] * ras(1, 3.4) + ras(-1.2, 1.2), g: 9, s: 0.8, omur: ras(0.3, 0.6), boy: (malz === 'ahsap' ? ras(0.02, 0.045) : ras(0.014, 0.03)) * b, tur: 2, renk: y.kirik });
    this.kivilcim(p, n, y.kiv, '#ffd58a'); if (ses) this.olay('isabet', { p, malz });
  }
  kivilcim(p, n, adet, renk, hiz = 5) { for (let k = 0; k < adet; k++) this.p.at({ x: p[0], y: p[1], z: p[2], vx: n[0] * ras(0.2, hiz) + ras(-hiz, hiz) * 0.5, vy: n[1] * ras(0.2, hiz) + ras(-hiz * 0.2, hiz * 0.7), vz: n[2] * ras(0.2, hiz) + ras(-hiz, hiz) * 0.5, g: 10, s: 1.5, omur: ras(0.14, 0.34), boy: ras(0.025, 0.05), tur: 1, renk }); }
  // Hedefe isabet: isabet noktasında patlar ve hedefle birlikte taşınır (h: hedefin hızı). Üç tür bakışta ayrılır:
  // kalkan: mermi İÇERİ girer, yüzeyde mavi parıltı ve gövdeye yapışık çatlak (dışarı sıçrayan kıvılcım yok, cam sekmesi gibi duruyordu)
  // et: vurana doğru kısa, arkadan uzun püskürme + bedende kısa süre kalan leke · dokunulmaz(): gri metal sekme
  hedefIsabet(p, v, bolge, { kalkan = false, kirildi = false, kan = true, uzak = 8, h = [0, 0] } = {}) {
    const kafa = bolge === 'kafa', b = Math.min(2.4, Math.max(1, uzak / 11)), n = [-v[0], -v[1], -v[2]], R = kan ? ['#d41822', '#9c0d16', '#f03a38'] : ['#ffd9a0', '#ff9a3c', '#fff0cf'], T = kan ? 2 : 1; this.sayac.hedef = (this.sayac.hedef || 0) + 1;
    const at = (o) => this.p.at({ x: p[0] + n[0] * 0.28, y: p[1] + n[1] * 0.28, z: p[2] + n[2] * 0.28, ...o, /* 28 cm atana doğru: kutunun önündeki zırh, kol ve silah efekti örtmesin (aynı ışında, ekranda kaymaz) */ vx: (o.vx || 0) + h[0], vz: (o.vz || 0) + h[1] }), sx = -v[2], sz = v[0], arka = (o) => at({ x: p[0] + v[0] * 0.24, y: p[1] + v[1] * 0.24, z: p[2] + v[2] * 0.24, ...o });
    if (kalkan) {
      at({ omur: 0.11, boy: 0.2 * b, boy2: 0.5 * b, tur: 1, renk: '#58baff' }); at({ omur: 0.16, boy: 0.16 * b, boy2: 0.07 * b, tur: 3, renk: '#d8f3ff' });
      for (let k = 0; k < 6; k++) { const a = k * 1.047 + ras(-0.3, 0.3); for (let j = 1; j < 5; j++) { const u = j * 0.065 * b, e = ras(-0.012, 0.012) * j, c = Math.cos(a), s = Math.sin(a); at({ x: p[0] + n[0] * 0.26 + sx * (c * u - s * e), y: p[1] + n[1] * 0.26 + s * u + c * e, z: p[2] + n[2] * 0.26 + sz * (c * u - s * e), omur: 0.32 - j * 0.03, boy: (0.075 - j * 0.009) * b, tur: 1, renk: j < 3 ? '#c9efff' : '#5cc0ff' }); } }
      for (let i = 0; i < 8; i++) at({ vx: sx * ras(-1.6, 1.6), vy: ras(-0.9, 1.1), vz: sz * ras(-1.6, 1.6), g: 8, s: 1, omur: ras(0.25, 0.4), boy: ras(0.04, 0.07) * b, tur: 2, renk: i % 2 ? '#79cfff' : '#e4f7ff' });
    } else {
      for (let i = 0, N = kafa ? 18 : 13; i < N; i++) { const y = (i % 2 ? 1 : -1) * ras(1.6, 5.2); at({ vx: n[0] * ras(0.2, 1.4) + sx * y, vy: ras(-0.8, 2.8), vz: n[2] * ras(0.2, 1.4) + sz * y, g: 9, s: 1.6, omur: ras(0.24, 0.42), boy: ras(0.06, 0.12) * b, tur: T, renk: R[i % 3] }); } // yana açılır: atanın gözünden bedenin önünde görünür
      for (let i = 0, N = bolge === 'bacak' ? 9 : 15; i < N; i++) arka({ vx: v[0] * ras(2, 7.5) + ras(-1, 1), vy: v[1] * 3 + ras(-0.2, 2), vz: v[2] * ras(2, 7.5) + ras(-1, 1), g: 9, s: 1.8, omur: ras(0.26, 0.5), boy: ras(0.04, 0.09) * b, tur: T, renk: R[i % 3] });
      for (let i = 0; i < 4; i++) (i < 2 ? at : arka)({ vx: v[0] * (i < 2 ? -0.5 : ras(0.6, 2)) + ras(-0.4, 0.4), vy: ras(-0.1, 0.6), vz: v[2] * (i < 2 ? -0.5 : ras(0.6, 2)) + ras(-0.4, 0.4), s: 3, omur: i < 2 ? 0.24 : 0.3, boy: (i < 2 ? 0.28 : 0.1) * b, boy2: (i < 2 ? 0.85 : 0.42) * b, a: kan ? 0.9 : 0.35, tur: 0, renk: R[i < 2 ? 2 : i % 2] });
      for (let i = 0; i < 4; i++) at({ x: p[0] + n[0] * 0.2 + sx * ras(-0.04, 0.04), y: p[1] + ras(-0.05, 0.03), z: p[2] + n[2] * 0.2 + sz * ras(-0.04, 0.04), omur: 0.7, boy: ras(0.05, 0.08) * b, tur: 2, a: 0.95, renk: kan ? '#7a0a12' : '#b86a24' });
      at({ omur: 0.07, boy: 0.1 * b, boy2: 0.3 * b, tur: 1, renk: '#fff4ea' });
    }
    if (kafa) { at({ omur: 0.1, boy: 0.2 * b, boy2: 0.6 * b, tur: 3, renk: '#fff0d0' }); for (let i = 0; i < 9; i++) arka({ vx: v[0] * ras(1, 5) + ras(-2.4, 2.4), vy: ras(0.5, 4), vz: v[2] * ras(1, 5) + ras(-2.4, 2.4), g: 10, s: 1.5, omur: ras(0.12, 0.28), boy: ras(0.045, 0.08) * b, tur: 1, renk: '#fff3c8' }); }
    if (kirildi) { at({ omur: 0.16, boy: 0.3 * b, boy2: 1.1 * b, tur: 1, a: 0.8, renk: '#8fd8ff' }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; at({ y: p[1] + ras(-0.5, 0.4), vx: Math.cos(a) * ras(1.4, 3.2), vy: ras(-0.6, 2.4), vz: Math.sin(a) * ras(1.4, 3.2), g: 8, s: 1.2, omur: ras(0.4, 0.7), boy: ras(0.06, 0.13) * b, tur: 2, renk: i % 3 ? '#79cfff' : '#e4f7ff' }); } }
  }
  // Hasar almayan hedef: gri-beyaz metal sekme, mermi geri fırlar
  dokunulmaz(p, v, uzak = 8) { const b = Math.min(2.4, Math.max(1, uzak / 11)), n = [-v[0], 0.35, -v[2]]; this.kivilcim(p, n, 12, '#f2f4f6', 8); this.p.at({ x: p[0], y: p[1], z: p[2], omur: 0.12, boy: 0.16 * b, boy2: 0.55 * b, tur: 3, renk: '#ffffff' }); for (let i = 0; i < 5; i++) this.p.at({ x: p[0], y: p[1], z: p[2], vx: n[0] * ras(0.4, 1.2) + ras(-0.4, 0.4), vy: ras(0, 0.7), vz: n[2] * ras(0.4, 1.2) + ras(-0.4, 0.4), s: 3, omur: 0.35, boy: 0.08 * b, boy2: 0.34 * b, a: 0.5, tur: 0, renk: '#9aa2aa' }); }
  namluDumani(p, v, renk) { this.p.at({ x: p[0], y: p[1], z: p[2], vx: v[0] * 1.6, vy: v[1] * 1.6 + 0.35, vz: v[2] * 1.6, s: 3, omur: 0.4, boy: 0.03, boy2: 0.2, a: 0.16, tur: 0, renk: '#cfc8bc' }); }
  kovanAt(p, v) { if (this.kv.length >= 18) this.kv.shift(); const z = this.dunya.zemin(p[0], p[2], 0.05, p[1] + 0.1); this.kv.push({ p: [...p], v, t: 2.4, r: ras(0, 6), d: ras(12, 26), y: (z ? z.y : 0) + 0.008, malz: z?.parca.m }); }
  // Skin'e özel bitirici
  olum(p, les, yon = [0, 0, 0]) {
    const [x, y, z] = p, R = les.renk, c = () => R[(Math.random() * R.length) | 0], T = les.tip;
    if (T === 'tutulma') { // enerji içe çöker, sonra halka hâlinde dağılır
      for (let i = 0; i < 26; i++) { const a = ras(0, 6.28), e = ras(-1, 1), r = ras(0.8, 1.5); this.p.at({ x: x + Math.cos(a) * r, y: y + e, z: z + Math.sin(a) * r, vx: -Math.cos(a) * r * 3.4, vy: -e * 3.2, vz: -Math.sin(a) * r * 3.4, s: 0.4, omur: 0.32, boy: ras(0.05, 0.1), tur: 1, renk: R[0] }); }
      setTimeout(() => { for (let i = 0; i < 34; i++) { const a = i / 34 * 6.28; this.p.at({ x, y, z, vx: Math.cos(a) * ras(3.4, 4.4), vy: ras(-0.3, 0.5), vz: Math.sin(a) * ras(3.4, 4.4), s: 2.6, omur: ras(0.5, 0.8), boy: ras(0.07, 0.13), tur: i % 3 ? 1 : 2, renk: c() }); } for (let i = 0; i < 8; i++) this.p.at({ x, y, z, vx: ras(-0.8, 0.8), vy: ras(0.4, 1.8), vz: ras(-0.8, 0.8), s: 1.6, omur: ras(0.8, 1.3), boy: 0.35, boy2: 1.1, a: 0.6, tur: 0, renk: '#1c0d10' }); this.p.at({ x, y, z, omur: 0.2, boy: 0.5, boy2: 2.6, tur: 1, renk: R[2] }); }, 280);
      return; }
    const n = T === 'toz' ? 16 : 34; for (let i = 0; i < n; i++) { const a = ras(0, 6.28), u = ras(0.6, 3); this.p.at({ x: x + ras(-0.15, 0.15), y: y + ras(-0.4, 0.4), z: z + ras(-0.15, 0.15), vx: Math.cos(a) * u + yon[0], vy: T === 'yildiz' ? ras(0.4, 2.6) : ras(0.4, 3.4), vz: Math.sin(a) * u + yon[2], g: T === 'yildiz' ? -0.6 : 8, s: T === 'yildiz' ? 2.2 : 0.9, yer: y - 0.95, omur: T === 'yildiz' ? ras(0.8, 1.6) : ras(0.5, 1), boy: T === 'yildiz' ? ras(0.08, 0.2) : ras(0.035, 0.09), tur: T === 'yildiz' ? 3 : T === 'kirik' ? 2 : T === 'kivilcim' ? 1 : 2, renk: c() }); }
    this.p.at({ x, y, z, omur: 0.18, boy: 0.4, boy2: 1.7, tur: 1, a: 0.8, renk: R[0] });
  }
  guncelle(dt, kam, boyPx) {
    this.p.u.h.value = boyPx / (2 * Math.tan(kam.fov * Math.PI / 360)); this.p.guncelle(dt); this.b.guncelle(dt);
    this.goz.copy(kam.position); if (this.isikYeni) this.isikYeni = false; else { const q = NAMLU_ISIK.value; q.w *= Math.exp(-dt * 45); if (q.w < 0.02) q.w = 0; }
    const e = kam.position, P = this.ip, C = this.ic, K = this.ik; let var1 = false, acik = false;
    for (let i = 0; i < this.N; i++) {
      const o = this.iz[i]; if (o.bos) continue; var1 = true; const son = o.s[2], varis = son / o.hiz; if (o.t > varis + 0.13) { o.bos = true; P.fill(0, i * 18, i * 18 + 18); continue; } acik = true;
      const bas = Math.min(son + 0.01, o.hiz * (o.t + 0.016)), son2 = o.t < varis ? 1 : Math.exp(-(o.t - varis) / 0.04); // ilk kare hep çizilir: düşük kare hızında da hiçbir iz kaybolmaz
      for (let j = 0; j < 3; j++) { const q = o.p[j], a = o.p[Math.min(1, j)], b = o.p[Math.min(1, j) + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], x = q[0] - e.x, y = q[1] - e.y, z = q[2] - e.z; let nx = dy * z - dz * y, ny = dz * x - dx * z, nz = dx * y - dy * x; const k = (0.003 + 0.0034 * Math.min(70, Math.hypot(x, y, z))) * o.k * this.izKalin / (Math.hypot(nx, ny, nz) || 1); nx *= k; ny *= k; nz *= k;
        for (let s = 0; s < 2; s++) { const g = s ? -1 : 1, v = i * 6 + j * 2 + s; P[v * 3] = q[0] + nx * g; P[v * 3 + 1] = q[1] + ny * g; P[v * 3 + 2] = q[2] + nz * g; C[v * 3] = o.r; C[v * 3 + 1] = o.g; C[v * 3 + 2] = o.b; K[v * 4] = g; K[v * 4 + 1] = o.s[j]; K[v * 4 + 2] = bas; K[v * 4 + 3] = son2; } }
      o.t += dt;
    }
    this.izAg.visible = acik; if (var1) for (const a of ['position', 'c', 'k']) this.izAg.geometry.attributes[a].needsUpdate = true;
    this.kv = this.kv.filter((k) => (k.t -= dt) > 0); this.kovan.count = this.kv.length; this.kv.forEach((k, i) => { k.v[1] -= 9.8 * dt; for (let j = 0; j < 3; j++) k.p[j] += k.v[j] * dt; k.r += k.d * dt; if (k.p[1] < k.y) { k.p[1] = k.y; if (!k.ses) { k.ses = 1; this.olay('kovan', { p: k.p, malz: k.malz }); } k.v[1] *= -0.38; k.v[0] *= 0.55; k.v[2] *= 0.55; k.d *= 0.4; if (Math.abs(k.v[1]) < 0.4) { k.v = [0, 0, 0]; k.d = 0; } } _m.compose(_v.set(...k.p), _q.setFromEuler(new THREE.Euler(Math.PI / 2, k.r, k.r * 0.7)), _s.setScalar(Math.min(1, k.t * 3))); this.kovan.setMatrixAt(i, _m); }); if (this.kv.length) this.kovan.instanceMatrix.needsUpdate = true;
  }
}
export { TUR };