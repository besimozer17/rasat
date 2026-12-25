// Zamanlı alanlar ve patlamalar. Her alan düz veri nesnesidir: {no, kok, tur, sahip, takim, x, y, z, r, yas, sure, ...}.
// kok: alanı doğuran yetenek kullanımının kimliği.
import { ADIM, HAREKET as H } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { prizma } from '../carpisma.js';
import { boy, yatayHiz } from '../hareket.js';
import { patlamaItmesi, govde } from './hareket-yetenek.js';
import { bakis, goz } from './hedefleme.js';
import { kisit, korlukHesapla, sabitMi } from './durum-etkisi.js';
import { firtinaAdim } from './yildiray.js';
import { buharAdim } from './tunc.js';
import { kirilmaAdim, lekeAdim } from './ebru.js';
import { huzmeAdim, mercekAdim } from './fener.js';
import { kanatPatla, kapiYak, takimGozu } from './siper.js';
import { dolamaAdim, dugumAgAdim, gergiAdim, kordonPatlama } from './sarkac.js';
import { kapiPatla } from '../kapi.js';
import { aciFark, birim, fark, nokta, sinirla, uzaklik } from './vektor.js';

const VURUS_ADIM = 12; // sürekli hasar 0,2 sn'de bir uygulanır
const yatay = (o, a) => Math.hypot(o.h.x - a.x, o.h.z - a.z);
const gorulen = (w, p, o, c = w.carp) => [boy(o.h) / 2, 0.25, boy(o.h) - 0.1].some((y) => c.goruyor(p, [o.h.x, o.h.y + y, o.h.z])); // gövdenin bir yeri açıkta mı

// O anki yarıçap: yayılırken büyür, sönerken merkeze daralır
const rAnlik = (a) => a.r * (a.buyume ? Math.min(1, a.yas / a.buyume) : 1) * (a.sonme ? sinirla((a.sure - a.yas) / a.sonme, 0, 1) : 1);

export function alanKur(w, o, s, tur, veri) {
  const a = { no: w.yeniNo(), kok: s.ornek, tur, sahip: o.no, takim: o.takim, yas: 0, gecikme: 0, etkin: false, bitti: false, ...veri };
  w.alanlar.push(a);
  const { son, vurulan, parcalar, degen, baglar, ...gonder } = a; // iç kayıtlar yayılmaz
  w.olay('alanOlustu', { ...gonder, alan: a.no, tohum: w.tohumla(a.no) });
  return a;
}
export function alanBitir(w, a, neden = 'sure') {
  if (a.bitti) return;
  a.bitti = true;
  if (a.parcalar) for (const p of a.parcalar) if (!p.kalkti) w.carp.cikar(p);
  w.olay('alanKalkti', { alan: a.no, tur: a.tur, neden });
  if (a.parcalar) w.olay('yolDegisti', { alan: a.no });
}

// --- anlık etkiler. p: nokta, b: {sahip, ornek, tur}
const patlamaOlayi = (w, p, r, b, tur) => w.olay('patlama', { ornek: b.ornek, tur, sahip: b.sahip, x: p[0], y: p[1], z: p[2], r, tohum: w.tohumla(b.ornek) });

