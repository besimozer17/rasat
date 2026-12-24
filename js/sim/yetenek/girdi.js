// Yetenek girdileri. Ana sim'in girdi nesnesindeki 'd' bitlerinin boş üst bölümünü kullanır.
// Kuşanma, kullanma, yeniden etkinleştirme ve iptal ayrı isteklerdir; tuş kenarları burada isteğe çevrilir.
import { DUGME as D } from '../girdi.js';
import { DURUM, YUVALAR } from './durum.js';

export const YETENEK_DUGME = { C: 1 << 16, Q: 1 << 17, E: 1 << 18, X: 1 << 19, iptal: 1 << 20 };
const SILAH_TUSLARI = D.silah1 | D.silah2 | D.silah3 | D.silah4;
const SURERKEN_BASILAN = ['haritaIsinlanma', 'aynaKirigi', 'bicim']; // ETKİN iken tuş: vazgeç / bitir

// Haritadan seçilen yeteneklerin (haritadan: true) sol tıkı hedef ister; onu arayüz {tur:'secim'|'kullan', hedef} isteğiyle yollar.
export function istekleriCikar(o, g) {
  const yeni = g.d & ~o.oncekiD, l = [];
  o.oncekiD = g.d;
  { // kuşanma bitmeden basılan onay kaybolmaz: hazır olduğu adımda kullanılır (kısa tık da sayılır)
    const s = o.elde && o.yuva[o.elde], t = o.elde && o.set[o.elde];
    if (s && !t.haritadan && !t.surekli && s.durum === DURUM.KUSANIYOR) {
      if (t.tekrar === 'onay') { if (yeni & YETENEK_DUGME[o.elde]) { s.erken = 'tus'; return l; } }
      else if (yeni & D.ates) s.erken = 'sol'; else if (yeni & D.nisan && t.tekrar !== 'dondur') s.erken = 'sag';
    } else if (s?.erken) {
      const e = s.erken; s.erken = null;
      if (s.durum === DURUM.NISAN && !yeni) return [{ tur: 'kullan', yuva: o.elde, alt: e === 'sag' }];
    }
  }
  for (const y of YUVALAR) { // patlatmanın ardından gelen basış beklemeye alınır, yuva hazır olunca atar
    const s = o.yuva[y], t = o.set[y]; if (!s || !t.sirala) continue;
    if (s.durum === DURUM.TOPARLANMA && s.hak > 0 && yeni & YETENEK_DUGME[y]) s.sira = true; else if (s.sira && s.durum !== DURUM.TOPARLANMA) { s.sira = false; if (s.durum === DURUM.BOSTA && !(yeni & YETENEK_DUGME[y])) l.push({ tur: 'kusan', yuva: y }); }
  }
  if (!yeni) return l;
  for (const y of YUVALAR) {
    const s = o.yuva[y], t = o.set[y];
    if (!s || !(yeni & YETENEK_DUGME[y]) || t.tur === 'simsekKosu') continue; // koşu hareket adımında yürür (cakin.js)
    let tur = 'kusan';
    if (s.durum === DURUM.YENIDEN || (s.durum === DURUM.ETKIN && SURERKEN_BASILAN.includes(t.tur))) tur = 'yeniden';
    else if (s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR) tur = t.tekrar === 'dondur' ? 'dondur' : t.tekrar === 'onay' ? 'kullan' : 'iptal';
    l.push({ tur, yuva: y });
  }
  const elde = o.elde && o.yuva[o.elde], t = o.elde && o.set[o.elde];
  if (elde && t.surekli) { /* Canlı Hat: tuş basılı kaldıkça hatAdim yürütür */ }
  else if (elde && elde.durum === DURUM.NISAN && t.tekrar !== 'onay') {
    if (yeni & D.ates && !t.haritadan) l.push({ tur: 'kullan', yuva: o.elde, alt: false });
    else if (yeni & D.nisan && t.tekrar !== 'dondur' && (!t.haritadan || t.tur === 'haritaDumani')) l.push({ tur: 'kullan', yuva: o.elde, alt: true });
  } else if (!elde && yeni & D.ates) {
    const y = YUVALAR.find((k) => o.set[k]?.solYeniden && o.yuva[k].durum === DURUM.YENIDEN && !o.yuva[k].sakli);
    if (y) l.push({ tur: 'yeniden', yuva: y });
  }
  if (yeni & (YETENEK_DUGME.iptal | SILAH_TUSLARI) && o.elde) l.push({ tur: 'iptal', yuva: o.elde });
  if (yeni & D.kullan && o.set.pasif?.id === 'uzaktanAlma') l.push({ tur: 'uzaktanAl' });
  if (yeni & D.kullan && o.set.pasif?.id === 'ruhHasadi') l.push({ tur: 'ruhTopla' });
  return l;
}
