// Harita ekranı ile dünya arasındaki tek eşleme: çizim, imleç ve testler bunu kullanır. Kuzey (−z) hep yukarıdadır, doğu (+x) sağda.
// S: {x0, x1, z0, z1} dünya sınırı (m) · px: haritanın ekrandaki eni (CSS pikseli) · kat: yakınlaştırma, ox / oz: sol üst köşenin dünya yeri
export class Esleme {
  constructor(S, px) { this.S = S; this.kat = 1; this.ox = S.x0; this.oz = S.z0; this.boyut(px); }
  boyut(px) { this.px = px; this.boy = px * (this.S.z1 - this.S.z0) / (this.S.x1 - this.S.x0); this.k0 = px / (this.S.x1 - this.S.x0); }
  get k() { return this.k0 * this.kat; } // 1 m kaç CSS pikseli
  X(x) { return (x - this.ox) * this.k; }
  Z(z) { return (z - this.oz) * this.k; }
  dunya(ex, ez) { return [ex / this.k + this.ox, ez / this.k + this.oz]; }
  sinirla(x, z) { const S = this.S; return [Math.max(S.x0, Math.min(S.x1, x)), Math.max(S.z0, Math.min(S.z1, z))]; }
  // Yakınlaştırırken (x, z) noktası ekranda yerinde kalır
  yaklas(kat, x, z) { const ex = this.X(x), ez = this.Z(z); this.kat = Math.max(1, Math.min(3, kat)); this.ox = x - ex / this.k; this.oz = z - ez / this.k; this.kirp(); }
  // Yakınken imleç kenara yaklaşınca harita kayar
  izle(x, z) { const p = Math.min(70, this.px * 0.12) / this.k, w = this.px / this.k, h = this.boy / this.k; this.ox = Math.min(x - p, Math.max(x + p - w, this.ox)); this.oz = Math.min(z - p, Math.max(z + p - h, this.oz)); this.kirp(); }
  kirp() { const S = this.S; this.ox = Math.max(S.x0, Math.min(S.x1 - this.px / this.k, this.ox)); this.oz = Math.max(S.z0, Math.min(S.z1 - this.boy / this.k, this.oz)); }
}
// Bakış değişimini (radyan) fare pikseline geri çevirir: harita imleci oyun hassasiyetinden etkilenmez, masaüstü imleci gibi 1:1 gider
export const RADPX = 0.07 * Math.PI / 180;
export const farePikseli = (dyaw, dpitch, hassasiyet, ters = false) => { const k = Math.max(1e-6, hassasiyet * RADPX); return [-dyaw / k, -dpitch / k * (ters ? -1 : 1)]; };
