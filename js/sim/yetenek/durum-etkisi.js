// Oyuncu üstündeki süreli etkiler. Aynı türden etki üst üste binmez: uzun süre ve güçlü değer kalır.
import { canVer } from './ruh.js';
import { birim, derece, fark, uz } from './vektor.js';

// Etki türlerinin oyuna yansıması; kisit() bunları birleştirir
export const ETKI = {
  kor: { ad: 'Kör' },
  yakinGorus: { ad: 'Kısa görüş', sesBoguk: true, sagir: true },
  sersem: { ad: 'Sersem', hiz: 0.4, atis: 0.5, sesBoguk: true, isabetEk: 4.5, nisanKapali: true, atilma: 0.4 },
  yavas: { ad: 'Yavaşlamış' }, // 'agir' taşıyanı (Ağır Kristal) zıplamayı, havadaki hızı ve atılmayı da düşürür
  savunmasiz: { ad: 'Savunmasız', hasarCarpan: 2 }, // aldığı bütün hasar iki kat (şu an veren yetenek yok)
  bastirilmis: { ad: 'Bastırılmış', yetenekKilidi: true }, // yetenek kullanamaz, elindeki düşer; başlamış geçiş sürer (şu an veren yok)
  askida: { ad: 'Askıda' },
  yanma: { ad: 'Yanıyor' },
  iyilesme: { ad: 'İyileşiyor' },
  guclu: { ad: 'Güçlendirilmiş' },
  birlesme: { ad: 'Birleşiyor', kilit: true, hasarAlmaz: true },
  gecis: { ad: 'Geçişte', kilit: true },
  golgede: { ad: 'Gölge formunda', kilit: true, hasarAlmaz: true },
  sagir: { ad: 'Sağır', sesBoguk: true, sagir: true }, // ayak sesi duymaz (w.sesDuyar)
  isaretli: { ad: 'İşaretlendi', kesif: true }, // düşman takım yerini görür
  donmus: { ad: 'Donmuş', kilit: true, hasarAlmaz: true, sabit: true }, // sabit: yerinden oynamaz (hareket, itme, çekim yok)
  tepede: { ad: 'Tepede', kilit: true, hasarAlmaz: true, sabit: true }, // gövdesi yerde değil (o.tepe)
  aynada: { ad: 'Aynadan bakıyor', kilit: true },
  kalkista: { ad: 'Göğe kalkıyor', kilit: true }, // Yıldıray: yerde ve vurulabilir
  gokte: { ad: 'Gökte', kilit: true, hasarAlmaz: true, sabit: true }, // Yıldıray yıldırım oldu: gövdesi yerde değil (o.tepe)
  // Tebdil'in biçimleri (tebdil.js). atesKilidi: silah kilitli, hareket serbest · islemYok: Nova kurma / çözme ve küre alma yok
  donusum: { ad: 'Dönüşüyor', atesKilidi: true, yetenekKilidi: true, islemYok: true },
  kivilcim: { ad: 'Kıvılcım Koşusu', atesKilidi: true, yetenekKilidi: true, islemYok: true },
  izSuren: { ad: 'İz Süren', atesKilidi: true, yetenekKilidi: true, islemYok: true },
  gulle: { ad: 'Gülle', atesKilidi: true, yetenekKilidi: true, islemYok: true },
  azman: { ad: 'Son Kılık', yetenekKilidi: true, yalnizBicak: true },
  izleniyor: { ad: 'İzleniyorsun' },
  susturma: { ad: 'Silahın susturuldu', susturma: true }, // ateşli silah çalışmaz; bıçak ve yetenekler serbest
  simsek: { ad: 'Şimşek Koşu' }, // Çakın koşuyor: yalnız görüntü (hız hareketliAdim'den gelir)
  canPayi: { ad: 'Can Payı' }, // Tütsü: hizKat
  agKaybi: { ad:'Ağ etkisi' },
  curume: { ad: 'Çürüyor' }, // can erir, etki bitmeden geri döner (tutsu.js yürütür)
  kul: { ad: 'Kül', hasarAlmaz: true, atesKilidi: true, yetenekKilidi: true, islemYok: true }, // Tütsü dönüyor: yürür, vurulamaz, vuramaz
  kulBorcu: { ad: 'Kül Borcu' }, // süresi dolmadan leş ya da pay bulamazsa yeniden ölür
  atilmaHazir: { ad: 'Atılma hazır', hazirlik: true }, // Poyraz: ikinci basışı bekliyor · hazirlik: hazırda bekleyen yetenek, rozet çizilmez (yuvasında görünür)
  yanindaHazir: { ad: 'Yanında', hazirlik: true }, // Vektör: cisim omzunda bekliyor; anahtar: yuva
  dugumlu: { ad: 'Ayağın bağlı', bagli: true }, // Sarkaç C. bagli: yürüyemez, zıplayamaz, atılamaz; nişan alır, ateş eder, çömelir
  dolandi: { ad: 'Dolandın', bagli: true }, // Sarkaç X: kordon vurulunca kopar; x, y, z makaranın yeri
  sarkacta: { ad: 'Sallanıyor' }, // Sarkaç E: görüntü içindir, kilitleri hy.ip'ten okunur (konukta gecikmesin)
  asili: { ad: 'Duvarda asılı' },
  bugu: { ad: 'Buğulu' }, // Tunç C: 'gorus' metreden ötesi buhar
  buharda: { ad: 'Kazan yanıyor' }, // Tunç E: görüntü içindir, hareket hy.kz'den yürür
  buharInis: { ad: 'Yumuşak iniş' },
  basincDolum: { ad: 'Basınç doluyor', hiz: 0.7 }, // Tunç X: karşı taraf görür ve duyar
  basincAkim: { ad: 'Basınç akıyor', hiz: 0.5 },
  kapida: { ad: 'Kapı kalkık', islemYok: true }, // Siper E: hareket hy.kp'den yürür
  kapiYuklenme: { ad: 'Kapı yükleniyor', hiz: 0.35 }, // Siper Q: koşudan önce karşı taraf görür
  hamlede: { ad: 'Kapı hamlesi' },
  toplandi: { ad: 'Toplandı' }, // Siper X: hizKat
  boyaBagi: { ad: 'Boyaya tutuldun' }, // Ebru C: askida gibi asılı kalır, silahı susar; yetenekleri serbest. hedefY, sahip
  boyaDoluyor: { ad: 'Boya büyüyor', hiz: 0.85 }, // Ebru Q: karşı taraf görür
  boyaPerdesi: { ad: 'Boya perdesi' }, // Ebru E: önündeki perde
  kirik: { ad: 'Yönün kırıldı', hiz: 0.8, yetenekKilidi: true }, // Ebru X: sapma (radyan) yürüyüş yönüne eklenir
  fenerParlar: { ad: 'Fener parlıyor', hiz: 0.8 }, // Fener C / Q: ışık çıkmadan önce mercekler parlar, karşı taraf görür
  fenerDolum: { ad: 'Fener yanıyor', hiz: 0.75 }, // Fener X
  fenerAkim: { ad: 'Fener tarıyor', hiz: 0.65 },
  gorunmez: { ad: 'Görünmez' }, // ateş ve yetenek yalnız gerçekten görünmezken kilitlidir (gorunmezMi)
};

