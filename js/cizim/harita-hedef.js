// Haritadan yer seçilen yetenekler (harita dumanı, yörünge saldırısı, uzak geçit) için hedef ekranı. Kuzey hep yukarıda.
// Fare kilidi bozulmaz: imleç fare hareketinden sürülür; tıklar sim girdisinden okunur. Yeri sim ile aynı eşleme belirler (harita-esleme.js).
import { Harita2D, S, W, H, kapilariCiz } from '../arayuz/harita2d.js';
import { ayar, tusYaz } from '../arayuz/ayarlar.js';
import { YUVA_TUS } from '../arayuz/yetenek-metin.js';
import * as V from '../sim/harita-veri.js';
import { Esleme, farePikseli } from './harita-esleme.js';
const BASLIK = { koza:'Koza bölgesini seç', haritaDumani: 'Duman yerlerini seç', yorungeSaldirisi: 'Işının ineceği yeri seç', haritaIsinlanma: 'Varılacak yeri seç', firtina: 'Fırtınanın yerini seç' };
const SOL = { koza:'SAR', haritaDumani: 'SEÇ', yorungeSaldirisi: 'İNDİR', haritaIsinlanma: 'GEÇ', firtina: 'YAĞDIR' };
const T = Math.PI * 2;
const HTML = '<style>.hh{position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(8,14,18,.72);z-index:20;pointer-events:none;font-family:var(--yazi,sans-serif);color:#f6ecd8}.hh-u{display:flex;align-items:baseline;gap:18px;font-size:21px;font-weight:600}.hh-u b{font-size:27px;color:#ffe36b;font-variant-numeric:tabular-nums}.hh-k{position:relative;overflow:hidden;border-radius:6px;outline:1px solid #ffffff2e}.hh-k canvas{position:absolute;left:0;top:0;transform-origin:0 0}.hh-a{display:flex;gap:10px;font-size:18px;font-weight:600}.hh-a div{display:flex;align-items:center;gap:9px;padding:8px 16px;background:#12232be6;border-radius:5px}.hh-a kbd{font-size:16px;padding:3px 9px}.hh-a .gonder{background:#2f8f63;color:#fff;font-size:22px}.hh-a .gonder.bos{background:#12232be6;color:#8fa3aa}</style><div class="hh-u"><span></span><b></b></div><div class="hh-k"><canvas class="h"></canvas><canvas class="u"></canvas></div><div class="hh-a"></div>';
export class HaritaHedef {
  static canli = null; // yetenek-bagla her karede bilgi = {yaw, yuva, hak, hazir} yazar
  constructor() {
    const e = this.e = document.createElement('div'); e.className = 'hh'; e.innerHTML = HTML; document.body.append(e); this.acik = false; this.x = this.z = 0; this.t = {}; this.bilgi = {}; this.son = {}; HaritaHedef.canli = this;
    // Tekerlek haritayı yakınlaştırır; açıkken silah değiştirmez (yetenek elden düşerdi)
    addEventListener('wheel', (o) => { if (!this.acik) return; o.preventDefault(); o.stopImmediatePropagation(); this.es.yaklas(this.es.kat * (o.deltaY < 0 ? 1.25 : 0.8), this.x, this.z); }, { capture: true, passive: false });
  }
  kur() { // pencere boyu / ekran oranı değişince yeniden kurulur
    const px = Math.floor(Math.min(innerWidth * 0.86, (innerHeight - 150) * W / H)), dpr = Math.min(devicePixelRatio || 1, 2); if (this.h && px === this.px && dpr === this.dpr) return;
    this.px = px; this.dpr = dpr; this.es ? this.es.boyut(px) : (this.es = new Esleme(S, px)); this.h = new Harita2D(this.e.querySelector('.h'), { px, adlar: true, adSaydam: 0.42 }); this.h.ciz(null, []);
    this.u = this.e.querySelector('.u'); this.u.width = Math.round(px * dpr); this.u.height = Math.round(this.es.boy * dpr); this.u.style.width = px + 'px'; this.u.style.height = this.es.boy + 'px'; const k = this.e.querySelector('.hh-k'); k.style.width = px + 'px'; k.style.height = this.es.boy + 'px';
  }
  ac(t, d) {
    this.kur(); this.acik = true; this.t = t; this.son = {}; this.es.kat = 1; this.es.kirp(); const y = this.bilgi.yaw || 0; [this.x, this.z] = this.es.sinirla(d.x - Math.sin(y) * 9, d.z - Math.cos(y) * 9); // imleç okun üstünü örtmesin
    this.e.querySelector('.hh-u span').textContent = ayar.yaziliBildirim ? BASLIK[t.tur] || 'Yer seç' : ''; this.e.style.display = 'flex';
  }
  yenile() { this.h?.yenile(); this.h?.ciz(null, []); }
  kapat() { this.acik = false; this.e.style.display = 'none'; }
  // dyaw, dpitch: son kareden beri bakış değişimi (radyan)
  surukle(dyaw, dpitch) { if (!dyaw && !dpitch) return; const [a, b] = farePikseli(dyaw, dpitch, ayar.hassasiyet, ayar.tersFare), k = this.es.k; [this.x, this.z] = this.es.sinirla(this.x + a / k, this.z + b / k); if (this.es.kat > 1) this.es.izle(this.x, this.z); }
  yaz(ad, v, is) { if (this.son[ad] !== v) { this.son[ad] = v; is(v); } }
  ciz(o, noktalar, secim, gecerli) {
    this.kur(); const es = this.es, g = this.u.getContext('2d'), k = es.k, X = (x) => es.X(x), Z = (z) => es.Z(z), t = this.t, b = this.bilgi, r = (t.alan?.r || 0.8) * k, an = performance.now() / 1000, coklu = t.tur === 'haritaDumani';
    this.h.c.style.transform = 'translate(' + X(S.x0) + 'px,' + Z(S.z0) + 'px) scale(' + es.kat + ')'; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, this.px, es.boy);
    const ox = X(o.x), oz = Z(o.z), uzak = t.menzil && Math.hypot(this.x - o.x, this.z - o.z) > t.menzil, neden = uzak ? 'Menzil dışı' : gecerli ? '' : 'Buraya inmez';
    if (t.menzil) { const m = t.menzil * k; g.fillStyle = 'rgba(8,14,18,.5)'; g.beginPath(); g.rect(0, 0, this.px, es.boy); g.arc(ox, oz, m, 0, T); g.fill('evenodd'); g.strokeStyle = '#ffffffc0'; g.lineWidth = 2; g.setLineDash([9, 6]); g.beginPath(); g.arc(ox, oz, m, 0, T); g.stroke(); g.setLineDash([]); }
    kapilariCiz(g, X, Z, k, Math.max(4, 0.9 * k));
    // takım mavi, görülen düşman kırmızı, Nova sarı
    for (const n of noktalar) { g.fillStyle = n.renk || '#ff3b30'; g.strokeStyle = '#0c1418'; g.lineWidth = 2; g.beginPath(); g.arc(X(n.x), Z(n.z), 7, 0, T); g.fill(); g.stroke(); }
    // seçilenler: gerçek yarıçap + numara
    g.textAlign = 'center'; g.textBaseline = 'middle';
    secim.forEach((q, i) => { const x = X(q[0]), z = Z(q[2]); g.fillStyle = 'rgba(255,227,107,.42)'; g.strokeStyle = '#ffe36b'; g.lineWidth = 3; g.beginPath(); g.arc(x, z, r, 0, T); g.fill(); g.stroke(); g.fillStyle = '#12232b'; g.beginPath(); g.arc(x, z, 13, 0, T); g.fill(); g.fillStyle = '#ffe36b'; g.font = '800 17px sans-serif'; g.fillText(i + 1, x, z + 1); });
    // kendi yerin: nabız atan halka + bakış konisi + büyük ok (her şeyin üstünde)
    const f = an * 0.9 % 1; g.strokeStyle = 'rgba(255,255,255,' + (1 - f) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(ox, oz, 15 + 22 * f, 0, T); g.stroke();
    g.save(); g.translate(ox, oz); g.rotate(-o.yaw - Math.PI / 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 58, -0.6, 0.6); g.fill(); g.beginPath(); g.moveTo(19, 0); g.lineTo(-12, 13); g.lineTo(-6, 0); g.lineTo(-12, -13); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#0c1418'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore();
    g.font = '700 13px sans-serif'; g.lineWidth = 4; g.strokeStyle = '#0c1418'; g.strokeText('SEN', ox, oz + 27); g.fillStyle = '#fff'; g.fillText('SEN', ox, oz + 27);
    // imleç: inecek alanın gerçek yarıçapı
    const x = X(this.x), z = Z(this.z), renk = neden ? '#ff4a3d' : '#5dffa6'; g.fillStyle = neden ? 'rgba(255,74,61,.24)' : 'rgba(93,255,166,.26)'; g.beginPath(); g.arc(x, z, Math.max(8, r), 0, T); g.fill();
    for (const [c, w] of [['#0c1418', 6], [renk, 2.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, z, Math.max(8, r), 0, T); g.moveTo(x - 17, z); g.lineTo(x - 5, z); g.moveTo(x + 5, z); g.lineTo(x + 17, z); g.moveTo(x, z - 17); g.lineTo(x, z - 5); g.moveTo(x, z + 5); g.lineTo(x, z + 17); g.stroke(); }
    const yazi = neden ? (ayar.yaziliBildirim ? neden : '✕') : V.yerAdi(this.x, this.z) || ''; if (yazi) { g.font = '700 16px sans-serif'; const w = g.measureText(yazi).width / 2 + 8, yx = Math.max(w, Math.min(this.px - w, x)), yz = z + Math.max(20, r) + 18 > es.boy - 14 ? z - Math.max(20, r) - 18 : z + Math.max(20, r) + 18; g.fillStyle = neden ? '#b3261eee' : '#12232bdd'; g.beginPath(); g.roundRect(yx - w, yz - 13, w * 2, 26, 5); g.fill(); g.fillStyle = '#fff'; g.fillText(yazi, yx, yz + 1); }
    // yazılar yalnız değişince
    this.yaz('say', b.hazir === false ? '…' : coklu ? secim.length + ' / ' + (b.hak || t.hak) : '', (v) => { this.e.querySelector('.hh-u b').textContent = v; });
    this.yaz('alt', secim.length + '|' + b.yuva, () => { const tus = b.yuva ? tusYaz(ayar.tus[YUVA_TUS[b.yuva.toLowerCase()]]) : 'Tuş', n = secim.length; this.e.querySelector('.hh-a').innerHTML = (coklu ? '<div><kbd>SOL TIK</kbd>' + SOL.haritaDumani + '</div><div class="gonder' + (n ? '' : ' bos') + '"><kbd>SAĞ TIK</kbd>GÖNDER' + (n ? ' (' + n + ')' : '') + '</div>' : '<div class="gonder"><kbd>SOL TIK</kbd>' + (SOL[t.tur] || 'SEÇ') + '</div>') + '<div><kbd>TEKERLEK</kbd>yakınlaştır</div><div><kbd></kbd>vazgeç</div>'; this.e.querySelector('.hh-a div:last-child kbd').textContent = tus; });
  }
}
