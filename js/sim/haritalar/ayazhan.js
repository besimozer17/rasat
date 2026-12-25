// AYAZHAN: karlı bir dağ geçidinde, teleferik istasyonunun çevresine kurulmuş han. Yalnız veri; çarpışma parçalarını haritalar/ortak.js üretir.
// Eksenler: x doğu(+), z güney(+), y yukarı. ÇAPRAZ harita: saldıran GÜNEYBATI köşede (y=1), savunan KUZEYDOĞU köşede (y=2).
// A kuzeybatıda ve yüksek (y=3), B güneydoğuda ve alçak (y=0), orta bir düzlük (y=2). A yolundan ortaya sızan Fırın Geçidi yalnız A yanındadır.
export const KIMLIK = 'ayazhan', AD = 'Ayazhan', TANITIM = 'Karlı bir geçitte teleferik istasyonu ve hanı. Soğuk gölgeler, sıcak pencereler.';

// Yürünebilir zeminler: [x0,x1,z0,z1,y, malzeme]  (kar: basılmış kar, tas: süpürülmüş taş, ahsap: döşeme, buz)
export const ZEMINLER = [
  // saldıran: Kızak Alanı ve üç çıkış
  [-34, -20, 20, 33, 1, 'kar'], [-34, -28, -9, 15, 2, 'kar'], [-34, -20, -22, -14, 3, 'kar'],
  [-28, -12, 0, 5, 2, 'ahsap'], [-20, -7, 19.5, 25, 1, 'tas'], [-12, -7, 12, 14, 2, 'tas'],
  [-16, 10, 27.5, 33, 0, 'kar'], [10, 22, 25, 33, 0, 'kar'], [15, 22, 20, 25, 0, 'kar'],
  // A: Çan Avlusu
  [-20, 4, -36, -15, 3, 'tas'],
  // orta: Teleferik Meydanı
  [-12, 9, -6, 12, 2, 'kar'], [-4, 1, -10, -6, 2, 'tas'], [5, 9, -16, -6, 2, 'tas'],
  // B: Buz Ambarı
  [15, 36, -4, 20, 0, 'buz'], [24, 30, -8, -4, 0, 'tas'],
  // savunan: Nöbet Tepesi ve arka yollar
  [17, 33, -34, -16, 2, 'kar'], [5, 17, -21, -16, 2, 'tas'], [13, 17, -31, -25, 2, 'tas'], [4, 9, -31, -25, 3, 'tas'], [24, 30, -16, -14, 2, 'tas'],
  // teraslar
  [-20, -15.5, -36, -29, 4.6, 'ahsap'], [31, 36, -4, 2.5, 1.6, 'ahsap'],
];

// Merdivenler: [x0,x1,z0,z1,eksen, küçük uçtaki y, büyük uçtaki y]
export const MERDIVENLER = [
  [-34, -28, 15, 20, 'z', 2, 1], [-34, -28, -14, -9, 'z', 3, 2],
  [-12, -7, 14, 19.5, 'z', 2, 1], [-20, -16, 27.5, 33, 'x', 1, 0],
  [-4, 1, -15, -10, 'z', 3, 2], [9, 15, -1, 4, 'x', 2, 0],
  [9, 13, -31, -25, 'x', 3, 2], [24, 30, -14, -8, 'z', 2, 0],
  [-20, -15.5, -29, -26, 'z', 4.6, 3], [-15.5, -12.5, -36, -32.5, 'x', 4.6, 3],
  [31, 36, 2.5, 5.3, 'z', 1.6, 0],
];