// t: {r, ic (tam hasar yarıçapı), hasar:[kenar, merkez], nesne, itme, itmeBaskasi, kendine, dosta}
export function patlat(w, p, t, b) {
  patlamaOlayi(w, p, t.r, b, b.tur);
  const sahip = w.oyuncu(b.sahip), dunya = takimGozu(w, sahip.takim) /* karşı takımın kapısı korur */, ic = t.ic || 0, hasar = (u) => t.hasar[1] + (t.hasar[0] - t.hasar[1]) * Math.max(0, u - ic) / (t.r - ic);
  for (const o of [...w.oyuncular.values()]) {
    if (!o.canli) continue;
    const h = o.h, yk = sinirla(p[1], h.y + 0.1, h.y + boy(h)), u = Math.max(0, uzaklik(p, [h.x, yk, h.z]) - H.yaricap); // gövdenin en yakın yeri
    const ben = o === sahip, R = ben && t.itmeR || t.r;
    if (u >= R || (w.kilitli && o.takim !== sahip.takim) || !gorulen(w, p, o, dunya)) continue;
    const pay = ben ? t.kendine : o.takim === sahip.takim ? t.dosta : 1;
    if (t.itme && !sabitMi(o)) patlamaItmesi(o, p, R, t.itme * (ben ? 1 : t.itmeBaskasi ?? 0), t.azamiDikey, t.itmeTam, ben ? t.tusPay : 0, ben ? t.dikeyPay : 0);
    if (!b.hasarsiz && pay > 0 && u < t.r) w.hasarUygula(o.no, ben && t.oldurmez ? Math.min(Math.round(hasar(u) * pay), Math.ceil(o.can) - 1) : Math.round(hasar(u) * pay), { kaynak: b.sahip, ornek: b.ornek, tur: b.tur, tekSefer: true });
  }
  if (b.hasarsiz) return; kordonPatlama(w, p, t.r, sahip.takim); kanatPatla(w, p, t.r, sahip.takim, (u) => hasar(u) * (t.nesne || 1)); kapiPatla(w, p, t.r, (u) => hasar(u) * (t.nesne || 1));
  for (const n of w.vurulabilirler()) {
    const u = uzaklik(p, [n.x, n.y, n.z]);
    if (n.no !== b.ornek && u < t.r && dunya.goruyor(p, [n.x, n.y, n.z])) w.nesneHasar(n.no, hasar(u) * (n.tur === 'yoldas' ? 1 : t.nesne || 1), b.sahip);
  }
  for (const a of w.alanlar) if (a.parcalar && !a.bitti && a.takim !== sahip.takim) for (const q of a.parcalar) { // düşman kristali
    const u = uzaklik(p, [sinirla(p[0], q.x0, q.x1), sinirla(p[1], q.taban, q.y1), sinirla(p[2], q.z0, q.z1)]);
    if (!q.kalkti && u < t.r) w.parcaHasar(q, hasar(u) * (t.nesne || 1));
  }
}

export function flasPatlat(w, p, f, b) {
  patlamaOlayi(w, p, f.tam, b, 'flas');
  for (const o of w.oyuncular.values()) {
    if (!o.canli) continue; // takım arkadaşı ve atan da etkilenir
    const g = goz(o); if (uzaklik(g, p) > kisit(o).gorus) continue; // kısa görüştekini, görebildiğinden uzaktaki flaş etkilemez
    const k = korlukHesapla(g, bakis(o), p, w.gorusAcik(g, p), f);
    if (k) w.etkiVer(o, 'kor', k.sure, { siddet: k.siddet }, b);
  }
}

export function cekimPatlat(w, p, t, b) {
  patlamaOlayi(w, p, t.r, b, 'cekim');
  for (const o of w.oyuncular.values()) {
    if (!o.canli || sabitMi(o) || (w.kilitli && o.takim !== w.oyuncu(b.sahip).takim) || uzaklik(p, govde(o.h)) > t.r || !gorulen(w, p, o)) continue;
    o.hy.cekim = { x: p[0], y: Math.min(p[1], govde(o.h)[1]), z: p[2], /* yukarı çekmez: alttakiler çekirdeğin altına gelir */ hiz: t.hiz, kalan: t.sure, carpmaHiz: t.carpmaHiz, sersem: t.sersem, sahip: b.sahip, ornek: b.ornek };
    w.olay('hareketBasladi', { oyuncu: o.no, tur: 'cekim', x: p[0], y: p[1], z: p[2] });
  }
}

export function kaldir(w, p, t, b) {
  patlamaOlayi(w, p, t.r, b, 'kaldirma');
  for (const o of w.oyuncular.values()) if (o.canli && uzaklik(p, govde(o.h)) <= t.r && gorulen(w, p, o)) w.etkiVer(o, 'askida', t.sure, { hedefY: o.h.y + t.yukseklik }, b);
}

