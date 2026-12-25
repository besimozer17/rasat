// BÜTÜN SİLAHLAR VE KALKANLAR TEK TABLODA. three.js'e bağlı değil.
// Bütün sayılar kaynağa eşit (23.12.2026): replica/silahlar.json "esitleme" + "referans" (testler/silah-seti.test.js birebir karşılaştırır).
// "DOĞRULANMADI" yazan alanların kaynakta sayısı yok: değer bizim kararımız, oynanarak ayarlanır.
//
// Alanlar
//  hasar: [uzaklık sınırı m, kafa, gövde, bacak] (pompalıda SAÇMA başına; son dilim sınırsız uzar)
//  tur: oto | yari | surgu | pompa · sacma: atış başına saçma · azamiHiz/hizMermi: ateş sürdükçe hızlanma
//  ilk/nisanIlk -> azami: yayılım yarı açısı (derece); azami < ilk ise ateş sürdükçe DARALIR
//  yuruHata/kosHata/havaHata/comelHata: ilk değere EKLENEN hata. Hız oranı `esik`i (yoksa ISABET.esik) aşınca yuruHata, `kosEsik`i aşınca kosHata BİR ANDA gelir
//  sapma: [[atış sırası, derece]...] art arda atışta yayılım (0 = ilk mermi, arası doğrusal) · nisanAzami: nişanda aynı eğrinin tavanı · nisanSapma: nişana özel eğri
//  toparlanma: son atıştan tam sıfırlanmaya kadar sn (yoksa kaynakta yok: ISABET kuralı)
//  ilkTepme: ilk mermilerin tepme payları (yoksa ISABET.ilkTepme)
//  ikincil: sağ tık: birden çok mermi AYNI ANDA, dağınık {mermi, hiz: seri/sn, ilk, comelCarpan, yuruHata, kosHata, havaHata, comelHata}
//  nisan: {tur: gez|durbun, zum: [kademeler], atis: hız çarpanı, hareket: hız çarpanı, sure: açılma sn (DOĞRULANMADI), seri, seriHiz, hassas}
//  delme: dusuk|orta|yuksek · dolumTur: sarjor|fisek (fisek: her fişek `dolum` sn) · surguSure: sürgü/pompa süresi
//  dikey: k. atışın eklediği tekme · yatay: [[atış sırası, BİRİKMİŞ yan sapma]...] (birim kaynakta yazmıyor, derece sayıldı)
//  yonSure: yan yön en erken kaç sn'de bir değişir · yonBas: düz çıkan ilk mermi sayısı (bu sırada yön değişmez)
export const SINIFLAR = { tabanca: 'Tabanca', hafif: 'Hafif makineli', pompali: 'Pompalı', tufek: 'Tüfek', nisanci: 'Keskin nişancı', agir: 'Ağır makineli', yakin: 'Yakın' };

const nisan = (zum, atis, hareket, ek = {}) => ({ tur: 'gez', zum: [].concat(zum), atis, hareket, sure: 0.18, tepme: 0.82, hassas: 1, ...ek });
const durbun = (zum, atis, hareket, ek = {}) => nisan(zum, atis, hareket, { tur: 'durbun', sure: 0.22, tepme: 1, ...ek });
const TABAN = { sacma: 1, delme: 'dusuk', dolumTur: 'sarjor', nisan: null, susturucu: false };
const S = (o) => {
  const s = { ...TABAN, ...o }; s.tam = s.tur === 'oto'; if (s.nisanIlk == null) s.nisanIlk = s.ilk;
  if (s.ikincil) s.ikincil = { nisan: null, sapma: [[0, s.ikincil.ilk]], kosEsik: s.kosEsik, ...s.ikincil }; return s;
};

