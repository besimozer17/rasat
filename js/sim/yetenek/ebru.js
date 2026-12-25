// EBRU'nun kuralları: Sezgi (pasif), Boya Bağı (C), Boya Damlası (Q), Süzülüş ve boya perdesi (E), Gerçeklik Kırılması (X). Sayılar kadro.js'te.
// Görünen her hâl etkilerdedir, herkese ve geç katılana gider: 'boyaBagi' {hedefY, sahip} · 'boyaDoluyor' · 'boyaPerdesi' · 'kirik' {sapma}. Perde sahibinin önünde, onunla döner.
import { ADIM, HAREKET as HR } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { boy, yatayHiz } from '../hareket.js';
import { alanBitir, gorusKesik, patlat, perdedeMi } from './alan.js';
import { DURUM } from './durum.js';
import { etkiBul, gorunmezMi, kisit, sabitMi } from './durum-etkisi.js';
import { govde, itme } from './hareket-yetenek.js';
import { YETENEK_DUGME } from './girdi.js';
import { bakis, goz } from './hedefleme.js';
import { hizVer, mermiHiz } from './mermi.js';
import { RET } from './olaylar.js';
import { takimGozu } from './siper.js';
import { birim, derece, fark, sinirla, uz, uzaklik } from './vektor.js';

export const ebruMu = (o) => o?.set?.pasif?.id === 'sezgi';
export function ebruRauntBasi(o) { o.damla = null; o.damlaSol = false; o.sezgiT = 0; o.sezgi = null; }

// --- Pasif: Sezgi. Duvar ardında, yakında, sesli hareket eden en yakın tek düşman; yeri kabaca, yalnız Ebru'ya. Shift, çömelme ve durma saklar
export function sezgiAdim(w) {
  for (const o of w.oyuncular.values()) {
    const p = o.set.pasif; if (p?.id !== 'sezgi') continue;
    if (o.sezgi && (o.sezgi.kalan -= ADIM) <= 0) o.sezgi = null;
    if (o.sezgiT > 0) { o.sezgiT -= ADIM; continue; }
    if (!o.canli || o.tepe || w.kilitli || w.n % 6 || o.etkiler.some((e) => e.tur === 'kirik' || e.tur === 'bastirilmis' || e.tur === 'sersem')) continue;
    const g = govde(o.h), yakin = (q) => { const u = uzaklik(g, q); return u <= p.menzil && Math.abs(q[1] - g[1]) <= p.kat ? u : -1; }; let en = null;
    for (const h of w.oyuncular.values()) {
      if (!h.canli || h.tepe || h.takim === o.takim || h.h.comel > 0.5 || gorunmezMi(h) || kisit(h).hasarAlmaz || yatayHiz(h.h) <= h.silahHiz * (h.hizK ?? 1) * HR.yuruCarpan * p.hizPayi) continue;
      const q = govde(h.h), u = yakin(q); if (u >= 0 && !(en && en.u <= u) && !w.gorunurluk(o.no, h.no).gorunur) en = { u, no: h.no, q, pay: h.set.pasif?.isaretCarpan || 1 };
    }
    for (const k of w.kopyalar) { const q = [k.x, k.y + 0.9, k.z], u = k.bitti || k.takim === o.takim ? -1 : yakin(q); if (u >= 0 && !(en && en.u <= u) && !w.gozGorur(o, q)) en = { u, no: k.sahip, q, pay: 1 }; } // sahte kopya da hissettirir
    if (!en) continue;
    const r = w.rast(w.yeniNo()), a = r() * 2 * Math.PI, s = p.sapma * Math.sqrt(r()), x = en.q[0] + Math.cos(a) * s, z = en.q[2] + Math.sin(a) * s, sure = p.sure * en.pay;
    o.sezgiT = p.bekleme; o.sezgi = { kimlik: en.no, x, y: en.q[1] - 0.9, z, kalan: sure }; w.olay('sezgi', { oyuncu: o.no, x, y: en.q[1], z, sure });
  }
}

