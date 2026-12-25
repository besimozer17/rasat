// KADRO: 19 karakter ve bütün yeteneklerin sayıları. Denge ayarı yalnız bu dosyadan yapılır.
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
    mesafe: 13.5, sure: 0.4, silahAcma: 0.15, kurulus: 0.4, hazirSure: 7.5,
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
    ad: 'Patlayan Çanta', tur: 'canta', aninda: true, hak: 2, fiyat: 200, atma: 0, toparlanma: 0.35, ardisik: 0.02, omur: 3, kurulma: 1.5, can: 20, // ardisik: patlatınca ikinci çanta bu kadar sonra atılabilir (silaha dönüş yine toparlanma)
    mermi: { hiz: 16.5, cekim: 14.3, r: 0.12, temas: 'yapis' },
    // azamiDikey: patlamanın çıkarabileceği en yüksek yukarı hız (m/sn); yatay hız sınırsız birikir
    patlama: { r: 5, ic: 2, hasar: [15, 50], kendine: 0, dosta: 0, itme: 9, itmeR: 9, itmeTam: 3, dikeyPay: 0.8, tusPay: 0.7, itmeBaskasi: 0.5, azamiDikey: 13 }, miras: 0.8, ultiyle: true, // itmeR: kendini itme alanı (hasar alanından geniş) · dikeyPay: itişin en az bu kadarı yukarı · ultiyle: ulti elden düşmeden atılır · itmeTam: bu uzaklığa dek tam kuvvet · miras: havada atılan çantanın aldığı oyuncu hızı payı
  },
  roketatar: {
    ad: 'Barut Topu', tur: 'roketatar', ulti: 8, kusanma: 0.55, atma: 0.03, toparlanma: 0.35, kusanincaHarca: true, pencere: 10, geriTepme: 8,
    mermi: { hiz: 38, cekim: 0, r: 0.15, temas: 'patla', omur: 6, oyuncuyaCarpar: true },
    patlama: { r: 9, ic: 5, hasar: [30, 150], nesne: 10, kendine: 0.35, oldurmez: true, dosta: 0, itme: 16, itmeR: 11, itmeTam: 5, dikeyPay: 0.75, tusPay: 0.6, itmeBaskasi: 0.6, azamiDikey: 14.5 }, // yere vurunca sahibini ~7 m fırlatır; 5 m öteye sıkınca da havaya kaldırır (dikeyPay); canını alır ama öldürmez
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
    hasar: { kafa: 150, govde: 50, bacak: 42 }, menzil: 80, topluAdet: 3, seriArasi: 0.085, topluAra: 0.35, topluDusus: [12, 28, 0.6], // sağ tık: sol, sağ, sol elle 3 kesici, sonra kalan 2 · seriArasi: iki el arası · topluAra: seri bitince bekleme; 12-28 m arası hasar %60'a iner
    // Tekli atış HER hareket durumunda sıfır sapmayla nişangâha gider. Toplu atışın deseni sabittir: [sola, yukarı] derece.
    desen: [[1.2, 0], [-1.2, 0], [0, 0]], desen2: [[0.8, 0], [-0.8, 0]], // atış sırasıyla: sol el, sağ el, ortaya sol el
  },

  // --- görüş
  kavisliDuman: {
    ad: 'Kıvrık Duman', tur: 'firlat', son: 'duman', aninda: true, hak: 2, fiyat: 200, atma: 0.08, toparlanma: 0.25,
    hiz: [29, 29], mermi: { cekim: 0, r: 0.15, temas: 'patla', omur: 2, serbestCekim: 9.2, kavis: { kip: 'tus', donus: 4 } },
    alan: { r: 3.35, sure: 4.75, buyume: 0.4, icGorus: 1.5 }, // dumanı at, içine atıl, saklan: varınca kapanmış olur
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
    cekim: { r: 6, hiz: 13, sure: 0.75, carpmaHiz: 3, sersem: 3.5 },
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
    elektrik: { r: 3, hasar: 15 }, carpma: { hasar: 30, sersem: 5, ara: 1, temas: 1.9, itme: 6, yanItme: 4, yukari: 2 }, // itme sayıları (bizim)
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

  // --- yıldırım (Yıldıray; kurallar yildiray.js'te)
  yildirimTopu: {
    ad: 'Yıldırım Topu', tur: 'yildirimTopu', aninda: true, hak: 1, fiyat: 250, atma: 0.08, toparlanma: 0.25,
    hiz: 24, gudumHiz: 5, donusHiz: 30, menzil: 26, hasar: 35, isaretSure: 1.5, mermi: { cekim: 0, r: 0.4, omur: 5 }, // iki yönde de vurursa 70: tek başına öldürmez
  },
  gokInisi: {
    ad: 'Gök İnişi', tur: 'gokInisi', hak: 1, fiyat: 250, kusanma: 0.4, atma: 0.35, toparlanma: 0.1, silahAcma: 0.45, menzil: 22, // atma: kalkıştan önce yerde ve vurulabilir · silahAcma: inişten sonra
    ucus: 0.85, yukseklik: 16, alan: { r: 5, sersem: 2.25 },
  },
  simsekAdimi: { ad: 'Şimşek Adımı', tur: 'simsekAdimi', aninda: true, hak: 1, oldurme: 2, fiyat: 0, atma: 0, toparlanma: 0.05, mesafe: 14, sure: 0.14, tirman: 4.4, tirmanHiz: 45 }, // İtki 13,5 m'yi 0,4 sn'de alır, bu anlık ama hazırlıksız yöne · tirman: önündeki engelin / balkonun üstüne (m)
  firtina: {
    ad: 'Fırtına', tur: 'firtina', ulti: 8, kusanma: 0.5, toparlanma: 0.5, haritadan: true, menzil: 45,
    alan: { r: 8, gecikme: 1, gecikmeli: true, sure: 5, aralik: 0.2, vurus: { r: 1.7, uyari: 0.6, hasar: [35, 60] } }, // gecikme: gök kararır · hasar: [kenar, merkez]
  },

  // --- ipek kordon (Sarkaç; kurallar sarkac.js'te)
  dugum: { // hasarsız: düştüğü yerde 4 m'lik halka açılır, 0,4 sn sonra içindeki HERKESİ ortaya çekip bağlar; bağlanan nişan alıp ateş edebilir
    ad: 'Düğüm', tur: 'firlat', son: 'dugum', hak: 2, fiyat: 250, kusanma: 0.35, atma: 0.04, toparlanma: 0.35,
    hiz: [20, 12], mermi: { cekim: 18, r: 0.14, temas: 'patla', omur: 5, oyuncuyaCarpar: true }, // yukarı atılınca da kavisle iner: en çok ~23 m · ikinci hız: sağ tık, kısa
    alan: { r: 4, gecikme: 0.4, hiz: 24, yuk: 2.5, cek: 13, ara: 0.9, tut: 2 }, // gecikme: halka görünür, kaçılır · cek: ortaya çekiş hızı · ara: ortaya bu kadar kala durur · tut: bağlı kalma
  },
  gergi: {
    ad: 'Gergi', tur: 'gergi', hak: 2, fiyat: 200, kusanma: 0.4, atma: 0.12, toparlanma: 0.4, menzil: 16, uzun: [1.2, 14], tutma: 0.9, // uzun: iki duvar arası en az / en çok · tutma: duvarın arandığı yükseklik
    alan: { sure: 45, yukseklik: 2.1, carpan: 0.4, yavasSure: 2, isaretSure: 4, tut: 0.8, tutAra: 4 }, // tut: geçerken ayağı dolanır (aynı kişi tutAra sn'de bir)
    // Kehribar Set kadar durur ama geçit vermez değil: tek mermi, bıçak ya da patlama keser
  },
  sarkac: { // iki hak: İtki 11 m'yi 0,4 sn'de silahı 0,15 sn kapatıp verir; burada silah bütün salınım boyunca kapalı ve yol görünür
    ad: 'Sarkaç', tur: 'sarkac', hak: 2, oldurme: 2, fiyat: 0, menzil: 26, enAz: 1.5, azami: 5, silahAcma: 0.12,
    cekis: 18, cekisIvme: 60, asma: 9, uzan: 3.2, tut: 0.28, donusUzak: 3, vazgec: 0.15, cikisSilah: 0.1, firlat: [2, 7], // tırmanış: çekiş hızı ve ivmesi · asma: kenarı aşma hızı · uzan: bakılan yerin bu kadar üstündeki kenar da bulunur · tut: bundan uzun basış sallanır (kenara donusUzak'tan yakınsa yine çıkar) · firlat: Boşluk'un eklediği [yatay, dikey]
    // enAz: takılan yer gözden en az bu kadar yukarıda · azami: en uzun asılma
    pay: 1.2, acik: 0.6, sarma: [4, 11, 20], ivme: 7, azamiHiz: 16, kalkis: 3.2, dolanma: 3, // pay: kordonun gövdede tutulduğu yükseklik · acik: en altta ayak yerden bu kadar yukarıda · sarma: [ilk, en çok] m/sn, artışı · dolanma: en çok köşe
  },
  koza: {
    ad:'İpek Koza', tur:'koza', ulti:8, kusanma:.74, toparlanma:1, haritadan:true, menzil:60,
    alan:{r:9, gecikme:1, sure:16.2, tut:16, tikHasar:5, hiz:36, kalin:.52, koza:true}
  },
  dolama: {
    ad: 'Dolama', tur: 'dolama', ulti: 7, kusanma: 0.45, atma: 0.1, toparlanma: 0.5,
    alan: { r: 12, gecikme: 0.35, hiz: 36, tut: 3.5, yuk: 4, kalin: 0.14, saglam: 3 }, // gecikme: makara saplanır · yuk: kat farkı · kalin: kordonun vurulma yarıçapı · saglam: kaç mermide kopar (bıçak ve patlama hemen keser)
  },

  // --- buhar kazanı (Tunç; kurallar tunc.js'te)
  buharPuskurtme: { // 25 hasar: Karanlık Dalga duvardan geçip 25 m'ye 7 m görüş verir; bu kısa, duvarda durur ama iter
    ad: 'Buhar Püskürtme', tur: 'buharPuskurtme', hak: 1, fiyat: 250, kusanma: 0.4, atma: 0.25, toparlanma: 0.4,
    alan: { r: 10, aci: 32, sure: 0.6, yayil: 0.22, hasar: 25, itme: 17, kaldir: 5.5, bugu: 3, gorus: 8 }, // aci: yarım koni (derece) · itme / kaldir m/sn
  },
  korSiseleri: { // beşi birden 90: tek başına öldürmez; Yıldırım Topu gidiş dönüş 70
    ad: 'Kor Şişeleri', tur: 'korSiseleri', hak: 1, fiyat: 300, kusanma: 0.4, atma: 0.2, toparlanma: 0.4, adet: 5,
    menzil: 32, koni: 40, hiz: 18, donus: 2.6, acilma: 0.15, can: 1, mermi: { cekim: 0, r: 0.12, temas: 'patla', omur: 2.6, oyuncuyaCarpar: true }, // donus rad/sn: yana kaçana yetişemez
    patlama: { r: 2, ic: 0.5, hasar: [8, 18], nesne: 1, kendine: 0, dosta: 0 },
  },
  kazanKalkisi: { // hak = dolu kazan; yanmayan yakıt sonraki basışa kalır. Dikey Esinti 5 m'ye bir anda çıkar, burada 8 m'ye çıkıp yana kayar, balkona ve kutu üstüne konar; çok sesli
    ad: 'Kazan Kalkışı', tur: 'kazanKalkisi', hak: 1, oldurme: 2, fiyat: 0, yakit: 4,
    yuksel: 6.8, tavan: 8, ivme: 30, yatay: 7, yatayIvme: 20, inis: 3.2, fren: 60, // tavan: kalktığı zeminden en çok bu kadar yukarı
  },
  basincTopu: { // Canlı Hat saniyede 280 ve 100 m; bu 130 ve 26 m ama çok kalın ve hattaki herkese
    ad: 'Basınç Topu', tur: 'basincTopu', ulti: 8, kusanma: 0.5, yeniKusanma: 0.4, kusanincaHarca: true, surekli: true, pencere: 12, toparlanma: 0.5, adet: 10, // adet: akım göstergesinin dilimi
    dolum: 0.8, akim: 3.5, tik: 0.1, menzil: 26, yaricap: [0.5, 1.3], acilma: 8, tam: 12, uzakPay: 0.6, hasar: 13, yavas: 0.6, yavasSure: 0.3,
  },

  // --- kapı kanadı (Siper; kurallar siper.js'te)
  esikTasi: { // Kehribar Set 10,4 m ve 600 can ama iki tarafa da kapalı; bu iki kişilik ve daha sağlam, dostun mermisini geçirir, üst yarısı kafes: iki taraf da görür
    ad: 'Eşik Taşı', tur: 'esikTasi', hak: 2, fiyat: 200, kusanma: 0.4, atma: 0.3, toparlanma: 0.4, tekrar: 'dondur', menzil: 5,
    alan: { genislik: 2.6, kalinlik: 0.16, yukseklik: 2.3, can: 900, sure: 40 },
  },
  kapiHamlesi: { // Gök İnişi 5 m alana 2,25 sn verir, Seken Şarj 5 sn; bu 2,8 m enindeki yolun üstündeki HERKESE 60 hasar + 2 sn. Duvarda ve karşı kapıda durur
    ad: 'Kapı Hamlesi', tur: 'kapiHamlesi', aninda: true, hak: 1, fiyat: 250, atma: 0.25, toparlanma: 0.1, silahAcma: 0.2,
    mesafe: 14, sure: 0.6, erim: 1.6, yari: 1.4, sersem: 2, hasar: 60, itme: 9, yanItme: 5, yukari: 4.5, kapiyaHasar: 450, // erim / yari: çarpan alanın ilerisi ve yan yarısı
  },
  kapiKaldir: { // hak harcamaz: kapının canı harcanır. Tüfek 600 canı ~1,5 sn'de bitirir. Kapı kalkıkken öbür elde yalnız tabanca ateş eder
    ad: 'Kapıyı Kaldır', tur: 'kapiKaldir', hak: 1, fiyat: 0, can: 600, hiz: 0.85, kalkis: 0.2, silahAcma: 0.15, tabancaCekme: 0.25, dolumBekle: 3, dolum: 50, kirik: 12, kirikCan: 300,
  },
  toplan: { ad: 'Toplan', tur: 'toplan', aninda: true, ulti: 7, atma: 0.45, toparlanma: 0.3, r: 16, kalkan: 75, kalkanSure: 12, sonme: 10, hizKat: 1.25, sure: 8,
    duvar: { adet: 3, ara: 2.7, uzak: 3, alan: { genislik: 1.9, kalinlik: 0.16, yukseklik: 2.3, can: 600, sure: 6 } } }, // Yeniden Doğuş gibi 7 puan; Can Payı'nın %15 hızından çok, bütün takıma · duvar: önünde yan yana dikilen kapılar, aralarından dost geçer

  // --- su üstünde boya (Ebru; kurallar ebru.js'te)
  boyaBagi: { // Düğüm 2,5 sn bağlar ama bağlanan ateş eder; Kapı Hamlesi 3 sn sersem + 30 hasar, tek kişi. Bu 3,8 m içindeki HERKESİ 1,4 sn havaya kaldırır, silahlarını susturur; karşılığı 0,55 sn görünür uyarı, tek hak ve 300 kredi
    ad: 'Boya Bağı', tur: 'boyaBagi', hak: 1, fiyat: 300, kusanma: 0.35, atma: 0.15, toparlanma: 0.3, menzil: 20, koni: 9, // koni: düşmana bu kadar yakın bakınca leke ayağının altına düşer (derece)
    alan: { r: 3.8, yuk: 2.2, gecikme: 0.55, gecikmeli: true, pencere: 0.35, tut: 1.4, sure: 1.75, yukseklik: 2.2 }, // pencere: açıldıktan sonra içine gireni de bu süre tutar
  },
  boyaDamlasi: { // tam dolu 90 + ağır savurma: Yıldırım Topu 70, Kor Şişeleri 72 beklemeden atılır, bu 0,8 sn görünür dolum ister; tek damla kalkansız dolu canı (100) öldürmez
    ad: 'Boya Damlası', tur: 'boyaDamlasi', son: 'boyaDamlasi', hak: 2, fiyat: 250, kusanma: 0.3, atma: 0.04, toparlanma: 0.35, surekli: true,
    bosluk: 0.1, dolum: 0.8, azami: 3, hiz: [26, 18], boy: [0.12, 0.22], mermi: { cekim: 7, temas: 'patla', omur: 3, oyuncuyaCarpar: true }, // [boş, dolu] · azami: bu kadar tutulunca kendiliğinden gider
    patlama: { r: [2, 4], ic: 0.4, kenar: [10, 35], merkez: [25, 90], itme: [6, 18], kaldir: [2.5, 7], nesne: 1 },
  },
  boyaSuzulus: { // İtki 13,5 m'yi 0,4 sn'de alır; bu aynı yolu 0,6 sn'de alır ama duvara gelince tırmanır (balkon), 4 sn perde taşır. Kapıyı Kaldır mermiyi tümüyle keser ama silahı kapatır
    ad: 'Süzülüş', tur: 'boyaSuzulus', aninda: true, hak: 1, oldurme: 2, fiyat: 0, toparlanma: 0.1, silahAcma: 0.15, mesafe: 13, sure: 0.6, tirman: 5.5, tirmanHiz: 12, // tirman: duvara gelince ya da yukarı bakınca en çok bu kadar yükselir (m)
    perde: { sure: 4, hasar: 0.5, mermi: 0.35 }, // geçen kurşunun kalan hasarı · fırlatılanın kalan hızı
  },
  gerceklikKirilmasi: { // Son Kılık (7 puan) 15 m'de yalnız silahı susturur; bu 10 m'de yetenekleri susturur, yönü 60 derece kaydırır, %20 yavaşlatır; silah serbesttir, hasarı yok
    ad: 'Gerçeklik Kırılması', tur: 'gerceklikKirilmasi', ulti: 7, kusanma: 0.5, atma: 0.2, toparlanma: 0.5, menzil: 28,
    alan: { r: 10, gecikme: 0.5, gecikmeli: true, sure: 7, buyume: 0.35, sonme: 0.4, kuyruk: 1.2, sapma: 60, olumSonme: 1 }, // sapma: yürüyüş yönünün kayması (derece) · olumSonme: Ebru ölünce alan bu kadar sonra biter
  },

  // --- fener ışığı (Fener; kurallar fener.js'te). Işık yarı saydam sis ve dumandan geçer; duvar, kristal ve karşı takımın kapısı keser
  kirikIsik: { // Yörünge Kesicisi gövdeye 50; bu 55 + 1,2 sn tam kör + işaret, köşenin arkasına seker, sıradaki HERKESİ deler. Mercekten üçe ayrılsa da aynı kişiye en çok 90
    ad: 'Kırık Işık', tur: 'kirikIsik', hak: 2, fiyat: 250, kusanma: 0.3, atma: 0.18, toparlanma: 0.35,
    menzil: 45, sekmeMenzil: 28, kalin: 0.16, r: 0.8, ayrilma: 14, hasar: { kafa: 80, govde: 55, bacak: 45 }, tavan: 90, kor: 2.2, isaretSure: 2, // kalin: ışının yarı kalınlığı · r: mercek ışığı bu kadar yakından geçerken yakalar · ayrilma: kollar arası (derece)
  },
  itisHuzmesi: { // Buhar Püskürtme 10 m, yarı açı 32, 25 hasar, itme 17, buğu; bu daha geniş ve daha sert iter, bakanı 2 sn tam kör eder; karşılığı 0,35 sn görünür parlama ve arkasını dönenin kör olmaması
    ad: 'İtiş Hüzmesi', tur: 'itisHuzmesi', hak: 1, fiyat: 300, kusanma: 0.35, atma: 0.35, toparlanma: 0.4,
    alan: { r: 11, aci: 36, sure: 0.5, yayil: 0.18, hasar: 25, itme: 21, kaldir: 6.5, kor: 2, isaretSure: 2, kol: { r: 10, aci: 20, ayrilma: 34 } }, // kol: mercekten açılan üç hüzme
  },
  mercekKur: { // hasar vermez: önünden geçeni gösterir, ışığı üçe ayırır. Aynı anda tek mercek; tuşa yeniden basınca toplanır
    ad: 'Mercek Kur', tur: 'mercekKur', hak: 1, oldurme: 2, fiyat: 0, kusanma: 0.3, atma: 0.15, toparlanma: 0.3, menzil: 12, topla: 14,
    alan: { r: 0.8, can: 120, sure: 600, gor: 13, koni: 45, isaretSure: 1 }, // gor / koni: önünü aydınlattığı uzaklık ve yarı açı
  },
  fenerTaramasi: { // Basınç Topu saniyede 130, 26 m; Canlı Hat 280, 100 m. Bu saniyede 120, 45 m, kalın, hattaki herkese ve ince duvarın ardına (yüzde 70)
    ad: 'Fener Taraması', tur: 'fenerTaramasi', ulti: 8, kusanma: 0.5, yeniKusanma: 0.35, kusanincaHarca: true, surekli: true, pencere: 12, toparlanma: 0.5, adet: 10,
    dolum: 0.4, akim: 4, tik: 0.1, menzil: 45, yaricap: 0.75, hasar: 12, delme: 1.2, delikPay: 0.7, r: 1, ayrilma: 12, isaretSure: 1, kamasma: 0.6, siddet: 0.55, // delme: ışının geçebildiği toplam duvar kalınlığı (m): haritalardaki duvarların onda biri kadarı, kutular ve bahçe duvarları
  },
};