export const sabitMi = (o) => o.etkiler.some((e) => ETKI[e.tur].sabit);
export const etkiBul = (o, tur, anahtar = '') => o.etkiler.find((e) => e.tur === tur && e.anahtar === anahtar) || null;

// Azman'ın o anki biçimi: null | 'kivilcim' | 'izSuren' | 'gulle' | 'azman'. Etkilerden okunur (o.bicim ağdan gitmez), konukta da aynı çalışır.
const BICIM_ETKI = new Set(['kivilcim', 'izSuren', 'gulle', 'azman']);
export function bicimi(o) { if (!o?.canli) return null; for (const e of o.etkiler) if (e.tur === 'donusum') return e.bicim; else if (BICIM_ETKI.has(e.tur)) return e.tur; return null; }

// Hasar alınca (belirT) ya da spike işlemi sürerken görünmezlik geçici olarak kalkar
export const gorunmezMi = (o) => o.belirT <= 0 && !o.spikeIslemde && o.etkiler.some((e) => e.tur === 'gorunmez');

// Sersemken nişan kendiliğinden yumuşakça gezinir. t: sn, guc 0..1. Dönen: bakışa eklenecek [yaw, pitch] (radyan); çağıran iki kare arasındaki farkı ekler.
export const SERSEM_DONUS = 0.55; // sersemken fare hassasiyeti çarpanı
export const sersemSalinim = (t, guc) => [(Math.sin(t * 2.1) * 0.65 + Math.sin(t * 3.7 + 1) * 0.35) * 0.028 * guc, (Math.sin(t * 2.9 + 0.6) * 0.7 + Math.sin(t * 1.3) * 0.3) * 0.014 * guc];

