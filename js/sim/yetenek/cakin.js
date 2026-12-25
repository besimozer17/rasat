// ÇAKIN'ın kuralları: pil + koşu + kayma (hareketliAdim içinde yürür: host ve konuk tahmini birebir aynı), akım koridoru, canlı hat ışını.
// Koşu durumu o.hy.kos: {pil, on, t: tuş basılı süresi, hak: kayma hakkı, p: önceki adımın tuşları, ara: havada istenen kaymanın kalan süresi}. Pil raunt içinde o.pil'de yaşar.
import { ADIM, HAREKET as H } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { boy, cekimi, hareketAdim } from '../hareket.js';
import { mermiAt } from '../silah.js';
import { DURUM, harca } from './durum.js';
import { kisit } from './durum-etkisi.js';
import { tasi, tusYonu } from './hareket-yetenek.js';
import { YETENEK_DUGME } from './girdi.js';
import { bakis, goz } from './hedefleme.js';
import { takimGozu } from './siper.js';
import { ileri } from './vektor.js';

const YON = D.ileri | D.geri | D.sol | D.sag;
const kosuTanimi = (o) => (o.set?.E?.tur === 'simsekKosu' ? o.set.E : null);
export const cakinMi = (o) => !!kosuTanimi(o);
export const kosuyor = (o) => !!o?.hy?.kos?.on;
export const kayiyor = (o) => !!o?.hy?.atilma?.kay;
export const pilOrani = (o) => (o.hy.kos?.pil ?? o.pil ?? 100) / (o.set.pasif?.azami || 100);

// Her hareket adımının başında. serbest: kısıtlayan etki yok. Dönen: koşarken kullanılacak hız ya da 0.
export function kosuAdim(o, g, serbest, olaylar) {
  const t = kosuTanimi(o); if (!t) return 0;
  const p = o.set.pasif, k = o.hy.kos ||= { pil: o.pil ?? p.azami, on: false, t: 0, hak: o.yuva?.E?.hak || 0, p: g.d, ara: 0 }, yeni = g.d & ~k.p, dolu = () => { if (o.yetSinirsiz) { k.pil = p.azami; k.hak = o.set.E.hak; } } /* hile: host ve konuk aynı yerden doldurur */, birak = k.p & ~g.d, d = o.h, E = YETENEK_DUGME.E;
  k.p = g.d; k.yut = false; dolu();
  const yaz = (on, neden) => { if (k.on === on) return; k.on = on; olaylar.push(on ? { tip: 'kosuBasladi', pil: k.pil } : { tip: 'kosuBitti', neden }); };
  if (!serbest) { yaz(false, 'etki'); k.ara = 0; } else {
    if (yeni & E) { if (k.on) yaz(false, 'tus'); else if (k.pil >= t.enAzPil) { k.t = 0; yaz(true); } }
    else if (g.d & E) k.t += ADIM;
    if (birak & E && k.on && k.t > t.tut) yaz(false, 'tus'); // kısa dokunuş aç / kapa, uzun basış bırakınca biter
    if ((k.on || (kayiyor(o) && !o.hy.atilma.ates)) && yeni & (D.nisan | D.comel)) k.ara = t.kayma.tampon; // koşarken sağ tık ya da çömelme: kay; kayarken basılırsa ikinci kayma birincinin ucuna eklenir
    else if (yeni & D.ates) yaz(false, 'ates'); // tetik silahı aynı adımda geri getirir
    if (k.ara > 0) {
      k.ara = Math.max(0, k.ara - ADIM);
      if (d.yerde && k.hak > 0 && !o.hy.atilma) {
        k.ara = 0; k.hak--; k.yut = true; /* kaymayı başlatan sağ tık gezi açmasın */ const yon = tusYonu(g.d, o.yaw); yaz(false, 'kayma');
        o.hy.atilma = { yon, kalan: t.kayma.sure, hiz: t.kayma.hiz[0], kay: 1 }; o.hy.capa = null; olaylar.push({ tip: 'kaymaBasladi', yon });
      }
    }
  }
  const yuruyor = g.d & (D.ileri | D.geri | D.sol | D.sag);
  if (k.on && yuruyor && !(g.d & D.yuru)) { k.pil = Math.max(0, k.pil - p.harcama * ADIM); if (k.pil <= 0) yaz(false, 'pil'); }
  else if (!k.on && !o.hy.atilma) k.pil = Math.min(p.azami, k.pil + p.dolum * ADIM);
  const sessiz = k.on && !!(g.d & D.yuru); // koşarken Shift: koşu kapanmaz, sesi ve şimşeği kesilir; bırakınca geri gelir
  if (sessiz !== !!k.sessiz) { k.sessiz = sessiz; if (k.on) olaylar.push(sessiz ? { tip: 'kosuBitti', neden: 'sessiz' } : { tip: 'kosuBasladi', pil: k.pil }); }
  dolu(); o.pil = k.pil;
  return k.on ? t.hiz : 0;
}

