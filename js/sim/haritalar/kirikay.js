// KIRIKAY: yerçekiminin bir tercih olduğu evren (Vektör'ün geldiği yer). Kırık bir ayın gölgesinde, boşlukta yüzen adalara
// kurulmuş kristal ve metal rasathane-kent. Yalnız veri; çarpışma parçalarını haritalar/ortak.js üretir.
// Eksenler: x doğu(+), z güney(+), y yukarı. Saldıran DOĞUDA (y=2), savunan BATIDA (y=2), A kuzeyde ve yüksek (y=3), B güneyde ve alçak (y=0),
// orta bir çukur (y=0): saldıran çukura iner, savunan 2 m yukarıdaki galeriden bakar.
export const KIMLIK = 'kirikay', AD = 'Kırıkay', TANITIM = 'Kırık bir ayın gölgesinde, boşlukta yüzen rasathane-kent. Yerçekimi burada bir tercih.';

// Yürünebilir zeminler: [x0,x1,z0,z1,y, malzeme]
export const ZEMINLER = [
  // saldıran limanı ve kuzey köprüsü
  [26, 40, -9, 9, 2, 'tas'], [31, 37, -14, -9, 2, 'metal'], [31, 37, -34, -17, 3, 'tas'], [10, 31, -34, -28.5, 3, 'tas'],
  // A: Kırık Mercek Avlusu
  [-14, 10, -36, -14, 3, 'karo'],
  // orta: Yörünge Çukuru, galeri, iki geçit
  [14, 20, -7, -3, 0, 'metal'], [18, 26, 2, 6.5, 2, 'metal'], [-4, 14, -8, 8, 0, 'tas'], [-12, -8, -8, 8, 2, 'tas'],
  // güney yolu ve B: Billur Bahçe
  [22, 36, 14, 22, 0, 'karo'], [22, 28, 22, 33, 0, 'tas'], [8, 22, 28, 33, 0, 'tas'], [-2, 3, 8, 15, 0, 'metal'], [-16, 8, 15, 37, 0, 'cakil'],
  // savunan: Gözcü Meydanı ve arka yollar
  [-38, -26, -9, 9, 2, 'tas'], [-26, -12, -2.5, 2.5, 2, 'metal'], [-32, -26, -24, -12, 3, 'tas'], [-26, -14, -24, -18.5, 3, 'tas'],
  [-32, -26, 14, 27, 0, 'tas'], [-26, -16, 21, 27, 0, 'tas'],
  // teraslar
  [-14, -9.5, -36, -29, 4.6, 'metal'], [-16, -11.5, 31, 37, 1.6, 'metal'],
];

// Merdivenler: [x0,x1,z0,z1,eksen, küçük uçtaki y, büyük uçtaki y]
export const MERDIVENLER = [
  [31, 37, -17, -14, 'z', 3, 2],
  [20, 26, -7, -3, 'x', 0, 2], [14, 18, 2, 6.5, 'x', 0, 2],
  [30, 36, 9, 14, 'z', 2, 0],
  [4, 8.5, -14, -8, 'z', 3, 0], [-12, -8, -14, -8, 'z', 3, 2],
  [-8, -4, -8, -3.5, 'x', 2, 0], [-8, -4, 3.5, 8, 'x', 2, 0],
  [-32, -26, -12, -9, 'z', 3, 2], [-32, -26, 9, 14, 'z', 2, 0],
  [-14, -9.5, -29, -26, 'z', 4.6, 3], [-9.5, -6.5, -36, -32.5, 'x', 4.6, 3],
  [-16, -11.5, 28.2, 31, 'z', 0, 1.6], [-11.5, -8.8, 33.5, 37, 'x', 1.6, 0],
];

