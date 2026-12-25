// Efekt motoru: tek çizimlik GPU parçacıkları, tür bazlı malzeme/ağ havuzu, arka plan kopyası, ekran örtüsü, sarsıntı.
// Kullanım:  efekt.bagla(sahne, renderer, kamera) → efekt.oynat(sahne, 'kor_c', {konum, yon, takim, tohum}) → her karede efekt.guncelle(dt)
import * as THREE from 'three';
import * as G from './golge.js';
import { V_EBRU, F_EBRU, F_EBRUSERIT } from './golge-ebru.js';
import { nesneGeo, siluetGeo, kristalGeo, elKuresi, NESNE_AD } from './nesne.js';

export const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
export function rastgele(t) { let a = t >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
export const KALITE = { dusuk: { cap: 120, oran: .38, sekme: 20 }, orta: { cap: 200, oran: .66, sekme: 28 }, yuksek: { cap: 300, oran: 1, sekme: 36 } };
export const TAKIM = { dost: hex('#4fe3e8'), dusman: hex('#ff4a44') };

// 32^3, 4 kanallı döşenebilir gürültü (bir kez üretilir)
function gurultu3B() {
  const N = 32, R = rastgele(90210), D = new Float32Array(N * N * N * 4), izg = {};
  const kafes = (f, t) => izg[f + '_' + t] ??= Float32Array.from({ length: f * f * f }, R);
  const nokta = (f) => izg['n' + f] ??= Float32Array.from({ length: f * f * f * 3 }, R);
  const yum = (x) => x * x * (3 - 2 * x), mod = (a, f) => (a % f + f) % f;
  const deg = (x, y, z, f, t) => { const L = kafes(f, t), X = Math.floor(x * f), Y = Math.floor(y * f), Z = Math.floor(z * f), a = yum(x * f - X), b = yum(y * f - Y), c = yum(z * f - Z), v = (i, j, k) => L[mod(X + i, f) + f * (mod(Y + j, f) + f * mod(Z + k, f))], m = (p, q, s) => p + (q - p) * s;
    return m(m(m(v(0, 0, 0), v(1, 0, 0), a), m(v(0, 1, 0), v(1, 1, 0), a), b), m(m(v(0, 0, 1), v(1, 0, 1), a), m(v(0, 1, 1), v(1, 1, 1), a), b), c); };
  const huc = (x, y, z, f) => { const L = nokta(f), X = Math.floor(x * f), Y = Math.floor(y * f), Z = Math.floor(z * f); let e = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = 3 * (mod(X + i, f) + f * (mod(Y + j, f) + f * mod(Z + k, f))), a = X + i + L[q] - x * f, b = Y + j + L[q + 1] - y * f, c = Z + k + L[q + 2] - z * f; e = Math.min(e, a * a + b * b + c * c); } return 1 - Math.sqrt(e); };
  const mn = [9, 9, 9, 9], mx = [-9, -9, -9, -9]; let i = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N, Y = y / N, Z = z / N, s = deg(X, Y, Z, 4, 3) * .65 + deg(X, Y, Z, 8, 3) * .35;
    const v = [deg(X, Y, Z, 4, 0) * .56 + deg(X, Y, Z, 8, 0) * .29 + deg(X, Y, Z, 16, 0) * .15, huc(X, Y, Z, 4) * .72 + huc(X, Y, Z, 8) * .28, deg(X, Y, Z, 4, 1) * .6 + deg(X, Y, Z, 8, 1) * .4, 1 - Math.abs(s * 2 - 1) * 2.2];
    for (let c = 0; c < 4; c++) { D[i++] = v[c]; mn[c] = Math.min(mn[c], v[c]); mx[c] = Math.max(mx[c], v[c]); } }
  mn[3] = Math.max(mn[3], -.2); const B = new Uint8Array(D.length); for (let k = 0; k < D.length; k++) { const c = k & 3; B[k] = Math.max(0, Math.min(255, (D[k] - mn[c]) / (mx[c] - mn[c]) * 255)); }
  const t = new THREE.Data3DTexture(B, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}

