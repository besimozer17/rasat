// Haritadan yer seçilen yetenekler (harita dumanı, yörünge saldırısı, uzak geçit) için hedef ekranı.
// Fare kilidi bozulmaz: imleç fare hareketinden sürülür; tıklar sim girdisinden okunur.
import { Harita2D } from '../arayuz/harita2d.js';
const S = { x0: -42, x1: 44, z0: -40, z1: 41 }, W = S.x1 - S.x0, H = S.z1 - S.z0;
const YAZI = { haritaDumani: 'Sol tık: yer seç / kaldır · Sağ tık: dumanları indir', yorungeSaldirisi: 'Sol tık: saldırı yeri', haritaIsinlanma: 'Sol tık: varılacak yer' };
export class HaritaHedef {
  constructor() {
    const e = this.e = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;display:none;place-items:center;background:rgba(8,14,18,.62);z-index:20;pointer-events:none'; e.innerHTML = '<div style="position:relative"><canvas class="h"></canvas><canvas class="u" style="position:absolute;inset:0"></canvas><p style="position:absolute;left:0;right:0;bottom:-34px;margin:0;text-align:center;font:600 16px sans-serif;color:#eef4f6;text-shadow:0 1px 3px #000"></p></div>'; document.body.append(e); this.acik = false; this.x = this.z = 0;
  }
  ac(t, d) { if (!this.h) { this.px = Math.min(innerWidth * 0.8, (innerHeight - 90) * W / H); this.h = new Harita2D(this.e.querySelector('.h'), { px: this.px, adlar: true }); this.u = this.e.querySelector('.u'); this.u.width = this.px; this.u.height = this.px * H / W; } this.acik = true; this.t = t; this.x = d.x; this.z = d.z; this.e.querySelector('p').textContent = YAZI[t.tur] || 'Sol tık: yer seç'; this.e.style.display = 'grid'; }
  kapat() { this.acik = false; this.e.style.display = 'none'; }
  // dyaw, dpitch: son kareden beri bakış değişimi (radyan)
  surukle(dyaw, dpitch) { const k = 26; this.x = Math.max(S.x0, Math.min(S.x1, this.x - dyaw * k)); this.z = Math.max(S.z0, Math.min(S.z1, this.z - dpitch * k)); }
  ciz(o, noktalar, secim, gecerli) {
    this.h.ciz(o, noktalar); const g = this.u.getContext('2d'), k = this.px / W, X = (x) => (x - S.x0) * k, Z = (z) => (z - S.z0) * k, r = (this.t.alan?.r || 0.8) * k; g.clearRect(0, 0, this.u.width, this.u.height); g.lineWidth = 2;
    if (this.t.menzil) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(X(o.x), Z(o.z), this.t.menzil * k, 0, 7); g.stroke(); }
    for (const q of secim) { g.fillStyle = 'rgba(233,223,174,.6)'; g.strokeStyle = '#fff1a8'; g.beginPath(); g.arc(X(q[0]), Z(q[2]), r, 0, 7); g.fill(); g.stroke(); }
    const x = X(this.x), z = Z(this.z); g.strokeStyle = gecerli ? '#7df0b2' : '#ff6a5a'; g.fillStyle = gecerli ? 'rgba(125,240,178,.25)' : 'rgba(255,106,90,.2)'; g.beginPath(); g.arc(x, z, Math.max(6, r), 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 12, z); g.lineTo(x + 12, z); g.moveTo(x, z - 12); g.lineTo(x, z + 12); g.stroke();
  }
}
