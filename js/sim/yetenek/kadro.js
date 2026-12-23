// KADRO: 11 karakter ve bütün yeteneklerin sayıları. Denge ayarı yalnız bu dosyadan yapılır.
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
// Mermi hızı ve yerçekimi kaynaktaki atış sınıfından: hız ÷ 100 m/sn, yerçekimi çarpanı × HAREKET.yercekimi (14).
// Yuva kuralı (setKur uygular): C/Q krediyle alınır ve raunt içinde dolmaz. E (imza) kaynağının kuralını izler: bekleme (süreyle),
// oldurme (leşle) ya da ikisi de yoksa raunt içinde dolmaz. ozgun: kuralı kullanıcı tasarımı, kaynağa eşitlenmez.
// tekrar: elde tutarken aynı tuşa basınca ne olur ('iptal' | 'dondur' | 'onay').

export const ULTI_PUANI = { oldurme: 1, olum: 1, kurma: 1, cozme: 1, kure: 1 };
export const AZAMI_CAN = 100;

export const YETENEKLER = {
  // --- hareket
  atilma: {
    ad: 'İtki', tur: 'atilma', aninda: true, hak: 1, oldurme: 2, fiyat: 0,
    hazirlik: 1, pencere: 7.5, mesafe: 10, sure: 0.45, silahAcma: 0.2,
  },
  dikeySicrama: { ad: 'Alev Sıçrayışı', tur: 'dikeySicrama', aninda: true, hak: 1, fiyat: 150, yukseklik: 4, toparlanma: 0.2 },
  hareketCapasi: {
    ad: 'Hareket Çapası', tur: 'hareketCapasi', aninda: true, hak: 1, fiyat: 200, toparlanma: 0.3,
    menzil: 10, askiSure: 0.75, yerGecikme: 0.75, ivme: 70, azamiHiz: 22.5, ucusSure: 0.8, yanPay: 0.25, cikisCarpan: 0.6, // (bizim)
  },
  kisaIsinlanma: {
    ad: 'Kısa Geçit', tur: 'kisaIsinlanma', hak: 2, fiyat: 100, kusanma: 0.5, atma: 0.7, toparlanma: 0.7, menzil: 15, dusus: 6,
  },
  haritaIsinlanma: {
    ad: 'Uzak Geçit', tur: 'haritaIsinlanma', ulti: 7, kusanma: 0.5, toparlanma: 0.5, haritadan: true, hazirlik: 1.5, sure: 2.5, golgeCan: 1, golgeR: 0.4,
  },
  geriDonus: { ad: 'Geri Dönüş', tur: 'geriDonus', aninda: true, ulti: 7, toparlanma: 1, sure: 10, can: 100, birlesme: 2.4 },

  // --- patlayıcı ve ateş
  canta: {
    ad: 'Basınç Çantası', tur: 'canta', aninda: true, hak: 2, fiyat: 200, atma: 0.1, toparlanma: 0.7, omur: 5, kurulma: 1.5, can: 20,
    mermi: { hiz: 16.5, cekim: 9.8, r: 0.12, temas: 'yapis' },
    // azamiDikey: patlamanın çıkarabileceği en yüksek yukarı hız (m/sn); yatay hız sınırsız birikir
    patlama: { r: 5, hasar: [15, 50], kendine: 0, dosta: 0, itme: 11, itmeBaskasi: 0.5, azamiDikey: 11 },
  },
  roketatar: {
    ad: 'Barut Topu', tur: 'roketatar', ulti: 8, kusanma: 1.4, atma: 0.05, toparlanma: 0.4, kusanincaHarca: true, pencere: 10, geriTepme: 8,
    mermi: { hiz: 38, cekim: 0, r: 0.15, temas: 'patla', omur: 6, oyuncuyaCarpar: true },
    patlama: { r: 7, hasar: [30, 150], nesne: 10, kendine: 1, dosta: 0, itme: 9, itmeBaskasi: 1 },
  },
  parcaliBomba: {
    ad: 'Parçalı Çekirdek', tur: 'firlat', son: 'parcali', hak: 1, oldurme: 2, fiyat: 250, kusanma: 0.8, atma: 0.12, toparlanma: 0.7,
    hiz: [18, 6.3], mermi: { cekim: 4.2, r: 0.12, temas: 'sek', sekme: 0.4, surtunme: 0.75, omur: 2.25 },
    patlama: { r: 5.5, ic: 2.5, hasar: [1, 55], kendine: 1, dosta: 0, itme: 0 },
    alt: { adet: 4, r: 5.25, hiz: [3.5, 5.5], yukari: [4, 6], omur: [0.8, 0.12] }, // omur: ilki, sonrakiler arası fark
  },
  takipRobotu: {
    ad: 'Sürgün', tur: 'takipRobotu', hak: 1, fiyat: 300, kusanma: 1.1, atma: 0.6, toparlanma: 0,
    robot: { can: 60, sure: 5, kurulma: 0.7, kovalama: 3, hiz: 5, kovaHiz: 8.5, r: 0.28, boy: 0.5, koni: 50, menzil: 15, sicramaUzak: 2.5, sicramaSure: 0.35 },
    patlama: { r: 6, ic: 2, hasar: [30, 80], nesne: 2.5, kendine: 0, dosta: 0, itme: 0 },
  },
  atesKuresi: {
    ad: 'Barut Küresi', tur: 'firlat', son: 'ates', hak: 1, fiyat: 200, kusanma: 0.8, atma: 0.12, toparlanma: 0.7,
    hiz: [18, 6.3], mermi: { cekim: 4.2, r: 0.15, temas: 'zemin', sekme: 0.25, surtunme: 0.6, omur: 1.5 },
    alan: { r: 4.5, sure: 4, buyume: 0.75, hasar: 60, kendine: 1, dosta: 1 },
  },
  yakiciBomba: {
    ad: 'Yakıcı Bomba Atar', tur: 'firlat', son: 'ates', hak: 1, fiyat: 250, kusanma: 1.1, atma: 0.08, toparlanma: 0.7,
    hiz: [29, 29], mermi: { cekim: 6.3, r: 0.12, temas: 'zemin', zeminSekme: 2, sekme: 0.15, surtunme: 0.5, omur: 5 },
    alan: { r: 4.5, sure: 8, buyume: 1, hasar: 60, kendine: 1, dosta: 1 },
  },
  atesDuvari: {
    ad: 'Alev Hattı', tur: 'atesDuvari', hak: 1, fiyat: 150, kusanma: 0.8, atma: 0.15, toparlanma: 0.5,
    alan: { uzunluk: 21, hiz: 28, donus: 4, aralik: 0.5, tirman: 2.6, sure: 8, hasar: 30, kalinlik: 0.5, yukseklik: 4, kendine: 0, dosta: 1 }, // dosta: takım arkadaşı hasar çarpanı (düşmanla aynı)
  },
  yorungeSaldirisi: {
    ad: 'Yörünge Mührü', tur: 'yorungeSaldirisi', ulti: 8, kusanma: 0.74, toparlanma: 1, haritadan: true, menzil: 60,
    alan: { r: 9, gecikme: 2, sure: 3.75, sonme: 0.75, hasar: 133.33, tik: 9, nesne: 1, kendine: 1, dosta: 1 },
  },
  enerjiBicaklari: {
    ad: 'Yörünge Kesicileri', tur: 'enerjiBicaklari', ulti: 8, kusanma: 1.02, yeniKusanma: 0.5, kusanincaHarca: true, adet: 5, atisArasi: 0.167,
    hasar: { kafa: 150, govde: 50, bacak: 42 }, menzil: 80,
    // Tekli atış HER hareket durumunda sıfır sapmayla nişangâha gider. Toplu atışın deseni sabittir: [sola, yukarı] derece.
    desen: [[0, 0], [2.4, 0.5], [-2.4, 0.5], [1.3, -1.4], [-1.3, -1.4]],
  },

  // --- görüş
  kavisliDuman: {
    ad: 'Kıvrık Duman', tur: 'firlat', son: 'duman', aninda: true, hak: 2, bedava: 1, fiyat: 200, atma: 0.08, toparlanma: 0.25,
    hiz: [29, 29], mermi: { cekim: 0, r: 0.15, temas: 'patla', omur: 2, serbestCekim: 6.3, kavis: { kip: 'tus', donus: 4 } },
    alan: { r: 3.35, sure: 2.5, buyume: 0.6, icGorus: 1.5 },
  },
  haritaDumani: {
    ad: 'Taktik Duman', tur: 'haritaDumani', hak: 3, bedava: 1, fiyat: 100, kusanma: 0.8, toparlanma: 0.7, haritadan: true,
    menzil: 55, silmeUzak: 1.8, inis: 1, alan: { r: 4.15, sure: 19.25, icGorus: 1.5 },
  },
  golgeDumani: {
    ad: 'Uzak Gölge', tur: 'golgeDumani', hak: 2, bedava: 1, bekleme: 40, fiyat: 150, kusanma: 0.6, atma: 0.1, toparlanma: 0.7, tekrar: 'onay',
    uzak: [5, 80], uzakBas: 15, uzakHiz: 18, ucusHiz: 64, acilma: 1, alan: { r: 4.1, sure: 15, kabuk: true },
  },
  yonluFlas: {
    ad: 'Süzgeç Çekirdeği', tur: 'yonluCekirdek', son: 'flas', hak: 1, fiyat: 250, kusanma: 0.8, atma: 0.12, toparlanma: 0.45,
    hiz: 18, hazirlik: 0.5, omur: 3, bekleOmur: 8, yonlendirme: 1, mermi: { cekim: 0, r: 0.12, temas: 'sek', sekme: 0.8, surtunme: 1 },
    flas: { azami: 1.5, tam: 12, uzak: 45, uzakCarpan: 0.35 },
  },
  kavisliFlas: {
    ad: 'Kırık Işık', tur: 'kavisliFlas', son: 'flas', hak: 2, bedava: 1, oldurme: 2, fiyat: 250, kusanma: 0.8, atma: 0.1, toparlanma: 0.48,
    hiz: 15, donus: 2.9, mermi: { cekim: 0, r: 0.12, temas: 'dur', omur: 0.6 },
    flas: { azami: 1.5, tam: 12, uzak: 45, uzakCarpan: 0.35 },
  },
  karanlikDalga: {
    ad: 'Karanlık Dalga', tur: 'karanlikDalga', hak: 1, fiyat: 250, kusanma: 1.1, atma: 0.3, toparlanma: 0.7,
    alan: { hiz: 20, uzunluk: 25, r: [1.6, 4.3], etkiSure: 2, gorus: 7 },
  },

  // --- alan ve denetim
  gucAlani: {
    ad: 'Hız Vericisi', tur: 'firlat', son: 'guc', aninda: true, hak: 1, fiyat: 200, atma: 0.1, toparlanma: 0.7,
    hiz: [16.5, 16.5], mermi: { cekim: 9.8, r: 0.15, temas: 'zemin', sekme: 0.2, surtunme: 0.6, omur: 5 },
    alan: { r: 6, sure: 12, bonus: 1.1, kalici: 4 },
  },
  yavaslatma: {
    ad: 'Ağır Kristal', tur: 'firlat', son: 'yavas', hak: 2, fiyat: 200, kusanma: 0.5, atma: 0.12, toparlanma: 0.4,
    hiz: [18, 9], mermi: { cekim: 14, r: 0.15, temas: 'zemin', sekme: 0.45, surtunme: 0.8, omur: 5 },
    alan: { r: 5.5, sure: 7, carpan: 0.5 },
  },
  kristalDuvar: {
    ad: 'Kehribar Set', tur: 'kristalDuvar', hak: 1, fiyat: 300, kusanma: 0.8, atma: 0.2, toparlanma: 0.7, tekrar: 'dondur', menzil: 15,
    alan: { parca: 4, genislik: 2.6, kalinlik: 1.5, yukseklik: 3, can: 400, gucluCan: 600, guclenme: 2, sure: 40, curume: 35, buyume: 1.35 },
  },
  cekimCekirdegi: {
    ad: 'Girdap', tur: 'yonluCekirdek', son: 'cekim', hak: 1, oldurme: 2, fiyat: 250, kusanma: 0.8, atma: 0.12, toparlanma: 0.45,
    hiz: 18, hazirlik: 0.8, omur: 3, bekleOmur: 8, yonlendirme: 1, mermi: { cekim: 0, r: 0.15, temas: 'sek', sekme: 0.8, surtunme: 1 },
    cekim: { r: 6, hiz: 13, sure: 0.6, carpmaHiz: 3, sersem: 1.4 },
  },
  havayaKaldirma: {
    ad: 'Askı Küresi', tur: 'havayaKaldirma', son: 'kaldir', ulti: 8, kusanma: 1, yeniKusanma: 0.4, kusanincaHarca: true, pencere: 6, yonlendirirken: true, atma: 0.25, toparlanma: 0.5, solYeniden: true,
    hiz: 9, mermi: { cekim: 0, r: 0.3, temas: 'patla', omur: 2, oyuncuyaCarpar: true, kavis: { kip: 'surekli', donus: 2.6 } },
    kaldirma: { r: 7, sure: 4, yukseklik: 2.2 },
  },

  // --- destek
  iyilestirme: {
    ad: 'Onarım', tur: 'iyilestirme', hak: 1, bekleme: 45, fiyat: 250, kusanma: 0.5, atma: 0.2, toparlanma: 0.7, menzil: 14, koni: 6, can: 100, sure: 5,
  },
  diriltme: { ad: 'Yeniden Doğuş', tur: 'diriltme', ulti: 7, kusanma: 0.8, atma: 0.3, toparlanma: 1, menzil: 12, koni: 10, sure: 3.3, can: 100 },

  // --- bilgi ve gizlenme (Perde)
  yanki: {
    ad: 'Yankı', tur: 'yanki', hak: 2, fiyat: 150, kusanma: 0.4, atma: 0.1, toparlanma: 0.3,
    kopya: { can: 1, sure: 6, hiz: 5.4, adimBoyu: 2.15 },
  },
  aynaKirigi: {
    ad: 'Ayna Kırığı', tur: 'aynaKirigi', hak: 1, fiyat: 200, kusanma: 0.45, atma: 0.12, toparlanma: 0.3, can: 20,
    mermi: { hiz: 20, cekim: 8, r: 0.08, temas: 'yapis' },
    bakis: { sure: 3, koni: 45, menzil: 45, isaretSure: 3 },
  },
  nabiz: {
    ad: 'Nabız', tur: 'nabiz', aninda: true, hak: 1, bekleme: 40, fiyat: 0, atma: 0.2, toparlanma: 0.3,
    alan: { r: 20, sure: 1, isaretSure: 2, hizPayi: 1.1 }, // hizPayi: yürüyüş hızının bu katından hızlıysa 'koşuyor'
  },
  perdeAlani: {
    ad: 'Perde', tur: 'perdeAlani', ulti: 7, kusanma: 0.8, atma: 0.3, toparlanma: 0.5, menzil: 30,
    // süre = taban + (kişi − 1) × kisiBasi, [enAz, enCok] arasında. Yönü tersine çevirmek için kisiBasi artı yapılır.
    alan: { r: 8, sure: { taban: 10, kisiBasi: -1, enAz: 6, enCok: 14 }, belirme: 0.5, hasarBelirme: 1, titremeUzak: 4 },
  },

  // --- ruh (Yas). tasma: 100'ü aşan can geçici kalkana döner {sinir: en çok, bekle: sönme gecikmesi sn, sonme: puan/sn}
  agit: {
    ad: 'Ağıt', tur: 'firlat', son: 'agit', hak: 2, fiyat: 200, ruh: 1, kusanma: 0.45, atma: 0.12, toparlanma: 0.35,
    hiz: [18, 9], mermi: { cekim: 14, r: 0.12, temas: 'patla', omur: 6 },
    alan: { r: 5, sure: 4, carpan: 0.7 },
  },
  sonNefes: { ad: 'Son Nefes', tur: 'sonNefes', aninda: true, hak: 1, fiyat: 250, ruh: 1, atma: 0.3, toparlanma: 0.4, sure: 3, menzil: 25, isaretSure: 3, goz: 1.5 },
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
    elektrik: { r: 3, hasar: 15 }, carpma: { hasar: 30, sersem: 2.5, ara: 1, temas: 0.85, itme: 6, yanItme: 4, yukari: 2 }, // itme sayıları (bizim)
  },
  azman: { ad: 'Son Kılık', tur: 'bicim', bicim: 'azman', aninda: true, ulti: 7, donusum: 0.8, etki: { r: 15 } }, // süresiz; r: susturma alanı
};

