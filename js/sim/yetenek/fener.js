// FENER'in kuralları: Tarama (pasif), Kırık Işık (C), İtiş Hüzmesi (Q), Mercek Kur (E), Fener Taraması (X). Sayılar kadro.js'te.
// Işık omuzdaki mercekten çıkmış görünür ama nişan gözden hesaplanır (nişangâh yanıltmasın). Yolu isikYolu() bulur: host vurur, istemci atmadan önce aynı işlevle çizer.
// Mercek bir alandır: {tur: 'mercek', x, y, z, yaw, can}; camı MERCEK_BOY yüksektedir, vurulabilir (dunya.js vurulabilirler), içinden yalnız sahibinin ışığı ayrılır.
import { ADIM, HAREKET as HR } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { boy } from '../hareket.js';
import { isinKapsul, vurusKutulari } from '../silah.js';
import { alanBitir, gorusKesik } from './alan.js';
import { DURUM } from './durum.js';
import { etkiBul, gorunmezMi, kisit, korlukHesapla, sabitMi } from './durum-etkisi.js';
import { perdeKes } from './ebru.js';
import { govde, itme } from './hareket-yetenek.js';
import { bakis, goz } from './hedefleme.js';
import { RET } from './olaylar.js';
import { takimGozu } from './siper.js';
import { konide } from './tunc.js';
import { yuvaBirak } from './yetenekler.js';
import { birim, derece, fark, ileri, nokta, sinirla, uz, uzaklik, yatayDon } from './vektor.js';

const DERECE = Math.PI / 180;
export const MERCEK_BOY = 1.35;
export const fenerMi = (o) => o?.set?.pasif?.id === 'tarama';
export function fenerRauntBasi(o) { o.tarama = null; o.taramaSon = {}; o.mercekCan = null; }
export const mercegi = (w, o) => w.alanlar.find((a) => a.tur === 'mercek' && a.sahip === o.no && !a.bitti) || null;
export const mercekCami = (a) => [a.x, a.y + MERCEK_BOY, a.z];
const etkilenir = (o, h) => h.canli && !h.tepe && h.takim !== o.takim && !kisit(h).hasarAlmaz; // donmuş, külde, gölgede: ışık işlemez
const yerler = (h) => [govde(h.h), goz(h), [h.h.x, h.h.y + 0.25, h.h.z]];

// --- ortaya çıkarma: ışığın değdiği görünmez bir an görünür, takım yerini görür
export function belliEt(w, o, h, sure, belir = 0.8) {
  if (w.kilitli) return; if (etkiBul(h, 'gorunmez')) h.belirT = Math.max(h.belirT, belir);
  w.etkiVer(h, 'isaretli', sure, { anahtar: o.takim }, { sahip: o.no });
}
export function taramaAdim(w) { // pasif: öne düşen kısa hüzme yalnız GİZLENENİ gösterir; açıktaki düşmanı işaretlemez
  if (w.kilitli || w.n % 6) return;
  for (const o of w.oyuncular.values()) {
    const p = o.set.pasif; if (p?.id !== 'tarama' || !o.canli || o.tepe || kisit(o).yetenekKilidi) continue;
    const g = goz(o), v = bakis(o), son = (o.taramaSon ||= {}), icinde = (q) => { const f = fark(q, g), u = uz(f); return u <= p.menzil && derece(birim(f), v) <= p.koni + Math.atan2(HR.yaricap, u) / DERECE && w.carp.goruyor(g, q); };
    for (const h of w.oyuncular.values()) {
      if (!etkilenir(o, h) || w.n - (son[h.no] ?? -Infinity) < p.ara * 60) continue; const l = yerler(h).filter(icinde); if (!l.length || !(gorunmezMi(h) || l.every((q) => gorusKesik(w.alanlar, g, q)))) continue;
      son[h.no] = w.n; belliEt(w, o, h, p.sure, p.belir); w.olay('taramaBuldu', { oyuncu: o.no, takim: o.takim, hedefKisi: h.no, x: h.h.x, y: h.h.y, z: h.h.z });
    }
    for (const k of w.kopyalar) { const q = [k.x, k.y + 0.9, k.z]; if (!k.bitti && k.takim !== o.takim && icinde(q) && gorusKesik(w.alanlar, g, q)) k.isaret[o.takim] = p.sure; } // yankı da gerçek gibi işaretlenir: pasif ele vermez
  }
}