// Yapılar: tam yükseklikte, geçirmez. ton: duvar rengi, cati: yuzen (kopuk üst kat) | billur | halka | duz
export const YAPILAR = [
  // kuzey
  { x0: 31, x1: 42, z0: -41, z1: -34, y: 12.5, ton: 0, cati: 'billur' },
  { x0: 10, x1: 31, z0: -41, z1: -34, y: 10.2, ton: 1, cati: 'yuzen' },
  { x0: -14, x1: 10, z0: -42, z1: -36, y: 11.6, ton: 2, cati: 'halka' },
  { x0: -26, x1: -14, z0: -40, z1: -24, y: 10.4, ton: 0, cati: 'yuzen' },
  { x0: -38, x1: -26, z0: -40, z1: -24, y: 9.2, ton: 1, cati: 'billur' },
  { x0: -42, x1: -32, z0: -24, z1: -9, y: 9.8, ton: 2, cati: 'duz' },
  { x0: 10, x1: 13, z0: -28.5, z1: -14, y: 9.4, ton: 0, cati: 'duz' },
  // orta kuzey
  { x0: 24, x1: 31, z0: -22, z1: -9, y: 10.6, ton: 2, cati: 'yuzen' },
  { x0: 14, x1: 24, z0: -14, z1: -7, y: 8.8, ton: 1, cati: 'duz' }, { x0: 24, x1: 26, z0: -9, z1: -7, y: 8.8, ton: 1, cati: 'duz' },
  { x0: 8.5, x1: 14, z0: -14, z1: -8, y: 9.4, ton: 0, cati: 'billur' },
  { x0: -8, x1: 4, z0: -14, z1: -8, y: 9.0, ton: 2, cati: 'duz' },
  { x0: -26, x1: -12, z0: -14, z1: -2.5, y: 9.6, ton: 0, cati: 'yuzen' },
  { x0: -26, x1: -14, z0: -18.5, z1: -14, y: 9.6, ton: 1, cati: 'duz' },
  // orta
  { x0: 14, x1: 26, z0: -3, z1: 2, y: 8.2, ton: 0, cati: 'halka' },
  { x0: -8, x1: -4, z0: -3.5, z1: 3.5, y: 7.2, ton: 2, cati: 'billur' },
  { x0: 14, x1: 18, z0: 6.5, z1: 15, y: 8.4, ton: 2, cati: 'duz' },
  // orta güney
  { x0: -26, x1: -12, z0: 2.5, z1: 15, y: 9.8, ton: 1, cati: 'billur' },
  { x0: -12, x1: -2, z0: 8, z1: 15, y: 9.0, ton: 0, cati: 'duz' },
  { x0: 3, x1: 14, z0: 8, z1: 15, y: 9.4, ton: 1, cati: 'yuzen' },
  { x0: 18, x1: 30, z0: 11, z1: 14, y: 7.8, ton: 0, cati: 'duz' }, { x0: 22, x1: 30, z0: 9, z1: 11, y: 7.8, ton: 0, cati: 'duz' }, { x0: 23.6, x1: 26, z0: 6.9, z1: 9, y: 7.8, ton: 0, cati: 'duz' },
  // güney
  { x0: 36, x1: 43, z0: 9, z1: 24, y: 9.0, ton: 2, cati: 'yuzen' },
  { x0: 28, x1: 43, z0: 22, z1: 38, y: 8.6, ton: 1, cati: 'billur' },
  { x0: 8, x1: 22, z0: 15, z1: 28, y: 9.8, ton: 2, cati: 'halka' }, { x0: 18, x1: 22, z0: 14, z1: 15, y: 7.8, ton: 2, cati: 'duz' },
  { x0: 8, x1: 14, z0: 33, z1: 40, y: 7.6, ton: 0, cati: 'billur' },
  { x0: -26, x1: -16, z0: 15, z1: 21, y: 9.4, ton: 2, cati: 'duz' },
  { x0: -30, x1: -16, z0: 27, z1: 41, y: 9.2, ton: 0, cati: 'yuzen' },
  { x0: -42, x1: -32, z0: 9, z1: 16, y: 9.4, ton: 0, cati: 'billur' },
];

// Yarım gömülü gözlem kulesi: A'nın güney duvarından taşar, ortadan da görünür
export const KULE = { x: -2, z: -14.5, r: 4.2, y0: 3, y1: 12.4 };

