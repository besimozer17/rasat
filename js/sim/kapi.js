// DÜĞMELİ KAPI (KEPENK): haritadaki KAPILAR kayıtlarından yukarı kalkan / aşağı inen ağır kapılar. three.js'e bağlı değil.
// KAPILAR kaydı: { no, x0, x1, z0, z1, y (eşik), h (açıklık yüksekliği), acik (raunt başında açık mı), dugmeler: [{x, y, z, yaw}], eksen?, can?, sure?, ust?, ustAcik? }
//   kutu: kepenk levhası (ince kenarı kalınlıktır; geçiş yönü odur). yaw: düğmenin BAKTIĞI yön (oyuncunun yaw'ı ile aynı ölçü; -z = 0).
// Durum w.kapilar'dadır; w.temizle() (raunt başı) hepsini ilk hâline döndürür. Kapalı ve inen levha w.carp.ek'te {m:'kepenk'} parçasıdır:
// hareket, mermi, görüş ve yetenekler onu bu yolla kendiliğinden görür. Haritada KAPILAR yoksa liste boştur ve hiçbir şey değişmez.
import { ADIM, HAREKET as H } from './ayar.js';
import { DUGME } from './girdi.js';
import { kutu, isinParca } from './carpisma.js';
import { boy, gozY } from './hareket.js';
import { KAPI, kapiEksen, kapiKasasi, kapiParcalari } from './haritalar/kepenk.js';
import { kisit } from './yetenek/durum-etkisi.js';

export { KAPI, kapiEksen, kapiKasasi, kapiParcalari };
const DUGME_ON = 0.07; // görüş sorgusu düğmenin bu kadar önünden yapılır (duvarın içinden başlamasın)
const yuvarla = (v) => Math.round(v * 1e4) / 1e4;

// --- kurulum ve durum
export function kapilariKur(w) {
  w.kapilar = (w.kapiVeri || []).map((v) => {
    const k = { no: v.no, v, eksen: kapiEksen(v), hedef: v.acik ? 0 : 1, t: v.acik ? 0 : 1, sure: v.sure || KAPI.sure, azami: v.can || KAPI.can, can: v.can || KAPI.can, kirik: false, bek: 0, tur: 0, parca: null };
    k.dugmeler = (v.dugmeler || []).map((d, i) => ({ i, ...d, nx: -Math.sin(d.yaw), nz: -Math.cos(d.yaw) })); levhaYaz(w, k); return k;
  });
}
export const kapiBul = (w, no) => w.kapilar.find((k) => k.no === no);
export const kapiAlt = (k, t = k.t) => k.v.y + k.v.h * (1 - t); // levhanın alt kenarı
// t'ye göre çarpışma levhası: tam açık ya da kırıksa yoktur
function levhaYaz(w, k) {
  const v = k.v; if (k.kirik || k.t <= 0) { if (k.parca) { w.carp.cikar(k.parca); k.parca = null; } return; }
  if (!k.parca || k.parca.kalkti || !w.carp.ek.includes(k.parca)) k.parca = w.carp.ekle(kutu(v.x0, v.x1, 0, v.y + v.h + KAPI.ustPay, v.z0, v.z1, { m: 'kepenk', alan: 'K' + k.no, i: k.tur, kapi: k.no, taban: v.y, kalkti: false }));
  k.parca.y0 = kapiAlt(k) - (k.t >= 1 ? 0.5 : 0);
}
export const kapiKonum = (w) => w.kapilar.map((k) => k.t); // konuğun yeniden oynatması için (js/ag/istemci.js)
export function kapiKonumla(w, l) { w.kapilar.forEach((k, i) => { if (k.t !== l[i]) { k.t = l[i]; levhaYaz(w, k); } }); }
export const kapiKapali = (k) => !k.kirik && (k.hedef === 1 || k.t > 0.35); // geçilmez sayılır (inmekte olan da): botların yol araması bunu okur

// --- basış
const orta = (k) => [yuvarla((k.v.x0 + k.v.x1) / 2), yuvarla(k.v.y + k.v.h / 2), yuvarla((k.v.z0 + k.v.z1) / 2)];
const yerli = (k) => { const [x, y, z] = orta(k); return { kapi: k.no, x, y, z }; };
export const basilir = (w, k) => !w.kilitli && !k.kirik && !k.v.tekYon && !k.v.kirilir && k.bek <= 0;
export function kapiBas(w, k, dugme = 0, uzaktan = false) { // Dönen: kabul edildi mi. Aynı adımda ikinci basış beklemeye takılır
  if (!basilir(w, k)) return false;
  return kapiHareket(w,k,dugme,uzaktan);
}