// Dönen: {etki, yeni}. 'yeni' yalnız etki yokken true; tazelemede olay yayılmaz.
export function etkiVer(o, tur, kalan, veri = {}) {
  if (!ETKI[tur]) throw new Error('Bilinmeyen etki: ' + tur);
  if (ETKI[tur].kesif && o.set.pasif?.isaretCarpan) kalan *= o.set.pasif.isaretCarpan; // 'İz bırakmaz' pasifi
  const anahtar = veri.anahtar || '', e = etkiBul(o, tur, anahtar);
  if (!e) { const y = { ...veri, tur, anahtar, kalan, sure: kalan }; o.etkiler.push(y); return { etki: y, yeni: true }; }
  if (kalan > e.kalan) { e.kalan = kalan; e.sure = Math.max(e.sure, kalan); }
  if (veri.siddet !== undefined) e.siddet = Math.max(e.siddet || 0, veri.siddet);
  if (veri.carpan !== undefined) e.carpan = Math.min(e.carpan, veri.carpan);
  if (veri.bonus !== undefined) e.bonus = Math.max(e.bonus, veri.bonus);
  if (veri.kalanCan !== undefined && !veri.kok) e.kalanCan = Math.max(e.kalanCan, veri.kalanCan);
  if (veri.gorus !== undefined) e.gorus = Math.min(e.gorus, veri.gorus);
  return { etki: e, yeni: false };
}

export function etkiSil(o, tur) { const s = o.etkiler.filter((e) => e.tur === tur); o.etkiler = o.etkiler.filter((e) => e.tur !== tur); return s; }

// Süreleri ilerletir, iyileştirmeyi uygular. bitti(e) ve iyilesti(e, miktar) geri çağrılır.
export function etkilerAdim(o, dt, bitti, iyilesti) {
  const dur = o.iyiDur > 0;
  if (dur) o.iyiDur = Math.max(0, o.iyiDur - dt);
  for (const e of [...o.etkiler]) {
    if (e.tur === 'agKaybi') {
      if (e.icerde) {
        const n=Math.min(9*dt,Math.max(0,o.can-1));
        o.can-=n; e.alinan+=n; e.icerde=false;
      } else {
        e.temas=0;
        const n=Math.min(14*dt,e.alinan);
        canVer(o,n); e.alinan-=n;
        if (e.alinan<1e-6) e.kalan=0;
      }
    }
    if (e.tur === 'iyilesme') {
      if (dur && !e.tasma) continue; // hasar alınca iyileşme duraklar, kalanı kaybolmaz (ruh iyileşmesi durmaz)
      const pay = Math.min(e.hiz * dt, e.kalanCan), n = canVer(o, pay, e.tasma); // kalkan yenilenmez; can sınırını yalnız 'tasma'lı iyileşme geçici kalkanla aşar
      e.kalanCan -= e.tasma ? pay : n; // taşmalı iyileşme dolu canda da akıp biter
      if (n > 0) iyilesti(e, n);
      if (e.kalanCan <= 1e-6) e.kalan = 0;
    }
    e.kalan -= dt;
    if (e.kalan <= 1e-9) { o.etkiler.splice(o.etkiler.indexOf(e), 1); bitti(e); }
  }
}

// Yerinden oynatan yetenekler kullanılamaz
export const tutuluyor = (o) => { const k = kisit(o); return k.askida || k.bagli; };

