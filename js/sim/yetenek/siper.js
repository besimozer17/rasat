// SİPER'in kuralları: Eşik Taşı (yere dikilen kapı), Kapı Hamlesi ve Kapıyı Kaldır (hareketliAdim içinde yürür: host ve konuk tahmini birebir aynı), Toplan.
// Kapının durumu o.hy.kp: {can, on: kaldırılmış, t: kalkma payı 0..1, ist: tuş basılı tutuluyor, bek: dolmaya başlamadan bekleme, kir: kırık kalan süre, p: önceki adımın tuşları}. Işınlanma hy'yi sıfırladığı için can o.kapiCan / o.kapiKir'de de yaşar.
import { ADIM, HAREKET as HR } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { boy, cekimi } from '../hareket.js';
import { isinParca, prizma } from '../carpisma.js';
import { etkiBul, sabitMi } from './durum-etkisi.js';
import { CIKIS_HIZ, govde, itme, tasi } from './hareket-yetenek.js';
import { YETENEK_DUGME } from './girdi.js';
import { alanKur } from './alan.js';
import { RET } from './olaylar.js';
import { DURUM } from './durum.js';
import { sinirla } from './vektor.js';

const kapiTanimi = (o) => (o?.set?.E?.tur === 'kapiKaldir' ? o.set.E : null);
export const siperMi = (o) => !!kapiTanimi(o);
export const kapiKalkik = (o) => !!o?.hy?.kp?.on;
export const kapiOrani = (o) => { const t = kapiTanimi(o); return t ? sinirla((o.hy.kp?.can ?? o.kapiCan ?? t.can) / t.can, 0, 1) : 0; };
export const kapiKirik = (o) => o?.hy?.kp?.kir > 0;