// Yapılar: tam yükseklikte, geçirmez. ton: duvar türü (0 taş han, 1 kütük, 2 sıva + ahşap çatkı), cati: besik | kirma | duz | ocak (tüten bacalı)
export const YAPILAR = [
  // kuzey
  { x0: -20, x1: 0, z0: -43, z1: -36, y: 9.6, ton: 0, cati: 'besik' }, { x0: 0, x1: 17, z0: -43, z1: -31, y: 9.0, ton: 1, cati: 'besik' },
  { x0: -42, x1: -20, z0: -38, z1: -22, y: 8.8, ton: 2, cati: 'kirma' }, { x0: 17, x1: 34, z0: -42, z1: -34, y: 8.6, ton: 0, cati: 'besik' },
  { x0: 5, x1: 17, z0: -25, z1: -21, y: 7.4, ton: 0, cati: 'duz' }, { x0: 4, x1: 5, z0: -25, z1: -15, y: 7.4, ton: 0, cati: 'duz' },
  // batı
  { x0: -42, x1: -34, z0: -22, z1: -5, y: 8.4, ton: 1, cati: 'besik' }, { x0: -43, x1: -34, z0: 6, z1: 22, y: 8.0, ton: 0, cati: 'kirma' },
  { x0: -28, x1: -20, z0: -14, z1: 0, y: 8.6, ton: 0, cati: 'besik' }, { x0: -20, x1: -12, z0: -15, z1: 0, y: 9.4, ton: 2, cati: 'ocak' }, { x0: -12, x1: -4, z0: -15, z1: -6, y: 8.2, ton: 1, cati: 'besik' },
  { x0: -28, x1: -20, z0: 5, z1: 20, y: 8.8, ton: 1, cati: 'besik' }, { x0: -20, x1: -12, z0: 5, z1: 19.5, y: 9.8, ton: 0, cati: 'ocak' },
  // orta
  { x0: 1, x1: 5, z0: -15, z1: -6, y: 7.6, ton: 0, cati: 'duz' }, { x0: 9, x1: 15, z0: -16, z1: -1, y: 9.0, ton: 1, cati: 'besik' },
  { x0: -4, x1: 3.5, z0: 0, z1: 5.5, y: 7.6, ton: 3, cati: 'istasyon' },
  { x0: 15, x1: 24, z0: -16, z1: -4, y: 9.4, ton: 2, cati: 'kirma' }, { x0: 30, x1: 40, z0: -16, z1: -4, y: 8.4, ton: 0, cati: 'besik' },
  { x0: -7, x1: 2, z0: 12, z1: 27.5, y: 8.6, ton: 2, cati: 'besik' }, { x0: 2, x1: 10, z0: 12, z1: 27.5, y: 7.8, ton: 1, cati: 'besik' },
  { x0: 9, x1: 15, z0: 4, z1: 12, y: 8.8, ton: 0, cati: 'ocak' }, { x0: 10, x1: 15, z0: 12, z1: 25, y: 9.2, ton: 0, cati: 'kirma' },
  // güney ve doğu
  { x0: -20, x1: -7, z0: 25, z1: 27.5, y: 5.6, ton: 0, cati: 'duz' }, { x0: -34, x1: -20, z0: 33, z1: 40, y: 7.6, ton: 1, cati: 'besik' },
  { x0: -2, x1: 10, z0: 33, z1: 41, y: 7.8, ton: 2, cati: 'kirma' }, { x0: 22, x1: 36, z0: 20, z1: 34, y: 8.6, ton: 1, cati: 'besik' },
  { x0: 36, x1: 44, z0: -4, z1: 20, y: 6.4, ton: 0, cati: 'buzul' },
];

// Çan kulesi: A'nın kuzeydoğu köşesinden taşar, bütün haritadan görünür
export const KULE = { x: 2.6, z: -35.6, r: 4, y0: 3, y1: 13.6 };

