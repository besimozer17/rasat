// Oyuncunun başının üstündeki durum simgesi (yazısız): sersem, kör, havada, yavaş, sağır, işaretli, kısa görüş, dokunulmaz.
// Duvar arkasından görünmez (derinlik sınaması açık), görünmez oyuncuyu ele vermez.
import * as THREE from 'three';
import { ETKI_CIZ } from '../arayuz/yetenek-hud.js';
import { SIRA, simgeSec } from './durum-sec.js';

const RENK = { sersem: '#ffd84a', kor: '#ffffff', yavas: '#6fd0ff', askida: '#b9a2ff', dokunulmaz: '#e8edf2', isaretli: '#ff8a5a', dolandi: '#f2c14e', dugumlu: '#f2c14e', agir: '#d8cbb8', bugu: '#dfe7e6', boyaBagi: '#f0b44a', kirik: '#f0b44a' }, KALKAN = '<path d="M10 1l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V4z"/><path d="M6 10l3 3 5-6"/>', doku = {};
function dokusu(ad) {
  if (doku[ad]) return doku[ad]; const c = document.createElement('canvas'); c.width = c.height = 96; const t = doku[ad] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const cizim = ad === 'dokunulmaz' ? KALKAN : ETKI_CIZ[ad === 'agir' ? 'yavas' : ad][1], r = RENK[ad] || '#ffd9a0', i = new Image();
  i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, 96, 96); t.needsUpdate = true; };
  i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-4 -4 28 28"><circle cx="10" cy="10" r="13" fill="#0c161ccc" stroke="' + r + '" stroke-width="1.4"/><g fill="none" stroke="' + r + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + cizim + '</g></svg>'); return t;
}
// Isınma: bütün simgelerin dokusu önceden çizilir
export const simgeDokulari = () => [...SIRA, 'agir'].filter((a) => a === 'dokunulmaz' || a === 'agir' || ETKI_CIZ[a]).map(dokusu);
const HALKA = new THREE.RingGeometry(0.3, 0.46, 28).rotateX(-Math.PI / 2);
export class DurumSimge {
  constructor(kok) { this.kok = kok; this.s = null; this.a = null; /* yavaşlatılanın ayağında soğuk halka */ this.ad = null; this.ek = 0; this.t = 0; }
  dokunulmaz(sn = 0.7) { this.ek = sn; }
  guncelle(dt, k, o, gor) {
    { const y = gor && simgeSec(o) && o.etkiler.some((e) => e.tur === 'yavas' && e.anahtar !== 'basinc'); if (y && !this.a) { this.a = new THREE.Mesh(HALKA, new THREE.MeshBasicMaterial({ color: '#6fd0ff', transparent: true, depthWrite: false, toneMapped: false })); this.a.renderOrder = 16; this.kok.add(this.a); } if (this.a) { this.a.visible = !!y; if (y) { this.at = ((this.at || 0) + dt * 1.6) % 1; this.a.position.set(k.x, k.y + 0.05, k.z); this.a.scale.setScalar(0.7 + 0.7 * this.at); this.a.material.opacity = 0.85 * (1 - this.at * 0.8); } } }
    this.ek = Math.max(0, this.ek - dt); const s0 = gor ? simgeSec(o, this.ek) : null, ad = s0 === 'yavas' && !o.etkiler.some((e) => e.tur === 'yavas' && e.anahtar !== 'basinc') ? 'agir' : s0; /* buhar akımı: aynı simge, buz mavisi değil */ if (!ad) { this.ad = null; if (this.s) this.s.visible = false; return; }
    if (!this.s) { this.s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, sizeAttenuation: false, fog: false, toneMapped: false })); this.s.renderOrder = 39; this.kok.add(this.s); }
    if (ad !== this.ad) { this.ad = ad; this.t = 0; this.s.material.map = dokusu(ad); this.s.material.needsUpdate = true; } this.t += dt; const b = 0.034 * (1 + 0.5 * Math.exp(-this.t * 9)); // belirirken bir an büyür
    this.s.visible = true; this.s.scale.set(b, b, 1); this.s.position.set(k.x, k.y + 2.32 - 0.55 * (k.comel || 0), k.z);
  }
  yokEt() { this.a?.material.dispose(); this.a?.removeFromParent(); this.s?.material.dispose(); this.s?.removeFromParent(); }
}