export const ONCARPIM = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false };
const ON = ONCARPIM, CIFT = { side: THREE.DoubleSide, forceSinglePass: true };
// tür → [geometri, köşe, parça, malzeme ayarı, çizim sırası, ek]
export const TUR = {
  duman: ['kure', G.V_DUMAN, G.F_DUMAN, CIFT, 0], patlama: ['kure', G.V_DUMAN, G.F_DUMAN, { ...CIFT, defines: { PATLAMA: 1 } }, 0], tul: ['kure', G.V_DUZ, G.F_TUL, ON, 6], dumanic: ['kure', G.V_DUMANIC, G.F_DUMANIC, { ...ON, side: THREE.BackSide }, 8],
  patlak: ['kare', G.V_PATLAK, G.F_PATLAK, { ...ON, ...CIFT }, 6],
  enerji: ['kure', G.V_DUZ, G.F_KURE, { ...ON, defines: { MOD: 0 } }, 7], kabuk: ['kure', G.V_DUZ, G.F_KURE, { ...ON, defines: { MOD: 1 } }, 8], cekim: ['kure', G.V_DUZ, G.F_KURE, { ...ON, defines: { MOD: 2 } }, 7],
  kirilma: ['kure', G.V_DUZ, G.F_KIRILMA, { ...ON, arka: 1 }, 3], ortu: ['kure', G.V_DUZ, G.F_ORTU, { ...ON, side: THREE.BackSide }, 40],
  alevduvar: ['serit2', G.V_DUVAR, G.F_DUVAR, { ...CIFT, defines: { MOD: 0 }, yol: 1 }, 0], isiduvar: ['serit2', G.V_DUVAR, G.F_DUVAR, { ...ON, ...CIFT, arka: 1, defines: { MOD: 2 }, yol: 1 }, 7], yanikiz: ['serit2', G.V_DUVAR, G.F_DUVAR, { ...ON, ...CIFT, defines: { MOD: 3 }, yol: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, 1], dalga: ['serit2', G.V_DUVAR, G.F_DUVAR, { ...ON, ...CIFT, defines: { MOD: 1 }, duvar: 1 }, 5],
  dil: ['dil', G.V_DIL, G.F_DIL, { ...ON, ...CIFT }, 6], halka: ['halka', G.V_HALKA, G.F_HALKA, { ...ON, ...CIFT, u: { uKal: .05 } }, 8], serit: ['serit', G.V_SERIT, G.F_SERIT, { ...ON, ...CIFT, iz: 1, u: { uKal: .2 } }, 8],
  kristal: ['kristal', G.V_KRISTAL, G.F_KRISTAL, { u: { uBuy: new THREE.Vector4(), uKir: new THREE.Vector4() } }, 0],
  kati: ['siluet', G.V_SILUET, G.F_SILUET, { defines: { MOD: 0 }, u: { uYur: 0 } }, 0], govde: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthWrite: true, defines: { MOD: 1, PARCALAN: 1 }, u: { uYur: 0 } }, 7], hayalet: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthWrite: true, defines: { MOD: 5, HAYALET: 1 }, u: { uYur: 0 } }, 7], icme: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthTest: true, defines: { MOD: 6 }, u: { uYur: 0 } }, 8], vurgucok: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthTest: false, defines: { MOD: 4 }, u: { uYur: 0 } }, 30],
  ruh: ['dil', G.V_RUH, G.F_RUH, { ...ON, ...CIFT, defines: { MOD: 0 } }, 8], el: ['dil', G.V_RUH, G.F_RUH, { ...ON, ...CIFT, defines: { MOD: 1 } }, 6], zincir: ['bag', G.V_BAG, G.F_BAG, { ...ON, ...CIFT, defines: { MOD: 0 } }, 9], ip: ['bag', G.V_BAG, G.F_BAG, { ...ON, ...CIFT, defines: { MOD: 1 } }, 9],
  izyol: ['izserit', G.V_YOL, G.F_YOL, { ...ON, ...CIFT, yol: 64, u: { uKal: .8 }, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }, 3], ark: ['bag', G.V_BAG, G.F_BAG, { ...ON, ...CIFT, defines: { MOD: 2 } }, 9], susturma: ['kure', G.V_DUZ, G.F_KURE, { ...ON, ...CIFT, defines: { MOD: 3 } }, 5],
  yansima: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthWrite: true, defines: { MOD: 2 }, u: { uYur: 0 } }, 7],
  cam: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthWrite: true, arka: 1, defines: { MOD: 3 }, u: { uYur: 0 } }, 4], vurgu: ['siluet', G.V_SILUET, G.F_SILUET, { ...ON, depthTest: false, defines: { MOD: 4 }, u: { uYur: 0 } }, 30],
};
['alev', 'don', 'devre', 'tehlike', 'leke', 'basinc', 'isik', 'gecit', 'perdeyer', 'hale', 'mezar', 'feryat', 'hafif', 'bataklik', 'elektrik'].forEach((a, i) => { TUR['z_' + a] = ['kare', G.V_DUZ, G.F_ZEMIN, { ...ON, defines: { MOD: i }, polygonOffset: true, polygonOffsetFactor: -2 - i * .1, polygonOffsetUnits: -2 }, i === 4 ? 1 : 2]; });
['isin', 'ruzgar', 'sifa', 'perde', 'huzme', 'ruh', 'koni', 'hortum'].forEach((a, i) => { TUR['s_' + a] = [a === 'koni' ? 'koni' : a === 'hortum' ? 'huni' : 'silindir', G.V_DUZ, G.F_SUTUN, { ...ON, ...CIFT, defines: { MOD: i } }, 6]; });
TUR.s_akim = ['lule', G.V_DUZ, G.F_SUTUN, { ...ON, ...CIFT, defines: { MOD: 8 } }, 6]; // Tunç: hortumdan akan buhar gövdesi
// Ebru: yerde yayılan desen, önündeki perde, damla, alan kenarı, duvar ardı lekesi, kurdele
Object.assign(TUR, { ebruyer: ['kare', V_EBRU, F_EBRU, { ...ON, defines: { MOD: 0 }, polygonOffset: true, polygonOffsetFactor: -3.5, polygonOffsetUnits: -3 }, 2], ebruperde: ['perdelik', V_EBRU, F_EBRU, { ...ON, ...CIFT, defines: { MOD: 1 }, u: { uDg: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -1, 0)) } }, 8], ebrudamla: ['kure', V_EBRU, F_EBRU, { defines: { MOD: 2 } }, 0], ebrukenar: ['silindir', V_EBRU, F_EBRU, { ...ON, ...CIFT, defines: { MOD: 3 } }, 6], ebruleke: ['dik', V_EBRU, F_EBRU, { ...ON, ...CIFT, depthTest: false, defines: { MOD: 4 } }, 31], ebruserit: ['serit', G.V_SERIT, F_EBRUSERIT, { ...ON, ...CIFT, iz: 1, u: { uKal: .1 } }, 8] });
TUR.elkure = ['elkure', '', '', {}, 0]; // elde tutulan enerji küresi (nesne.js elKuresi)
for (const a of NESNE_AD) TUR['n_' + a] = ['n_' + a, G.V_NESNE, G.F_NESNE, {}, 0];
export const COK = { ebruserit: 4, ebruyer: 3, ebruperde: 2, ebrudamla: 2, elkure: 2, patlak: 3, ark: 2, icme: 2, ruh: 2, ip: 2, z_mezar: 2, duman: 3, tul: 3, dumanic: 2, z_hale: 3, patlama: 3, kabuk: 2, serit: 4, govde: 3, cam: 5, vurgu: 2, z_gecit: 2, s_isin: 2, z_isik: 2, dalga: 2, kati: 2, enerji: 2, yansima: 2, z_leke: 2, z_basinc: 2, s_ruzgar: 2, halka: 3 };
export const ORNEKLI = { halka: 8, kristal: 48, z_mezar: 8, s_ruh: 8, vurgucok: 8 };

