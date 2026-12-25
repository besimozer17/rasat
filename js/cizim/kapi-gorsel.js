// DÜĞMELİ KAPININ GÖRÜNTÜSÜ: dilimli kepenk, yan raylar, üst sarma kasası (durum şeridi), düğme kutusu (küçük ekranında kapının o anki hâli), kırık kalıntı, toz ve kıvılcım.
// Kural ve durum sim/kapi.js'te (w.kapilar); burası yalnız okur. Işık kaynağı eklenmez, parlayan yerler ışıktan bağımsız malzemedir.
import * as THREE from 'three';
import { KAPI, kapiAlt, kapiEvre, kapiKasasi } from '../sim/kapi.js';

export const KAPI_RENK = { acik: '#46e08a', kapali: '#ff5a3c', hareket: '#ffc23d', kirik: '#5b666c' };
export const kapiHal = (k) => (k.kirik ? 'kirik' : k.t !== k.hedef ? 'hareket' : k.hedef ? 'kapali' : 'acik');
const DILIM = 0.27, KALIN = 0.055, rast = (a, b) => a + Math.random() * (b - a);
const std = (color, metalness, roughness, ek) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...ek }), duz = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const kati = (n) => { const x = Math.sin(n * 91.7) * 4375.5; return x - Math.floor(x); }; // değişmez rastgelelik: dilimin rengi ve ezilmesi
let ortakM = null;
function malzemeler() { // bütün kapılar aynı malzemeyi paylaşır; sayfa boyu yaşar
  if (ortakM) return ortakM; const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#e8b23a'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#1b2024'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 32, 32); g.lineTo(i * 32 + 16, 32); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.fill(); }
  g.globalAlpha = 0.35; for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? '#3a3226' : '#8d7c55'; g.fillRect(kati(i) * 128, kati(i + 200) * 32, 1 + kati(i + 400) * 5, 1.4); } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (ortakM = { sac: std('#ffffff', 0.35, 0.55), ray: std('#75868f', 0.2, 0.6), kasa: std('#93a3aa', 0.15, 0.65), pirinc: std('#c98f3c', 0.55, 0.38, { emissive: '#2a1806' }), koyu: std('#33434c', 0.15, 0.65), serit: std('#ffffff', 0.15, 0.7, { map: t }) });
}
// Dilim kesiti: iki yüzü bombeli, aralarında gölge oluğu kalan sac; x boyunca 1 birim (ölçeklenir)
function dilimGeo() { const y = DILIM / 2, k = KALIN, s = new THREE.Shape(); s.moveTo(-k * 0.45, -y); s.lineTo(k * 0.45, -y); s.lineTo(k, -y * 0.62); s.lineTo(k, y * 0.62); s.lineTo(k * 0.45, y); s.lineTo(-k * 0.45, y); s.lineTo(-k, y * 0.62); s.lineTo(-k, -y * 0.62); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g; }
const nesne = new THREE.Object3D(), renk = new THREE.Color();

