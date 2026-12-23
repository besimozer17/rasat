// Silah parçası kurucusu: yan profillerden pahlı çıkarma, boru, halka, pim.
// Koordinatlar [f, y]: f ileri (-z), y yukarı; kabza tepesi orijin. Yuvalar: govde (desenli), ikincil, metal, vurgu, isi (namlu ısınması).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export class Parca { // bir hareketli grup: yuva -> geometri listesi
  constructor() { this.y = {}; }
  ekle(yuva, g) { g = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); (this.y[yuva] ||= []).push(g); return this; }
  // yan profil: noktalar [f,y], en: toplam genişlik, pah
  profil(yuva, n, en, pah = 0.003, delik = [], x = 0) {
    const s = new THREE.Shape(n.map(([a, b]) => new THREE.Vector2(a, b))); for (const d of delik) s.holes.push(new THREE.Path(d.map(([a, b]) => new THREE.Vector2(a, b))));
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0005, en - pah * 2), bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1, steps: 1, curveSegments: 6 });
    g.translate(0, 0, -(en - pah * 2) / 2); g.rotateY(Math.PI / 2); g.translate(x, 0, 0); return this.ekle(yuva, g);
  }
  kutu(yuva, f0, f1, y0, y1, en, x = 0, pah = 0.0015) { return this.profil(yuva, [[f0, y0], [f1, y0], [f1, y1], [f0, y1]], en, Math.min(pah, en / 3, (f1 - f0) / 3, (y1 - y0) / 3), [], x); }
  boru(yuva, f0, f1, y, r, r2 = r, x = 0, n = 18, acik = false) { const g = new THREE.CylinderGeometry(r2, r, f1 - f0, n, 1, acik); g.rotateX(-Math.PI / 2); g.translate(x, y, -(f0 + f1) / 2); return this.ekle(yuva, g); }
  yan(yuva, f, y, r, u, x = 0, n = 12) { const g = new THREE.CylinderGeometry(r, r, u, n); g.rotateZ(Math.PI / 2); g.translate(x, y, -f); return this.ekle(yuva, g); } // x ekseni boyunca pim
  halka(yuva, f, y, r, t, eksen = 'z', x = 0, yay = Math.PI * 2, n = 20) { const g = new THREE.TorusGeometry(r, t, 6, n, yay); if (eksen === 'x') g.rotateY(Math.PI / 2); g.translate(x, y, -f); return this.ekle(yuva, g); }
  grup(mal, uv = [1, 0, 0]) { // uv: [sıklık, u kayması, v kayması]: desen silah boyuna göre oturur
    const G = new THREE.Group();
    for (const [k, l] of Object.entries(this.y)) { const g = mergeGeometries(l); const p = g.attributes.position, u = g.attributes.uv; const nn = g.attributes.normal, sol = (i) => nn.getX(i - i % 3) + nn.getX(i - i % 3 + 1) + nn.getX(i - i % 3 + 2) < -1.2; // sol yan aynalanmaz: yazı iki yandan da okunur
      for (let i = 0; i < p.count; i++) u.setXY(i, sol(i) ? 0.86 - (-p.getZ(i) + 0.33) / 0.9 : (-p.getZ(i) + 0.33) / 0.9 + p.getX(i) * 0.35, (p.getY(i) + 0.23) / 0.45 + p.getX(i) * 0.7); if (uv[0] !== 1 || uv[1] || uv[2]) for (let i = 0; i < p.count; i++) u.setXY(i, u.getX(i) * uv[0] + uv[1], u.getY(i) * uv[0] + uv[2]); const m = new THREE.Mesh(g, mal[k]); m.userData.yuva = k; m.frustumCulled = false; G.add(m); } return G;
  }
}
export const disler = (p, yuva, f0, f1, y, en, adim = 0.0125, h = 0.0055) => { p.kutu(yuva, f0, f1, y - 0.005, y, en * 0.72); for (let f = f0; f < f1 - 0.004; f += adim) p.kutu(yuva, f, f + adim * 0.56, y, y + h, en, 0, 0.001); };

