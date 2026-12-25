// TÜTSÜ'nün kuralları: çürüme (geri dönen can kaybı), ölen düşmandan can payı, ölüyken duman, küllerden dönüş ve borcu.
// o.firsatT: Can Payı'nın kullanılabildiği kalan süre · o.oluT: öleli geçen süre · o.borc: dönüşten sonra leş bulması için kalan süre (0: borç yok)
import { ADIM } from '../ayar.js';
import { boy } from '../hareket.js';
import { DURUM, hazirMi } from './durum.js';
import { etkiBul } from './durum-etkisi.js';
import { azamiCan } from './kadro.js';
import { RET } from './olaylar.js';
import { iptalEt } from './yetenekler.js';
import { takimGozu } from './siper.js';
import { sinirla, uzaklik } from './vektor.js';

const pasif = (o) => (o.set.pasif?.id === 'sonBuhur' ? o.set.pasif : null);
const ulti = (o) => (o.set.X?.tur === 'kullerden' ? o.set.X : null);
export const tutsuMu = (o) => !!pasif(o) || !!ulti(o);

// Ölüyken bu yuva kullanılabilir mi (istek kapısı, arayüz ve botlar aynı yerden sorar)
export function oluyken(o, yuva) {
  if (o.canli || o.diriliyor || o.sonuclandi) return false; const T = o.oluT ?? Infinity;
  if (yuva === 'E') return !!pasif(o) && o.set.E?.haritadan && T < pasif(o).sure;
  return yuva === 'X' && !!ulti(o) && T < ulti(o).kararSure;
}
// Raunt sayımı: ölü ama hâlâ dönebilecek durumda
export const donebilir = (o) => !!o.diriliyor || (oluyken(o, 'X') && hazirMi(o.yuva.X, o.set.X));

// --- can payı
export function payAl(w, o, s, t) {
  o.firsatT = 0; o.gecici = Math.max(o.gecici, t.can); o.geciciT = t.sure; o.geciciSonme = 400; // süre bitince bir anda söner
  w.etkiVer(o, 'canPayi', t.sure, { hizKat: t.hizKat }, { sahip: o.no, ornek: s.ornek }); w.olay('iyilesti', { oyuncu: o.no, miktar: t.can, can: o.can, gecici: o.gecici });
}

// --- çürüten tütsü: patladığı yerde görünen herkes; yalnız canı eritir, öldürmez, sonunda geri verir
export function curut(w, p, t, b) {
  const olen = w.oyuncu(b.sahip);
  w.olay('patlama', { ornek: b.ornek, tur: 'curume', sahip: b.sahip, x: p[0], y: p[1], z: p[2], r: t.r, tohum: w.tohumla(b.ornek) });
  for (const o of w.oyuncular.values()) {
    if (!o.canli || o.tepe) continue; const h = o.h; if (uzaklik(p, [h.x, sinirla(p[1], h.y, h.y + boy(h)), h.z]) > t.r || ![0.25, boy(h) / 2, boy(h) - 0.1].some((y) => takimGozu(w, olen.takim).goruyor(p, [h.x, h.y + y, h.z]))) continue;
    const e = etkiBul(o, 'curume'); if (e) { e.kalan = e.sure = t.sure; e.hedef = Math.min(t.can + e.alinan, azamiCan(o) - 1); } else w.etkiVer(o, 'curume', t.sure, { hedef: t.can, alinan: 0, hiz: t.hiz, donus: t.donus }, b);
    if (olen && o.takim !== olen.takim) yaraYaz(w, o.no, olen.no);
  }
}
function curumeAdim(o) {
  const e = etkiBul(o, 'curume'); if (!e) return;
  if (e.kalan > e.donus) { const n = Math.min(e.hiz * ADIM, e.hedef - e.alinan, Math.max(0, o.can - 1)); if (n > 0) { o.can -= n; e.alinan += n; } return; }
  const n = Math.min(e.alinan, e.alinan * ADIM / Math.max(ADIM, e.kalan)); e.alinan -= n; o.can = Math.min(azamiCan(o), o.can + n); if (azamiCan(o) - o.can < 1e-6) o.can = azamiCan(o);
}

// --- öldürme payı: bu yaşamda hasar veren herkes
export function yaraYaz(w, no, kaynak) { const k = w.oyuncu(kaynak), o = w.oyuncu(no); if (!k || !o || k.takim === o.takim) return; let m = w.yaralar.get(no); if (!m) w.yaralar.set(no, (m = new Set())); m.add(kaynak); }
export function tutsuOlum(w, o, b) { // o öldü: payı olan Tütsüler haber alır
  o.oluT = 0; o.borc = 0; o.firsatT = 0; const l = new Set(w.yaralar.get(o.no) || []); w.yaralar.delete(o.no); if (b.kaynak) l.add(b.kaynak);
  for (const no of l) {
    const k = w.oyuncu(no); if (!k || k.takim === o.takim) continue;
    if (k.canli && k.set.C?.tur === 'canPayi') { k.firsatT = k.set.C.firsat; w.olay('firsatDogdu', { oyuncu: k.no, sure: k.firsatT }); }
    if (k.borc > 0) { k.borc = 0; w.etkiKaldir(k, 'kulBorcu'); w.olay('kulOdendi', { oyuncu: k.no }); }
  }
}

// --- küllerden dönüş
export function kuldenKalk(w, o, s, t) { o.diriliyor = { kalan: t.kalkis, can: t.can, sahip: o.no, kul: t }; w.olay('kulBasladi', { oyuncu: o.no, ...o.sonYer, sure: t.kalkis }); }
export function kulOldu(w, o, t) { o.borc = t.hayalet + t.borc; o.oluT = 0; w.etkiVer(o, 'kul', t.hayalet, {}, { sahip: o.no }); w.etkiVer(o, 'kulBorcu', o.borc, {}, { sahip: o.no }); }

export function tutsuAdim(w) { // sonra() içinde, etkiler yürüdükten sonra
  for (const o of w.oyuncular.values()) {
    if (o.canli) curumeAdim(o); else o.oluT = (o.oluT ?? 0) + ADIM;
    if (!tutsuMu(o)) continue;
    if (o.firsatT > 0) o.firsatT = Math.max(0, o.firsatT - ADIM);
    if (!o.canli && o.elde && !oluyken(o, o.elde)) { const s = o.yuva[o.elde]; if (iptalEt(w, o, s, o.set[o.elde]) && s.durum !== DURUM.ATIYOR) o.elde = null; }
    if (o.canli && o.borc > 0 && (o.borc -= ADIM) <= 1e-9) { o.borc = 0; if (o.canli) w.oldur(o, { tur: 'kulBorcu', kaynak: 0 }); }
  }
}
export const paySart = (o) => (o.firsatT > 0 ? null : RET.hedef);
export function tutsuRauntBasi(o) { Object.assign(o, { firsatT: 0, oluT: 0, borc: 0, sonuclandi: false }); }
export function tutsuRauntSonu(w) { for (const o of w.oyuncular.values()) { o.sonuclandi = true; if (o.borc > 0) { o.borc = 0; w.etkiKaldir(o, 'kulBorcu'); } } } // raunt sonuçlandı: borç silinir