// Kapılar (ışıklı geçit çerçeveleri). eksen: geçidin açıklığı hangi eksende
export const KEMERLER = [
  { x0: 10, x1: 11, z0: -34, z1: -28.5, y: 3, eksen: 'z', pay: 0.8, bas: 2.0, ust: 8.2, ad: 'A' },
  { x0: 8, x1: 9, z0: 28, z1: 33, y: 0, eksen: 'z', pay: 0.7, bas: 2.0, ust: 6.6, ad: 'B' },
  { x0: -2, x1: 3, z0: 14, z1: 15, y: 0, eksen: 'x', pay: 0.6, bas: 1.9, ust: 7.0, ad: 'B' },
  { x0: 25, x1: 26, z0: 2, z1: 6.5, y: 2, eksen: 'z', pay: 0.4, bas: 2.0, ust: 6.8 },
  { x0: -15, x1: -14, z0: -24, z1: -18.5, y: 3, eksen: 'z', pay: 0.8, bas: 2.0, ust: 7.8, ad: 'A' },
  { x0: -17, x1: -16, z0: 21, z1: 27, y: 0, eksen: 'z', pay: 0.8, bas: 2.0, ust: 6.4, ad: 'B' },
  { x0: -13, x1: -12, z0: -2.5, z1: 2.5, y: 2, eksen: 'z', pay: 0.5, bas: 2.0, ust: 7.0 },
  { x0: 22, x1: 28, z0: 21.5, z1: 22.5, y: 0, eksen: 'x', pay: 0.9, bas: 2.0, ust: 6.2 },
];

// Siperler (görsel sınırı çarpışmayla aynı). tur -> cizim/kirikay-gorsel.js. kasa: sandık (delinir), blok: aytaşı duvarcık,
// billur: kristal kümesi, sutun: ışıklı direk, yorunge: yörünge küresi, mercek: devrik dev mercek
export const SIPERLER = [
  // A
  { tur: 'mercek', x: -0.9, z: -26, r: 1.5, y: 3, h: 2.4, kapali: true },
  { tur: 'kasa', x0: 5.4, x1: 7, z0: -25.6, z1: -24, y: 3, h: 2.3 }, { tur: 'kasa', x0: 5.6, x1: 6.7, z0: -24, z1: -22.9, y: 3, h: 1.1 },
  { tur: 'blok', x0: -7.4, x1: -6.8, z0: -28, z1: -24.6, y: 3, h: 1.3 },
  { tur: 'blok', x0: -11.6, x1: -8.6, z0: -20.4, z1: -19.8, y: 3, h: 1.3 },
  { tur: 'billur', x: 6.6, z: -17.6, r: 0.95, y: 3, h: 2.6, kapali: true },
  { tur: 'kasa', x0: -0.2, x1: 1.4, z0: -36, z1: -34.4, y: 3, h: 2.3 },
  { tur: 'billur', x: -13, z: -16.2, r: 0.8, y: 3, h: 2.2, kapali: true },
  // B
  { tur: 'yorunge', x: -3.4, z: 25.6, r: 1.6, y: 0, h: 3.5 },
  { tur: 'kasa', x0: 2.6, x1: 4.2, z0: 20.2, z1: 21.8, y: 0, h: 2.3 }, { tur: 'kasa', x0: 4.2, x1: 5.3, z0: 20.6, z1: 21.7, y: 0, h: 1.1 },
  { tur: 'blok', x0: 2.8, x1: 3.4, z0: 29.4, z1: 32.4, y: 0, h: 1.3 },
  { tur: 'perde', x0: -2.8, x1: 1.4, z0: 17.6, z1: 18.2, y: 0, h: 2.9 },
  { tur: 'blok', x0: -9.6, x1: -6.6, z0: 20, z1: 20.6, y: 0, h: 1.3 },
  { tur: 'billur', x: -1, z: 34.2, r: 1.15, y: 0, h: 2.8, kapali: true },
  { tur: 'billur', x: -12.6, z: 17.4, r: 0.95, y: 0, h: 2.4, kapali: true },
  { tur: 'kasa', x0: 6.3, x1: 7.9, z0: 16.4, z1: 18, y: 0, h: 2.3 },
  { tur: 'kasa', x0: -8.4, x1: -7.3, z0: 28.6, z1: 29.7, y: 0, h: 1.1 },
  // orta
  { tur: 'yorunge', x: 3.2, z: 0.4, r: 1.9, y: 0, h: 3.6 },
  { tur: 'kasa', x0: 10.6, x1: 12.2, z0: 5.9, z1: 7.5, y: 0, h: 2.3 }, { tur: 'blok', x0: -0.4, x1: 0.2, z0: -5.6, z1: -2.8, y: 0, h: 1.3 },
  { tur: 'kasa', x0: 0.2, x1: 1.3, z0: 4.4, z1: 5.5, y: 0, h: 1.1 },
  // yollar
  { tur: 'kasa', x0: 31.2, x1: 32.8, z0: -26.4, z1: -24.6, y: 3, h: 2.3 }, { tur: 'perde', x0: 31, x1: 35.4, z0: -19.4, z1: -18.8, y: 3, h: 2.9 }, { tur: 'billur', x: 36, z: -32.8, r: 0.9, y: 3, h: 2.4, kapali: true },
  { tur: 'kasa', x0: 22, x1: 23.6, z0: -34, z1: -32.2, y: 3, h: 2.3 }, { tur: 'perde', x0: 16.6, x1: 17.2, z0: -32.4, z1: -28.5, y: 3, h: 2.9 },
  { tur: 'billur', x: 23.4, z: 15.6, r: 0.9, y: 0, h: 2.4, kapali: true }, { tur: 'perde', x0: 32.6, x1: 36, z0: 15.2, z1: 15.8, y: 0, h: 2.9 }, { tur: 'billur', x: 30.6, z: 20.4, r: 0.95, y: 0, h: 2.4, kapali: true }, { tur: 'blok', x0: 26, x1: 29, z0: 18.2, z1: 18.8, y: 0, h: 1.3 },
  { tur: 'kasa', x0: 22.2, x1: 23.8, z0: 25, z1: 26.6, y: 0, h: 2.3 }, { tur: 'perde', x0: 15, x1: 15.6, z0: 28, z1: 31.5, y: 0, h: 2.9 }, { tur: 'blok', x0: 20, x1: 20.6, z0: 30.8, z1: 33, y: 0, h: 1.3 },
  { tur: 'perde', x0: 29.4, x1: 30, z0: -7.3, z1: -2.6, y: 2, h: 2.9 }, { tur: 'perde', x0: 29.4, x1: 30, z0: 2, z1: 9, y: 2, h: 2.9 },
  { tur: 'kasa', x0: -31.8, x1: -30.2, z0: -23.6, z1: -22, y: 3, h: 2.3 }, { tur: 'perde', x0: -20.8, x1: -20.2, z0: -21.7, z1: -18.5, y: 3, h: 2.9 }, { tur: 'perde', x0: -32, x1: -28, z0: 17, z1: 17.6, y: 0, h: 2.9 },
  { tur: 'perde', x0: -23.4, x1: -22.8, z0: 21.6, z1: 25.3, y: 0, h: 2.9 },
  { tur: 'billur', x: -31, z: 25.8, r: 0.9, y: 0, h: 2.4, kapali: true }, { tur: 'blok', x0: -35.6, x1: -35, z0: -3, z1: 3, y: 2, h: 1.3 },
];