// --- ışığın yolu. s: {menzil, sekme: kaç kez, sekmeMenzil, delme: ışının içinden geçebildiği toplam kalınlık (m), mercek: kendi merceği | null, r: merceğin ışığı yakaladığı yarıçap, ayrilma: derece}
// Dönen: kollar [[{a, b, v, delik: duvar ardı mı, duvar, giris, cikis}]]. Mercekten geçen ilk kol merceğin camında biter, üç yeni kol oradan başlar.
const kati = (c, [x, y, z]) => c.yakin(x, z, 0.02).some((p) => p.mermi !== false && y > p.y0 && y < c.ust(p, x, z, 0.02));
export function kalinlik(c, p, v, azami) { for (let t = 0.05; t <= azami + 1e-6; t += 0.05) if (!kati(c, ileri(p, v, t))) return t; return Infinity; } // bitişik parçalar tek duvar sayılır
export function isikYolu(w, takim, a, v, s) {
  const dunya = takimGozu(w, takim), kollar = [], cam = s.mercek && mercekCami(s.mercek);
  const git = (a, v, menzil, sekme, delme, mercek, delik) => {
    const kol = []; kollar.push(kol);
    for (let i = 0; i < 8 && menzil > 0.05; i++) {
      const c = dunya.isin(...a, ...v, menzil), u = c ? c.t : menzil;
      if (mercek) { const t = nokta(fark(cam, a), v); if (t > 0.3 && t < u && uzaklik(ileri(a, v, t), cam) <= s.r && dunya.goruyor(a, cam)) { kol.push({ a, b: cam, v, delik, duvar: null, cam: true }); for (const k of [0, 1, -1]) git(cam, yatayDon(v, k * s.ayrilma * DERECE), menzil - t, sekme, delme, false, delik); return; } }
      const b = ileri(a, v, u), q = { a, b, v, delik, duvar: c }; kol.push(q); if (!c) return; const canli = c.parca.alan !== undefined; // canli: kristal, dikili ya da eldeki kapı
      if (sekme > 0 && c.parca.m !== 'kapi') { const n = [c.nx, c.ny, c.nz], d = nokta(v, n); v = birim(v.map((x, j) => x - 2 * d * n[j])); a = ileri(b, n, 0.02); sekme--; menzil = s.sekmeMenzil; q.sekti = true; continue; }
      if (delme > 0 && !canli) { const k = kalinlik(w.carp, b, v, Math.min(delme, menzil - u)); if (k < Infinity) { a = ileri(b, v, k + 0.01); delme -= k; menzil -= u + k; delik = true; q.cikis = a; continue; } }
      return;
    }
  };
  git(a, v, s.menzil, s.sekme || 0, s.delme || 0, !!cam, false); return kollar;
}
export const kirikYolu = (w, o, t) => isikYolu(w, o.takim, goz(o), bakis(o), { ...t, sekme: 1, mercek: mercegi(w, o) });
export const taramaYolu = (w, o, t) => isikYolu(w, o.takim, goz(o), bakis(o), { ...t, mercek: mercegi(w, o) });
const yuvarla = (p) => p.map((q) => Math.round(q * 100) / 100);
export const kolNoktalari = (kollar) => kollar.map((l) => [l[0].a, ...l.map((q) => q.b)].map(yuvarla));