// Üç anahtar eski adını korur (kayıtlı görünümler ve testler): tufek = Meridyen, tabanca = Fecir, bicak = Hilal.
export const SILAHLAR = {
  // --- TABANCALAR
  tabanca: S({ kimlik: 'fecir', ad: 'Fecir', sinif: 'tabanca', yuva: 2, fiyat: 0, rol: 'Bedava başlangıç silahı',
    tur: 'yari', atisHizi: 6.75, sarjor: 12, yedek: 36, dolum: 1.75, cekme: 0.75, hiz: 5.73, delme: 'dusuk',
    hasar: [[30, 78, 26, 22], [45, 66, 22, 18]],
    ilk: 0.4, azami: 0.9, comelCarpan: 0.75, yuruHata: 1.1, kosHata: 2.3, havaHata: 7, comelHata: 0.5, kosEsik: 0.6,
    sapma: [[0, 0.4], [1, 0.5], [3, 0.9]], toparlanma: 0.3,
    ikincil: { mermi: 3, hiz: 2.22, ilk: 1.9, comelCarpan: 0.9, yuruHata: 0.6, kosHata: 1.5, havaHata: 2.25, comelHata: 0 },
    dikey: [0, 0.3, 0.3, 0.3, 0] }), // tabancaların en yumuşağı; sekme Zuhal'den aşağı doğru azalır (bizim his kararımız)
  sihap: S({ kimlik: 'sihap', ad: 'Şihap', sinif: 'tabanca', yuva: 2, fiyat: 300, rol: 'Köşede bir kişilik ucuz pusu',
    tur: 'yari', sacma: 15, atisHizi: 3, sarjor: 2, yedek: 6, dolum: 1.75, cekme: 0.75, hiz: 5.4, delme: 'dusuk',
    hasar: [[7, 22, 11, 9], [15, 12, 6, 5], [45, 6, 3, 2]],
    ilk: 4, azami: 4, comelCarpan: 0.85, yuruHata: 1, kosHata: 2, havaHata: 4, comelHata: 0.5, kosEsik: 0.67,
    sapma: [[0, 4], [0.1, 4.5]],
    dikey: [0, 1.9, 1.6], ilkTepme: [1, 1],
    yatay: [[0, 0], [1, 0.6]] }), // tekme: kaynakta yok, bizim değer
  simsek: S({ kimlik: 'simsek', ad: 'Şimşek', sinif: 'tabanca', yuva: 2, fiyat: 450, rol: 'Koşarak yaklaşan otomatik tabanca',
    tur: 'oto', atisHizi: 10, sarjor: 15, yedek: 45, dolum: 1.5, cekme: 1, hiz: 5.73, delme: 'dusuk',
    hasar: [[20, 78, 26, 22], [45, 63, 21, 17]],
    ilk: 0.65, azami: 1.35, comelCarpan: 0.85, yuruHata: 0.8, kosHata: 2, havaHata: 7, comelHata: 0.5, kosEsik: 0.62,
    sapma: [[0, 0.65], [1, 0.75], [2, 0.9], [4, 1.35]], toparlanma: 0.45,
    dikey: [0, 0.5, 0.6, 0.9, 0.9, 0.5, 0],
    yatay: [[0, 0], [2, 0], [5, 0.7]] }),
  suha: S({ kimlik: 'suha', ad: 'Süha', sinif: 'tabanca', yuva: 2, fiyat: 500, rol: 'Sessiz; kalkansıza tek kafa',
    tur: 'yari', atisHizi: 6.75, sarjor: 13, yedek: 39, dolum: 1.5, cekme: 0.75, hiz: 5.73, delme: 'orta', susturucu: true,
    hasar: [[30, 105, 30, 25], [45, 87, 25, 21]],
    ilk: 0.3, azami: 1, comelCarpan: 0.75, yuruHata: 1.1, kosHata: 2.3, havaHata: 7, comelHata: 0.5, kosEsik: 0.6,
    sapma: [[0, 0.3], [1, 0.45], [3, 1]], toparlanma: 0.3,
    dikey: [0, 0.4, 0.4, 0.4, 0.4, 0.4, 0] }),
  zuhal: S({ kimlik: 'zuhal', ad: 'Zuhal', sinif: 'tabanca', yuva: 2, fiyat: 800, rol: 'Parasız rauntta her kalkana tek kafa',
    tur: 'yari', atisHizi: 2.6, sarjor: 6, yedek: 24, dolum: 2.25, cekme: 1, hiz: 5.4, delme: 'yuksek', // ağır tabanca: arka arkaya hızlı sıkılamaz, tepmesi serttir
    hasar: [[30, 159, 55, 46], [45, 145, 50, 42]],
    ilk: 0.25, azami: 2.75, comelCarpan: 0.75, yuruHata: 1.2, kosHata: 3, havaHata: 7, comelHata: 0.5, kosEsik: 0.6,
    sapma: [[0, 0.25], [1, 1.3], [2, 2.75]], toparlanma: 0.6,
    dikey: [0, 2.6, 2.4, 1.6, 0], ilkTepme: [1, 1, 1] }),
  // --- HAFİF MAKİNELİLER
  ulker: S({ kimlik: 'ulker', ad: 'Ülker', sinif: 'hafif', yuva: 1, fiyat: 1100, rol: 'İkinci raunt, yakın baskın',
    tur: 'oto', atisHizi: 16, sarjor: 20, yedek: 60, dolum: 2.25, cekme: 0.75, hiz: 5.73, delme: 'dusuk',
    hasar: [[15, 67, 27, 22], [45, 57, 23, 19]],
    ilk: 0.65, nisanIlk: 0.35, nisanAzami: 2.74, azami: 1.5, comelCarpan: 0.85, yuruHata: 1, kosHata: 2.5, havaHata: 10, comelHata: 0.15, kosEsik: 0.6,
    sapma: [[0, 0.65], [6, 1.5]], toparlanma: 0.45,
    nisan: nisan(1.15, 0.529, 0.76, { seri: 4, seriHiz: 18 }),
    dikey: [0, 0.83, 0.83, 0.83, 0.83, 0.83, 0.83, 0.8, 0.8, 0.8, 0.8, 0.8, 0],
    yatay: [[0, 0], [10, 1.5]] }),
  gurup: S({ kimlik: 'gurup', ad: 'Gurup', sinif: 'hafif', yuva: 1, fiyat: 1600, rol: 'Sessiz, yarım alımın ana silahı',
    tur: 'oto', atisHizi: 13.33, sarjor: 30, yedek: 90, dolum: 2.25, cekme: 0.75, hiz: 5.73, delme: 'dusuk', susturucu: true,
    hasar: [[15, 78, 26, 22], [30, 66, 22, 18], [45, 60, 20, 17]],
    ilk: 0.4, nisanIlk: 0.25, nisanAzami: 1.25, azami: 1.4, comelCarpan: 0.85, yuruHata: 1, kosHata: 2.5, havaHata: 10, comelHata: 0.15, kosEsik: 0.6,
    sapma: [[0, 0.4], [2, 0.85], [5, 1.05], [7, 1.4]], toparlanma: 0.45,
    nisan: nisan(1.15, 0.9, 0.76),
    dikey: [0, 0.15, 0.35, 0.64, 0.64, 0.64, 0.64, 0.64, 0.64, 0.64, 0.2, 0.2, 0],
    yatay: [[0, 0], [6, 0], [13, 1.25]], yonSure: 0.28, yonBas: 5 }),
  // --- POMPALILAR
  bolit: S({ kimlik: 'bolit', ad: 'Bolit', sinif: 'pompali', yuva: 1, fiyat: 850, rol: 'Dar geçit nöbeti',
    tur: 'pompa', sacma: 15, atisHizi: 1.1, sarjor: 5, yedek: 10, dolum: 0.5, dolumTur: 'fisek', cekme: 1, hiz: 5.06, delme: 'dusuk', surguSure: 0.55,
    hasar: [[8, 34, 17, 14], [12, 26, 13, 11], [45, 18, 9, 7]],
    ilk: 3, azami: 3, comelCarpan: 0.85, yuruHata: 1, kosHata: 2, havaHata: 4, comelHata: 0.5, kosEsik: 0.67,
    sapma: [[0, 3]],
    dikey: [0, 0] }),
  saganak: S({ kimlik: 'saganak', ad: 'Sağanak', sinif: 'pompali', yuva: 1, fiyat: 1850, rol: 'Art arda gireni durdurur',
    tur: 'oto', sacma: 12, atisHizi: 3.5, sarjor: 5, yedek: 15, dolum: 2.2, cekme: 1, hiz: 5.06, delme: 'dusuk',
    hasar: [[10, 34, 17, 14], [15, 20, 10, 8], [45, 14, 7, 5]],
    ilk: 2.5, azami: 4, comelCarpan: 0.85, yuruHata: 1, kosHata: 2, havaHata: 4, comelHata: 0.5, kosEsik: 0.67,
    sapma: [[0, 2.5], [1, 3], [2, 3.5], [3, 4]], toparlanma: 0.4,
    dikey: [0, 1.67, 1.67, 1.67, 1, -0.5, -0.5, 1.25, 0],
    yatay: [[0, 0], [2, 2.5]] }),
  // --- TÜFEKLER
  tulu: S({ kimlik: 'tulu', ad: 'Tulu', sinif: 'tufek', yuva: 1, fiyat: 2050, rol: 'Ucuz tüfek; kalkansıza tek kafa',
    tur: 'oto', atisHizi: 10, sarjor: 24, yedek: 72, dolum: 2.5, cekme: 1, hiz: 5.4, delme: 'orta',
    hasar: [[45, 115, 35, 29]],
    ilk: 0.3, nisanIlk: 0.1, nisanAzami: 1.5, azami: 1.25, comelCarpan: 0.85, yuruHata: 3, kosHata: 6, havaHata: 10, comelHata: 0.8, kosEsik: 0.6,
    sapma: [[0, 0.3], [1, 0.4], [2, 0.5], [6, 1.25]], toparlanma: 0.35,
    nisan: nisan(1.25, 0.632, 0.76, { seri: 3, seriHiz: 13.33 }),
    dikey: [0, 0.35, 0.45, 0.94, 0.94, 0.94, 0.94, 0.94, 0.26, 0.26, -0.02, 0.06],
    yatay: [[0, 0], [2, 0.1], [5, 0.5], [9, -1.507], [11.9, -1.821], [14.85, -1.647], [17.79, -1.821], [19.83, -1.63], [21.95, -1.816], [24.11, -1.68]], yonSure: 0.6 }),
  sekstant: S({ kimlik: 'sekstant', ad: 'Sekstant', sinif: 'tufek', yuva: 1, fiyat: 2250, rol: 'Sakin elin silahı; tek tek ateş eder',
    tur: 'yari', atisHizi: 5.25, sarjor: 12, yedek: 36, dolum: 2.5, cekme: 1, hiz: 5.4, delme: 'yuksek',
    hasar: [[45, 195, 65, 49]],
    ilk: 0.1, nisanIlk: 0, nisanAzami: 1.48, azami: 1.58, comelCarpan: 0.85, yuruHata: 3, kosHata: 6, havaHata: 10, comelHata: 0.8, kosEsik: 0.6,
    sapma: [[0, 0.1], [1, 0.3], [2, 1.1], [3, 1.6]], toparlanma: 0.3,
    nisan: nisan(1.5, 1, 0.76, { sure: 0.2 }),
    dikey: [0, 0.25, 0.75, 1, 1, 1, 1, 0],
    yatay: [[0, 0], [2, -0.1], [7, -1.25]] }),
  ufuk: S({ kimlik: 'ufuk', ad: 'Ufuk', sinif: 'tufek', yuva: 1, fiyat: 2900, rol: 'Sessiz ve hızlı; yakın-orta hat',
    tur: 'oto', atisHizi: 11, sarjor: 30, yedek: 60, dolum: 2.5, cekme: 1, hiz: 5.4, delme: 'orta', susturucu: true,
    hasar: [[20, 156, 39, 33], [45, 140, 35, 29]],
    ilk: 0.2, nisanIlk: 0.11, nisanAzami: 0.91, azami: 0.9, comelCarpan: 0.85, yuruHata: 3, kosHata: 6, havaHata: 10, comelHata: 0.8, kosEsik: 0.6,
    sapma: [[0, 0.2], [1, 0.28], [2, 0.36], [4, 0.9]], toparlanma: 0.35,
    nisan: nisan(1.25, 0.9, 0.76, { tepme: 0.7 }),
    dikey: [0, 0.3, 0.4, 1.14, 1.14, 1.14, 1.14, 1.14, 0.18, 0.18, -0.07, 0.02],
    yatay: [[0, 0], [3.16, 0.092], [13, 1.8], [15.56, 1.737], [18.19, 1.835], [20.34, 1.703], [22.01, 1.805], [24.02, 1.699], [26.21, 1.825], [28.09, 1.714]], yonSure: 0.6, yonBas: 8 }),
  tufek: S({ kimlik: 'meridyen', ad: 'Meridyen', sinif: 'tufek', yuva: 1, fiyat: 2900, rol: 'Her menzilde tek kafa',
    tur: 'oto', atisHizi: 9.75, sarjor: 25, yedek: 50, dolum: 2.5, cekme: 1, hiz: 5.4, delme: 'orta',
    hasar: [[45, 160, 40, 34]],
    ilk: 0.25, nisanIlk: 0.157, nisanAzami: 1.02, azami: 1, comelCarpan: 0.85, yuruHata: 3, kosHata: 6, havaHata: 10, comelHata: 0.8, kosEsik: 0.6,
    sapma: [[0, 0.25], [1, 0.3], [2, 0.35], [5, 1]], toparlanma: 0.38,
    nisan: nisan(1.25, 0.9, 0.76, { tepme: 0.7 }),
    dikey: [0, 0.4, 0.5, 1.34, 1.34, 1.34, 1.34, 1.34, -0.08, 0.02, 0.37, 0],
    yatay: [[0, 0], [3, 0.15], [12.35, 2], [14.95, 1.938], [17.17, 2.081], [19.31, 1.938], [21.81, 2.119], [24.05, 1.92]], yonSure: 0.6, yonBas: 6 }),
  // --- KESKİN NİŞANCILAR (dürbünsüz yayılım büyük; dürbün tam açılınca 0). surguSure: DOĞRULANMADI
  rasit: S({ kimlik: 'rasit', ad: 'Rasıt', sinif: 'nisanci', yuva: 1, fiyat: 950, rol: 'Ucuz nişancı; kalkansıza tek gövde',
    tur: 'surgu', atisHizi: 1.5, sarjor: 5, yedek: 15, dolum: 2.5, cekme: 1.25, hiz: 5.4, delme: 'orta', surguSure: 0.5,
    hasar: [[45, 202, 101, 85]],
    ilk: 1, nisanIlk: 0, nisanAzami: 0, azami: 1, comelCarpan: 0.9, yuruHata: 10, kosHata: 15, havaHata: 20, comelHata: 7.5, kosEsik: 0.62,
    sapma: [[0, 1], [0.05, 1.25]],
    nisan: durbun(3.5, 0.8, 0.9, { sure: 0.2 }),
    dikey: [0, 0] }),
  kutup: S({ kimlik: 'kutup', ad: 'Kutup', sinif: 'nisanci', yuva: 1, fiyat: 2400, rol: 'İkinci raunt nişancısı; ağır kalkan yoksa tek gövde',
    tur: 'yari', atisHizi: 2.75, sarjor: 2, yedek: 10, dolum: 3.8, cekme: 1.25, hiz: 5.4, delme: 'yuksek',
    hasar: [[45, 238, 140, 119]],
    ilk: 3.5, nisanIlk: 0, nisanAzami: 2.25, azami: 3.5, comelCarpan: 0.9, yuruHata: 10, kosHata: 15, havaHata: 20, comelHata: 7.5, kosEsik: 0.62,
    sapma: [[0, 3.5]], nisanSapma: [[0, 0], [1, 2.25]], // kalça sapma eğrisi kaynakta yok: sabit
    nisan: durbun(3.5, 1, 0.8, { sure: 0.25 }),
    dikey: [0, 3, 0] }),
  zenit: S({ kimlik: 'zenit', ad: 'Zenit', sinif: 'nisanci', yuva: 1, fiyat: 4700, rol: 'Gövdeye tek mermi; pahalı risk',
    tur: 'surgu', atisHizi: 0.6, sarjor: 5, yedek: 10, dolum: 3.7, cekme: 1.5, hiz: 5.13, delme: 'yuksek', surguSure: 1.15,
    hasar: [[45, 255, 150, 120]],
    ilk: 5, nisanIlk: 0, nisanAzami: 0, azami: 5, comelCarpan: 0.9, yuruHata: 10, kosHata: 15, havaHata: 15, comelHata: 7.5, kosEsik: 0.62, esik: 0.15,
    sapma: [[0, 5], [0.35, 5.25]],
    nisan: durbun([2.5, 5], 1, 0.72, { sure: 0.3 }),
    dikey: [0, 0] }),
  // --- AĞIR MAKİNELİLER
  kuyruklu: S({ kimlik: 'kuyruklu', ad: 'Kuyruklu', sinif: 'agir', yuva: 1, fiyat: 1600, rol: 'Ateş sürdükçe isabeti artar',
    tur: 'oto', atisHizi: 13, sarjor: 50, yedek: 100, dolum: 3.25, cekme: 1.25, hiz: 5.13, delme: 'yuksek',
    hasar: [[30, 75, 30, 25], [45, 70, 28, 23]],
    ilk: 1, nisanIlk: 0.9, nisanAzami: 0.55, azami: 0.7, comelCarpan: 0.6, yuruHata: 3, kosHata: 6.5, havaHata: 10, comelHata: 0.4, kosEsik: 0.66,
    sapma: [[0, 1], [12, 0.7]], toparlanma: 0.65,
    nisan: nisan(1.15, 1, 0.76, { sure: 0.24 }),
    dikey: [0, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67, 0.2, 0.18],
    yatay: [[0.2, 0], [6, 0], [10, 1.5], [15, 1.85], [20, 1.95], [27.7, 2.4], [44, 2.75]] }),
  kehkesan: S({ kimlik: 'kehkesan', ad: 'Kehkeşan', sinif: 'agir', yuva: 1, fiyat: 3200, rol: 'Duvar arkası ve hat kapama; ateş sürdükçe hızlanır',
    tur: 'oto', atisHizi: 12, azamiHiz: 15.6, hizMermi: 14, sarjor: 100, yedek: 200, dolum: 5, cekme: 1.5, hiz: 4.3, delme: 'yuksek', // hiz: ağır, yavaş yürütür (kullanıcı 25.12). hizMermi (kaç mermide azami hız) DOĞRULANMADI
    hasar: [[30, 95, 38, 32], [45, 77, 31, 26]],
    ilk: 0.8, nisanIlk: 0.79, nisanAzami: 1.36, azami: 1.3, comelCarpan: 0.6, yuruHata: 3, kosHata: 6.5, havaHata: 10, comelHata: 0.4, kosEsik: 0.66,
    sapma: [[0, 0.8], [35, 1.1], [75, 1.3]], toparlanma: 0.65,
    nisan: nisan(1.15, 1.3, 0.76, { sure: 0.26, tepme: 0.7 }),
    dikey: [0, 0.35, 0.65, 0.73, 0.73, 0.73, 0.73, 0.73, 0.73, 0.73, 0.73, 0.16],
    yatay: [[0, 0], [1, 0], [9, 1.65], [16.41, 1.8], [25.2, 2.5], [32.06, 2], [38.9, 2.75], [47.57, 2.6], [54.03, 3.5], [63.37, 3.15], [70.71, 3.75]] }),
  // --- BIÇAK: önden/arkadan. Sağ tık toparlanması 1,0 sn (13.11)
  bicak: { kimlik: 'hilal', ad: 'Hilal', sinif: 'yakin', yuva: 3, fiyat: 0, rol: 'Sessiz ve hızlı; arkadan iki kat', yakin: true, hiz: 6.75, cekme: 0.6, menzil: 2.1, arkadan: 2,
    hafif: { hasar: 50, sure: 0.62, an: 0.13 }, agir: { hasar: 75, sure: 1.0, an: 0.32 },
    ilk: 0, nisanIlk: 0, azami: 0, sapma: [[0, 0]], yuruHata: 0, kosHata: 0, havaHata: 0, nisan: null },
};
export const VARSAYILAN_TABANCA = 'tabanca', BICAK = 'bicak';
export const sinifSilahlari = (sinif) => Object.keys(SILAHLAR).filter((a) => SILAHLAR[a].sinif === sinif).sort((a, b) => SILAHLAR[a].fiyat - SILAHLAR[b].fiyat);