// Kapılar. eksen: geçidin açıklığı hangi eksende
export const KEMERLER = [
  { x0: -20.5, x1: -19.5, z0: -22, z1: -15, y: 3, eksen: 'z', pay: 1, bas: 2.2, ust: 7.4, ad: 'A' },
  { x0: -4, x1: 1, z0: -15.5, z1: -14.5, y: 3, eksen: 'x', pay: 0.6, bas: 2.0, ust: 7.0, ad: 'A' },
  { x0: 4, x1: 5, z0: -31, z1: -25, y: 3, eksen: 'z', pay: 0.9, bas: 2.0, ust: 7.0, ad: 'A' },
  { x0: 15, x1: 22, z0: 19.5, z1: 20.5, y: 0, eksen: 'x', pay: 1.2, bas: 2.2, ust: 6.6, ad: 'B' },
  { x0: 14.5, x1: 15.5, z0: -1, z1: 4, y: 0, eksen: 'z', pay: 0.6, bas: 2.0, ust: 6.6, ad: 'B' },
  { x0: 24, x1: 30, z0: -4.5, z1: -3.5, y: 0, eksen: 'x', pay: 0.9, bas: 2.1, ust: 6.4, ad: 'B' },
  { x0: -20.5, x1: -19.5, z0: 19.5, z1: 25, y: 1, eksen: 'z', pay: 0.8, bas: 2.0, ust: 6.2 },
  { x0: 5, x1: 9, z0: -10, z1: -9, y: 2, eksen: 'x', pay: 0.45, bas: 2.0, ust: 6.6 },
];

// Siperler (görsel sınırı çarpışmayla aynı). tur -> cizim/ayazhan-gorsel.js. kasa: sandık (delinir), blok: kar tutmuş duvarcık, perde: kütük perde,
// odun: istif, buz: buz kalıbı, soba: ateş çanağı, can: devrilmiş dev çan, vagon: teleferik kabini, cam: çam ağacı
export const SIPERLER = [
  // A
  { tur: 'can', x: -8, z: -25, r: 1.7, y: 3, h: 2.6, kapali: true },
  { tur: 'kasa', x0: -15.4, x1: -13.8, z0: -23, z1: -21.4, y: 3, h: 2.3 }, { tur: 'kasa', x0: -15.2, x1: -14.1, z0: -21.4, z1: -20.3, y: 3, h: 1.1 },
  { tur: 'blok', x0: -2.6, x1: -2, z0: -29, z1: -25, y: 3, h: 1.3 }, { tur: 'blok', x0: -9.6, x1: -6.4, z0: -18.8, z1: -18.2, y: 3, h: 1.3 },
  { tur: 'odun', x0: -10.5, x1: -7.5, z0: -36, z1: -34.7, y: 3, h: 2.2 }, { tur: 'cam', x: 2.4, z: -16.8, r: 0.9, y: 3, h: 1.2, kapali: true },
  { tur: 'soba', x: -17.6, z: -24.6, r: 0.6, y: 3, h: 1.2, kapali: true },
  // B
  { tur: 'perde', x0: 23, x1: 30.2, z0: -0.8, z1: -0.2, y: 0, h: 3.2 },
  { tur: 'buz', x0: 24.4, x1: 27, z0: 6.6, z1: 9.2, y: 0, h: 2.6 }, { tur: 'buz', x0: 27, x1: 28.2, z0: 7.2, z1: 8.4, y: 0, h: 1.2 },
  { tur: 'kasa', x0: 17.6, x1: 19.2, z0: 11.4, z1: 13, y: 0, h: 2.3 }, { tur: 'kasa', x0: 19.2, x1: 20.3, z0: 11.7, z1: 12.8, y: 0, h: 1.1 },
  { tur: 'buz', x0: 20.4, x1: 22, z0: 2.2, z1: 3.8, y: 0, h: 2.4 }, { tur: 'blok', x0: 30.4, x1: 31, z0: 9, z1: 12.4, y: 0, h: 1.3 },
  { tur: 'buz', x0: 33.6, x1: 36, z0: 16.6, z1: 19, y: 0, h: 2.4 }, { tur: 'buz', x0: 25, x1: 26.2, z0: 15.4, z1: 16.6, y: 0, h: 1.2 },
  { tur: 'soba', x: 17, z: 6.4, r: 0.6, y: 0, h: 1.2, kapali: true },
  // orta
  { tur: 'kasa', x0: 6.6, x1: 8.2, z0: 8.6, z1: 10.2, y: 2, h: 2.3 }, { tur: 'blok', x0: -9.4, x1: -8.8, z0: -3.6, z1: -0.8, y: 2, h: 1.3 },
  { tur: 'vagon', x0: -7.4, x1: -4.2, z0: 2.6, z1: 4.8, y: 2, h: 2.7 }, { tur: 'odun', x0: -4, x1: -1.2, z0: 10.8, z1: 12, y: 2, h: 1.2 }, { tur: 'kasa', x0: 1.6, x1: 2.7, z0: -4.4, z1: -3.3, y: 2, h: 1.1 },
  // yollar
  { tur: 'vagon', x0: -31.6, x1: -28.9, z0: 26.4, z1: 28.6, y: 1, h: 2.7 }, { tur: 'blok', x0: -24.4, x1: -23.8, z0: 22.4, z1: 25.4, y: 1, h: 1.3 },
  { tur: 'perde', x0: -32, x1: -28, z0: 8.4, z1: 9, y: 2, h: 2.9 }, { tur: 'odun', x0: -34, x1: -31.7, z0: -0.6, z1: 0.6, y: 2, h: 2.2 }, { tur: 'kasa', x0: -29.2, x1: -28.1, z0: -6.8, z1: -5.7, y: 2, h: 1.1 },
  { tur: 'cam', x: -32.6, z: -20.6, r: 0.9, y: 3, h: 1.2, kapali: true }, { tur: 'blok', x0: -25.6, x1: -25, z0: -18, z1: -14.6, y: 3, h: 1.3 },
  { tur: 'perde', x0: -10.6, x1: -10, z0: 27.5, z1: 30.8, y: 0, h: 2.9 }, { tur: 'perde', x0: 1, x1: 1.6, z0: 29.7, z1: 33, y: 0, h: 2.9 }, { tur: 'kasa', x0: 11, x1: 12.6, z0: 25.2, z1: 26.8, y: 0, h: 2.3 },
  { tur: 'odun', x0: 20.7, x1: 22, z0: 28, z1: 31, y: 0, h: 2.2 },
  { tur: 'perde', x0: 15.6, x1: 16.2, z0: -31, z1: -27.1, y: 2, h: 2.9 }, { tur: 'perde', x0: 7.6, x1: 8.2, z0: -28.9, z1: -25, y: 3, h: 2.9 }, { tur: 'perde', x0: 22, x1: 26.4, z0: -19.6, z1: -19, y: 2, h: 2.9 }, { tur: 'cam', x: 31, z: -30.6, r: 0.9, y: 2, h: 1.2, kapali: true },
  { tur: 'kasa', x0: 10.6, x1: 11.7, z0: -17.2, z1: -16.1, y: 2, h: 1.1 },
];

