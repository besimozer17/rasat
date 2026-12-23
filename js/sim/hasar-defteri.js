// HASAR DEFTERİ: ölüm kartının ve istatistiğin tek kaynağı. Yalnız dünyanın 'hasar' olaylarını okur; o olayın 'miktar'ı can + kalkandan
// GERÇEKTEN düşen puandır (taşan, donmuşa vuran ya da hostun saymadığı mermi yoktur). Ağ maçında olaylar hosttan gelir.
// Her kayıt bir rakibin BİR canıdır: rakip ölünce, dirilince ya da geri dönünce yeni kayıt açılır. İyileşmeyen rakipte n en çok 150'dir.
export class HasarDefteri {
  constructor(ben = 1) { this.ben = ben; this.sifirla(); }
  sifirla() { this.verilen = []; this.alinan = new Map(); this.acik = new Map(); }
  // l: bir adımın dünya olayları · rakip(no) -> bool. Dönen: bu adımda verdiğin hasar, rakip başına toplu [{no, n, bolge, tur, kalkan}] (saçmalar tek satır)
  isle(l, rakip = () => true) {
    const adim = new Map(), gelen = new Set();
    for (const e of l) {
      if (e.tip === 'oldu') { const k = this.acik.get(e.oyuncu); if (k) { k.oldu = true; this.acik.delete(e.oyuncu); } continue; }
      if (e.tip === 'dirildi' || e.tip === 'geriDondu') { this.acik.delete(e.oyuncu); continue; }
      if (e.tip !== 'hasar' || !(e.miktar > 0)) continue;
      if (e.oyuncu === this.ben) { let k = this.alinan.get(e.kaynak); if (!k) this.alinan.set(e.kaynak, (k = { n: 0, isabet: 0 })); k.n += e.miktar; if (!gelen.has(e.kaynak)) { gelen.add(e.kaynak); k.isabet++; } continue; }
      if (e.kaynak !== this.ben || !rakip(e.oyuncu)) continue;
      let k = this.acik.get(e.oyuncu); if (!k) { k = { no: e.oyuncu, n: 0, isabet: 0, oldu: false }; this.acik.set(e.oyuncu, k); this.verilen.push(k); }
      let a = adim.get(e.oyuncu); if (!a) { adim.set(e.oyuncu, (a = { no: e.oyuncu, n: 0, bolge: e.bolge, tur: e.tur, kalkan: false })); k.isabet++; }
      k.n += e.miktar; a.n += e.miktar; if (e.bolge === 'kafa') a.bolge = 'kafa'; a.kalkan ||= e.kalkan > 0;
    }
    return [...adim.values()];
  }
  get verdi() { return this.verilen.reduce((a, k) => a + k.n, 0); }
  get aldi() { let n = 0; for (const k of this.alinan.values()) n += k.n; return n; }
  // Ölüm kartı: seni düşürenle aranızdaki hasar ayrı, bütün rakipler kişi kişi
  ozet(katil = 0) {
    const son = this.verilen.findLast((k) => k.no === katil), al = katil ? this.alinan.get(katil) : null, /* Nova, düşme: karşılıklı hasar yok */ liste = this.verilen.map((k) => ({ ...k, n: Math.round(k.n) }));
    return { aldi: Math.round(this.aldi), verdi: liste.reduce((a, k) => a + k.n, 0), katilden: Math.round(al?.n || 0), katilIsabet: al?.isabet || 0, katile: son && !son.oldu ? Math.round(son.n) : 0, liste };
  }
}
