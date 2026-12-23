// Rekabetçi vuruş kutusu: bütün karakterlerde AYNI tek tablo. Süs parçaları (pelerin, kristal, halka) kutuya girmez.
// a, b: bağlama duruşunda model noktaları (metre), kemikle birlikte taşınır.
import * as THREE from 'three';
import { BAGLI, KOL_M } from './iskelet.js';
export const BOY = 1.80, KAPSUL_R = 0.32;
const kl = (y, h) => new THREE.Vector3(0, h, 0).applyMatrix4(KOL_M[y]).toArray(), T = [
  { ad: 'bas', bolge: 'kafa', kemik: 'bas', a: [0, 1.655, -0.005], b: [0, 1.685, -0.005], r: 0.115 },
  { ad: 'gogus', bolge: 'govde', kemik: 'gogus', a: [-0.07, 1.32, 0], b: [0.07, 1.32, 0], r: 0.155 },
  { ad: 'karin', bolge: 'govde', kemik: 'bel', a: [0, 1.0, 0], b: [0, 1.17, 0], r: 0.15 }];
for (const [y, s] of [['L', -1], ['R', 1]]) T.push({ ad: 'ustkol' + y, bolge: 'govde', kemik: 'ustkol' + y, a: kl(y, 0), b: kl(y, -0.28), r: 0.062 }, { ad: 'onkol' + y, bolge: 'govde', kemik: 'onkol' + y, a: kl(y, -0.28), b: kl(y, -0.6), r: 0.052 }, { ad: 'uyluk' + y, bolge: 'bacak', kemik: 'uyluk' + y, a: [s * 0.092, 0.88, 0], b: [s * 0.092, 0.51, 0], r: 0.088 }, { ad: 'baldir' + y, bolge: 'bacak', kemik: 'baldir' + y, a: [s * 0.092, 0.51, 0], b: [s * 0.092, 0.1, 0.01], r: 0.068 });
export const VURUS_KUTUSU = Object.freeze(T.map(Object.freeze));
// Kapsüllerin dünya konumu: [{ad, bolge, a:Vector3, b:Vector3, r}] (diziyi yeniden kullanır)
// tablo + bag: Tebdil'in biçimleri kendi tablosunu ve iskeletini verir (bicim.js); verilmezse ortak insan tablosu
export function dunyaKapsulleri(kemikler, cikis = [], tablo = VURUS_KUTUSU, bag = BAGLI) { tablo.forEach((k, i) => { const o = cikis[i] ||= { ad: k.ad, bolge: k.bolge, r: k.r, a: new THREE.Vector3(), b: new THREE.Vector3() }, p = bag[k.kemik].p, m = kemikler[k.kemik].matrixWorld; o.a.set(k.a[0] - p[0], k.a[1] - p[1], k.a[2] - p[2]).applyMatrix4(m); o.b.set(k.b[0] - p[0], k.b[1] - p[1], k.b[2] - p[2]).applyMatrix4(m); }); return cikis; }
const RENK = { kafa: '#ff5a4d', govde: '#ffc247', bacak: '#5ad1ff' };
export function kutuGorseli(kemikler, tablo = VURUS_KUTUSU, bag = BAGLI) {
  const G = new THREE.Group(), Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), l = tablo.map((k) => { const u = Math.hypot(k.b[0] - k.a[0], k.b[1] - k.a[1], k.b[2] - k.a[2]), m = new THREE.Mesh(new THREE.CapsuleGeometry(k.r, u, 4, 12), new THREE.MeshBasicMaterial({ color: RENK[k.bolge], wireframe: true, transparent: true, opacity: 0.55, depthTest: false })); m.renderOrder = 9; G.add(m); return m; });
  const kap = new THREE.Mesh(new THREE.CapsuleGeometry(KAPSUL_R, BOY - KAPSUL_R * 2, 5, 20).translate(0, BOY / 2, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.1 })); G.add(kap); const c = [];
  return { grup: G, kapsul: kap, guncelle() { dunyaKapsulleri(kemikler, c, tablo, bag).forEach((k, i) => { l[i].position.copy(k.a).add(k.b).multiplyScalar(0.5); d.copy(k.b).sub(k.a).normalize(); l[i].quaternion.setFromUnitVectors(Y, d); }); } };
}