// --- E: Kapıyı Kaldır. Her hareket adımının başında. Dönen: hız çarpanı (1: kapı inik)
export function kapiAdim(o, g, serbest, olaylar, gizli = false) {
  const t = kapiTanimi(o); if (!t) return 1;
  const E = YETENEK_DUGME.E, k = o.hy.kp ||= { can: o.kapiCan ?? t.can, on: false, t: 0, ist: false, bek: 0, kir: o.kapiKir || 0, p: g.d }, yeni = g.d & ~k.p; k.p = g.d;
  if (o.yetSinirsiz) { k.can = t.can; k.kir = 0; }
  if (k.kir > 0 && (k.kir -= ADIM) <= 1e-9) { k.kir = 0; k.can = t.kirikCan; }
  if (!(g.d & E)) k.ist = false; else if (yeni & E) { k.ist = true; if (k.kir > 0) olaylar.push({ tip: 'kapiYok' }); }
  const on = k.ist && serbest && !gizli && k.kir <= 0 && k.can > 0;
  if (on !== k.on) { k.on = on; if (!on) o.hy.silahT = Math.max(o.hy.silahT, t.silahAcma); olaylar.push({ tip: on ? 'kapiKalkti' : 'kapiIndi' }); }
  k.t = on ? Math.min(1, k.t + ADIM / t.kalkis) : Math.max(0, k.t - ADIM / t.silahAcma);
  if (k.bek > 0) k.bek = Math.max(0, k.bek - ADIM); else if (!on && k.kir <= 0) k.can = Math.min(t.can, k.can + t.dolum * ADIM);
  o.kapiCan = k.can; o.kapiKir = k.kir; return on ? t.hiz : 1;
}
// Kapı şu an önünü kapatıyor mu. Uzaktaki oyuncunun hy'si konukta yoktur: herkese giden etkiden okunur
export function kapiOnde(o) {
  if (!o?.canli || o.tepe || !kapiTanimi(o)) return false; const k = o.hy?.kp;
  return k ? k.can > 0 && k.kir <= 0 && ((k.on && k.t >= 1) || !!o.hy.atilma?.kapi) : o.etkiler.some((e) => e.tur === 'kapida' || e.tur === 'hamlede');
}
// Eldeki kapının düzlemi: gövdenin önünde dik dikdörtgen. Yalnız önden gelen ışını keser; altı ve yanları açık
export const KANAT = { uzak: 0.52, yari: 0.52, alt: 0.38, ust: 0.08 }; // gövde merkezinden ileri · yarı genişlik · ayaktan yukarı · boyu aşan
export function kanatIsin(o, ox, oy, oz, dx, dy, dz, azami) {
  const s = Math.sin(o.yaw), c = Math.cos(o.yaw), v = -dx * s - dz * c; if (v > -0.05) return null;
  const x = o.h.x - s * KANAT.uzak, z = o.h.z - c * KANAT.uzak, u = (-(x - ox) * s - (z - oz) * c) / v; if (u < 0 || u >= azami) return null;
  const qx = ox + dx * u - x, qz = oz + dz * u - z, y = oy + dy * u - o.h.y;
  return Math.abs(qx * c - qz * s) > KANAT.yari || y < KANAT.alt || y > boy(o.h) + KANAT.ust ? null : { t: u, nx: -s, ny: 0, nz: -c, parca: { m: 'kapi', alan: -o.no, kanat: o.no, i: 0 } };
}
// Bir takımın mermisinin, fırlattığının ve patlamasının gördüğü dünya: kendi kapıları geçirir, karşı takımın yere dikili ve elde kalkık kapıları keser.
// takim null: bakış. Dikili kapının üst yarısı demir kafestir, iki taraf da arasından görür; eldeki kapı da görüşü kesmez.
export function takimGozu(w, takim) {
  if (w._goz?.carp !== w.carp) w._goz = { carp: w.carp, l: new Map() };
  let q = w._goz.l.get(takim); if (q) return q;
  q = Object.create(w.carp); w._goz.l.set(takim, q);
  q.isin = function (ox, oy, oz, dx, dy, dz, azami = 200) {
    let s = w.carp.taban.isin(ox, oy, oz, dx, dy, dz, azami), en = s ? s.t : azami;
    for (const p of w.carp.ek) { if (p.mermi === false || (p.gecer !== undefined && (takim === null || p.gecer === takim))) continue; const c = isinParca(p, ox, oy, oz, dx, dy, dz, en); if (c) { s = c; en = c.t; } }
    if (takim !== null) for (const o of w.oyuncular.values()) if (o.takim !== takim && kapiOnde(o)) { const c = kanatIsin(o, ox, oy, oz, dx, dy, dz, en); if (c) { s = c; en = c.t; } }
    return s;
  };
  return q;
}
export function kanatHasar(w, no, miktar) {
  const o = w.oyuncu(no), t = kapiTanimi(o), k = o?.hy.kp; if (!t || !k || !(miktar > 0) || k.kir > 0 || w.kilitli || o.yetSinirsiz) return false;
  k.can = Math.max(0, k.can - miktar); k.bek = t.dolumBekle; o.kapiCan = k.can;
  if (k.can > 0) { w.olay('kapiHasar', { oyuncu: no, can: k.can }); return false; }
  k.kir = o.kapiKir = t.kirik; k.ist = false; w.olay('kapiKirildi', { oyuncu: no, x: o.h.x, y: o.h.y, z: o.h.z, yaw: o.yaw }); return true; // bir sonraki hareket adımında iner
}
export function kanatPatla(w, p, r, takim, hasar) { // düşman patlaması kalkık kapıya da işler
  const g = takimGozu(w, takim);
  for (const o of w.oyuncular.values()) {
    if (o.takim === takim || !kapiOnde(o)) continue;
    const s = Math.sin(o.yaw), c = Math.cos(o.yaw), q = [o.h.x - s * (KANAT.uzak + 0.03), o.h.y + 1, o.h.z - c * (KANAT.uzak + 0.03)], f = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], u = Math.hypot(...f);
    if (u < r && -f[0] * s - f[2] * c > -0.05 && g.goruyor(p, q)) kanatHasar(w, o.no, hasar(u));
  }
}
// host: her adım sonunda. Görünen hâl etkiden herkese gider (kalkarken de: karşı taraf kapının geldiğini görür)
export function siperEsle(w) {
  for (const o of w.oyuncular.values()) {
    if (!kapiTanimi(o)) continue; const on = o.canli && kapiKalkik(o), hm = o.canli && !!o.hy.atilma?.kapi, yer = { oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z };
    if (on !== !!o.kpVar) { o.kpVar = on; if (on) w.etkiVer(o, 'kapida', 600, {}, { sahip: o.no }); else if (etkiBul(o, 'kapida')) w.etkiKaldir(o, 'kapida'); w.olay(on ? 'kapiKalkti' : 'kapiIndi', yer); }
    { const s = o.yuva.Q, b = o.canli && o.set.Q?.tur === 'kapiHamlesi' && s?.durum === DURUM.ATIYOR ? Math.max(1, Math.ceil(s.t / ADIM - 1e-6)) : 0; if (b) o.hy.hb = b; else delete o.hy.hb; } // koşuya kalan adım: konuk gidiş dönüş beklemeden kendi ekranında başlatır
    if (hm !== !!o.hmVar) { o.hmVar = hm; if (hm) w.etkiVer(o, 'hamlede', 2, {}, { sahip: o.no }); else if (etkiBul(o, 'hamlede')) w.etkiKaldir(o, 'hamlede'); }
  }
}
export function siperRauntBasi(o) { o.kapiCan = kapiTanimi(o)?.can; o.kapiKir = 0; o.kpVar = o.hmVar = false; }