// --- KALKANLAR. emme: hasarın kalkana giden payı; gerisi ve taşan cana geçer.
// Gelgit'in 3 sn / 12,5 puan/sn ve "yeni hasar sayacı sıfırlar" kuralı BİZİM KARARIMIZ (kaynakta kesin değer yok).
export const KALKANLAR = {
  hale: { ad: 'Hale', fiyat: 400, puan: 25, emme: 0.66, havuz: 0, not: 'Işık halkası; hasarın üçte ikisini tutar, 25’te kırılır.' },
  gelgit: { ad: 'Gelgit', fiyat: 650, puan: 25, emme: 1, havuz: 50, gecikme: 3, dolumHizi: 12.5, not: 'Çekilir, geri gelir; 25’i tam tutar, 50’lik havuzdan dolar.' },
  gokdemir: { ad: 'Gökdemir', fiyat: 1000, puan: 50, emme: 0.66, havuz: 0, not: 'Göktaşı demiri; hasarın üçte ikisini tutar, 50’de kırılır.' },
};
export const VARSAYILAN_EMME = 0.66; // türü yazılmamış kalkan (yetenek simülasyonu, eski kayıt)

// --- DUVAR DELME: malzeme sınıfı × silah gücü. [azami kalınlık m, ince duvarda çarpan, metre başına düşüm]
// Kaynak yalnız "düşük/orta/yüksek" der; metre ve yüzde BİZİM KARARIMIZ. Taş, karo, çakıl ve kalın duvar geçirmez.
export const DELME = {
  ahsap: { dusuk: [0.9, 0.6, 0.3], orta: [1.7, 0.8, 0.2], yuksek: [2.2, 0.95, 0.15] },
  metal: { dusuk: [0.05, 0.4, 2], orta: [0.15, 0.6, 1.5], yuksek: [0.35, 0.8, 1.2] },
  siva: { orta: [0.25, 0.4, 0.6], yuksek: [0.5, 0.65, 0.6] },
};
export const DELME_ADI = { dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' };
export function delmeCarpani(malzeme, guc, kalinlik) { const d = DELME[malzeme]?.[guc]; return !d || kalinlik > d[0] ? 0 : Math.max(0.2, Math.round((d[1] - d[2] * kalinlik) * 100) / 100); }
