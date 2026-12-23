// Dürbün katmanı: karartılmış çerçeve + silaha özgü çapraz çizgi (SVG). Yalnız dürbün açıkken çizilir.
const cz = (x0, y0, x1, y1, k = '') => '<path class="' + k + '" d="M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1 + '"/>', U = (a, r) => [(Math.cos(a) * r).toFixed(2), (Math.sin(a) * r).toFixed(2)];
const cent = (n, r0, r1, f = () => '') => Array.from({ length: n }, (_, i) => cz(...U(i / n * Math.PI * 2, r0), ...U(i / n * Math.PI * 2, r1 + (i % (n / 12) ? 0 : 3)), f(i))).join('');
const CIZGI = {
  // Rasıt: pirinç saha teleskobu; ince artı, yatayda mil çentikleri, dış bölmeli çember
  rasit: () => cz(-96, 0, -5, 0) + cz(5, 0, 96, 0) + cz(0, -96, 0, -5) + cz(0, 5, 0, 96) + [-60, -45, -30, -15, 15, 30, 45, 60].map((x) => cz(x, -2, x, 2) + cz(-1.6, x, 1.6, x)).join('') + '<circle r="91" class="p"/><circle r="0.7" class="n"/>' + cent(72, 91, 94, () => 'p'),
  // Kutup: sekiz köşeli yıldız pusulası; ortada boşluklu ince artı
  kutup: () => cz(-97, 0, -9, 0) + cz(9, 0, 97, 0) + cz(0, 9, 0, 97) + '<path class="n" d="M0-3 .8-.8 3 0 .8.8 0 3-.8.8-3 0-.8-.8z"/>' + [0, 1, 2, 3].map((i) => '<path class="d" transform="rotate(' + i * 90 + ')" d="M0-97 3.4-84 0-72-3.4-84z"/>').join('') + [0, 1, 2, 3].map((i) => '<path class="s" transform="rotate(' + (45 + i * 90) + ')" d="M0-95 2.2-87 0-80-2.2-87z"/>').join('') + '<circle r="84" class="s"/>' + cent(96, 95, 97, () => 's') + [20, 34, 48].map((y, i) => cz(-7 + i * 2, y, 7 - i * 2, y)).join(''),
  // Zenit: gözlemevi okülerinin meridyen yayları; kalın kollar, ince merkez, uzaklık basamakları
  zenit: () => cz(-97, 0, -30, 0, 'k') + cz(30, 0, 97, 0, 'k') + cz(0, 30, 0, 97, 'k') + cz(-30, 0, -2.5, 0) + cz(2.5, 0, 30, 0) + cz(0, 2.5, 0, 30) + cz(0, -30, 0, -2.5) + '<circle r="0.55" class="n"/>' + [34, 60].map((r) => '<path class="s" d="M' + U(-2.5, r).join(' ') + 'A' + r + ' ' + r + ' 0 0 1 ' + U(-0.64, r).join(' ') + '"/>').join('') + [0, 1, 2, 3, 4].map((i) => { const a = -2.5 + i * 0.465; return cz(...U(a, 60), ...U(a, i % 2 ? 63 : 66), 's'); }).join('') + [8, 14, 20, 26].map((y, i) => cz(-4 + i * 0.7, y, 4 - i * 0.7, y)).join('') + '<circle r="95" class="p"/>' + cent(60, 92, 95, () => 'p'),
};
export class Durbun {
  constructor(e) { this.e = e; e.className = 'durbun'; this.ad = null; this.o = -1; }
  guncelle(w, S) {
    const v = S.nisan?.tur === 'durbun', o = v ? Math.round(Math.max(0, Math.min(1, (w.nisan - 0.7) / 0.3)) * 20) / 20 : 0;
    // ağır sürgülü tüfek: atışta göz mercekten kaçar (kararma + bulanıklık), 0,6 sn'de geri oturur
    const kk = o > 0.5 && S.tur === 'surgu' && w.atistan < 0.6 ? Math.round((1 - w.atistan / 0.6) ** 2 * 40) / 40 : 0;
    if (kk !== (this.kk || 0)) { this.kk = kk; if (!this.kar) { this.kar = document.createElement('div'); this.kar.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 58%,#0006 0,#000e 38%,#000 60%)'; this.e.parentNode.insertBefore(this.kar, this.e.nextSibling); } this.kar.style.opacity = Math.min(0.9, kk * 1.15); this.kar.style.backdropFilter = kk > 0.08 ? 'blur(' + (kk * 7).toFixed(1) + 'px)' : ''; }
    if (o !== this.o) { this.o = o; this.e.style.opacity = o; this.e.style.visibility = o ? 'visible' : 'hidden'; this.e.parentNode.classList.toggle('durbunde', o > 0.5); } if (!o) return;
    if (this.ad !== w.elde) { this.ad = w.elde; this.e.innerHTML = '<i></i><svg viewBox="-100 -100 200 200" class="' + w.elde + '">' + CIZGI[w.elde]() + '</svg><b></b>'; this.z = null; }
    const z = w.zum.toFixed(1).replace('.', ',') + '×'; if (this.z !== z) { this.z = z; this.e.lastChild.textContent = z; }
  }
}
