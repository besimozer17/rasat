// Yetenek işleyicileri ve istek yürütme. Kurallar kadro.js'teki sayılardan okunur.
// İşleyici: denetle(w,o,s,t,i) -> ret nedeni | null (kullanmadan önce) · at(w,o,s,t,i) -> ret nedeni | null (çıkış anı)
//           yeniden(w,o,s,t,i) · secim · tut(o,s,t,g) (elde tutarken her adım) · doldu
import { ADIM } from '../ayar.js';
import { DUGME as D } from '../girdi.js';
import { mermiAt, vurusKutulari, isinKapsul } from '../silah.js';
import { DURUM, YUVALAR, bosa, gec, harca, hazirMi, mesgulMu, yaninda, yonlendiriyor, yuvaAdim } from './durum.js';
import { RET } from './olaylar.js';
import { YETENEK_DUGME } from './girdi.js';
import { azamiCan, perdeSuresi } from './kadro.js';
import { mermiKur, hizVer, mermiAdim, yonlendir } from './mermi.js';
import { YolIzgarasi } from '../yol.js';
import { isinParca } from '../carpisma.js';
import { atilmaBasla, capaBasla, dikeySicra, itme, govde } from './hareket-yetenek.js';
import { golgeHedefi, guvenliYer, bakilanZemin, bakis, gecerliYer, goz, goktenNokta, haritaHedefi, isinlanmaHedefi, koniHedef, mezarHedefi, sayiMi } from './hedefleme.js';
import { alanKur, cekimPatlat, flasPatlat, kaldir, kristalKur, kristalParcalari, patlat, perdedeMi } from './alan.js';
import { kopyaKur, robotKur } from './robot.js';
import { etkiBul, kisit, tutuluyor } from './durum-etkisi.js';
import { don, tepeBaslat, tepeYeri, yoldasBul, yoldasKur } from './omurgakiran.js';
import { bicimBaslat, bicimBitir, bicimCikilir } from './tebdil.js';
import { hayaletKur, mezarBaslat, ruhTopla } from './ruh.js';
import { hatAdim, hatBaslat, koridorKur } from './cakin.js';
import { curut, kuldenKalk, oluyken, payAl, paySart } from './tutsu.js';
import { goge, topAdim, topDon } from './yildiray.js';
import { dolamaKur, dugumle, gergiKur, gergiYeri } from './sarkac.js';
import { basincAdim, basincBaslat, korGudum, korSac } from './tunc.js';
import { esikKur, esikYeri, hamleBasla, takimGozu, topla } from './siper.js';
import { damlaAdim, damlaHizi, damlaMermisi, damlaPatla, lekeYeri, perdeMermi } from './ebru.js';
import { huzmeVerisi, isinAdim, kirikAt, mercekSigar, mercekTopla, taramaBaslat } from './fener.js';
import { dugmeNesneleri, kapiBas, kapiBul } from '../kapi.js';
import { birim, derece, fark, ileri, sinirla, uzaklik, yatayDon } from './vektor.js';

// --- ortak yardımcılar
const DERECE = Math.PI / 180;
const bitir = (s, t) => { s.pencere = 0; gec(s, DURUM.TOPARLANMA, t.toparlanma || 0.05); };
// Yetenek elden çıkınca silaha dönüş süresi (özgün yeteneklerde yok)
const silahBekle = (o, t) => { if (!t.ozgun && !t.bekle /* yanında bekleyen cisim silahı elden almaz */ && t.toparlanma) o.hy.silahT = Math.max(o.hy.silahT, t.toparlanma); };
export const vurusHedefi = (o) => ({ no: o.no, x: o.h.x, y: o.h.y, z: o.h.z, yaw: o.yaw, comel: o.h.comel, can: o.can });

// Dünyadaki nesnesi biten yuvayı serbest bırakır (yalnız aynı kullanıma aitse)
export function yuvaBirak(w, no, yuva, ornek) {
  const o = w.oyuncu(no), s = o?.yuva[yuva];
  if (s && s.ornek === ornek && (s.durum === DURUM.YENIDEN || s.durum === DURUM.ETKIN)) {
    const t = o.set[yuva]; if (t.yonlendirirken) silahBekle(o, t); // güdüm bitti: silaha dönüş şimdi başlar
    bitir(s, t); if (t.ardisik) s.t = t.ardisik; else if (!t.ozgun) s.t = Math.max(0.05, o.hy.silahT); // toparlanma atışta başladı: yalnız kalanı beklenir (çift çanta)
  }
}
function kullanimAc(w, o, s, t, adet = 1) { // hakkı harcar ve kullanıma benzersiz kimlik verir
  if (t.ruh && o.ruh < t.ruh) return RET.ruh;
  if (!harca(s, t, adet)) return RET.hazir;
  s.ornek = w.yeniNo();
  if (t.ruh) { o.ruh -= t.ruh; w.olay('ruhHarcandi', { oyuncu: o.no, sayi: o.ruh }); }
  const [x, y, z] = goz(o);
  w.olay('atildi', { oyuncu: o.no, yuva: s.yuva, alt: !!(o.g?.d & D.nisan), yetenek: t.id, ornek: s.ornek, x, y, z, yaw: o.yaw, pitch: o.pitch, tohum: w.tohumla(s.ornek) });
  return null;
}
function mermiEkle(w, m) {
  w.mermiler.push(m);
  w.olay('mermiDogdu', { mermi: m.no, kok: m.kok, tur: m.son, sahip: m.sahip, takim: m.takim, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz, bekleyen: m.bekleyen, ...(m.buyuk === undefined ? {} : { buyuk: Math.round(m.buyuk * 100) / 100 }), ...(m.bekleyen ? { yuva: m.yuva } : {}), tohum: w.tohumla(m.no) });
  return m;
}
function firlat(w, o, s, t, hiz, { yon = bakis(o), ...ek } = {}) {
  const [x, y, z] = goz(o), m = mermiKur(w.yeniNo(), { ...t.mermi, x, y, z, kok: s.ornek, sahip: o.no, takim: o.takim, yuva: s.yuva, son: t.son || t.tur, t, ...ek });
  hizVer(m, yon, hiz);
  return mermiEkle(w, m);
}
const kendiMermim = (w, s) => w.mermiler.find((m) => m.kok === s.ornek && !m.bitti);
// Hakkı harcayıp işi yapan sade 'at'
const harcaVe = (is) => (w, o, s, t, i) => { const n = kullanimAc(w, o, s, t); if (!n) is(w, o, s, t, i); return n; };

// Uzaklığı elle ayarlanan yetenek: sol tık basılı uzaklaştırır, sağ tık basılı yakınlaştırır
function uzakAyar(o, s, t, g) { s.uzak = sinirla(s.uzak + ((g.d & D.ates ? 1 : 0) - (g.d & D.nisan ? 1 : 0)) * t.uzakHiz * ADIM, ...t.uzak); }
// Basılı tutulan nişan ayarı (uzaklık, duvar açısı). Konuk istemci de kendi ekranı için çağırır.
export function nisanAyari(o, s, t) { if (s.durum === DURUM.NISAN && o.canli && o.g) H[t.tur].tut?.(o, s, t, o.g); }