export const PASIFLER = {
  suzulme: { ad: 'Hava Freni', azamiDusus: 1.6 },
  atesIyilesme: { ad: 'Isı Emilimi', hiz: 6.25, sinir: 50, kalici: 8 },
  uzaktanAlma: { ad: 'Uzak El', menzil: 37, koni: 9, alma: 1.05, bekleme: 30, turler: ['silah', 'bomba', 'kapi', 'salter'] },
  izBirakmaz: { ad: 'İz Bırakmaz', isaretCarpan: 0.5 },
  yirtici: { ad: 'Yırtıcı', bicakHiz: 1.3 },
  pil: { ad: 'Canlı Pil', azami: 100, harcama: 6.25, dolum: 1.667 }, // Çakın: yalnız koşu harcar
  sonBuhur: { ad: 'Ardında Kalan Koku', sure: 10, dumanSure: 6 }, // Tütsü: öldükten sonra 'sure' boyunca duman kurar, o duman kısa sürer
  yuk: { ad: 'Statik Yük', azami: 6, silah: 1, yetenek: 2, hedef: 2, menzil: 8, hasar: 30 }, // Yıldıray: silah / yetenek isabeti başına yük; doluyken yetenek isabeti 'hedef' kişiye sıçrar
  gerginIp: { ad: 'Gergin İp', sure: 1.5, enCokVy: 1.5, sicrama: [6, 6.4], duvarPay: 0.7 }, // Sarkaç: duvarda asılma süresi · sicrama: [yatay, dikey] m/sn (olağan zıplama 6,85) · duvarPay: duvardan uzağa pay
  derinYanki: { ad: 'Derin Yankı', sure: 1 }, // Tunç: silahla vurduğu düşman takıma görünür
  agirAdim: { ad: 'Ağır Adım', dusmez: true }, // Siper: düşme hasarı almaz, sert inişi duyulur
  sezgi: { ad: 'Sezgi', menzil: 12, kat: 4, bekleme: 4, sure: 1.2, sapma: 1.2, hizPayi: 1.05 }, // Ebru: Nabız gibi yalnız koşanı, ama 20 değil 12 m ve kabaca (sapma m)
  tarama: { ad: 'Tarama', menzil: 13, koni: 14, ara: 3, sure: 1.2, belir: 0.9 }, // Fener: önüne düşen hüzmede yalnız gizleneni (görünmez, dumanda) gösterir · ara: aynı kişi için bekleme · belir: görünmezliğin kalktığı süre
  // menzil: ölüm bu uzaklıktaysa ruh kalır · dokunma: üstünden geçme · bakisMenzil/koni: F ile uzaktan
  ruhHasadi: { ad: 'Ruh Hasadı', menzil: 20, sure: 4, dokunma: 1.5, bakisMenzil: 12, koni: 10, yukseklik: 0.9, azami: 4, bas: 1 },
};

