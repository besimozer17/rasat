// Omurgakıran'ın Tepe Bakışı (Q) kamerası: yerinden göğe çıkar, haritaya tam yukarıdan bakar, aynı noktaya iner. Yalnız görüntü; kural sim/yetenek/omurgakiran.js'te.
// Tepedeyken düşmanlar duvar ve çatı arkasından da görünen oklarla gösterilir (ok, düşmanın baktığı yöne döner).
import * as THREE from 'three';
const AZAMI = 12, yum = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

export class TepeKamera {
  constructor(sahne) {
    const s = new THREE.Shape([[0, 1.5], [0.85, -0.9], [0, -0.35], [-0.85, -0.9]].map(([x, y]) => new THREE.Vector2(x, y))), ok = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), cember = new THREE.RingGeometry(1.75, 2.05, 28).rotateX(-Math.PI / 2); // yaw 0: -z
    const mal = (renk) => new THREE.MeshBasicMaterial({ color: renk, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide });
    this.mal = [mal('#ff4d3d'), mal('#ffd9c9')]; this.k = new THREE.Group(); this.k.visible = false; this.z = 0; sahne.add(this.k);
    this.oklar = Array.from({ length: AZAMI }, () => { const g = new THREE.Group(), a = new THREE.Mesh(ok, this.mal[0]), b = new THREE.Mesh(cember, this.mal[1]); a.renderOrder = 31; b.renderOrder = 30; g.add(a, b); this.k.add(g); return g; });
  }
  basla(g) { this.pitch = g.pitch; }
  // tepe: ben.tepe ya da null · kalan: son sim adımından bu yana geçen sn · gorus(): [{x,y,z,yaw}] · true dönerse kamerayı bu sınıf yerleştirdi
  guncelle({ tepe, hedef, kalan, kam, g, gorus, dt }) {
    if (!tepe) { this.k.visible = false; this.pitch = null; return false; } this.pitch ??= g.pitch; g.pitch = this.pitch; // inince aynı yere bakar; yandan çevirme serbest
    if (tepe.evre === 'yildirim') { // Gök İnişi: kalktığı yerden seçtiği yere yay çizer; ortada aşağı bakar
      const t = tepe.t || {}, k = 1 - Math.max(0, Math.min(1, (tepe.kalan - kalan) / (t.ucus || 0.85))), h = hedef || [tepe.x, tepe.y, tepe.z], y = Math.sin(Math.PI * k), g1 = yum(k); this.k.visible = false;
      kam.position.set(tepe.x + (h[0] - tepe.x) * g1, tepe.y + 1.6 + (h[1] - tepe.y) * g1 + (t.yukseklik || 16) * y, tepe.z + (h[2] - tepe.z) * g1); kam.rotation.set(this.pitch + (-1.05 - this.pitch) * Math.min(1, y * 1.15), g.yaw, 0); return true;
    }
    const t = tepe.t || {}, k = Math.max(0, tepe.kalan - kalan), f = tepe.evre === 'tepede' ? 1 : yum(tepe.evre === 'yukseliyor' ? 1 - k / (t.yukselme || 0.6) : k / (t.inis || 0.6)), goz = tepe.y + 1.6;
    kam.position.set(tepe.x, goz + (tepe.y + (t.yukseklik || 45) - goz) * f, tepe.z); kam.rotation.set(this.pitch + (-Math.PI / 2 - this.pitch) * yum(f * 1.4), g.yaw, 0);
    const l = gorus(); this.k.visible = l.length > 0; this.z += dt; this.mal[1].opacity = 0.35 + 0.35 * Math.sin(this.z * 7);
    this.oklar.forEach((q, i) => { const h = l[i]; q.visible = !!h; if (h) { q.position.set(h.x, h.y + 1, h.z); q.rotation.y = h.yaw; } }); return true;
  }
}
