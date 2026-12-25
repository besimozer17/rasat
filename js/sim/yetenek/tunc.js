// TUNÇ'un kuralları: Kazan Kalkışı (hareketliAdim içinde yürür: host ve konuk tahmini birebir aynı), Buhar Püskürtme konisi, kor güdümü, Basınç Topu, sonar pasifi.
// Kazanın durumu o.hy.kz: {hak, yakit: kalan yakıt (sn), on: şu an yakıyor, in: yumuşak iniş, y0: en son basılan zemin, p: önceki adımın tuşları, son: susma nedeni}
import { ADIM, HAREKET as HR } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { boy, cekimi } from '../hareket.js';
import { DURUM, harca } from './durum.js';
import { etkiBul, gorunmezMi, kisit, sabitMi } from './durum-etkisi.js';
import { govde, itme, tasi, tusYonu } from './hareket-yetenek.js';
import { YETENEK_DUGME } from './girdi.js';
import { bakis, goz } from './hedefleme.js';
import { hizVer, mermiHiz, mermiKur } from './mermi.js';
import { takimGozu } from './siper.js';
import { birim, derece, dondur, fark, ileri, nokta, sinirla, uz, uzaklik } from './vektor.js';

const YON = D.ileri | D.geri | D.sol | D.sag;
const kazanTanimi = (o) => (o.set?.E?.tur === 'kazanKalkisi' ? o.set.E : null);
export const kazanYaniyor = (o) => !!o?.hy?.kz?.on;
export const yakitOrani = (o) => { const t = kazanTanimi(o); return t ? sinirla((o.hy.kz?.yakit || 0) / t.yakit, 0, 1) : 0; };
const yaklas = (a, b, k) => a + sinirla(b - a, -k, k);