// Üstü örtülü geçit: Fırın Geçidi (ortaya sızma yolu)
export const ORTULER = [{ x0: -27, x1: -13, z0: 0, z1: 5, y: 5, ust: 5.3, ad: 'firin' }];
// B'nin doğu yanındaki sundurma: sütunlar çarpışır
export const REVAKLAR = [{ x0: 31.6, x1: 36, z0: 6, z1: 20, y: 0, tavan: 4.4, ust: 4.8, sutunX: 31.9, sutunZ: [6.4, 13, 19.6], r: 0.24 }];
// Pahlı köşeler: [köşe x, z, x yönünde kol, z yönünde kol, taban y, tepe y, ton]
export const KOSELER = [
  [-20, -36, 0.01, 0.01, 3, 3.1, 0], [4, -15, -2.4, -2.4, 3, 7, 0], [-34, -22, 2.8, 2.8, 3, 7.4, 1], [-12, -6, 2.4, 2.4, 2, 6.6, 1], [9, 12, -2.2, -2.2, 2, 6.8, 0],
  [15, 20, 2, -2, 0, 6.2, 0], [36, -4, -0.01, 0.01, 0, 0.1, 0], [22, 33, -2.4, -2.4, 0, 1.1, 1], [-7, 25, -2, -2, 1, 5.6, 0], [17, -16, 2.2, -2.2, 2, 6.4, 0],
].filter((k) => Math.abs(k[2]) > 0.1 && k[5] > 1.2);

