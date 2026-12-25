// TEBDİL (kılık değiştiren): Kıvılcım Koşusu (Q), İz Süren (E), Gülle (C), Azman (ulti), Yırtıcı (pasif). Kurallar burada; sayılar kadro.js'te.
// Tasarım: IS_OZET/2026-12-23_arena-donusen.md. o.bicim {tur, evre: 'donusum' | 'etkin', yuva, ornek, tanim, ...} biçim sürerken doludur.
// Süreler ve kilitler etkilerdedir (donusum, kivilcim, izSuren, gulle, azman, izleniyor, susturma): etkiler ağdan gittiği için istemci tahmini de aynı kuralı işletir.
// Gülle'nin hareketi hareket-yetenek.js'te (gulleAdim), susturmanın ve pasifin silaha etkisi silah.js'te.
import { kapiEngelleri } from '../kapi.js';
import { ADIM } from '../ayar.js';
import { Gezinme } from '../gezinme.js';
import { DURUM, gec } from './durum.js';
import { etkiBul, sabitMi } from './durum-etkisi.js';
import { CIKIS_HIZ, govde, itme } from './hareket-yetenek.js';
import { yuvaBirak } from './yetenekler.js';
import { uzaklik } from './vektor.js';

const SURESIZ = 9999; // sn: ölene / raunt bitene kadar
const VURUS_ADIM = 12; // elektrik alanı 0,2 sn'de bir vurur
const rakipler = (w, o) => [...w.oyuncular.values()].filter((h) => h.canli && !h.tepe && h.takim !== o.takim);
const yeri = (o) => ({ x: o.h.x, y: o.h.y, z: o.h.z });
function etkiKaldir(w, o, tur, anahtar = null) {
  const l = o.etkiler.filter((e) => e.tur === tur && (anahtar === null || e.anahtar === anahtar)); if (!l.length) return false;
  o.etkiler = o.etkiler.filter((e) => !l.includes(e)); for (const e of l) w.olay('etkiBitti', { oyuncu: o.no, tur, anahtar: e.anahtar }); return true;
}

// --- biçim: dönüşüm -> etkin -> insan hâli
export function bicimBaslat(w, o, s, t) {
  o.bicim = { tur: t.bicim, evre: 'donusum', yuva: s.yuva, ornek: s.ornek, tanim: t }; gec(s, DURUM.ETKIN);
  w.olay('bicimBasladi', { oyuncu: o.no, takim: o.takim, bicim: t.bicim, ...yeri(o), yaw: o.yaw, donusum: t.donusum, sure: t.sure ?? null });
  w.etkiVer(o, 'donusum', t.donusum, { bicim: t.bicim }, { sahip: o.no, ornek: s.ornek });
}
function etkinles(w, o) {
  const b = o.bicim, t = b.tanim, sure = t.sure ?? SURESIZ; b.evre = 'etkin';
  w.etkiVer(o, b.tur, sure, { ...t.etki }, { sahip: o.no, ornek: b.ornek });
  w.olay('bicimOldu', { oyuncu: o.no, takim: o.takim, bicim: b.tur, ...yeri(o), yaw: o.yaw, sure: t.sure ?? null });
  if (b.tur === 'izSuren') b.iz = { hedef: 0, t: 0, yol: [], n: -1 };
  if (b.tur === 'gulle') { b.carpilan = {}; b.tik = 0; }
}
// neden: sure | tus | duvar | olum | raunt
export function bicimBitir(w, o, neden) {
  const b = o.bicim; if (!b) return;
  if (b.iz) izBirak(w, o, b);
  o.bicim = null; etkiKaldir(w, o, 'donusum'); etkiKaldir(w, o, b.tur);
  if (b.tur === 'gulle') { const u = Math.hypot(o.h.vx, o.h.vz); if (u > CIKIS_HIZ) { o.h.vx *= CIKIS_HIZ / u; o.h.vz *= CIKIS_HIZ / u; } }
  if (neden !== 'olum' && neden !== 'raunt') o.hy.silahT = Math.max(o.hy.silahT, b.tanim.cikis || 0); // silahı yeniden eline alır
  yuvaBirak(w, o.no, b.yuva, b.ornek);
  w.olay('bicimBitti', { oyuncu: o.no, takim: o.takim, bicim: b.tur, neden, ...yeri(o) });
  if (b.tur === 'azman') susturmaAdim(w); // alan o anda kalkar
}
export const bicimCikilir = (o) => o.bicim?.evre === 'etkin' && o.bicim.tur !== 'azman'; // tuşla erken çıkış

