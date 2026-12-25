// Vektör'ün Uzak El işareti: bakılan silah alınabiliyorsa çevresinde köşeli çerçeve ve el simgesi, dolarken halka. Yazı yok.
const STIL = '.uze{position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px 0 0 -27px;pointer-events:none;z-index:9;display:none;color:#c9a6ff}.uze.ac{display:block}.uze svg{position:absolute;inset:0;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 3px #000)}.uze u{position:absolute;inset:4px;border-radius:50%;display:none;background:conic-gradient(currentColor var(--p,0%),#ffffff2e 0);-webkit-mask:radial-gradient(circle,transparent 19px,#000 19.5px);mask:radial-gradient(circle,transparent 19px,#000 19.5px)}.uze.dolar{color:#aeb9bd}.uze.dolar u,.uze.ceker u{display:block}.uze.dolar .k,.uze.ceker .k{display:none}.uze.ceker{color:#fff}.uze.red{color:#ff4a3d;animation:uzr .4s linear}@keyframes uzr{0%,100%{margin-left:-27px}25%,65%{margin-left:-33px}45%,85%{margin-left:-21px}}';
export class UzakEl {
  constructor() {
    const e = this.e = document.createElement('div'); e.className = 'uze'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'Uzaktan alınabilir silah');
    e.innerHTML = '<style>' + STIL + '</style><u></u><svg viewBox="0 0 54 54"><path class="k" d="M6 16V6h10M38 6h10v10M48 38v10H38M16 48H6V38"/><path d="M20 30v-9a2 2 0 0 1 4 0v7M24 27v-9a2 2 0 0 1 4 0v9M28 27v-8a2 2 0 0 1 4 0v9M32 28v-5a2 2 0 0 1 4 0v8c0 5-3 8-8 8-4 0-6-2-8-5l-3-5c-1-2 1-4 3-2z"/></svg>'; document.body.append(e); this.u = e.querySelector('u'); this.son = '';
  }
  // q: null ya da {x, y: ekran pikseli, bekler: 0..1 dolan bekleme (1 = hazır), ceker: 0..1 ya da null}
  guncelle(q) {
    const s = 'uze' + (q ? ' ac' + (q.ceker != null ? ' ceker' : q.bekler < 1 ? ' dolar' : '') : '') + (performance.now() < (this.redT || 0) ? ' red' : ''); if (s !== this.son) this.e.className = this.son = s; if (!q) return;
    this.e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; this.u.style.setProperty('--p', Math.round((q.ceker ?? q.bekler) * 100) + '%');
  }
  ret() { this.redT = performance.now() + 420; }
}
