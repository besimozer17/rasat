// Raunt ekonomisi ve alım kuralları. three.js'e ve DOM'a bağlı değil; ağda host bunu yürütür.
import { SILAHLAR, KALKANLAR, VARSAYILAN_TABANCA } from './silah-veri.js';
import { silahKoy, silahCek, yuvadanCikar, enIyi, yereKoy, doluMermi } from './envanter.js';
import { kalkanTak } from './silah.js';

export const KREDI = { baslangic: 800, uzatma: 5000, azami: 9000, kazan: 3000, kayip: [1900, 2400, 2900], sagKalanKayip: 1000, les: 200, kurma: 300, cozme: 300 };
export const ALIM_SURESI = { normal: 15, ilk: 45 }; // normal: kullanıcı kararı 23.12 (kaynakta 30); ilk raunt ve yarı başı 45

// kancalar.bolge(oyuncu) -> bool: alım bölgesi sınırı (yoksa her yer) · yetenekler: [{yuva, ad, fiyat, hak, azami, simge}]
export const hesapKur = (o = {}) => ({ kredi: KREDI.baslangic, sinirsiz: false, kayipSeri: 0, alinan: [], evre: { acik: true, kalan: Infinity }, atesKurali: true, yetenekler: [], kancalar: {}, ...o });

export const alimAcik = (h, oyuncu) => h.evre.acik && h.evre.kalan > 0 && (!h.kancalar.bolge || h.kancalar.bolge(oyuncu));
export const alimAdim = (h, dt) => { if (h.evre.acik && h.evre.kalan !== Infinity && (h.evre.kalan = Math.max(0, h.evre.kalan - dt)) === 0) h.evre.acik = false; };
export const krediEkle = (h, n) => { h.kredi = Math.max(0, Math.min(KREDI.azami, h.kredi + n)); return h.kredi; };
// Yeni alım evresi: önceki raundun alımları artık satılamaz
export function rauntBasla(h, { sure = ALIM_SURESI.normal } = {}) { h.alinan = []; h.evre = { acik: true, kalan: sure }; }
export function rauntBitir(h, { kazandi, sagKaldi = false }) {
  const n = kazandi ? KREDI.kazan : sagKaldi ? KREDI.sagKalanKayip : KREDI.kayip[Math.min(2, h.kayipSeri)]; h.kayipSeri = kazandi ? 0 : h.kayipSeri + 1; krediEkle(h, n); return n;
}
// Raunt içi ödül: 'les' öldürene, 'kurma' saldıran takımdaki herkese, 'cozme' çözene (replica/recon.md bölüm 2)
export const odul = (h, tur) => krediEkle(h, KREDI[tur]);
// Taraf değişimi ve uzatma rauntu: kredi sabit tutara döner, kayıp serisi silinir
export function yariSifirla(h, { uzatma = false } = {}) { h.kredi = uzatma ? KREDI.uzatma : KREDI.baslangic; h.kayipSeri = 0; h.alinan = []; }
// Gelecek raunt en az (kaybet) ve kazanırsan
export const gelecekKredi = (h) => ({ kaybet: Math.min(KREDI.azami, h.kredi + KREDI.kayip[Math.min(2, h.kayipSeri)]), kazan: Math.min(KREDI.azami, h.kredi + KREDI.kazan) });

const kayit = (h, tur, ad) => h.alinan.find((a) => a.tur === tur && a.ad === ad);
const cikar = (h, k) => h.alinan.splice(h.alinan.indexOf(k), 1);
const yetmez = (h, fiyat) => !h.sinirsiz && h.kredi < fiyat;
const ode = (h, n) => { if (!h.sinirsiz) h.kredi -= n; }, geriOde = (h, n) => { if (!h.sinirsiz) krediEkle(h, n); };

