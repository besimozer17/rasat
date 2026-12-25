// Hareket yetenekleri: atılma, dikey sıçrama, süzülme, patlama itmesi, çapa, çekilme, askıda kalma.
// hareketliAdim(), hareketAdim'in yerine çağrılır; host ve istemci tahmini aynı fonksiyonu kullanır.
import { ADIM, HAREKET as H } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { hareketAdim, boy, cekimi, dusmeHasari } from '../hareket.js';
import { ETKI, kisit, etkiBul } from './durum-etkisi.js';
import { kaymaAdim, kosuAdim } from './cakin.js';
import { kordonAdim } from './sarkac.js';
import { kazanAdim, yumusakInis } from './tunc.js';
import { hamleAdim, kapiAdim } from './siper.js';
import { aciFark, birim, sinirla, uz } from './vektor.js';

const PARCA_YOL = 0.1;   // yetenek hareketinde alt adım uzunluğu
const TEK_ADIM_HIZ = 15; // bunun üstündeki yatay hız ayrıca alt adımlara bölünür (yarıçap 0,35 m, adım 1/60)
const AGIR_KAYMA = 0.6;  // ağır kristalde kayma ayrıca kısalır
export const CIKIS_HIZ = 5.4;   // atılma sonunda kalan yatay hız (koşu hızı)

const SUZ_FREN = 80; // süzülme freni m/sn² (yerçekimi 20,4 düşülünce net ~60)
const HAVA_FREN = 45, AGIR_KOSU = 1.2; // AGIR_KOSU: ağır kristalde Çakın'ın koşusu silah hızının en çok bu katı (yoksa yavaşlamış koşu bile yürüyenden hızlıydı) · m/sn² (bizim: kaynak yalnız 'havadaki hız düşer' der)
export const hareketYetenekKur = () => ({ atilma: null, capa: null, cekim: null, affi: 0, kalkis: null, suzuluyor: false, silahT: 0, kos: null, ip: null, kz: null, kp: null });
export const govde = (d) => [d.x, d.y + boy(d) / 2, d.z]; // gövde merkezi

// Yerçekimsiz, sürekli çarpışmalı taşıma. Dönen: yüzeylerde kaybedilen hızlar ve kalan hız.
export function tasi(d, vx, vy, vz, dt, w) {
  const n = Math.max(1, Math.ceil(Math.hypot(vx, vy, vz) * dt / PARCA_YOL)), s = dt / n, c = { duvar: 0, zemin: 0, tavan: 0 }, r = H.yaricap * 0.92;
  for (let i = 0; i < n; i++) {
    const x0 = d.x, z0 = d.z, adim = d.yerde ? H.basamak : 0, k = { x: d.x + vx * s, z: d.z + vz * s, vx, vz };
    w.it(k, H.yaricap, d.y + adim + 0.001, d.y + boy(d));
    c.duvar = Math.max(c.duvar, Math.hypot(vx - k.vx, vz - k.vz));
    d.x = k.x; d.z = k.z; vx = k.vx; vz = k.vz;
    if (vy > 0) {
      d.yerde = false;
      const t = w.tavan(d.x, d.z, r, d.y + boy(d));
      if (d.y + vy * s + boy(d) > t) { d.y = Math.max(d.y, t - boy(d)); c.tavan = Math.max(c.tavan, vy); vy = 0; } else d.y += vy * s;
      const e = w.zemin(d.x, d.z, r, d.y + 0.001); if (e && e.y > d.y) d.y = e.y; // alçaktan rampaya giriş: yüzeyin altında kalmaz
      continue;
    }
    const z = w.zemin(d.x, d.z, r, d.y + adim + 0.001);
    if (d.yerde) {
      if (z && z.y >= d.y - H.basamak - 0.05) {
        if (z.y > d.y + 1e-4 && w.tavan(d.x, d.z, r, z.y + boy(d) - 0.29) < z.y + boy(d)) { // basamağın üstünde yer yok
          c.duvar = Math.max(c.duvar, Math.hypot(vx, vz)); d.x = x0; d.z = z0; vx = vz = 0;
        } else { d.y = z.y; d.zemin = z.parca.m || 'tas'; }
      } else d.yerde = false;
    } else if (vy < 0 || (z && z.y > d.y + 1e-6)) {
      const y = d.y + vy * s;
      if (z && y <= z.y) { d.y = z.y; d.yerde = true; d.zemin = z.parca.m || 'tas'; c.zemin = Math.max(c.zemin, -vy); vy = 0; } else d.y = y;
    }
  }
  c.vx = vx; c.vy = vy; c.vz = vz;
  return c;
}