// --- C: Kırık Işık. İçinden geçtiği herkese bir kez vurur; birden çok kol aynı kişiye 'tavan'dan çok vuramaz
export function kirikAt(w, o, s, t) {
  const kollar = kirikYolu(w, o, t), dunya = takimGozu(w, o.takim), vurulan = new Map();
  for (const kol of kollar) {
    const buKol = new Set();
    for (const q of kol) {
      const boyu = uzaklik(q.a, q.b);
      for (const h of w.oyuncular.values()) {
        if (!etkilenir(o, h) || buKol.has(h.no)) continue; let en = null;
        for (const k of vurusKutulari({ no: h.no, x: h.h.x, y: h.h.y, z: h.h.z, yaw: h.yaw, comel: h.h.comel, can: h.can })) { const u = isinKapsul(q.a, q.v, k.a, k.b, k.r + t.kalin); if (u !== null && u <= boyu && (!en || u < en.u)) en = { u, bolge: k.bolge }; }
        if (!en || !yerler(h).some((p) => dunya.goruyor(ileri(q.a, q.v, Math.max(0, en.u - 0.05)), p))) continue;
        buKol.add(h.no); const e = vurulan.get(h.no) || { hasar: 0, bolge: en.bolge, yer: q.a, h }; e.hasar += t.hasar[en.bolge] ?? t.hasar.govde; if (en.bolge === 'kafa') e.bolge = 'kafa'; vurulan.set(h.no, e);
      }
      for (const n of w.vurulabilirler()) { if (n.takim === o.takim) continue; const u = sinirla(nokta(fark([n.x, n.y, n.z], q.a), q.v), 0, boyu); if (uzaklik(ileri(q.a, q.v, u), [n.x, n.y, n.z]) <= n.r + t.kalin) w.nesneHasar(n.no, t.hasar.govde, o.no); }
      w.kordonKes(q.a, q.v, boyu, o.takim, t.kalin); if (q.duvar?.parca.alan) w.parcaHasar(q.duvar.parca, t.hasar.govde);
    }
  }
  w.olay('isikKirildi', { oyuncu: o.no, kollar: kolNoktalari(kollar) });
  for (const { h, hasar, bolge, yer } of vurulan.values()) {
    belliEt(w, o, h, t.isaretSure); if (!perdeKes(w, o.takim, yer, govde(h.h))) w.etkiVer(h, 'kor', t.kor, { siddet: 1 }, { sahip: o.no, ornek: s.ornek }); // Ebru'nun perdesi kör etmez, hasarı da kısar
    w.hasarUygula(h.no, Math.min(t.tavan, hasar), { kaynak: o.no, ornek: s.ornek, tur: t.id, bolge, yer, tekSefer: true });
  }
}

// --- Q: İtiş Hüzmesi. Koni sahibinin bakışını izler; mercek içinde kalırsa ondan da üç kol açılır. Her düşman bir kez savrulur
export function huzmeVerisi(w, o, t) {
  const g = goz(o), v = bakis(o), m = mercegi(w, o), a = t.alan, kollar = []; if (!m) return { kollar };
  const c = mercekCami(m), f = fark(c, g), u = uz(f); if (u > a.r || derece(birim(f), v) > a.aci || !takimGozu(w, o.takim).goruyor(g, c)) return { kollar };
  for (const k of [0, 1, -1]) kollar.push([...c, ...yatayDon(v, k * a.kol.ayrilma * DERECE)].map((q) => Math.round(q * 1000) / 1000)); return { kollar };
}
export function huzmeAdim(w, a) {
  const o = w.oyuncu(a.sahip); if (!o?.canli || o.tepe || kisit(o).yetenekKilidi) { a.sure = 0; return; }
  const dunya = takimGozu(w, o.takim), g = goz(o), yay = Math.min(1, a.yas / a.yayil + 0.15), l = [{ p: g, v: bakis(o), r: a.r, aci: a.aci }, ...a.kollar.map((k) => ({ p: k.slice(0, 3), v: k.slice(3), r: a.kol.r, aci: a.kol.aci }))]; a.x = g[0]; a.y = g[1]; a.z = g[2]; a.vurulan ??= [];
  if (w.kilitli) return;
  for (const h of w.oyuncular.values()) {
    if (!etkilenir(o, h) || a.vurulan.includes(h.no)) continue;
    for (const { p, v, r, aci } of l) {
      if (!konide(p, v, h.h, r * yay, aci).some((q) => dunya.goruyor(p, q))) continue;
      a.vurulan.push(h.no); const u = Math.hypot(v[0], v[2]), d = fark(govde(h.h), p), n = Math.hypot(d[0], d[2]) || 1, f = u > 0.3 ? [v[0] / u, v[2] / u] : [d[0] / n, d[2] / n], k = 1 - 0.35 * sinirla(uzaklik(p, govde(h.h)) / r, 0, 1);
      if (!sabitMi(h)) itme(h, f[0] * a.itme * k, a.kaldir * k, f[1] * a.itme * k); belliEt(w, o, h, a.isaretSure);
      const e = !perdeKes(w, o.takim, p, govde(h.h)) && korlukHesapla(goz(h), bakis(h), p, true, { azami: a.kor, tam: r, uzak: r * 2, uzakCarpan: 1 }); if (e) w.etkiVer(h, 'kor', e.sure, { siddet: e.siddet }, a); // arkasını dönen kör olmaz ama savrulur
      w.hasarUygula(h.no, a.hasar, { kaynak: o.no, ornek: a.kok, tur: 'itisHuzmesi', bolge: 'govde', yer: p }); w.olay('huzmeDegdi', { oyuncu: o.no, hedefKisi: h.no, x: h.h.x, y: h.h.y, z: h.h.z }); break;
    }
  }
}