// Kayma: yerçekimli, hızı sürerken azalır; zıplamak kaymayı keser ama hızı taşır.
export function kaymaAdim(o, g, w, silahHiz, olaylar, carpan) {
  const d = o.h, a = o.hy.atilma, t = kosuTanimi(o)?.kayma; if (!t) { o.hy.atilma = null; return; }
  if (g.d & YON) { // yön tuşu ve bakışla hafif kavis
    const [x, z] = tusYonu(g.d, o.yaw), [ax, az] = a.yon, aci = Math.atan2(ax * z - az * x, ax * x + az * z); if (Math.abs(aci) < 1.9) { const b = Math.max(-t.donus * ADIM, Math.min(t.donus * ADIM, aci)), c = Math.cos(b), s = Math.sin(b); a.yon = [ax * c - az * s, ax * s + az * c]; }
  }
  const f = Math.max(0, a.kalan / t.sure), hiz = (t.hiz[1] + (t.hiz[0] - t.hiz[1]) * f) * carpan;
  if (g.d & D.ates) a.ates = 1;
  const bitir = (carpti, kalan) => { o.hy.atilma = null; const k = o.hy.kos; if (!a.ates && k && !k.on && k.pil >= kosuTanimi(o).enAzPil && g.d & YON) { k.on = true; olaylar.push({ tip: 'kosuBasladi', pil: k.pil }); } d.vx = a.yon[0] * kalan; d.vz = a.yon[1] * kalan; olaylar.push({ tip: 'hareketBitti', tur: 'kayma', carpti }); };
  if (g.d & D.zipla && !d.zipBasili && d.yerde) { bitir(false, hiz * t.zipla); hareketAdim(d, g, w, silahHiz, olaylar); return; }
  d.zipBasili = !!(g.d & D.zipla); // son anlarda doğrulur: kayma bitince çömelik kalırsa hız 12'den 5'e çakılıyordu
  if (a.kalan > t.kalkis || w.tavan(d.x, d.z, H.yaricap - 0.02, d.y + boy(d)) < d.y + H.boy) d.comel = Math.min(1, d.comel + ADIM / 0.12); else d.comel = Math.max(0, d.comel - ADIM / t.kalkis); a.kalan -= ADIM;
  const yerdeydi = d.yerde, vy = yerdeydi ? 0 : Math.max(-H.azamiDusme, d.vy - cekimi(d) * ADIM), c = tasi(d, a.yon[0] * hiz, vy, a.yon[1] * hiz, ADIM, w);
  d.vx = c.vx; d.vz = c.vz; d.vy = d.yerde ? 0 : c.vy; if (d.yerde || yerdeydi) d.tepeY = d.y;
  if (c.duvar > hiz * 0.6) bitir(true, 0); else if (a.kalan <= 1e-6) bitir(false, t.cikis * carpan);
}

// Host: kayma hakkı yuvada durur, tahmin için hy'ye yansır
export function kosuEsitle(w, o) { if (cakinMi(o)) { if (o.hy.kos) o.hy.kos.hak = o.yuva.E?.hak || 0; } }
export function kosuOlayi(w, o, e) { // hareket adımının olayı -> dünya olayı ve öbür oyunculara görünen etki
  if (e.tip === 'kosuBasladi') { w.etkiVer(o, 'simsek', 60, {}, { sahip: o.no }); w.olay('kosuBasladi', { oyuncu: o.no }); }
  else if (e.tip === 'kosuBitti') { w.etkiKaldir(o, 'simsek'); w.olay('kosuBitti', { oyuncu: o.no, neden: e.neden }); }
  else if (e.tip === 'kaymaBasladi') { harca(o.yuva.E, o.set.E); w.olay('kaymaBasladi', { oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z, yon: e.yon }); }
}
function doldur(w, o) { // ulti öldürüşü ve ultiyi açmak: pil ile kayma hakkı yenilenir
  if (!cakinMi(o)) return; const s = o.yuva.E; o.pil = o.set.pasif.azami; if (o.hy.kos) o.hy.kos.pil = o.pil;
  if (s && s.hak < o.set.E.hak) { s.hak++; s.oldurme = 0; w.olay('hakYenilendi', { oyuncu: o.no, yuva: 'E', hak: s.hak }); }
}