// Dışarıdan hız ekleme: mevcut hız SIFIRLANMAZ
export function itme(o, ix, iy, iz) {
  const d = o.h;
  d.vx += ix; d.vz += iz;
  if (d.yerde) { if (iy > 0.5) { d.yerde = false; d.vy = iy; d.tepeY = d.y; } } else d.vy += iy;
}

const YER_DIKEY = 10;
// Yön = oyuncu − patlama; `tam` uzaklığına dek tam kuvvet, sonra r'ye doğru doğrusal azalır
export function patlamaItmesi(o, p, r, guc, azamiDikey = Infinity, tam = 0, tusPay = 0, dikeyPay = 0) {
  const g = govde(o.h), v = [g[0] - p[0], g[1] - p[1], g[2] - p[2]], u = uz(v), f = sinirla(1 - (u - tam) / (r - tam), 0, 1);
  let b = u > 1e-6 ? birim(v) : [0, 1, 0]; const tus = o.g?.d & (D.ileri | D.geri | D.sag | D.sol);
  if (tusPay) o.hy.kalkis ??= o.h.y; // kendi patlaması / çapasıyla kazandığı yükseklik düşme hasarına sayılmaz, yalnız kalktığı yerden aşağısı sayılır
  if (tusPay && tus && (!o.h.yerde || b[1] > 0.5)) { // havadayken kendi çantan: açı ne kadar yatay / dikey gideceğini, basılı yön tuşu hangi yöne gideceğini belirler
    const y = tusYonu(o.g.d, o.yaw), h = Math.hypot(b[0], b[2]) || 1e-6, q = [b[0] / h * (1 - tusPay) + y[0] * tusPay, b[2] / h * (1 - tusPay) + y[1] * tusPay], n = Math.hypot(...q) || 1, H2 = Math.min(u < 1.6 ? 0.85 : 1, Math.max(h, 0.45)); // yeni bırakılan çanta daha göz hizasındayken de aşağı itmez
    if (!o.h.yerde) { const d = o.h, V = Math.hypot(d.vx, d.vz), c = V > 1e-6 ? sinirla((d.vx * y[0] + d.vz * y[1]) / V, -1, 1) : 1, k = V * (1 - DONUS_KAYIP * Math.acos(c) / Math.PI) * f; d.vx = d.vx * (1 - f) + y[0] * k; d.vz = d.vz * (1 - f) + y[1] * k; } // eldeki hız da istenen yöne döner: havada arkanı dönüp bırakınca eski hız geri çekmez
    b = [q[0] / n * H2, (u < 1.6 ? 1 : Math.sign(b[1] || 1)) * Math.sqrt(1 - Math.min(1, H2 * H2)), q[1] / n * H2];
  }
  if (b[1] < dikeyPay && p[1] < o.h.y + boy(o.h)) { const h = Math.hypot(b[0], b[2]) || 1, k = Math.sqrt(1 - dikeyPay ** 2) / h; b = [b[0] * k, dikeyPay, b[2] * k]; } // yandaki ya da uzaktaki çanta da havaya kaldırır
  const iy = tusPay && o.h.yerde && b[1] > 0.5 ? Math.max(b[1] * guc, YER_DIKEY) * f : b[1] * guc * f; // yerdeyken de (zıplamadan) doğru düzgün havalanır
  itme(o, b[0] * guc * f, Math.min(iy, Math.max(0, azamiDikey - o.h.vy)), b[2] * guc * f);
  return f;
}

// Tuşlara göre yatay dünya yönü; tuş yoksa bakış yönü
export function tusYonu(d, yaw) {
  const i = (d & D.ileri ? 1 : 0) - (d & D.geri ? 1 : 0), y = (d & D.sag ? 1 : 0) - (d & D.sol ? 1 : 0), s = Math.sin(yaw), c = Math.cos(yaw);
  if (!i && !y) return [-s, -c];
  const u = Math.hypot(i, y);
  return [(-s * i + c * y) / u, (-c * i - s * y) / u];
}

