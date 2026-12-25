// Küçük yetenek nesneleri ve insan silueti: kodla kurulan, tek parçaya birleştirilmiş geometriler (dış model yok).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { esyaGeo, kureGeo, kureMalzemesi, YETENEK } from '../ajan/yetenek.js';
import { KAT } from '../ajan/govde-orgu.js';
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
export const NESNELER = {
  mini: () => [pr(sil(.034, .034, .085, 8), 0x2b2f33, 0), pr(tor(.036, .010, 12), 0xff9a3c, 1, [0, 0, 0], [PI / 2, 0, 0])],
  // fırlatılan roket: omuzdaki roketatarın ucunda görünen başlıkla aynı kırmızı burun ve açık halka, arkada aynı sarı / mor gövde
  roket: () => [pr(new THREE.LatheGeometry([[.001, .29], [.055, .22], [.084, .10], [.080, 0]].map((q) => new THREE.Vector2(...q)).reverse(), 14), 0xe2411c, 0, [0, 0, -.12], [-PI / 2, 0, 0]), pr(sil(.085, .085, .024, 14), 0xc9d2dd, 0, [0, 0, -.16], [PI / 2, 0, 0]), pr(sil(.072, .072, .30, 12), 0xf2b01c, 0, [0, 0, .03], [PI / 2, 0, 0]), pr(sil(.077, .077, .035, 12), 0x4a2470, 0, [0, 0, -.04], [PI / 2, 0, 0]), pr(sil(.077, .077, .025, 12), 0x59f0d8, 1, [0, 0, .08], [PI / 2, 0, 0]), pr(sil(.05, .078, .07, 12), 0x17191f, 0, [0, 0, .21], [PI / 2, 0, 0]), ...[0, 1, 2].map((i) => pr(kutu(.014, .10, .12), 0x4a2470, 0, [Math.sin(i * 2.094) * .105, Math.cos(i * 2.094) * .105, .13], [0, 0, -i * 2.094]))],
  yakici: () => [pr(sil(.07, .07, .20, 10), 0x1f4a36, 0, [0, 0, 0], [PI / 2, 0, 0]), pr(kure(.07, 10, 8), 0xffb63a, 1, [0, 0, -.10]), pr(tor(.075, .015, 14), 0xc08a35, 0, [0, 0, .03]), pr(tor(.075, .015, 14), 0xc08a35, 0, [0, 0, .09])],
  // Tunç Q: kabuğu kararmış kömür, çatlaklarından içindeki kor görünür
  kor: () => { const l = [pr(new THREE.IcosahedronGeometry(.046, 1), 0xb5350a, 1)]; for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, a = i * 2.4, q = Math.sqrt(1 - y * y); l.push(pr(sek(.023 + .006 * (i % 3)), i % 2 ? 0x1c1512 : 0x2c211c, 0, [Math.cos(a) * q * .038, y * .038, Math.sin(a) * q * .038], [a, i, a * .5], [1, .8, 1.1])); } return l; },
  // Siper X: dostun çevresinde yükselen kafes çubuğu (boyu 1, tabanı 0; efekt uzatır)
  cubuk: () => [pr(kutu(.032, 1.75, .032), 0x3a3633, 0, [0, .875, 0], [0, PI / 4, 0]), pr(kon(.034, .13, 4), 0x5a534b, 0, [0, 1.81, 0]), pr(kutu(.05, .035, .05), 0x5a534b, 0, [0, 1.2, 0]), pr(kutu(.05, .035, .05), 0x5a534b, 0, [0, .5, 0])],
  cihaz: () => [pr(sil(.20, .26, .10, 8), 0x2e3b2c, 0, [0, .05, 0]), pr(sil(.10, .16, .16, 8), 0x475443, 0, [0, .16, 0]), pr(kure(.075, 10, 8), 0xffd23c, 1, [0, .30, 0]), pr(tor(.21, .014), 0xffd23c, 1, [0, .105, 0], [PI / 2, 0, 0]), ...[0, 1, 2].map((i) => pr(kutu(.05, .05, .20), 0x1f281e, 0, [Math.sin(i * 2.094) * .25, .03, Math.cos(i * 2.094) * .25], [0, i * 2.094, 0]))],
};
// Elde tutulan eşyanın kendisi (ajan/yetenek.js esyaGeo): atılınca aynı biçim ve renkte uçar. [eşya, büyütme, y kayması (m, büyütmeden önce)]
const ELDEKI = { mercekDik: ['mercekDik', 1], /* Fener */ kapiDik: ['kapiDik', 1], kapiYara: ['kapiYara', 1], kanat: ['kanat', 1], tahta: ['tahta', 1], demirKusak: ['demirKusak', 1], /* Siper */ canta: ['cantaGovde', 3.2], cantaAski: ['cantaAski', 3.2], robot: ['robot', 3.6, .04], bomba: ['bomba', 2.4], bicak: ['bicak', 1.9], ayna: ['ayna', 2.8], sarj: ['sarj', 2.6], buhurdan: ['buhurdan', 2.5, .075], suzgec: ['suzgec', 2.6], capa: ['capa', 3], girdap: ['girdap', 2.6], verici: ['verici', 3.2, .056], jeod: ['jeod', 2.2], hilal: ['hilal', 2.6], makara: ['makara', 2.4], agit: ['agit', 2.8, .02] };
export const NESNE_AD = [...Object.keys(NESNELER), ...Object.keys(ELDEKI)];
const _c = new THREE.Color(), AYRINTILI = new Set(['mercekDik', 'cantaGovde', 'cantaAski', 'bicak', 'kapiDik', 'kapiYara', 'kanat', 'tahta', 'demirKusak']); // yüzeyi malzemesiyle (kumaş, deri, metal) çizilenler; ötekilerde aM yoktur, eski düz görünüş sürer
function eldekiGeo([ad, b, y = 0]) { // karakter örgüsünün köşe bilgisi -> aC (ekran rengi), aI (ışıma)
  const k = esyaGeo(ad, AYRINTILI.has(ad) ? 0 : 1), a = k.attributes, n = a.position.count, c = new Float32Array(n * 3), i = new Float32Array(n), m = new Float32Array(n * 2), g = new THREE.BufferGeometry();
  for (let j = 0; j < n; j++) { _c.setRGB(a.color.getX(j), a.color.getY(j), a.color.getZ(j)).convertLinearToSRGB().toArray(c, j * 3); i[j] = a.katman.getX(j) === KAT.catlak ? 0 : Math.min(1, a.ozel.getX(j)); m[j * 2] = a.ozel.getY(j) > 0.5 ? 2 : a.ozel.getZ(j); m[j * 2 + 1] = Math.max(0.05, a.ozel.getW(j)); } if (AYRINTILI.has(ad)) g.setAttribute('aM', new THREE.BufferAttribute(m, 2)); // aM: metallik (2 = takım rengi), pürüz
  g.setAttribute('position', a.position.clone()); g.setAttribute('normal', a.normal); g.setAttribute('aC', new THREE.BufferAttribute(c, 3)); g.setAttribute('aI', new THREE.BufferAttribute(i, 1)); g.setIndex(k.index); g.translate(0, y, 0); g.scale(b, b, b); return g;
}
export const nesneGeo = (ad) => ELDEKI[ad] ? eldekiGeo(ELDEKI[ad]) : mergeGeometries(NESNELER[ad]());
// Eldeki enerji küresi (rüzgâr, köz...) uçarken de aynı malzemeyle döner; motorun ortak değişkenleri eklenir
export function elKuresi(ortak) { const t = { value: 0 }, m = kureMalzemesi('#ffffff', t); Object.assign(m.uniforms, ortak, { uT: t }); return new THREE.Mesh(kureGeo(), m); }
export function elKureBoya(a, kar, yuva) { const y = YETENEK[kar][yuva], u = a.u; u.r.value.set(y.renk); u.i.value.set(y.renkI || y.renk); u.tur.value = y.tur || 0; }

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