// Haritadan nokta: menzil + geçerli zemin. hedef: [x,z] ya da [x,y,z]
function haritaNoktasi(w, o, t, i) {
  if (!sayiMi(i.hedef)) return RET.konum;
  const x = i.hedef[0], z = i.hedef[i.hedef.length - 1];
  if (Math.hypot(x - o.h.x, z - o.h.z) > t.menzil) return RET.uzak;
  i.nokta = t.gokten ? goktenNokta(w, x, z, t.gokten) : haritaHedefi(w, x, z, false);
  return i.nokta ? null : RET.konum;
}
// Bakılan ya da istemcinin verdiği nokta
function bakisNoktasi(w, o, t, i, duvardanIn) {
  if (i.hedef && (!sayiMi(i.hedef) || i.hedef.length !== 3)) return RET.konum;
  const h = i.hedef ? { nokta: i.hedef } : bakilanZemin(w, o, t.menzil, duvardanIn), g = goz(o);
  if (h.neden) return h.neden;
  const [x, y, z] = h.nokta;
  if (uzaklik(g, h.nokta) > t.menzil + 0.6) return RET.uzak;
  if (i.hedef && !w.carp.goruyor(g, [x, y + 0.3, z])) return RET.konum;
  i.nokta = h.nokta;
  return null;
}
// --- hazırda bekleyen yetenekler (iki basış): Poyraz'ın atılması ve Vektör'ün yanında duran cisimleri
const YAN_YER = { C: [0.66, -0.34, 0.5], Q: [0.5, 0.04, 0.62], E: [0.74, -0.06, 0.52], X: [0.62, 0.26, 0.56] }; // [sola, yukarı, ileri] m: birden çok cisim üst üste binmez
// Bekleyen cismin yeri: sahibin sol omzu yanında, duvara girmez. Konuk da kendi tahmin ettiği yerden aynı işlevle bulur.
export function yaninaYer(w, o, yuva) {
  const g = goz(o), [sol, yuk, on] = YAN_YER[yuva], s = Math.sin(o.yaw), c = Math.cos(o.yaw), v = [-c * sol - s * on, yuk, s * sol - c * on], u = Math.hypot(...v), b = v.map((q) => q / u), d = w.carp.isin(...g, ...b, u + 0.2);
  return ileri(g, b, d ? Math.max(0, Math.min(u, d.t - 0.2)) : u);
}
const yaninaAl = harcaVe((w, o, s, t) => {
  const [x, y, z] = yaninaYer(w, o, s.yuva), m = mermiEkle(w, mermiKur(w.yeniNo(), { ...t.mermi, x, y, z, kok: s.ornek, sahip: o.no, takim: o.takim, yuva: s.yuva, son: t.son, t, bekleyen: true, omur: t.bekle }));
  gec(s, DURUM.YENIDEN); w.etkiVer(o, 'yanindaHazir', t.bekle, { anahtar: s.yuva }, { sahip: o.no, ornek: s.ornek });
  w.olay('yanindaHazir', { oyuncu: o.no, yuva: s.yuva, yetenek: t.id, sure: t.bekle, mermi: m.no, ornek: s.ornek });
});
function yanindaBitir(w, m, neden) {
  const o = w.oyuncu(m.sahip), i = o.etkiler.findIndex((e) => e.tur === 'yanindaHazir' && e.anahtar === m.yuva); m.bekleyen = false;
  if (i >= 0) { o.etkiler.splice(i, 1); w.olay('etkiBitti', { oyuncu: o.no, tur: 'yanindaHazir', anahtar: m.yuva }); }
  w.olay('yanindaBitti', { oyuncu: o.no, yuva: m.yuva, mermi: m.no, neden });
}
// Bekleyen cismi nişangâhın gösterdiği yere fırlatır
function yanindanFirlat(w, o, m, t) {
  const g = goz(o), v = bakis(o), c = w.carp.isin(...g, ...v, 60), h = ileri(g, v, c ? Math.max(0.5, c.t - 0.05) : 60);
  if (!w.carp.goruyor([m.x, m.y, m.z], h) && w.carp.goruyor(g, h)) [m.x, m.y, m.z] = ileri(g, v, 0.3); // omuz köşenin arkasında kaldı: gözün önünden çıkar
  yanindaBitir(w, m, 'atildi'); m.omur = m.yas + t.omur; hizVer(m, birim(fark(h, [m.x, m.y, m.z])), t.hiz);
  w.olay('mermiYon', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz, firladi: true });
}
function atilmaHazirBitir(w, o, neden) { o.kurulus = null; w.etkiKaldir(o, 'atilmaHazir'); w.olay('atilmaHazirBitti', { oyuncu: o.no, neden }); }
function atil(w, o, s, t) {
  s.pencere = 0; gec(s, DURUM.ETKIN); atilmaBasla(o, o.g.d, t);
  w.olay('hareketBasladi', { oyuncu: o.no, tur: 'atilma', yon: o.hy.atilma.yon });
}
// Ölüm, raunt sonu, susturulma: bekleyen hazırlıklar söner, hakları geri gelmez
export function hazirTemizle(w, o) {
  for (const y of YUVALAR) { const s = o.yuva[y], t = o.set[y]; if (s?.durum === DURUM.YENIDEN && t.tur === 'atilma') { atilmaHazirBitir(w, o, 'iptal'); bosa(s, t); } }
  for (const m of w.mermiler) if (m.sahip === o.no && !m.bitti && m.bekleyen) mermiSonu(w, m, 'kirildi');
}

// --- alım evresi (w.kilitli): yetenekler serbest, bariyer aşılmaz
const bariyerAsar = (w, a, b) => { if (!w.kilitli) return false; const u = uzaklik(a, b), v = birim(fark(b, a)); return u > 1e-6 && w.carp.ek.some((p) => p.engel && isinParca(p, ...a, ...v, u)); };
function kendiYani(w, o, p) { // haritadan ışınlanma: hedefe bariyeri geçmeden yürünebiliyor mu (ızgara raunt başına takımda bir kez kurulur)
  if (!w.kilitli || !w.carp.ek.some((q) => q.engel)) return true;
  const { x, y, z } = o.sonYer, k = w.sinir, c = (w.erisim ||= new Map()); let g = c.get(o.takim); if (!g) c.set(o.takim, g = new YolIzgarasi(w.carp, k ? { x0: Math.floor(k.x0), x1: Math.ceil(k.x1), z0: Math.floor(k.z0), z1: Math.ceil(k.z1) } : {}).doldur(x, y, z));
  return Math.abs(g.y[g.no(p[0], p[2])] - p[1]) < 1;
}
function yandanAt(w, o, s, t) { const m = kendiMermim(w, s); if (!m?.bekleyen) return RET.hazir; yanindanFirlat(w, o, m, t); return null; }
const patlatmaTusu = (w, o, s) => { const m = kendiMermim(w, s); if (!m) return RET.hazir; mermiSonu(w, m, 'yeniden'); return null; };

