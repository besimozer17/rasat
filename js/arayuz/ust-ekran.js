// Lobinin üstünde açılan tek ekran ('ayar' | 'secim'). Oda olayları bundan bağımsız işler; ekran bağlantıya dokunmaz.
// ac(ad, kur): kur(bit) ekranı kurar ve {kapat()} döner (söz de olabilir); ekran kendi kapanınca bit() çağırır. kurulurken kapat() gelirse geç gelen ekran hemen kapatılır.
export class UstEkran {
  constructor(degis = () => {}) { this.degis = degis; this.ad = null; this.k = null; this.no = 0; }
  async ac(ad, kur) {
    this.kapat(); const no = ++this.no; this.ad = ad; this.degis(ad); const bit = () => { if (this.no !== no || !this.ad) return; this.ad = this.k = null; this.degis(null, ad); };
    let k; try { k = await kur(bit); } catch (e) { bit(); throw e; } if (this.no !== no || !this.ad) { k?.kapat(); return null; } return this.k = k;
  }
  kapat() { if (!this.ad) return; const k = this.k, ad = this.ad; this.no++; this.ad = this.k = null; k?.kapat(); this.degis(null, ad); }
}
