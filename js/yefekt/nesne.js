// Küçük yetenek nesneleri ve insan silueti: kodla kurulan, tek parçaya birleştirilmiş geometriler (dış model yok).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
// parça: geometri, renk, ışıma(0-1), konum, dönüş, ölçek
function pr(g, renk, isi, k = [0, 0, 0], d = [0, 0, 0], o = [1, 1, 1]) {
  let q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(M.compose(P.set(...k), Q.setFromEuler(E.set(...d)), S.set(...o)));
  const n = q.attributes.position.count, c = new Float32Array(n * 3), i = new Float32Array(n), r = hex(renk);
  for (let j = 0; j < n; j++) { c[j * 3] = r[0]; c[j * 3 + 1] = r[1]; c[j * 3 + 2] = r[2]; i[j] = isi; }
  q.deleteAttribute('uv'); q.setAttribute('aC', new THREE.BufferAttribute(c, 3)); q.setAttribute('aI', new THREE.BufferAttribute(i, 1)); return q;
}
const kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z), sil = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), kure = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), tor = (r, k, n = 20) => new THREE.TorusGeometry(r, k, 6, n), kon = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), kap = (r, h) => new THREE.CapsuleGeometry(r, h, 3, 10), sek = (r) => new THREE.OctahedronGeometry(r, 0), PI = Math.PI;
const bicakG = () => { const s = new THREE.Shape(); s.moveTo(0, .30); s.quadraticCurveTo(.10, .10, .055, -.10); s.lineTo(.02, -.17); s.lineTo(-.02, -.17); s.lineTo(-.055, -.10); s.quadraticCurveTo(-.10, .10, 0, .30); return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .012, bevelThickness: .014, bevelSegments: 1, curveSegments: 5 }); };
const aynaG = () => { const s = new THREE.Shape(); [[-.16, -.24], [.10, -.29], [.24, -.02], [.12, .26], [-.05, .34], [-.22, .08]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .02, bevelThickness: .012, bevelSegments: 1 }); };
export const NESNELER = {
  canta: () => [pr(sil(.19, .22, .09, 8), 0x2b3446, 0), pr(sil(.13, .13, .11, 8), 0x3b7bff, 1), pr(tor(.20, .022), 0xe9eef6, 0, [0, .02, 0], [PI / 2, 0, 0]), ...[0, 1, 2, 3].map((i) => pr(kutu(.07, .06, .10), 0xe9eef6, 0, [Math.cos(i * PI / 2) * .2, 0, Math.sin(i * PI / 2) * .2], [0, -i * PI / 2, 0]))],
  robot: () => [pr(kap(.17, .20), 0x4a2a72, 0, [0, .27, 0], [PI / 2, 0, 0], [1.05, 1, .85]), pr(kure(.13), 0xffc72e, 0, [0, .38, -.06], [0, 0, 0], [1, .7, 1]), pr(kure(.055, 10, 8), 0xfff0a0, 1, [0, .33, -.255]), pr(tor(.075, .014), 0x241433, 0, [0, .33, -.25]),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [pr(sil(.12, .12, .07, 12), 0x241433, 0, [a * .21, .12, b * .15], [0, 0, PI / 2]), pr(sil(.05, .05, .08, 8), 0xffc72e, 0, [a * .215, .12, b * .15], [0, 0, PI / 2])]), pr(sil(.008, .012, .22, 5), 0x241433, 0, [.07, .55, .1], [.35, 0, -.2]), pr(kure(.025, 8, 6), 0xc05cff, 1, [.092, .655, .14]), pr(sil(.06, .07, .16, 8), 0xc05cff, 1, [0, .30, .24], [PI / 2, 0, 0])],
  bomba: () => [pr(kure(.12), 0x5a1f1c, 0), pr(tor(.135, .016), 0x2a1416, 0, [0, 0, 0], [PI / 2, 0, 0]), pr(tor(.135, .010), 0xff8a35, 1), pr(sil(.04, .05, .07, 8), 0x2a1416, 0, [0, .13, 0]), pr(sek(.045), 0xff8a35, 1, [0, 0, .11])],
  mini: () => [pr(sil(.034, .034, .085, 8), 0x2b2f33, 0), pr(tor(.036, .010, 12), 0xff7a24, 1, [0, 0, 0], [PI / 2, 0, 0])],
  roket: () => [pr(sil(.075, .085, .46, 12), 0x571c22, 0, [0, 0, 0], [PI / 2, 0, 0]), pr(kon(.085, .20, 12), 0xffb35a, 0, [0, 0, -.33], [-PI / 2, 0, 0]), pr(sil(.088, .088, .05, 12), 0xffd9a0, 1, [0, 0, -.12], [PI / 2, 0, 0]), pr(sil(.05, .085, .08, 10), 0xff7a2a, 1, [0, 0, .26], [PI / 2, 0, 0]), ...[0, 1, 2, 3].map((i) => pr(kutu(.015, .13, .15), 0x2a2023, 0, [Math.sin(i * PI / 2) * .12, Math.cos(i * PI / 2) * .12, .18], [0, 0, -i * PI / 2]))],
  yakici: () => [pr(sil(.07, .07, .20, 10), 0x1f4a36, 0, [0, 0, 0], [PI / 2, 0, 0]), pr(kure(.07, 10, 8), 0xffb63a, 1, [0, 0, -.10]), pr(tor(.075, .015, 14), 0xc8a27a, 0, [0, 0, .03]), pr(tor(.075, .015, 14), 0xc8a27a, 0, [0, 0, .09])],
  cihaz: () => [pr(sil(.20, .26, .10, 8), 0x2e3b2c, 0, [0, .05, 0]), pr(sil(.10, .16, .16, 8), 0x475443, 0, [0, .16, 0]), pr(kure(.075, 10, 8), 0xffd23c, 1, [0, .30, 0]), pr(tor(.21, .014), 0xffd23c, 1, [0, .105, 0], [PI / 2, 0, 0]), ...[0, 1, 2].map((i) => pr(kutu(.05, .05, .20), 0x1f281e, 0, [Math.sin(i * 2.094) * .25, .03, Math.cos(i * 2.094) * .25], [0, i * 2.094, 0]))],
  // enerji diski: parlak halka + üç kıvrık ağız + koyu göbek (düzlemi yerel XY)
  disk: () => [pr(tor(.135, .013, 28), 0x86dcff, 1), pr(tor(.108, .009, 24), 0x24365e, 0), pr(tor(.040, .012, 12), 0xf1f7fd, 0), pr(kure(.022, 8, 6), 0xd8f4ff, 1), ...[0, 1, 2].flatMap((i) => { const q = i * PI * 2 / 3, c = Math.cos(q), s = Math.sin(q); return [pr(bicakG(), 0xf1f7fd, 0, [c * .150, s * .150, -.006], [0, 0, q - 1.2], [.42, .52, .6]), pr(kutu(.085, .010, .016), 0x86dcff, 1, [c * .073, s * .073, 0], [0, 0, q])]; })],
  bicak: () => [pr(bicakG(), 0xf1f7fd, 0, [0, 0, -.01]), pr(kutu(.012, .26, .045), 0x86dcff, 1, [0, .04, 0]), pr(tor(.045, .012, 12), 0x24365e, 0, [0, -.17, 0])],
  ayna: () => [pr(aynaG(), 0xd8d8ea, 0), pr(kutu(.012, .5, .05), 0xffffff, 1, [-.05, 0, .01], [0, 0, .5]), pr(kutu(.010, .34, .05), 0xb79cf0, 1, [.07, .02, .01], [0, 0, -.35])],
  // Çakın'ın şarj topu: kafes içinde yanan çekirdek · Tütsü'nün buhurdanı: delikli kap, köz, üç ayak
  sarj: () => [pr(kure(.085), 0xf2ff7a, 1), ...[0, 1, 2].map((i) => pr(tor(.125, .014, 18), 0x2b2f33, 0, [0, 0, 0], [i === 2 ? PI / 2 : 0, i * PI / 2, 0])), ...[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((q) => pr(sek(.03), 0xe6ff3a, 1, q.map((x) => x * .125)))],
  buhurdan: () => [pr(kure(.115, 14, 10), 0x2f5b48, 0, [0, 0, 0], [0, 0, 0], [1, .78, 1]), pr(tor(.115, .015, 20), 0xd9c48a, 0, [0, .02, 0], [PI / 2, 0, 0]), pr(kon(.085, .10, 10), 0x24483a, 0, [0, .12, 0]), pr(kure(.024, 8, 6), 0xd9c48a, 0, [0, .18, 0]), ...[0, 1, 2, 3, 4, 5].map((i) => pr(kure(.022, 6, 5), 0xff9a3c, 1, [Math.sin(i * PI / 3) * .104, .045, Math.cos(i * PI / 3) * .104])), ...[0, 1, 2].map((i) => pr(kon(.018, .09, 6), 0xd9c48a, 0, [Math.sin(i * 2.094) * .075, -.11, Math.cos(i * 2.094) * .075], [PI, 0, 0]))],
  cekirdek: () => [pr(new THREE.IcosahedronGeometry(.10, 0), 0xffffff, 1), pr(tor(.17, .012, 18), 0xffffff, 1, [0, 0, 0], [PI / 2, 0, 0]), pr(tor(.15, .009, 18), 0xffffff, 1, [0, 0, 0], [0, .6, 0])],
  kristal: () => [pr(sek(.15), 0xffb648, 0, [0, 0, 0], [0, 0, 0], [.7, 1.3, .7]), pr(sek(.08), 0xfff0c0, 1, [0, 0, 0], [0, .7, 0], [.8, 1.5, .8]), pr(sek(.05), 0x35d0c4, 1, [.14, .05, 0], [0, 0, .5], [.7, 1.6, .7]), pr(sek(.05), 0x35d0c4, 1, [-.13, -.06, .03], [0, 0, -.4], [.7, 1.6, .7])],
};
export const nesneGeo = (ad) => mergeGeometries(NESNELER[ad]());