// Mermi yolunun gerçekten kat edilen parçası. Panelin önündeki engel atışı keser.
export function panelVur(w,a,v,u) {
  if (w.kilitli) return;
  for (const k of w.kapilar) {
    if (!k.v.tekYon || k.hedef) continue;
    for (const p of k.v.paneller) {
      if (isinParca(p,...a,...v,u+.001)) { kapiHareket(w,k,-1,false); break; }
    }
  }
}

function kapiHareket(w,k,dugme,uzaktan) {
  k.hedef = k.hedef ? 0 : 1; k.bek = KAPI.bekle; k.tur++; if (k.parca) k.parca.i = k.tur; /* levhaya takılı kordon bırakır (sarkac.js yuzeyYok) */
  w.olay('kepenkHareket', { ...yerli(k), kapaniyor: k.hedef === 1, dugme, uzaktan }); w.olay('yolDegisti', { kapi: k.no }); return true;
}
// Elinin altındaki düğme: {k, d} | null. Kırık kapının düğmesi ölüdür (F başka işe kalır); bekleyen düğme yine F'yi tutar.
export function dugmeYakin(w, o) {
  if (!w.kapilar?.length || w.kilitli || !o?.canli || o.tepe || o.donma) return null; const h = o.h, g = [h.x, gozY(h), h.z]; let en = null, e = Infinity;
  for (const k of w.kapilar) if (!k.kirik) for (const d of k.dugmeler) {
    const dx = d.x - h.x, dz = d.z - h.z, u = Math.hypot(dx, dz); if (u > KAPI.menzil || u >= e || d.y < h.y - 0.3 || d.y > h.y + boy(h) + 0.6 || dx * d.nx + dz * d.nz > 0.05) continue;
    if (u > 0.45 && (-Math.sin(o.yaw) * dx - Math.cos(o.yaw) * dz) / u < Math.cos(KAPI.koni * Math.PI / 180)) continue; // düğmeye dönük olmalı
    if (!w.carp.goruyor(g, [d.x + d.nx * DUGME_ON, d.y, d.z + d.nz * DUGME_ON])) continue; en = { k, d }; e = u;
  }
  if (!en) return null; const q = kisit(o); return q.kilit || q.askida || q.islemYok || o.hy.cekim ? null : en; // tutulan basamaz; susturulan eliyle basar
}
// w.once içinde, yetenek isteklerinden önce: F'nin basıldığı adım düğmeye gittiyse ruh toplama ve uzaktan alma o basışı görmez
export function kapiTusu(w, o, g) {
  if (!w.kapilar.length || !(g.d & ~o.oncekiD & DUGME.kullan)) return; const q = dugmeYakin(w, o); if (!q) return;
  o.oncekiD |= DUGME.kullan; if (!kapiBas(w, q.k, q.d.i)) w.olay('kepenkRed', { kapi: q.k.no, x: q.d.x, y: q.d.y, z: q.d.z });
}
// Vektör'ün uzaktan basabileceği düğmeler (w.nesneler biçiminde)
export function dugmeNesneleri(w) {
  const l = []; if (w.kapilar?.length) for (const k of w.kapilar) if (basilir(w, k)) for (const d of k.dugmeler) l.push({ no: 'k' + k.no + 'd' + d.i, tur: 'salter', x: d.x + d.nx * DUGME_ON, y: d.y, z: d.z + d.nz * DUGME_ON, kapi: k.no, dugme: d.i });
  return l;
}

// --- hasar: mermi, bıçak ve patlama (w.parcaHasar buraya yönlendirir)
export function kapiHasar(w, p, miktar) {
  const k = kapiBul(w, p.kapi); if (!k || k.v.tekYon || k.kirik || w.kilitli || !(miktar > 0)) return false; const once = kapiEvre(k); k.can -= miktar;
  if (k.can > 0) { if (kapiEvre(k) !== once) w.olay('kepenkVuruldu', { ...yerli(k), evre: kapiEvre(k) }); return false; }
  k.can = 0; k.kirik = true; kopar(w, k, kapiAlt(k)); levhaYaz(w, k); k.tur++; w.olay('kepenkKirildi', yerli(k)); w.olay('yolDegisti', { kapi: k.no }); return true;
}
export const kapiEvre = (k) => (k.kirik ? 0 : Math.ceil(k.can / k.azami * 4)); // 4 sağlam … 1 kırılmak üzere
export function kapiPatla(w, p, r, hasar) { // alan.js patlat: p nokta, hasar(u) uzaklığa göre
  if (w.kapilar?.length) for (const k of w.kapilar) { const q = k.parca; if (!q) continue; const u = Math.hypot(p[0] - sinir(p[0], q.x0, q.x1), p[1] - sinir(p[1], Math.max(q.y0, k.v.y), q.y1), p[2] - sinir(p[2], q.z0, q.z1)); if (u < r) kapiHasar(w, q, hasar(u)); }
}
const sinir = (v, a, b) => (v < a ? a : v > b ? b : v);

