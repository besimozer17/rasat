import { YETENEK_DUGME } from './girdi.js';
// YILDIRAY'ın kuralları: Statik Yük (pasif), Yıldırım Topu (C), Gök İnişi (Q), Şimşek Adımı (E: hareket-yetenek.js'teki atılma), Fırtına (X). Sayılar kadro.js'te.
// Oyuncu kayıtları: o.yuk (biriken yük) · o.tepe {evre: 'yildirim', kalan, x, y, z: KALKTIĞI yer} · o.inisHedef [x, y, z]: yalnız sahibine gider (host.js 'm' bölümü)
import { ADIM, HAREKET as H } from '../ayar.js';
import { boy } from '../hareket.js';
import { DURUM, gec } from './durum.js';
import { etkiSil } from './durum-etkisi.js';
import { govde, hareketYetenekKur } from './hareket-yetenek.js';
import { hizVer } from './mermi.js';
import { mermiSonu, yuvaBirak } from './yetenekler.js';
import { takimGozu } from './siper.js';
import { birim, dondur, fark, sinirla, uz, uzaklik } from './vektor.js';

const dusmanlar = (w, takim) => [...w.oyuncular.values()].filter((h) => h.canli && !h.tepe && h.takim !== takim);

// --- Statik Yük: silah isabeti az, yetenek isabeti çok biriktirir; doluyken gelen yetenek isabeti yakındaki düşmanlara sıçrar
export const yukTanimi = (o) => (o?.set?.pasif?.id === 'yuk' ? o.set.pasif : null);
function yukYaz(w, o, n) {
  const p = yukTanimi(o), once = o.yuk || 0; o.yuk = Math.min(p.azami, n);
  if (o.yuk >= p.azami && once < p.azami) w.olay('yukDoldu', { oyuncu: o.no });
}
export function silahIsabeti(w, h, b) { // hasarUygula'dan; saçmanın bütün taneleri tek isabet sayılır
  const o = w.oyuncu(b.kaynak), p = yukTanimi(o); if (!p || !o.canli || b.yoldas || h.takim === o.takim || o.yukN === w.n) return;
  o.yukN = w.n; yukYaz(w, o, (o.yuk || 0) + p.silah);
}
// Bir yeteneğin aynı anda vurduğu düşmanlar. Dolu yük ilk vurulandan boşalır; duvar arkasına sıçramaz.
export function yetenekIsabeti(w, o, vurulan) {
  const p = yukTanimi(o); if (!p || !vurulan.length) return;
  if ((o.yuk || 0) < p.azami) { yukYaz(w, o, (o.yuk || 0) + p.yetenek); return; }
  const m = govde(vurulan[0].h), l = dusmanlar(w, o.takim).filter((h) => !vurulan.includes(h)).map((h) => ({ h, u: uzaklik(m, govde(h.h)) })).filter((q) => q.u <= p.menzil && w.carp.goruyor(m, govde(q.h.h))).sort((a, b) => a.u - b.u || a.h.no - b.h.no).slice(0, p.hedef);
  if (!l.length || w.kilitli) return; // sıçrayacak kimse yok: yük durur
  o.yuk = 0;
  for (const { h } of l) { const g = govde(h.h); w.olay('yukSicradi', { oyuncu: o.no, hedefKisi: h.no, x: m[0], y: m[1], z: m[2], bx: g[0], by: g[1], bz: g[2] }); w.hasarUygula(h.no, p.hasar, { kaynak: o.no, ornek: w.yeniNo(), tur: 'yukSicrama' }); }
}