// Bütün etkilerin birleşik sonucu; ana sim silah ve hareket çarpanlarını buradan okur
export function kisit(o) {
  const gizli = gorunmezMi(o);
  const k = {
    hiz: 1, agir: 1, atilma: 1, hasarCarpan: 1, nisanKapali: false, atis: 1, dolum: 1, cekme: 1, toparlanma: 1, isabetEk: 0, gorus: Infinity, korluk: 0, sesBoguk: false, sagir: false,
    kilit: false, hasarAlmaz: false, sabit: false, askida: false, bagli: false, gorunmez: gizli, atesKilidi: gizli, yetenekKilidi: gizli,
    islemYok: false, susturma: false, yalnizBicak: false, bicak: o.set?.pasif?.bicakHiz || 1, // bicak: bıçak saldırı hızı çarpanı
  };
  let yavas = 1; // farklı kaynakların yavaşlatması çarpılmaz, en güçlüsü geçer
  for (const e of o.etkiler) {
    const t = ETKI[e.tur];
    if (t.hiz) k.hiz *= t.hiz;
    if (t.atis) k.atis *= t.atis;
    if (t.atilma) k.atilma = Math.min(k.atilma, t.atilma);
    if (t.hasarCarpan) k.hasarCarpan *= t.hasarCarpan;
    if (t.nisanKapali) k.nisanKapali = true;
    if (t.yetenekKilidi) k.yetenekKilidi = true;
    if (t.isabetEk) k.isabetEk += t.isabetEk;
    if (t.sesBoguk) k.sesBoguk = true;
    if (t.sagir) k.sagir = true;
    if (t.kilit) k.kilit = k.atesKilidi = k.yetenekKilidi = true;
    if (t.atesKilidi) k.atesKilidi = true;
    if (t.islemYok) k.islemYok = true;
    if (t.susturma) k.susturma = true;
    if (t.yalnizBicak || e.bicim === 'azman') k.yalnizBicak = true; // Azman'a dönüşürken de pençe çekilir
    if (t.hasarAlmaz) k.hasarAlmaz = true;
    if (t.sabit) k.sabit = true;
    if (t.bagli) k.bagli = true;
    if (e.tur === 'yavas') { yavas = Math.min(yavas, e.carpan); if (e.agir) { k.agir = Math.min(k.agir, e.carpan); k.atilma = Math.min(k.atilma, e.carpan); } }
    else if (e.tur === 'guclu') { k.hiz *= e.bonus; k.atis *= e.bonus; k.dolum *= e.bonus; k.cekme *= e.bonus; k.toparlanma *= e.bonus; }
    else if (e.tur === 'canPayi' || e.tur === 'toplandi') k.hiz *= e.hizKat;
    else if (e.tur === 'yakinGorus' || e.tur === 'bugu') k.gorus = Math.min(k.gorus, e.gorus);
    else if (e.tur === 'askida' || e.tur === 'boyaBagi') k.askida = k.atesKilidi = true; /* havada asılıyken silah susar */
    else if (e.tur === 'kivilcim') { k.hiz *= e.hizKat; k.hasarCarpan *= e.hasarKat; }
    else if (e.tur === 'kor') k.korluk = Math.max(k.korluk, (e.siddet ?? 1) * Math.min(1, e.kalan / korSonme(e.sure))); // önce tam kör, sonra görüş döner
  }
  k.hiz *= yavas;
  return k;
}

// Körlük: bakış açısı × uzaklık. 'acik' görüş hattı dışarıda hesaplanır. Dönen {sure, siddet} ya da null.
// Körlük = tam kör süre + açılma. Açılma 1 sn; tam süre 0,3 sn'nin altındaysa oranla kısalır. Açılma toplam süreden bulunur (ağdan ayrıca gitmez).
const ACILMA = 1, KISA = 0.3;
export const korSonme = (sure) => Math.max(0.01, Math.min(ACILMA, sure * ACILMA / (ACILMA + KISA)));
export const korTam = (e) => Math.max(0, e.kalan - korSonme(e.sure)); // kalan tam kör süre
export function korlukHesapla(goz, bakis, flasYeri, acik, f) {
  if (!acik) return null;
  const d = fark(flasYeri, goz), u = uz(d), aci = u < 0.2 ? 0 : derece(birim(d), bakis);
  const a = aci <= 50 ? 1 : aci <= 95 ? 1 - 0.65 * (aci - 50) / 45 : aci <= 125 ? 0.35 * (125 - aci) / 30 : 0; // arkası dönük: etkilenmez
  const m = u <= f.tam ? 1 : u >= f.uzak ? f.uzakCarpan : 1 - (1 - f.uzakCarpan) * (u - f.tam) / (f.uzak - f.tam);
  const sure = f.azami * a * m;
  return sure < 0.1 ? null : { sure: sure + Math.min(ACILMA, sure * ACILMA / KISA), siddet: Math.min(1, 0.4 + 0.6 * a * m) };
}
