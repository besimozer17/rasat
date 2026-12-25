// Hile: düşmanlar duvar arkasından görünür. Görünmeyen her düşmanın yerine ekranda ince bir insan çizgisi durur (three sahnesine dokunmaz).
const SEKIL = '<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 2a7 7 0 0 1 7 7a7.500 7.500 0 0 1-3 6l1 3 8 3 3 21-3 9-3-1 1-9-3-9-1 20 2 23-1 23h-6l-1-22-1-14-1 14-1 22h-6l-1-23 2-23-1-20-3 9 1 9-3 1-3-9 3-21 8-3 1-3a7.500 7.500 0 0 1-3-6a7 7 0 0 1 7-7z"/></svg>';
export class DuvarArdi {
  constructor(kok) { this.e = document.createElement('div'); this.e.className = 'duvar-ardi'; kok.prepend(this.e); this.l = new Map(); }
  // liste: [{no, p: [x, y, z] ayak, boy, gorunur}] · izdus(p) -> ekran ortasına göre [px, px] | null
  guncelle(liste, izdus) {
    const kalan = new Set();
    for (const q of liste) {
      if (q.gorunur) continue; const a = izdus(q.p), b = izdus([q.p[0], q.p[1] + q.boy, q.p[2]]); if (!a || !b) continue; const h = Math.max(10, a[1] - b[1]); if (Math.abs(a[0]) > innerWidth || h > innerHeight * 3) continue;
      let e = this.l.get(q.no); if (!e) { e = document.createElement('i'); e.innerHTML = SEKIL; this.e.append(e); this.l.set(q.no, e); }
      kalan.add(q.no); e.style.cssText = 'display:block;width:' + (h * 0.4).toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;transform:translate(' + (a[0] - h * 0.2).toFixed(1) + 'px,' + (a[1] - h).toFixed(1) + 'px)';
    }
    for (const [no, e] of this.l) if (!kalan.has(no)) { e.remove(); this.l.delete(no); }
  }
}
