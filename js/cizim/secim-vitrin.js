// Karakter seçim ekranındaki dönen model. Ana çizici küçük bir bölgeye çizer, sonuç ekranın ortasındaki tuvale kopyalanır (ikinci WebGL bağlamı açılmaz).
import * as THREE from 'three';
import { ajanOlustur } from '../ajan/ajan.js';
const ZEMIN = '#12232b';
export class SecimVitrin {
  constructor(r, ortam) {
    this.r = r; this.s = new THREE.Scene(); this.s.background = new THREE.Color(ZEMIN); this.s.environment = ortam; this.kam = new THREE.PerspectiveCamera(27, 1, 0.1, 20); this.kam.position.set(0, 1.12, 4.6); this.kam.lookAt(0, 0.95, 0);
    const a = new THREE.DirectionalLight('#ffe6c4', 3.2), b = new THREE.DirectionalLight('#7fc8ff', 2.4); a.position.set(1.6, 2.4, 2.6); b.position.set(-2.2, 1.6, -1.8); this.s.add(a, b, new THREE.HemisphereLight('#a3bbdc', '#5f5650', 1.4));
    this.hal = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.012, 6, 60).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#dcae5c', toneMapped: false })); this.s.add(this.hal); this.modeller = new Map(); this.a = null; this.t = 0;
  }
  ac(yuva, kimlik) { this.c = document.createElement('canvas'); this.c.className = 'ks-tuval'; yuva.append(this.c); yuva.classList.add('modelli'); this.g = this.c.getContext('2d'); this.yuva = yuva; this.sec(kimlik); }
  sec(kimlik) { if (this.a) this.a.kok.visible = false; let m = this.modeller.get(kimlik); if (!m) { m = ajanOlustur(kimlik, { takim: 'dost', lod: 1, golge: false }); m.silahKoy(null); this.modeller.set(kimlik, m); this.s.add(m.kok); } m.kok.visible = true; this.a = m; this.t = 0; this.hal.material.color.set(m.bilgi.renk); }
  get acik() { return !!this.c?.isConnected; }
  kare(dt) {
    const w0 = this.yuva.clientWidth, h0 = this.yuva.clientHeight; if (!w0 || !h0) return; const r = this.r, p = r.getPixelRatio(), w = Math.round(w0 * p), h = Math.round(h0 * p); if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); }
    this.t += dt; this.a.kok.rotation.y = Math.PI + Math.sin(this.t * 0.5) * 0.6; this.a.animasyonGuncelle({ vx: 0, vz: 0, yerde: true, comel: 0, nisan: 0, vitrin: true }, dt);
    r.setViewport(0, 0, w0, h0); r.setScissor(0, 0, w0, h0); r.setScissorTest(true); r.info.reset(); r.clear(); r.render(this.s, this.kam); r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width / p, r.domElement.height / p); this.g.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h);
  }
  kapat() { this.c?.remove(); this.c = null; for (const m of this.modeller.values()) { m.kok.removeFromParent(); m.yokEt(); } this.modeller.clear(); this.a = null; }
}
