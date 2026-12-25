import * as yorunge from './haritalar/yorunge.js';
import * as dokuma from './haritalar/dokuma.js';
// ÇİZİM ÖLÇÜSÜNDEKİ HARİTA: yalnız görsel üreticileri okur (cizim/harita-gorsel, kirikay-gorsel, yapi). Oyun harita-veri.js'i kullanır.
import * as iskele from './haritalar/iskele.js';
import * as kirikay from './haritalar/kirikay.js';
import * as ayazhan from './haritalar/ayazhan.js';
import * as alyar from './haritalar/alyar.js';
import { haritaKur } from './haritalar/ortak.js';

const HAM = new Map([iskele, kirikay, ayazhan, alyar, dokuma, yorunge].map((h) => [h.KIMLIK, haritaKur(h)]));
export let KIMLIK, AD, TANITIM, TAVAN, ZEMINLER, MERDIVENLER, YAPILAR, KULE, KEMERLER, SIPERLER, REVAKLAR, ORTULER, KOSELER, CARDAK, KORKULUKLAR, BALKONLAR, BOLGELER, YERLER, DOGMA, BARIYERLER, KURELER, OLCUM, KUKLALAR, KAPILAR, YAZI2D;
export let yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari;
export function hamSec(k) {
  ({ KIMLIK, AD, TANITIM, TAVAN, ZEMINLER, MERDIVENLER, YAPILAR, KULE, KEMERLER, SIPERLER, REVAKLAR, ORTULER, KOSELER, CARDAK, KORKULUKLAR, BALKONLAR, BOLGELER, YERLER, DOGMA, BARIYERLER, KURELER, OLCUM, KUKLALAR, KAPILAR, YAZI2D, yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari } = HAM.get(k));
}