// --- Akım Koridoru: iki paralel hat. Yan duvara yakınsa hat duvarın berisine çekilir.
export function koridorKur(alanKur, w, o, s, t) {
  const { sure, uzunluk, ara, bas, ...ek } = t.alan, { x, y, z } = o.h, yaw = o.yaw, sag = [Math.cos(yaw), 0, -Math.sin(yaw)], on = [-Math.sin(yaw), 0, -Math.cos(yaw)];
  for (const yan of [-1, 1]) {
    const v = sag.map((q) => q * yan), c = w.carp.isin(x, y + 0.9, z, ...v, ara + 0.3), u = c ? Math.max(0.3, Math.min(ara, c.t - 0.25)) : ara, onde = w.carp.isin(x + v[0] * u, y + 0.9, z + v[2] * u, ...on, bas + 0.2), b = onde ? 0 : bas;
    const cx = x + v[0] * u + on[0] * b, cz = z + v[2] * u + on[2] * b;
    alanKur(w, o, s, 'akimDuvari', { x: cx, y, z: cz, yan, r: uzunluk, sure, noktalar: [], son: {}, ...ek, donus: 0, cekirdek: { x: cx, y, z: cz, yaw, kalan: uzunluk, birikim: ek.aralik, kopuk: false, birakildi: true } });
  }
}

// --- Canlı Hat: tuş basılıyken kesintisiz ışın. Durumu yuvada değil o.hat'tadır (ağa her adımda gitmesin).
export const hatAcikMi = (o) => o.canli && o.elde === 'X' && o.set.X?.tur === 'canliHat' && o.yuva.X.durum === DURUM.NISAN && !!(o.g?.d & D.ates) && !kosuyor(o) && !kisit(o).atesKilidi;
export function hatAdim(w, o, s, t) {
  const acik = hatAcikMi(o), h = o.hat ||= { acik: false, t: 0 };
  if (acik !== h.acik) { h.acik = acik; if (acik) h.t = 0; w.olay(acik ? 'hatBasladi' : 'hatBitti', { oyuncu: o.no }); }
  if (!acik) return; h.t -= ADIM; if (h.t > 1e-9) return; h.t += t.tik; if (h.t <= 1e-9) h.t = t.tik;
  const g = goz(o), hedefler = []; for (const q of w.oyuncular.values()) if (q.canli && !q.tepe && q.takim !== o.takim) hedefler.push({ no: q.no, x: q.h.x, y: q.h.y, z: q.h.z, yaw: q.yaw, comel: q.h.comel, can: q.can });
  const m = mermiAt(takimGozu(w, o.takim), g, o.yaw, o.pitch, hedefler, t.menzil), n = w.isinNesne(g, bakis(o), m.t, o.takim); w.kordonKes(g, bakis(o), n ? n.t : m.t, o.takim); // sapma yok: koşarken de nişangâha gider
  if (n) { w.nesneHasar(n.no, t.hasar.govde, o.no); return; }
  if (!m.hedef) { if (m.duvar?.parca.alan) w.parcaHasar(m.duvar.parca, t.hasar.govde); return; }
  const [x, y, z] = ileri(g, m.v, m.t); w.olay('hatDegdi', { oyuncu: o.no, hedefKisi: m.hedef.no, x, y, z });
  if (w.hasarUygula(m.hedef.no, t.hasar[m.bolge], { kaynak: o.no, ornek: w.yeniNo(), tur: 'canliHat', bolge: m.bolge }).oldu) { s.pencere = t.pencere; doldur(w, o); w.olay('hatYenilendi', { oyuncu: o.no, sure: t.pencere }); }
}
export function hatBaslat(w, o) { o.hat = { acik: false, t: 0 }; doldur(w, o); }
export function cakinOldu(w, o) { if (o.hat?.acik) { o.hat.acik = false; w.olay('hatBitti', { oyuncu: o.no }); } }
export function cakinRauntBasi(o) { o.hat = null; o.pil = o.set.pasif?.azami || 0; }