// Korkuluklar: uçuruma açık kenarlar. Üstlerinde görünmez engel vardır.
export const KORKULUKLAR = [
  { x0: -34.4, x1: -34, z0: 22, z1: 33.4, y: 1, h: 1.1 }, { x0: -34.4, x1: -34, z0: -5, z1: 6, y: 2, h: 1.1 },
  { x0: -20, x1: -2, z0: 33, z1: 33.4, y: 0, h: 1.1 }, { x0: 10, x1: 22, z0: 33, z1: 33.4, y: 0, h: 1.1 },
  { x0: 33, x1: 33.4, z0: -34, z1: -16, y: 2, h: 1.1 },
];

// Tırmanılabilir balkonlar (yalnız tırmanan yetenekler çıkar; kurallar haritalar/balkon.js)
export const BALKONLAR = [
  { ad: 'Çan Avlusu', x0: -15.76, x1: -12.56, z0: -16.24, z1: -15, y: 6.25, dis: 'n' },
  { ad: 'Buz Ambarı', x0: 15, x1: 16.24, z0: 11.8, z1: 15, y: 3.25, dis: 'e' },
  { ad: 'Meydan, kuzey', x0: 7.76, x1: 9, z0: -5.8, z1: -2.6, y: 5.25, dis: 'w' },
  { ad: 'Meydan, güney', x0: 7.76, x1: 9, z0: 6.4, z1: 9.2, y: 5.25, dis: 'w' },
  { ad: 'Orta Kapısı', x0: 13.24, x1: 16.44, z0: -21, z1: -19.76, y: 5.25, dis: 's' },
  { ad: 'Ahır Önü', x0: -18.96, x1: -15.16, z0: 19.5, z1: 20.74, y: 4.25, dis: 's' },
  { ad: 'Uçurum Yolu', x0: -29.24, x1: -28, z0: -4.56, z1: -0.96, y: 5.25, dis: 'w' },
  { ad: 'Odunluk', x0: 20.76, x1: 22, z0: 21.04, z1: 24.24, y: 3.25, dis: 'w' },
  { ad: 'B arkası', x0: 24, x1: 25.24, z0: -7.76, z1: -5.36, y: 3.25, dis: 'e' },
  { ad: 'Çamlı Dönemeç', x0: -30.96, x1: -27.76, z0: -22, z1: -20.76, y: 6.25, dis: 's' },
].map((b) => ({ ...b, tur: 'han' }));

export const BOLGELER = {
  A: { ad: 'Çan Avlusu', kurma: [-12, -4, -29, -21], alan: [-20, 4, -36, -15], renk: '#ff9d3f' },
  B: { ad: 'Buz Ambarı', kurma: [21, 29, 4, 12], alan: [15, 36, -4, 20], renk: '#43cfe0' },
};

// Çağrı adları: küçük olan önce gelir
export const YERLER = [
  ['A Nöbet Balkonu', -20, -12.5, -36, -26], ['B Yükleme Sekisi', 31, 36, -4, 5.3], ['Sundurma', 31.6, 36, 5.3, 20],
  ['A Kurma', -12, -4, -29, -21], ['B Kurma', 21, 29, 4, 12],
  ['Çan Avlusu', -20, 4, -36, -15], ['Buz Ambarı', 15, 36, -4, 20],
  ['Kızak Alanı', -34, -20, 20, 33], ['Uçurum Yolu', -34, -28, -9, 20], ['Çamlı Dönemeç', -34, -20, -22, -9],
  ['Fırın Geçidi', -28, -12, 0, 5], ['Ahır Önü', -20, -7, 12, 25], ['Kar Yolu', -20, 10, 27.5, 33], ['Odunluk', 10, 22, 20, 33],
  ['Çan Merdiveni', -4, 1, -15, -6], ['Buz Merdiveni', 9, 15, -1, 4], ['Teleferik Meydanı', -12, 9, -6, 12],
  ['Orta Kapısı', 5, 17, -21, -6], ['A Arkası', 4, 17, -31, -25], ['B Arkası', 24, 30, -16, -4], ['Nöbet Tepesi', 17, 33, -34, -16],
];