const SIRADA = 'sirada'; // istek kabul edildi, işi hazırlık bitince yapılır
const H = {
  atilma: {
    denetle: (w, o) => (tutuluyor(o) ? RET.hazir : null),
    at: harcaVe((w, o, s, t) => { // ilk basış hazırlar
      gec(s, DURUM.YENIDEN); s.pencere = t.kurulus + t.hazirSure; o.kurulus = { kalan: t.kurulus, istendi: false };
      w.etkiVer(o, 'atilmaHazir', s.pencere, {}, { sahip: o.no, ornek: s.ornek }); w.olay('atilmaHazir', { oyuncu: o.no, kurulus: t.kurulus, sure: t.hazirSure });
    }),
    yeniden(w, o, s, t) {
      if (tutuluyor(o)) return RET.hazir;
      if (o.kurulus) { o.kurulus.istendi = true; return SIRADA; } // kuruluş bitince atılır
      atilmaHazirBitir(w, o, 'atildi'); atil(w, o, s, t); return null;
    },
  },
  dikeySicrama: {
    denetle: (w, o) => (tutuluyor(o) ? RET.hazir : null),
    at: harcaVe((w, o, s, t) => { dikeySicra(o, t.yukseklik, t.cikis); w.olay('hareketBasladi', { oyuncu: o.no, tur: 'dikeySicrama' }); }),
  },
  hareketCapasi: {
    denetle: (w, o) => (tutuluyor(o) ? RET.hazir : null),
    at: yaninaAl,
    yeniden(w, o, s, t) {
      if (tutuluyor(o)) return RET.hazir; const m = kendiMermim(w, s); if (!m?.bekleyen) return RET.hazir;
      const g = goz(o), v = bakis(o), c = w.carp.isin(...g, ...v, t.menzil), p = ileri(g, v, c ? Math.max(0, c.t - 0.6) : t.menzil);
      yanindaBitir(w, m, 'atildi'); m.bitti = true; w.olay('mermiCarpti', { mermi: m.no, tur: m.son, neden: 'yeniden', x: m.x, y: m.y, z: m.z, nx: 0, ny: 1, nz: 0 });
      capaBasla(o, p, t); gec(s, DURUM.ETKIN);
      w.olay('hareketBasladi', { oyuncu: o.no, tur: 'capa', x: p[0], y: p[1], z: p[2], havada: !o.h.yerde });
      return null;
    },
  },
  kisaIsinlanma: {
    denetle(w, o, s, t, i) {
      const h = isinlanmaHedefi(w, o, t, i.hedef); if (h.neden) return h.neden; if (bariyerAsar(w, goz(o), [h.nokta[0], h.nokta[1] + 0.9, h.nokta[2]])) return RET.konum;
      i.nokta = h.nokta; w.etkiVer(o, 'gecis', t.atma, {}, { sahip: o.no }); return null;
    },
    at(w, o, s, t, i) { // hazırlık sürerken yer dolduysa hak harcanmaz
      if (!gecerliYer(w, ...i.nokta)) return RET.konum;
      const n = kullanimAc(w, o, s, t); if (!n) w.isinla(o, i.nokta, 'kisa');
      return n;
    },
  },
  haritaIsinlanma: {
    denetle(w, o, s, t, i) { i.nokta = sayiMi(i.hedef) ? haritaHedefi(w, i.hedef[0], i.hedef[i.hedef.length - 1]) : null; return i.nokta && kendiYani(w, o, i.nokta) ? null : RET.konum; },
    at: harcaVe((w, o, s, t, i) => { w.golgeKur(o, s, t, i.nokta); gec(s, DURUM.ETKIN); }),
    yeniden(w, o) { w.golgeBitir(w.golgeler.find((g) => g.sahip === o.no), 'iptal'); return null; },
  },
  geriDonus: {
    at: harcaVe((w, o, s, t) => {
      const h = o.h, y = h.yerde ? h.y : w.carp.zemin(h.x, h.z, 0.3, h.y + 0.1)?.y ?? h.y;
      o.geri = { x: h.x, y, z: h.z, yaw: o.yaw, pitch: o.pitch, kalkan: o.kalkan, can: t.can, birlesme: t.birlesme, kalan: t.sure, yuva: s.yuva, ornek: s.ornek };
      gec(s, DURUM.ETKIN); w.olay('geriKayit', { oyuncu: o.no, x: h.x, y, z: h.z, sure: t.sure });
    }),
  },
  canta: { at: harcaVe((w, o, s, t) => { const m = firlat(w, o, s, t, t.mermi.hiz, { omur: t.omur, can: t.can }); if (!o.h.yerde) { m.vx += o.h.vx * t.miras; m.vy += o.h.vy * t.miras; m.vz += o.h.vz * t.miras; } /* havada bırakılan çanta seninle gider */ gec(s, DURUM.YENIDEN); }), yeniden: patlatmaTusu },
  roketatar: {
    at(w, o, s, t) { // puan kuşanırken harcandı; geri tepki mevcut hıza eklenir
      const v = bakis(o); firlat(w, o, s, t, t.mermi.hiz); itme(o, -v[0] * t.geriTepme, -v[1] * t.geriTepme, -v[2] * t.geriTepme); return null;
    },
  },
  firlat: { at: harcaVe((w, o, s, t, i) => firlat(w, o, s, t, t.hiz[i.alt ? 1 : 0])) },
  // sol tık sola, sağ tık sağa kıvrılır: önce ters yöne hafif açılır, köşenin arkasına döner
  kavisliFlas: { at: harcaVe((w, o, s, t, i) => { const y = i.alt ? -1 : 1; firlat(w, o, s, t, t.hiz, { yon: yatayDon(bakis(o), -0.35 * y), kavis: { kip: 'sabit', donus: t.donus * y } }); }) },
  yonluCekirdek: { at: yaninaAl, yeniden: yandanAt },
  havayaKaldirma: { at: yaninaAl, yeniden: (w, o, s, t) => (kendiMermim(w, s)?.bekleyen ? yandanAt(w, o, s, t) : patlatmaTusu(w, o, s)) }, // uçarken yeniden basmak patlatır
  takipRobotu: { at: harcaVe(robotKur) },
  yanki: { at: harcaVe(kopyaKur) },
  atesDuvari: {
    at: harcaVe((w, o, s, t) => {
      const { sure, uzunluk, ...ek } = t.alan, { x, y, z } = o.h;
      alanKur(w, o, s, 'atesDuvari', { x, y, z, r: uzunluk, sure, noktalar: [], son: {}, ...ek, cekirdek: { x, y, z, yaw: o.yaw, kalan: uzunluk, birikim: 0, kopuk: false, birakildi: false } });
    }),
  },
  koza: {
    denetle: haritaNoktasiIle,
    at: harcaVe((w,o,s,t,i)=>{
      const [x,y,z]=i.nokta;
      alanKur(w,o,s,'dolama',{x,y,z,...t.alan,gecikmeli:true,yol:0,baglar:[],degen:[]});
    }),
  },
  yorungeSaldirisi: {
    denetle: haritaNoktasiIle,
    at: harcaVe((w, o, s, t, i) => { const [x, y, z] = i.nokta; alanKur(w, o, s, 'tehlike', { x, y, z, son: {}, ...t.alan }); }),
  },
  enerjiBicaklari: {
    // Silahların hareket/zıplama/iniş isabet cezası burada hiç hesaplanmaz: tekli bıçak tam bakış yönüne gider.
    at(w, o, s, t, i) {
      const g = goz(o), hedefler = [...w.oyuncular.values()].filter((h) => h.canli && !h.tepe && h.takim !== o.takim).map(vurusHedefi), adet = i.alt ? i.adet || Math.min(s.kalan, t.topluAdet) : 1, sira = i.sira || 0, desen = adet === 2 ? t.desen2 : t.desen; // seri: her adımda tek kesici, o anki bakışa
      let oldurdu = false;
      {
        const no = w.yeniNo(), [dy, dp] = i.alt && adet > 1 ? desen[sira % desen.length] : [0, 0];
        const m = mermiAt(takimGozu(w, o.takim), g, o.yaw + dy * DERECE, o.pitch + dp * DERECE, hedefler, t.menzil), n = w.isinNesne(g, m.v, m.t, o.takim);
        s.kalan--;
        w.olay('bicakAtildi', { oyuncu: o.no, bicak: no, a: g, yon: m.v, b: n ? ileri(g, m.v, n.t) : m.nokta, kalan: s.kalan, toplu: !!i.alt, el: i.alt && sira % 2 === 0 ? 'sol' : 'sag', sira, hedef: n ? 0 : m.hedef?.no || 0 });
        w.kordonKes(g, m.v, n ? n.t : m.t, o.takim); if (n) w.nesneHasar(n.no, t.hasar.govde, o.no);
        else if (m.hedef) oldurdu = w.hasarUygula(m.hedef.no, t.hasar[m.bolge] * (i.alt ? 1 - (1 - t.topluDusus[2]) * Math.min(1, Math.max(0, (m.t - t.topluDusus[0]) / (t.topluDusus[1] - t.topluDusus[0]))) : 1), { kaynak: o.no, ornek: no, tur: 'enerjiBicaklari', bolge: m.bolge, tekSefer: true }).oldu || oldurdu;
        else if (m.duvar?.parca.alan) w.parcaHasar(m.duvar.parca, t.hasar.govde);
      }
      if (oldurdu && !i.alt) { s.kalan = t.adet; w.olay('bicakYenilendi', { oyuncu: o.no, kalan: s.kalan }); } // yalnız tekli atış yeniler
      if (i.alt && sira + 1 < adet) { s.ist = { ...i, adet, sira: sira + 1 }; gec(s, DURUM.ATIYOR, t.seriArasi); return null; }
      if (s.kalan > 0) gec(s, DURUM.TOPARLANMA, i.alt ? t.topluAra : t.atisArasi, DURUM.NISAN); else if (i.alt) o.hy.silahT = Math.max(o.hy.silahT, t.topluAra);
      return null;
    },
  },
  haritaDumani: {
    secim(w, o, s, t, i) {
      if (!sayiMi(i.hedef)) return RET.konum;
      const eski = s.secim.findIndex((q) => Math.hypot(q[0] - i.hedef[0], q[2] - i.hedef[i.hedef.length - 1]) < t.silmeUzak);
      if (eski >= 0) s.secim.splice(eski, 1); // seçili yere yeniden tıklamak kaldırır
      else {
        const n = haritaNoktasi(w, o, t, i); if (n) return n;
        if (s.secim.length >= s.hak) return RET.hazir;
        s.secim.push(i.nokta);
      }
      w.olay('secim', { oyuncu: o.no, takim: o.takim, noktalar: s.secim.map((q) => [...q]) });
      return null;
    },
    denetle: (w, o, s) => (s.secim.length ? null : RET.hedef),
    at(w, o, s, t) { // onay: hepsi aynı anda iner
      const n = kullanimAc(w, o, s, t, s.secim.length); if (n) return n;
      for (const [x, y, z] of s.secim) alanKur(w, o, s, 'duman', { x, y: y + 1.2, z, ...t.alan, ...(o.canli ? {} : { sure: o.set.pasif?.dumanSure ?? t.alan.sure }), gecikme: t.inis, gecikmeli: true });
      s.secim = [];
      return null;
    },
  },
  golgeDumani: {
    tut: uzakAyar,
    denetle(w, o, s, t, i) {
      const q = golgeHedefi(w, o, s.uzak); if (q.disarida) return RET.konum;
      i.nokta = q.isaret; i.yer = q.yer; return null;
    },
    at: harcaVe((w, o, s, t, i) => { // çekirdek duvarlardan geçerek gider, altındaki yürünür zemine iner, varınca acilma kadar bekleyip açılır
      const g = goz(o), [x, y, z] = i.yer;
      alanKur(w, o, s, 'duman', { x, y: y + 1.2, z, ...t.alan, gecikme: uzaklik(g, i.nokta) / t.ucusHiz + t.acilma, gecikmeli: true, baslangic: g });
    }),
  },
  karanlikDalga: {
    at: harcaVe((w, o, s, t) => {
      const [x, y, z] = goz(o), { r, ...a } = t.alan;
      alanKur(w, o, s, 'dalga', { x, y, z, yon: bakis(o), yol: 0, ...a, r: r[1], rBas: r[0], rSon: r[1], sure: a.uzunluk / a.hiz, vurulan: [] });
    }),
  },
  kristalDuvar: {
    tut(o, s, t, g) { if (g.d & D.nisan) s.aci += (o.yaw - o.oncekiYaw) * 2; }, // sağ tık basılıyken fare açıyı ayarlar
    denetle(w, o, s, t, i) {
      const n = bakisNoktasi(w, o, t, i, true); if (n) return n;
      i.yaw = o.yaw + (Number.isFinite(i.aci) ? i.aci : s.aci); i.yerler = kristalParcalari(w, i.nokta, i.yaw, t.alan);
      return i.yerler.length ? null : RET.konum;
    },
    at: harcaVe((w, o, s, t, i) => kristalKur(w, o, s, i.nokta, i.yaw, i.yerler, t.alan)),
  },
  iyilestirme: {
    denetle(w, o, s, t, i) {
      if (i.alt) { i.kime = o.no; return o.can < azamiCan(o) ? null : RET.hedef; }
      const aday = [...w.oyuncular.values()].filter((h) => h !== o && h.canli && !h.tepe && h.takim === o.takim && h.can < azamiCan(h) && (!i.hedefNo || h.no === i.hedefNo));
      const k = koniHedef(w, o, aday, (h) => govde(h.h), t.koni, t.menzil); if (k.neden) return k.neden;
      i.kime = k.hedef.no; return null;
    },
    at(w, o, s, t, i) {
      const h = w.oyuncu(i.kime); if (!h?.canli || h.tepe) return RET.hedef;
      const n = kullanimAc(w, o, s, t); if (!n) w.etkiVer(h, 'iyilesme', t.sure + 0.05, { anahtar: 'onarim', hiz: t.can / t.sure, kalanCan: t.can }, { sahip: o.no, ornek: s.ornek });
      return n;
    },
  },
  diriltme: {
    denetle(w, o, s, t, i) {
      const aday = [...w.oyuncular.values()].filter((h) => !h.canli && h.takim === o.takim && !h.dirildi && !h.diriliyor && (!i.hedefNo || h.no === i.hedefNo));
      const k = koniHedef(w, o, aday, (h) => [h.sonYer.x, h.sonYer.y + 0.4, h.sonYer.z], t.koni, t.menzil); if (k.neden) return k.neden;
      i.kime = k.hedef.no; return null;
    },
    at(w, o, s, t, i) {
      const h = w.oyuncu(i.kime); if (h.canli || h.dirildi || h.diriliyor) return RET.hedef; // iki kez diriltilemez
      const n = kullanimAc(w, o, s, t); if (n) return n;
      h.diriliyor = { kalan: t.sure, can: t.can, sahip: o.no }; w.olay('dirilisBasladi', { oyuncu: h.no, sahip: o.no, ...h.sonYer, sure: t.sure });
      return null;
    },
  },
  aynaKirigi: {
    at: harcaVe((w, o, s, t) => { firlat(w, o, s, t, t.mermi.hiz, { omur: 1e6, can: t.can }); gec(s, DURUM.ETKIN); }), // yapışınca YENİDEN olur
    yeniden(w, o, s, t) {
      if (o.ayna) { w.aynaBitir(o, 'iptal'); return null; }
      const m = kendiMermim(w, s); if (!m?.yapisik) return RET.hazir;
      o.ayna = { mermi: m.no, kalan: t.bakis.sure, yuva: s.yuva, ornek: s.ornek }; gec(s, DURUM.ETKIN);
      w.etkiVer(o, 'aynada', t.bakis.sure + 0.05, {}, { sahip: o.no });
      w.olay('aynaBakis', { oyuncu: o.no, acik: true, mermi: m.no, x: m.x, y: m.y, z: m.z, nx: m.nx, ny: m.ny, nz: m.nz, sure: t.bakis.sure });
      return null;
    },
  },
  nabiz: { at: harcaVe((w, o, s, t) => alanKur(w, o, s, 'nabiz', { x: o.h.x, y: o.h.y, z: o.h.z, yol: 0, ...t.alan })) },
  perdeAlani: {
    denetle: (w, o, s, t, i) => bakisNoktasi(w, o, t, i, false) || (gecerliYer(w, ...i.nokta) ? null : RET.konum),
    at: harcaVe((w, o, s, t, i) => {
      const [x, y, z] = i.nokta, a = t.alan, kisi = [...w.oyuncular.values()].filter((h) => h.takim === o.takim && perdedeMi({ x, y, z, r: a.r }, h)).length;
      alanKur(w, o, s, 'perde', { x, y, z, ...a, kisi, sure: perdeSuresi(a.sure, kisi) }); // süre açılış anında belirlenir, sonra değişmez
    }),
  },
  sonNefes: { denetle: (w) => (w.olumler.length ? null : RET.hedef), at: harcaVe(hayaletKur) },
  ruhIcme: { // iyileşme sürerken ikinci ruh boşa harcanmaz; hasar iyileşmeyi kesmez
    denetle: (w, o) => (o.etkiler.some((e) => e.tur === 'iyilesme' && e.anahtar === 'ruh') ? RET.hazir : null),
    at: harcaVe((w, o, s, t) => w.etkiVer(o, 'iyilesme', t.sure + 0.05, { anahtar: 'ruh', hiz: t.can / t.sure, kalanCan: t.can, tasma: t.tasma }, { sahip: o.no, ornek: s.ornek })),
  },
  mezarCagrisi: { // Uzak Gölge ile aynı kullanım: sol tık iter, sağ tık çeker, bakış yön verir, tuş diker
    tut: uzakAyar,
    denetle(w, o, s, t, i) { const q = mezarHedefi(w, o, s.uzak); if (!q.olur) return RET.konum; i.yer = q.yer; return null; },
    at: harcaVe((w, o, s, t, i) => { mezarBaslat(w, o, s, t, i.yer); gec(s, DURUM.ETKIN); }),
  },
  kucukYoldas: { denetle: (w, o) => (yoldasBul(w, o.no) ? RET.hazir : null), at: harcaVe(yoldasKur) }, // aynı anda tek yoldaş
  tepeBakisi: { denetle: (w, o) => (tutuluyor(o) ? RET.hazir : tepeYeri(w, o) ? null : RET.konum), at: harcaVe(tepeBaslat) },
  donma: { at: harcaVe(don) },
  akimDuvari: { at: harcaVe((w, o, s, t) => koridorKur(alanKur, w, o, s, t)) },
  simsekKosu: { denetle: () => RET.hazir }, // hareket adımında yürür
  canliHat: { denetle: () => RET.hazir }, // hatAdim yürütür
  canPayi: { denetle: (w, o) => paySart(o), at: harcaVe(payAl) },
  kullerden: { denetle: (w, o) => (oluyken(o, 'X') ? null : RET.hazir), at: harcaVe(kuldenKalk) },
  yildirimTopu: { at: harcaVe((w, o, s, t) => { firlat(w, o, s, t, t.hiz, { vurulan: [], yol: 0 }); gec(s, DURUM.YENIDEN); }), yeniden(w, o, s) { const m = kendiMermim(w, s); if (!m) return RET.hazir; topDon(w, m); return null; } },
  gokInisi: { // yer seçilir; kalkış hazırlığında yerinde ve vurulabilir
    denetle(w, o, s, t, i) {
      if (tutuluyor(o)) return RET.hazir; const n = bakisNoktasi(w, o, t, i, true); if (n) return n;
      if (!gecerliYer(w, ...i.nokta)) { i.nokta = guvenliYer(w, ...i.nokta); if (!gecerliYer(w, ...i.nokta)) return RET.konum; } // duvar dibi: en yakın sığan yer
      if (!kendiYani(w, o, i.nokta)) return RET.konum; w.etkiVer(o, 'kalkista', t.atma + 0.05, {}, { sahip: o.no }); return null;
    },
    at: harcaVe((w, o, s, t, i) => goge(w, o, s, t, i.nokta)),
  },
  simsekAdimi: { // bakılan yöne; duvarda durur
    denetle: (w, o) => (tutuluyor(o) ? RET.hazir : null),
    at: harcaVe((w, o, s, t) => { atilmaBasla(o, 0, t); gec(s, DURUM.ETKIN); w.olay('hareketBasladi', { oyuncu: o.no, tur: 'simsekAdimi', yon: o.hy.atilma.yon, x: o.h.x, y: o.h.y, z: o.h.z }); }),
  },
  firtina: { denetle: haritaNoktasiIle, at: harcaVe((w, o, s, t, i) => { const [x, y, z] = i.nokta; alanKur(w, o, s, 'firtina', { x, y, z, son: {}, ...t.alan }); }) },
  gergi: { denetle(w, o, s, t, i) { const y = gergiYeri(w, o, t); if (y.neden) return y.neden; i.uclar = y; return null; }, at: harcaVe((w, o, s, t, i) => gergiKur(w, o, s, t, i.uclar)) },
  sarkac: { denetle: () => RET.hazir }, // hareket adımında yürür
  dolama: { denetle: (w, o) => (kisit(o).askida ? RET.hazir : null), at: harcaVe(dolamaKur) },
  buharPuskurtme: { at: harcaVe((w, o, s, t) => { const [x, y, z] = goz(o); alanKur(w, o, s, 'buhar', { x, y, z, vurulan: [], ...t.alan }); }) },
  korSiseleri: { at: harcaVe((w, o, s, t) => korSac(w, o, s, t, mermiEkle)) },
  kazanKalkisi: { denetle: () => RET.hazir }, // hareket adımında yürür
  basincTopu: { denetle: () => RET.hazir }, // basincAdim yürütür
  esikTasi: {
    tut(o, s, t, g) { if (g.d & D.nisan) s.aci += (o.yaw - o.oncekiYaw) * 2; },
    denetle(w, o, s, t, i) {
      const n = bakisNoktasi(w, o, t, i, true); if (n) return n;
      const q = esikYeri(w, o, t, i.nokta, o.yaw + (Number.isFinite(i.aci) ? i.aci : s.aci)); if (q.neden) return q.neden;
      if (bariyerAsar(w, goz(o), [q.x, q.y + 1, q.z])) return RET.konum; i.yer = q; return null;
    },
    at(w, o, s, t, i) { // elden çıkarken yeniden bakılır: araya giren olduysa hak harcanmaz
      const q = esikYeri(w, o, t, [i.yer.x, i.yer.y, i.yer.z], i.yer.yaw); if (q.neden) return q.neden;
      const n = kullanimAc(w, o, s, t); if (!n) esikKur(w, o, s, t, q); return n;
    },
  },
  kapiHamlesi: {
    denetle(w, o, s, t) { if (tutuluyor(o)) return RET.hazir; w.etkiVer(o, 'kapiYuklenme', t.atma + 0.05, {}, { sahip: o.no }); w.olay('hamleYuklendi', { oyuncu: o.no, sure: t.atma, x: o.h.x, y: o.h.y, z: o.h.z }); return null; },
    at(w, o, s, t) { // yüklenirken sersemletilen ya da bağlanan koşamaz, hakkı durur
      if (tutuluyor(o) || kisit(o).kilit || etkiBul(o, 'sersem')) return RET.hazir; const n = kullanimAc(w, o, s, t); if (n) return n;
      hamleBasla(o, t); gec(s, DURUM.ETKIN); w.olay('hareketBasladi', { oyuncu: o.no, tur: 'kapiHamlesi', yon: o.hy.atilma.yon, x: o.h.x, y: o.h.y, z: o.h.z }); return null;
    },
  },
  kapiKaldir: { denetle: () => RET.hazir }, // hareket adımında yürür
  toplan: { at: harcaVe(topla) },
  boyaBagi: { denetle(w, o, s, t, i) { const q = !i.hedef && lekeYeri(w, o, t); if (q) { i.nokta = q; return null; } return bakisNoktasi(w, o, t, i, true); }, at: harcaVe((w, o, s, t, i) => { const [x, y, z] = i.nokta; alanKur(w, o, s, 'boyaLekesi', { x, y, z, ...t.alan }); }) }, // düşmana kabaca bakmak yeter
  boyaDamlasi: { at: harcaVe((w, o, s, t, i) => firlat(w, o, s, t, damlaHizi(t, i.buyuk || 0), damlaMermisi(t, i.buyuk || 0))) }, // tutmayı damlaAdim yürütür
  boyaSuzulus: { // basılı yön tuşuna, yoksa bakılan yöne; perde süzülüşle açılır ve ondan uzun durur
    denetle: (w, o) => (tutuluyor(o) ? RET.hazir : null),
    at: harcaVe((w, o, s, t) => { atilmaBasla(o, o.g.d, t); gec(s, DURUM.ETKIN); w.etkiVer(o, 'boyaPerdesi', t.perde.sure, {}, { sahip: o.no, ornek: s.ornek }); w.olay('hareketBasladi', { oyuncu: o.no, tur: 'boyaSuzulus', yon: o.hy.atilma.yon, x: o.h.x, y: o.h.y, z: o.h.z }); }),
  },
  gerceklikKirilmasi: { denetle: (w, o, s, t, i) => bakisNoktasi(w, o, t, i, true), at: harcaVe((w, o, s, t, i) => { const [x, y, z] = i.nokta; alanKur(w, o, s, 'kirilma', { x, y, z, ...t.alan }); }) },
  kirikIsik: { denetle(w, o, s, t) { w.etkiVer(o, 'fenerParlar', t.atma + 0.05, {}, { sahip: o.no }); return null; }, at: harcaVe(kirikAt) },
  itisHuzmesi: {
    denetle(w, o, s, t) { w.etkiVer(o, 'fenerParlar', t.atma + 0.05, {}, { sahip: o.no }); return null; },
    at: harcaVe((w, o, s, t) => { const [x, y, z] = goz(o); alanKur(w, o, s, 'huzme', { x, y, z, yaw: o.yaw, pitch: o.pitch, vurulan: [], ...t.alan, ...huzmeVerisi(w, o, t) }); }),
  },
  mercekKur: {
    denetle(w, o, s, t, i) { const n = bakisNoktasi(w, o, t, i, true); if (n) return n; return !mercekSigar(w, i.nokta) || bariyerAsar(w, goz(o), [i.nokta[0], i.nokta[1] + 1, i.nokta[2]]) ? RET.konum : null; },
    at(w, o, s, t, i) {
      if (!mercekSigar(w, i.nokta)) return RET.konum; const n = kullanimAc(w, o, s, t); if (n) return n;
      const [x, y, z] = i.nokta; alanKur(w, o, s, 'mercek', { x, y, z, yaw: o.yaw, ...t.alan, can: o.mercekCan ?? t.alan.can }); o.mercekCan = null; gec(s, DURUM.YENIDEN); return null;
    },
    yeniden(w, o, s, t) { return mercekTopla(w, o, s, t); },
  },
  fenerTaramasi: { denetle: () => RET.hazir }, // isinAdim yürütür
  omurgaKiran: {}, // pasif: omurgakiran.js tetikler
  bicim: { // Tebdil'in dört biçimi; aynı tuş yeniden: erken çıkış (Azman'da yok)
    denetle: (w, o) => (o.bicim ? RET.hazir : null), at: harcaVe(bicimBaslat),
    yeniden(w, o) { if (!bicimCikilir(o)) return RET.hazir; bicimBitir(w, o, 'tus'); return null; },
  },
};
function haritaNoktasiIle(w, o, s, t, i) { return haritaNoktasi(w, o, t, i); }