const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _sf = new THREE.Vector2();
const AD7 = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'], BOS = {};

class Parcaciklar {
  constructor(motor) { this.m = motor; this.sinir = 300; this.sira = 0; this.olum = new Float64Array(300); this.t = 0; this.aktif = 0; this.tepe = 0;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 300;
    this.a = AD7.map((n) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(1200), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }); this.kirli = false;
    this.ag = new THREE.Mesh(g, motor.malzeme(G.V_PARCA, G.F_PARCA, ON)); this.ag.frustumCulled = false; this.ag.renderOrder = 9; this.ag.matrixAutoUpdate = false; }
  // o: {omur,b0,b1,g,sur,tip,c0,c1,eki,uz,don,donH,eks:[cx,cz,w],yer,gec}
  ekle(x, y, z, vx, vy, vz, o) { let i = -1; for (let n = 0; n < this.sinir; n++) { const j = (this.sira + n) % this.sinir; if (this.olum[j] <= this.t) { i = j; break; } } if (i < 0) return false; this.sira = i + 1;
    const d = this.t + (o.gec || 0), k = i * 4, [A, B, C, D, E, F, H] = this.a.map((q) => q.array), c0 = o.c0, c1 = o.c1 || c0, r = this.m.R; this.olum[i] = d + o.omur; this.kirli = true;
    A[k] = x; A[k + 1] = y; A[k + 2] = z; A[k + 3] = d; B[k] = vx; B[k + 1] = vy; B[k + 2] = vz; B[k + 3] = o.omur; C[k] = o.b0 ?? .1; C[k + 1] = o.b1 ?? o.b0 ?? .1; C[k + 2] = o.g ?? 0; C[k + 3] = o.sur ?? 0;
    D[k] = c0[0]; D[k + 1] = c0[1]; D[k + 2] = c0[2]; D[k + 3] = o.tip ?? 0; E[k] = c1[0]; E[k + 1] = c1[1]; E[k + 2] = c1[2]; E[k + 3] = o.eki ?? 1; F[k] = o.don ?? r() * 6.28; F[k + 1] = o.donH ?? 0; F[k + 2] = o.uz ?? 0; F[k + 3] = r();
    const e = o.eks; H[k] = e ? e[0] : 0; H[k + 1] = e ? e[1] : 0; H[k + 2] = e ? e[2] : 0; H[k + 3] = o.yer ?? -9999; return true; }
  ilerle(dt) { this.t += dt; this.ag.material.uniforms.uT.value = this.t; let n = 0; for (let i = 0; i < 300; i++) if (this.olum[i] > this.t) n++; this.aktif = n; if (n > this.tepe) this.tepe = n; this.ag.visible = n > 0; }
  yukle() { if (this.kirli) { for (const b of this.a) b.needsUpdate = true; this.kirli = false; } }
  temizle() { this.olum.fill(0); this.a[1].array.fill(0); this.kirli = true; this.aktif = 0; }
}

