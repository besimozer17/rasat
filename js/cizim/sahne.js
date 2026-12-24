// Çizim kurulumu: dünya sahnesi, silah sahnesi, ışık, dinamik çözünürlük.
import * as THREE from 'three';
import { gokyuzu, deniz, GUNES, SIS } from './gokyuzu.js';
import { TEMA } from './tema.js';
import { ISLAK } from './dokular.js';
import { efekt as yefekt } from '../yefekt/cekirdek.js';
import { parlama } from '../yefekt/parlama.js';

export const AZAMI_EN = 2560, AZAMI_BOY = 1440;
export class Sahne {
  constructor(tuval) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance', stencil: false });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.autoClear = false; r.info.autoReset = false;
    this.dunya = new THREE.Scene(); this.dunya.fog = new THREE.Fog(SIS, 12, 150);
    this.kam = new THREE.PerspectiveCamera(74, 16 / 9, 0.08, 700); this.kam.rotation.order = 'YXZ';
    const g = this.gunes = new THREE.DirectionalLight('#f3e6d2', 3.7); g.position.copy(GUNES).multiplyScalar(90).add(new THREE.Vector3(1, 0, 0)); g.target.position.set(1, 0, 0);
    g.castShadow = true; g.shadow.mapSize.set(2048, 2048); Object.assign(g.shadow.camera, { left: -71, right: 71, top: 61, bottom: -61, near: 5, far: 220 }); g.shadow.bias = -0.0004; g.shadow.normalBias = 0.06; g.shadow.radius = 2.6;
    this.dunya.add(g, g.target, this.yari = new THREE.HemisphereLight('#a3bbdc', '#7f7976', 2.05));
    this.deniz = deniz(); this.dunya.add(this.deniz);
    // birinci şahıs silahı: ayrı sahne, kendi görüş açısı, derinlik temizlenerek çizilir
    this.on = new THREE.Scene(); this.onKam = new THREE.PerspectiveCamera(55, 16 / 9, 0.01, 5);
    this.onIsik = new THREE.DirectionalLight('#f0e8dc', 2.3); this.on.add(this.onIsik, this.onIsik.target, this.onYari = new THREE.HemisphereLight('#b9cdec', '#7d7772', 1.0)); this.temaUygula(TEMA.iskele);
    this.olcek = 1; this.sureler = []; this.onAcik = true; this.boyutla(); addEventListener('resize', () => this.boyutla());
  }
  // Harita görünüşü: gök, güneş, sis, ortam ışığı. GUNES ve SIS yerinde değişir (onları okuyan herkes yenisini görür).
  temaUygula(t) {
    if (this.tema === t) return; this.tema = t; GUNES.fromArray(t.gunes).normalize(); SIS.set(t.sis); const f = this.dunya.fog; f.color.copy(SIS); [f.near, f.far] = t.sisAra;
    this.gunes.color.set(t.isik[0]); this.gunes.intensity = t.isik[1]; this.gunes.position.copy(GUNES).multiplyScalar(90).add(this.gunes.target.position);
    for (const [l, q] of [[this.yari, t.yari], [this.onYari, t.onYari]]) { l.color.set(q[0]); l.groundColor.set(q[1]); l.intensity = q[2]; } this.onIsik.color.set(t.onIsik[0]); this.onIsik.intensity = t.onIsik[1];
    if (this.gok) this.dunya.remove(this.gok.kure); this.gok = (this.gokler ||= {})[t.gok] ||= gokyuzu(this.r, t.gok); // önceki göğün ortam haritası vitrinlerde kullanılıyor: silinmez, saklanır
    this.kure = this.gok.kure; this.dunya.add(this.kure); this.ortam = this.on.environment = this.gok.ortam; this.deniz.visible = t.deniz; const du = this.deniz.material.uniforms; du.ac.value = t.gok === 'acik' ? 1 : 0; du.s.value.copy(SIS).convertLinearToSRGB(); ISLAK.value = t.islak ?? 0; const eskiPoz = this.pozTaban || 1.15; this.pozTaban = t.poz ?? 1.15; this.r.toneMappingExposure *= this.pozTaban / eskiPoz; this.golgeYenile();
  }
  golgeYenile() { this.r.shadowMap.needsUpdate = true; }
  boyutla() {
    const w = innerWidth || 1280, h = innerHeight || 720, dpr = Math.min(devicePixelRatio || 1, AZAMI_EN / w, AZAMI_BOY / h) * this.olcek;
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, true); this.kam.aspect = this.onKam.aspect = w / h; this.kam.updateProjectionMatrix(); this.onKam.updateProjectionMatrix();
  }
  // Netlik öncelikli: FPS 3 sn boyunca 45 altındaysa %5 düş (en az %80); 6 sn rahatsa geri çık
  olcekle(dt) {
    if (document.hidden || dt > 0.25) { this.kotu = this.iyi = 0; return; }
    this.ort = (this.ort || 1 / 60) * 0.95 + dt * 0.05; const f = 1 / this.ort;
    this.kotu = f < 55 ? (this.kotu || 0) + dt : 0; this.iyi = f > 58.5 ? (this.iyi || 0) + dt : 0;
    if (this.kotu > 3 && f < 45 && this.olcek > 0.8) { this.olcek = Math.max(0.8, this.olcek - 0.05); this.kotu = 0; this.dustu = (this.dustu || 0) + 1; this.boyutla(); }
    else if (this.iyi > 6 && this.olcek < 1) { this.olcek = Math.min(1, this.olcek + 0.05); this.iyi = 0; this.boyutla(); }
  }
  // Harita hücreleri dünya kökünde durduğu için three uzaklığa göre sıralayamaz: yakından uzağa elle sırala (üst üste boyama azalır)
  sirala() { const p = this.kam.position; for (const m of this.hucreler || []) { const b = m.geometry.boundingSphere, d = Math.max(0, b.center.distanceTo(p) - b.radius * 0.7); m.renderOrder = Math.min(4, d / 30); } }
  ciz(zaman) {
    const r = this.r; this.deniz.material.uniforms.z.value = this.kure.material.uniforms.z.value = zaman; this.sirala(); r.info.reset(); r.clear(); r.render(this.dunya, this.kam); parlama.ciz(r, yefekt, Math.min(0.05, Math.max(0, zaman - (this.pz ?? zaman)))); this.pz = zaman;
    if (this.onAcik) { this.onIsik.position.copy(GUNES).applyQuaternion(this._q ||= new THREE.Quaternion()).applyQuaternion(this.kam.quaternion.clone().invert()); r.clearDepth(); r.render(this.on, this.onKam); }
  }
}