// --- Q: Kapı Hamlesi. Bakılan yöne koşar; yerçekimi işler (uçurumdan uçup çatıya geçemez), duvarda durur
export function hamleBasla(o, t) { o.hamleVurulan = []; o.hy.atilma = { yon: [-Math.sin(o.yaw), -Math.cos(o.yaw)], kalan: t.sure, hiz: t.mesafe / t.sure, kapi: 1 }; o.hy.capa = null; }
export function hamleAdim(o, w, olaylar, carpan) {
  const d = o.h, a = o.hy.atilma, hiz = a.hiz * carpan, vy = d.yerde ? 0 : Math.max(-HR.azamiDusme, Math.min(0, d.vy) - cekimi(d) * ADIM), c = tasi(d, a.yon[0] * hiz, vy, a.yon[1] * hiz, Math.min(ADIM, a.kalan), w), carpti = c.duvar > hiz * 0.5;
  a.kalan -= ADIM; d.vy = d.yerde ? 0 : c.vy; d.vx = c.vx; d.vz = c.vz; if (d.yerde) d.tepeY = d.y;
  if (!carpti && a.kalan > 1e-6) return;
  const f = carpti ? 0 : CIKIS_HIZ * 0.6; d.vx = a.yon[0] * f; d.vz = a.yon[1] * f; o.hy.atilma = null; olaylar.push({ tip: 'hareketBitti', tur: 'kapiHamlesi', carpti });
}
// Host: hamle adımından hemen sonra. a: adımdan önceki atılma kaydı, bitti: bu adımda duvarda / kişide durdu
export function hamleVur(w, o, a, carpti) {
  const t = o.set.Q; if (t?.tur !== 'kapiHamlesi' || w.kilitli) return; const [fx, fz] = a.yon, g = takimGozu(w, o.takim), m = govde(o.h), l = [];
  for (const h of w.oyuncular.values()) {
    if (!h.canli || h.tepe || h.takim === o.takim || o.hamleVurulan?.includes(h.no)) continue; const x = h.h.x - o.h.x, z = h.h.z - o.h.z, on = x * fx + z * fz;
    if (on < -0.6 || on > t.erim || Math.abs(x * fz - z * fx) > t.yari || Math.abs(h.h.y - o.h.y) > 1.5) continue;
    const c = kapiOnde(h) && -Math.sin(h.yaw) * fx - Math.cos(h.yaw) * fz < -0.4; if (c || g.goruyor(m, govde(h.h))) l.push([h, c]);
  }
  for (const [h, kapili] of l) {
    (o.hamleVurulan ||= []).push(h.no); const yan = (h.h.x - o.h.x) * -fz + (h.h.z - o.h.z) * fx < 0 ? -1 : 1; // yolundan yana savrulur
    if (kapili) kanatHasar(w, h.no, t.kapiyaHasar); // kapı kapıya: sersemletmez, karşı kapıyı ezer
    else { if (!sabitMi(h)) itme(h, fx * t.itme - fz * yan * t.yanItme, t.yukari, fz * t.itme + fx * yan * t.yanItme); w.etkiVer(h, 'sersem', t.sersem, {}, { sahip: o.no }); w.hasarUygula(h.no, t.hasar, { kaynak: o.no, tur: 'kapiHamlesi', ornek: w.yeniNo(), bolge: 'govde' }); }
    w.olay('hamleCarpti', { oyuncu: o.no, hedefKisi: h.no, kapi: kapili, x: h.h.x, y: h.h.y, z: h.h.z });
  }
  if (!l.length && carpti) { const c = g.isin(...m, fx, 0, fz, 1); if (c?.parca.alan) w.parcaHasar(c.parca, t.kapiyaHasar); } // dikili kapı, kristal
  if (l.some(([, k]) => k) && o.hy.atilma?.kapi) { /* yalnız karşı kapı durdurur */ o.hy.atilma = null; o.h.vx = o.h.vz = 0; w.olay('hareketBitti', { oyuncu: o.no, tur: 'kapiHamlesi', carpti: true }); }
}