// --- istekler: {istekNo?, tur: 'kusan'|'kullan'|'yeniden'|'iptal'|'dondur'|'secim'|'uzaktanAl'|'ruhTopla', yuva, alt?, hedef?, hedefNo?, aci?}
const BITIREBILIR = ['haritaIsinlanma', 'aynaKirigi', 'bicim'];
export function istekIsle(w, o, i) {
  if (i.istekNo != null) { // aynı istek ikinci kez gelirse (ağ tekrarı) hiçbir şey yapılmaz
    if (o.istekler.includes(i.istekNo)) return { ok: false, tekrar: true };
    o.istekler.push(i.istekNo); if (o.istekler.length > 64) o.istekler.shift();
  }
  const neden = yurut(w, o, { ...i }), veri = { oyuncu: o.no, istekNo: i.istekNo ?? null, tur: i.tur, yuva: i.yuva || null };
  if (neden) { w.olay('istekRet', { ...veri, neden }); return { ok: false, neden }; }
  w.olay('istekKabul', veri);
  return { ok: true };
}

function yurut(w, o, i) {
  if (!o.canli && !oluyken(o, i.yuva)) return RET.hazir; // Tütsü ölüyken de duman kurar, küllerinden döner
  if (i.tur === 'uzaktanAl') return uzaktanAl(w, o);
  if (i.tur === 'ruhTopla') return ruhTopla(w, o);
  const s = YUVALAR.includes(i.yuva) ? o.yuva[i.yuva] : null, t = s && o.set[i.yuva];
  if (!s) return RET.hazir;
  if (t.pasif) return RET.pasif;
  if (s.durum === DURUM.ETKIN && BITIREBILIR.includes(t.tur) && (i.tur === 'yeniden' || i.tur === 'iptal')) return t.tur === 'aynaKirigi' && !o.ayna ? RET.hazir : H[t.tur].yeniden(w, o, s, t, i);
  if (i.tur === 'iptal') return iptalEt(w, o, s, t);
  if (kisit(o).yetenekKilidi || o.hy.cekim || o.hy.ip?.a || (o.hy.kp?.on && !t.aninda)) return RET.hazir; // kordonda sallanırken / kapı kalkıkken eller dolu
  switch (i.tur) {
    case 'kusan': return yonlendiriyor(o) ? RET.hazir : kusan(w, o, s, t, i);
    case 'dondur': if (o.elde !== s.yuva || t.tekrar !== 'dondur') return RET.hazir; s.aci += Math.PI / 2; return null;
    case 'secim': return o.elde === s.yuva && s.durum === DURUM.NISAN && H[t.tur].secim ? H[t.tur].secim(w, o, s, t, i) : RET.hazir;
    case 'kullan': return kullan(w, o, s, t, i);
    case 'yeniden': return yenidenBas(w, o, s, t, i);
    default: return RET.hazir;
  }
}

