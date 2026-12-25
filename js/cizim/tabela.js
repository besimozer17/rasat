// Duvar yazıları ve bölge harfleri: tek canvas atlası, tek çizim çağrısı.
import * as THREE from 'three';
const EN = 1024, BOY = 1024;
const ISKELE = { A: '#e8792c', B: '#179a94', yazi: '#fbf3e2', levha: '#2f6d74', kenar: '#e9c98a', font: 'Georgia,serif', isik: ['#ffe9c8', 0.32] };

export class Tabelalar {
  constructor(renk = ISKELE) { this.q = renk; this.c = document.createElement('canvas'); this.c.width = EN; this.c.height = BOY; this.g = this.c.getContext('2d'); this.yer = new Map(); this.x = 0; this.y = 0; this.p = []; this.u = []; this.n = []; this.i = []; }
  hazirla(ad) {
    if (this.yer.has(ad)) return this.yer.get(ad);
    const harfli = /[<>^]/.test(ad) || ad.length === 1 || ad === 'saat', w = harfli ? 256 : 512, h = harfli ? 256 : 128, g = this.g;
    if (this.x + w > EN) { this.x = 0; this.y += 256; } const X = this.x, Y = this.y; this.x += w;
    g.save(); g.translate(X, Y); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ad === 'saat') { g.translate(128, 128); g.fillStyle = '#f6eedd'; g.beginPath(); g.arc(0, 0, 122, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#b98436'; g.stroke(); g.strokeStyle = g.fillStyle = '#5c4a38'; g.font = '700 26px Georgia,serif'; const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 - 1.571; g.fillText(R[i], Math.cos(a) * 92, Math.sin(a) * 92); } for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; g.lineWidth = i % 5 ? 1.5 : 4; g.beginPath(); g.moveTo(Math.cos(a) * 110, Math.sin(a) * 110); g.lineTo(Math.cos(a) * 117, Math.sin(a) * 117); g.stroke(); } g.fillStyle = '#b98436'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = i % 2 ? 22 : 58; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.lineWidth = 6; g.strokeStyle = '#43352a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(38, -56); g.stroke(); }
    else if (harfli) {
      const H = ad.match(/[ABC]/)?.[0] || 'B', yon = ad.replace(/[ABC]/, ''); g.fillStyle = this.q[H]; const d = yon ? 84 : 116, cx = yon === '<' ? 160 : yon === '>' ? 96 : 128, cy = yon === '^' ? 160 : 128;
      g.beginPath(); g.arc(cx, cy, d, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = this.q.yazi; g.beginPath(); g.arc(cx, cy, d - 11, 0, 7); g.stroke(); g.fillStyle = this.q.yazi; g.font = '900 ' + Math.round(d * 1.32) + 'px "Trebuchet MS",sans-serif'; g.fillText(H, cx, cy + d * 0.08);
      if (yon) { g.fillStyle = this.q[H]; g.translate(yon === '<' ? 34 : yon === '>' ? 222 : 128, yon === '^' ? 34 : 128); g.rotate(yon === '<' ? Math.PI : yon === '^' ? -Math.PI / 2 : 0); g.beginPath(); g.moveTo(-26, -46); g.lineTo(26, 0); g.lineTo(-26, 46); g.lineTo(-10, 0); g.fill(); }
    } else { g.fillStyle = this.q.levha; g.beginPath(); g.roundRect(6, 10, 500, 108, 16); g.fill(); g.lineWidth = 5; g.strokeStyle = this.q.kenar; g.beginPath(); g.roundRect(16, 20, 480, 88, 10); g.stroke(); g.fillStyle = this.q.yazi; g.font = '700 50px ' + this.q.font; g.fillText(ad, 256, 67, 440); }
    g.restore();
    // boya aşınması
    g.save(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.16 + (i % 5) * 0.09; g.beginPath(); g.arc(X + ((i * 97) % w), Y + ((i * 61 + (i * i) % 37) % h), 0.7 + (i % 4) * 0.7, 0, 7); g.fill(); } g.restore();
    const k = [X / EN, 1 - (Y + h) / BOY, (X + w) / EN, 1 - Y / BOY]; this.yer.set(ad, k); return k;
  }
  // a-b alt kenar, h yükseklik, n yüz yönü; dışarıdan bakınca yazı düz okunur
  ekle(ad, a, b, h, n) {
    if (h < 0.05) return;
    const k = this.hazirla(ad), sag = [n[2], 0, -n[0]], ters = (b[0] - a[0]) * sag[0] + (b[2] - a[2]) * sag[2] < 0; if (ters) [a, b] = [b, a];
    const t = this.p.length / 3; this.p.push(...a, ...b, b[0], b[1] + h, b[2], a[0], a[1] + h, a[2]); for (let i = 0; i < 4; i++) this.n.push(...n); this.u.push(k[0], k[1], k[2], k[1], k[2], k[3], k[0], k[3]); this.i.push(t, t + 1, t + 2, t, t + 2, t + 3);
  }
  ciz() {
    const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); b.setIndex(this.i);
    const m = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ map: t, emissive: this.q.isik[0], emissiveMap: t, emissiveIntensity: this.q.isik[1], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.frustumCulled = false; return m;
  }
}