// --- hareket
const YOK = { canli: false }, degiyor = (v, x, z, r) => Math.hypot(x - sinir(x, v.x0, v.x1), z - sinir(z, v.z0, v.z1)) < r;
// Levhanın altında kalan var mı (alt: levhanın yeni alt kenarı). Oyuncu, robot, yoldaş, kopya, mercek, kristal / dikili kapı ve Nova durdurur; yerdeki silah durdurmaz.
export function altindaVar(w, k, alt, yalniz = null) {
  const v = k.v, g = (x, y, z, r, b) => y + b > alt && y < v.y + v.h && degiyor(v, x, z, r);
  if (yalniz) return yalniz.canli && !yalniz.tepe && g(yalniz.h.x, yalniz.h.y, yalniz.h.z, H.yaricap, boy(yalniz.h) + 0.03);
  for (const o of w.canlilar()) if (g(o.h.x, o.h.y, o.h.z, H.yaricap, boy(o.h) + 0.03)) return true;
  for (const r of w.robotlar) if (!r.bitti && g(r.x, r.y, r.z, 0.3, 0.6)) return true;
  for (const r of w.yoldaslar) if (!r.bitti && g(r.x, r.y, r.z, 0.27, r.t?.boy || 0.6)) return true;
  for (const r of w.kopyalar) if (!r.bitti && g(r.x, r.y, r.z, H.yaricap, 1.8)) return true;
  for (const a of w.alanlar) if (a.tur === 'mercek' && !a.bitti && g(a.x, a.y, a.z, 0.2, 1.1)) return true;
  if (w.nova && g(w.nova.x, w.nova.y, w.nova.z, 0.25, 0.35)) return true;
  const x = k.eksen === 'x', n = Math.ceil((x ? v.x1 - v.x0 : v.z1 - v.z0) / 0.2), cx = (v.x0 + v.x1) / 2, cz = (v.z0 + v.z1) / 2, r = (x ? v.z1 - v.z0 : v.x1 - v.x0) / 2;
  for (const p of w.carp.ek) { // yetenek duvarları: eğik durabilirler, levhanın orta çizgisi boyunca bakılır
    if (p.engel || p.oyuncu === false || p.kapi !== undefined || p.kanat || p.y1 <= alt || p.y0 >= v.y + v.h || p.x0 > v.x1 || p.x1 < v.x0 || p.z0 > v.z1 || p.z1 < v.z0) continue;
    for (let i = 0; i <= n; i++) if (w.carp.ust(p, x ? v.x0 + (v.x1 - v.x0) * i / n : cx, x ? cz : v.z0 + (v.z1 - v.z0) * i / n, r) > alt) return true;
  }
  return false;
}
// Levhaya yapışmış ya da levhanın geçtiği yerdeki küçük nesneler kırılır, gerili kordon kopar
function kopar(w, k, alt) {
  const v = k.v, x = k.eksen === 'x', ic = (q, p = 0.22) => q.x > v.x0 - (x ? 0 : p) && q.x < v.x1 + (x ? 0 : p) && q.z > v.z0 - (x ? p : 0) && q.z < v.z1 + (x ? p : 0) && q.y > alt - 0.08 && q.y < v.y + v.h;
  for (const m of [...w.mermiler]) if (!m.bitti && (m.durdu || m.yapisik) && !m.bekleyen && ic(m, m.yapisik ? 0.22 : 0.02)) w.mermiKir(m);
  for (const a of [...w.alanlar]) {
    if (a.bitti) continue; if (a.tur === 'agit' && Math.abs(a.ny || 0) < 0.5 && ic(a)) { w.alanKir(a); continue; } if (a.tur !== 'gergi') continue;
    const n = Math.max(1, Math.ceil(a.r * 2 / 0.15)); for (let i = 0; i <= n; i++) { const q = [0, 1, 2].map((j) => a.a[j] + (a.b[j] - a.a[j]) * i / n); if (ic({ x: q[0], y: q[1] + (a.yukseklik || 1), z: q[2] })) { w.alanKir(a, 'kesildi'); break; } }
  }
}
// Her adımın sonunda (w.sonra). yetkili: host / tek kişilik; konuk tahmininde yalnız kendi gövdesi levhayı bekletir (o)
export function kapilarAdim(w, { yetkili = true, o = null } = {}) {
  for (const k of w.kapilar) {
    if (k.bek > 0) k.bek = Math.max(0, k.bek - ADIM); if (k.kirik || k.t === k.hedef) continue;
    const s = ADIM / k.sure; let t = k.hedef ? k.t + s : k.t - s; if (t < 1e-6) t = 0; else if (t > 1 - 1e-6) t = 1;
    if (k.v.tekYon && k.hedef) {
      if (yetkili) for (const oyuncu of [...w.canlilar()]) {
        if (altindaVar(w,k,kapiAlt(k,t),oyuncu)) w.oldur(oyuncu,{tur:'kepenk',kaynak:0});
      }
    } else if (k.hedef && altindaVar(w, k, kapiAlt(k, t), yetkili ? null : o || YOK)) {
      if (!yetkili) continue; k.hedef = 0; k.tur++; if (k.parca) k.parca.i = k.tur; k.bek = Math.max(k.bek, k.t * k.sure + 0.6); w.olay('kepenkTakildi', yerli(k)); w.olay('yolDegisti', { kapi: k.no }); continue; // ezmez: durur, geri kalkar
    }
    if (yetkili) kopar(w, k, kapiAlt(k, k.hedef ? t : k.t)); k.t = t; levhaYaz(w, k);
    if (t === k.hedef && yetkili) w.olay('kepenkDurdu', { ...yerli(k), kapali: t === 1 });
  }
}