// --- E: İz Süren. Hedef başta seçilir (en yakın canlı rakip), ölürse sıradakine geçilir; yol 0,5 sn'de bir yenilenir.
function gezinmeAl(w, o) { // ilk kullanımda kurulur; verilmediyse (deneme haritası) dünyanın kendi haritasından
  if (typeof w.gezinme === 'function') w.gezinme = w.gezinme();
  const h = o.h; return (w.gezinme ||= new Gezinme(w.carp.taban, { tohumlar: [[h.x, w.carp.zemin(h.x, h.z, 0.3, h.y + 0.1)?.y ?? h.y, h.z]] }));
}
const yuvarla = (v) => Math.round(v * 100) / 100;
function yolBul(w, o, h, ara) {
  const g = gezinmeAl(w, o), a = o.h, b = h.h, engel = kapiEngelleri(w.kapilar); // kehribar set haritada yoktur: varsa çevresinden dolaşılır
  for (const q of w.alanlar) if (q.parcalar && !q.bitti) for (const p of q.parcalar) if (!p.kalkti) engel.push({ x: (p.x0 + p.x1) / 2, z: (p.z0 + p.z1) / 2, r: 1.5, ek: 40 });
  const l = g.yol([a.x, a.y, a.z], [b.x, b.y, b.z], engel); if (!l) return null;
  l[0] = [a.x, l[0][1], a.z]; const c = [l[0]];
  for (let i = 1; i < l.length; i++) { // çizgi basamak ve rampada zemini izlesin diye sık nokta
    const [x0, y0, z0] = l[i - 1], [x1, y1, z1] = l[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / ara));
    for (let k = 1; k <= n; k++) { const f = k / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, y = g.yukseklik(x, z); c.push([x, k === n || Number.isNaN(y) ? y0 + (y1 - y0) * f : y, z]); }
  }
  return c.map((p) => p.map(yuvarla));
}
function izBirak(w, o, b) {
  const h = w.oyuncu(b.iz.hedef); b.iz.hedef = 0; if (!h) return;
  etkiKaldir(w, h, 'izleniyor', String(o.no)); w.olay('izlenmeBitti', { oyuncu: h.no });
}
function izAdim(w, o, b) {
  const q = b.iz, t = b.tanim; let h = w.oyuncu(q.hedef);
  if (h && !h.canli) { izBirak(w, o, b); h = null; q.t = 0; }
  if (w.kilitli || (q.t -= ADIM) > 1e-9) return; // alım evresinde iz sürülmez
  q.t = t.yenile; const kalan = etkiBul(o, 'izSuren').kalan, once = q.yol; q.yol = []; q.n = w.n;
  const adaylar = h ? [h] : rakipler(w, o).map((r) => [r, uzaklik(govde(o.h), govde(r.h))]).sort((x, y) => x[1] - y[1] || x[0].no - y[0].no).map(([r]) => r);
  for (const r of adaylar) {
    const yol = yolBul(w, o, r, t.nokta); if (!yol) continue;
    if (!h) { q.hedef = r.no; w.olay('izlenmeBasladi', { oyuncu: r.no, sure: kalan }); }
    q.yol = yol; break;
  }
  if (q.hedef) w.etkiVer(w.oyuncu(q.hedef), 'izleniyor', kalan, { anahtar: String(o.no) }); // kimin izlediği söylenmez
  if (q.yol.length || once.length) w.olay('izYolu', { oyuncu: o.no, yol: q.yol }); // yalnız sahibine gider (OLAY: ozel)
}
export const izYolu = (w, no) => (w.kilitli ? [] : null) || w.oyuncu(no)?.bicim?.iz?.yol || [];

