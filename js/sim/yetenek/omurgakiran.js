// OMURGAKIRAN'ın kuralları: Tepe Bakışı (Q), Donma (E), Küçük Yoldaş (C), Omurga Kıran (pasif ulti). Sayılar kadro.js'te.
// Oyuncu kayıtları: o.tepe {evre: 'yukseliyor'|'tepede'|'iniyor', kalan, x, y, z, ...} · o.donma {yuva, ornek} · o.omurga {les, esik, dusman}
// Dünya kayıtları: w.yoldaslar · w.kirmalar (uyarısı süren ultiler) · w.sonGorulen (kuşbakışından kalan son konumlar)
import { ADIM } from '../ayar.js';
import { karma, rastgele } from '../rastgele.js';
import { SILAHLAR, atisCoz, yayilim } from '../silah.js';
import { VARSAYILAN_TABANCA } from '../silah-veri.js';
import { DURUM, gec, harca, hazirMi } from './durum.js';
import { etkiBul, etkiSil, kisit } from './durum-etkisi.js';
import { govde, hareketYetenekKur } from './hareket-yetenek.js';
import { gecerliYer } from './hedefleme.js';
import { onYer, yuru } from './robot.js';
import { susturmaYeri } from './tebdil.js';
import { yuvaBirak } from './yetenekler.js';
import { takimGozu } from './siper.js';
import { uzaklik } from './vektor.js';

const DERECE = Math.PI / 180, SUSTURUCU_MENZIL = 14; // m: mac.js ile aynı, susturuculu ses bundan uzakta duyulmaz
const dusmanMi = (takim) => (h) => h.canli && h.takim !== takim;

// --- Q: Tepe Bakışı. Gövde yerinden kalkar: vurulmaz, itilmez, engel olmaz, etki almaz.
export function tepeYeri(w, o) { const h = o.h; return h.yerde ? [h.x, h.y, h.z] : ((z) => z && [h.x, z.y, h.z])(w.carp.zemin(h.x, h.z, 0.3, h.y + 0.1)); } // havadaysa altındaki zemin
export function tepeBaslat(w, o, s, t) {
  const [x, y, z] = tepeYeri(w, o), toplam = t.yukselme + t.bakis + t.inis;
  w.etkiVer(o, 'tepede', toplam + 1, {}, { sahip: o.no, ornek: s.ornek }); // süreyi evreler yönetir, etki inişte silinir
  o.hy = hareketYetenekKur(); o.h.vx = o.h.vy = o.h.vz = 0;
  o.tepe = { evre: 'yukseliyor', kalan: t.yukselme, x, y, z, yaw: o.yaw, yuva: s.yuva, ornek: s.ornek, t }; gec(s, DURUM.ETKIN);
  w.olay('tepeBasladi', { oyuncu: o.no, takim: o.takim, x, y, z, yaw: o.yaw, yukselme: t.yukselme, bakis: t.bakis, inis: t.inis, yukseklik: t.yukseklik });
}
// Yalnız tepedekinin gördüğü canlı konumlar (duvar, duman ve görünmezlik saklamaz). Yankı, sahibi gibi bildirilir.
export function tepeGorusu(w, no) {
  if (w.kilitli) return []; // alım evresinde bariyerin ötesi görünmez
  const o = w.oyuncu(no); if (o?.tepe?.evre !== 'tepede') return [];
  return [...[...w.oyuncular.values()].filter((h) => dusmanMi(o.takim)(h) && !h.tepe).map((h) => ({ oyuncu: h.no, x: h.h.x, y: h.h.y, z: h.h.z, yaw: h.yaw })),
    ...w.kopyalar.filter((k) => !k.bitti && k.takim !== o.takim).map((k) => ({ oyuncu: k.sahip, x: k.x, y: k.y, z: k.z, yaw: k.yaw }))];
}
function inise(w, o) {
  const p = o.tepe; p.evre = 'iniyor'; p.kalan = p.t.inis;
  w.olay('tepeIniyor', { oyuncu: o.no, takim: o.takim, x: p.x, y: p.y, z: p.z, sure: p.t.inis });
}
function tepeAdim(w, o) {
  const p = o.tepe; if (!p || p.evre === 'yildirim' /* Yıldıray: yildiray.js yürütür */ || (p.kalan -= ADIM) > 1e-9) return;
  if (p.evre === 'yukseliyor') { p.evre = 'tepede'; p.kalan = p.t.bakis; w.olay('tepede', { oyuncu: o.no, takim: o.takim, sure: p.t.bakis }); return; }
  if (p.evre === 'tepede') { // son görülen yerler takımın mini haritasına düşer
    const liste = tepeGorusu(w, o.no).map(({ yaw, ...q }) => q);
    w.sonGorulen.push({ takim: o.takim, kalan: p.t.haritaSure, liste }); w.olay('sonKonumlar', { oyuncu: o.no, takim: o.takim, sure: p.t.haritaSure, konumlar: liste }); inise(w, o); return;
  }
  const [x, y, z] = w.bosYer([p.x, p.y, p.z], o), h = o.h; // yeri dolduysa en yakın geçerli yer
  Object.assign(h, { x, y, z, vx: 0, vy: 0, vz: 0, yerde: true, tepeY: y, gozSapma: 0 }); o.sonYer = { x, y, z }; o.tepe = null;
  if (etkiSil(o, 'tepede').length) w.olay('etkiBitti', { oyuncu: o.no, tur: 'tepede', anahtar: '' });
  yuvaBirak(w, o.no, p.yuva, p.ornek); w.olay('tepeIndi', { oyuncu: o.no, takim: o.takim, x, y, z });
}
export function omurgaRauntSonu(w) { for (const o of w.oyuncular.values()) if (o.tepe && o.tepe.evre !== 'iniyor' && o.tepe.evre !== 'yildirim') inise(w, o); }

