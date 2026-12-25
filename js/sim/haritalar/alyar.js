// ALYAR: kızıl kum taşı bir kanyona oyulmuş, asma bahçeli kent. Yalnız veri; çarpışma parçalarını haritalar/ortak.js üretir.
// Eksenler: x doğu(+), z güney(+), y yukarı. Saldıran KUZEYDE (y=2), savunan GÜNEYDE (y=2). A batıda ve yüksek (y=3), B doğuda ve alçak (y=0).
// İKİ ORTA: Üst Sokak (y=3) A'ya, Dere Yatağı (y=0) B'ye açılır; ikisini Kuyu Basamağı bağlar. Üst sokaktan dereye atlanır, geri çıkılmaz.
export const KIMLIK = 'alyar', AD = 'Alyar', TANITIM = 'Kızıl kayaya oyulmuş, asma bahçeli kanyon kenti. İki orta yol: biri yukarıda, biri dere yatağında.';

// Yürünebilir zeminler: [x0,x1,z0,z1,y, malzeme]
export const ZEMINLER = [
  // saldıran: Kervan Düzlüğü ve yan yollar
  [-9, 13, -38, -27, 2, 'kum'], [-36, -9, -36, -30, 2, 'kum'], [-36, -30, -30, -24, 2, 'kum'], [-36, -30, -19, -6, 3, 'tas'],
  [13, 34, -36, -30, 2, 'kum'], [28, 34, -30, -24, 2, 'kum'], [28, 34, -17, -8, 0, 'tas'],
  // A: Çark Avlusu
  [-38, -14, -6, 16, 3, 'karo'], [-14, -12, -4, 1, 3, 'tas'],
  // üst orta
  [-6, -1, -22, -6, 3, 'tas'], [-12, -1, -6, 6, 3, 'tas'], [-12, -7, 6, 20, 3, 'tas'],
  // alt orta: Dere Yatağı
  [6, 11, -20, -8, 0, 'kum'], [-1, 12, -8, 10, 0, 'kum'], [2, 7, 10, 18, 0, 'kum'], [12, 18, 4, 9, 0, 'kum'],
  // B: Limonluk
  [18, 40, -8, 14, 0, 'cim'], [18, 24, 14, 20, 0, 'tas'],
  // savunan: Gölgelik ve arka yollar
  [-12, 14, 25, 37, 2, 'tas'], [-20, -12, 26, 32, 2, 'tas'], [-20, -14, 16, 20, 3, 'tas'], [14, 24, 27, 33, 2, 'tas'],
  // teraslar
  [-38, -33, 9, 16, 4.6, 'tas'], [35, 40, 7, 14, 1.6, 'tas'],
];

// Merdivenler: [x0,x1,z0,z1,eksen, küçük uçtaki y, büyük uçtaki y]
export const MERDIVENLER = [
  [-36, -30, -24, -19, 'z', 2, 3], [28, 34, -24, -17, 'z', 2, 0],
  [-6, -1, -27, -22, 'z', 2, 3], [6, 11, -27, -20, 'z', 2, 0],
  [-1, 6, 1, 5, 'x', 3, 0],
  [-12, -7, 20, 25, 'z', 3, 2], [2, 7, 18, 25, 'z', 0, 2],
  [-20, -14, 20, 26, 'z', 3, 2], [18, 24, 20, 27, 'z', 0, 2],
  [-38, -33, 6.2, 9, 'z', 3, 4.6], [-33, -30.2, 12.5, 16, 'x', 4.6, 3],
  [35, 40, 4.2, 7, 'z', 0, 1.6], [32.3, 35, 10.5, 14, 'x', 0, 1.6],
];

