// Ortak iskelet: 21 beden eklemi + 4 süs eklemi (ek: sallanan parça; hale1, hale2, hale3: havada süzülen parçalar).
// Bütün kemiklerin bağlama dönüşü birimdir; duruş A biçimi (kollar gövdeden 30 derece açık).
import * as THREE from 'three';

export const KALCA_X = 0.092, KOL_ACI = Math.PI / 6, UST_KOL = 0.28, ON_KOL = 0.26, OMUZ = [0.172, 1.425, 0.004];
export const KOL_M = Object.fromEntries([['R', 1], ['L', -1]].map(([k, s]) => [k, new THREE.Matrix4().makeScale(s, 1, 1).multiply(new THREE.Matrix4().makeRotationZ(KOL_ACI).setPosition(...OMUZ))]));
export const YANLI = new Set(['kopru', 'ustkol', 'onkol', 'el', 'parmak', 'uyluk', 'baldir', 'ayak']);
const kn = (yan, y, x = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(KOL_M[yan]).toArray();
const T = [['kok', null, [0, 0.96, 0]], ['bel', 'kok', [0, 1.06, 0]], ['gogus', 'bel', [0, 1.21, 0.005]], ['boyun', 'gogus', [0, 1.485, 0.015]], ['bas', 'boyun', [0, 1.575, 0.01]]];
for (const [y, s] of [['L', -1], ['R', 1]]) T.push(['kopru' + y, 'gogus', [s * 0.035, 1.43, 0]], ['ustkol' + y, 'kopru' + y, kn(y, 0)], ['onkol' + y, 'ustkol' + y, kn(y, -UST_KOL)], ['el' + y, 'onkol' + y, kn(y, -UST_KOL - ON_KOL)], ['parmak' + y, 'el' + y, kn(y, -0.628, -0.002)], ['uyluk' + y, 'kok', [s * KALCA_X, 0.93, 0]], ['baldir' + y, 'uyluk' + y, [s * KALCA_X, 0.51, 0]], ['ayak' + y, 'baldir' + y, [s * KALCA_X, 0.09, 0.012]]);
T.push(['ek', 'gogus', [0, 1.3, 0.15]], ['hale1', 'gogus', [0, 1.4, 0.2]], ['hale2', 'kok', [0, 1, 0]], ['hale3', 'gogus', [0, 1.4, 0]]);
export const KEMIKLER = T.map((t) => t[0]);
export const KN = Object.fromEntries(KEMIKLER.map((k, i) => [k, i]));
export const BAGLI = Object.fromEntries(T.map(([k, u, p]) => [k, { ust: u, p }]));

// susler: { ek: {ust, p}, hale1: {...} } karaktere göre süs eklemlerinin yeri
export function iskeletKur(susler = {}) {
  const b = Object.fromEntries(KEMIKLER.map((k) => { const x = new THREE.Bone(); x.name = k; return [k, x]; })), bag = {};
  for (const k of KEMIKLER) bag[k] = susler[k] ? { ust: susler[k].ust || BAGLI[k].ust, p: susler[k].p || BAGLI[k].p } : BAGLI[k];
  for (const k of KEMIKLER) { const { ust, p } = bag[k]; if (ust) { const u = bag[ust].p; b[k].position.set(p[0] - u[0], p[1] - u[1], p[2] - u[2]); b[ust].add(b[k]); } else b[k].position.set(...p); }
  b.kok.updateMatrixWorld(true); return { b, bag, iskelet: new THREE.Skeleton(KEMIKLER.map((k) => b[k])) };
}
