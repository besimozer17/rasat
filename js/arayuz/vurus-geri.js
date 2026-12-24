// VURUŞ GERİ BİLDİRİMİ KURALLARI: saf hesap (DOM, WebAudio, three yok). Hangi isabet hangi işareti, sesi, kısmayı ve kamera tepkisini verir.
// Kural: atan kişinin duyduğu ses, işaret ve sayı yalnız GERÇEKTEN uygulanan hasardan doğar. Ağda konuk, görüntüyü (kan, kıvılcım, irkilme)
// kendi tahminiyle anında görür; onayı hostun 'hasar' olayı verir. Host mermiyi saymazsa ses de işaret de çıkmaz.
import { vurusSesleri } from '../ses/kural.js';

// Onaylanmış isabet -> { isaret: 'govde'|'kafa'|'kalkan'|'kirik'|'oldu', ses: [[ad, güç, gecikme]], kis: [sn, düzey] }
export function onayGeri({ bolge = 'govde', kalkan = false, kirildi = false, oldu = false } = {}) {
  const kafa = bolge === 'kafa'; return { isaret: oldu ? 'oldu' : kafa ? 'kafa' : kirildi ? 'kirik' : kalkan ? 'kalkan' : 'govde', ses: vurusSesleri({ bolge, kalkan, kirildi }), kis: kafa || oldu ? [0.16, 0.62] : kirildi ? [0.12, 0.7] : [0.05, 0.8] };
}

// Kalkanın son bilinen değeri (kişi başına): 'hasar' olayı yalnız vuruştan SONRAKİ kalkanı taşır, kırılmayı bulmak için öncesi gerekir.
// Konukta ötekilerin kalkanı 100 ms geriden görünür; taze bir hasar olayı varsa o geçerlidir.
export class KalkanIzi {
  constructor(taze = 0.4) { this.m = new Map(); this.taze = taze; }
  once(no, gorulen, t) { const k = this.m.get(no); return k && t - k.t < this.taze ? k.v : gorulen; }
  yaz(no, v, t) { this.m.set(no, { v, t }); }
  sil(no) { if (no === undefined) this.m.clear(); else this.m.delete(no); }
}

// Konuk: bir adımın dünya olaylarından kendi silah isabetlerinin onayı, hedef başına tek satır [{no, bolge, kalkan, kirildi, oldu}]
export function hostOnayi(l, ben, iz, gorulen, t) {
  const m = new Map();
  for (const e of l) {
    if (e.tip === 'dirildi' || e.tip === 'dogdu') { iz.sil(e.oyuncu); continue; }
    if (e.tip !== 'hasar' || !(e.miktar > 0)) continue; const son = (e.kalkan || 0) + (e.gecici || 0), once = iz.once(e.oyuncu, gorulen(e.oyuncu) || 0, t); iz.yaz(e.oyuncu, son, t);
    if (e.kaynak !== ben || e.oyuncu === ben || e.tur !== 'silah') continue;
    let q = m.get(e.oyuncu); if (!q) m.set(e.oyuncu, (q = { no: e.oyuncu, bolge: e.bolge || 'govde', kalkan: false, kirildi: false, oldu: false }));
    if (e.bolge === 'kafa') q.bolge = 'kafa'; if (once > 0 || son > 0) q.kalkan = true; if (once > 0 && son <= 0) q.kirildi = true; if (e.can <= 0) q.oldu = true;
  }
  return [...m.values()];
}

// KAMERA TEPKİSİ: atışta ve vurulunca kısa itme. Yalnız bakış ekseni boyunca kayma ve eksen çevresinde yatma vardır: ekranın ortası (mermi ışını) hiç kaymaz.
const ATIS = { tabanca: [0.010, 0.001], hafif: [0.007, 0.0008], tufek: [0.011, 0.001], agir: [0.011, 0.001], pompali: [0.040, 0.008], nisanci: [0.045, 0.008] }; // [geri m, yatma rad]: seri atışta ufuk çizgisi sabit kalır
export class KameraTepki {
  constructor() { this.guc = 1; this.sifirla(); }
  sifirla() { this.z = this.vz = this.r = this.vr = 0; this.n = 0; }
  atis(sinif, agir = 1) { const [z, r] = ATIS[sinif] || ATIS.tufek; this.n++; this.z += z * agir * 0.8; this.vz += z * agir * 6; this.r += (this.n % 2 ? 1 : -1) * r * agir * 0.8; }
  // aci: vuranın bakışa göre açısı (rad, sola +). Kalkan darbeyi yarıya indirir.
  vuruldum(aci, miktar, { kafa = false, kalkan = false } = {}) { const g = Math.min(1, 0.35 + miktar / 90) * (kafa ? 1.35 : 1) * (kalkan ? 0.5 : 1); this.vz += Math.cos(aci) * 0.9 * g; this.vr += (Math.sin(aci) || 0.35) * 1.25 * g; }
  kare(dt) { for (let k = 0; k < 3; k++) { const h = Math.min(dt, 0.05) / 3; this.vz += (-this.z * 420 - this.vz * 30) * h; this.z += this.vz * h; this.vr += (-this.r * 300 - this.vr * 22) * h; this.r += this.vr * h; } const S = (v, a) => Math.max(-a, Math.min(a, v)) * this.guc; return { geri: S(this.z, 0.07), yat: S(this.r, 0.07) }; }
}
// Can azaldıkça kalp atışı: {ara sn, guc} ya da null
export const kalpAtisi = (can) => (can > 0 && can <= 25 ? { ara: 0.62 + can * 0.013, guc: 0.5 - can * 0.008 } : null);