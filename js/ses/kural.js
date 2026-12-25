// SES KURALLARI: saf hesap (WebAudio ve DOM yok). Hangi olay hangi sesi çalar, ne kadar uzaktan duyulur, kim kimin önüne geçer.
// Sayıların kaynağı: replica/ses-tasarimi.md. Testler: testler/ses-kural.test.js
export const kis = (v, a, b) => Math.max(a, Math.min(b, v));

// yakin: buraya dek tam düzey · menzil: burada tam sessiz · us: aradaki eğri (küçük = uzakta da duyulur) · tav: menzilden bağımsız taban
// duvar: arada duvar varken düzey çarpanı · boguk: duvar arkası alçak geçiren (Hz) · onc: öncelik (kanal doluysa düşük olan susar) · yanki: gönderme payı
export const KATEGORI = {
  nova: { yakin: 6, menzil: 90, us: 1.3, tav: 0.22, duvar: 0.8, boguk: 2400, onc: 9, yanki: 0.35 },
  novaCoz: { yakin: 500, menzil: 501, us: 1, tav: 1, duvar: 1, boguk: 20000, onc: 10, yanki: 0.12, havasiz: true }, // çözme başlangıcı: haritanın her yerinde aynı düzey; yalnız yönü (Nova'nın yeri) kalır
  ayak: { yakin: 4, menzil: 30, us: 1.15, tav: 0, duvar: 0.62, boguk: 1150, onc: 8, yanki: 0.1 },
  olum: { yakin: 5, menzil: 45, us: 1.4, tav: 0, duvar: 0.65, boguk: 1100, onc: 7, yanki: 0.25 },
  yetenek: { yakin: 5, menzil: 45, us: 1.4, tav: 0, duvar: 0.65, boguk: 900, onc: 6, yanki: 0.25 },
  kepenk: { yakin: 9, menzil: 85, us: 1.25, tav: 0, duvar: 0.75, boguk: 1700, onc: 8, yanki: 0.35 }, // düğmeli kapı: ağır, uzaktan duyulur
  silah: { yakin: 5, menzil: 110, us: 1.7, tav: 0.06, duvar: 0.62, boguk: 950, onc: 6, yanki: 0.5 },
  sessizSilah: { yakin: 3, menzil: 26, us: 1.5, tav: 0, duvar: 0.55, boguk: 800, onc: 6, yanki: 0.15 },
  el: { yakin: 3, menzil: 16, us: 1.3, tav: 0, duvar: 0.55, boguk: 1100, onc: 5, yanki: 0.1 }, // dolum, bıçak, düşen silah
  isabet: { yakin: 3, menzil: 32, us: 1.6, tav: 0, duvar: 0.5, boguk: 900, onc: 3, yanki: 0.2 },
  ufak: { yakin: 1.5, menzil: 10, us: 1.4, tav: 0, duvar: 0.4, boguk: 900, onc: 1, yanki: 0.05 }, // kovan
};
export const kategori = (ad) => KATEGORI[ad] || KATEGORI.isabet;

// Uzaklıkla düzey 0..1
export function duzey(kat, u) { const k = kategori(kat); if (u <= k.yakin) return 1; if (u >= k.menzil) return k.tav; return Math.max(k.tav, (1 - (u - k.yakin) / (k.menzil - k.yakin)) ** k.us); }
// Havanın tizi yutması: süzgeç frekansı (Hz). engel 0..1: duvar arkası payı
export function tizlik(kat, u, engel = 0) { const hava = kategori(kat).havasiz ? 20000 : kis(20000 * Math.exp(-u / 42), 2200, 20000), b = kategori(kat).boguk; return Math.round(Math.exp(Math.log(hava) * (1 - engel) + Math.log(Math.min(hava, b)) * engel)); }
export function engelDuzeyi(kat, engel = 0) { return 1 - (1 - kategori(kat).duvar) * engel; }
// Silah: yakın sürümden uzak sürüme eşit güçle geçiş; uzak katman sesin yol süresi kadar gecikir
export function yakinUzak(u) { const f = kis((u - 14) / 38, 0, 1) * Math.PI / 2; return { yakin: Math.cos(f), uzak: Math.sin(f), gecikme: Math.min(0.25, u / 343) }; }