export function atilmaBasla(o, dugme, t) {
  const a = o.hy.atilma = { yon: tusYonu(dugme, o.yaw), kalan: t.sure, hiz: t.mesafe / t.sure }; o.hy.capa = null;
  if (t.tirman) { a.ust = (o.hy.kalkis ?? o.h.y) + t.tirman; /* havada yeniden süzülmek tavanı yükseltmez */ a.tirHiz = t.tirmanHiz; if (o.pitch > 0.17 && !(dugme & (D.geri | D.sag | D.sol))) { a.dik = Math.sin(o.pitch) * a.hiz; a.hiz *= Math.cos(o.pitch); } } // Ebru: yukarı bakınca yukarı süzülür, duvara gelince tırmanır
}

// cikis: tepeye varış süresi (sn). Sert fırlar, tepeye yakın hızla yavaşlar; düşüş olağan yerçekimiyledir.
const CIKIS = 0.6, UCUS_CEKIM = 0.6;
const DUMEN = 6, DUMEN_ACI = 2.2, DONUS_KAYIP = 0.2; // rad/sn · rad: kendi patlamasıyla / çapasıyla uçarken hız, basılı tuş + bakış yönüne HIZ KAYBETMEDEN döner; S ile bundan geniş açı frendir (durma) · DONUS_KAYIP: havada patlatınca tam arkaya dönen hızın yitirdiği pay
function ucusDumeni(d, g, yaw, taban) {
  if (!(g.d & (D.ileri | D.geri | D.sag | D.sol))) return; const v = Math.hypot(d.vx, d.vz); if (v <= taban) return;
  const y = tusYonu(g.d, yaw), a = Math.atan2(d.vz * y[0] - d.vx * y[1], d.vx * y[0] + d.vz * y[1]); if (g.d & D.geri && Math.abs(a) > DUMEN_ACI) return;
  const k = -sinirla(a, -DUMEN * ADIM, DUMEN * ADIM), s = Math.sin(k), c = Math.cos(k), x = d.vx; d.vx = x * c - d.vz * s; d.vz = x * s + d.vz * c;
}
export function dikeySicra(o, yukseklik, cikis = CIKIS) {
  const d = o.h;
  d.vy = 2 * yukseklik / cikis; d.yerde = false; d.tepeY = Math.min(d.tepeY, d.y); o.hy.affi = yukseklik; // yatay hız korunur
}

export function capaBasla(o, hedef, t) {
  const havada = !o.h.yerde; o.hy.kalkis ??= o.h.y;
  o.hy.capa = { hedef, havada, bekle: havada ? t.askiSure : t.yerGecikme, ucus: t.ucusSure, hiz: 0, t };
  o.hy.atilma = null;
}

function capaAdim(o, g, w, hiz, olaylar) {
  const d = o.h, c = o.hy.capa, t = c.t;
  const hedefe = () => { const m = govde(d); return [c.hedef[0] - m[0], c.hedef[1] - m[1], c.hedef[2] - m[2]]; };
  if (c.bekle > 0) {
    if (c.havada) { const k = tasi(d, d.vx * 0.85, 0, d.vz * 0.85, ADIM, w); d.vx = k.vx; d.vz = k.vz; d.vy = 0; d.tepeY = d.y; } // havada asılı
    else hareketAdim(d, g, w, hiz, olaylar);
    c.bekle -= ADIM;
    if (c.bekle <= 1e-9) { c.bekle = 0; const b = birim(hedefe()); c.hiz = Math.max(0, d.vx * b[0] + d.vy * b[1] + d.vz * b[2]); } // o yöndeki hız başlangıç hızıdır
    return;
  }
  const f = hedefe(), u = uz(f), b = birim(f), yan = ((g.d & D.sag ? 1 : 0) - (g.d & D.sol ? 1 : 0)) * t.yanPay;
  const v = birim([b[0] + Math.cos(o.yaw) * yan, b[1], b[2] - Math.sin(o.yaw) * yan]);
  c.hiz = Math.min(t.azamiHiz, c.hiz + t.ivme * ADIM); c.ucus -= ADIM;
  const k = tasi(d, v[0] * c.hiz, v[1] * c.hiz, v[2] * c.hiz, ADIM, w), carpti = Math.max(k.duvar, k.tavan, k.zemin) > c.hiz * 0.6;
  d.vx = k.vx; d.vy = d.yerde ? 0 : k.vy; d.vz = k.vz; d.tepeY = d.y;
  if (u < 0.7 || c.ucus <= 1e-9 || carpti) {
    d.vx *= t.cikisCarpan; d.vy *= t.cikisCarpan; d.vz *= t.cikisCarpan; o.hy.capa = null;
    olaylar.push({ tip: 'hareketBitti', tur: 'capa', carpti });
  }
}