// --- E: Donma. Süre 'donmus' etkisindedir; öbür etkiler işlemeyi sürdürür.
export function don(w, o, s, t) {
  o.hy = hareketYetenekKur(); o.h.vx = o.h.vy = o.h.vz = 0; o.donma = { yuva: s.yuva, ornek: s.ornek, silahKilidi: t.silahKilidi };
  w.etkiVer(o, 'donmus', t.sure, {}, { sahip: o.no, ornek: s.ornek }); gec(s, DURUM.ETKIN);
  w.olay('donmaBasladi', { oyuncu: o.no, takim: o.takim, x: o.h.x, y: o.h.y, z: o.h.z, yaw: o.yaw, sure: t.sure });
}
function donmaAdim(w, o) {
  const d = o.donma; if (!d || etkiBul(o, 'donmus')) return;
  o.donma = null; o.h.tepeY = o.h.y; o.hy.silahT = d.silahKilidi; // havadaysa buradan düşmeye başlar
  yuvaBirak(w, o.no, d.yuva, d.ornek); w.olay('donmaBitti', { oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z });
}

// --- X: Omurga Kıran
const kiranMi = (o) => o?.set.X?.tur === 'omurgaKiran';
export const omurgaEsigi = (e, dusman) => (dusman < e.enAzDusman ? 0 : Math.max(e.enAz, Math.ceil(dusman * e.oran))); // 0: bu rauntta çalışmaz
function sayac(w, o) { // raunt başında kurulur; rauntsuz kipte (antrenman) ilk gerektiğinde
  if (!o.omurga) { const dusman = [...w.oyuncular.values()].filter((h) => h.takim !== o.takim).length; o.omurga = { les: 0, esik: omurgaEsigi(o.set.X.esik, dusman), dusman }; }
  return o.omurga;
}
// Arayüz: {les, esik (0: çalışmaz), dolu, uyari (kalan sn ya da 0)} | null
export function omurgaDurumu(w, no) {
  const o = w.oyuncu(no); if (!kiranMi(o)) return null; const { les, esik } = sayac(w, o);
  return { les, esik, dolu: hazirMi(o.yuva.X, o.set.X), uyari: w.kirmalar.find((k) => k.oyuncu === no)?.kalan || 0 };
}
function tetikle(w, o) {
  const s = o.yuva.X, t = o.set.X, q = sayac(w, o);
  if (!o.canli || !q.esik || q.les < q.esik || !hazirMi(s, t) || ![...w.oyuncular.values()].some(dusmanMi(o.takim))) return;
  harca(s, t); q.les = 0; w.kirmalar.push({ oyuncu: o.no, takim: o.takim, kalan: t.uyari }); // sahibi ölse de sürer
  w.olay('omurgaUyari', { oyuncu: o.no, takim: o.takim, sure: t.uyari });
}
// Her düşman ölümünde öldüren için. Yoldaş'ın ve ultinin kendi öldürdükleri sayılmaz.
export function omurgaLes(w, o, b) {
  if (!kiranMi(o) || b.yoldas || b.tur === 'omurgaKiran') return;
  const q = sayac(w, o); q.les++; w.olay('omurgaSayac', { oyuncu: o.no, les: q.les, esik: q.esik }); tetikle(w, o);
}
function kirmaAdim(w) {
  for (const k of [...w.kirmalar]) {
    if ((k.kalan -= ADIM) > 1e-9) continue;
    w.kirmalar.splice(w.kirmalar.indexOf(k), 1); const olen = [], kurtulan = [];
    for (const h of [...w.oyuncular.values()].filter(dusmanMi(k.takim))) (w.hasarUygula(h.no, 1e6, { kaynak: k.oyuncu, tur: 'omurgaKiran', zirhsiz: true }).oldu ? olen : kurtulan).push(h.no);
    w.olay('omurgaKirildi', { oyuncu: k.oyuncu, takim: k.takim, olen, kurtulan });
  }
}

