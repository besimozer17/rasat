// Oyuncu / kukla gövdesi: kesitlerden örülmüş, tek SkinnedMesh (1 çizim çağrısı). Vuruş kutularıyla aynı ölçüde (sim/silah.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hafifSilah } from './silah-model.js';
import { GUNES } from './gokyuzu.js';

export const TAKIM = { dusman: new THREE.Color('#ff4438'), dost: new THREE.Color('#35b6ff') };
const KEMIK = ['kok', 'govde', 'bas', 'uylukL', 'baldirL', 'uylukR', 'baldirR'], KN = Object.fromEntries(KEMIK.map((k, i) => [k, i]));
const rk = (c) => new THREE.Color(c);
const R = { kumas: rk('#5d6b70'), yelek: rk('#2d3338'), yelek2: rk('#454e54'), deri: rk('#7c5638'), ten: rk('#c99572'), kask: rk('#39434a'), cam: rk('#101820'), bot: rk('#24211f'), takim: rk('#ffffff'), metal: rk('#8a8f92'), silah: rk('#33373a') };

function boya(g, renk, kemik, kemik2, yKar) { // kemik2 + yKar: eklemde iki kemiğe yumuşak ağırlık
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3), t = new Float32Array(n), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), p = g.attributes.position;
  for (let i = 0; i < n; i++) { const r = typeof renk === 'function' ? renk(p.getY(i), p.getX(i), p.getZ(i)) : renk; r.toArray(c, i * 3); t[i] = r === R.takim ? 1 : 0; let w = 0; if (kemik2) w = Math.max(0, Math.min(1, (yKar[0] - p.getY(i)) / (yKar[0] - yKar[1]))); si[i * 4] = KN[kemik]; si[i * 4 + 1] = KN[kemik2 || kemik]; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
  g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('takim', new THREE.BufferAttribute(t, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
// Süper elips kesitlerden kabuk: k = [[y, rx, rz, x, z, üs]...]
function kabuk(k, dilim = 14) {
  const p = [], ix = []; for (const [y, rx, rz, x = 0, z = 0, us = 2.4] of k) for (let i = 0; i < dilim; i++) { const a = i / dilim * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 2 / us; p.push(x + Math.sign(c) * Math.abs(c) ** q * rx, y, z + Math.sign(s) * Math.abs(s) ** q * rz); }
  for (let j = 0; j < k.length - 1; j++) for (let i = 0; i < dilim; i++) { const a = j * dilim + i, b = j * dilim + (i + 1) % dilim; ix.push(a, a + dilim, b, b, a + dilim, b + dilim); }
  for (const [j, yon] of [[0, 1], [k.length - 1, -1]]) { const m = p.length / 3, [y, , , x = 0, z = 0] = k[j]; p.push(x, y, z); for (let i = 0; i < dilim; i++) { const a = j * dilim + i, b = j * dilim + (i + 1) % dilim; yon > 0 ? ix.push(m, a, b) : ix.push(m, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Yol boyunca boru (kol): [[x,y,z,r]...]
function boru(n, dilim = 10) {
  const P = n.map((q) => new THREE.Vector3(q[0], q[1], q[2])), p = [], ix = [], ref = new THREE.Vector3(0.3, 1, 0.2);
  P.forEach((a, j) => { const d = (P[j + 1] || a).clone().sub(P[j - 1] || a).normalize(), u = ref.clone().cross(d).normalize(), v = d.clone().cross(u); for (let i = 0; i < dilim; i++) { const t = i / dilim * Math.PI * 2, q = a.clone().addScaledVector(u, Math.cos(t) * n[j][3]).addScaledVector(v, Math.sin(t) * n[j][3]); p.push(q.x, q.y, q.z); } });
  for (let j = 0; j < n.length - 1; j++) for (let i = 0; i < dilim; i++) { const a = j * dilim + i, b = j * dilim + (i + 1) % dilim; ix.push(a, b, a + dilim, b, b + dilim, a + dilim); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function pahKutu(w, h, d, x, y, z, ry = 0, p = 0.012) { const s = new THREE.Shape(), a = w / 2 - p, b = h / 2 - p; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); const g = new THREE.ExtrudeGeometry(s, { depth: d - p * 2, bevelEnabled: true, bevelSize: p, bevelThickness: p, bevelSegments: 1 }); g.translate(0, 0, -(d - p * 2) / 2); g.rotateY(ry); g.translate(x, y, z); return g; }

let GEO = null;
function geometri() {
  if (GEO) return GEO; const l = [];
  // kalça ve gövde (ön = -z)
  l.push(boya(kabuk([[0.84, 0.15, 0.105], [0.9, 0.168, 0.118], [0.98, 0.165, 0.112], [1.06, 0.15, 0.1]]), R.kumas, 'kok')); l.push(boya(kabuk([[0.955, 0.176, 0.124], [0.965, 0.18, 0.128], [1.005, 0.18, 0.128], [1.012, 0.174, 0.122]]), R.deri, 'kok'));
  l.push(boya(kabuk([[1.0, 0.15, 0.1], [1.1, 0.162, 0.108], [1.22, 0.185, 0.118], [1.34, 0.2, 0.118, 0, 0.005], [1.42, 0.178, 0.1, 0, 0.012], [1.47, 0.1, 0.075, 0, 0.012], [1.5, 0.068, 0.064, 0, 0.008]], 16), R.kumas, 'govde'));
  // yelek: göğüs ve sırt plakası, cepler, omuz askısı
  l.push(boya(kabuk([[1.06, 0.172, 0.135], [1.09, 0.184, 0.15], [1.24, 0.196, 0.156, 0, 0, 3], [1.36, 0.186, 0.146, 0, 0, 3], [1.42, 0.15, 0.12, 0, 0.004, 3]], 16), R.yelek, 'govde'));
  for (const x of [-0.095, 0, 0.095]) l.push(boya(pahKutu(0.082, 0.115, 0.05, x, 1.135, -0.165, 0, 0.01), R.yelek2, 'govde')); l.push(boya(pahKutu(0.2, 0.13, 0.03, 0, 1.3, -0.152, 0, 0.01), R.yelek2, 'govde')); l.push(boya(pahKutu(0.09, 0.034, 0.012, 0.045, 1.325, -0.171, 0, 0.004), R.takim, 'govde'));
  l.push(boya(kabuk([[1.08, 0.13, 0.05, 0, 0.17, 4], [1.12, 0.145, 0.066, 0, 0.18, 4], [1.34, 0.14, 0.062, 0, 0.18, 4], [1.4, 0.11, 0.04, 0, 0.165, 4]], 12), R.yelek2, 'govde')); l.push(boya(pahKutu(0.2, 0.05, 0.02, 0, 1.3, 0.243, 0, 0.006), R.takim, 'govde')); l.push(boya(boru([[0.09, 1.36, 0.19, 0.008], [0.1, 1.6, 0.2, 0.006], [0.1, 1.76, 0.21, 0.004]], 5), R.metal, 'govde'));
  // omuz zırhı: takım rengi şerit
  for (const s of [-1, 1]) { l.push(boya(kabuk([[1.31, 0.05, 0.07, s * 0.225, 0.0], [1.36, 0.072, 0.085, s * 0.222, 0.0], [1.42, 0.066, 0.08, s * 0.212, 0.0], [1.46, 0.036, 0.05, s * 0.196, 0.002]], 12), R.yelek2, 'govde')); l.push(boya(kabuk([[1.335, 0.069, 0.083, s * 0.226, 0], [1.345, 0.076, 0.089, s * 0.226, 0], [1.375, 0.078, 0.09, s * 0.224, 0], [1.385, 0.072, 0.084, s * 0.222, 0]], 12), R.takim, 'govde')); }
  // boyun, baş, kask, vizör
  l.push(boya(kabuk([[1.45, 0.062, 0.062, 0, 0.008], [1.55, 0.056, 0.06, 0, -0.004]], 12), R.ten, 'bas'));
  l.push(boya(kabuk([[1.52, 0.04, 0.045, 0, -0.045], [1.545, 0.058, 0.072, 0, -0.028], [1.6, 0.073, 0.09, 0, -0.018], [1.68, 0.079, 0.095, 0, -0.012], [1.75, 0.07, 0.085, 0, -0.008]], 14), (y) => (y < 1.625 ? R.yelek2 : R.ten), 'bas'));
  l.push(boya(kabuk([[1.655, 0.1, 0.112, 0, 0.006, 2.2], [1.66, 0.106, 0.121, 0, 0.002, 2.2], [1.72, 0.104, 0.119, 0, 0.002, 2.2], [1.775, 0.084, 0.098, 0, 0.004, 2.1], [1.805, 0.05, 0.06, 0, 0.006], [1.815, 0.012, 0.014, 0, 0.006]], 16), R.kask, 'bas'));
  l.push(boya(kabuk([[1.715, 0.106, 0.122, 0, 0.0, 2.2], [1.72, 0.11, 0.126, 0, 0.0, 2.2], [1.738, 0.107, 0.123, 0, 0.0, 2.2], [1.742, 0.102, 0.117, 0, 0, 2.2]], 16), R.takim, 'bas'));
  l.push(boya(kabuk([[1.632, 0.072, 0.03, 0, -0.09, 3], [1.642, 0.084, 0.04, 0, -0.088, 3], [1.685, 0.086, 0.042, 0, -0.088, 3], [1.695, 0.076, 0.032, 0, -0.088, 3]], 12), R.cam, 'bas')); for (const s of [-1, 1]) l.push(boya(kabuk([[1.6, 0.012, 0.028, s * 0.096, 0.0], [1.615, 0.026, 0.042, s * 0.098, 0.0], [1.68, 0.026, 0.042, s * 0.1, 0.0], [1.7, 0.012, 0.026, s * 0.098, 0.0]], 10), R.yelek, 'bas'));
  // bacaklar: uyluk -> baldır yumuşak diz
  for (const [s, U, B] of [[-1, 'uylukL', 'baldirL'], [1, 'uylukR', 'baldirR']]) {
    const x = s * 0.095; l.push(boya(kabuk([[0.08, 0.05, 0.058, x, 0.012], [0.2, 0.054, 0.062, x, 0.012], [0.34, 0.066, 0.074, x, 0.014], [0.45, 0.06, 0.066, x, 0.002], [0.52, 0.066, 0.072, x, -0.004], [0.66, 0.08, 0.088, x, -0.002], [0.8, 0.09, 0.1, x, 0], [0.92, 0.082, 0.1, s * 0.085, 0]], 12), R.kumas, U, B, [0.55, 0.42]));
    l.push(boya(kabuk([[0.4, 0.05, 0.02, x, -0.066, 3], [0.42, 0.062, 0.03, x, -0.07, 3], [0.53, 0.062, 0.03, x, -0.074, 3], [0.55, 0.05, 0.02, x, -0.07, 3]], 10), R.yelek2, B)); l.push(boya(kabuk([[0.0, 0.052, 0.13, x, -0.045, 3], [0.03, 0.056, 0.136, x, -0.045, 3], [0.075, 0.052, 0.12, x, -0.038, 2.6], [0.12, 0.056, 0.075, x, 0.0], [0.24, 0.066, 0.074, x, 0.012], [0.27, 0.06, 0.068, x, 0.012]], 12), R.bot, B)); l.push(boya(pahKutu(0.05, 0.12, 0.09, s * 0.182, 0.74, 0, 0, 0.01), R.yelek, U));
  }
  // kollar: silahı omuzda tutan sabit duruş
  l.push(boya(boru([[0.2, 1.42, 0.0, 0.05], [0.235, 1.35, 0.0, 0.062], [0.27, 1.22, -0.04, 0.052], [0.275, 1.16, -0.085, 0.048], [0.22, 1.19, -0.17, 0.045], [0.13, 1.235, -0.25, 0.034]]), R.kumas, 'govde')); l.push(boya(boru([[-0.2, 1.42, 0.0, 0.05], [-0.235, 1.35, -0.02, 0.062], [-0.24, 1.24, -0.12, 0.053], [-0.225, 1.19, -0.2, 0.048], [-0.13, 1.225, -0.34, 0.045], [-0.01, 1.27, -0.45, 0.034]]), R.kumas, 'govde'));
  for (const [a, b] of [[[0.14, 1.23, -0.24], [0.075, 1.255, -0.29]], [[-0.02, 1.265, -0.44], [0.05, 1.295, -0.5]]]) l.push(boya(boru([[...a, 0.036], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0.045], [...b, 0.036], [b[0] + 0.01, b[1], b[2] - 0.02, 0.002]], 8), R.yelek, 'govde')); l.push(boya(kabuk([[1.13, 0.03, 0.05, 0.285, -0.08], [1.16, 0.055, 0.06, 0.285, -0.08], [1.2, 0.04, 0.05, 0.28, -0.07]], 8), R.yelek2, 'govde'));
  const w = hafifSilah(); w.translate(0.07, 1.335, -0.27); l.push(boya(w, R.silah, 'govde'));
  GEO = mergeGeometries(l); GEO.userData.ucgen = GEO.attributes.position.count / 3; return GEO;
}

export class Karakter {
  constructor(takim = 'dusman') {
    const g = geometri(), m = this.mal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05 }); this.u = { uT: { value: TAKIM[takim] }, uS: { value: 0 }, uV: { value: 0 }, uR: { value: new THREE.Color('#ffd9a0') } };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float takim; varying float vT; varying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = takim; vY = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT; varying vec3 vY; uniform vec3 uT, uR; uniform float uS, uV;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uT, vT); float gr = 0.; if (uS > 0.) { gr = fract(sin(dot(floor(vY * 38.), vec3(12.9, 78.2, 37.7))) * 43758.5) - uS; if (gr < 0.) discard; }')
        .replace('#include <emissivemap_fragment>', '{ float f = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.4); totalEmissiveRadiance += uT * (f * (.55 + .45 * smoothstep(.7, 1.5, vY.y)) + vT * .35) + uR * uV + uR * (uS > 0. ? smoothstep(.12, 0., gr) * 3. : 0.); }'); };
    m.customProgramCacheKey = () => 'karakter';
    const k = KEMIK.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }), K = this.k = Object.fromEntries(KEMIK.map((n, i) => [n, k[i]])); const koy = (b, a, x, y, z) => { b.position.set(x, y, z); a?.add(b); };
    koy(K.kok, null, 0, 0.92, 0); koy(K.govde, K.kok, 0, 0.08, 0); koy(K.bas, K.govde, 0, 0.5, 0); for (const [s, U, B] of [[-1, 'uylukL', 'baldirL'], [1, 'uylukR', 'baldirR']]) { koy(K[U], K.kok, s * 0.095, 0, 0); koy(K[B], K[U], 0, -0.44, 0); }
    this.ag = new THREE.SkinnedMesh(g, m); this.ag.add(K.kok); this.ag.updateMatrixWorld(true); this.ag.bind(new THREE.Skeleton(k)); this.ag.frustumCulled = true; this.ag.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.5); this.ag.computeBoundingSphere = () => {};
    this.kok = new THREE.Group(); this.kok.add(this.ag); this.faz = 0; this.vur = 0; this.bolge = 'govde'; this.olum = 0; this.yon = 0;
    const gl = this.golge = new THREE.Mesh(Karakter.gG ||= new THREE.CircleGeometry(0.42, 18).rotateX(-Math.PI / 2), Karakter.gM ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 v; void main(){ v=position.xz/.42; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=dot(v,v); gl_FragColor=vec4(.16,.11,.09,.55*(1.-d)*(1.-d*.4)); }' })); gl.position.y = 0.02; this.kok.add(gl);
    // yere düşen güneş gölgesi: siluet dörtgeni (gölge haritası durağan olduğu için)
    const u = Math.hypot(GUNES.x, GUNES.z), L = 1.82 * u / GUNES.y; if (!Karakter.sG) { const q = Karakter.sG = new THREE.PlaneGeometry(1.1, L).translate(0, L / 2, 0).rotateX(-Math.PI / 2); q.rotateY(Math.atan2(GUNES.x, GUNES.z)); Karakter.sM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'varying vec2 v; void main(){ v=vec2((uv.x-.5)*1.1,uv.y*1.82); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; float k(vec2 p,vec2 a,vec2 b,float r){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; } void main(){ float d=min(min(k(v,vec2(-.13,.05),vec2(-.08,.85),.07),k(v,vec2(.13,.05),vec2(.08,.85),.07)),min(k(v,vec2(0.,.95),vec2(0.,1.3),.19),min(k(v,vec2(0.,1.62),vec2(0.,1.68),.115),k(v,vec2(-.2,1.3),vec2(.24,1.22),.08)))); float s=.02+v.y*.03; gl_FragColor=vec4(.09,.08,.16,.58*(1.-smoothstep(-s,s,d))); }' }); }
    this.gunesG = new THREE.Mesh(Karakter.sG, Karakter.sM); this.gunesG.position.y = 0.025; this.gunesG.visible = false; this.kok.add(this.gunesG);
  }
  // h: {x,y,z,yaw,comel,hiz,ileri}; hiz m/sn, ileri: -1..1 yürüyüş yönü
  guncelle(dt, h) {
    this.kok.position.set(h.x, h.y, h.z); this.kok.rotation.y = h.yaw || 0; this.gunesG.rotation.y = -this.kok.rotation.y; const K = this.k, c = h.comel || 0, v = Math.min(1, (h.hiz || 0) / 5.4);
    this.faz += (h.hiz || 0) * dt * 2.9; this.t = (this.t || Math.random() * 9) + dt; const s = Math.sin(this.faz), e = Math.sin(this.t * 1.7) * 0.012 * (1 - v), A = 0.72 * v;
    if (this.olum > 0) return;
    K.kok.position.y = 0.92 - 0.5 * c - Math.abs(Math.cos(this.faz)) * 0.035 * v; K.kok.position.z = 0; K.kok.rotation.set(0, 0, 0);
    const uy = 1.02 * c, dz = -2.1 * c; K.uylukL.rotation.x = s * A + uy + 0.05; K.uylukR.rotation.x = -s * A + uy * 1.15 - 0.05; K.baldirL.rotation.x = dz * 1.02 - Math.max(0, Math.cos(this.faz)) * A * 1.25 - 0.05; K.baldirR.rotation.x = dz * 1.1 - Math.max(0, -Math.cos(this.faz)) * A * 1.25 - 0.05; K.uylukL.rotation.z = -0.05; K.uylukR.rotation.z = 0.05;
    this.vur = Math.max(0, this.vur - dt * 4.5); const vr = this.vur * this.vur * (3 - 2 * this.vur); if (this.bolge === 'bacak') { K.kok.position.y -= 0.07 * vr; K[this.yon > 0 ? 'baldirL' : 'baldirR'].rotation.x -= 0.55 * vr; } K.govde.rotation.set(-0.06 * v - 0.18 * c + e + vr * (this.bolge === 'govde' ? 0.34 : 0.1), s * 0.07 * v + vr * (this.bolge === 'govde' ? 0.5 : 0.12) * this.yon, s * 0.02 * v); K.bas.rotation.set(0.05 * v + 0.16 * c - e + vr * (this.bolge === 'kafa' ? 0.62 : 0.12), -s * 0.05 * v + vr * (this.bolge === 'kafa' ? 0.45 : 0) * this.yon, 0); this.u.uV.value = 0;
  }
  // İrkilme yalnız görüntüdür: vuruş kutusu yerinde kalır
  vuruldu(bolge, yon = 1) { this.vur = 1; this.bolge = bolge; this.yon = yon; }
  // Ceset gösterilmiyorsa: gövde kaybolur, düştüğü yerde takım renginde ışıklı işaret kalır
  isaretle() { this.gizli = true; this.ag.visible = this.golge.visible = this.gunesG.visible = false; if (!this.isaret) { this.isaret = new THREE.Mesh(Karakter.iG ||= new THREE.CylinderGeometry(0.34, 0.34, 1, 24, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { r: this.u.uT, o: { value: 1 } }, vertexShader: 'varying float h; void main(){ h=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float h; uniform vec3 r; uniform float o; void main(){ float a=pow(1.-h,3.)*.7+step(h,.035)*.8; gl_FragColor=vec4(r*a*o*1.6,1.); }' })); this.isaret.position.y = 0.03; this.kok.add(this.isaret); } this.isaret.visible = true; }
  // Yığılma: dizler çözülür, gövde vuruş yönüne devrilir, sonra çözülerek söner
  olumAdim(dt, renk) {
    if (!this.olum) { if (renk) this.u.uR.value.set(renk); } this.olum += dt; const t = this.olum, K = this.k, a = Math.min(1, t / 0.55), q = a * a * (3 - 2 * a), y = this.yon >= 0 ? 1 : -1; this.golge.visible = t < 2.6 && !this.gizli; this.gunesG.visible = false;
    K.kok.position.y = 0.92 - 0.76 * q; K.kok.position.z = 0.28 * q; K.kok.rotation.set(1.32 * q, 0.25 * y * q, 0.34 * y * q); K.govde.rotation.set(0.14 * q, 0.2 * y * q, 0.12 * y * q); K.bas.rotation.set(0.3 * q, 0.5 * y * q, 0); K.uylukL.rotation.x = 0.5 * q; K.uylukR.rotation.x = 0.95 * Math.sin(q * 2.2); K.baldirL.rotation.x = -0.9 * Math.sin(q * 2.4); K.baldirR.rotation.x = -1.3 * Math.sin(q * 2); K.uylukL.rotation.z = -0.2 * q; K.uylukR.rotation.z = 0.24 * q;
    this.u.uV.value = Math.max(0, 0.16 - t); this.u.uS.value = Math.max(0, Math.min(1.01, (t - 2.3) / 0.9)); if (this.isaret) this.isaret.material.uniforms.o.value = Math.min(1, t * 5) * Math.min(1, Math.max(0, 3.25 - t) * 2); this.kok.visible = t < 3.25; return t < 3.25;
  }
  dirilt() { this.olum = 0; this.vur = 0; this.gizli = false; this.ag.visible = true; if (this.isaret) this.isaret.visible = false; this.u.uS.value = this.u.uV.value = 0; this.kok.visible = this.golge.visible = true; }
}
export const karakterUcgen = () => geometri().userData.ucgen;