const eldekiniBirak = (w, o) => (o.elde ? iptalEt(w, o, o.yuva[o.elde], o.set[o.elde]) : null);
function eleAl(w, o, s, t, sure = t.kusanma) { o.elde = s.yuva; s.erken = null; gec(s, DURUM.KUSANIYOR, sure); w.olay('kusanildi', { oyuncu: o.no, yuva: s.yuva, yetenek: t.id }); }

function kusan(w, o, s, t, i) {
  if (mesgulMu(s) || !hazirMi(s, t)) return RET.hazir;
  if (t.ruh && o.ruh < t.ruh) return RET.ruh;
  const n = (t.aninda && H[t.tur].denetle?.(w, o, s, t, i)) || (t.ultiyle && o.elde === 'X' && o.set.X.kusanincaHarca ? null : eldekiniBirak(w, o)); // çanta atarken roket elde kalır: kombo
  if (n) return n;
  if (t.aninda) return atisaGec(w, o, s, t, i);
  if (t.kusanincaHarca) { const r = kullanimAc(w, o, s, t); if (r) return r; s.kalan = t.adet || 1; if (t.pencere) s.pencere = t.pencere; if (t.tur === 'canliHat') hatBaslat(w, o); else if (t.tur === 'basincTopu') basincBaslat(w, o, t); else if (t.tur === 'fenerTaramasi') taramaBaslat(o, t); }
  eleAl(w, o, s, t);
  return null;
}
function kullan(w, o, s, t, i) {
  if (o.elde !== s.yuva || s.durum !== DURUM.NISAN) return RET.hazir;
  const h = H[t.tur];
  if (h.secim && !i.alt) return h.secim(w, o, s, t, i); // haritada sol tık seçer, sağ tık onaylar
  return h.denetle?.(w, o, s, t, i) || atisaGec(w, o, s, t, i);
}
function atisaGec(w, o, s, t, i) {
  s.ist = i; gec(s, DURUM.ATIYOR, t.atma || 0);
  return s.t > 0 ? null : cikis(w, o, s, t);
}
// Yeteneğin elden çıktığı an. Reddedilirse hak harcanmaz; nişana (anındaysa boşa) döner.
function cikis(w, o, s, t) {
  const ist = s.ist, n = H[t.tur].at(w, o, s, t, ist);
  if (s.ist !== ist) return null; // seri sürüyor: sıradaki çıkış kuruldu
  s.ist = null;
  if (n) { if (t.aninda) bosa(s, t); else s.durum = DURUM.NISAN; return n; }
  if (s.durum === DURUM.ATIYOR) bitir(s, t);
  if (s.don !== DURUM.NISAN) silahBekle(o, t);
  if (o.elde === s.yuva && s.don !== DURUM.NISAN) { o.elde = null; o.tetikBekle = !!(o.g.d & D.ates); } // sol tık bırakılana dek silah ateşlemez
  return null;
}
// Çantayı patlatınca kuşanmakta olan ulti silahı o anda atışa hazır olur (konuk istemci de kendi ekranı için çağırır)
export function ultiHazirla(o, s, t) { const x = o.yuva.X; if (t.ultiyle && o.elde === 'X' && s.yuva !== 'X' && x.durum === DURUM.KUSANIYOR) { x.durum = DURUM.NISAN; x.t = 0; } }
function yenidenBas(w, o, s, t, i) {
  if (s.durum !== DURUM.YENIDEN) return RET.hazir;
  if (s.sakli) { // bırakılan ulti silahını yeniden eline alır
    if (yonlendiriyor(o)) return RET.hazir;
    const n = eldekiniBirak(w, o); if (n) return n;
    s.sakli = false; eleAl(w, o, s, t, t.yeniKusanma); return null;
  }
  const n = H[t.tur].yeniden(w, o, s, t, i); if (n === SIRADA) return null;
  if (!n) ultiHazirla(o, s, t); if (!n) w.olay('yeniden', { oyuncu: o.no, yuva: s.yuva, yetenek: t.id, ornek: s.ornek });
  return n;
}
export function iptalEt(w, o, s, t) { // yalnız henüz atılmamış yetenek iptal edilir, hak durur
  const atisArasi = s.durum === DURUM.TOPARLANMA && s.don === DURUM.NISAN;
  if (o.elde !== s.yuva || !(s.durum === DURUM.KUSANIYOR || s.durum === DURUM.NISAN || atisArasi)) return RET.hazir;
  o.elde = null;
  if (t.kusanincaHarca) { gec(s, DURUM.YENIDEN); s.sakli = true; } else bosa(s, t);
  w.olay('iptal', { oyuncu: o.no, yuva: s.yuva, yetenek: t.id, neden: 'istek' });
  return null;
}