// Üstü örtülü geçitler
export const ORTULER = [{ x0: 22, x1: 36, z0: 14, z1: 22, y: 4.6, ust: 4.9, ad: 'sera' }, { x0: -2, x1: 3, z0: 8, z1: 14, y: 4.4, ust: 4.7 }];
// Pahlı köşeler: [köşe x, z, x yönünde kol, z yönünde kol, taban y, tepe y, ton]
export const KOSELER = [
  [10, -36, -3, 3, 3, 9, 0], [-14, -14, 2.4, -2.4, 3, 7.6, 2], [31, -9, 0.01, 0.01, 2, 2.1, 0],
  [14, -8, -2.4, 2.4, 0, 6.8, 0], [14, 8, -2.2, -2.2, 0, 7, 1], [-4, 8, 2, -2, 0, 6.6, 0], [-4, -8, 2, 2, 0, 6.6, 2],
  [-26, 9, -2.4, -2.4, 2, 7.4, 1], [-26, -9, -2.4, 2.4, 2, 7.4, 0], [22, 33, 2.6, -2.6, 0, 1.1, 0], [28, 33, -2.4, -2.4, 0, 6.4, 1],
  [8, 15, -2.6, 2.6, 0, 7, 2], [8, 37, -3, -3, 0, 6, 0], [-32, -24, 0.01, 0.01, 3, 3.1, 0], [36, 22, -2.2, -2.2, 0, 4.55, 1],
].filter((k) => Math.abs(k[2]) > 0.1 && k[5] > 1.2);