// Yapılar. ton: 0 kızıl kesme taş, 1 toz pembe kerpiç, 2 kireç badana, cati: teras (bahçeli) | kaya (yekpare yar) | kubbe | siper (dişli)
export const YAPILAR = [
  // kuzey
  { x0: -9, x1: 13, z0: -44, z1: -38, y: 10.5, ton: 0, cati: 'kaya' }, { x0: -36, x1: -9, z0: -42, z1: -36, y: 9.2, ton: 0, cati: 'kaya' }, { x0: 13, x1: 34, z0: -42, z1: -36, y: 9.6, ton: 0, cati: 'kaya' },
  { x0: -43, x1: -36, z0: -42, z1: -19, y: 10.4, ton: 0, cati: 'kaya' }, { x0: -43, x1: -36, z0: -19, z1: -6, y: 8.8, ton: 1, cati: 'teras' },
  { x0: 34, x1: 42, z0: -42, z1: -22, y: 9.8, ton: 0, cati: 'kaya' }, { x0: 34, x1: 43, z0: -22, z1: -8, y: 8.2, ton: 2, cati: 'teras' },
  // iç kuzey
  { x0: -30, x1: -18, z0: -30, z1: -18, y: 8.4, ton: 1, cati: 'teras' }, { x0: -18, x1: -9, z0: -30, z1: -18, y: 9.6, ton: 2, cati: 'kubbe' }, { x0: -9, x1: -6, z0: -27, z1: -18, y: 8.0, ton: 1, cati: 'siper' },
  { x0: -30, x1: -14, z0: -18, z1: -6, y: 9.2, ton: 0, cati: 'teras' }, { x0: -14, x1: -6, z0: -18, z1: -6, y: 8.6, ton: 1, cati: 'teras' },
  { x0: -1, x1: 6, z0: -27, z1: -8, y: 8.8, ton: 2, cati: 'teras' }, { x0: 11, x1: 13, z0: -27, z1: -8, y: 7.6, ton: 0, cati: 'siper' },
  { x0: 13, x1: 28, z0: -30, z1: -19, y: 9.0, ton: 1, cati: 'teras' }, { x0: 13, x1: 18, z0: -19, z1: -8, y: 8.2, ton: 2, cati: 'kubbe' }, { x0: 18, x1: 28, z0: -19, z1: -8, y: 8.8, ton: 0, cati: 'teras' },
  // orta
  { x0: -14, x1: -12, z0: -6, z1: -4, y: 7.6, ton: 0, cati: 'siper' }, { x0: -14, x1: -12, z0: 1, z1: 26, y: 7.8, ton: 1, cati: 'siper' },
  { x0: -7, x1: -1, z0: 6, z1: 25, y: 8.8, ton: 2, cati: 'teras' }, { x0: -1, x1: 2, z0: 10, z1: 25, y: 8.0, ton: 1, cati: 'siper' },
  { x0: 12, x1: 18, z0: -8, z1: 4, y: 8.0, ton: 1, cati: 'teras' }, { x0: 12, x1: 18, z0: 9, z1: 14, y: 8.6, ton: 0, cati: 'teras' }, { x0: 7, x1: 12, z0: 10, z1: 25, y: 8.2, ton: 1, cati: 'teras' }, { x0: 12, x1: 18, z0: 14, z1: 27, y: 9.0, ton: 2, cati: 'kubbe' },
  // batı, doğu, güney
  { x0: -44, x1: -38, z0: -6, z1: 16, y: 13, ton: 0, cati: 'kaya' }, { x0: -38, x1: -20, z0: 16, z1: 33, y: 8.8, ton: 1, cati: 'teras' },
  { x0: 40, x1: 45, z0: -8, z1: 14, y: 11, ton: 0, cati: 'kaya' }, { x0: 24, x1: 41, z0: 14, z1: 30, y: 8.4, ton: 2, cati: 'teras' }, { x0: 24, x1: 31, z0: 30, z1: 36, y: 7.6, ton: 1, cati: 'teras' },
  { x0: -20, x1: -12, z0: 32, z1: 39, y: 8.4, ton: 0, cati: 'teras' }, { x0: 14, x1: 24, z0: 33, z1: 40, y: 7.8, ton: 0, cati: 'teras' },
];

// Güvercin kulesi: üst sokakla dere arasında, iki ortadan da görünür
export const KULE = { x: 1.6, z: -10.2, r: 3.4, y0: 0, y1: 12.6 };