// 1.80 m insan; aU: 1/2 bacaklar, 3/4 kollar (yürüyüş için köşe gölgelendiricide döner). Yüzü -z yönüne bakar.
export function siluetGeo() {
  const L = [], ek = (g, u, k, d = [0, 0, 0], o = [1, 1, 1]) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(M.compose(P.set(...k), Q.setFromEuler(E.set(...d)), S.set(...o))); q.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count).fill(u), 1)); L.push(q); };
  ek(kure(.108, 16, 12), 0, [0, 1.67, 0], [0, 0, 0], [.92, 1.14, 1.02]); ek(kap(.05, .06), 0, [0, 1.54, .01]);
  ek(new THREE.LatheGeometry([[.02, .90], [.145, .93], [.150, 1.0], [.128, 1.10], [.155, 1.25], [.185, 1.38], [.165, 1.46], [.07, 1.51], [.01, 1.52]].map((p) => new THREE.Vector2(...p)), 16), 0, [0, 0, 0], [0, 0, 0], [1.12, 1, .74]);
  for (const s of [-1, 1]) { const b = s < 0 ? 1 : 2, k = s < 0 ? 3 : 4;
    ek(kure(.075, 10, 8), 0, [s * .215, 1.42, 0]); ek(kap(.050, .20), k, [s * .245, 1.27, .0], [.10, 0, s * .10]); ek(kap(.042, .19), k, [s * .245, 1.04, -.075], [.55, 0, -s * .06]); ek(kure(.048, 8, 6), k, [s * .238, .91, -.15], [0, 0, 0], [.8, 1.1, 1.1]);
    ek(kap(.078, .28), b, [s * .10, .72, 0], [.02, 0, s * .04]); ek(kap(.056, .30), b, [s * .115, .30, .01], [-.04, 0, s * .01]); ek(kap(.050, .12), b, [s * .118, .05, -.05], [PI / 2, 0, 0], [1, 1, .85]); }
  return mergeGeometries(L);
}
export function kristalGeo() { // birim yükseklik; düzensiz altıgen gövde, yontulmuş tepe
  const V = [], n = 6, a = [], hal = (r, y, o) => { const L = []; for (let i = 0; i < n; i++) { const t = (i + o) / n * PI * 2; L.push([Math.cos(t) * r * (i % 2 ? 1 : .84), y + (y > .5 ? (i % 3) * .035 - .03 : 0), Math.sin(t) * r * (i % 3 ? 1 : .88)]); } a.push(L); };
  hal(.50, 0, 0); hal(.54, .30, .12); hal(.47, .80, .05); hal(.20, .97, .2);
  const u = (p, q, r) => V.push(...p, ...r, ...q);
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; u(a[k][i], a[k][j], a[k + 1][j]); u(a[k][i], a[k + 1][j], a[k + 1][i]); }
  for (let i = 0; i < n; i++) u(a[3][i], a[3][(i + 1) % n], [.03, 1.02, .02]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); return g;
}