// Dağıtım (24.12, kullanıcı kararı; 23.12'deki karışık dağıtımın yerine): her karakterin dört yeteneği esinlendiği setle aynı işi yapar, ad ve görünüş bizimdir.
// C ve Q krediyle, E imza (ilk hakkı bedava), X puanla.

YETENEKLER.agCekisi = {
  ...YETENEKLER.sarkac, ad:'Ağ Çekişi', cekis:23, sarma:[9,15,25], enAz:.7
};
YETENEKLER.agDugumu = {
  ...YETENEKLER.dugum, ad:'Ağ Düğümü',
  alan:{...YETENEKLER.dugum.alan,r:3.5,gecikme:.3,tut:2.25}
};
YETENEKLER.agTuzagi = {
  ...YETENEKLER.yavaslatma, ad:'Ağ Tuzağı', hiz:[11,3],
  alan:{r:2.8,carpan:.35,kurulma:.55,agTuzagi:true}
};
PASIFLER.tavanAgi = {...PASIFLER.gerginIp, ad:'Tavan Ağı', sure:4, tavan:true};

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
  yildiray: { ad: 'Yıldıray', rol: 'Yıldırım öncüsü', pasif: 'yuk', C: 'yildirimTopu', Q: 'gokInisi', E: 'simsekAdimi', X: 'firtina' },
  sarkac: { ad: 'Sarkaç', rol: 'Kordon ustası', pasif: 'gerginIp', C: 'dugum', Q: 'gergi', E: 'sarkac', X: 'dolama' },
  tunc: { ad: 'Tunç', rol: 'Buhar öncüsü', pasif: 'derinYanki', C: 'buharPuskurtme', Q: 'korSiseleri', E: 'kazanKalkisi', X: 'basincTopu' },
  siper: { ad: 'Siper', rol: 'Ağ avcısı', pasif: 'tavanAgi', C: 'agTuzagi', Q: 'agDugumu', E: 'agCekisi', X: 'koza' },
  ebru: { ad: 'Ebru', rol: 'Boya ustası', pasif: 'sezgi', C: 'boyaBagi', Q: 'boyaDamlasi', E: 'boyaSuzulus', X: 'gerceklikKirilmasi' },
  fener: { ad: 'Fener', rol: 'Işık öncüsü', pasif: 'tarama', C: 'kirikIsik', Q: 'itisHuzmesi', E: 'mercekKur', X: 'fenerTaramasi' },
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
for (const id of ['yanki', 'aynaKirigi', 'nabiz', 'perdeAlani', 'agit', 'sonNefes', 'ruhIcme', 'mezarCagrisi', 'kucukYoldas', 'tepeBakisi', 'donma', 'omurgaKiran', 'kivilcimKosusu', 'izSuren', 'gulle', 'azman', 'akimKoridoru', 'sekenSarj', 'simsekKosu', 'canliHat', 'canPayi', 'curutenTutsu', 'buhur', 'kullerden', 'yildirimTopu', 'gokInisi', 'simsekAdimi', 'firtina', 'dugum', 'gergi', 'sarkac', 'dolama', 'buharPuskurtme', 'korSiseleri', 'kazanKalkisi', 'basincTopu', 'esikTasi', 'kapiHamlesi', 'kapiKaldir', 'toplan', 'boyaBagi', 'boyaDamlasi', 'boyaSuzulus', 'gerceklikKirilmasi', 'kirikIsik', 'itisHuzmesi', 'mercekKur', 'fenerTaramasi']) YETENEKLER[id].ozgun = true;

export function perdeSuresi(f, kisi) {
  return Math.max(f.enAz, Math.min(f.enCok, f.taban + (Math.max(1, kisi) - 1) * f.kisiBasi));
}