// --- C: Boya Bağı. Bakılan yere boya lekesi düşer; kısa, görünür gecikmeyle açılır ve içindeki BÜTÜN düşmanları kaldırır. Duvar ve kalkık kapı arkasındakini tutmaz
const gorur = (w, o, l) => { const g = goz(o), c = takimGozu(w, o.takim), k = kisit(o); return k.korluk <= 0.8 && l.some((p) => uzaklik(g, p) <= k.gorus && c.goruyor(g, p) && !gorusKesik(w.alanlar, g, p)); };
const yerler = (h) => [govde(h.h), goz(h)];
const tutulur = (o, h) => h.canli && !h.tepe && h.takim !== o.takim && !gorunmezMi(h) && !kisit(h).hasarAlmaz && !sabitMi(h) && !etkiBul(h, 'boyaBagi');
export function lekeYeri(w, o, t) { // nişangâha yakın görünen düşmanın ayağının altı; yoksa null (bakılan zemin kullanılır)
  const g = goz(o), v = bakis(o); let en = null;
  const bak = (l, x, y, z) => { const f = fark(l[0], g), u = uz(f), a = derece(birim(f), v) - Math.atan2(0.45, u) * 180 / Math.PI; if (u > t.menzil || a > t.koni || (en && en.a <= a) || !gorur(w, o, l)) return; const q = w.carp.zemin(x, z, 0.1, y + 0.3); if (q && y - q.y < 3) en = { a, nokta: [x, q.y, z] }; };
  for (const h of w.oyuncular.values()) if (tutulur(o, h)) bak(yerler(h), h.h.x, h.h.y, h.h.z);
  for (const k of w.kopyalar) if (!k.bitti && k.takim !== o.takim) bak([[k.x, k.y + 0.9, k.z]], k.x, k.y, k.z);
  return en && en.nokta;
}
export function lekeAdim(w, a) {
  const o = w.oyuncu(a.sahip); a.vurulan ??= [];
  if (!o?.canli) { for (const no of a.vurulan) { const h = w.oyuncu(no); if (h && etkiBul(h, 'boyaBagi')?.sahip === a.sahip) { w.etkiKaldir(h, 'boyaBagi'); w.olay('bagKoptu', { oyuncu: a.sahip, hedefKisi: no, neden: 'olum' }); } } return alanBitir(w, a, 'olum'); }
  if (a.yas > a.pencere || w.kilitli) return;
  const m = [a.x, a.y + 0.5, a.z], c = takimGozu(w, a.takim), var2 = (x, y, z) => Math.hypot(x - a.x, z - a.z) <= a.r + HR.yaricap && Math.abs(y - a.y) <= a.yuk;
  for (const h of w.oyuncular.values()) {
    if (!tutulur(o, h) || a.vurulan.includes(h.no) || !var2(h.h.x, h.h.y, h.h.z) || ![[h.h.x, h.h.y + 0.4, h.h.z], ...yerler(h)].some((p) => c.goruyor(m, p))) continue;
    a.vurulan.push(h.no); w.etkiVer(h, 'boyaBagi', a.tut, { hedefY: h.h.y + a.yukseklik, sahip: a.sahip }, a); w.olay('bagTuttu', { oyuncu: a.sahip, hedefKisi: h.no, sure: a.tut, x: h.h.x, y: h.h.y, z: h.h.z });
  }
  for (const k of [...w.kopyalar]) if (!k.bitti && k.takim !== a.takim && var2(k.x, k.y, k.z) && c.goruyor(m, [k.x, k.y + 0.9, k.z])) w.nesneHasar(k.no, 1e6, a.sahip); // sahte kopya dağılır
}