class Kapi {
  constructor(k, M) {
    const v = this.v = k.v, x = k.eksen === 'x', en = this.en = x ? v.x1 - v.x0 : v.z1 - v.z0, h = v.h, der = x ? v.z1 - v.z0 : v.x1 - v.x0; this.M = M; this.eksen = x; this.gt = k.t; this.evre = 4; this.hal = ''; this.atil = [];
    // yerel eksen: X açıklık boyunca, Y yukarı (0 = eşik), Z geçiş yönü
    const g = this.g = new THREE.Group(); g.position.set((v.x0 + v.x1) / 2, v.y, (v.z0 + v.z1) / 2); if (!x) g.rotation.y = Math.PI / 2; const kut = (a, b, c, m, px, py, pz, ust = g) => { const o = new THREE.Mesh(this.sakla(new THREE.BoxGeometry(a, b, c)), m); o.position.set(px, py, pz); o.receiveShadow = true; ust.add(o); return o; };
    this.n = Math.ceil(h / DILIM); this.adim = h / this.n; const d = this.dilim = new THREE.InstancedMesh(this.sakla(dilimGeo()), M.sac, this.n); d.castShadow = d.receiveShadow = true; d.frustumCulled = false; g.add(d);
    const alt = this.alt = new THREE.Group(); g.add(alt); const bar = kut(en - 0.06, 0.2, Math.max(0.13, KALIN * 2 + 0.04), M.serit, 0, 0.1, 0, alt); { const u = bar.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * en / 0.8); } bar.castShadow = true; kut(en - 0.1, 0.045, 0.1, M.koyu, 0, 0.012, 0, alt);
    // raylar: iki yanda, levhanın girdiği oluk (iki dudak). Taban eşiği
    const r = Math.max(0.24, der * 0.8); for (const s of [-1, 1]) { kut(0.05, h, r, M.ray, s * (en / 2 - 0.02), h / 2, 0); for (const z of [-1, 1]) { kut(0.13, h, 0.055, M.ray, s * (en / 2 - 0.06), h / 2, z * (KALIN + 0.05)); for (let i = 0; i < 4; i++) kut(0.05, 0.05, 0.02, M.pirinc, s * (en / 2 - 0.065), 0.35 + i * (h - 0.6) / 3, z * (KALIN + 0.082)); } }
    kut(en, 0.02, r + 0.1, M.koyu, 0, 0.011, 0);
    // sarma kasası + iki yüzünde durum şeridi
    const q = kapiKasasi(v), kh = q.y1 - q.y0, kd = x ? q.z1 - q.z0 : q.x1 - q.x0; kut(en, kh, kd, M.kasa, 0, h + kh / 2, 0).castShadow = true; this.durum = duz('#fff'); const oh = Math.min(kh, 0.7), oy = h + oh / 2;
    for (const s of [-1, 1]) { const z = s * kd / 2; kut(en, 0.06, 0.03, M.ray, 0, h + 0.03, z); if (kh > 0.4) kut(en, 0.05, 0.03, M.ray, 0, h + oh - 0.03, z); for (const p of [-0.38, 0.38]) kut(0.09, oh * 0.92, 0.035, M.pirinc, p * en, oy, z); kut(Math.min(1.5, en * 0.42), 0.13, 0.04, M.koyu, 0, oy, z + s * 0.01); kut(Math.min(1.36, en * 0.38), 0.065, 0.02, this.durum, 0, oy, z + s * 0.03); }
    // kırık kalıntı: kasadan sarkan iki bükük dilim, yanlarda yere düşmüş parçalar
    const e = this.enkaz = new THREE.Group(); g.add(e); const sac = this.sacEnkaz = M.kasa, dg = this.sakla(dilimGeo()); for (const [px, py, pz, rz, rx, b] of [[-0.24 * en, h - 0.16, 0, 0.2, 0.3, 0.42], [0.27 * en, h - 0.22, 0.03, -0.34, -0.25, 0.34], [-0.33 * en, 0.06, 0.75, 0.06, 1.45, 0.3], [0.3 * en, 0.06, -0.8, -0.05, 1.5, 0.36], [0.36 * en, 0.05, 0.55, 0.04, 1.6, 0.2]]) { const m = new THREE.Mesh(dg, sac); m.scale.x = b * en; m.position.set(px, py, pz); m.rotation.set(rx, py < 1 ? kati(px) * 1.6 - 0.8 : 0, rz); m.castShadow = m.receiveShadow = true; e.add(m); } e.visible = false;
    // düğmeler
    const c = this.tuval = document.createElement('canvas'); c.width = c.height = 128; this.doku = new THREE.CanvasTexture(c); this.doku.colorSpace = THREE.SRGBColorSpace; this.ekran = new THREE.MeshBasicMaterial({ map: this.doku, toneMapped: false }); this.isik = duz('#fff');
    // Yörünge paneli aynı isabet kutusunu ve aynı kapı durumunu kullanır.
    for (const p of v.paneller || []) {
      const yan = p.z0 < g.position.z ? -1 : 1;
      const panel = new THREE.Mesh(this.sakla(new THREE.PlaneGeometry(p.x1-p.x0,p.y1-p.y0)),this.ekran);
      panel.position.set((p.x0+p.x1)/2-g.position.x,(p.y0+p.y1)/2-v.y,(yan<0?p.z0:p.z1)-g.position.z+yan*.005);
      panel.rotation.y = yan<0 ? Math.PI : 0;
      g.add(panel);
    }
    this.d = k.dugmeler.map((q) => { const b = new THREE.Group(); b.position.set(q.x, q.y, q.z); b.rotation.y = q.yaw + Math.PI; /* yerel +Z = baktığı yön */ kut(0.34, 0.56, 0.05, M.kasa, 0, 0, 0.025, b); kut(0.28, 0.5, 0.05, M.koyu, 0, 0, 0.06, b); const y = new THREE.Mesh(this.sakla(new THREE.PlaneGeometry(0.22, 0.22)), this.ekran); y.position.set(0, 0.115, 0.087); b.add(y);
      const h2 = new THREE.Mesh(this.sakla(new THREE.CylinderGeometry(0.088, 0.095, 0.03, 20).rotateX(Math.PI / 2)), M.pirinc); h2.position.set(0, -0.13, 0.095); b.add(h2); const t = new THREE.Mesh(this.sakla(new THREE.CylinderGeometry(0.062, 0.066, 0.05, 20).rotateX(Math.PI / 2)), this.isik); t.position.set(0, -0.13, 0.12); b.add(t); kut(0.07, 1.6, 0.04, M.ray, 0, 1.07, 0.02, b); for (const [px, py] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kut(0.025, 0.025, 0.012, M.pirinc, px * 0.15, py * 0.26, 0.054, b); return { b, t, bas: 0 }; });
  }
  sakla(q) { this.atil.push(q); return q; }
  nokta(u, y, z = 0) { return this.eksen ? [this.g.position.x + u, y, this.g.position.z + z] : [this.g.position.x + z, y, this.g.position.z - u]; } // yerel (açıklık boyunca u, geçiş yönü z) -> dünya
  // Düğmenin ekranı: küçük kapı resmi (dilimler gerçek yüksekliğinde), basılınca gideceği yönü gösteren ok
  ekranCiz(k, hal, r) {
    if (k.v.tekYon) {
      if (this.im===hal) return;
      this.im=hal;
      const g=this.tuval.getContext('2d');
      g.fillStyle='#101725'; g.fillRect(0,0,128,128);
      g.strokeStyle=g.fillStyle=hal==='acik'?'#ffab34':r;
      g.lineWidth=6; g.strokeRect(5,5,118,118);
      g.beginPath();
      if (hal==='acik') {
        g.arc(64,64,34,0,Math.PI*2); g.stroke();
        g.beginPath(); g.arc(64,64,11,0,Math.PI*2); g.fill();
        for(let i=0;i<4;i++){
          g.fillRect(61,16,6,26); g.translate(64,64); g.rotate(Math.PI/2); g.translate(-64,-64);
        }
        g.resetTransform();
      } else if (hal==='hareket') {
        for(const y of [27,60]) { g.moveTo(31,y); g.lineTo(64,y+30); g.lineTo(97,y); }
        g.stroke();
      } else {
        g.lineWidth=10; g.arc(64,53,22,Math.PI,2*Math.PI); g.stroke();
        g.fillRect(31,53,66,49); g.fillStyle='#101725'; g.fillRect(59,68,10,21);
      }
      this.doku.needsUpdate=true;
      return;
    }
    const im = hal + Math.round(this.gt * 12) + (k.bek > 0 ? 'b' : ''); if (im === this.im) return; this.im = im; const g = this.tuval.getContext('2d'); g.fillStyle = '#0b1318'; g.fillRect(0, 0, 128, 128); g.strokeStyle = r; g.fillStyle = r; g.lineWidth = 9; g.beginPath(); g.moveTo(20, 116); g.lineTo(20, 16); g.lineTo(108, 16); g.lineTo(108, 116); g.stroke();
    if (k.kirik) { g.lineWidth = 8; g.beginPath(); g.moveTo(44, 48); g.lineTo(84, 92); g.moveTo(84, 48); g.lineTo(44, 92); g.stroke(); this.doku.needsUpdate = true; return; }
    const alt = 24 + 90 * this.gt; for (let y = 24; y + 9 <= alt; y += 15) g.fillRect(30, y, 68, 10); const yon = k.hedef ? -1 : 1, oy = k.hedef ? 78 : 70; if (!(k.bek > 0)) { g.lineWidth = 20; g.strokeStyle = '#0b1318'; g.lineJoin = g.lineCap = 'round'; const ok = () => { g.beginPath(); g.moveTo(40, oy - 11 * yon); g.lineTo(64, oy + 13 * yon); g.lineTo(88, oy - 11 * yon); g.stroke(); }; ok(); g.strokeStyle = '#fff'; g.lineWidth = 9; ok(); } this.doku.needsUpdate = true;
  }
  guncelle(k, dt, z) {
    this.gt += (k.t - this.gt) * (Math.abs(k.t - this.gt) > 0.25 ? 1 : Math.min(1, dt * 28)); if (Math.abs(k.t - this.gt) < 1e-4) this.gt = k.t; const hal = kapiHal(k), evre = kapiEvre(k), im = this.gt.toFixed(4) + evre + k.kirik; let degisti = false;
    if (im !== this.son) {
      this.son = im; degisti = true; const h = this.v.h, alt = h * (1 - this.gt), var_ = !k.kirik && this.gt > 0; this.dilim.visible = !k.kirik; this.enkaz.visible = k.kirik; this.alt.visible = !k.kirik; this.alt.position.y = Math.min(alt, h - 0.13);
      for (let i = 0; i < this.n; i++) { // dilimler kasanın içine girince saklanır
        const y = alt + (i + 0.5) * this.adim + 0.1, gor = var_ && y < h + 0.16, ez = evre < 4 ? (4 - evre) * kati(i * 3.1 + 1) : 0, a = 0.86 + kati(i) * 0.14; nesne.position.set(ez * 0.012 * (kati(i + 9) - 0.5), y, (kati(i + 5) - 0.5) * 0.05 * ez); nesne.rotation.set((kati(i + 7) - 0.5) * 0.35 * ez, 0, (kati(i + 3) - 0.5) * 0.035 * ez); nesne.scale.set(gor ? this.en - 0.05 : 1e-4, gor ? this.adim / DILIM : 1e-4, gor ? 1 : 1e-4); nesne.updateMatrix(); this.dilim.setMatrixAt(i, nesne.matrix); const y2 = a - 0.12 * Math.min(2, ez); this.dilim.setColorAt(i, renk.setRGB(0.36 * y2, 0.43 * y2, 0.47 * y2)); }
      this.dilim.instanceMatrix.needsUpdate = this.dilim.instanceColor.needsUpdate = true;
    }
    const r = KAPI_RENK[hal]; if (hal !== this.hal) { this.hal = hal; this.durum.color.set(r); this.isik.color.set(r); } if (hal === 'hareket') { const y = 0.45 + 0.55 * (Math.sin(z * 18) > 0); this.durum.color.set(r).multiplyScalar(y); this.isik.color.copy(this.durum.color); } else if (hal !== 'kirik') this.isik.color.set(r).multiplyScalar(k.bek > 0 ? 0.35 : 0.85 + 0.15 * Math.sin(z * 3));
    this.ekranCiz(k, hal, r); for (const d of this.d) if (d.bas > 0 || d.t.position.z < 0.12) { d.bas = Math.max(0, d.bas - dt * 5); d.t.position.z = 0.12 - 0.028 * d.bas; } return degisti;
  }
  yokEt() { for (const g of this.atil) g.dispose(); this.dilim.dispose(); this.doku.dispose(); this.ekran.dispose(); this.durum.dispose(); this.isik.dispose(); }
}
export class KapiGorsel {
  // p: parçacık havuzu (efekt.p) · golge(): gölge haritasını yenile
  constructor(sahne, w, { p, golge = () => {} }) { Object.assign(this, { sahne, w, p, golge, z: 0, gT: 0, tozT: 0 }); this.k = new THREE.Group(); this.kur(); }
  kur() { this.k.clear(); this.sahne.add(this.k); const M = this.w.kapilar?.length ? malzemeler() : null; this.l = (this.w.kapilar || []).map((k) => { const q = new Kapi(k, M); this.k.add(q.g); for (const d of q.d) this.k.add(d.b); return q; }); this.ilk = 3; if (this.l.length) this.k.traverse((o) => { o.frustumCulled = false; }); } // ilk karelerde hepsi çizilir: malzemeler oyundan önce derlenir
  guncelle(dt) {
    if (!this.l.length) return; this.z += dt; if (this.ilk > 0 && !--this.ilk) this.k.traverse((o) => { if (!o.isInstancedMesh) o.frustumCulled = true; }); let hareket = false, dur = false; this.gT -= dt; this.tozT -= dt; const toz = this.tozT <= 0; if (toz) this.tozT = 0.07;
    this.w.kapilar.forEach((k, i) => { const q = this.l[i]; if (!q || !q.guncelle(k, dt, this.z)) return; if (k.t === k.hedef && q.gt === k.t) dur = true; else hareket = true; if (toz && !k.kirik && k.t !== k.hedef && dt > 0) this.sur(k, q); }); if (dur || (hareket && this.gT <= 0)) { this.gT = 0.12; this.golge(); }
  }
  sur(k, q) { // hareket sürerken: raylardan ince kıvılcım, yere yaklaşan alt kenardan süpürülen toz
    const s = Math.random() < 0.5 ? -1 : 1, y = kapiAlt(k) + rast(0.1, 0.5), n = q.nokta(s * (q.en / 2 - 0.1), y, rast(-0.09, 0.09)); if (Math.random() < 0.5) this.p.at({ x: n[0], y: n[1], z: n[2], vx: rast(-0.7, 0.7), vy: rast(-0.2, 1), vz: rast(-0.7, 0.7), g: 8, s: 1.5, omur: rast(0.15, 0.35), boy: 0.028, tur: 1, renk: '#ffcf7a' });
    if (kapiAlt(k) - k.v.y < 0.8) this.toz(q, k.v.y, 1, 0.45);
  }
  toz(q, y, adet, guc = 1, renk2 = '#b9ab93') { for (let i = 0; i < adet; i++) { const s = Math.random() < 0.5 ? -1 : 1, n = q.nokta(rast(-0.5, 0.5) * q.en, y + rast(0.04, 0.14), s * 0.12), v = q.nokta(0, 0, s * rast(0.7, 1.9) * guc); this.p.at({ x: n[0], y: n[1], z: n[2], vx: v[0] - q.g.position.x + rast(-0.25, 0.25), vy: rast(0.12, 0.6) * guc, vz: v[2] - q.g.position.z + rast(-0.25, 0.25), s: 2.4, omur: rast(0.5, 1.1), boy: 0.22, boy2: rast(0.6, 1.05), a: 0.5, tur: 0, renk: renk2 }); } }
  kiv(q, y, adet, hiz, yay = 1) { for (let i = 0; i < adet; i++) { const n = q.nokta(rast(-0.5, 0.5) * q.en * yay, y, rast(-0.1, 0.1)); this.p.at({ x: n[0], y: n[1], z: n[2], vx: rast(-hiz, hiz), vy: rast(0, hiz * 0.7), vz: rast(-hiz, hiz), g: 10, s: 1.4, omur: rast(0.2, 0.5), boy: rast(0.025, 0.05), tur: 1, renk: '#ffd58a' }); } }
  // Sim olayları (kepenk*). Ses burada değil: js/ses kuralları ana.js'te bağlanır
  olay(o) {
    const i = this.w.kapilar.findIndex((k) => k.no === o.kapi), k = this.w.kapilar[i], q = this.l[i]; if (!q) return; const v = k.v;
    if (o.tip === 'kepenkHareket') { const d = q.d[o.dugme]; if (d) { d.bas = 1; if (o.uzaktan) { const b = k.dugmeler[o.dugme]; for (let j = 0; j < 10; j++) this.p.at({ x: b.x + b.nx * 0.15, y: b.y - 0.1, z: b.z + b.nz * 0.15, vx: rast(-1, 1) + b.nx, vy: rast(-0.6, 1.2), vz: rast(-1, 1) + b.nz, s: 2, omur: rast(0.25, 0.5), boy: 0.05, tur: 1, renk: '#c9a6ff' }); } } if (o.kapaniyor) this.toz(q, v.y + v.h - 0.25, 5, 0.35, '#8f8474'); }
    else if (o.tip === 'kepenkRed') { for (const d of q.d) if (Math.hypot(d.b.position.x - o.x, d.b.position.z - o.z) < 0.3) d.bas = 0.5; }
    else if (o.tip === 'kepenkDurdu') { if (o.kapali) { this.toz(q, v.y, 16, 1.2); this.kiv(q, v.y + 0.06, 8, 2.4); } else this.toz(q, v.y + v.h - 0.2, 4, 0.3, '#8f8474'); }
    else if (o.tip === 'kepenkTakildi') this.kiv(q, kapiAlt(k) + 0.1, 12, 2.6);
    else if (o.tip === 'kepenkVuruldu') { this.kiv(q, v.y + v.h * 0.4, 14, 3); this.toz(q, v.y, 5, 0.6); }
    else if (o.tip === 'kepenkKirildi') { this.toz(q, v.y, 18, 1.6, '#8d8a84'); this.toz(q, v.y + v.h * 0.5, 10, 1.1, '#6f7376'); for (const f of [0.2, 0.5, 0.8]) this.kiv(q, v.y + v.h * f, 12, 5); for (let j = 0; j < 22; j++) { const n = q.nokta(rast(-0.5, 0.5) * q.en, v.y + rast(0.1, 0.9) * v.h, 0); this.p.at({ x: n[0], y: n[1], z: n[2], vx: rast(-4, 4), vy: rast(0, 4), vz: rast(-4, 4), g: 10, s: 0.5, omur: rast(0.5, 1), boy: rast(0.05, 0.13), tur: 2, renk: j % 3 ? '#5c6a72' : '#c98f3c' }); } }
  }
  yokEt() { this.sahne.remove(this.k); for (const q of this.l) q.yokEt(); this.l = []; }
}
export { KAPI };