// --- C: Küçük Yoldaş. Sahibini izler, gördüğü düşmana sahibinin silah türüyle ateş eder.
export const yoldasBul = (w, no) => w.yoldaslar.find((n) => n.sahip === no && !n.bitti) || null;
export function yoldasKur(w, o, s, t) {
  const y = t.yoldas, n = {
    no: w.yeniNo(), kok: s.ornek, sahip: o.no, takim: o.takim, ...onYer(w, o), vx: 0, vy: 0, vz: 0, yaw: o.yaw, pitch: 0, yerde: o.h.yerde, comel: 1, inisT: 0, // comel 1: boyu çömelik oyuncu gibi
    can: y.can, bitti: false, hedef: 0, tepki: 0, bekle: 0, seri: 0, atisNo: 0, sakli: 0, t: y,
  };
  w.yoldaslar.push(n); w.olay('yoldasKuruldu', { yoldas: n.no, sahip: o.no, takim: o.takim, karakter: o.karakter, x: n.x, y: n.y, z: n.z, yaw: n.yaw, can: n.can, olcek: y.olcek });
}
export function yoldasKaldir(w, n, neden) { if (!n.bitti) { n.bitti = true; w.olay('yoldasKalkti', { yoldas: n.no, sahip: n.sahip, neden, x: n.x, y: n.y, z: n.z }); } } // neden: kirildi | sahip | raunt