// Kapılar. eksen: geçidin açıklığı hangi eksende
export const KEMERLER = [
  { x0: -36, x1: -30, z0: -7, z1: -6, y: 3, eksen: 'x', pay: 0.9, bas: 2.2, ust: 8.0, ad: 'A' },
  { x0: -13.5, x1: -12.5, z0: -4, z1: 1, y: 3, eksen: 'z', pay: 0.6, bas: 2.0, ust: 7.0, ad: 'A' },
  { x0: -20, x1: -14, z0: 16, z1: 17, y: 3, eksen: 'x', pay: 0.9, bas: 2.0, ust: 7.2, ad: 'A' },
  { x0: 28, x1: 34, z0: -9, z1: -8, y: 0, eksen: 'x', pay: 0.9, bas: 1.6, ust: 6.8, ad: 'B' },
  { x0: 17, x1: 18, z0: 4, z1: 9, y: 0, eksen: 'z', pay: 0.6, bas: 2.0, ust: 6.4, ad: 'B' },
  { x0: 18, x1: 24, z0: 14, z1: 15, y: 0, eksen: 'x', pay: 0.9, bas: 2.0, ust: 6.6, ad: 'B' },
  { x0: -6, x1: -1, z0: -20, z1: -19, y: 3, eksen: 'x', pay: 0.6, bas: 2.0, ust: 7.2 },
  { x0: 6, x1: 11, z0: -19, z1: -18, y: 0, eksen: 'x', pay: 0.6, bas: 2.2, ust: 6.6 },
  { x0: -12, x1: -7, z0: 12, z1: 13, y: 3, eksen: 'x', pay: 0.6, bas: 2.0, ust: 7.2 },
];

// Siperler (görsel sınırı çarpışmayla aynı). tur -> cizim/alyar-gorsel.js. kasa: sandık (delinir), blok: taş duvarcık, perde: oyma taş perde,
// kup: dev küp, kuyu: su kuyusu, dikit: aşınmış kaya sütunu, saksi: bitkili taş tekne, hali: halı yığını
export const SIPERLER = [
  // A
  { tur: 'kuyu', x: -26, z: 3, r: 1.7, y: 3, h: 1.2 },
  { tur: 'kasa', x0: -21, x1: -19.4, z0: 6.4, z1: 8, y: 3, h: 2.3 }, { tur: 'kasa', x0: -19.4, x1: -18.3, z0: 6.7, z1: 7.8, y: 3, h: 1.1 },
  { tur: 'saksi', x0: -33.6, x1: -32.8, z0: 0.4, z1: 3.6, y: 3, h: 1.3 }, { tur: 'blok', x0: -27.4, x1: -24.2, z0: 11.4, z1: 12, y: 3, h: 1.3 },
  { tur: 'dikit', x: -19.6, z: -2.8, r: 1, y: 3, h: 3.2, kapali: true }, { tur: 'kup', x: -29, z: -4.8, r: 0.75, y: 3, h: 2.2, kapali: true },
  // B
  { tur: 'saksi', x0: 25.4, x1: 28.8, z0: 7.6, z1: 8.6, y: 0, h: 1.3 }, { tur: 'dikit', x: 28.6, z: 2.6, r: 1.2, y: 0, h: 3.2, kapali: true },
  { tur: 'dikit', x: 21.8, z: 5.6, r: 1, y: 0, h: 3.2, kapali: true }, { tur: 'kasa', x0: 21.2, x1: 22.3, z0: 3.4, z1: 4.5, y: 0, h: 1.1 },
  { tur: 'blok', x0: 33.4, x1: 34, z0: 0.6, z1: 3.8, y: 0, h: 1.3 }, { tur: 'blok', x0: 23.6, x1: 26.8, z0: -4, z1: -3.4, y: 0, h: 1.3 },
  { tur: 'kup', x: 38.8, z: -6.6, r: 0.8, y: 0, h: 2.2, kapali: true }, { tur: 'kup', x: 28.6, z: 12.6, r: 0.75, y: 0, h: 2.2, kapali: true }, { tur: 'perde', x0: 21.4, x1: 25.4, z0: 9.6, z1: 10.2, y: 0, h: 3.2 },
  // üst orta
  { tur: 'blok', x0: -1.6, x1: -1, z0: -5.6, z1: -1.6, y: 3, h: 1.1 }, { tur: 'kasa', x0: -11.6, x1: -10, z0: 3.6, z1: 5.2, y: 3, h: 2.3 }, { tur: 'perde', x0: -7.4, x1: -6.8, z0: -2.7, z1: 2.3, y: 3, h: 2.9 },
  { tur: 'perde', x0: -6, x1: -2.6, z0: -15, z1: -14.4, y: 3, h: 2.9 }, { tur: 'hali', x0: -3.6, x1: -1, z0: -10.4, z1: -9.2, y: 3, h: 1.2 }, { tur: 'kasa', x0: -8.6, x1: -7, z0: 15.6, z1: 17.2, y: 3, h: 2.3 },
  // dere yatağı
  { tur: 'dikit', x: 7.4, z: -3.4, r: 1.1, y: 0, h: 3.2, kapali: true }, { tur: 'kasa', x0: 8.4, x1: 10, z0: 8.4, z1: 10, y: 0, h: 2.3 }, { tur: 'blok', x0: 2.6, x1: 5.4, z0: 7.8, z1: 8.4, y: 0, h: 1.3 }, { tur: 'blok', x0: 6, x1: 8.6, z0: -11.4, z1: -10.8, y: 0, h: 1.3 },
  // yollar
  { tur: 'perde', x0: -14.6, x1: -14, z0: -34, z1: -30, y: 2, h: 2.9 }, { tur: 'perde', x0: -22.6, x1: -22, z0: -36, z1: -32.6, y: 2, h: 2.9 }, { tur: 'kasa', x0: -31.7, x1: -30.1, z0: -29.6, z1: -28, y: 2, h: 2.3 },
  { tur: 'perde', x0: -36, x1: -31.6, z0: -13.6, z1: -13, y: 3, h: 2.9 }, { tur: 'kup', x: -31.6, z: -17.6, r: 0.75, y: 3, h: 2.2, kapali: true },
  { tur: 'perde', x0: 18, x1: 18.6, z0: -36, z1: -32.4, y: 2, h: 2.9 }, { tur: 'perde', x0: 25, x1: 25.6, z0: -33.6, z1: -30, y: 2, h: 2.9 }, { tur: 'kasa', x0: 32.3, x1: 33.9, z0: -31, z1: -29.4, y: 2, h: 2.3 },
  { tur: 'perde', x0: 28, x1: 32, z0: -13.4, z1: -12.8, y: 0, h: 3.2 },
  { tur: 'hali', x0: -2.4, x1: 0.4, z0: -30.6, z1: -29.4, y: 2, h: 1.1 }, { tur: 'perde', x0: -5, x1: 0.4, z0: 28.4, z1: 29, y: 2, h: 2.9 }, { tur: 'kup', x: 12.8, z: 26.2, r: 0.75, y: 2, h: 2.2, kapali: true },
  { tur: 'kasa', x0: -19.9, x1: -18.3, z0: 27, z1: 28.6, y: 2, h: 2.3 }, { tur: 'blok', x0: 21, x1: 24, z0: 17.4, z1: 18, y: 0, h: 1.3 },
];

