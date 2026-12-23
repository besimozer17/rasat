// YAS'ın kuralları: ruhlar, geçici kalkan, son nefes hayaleti, mezar sütunları. Sayılar kadro.js'te.
// Dünya kayıtları: w.olumler (bu rauntun ölüm noktaları), w.ruhlar, w.hayaletler, w.sutunlar.
import { ADIM } from '../ayar.js';
import { AZAMI_CAN } from './kadro.js';
import { RET } from './olaylar.js';
import { gorunmezMi, kisit } from './durum-etkisi.js';
import { govde } from './hareket-yetenek.js';
import { koniHedef } from './hedefleme.js';
import { yuvaBirak } from './yetenekler.js';
import { uzaklik } from './vektor.js';

const yer = (n) => [n.x, n.y, n.z];
const uzak = (o, n) => uzaklik([o.h.x, o.h.y, o.h.z], yer(n));
const ruhPasifi = (o) => (o.set.pasif?.id === 'ruhHasadi' ? o.set.pasif : null);
const sil = (l, n) => { const i = l.indexOf(n); if (i >= 0) l.splice(i, 1); return i >= 0; };

export const baslangicRuhu = (o) => ruhPasifi(o)?.bas ?? 0;

// Ölüm anında dünya çağırır. Geri dönüşle kurtulan ölmüş sayılmaz, buraya gelmez.
export function olumIsle(w, o) {
  const n = { oyuncu: o.no, ...o.sonYer };
  w.olumler.push(n);
  const yaslar = [...w.oyuncular.values()].filter((y) => y !== o && y.canli);
  const p = yaslar.filter((y) => ruhPasifi(y) && uzak(y, n) <= ruhPasifi(y).menzil).map(ruhPasifi)[0];
  if (p) { const r = { no: w.yeniNo(), kalan: p.sure, ...n }; w.ruhlar.push(r); w.olay('ruhOlustu', { ruh: r.no, oyuncu: o.no, x: r.x, y: r.y, z: r.z, sure: p.sure }); } // birden çok Yas olsa da tek ruh
  for (const y of yaslar) if (y.mezar && uzak(y, n) <= y.mezar.t.menzil) sutunKur(w, y, n);
}

// --- toplama. Listeden silinebilen ilk Yas alır; aynı ruh iki kez toplanamaz.
const alabilir = (o, p) => o.ruh < p.azami || !!o.mezar; // sınırdayken yalnız Mezar çağrısı sürerken (can için) alınır
function topla(w, o, r, uzaktan) {
  if (!sil(w.ruhlar, r)) return false;
  o.ruh = Math.min(ruhPasifi(o).azami, o.ruh + 1);
  w.olay('ruhToplandi', { ruh: r.no, oyuncu: o.no, sayi: o.ruh, uzaktan });
  if (o.mezar) { const n = canVer(o, o.mezar.t.toplamaCan, o.mezar.t.tasma); if (n > 0) w.olay('iyilesti', { oyuncu: o.no, miktar: n, can: o.can, gecici: o.gecici }); }
  return true;
}
export function ruhTopla(w, o) { // etkileşim tuşu: bakılan ruh, görüş hattı şart
  const p = ruhPasifi(o);
  if (!p || kisit(o).kilit || !alabilir(o, p)) return RET.hazir;
  const k = koniHedef(w, o, w.ruhlar.filter((r) => r.oyuncu !== o.no), (r) => [r.x, r.y + p.yukseklik, r.z], p.koni, p.bakisMenzil);
  if (k.neden) return k.neden;
  topla(w, o, k.hedef, true);
  return null;
}

// Can verir; 100'ü aşan bölüm geçici kalkana döner. Dönen: gerçekten kazanılan.
export function canVer(o, n, tasma = null) {
  const cana = Math.max(0, Math.min(n, AZAMI_CAN - o.can));
  o.can += cana; if (AZAMI_CAN - o.can < 1e-6) o.can = AZAMI_CAN;
  if (!tasma) return cana;
  const fazla = Math.max(0, Math.min(n - cana, tasma.sinir - o.gecici));
  if (fazla > 0) { o.gecici += fazla; o.geciciT = tasma.bekle; o.geciciSonme = tasma.sonme; }
  return cana + fazla;
}
function geciciSon(o) {
  if (o.gecici <= 0) return;
  if (o.geciciT > 1e-9) { o.geciciT -= ADIM; return; }
  o.gecici -= o.geciciSonme * ADIM; if (o.gecici < 1e-6) o.gecici = 0;
}