// --- C: Eşik Taşı
export const kapiParcasi = (a) => { // a: alan kaydı ya da {x, y, z, yaw, t, no, takim}. Konuk da olaydan aynı parçayı kurar
  const ux = Math.cos(a.yaw), uz = -Math.sin(a.yaw), g = a.t.genislik / 2, k = a.t.kalinlik / 2;
  return prizma([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => [a.x + ux * g * e - uz * k * f, a.z + uz * g * e + ux * k * f]), a.y - 0.3, a.y + a.t.yukseklik, { m: 'kapi', alan: a.no, i: 0, can: a.t.can, taban: a.y, gecer: a.takim, kalkti: false });
};
const KAYMA = [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6]; // nişan duvara azıcık binerse kapı yana kayıp oturur
const G = 0.3, UFUK = 3.4;
// Kişi bulunduğu yerden (çömelerek de olsa) açığa çıkabiliyor mu: küçük ızgarada yayılma
function acikta(w, h) {
  const c = w.carp, r = HR.yaricap - 0.03, gez = new Set(['0,0']), sira = [[0, 0, h.y]];
  for (let n = 0; n < sira.length; n++) {
    const [i, j, y] = sira[n]; if (Math.hypot(i, j) * G >= UFUK || n > 110) return true;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (i + a) + ',' + (j + b); if (gez.has(k)) continue; const x = h.x + (i + a) * G, z = h.z + (j + b) * G, q = c.zemin(x, z, r, y + HR.basamak);
      if (!q || c.dolu(x, z, r, q.y + 0.02, q.y + 1.2)) continue; gez.add(k); sira.push([i + a, j + b, q.y]);
    }
  }
  return false;
}
const hapsederMi = (w, p) => {
  const l = [...w.oyuncular.values()].filter((o) => o.canli && !o.tepe && Math.abs(o.h.y - p.taban) < 2.5 && Math.hypot(o.h.x - (p.x0 + p.x1) / 2, o.h.z - (p.z0 + p.z1) / 2) < 5); if (!l.length) return false;
  const once = l.filter((o) => acikta(w, o.h)); w.carp.ekle(p); const q = once.some((o) => !acikta(w, o.h)); w.carp.cikar(p); p.kalkti = false; return q;
};
function sigar(w, x, y, z, yaw, t) {
  const ux = Math.cos(yaw), uz = -Math.sin(yaw), n = Math.ceil(t.genislik / 0.2);
  for (let i = 0; i <= n; i++) {
    const k = (i / n - 0.5) * (t.genislik - 0.1), qx = x + ux * k, qz = z + uz * k, q = w.carp.zemin(qx, qz, 0.06, y + 0.35);
    if (!q || y - q.y > 0.35 || w.carp.dolu(qx, qz, 0.06, y + 0.36, y + t.yukseklik)) return false; // boşluğa, sandığa ya da basamak uçurumuna dikilmez
  }
  return !w.yurunur || w.yurunur(x, y, z);
}
// Kapının oturacağı yer: {x, y, z, yaw} | {neden}. Önizleme de bunu kullanır
export function esikYeri(w, o, t, nokta, yaw) { // dar geçitte kapı daralarak oturur
  for (const g of [1, 0.82, 0.65]) { const r = yerDene(w, o, { ...t.alan, genislik: t.alan.genislik * g }, nokta, yaw); if (r) return r; }
  return { neden: RET.konum };
}
function yerDene(w, o, a, nokta, yaw) {
  const ux = Math.cos(yaw), uz = -Math.sin(yaw);
  for (const k of KAYMA) {
    const x = nokta[0] + ux * k, z = nokta[2] + uz * k, q = w.carp.zemin(x, z, 0.1, nokta[1] + 0.35); if (!q || !sigar(w, x, q.y, z, yaw, a)) continue;
    const yer = { x, y: q.y, z, yaw, genislik: a.genislik }, p = kapiParcasi({ ...yer, t: a, no: 1, takim: o.takim });
    if ([...w.oyuncular.values()].some((h) => h.canli && !h.tepe && h.h.y < p.y1 && h.h.y + boy(h.h) > q.y && w.carp.ust(p, h.h.x, h.h.z, HR.yaricap + 0.06) > -Infinity) || hapsederMi(w, p)) continue; // kimsenin üstüne inmez, kimseyi kapatmaz
    return yer;
  }
  return null;
}
export function esikKur(w, o, s, t, yer) {
  const { genislik, ...y } = yer, b = { ...t.alan, genislik }, a = alanKur(w, o, s, 'esikKapi', { ...y, r: genislik / 2, sure: b.sure, t: b, parcalar: [] });
  a.parcalar.push(w.carp.ekle(kapiParcasi(a))); w.olay('yolDegisti', { alan: a.no });
}
export function kapiYak(w, a, icinde, hasar) { // ahşap yanar: düşman ateşi dikili kapıyı yer
  for (const q of w.alanlar) if (q.tur === 'esikKapi' && !q.bitti && q.takim !== a.takim && [-1, 0, 1].some((k) => icinde({ x: q.x + Math.cos(q.yaw) * k * q.r, y: q.y + 0.3, z: q.z - Math.sin(q.yaw) * k * q.r }))) for (const p of q.parcalar) w.parcaHasar(p, hasar);
}