function atilmaAdim(o, w, olaylar, carpan) { // carpan: sersem ya da ağır kristaldeyken yarı hız
  if (o.hy.atilma.ust > o.h.y + 1e-3 && tirmanAdim(o, w, carpan)) return;
  const d = o.h, a = o.hy.atilma, hiz = a.hiz * carpan, c = tasi(d, a.yon[0] * hiz, 0, a.yon[1] * hiz, Math.min(ADIM, a.kalan), w), carpti = c.duvar > hiz * 0.5;
  a.kalan -= ADIM; d.vx = d.vy = d.vz = 0; d.tepeY = d.y;
  if (carpti || a.kalan <= 1e-6) {
    if (!carpti) { d.vx = a.yon[0] * CIKIS_HIZ; d.vz = a.yon[1] * CIKIS_HIZ; }
    o.hy.atilma = null; olaylar.push({ tip: 'hareketBitti', tur: 'atilma', carpti });
  }
}

// Tırmanan süzülüş: önünde duvar varsa süre durur, gövde duvar boyunca yükselir; kenarı aşınca kalan süre ileri akar. Dönen: bu adım tırmanışla geçti mi
function tirmanAdim(o, w, carpan) {
  const d = o.h, a = o.hy.atilma, yuksel = (hiz) => { const y = d.y, k = tasi(d, 0, Math.min(hiz * carpan, (a.ust - y) / ADIM), 0, ADIM, w); o.hy.kalkis ??= y; d.tepeY = d.y; if (k.tavan > 0) a.ust = -1e3; return d.y - y > 1e-4; };
  if (a.dik > 0 && !yuksel(a.dik)) a.dik = 0; if (!(a.ust > d.y + 1e-3)) return false;
  const hiz = a.hiz * carpan, s = { ...d }, c = tasi(s, a.yon[0] * hiz, 0, a.yon[1] * hiz, Math.min(ADIM, a.kalan), w); if (c.duvar <= hiz * 0.5) return false;
  d.vx = d.vy = d.vz = 0; return yuksel(a.tirHiz);
}

function cekimAdim(o, w, olaylar) {
  const d = o.h, c = o.hy.cekim, m = govde(d), f = [c.x - m[0], c.y - m[1], c.z - m[2]], u = uz(f), b = birim(f);
  c.kalan -= ADIM;
  const k = tasi(d, b[0] * c.hiz, b[1] * c.hiz, b[2] * c.hiz, ADIM, w), carpti = Math.max(k.duvar, k.tavan, k.zemin) > c.carpmaHiz;
  d.vx = k.vx; d.vy = d.yerde ? 0 : k.vy; d.vz = k.vz; d.tepeY = d.y;
  if (carpti || c.kalan <= 1e-9 || u < 0.3) cekimBitir(o, carpti, olaylar);
}
export function cekimBitir(o, carpti, olaylar) {
  const d = o.h, c = o.hy.cekim;
  d.vx *= 0.2; d.vy *= 0.2; d.vz *= 0.2; o.hy.cekim = null;
  olaylar.push({ tip: 'cekimBitti', carpti, cekim: c }); // yalnız çekilmek sersemletmez; carpti ise dünya sersemletir
}

function askiAdim(o, w) {
  const d = o.h, e = etkiBul(o, 'askida') || etkiBul(o, 'boyaBagi'), k = tasi(d, d.vx * 0.9, sinirla((e.hedefY - d.y) * 5, -1, 4.5), d.vz * 0.9, ADIM, w);
  d.vx = k.vx; d.vz = k.vz; d.vy = 0; d.tepeY = d.y;
}

// Tebdil'in Gülle biçimi: kendi yuvarlanır, yönü bakışa sınırlı döner. e: 'gulle' etkisi {hiz, donus, dik, yon}. Dik duvarda durur, eğik duvarda kayar.
export const gulleYon = (yon, yaw, donus) => { const azami = donus * Math.PI / 180 * ADIM; return yon + sinirla(aciFark(yaw, yon), -azami, azami); };
function gulleAdim(o, e, w, olaylar, carpan) {
  const d = o.h, hiz = e.hiz * carpan, yerdeydi = d.yerde;
  e.yon ??= o.yaw; e.yon = gulleYon(e.yon, o.yaw, e.donus);
  const vy = yerdeydi ? 0 : Math.max(-H.azamiDusme, d.vy - cekimi(d) * ADIM), k = tasi(d, -Math.sin(e.yon) * hiz, vy, -Math.cos(e.yon) * hiz, ADIM, w), carpti = k.duvar > hiz * e.dik;
  d.vx = carpti ? 0 : k.vx; d.vz = carpti ? 0 : k.vz; d.vy = d.yerde ? 0 : k.vy;
  if (yerdeydi) d.tepeY = d.y;
  else if (!d.yerde) d.tepeY = Math.max(d.tepeY, d.y);
  else { olaylar.push({ tip: 'inis', hiz: k.zemin, hasar: dusmeHasari((d.tepeY - d.y) * (d.cekim ?? 1)) }); d.tepeY = d.y; }
  if (carpti) olaylar.push({ tip: 'hareketBitti', tur: 'gulle', carpti });
}