// Uzaktan alma pasifi: w.nesneler = [{no, tur, x, y, z, takim?}]. Bomba kurmaya ve çözmeye yaramaz.
// Bakılan ve alınabilen nesne: {hedef} | {neden}. Arayüz işareti de bunu okur. Ayağının dibindeki silah buradan sayılmaz: onu yakından alma (F) bekletmeden alır.
export const YAKIN_ALMA = 1.9;
export function uzaktanHedef(w, o) {
  const p = o.set.pasif, g = goz(o), v = bakis(o); let en = null, enAci = Infinity, uzak = false; if (p?.id !== 'uzaktanAlma' || !o.canli) return { neden: RET.hazir };
  for (const n of alinabilir(w)) {
    if (!p.turler.includes(n.tur) || (n.takim != null && n.takim !== o.takim)) continue; if (n.tur === 'silah' && Math.hypot(n.x - o.h.x, n.z - o.h.z) <= YAKIN_ALMA && Math.abs(n.y - o.h.y) <= 1.5) continue;
    const u = uzaklik(g, [n.x, n.y, n.z]), aci = Math.min(...[0, 0.35].map((k) => derece(birim(fark([n.x, n.y + k, n.z], g)), v))); if (aci > p.koni + Math.atan2(0.5, u) * 180 / Math.PI || aci >= enAci) continue;
    if (!PARCA_GOR.some((k) => w.carp.goruyor(g, [n.x, n.y + k, n.z]))) continue; // önündeki alçak engel ya da zemin kıvrımı kesmesin
    if (u > p.menzil) uzak = true; else { en = n; enAci = aci; }
  }
  return en ? { hedef: en } : { neden: uzak ? RET.uzak : RET.hedef };
}
const alinabilir = (w) => (w.kapilar?.length ? [...w.nesneler, ...dugmeNesneleri(w)] : w.nesneler); // kapı düğmeleri de uzaktan basılır
const PARCA_GOR = [0, 0.4, 0.9];
function uzaktanAl(w, o) {
  const p = o.set.pasif; if (p?.id !== 'uzaktanAlma' || o.uzakIs || kisit(o).yetenekKilidi) return RET.hazir;
  const k = uzaktanHedef(w, o); if (k.neden) return k.neden; if (o.uzakEl > 0) return RET.hazir;
  o.uzakEl = p.bekleme; o.uzakIs = { n: k.hedef, kalan: p.alma }; w.nesneCek?.(o, k.hedef);
  return null;
}
function uzakElAdim(w, o) { // çekiş sürerken ölürse ya da nesne başkasınca alınırsa boşa gider; bekleme de başlamaz
  const u = o.uzakIs; if (!u) return; if (!o.canli) { o.uzakIs = null; return; } if ((u.kalan -= ADIM) > 1e-9) return;
  o.uzakIs = null; if (!alinabilir(w).some((n) => n.no === u.n.no)) { o.uzakEl = 0; return; }
  w.olay('nesneAlindi', { oyuncu: o.no, nesne: u.n.no, tur: u.n.tur }); if (u.n.tur === 'salter') { kapiBas(w, kapiBul(w, u.n.kapi), u.n.dugme, true); return; } w.nesneAl?.(o, u.n);
}