export const PASIFLER = {
  suzulme: { ad: 'Hava Freni', azamiDusus: 2.2 },
  atesIyilesme: { ad: 'Isı Emilimi', hiz: 6.25, sinir: 50, kalici: 8 },
  uzaktanAlma: { ad: 'Uzak El', menzil: 9, koni: 12, bekleme: 30, turler: ['silah', 'bomba', 'kapi', 'salter'] },
  izBirakmaz: { ad: 'İz Bırakmaz', isaretCarpan: 0.5 },
  yirtici: { ad: 'Yırtıcı', bicakHiz: 1.3 },
  // menzil: ölüm bu uzaklıktaysa ruh kalır · dokunma: üstünden geçme · bakisMenzil/koni: F ile uzaktan
  ruhHasadi: { ad: 'Ruh Hasadı', menzil: 20, sure: 4, dokunma: 1.5, bakisMenzil: 12, koni: 10, yukseklik: 0.9, azami: 4, bas: 1 },
};

// Kesin dağıtım (23.12, kullanıcı kararı). C ve Q krediyle, E imza (ilk hakkı bedava), X puanla.
export const KARAKTERLER = {
  poyraz: { ad: 'Poyraz', rol: 'Hava hareketliliği', pasif: 'suzulme', C: 'canta', Q: 'cekimCekirdegi', E: 'atilma', X: 'enerjiBicaklari' },
  kor: { ad: 'Kor', rol: 'Ateş ve alan', pasif: 'atesIyilesme', C: 'atesDuvari', Q: 'parcaliBomba', E: 'dikeySicrama', X: 'geriDonus' },
  fitil: { ad: 'Fitil', rol: 'Patlayıcı', pasif: null, C: 'takipRobotu', Q: 'atesKuresi', E: 'kavisliDuman', X: 'roketatar' },
  vektor: { ad: 'Vektör', rol: 'Telekinezi', pasif: 'uzaktanAlma', C: 'hareketCapasi', Q: 'karanlikDalga', E: 'gucAlani', X: 'havayaKaldirma' },
  esik: { ad: 'Eşik', rol: 'Gölge ve ışınlanma', pasif: null, C: 'yavaslatma', Q: 'kavisliFlas', E: 'golgeDumani', X: 'haritaIsinlanma' },
  maresal: { ad: 'Mareşal', rol: 'Taktik destek', pasif: null, C: 'iyilestirme', Q: 'yakiciBomba', E: 'haritaDumani', X: 'yorungeSaldirisi' },
  mercan: { ad: 'Mercan', rol: 'Savunma ve diriltme', pasif: null, C: 'kristalDuvar', Q: 'kisaIsinlanma', E: 'yonluFlas', X: 'diriltme' },
  perde: { ad: 'Perde', rol: 'Öncü', pasif: 'izBirakmaz', C: 'yanki', Q: 'aynaKirigi', E: 'nabiz', X: 'perdeAlani' },
  yas: { ad: 'Yas', rol: 'Ruh emici düellocu', pasif: 'ruhHasadi', C: 'agit', Q: 'sonNefes', E: 'ruhIcme', X: 'mezarCagrisi' },
  omurgakiran: { ad: 'Omurgakıran', rol: 'Avcı', pasif: null, C: 'kucukYoldas', Q: 'tepeBakisi', E: 'donma', X: 'omurgaKiran' },
  tebdil: { ad: 'Azman', rol: 'Kılık değiştiren', pasif: 'yirtici', C: 'gulle', Q: 'kivilcimKosusu', E: 'izSuren', X: 'azman' }, // görünen ad Azman (kullanıcı 23.12); iç kimlik 'tebdil', ulti görünen adı 'Son Kılık'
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
for (const id of ['yanki', 'aynaKirigi', 'nabiz', 'perdeAlani', 'agit', 'sonNefes', 'ruhIcme', 'mezarCagrisi', 'kucukYoldas', 'tepeBakisi', 'donma', 'omurgaKiran', 'kivilcimKosusu', 'izSuren', 'gulle', 'azman']) YETENEKLER[id].ozgun = true;

export function perdeSuresi(f, kisi) {
  return Math.max(f.enAz, Math.min(f.enCok, f.taban + (Math.max(1, kisi) - 1) * f.kisiBasi));
}
