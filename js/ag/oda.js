// ODA DURUMU: lobinin saf kuralları (takım, karakter, hazır, ayar, maç kadrosu). Ağ ve DOM bilmez; yalnız host değiştirir, herkes ozet() görür.
import { rastgele, karma } from '../sim/rastgele.js';
import { VARSAYILAN_HARITA, haritaVar } from '../sim/harita-veri.js';
import { hileTemizle, hileVarsayilan } from '../sim/hile.js';

export const ZORLUK = ['kolay', 'orta', 'zor'], UZUNLUK = [5, 13], TARAF = ['a', 'b', 'rastgele'], KOPAN = ['bot', 'bekle'], SES = ['herkes', 'takim'], AZAMI_BOY = 5;
export const varsayilanAyar = () => ({ harita: VARSAYILAN_HARITA, kazan: 13, saldiran: 'rastgele', kopan: 'bot', ses: 'herkes', hile: hileVarsayilan(), takim: { a: { boy: 5, doldur: true, bot: 0, zorluk: 'orta' }, b: { boy: 5, doldur: true, bot: 0, zorluk: 'orta' } } });
const tam = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

export class Oda {
  constructor({ kod, karakterler }) { Object.assign(this, { kod, karakterler, evre: 'lobi', ayar: varsayilanAyar(), uyeler: [], sayac: 0 }); } // evre: lobi | macta
  uye(id) { return this.uyeler.find((u) => u.id === id); }
  takimda(t) { return this.uyeler.filter((u) => u.takim === t); }
  botSayisi(t) { const q = this.ayar.takim[t], bos = Math.max(0, q.boy - this.takimda(t).length); return q.doldur ? bos : Math.min(q.bot, bos); }
  // Yeni gelen az kişili takıma girer; iki takım da doluysa takımsız bekler. null: oda dolu
  ekle({ ad, host = false }) {
    if (this.uyeler.length >= 10) return null; const u = { id: ++this.sayac, ad: this.tekAd(ad), takim: null, karakter: null, hazir: false, host, bagli: true, ping: 0 }; this.uyeler.push(u);
    for (const t of ['a', 'b'].sort((x, y) => this.takimda(x).length - this.takimda(y).length)) if (this.takimSec(u.id, t)) break; return u;
  }
  tekAd(ad) { ad = ad || 'Oyuncu'; let s = ad, i = 2; while (this.uyeler.some((u) => u.ad === s)) s = ad.slice(0, 13) + ' ' + i++; return s; }
  cikar(id) { this.uyeler = this.uyeler.filter((u) => u.id !== id); }
  takimSec(id, t) { // true: değişti. Karakteri yeni takımda alınmışsa seçim düşer
    const u = this.uye(id); if (!u || this.evre !== 'lobi' || (t !== 'a' && t !== 'b') || u.takim === t || this.takimda(t).length >= this.ayar.takim[t].boy) return false;
    if (this.takimda(t).some((q) => q.karakter && q.karakter === u.karakter)) u.karakter = null; u.takim = t; u.hazir = false; return true;
  }
  karakterSec(id, k) { const u = this.uye(id); if (!u || this.evre !== 'lobi' || !this.karakterler.includes(k) || this.uyeler.some((q) => q !== u && q.takim === u.takim && q.karakter === k)) return false; u.karakter = k; return true; }
  hazirSec(id, v) { const u = this.uye(id); if (!u || this.evre !== 'lobi' || (v && !u.takim)) return false; u.hazir = !!v; return true; }
  // Kısmi ayar; geçersiz alan yok sayılır. Takım boyu içerideki kişi sayısının altına inmez.
  ayarla(a = {}) {
    if (this.evre !== 'lobi') return false; const s = this.ayar;
    if (haritaVar(a.harita)) s.harita = a.harita; if (UZUNLUK.includes(a.kazan)) s.kazan = a.kazan; if (TARAF.includes(a.saldiran)) s.saldiran = a.saldiran; if (KOPAN.includes(a.kopan)) s.kopan = a.kopan; if (SES.includes(a.ses)) s.ses = a.ses; if (a.hile) s.hile = hileTemizle(a.hile, s.hile);
    for (const t of ['a', 'b']) { const q = a.takim?.[t], h = s.takim[t]; if (!q) continue; if (tam(q.boy, 1, AZAMI_BOY)) h.boy = Math.max(q.boy, this.takimda(t).length); if (typeof q.doldur === 'boolean') h.doldur = q.doldur; if (tam(q.bot, 0, AZAMI_BOY)) { h.bot = q.bot; h.doldur = false; } if (ZORLUK.includes(q.zorluk)) h.zorluk = q.zorluk; }
    return true;
  }
  // Başlatma engeli (Türkçe) ya da null
  engel() {
    const bekleyen = this.uyeler.filter((u) => !u.host && u.bagli && !u.hazir), kopuk = this.uyeler.find((u) => !u.bagli), takimsiz = this.uyeler.find((u) => !u.takim);
    if (this.evre !== 'lobi') return 'Maç sürüyor.'; if (kopuk) return kopuk.ad + ' bağlantısını yitirdi: dönmesini bekle ya da odadan çıkar.'; if (takimsiz) return takimsiz.ad + ' henüz takım seçmedi.';
    for (const t of ['a', 'b']) if (!this.takimda(t).length && !this.botSayisi(t)) return (t === 'a' ? 'Mavi' : 'Kızıl') + ' takım boş: bir oyuncu geçsin ya da bot ekle.';
    return bekleyen.length ? 'Hazır olması beklenen: ' + bekleyen.map((u) => u.ad).join(', ') : null;
  }
  // Maç kadrosu. Host hep 1 numara ve 'dost' takımdadır; numaralar aralıksızdır (arayüz buna güvenir).
  kadro(tohum) {
    const h = this.uyeler.find((u) => u.host), r = rastgele(karma(tohum, 77)), l = [], dolu = { a: new Set(), b: new Set() }, hangi = (t) => (t === h.takim ? 'dost' : 'dusman');
    for (const u of this.uyeler) if (u.karakter) dolu[u.takim].add(u.karakter);
    const sec = (t) => { const bos = this.karakterler.filter((k) => !dolu[t].has(k)), k = bos[Math.floor(r() * bos.length)] || this.karakterler[0]; dolu[t].add(k); return k; };
    for (const u of [h, ...this.uyeler.filter((q) => q !== h)]) l.push({ uye: u.id, ad: u.ad, takim: hangi(u.takim), karakter: u.karakter || sec(u.takim) });
    for (const t of ['a', 'b']) for (let i = this.botSayisi(t); i > 0; i--) l.push({ uye: null, takim: hangi(t), karakter: sec(t), zorluk: this.ayar.takim[t].zorluk });
    l.forEach((q, i) => { q.no = i + 1; }); const s = this.ayar.saldiran === 'rastgele' ? (r() < 0.5 ? 'a' : 'b') : this.ayar.saldiran;
    return { kadro: l, saldiran: hangi(s) };
  }
  ozet() { return { kod: this.kod, evre: this.evre, ayar: this.ayar, bot: { a: this.botSayisi('a'), b: this.botSayisi('b') }, engel: this.engel(), uyeler: this.uyeler.map((u) => ({ ...u })) }; }
}
