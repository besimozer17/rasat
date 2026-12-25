// Yetenek yuvasının durum makinesi: haklar, bekleme, ulti puanı, satın alma. Dünyadan bağımsız, saf veri.
import { ULTI_PUANI } from './kadro.js';

export const DURUM = {
  BOSTA: 'BOŞTA', KUSANIYOR: 'KUŞANIYOR', NISAN: 'NİŞAN', DOLUYOR: 'DOLUYOR', ATIYOR: 'ATIYOR', ETKIN: 'ETKİN',
  YENIDEN: 'YENİDEN_ETKİNLEŞTİRİLEBİLİR', TOPARLANMA: 'TOPARLANMA', BEKLEME: 'BEKLEME', DEVRE_DISI: 'DEVRE_DIŞI',
};
export const YUVALAR = ['C', 'Q', 'E', 'X'];

export function yuvaKur(yuva, t) {
  const s = {
    yuva, id: t.id, durum: DURUM.DEVRE_DISI, t: 0, pencere: 0, hak: yuva === 'E' ? t.bedava ?? t.hak : 0, tavan: 0, basHak: 0, yeniHak: 0, bekleme: 0,
    oldurme: 0, puan: 0, ornek: 0, ist: null, don: null, secim: [], aci: 0, uzak: t.uzakBas || 0, kalan: 0, sakli: false,
  };
  bosa(s, t);
  return s;
}

export const hazirMi = (s, t) => (t.ulti ? s.puan >= t.ulti : s.hak > 0);
export const mesgulMu = (s) => ![DURUM.BOSTA, DURUM.BEKLEME, DURUM.DEVRE_DISI].includes(s.durum);
// İşi olmayan yuvanın durumu: hak varsa BOŞTA, doluyorsa BEKLEME, yoksa DEVRE DIŞI
const bosDurum = (s, t) => (hazirMi(s, t) ? DURUM.BOSTA : !t.ulti && s.bekleme > 0 ? DURUM.BEKLEME : DURUM.DEVRE_DISI);

export function bosa(s, t) {
  s.durum = bosDurum(s, t);
  s.t = 0; s.pencere = 0; s.ist = null; s.don = null; s.secim = []; s.aci = 0; s.uzak = t.uzakBas || 0; s.sakli = false;
}

export function gec(s, durum, sure = 0, don = null) { s.durum = durum; s.t = sure; s.don = don; }

// Hak ya da puan harcar. Aynı hak iki kez harcanamaz: yeterli hak yoksa false döner ve hiçbir şey değişmez.
export function harca(s, t, adet = 1) {
  if (t.ulti) { if (s.puan < t.ulti) return false; s.puan = 0; return true; }
  if (s.hak < adet) return false;
  s.tavan = Math.max(s.tavan, s.hak); // süreyle dolma, bu raunt eldeki en çok hakkı aşmaz: alınmamış hak bedavaya gelmez
  if (t.sinirsiz) return true;
  s.hak -= adet; s.basHak = Math.min(s.basHak, s.hak); // harcanan hak yerine alınan yenisi geri satılabilir
  if (t.bekleme && s.bekleme <= 0) s.bekleme = t.bekleme;
  return true;
}

// Bir adım. Dönen işaret: null | 'nisan' | 'at' | 'doldu' | 'pencereBitti'. Hak yenilenirse s.yeniHak artar.
export function yuvaAdim(s, t, dt) {
  let isaret = null;
  const tavan = Math.min(t.hak || 0, s.tavan);
  if (t.bekleme && s.hak < tavan && s.bekleme > 0) {
    s.bekleme -= dt;
    if (s.bekleme <= 1e-9) { s.hak++; s.yeniHak++; s.bekleme = s.hak < tavan ? t.bekleme : 0; }
  }
  if (s.pencere > 0 && (s.pencere -= dt) <= 1e-9) { s.pencere = 0; return 'pencereBitti'; }
  if (s.t > 0 && (s.t -= dt) <= 1e-9) {
    s.t = 0;
    if (s.durum === DURUM.KUSANIYOR) { s.durum = DURUM.NISAN; isaret = 'nisan'; }
    else if (s.durum === DURUM.ATIYOR) isaret = 'at';
    else if (s.durum === DURUM.DOLUYOR) isaret = 'doldu';
    else if (s.durum === DURUM.TOPARLANMA) { if (s.don) { s.durum = s.don; s.don = null; } else bosa(s, t); }
  }
  if (!mesgulMu(s)) s.durum = bosDurum(s, t);
  return isaret;
}

// Güdümlü mermisi uçan oyuncu (Askı Küresi): silah ve öbür yetenekler kilitli
export const yonlendiriyor = (o) => YUVALAR.some((y) => o.set[y]?.yonlendirirken && o.yuva[y].durum === DURUM.YENIDEN && !o.yuva[y].sakli);

// Vektör'ün cismi uçuyor (yanında beklemiyor): sağ tık onu yönlendirir, gez açmaz
export const yaninda = (o, y) => o.etkiler.some((e) => e.tur === 'yanindaHazir' && e.anahtar === y);
export const guduyor = (o) => YUVALAR.some((y) => o.set[y]?.mermi?.kavis?.kip === 'tut' && o.yuva[y].durum === DURUM.YENIDEN && !yaninda(o, y));

// Ulti puanı. Dolduğu anda true döner (bir kez).
export function puanEkle(s, t, neden) {
  const once = s.puan >= t.ulti;
  s.puan = Math.min(t.ulti, s.puan + (ULTI_PUANI[neden] || 0));
  return !once && s.puan >= t.ulti;
}

// Leşle yenilenme: yalnız imzada ve hak eksikken sayılır. Hak geldiyse true.
export function lesSay(s, t) {
  if (!t.oldurme || t.ulti || s.hak >= t.hak || s.yuva !== 'E') return false;
  if (++s.oldurme < t.oldurme) return false;
  s.oldurme = 0; s.hak++; return true;
}

// Satın alma: C, Q ve bedava hakkı üst sınırın altında olan imza. Dönen: kalan kredi ya da null (alınamaz).
export const alinirMi = (yuva, t) => yuva === 'C' || yuva === 'Q' || (yuva === 'E' && t.fiyat > 0);
export function satinAl(s, t, kredi) {
  if (!alinirMi(s.yuva, t) || s.hak >= t.hak || kredi < t.fiyat) return null;
  s.hak++; return kredi - t.fiyat;
}
// Aynı alım evresinde alınanı geri verir (raunt başındaki hakkın altına inmez)
export function iade(s, t, kredi) {
  if (!alinirMi(s.yuva, t) || s.hak <= s.basHak) return null;
  s.hak--; return kredi + t.fiyat;
}

// Raunt başı: imzanın bedava hakkı gelir; kullanılmamış alınmış haklar ve ulti puanı taşınır. yariBasi: her şey sıfırlanır.
export function rauntSifirla(s, t, yariBasi = false) {
  if (yariBasi) { s.puan = 0; s.hak = 0; }
  if (s.yuva === 'E') s.hak = Math.max(s.hak, t.bedava ?? t.hak);
  s.tavan = s.hak;
  s.bekleme = 0; s.oldurme = 0; s.kalan = 0; s.ornek = 0; s.basHak = s.hak; s.yeniHak = 0;
  bosa(s, t);
}