// o: {h, hy, yaw, etkiler, set, canli, ...}. Olaylar: hareketAdim'inkiler + hareketBitti, cekimBitti.
export function hareketliAdim(o, g, w, silahHiz = 5.4, olaylar = [], nisan = false) {
  if (!o.canli) return olaylar;
  const d = o.h, hy = o.hy, k = kisit(o); if (o.hizK) k.hiz *= o.hizK; if (o.cekim) d.cekim = o.cekim; // hile: hareket hızı ve düşük yerçekimi (konuk tahmininde de buradan geçer)
  const kirik = etkiBul(o, 'kirik'); if (kirik) g = { ...g, yaw: g.yaw + kirik.sapma }; // Ebru X: tuşlar kayık yöne götürür, nişan yerinde kalır
  hy.suzuluyor = false;
  if (hy.silahT > 0) hy.silahT = Math.max(0, hy.silahT - ADIM);
  const kos = kosuAdim(o, g, !(k.sabit || k.kilit || k.askida || k.yetenekKilidi || hy.cekim || hy.capa || k.bagli), olaylar); // Çakın: koşu hızı ya da 0
  const ipte = kordonAdim(o, g, w, !(k.sabit || k.kilit || k.askida || k.bagli || hy.cekim || hy.capa || hy.atilma || o.etkiler.some((e) => ETKI[e.tur].yetenekKilidi || e.tur === 'sersem')), olaylar, k.gorunmez); // Sarkaç: kordonda ya da duvarda asılı
  const ucus = kazanAdim(o, g, w, !(k.sabit || k.kilit || k.askida || k.bagli || hy.cekim || hy.capa || hy.atilma || o.etkiler.some((e) => ETKI[e.tur].yetenekKilidi || e.tur === 'sersem')), olaylar, k.gorunmez, k.hiz * (k.agir < 1 ? AGIR_KAYMA : 1)); // Tunç: kazanla yükseliyor
  const kapi = kapiAdim(o, g, !(k.sabit || k.kilit || k.askida || hy.cekim || hy.capa || hy.atilma || o.etkiler.some((e) => ETKI[e.tur].yetenekKilidi || e.tur === 'sersem')), olaylar, k.gorunmez); if (kapi < 1) { k.hiz *= kapi; g = { ...g, d: g.d & ~D.zipla }; } // Siper: kapı kalkıkken ağır yürür, zıplamaz
  if (k.sabit) { hy.atilma = hy.capa = hy.cekim = null; d.vx = d.vy = d.vz = 0; d.tepeY = d.y; return olaylar; } // donmuş (havada da asılı) ya da tepede
  if (k.kilit) { hy.atilma = hy.capa = hy.cekim = null; d.vx = d.vz = 0; return hareketAdim(d, { ...g, d: 0 }, w, silahHiz, olaylar); }
  if (k.askida) { hy.atilma = hy.capa = hy.cekim = null; askiAdim(o, w); return olaylar; }
  if (k.bagli) { hy.atilma = hy.capa = hy.cekim = null; d.vx = d.vz = 0; d.vy = Math.min(d.vy, 0); return hareketAdim(d, { ...g, d: g.d & ~(D.ileri | D.geri | D.sol | D.sag | D.zipla) }, w, silahHiz, olaylar, nisan); } // ayağı yere bağlı: havadaysa düşer
  if (ipte || ucus) return olaylar;
  if (hy.cekim) { hy.atilma = hy.capa = null; cekimAdim(o, w, olaylar); return olaylar; }
  if (hy.atilma?.kay) { hy.capa = null; kaymaAdim(o, g, w, silahHiz * k.hiz, olaylar, k.atilma * (k.agir < 1 ? AGIR_KAYMA : 1)); return olaylar; }
  if (hy.atilma?.kapi) { hamleAdim(o, w, olaylar, k.atilma); return olaylar; }
  if (hy.atilma) { atilmaAdim(o, w, olaylar, k.atilma); return olaylar; }
  const gl = etkiBul(o, 'gulle'); if (gl) { hy.capa = null; gulleAdim(o, gl, w, olaylar, k.atilma); return olaylar; }
  const sessiz = kos && g.d & D.yuru, hiz = (sessiz ? silahHiz : k.agir < 1 ? Math.min(kos || silahHiz, silahHiz * AGIR_KOSU) : kos || silahHiz) * k.hiz; if (kos) g = { ...g, d: g.d & ~(sessiz ? D.comel : D.yuru | D.comel) }; /* Shift: koşu kapanmaz, sessiz yürüme hızına iner */ // koşarken çömelme tuşu yalnız kaydırır, koşuyu yavaşlatmaz
  if (hy.capa) { capaAdim(o, g, w, hiz, olaylar); return olaylar; }

  // süzülme: yalnız düşerken ve zıplama tuşu basılıyken; yükselirken etkisiz. Yatay hava denetimi hareketAdim'de sürer.
  const suz = o.set.pasif?.azamiDusus, pay = cekimi(d) * ADIM / 2;
  if (suz && !d.yerde && d.vy < 0 && g.d & D.zipla) { hy.suzuluyor = true; d.vy = Math.max(d.vy, Math.min(-suz + pay, d.vy + SUZ_FREN * ADIM)); d.tepeY = d.y; } // hızlı düşerken ani durmaz, frenler

  // yüksek yatay hız: fazlası önce alt adımlarla taşınır, kalan bölüm olağan hareket adımına bırakılır
  let v = Math.hypot(d.vx, d.vz), kat = 1;
  if (v > TEK_ADIM_HIZ) {
    const pf = 1 - TEK_ADIM_HIZ / v, c = tasi(d, d.vx * pf, 0, d.vz * pf, ADIM, w);
    if (d.vy > 0) d.yerde = false; // yükselirken rampaya değmek yere indirmez
    d.vx = c.vx / pf; d.vz = c.vz / pf; v = Math.hypot(d.vx, d.vz);
    if (v > TEK_ADIM_HIZ) { kat = v / TEK_ADIM_HIZ; d.vx /= kat; d.vz /= kat; }
  }
  if (hy.kalkis != null && !d.yerde && !hy.suzuluyor && !hy.ip?.uc /* kordondan bırakan gerçek yerçekimiyle uçar */) d.vy += cekimi(d) * (1 - UCUS_CEKIM) * ADIM; // kendi patlamasıyla / çapasıyla uçarken hafif yerçekimi: havada asılı kalma hissi
  if (hy.affi && !d.yerde && d.vy > 0) d.vy = Math.max(0, d.vy - (2 * hy.affi / CIKIS ** 2 - cekimi(d)) * ADIM);
  if (hy.kalkis != null && !d.yerde && !hy.suzuluyor) ucusDumeni(d, g, g.yaw, hiz * 0.5 / kat);
  const bas = olaylar.length, yerdeydi = d.yerde; yumusakInis(o, true);
  hareketAdim(d, g, w, hiz, olaylar, nisan); yumusakInis(o, false);
  if (kat > 1) { d.vx *= kat; d.vz *= kat; }
  if (k.agir < 1 && !d.yerde) { // ağır kristal: zıplama yüksekliği çarpanla azalır, havadaki fazla hız erir
    if (yerdeydi && d.vy > 0) d.vy *= Math.sqrt(k.agir);
    const u = Math.hypot(d.vx, d.vz), f = u > hiz ? Math.max(hiz, u - HAVA_FREN * ADIM) / u : 1; d.vx *= f; d.vz *= f;
  }
  if (hy.suzuluyor && !d.yerde && d.vy > -suz - pay * 2) d.vy = Math.max(d.vy, -suz);
  for (let i = bas; i < olaylar.length; i++) if (olaylar[i].tip === 'inis') olaylar[i].hasar = dusmeHasari((hy.kalkis == null ? olaylar[i].dusme - hy.affi : Math.min(olaylar[i].dusme, hy.kalkis - d.y)) * (d.cekim ?? 1)); // kendi sıçramasının yüksekliği düşme hasarına sayılmaz
  if (d.yerde) { hy.affi = 0; hy.kalkis = null; }
  return olaylar;
}