// --- C: Gülle. Yuvarlanma hareketliAdim'dedir; burada çarpma ve elektrik alanı.
function gulleVur(w, o, b) {
  const t = b.tanim, yon = etkiBul(o, 'gulle')?.yon ?? o.yaw, vx = -Math.sin(yon), vz = -Math.cos(yon), c = t.carpma, e = t.elektrik, orta = govde(o.h), vurur = ++b.tik % VURUS_ADIM === 0;
  for (const h of rakipler(w, o)) {
    const dx = h.h.x - o.h.x, dz = h.h.z - o.h.z, g = govde(h.h), u = uzaklik(orta, g); if (u > e.r + 1 || !w.carp.goruyor(orta, g)) continue;
    if (Math.hypot(dx, dz) <= c.temas && Math.abs(h.h.y - o.h.y) < 1.5 && w.n - (b.carpilan[h.no] ?? -Infinity) >= c.ara / ADIM - 1e-6) {
      b.carpilan[h.no] = w.n; const yan = dx * -vz + dz * vx < 0 ? -1 : 1; // önünden yana savrulur
      w.olay('gulleCarpti', { oyuncu: o.no, hedef: h.no, x: h.h.x, y: h.h.y, z: h.h.z });
      w.etkiVer(h, 'sersem', c.sersem, {}, { sahip: o.no, ornek: b.ornek });
      if (!sabitMi(h)) itme(h, vx * c.itme - vz * yan * c.yanItme, c.yukari, vz * c.itme + vx * yan * c.yanItme);
      w.hasarUygula(h.no, c.hasar, { kaynak: o.no, ornek: b.ornek, tur: 'gulle' });
    }
    if (vurur && u <= e.r) w.hasarUygula(h.no, e.hasar * VURUS_ADIM * ADIM, { kaynak: o.no, ornek: b.ornek, tur: 'gulleElektrik' });
  }
  if (vurur) for (const n of w.vurulabilirler()) if (n.tur !== 'yoldas' && n.takim !== o.takim && uzaklik(orta, [n.x, n.y, n.z]) <= e.r && w.carp.goruyor(orta, [n.x, n.y, n.z])) w.nesneHasar(n.no, e.hasar * VURUS_ADIM * ADIM, o.no); // ateşteki kural: yetenek nesneleri de hasar alır
}

// --- X: Azman'ın susturma alanı. Yeri etkiden okunur (istemcide de çalışır). Dönen: {oyuncu (Azman), takim, x, y, z, r} | null
export function susturmaYeri(w, p) {
  let en = null, u0 = Infinity;
  for (const o of w.oyuncular.values()) {
    const e = o.canli && etkiBul(o, 'azman'); if (!e) continue;
    const g = govde(o.h), u = uzaklik(p, g); if (u <= e.r && u < u0) { u0 = u; en = { oyuncu: o.no, takim: o.takim, x: g[0], y: g[1], z: g[2], r: e.r }; }
  }
  return en;
}
export function susturmaAdim(w) {
  for (const o of w.oyuncular.values()) {
    if (!o.canli) continue;
    const a = o.tepe ? null : susturmaYeri(w, govde(o.h)), var_ = etkiBul(o, 'susturma');
    if (a && !var_) { w.etkiVer(o, 'susturma', SURESIZ, {}, { sahip: a.oyuncu }); w.olay('susturmaGirdi', { oyuncu: o.no, azman: a.oyuncu }); }
    else if (!a && var_) { etkiKaldir(w, o, 'susturma'); w.olay('susturmaCikti', { oyuncu: o.no }); }
  }
}

// --- dünyanın çağırdığı ortak kancalar
export function tebdilAdim(w) { // etkiler ilerledikten sonra
  for (const o of w.oyuncular.values()) {
    const b = o.bicim; if (!b || !o.canli) continue;
    if (b.evre === 'donusum') { if (!etkiBul(o, 'donusum')) { etkinles(w, o); if (b.iz) izAdim(w, o, b); } continue; }
    if (b.tur === 'gulle') gulleVur(w, o, b);
    if (!etkiBul(o, b.tur)) bicimBitir(w, o, 'sure'); else if (b.iz) izAdim(w, o, b);
  }
  susturmaAdim(w);
}
export function tebdilOldu(w, o) { bicimBitir(w, o, 'olum'); }
export function tebdilRauntBasi(w) { for (const o of w.oyuncular.values()) bicimBitir(w, o, 'raunt'); } // w.temizle'den önce
