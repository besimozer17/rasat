// Mini harita ve büyük harita: doğrudan harita verisinden çizilir.
import * as V from '../sim/harita-veri.js';
import { BUYUTME as B } from '../sim/haritalar/buyut.js';
export const S = { x0: -42 * B, x1: 44 * B, z0: -40 * B, z1: 41 * B };
export const W = S.x1 - S.x0, H = S.z1 - S.z0;
function taban(olcek) {
  const c = document.createElement('canvas'); c.width = W * olcek; c.height = H * olcek; const g = c.getContext('2d'), X = (x) => (x - S.x0) * olcek, Z = (z) => (z - S.z0) * olcek, d = (x0, x1, z0, z1) => g.fillRect(X(x0), Z(z0), (x1 - x0) * olcek, (z1 - z0) * olcek);
  g.save(); g.shadowColor = 'rgba(240,248,255,.9)'; g.shadowBlur = olcek * 0.5; g.fillStyle = '#aeb9bf'; for (const [a, b, e, f] of V.ZEMINLER) d(a, b, e, f); for (const [a, b, e, f] of V.MERDIVENLER) d(a, b, e, f); g.restore();
  for (const [a, b, e, f, y] of V.ZEMINLER) { const k = Math.round(150 + y * 20); g.fillStyle = 'rgb(' + [k, k + 9, k + 14] + ')'; d(a - 0.03, b + 0.03, e - 0.03, f + 0.03); }
  for (const b of Object.keys(V.BOLGELER)) { const q = V.BOLGELER[b], [a, u, e, f] = q.alan; g.globalAlpha = 0.34; g.fillStyle = q.renk; d(a, u, e, f); g.globalAlpha = 0.75; const k = q.kurma; d(...k); g.globalAlpha = 1; }
  for (const [a, b, e, f, ek, h0, h1] of V.MERDIVENLER) { g.fillStyle = '#9fabb2'; d(a, b, e, f); g.strokeStyle = 'rgba(40,52,60,.6)'; g.lineWidth = Math.max(0.6, olcek * 0.09); const n = 7; for (let i = 0; i <= n; i++) { g.beginPath(); if (ek === 'z') { const z = e + (f - e) * i / n; g.moveTo(X(a), Z(z)); g.lineTo(X(b), Z(z)); } else { const x = a + (b - a) * i / n; g.moveTo(X(x), Z(e)); g.lineTo(X(x), Z(f)); } g.stroke(); } }
  g.fillStyle = '#1b262d'; for (const [x, z, a, b] of V.KOSELER) { g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + a), Z(z)); g.lineTo(X(x), Z(z + b)); g.fill(); } if (V.KULE) { g.beginPath(); g.arc(X(V.KULE.x), Z(V.KULE.z), V.KULE.r * olcek, 0, 7); g.fill(); }
  g.fillStyle = '#4b5a63'; for (const s of V.SIPERLER) if (s.r) { g.beginPath(); g.arc(X(s.x), Z(s.z), Math.max(0.5, s.r) * olcek, 0, 7); g.fill(); } else d(s.x0, s.x1, s.z0, s.z1);
  g.fillStyle = 'rgba(27,38,45,.32)'; for (const o of [...V.ORTULER, ...V.REVAKLAR]) d(o.x0, o.x1, o.z0, o.z1); return c;
}
// Düğmeli kapılar: ana.js kaynağı verir (yoksa hiçbir şey çizilmez). Kapalı: dolu kırmızı çubuk · hareketli: yarım sarı · açık: iki yeşil uç · kırık: soluk kesik iz
let kapiKaynagi = null; export const kapiKaynagiKoy = (f) => { kapiKaynagi = f; };
export function kapilariCiz(g, X, Z, k, kalin) {
  for (const q of kapiKaynagi?.() || []) {
    const v = q.v, x = q.eksen === 'x', a = x ? [X(v.x0), Z((v.z0 + v.z1) / 2)] : [X((v.x0 + v.x1) / 2), Z(v.z0)], b = x ? [X(v.x1), a[1]] : [a[0], Z(v.z1)], t = q.kirik ? 0 : q.t, f = Math.max(0.16, t / 2), c = q.kirik ? '#8b969c' : q.t !== q.hedef ? '#ffc23d' : q.hedef ? '#ff5a3c' : '#46e08a', L = (p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]; g.save(); g.lineCap = 'butt'; if (q.kirik) g.setLineDash([kalin * 0.6, kalin * 0.6]);
    for (const [s, w, u] of [['#0c1418', kalin * 1.9, kalin * 0.45], [c, kalin, 0]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); const e = u / Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); for (const [p0, p1] of q.kirik || t >= 1 ? [[-e, 1 + e]] : [[-e, f + e], [1 - f - e, 1 + e]]) { g.moveTo(...L(p0)); g.lineTo(...L(p1)); } g.stroke(); if (q.kirik) break; } if (q.kirik) { g.strokeStyle = c; g.lineWidth = kalin * 0.8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
  }
}
export class Harita2D {
  constructor(tuval, { px, adlar = false, adSaydam = 1 }) { this.c = tuval; this.adSaydam = adSaydam; const k = Math.min(devicePixelRatio || 1, 2); this.o = px / W * k; tuval.width = W * this.o; tuval.height = H * this.o; tuval.style.width = px + 'px'; tuval.style.height = px * H / W + 'px'; this.g = tuval.getContext('2d'); this.t = taban(this.o); this.adlar = adlar; }
  yenile() { this.t = taban(this.o); } // harita değişti
  ciz(o, noktalar = [], ses = 0, hedef = null) { // hedef: {x, z, r, iyi} elde tutulan yeteneğin ineceği yer (gerçek yarıçap)
    const g = this.g, k = this.o, X = (x) => (x - S.x0) * k, Z = (z) => (z - S.z0) * k; g.clearRect(0, 0, this.c.width, this.c.height); g.drawImage(this.t, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const b of Object.keys(V.BOLGELER)) { const q = V.BOLGELER[b].kurma; g.font = '800 ' + (this.adlar ? 4.6 : 7) * k + 'px "Trebuchet MS",sans-serif'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(20,28,34,.75)'; g.lineWidth = k * 0.7; g.strokeText(b, X((q[0] + q[1]) / 2), Z((q[2] + q[3]) / 2) + k * 0.4); g.fillText(b, X((q[0] + q[1]) / 2), Z((q[2] + q[3]) / 2) + k * 0.4); }
    if (this.adlar) { g.globalAlpha = this.adSaydam; g.font = '600 ' + 1.55 * k + 'px "Trebuchet MS",sans-serif'; const { kisa, kay, bolge } = V.YAZI2D; for (const [ad, a, b, e, f] of V.YERLER) { const y = ad in kisa ? kisa[ad] : ad; if (!y) continue; const x = X((a + b) / 2), z = Z((e + f) / 2 + (kay[ad] || 0)), w = g.measureText(y).width; g.fillStyle = 'rgba(16,24,30,.82)'; g.beginPath(); g.roundRect(x - w / 2 - k * 0.6, z - k * 1.15, w + k * 1.2, k * 2.3, k * 0.5); g.fill(); g.fillStyle = '#eef4f6'; g.fillText(y, x, z + k * 0.1); } for (const [b, x, z] of Object.entries(bolge).map(([b,p])=>[b,...p])) { const y = V.BOLGELER[b].ad; g.font = '700 ' + 1.9 * k + 'px "Trebuchet MS",sans-serif'; g.fillStyle = V.BOLGELER[b].renk; g.strokeStyle = 'rgba(16,24,30,.9)'; g.lineWidth = k * 0.55; g.strokeText(y, X(x), Z(z)); g.fillText(y, X(x), Z(z)); } g.globalAlpha = 1; }
    if (o) kapilariCiz(g, X, Z, k, (this.adlar ? 0.9 : 1.5) * k);
    for (const n of noktalar) { g.fillStyle = n.renk || '#ff5145'; g.strokeStyle = '#2a0c0a'; g.lineWidth = k * 0.3; g.beginPath(); g.arc(X(n.x), Z(n.z), (this.adlar ? 0.9 : 1.5) * k, 0, 7); g.fill(); g.stroke(); }
    if (hedef && o) { const c = hedef.iyi ? '#5dffa6' : '#ff4a3d', x = Math.max(4 * k, Math.min(this.c.width - 4 * k, X(hedef.x))), z = Math.max(4 * k, Math.min(this.c.height - 4 * k, Z(hedef.z))), r = Math.max(1.2, hedef.r) * k; for (const [s, w] of [['#0c1418', 1], [c, 0.5]]) { g.strokeStyle = s; g.lineWidth = w * k; g.beginPath(); g.moveTo(X(o.x), Z(o.z)); g.lineTo(x, z); g.stroke(); g.beginPath(); g.arc(x, z, r, 0, 7); g.stroke(); } g.globalAlpha = 0.45; g.fillStyle = c; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(x, z, 0.7 * k, 0, 7); g.fill(); }
    if (!o) return; const x = X(o.x), z = Z(o.z), a = -o.yaw - Math.PI / 2; if (ses > 0.02) { g.strokeStyle = 'rgba(255,255,255,' + 0.4 * ses + ')'; g.lineWidth = k * 0.25; g.beginPath(); g.arc(x, z, 30 * k * 0.5 * (0.6 + 0.4 * ses), 0, 7); g.stroke(); }
    const r = 17 * k, gr = g.createRadialGradient(x, z, 0, x, z, r); gr.addColorStop(0, 'rgba(255,246,190,.6)'); gr.addColorStop(1, 'rgba(255,246,190,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, z); g.arc(x, z, r, a - 0.85, a + 0.85); g.fill();
    g.save(); g.translate(x, z); g.rotate(a); const q = (this.adlar ? 1.3 : 2.1) * k; g.fillStyle = '#ffe36b'; g.strokeStyle = '#33290a'; g.lineWidth = k * 0.35; g.beginPath(); g.moveTo(q * 1.25, 0); g.lineTo(-q * 0.8, q * 0.85); g.lineTo(-q * 0.35, 0); g.lineTo(-q * 0.8, -q * 0.85); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
}