// --- ateş
function yak(w, a, o) {
  const pasif = o.set.pasif?.id === 'atesIyilesme' ? o.set.pasif : null;
  w.etkiVer(o, 'yanma', 0.35, {}, a);
  if (o.no === a.sahip && pasif) { // kendi ateşi iyileştirir; yetenek kullanımı başına sınırlı
    const kalan = pasif.sinir - (o.atesIyi[a.kok] || 0);
    if (kalan > 1e-6) w.etkiVer(o, 'iyilesme', pasif.kalici, { anahtar: 'ates' + a.kok, hiz: pasif.hiz, kalanCan: kalan, kok: a.kok }, a);
    return;
  }
  surekliHasar(w, a, o);
}
function surekliHasar(w, a, o) {
  const pay = o.no === a.sahip ? a.kendine : o.takim === a.takim ? a.dosta : 1;
  const tik = a.tik || VURUS_ADIM;
  if (pay <= 0 || w.n - (a.son[o.no] ?? -Infinity) < tik) return;
  a.son[o.no] = w.n;
  w.hasarUygula(o.no, Math.round(a.hasar * tik * ADIM * pay * 100) / 100, { kaynak: a.sahip, ornek: a.no, tur: a.tur });
}
function nesneYak(w, a, icinde) { // düşman yetenek nesneleri ateşte yarı hasar alır (a.nesne ile değişir)
  if (w.n % VURUS_ADIM) return; if (!w.kilitli) kapiYak(w, a, icinde, a.hasar * VURUS_ADIM * ADIM);
  for (const n of w.vurulabilirler()) if (n.tur !== 'yoldas' && n.takim !== a.takim && icinde(n)) w.nesneHasar(n.no, a.hasar * VURUS_ADIM * ADIM * (a.nesne ?? 0.5), a.sahip);
}
const dairede = (a, yuk) => (n) => Math.hypot(n.x - a.x, n.z - a.z) <= rAnlik(a) && Math.abs(n.y - a.y) <= yuk;