// --- Q: Boya Damlası. Tuşu bırakmadan (ya da eldeyken sol tıkı basılı) tutunca büyür, bırakınca gider; sağ tık vazgeçirir, hak durur
const ara = ([a, b], k) => a + (b - a) * k;
export const damlaBoyu = (t, sn) => sinirla((sn - t.bosluk) / t.dolum, 0, 1);
export function damlaKes(w, o) { if (!o.damla) return; o.damla = null; if (etkiBul(o, 'boyaDoluyor')) w.etkiKaldir(o, 'boyaDoluyor'); }
export function damlaAdim(w, o, s, t) { // dönen: null | 'iptal' | {buyuk: 0..1}
  const d = o.g?.d || 0, sol = !!(d & D.ates), elde = o.elde === s.yuva && o.canli;
  o.damlaSol = elde && (o.damlaSol || !sol); // silahla ateş ederken alınan damla kendiliğinden başlamaz: tetik bir kez bırakılmalı
  if (!elde) o.damlaTik = false; else if (s.durum === DURUM.KUSANIYOR && ((sol && o.damlaSol) || s.siraTik === 'sol')) { o.damlaTik = true; s.siraTik = null; } // hazır olmadan basılan kısa tık kaybolmaz
  if (!elde || s.durum !== DURUM.NISAN) { damlaKes(w, o); return null; }
  const tus = !!(d & YETENEK_DUGME[s.yuva]), k = kisit(o);
  if (k.yetenekKilidi || o.hy.cekim) { damlaKes(w, o); return null; }
  const b = o.damla;
  if (!b) { if (tus || (sol && o.damlaSol) || o.damlaTik) { o.damlaTik = false; o.damla = { t: 0 }; w.etkiVer(o, 'boyaDoluyor', t.azami + 0.1, {}, { sahip: o.no }); w.olay('damlaDoluyor', { oyuncu: o.no, sure: t.dolum }); } return null; }
  b.t += ADIM; if (d & D.nisan) { damlaKes(w, o); return 'iptal'; }
  if ((tus || sol) && b.t < t.azami) return null;
  const buyuk = damlaBoyu(t, b.t); damlaKes(w, o); return { buyuk };
}
export const damlaMermisi = (t, k) => ({ buyuk: k, r: ara(t.boy, k) });
export const damlaHizi = (t, k) => ara(t.hiz, k);
export function damlaPatla(w, m, p, t, b) {
  const k = m.buyuk || 0, q = t.patlama, r = ara(q.r, k), sahip = w.oyuncu(b.sahip), dunya = takimGozu(w, sahip.takim);
  if (!w.kilitli) for (const h of w.oyuncular.values()) { // itme yalnız düşmana; hasardan önce
    if (!h.canli || h.tepe || h.takim === sahip.takim || sabitMi(h)) continue; const g = govde(h.h), yk = sinirla(p[1], h.h.y + 0.1, h.h.y + boy(h.h)), u = Math.max(0, uzaklik(p, [h.h.x, yk, h.h.z]) - HR.yaricap);
    if (u >= r || ![g, goz(h), [g[0], h.h.y + 0.25, g[2]]].some((a) => dunya.goruyor(p, a))) continue;
    let fx = g[0] - p[0], fz = g[2] - p[2], n = Math.hypot(fx, fz); if (n < 0.25 || m.hedef === h.no) { const e = bakis(sahip); fx = m.vx || e[0]; fz = m.vz || e[2]; n = Math.hypot(fx, fz) || 1; } // doğrudan değdiyse damlanın gittiği yöne
    const f = 1 - 0.5 * u / r; itme(h, fx / n * ara(q.itme, k) * f, ara(q.kaldir, k) * f, fz / n * ara(q.itme, k) * f);
  }
  patlat(w, p, { r, ic: q.ic, hasar: [ara(q.kenar, k), ara(q.merkez, k)], nesne: q.nesne, kendine: 0, dosta: 0 }, b);
}

