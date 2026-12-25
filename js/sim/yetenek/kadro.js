// KADRO: 13 karakter ve bütün yeteneklerin sayıları. Denge ayarı yalnız bu dosyadan yapılır.
// Birimler: metre, saniye, can puanı. Başlangıç değerleri: replica/gpt-karakter-arastirmasi.md.
// '(bizim)' yazan sayı kaynakta yoktur, başlangıç önerisidir.
//
// Ortak alanlar: tur (yetenekler.js'teki işleyici) · kusanma · atma (tuştan çıkışa) · toparlanma · hak · fiyat (hak başına)
// bekleme (hak yenileme süresi) · oldurme (kaç leşte bir hak) · ulti (gereken puan) · aninda (kuşanmadan çalışır)
// ruh: kullanımda harcanan ruh sayısı (Yas) · sinirsiz: hak azalmaz, yalnız ruh harcar
// bedava: imzada raunt başında gelen hak (yoksa hepsi); kalanı 'fiyat' ile alınır · yeniKusanma: bırakılan ulti silahını yeniden ele alma
// hazirlik: temastan / süre bitiminden etkiye kadar bekleme · yonlendirirken: mermisi uçarken silah ve öbür yetenekler kilitli
// patlama: hasar [kenar, merkez], ic: tam hasarlı iç yarıçap, nesne: yetenek nesnelerine ve kristale hasar çarpanı
// alan: buyume: tam boya yayılma süresi (sürenin içinde) · sonme: sonunda merkeze daralma · tik: hasar kaç adımda bir
// Mermi hızı ve yerçekimi kaynaktaki atış sınıfından: hız ÷ 100 m/sn, yerçekimi çarpanı × HAREKET.yercekimi (20,4).
// Yuva kuralı (setKur uygular): C/Q krediyle alınır ve raunt içinde dolmaz. E (imza) kaynağının kuralını izler: bekleme (süreyle),
// oldurme (leşle) ya da ikisi de yoksa raunt içinde dolmaz. ozgun: kuralı kullanıcı tasarımı, kaynağa eşitlenmez.
// tekrar: elde tutarken aynı tuşa basınca ne olur ('iptal' | 'dondur' | 'onay').

export const ULTI_PUANI = { oldurme: 1, olum: 1, kurma: 1, cozme: 1, kure: 1 };
export const AZAMI_CAN = 100;
export const azamiCan = (o) => o.azamiCan ?? AZAMI_CAN; // o.azamiCan yalnız can hilesiyle vardır (js/sim/hile.js)

