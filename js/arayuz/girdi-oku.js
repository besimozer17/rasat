// Klavye/fare/tekerlek -> düğme bitleri. Tarayıcı kısayolları oyun sırasında bastırılır.
import { DUGME as D } from '../sim/girdi.js';
import { YETENEK_DUGME as Y } from '../sim/yetenek/girdi.js';
import { ayar } from './ayarlar.js';
import { YAW } from './hassasiyet.js';
import { SILAHLAR } from '../sim/silah-veri.js';
const BIT = { ileri: D.ileri, geri: D.geri, sol: D.sol, sag: D.sag, yuru: D.yuru, comel: D.comel, zipla: D.zipla, ates: D.ates, nisan: D.nisan, doldur: D.doldur, silah1: D.silah1, silah2: D.silah2, silah3: D.silah3, silah4: D.silah4, kullan: D.kullan, incele: D.incele, yetC: Y.C, yetQ: Y.Q, yetE: Y.E, ulti: Y.X, yetIptal: Y.iptal };
const YET = ['yetC', 'yetQ', 'yetE', 'ulti', 'yetIptal']; // bit 16-20; menü açıkken geçmez
const SIRA = ['silah1', 'silah2', 'silah3'], KUYRUK = 8;
export class Girdi {
  constructor(tuval, olay) {
    this.b = new Set(); this.kod = new Set(); this.kuyruk = []; this.ara = false; this.teker = 0; this.vur = 0; this.acik = false; this.menude = false; this.yaw = 0; this.pitch = 0; this.fx = this.fy = 0; this.zum = 1; this.olay = olay;
    const ad = (kod) => Object.keys(ayar.tus).find((k) => ayar.tus[k].includes(kod));
    const kes = (e) => { if (this.acik && e.cancelable) e.preventDefault(); };
    const bas = (kod, e) => { if (!this.acik || (this.menude && kod.startsWith('Fare'))) return; kes(e); if (e.repeat) return; const a = ad(kod); if (!a || (this.menude && YET.includes(a) && !this.menuYetenek?.(a))) return; /* alım menüsü açıkken yetenek tuşu menüyü kapatıp yeteneği kullanır */ this.kod.add(kod); if (a.startsWith('silahS') || a === 'silahOnceki') this.tetik(a); else if (BIT[a]) { this.b.add(a); this.vur |= BIT[a]; } olay(a, true); };
    const birak = (kod) => { this.kod.delete(kod); const a = ad(kod); if (a && !ayar.tus[a].some((k) => this.kod.has(k))) { this.b.delete(a); if (this.acik) olay(a, false); } };
    addEventListener('keydown', (e) => { if (e.code !== 'Escape') bas(e.code, e); }); addEventListener('keyup', (e) => { kes(e); birak(e.code); });
    // yan düğmeler tarayıcıda geri/ileri gitmesin
    addEventListener('mousedown', (e) => bas('Fare' + e.button, e)); addEventListener('mouseup', (e) => { kes(e); birak('Fare' + e.button); }); addEventListener('auxclick', kes); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('blur', () => this.temizle());
    // Tekerlek: her çentik bir 'bas-bırak' tetiği; sayfa kayması ve Ctrl+tekerlek yakınlaştırması kapalı
    addEventListener('wheel', (e) => { if (!this.acik || this.menude) return; kes(e); const n = this.centik(e), a = (n > 0 && this.tekerOzel?.(e.timeStamp / 1000)) || ad(n < 0 ? 'TekerYukari' : 'TekerAsagi'); if (a === 'yut') return; if (n && YET.includes(a)) { this.tetik(a); olay(a, true); olay(a, false); } /* zincir: hızlı çevirmede bir çentik bir iş */ else if (n && a) for (let i = Math.abs(n); i > 0; i--) { this.tetik(a); if (!BIT[a] || YET.includes(a)) { olay(a, true); olay(a, false); } } }, { passive: false });
    addEventListener('mousemove', (e) => { if (!this.acik || document.pointerLockElement !== tuval || Math.abs(e.movementX) > 700) return; const k = ayar.hassasiyet * YAW * Math.PI / 180 * this.zum, ters = ayar.tersFare ? -1 : 1; this.yaw -= e.movementX * k; this.pitch = Math.max(-1.55, Math.min(1.55, this.pitch - e.movementY * k * ayar.dikeyHassas * ters)); this.fx += e.movementX; this.fy += e.movementY * ters; });
  }
  // Kaç çentik döndü (- yukarı). Fare: wheelDelta 120'nin katı; dokunmatik yüzeyde küçük parçalar birikir.
  centik(e) {
    const w = e.wheelDeltaY; if (w && w % 120 === 0) { this.teker = 0; return -w / 120; }
    const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1); if (d * this.teker < 0) this.teker = 0; this.teker += d; const n = Math.trunc(this.teker / 100); this.teker -= n * 100; return n;
  }
  menuKipi(a) { this.menude = a; for (const k of ['ates', 'nisan', 'incele', 'doldur', ...YET]) this.b.delete(k); this.kuyruk.length = 0; this.vur = 0; }
  tetik(a) { if ((BIT[a] || a.startsWith('silah')) && this.kuyruk.length < KUYRUK) this.kuyruk.push(a); }
  // Bir sim adımının düğmeleri. Kuyruktaki tetikler arasına bir boş adım girer ki her biri ayrı basış sayılsın.
  bitler(elde, dolu = [1, 1, 1]) { // dolu: boş yuvalar tekerlekte atlanır
    let d = this.vur; for (const a of this.b) d |= BIT[a]; this.vur = 0;
    const ku = this.kuyruk[0], kb = YET.includes(ku) ? BIT[ku] : 0, cak = kb && (d | this.sonD) & kb; // aynı tuş basılıyken gelen tekerlek: ayrı basış olsun diye araya bir boş adım girer
    if (this.ara) this.ara = false; else if (cak) { if (this.sonD & kb) { if (d & kb) this.kuyruk.shift(); d &= ~kb; } } else if (this.kuyruk.length) { const a = this.kuyruk.shift(), y = a === 'silahSonraki' ? 1 : a === 'silahOnceki' ? -1 : 0; let n = SILAHLAR[elde].yuva - 1; if (y) for (let i = 0; i < 3; i++) { n = (n + y + 3) % 3; if (dolu[n]) break; } d |= BIT[y ? SIRA[n] : a]; this.ara = true; }
    this.sonD = d; return d;
  }
  temizle() { this.b.clear(); this.kod.clear(); this.kuyruk.length = 0; this.ara = false; this.teker = 0; this.vur = 0; this.sonD = 0; }
}