// Üstü örtülü geçitler: Asma Tüneli (dere -> B), halı gölgeliği (A arkası)
export const ORTULER = [{ x0: 12, x1: 17, z0: 4, z1: 9, y: 4.2, ust: 4.5, ad: 'asma' }, { x0: 6, x1: 11, z0: -16, z1: -13, y: 2.7, ust: 4.6, ad: 'kopru' }, { x0: 2, x1: 7, z0: 12, z1: 15, y: 2.7, ust: 4.6, ad: 'kopru' }];
export const REVAKLAR = [{ x0: -37.9, x1: -34.2, z0: -6, z1: 5.6, y: 3, tavan: 7.2, ust: 7.6, sutunX: -34.5, sutunZ: [-4.6, 0.4, 5.3], r: 0.26 }];
// Pahlı köşeler: [köşe x, z, x yönünde kol, z yönünde kol, taban y, tepe y, ton]
export const KOSELER = [
  [-36, -36, 3, 3, 2, 7.6, 0], [34, -36, -3, 3, 2, 7.6, 0], [-14, -6, -2.6, 2.6, 3, 7.4, 0], [18, -8, 2.6, 2.6, 0, 6.8, 0], [40, -8, -0.01, 0.01, 0, 0.1, 0], [-12, -6, 2.2, 2.2, 3, 7.4, 1], [12, 10, -2, -2, 0, 6.8, 1], [12, -8, -2.2, 2.2, 0, 6.6, 1],
  [-20, 32, 2.4, -2.4, 2, 7, 0], [24, 33, -2.4, -2.4, 2, 6.8, 0], [24, 14, 2, -2, 0, 6.4, 2],
].filter((k) => Math.abs(k[2]) > 0.1 && k[5] > 1.2);