// --- yuva saatleri
export function yuvalarAdim(w, o) {
  uzakElAdim(w, o); if (o.uzakEl > 0) o.uzakEl = Math.max(0, o.uzakEl - ADIM);
  for (const y of YUVALAR) {
    const s = o.yuva[y], t = o.set[y]; if (!s) continue;
    nisanAyari(o, s, t); if (t.tur === 'canliHat') hatAdim(w, o, s, t); else if (t.tur === 'basincTopu') basincAdim(w, o, s, t); else if (t.tur === 'fenerTaramasi') isinAdim(w, o, s, t); else if (t.tur === 'boyaDamlasi') { const r = damlaAdim(w, o, s, t); if (r === 'iptal') { iptalEt(w, o, s, t); o.tetikBekle = !!(o.g.d & D.ates); } else if (r) atisaGec(w, o, s, t, { tur: 'kullan', yuva: y, buyuk: r.buyuk }); }
    if (t.tur === 'atilma' && o.kurulus && s.durum === DURUM.YENIDEN && (o.kurulus.kalan -= ADIM) <= 1e-9) { const { istendi } = o.kurulus; o.kurulus = null; if (istendi && !kisit(o).yetenekKilidi && !o.hy.cekim) yenidenBas(w, o, s, t, { tur: 'yeniden', yuva: y }); }
    const isaret = yuvaAdim(s, t, ADIM);
    if (s.yeniHak) { s.yeniHak = 0; w.olay('hakYenilendi', { oyuncu: o.no, yuva: y, hak: s.hak }); }
    if (isaret === 'doldu') H[t.tur].doldu(w, o, s, t);
    else if (isaret === 'pencereBitti' && t.tur === 'atilma') { atilmaHazirBitir(w, o, 'sure'); bosa(s, t); }
    else if (isaret === 'pencereBitti') { if (o.elde === y) o.elde = null; bosa(s, t); w.olay('iptal', { oyuncu: o.no, yuva: y, yetenek: t.id, neden: 'sure' }); }
    else if (isaret === 'at') { const no = s.ist?.istekNo ?? null, n = cikis(w, o, s, t); if (n) w.olay('istekRet', { oyuncu: o.no, istekNo: no, tur: 'kullan', yuva: y, neden: n }); }
  }
}

