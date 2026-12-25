// Isınma: ilk kullanımda takılma yaratan işler (gölgelendirici derleme, örgü kurma, dokuyu ve örgüyü ekran kartına yükleme) menüde, yükleme perdesinde
// ve alım evresinde, kare başına küçük dilimlerle önceden yapılır. Görüntüye hiçbir şey eklemez: ısınma çizimi tuvalin köşesindeki 8x8 piksele gider, asıl kare onu hemen örter.
//   const i = new Isinma(renderer);  i.ekle(function* () { ...; yield; ... })  her karede (asıl çizimden ÖNCE) i.kare(ms)  ·  await i.bitir(enCokMs)
const BOS = Object.freeze([]), simdi = () => performance.now(), malzemeler = (m) => (Array.isArray(m) ? m : [m]);
const cizilir = (o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.geometry;
export class Isinma {
  constructor(r) { this.r = r; this.sira = []; this.is = null; this.bekler = false; this.gorulen = new WeakMap(); this.cizilen = new Set(); this.ozet = { adim: 0, sure: 0, bekleme: 0, enUzun: 0, uzunlar: [] }; }
  get bos() { return !this.is && !this.sira.length; }
  ekle(uret, one = false) { this.sira[one ? 'unshift' : 'push'](uret); }
  temizle() { this.sira.length = 0; }
  // Dilim: bütçe dolana dek küçük adımlar. Söz (derleme, işçi) veren adım bitene dek öteki kareler boş geçer
  kare(butce) {
    if (this.bos || this.bekler) return; const t0 = simdi(); let n = 0;
    while (simdi() - t0 < butce && !this.bekler) {
      if (!this.is) { const f = this.sira.shift(); if (!f) break; this.is = f(); }
      let q; const t = simdi(); try { q = this.is.next(); } catch (e) { console.warn('Isınma adımı atlandı:', e); this.is = null; continue; } { const z = this.ozet, u = simdi() - t; z.adim++; z.sure += u; if (u > z.enUzun) z.enUzun = u; if (u > 25) z.uzunlar.push(Math.round(u)); } n++;
      if (q.done) this.is = null; else if (q.value?.then) { this.bekler = true; const b = simdi(), son = () => { this.bekler = false; this.ozet.bekleme += simdi() - b; }; q.value.then(son, son); }
    }
  }
  // Kuyruk boşalana dek bekler; sekme gizliyse (kare akmaz) ya da süre dolarsa bırakır, kalanı arka planda sürer
  async bitir(enCok = 6000, ilerle) { const t0 = simdi(); while (!this.bos && simdi() - t0 < enCok && !globalThis.document?.hidden) { ilerle?.(simdi() - t0); await new Promise((f) => setTimeout(f, 16)); } return simdi() - t0; }

  // Sahnenin (ya da kokler'in) henüz çizilmemiş bütün parçaları, gizli olanlar da: önce programlar koşut derlenir, sonra parça parça çizilir
  *hazirla(sahne, kam, kokler = [sahne]) {
    const L = [], isik = []; sahne.traverseVisible((o) => { if (o.isLight) isik.push(o); });
    for (const k of kokler) k.traverse((o) => {
      if (!cizilir(o)) return; const a = (o.isSkinnedMesh ? 's' : o.isInstancedMesh ? (o.instanceColor ? 'r' : 'i') : 'm') + o.geometry.id + '|' + malzemeler(o.material).map((m) => m.id).join(); if (this.gorulen.get(o) === a) return; this.gorulen.set(o, a);
      if (this.cizilen.has(a)) return; this.cizilen.add(a); L.push(o);
    });
    if (!L.length) return; const mal = new Set();
    for (let i = 0; i < L.length;) { const l = []; for (; i < L.length && l.length < 3; i++) if (malzemeler(L[i].material).some((m) => !mal.has(m.id + (L[i].isSkinnedMesh ? 's' : L[i].isInstancedMesh ? 'i' : '')))) { l.push(L[i]); for (const m of malzemeler(L[i].material)) mal.add(m.id + (L[i].isSkinnedMesh ? 's' : L[i].isInstancedMesh ? 'i' : '')); } if (!l.length) break; this.derle(l, sahne, kam); yield; }
    yield this.derlendi(L);
    for (let i = 0; i < L.length; i += 2) { this.ciz(L.slice(i, i + 2), sahne, kam, isik); yield; }
  }
  derle(l, sahne, kam) { this.r.compile({ traverse: (f) => l.forEach(f), traverseVisible() {} }, kam, sahne); }
  async derlendi(l) { const t0 = simdi(), P = this.r.properties, hazir = (o) => malzemeler(o.material).every((m) => [...(P.get(m).programs?.values() ?? [])].every((p) => p.isReady())); let k = l; while ((k = k.filter((o) => !hazir(o))).length && simdi() - t0 < 15000) await new Promise((f) => setTimeout(f, 12)); }
  ciz(l, sahne, kam, isik) {
    const r = this.r, c = sahne.children, oto = sahne.matrixWorldAutoUpdate, eski = l.map((o) => [o, o.visible, o.frustumCulled, o.children, o.count]), p = r.getPixelRatio(), W = r.domElement.width / p, H = r.domElement.height / p;
    try { for (const o of l) { o.visible = true; o.frustumCulled = false; o.children = BOS; if (o.isInstancedMesh && !o.count) o.count = 1; } sahne.children = [...isik, ...l]; sahne.matrixWorldAutoUpdate = false; r.setRenderTarget(null); r.setViewport(0, 0, 8 / p, 8 / p); r.render(sahne, kam); }
    finally { sahne.children = c; sahne.matrixWorldAutoUpdate = oto; for (const [o, v, f, k, n] of eski) { o.visible = v; o.frustumCulled = f; o.children = k; if (o.isInstancedMesh) o.count = n; } r.setViewport(0, 0, W, H); }
  }
}