// Engel payı: doğrudan görüş varsa 0; siperin üstünden ya da yanından yol varsa 0,5; yoksa 1
export function engelPayi(a, b, goruyor) {
  const dx = b[0] - a[0], dz = b[2] - a[2], u = Math.hypot(dx, dz); if (u < 1.2 || goruyor(a, b)) return 0;
  const nx = -dz / u * 1.6, nz = dx / u * 1.6, ust = 1.5; for (const [x, y, z] of [[0, ust, 0], [nx, 0, nz], [-nx, 0, -nz]]) if (goruyor(a, [b[0] + x, b[1] + y, b[2] + z]) && goruyor([b[0] + x, b[1] + y, b[2] + z], b)) return 0.5; return 1;
}
// Ortamın açıklığı 0 (oda) .. 1 (meydan): tavan yüksekliği + çevre duvarlarının uzaklığı. isinlar: yatay uzaklıklar (m); tavan: m ya da Infinity
export function aciklik(isinlar, tavan) { const o = isinlar.reduce((a, b) => a + Math.min(b, 25), 0) / (isinlar.length || 1), yan = kis((o - 3) / 12, 0, 1), ust = tavan > 12 ? 1 : kis((tavan - 2.5) / 9.5, 0, 0.5); return kis(0.35 * yan + 0.65 * ust, 0, 1); }

// --- ayak sesi. kim: ben | dost | dusman
const AYAK_GUC = { ben: 0.13, dost: 0.27, dusman: 0.52 }, ZEMIN = { tas: 'tas', siva: 'tas', karo: 'karo', cakil: 'cakil', ahsap: 'ahsap', metal: 'metal', kapi: 'ahsap' };
export const zeminSesi = (m) => ZEMIN[m] || 'tas';
export const adimSesi = (zemin, kim) => ({ ad: 'adim_' + zeminSesi(zemin), guc: AYAK_GUC[kim] ?? AYAK_GUC.dusman, kat: 'ayak', oyna: 0.06 });
export function inisSesi(hiz, kim) { const g = kis((hiz - 1.5) / 7, 0, 1); return g <= 0.02 ? null : { ad: 'inis', guc: (0.35 + 0.65 * g) * (kim === 'ben' ? 0.45 : kim === 'dost' ? 0.55 : 1), kat: 'ayak', oyna: 0.05 }; }

// --- vuran kişinin geri bildirimi: kafa > kalkan > bölge; kırılma ve öldürme ayrı katman. [ad, güç, gecikme sn]
export function vurusSesleri({ bolge = 'govde', kalkan = false, kirildi = false }) { const l = [bolge === 'kafa' ? ['vurKafa', 1.05, 0.018] : kalkan ? ['vurKalkan', 0.65, 0.012] : [bolge === 'bacak' ? 'vurBacak' : 'vurGovde', 0.75, 0.012]]; if (bolge === 'kafa' && kalkan) l.push(['vurKalkan', 0.3, 0.018]); if (kirildi) l.push(['kalkanKir', 0.6, 0.03]); return l; }
// Öldürme onayı: seri 1..5 basamak, 5'ten sonrası 5'te kalır; kafadan ise metal katman; takım silme 5. basamağın üstüne
export function oldurmeSesleri({ seri = 1, kafa = false, silindi = false }) { const n = kis(Math.round(seri), 1, 5), l = [['oldur' + n, 0.72, 0.05]]; if (kafa) l.push(['oldurKafa', 0.42, 0.06]); if (silindi) l.push(['takimSil', 0.62, 0.42]); return l; }
// Vurulan kişinin duyduğu
export function hasarSesleri({ kafa = false, kalkan = false, miktar = 20, kirildi = false }) { const g = kis(0.55 + miktar / 160, 0.55, 1), l = kafa ? [['hasarKafa', g, 0]] : kalkan ? [['hasarKalkan', g * 0.85, 0]] : [['hasar', g, 0]]; if (kirildi) l.push(['kalkanKir', 0.55, 0.02]); return l; }
// Nova bibi: hızlandıkça tizleşir (saniyede 1, 2, 4, 8)
export const bipPerde = (hiz) => 1 + 0.06 * Math.log2(Math.max(1, hiz)) * 2;