// --- Son nefes: en son ölüm noktasında çevresine bakan, vurulamayan hayalet
export function hayaletKur(w, o, s, t) {
  const n = w.olumler.at(-1), tavan = w.carp.tavan(n.x, n.z, 0.1, n.y + 0.3), y = Math.min(n.y + t.goz, tavan - 0.1);
  const h = { no: w.yeniNo(), kok: s.ornek, sahip: o.no, takim: o.takim, x: n.x, y, z: n.z, kalan: t.sure, t };
  w.hayaletler.push(h); w.olay('hayaletBelirdi', { hayalet: h.no, sahip: o.no, takim: o.takim, olen: n.oyuncu, x: n.x, y: n.y, z: n.z, sure: t.sure });
}
function hayaletAdim(w, h) {
  for (const o of w.oyuncular.values()) {
    if (!o.canli || o.takim === h.takim || gorunmezMi(o)) continue;
    const g = govde(o.h), bas = [o.h.x, o.h.y + 1.6 - 0.5 * o.h.comel, o.h.z];
    if (uzaklik(yer(h), g) <= h.t.menzil && (w.gorusAcik(yer(h), g) || w.gorusAcik(yer(h), bas))) w.etkiVer(o, 'isaretli', h.t.isaretSure, { anahtar: h.takim }, h);
  }
  if ((h.kalan -= ADIM) <= 1e-9) { sil(w.hayaletler, h); w.olay('hayaletSondu', { hayalet: h.no }); }
}

// --- Mezar çağrısı
function sutunKur(w, o, n) {
  const c = { no: w.yeniNo(), kok: o.mezar.ornek, sahip: o.no, takim: o.takim, x: n.x, y: n.y, z: n.z, t: o.mezar.t };
  w.sutunlar.push(c); w.olay('sutunOlustu', { sutun: c.no, sahip: o.no, takim: o.takim, x: c.x, y: c.y, z: c.z, r: c.t.r, kalan: o.mezar.kalan });
}
export function mezarBaslat(w, o, s, t, yeri) { // yeri: oyuncunun seçtiği ilk mezar
  o.mezar = { kalan: t.sure, yuva: s.yuva, ornek: s.ornek, t };
  if (yeri) sutunKur(w, o, { x: yeri[0], y: yeri[1], z: yeri[2] });
  for (const n of w.olumler) if (uzak(o, n) <= t.menzil) sutunKur(w, o, n);
}
export function mezarBitir(w, o, neden) { // neden: sure | olum
  const m = o.mezar; if (!m) return;
  o.mezar = null;
  for (const c of w.sutunlar.filter((q) => q.kok === m.ornek)) { sil(w.sutunlar, c); w.olay('sutunSondu', { sutun: c.no, neden }); }
  yuvaBirak(w, o.no, m.yuva, m.ornek);
}
function sutunAdim(w, c) {
  for (const o of w.oyuncular.values()) {
    if (!o.canli || o.takim === c.takim || Math.hypot(o.h.x - c.x, o.h.z - c.z) > c.t.r || Math.abs(o.h.y - c.y) > 3) continue;
    w.etkiVer(o, 'yavas', 0.25, { anahtar: 'mezar', carpan: c.t.carpan }, c);
    w.etkiVer(o, 'isaretli', c.t.isaretSure, { anahtar: c.takim }, c);
  }
}

export function ruhlarAdim(w) {
  for (const r of [...w.ruhlar]) {
    const yakin = [...w.oyuncular.values()].filter((o) => { const p = ruhPasifi(o); return p && o.canli && o.no !== r.oyuncu && !kisit(o).kilit && uzak(o, r) <= p.dokunma && alabilir(o, p); }).sort((a, b) => uzak(a, r) - uzak(b, r));
    if (yakin.length) { topla(w, yakin[0], r, false); continue; }
    if ((r.kalan -= ADIM) <= 1e-9) { sil(w.ruhlar, r); w.olay('ruhSondu', { ruh: r.no }); }
  }
  for (const h of [...w.hayaletler]) hayaletAdim(w, h);
  for (const c of w.sutunlar) sutunAdim(w, c);
  for (const o of w.oyuncular.values()) {
    geciciSon(o);
    if (o.mezar && (o.mezar.kalan -= ADIM) <= 1e-9) mezarBitir(w, o, 'sure');
  }
}