// Korkuluklar: boşluğa açık kenarlar. Üstlerinde görünmez engel vardır.
export const KORKULUKLAR = [
  { x0: 40, x1: 40.4, z0: -9.4, z1: 9.4, y: 2, h: 1.1 }, { x0: 37, x1: 40.4, z0: -9.4, z1: -9, y: 2, h: 1.1 },
  { x0: 37, x1: 37.4, z0: -34, z1: -9, y: 3, h: 1.1 },
  { x0: 13, x1: 31, z0: -28.5, z1: -28.1, y: 3, h: 1.1 }, { x0: 30.6, x1: 31, z0: -28.5, z1: -22, y: 3, h: 1.1 },
  { x0: 18, x1: 26, z0: 6.5, z1: 6.9, y: 2, h: 1.1 },
  { x0: 14, x1: 28, z0: 33, z1: 33.4, y: 0, h: 1.1 },
  { x0: -16, x1: 8, z0: 37, z1: 37.4, y: 0, h: 2.7 },
  { x0: -38.4, x1: -38, z0: -9, z1: 9, y: 2, h: 1.1 }, { x0: -32.4, x1: -32, z0: 16, z1: 27, y: 0, h: 1.1 }, { x0: -32.4, x1: -30, z0: 27, z1: 27.4, y: 0, h: 1.1 },
];

// Tırmanılabilir balkonlar (yalnız tırmanan yetenekler çıkar; kurallar haritalar/balkon.js)
export const BALKONLAR = [
  { ad: 'Gelgit Merdiveni', x0: 4, x1: 5.24, z0: -12.8, z1: -9, y: 6.25, dis: 'e' },
  { ad: 'Galeri Merdiveni', x0: -12, x1: -10.76, z0: -12.8, z1: -9, y: 6.25, dis: 'e' },
  { ad: 'B bahçesi', x0: -16, x1: -14.76, z0: 17.24, z1: 20.44, y: 3.25, dis: 'e' },
  { ad: 'B arkası', x0: -27.24, x1: -26, z0: 10.74, z1: 13.94, y: 5.25, dis: 'w' },
  { ad: 'A arkası', x0: -27.24, x1: -26, z0: -13.76, z1: -10.56, y: 6.25, dis: 'w' },
  { ad: 'Halka Yolu', x0: 25.44, x1: 29.04, z0: -34, z1: -32.76, y: 6.25, dis: 's' },
  { ad: 'Sera Arkası', x0: 26.76, x1: 28, z0: 23.04, z1: 26.24, y: 3.25, dis: 'w' },
  { ad: 'Kırık Köprü', x0: 14.24, x1: 17.44, z0: 2, z1: 3.24, y: 5.25, dis: 's' },
  { ad: 'Dişli Geçidi', x0: 14.24, x1: 17.44, z0: -7, z1: -5.76, y: 3.25, dis: 's' },
].map((b) => ({ ...b, tur: 'rasat' }));

export const BOLGELER = {
  A: { ad: 'Kırık Mercek Avlusu', kurma: [-5.5, 2.5, -31, -23], alan: [-14, 10, -36, -14], renk: '#ffa04d' },
  B: { ad: 'Billur Bahçe', kurma: [-6.5, 1.5, 21.5, 29.5], alan: [-16, 8, 15, 37], renk: '#3fe0d0' },
};

// Çağrı adları: küçük olan önce gelir
export const YERLER = [
  ['A Mercek Terası', -14, -9.5, -36, -26], ['B Çiy Terası', -16, -11.5, 28.2, 37],
  ['A Kurma', -5.5, 2.5, -31, -23], ['B Kurma', -6.5, 1.5, 21.5, 29.5],
  ['A Avlu', -14, 10, -36, -14], ['B Bahçe', -16, 8, 15, 37],
  ['Halka Yolu', 10, 31, -34, -28.5], ['Halka Dönemeci', 31, 37, -34, -17], ['Kuzey Köprüsü', 31, 37, -17, -9],
  ['Varış Limanı', 26, 40, -9, 9], ['Dişli Geçidi', 14, 26, -7, -3], ['Kırık Köprü', 14, 26, 2, 6.5],
  ['Gelgit Merdiveni', 4, 8.5, -14, -8], ['Galeri Merdiveni', -12, -8, -14, -8], ['Yörünge Çukuru', -4, 14, -8, 8], ['Galeri', -12, -4, -8, 8],
  ['Kök Tüneli', -2, 3, 8, 15], ['Billur Sera', 22, 36, 9, 22], ['Sera Arkası', 22, 28, 22, 33], ['Kök Yolu', 8, 22, 28, 33],
  ['Gözcü Köprüsü', -26, -12, -2.5, 2.5], ['Gözcü Meydanı', -38, -26, -9, 9], ['A Arkası', -32, -14, -24, -9], ['B Arkası', -32, -16, 9, 27],
];