// --- E: Mercek
export function mercekBitir(w, a, neden) { // kırıldı | toplandi | olum: yuva da serbest kalır
  const s = Object.values(w.oyuncu(a.sahip)?.yuva || {}).find((q) => q.ornek === a.kok); alanBitir(w, a, neden); if (s) yuvaBirak(w, a.sahip, s.yuva, a.kok);
}
export const mercekSigar = (w, [x, y, z]) => !w.carp.dolu(x, z, 0.25, y + 0.15, y + MERCEK_BOY + 0.2);
export function mercekAdim(w, a) {
  const o = w.oyuncu(a.sahip); if (!o?.canli) return mercekBitir(w, a, 'olum'); if (w.kilitli || w.n % 6) return;
  const c = mercekCami(a), v = [-Math.sin(a.yaw), 0, -Math.cos(a.yaw)], son = (a.son ||= {}), gorur = (p) => { const f = fark(p, c), u = Math.hypot(f[0], f[2]); return u <= a.gor && Math.abs(f[1]) <= 3 && (u < 0.8 || derece([f[0] / u, 0, f[2] / u], v) <= a.koni) && w.carp.goruyor(c, p); };
  for (const h of w.oyuncular.values()) {
    if (!etkilenir(o, h) || !yerler(h).some(gorur)) continue; belliEt(w, o, h, a.isaretSure);
    if (w.n - (son[h.no] ?? -Infinity) > 180) w.olay('mercekGordu', { oyuncu: o.no, takim: o.takim, alan: a.no, hedefKisi: h.no, x: a.x, y: a.y + MERCEK_BOY, z: a.z }); son[h.no] = w.n;
  }
  for (const k of w.kopyalar) if (!k.bitti && k.takim !== a.takim && gorur([k.x, k.y + 0.9, k.z])) k.isaret[a.takim] = a.isaretSure;
}
export function mercekTopla(w, o, s, t) { // yakındaysa hakkı geri gelir, hasarı üstünde kalır; uzaktaysa yalnız elde başka hak varken sökülür
  const a = mercegi(w, o); if (!a) return RET.hazir; const yakin = uzaklik(goz(o), mercekCami(a)) <= t.topla; if (!yakin && !(s.hak > 0)) return RET.uzak;
  if (yakin) { if (!(s.hak > 0)) o.mercekCan = a.can; s.hak = Math.min(t.hak, s.hak + 1); } mercekBitir(w, a, 'toplandi'); return null;
}