// --- C: Yıldırım Topu. m.donuyor: dönüş; m.vurulan: o yönde vurulanlar (her yönde bir kez)
export function topDon(w, m) {
  if (m.bitti || m.donuyor) return; const o = w.oyuncu(m.sahip), s = o.yuva[m.yuva]; m.donuyor = true; m.vurulan = [];
  hizVer(m, birim(fark(govde(o.h), [m.x, m.y, m.z])), m.t.donusHiz); if (s?.ornek === m.kok && s.durum === DURUM.YENIDEN) gec(s, DURUM.ETKIN);
  w.olay('mermiYon', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz, donuyor: true });
}
export function topAdim(w, m) {
  const o = w.oyuncu(m.sahip), t = m.t; m.yas += ADIM; if (!o.canli || m.yas >= m.omur) { mermiSonu(w, m, 'kayip'); return; }
  let don = false; const dunya = takimGozu(w, m.takim);
  if (m.donuyor) { // sahibini izler; araya giren duvarın içinden geçer, içindeyken vurmaz
    const f = fark(govde(o.h), [m.x, m.y, m.z]), u = uz(f), yol = t.donusHiz * ADIM; if (u <= yol + 0.5) { mermiSonu(w, m, 'dondu'); return; }
    const v = birim(f); hizVer(m, v, t.donusHiz); m.x += v[0] * yol; m.y += v[1] * yol; m.z += v[2] * yol;
  } else {
    const oncekiYon = [m.vx,m.vy,m.vz];
    if (o.g?.d & YETENEK_DUGME[m.yuva || 'C']) {
      const cp=Math.cos(o.pitch), hedef=[-Math.sin(o.yaw)*cp,Math.sin(o.pitch),-Math.cos(o.yaw)*cp];
      const v=dondur(birim([m.vx,m.vy,m.vz]),hedef,t.gudumHiz*ADIM);
      hizVer(m,v,t.hiz);
    }
    // Virajı ve tuş bırakıldığındaki son doğrultuyu uzak oyunculara bildir.
    const yeniYon=[m.vx,m.vy,m.vz];
    if (uzaklik(oncekiYon,yeniYon)>.01) m.yonDegisti=true;
    if (m.yonDegisti && (w.n%4===0 || !(o.g?.d & YETENEK_DUGME[m.yuva || 'C']))) {
      w.olay('mermiYon',{mermi:m.no,x:m.x,y:m.y,z:m.z,vx:m.vx,vy:m.vy,vz:m.vz,gudum:true});
      m.yonDegisti=false;
    }
    const hiz = t.hiz * (m.yavasK || 1), v = birim([m.vx, m.vy, m.vz]), c = dunya.isin(m.x, m.y, m.z, ...v, hiz * ADIM + m.r + 0.05); let yol = Math.min(hiz * ADIM, t.menzil - m.yol);
    if (c && c.t - m.r < yol) { yol = Math.max(0, c.t - m.r); don = true; if (c.parca.m === 'kapi' || c.parca.m === 'kepenk') w.parcaHasar(c.parca, t.hasar); }
    m.x += v[0] * yol; m.y += v[1] * yol; m.z += v[2] * yol; m.yol += yol; if (m.yol >= t.menzil - 1e-6) don = true;
  }
  const p = [m.x, m.y, m.z], deg = (x, y0, y1, z, r) => uzaklik(p, [x, sinirla(m.y, y0, y1), z]) <= m.r + r;
  for (const h of dusmanlar(w, m.takim)) {
    if (m.vurulan.includes(h.no) || !deg(h.h.x, h.h.y + 0.2, h.h.y + boy(h.h) - 0.1, h.h.z, H.yaricap) || !dunya.goruyor(p, govde(h.h))) continue;
    m.vurulan.push(h.no); w.etkiVer(h, 'isaretli', t.isaretSure, { anahtar: m.takim }, { sahip: o.no, no: m.no });
    if (w.hasarUygula(h.no, t.hasar, { kaynak: o.no, ornek: m.no, tur: t.id }).verilen > 0) yetenekIsabeti(w, o, [h]);
  }
  for (const n of w.vurulabilirler()) if (n.takim !== m.takim && !m.vurulan.includes('n' + n.no) && deg(n.x, n.y, n.y, n.z, n.r)) { m.vurulan.push('n' + n.no); w.nesneHasar(n.no, t.hasar, o.no); }
  if (don) topDon(w, m);
}