// --- yol arama. Kapalı kapı dikdörtgen bir engeldir: ek maliyeti bütün haritayı dolaşmaktan pahalıdır, yol ancak başka geçit yoksa ondan geçer
const PAY = 0.3;
export const kapiEngeli = ({ v }) => ({ kutu: [v.x0 - PAY, v.x1 + PAY, v.z0 - PAY, v.z1 + PAY], x: (v.x0 + v.x1) / 2, z: (v.z0 + v.z1) / 2, r: Math.hypot(v.x1 - v.x0, v.z1 - v.z0) / 2 + PAY, ek: 1000 });
export const kapiEngelleri = (l) => (l?.length ? l.filter(kapiKapali).map(kapiEngeli) : []);
export function kutuKeser([x0, x1, z0, z1], ax, az, bx, bz) { // düz çizgi dikdörtgene giriyor mu
  let a = 0, b = 1; for (const [p, d, q0, q1] of [[ax, bx - ax, x0, x1], [az, bz - az, z0, z1]]) { if (Math.abs(d) < 1e-9) { if (p < q0 || p > q1) return false; continue; } let t0 = (q0 - p) / d, t1 = (q1 - p) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); if (a > b) return false; } return true;
}
const levhaKeser = ({ v }, ax, ay, az, bx, bz) => ay > v.y - 1.5 && ay < v.y + v.h && kutuKeser([v.x0, v.x1, v.z0, v.z1], ax, az, bx, bz);
export const kapiKeser = (l, a, b) => (l || []).find((k) => kapiKapali(k) && levhaKeser(k, a.x ?? a[0], a.y ?? a[1], a.z ?? a[2], b[0], b[2])) || null; // aradaki ilk kapalı kapı
export function yoldakiKapi(l, yol, bas = 1) { for (let i = Math.max(1, bas); i < (yol?.length || 0); i++) { const k = kapiKeser(l, yol[i - 1], yol[i]); if (k) return k; } return null; }

// --- ağ: host -> konuk özeti. [no, hedef, t, kırık, bekleme, can]
export const kapiYaz = (w) => w.kapilar.map((k) => [k.no, k.hedef, yuvarla(k.t), k.kirik ? 1 : 0, yuvarla(k.bek), Math.round(k.can)]);
export const kapiImza = (w) => w.kapilar.map((k) => [k.hedef, k.kirik ? 1 : 0, k.tur, kapiEvre(k)].join()).join(';');
export function kapiOku(w, l) { for (const [no, hedef, t, kirik, bek, can] of l) { const k = kapiBul(w, no); if (k) { if (k.hedef !== hedef) k.tur++; Object.assign(k, { hedef, t, kirik: !!kirik, bek, can }); levhaYaz(w, k); if (k.parca) k.parca.i = k.tur; } } }