export const YETENEKLER = {
  // --- hareket
  atilma: {
    ad: 'İtki', tur: 'atilma', aninda: true, hak: 1, oldurme: 2, fiyat: 0,
    mesafe: 11, sure: 0.4, silahAcma: 0.15, kurulus: 0.4, hazirSure: 7.5,
    // İki basış (25.12 kullanıcı isteği): ilk basış hazırlar (kurulus sn), ikinci basış basılı yön tuşuna (yoksa bakışa) anında atar. Kuruluşta gelen ikinci basış kaybolmaz.
    // Okuma: oyuncunun etkilerinde 'atilmaHazir' {kalan, sure = kurulus + hazirSure}; olaylar atilmaHazir {oyuncu, kurulus, sure} · atilmaHazirBitti {oyuncu, neden: atildi|sure|iptal} · atılışta hareketBasladi.
  },
  dikeySicrama: { ad: 'Dikey Esinti', tur: 'dikeySicrama', aninda: true, hak: 1, fiyat: 150, yukseklik: 5, cikis: 0.6, toparlanma: 0.2 },
  hareketCapasi: { // yanında bekler (yonluFlas'ın üstündeki not); ikinci basış çapayı bakılan yere kurar
    ad: 'Hareket Çapası', tur: 'hareketCapasi', son: 'capa', aninda: true, hak: 1, fiyat: 200, toparlanma: 0.2, bekle: 8, mermi: { cekim: 0, r: 0.12, temas: 'patla' },
    menzil: 14, askiSure: 0.3, yerGecikme: 0.3, ivme: 70, azamiHiz: 22.5, ucusSure: 0.8, yanPay: 0.25, cikisCarpan: 0.6, // (bizim)
  },
  kisaIsinlanma: {
    ad: 'Kısa Geçit', tur: 'kisaIsinlanma', hak: 2, fiyat: 100, kusanma: 0.3, atma: 0.35, toparlanma: 0.35, menzil: 15, dusus: 6,
  },
  haritaIsinlanma: {
    ad: 'Uzak Geçit', tur: 'haritaIsinlanma', ulti: 7, kusanma: 0.5, toparlanma: 0.5, haritadan: true, hazirlik: 1.5, sure: 2.5, golgeCan: 1, golgeR: 0.4,
  },
  geriDonus: { ad: 'Geri Dönüş', tur: 'geriDonus', aninda: true, ulti: 7, toparlanma: 1, sure: 10, can: 100, birlesme: 2.4 },

  // --- patlayıcı ve ateş
  canta: {
    ad: 'Patlayan Çanta', tur: 'canta', aninda: true, hak: 2, fiyat: 200, atma: 0.02, toparlanma: 0.35, ardisik: 0.1, omur: 3, kurulma: 1.5, can: 20, // ardisik: patlatınca ikinci çanta bu kadar sonra atılabilir (silaha dönüş yine toparlanma)
    mermi: { hiz: 16.5, cekim: 14.3, r: 0.12, temas: 'yapis' },
    // azamiDikey: patlamanın çıkarabileceği en yüksek yukarı hız (m/sn); yatay hız sınırsız birikir
    patlama: { r: 5, ic: 2, hasar: [15, 50], kendine: 0, dosta: 0, itme: 9, itmeR: 9, itmeTam: 3, dikeyPay: 0.8, tusPay: 0.7, itmeBaskasi: 0.5, azamiDikey: 13 }, miras: 0.8, ultiyle: true, // itmeR: kendini itme alanı (hasar alanından geniş) · dikeyPay: itişin en az bu kadarı yukarı · ultiyle: ulti elden düşmeden atılır · itmeTam: bu uzaklığa dek tam kuvvet · miras: havada atılan çantanın aldığı oyuncu hızı payı
  },
  roketatar: {
    ad: 'Barut Topu', tur: 'roketatar', ulti: 8, kusanma: 0.55, atma: 0.05, toparlanma: 0.35, kusanincaHarca: true, pencere: 10, geriTepme: 8,
    mermi: { hiz: 38, cekim: 0, r: 0.15, temas: 'patla', omur: 6, oyuncuyaCarpar: true },
    patlama: { r: 7, ic: 4, hasar: [30, 150], nesne: 10, kendine: 0.35, oldurmez: true, dosta: 0, itme: 16, itmeTam: 3.5, tusPay: 0.6, itmeBaskasi: 0.6, azamiDikey: 14.5 }, // yere vurunca sahibini ~7 m fırlatır; canını alır ama öldürmez
  },
  parcaliBomba: {
    ad: 'Parçalı Çekirdek', tur: 'firlat', son: 'parcali', hak: 1, oldurme: 2, fiyat: 250, kusanma: 0.45, atma: 0.04, toparlanma: 0.45,
    hiz: [18, 6.3], mermi: { cekim: 6.1, r: 0.12, temas: 'sek', sekme: 0.4, surtunme: 0.75, omur: 1 }, // 1 sn: havadayken patlar (24.12 kullanıcı isteği)
    patlama: { r: 5.5, ic: 2.5, hasar: [1, 55], kendine: 1, dosta: 0, itme: 0 },
    alt: { adet: 4, r: 5.25, hiz: [2.4, 3.8], yukari: [5.5, 6.3], yukariFark: 1.1, cekim: 14, yerPay: 0.7, omur: [3, 0] }, // saçılıp yükselir, aşağı düşer, yere yerPay kala patlar; yukariFark: her parça bir öncekinden bu kadar hızlı çıkar, sırayla patlarlar
  },
  takipRobotu: {
    ad: 'Sürgün', tur: 'takipRobotu', aninda: true, hak: 1, fiyat: 300, atma: 0.04, toparlanma: 0.35, // tek basış: robot hemen yere iner
    robot: { can: 60, sure: 5, kurulma: 0.1, sonAn: 1, sonEk: 2.5, hiz: 5, kovaHiz: 8.5, r: 0.28, boy: 0.5, koni: 50, menzil: 15, sicramaUzak: 2.5, sicramaSure: 0.35 },
    patlama: { r: 6, ic: 2, hasar: [30, 80], nesne: 2.5, kendine: 0, dosta: 0, itme: 0 },
  },
  atesKuresi: {
    ad: 'Köz Topu', tur: 'firlat', son: 'ates', hak: 1, fiyat: 200, kusanma: 0.45, atma: 0.04, toparlanma: 0.45,
    hiz: [18, 6.3], mermi: { cekim: 6.1, r: 0.15, temas: 'zemin', sekme: 0.25, surtunme: 0.6, omur: 1.5 },
    alan: { r: 4.5, sure: 5, buyume: 0.75, hasar: 60, kendine: 1, dosta: 1 },
  },
  yakiciBomba: {
    ad: 'Yakıcı Bomba Atar', tur: 'firlat', son: 'ates', hak: 1, fiyat: 250, kusanma: 0.55, atma: 0.08, toparlanma: 0.45,
    hiz: [29, 29], mermi: { cekim: 9.2, r: 0.12, temas: 'zemin', zeminSekme: 2, sekme: 0.15, surtunme: 0.5, omur: 5 },
    alan: { r: 4.5, sure: 10, buyume: 1, hasar: 60, kendine: 1, dosta: 1 },
  },
  atesDuvari: {
    ad: 'Alev Hattı', tur: 'atesDuvari', hak: 1, fiyat: 150, kusanma: 0.45, atma: 0.15, toparlanma: 0.4,
    alan: { uzunluk: 21, hiz: 28, donus: 4, aralik: 0.5, tirman: 2.6, sure: 10, hasar: 30, kalinlik: 0.5, yukseklik: 4, kendine: 0, dosta: 1 }, // dosta: takım arkadaşı hasar çarpanı (düşmanla aynı)
  },
  yorungeSaldirisi: {
    ad: 'Yörünge Mührü', tur: 'yorungeSaldirisi', ulti: 8, kusanma: 0.74, toparlanma: 1, haritadan: true, menzil: 60,
    alan: { r: 9, gecikme: 2, sure: 3.75, sonme: 0.75, hasar: 133.33, tik: 9, nesne: 1, kendine: 1, dosta: 1 },
  },
  enerjiBicaklari: {
    ad: 'Yörünge Kesicileri', tur: 'enerjiBicaklari', ulti: 8, kusanma: 1.02, yeniKusanma: 0.5, kusanincaHarca: true, adet: 5, atisArasi: 0.167,
    hasar: { kafa: 150, govde: 50, bacak: 42 }, menzil: 80, topluAra: 0.45, topluDusus: [12, 28, 0.6], // toplu atış: sonra bekleme; 12-28 m arası hasar %60'a iner
    // Tekli atış HER hareket durumunda sıfır sapmayla nişangâha gider. Toplu atışın deseni sabittir: [sola, yukarı] derece.
    desen: [[0, 0], [2.4, 0.5], [-2.4, 0.5], [1.3, -1.4], [-1.3, -1.4]],
  },

  // --- görüş
  kavisliDuman: {
    ad: 'Kıvrık Duman', tur: 'firlat', son: 'duman', aninda: true, hak: 2, fiyat: 200, atma: 0.08, toparlanma: 0.25,
    hiz: [29, 29], mermi: { cekim: 0, r: 0.15, temas: 'patla', omur: 2, serbestCekim: 9.2, kavis: { kip: 'tus', donus: 4 } },
    alan: { r: 3.35, sure: 3.75, buyume: 0.6, icGorus: 1.5 },
  },
  haritaDumani: {
    ad: 'Taktik Duman', tur: 'haritaDumani', hak: 3, bedava: 1, fiyat: 100, kusanma: 0.4, toparlanma: 0.4, haritadan: true,
    menzil: 55, gokten: 3.2, silmeUzak: 1.8, inis: 1, /* gokten: zeminden bu kadar yükseğe dek ilk yüzeye oturur (sandık üstü = tek yönlü, zemin = yatık) */ alan: { r: 4.15, sure: 19.25, icGorus: 1.5 },
  },
  golgeDumani: {
    ad: 'Uzak Gölge', tur: 'golgeDumani', hak: 2, bedava: 1, bekleme: 40, fiyat: 150, kusanma: 0.4, atma: 0.1, toparlanma: 0.45, tekrar: 'onay',
    uzak: [5, 80], uzakBas: 15, uzakHiz: 18, ucusHiz: 64, acilma: 1, alan: { r: 4.1, sure: 15, kabuk: true },
  },
  // VEKTÖR'ün dört yeteneği (C, Q, E, X) iki basıştır (25.12 kullanıcı isteği). İlk basış: hak harcanır, cisim sol omzun yanında 'bekle' sn durur, silah elde kalır.
  // İkinci basış: Q / E / X nişangâha fırlar, tuş (ya da sağ tık) basılı tutuldukça fareyi izler (kavis 'tut'), bırakınca düz gider; C'de çapa kurulur. Süre dolarsa cisim söner, hak yanar.
  // GÖRSEL OKUMA (host ve konukta aynı): yanında bekliyor = oyuncunun etkilerinde {tur: 'yanindaHazir', anahtar: yuva 'C'|'Q'|'E'|'X', kalan, sure}.
  //   Cismin kendisi w.mermiler'de {bekleyen: true, yuva, sahip, son: 'capa'|'flas'|'cekim'|'kaldir', x, y, z}; yeri yaninaYer() (yetenekler.js) ile sahibin gözünden her adım bulunur.
  //   Olaylar: yanindaHazir {oyuncu, yuva, yetenek, sure, mermi, ornek} · yanindaBitti {oyuncu, yuva, mermi, neden: 'atildi' (fırladı / çapa kuruldu) | 'sure' | 'iptal'} · fırlarken ayrıca mermiYon {mermi, x..vz, firladi: true}.
  //   Uçan cisim aynı mermi no'sunu taşır, bekleyen: false olur; bitişi mermiCarpti. Yüzeye değince mermiYon hız 0 ile durur, 'hazirlik' sonra patlar.
  yonluFlas: {
    ad: 'Süzgeç Çekirdeği', tur: 'yonluCekirdek', son: 'flas', aninda: true, hak: 1, fiyat: 250, toparlanma: 0.35,
    bekle: 8, hiz: 18, hazirlik: 0.5, omur: 2.5, /* + hazirlik = en geç 3 sn */ mermi: { cekim: 0, r: 0.12, temas: 'patla', kavis: { kip: 'tut', donus: 5 } },
    flas: { azami: 3, tam: 12, uzak: 45, uzakCarpan: 0.35 },
  },
  kavisliFlas: {
    ad: 'Göz Yakan', tur: 'kavisliFlas', son: 'flas', hak: 2, bedava: 1, oldurme: 2, fiyat: 250, kusanma: 0.4, atma: 0.1, toparlanma: 0.35,
    hiz: 15, donus: 2.9, mermi: { cekim: 0, r: 0.12, temas: 'dur', omur: 0.6 },
    flas: { azami: 3, tam: 12, uzak: 45, uzakCarpan: 0.35 },
  },
  karanlikDalga: {
    ad: 'Karanlık Dalga', tur: 'karanlikDalga', hak: 1, fiyat: 250, kusanma: 0.45, atma: 0.12, toparlanma: 0.4,
    alan: { hiz: 20, uzunluk: 25, r: [1.6, 4.3], etkiSure: 3, gorus: 7 },
  },

  // --- alan ve denetim
  gucAlani: {
    ad: 'Hız Vericisi', tur: 'firlat', son: 'guc', aninda: true, hak: 1, fiyat: 200, atma: 0.1, toparlanma: 0.7,
    hiz: [16.5, 16.5], mermi: { cekim: 14.3, r: 0.15, temas: 'zemin', sekme: 0.2, surtunme: 0.6, omur: 5 },
    alan: { r: 6, sure: 12, bonus: 1.1, kalici: 4 },
  },
  yavaslatma: {
    ad: 'Ağır Kristal', tur: 'firlat', son: 'yavas', hak: 2, fiyat: 200, kusanma: 0.35, atma: 0.04, toparlanma: 0.35,
    hiz: [18, 9], mermi: { cekim: 20.4, r: 0.15, temas: 'zemin', sekme: 0.45, surtunme: 0.8, omur: 5 },
    alan: { r: 5.5, sure: 8.75, carpan: 0.4, kalinti: 0.6, kurulma: 0.5 }, // kurulma: yere değince çatlar, 0,5 sn sonra yavaşlatır · kalinti: alandan çıkınca bu kadar sürer
  },
  kristalDuvar: {
    ad: 'Kehribar Set', tur: 'kristalDuvar', hak: 1, fiyat: 300, kusanma: 0.5, atma: 0.2, toparlanma: 0.45, tekrar: 'dondur', menzil: 15,
    alan: { parca: 4, genislik: 2.6, kalinlik: 1.5, yukseklik: 3, can: 400, gucluCan: 600, guclenme: 2, sure: 40, curume: 35, buyume: 1.35 },
  },
  cekimCekirdegi: {
    ad: 'Girdap', tur: 'yonluCekirdek', son: 'cekim', aninda: true, hak: 1, oldurme: 2, fiyat: 250, toparlanma: 0.35,
    bekle: 8, hiz: 18, hazirlik: 0.8, omur: 3, mermi: { cekim: 0, r: 0.15, temas: 'patla', kavis: { kip: 'tut', donus: 5 } }, // değdiği yerde durur, sonra çeker
    cekim: { r: 6, hiz: 13, sure: 0.6, carpmaHiz: 3, sersem: 3.5 },
  },
  havayaKaldirma: {
    ad: 'Askı Küresi', tur: 'havayaKaldirma', son: 'kaldir', aninda: true, ulti: 8, toparlanma: 0.5,
    bekle: 10, hiz: 9, omur: 2, mermi: { cekim: 0, r: 0.3, temas: 'patla', oyuncuyaCarpar: true, kavis: { kip: 'tut', donus: 2.6 } }, // uçarken tuşa yeniden basmak patlatır; güdüm sağ tıkla da sürer
    kaldirma: { r: 7, sure: 6, yukseklik: 2.2 },
  },

  // --- destek
  iyilestirme: {
    ad: 'Onarım', tur: 'iyilestirme', hak: 1, bekleme: 45, fiyat: 250, kusanma: 0.35, atma: 0.2, toparlanma: 0.45, menzil: 14, koni: 6, can: 100, sure: 5,
  },
  diriltme: { ad: 'Yeniden Doğuş', tur: 'diriltme', ulti: 7, kusanma: 0.8, atma: 0.3, toparlanma: 1, menzil: 12, koni: 10, sure: 3.3, can: 100 },

  // --- bilgi ve gizlenme (Perde)
  yanki: {
    ad: 'Yankı', tur: 'yanki', hak: 2, fiyat: 150, kusanma: 0.4, atma: 0.1, toparlanma: 0.3,
    kopya: { can: 1, sure: 6, hiz: 5.4, adimBoyu: 2.15 },
  },
  aynaKirigi: {
    ad: 'Ayna Kırığı', tur: 'aynaKirigi', hak: 1, fiyat: 200, kusanma: 0.45, atma: 0.04, toparlanma: 0.3, can: 20,
    mermi: { hiz: 20, cekim: 8, r: 0.08, temas: 'yapis' },
    bakis: { sure: 3, koni: 45, menzil: 45, isaretSure: 4.5 },
  },
  nabiz: {
    ad: 'Nabız', tur: 'nabiz', aninda: true, hak: 1, bekleme: 40, fiyat: 0, atma: 0.2, toparlanma: 0.3,
    alan: { r: 20, sure: 1, isaretSure: 3, hizPayi: 1.1 }, // hizPayi: yürüyüş hızının bu katından hızlıysa 'koşuyor'
  },
  perdeAlani: {
    ad: 'Perde', tur: 'perdeAlani', ulti: 7, kusanma: 0.8, atma: 0.3, toparlanma: 0.5, menzil: 30,
    // süre = taban + (kişi − 1) × kisiBasi, [enAz, enCok] arasında. Yönü tersine çevirmek için kisiBasi artı yapılır.
    alan: { r: 8, sure: { taban: 10, kisiBasi: -1, enAz: 6, enCok: 14 }, belirme: 0.5, hasarBelirme: 1, titremeUzak: 4 },
  },

  // --- ruh (Yas). tasma: 100'ü aşan can geçici kalkana döner {sinir: en çok, bekle: sönme gecikmesi sn, sonme: puan/sn}
  agit: {
    ad: 'Ağıt', tur: 'firlat', son: 'agit', hak: 2, fiyat: 200, ruh: 1, kusanma: 0.45, atma: 0.04, toparlanma: 0.35,
    hiz: [18, 9], mermi: { cekim: 20.4, r: 0.12, temas: 'patla', omur: 6 },
    alan: { r: 5, sure: 5, carpan: 0.7 },
  },
  sonNefes: { ad: 'Son Nefes', tur: 'sonNefes', aninda: true, hak: 1, fiyat: 250, ruh: 1, atma: 0.3, toparlanma: 0.4, sure: 3, menzil: 25, isaretSure: 4.5, goz: 1.5 },
  ruhIcme: {
    ad: 'Ruh İçme', tur: 'ruhIcme', aninda: true, hak: 1, sinirsiz: true, fiyat: 0, ruh: 1, atma: 0.2, toparlanma: 0.2,
    can: 50, sure: 3, tasma: { sinir: 25, bekle: 10, sonme: 5 },
  },
  mezarCagrisi: {
    ad: 'Mezar Çağrısı', tur: 'mezarCagrisi', ulti: 7, kusanma: 0.5, atma: 0.2, toparlanma: 0.4, tekrar: 'onay',
    uzak: [3, 30], uzakBas: 10, uzakHiz: 14, // ilk mezar oyuncunun seçtiği yerde yükselir: bakış yönünde ileri itilir / geri çekilir
    menzil: 30, r: 4, azami: 10, carpan: 0.75, isaretSure: 0.3, // süresiz: Yas ölene ya da raunt bitene dek; azami: aynı anda en çok mezar
    toplamaCan: 25, tasma: { sinir: 25, bekle: 10, sonme: 5 },
  },

  // --- omurga (Omurgakıran; kurallar omurgakiran.js'te)
  kucukYoldas: {
    ad: 'Küçük Yoldaş', tur: 'kucukYoldas', aninda: true, hak: 1, fiyat: 300, atma: 0.3, toparlanma: 0.3,
    // menzil: sahibinden en çok uzaklık · hasar: silah hasarının payı · koni: yarım açı · yayilim × ve + derece: sahibinden biraz kötü isabet (bizim)
    yoldas: { can: 60, menzil: 6, hasar: 0.25, tepki: 0.45, olcek: 0.55, boy: 1, goz: 0.89, r: 0.25, hiz: 6.8, yakin: 1.5, sakliSure: 0.6, gorus: 45, koni: 90, yayilim: 1.3, yayilimEk: 0.4 },
  },
  tepeBakisi: {
    ad: 'Tepe Bakışı', tur: 'tepeBakisi', aninda: true, hak: 1, fiyat: 250, toparlanma: 0.2,
    yukselme: 0.6, bakis: 2.5, inis: 0.6, haritaSure: 2, yukseklik: 45, // yukseklik: kamera önerisi (bizim)
  },
  donma: { ad: 'Donma', tur: 'donma', aninda: true, hak: 1, oldurme: 2, fiyat: 0, toparlanma: 0.05, sure: 2, silahKilidi: 0.3 },
  omurgaKiran: { ad: 'Omurga Kıran', tur: 'omurgaKiran', ulti: 8, pasif: true, uyari: 1, esik: { enAz: 2, oran: 0.5, enAzDusman: 3 } }, // pasif: tuşla kullanılmaz

  // --- biçimler (Tebdil; kurallar tebdil.js'te). donusum: dönüşme süresi (ateş, yetenek ve Nova işlemi yok) · cikis: insan hâline dönünce silah çekme
  // etki: biçim sürerken sahibinin üstünde duran etkinin değerleri
  kivilcimKosusu: {
    ad: 'Kıvılcım Koşusu', tur: 'bicim', bicim: 'kivilcim', aninda: true, hak: 1, fiyat: 200, donusum: 0.5, sure: 5, cikis: 0.6,
    etki: { hizKat: 1.6, hasarKat: 0.5, sesMenzil: 45 }, // sesMenzil: ayak sesi bu kadar uzaktan duyulur (olağan koşu 30; bizim)
  },
  izSuren: {
    ad: 'İz Süren', tur: 'bicim', bicim: 'izSuren', aninda: true, hak: 1, bekleme: 40, fiyat: 0, donusum: 0.5, sure: 6, cikis: 0.6,
    yenile: 0.5, nokta: 1, // yol kaç saniyede bir yenilenir · çizgi noktalarının arası (m)
  },
  gulle: {
    ad: 'Gülle', tur: 'bicim', bicim: 'gulle', aninda: true, hak: 1, fiyat: 250, donusum: 0.4, sure: 3, cikis: 0.6,
    etki: { hiz: 12, donus: 120, dik: 0.7 }, // donus: derece/sn · dik: hızının bu payını duvarda yitirirse durur (yaklaşık 45 derece; bizim)
    elektrik: { r: 3, hasar: 15 }, carpma: { hasar: 30, sersem: 5, ara: 1, temas: 0.85, itme: 6, yanItme: 4, yukari: 2 }, // itme sayıları (bizim)
  },
  azman: { ad: 'Son Kılık', tur: 'bicim', bicim: 'azman', aninda: true, ulti: 7, donusum: 0.8, etki: { r: 15 } }, // süresiz; r: susturma alanı

  // --- elektrik (Çakın; kurallar cakin.js'te)
  akimKoridoru: {
    ad: 'Akım Koridoru', tur: 'akimDuvari', aninda: true, hak: 1, fiyat: 300, atma: 0.1, toparlanma: 0.3,
    alan: { uzunluk: 46.5, hiz: 42, aralik: 0.5, tirman: 2.6, sure: 5, yukseklik: 4.5, ara: 2.6, bas: 1.2 }, // ara: hattın oyuncudan yana uzaklığı · hiz, yukseklik, ara (bizim)
  },
  sekenSarj: {
    ad: 'Seken Şarj', tur: 'firlat', son: 'sarsinti', aninda: true, hak: 1, fiyat: 200, atma: 0.08, toparlanma: 0.3,
    hiz: [24, 24], mermi: { cekim: 16, r: 0.14, temas: 'sek', sekme: 0.5, surtunme: 0.86, omur: 3 }, // iki temasın ikisi de zemini işaretler
    alan: { r: 5, gecikme: 1, sure: 0.35, sersem: 5, yuk: 2.6 }, // sersem süresi, yuk (bizim)
  },
  simsekKosu: {
    ad: 'Şimşek Koşu', tur: 'simsekKosu', hak: 2, bekleme: 5, oldurme: 2, fiyat: 0, hiz: 12, enAzPil: 4, tut: 0.25, // hak: kayma hakkı; koşu yalnız pil harcar · tut: bundan uzun basış bırakınca biter
    kayma: { sure: 0.7, hiz: [18, 12], cikis: 12, zipla: 0.85, tampon: 0.25, kalkis: 0.15, donus: 1.2 }, // kalkis: son bu kadar sn'de doğrulur · donus: kavis (rad/sn)
    // ortalama 15 m/sn × 0,7 sn = 10,5 m · iki hak; bekleme: biri 5 sn'de kendiliğinden dolar · kayma bitince koşu sürer (kayarken ateş edilmediyse)
  },
  canliHat: {
    ad: 'Canlı Hat', tur: 'canliHat', ulti: 8, kusanma: 0.333, yeniKusanma: 0.333, kusanincaHarca: true, surekli: true, pencere: 10, toparlanma: 0.25,
    tik: 0.1, menzil: 100, hasar: { kafa: 45, govde: 28, bacak: 20 }, // gövdeye saniyede 280: tam kalkanlı ~0,5 sn (bizim)
  },

  // --- tütsü (Tütsü; kurallar tutsu.js'te)
  canPayi: { ad: 'Can Payı', tur: 'canPayi', aninda: true, hak: 1, fiyat: 200, atma: 0, toparlanma: 0.2, firsat: 10, can: 50, sure: 10, hizKat: 1.15 }, // firsat: düşman öldükten sonra kullanılabildiği süre
  curutenTutsu: {
    ad: 'Çürüten Tütsü', tur: 'firlat', son: 'curume', hak: 1, fiyat: 250, kusanma: 0.5, atma: 0.04, toparlanma: 0.45,
    hiz: [18, 6.3], hazirlik: 0.75, mermi: { cekim: 9.2, r: 0.12, temas: 'patla', omur: 4 },
    curume: { r: 4, can: 90, hiz: 120, sure: 5, donus: 1 }, // donus: son bu kadar saniyede alınan can geri akar
  },
  buhur: {
    ad: 'Buhur Perdesi', tur: 'haritaDumani', hak: 2, bedava: 1, bekleme: 40, fiyat: 150, kusanma: 0.5, toparlanma: 0.6, haritadan: true,
    menzil: 60, gokten: 3.2, silmeUzak: 1.8, inis: 1, alan: { r: 4, sure: 14, icGorus: 1.5 },
  },
  kullerden: { ad: 'Küllerden Dönüş', tur: 'kullerden', aninda: true, ulti: 8, atma: 0, toparlanma: 0.1, kararSure: 4, kalkis: 0.4, can: 100, hayalet: 2, borc: 12 }, // kararSure: ölümden sonra basılabildiği süre (bizim)
};