// --- mermiler
export function mermilerAdim(w) {
  for (const m of [...w.mermiler]) {
    if (m.bitti) continue;
    const once = [m.x, m.y, m.z]; if (m.son === 'yildirimTopu') { topAdim(w, m); perdeMermi(w, m, once); continue; } if (m.son === 'kor') korGudum(w, m);
    const o = w.oyuncu(m.sahip), g = goz(o);
    if (m.bekleyen) [m.x, m.y, m.z] = yaninaYer(w, o, m.yuva);
    const nisan = o.canli ? { goz: g, yon: bakis(o), basili: !!(o.g.d & YETENEK_DUGME[m.yuva]), sag: !!(o.g.d & D.nisan) } : null;
    const r = mermiAdim(m, takimGozu(w, m.takim), ADIM, nisan, m.oyuncuyaCarpar ? (a, v, u) => oyuncuyaCarp(w, m, a, v, u) : null); if (!r || r === 'sekti') perdeMermi(w, m, once);
    if (r === 'sekti' && m.son === 'sarsinti') { if (m.sekmeSay > 1 || m.durdu) { mermiSonu(w, m, 'temas'); continue; } SON.sarsinti(w, m, null, m.t); } // ilk değdiği yer işaretlenir, ikincide biter
    if (r === 'sekti') w.olay('mermiSekti', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: m.vx, vy: m.vy, vz: m.vz });
    else if (r === 'yapisti') {
      w.olay('mermiCarpti', { mermi: m.no, tur: m.son, neden: r, x: m.x, y: m.y, z: m.z, nx: m.nx, ny: m.ny, nz: m.nz });
      const s = o.yuva[m.yuva]; if (m.son === 'aynaKirigi' && s.ornek === m.kok && s.durum === DURUM.ETKIN && !o.ayna) gec(s, DURUM.YENIDEN);
    } else if (r === 'sure' && m.bekleyen) mermiSonu(w, m, 'kayip'); // bekletilen çekirdek kullanılmazsa söner
    else if (r && !hazirla(w, m, r)) mermiSonu(w, m, r);
  }
  w.mermiler = w.mermiler.filter((m) => !m.bitti);
}
// Flaş ve Girdap: değince ya da süresi dolunca durur, 'hazirlik' kadar sonra açılır
function hazirla(w, m, r) {
  if (!m.t.hazirlik || m.hazir || r === 'kayip') return false;
  Object.assign(m, { hazir: true, durdu: true, kavis: null, cekim: 0, vx: 0, vy: 0, vz: 0, omur: m.yas + m.t.hazirlik });
  w.olay('mermiYon', { mermi: m.no, x: m.x, y: m.y, z: m.z, vx: 0, vy: 0, vz: 0 }); if (m.t.bekle) yuvaBirak(w, m.sahip, m.yuva, m.kok); // güdüm bitti: sağ tık yeniden gez
  return true;
}
function oyuncuyaCarp(w, m, a, v, u) {
  let en = null;
  for (const h of w.oyuncular.values()) {
    if (!h.canli || h.tepe || h.takim === m.takim) continue;
    for (const k of vurusKutulari(vurusHedefi(h))) { const q = isinKapsul(a, v, k.a, k.b, k.r + m.r); if (q !== null && q <= (en ? en.t : u)) en = { t: q, hedef: h.no }; }
  }
  return en;
}

// Merminin sonu. m.bitti sayesinde aynı nesne iki kez patlamaz.
const SON = {
  flas: (w, m, p, t, b) => flasPatlat(w, p, t.flas, b),
  cekim: (w, m, p, t, b) => cekimPatlat(w, p, t.cekim, b),
  kaldir: (w, m, p, t, b) => kaldir(w, p, t.kaldirma, b),
  duman: (w, m, [x, y, z], t) => alanKur(w, w.oyuncu(m.sahip), { ornek: m.kok }, 'duman', { x, y, z, ...t.alan }),
  ates: (w, m, p, t) => yerAlani(w, m, 'ates', { ...t.alan, son: {} }),
  guc: (w, m, p, t) => yerAlani(w, m, 'guc', t.alan),
  yavas: (w, m, p, t) => yerAlani(w, m, 'yavas', t.alan),
  agit: (w, m, [x, y, z], t) => alanKur(w, w.oyuncu(m.sahip), { ornek: m.kok }, 'agit', { x, y, z, nx: m.nx, ny: m.ny, nz: m.nz, ...t.alan }), // çarptığı yüzeyde kalır
  roketatar: (w, m, p, t, b) => patlat(w, p, t.patlama, b),
  altBomba: (w, m, p, t, b) => patlat(w, p, { ...t.patlama, r: t.alt.r }, b),
  canta: (w, m, p, t, b) => patlat(w, p, t.patlama, { ...b, hasarsiz: m.yas < t.kurulma }), // erken patlatma yalnız iter
  parcali(w, m, p, t, b) {
    patlat(w, p, t.patlama, b);
    const r = w.rast(m.no), f0 = r() * Math.PI * 2, a = t.alt, ara = ([k, u]) => k + (u - k) * r();
    for (let i = 0; i < a.adet; i++) {
      const f = f0 + (i + (r() - 0.5) * 0.4) * Math.PI * 2 / a.adet, h = ara(a.hiz);
      mermiEkle(w, mermiKur(w.yeniNo(), { ...t.mermi, cekim: a.cekim ?? t.mermi.cekim, x: m.x, y: m.y, z: m.z, vx: Math.cos(f) * h, vy: ara(a.yukari) + (a.yukariFark || 0) * i, vz: Math.sin(f) * h, yerPay: a.yerPay || 0, omur: a.omur[0] + a.omur[1] * i, kok: m.kok, sahip: m.sahip, takim: m.takim, yuva: m.yuva, son: 'altBomba', t }));
    }
  },
  curume: (w, m, p, t, b) => curut(w, p, t.curume, b),
  sarsinti: (w, m, p, t) => yerAlani(w, m, 'sarsinti', { ...t.alan, gecikmeli: true }),
  capa() {}, // Vektör C: beklerken durur, işi H.hareketCapasi yapar
  yildirimTopu() {}, // vuruşu topAdim yapar
  dugum: (w, m, p, t, b) => dugumle(w, m, p, t, b),
  kor: (w, m, p, t, b) => patlat(w, p, t.patlama, b),
  boyaDamlasi: damlaPatla,
  aynaKirigi() {}, // kendi kendine patlamaz
};
function yerAlani(w, m, tur, veri) { // havada süresi dolduysa altındaki zemine iner
  const z = w.carp.zemin(m.x, m.z, 0.05, m.y + 0.3);
  if (z) alanKur(w, w.oyuncu(m.sahip), { ornek: m.kok }, tur, { x: m.x, y: z.y, z: m.z, ...veri });
}
export function mermiSonu(w, m, neden) {
  if (m.bitti) return;
  if (m.bekleyen) yanindaBitir(w, m, neden === 'kayip' ? 'sure' : 'iptal');
  m.bitti = true;
  const p = [m.x, m.y, m.z];
  w.olay('mermiCarpti', { mermi: m.no, tur: m.son, neden, x: p[0], y: p[1], z: p[2], nx: m.nx, ny: m.ny, nz: m.nz });
  if (neden !== 'kayip' && neden !== 'kirildi') SON[m.son](w, m, p, m.t, { sahip: m.sahip, ornek: m.no, tur: m.t.id });
  yuvaBirak(w, m.sahip, m.yuva, m.kok);
}