// --- X: Toplan. Yakındaki takıma geçici kalkan ve hız; Siper'in kendi kapısı da onarılır, önüne kısa süreli kapı sırası dikilir
function kapiSirasi(w, o, s, t) { // sığmayan kapı atlanır; aralarından ve yanlarından yürünür
  const q = t.duvar, ux = Math.cos(o.yaw), uz = -Math.sin(o.yaw), d = o.h, c = w.carp, tip = { alan: q.alan }, ayak = c.zemin(d.x, d.z, 0.3, d.y + 0.1)?.y ?? d.y;
  for (let i = 0; i < q.adet; i++) for (const uzak of [q.uzak, q.uzak - 0.8, q.uzak + 0.8, q.uzak - 1.5]) {
    const yan = (i - (q.adet - 1) / 2) * q.ara, on = uzak - Math.abs(yan) * 0.18, x = d.x - Math.sin(o.yaw) * on + ux * yan, z = d.z - Math.cos(o.yaw) * on + uz * yan, y = c.zemin(x, z, 0.1, ayak + 1.2)?.y; if (y === undefined || Math.abs(y - ayak) > 1.3 || !c.goruyor([d.x, d.y + 1, d.z], [x, y + 1, z])) continue;
    if (w.kilitli && c.ek.some((p) => { const f = [x - d.x, y - d.y, z - d.z], u = Math.hypot(...f); return p.engel && isinParca(p, d.x, d.y + 1, d.z, ...f.map((v) => v / u), u); })) continue;
    const yer = esikYeri(w, o, tip, [x, y, z], o.yaw + (i - (q.adet - 1) / 2) * -0.25); if (yer.neden) continue; esikKur(w, o, { ornek: s.ornek }, tip, yer); break;
  }
}
export const toplanir = (w, o, t) => [...w.oyuncular.values()].filter((h) => h.canli && !h.tepe && h.takim === o.takim && Math.hypot(h.h.x - o.h.x, h.h.y - o.h.y, h.h.z - o.h.z) <= t.r);
export function topla(w, o, s, t) {
  const l = toplanir(w, o, t);
  for (const h of l) { h.gecici = Math.max(h.gecici, t.kalkan); h.geciciT = t.kalkanSure; h.geciciSonme = t.sonme; w.etkiVer(h, 'toplandi', t.sure, { hizKat: t.hizKat }, { sahip: o.no, ornek: s.ornek }); }
  if (o.hy.kp) { o.hy.kp.can = o.kapiCan = kapiTanimi(o)?.can ?? 0; o.hy.kp.kir = o.kapiKir = 0; }
  kapiSirasi(w, o, s, t);
  w.olay('toplandi', { oyuncu: o.no, kisiler: l.map((h) => h.no), x: o.h.x, y: o.h.y, z: o.h.z, r: t.r });
}