// --- E: Kazan Kalkışı
function sustur(k, olaylar, neden) { if (!k.on) return; k.on = false; k.son = neden; olaylar.push({ tip: 'kazanSustu', neden }); }
// Her hareket adımının başında. serbest: kısıtlayan etki yok · carpan: hız çarpanı. true: hareketi bu adımda kazan yürüttü.
export function kazanAdim(o, g, w, serbest, olaylar, gizli = false, carpan = 1) {
  const t = kazanTanimi(o); if (!t) return false;
  const d = o.h, E = YETENEK_DUGME.E, k = o.hy.kz ||= { hak: o.yuva?.E?.hak || 0, yakit: 0, on: false, in: false, y0: d.y, p: g.d, son: null }, yeni = g.d & ~k.p;
  k.p = g.d; if (o.yetSinirsiz) k.hak = t.hak;
  if (d.yerde && !k.on) { k.y0 = d.y; k.in = false; }
  if (!serbest) { sustur(k, olaylar, 'etki'); k.in = false; return false; }
  if (k.on && !(g.d & E)) sustur(k, olaylar, 'birakti');
  if (!k.on && yeni & E && !gizli && !o.basincta) {
    if (k.hak > 0 && (k.yakit <= 1e-6 || o.yetSinirsiz)) { k.yakit = t.yakit; k.hak--; olaylar.push({ tip: 'kazanDoldu' }); }
    if (k.yakit > 1e-6) { k.on = k.in = true; k.son = null; o.hy.affi = 0; o.hy.kalkis = null; olaylar.push({ tip: 'kazanKalkti' }); }
    else olaylar.push({ tip: 'kazanBos' });
  }
  if (k.on && (k.yakit -= ADIM) <= 1e-6) { k.yakit = 0; sustur(k, olaylar, 'yakit'); }
  if (!k.on) return false;
  // yükselme: tavan, en son basılan zeminden ölçülür; havada yeniden basmak tavanı yükseltmez
  const kalan = k.y0 + t.tavan - d.y, vy = yaklas(d.vy, sinirla(kalan * 4, -t.inis, t.yuksel), t.ivme * ADIM * (d.vy < 0 ? 2 : 1)), [x, z] = g.d & YON ? tusYonu(g.d, g.yaw) : [0, 0], h = t.yatay * carpan;
  const fx = x * h - d.vx, fz = z * h - d.vz, u = Math.hypot(fx, fz), a = Math.min(1, t.yatayIvme * ADIM / (u || 1)), c = tasi(d, d.vx + fx * a, vy, d.vz + fz * a, ADIM, w);
  d.vx = c.vx; d.vy = d.yerde ? 0 : c.vy; d.vz = c.vz; d.tepeY = d.y; k.in = true;
  if (d.comel > 0 && w.tavan(d.x, d.z, HR.yaricap - 0.02, d.y + boy(d)) >= d.y + HR.boy) d.comel = Math.max(0, d.comel - ADIM / HR.kalkmaSuresi);
  d.kalk = 0; d.gozSapma *= Math.exp(-ADIM * 16); d.zipBasili = !!(g.d & D.zipla); d.yavasT = Math.max(0, d.yavasT - ADIM); d.inisT = 0;
  return true;
}
// Kazan sustuktan sonra: kalan buharla yumuşak iniş. hareketAdim'den önce (once: true) ve sonra çağrılır
export function yumusakInis(o, once) {
  const k = o.hy.kz, d = o.h, t = k?.in && !k.on && kazanTanimi(o); if (!t || d.yerde || d.vy >= 0) return;
  if (once) { d.vy = Math.max(d.vy, Math.min(-t.inis + cekimi(d) * ADIM / 2, d.vy + t.fren * ADIM)); d.tepeY = d.y; } else if (d.vy > -t.inis - cekimi(d) * ADIM) d.vy = Math.max(d.vy, -t.inis);
}
// host: hak yuvada durur, tahmin için hy'ye yansır; görünen hâl etkiden herkese gider
export function kazanHak(o) { if (o.hy.kz) o.hy.kz.hak = o.yuva.E?.hak || 0; }
export function kazanOlayi(w, o, e) { if (e.tip === 'kazanDoldu') harca(o.yuva.E, o.set.E); }
export function kazanEsle(w) { // her adım sonunda: bırakma, ölüm, ışınlanma, sersemleme, raunt sonu, hepsi buradan geçer
  for (const o of w.oyuncular.values()) {
    const k = o.hy.kz, on = o.canli && !!k?.on, inis = o.canli && !!k?.in && !on && !o.h.yerde; if (!k && !o.kzVar && !o.kzIn) continue; const yer = { oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z };
    if (on !== !!o.kzVar) { o.kzVar = on; if (on) { w.etkiVer(o, 'buharda', kazanTanimi(o).yakit + 0.3, {}, { sahip: o.no }); w.olay('kazanKalkti', yer); } else { if (etkiBul(o, 'buharda')) w.etkiKaldir(o, 'buharda'); w.olay('kazanSustu', { ...yer, neden: k?.son || 'etki' }); } }
    if (inis !== !!o.kzIn) { o.kzIn = inis; if (inis) w.etkiVer(o, 'buharInis', 10, {}, { sahip: o.no }); else { if (etkiBul(o, 'buharInis')) w.etkiKaldir(o, 'buharInis'); if (o.canli && !on && o.h.yerde) w.olay('kazanIndi', yer); } }
  }
}
export function tuncRauntBasi(o) { o.kzVar = o.kzIn = o.basincta = false; o.basinc = null; }
export function kazanSogut(o) { if (o.hy.kz) o.hy.kz.yakit = 0; } // alım evresi biter: yarım yakıt raunda taşınmaz, hak dolu gelir

// --- Pasif: silahla vurulan düşman 1 sn takıma işaretlenir. Yalnız yeni işarette haber verilir
export function derinYanki(w, o, b) {
  const k = w.oyuncu(b.kaynak), p = k?.set.pasif; if (p?.id !== 'derinYanki' || k.takim === o.takim || b.yoldas || !(o.can > 0)) return;
  const eski = etkiBul(o, 'isaretli', k.takim); if (w.etkiVer(o, 'isaretli', p.sure, { anahtar: k.takim }, { sahip: k.no }) && !eski) w.olay('yankiVurdu', { oyuncu: k.no, takim: k.takim, hedefKisi: o.no, x: o.h.x, y: o.h.y, z: o.h.z });
}