export class EfektMotoru {
  constructor() { this.kok = new THREE.Group(); this.kok.name = 'yetenek-efektleri'; this.havuz = {}; this.geo = {}; this.etkiler = []; this.kalite = 'yuksek'; this.R = rastgele(7); this.sars = 0; this.sarsV = new THREE.Vector3(); this.t = 0; this.ses = null; this.tanimlar = {}; this.uretilen = 0; this.aktifParca = 0; this.bakan = 'dost'; this.sessiz = false; this.kare = 0; this.kopya = -1; this.arkaU = { value: null }; this.ekU = { value: new THREE.Vector2(1, 1) }; }
  get hazir() { return !!this.par; }
  kur() { if (this.par) return; this.guru = { value: gurultu3B() }; this.arkaU.value = new THREE.FramebufferTexture(1, 1); this.par = new Parcaciklar(this); this.kok.add(this.par.ag); this.kaliteAyarla(this.kalite);
    this.ekranU = { uKor: 0, uYan: 0, uIyi: 0, uSer: 0, uSis: 0, uAyna: 0, uKilit: 0, uHiz: 0, uBog: 0, uRuh: 0, uOmur: 0, uIzl: 0, uSus: 0, uRuz: 0, uAtl: 0, uDon: 0, uKir: 0, uKirY: 1, uKorC: new THREE.Vector3(1, 1, 1), uKorY: new THREE.Vector2() };
    const m = this.malzeme(G.V_EKRAN, G.F_EKRAN, { ...ON, depthTest: false, arka: 2, u: this.ekranU }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.ekran = new THREE.Mesh(g, m); this.ekran.frustumCulled = false; this.ekran.renderOrder = 1000; this.ekran.visible = false; this.ekran.onBeforeRender = (r) => { if (m.uniforms.uSer.value > .001 || m.uniforms.uKir.value > .001 || m.uniforms.uAyna.value > .001) this.arkaKopya(r, true); }; this.kok.add(this.ekran); }
  bagla(sahne, renderer, kamera) { this.kur(); if (this.kok.parent !== sahne) sahne.add(this.kok); this.renderer = renderer || this.renderer; this.kamera = kamera || this.kamera; return this; }
  kaliteAyarla(k) { this.kalite = k; if (!this.par) return; this.par.sinir = KALITE[k].cap; this.par.temizle(); }
  arkaKopya(r, zorla) { if (!zorla && this.kopya === this.kare) return; this.kopya = this.kare; r.getDrawingBufferSize(_sf); const t = this.arkaU.value; if (t.image.width !== _sf.x || t.image.height !== _sf.y) { t.dispose(); this.arkaU.value = new THREE.FramebufferTexture(_sf.x, _sf.y); this.arkaU.value.minFilter = this.arkaU.value.magFilter = THREE.LinearFilter; this.ekU.value.copy(_sf); } r.copyFramebufferToTexture(_sf.set(0, 0), this.arkaU.value); }
  malzeme(v, f, a) { const { arka, duvar, yol, iz, u, ...ayar } = a, U = { uG: this.guru, uT: { value: 0 }, uA: { value: 1 }, uS: { value: 0 }, uB: { value: 0 }, uK: { value: 1 }, uR: { value: 1 }, uE: { value: 0 }, uC1: { value: new THREE.Vector3(.1, .1, .1) }, uC2: { value: new THREE.Vector3(.5, .5, .5) }, uC3: { value: new THREE.Vector3(1, 1, 1) }, uTk: { value: new THREE.Vector3(...TAKIM.dost) } };
    if (arka) { U.uArka = this.arkaU; U.uEk = this.ekU; } if (duvar) Object.assign(U, { uP0: { value: new THREE.Vector3() }, uP1: { value: new THREE.Vector3() }, uP2: { value: new THREE.Vector3() }, uL: { value: 1 } }); if (yol) Object.assign(U, { uL: { value: 1 }, uYol: { value: Array.from({ length: yol > 1 ? yol : 16 }, () => new THREE.Vector3()) } }); if (iz) U.uN = { value: Array.from({ length: 24 }, () => new THREE.Vector3()) };
    for (const k in u || BOS) U[k] = { value: u[k]?.clone ? u[k].clone() : Array.isArray(u[k]) ? u[k].map((q) => q.clone()) : u[k] }; const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: G.ORTAK + v, fragmentShader: G.ORTAK + G.CIZGI + f, ...ayar }); this.uretilen++; return m; }
  geometri(ad) { return this.geo[ad] ??= ({ kure: () => new THREE.IcosahedronGeometry(1, 14), dik: () => new THREE.PlaneGeometry(1, 1), perdelik: () => { const g = new THREE.PlaneGeometry(3, 2.55, 24, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .13 * P.getX(i) ** 2); return g; }, kare: () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; }, silindir: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true); g.translate(0, .5, 0); return g; }, huni: () => { const L = []; for (let i = 0; i <= 14; i++) { const y = i / 14; L.push(new THREE.Vector2(.12 + .88 * Math.pow(y, 1.5), y)); } return new THREE.LatheGeometry(L, 40); }, koni: () => { const g = new THREE.CylinderGeometry(1, .02, 1, 40, 1, true); g.translate(0, .5, 0); g.rotateX(-Math.PI / 2); return g; }, lule: () => { const g = new THREE.PlaneGeometry(2, 1, 4, 24), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + .5; P.setXYZ(i, P.getX(i) * (.16 + .84 * Math.pow(y, .6)), 0, -y); } return g; }, serit2: () => new THREE.PlaneGeometry(1, 1, 56, 8), izserit: () => new THREE.PlaneGeometry(1, 1, 126, 1), halka: () => new THREE.PlaneGeometry(2, 2), kristal: kristalGeo, siluet: siluetGeo,
    serit: () => { const P = [], I = []; for (let i = 0; i < 24; i++) { P.push(i, 0, 0, i, 1, 0); if (i < 23) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; } }[ad] || (() => nesneGeo(ad.slice(2))))(); }
  yeni(tur) { const [ga, v, f, ay, sira] = TUR[tur], m = this.malzeme(v, f, ay); let ag;
    if (tur === 'elkure') { ag = elKuresi(m.uniforms); m.dispose(); } else
    if (ga === 'dil' || ga === 'bag') { const n = 64, b = new THREE.PlaneGeometry(1, 1, 1, ga === 'bag' ? 28 : 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); for (const a of ['a0', 'a1']) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.instanceCount = 0; ag = new THREE.Mesh(g, m); }
    else if (ORNEKLI[tur] || tur.startsWith('n_')) { const n = ORNEKLI[tur] || 8; let g = this.geometri(ga); if (tur === 'kristal') { g = g.clone(); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); } ag = new THREE.InstancedMesh(g, m, n); }
    else ag = new THREE.Mesh(this.geometri(ga), m);
    ag.frustumCulled = false; ag.renderOrder = sira; ag.userData.tur = tur; ag.visible = false; ag.u = {}; for (const k in ag.material.uniforms) ag.u[k] = ag.material.uniforms[k]; if (ay.arka) ag.onBeforeRender = (r) => this.arkaKopya(r); this.kok.add(ag); return ag; }
  al(tur) { this.kur(); const L = this.havuz[tur] ??= [], a = L.pop() || this.yeni(tur), u = a.u; a.visible = true; a.position.set(0, 0, 0); a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); u.uT.value = 0; u.uA.value = 1; u.uB.value = 0; u.uK.value = 1; u.uE.value = 0; u.uR.value = 1; if (u.uYur) u.uYur.value = 0; if (u.uKir) { u.uKir.value.set(0, 0, 0, 0); u.uBuy.value.set(0, 0, 0, 0); } if (a.isInstancedMesh) a.count = 0; this.aktifParca++; return a; }
  birak(a) { a.visible = false; this.aktifParca--; this.havuz[a.userData.tur].push(a); }
  // Oyun yüklenirken çağrılır: bütün türler önceden üretilir ve derlenir; oyun sırasında takılma olmaz.
  isit() { this.kur(); const L = []; for (const t in TUR) for (let i = 0; i < (COK[t] || 1); i++) L.push(this.al(t)); this.ekran.visible = true; this.par.ag.visible = true; if (this.renderer && this.kamera) { let k = this.kok; while (k.parent) k = k.parent; this.renderer.compile(k, this.kamera); } L.forEach((a) => this.birak(a)); }
  oynat(sahne, kimlik, sec = {}) { this.bagla(sahne); const T = this.tanimlar[kimlik]; if (!T) throw new Error('Bilinmeyen efekt: ' + kimlik); const e = new this.Etki(this, kimlik, T, sec); this.etkiler.push(e); e.baslat(); let bas = sec.basla || 0; // asamadan: o aşamadan (geri sn öncesinden) başlat; önceki parçacık, ses ve sarsıntı atlanır
    if (sec.asamadan) { const a = e.asamalar.find((q) => q[0] === sec.asamadan); if (a) bas = a[1] - (sec.geri || 0) - 1e-3; }
    if (bas < 0) e.t = bas; else if (bas > 0) { const s = this.sessiz; this.sessiz = this.atla = true; while (bas - e.t > 1e-6 && !e.bitti) e.ilerle(Math.min(1 / 30, bas - e.t)); this.sessiz = s; this.atla = false; } return e; }
  sarsinti(konum, guc, menzil = 18) { if (this.atla) return; const d = this.kamera ? this.kamera.position.distanceTo(_p.set(konum[0], konum[1], konum[2])) : 0; this.sars = Math.min(1, Math.max(this.sars, guc * Math.max(0, 1 - d / menzil))); }
  // Ekran değerleri her karede etkilerden toplanır (en yüksek kazanır)
  ekranSifirla() { const u = this.ekran.material.uniforms; for (const k of ['uKor', 'uYan', 'uIyi', 'uSer', 'uSis', 'uAyna', 'uKilit', 'uHiz', 'uBog', 'uRuh', 'uOmur', 'uIzl', 'uSus', 'uRuz', 'uAtl', 'uDon', 'uKir']) u[k].value = 0; }
  ekranYaz(k, v) { const u = this.ekran.material.uniforms[k]; if (v > u.value) u.value = v; }
  guncelle(dt) { if (!this.par) return; this.kare++; this.t += dt; this.par.ilerle(dt); this.ekranSifirla(); const u = this.ekran.material.uniforms; u.uT.value = this.t; if (this.renderer) this.ekU.value.copy(this.renderer.getDrawingBufferSize(_sf));
    for (let i = this.etkiler.length - 1; i >= 0; i--) { const e = this.etkiler[i]; e.ilerle(dt); if (e.bitti) this.etkiler.splice(i, 1); }
    this.ekran.visible = u.uKor.value + u.uYan.value + u.uIyi.value + u.uSer.value + u.uSis.value + u.uAyna.value + u.uKilit.value + u.uHiz.value + u.uBog.value + u.uRuh.value + u.uOmur.value + u.uIzl.value + u.uSus.value + u.uRuz.value + u.uAtl.value + u.uDon.value + u.uKir.value > .002;
    this.sars = Math.max(0, this.sars - dt * 1.9); const s = this.sars * this.sars * .16, z = this.t; this.sarsV.set(Math.sin(z * 47) * s, Math.sin(z * 59 + 1) * s, Math.sin(z * 53 + 2) * s); this.par.yukle(); }
  temizle() { for (const e of this.etkiler) e.durdur(); this.etkiler.length = 0; this.par?.temizle(); this.sars = 0; if (this.par) this.ekranSifirla(); }
  sayac() { let h = 0; for (const k in this.havuz) h += this.havuz[k].length; return { parcacik: this.par?.aktif || 0, tepe: this.par?.tepe || 0, parca: this.aktifParca, havuzda: h, uretilen: this.uretilen, etki: this.etkiler.length }; }
  matris(ag, i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) { ag.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(s, sy, sz))); if (ag.count <= i) ag.count = i + 1; ag.instanceMatrix.needsUpdate = true; }
}
export const efekt = new EfektMotoru();
