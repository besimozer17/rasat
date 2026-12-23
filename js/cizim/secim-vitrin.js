// Karakter seçim ekranındaki dönen model. Ana çizici küçük bir bölgeye çizer, sonuç ekranın ortasındaki tuvale kopyalanır (ikinci WebGL bağlamı açılmaz).
import * as THREE from 'three';
import { ajanOlustur } from '../ajan/ajan.js';
const ZEMIN = '#12232b';
export class SecimVitrin {
  constructor(r, ortam) {
    this.r = r; this.s = new THREE.Scene(); this.s.background = new THREE.Color(ZEMIN); this.s.environment = ortam; this.kam = new THREE.PerspectiveCamera(27, 1, 0.1, 20); this.kam.position.set(0, 1.12, 4.6); this.kam.lookAt(0, 0.95, 0);
    const a = new THREE.DirectionalLight('#ffe6c4', 3.2), b = new THREE.DirectionalLight('#7fc8ff', 2.4); a.position.set(1.6, 2.4, 2.6); b.position.set(-2.2, 1.6, -1.8); this.s.add(a, b, new THREE.HemisphereLight('#a3bbdc', '#5f5650', 1.4));
    this.hal = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 6, 60).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dcae5c', toneMapped: false })); this.s.add(this.hal); this.modeller = new Map(); this.a = null; this.t = 0; this.portreler = new Map(); this.sira = Promise.resolve();
  }
  ac(yuva, kimlik) { this.c = document.createElement('canvas'); this.c.className = 'ks-tuval'; yuva.append(this.c); yuva.classList.add('modelli'); this.g = this.c.getContext('2d'); this.yuva = yuva; this.sec(kimlik); }
  sec(kimlik) { if (this.a) this.a.kok.visible = false; let m = this.modeller.get(kimlik); if (!m) { m = ajanOlustur(kimlik, { takim: 'dost', lod: 1, golge: false }); m.silahKoy(null); this.modeller.set(kimlik, m); this.s.add(m.kok); this.tut ||= m; } m.kok.visible = true; this.a = m; this.t = 0; this.hal.material.color.set(m.bilgi.renk); }
  // Baş ve omuz görüntüsü: her karakter bir kez çizilir, adres (data URL) saklanır. Çizilemezse null.
  portre(kimlik) {
    if (!this.portreler.has(kimlik)) this.portreler.set(kimlik, this.sira = this.sira.then(() => new Promise((f) => setTimeout(f, 30))).then(() => this.portreCiz(kimlik)).catch((e) => { console.warn('Portre çizilemedi:', kimlik, e); return null; })); return this.portreler.get(kimlik);
  }
  portreCiz(kimlik) {
    const r = this.r, p = r.getPixelRatio(), n = Math.min(256, r.domElement.width, r.domElement.height), m = ajanOlustur(kimlik, { takim: 'dost', lod: 1, golge: false }), kam = new THREE.PerspectiveCamera(24, 1, 0.1, 20), a = this.a, fon = this.s.background; m.silahKoy(null);
    this.tut ||= m; // ilk model saklanır: gölgelendirici programı onunla yaşar, her portrede ve her açılışta yeniden derlenmez
    try {
      this.s.add(m.kok); m.kok.visible = true; if (a) a.kok.visible = false; this.hal.visible = false; this.s.background = new THREE.Color(m.bilgi.renk).lerp(new THREE.Color(ZEMIN), 0.66); m.kok.rotation.y = Math.PI - 0.32; for (let i = 0; i < 10; i++) m.animasyonGuncelle({ vx: 0, vz: 0, yerde: true, comel: 0, nisan: 0, vitrin: true }, 0.05);
      m.kok.updateMatrixWorld(true); const b = new THREE.Vector3().setFromMatrixPosition(m.kemik.bas.matrixWorld); kam.position.set(b.x, b.y + 0.06, b.z + 1.75); kam.lookAt(b.x, b.y, b.z);
      const c = document.createElement('canvas'); c.width = c.height = n; r.setViewport(0, 0, n / p, n / p); r.setScissor(0, 0, n / p, n / p); r.setScissorTest(true); r.clear(); r.render(this.s, kam); c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - n, n, n, 0, 0, n, n); return c.toDataURL('image/jpeg', 0.85);
    } finally { r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width / p, r.domElement.height / p); this.s.background = fon; this.hal.visible = true; if (a) a.kok.visible = true; m.kok.removeFromParent(); if (m !== this.tut) m.yokEt(); }
  }
  get acik() { return !!this.c?.isConnected; }
  kare(dt) {
    const w0 = this.yuva.clientWidth, h0 = this.yuva.clientHeight; if (!w0 || !h0) return; const r = this.r, p = r.getPixelRatio(), w = Math.round(w0 * p), h = Math.round(h0 * p); if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); }
    this.t += dt; this.a.kok.rotation.y = Math.PI + Math.sin(this.t * 0.5) * 0.6; this.a.animasyonGuncelle({ vx: 0, vz: 0, yerde: true, comel: 0, nisan: 0, vitrin: true }, dt);
    r.setViewport(0, 0, w0, h0); r.setScissor(0, 0, w0, h0); r.setScissorTest(true); r.info.reset(); r.clear(); r.render(this.s, this.kam); r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width / p, r.domElement.height / p); this.g.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h);
  }
  kapat() { this.yuva?.classList.remove('modelli'); this.c?.remove(); this.c = null; for (const m of this.modeller.values()) { m.kok.removeFromParent(); if (m !== this.tut) m.yokEt(); } this.modeller.clear(); this.a = null; }
}
