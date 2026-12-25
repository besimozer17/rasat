// HİLELER: maç kurarken açılan serbest ayarlar. Saf modül: varsayılan, doğrulama ve RAUNT ayarına çevirme. three, DOM ve ağ bilmez.
// Oda (js/ag/oda.js) ve "Botlarla maç" aynı nesneyi taşır; raunt.js yürürlüğe koyar (w.hile ve oyuncu alanları), konuk aynısını 'basla' iletisinden kurar.
// Hepsi kapalıyken hiçbir sayı değişmez.

// k: alan · ad: arayüz adı · yok: varsayılan · sec: [[değer, yazı], ...] (yoksa aç / kapa)
export const HILELER = [
  { k: 'alim', ad: 'Bekleme süresi', yok: 0, sec: [[0, 'Normal'], ...[10, 20, 30, 45, 60, 90].map((n) => [n, n + ' sn'])] }, // 0: ilk raunt 45, sonrakiler 15 sn
  { k: 'oyun', ad: 'Raunt süresi', yok: 100, sec: [60, 100, 150, 300].map((n) => [n, n + ' sn']) },
  { k: 'sayac', ad: 'Nova sayacı', yok: 45, sec: [20, 45, 90].map((n) => [n, n + ' sn']) },
  { k: 'can', ad: 'Can', yok: 100, sec: [50, 100, 200, 500].map((n) => [n, String(n)]) },
  { k: 'hiz', ad: 'Hareket hızı', yok: 1, sec: [[0.75, '×0,75'], [1, '×1'], [1.25, '×1,25'], [1.5, '×1,5']] },
  { k: 'cekim', ad: 'Yerçekimi', yok: 'normal', sec: [['dusuk', 'Düşük'], ['normal', 'Normal']] },
  { k: 'para', ad: 'Sınırsız para', yok: false },
  { k: 'yetenek', ad: 'Sınırsız yetenek ve ulti', yok: false },
  { k: 'mermi', ad: 'Sınırsız mermi', yok: false },
  { k: 'kafa', ad: 'Yalnız kafa vuruşu hasar verir', yok: false },
  { k: 'bicak', ad: 'Yalnız bıçak', yok: false },
  { k: 'yeniden', ad: 'Ölünce 5 sn sonra yeniden doğ', yok: false },
  { k: 'dost', ad: 'Dost ateşi', yok: false },
  { k: 'duvar', ad: 'Düşmanlar duvar arkasından görünür', yok: false },
];
export const YENIDEN_SN = 5, DUSUK_CEKIM = 0.5; // düşük yerçekimi: ilk zıplama hızı aynı kalır, yükseklik ve havada kalma iki katına çıkar

export const hileVarsayilan = () => Object.fromEntries(HILELER.map((h) => [h.k, h.yok]));
export const HILE_YOK = Object.freeze(hileVarsayilan());
const gecerli = (h, v) => (h.sec ? h.sec.some(([s]) => s === v) : typeof v === 'boolean');

// Ağdan ya da arayüzden gelen değere güvenmez: yalnız bilinen alan ve listedeki değer alınır, gerisi tabandaki gibi kalır
export function hileTemizle(ham, taban = HILE_YOK) {
  const c = { ...hileVarsayilan(), ...taban }; if (!ham || typeof ham !== 'object') return c;
  for (const h of HILELER) if (Object.hasOwn(ham, h.k) && gecerli(h, ham[h.k])) c[h.k] = ham[h.k];
  return c;
}
// Düğmedeki yazı -> değer (bilinmiyorsa undefined)
export function hileOku(k, yazi) { const h = HILELER.find((q) => q.k === k); return !h ? undefined : h.sec ? h.sec.find(([v]) => String(v) === yazi)?.[0] : yazi === 'true' ? true : yazi === 'false' ? false : undefined; }
// Açık olanlar: [{k, ad, yazi}]
export const hileAcik = (h) => HILELER.filter((q) => h && gecerli(q, h[q.k]) && h[q.k] !== q.yok).map((q) => ({ k: q.k, ad: q.ad, yazi: q.sec ? q.sec.find(([v]) => v === h[q.k])[1] : 'Açık' }));
// raunt.js RAUNT üstüne yazılacak süreler; yalnız değişenler
export function hileAyari(h) {
  const a = {}; if (h.alim) a.alim = a.alimIlk = h.alim; if (h.oyun !== HILE_YOK.oyun) a.oyun = h.oyun; if (h.sayac !== HILE_YOK.sayac) a.sayac = h.sayac;
  if (h.yeniden) a.fark = 1; // yeniden doğmada hep savunan kazanabilir: 2 fark hiç oluşmaz, uzatmayı ilk raunt bitirir
  return a;
}
// Oyuncu kaydına yazılanlar: hareket ve can hem hostta hem konuk tahmininde buradan okunur
export function hileOyuncu(o, h) {
  if (h.can !== HILE_YOK.can) o.azamiCan = o.can = h.can; if (h.hiz !== 1) o.hizK = h.hiz; if (h.cekim === 'dusuk') o.cekim = DUSUK_CEKIM; if (h.yetenek) o.yetSinirsiz = true;
}
