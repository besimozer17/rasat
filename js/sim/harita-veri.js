// ETKİN HARİTA: oyunun bütün modülleri haritayı buradan okur (import * as V). Dışa aktarımlar canlı bağdır:
// haritaSec(kimlik) çağrılınca V.ZEMINLER vb. yeni haritanın verisini gösterir. Varsayılan İskele'dir.
// Harita eklemek: haritalar/<kimlik>.js (veri) + aşağıdaki HARITALAR satırı + cizim/tema.js'te görünüş.
// Eksenler: x doğu(+), z güney(+), y yukarı.
import * as iskele from './haritalar/iskele.js';
import * as kirikay from './haritalar/kirikay.js';
import * as ayazhan from './haritalar/ayazhan.js';
import * as alyar from './haritalar/alyar.js';
import { haritaKur } from './haritalar/ortak.js';
import { buyut } from './haritalar/buyut.js';
import { hamSec } from './harita-ham.js';

export const VARSAYILAN_HARITA = 'iskele';
const HARITALAR = new Map([iskele, kirikay, ayazhan, alyar].map((h) => [h.KIMLIK, haritaKur(buyut(h))]));
export const HARITA_LISTE = [...HARITALAR.values()].map((h) => ({ kimlik: h.KIMLIK, ad: h.AD, tanitim: h.TANITIM }));
export const haritaVar = (k) => HARITALAR.has(k);
// Etkin haritadan bağımsız, sabit veri (testler ve iki haritayı birden kullananlar için)
export const haritaVerisi = (k) => HARITALAR.get(k) || HARITALAR.get(VARSAYILAN_HARITA);

export let KIMLIK, AD, TANITIM, TAVAN, ZEMINLER, MERDIVENLER, YAPILAR, KULE, KEMERLER, SIPERLER, REVAKLAR, ORTULER, KOSELER, CARDAK, KORKULUKLAR, BALKONLAR, BOLGELER, YERLER, DOGMA, BARIYERLER, KURELER, OLCUM, KUKLALAR, YAZI2D;
export let yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari;

// Bilinmeyen kimlik varsayılan haritayı seçer. Maç sürerken çağrılmaz. Dönen: seçilen kimlik
export function haritaSec(k) {
  const h = haritaVerisi(k);
  ({ KIMLIK, AD, TANITIM, TAVAN, ZEMINLER, MERDIVENLER, YAPILAR, KULE, KEMERLER, SIPERLER, REVAKLAR, ORTULER, KOSELER, CARDAK, KORKULUKLAR, BALKONLAR, BOLGELER, YERLER, DOGMA, BARIYERLER, KURELER, OLCUM, KUKLALAR, YAZI2D, yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari } = h);
  hamSec(KIMLIK); return KIMLIK;
}
haritaSec(VARSAYILAN_HARITA);