export const DOGMA = {
  saldiran: [[-29, 31], [-26.6, 31.2], [-26.4, 28.6], [-24, 30], [-22.6, 27.6]].map(([x, z]) => ({ x, y: 1, z, yaw: -Math.PI / 4 })),
  savunan: [[21.6, -31.8], [24.2, -31], [26.8, -31.8], [24.4, -28.4], [27.2, -28]].map(([x, z]) => ({ x, y: 2, z, yaw: Math.PI * 0.75 })),
};

// Alım evresi bariyerleri. Savunanınkiler iki bölgeyi içine alır; orta boştur.
export const BARIYERLER = [
  { taraf: 'saldiran', ad: 'Uçurum Yolu', x0: -34, x1: -28, z0: 19.7, z1: 20, y: 1 },
  { taraf: 'saldiran', ad: 'Ahır Önü', x0: -20.2, x1: -19.8, z0: 19.5, z1: 25, y: 1 },
  { taraf: 'saldiran', ad: 'Kar Yolu', x0: -20, x1: -19.7, z0: 27.5, z1: 33, y: 1 },
  { taraf: 'savunan', ad: 'A Kapısı', x0: -20.2, x1: -19.8, z0: -22, z1: -15, y: 3 },
  { taraf: 'savunan', ad: 'Çan Merdiveni', x0: -4, x1: 1, z0: -15.2, z1: -14.8, y: 3 },
  { taraf: 'savunan', ad: 'Orta Kapısı', x0: 5, x1: 9, z0: -9.7, z1: -9.3, y: 2 },
  { taraf: 'savunan', ad: 'Buz Merdiveni', x0: 14.8, x1: 15.2, z0: -1, z1: 4, y: 0 },
  { taraf: 'savunan', ad: 'B Kapısı', x0: 15, x1: 22, z0: 19.8, z1: 20.2, y: 0 },
];

// Ulti küreleri: iki yan yolda, bölgelerin dışında
export const KURELER = [{ id: 'A', x: -30.6, y: 2, z: -3 }, { id: 'B', x: 7, y: 0, z: 30.6 }];

// Süre ölçüm noktaları (testler/harita-yeni.test.js hesaplar)
export const OLCUM = {
  gecitA: [-21.5, -18.5], gecitB: [18.5, 21.5], ortaMeydan: [-9.5, 8],
  tutusA: [0.5, -24], tutusB: [27.5, -1.5], kurmaA: [-11, -23], kurmaB: [22.5, 11], saldiran: [-26.4, 28.6], savunan: [24.4, -28.4],
};

// Antrenman kuklaları (16): yol verilirse iki nokta arasında gidip gelir
export const KUKLALAR = [
  { x: -5, z: -31 }, { x: -17.6, z: -18 }, { x: -1, z: -20 }, { yol: [[-13, -26.5], [-13, -30.5]], hiz: 2.6 },
  { x: 32, z: -1.6 }, { x: 23, z: 17 }, { yol: [[20, 7], [23, 15]], hiz: 5.4 }, { x: 30, z: 5.6 },
  { x: -6, z: 7 }, { yol: [[-8, -4.6], [0, -4.6]], hiz: 3 }, { x: 5.8, z: 9.4, comel: true }, { x: 7, z: -12 },
  { yol: [[-32, 5], [-32, 13]], hiz: 2.6 }, { x: 18, z: 28 }, { x: -24, z: -20 }, { yol: [[-8, 32], [-1, 32]], hiz: 4 },
];

// Küçük haritadaki yazı ayarları
export const YAZI2D = {
  kisa: { 'A Nöbet Balkonu': 'Nöbet Balkonu', 'B Yükleme Sekisi': 'Yükleme Sekisi', 'Çan Avlusu': '', 'Buz Ambarı': '', 'A Kurma': '', 'B Kurma': '' },
  kay: { 'Teleferik Meydanı': 6, 'Uçurum Yolu': -4 }, bolge: { A: [-8, -18.4], B: [24, 14.6] },
};