export const PASIFLER = {
  suzulme: { ad: 'Hava Freni', azamiDusus: 1.6 },
  atesIyilesme: { ad: 'Isı Emilimi', hiz: 6.25, sinir: 50, kalici: 8 },
  uzaktanAlma: { ad: 'Uzak El', menzil: 37, koni: 9, alma: 1.05, bekleme: 30, turler: ['silah', 'bomba', 'kapi', 'salter'] },
  izBirakmaz: { ad: 'İz Bırakmaz', isaretCarpan: 0.5 },
  yirtici: { ad: 'Yırtıcı', bicakHiz: 1.3 },
  pil: { ad: 'Canlı Pil', azami: 100, harcama: 6.25, dolum: 1.667 }, // Çakın: yalnız koşu harcar
  sonBuhur: { ad: 'Ardında Kalan Koku', sure: 10, dumanSure: 6 }, // Tütsü: öldükten sonra 'sure' boyunca duman kurar, o duman kısa sürer
  // menzil: ölüm bu uzaklıktaysa ruh kalır · dokunma: üstünden geçme · bakisMenzil/koni: F ile uzaktan
  ruhHasadi: { ad: 'Ruh Hasadı', menzil: 20, sure: 4, dokunma: 1.5, bakisMenzil: 12, koni: 10, yukseklik: 0.9, azami: 4, bas: 1 },
};