// --- X: Fener Taraması. Sol tık basılı: mercekler kısa bir an parlar, sonra ışın akar; bırakınca durur, kalan ışık saklanır. Durum o.tarama'da: {evre: 0 | 1 yanıyor | 2 akıyor, t, kalan, tik}
const basili = (o) => { const k = kisit(o); return o.canli && o.elde === 'X' && o.yuva.X.durum === DURUM.NISAN && !!(o.g?.d & D.ates) && !k.atesKilidi && !k.yetenekKilidi; };
export function taramaBaslat(o, t) { o.tarama = { evre: 0, t: 0, kalan: t.akim, tik: 0 }; }
export function taramaKes(w, o, neden) {
  const b = o.tarama; if (!b?.evre) return; const akti = b.evre === 2; b.evre = 0; b.t = 0;
  for (const tur of ['fenerDolum', 'fenerAkim']) if (etkiBul(o, tur)) w.etkiKaldir(o, tur); w.olay('fenerSondu', { oyuncu: o.no, neden, akti });
}
export function isinAdim(w, o, s, t) {
  const b = o.tarama; if (!b) return; if (!basili(o)) { taramaKes(w, o, 'birakti'); return; }
  if (!b.evre) { b.evre = 1; b.t = 0; w.etkiVer(o, 'fenerDolum', t.dolum + 0.05, {}, { sahip: o.no }); w.olay('fenerDoluyor', { oyuncu: o.no, sure: t.dolum }); }
  if (b.evre === 1) { if ((b.t += ADIM) < t.dolum - 1e-9) return; b.evre = 2; b.tik = 0; w.etkiKaldir(o, 'fenerDolum'); w.etkiVer(o, 'fenerAkim', b.kalan + 0.1, {}, { sahip: o.no }); w.olay('fenerAkti', { oyuncu: o.no, sure: b.kalan }); }
  b.kalan -= ADIM; const on = Math.max(0, Math.ceil(b.kalan / t.akim * 10 - 1e-6)); if (on !== s.kalan) s.kalan = on;
  if ((b.tik -= ADIM) <= 1e-9) { b.tik += t.tik; isinVur(w, o, t); }
  if (b.kalan <= 1e-6) { taramaKes(w, o, 'bitti'); s.pencere = 1e-6; o.hy.silahT = Math.max(o.hy.silahT, t.toparlanma); o.tetikBekle = true; }
}
function isinVur(w, o, t) { // her vuruşta kişi başına tek hasar: üç kol üst üste binmez
  const dunya = takimGozu(w, o.takim), kollar = taramaYolu(w, o, t), kisi = new Map(), nesne = new Set(), parca = new Set();
  for (const kol of kollar) for (const q of kol) {
    const boyu = uzaklik(q.a, q.b), degdi = (p, ek) => { const u = sinirla(nokta(fark(p, q.a), q.v), 0, boyu), e = ileri(q.a, q.v, u); return uzaklik(e, p) <= t.yaricap + ek && dunya.goruyor(e, p); };
    for (const h of w.oyuncular.values()) {
      if (!etkilenir(o, h)) continue; let var_ = false; for (let i = 0; i <= 4 && !var_; i++) var_ = degdi([h.h.x, h.h.y + 0.2 + (boy(h.h) - 0.35) * i / 4, h.h.z], HR.yaricap * 0.8); if (!var_) continue;
      const pay = q.delik ? t.delikPay : 1, e = kisi.get(h.no); if (!e || e.pay < pay) kisi.set(h.no, { h, pay, yer: q.a });
    }
    for (const n of w.vurulabilirler()) if (n.takim !== o.takim && degdi([n.x, n.y, n.z], n.r)) nesne.add(n.no);
    w.kordonKes(q.a, q.v, boyu, o.takim, 0.4); if (q.duvar?.parca.alan) parca.add(q.duvar.parca);
  }
  for (const { h, pay, yer } of kisi.values()) {
    belliEt(w, o, h, t.isaretSure); if (!perdeKes(w, o.takim, yer, govde(h.h))) w.etkiVer(h, 'kor', t.kamasma, { siddet: t.siddet }, { sahip: o.no });
    w.hasarUygula(h.no, Math.round(t.hasar * pay), { kaynak: o.no, ornek: w.yeniNo(), tur: 'fenerTaramasi', bolge: 'govde', yer });
  }
  for (const no of nesne) w.nesneHasar(no, t.hasar, o.no); for (const p of parca) w.parcaHasar(p, t.hasar);
}