// o: {hesap, w, oyuncu, yer: [], d: {x,y,z}}. Dönüş: {ok, neden?: 'kapali'|'sahip'|'kredi'|'dolu'|'ates'|'yok', eksik?}
// Durum: arayüz kutuyu bununla boyar
export function alimDurumu(o, tur, ad) {
  const { hesap: h, w, oyuncu } = o;
  if (tur === 'yetenek') { const y = h.yetenekler.find((q) => q.yuva === ad); if (!y) return { yok: true, fiyat: 0 }; return { fiyat: y.fiyat, dolu: y.hak >= y.azami, satilir: !!kayit(h, tur, ad), eksik: h.sinirsiz ? 0 : Math.max(0, y.fiyat - h.kredi) }; }
  if (tur === 'silah' && h.silahYok) return { yok: true, neden: 'bicak', fiyat: SILAHLAR[ad].fiyat, eksik: 0 }; // hile: yalnız bıçak
  const f = tur === 'silah' ? SILAHLAR[ad].fiyat : KALKANLAR[ad].fiyat, sahip = tur === 'silah' ? w.yuva[SILAHLAR[ad].yuva] === ad : oyuncu.kalkanTur === ad && oyuncu.kalkan > 0;
  // aynı rauntta alınanın yerine geçiyorsa önce onun bedeli döner
  const eski = tur === 'silah' ? h.alinan.find((a) => a.tur === 'silah' && SILAHLAR[a.ad].yuva === SILAHLAR[ad].yuva) : h.alinan.find((a) => a.tur === 'kalkan');
  const elde = h.kredi + (eski && iadeOlur(o, eski) ? eski.fiyat : 0), tam = tur === 'kalkan' && sahip && oyuncu.kalkan >= KALKANLAR[ad].puan && (oyuncu.havuz ?? 0) >= KALKANLAR[ad].havuz;
  return { fiyat: f, sahip: tur === 'kalkan' ? sahip && (tam || !!kayit(h, tur, ad)) : sahip, satilir: !!kayit(h, tur, ad), eksik: h.sinirsiz ? 0 : Math.max(0, f - elde) };
}
const iadeOlur = (o, k) => !(k.tur === 'silah' && o.hesap.atesKurali && o.w.mermi[k.ad]?.atildi) && (k.tur !== 'silah' || o.w.yuva[SILAHLAR[k.ad].yuva] === k.ad);

export function satinAl(o, tur, ad, olaylar = []) {
  const { hesap: h, w, oyuncu, yer = [], d } = o; if (!alimAcik(h, oyuncu)) return { ok: false, neden: 'kapali' };
  const s = alimDurumu(o, tur, ad); if (s.yok) return { ok: false, neden: s.neden || 'yok' }; if (s.dolu) return { ok: false, neden: 'dolu' }; // antrenman (ateş kuralı yok): elindeki silahı yeniden 'almak' mermisini doldurur
  if (s.sahip && tur === 'silah' && !h.atesKurali) { const m = w.mermi[ad], S = SILAHLAR[ad]; if (m && (m.sarjor < S.sarjor || m.yedek < S.yedek)) { w.mermi[ad] = doluMermi(ad); if (w.elde === ad) w.dolum = 0; return { ok: true, fiyat: 0, doldu: true }; } }
  if (s.sahip) return { ok: false, neden: 'sahip' }; if (s.eksik > 0) return { ok: false, neden: 'kredi', eksik: s.eksik };
  if (tur === 'yetenek') { const y = h.yetenekler.find((q) => q.yuva === ad); ode(h, y.fiyat); y.hak++; h.alinan.push({ tur, ad, fiyat: y.fiyat }); return { ok: true, fiyat: y.fiyat }; }
  if (tur === 'kalkan') {
    const eski = h.alinan.find((a) => a.tur === 'kalkan'), once = eski ? eski.once : { kalkan: oyuncu.kalkan, kalkanTur: oyuncu.kalkanTur ?? null, havuz: oyuncu.havuz ?? 0 };
    if (eski) { geriOde(h, eski.fiyat); cikar(h, eski); } ode(h, s.fiyat); kalkanTak(oyuncu, ad); h.alinan.push({ tur, ad, fiyat: s.fiyat, once }); return { ok: true, fiyat: s.fiyat };
  }
  const y = SILAHLAR[ad].yuva, eski = h.alinan.find((a) => a.tur === 'silah' && SILAHLAR[a.ad].yuva === y && iadeOlur(o, a)); let onceki = null;
  if (eski) { onceki = eski.onceki; geriOde(h, eski.fiyat); cikar(h, eski); yuvadanCikar(w, y); }
  ode(h, s.fiyat); const c = silahKoy(w, ad, {}, olaylar); // raunt başından kalan silah yere düşer; satarsan ve hâlâ oradaysa geri gelir
  if (c) onceki = d ? yereKoy(yer, c, { x: d.x, y: d.y + 0.6, z: d.z }) : c;
  h.alinan.push({ tur, ad, fiyat: s.fiyat, onceki }); return { ok: true, fiyat: s.fiyat };
}