// Dağıtım (24.12, kullanıcı kararı; 23.12'deki karışık dağıtımın yerine): her karakterin dört yeteneği esinlendiği setle aynı işi yapar, ad ve görünüş bizimdir.
// C ve Q krediyle, E imza (ilk hakkı bedava), X puanla.
export const KARAKTERLER = {
  poyraz: { ad: 'Poyraz', rol: 'Hava hareketliliği', pasif: 'suzulme', C: 'kavisliDuman', Q: 'dikeySicrama', E: 'atilma', X: 'enerjiBicaklari' },
  kor: { ad: 'Kor', rol: 'Ateş ve parlama', pasif: 'atesIyilesme', C: 'atesDuvari', Q: 'atesKuresi', E: 'kavisliFlas', X: 'geriDonus' },
  fitil: { ad: 'Fitil', rol: 'Patlayıcı', pasif: null, C: 'takipRobotu', Q: 'canta', E: 'parcaliBomba', X: 'roketatar' },
  vektor: { ad: 'Vektör', rol: 'Telekinezi', pasif: 'uzaktanAlma', C: 'hareketCapasi', Q: 'yonluFlas', E: 'cekimCekirdegi', X: 'havayaKaldirma' },
  esik: { ad: 'Eşik', rol: 'Gölge ve ışınlanma', pasif: null, C: 'kisaIsinlanma', Q: 'karanlikDalga', E: 'golgeDumani', X: 'haritaIsinlanma' },
  maresal: { ad: 'Mareşal', rol: 'Gökten destek', pasif: null, C: 'gucAlani', Q: 'yakiciBomba', E: 'haritaDumani', X: 'yorungeSaldirisi' },
  mercan: { ad: 'Mercan', rol: 'Savunma ve şifa', pasif: null, C: 'kristalDuvar', Q: 'yavaslatma', E: 'iyilestirme', X: 'diriltme' },
  perde: { ad: 'Perde', rol: 'Öncü', pasif: 'izBirakmaz', C: 'yanki', Q: 'aynaKirigi', E: 'nabiz', X: 'perdeAlani' },
  yas: { ad: 'Yas', rol: 'Ruh emici düellocu', pasif: 'ruhHasadi', C: 'agit', Q: 'sonNefes', E: 'ruhIcme', X: 'mezarCagrisi' },
  omurgakiran: { ad: 'Omurgakıran', rol: 'Avcı', pasif: null, C: 'kucukYoldas', Q: 'tepeBakisi', E: 'donma', X: 'omurgaKiran' },
  tebdil: { ad: 'Azman', rol: 'Kılık değiştiren', pasif: 'yirtici', C: 'gulle', Q: 'kivilcimKosusu', E: 'izSuren', X: 'azman' }, // görünen ad Azman (kullanıcı 23.12); iç kimlik 'tebdil', ulti görünen adı 'Son Kılık'
  cakin: { ad: 'Çakın', rol: 'Elektrikli koşucu', pasif: 'pil', C: 'akimKoridoru', Q: 'sekenSarj', E: 'simsekKosu', X: 'canliHat' },
  tutsu: { ad: 'Tütsü', rol: 'Duman ustası', pasif: 'sonBuhur', C: 'canPayi', Q: 'curutenTutsu', E: 'buhur', X: 'kullerden' },
};