// Korkuluklar: kanyona açık kenarlar. Üstlerinde görünmez engel vardır.
export const KORKULUKLAR = [{ x0: -12, x1: 14, z0: 37, z1: 37.4, y: 2, h: 1.1 }];

// Tırmanılabilir balkonlar (yalnız tırmanan yetenekler çıkar; kurallar haritalar/balkon.js)
export const BALKONLAR = [
  { ad: 'Oluk Terası', x0: -38, x1: -36.76, z0: 9.4, z1: 12.6, y: 7.85, dis: 'e' },
  { ad: 'Fide Sekisi', x0: 38.76, x1: 40, z0: 7.4, z1: 10.6, y: 4.85, dis: 'w' },
  { ad: 'Kireç Sokağı, kuzey', x0: -8.24, x1: -7, z0: 6.24, z1: 9.44, y: 6.25, dis: 'w' },
  { ad: 'Kireç Sokağı, güney', x0: -8.24, x1: -7, z0: 20, z1: 23.6, y: 6.25, dis: 'w' },
  { ad: 'A arkası', x0: -20, x1: -18.76, z0: 20.24, z1: 23.84, y: 6.25, dis: 'e' },
  { ad: 'B arkası', x0: 22.76, x1: 24, z0: 22.64, z1: 26.24, y: 5.25, dis: 'w' },
  { ad: 'Dere, doğu', x0: 10.76, x1: 12, z0: -3.2, z1: 0, y: 3.25, dis: 'w' },
  { ad: 'Dere, batı', x0: -0.9, x1: 1.9, z0: 8.76, z1: 10, y: 3.25, dis: 'n' },
  { ad: 'Serin Geçit', x0: 32.76, x1: 34, z0: -28.96, z1: -25.76, y: 5.25, dis: 'w' },
  { ad: 'Oyma Merdiven', x0: -36, x1: -34.76, z0: -23.6, z1: -20.4, y: 6.25, dis: 'e' },
  { ad: 'Limonluk', x0: 34.64, x1: 37.84, z0: -8, z1: -6.76, y: 3.25, dis: 's' },
].map((b) => ({ ...b, tur: 'kanyon' }));

export const BOLGELER = {
  A: { ad: 'Çark Avlusu', kurma: [-30, -22, -1, 7], alan: [-38, -14, -6, 16], renk: '#ffab3d' },
  B: { ad: 'Limonluk', kurma: [24, 32, -2.5, 5.5], alan: [18, 40, -8, 14], renk: '#3ddcb4' },
};

// Çağrı adları: küçük olan önce gelir
export const YERLER = [
  ['A Oluk Terası', -38, -30.2, 6.2, 16], ['B Fide Sekisi', 32.3, 40, 4.2, 14], ['Çark Altı', -38, -34.2, -6, 6.2],
  ['A Kurma', -30, -22, -1, 7], ['B Kurma', 24, 32, -2.5, 5.5],
  ['Çark Avlusu', -38, -14, -6, 16], ['Limonluk', 18, 40, -8, 14],
  ['Kervan Düzlüğü', -9, 13, -38, -27], ['Kızıl Yol', -30, -9, -36, -30], ['Oyma Merdiven', -36, -30, -36, -6], ['Güneş Yolu', 13, 28, -36, -30], ['Serin Geçit', 28, 34, -36, -8],
  ['A Penceresi', -14, -12, -4, 1], ['Kuyu Basamağı', -1, 6, 1, 5], ['Üst Sokak', -6, -1, -27, -6], ['Seyir Taşı', -12, -1, -6, 6], ['Kireç Sokağı', -12, -7, 6, 25],
  ['Dere Ağzı', 6, 11, -27, -8], ['Asma Tüneli', 12, 18, 4, 9], ['Dere Yatağı', -1, 12, -8, 10], ['Dere Merdiveni', 2, 7, 10, 25],
  ['Gölgelik', -12, 14, 25, 37], ['A Arkası', -20, -12, 16, 32], ['B Arkası', 14, 24, 14, 33],
];