// --- C: Buhar Püskürtme. Koni sahibinin gözünden, baktığı yöne; buhar 'yayil' sürede uzar. Her düşmana bir kez değer
const NOKTA = (h) => [govde(h), [h.x, h.y + 0.3, h.z], [h.x, h.y + boy(h) - 0.15, h.z]];
export function konide(g, v, h, r, aci) { // gövdenin bir yeri konide mi
  return NOKTA(h).filter((p) => { const f = fark(p, g), u = uz(f); return u <= r && (u < 1.1 ? nokta(f, v) > -0.2 : derece(f.map((q) => q / u), v) <= aci + Math.atan2(HR.yaricap, u) * 180 / Math.PI); });
}
export function buharAdim(w, a) {
  const o = w.oyuncu(a.sahip); if (!o?.canli || o.tepe || kisit(o).yetenekKilidi) { a.sure = 0; return; }
  const dunya = takimGozu(w, o.takim), g = goz(o), v = bakis(o), r = a.r * Math.min(1, a.yas / a.yayil + 0.15); a.x = g[0]; a.y = g[1]; a.z = g[2];
  for (const h of w.oyuncular.values()) {
    if (!h.canli || h.tepe || h.takim === a.takim || a.vurulan.includes(h.no) || w.kilitli || !konide(g, v, h.h, r, a.aci).some((p) => dunya.goruyor(g, p))) continue;
    a.vurulan.push(h.no); const u = Math.hypot(v[0], v[2]), f = u > 0.3 ? [v[0] / u, v[2] / u] : (([x, , z]) => { const q = Math.hypot(x, z) || 1; return [x / q, z / q]; })(fark(govde(h.h), g)), k = 1 - 0.4 * sinirla(uzaklik(g, govde(h.h)) / a.r, 0, 1);
    if (!sabitMi(h)) itme(h, f[0] * a.itme * k, a.kaldir * k, f[1] * a.itme * k);
    w.etkiVer(h, 'bugu', a.bugu, { gorus: a.gorus }, a); if (a.hasar) w.hasarUygula(h.no, a.hasar, { kaynak: o.no, ornek: a.kok, tur: 'buharPuskurtme', bolge: 'govde' }); w.olay('buharDegdi', { oyuncu: o.no, hedefKisi: h.no, x: h.h.x, y: h.h.y, z: h.h.z });
  }
}

// --- Q: Kor Şişeleri. Korlar yelpaze açılıp hedefe döner; hedef yoksa nişangâhın gösterdiği yere toplanır
const SACIL = [[0, 0.3], [-0.24, 0.2], [0.24, 0.2], [-0.44, 0.08], [0.44, 0.08]]; // [yana, yukarı] rad
export function korHedefleri(w, o, t) { // sınırlı açı + menzil + açık görüş; nişangâha en yakın önce
  const g = goz(o), v = bakis(o), l = [];
  for (const h of w.oyuncular.values()) { if (!h.canli || h.tepe || h.takim === o.takim || gorunmezMi(h)) continue; const p = govde(h.h), f = fark(p, g), u = uz(f), a = derece(f.map((q) => q / (u || 1)), v); if (u <= t.menzil && a <= t.koni && (w.gorusAcik(g, p) || w.gorusAcik(g, goz(h)))) l.push([a, h.no]); }
  return l.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((q) => q[1]);
}
export function korSac(w, o, s, t, ekle) {
  const g = goz(o), v = bakis(o), h = korHedefleri(w, o, t), sag = [Math.cos(o.yaw), 0, -Math.sin(o.yaw)], c = w.carp.isin(...g, ...v, t.menzil), yer = ileri(g, v, c ? c.t : t.menzil);
  SACIL.slice(0, t.adet).forEach(([yan, yuk], i) => {
    const p = [g[0] + sag[0] * yan * 0.7, g[1] + 0.12, g[2] + sag[2] * yan * 0.7], b = w.carp.goruyor(g, p) ? p : g; // sırttaki kazanın üstünden; duvar dibinde gözden
    const m = mermiKur(w.yeniNo(), { ...t.mermi, x: b[0], y: b[1], z: b[2], kok: s.ornek, sahip: o.no, takim: o.takim, yuva: s.yuva, son: 'kor', t, can: t.can, kovala: h.length ? h[i % h.length] : 0, yer });
    hizVer(m, birim([v[0] + sag[0] * yan, v[1] + yuk, v[2] + sag[2] * yan]), t.hiz); ekle(w, m);
  });
}
export function korGudum(w, m) { // mermiAdim'den önce: hedefi görmüyorsa düz gider
  const t = m.t, p = [m.x, m.y, m.z], h = m.kovala ? w.oyuncu(m.kovala) : null, hiz = mermiHiz(m); if (m.yas < t.acilma || hiz < 1e-6) return; let y = null;
  if (h) { const q = h.canli && !h.tepe && !gorunmezMi(h) ? [govde(h.h), goz(h)].find((k) => w.gorusAcik(p, k)) : null; if (q) y = q; } else if (m.yer) { if (uzaklik(p, m.yer) < 1.5) m.yer = null; else y = m.yer; }
  if (y) hizVer(m, dondur([m.vx / hiz, m.vy / hiz, m.vz / hiz], birim(fark(y, p)), t.donus * ADIM), hiz);
  m.haber = (m.haber || 0) + 1; if (m.haber % 9 === 0) w.olay('mermiYon', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz });
}