export const DOGMA = {
  saldiran: [[37.4, -6.6], [38, -4], [36.6, -1.4], [38, 1.2], [37.4, 3.8]].map(([x, z]) => ({ x, y: 2, z, yaw: Math.PI / 2 })),
  savunan: [[-29.6, -5.4], [-30.4, -2.7], [-29.4, 0], [-30.4, 2.7], [-29.6, 5.4]].map(([x, z]) => ({ x, y: 2, z, yaw: -Math.PI / 2 })),
};

// Alım evresi bariyerleri. Savunanınkiler iki bölgeyi ve galeriyi içine alır; çukur boştur.
export const BARIYERLER = [
  { taraf: 'saldiran', ad: 'Kuzey Köprüsü', x0: 31, x1: 37, z0: -9.3, z1: -9, y: 2 },
  { taraf: 'saldiran', ad: 'Dişli Geçidi', x0: 25.7, x1: 26, z0: -7, z1: -3, y: 2 },
  { taraf: 'saldiran', ad: 'Kırık Köprü', x0: 25.3, x1: 25.7, z0: 2, z1: 6.5, y: 2 },
  { taraf: 'saldiran', ad: 'Sera Merdiveni', x0: 30, x1: 36, z0: 9, z1: 9.3, y: 2 },
  { taraf: 'savunan', ad: 'A Kapısı', x0: 10.3, x1: 10.7, z0: -34, z1: -28.5, y: 3 },
  { taraf: 'savunan', ad: 'Gelgit Merdiveni', x0: 4, x1: 8.5, z0: -14.2, z1: -13.9, y: 3 },
  { taraf: 'savunan', ad: 'Galeri', x0: -8.3, x1: -8, z0: -8, z1: 8, y: 2 },
  { taraf: 'savunan', ad: 'Kök Tüneli', x0: -2, x1: 3, z0: 14.3, z1: 14.7, y: 0 },
  { taraf: 'savunan', ad: 'B Kapısı', x0: 8.3, x1: 8.7, z0: 28, z1: 33, y: 0 },
];

// Ulti küreleri: iki yan yolda, bölgelerin dışında
export const KURELER = [{ id: 'A', x: 34, y: 3, z: -27.5 }, { id: 'B', x: 25, y: 0, z: 20 }];

// Süre ölçüm noktaları (testler/harita-kirikay.test.js hesaplar)
export const OLCUM = {
  gecitA: [12, -31], gecitB: [10, 30.5], ortaMeydan: [8.5, 0],
  tutusA: [-10.5, -18.8], tutusB: [-12.5, 22.5], kurmaA: [-2, -24], kurmaB: [0, 23], saldiran: [36.6, -1.4], savunan: [-29.4, 0],
};

// Antrenman kuklaları (16): yol verilirse iki nokta arasında gidip gelir
export const KUKLALAR = [
  { x: -3, z: -29 }, { x: -8, z: -34.2 }, { x: 4, z: -20 }, { yol: [[-9, -22], [3, -22]], hiz: 2.6 },
  { x: -10, z: 24 }, { x: -14, z: 34 }, { yol: [[-6, 31], [1, 31]], hiz: 5.4 }, { x: 5, z: 25 },
  { x: -10, z: 5 }, { yol: [[9, -5], [9, 5]], hiz: 3 }, { x: 2, z: 6.6, comel: true }, { x: 0.5, z: 11 },
  { yol: [[14, -32.6], [28, -32.6]], hiz: 2.6 }, { x: 26, z: 26 }, { x: 34, z: -20 }, { yol: [[24.5, 17], [34, 18]], hiz: 4 },
];

// Küçük haritadaki yazı ayarları
export const YAZI2D = {
  kisa: { 'A Mercek Terası': 'Mercek Terası', 'B Çiy Terası': 'Çiy Terası', 'A Avlu': '', 'B Bahçe': '', 'A Kurma': '', 'B Kurma': '', 'Galeri Merdiveni': '' },
  kay: { 'Yörünge Çukuru': 5.2, 'Kuzey Köprüsü': 0.5, 'Halka Dönemeci': 2 }, bolge: { A: [-1, -20], B: [-2, 18.4] },
};