export const DOGMA = {
  saldiran: [[-3, -35], [-0.4, -34.2], [2.2, -35.4], [4.8, -34.2], [7.4, -35]].map(([x, z]) => ({ x, y: 2, z, yaw: Math.PI })),
  savunan: [[-4.4, 32.6], [-1.8, 33.8], [0.8, 32.8], [3.4, 33.8], [6, 32.6]].map(([x, z]) => ({ x, y: 2, z, yaw: 0 })),
};

// Alım evresi bariyerleri. Savunanınkiler iki bölgeyi içine alır; iki orta da boştur.
export const BARIYERLER = [
  { taraf: 'saldiran', ad: 'Kızıl Yol', x0: -9.3, x1: -9, z0: -36, z1: -30, y: 2 },
  { taraf: 'saldiran', ad: 'Üst Sokak', x0: -6, x1: -1, z0: -27, z1: -26.7, y: 2 },
  { taraf: 'saldiran', ad: 'Dere Ağzı', x0: 6, x1: 11, z0: -27, z1: -26.7, y: 2 },
  { taraf: 'saldiran', ad: 'Güneş Yolu', x0: 13, x1: 13.3, z0: -36, z1: -30, y: 2 },
  { taraf: 'savunan', ad: 'A Kapısı', x0: -36, x1: -30, z0: -6.7, z1: -6.3, y: 3 },
  { taraf: 'savunan', ad: 'A Penceresi', x0: -13.2, x1: -12.8, z0: -4, z1: 1, y: 3 },
  { taraf: 'savunan', ad: 'Kireç Sokağı', x0: -12, x1: -7, z0: 12.3, z1: 12.7, y: 3 },
  { taraf: 'savunan', ad: 'Dere Merdiveni', x0: 2, x1: 7, z0: 13.8, z1: 14.2, y: 0 },
  { taraf: 'savunan', ad: 'Asma Tüneli', x0: 17.3, x1: 17.7, z0: 4, z1: 9, y: 0 },
  { taraf: 'savunan', ad: 'B Kapısı', x0: 28, x1: 34, z0: -8.7, z1: -8.3, y: 0 },
];

// Ulti küreleri: iki yan yolda, bölgelerin dışında
export const KURELER = [{ id: 'A', x: -33, y: 3, z: -15.6 }, { id: 'B', x: 32, y: 0, z: -14.6 }];

// Süre ölçüm noktaları (testler/harita-yeni.test.js hesaplar)
export const OLCUM = {
  gecitA: [-32.4, -8], gecitB: [30.6, -10], ortaMeydan: [-4, -8],
  tutusA: [-17, 12], tutusB: [21, 11.4], kurmaA: [-28.8, 0.4], kurmaB: [30.8, -1.4], saldiran: [2.2, -35.4], savunan: [0.8, 32.8],
};

// Antrenman kuklaları (16): yol verilirse iki nokta arasında gidip gelir
export const KUKLALAR = [
  { x: -23, z: 9.6 }, { x: -35.8, z: -2 }, { x: -16.4, z: 2 }, { yol: [[-30.6, -2], [-30.6, 5]], hiz: 2.6 },
  { x: 37.6, z: 11 }, { x: 36, z: -4 }, { yol: [[24, 11.4], [31, 11]], hiz: 5.4 }, { x: 20, z: 1 },
  { x: -4, z: 2.6 }, { yol: [[2, -5], [9.6, -6]], hiz: 3 }, { x: 4, z: 9.2, comel: true }, { x: 8.4, z: -17.4 },
  { yol: [[-28, -31], [-24, -34]], hiz: 2.6 }, { x: 31, z: -26.4 }, { x: -10, z: 17 }, { yol: [[15, 28.4], [22, 31]], hiz: 4 },
];

// Küçük haritadaki yazı ayarları
export const YAZI2D = {
  kisa: { 'A Oluk Terası': 'Oluk Terası', 'B Fide Sekisi': 'Fide Sekisi', 'Çark Altı': '', 'Çark Avlusu': '', 'Limonluk': '', 'A Kurma': '', 'B Kurma': '', 'A Penceresi': '', 'Kuyu Basamağı': '' },
  kay: { 'Dere Yatağı': 3.6, 'Oyma Merdiven': 3, 'Serin Geçit': 3 }, bolge: { A: [-26, 13.6], B: [29, 9] },
};