// --- X: Basınç Topu. Sol tık basılı: kazan dolar (dolum), dolunca akım başlar. Bırakınca durur; doldurma baştan alınır, kalan akım saklanır.
// Durumu yuvada değil o.basinc'tedir {evre: 0 boş | 1 doluyor | 2 akıyor, t, kalan, tik}; kalan ondalığı s.kalan'a (0-10) yansır
export const akimYaricap = (t, u) => t.yaricap[0] + (t.yaricap[1] - t.yaricap[0]) * sinirla(u / t.acilma, 0, 1);
const basili = (o) => o.canli && o.elde === 'X' && o.yuva.X.durum === DURUM.NISAN && !!(o.g?.d & D.ates) && !kazanYaniyor(o) && !kisit(o).atesKilidi && !kisit(o).yetenekKilidi;
export function basincBaslat(w, o, t) { o.basinc = { evre: 0, t: 0, kalan: t.akim, tik: 0 }; }
export function basincKes(w, o, neden) {
  const b = o.basinc; o.basincta = false; if (!b?.evre) return; const e = b.evre; b.evre = 0; b.t = 0;
  for (const tur of ['basincDolum', 'basincAkim']) if (etkiBul(o, tur)) w.etkiKaldir(o, tur); w.olay('basincKesildi', { oyuncu: o.no, neden, akti: e === 2 });
}
export function basincAdim(w, o, s, t) {
  const b = o.basinc; if (!b) return; if (!basili(o)) { basincKes(w, o, 'birakti'); return; }
  if (!b.evre) { b.evre = 1; b.t = 0; o.basincta = true; w.etkiVer(o, 'basincDolum', t.dolum + 0.05, {}, { sahip: o.no }); w.olay('basincDoluyor', { oyuncu: o.no, sure: t.dolum }); }
  if (b.evre === 1) { if ((b.t += ADIM) < t.dolum - 1e-9) return; b.evre = 2; b.tik = 0; w.etkiKaldir(o, 'basincDolum'); w.etkiVer(o, 'basincAkim', b.kalan + 0.1, {}, { sahip: o.no }); w.olay('basincAkti', { oyuncu: o.no, sure: b.kalan }); }
  b.kalan -= ADIM; const on = Math.max(0, Math.ceil(b.kalan / t.akim * 10 - 1e-6)); if (on !== s.kalan) s.kalan = on;
  if ((b.tik -= ADIM) <= 1e-9) { b.tik += t.tik; akimVur(w, o, t); }
  if (b.kalan <= 1e-6) { basincKes(w, o, 'bitti'); s.pencere = 1e-6; o.hy.silahT = Math.max(o.hy.silahT, t.toparlanma); o.tetikBekle = true; } // yuvaAdim aynı adımda yuvayı kapatır
}
function akimVur(w, o, t) {
  const dunya = takimGozu(w, o.takim), g = goz(o), v = bakis(o), c = dunya.isin(...g, ...v, t.menzil), son = c ? c.t : t.menzil, pay = (u) => 1 - (1 - t.uzakPay) * sinirla((u - t.tam) / (t.menzil - t.tam), 0, 1);
  const icinde = (p, ek) => { const f = fark(p, g), u = nokta(f, v); return u > 0 && u < son + 0.3 && uz(f.map((q, i) => q - v[i] * u)) <= akimYaricap(t, u) + ek && dunya.goruyor(g, p) ? u : -1; };
  for (const h of [...w.oyuncular.values()]) {
    if (!h.canli || h.tepe || h.takim === o.takim) continue; let u = -1; for (let i = 0; i <= 4 && u < 0; i++) u = icinde([h.h.x, h.h.y + 0.2 + (boy(h.h) - 0.35) * i / 4, h.h.z], HR.yaricap * 0.8); if (u < 0) continue;
    w.etkiVer(h, 'yavas', t.yavasSure, { anahtar: 'basinc', carpan: t.yavas }, { sahip: o.no }); w.hasarUygula(h.no, Math.round(t.hasar * pay(u)), { kaynak: o.no, ornek: w.yeniNo(), tur: 'basincTopu', bolge: 'govde' });
  }
  for (const n of w.vurulabilirler()) if (n.takim !== o.takim && icinde([n.x, n.y, n.z], n.r) >= 0) w.nesneHasar(n.no, t.hasar, o.no);
  w.kordonKes(g, v, son, o.takim, 0.4); if (c?.parca.alan) w.parcaHasar(c.parca, t.hasar);
}