// --- Q: Gök İnişi. Gövde yerden kalkar (o.tepe: vurulmaz, engel olmaz), süre dolunca seçilen yere iner. Yer olaylara yazılmaz.
export function goge(w, o, s, t, p) {
  const { x, y, z } = o.h; w.etkiKaldir(o, 'kalkista'); w.etkiVer(o, 'gokte', t.ucus + 1, {}, { sahip: o.no, ornek: s.ornek });
  o.hy = hareketYetenekKur(); o.h.vx = o.h.vy = o.h.vz = 0; o.inisHedef = [...p];
  o.tepe = { evre: 'yildirim', kalan: t.ucus, x, y, z, yaw: o.yaw, yuva: s.yuva, ornek: s.ornek, t }; gec(s, DURUM.ETKIN);
  w.olay('gogeCikti', { oyuncu: o.no, takim: o.takim, x, y, z, sure: t.ucus });
}
function yereIn(w, o) {
  const { t, yuva, ornek } = o.tepe, [x, y, z] = w.bosYer(o.inisHedef, o); // yeri dolduysa en yakın geçerli yer
  Object.assign(o.h, { x, y, z, vx: 0, vy: 0, vz: 0, yerde: true, tepeY: y, gozSapma: 0 }); o.sonYer = { x, y, z }; o.tepe = o.inisHedef = null; o.hy.silahT = t.silahAcma;
  if (etkiSil(o, 'gokte').length) w.olay('etkiBitti', { oyuncu: o.no, tur: 'gokte', anahtar: '' });
  yuvaBirak(w, o.no, yuva, ornek); w.olay('gokIndi', { oyuncu: o.no, takim: o.takim, x, y, z, r: t.alan.r });
  if (w.kilitli) return; const l = [];
  for (const h of dusmanlar(w, o.takim)) {
    const q = [h.h.x, sinirla(y + 0.6, h.h.y + 0.1, h.h.y + boy(h.h) - 0.1), h.h.z]; if (uzaklik([x, y + 0.6, z], q) > t.alan.r + H.yaricap || !w.carp.goruyor([x, y + 0.6, z], q)) continue;
    if (w.etkiVer(h, 'sersem', t.alan.sersem, {}, { sahip: o.no, ornek })) l.push(h);
  }
  yetenekIsabeti(w, o, l);
}
export function yildirayAdim(w) { for (const o of [...w.oyuncular.values()]) if (o.tepe?.evre === 'yildirim' && (o.tepe.kalan -= ADIM) <= 1e-9) yereIn(w, o); }

// --- X: Fırtına (alan.js TUR.firtina). Düşüş yeri 'uyari' kadar önce bildirilir; her ikinci yıldırım içerideki açıkta düşmanı seçer.
const acikta = (w, h) => !w.carp.isin(h.h.x, h.h.y + boy(h.h) * 0.9, h.h.z, 0, 1, 0, 60); // üstü çatı değil
export function firtinaAdim(w, a) {
  const q = a.son, o = w.oyuncu(a.sahip), v = a.vurus, ic = dusmanlar(w, a.takim).filter((h) => Math.hypot(h.h.x - a.x, h.h.z - a.z) <= a.r); q.bekleyen ||= []; q.say ||= 0;
  for (const h of ic) w.etkiVer(h, 'isaretli', 0.35, { anahtar: a.takim }, a);
  while (q.say * a.aralik <= a.yas + 1e-9 && a.yas <= a.sure - v.uyari + 1e-9) {
    const n = q.say++, r = w.rast(a.no * 997 + n), acik = n % 2 ? ic.filter((h) => acikta(w, h)) : [], h = acik.length ? acik[(n >> 1) % acik.length] : null, f = r() * Math.PI * 2, u = Math.sqrt(r()) * (a.r - v.r * 0.5);
    const x = h ? h.h.x : a.x + Math.cos(f) * u, z = h ? h.h.z : a.z + Math.sin(f) * u, y = w.carp.zemin(x, z, 0.05, a.y + 60)?.y ?? a.y; // çatı varsa çatıya düşer
    q.bekleyen.push({ x, y, z, t: a.yas + v.uyari }); w.olay('simsekUyari', { alan: a.no, sahip: a.sahip, takim: a.takim, x, y, z, r: v.r, sure: v.uyari });
  }
  while (q.bekleyen.length && q.bekleyen[0].t <= a.yas + 1e-9) {
    const { x, y, z } = q.bekleyen.shift(), l = []; w.olay('simsekDustu', { alan: a.no, sahip: a.sahip, x, y, z, r: v.r, tohum: w.tohumla(a.no * 997 + w.n) });
    for (const h of dusmanlar(w, a.takim)) {
      const u = Math.max(0, Math.hypot(h.h.x - x, h.h.z - z) - H.yaricap); if (u > v.r || Math.abs(h.h.y - y) > 2 || !acikta(w, h)) continue;
      if (w.hasarUygula(h.no, Math.round(v.hasar[1] + (v.hasar[0] - v.hasar[1]) * u / v.r), { kaynak: a.sahip, ornek: a.no, tur: 'firtina' }).verilen > 0) l.push(h);
    }
    for (const n of w.vurulabilirler()) if (n.takim !== a.takim && Math.hypot(n.x - x, n.z - z) <= v.r && Math.abs(n.y - y) < 2.4) w.nesneHasar(n.no, v.hasar[1], a.sahip);
    yetenekIsabeti(w, o, l);
  }
}
export function yildirayRauntBasi(o) { o.yuk = 0; o.yukN = -1; o.inisHedef = null; if (o.tepe?.evre === 'yildirim') o.tepe = null; }