// Karakter adı ya da deneme paneli için serbest set ({pasif, C, Q, E, X}) -> yuva tanımları
export function setKur(k) {
  const s = typeof k === 'string' ? KARAKTERLER[k] : k;
  if (!s) throw new Error('Bilinmeyen karakter: ' + k);
  const c = { pasif: s.pasif ? { id: s.pasif, ...PASIFLER[s.pasif] } : null };
  for (const y of ['C', 'Q', 'E', 'X']) if (s[y]) {
    if (!YETENEKLER[s[y]]) throw new Error('Bilinmeyen yetenek: ' + s[y]);
    const t = c[y] = { id: s[y], ...YETENEKLER[s[y]] };
    if (y === 'E') { t.bedava ??= t.hak; if (!(t.bedava < t.hak)) t.fiyat = 0; } else { delete t.bekleme; delete t.oldurme; delete t.bedava; }
  }
  return c;
}
for (const id of ['yanki', 'aynaKirigi', 'nabiz', 'perdeAlani', 'agit', 'sonNefes', 'ruhIcme', 'mezarCagrisi', 'kucukYoldas', 'tepeBakisi', 'donma', 'omurgaKiran', 'kivilcimKosusu', 'izSuren', 'gulle', 'azman', 'akimKoridoru', 'sekenSarj', 'simsekKosu', 'canliHat', 'canPayi', 'curutenTutsu', 'buhur', 'kullerden']) YETENEKLER[id].ozgun = true;

export function perdeSuresi(f, kisi) {
  return Math.max(f.enAz, Math.min(f.enCok, f.taban + (Math.max(1, kisi) - 1) * f.kisiBasi));
}