// --- E: perde. Sahibinin baktığı yönde, önünde dik durur; yalnız önden gelen düşman mermisine işler, kendi takımınınki serbest geçer
export const PERDE = { uzak: 0.95, yari: 1.5, alt: -0.1, ust: 2.45 }; // gövde merkezinden ileri · yarı genişlik · ayaktan aşağı / yukarı
const perdeTanimi = (o) => (o.set.E?.tur === 'boyaSuzulus' ? o.set.E.perde : null);
export const perdeAcik = (o) => o.canli && !o.tepe && !!etkiBul(o, 'boyaPerdesi');
export function perdeKes(w, takim, a, b) { // a-b doğru parçasının deldiği ilk karşı perde: {o, p} | null
  let en = null;
  for (const o of w.oyuncular.values()) {
    if (o.takim === takim || !perdeTanimi(o) || !perdeAcik(o)) continue;
    const s = Math.sin(o.yaw), c = Math.cos(o.yaw), v = fark(b, a), n = -v[0] * s - v[2] * c; if (n > -1e-6) continue;
    const x = o.h.x - s * PERDE.uzak, z = o.h.z - c * PERDE.uzak, u = (-(x - a[0]) * s - (z - a[2]) * c) / n; if (u < 0 || u > 1 || (en && u >= en.u)) continue;
    const p = [a[0] + v[0] * u, a[1] + v[1] * u, a[2] + v[2] * u], y = p[1] - o.h.y; if (Math.abs((p[0] - x) * c - (p[2] - z) * s) > PERDE.yari || y < PERDE.alt || y > PERDE.ust) continue;
    en = { u, o, p };
  }
  return en;
}
const degdi = (w, q, mermi) => { if (!mermi && q.o.perdeN > w.n - 3) return; q.o.perdeN = w.n; w.olay('perdeDegdi', { oyuncu: q.o.no, x: q.p[0], y: q.p[1], z: q.p[2], mermi }); };
const KURSUN = new Set(['silah', 'yoldas', 'enerjiBicaklari', 'canliHat', 'kirikIsik', 'fenerTaramasi' /* Fener: yer = ışığın geldiği nokta */]), YAKIN = 2.3; // YAKIN: bıçak boyu; perdenin içinden vurana işlemez
export function perdePayi(w, h, b) { // hasarUygula: namludan gövdeye giden doğru perdeyi deliyorsa hasar çarpanı
  if (!b.kaynak || !KURSUN.has(b.tur || 'silah')) return 1; const k = w.oyuncu(b.kaynak); if (!k || k.takim === h.takim) return 1;
  const n = b.yoldas ? w.yoldaslar.find((q) => q.sahip === k.no) : null, a = n ? [n.x, n.y + 0.9, n.z] : b.yer || goz(k), g = govde(h.h); if (uzaklik(a, g) < YAKIN) return 1;
  const q = perdeKes(w, k.takim, a, g); if (!q) return 1; degdi(w, q, false); return perdeTanimi(q.o).hasar;
}
export function perdeMermi(w, m, a) { // a: adımdan önceki yer. Fırlatılan bir kez, kalıcı olarak yavaşlar
  if (m.perdeli || m.bitti || m.yapisik || m.bekleyen || mermiHiz(m) < 1) return; const q = perdeKes(w, m.takim, a, [m.x, m.y, m.z]); if (!q) return;
  const k = perdeTanimi(q.o).mermi, hiz = mermiHiz(m); m.perdeli = true; m.yavasK = k; hizVer(m, [m.vx / hiz, m.vy / hiz, m.vz / hiz], hiz * k);
  w.olay('mermiYon', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz }); degdi(w, q, true);
}

// --- X: Gerçeklik Kırılması. Alandaki düşmanın yürüyüş yönü sabit bir açıyla kayar (öğrenilebilir), yetenekleri susar; çıkınca kısa kuyrukla biter
export function kirilmaAdim(w, a) {
  if (!w.oyuncu(a.sahip)?.canli && !a.soluyor) { a.soluyor = true; a.sure = Math.min(a.sure, a.yas + a.olumSonme); }
  for (const o of w.oyuncular.values()) if (o.takim !== a.takim && perdedeMi(a, o)) w.etkiVer(o, 'kirik', a.kuyruk, { hiz: a.hizCarpan ?? 1, sapma: a.sapma * Math.PI / 180 * ((a.no + o.no) % 2 ? 1 : -1) }, a);
}
export const yonSapmasi = (o) => (o.etkiler ? etkiBul(o, 'kirik')?.sapma || 0 : 0);