export function geriSat(o, tur, ad, olaylar = []) {
  const { hesap: h, w, oyuncu, yer = [] } = o; if (!alimAcik(h, oyuncu)) return { ok: false, neden: 'kapali' };
  const k = [...h.alinan].reverse().find((a) => a.tur === tur && a.ad === ad); if (!k) return { ok: false, neden: 'yok' }; if (!iadeOlur(o, k)) return { ok: false, neden: 'ates' };
  if (tur === 'yetenek') { const y = h.yetenekler.find((q) => q.yuva === ad); if (y.hak <= 0) return { ok: false, neden: 'yok' }; y.hak--; }
  else if (tur === 'kalkan') Object.assign(oyuncu, k.once);
  else {
    const eldeydi = w.elde === ad; yuvadanCikar(w, SILAHLAR[ad].yuva); const p = k.onceki; if (p && (!p.id || yer.includes(p))) { if (p.id) yer.splice(yer.indexOf(p), 1); silahKoy(w, p.ad, { mermi: p.mermi, skin: p.skin, cek: false }, olaylar); }
    if (SILAHLAR[ad].yuva === 2 && !w.yuva[2]) silahKoy(w, VARSAYILAN_TABANCA, { cek: false }, olaylar); if (eldeydi) silahCek(w, enIyi(w), olaylar);
  }
  geriOde(h, k.fiyat); cikar(h, k); return { ok: true, fiyat: k.fiyat };
}
// Takım arkadaşına silah alma: bedeli veren öder, silah isteyenin eline geçer. Hediye satılamaz (alinan'a yazılmaz); isteyenin bu raunt aynı yuvaya aldığı silahın parası kendine döner.
export function hediyeEt(ver, al, ad, olaylar = []) {
  if (!Object.hasOwn(SILAHLAR, ad) || !(SILAHLAR[ad].fiyat > 0)) return { ok: false, neden: 'yok' }; if (!alimAcik(ver.hesap, ver.oyuncu) || !alimAcik(al.hesap, al.oyuncu)) return { ok: false, neden: 'kapali' };
  const { fiyat, yuva } = SILAHLAR[ad], h = al.hesap; if (al.w.yuva[yuva] === ad) return { ok: false, neden: 'sahip' }; if (yetmez(ver.hesap, fiyat)) return { ok: false, neden: 'kredi', eksik: fiyat - ver.hesap.kredi };
  const eski = h.alinan.find((a) => a.tur === 'silah' && SILAHLAR[a.ad].yuva === yuva && iadeOlur(al, a)); ode(ver.hesap, fiyat);
  if (eski) { geriOde(h, eski.fiyat); cikar(h, eski); yuvadanCikar(al.w, yuva); } h.alinan = h.alinan.filter((a) => a.tur !== 'silah' || SILAHLAR[a.ad].yuva !== yuva);
  const c = silahKoy(al.w, ad, {}, olaylar); if (c && al.d) yereKoy(al.yer, c, { x: al.d.x, y: al.d.y + 0.6, z: al.d.z }); return { ok: true, fiyat };
}
// Alım bitince tabancasız çıkılmaz
export const alimBitti = (w, olaylar = []) => { if (!w.yuva[2]) silahKoy(w, VARSAYILAN_TABANCA, { cek: w.elde === 'bicak' && !w.yuva[1] }, olaylar); };
// Tek tuşla öneri: krediye göre kalkan + ana silah (tam alım, yarım alım, eko)
export function oneri(h) {
  const k = h.sinirsiz ? Infinity : h.kredi; if (k >= 3900) return [['silah', 'tufek'], ['kalkan', 'gokdemir']]; if (k >= 3550) return [['silah', 'ufuk'], ['kalkan', 'gelgit']]; if (k >= 2600) return [['silah', 'gurup'], ['kalkan', 'gokdemir']];
  if (k >= 2000) return [['silah', 'gurup'], ['kalkan', 'hale']]; if (k >= 1500) return [['silah', 'ulker'], ['kalkan', 'hale']]; if (k >= 800) return k >= 1200 ? [['silah', 'zuhal'], ['kalkan', 'hale']] : [['silah', 'zuhal']]; if (k >= 400) return [['kalkan', 'hale']]; return [['silah', 'sihap']].filter(() => k >= 300);
}