// Aynı anda çalan ses sınırı: doluysa en düşük öncelikli (eşitse en kısık, sonra en eski) susar; yeni gelen ondan önemsizse hiç başlamaz
export class SesHavuzu {
  constructor(azami = 40) { this.azami = azami; this.l = []; }
  temizle(t) { this.l = this.l.filter((s) => s.son > t); }
  iste(s, t) { this.temizle(t); let at = null; if (this.l.length >= this.azami) { at = this.l.reduce((a, b) => (b.onc < a.onc || (b.onc === a.onc && b.guc < a.guc) ? b : a)); if (at.onc > s.onc || (at.onc === s.onc && at.guc >= s.guc)) return { olur: false, at: null }; this.l.splice(this.l.indexOf(at), 1); } this.l.push(s); return { olur: true, at }; }
}

// KONUŞMA SIRASI: aynı anda tek ses. Öncelik 1 (sohbet) .. 5 (raunt sonucu). En az 2 basamak önemli olan araya girer;
// kalan bekler, süresi geçerse düşer. Aynı kişi ve aynı tür kısa arayla yinelenmez.
export const KONUSMA = { kisiAra: 5, turAra: 3, bekleme: { 1: 0, 2: 0.6, 3: 1.6, 4: 3.5, 5: 6 }, ara: 0.12 };
export class KonusmaSirasi {
  constructor() { this.simdi = null; this.bekleyen = []; this.kisi = new Map(); this.tur = new Map(); }
  // q: {kim, tur, metin, oncelik, sure}. Dönen: 'basla' | 'kes' (çalanı kesip başlar) | 'bekle' | 'at'
  iste(q, t) {
    if (q.oncelik < 4) { if (t - (this.kisi.get(q.kim) ?? -99) < KONUSMA.kisiAra || t - (this.tur.get(q.tur) ?? -99) < KONUSMA.turAra) return 'at'; }
    if (!this.simdi || this.simdi.son <= t) { this.baslat(q, t); return 'basla'; }
    if (q.oncelik >= this.simdi.oncelik + 2) { this.baslat(q, t); return 'kes'; }
    if (!KONUSMA.bekleme[q.oncelik]) return 'at'; this.bekleyen = this.bekleyen.filter((b) => b.tur !== q.tur); this.bekleyen.push({ ...q, gec: t + KONUSMA.bekleme[q.oncelik] }); return 'bekle';
  }
  baslat(q, t) { this.simdi = { ...q, bas: t, son: t + q.sure }; this.kisi.set(q.kim, t); this.tur.set(q.tur, t); }
  bitti(t) { if (this.simdi) this.simdi.son = Math.min(this.simdi.son, t); }
  // Her karede: sıradaki başlayacaksa onu döndürür
  adim(t) { this.bekleyen = this.bekleyen.filter((b) => b.gec >= t); if ((this.simdi && this.simdi.son + KONUSMA.ara > t) || !this.bekleyen.length) return null; const q = this.bekleyen.reduce((a, b) => (b.oncelik > a.oncelik ? b : a)); this.bekleyen.splice(this.bekleyen.indexOf(q), 1); this.baslat(q, t); return q; }
  sus() { this.simdi = null; this.bekleyen = []; }
}
export const okumaSuresi = (metin, hiz = 1) => kis(0.7 + metin.length * 0.068 / hiz, 1.1, 6);