// Ateş duvarı: çekirdek ilerledikçe zemine nokta döşer; engelin üstünden aşar, yapı içinde boşluk bırakır
function duvarIlerlet(w, a) {
  const c = a.cekirdek, o = w.oyuncu(a.sahip);
  if (c.kalan <= 1e-6) return;
  c.birakildi ||= !o.canli || !(o.g.d & D.ates); // bırakılınca yön bir daha değişmez
  if (!c.birakildi) c.yaw += sinirla(aciFark(o.yaw, c.yaw), -a.donus * ADIM, a.donus * ADIM);
  const yol = Math.min(c.kalan, a.hiz * ADIM);
  c.x -= Math.sin(c.yaw) * yol; c.z -= Math.cos(c.yaw) * yol; c.kalan -= yol; c.birikim += yol;
  if (c.birikim < a.aralik && (c.kalan > 1e-6 || c.birikim < 0.05)) return;
  c.birikim = 0;
  const z = w.carp.zemin(c.x, c.z, 0.1, c.y + a.tirman);
  if (!z || c.y - z.y > 8 || w.carp.dolu(c.x, c.z, 0.05, z.y + 0.1, z.y + 1)) { c.kopuk = true; return; }
  c.y = z.y;
  const n = { x: c.x, y: z.y, z: c.z, bagli: !c.kopuk && a.noktalar.length > 0 };
  c.kopuk = false; a.noktalar.push(n);
  w.olay('duvarNoktasi', { alan: a.no, ...n });
}
// Akım duvarı: hiçbir engelde kesilmez, tam uzunluğunu gider. Zemini izler (sandığın üstüne çıkar, basamakta iner / çıkar), yüksek duvar ve yapının içinden aynı taban yüksekliğinde geçip
// arkasında zemine döner. Zemin olmayan yerde (boşluk) nokta koymaz, harita sınırında biter. c.taban: izlenen zemin; c.ustte: sandık üstünde gidilen yol
function akimIlerlet(w, a) {
  const c = a.cekirdek, k = w.sinir; if (c.kalan <= 1e-6) return;
  let yol = Math.min(c.kalan, a.hiz * ADIM); c.kalan -= yol; c.taban ??= c.y;
  while (yol > 1e-9) {
    const pay = Math.min(yol, a.aralik - c.birikim); yol -= pay; c.birikim += pay; c.x -= Math.sin(c.yaw) * pay; c.z -= Math.cos(c.yaw) * pay;
    if (c.birikim < a.aralik - 1e-9 && !(c.kalan <= 1e-6 && yol <= 1e-9 && c.birikim > 0.05)) continue; c.birikim = 0;
    if (k && (c.x < k.x0 || c.x > k.x1 || c.z < k.z0 || c.z > k.z1)) { c.kalan = 0; return; }
    const l = w.carp.yakin(c.x, c.z, 0.1).filter((p) => p.oyuncu !== false && !p.engel && p.m !== 'kristal' && p.m !== 'kapi' && p.m !== 'kepenk').map((p) => w.carp.ust(p, c.x, c.z, 0.1)).filter((y) => y > c.taban - 8 && y <= c.taban + a.tirman);
    if (!l.length) { c.kopuk = true; continue; }
    let y = null; for (const q of l) if ((y === null || Math.abs(q - c.taban) < Math.abs(y - c.taban)) && !w.carp.dolu(c.x, c.z, 0.05, q + 0.1, q + 1)) y = q;
    if (y === null) y = c.taban; // katı yapının içi
    else if (y <= c.taban + 0.6 || (c.ustte = (c.ustte || 0) + a.aralik) > 3) { c.taban = y; c.ustte = 0; }
    const n = { x: c.x, y, z: c.z, bagli: !c.kopuk && a.noktalar.length > 0 }; c.y = y; c.kopuk = false; a.noktalar.push(n); w.olay('duvarNoktasi', { alan: a.no, ...n });
  }
}
function parcaUzak(px, pz, a, b) { // yatayda parçaya uzaklık ve o yerin yüksekliği
  const dx = b.x - a.x, dz = b.z - a.z, t = sinirla(((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return { u: Math.hypot(px - a.x - dx * t, pz - a.z - dz * t), y: a.y + (b.y - a.y) * t };
}
const duvardaMi = (a, h) => a.noktalar.some((b, i) => {
  const q = parcaUzak(h.x, h.z, b.bagli ? a.noktalar[i - 1] : b, b);
  return q.u < a.kalinlik + H.yaricap && h.y > q.y - 1 && h.y < q.y + a.yukseklik;
});

// --- kristal duvar. yaw: duvarın baktığı yön; parçalar buna dik dizilir
export function kristalParcalari(w, p, yaw, t) {
  const ux = Math.cos(yaw), uz = -Math.sin(yaw), l = [];
  for (let i = 0; i < t.parca; i++) {
    const k = (i - (t.parca - 1) / 2) * t.genislik, x = p[0] + ux * k, z = p[2] + uz * k, y = w.carp.zemin(x, z, 0.1, p[1] + 1.3);
    if (!y || p[1] - y.y > 1.5 || w.carp.dolu(x, z, 0.1, y.y + 0.5, y.y + 1.5) || (w.yurunur && !w.yurunur(x, y.y, z))) continue;
    l.push({ i, x, y: y.y, z });
  }
  return l;
}
export function kristalKur(w, o, s, p, yaw, yerler, t) {
  const a = alanKur(w, o, s, 'kristal', { x: p[0], y: p[1], z: p[2], yaw, r: t.parca * t.genislik / 2, sure: t.sure, t, yerler, parcalar: [] });
  const ux = Math.cos(yaw), uz = -Math.sin(yaw), g = t.genislik / 2, k = t.kalinlik / 2;
  for (const q of yerler) {
    const n = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => [q.x + ux * g * e - uz * k * f, q.z + uz * g * e + ux * k * f]);
    a.parcalar.push(w.carp.ekle(prizma(n, q.y - 0.5, q.y, { m: 'kristal', alan: a.no, i: q.i, can: t.can, taban: q.y, guclu: false, kalkti: false })));
  }
  w.olay('yolDegisti', { alan: a.no });
}
function kristalAdim(w, a) {
  const t = a.t, f = Math.min(1, a.yas / t.buyume);
  for (const p of a.parcalar) {
    if (p.kalkti) continue;
    const y = p.taban + t.yukseklik * f;
    if (y > p.y1) {
      p.y1 = y; // büyürken üstündekini kaldırır; tavan yetmiyorsa çarpışma yana iter
      for (const o of w.oyuncular.values()) {
        const h = o.h;
        if (!o.canli || o.tepe || h.y >= y || h.y < p.taban - 0.3 || w.carp.ust(p, h.x, h.z, H.yaricap * 0.92) === -Infinity) continue;
        if (w.carp.tavan(h.x, h.z, H.yaricap * 0.92, h.y + boy(h)) < y + boy(h)) continue;
        h.y = y; h.tepeY = Math.max(h.tepeY, y);
        if (h.vy <= 0) { h.vy = 0; h.yerde = true; h.tepeY = y; }
      }
    }
    if (t.curume && a.yas >= t.curume && w.n % VURUS_ADIM === 0) { w.parcaHasar(p, t.gucluCan * VURUS_ADIM * ADIM / (t.sure - t.curume)); if (p.kalkti) continue; } // sonunda kendiliğinden erir
    if (!p.guclu && a.yas >= t.guclenme) { p.guclu = true; p.can += t.gucluCan - t.can; w.olay('parcaGuclendi', { alan: a.no, i: p.i, can: p.can }); }
  }
}

// Verilen yere değen kristal parçalarını kırar (kurulu Nova, dirilen oyuncu)
export function kristalKir(w, x, y, z, r) {
  for (const a of w.alanlar) if (a.parcalar && !a.bitti) for (const p of a.parcalar) if (!p.kalkti && y < p.y1 && y + 1 > p.taban && w.carp.ust(p, x, z, r) > -Infinity) w.parcaHasar(p, Infinity);
}

// --- alan türlerinin adımları (yalnız etkinken çağrılır)
const icinde = (o, a, yuk = 1.6) => o.canli && !o.tepe && yatay(o, a) <= rAnlik(a) && Math.abs(o.h.y - a.y) <= yuk;
export const perdedeMi = (a, o) => icinde(o, a, 3);
const TUR = {
  duman() {}, // etkisi görüş sorgusundadır
  buhar: buharAdim, // Tunç C
  kirilma: kirilmaAdim, boyaLekesi: lekeAdim, // Ebru X ve C
  huzme: huzmeAdim, mercek: mercekAdim, // Fener Q ve E
  ates(w, a) { for (const o of [...w.oyuncular.values()]) if (icinde(o, a, 1.3) && w.carp.goruyor([a.x, a.y + 0.4, a.z], [o.h.x, o.h.y + 0.5, o.h.z])) yak(w, a, o); nesneYak(w, a, dairede(a, 1.3)); },
  atesDuvari(w, a) { duvarIlerlet(w, a); for (const o of [...w.oyuncular.values()]) if (o.canli && duvardaMi(a, o.h)) yak(w, a, o); nesneYak(w, a, (n) => duvardaMi(a, n)); },
  akimDuvari: akimIlerlet, // yalnız görüşü keser
  sarsinti(w, a) { // işaretlenen yer bir kez çarpar: dost ve düşman; atanın kendisini etkilemez
    if (a.vurdu) return; a.vurdu = true;
    for (const o of w.oyuncular.values()) if (o.canli && !o.tepe && o.no !== a.sahip && yatay(o, a) <= a.r + H.yaricap && Math.abs(o.h.y - a.y) <= a.yuk) w.etkiVer(o, 'sersem', a.sersem, {}, a);
  },
  yavas(w,a) {
    if (a.yas < (a.kurulma || 0)) return;
    for (const o of w.oyuncular.values()) {
      if (!icinde(o,a)) continue;
      if (!a.agTuzagi) {
        w.etkiVer(o,'yavas',a.kalinti || .25,{carpan:a.carpan,agir:true},a);
        continue;
      }
      if (o.takim===a.takim || Math.abs(o.h.y-a.y)>.65 ||
          !w.carp.goruyor([a.x,a.y+.2,a.z],[o.h.x,o.h.y+.4,o.h.z])) continue;
      const e=w.etkiVer(o,'agKaybi',12,{alinan:0,temas:0},a);
      if (!e || e.icerde) continue;
      if (!e.temas) w.olay('agTetiklendi',{sahip:a.sahip,x:a.x,z:a.z});
      e.icerde=true;
      e.temas+=ADIM;
      w.etkiVer(o,'yavas',.06,{anahtar:'ag',carpan:Math.max(a.carpan,1-e.temas*.25),agir:true},a);
    }
  },
  agit(w, a) { // ses gibi yayılır: duvar korumaz, yalnız düşmanı etkiler
    for (const o of w.oyuncular.values()) {
      const h = o.h; // gövdenin merkeze en yakın yeri
      if (!o.canli || o.takim === a.takim || uzaklik([a.x, a.y, a.z], [h.x, sinirla(a.y, h.y, h.y + boy(h)), h.z]) > a.r) continue;
      w.etkiVer(o, 'yavas', 0.25, { anahtar: 'agit', carpan: a.carpan }, a); w.etkiVer(o, 'sagir', 0.25, {}, a);
    }
  },
  guc(w, a) { for (const o of w.oyuncular.values()) if (o.takim === a.takim && icinde(o, a, 2)) w.etkiVer(o, 'guclu', a.kalici, { bonus: a.bonus }, a); }, // alandan çıkınca 'kalici' kadar sürer
  kristal: kristalAdim, esikKapi() {}, // Siper C: durur, süresi dolunca kalkar
  tehlike(w, a) { for (const o of [...w.oyuncular.values()]) if (o.canli && yatay(o, a) <= rAnlik(a)) surekliHasar(w, a, o); nesneYak(w, a, dairede(a, Infinity)); }, // gökten iner: yükseklik ve çatı korumaz
  gergi: gergiAdim, dolama: dolamaAdim, dugumAg: dugumAgAdim,
  firtina: firtinaAdim, // gökten iner: çatı korur
  dalga(w, a) { // duvarlardan geçer; genişleyerek ilerler, her oyuncuya bir kez değer
    const once = a.yol;
    a.yol = Math.min(a.uzunluk, a.yol + a.hiz * ADIM);
    const r = a.rBas + (a.rSon - a.rBas) * a.yol / a.uzunluk;
    for (const o of w.oyuncular.values()) {
      if (!o.canli || o.no === a.sahip || a.vurulan.includes(o.no)) continue;
      const f = fark(govde(o.h), [a.x, a.y, a.z]), t = nokta(f, a.yon);
      if (t < once - 0.6 || t > a.yol + 0.6 || Math.sqrt(Math.max(0, nokta(f, f) - t * t)) > r + H.yaricap) continue;
      a.vurulan.push(o.no); w.etkiVer(o, 'yakinGorus', a.etkiSure, { gorus: a.gorus }, a);
    }
  },
  nabiz(w, a) { // genişleyen halka: yalnız geçtiği anda koşan düşmanı gösterir
    const once = a.yol;
    a.yol = Math.min(a.r, a.r * a.yas / a.sure);
    const gecti = (x, z) => { const u = Math.hypot(x - a.x, z - a.z); return u <= a.yol && (u > once || once === 0); };
    for (const o of w.oyuncular.values()) {
      if (!o.canli || o.takim === a.takim || !gecti(o.h.x, o.h.z) || yatayHiz(o.h) <= o.silahHiz * (o.hizK ?? 1) * H.yuruCarpan * a.hizPayi) continue;
      w.etkiVer(o, 'isaretli', a.isaretSure, { anahtar: a.takim }, a);
    }
    for (const k of w.kopyalar) if (k.takim !== a.takim && gecti(k.x, k.z)) k.isaret[a.takim] = a.isaretSure; // yankı da koşan oyuncu gibi görünür
  },
  perde(w, a) { for (const o of w.oyuncular.values()) if (o.takim === a.takim && perdedeMi(a, o)) w.etkiVer(o, 'gorunmez', a.belirme, { hasarBelirme: a.hasarBelirme, titremeUzak: a.titremeUzak }, a); }, // çıkınca kalan süre = belirme payı
};

export function alanlarAdim(w) {
  for (const a of [...w.alanlar]) {
    if (a.bitti) continue;
    if (!a.etkin) {
      if (a.gecikme > 1e-9) { a.gecikme -= ADIM; continue; }
      a.etkin = true;
      if (a.tur === 'tehlike' || a.gecikmeli) w.olay('isinBasladi', { alan: a.no, tur: a.tur });
    }
    a.yas += ADIM;
    if (!a.agTuzagi && a.yas > a.sure + 1e-6) alanBitir(w, a); else TUR[a.tur](w, a);
  }
  w.alanlar = w.alanlar.filter((a) => !a.bitti);
}

// --- görüş: duman ya da alev perdesi a-b doğrusunu kesiyor mu (mermiyi durdurmaz)
export function gorusKesik(alanlar, a, b) {
  const u = uzaklik(a, b), v = birim(fark(b, a));
  for (const s of alanlar) {
    if (!s.etkin || s.bitti) continue;
    if (s.tur === 'duman') {
      const m = fark(a, [s.x, s.y, s.z]), r = rAnlik(s), q = nokta(m, v), k = q * q - (nokta(m, m) - r * r);
      if (k <= 0) continue;
      const t0 = -q - Math.sqrt(k), t1 = -q + Math.sqrt(k), g = Math.max(0, t0), c = Math.min(u, t1);
      if (c <= g) continue;
      if (s.kabuk) { if (t0 > 0 || t1 < u) return true; } // boş kabuk: yalnız yüzey keser, içeridekiler birbirini görür
      else if (c - g > s.icGorus) return true;            // yoğun duman: içinde ancak kısa mesafe görülür
    } else if (s.tur === 'tehlike') { // gökten inen ışın sütunu: yüzeyi keser
      const dx = b[0] - a[0], dz = b[2] - a[2], mx = a[0] - s.x, mz = a[2] - s.z, r = rAnlik(s), A = dx * dx + dz * dz, B = mx * dx + mz * dz, k = B * B - A * (mx * mx + mz * mz - r * r);
      if (A < 1e-9 || k <= 0) continue;
      const t0 = (-B - Math.sqrt(k)) / A, t1 = (-B + Math.sqrt(k)) / A;
      if ((t0 > 0 && t0 < 1) || (t1 > 0 && t1 < 1)) return true;
    } else if (s.tur === 'atesDuvari' || s.tur === 'akimDuvari') {
      for (let i = 1; i < s.noktalar.length; i++) {
        const q = s.noktalar[i], p = s.noktalar[i - 1];
        if (!q.bagli) continue;
        const dx = b[0] - a[0], dz = b[2] - a[2], ex = q.x - p.x, ez = q.z - p.z, det = dx * ez - dz * ex;
        if (Math.abs(det) < 1e-9) continue;
        const t = ((p.x - a[0]) * ez - (p.z - a[2]) * ex) / det, e = ((p.x - a[0]) * dz - (p.z - a[2]) * dx) / det;
        if (t < 0 || t > 1 || e < 0 || e > 1) continue;
        const y = a[1] + (b[1] - a[1]) * t, taban = p.y + (q.y - p.y) * e;
        if (y >= taban - 0.2 && y <= taban + s.yukseklik) return true;
      }
    }
  }
  return false;
}