const orta = (n) => [n.x, n.y + n.t.boy / 2, n.z], gozu = (n) => [n.x, n.y + n.t.goz, n.z], ayak = (o) => [o.h.x, o.h.y, o.h.z];
function yaninaTasi(w, n, o) {
  const h = o.h, g = govde(h); let p = null;
  for (let i = 0; i < 8 && !p && h.yerde; i++) { // önce arkası, sonra çevresi
    const a = o.yaw + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 4, x = h.x + Math.sin(a) * 0.9, z = h.z + Math.cos(a) * 0.9, y = w.carp.zemin(x, z, 0.3, h.y + 0.5)?.y;
    if (y !== undefined && h.y - y < 1.5 && gecerliYer(w, x, y, z) && w.carp.goruyor(g, [x, y + 0.5, z])) p = [x, y, z];
  }
  [n.x, n.y, n.z] = p || ayak(o); n.vy = 0; n.yerde = !!p || h.yerde; n.sakli = 0;
  w.olay('yoldasTasindi', { yoldas: n.no, sahip: n.sahip, x: n.x, y: n.y, z: n.z });
}
function izle(w, n, o) {
  const t = n.t, dx = o.h.x - n.x, dz = o.h.z - n.z, u = Math.hypot(dx, dz), once = [n.x, n.z];
  const hiz = u > t.yakin ? Math.min(t.hiz, (u - t.yakin) / ADIM) : 0;
  yuru(w, n, hiz, t.r, t.boy, w.kisiDunyasi(n, o.no), Math.atan2(-dx, -dz)); // sahibi dışındaki oyunculardan geçmez
  n.vx = (n.x - once[0]) / ADIM; n.vz = (n.z - once[1]) / ADIM;
  n.sakli = w.carp.goruyor(orta(n), govde(o.h)) ? 0 : n.sakli + ADIM;
  if (uzaklik([n.x, n.y, n.z], ayak(o)) > t.menzil || n.sakli > t.sakliSure) yaninaTasi(w, n, o);
}
function gorur(w, n, h) { // görüş konisi + hat; duman, duvar ve görünmezlik saklar
  if (!h?.canli || h.tepe || h.takim === n.takim || !w.hedefGorunur(n.takim, h) || kisit(h).hasarAlmaz) return false;
  const g = gozu(n), p = govde(h.h), a = Math.atan2(-(p[0] - n.x), -(p[2] - n.z)) - n.yaw;
  if (uzaklik(g, p) > n.t.gorus || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > n.t.koni * DERECE) return false;
  return w.gorusAcik(g, p) || w.gorusAcik(g, [h.h.x, h.h.y + 1.6 - 0.5 * h.h.comel, h.h.z]);
}
function hedefSec(w, n) {
  if (n.hedef && gorur(w, n, w.oyuncu(n.hedef))) return w.oyuncu(n.hedef);
  let en = null; for (const h of w.oyuncular.values()) if (gorur(w, n, h) && (!en || uzaklik(orta(n), govde(h.h)) < uzaklik(orta(n), govde(en.h)))) en = h;
  n.hedef = en ? en.no : 0; n.tepki = n.t.tepki; return en;
}
function atesle(w, n, h, ad) {
  const s = SILAHLAR[ad], t = n.t, a = gozu(n), g = [h.h.x, h.h.y + 1.2 - 0.5 * h.h.comel, h.h.z], dx = g[0] - a[0], dz = g[2] - a[2];
  const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(g[1] - a[1], Math.hypot(dx, dz)), aci = (yayilim(s, { vx: n.vx, vz: n.vz, yerde: n.yerde, comel: 0, inisT: 0 }, n.seri) * t.yayilim + t.yayilimEk) * DERECE, r = rastgele(karma(w.tohum, n.no, ++n.atisNo));
  const sac = () => { const f = r() * Math.PI * 2, q = aci * Math.sqrt(r()); return { yaw: yaw + Math.cos(f) * q, pitch: pitch + Math.sin(f) * q }; };
  const e = { silah: ad, delme: s.delme, ...(s.sacma > 1 ? { sacmalar: Array.from({ length: s.sacma }, sac) } : sac()) };
  const hedefler = [...w.oyuncular.values()].filter((q) => dusmanMi(n.takim)(q) && !q.tepe).map((q) => ({ no: q.no, x: q.h.x, y: q.h.y, z: q.h.z, yaw: q.yaw, comel: q.h.comel, can: q.can }));
  const c = atisCoz(takimGozu(w, n.takim), a, e, hedefler, (p, v, u) => w.isinNesne(p, v, u, n.takim)); n.seri++; n.yaw = yaw; n.pitch = pitch;
  w.olay('yoldasAtes', { yoldas: n.no, oyuncu: n.sahip, silah: ad, x: a[0], y: a[1], z: a[2], uclar: c.yollar.map((y) => y.parcalar[y.parcalar.length - 1].b), hedefler: c.isabetler.map((q) => q.hedef.no), menzil: s.susturucu ? SUSTURUCU_MENZIL : null });
  for (const q of c.nesneler) w.nesneHasar(q.no, q.hasar * t.hasar, n.sahip);
  for (const q of c.isabetler) w.hasarUygula(q.hedef.no, q.toplam * t.hasar, { kaynak: n.sahip, tur: 'yoldas', bolge: q.bolge, yoldas: true });
}
export function yoldaslarAdim(w) {
  for (const n of [...w.yoldaslar]) {
    if (n.bitti) continue;
    const o = w.oyuncu(n.sahip); if (!o?.canli) { yoldasKaldir(w, n, 'sahip'); continue; }
    izle(w, n, o); if (n.bekle > 0) n.bekle -= ADIM;
    const ad = o.silah?.elde || VARSAYILAN_TABANCA, s = SILAHLAR[ad]; // o.silah: envanter durumu (raunt.js bağlar)
    if (o.tepe || o.donma || w.kilitli || s.yakin || susturmaYeri(w, orta(n))) { n.hedef = 0; n.seri = 0; continue; } // sahibi Q / E'deyken, elinde bıçak varken ve susturma alanında ateş yok
    const h = hedefSec(w, n); if (!h) { n.yaw = o.yaw; n.pitch = 0; n.seri = 0; continue; }
    if (n.tepki > 1e-9 && (n.tepki -= ADIM) > 1e-9) continue;
    if (n.bekle <= 1e-9) { n.bekle = Math.max(n.bekle, -ADIM) + 1 / s.atisHizi; atesle(w, n, h, ad); }
  }
  w.yoldaslar = w.yoldaslar.filter((n) => !n.bitti);
}

// --- dünyanın çağırdığı ortak kancalar
export function omurgaAdim(w) { // etkiler ilerledikten sonra
  for (const o of w.oyuncular.values()) { if (!o.canli) continue; tepeAdim(w, o); donmaAdim(w, o); if (kiranMi(o)) tetikle(w, o); } // tetikle: ulti eşikten SONRA dolduysa (küre, kurma)
  kirmaAdim(w);
  for (const k of w.sonGorulen) k.kalan -= ADIM;
  if (w.sonGorulen.length) w.sonGorulen = w.sonGorulen.filter((k) => k.kalan > 1e-9);
}
export function omurgaOldu(w, o) { o.tepe = o.donma = null; const n = yoldasBul(w, o.no); if (n) yoldasKaldir(w, n, 'sahip'); }
export function omurgaRauntBasi(w) { // w.temizle'den önce
  for (const n of w.yoldaslar) yoldasKaldir(w, n, 'raunt');
  for (const o of w.oyuncular.values()) { o.tepe = o.donma = o.omurga = null; if (kiranMi(o)) sayac(w, o); }
}
