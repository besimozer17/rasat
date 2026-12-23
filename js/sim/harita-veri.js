// RASATHANE haritası: tek doğruluk kaynağı. Çarpışma, görsel katman, mini harita ve testler bunu okur.
// Eksenler: x doğu(+), z güney(+), y yukarı. Saldıran güneyde (iskele, y=0), savunan kuzeyde (üst kasaba, y=3).
import { kutu, rampa, silindir, prizma } from './carpisma.js';

export const TAVAN = 30; // görünmez engellerin üst sınırı (hiçbir yetenek buraya çıkaramaz)
const USTE_CIKILMAZ = 3.3; // siper bundan yüksekse üstüne çıkılmaz (yetenek/harita-bagla.js USTE_PAY ile aynı sınır)

// Yürünebilir zeminler: [x0,x1,z0,z1,y, malzeme]
export const ZEMINLER = [
  [-12, 12, 26, 38, 0, 'tas'], [-28, -12, 28, 33.5, 0, 'tas'], [-28, -22.5, 27, 28, 0, 'tas'],
  [-28, -22.5, 15, 21, 2, 'tas'], [-33.5, -28, 5, 21, 2, 'tas'],
  [-38, -16, -17, 5, 2, 'karo'],
  [12, 27, 30, 35.5, 0, 'tas'], [21, 27, 23, 30, 0, 'tas'], [21, 33.5, 16, 23, 0, 'ahsap'], [28, 33.5, 4, 10, 2, 'tas'],
  [16, 40, -18, 4, 2, 'cakil'],
  [-6, 1, 22, 26, 0, 'tas'], [-6, 1, 16, 19, 1, 'tas'], [-6, 1, 8, 13, 2, 'tas'],
  [8.5, 12, 22, 26, 0, 'tas'], [8.5, 12, 10, 16, 2, 'tas'], [4.5, 8.5, 10, 13.2, 2, 'karo'], [4.5, 8, 8, 10, 2, 'tas'],
  [-8, 8, -6, 8, 2, 'tas'], [-16, -8, -5.5, -2, 2, 'tas'], [8, 16, 0, 3.5, 2, 'tas'],
  [4, 8, -10, -6, 2, 'tas'], [4, 8, -20, -14, 3, 'tas'],
  [-11, 11, -37, -20, 3, 'tas'], [-26, -11, -25, -20, 3, 'tas'], [11, 27, -28, -23, 3, 'tas'], [21.5, 27, -23, -21, 3, 'tas'],
  // teraslar
  [-38, -34, -10, -1, 3.6, 'karo'], [35, 40, -18, -9, 3.6, 'tas'],
];

// Merdivenler: [x0,x1,z0,z1,eksen, küçük uçtaki y, büyük uçtaki y]. Çarpışması rampa, görüntüsü basamak.
export const MERDIVENLER = [
  [-28, -22.5, 21, 27, 'z', 2, 0],
  [28, 33.5, 10, 16, 'z', 2, 0],
  [-6, 1, 19, 22, 'z', 1, 0], [-6, 1, 13, 16, 'z', 2, 1],
  [8.5, 12, 16, 22, 'z', 2, 0],
  [4, 8, -14, -10, 'z', 3, 2],
  [-26, -20.5, -20, -17, 'z', 3, 2], [21.5, 27, -21, -18, 'z', 3, 2],
  [-38, -34, -1, 2.5, 'z', 3.6, 2], [-34, -30.5, -10, -7.5, 'x', 3.6, 2],
  [36.5, 40, -9, -5.5, 'z', 3.6, 2], [31.5, 35, -18, -15.5, 'x', 2, 3.6],
];

// Yapılar: tam yükseklikte, geçirmez. ton: sıva rengi, cati: kirma|teras|kubbeler|yok
export const YAPILAR = [
  { x0: -34, x1: -28, z0: 21, z1: 40, y: 8.2, ton: 1, cati: 'kirma' },
  { x0: -28, x1: -12, z0: 33.5, z1: 40, y: 5.6, ton: 3, cati: 'kirma' },
  { x0: -28, x1: -16, z0: 5, z1: 15, y: 9.4, ton: 0, cati: 'teras' },
  { x0: -22.5, x1: -12, z0: 15, z1: 28, y: 8.6, ton: 2, cati: 'kirma' },
  { x0: -16, x1: -8, z0: -2, z1: 8, y: 7.8, ton: 1, cati: 'kirma' },
  { x0: -16, x1: -6, z0: 8, z1: 15, y: 10.2, ton: 3, cati: 'kirma' },
  { x0: -12, x1: -6, z0: 15, z1: 26, y: 7.2, ton: 0, cati: 'teras' },
  { x0: 1, x1: 8.5, z0: 17, z1: 26, y: 8.8, ton: 1, cati: 'kirma' },
  { x0: 1, x1: 4.5, z0: 8, z1: 17, y: 7.6, ton: 2, cati: 'teras' },
  { x0: 4.5, x1: 8.5, z0: 13.2, z1: 17, y: 7.0, ton: 3, cati: 'teras' },
  { x0: 8, x1: 16, z0: 3.5, z1: 10, y: 9.0, ton: 0, cati: 'kirma' },
  { x0: 12, x1: 21, z0: 8, z1: 16, y: 8.0, ton: 3, cati: 'kirma' },
  { x0: 12, x1: 21, z0: 16, z1: 30, y: 6.4, ton: 0, cati: 'kirma' },
  { x0: 16, x1: 28, z0: 4, z1: 8, y: 7.4, ton: 1, cati: 'teras' },
  { x0: 21, x1: 28, z0: 8, z1: 16, y: 8.6, ton: 2, cati: 'kirma' },
  { x0: 27, x1: 38, z0: 23, z1: 40, y: 7.0, ton: 2, cati: 'kirma' },
  { x0: 33.5, x1: 44, z0: 4, z1: 14, y: 8.8, ton: 0, cati: 'kirma' },
  { x0: 33.5, x1: 44, z0: 14, z1: 23, y: 6.8, ton: 1, cati: 'kirma' },
  { x0: 40, x1: 47, z0: -18, z1: 4, y: 7.0, ton: 4, cati: 'kubbeler' },
  { x0: 27, x1: 44, z0: -30, z1: -18, y: 9.2, ton: 3, cati: 'kirma' },
  { x0: 11, x1: 27, z0: -37, z1: -28, y: 9.6, ton: 0, cati: 'kirma' },
  { x0: 8, x1: 16, z0: -20, z1: -9, y: 9.8, ton: 2, cati: 'kirma' },
  { x0: 8, x1: 16, z0: -9, z1: 0, y: 7.6, ton: 1, cati: 'teras' },
  { x0: 16, x1: 21.5, z0: -23, z1: -18, y: 8.4, ton: 0, cati: 'kirma' },
  { x0: 11, x1: 16, z0: -23, z1: -20, y: 7.6, ton: 1, cati: 'teras' },
  { x0: -11, x1: 11, z0: -44, z1: -37, y: 11.5, ton: 1, cati: 'kirma', saat: true },
  { x0: -26, x1: -11, z0: -37, z1: -25, y: 8.8, ton: 2, cati: 'kirma' },
  { x0: -44, x1: -26, z0: -27, z1: -17, y: 8.0, ton: 0, cati: 'kirma' },
  { x0: -16, x1: -8, z0: -20, z1: -5.5, y: 7.4, ton: 4, cati: 'teras' },
  { x0: -8, x1: 4, z0: -20, z1: -6, y: 8.6, ton: 3, cati: 'kirma' },
  { x0: -20.5, x1: -16, z0: -20, z1: -17, y: 6.6, ton: 4, cati: 'teras' },
  { x0: -44, x1: -38, z0: -17, z1: -10, y: 7.2, ton: 1, cati: 'teras' },
  { x0: -44, x1: -33.5, z0: 5, z1: 21, y: 9.0, ton: 3, cati: 'kirma' },
];

// Kubbeli gözlem kulesi: A avlusunun ve bütün haritanın simgesi
export const KULE = { x: -14.2, z: -11.4, r: 5.2, y0: 2, y1: 9.6 };

// Kemerler (dar geçitler). eksen: geçidin açıklığı hangi eksende. pay: yan ayak genişliği, bas: kemer başlangıcı
export const KEMERLER = [
  { x0: -33.5, x1: -28, z0: 5, z1: 6, y: 2, eksen: 'x', pay: 0.9, bas: 1.9, ust: 7.6, ad: 'A' },
  { x0: 28, x1: 33.5, z0: 4, z1: 5, y: 2, eksen: 'x', pay: 1.2, bas: 1.9, ust: 7.4, ad: 'B' },
  { x0: -6, x1: 1, z0: 25, z1: 26, y: 0, eksen: 'x', pay: 1.2, bas: 2.0, ust: 6.4 },
  { x0: 8.5, x1: 12, z0: 25, z1: 26, y: 0, eksen: 'x', pay: 0.4, bas: 2.0, ust: 6.2 },
  { x0: -16, x1: -15, z0: -5.5, z1: -2, y: 2, eksen: 'z', pay: 0.4, bas: 1.9, ust: 6.4 },
  { x0: 15, x1: 16, z0: 0, z1: 3.5, y: 2, eksen: 'z', pay: 0.4, bas: 1.9, ust: 6.4 },
  { x0: 4, x1: 8, z0: -7, z1: -6, y: 2, eksen: 'x', pay: 0.45, bas: 2.0, ust: 6.6 },
  { x0: -12, x1: -11, z0: -25, z1: -20, y: 3, eksen: 'z', pay: 0.7, bas: 2.0, ust: 7.4 },
  { x0: 11, x1: 12, z0: -28, z1: -23, y: 3, eksen: 'z', pay: 0.7, bas: 2.0, ust: 7.4 },
];

// Siperler ve büyük nesneler (görsel sınırı çarpışmayla aynı). tur -> cizim/harita-gorsel.js'teki üretici
export const SIPERLER = [
  // A: Kubbe Avlusu
  { tur: 'teleskop', x: -27, z: -6, r: 1.25, y: 2, h: 2.3 },
  { tur: 'duvarcik', x0: -24.6, x1: -21, z0: 0, z1: 0.6, y: 2, h: 1.3 },
  { tur: 'saksiduvar', x0: -31.8, x1: -28.6, z0: -14.2, z1: -13.4, y: 2, h: 1.3 },
  { tur: 'sandik', x0: -19.6, x1: -18, z0: 1.6, z1: 3.2, y: 2, h: 2.3 }, { tur: 'sandik', x0: -20.7, x1: -19.6, z0: 1.9, z1: 3, y: 2, h: 1.1 },
  { tur: 'sandik', x0: -33.6, x1: -32.5, z0: 0.3, z1: 1.4, y: 2, h: 1.1 },
  { tur: 'fici', x: -37.3, z: 4.2, r: 0.42, y: 2, h: 1.1 }, { tur: 'fici', x: -36.4, z: 4.4, r: 0.42, y: 2, h: 1.1 },
  // B: Sarnıç Bahçesi
  { tur: 'havuz', x: 28, z: -6.3, r: 1.95, y: 2, h: 1.3 },
  { tur: 'cesme', x0: 19.8, x1: 20.6, z0: -1.5, z1: 2, y: 2, h: 3.4 },
  { tur: 'duvarcik', x0: 22.4, x1: 23, z0: -14, z1: -10.8, y: 2, h: 1.3 },
  { tur: 'sandik', x0: 16.4, x1: 18, z0: -9.4, z1: -7.8, y: 2, h: 2.3 }, { tur: 'sandik', x0: 16.5, x1: 17.6, z0: -7.8, z1: -6.7, y: 2, h: 1.1 },
  { tur: 'sandik', x0: 33.6, x1: 34.7, z0: -2.6, z1: -1.5, y: 2, h: 1.1 },
  { tur: 'kup', x: 36.3, z: 3.35, r: 0.45, y: 2, h: 1.1 }, { tur: 'kup', x: 35.3, z: 3.5, r: 0.4, y: 2, h: 1.0 },
  { tur: 'cinar', x: 19.4, z: -13.2, r: 1.15, y: 2, h: 1.1 },
  // Orta
  { tur: 'gunessaati', x: 3.5, z: 1.2, r: 1.7, y: 2, h: 3.5 },
  { tur: 'cesme', x0: -4, x1: -3.2, z0: -4.4, z1: -0.7, y: 2, h: 3.4 },
  { tur: 'saksiduvar', x0: -4.5, x1: -1.8, z0: 5.2, z1: 6, y: 2, h: 1.3 }, { tur: 'sandik', x0: 6.35, x1: 7.95, z0: 4.6, z1: 6.2, y: 2, h: 2.3 }, { tur: 'sandik', x0: 4.85, x1: 6.35, z0: 4.7, z1: 6.1, y: 2, h: 2.3 },
  { tur: 'sandik', x0: 6.7, x1: 7.8, z0: -4.6, z1: -3.5, y: 2, h: 1.1 },
  { tur: 'tezgah', x0: -5.9, x1: -4.3, z0: 16.6, z1: 18.6, y: 1, h: 1.1 },
  { tur: 'saksiduvar', x0: -1.6, x1: 0.9, z0: 23.2, z1: 24, y: 0, h: 1.3 },
  // Yollar
  { tur: 'sandik', x0: -28.6, x1: -27, z0: 16.2, z1: 17.8, y: 2, h: 2.3 },
  { tur: 'duvarcik', x0: -33.5, x1: -31.4, z0: 12.4, z1: 13, y: 2, h: 1.3 },
  { tur: 'sandik', x0: -19, x1: -17.4, z0: 28.1, z1: 29.7, y: 0, h: 2.3 },
  { tur: 'sandik', x0: 25.9, x1: 27.7, z0: 20.2, z1: 22, y: 0, h: 3.2 }, { tur: 'fici', x: 25.4, z: 21.4, r: 0.42, y: 0, h: 1.1 },
  { tur: 'fici', x: 33, z: 21.2, r: 0.42, y: 0, h: 1.1 }, { tur: 'fici', x: 32.9, z: 22.3, r: 0.42, y: 0, h: 1.1 },
  { tur: 'duvarcik', x0: 30.9, x1: 33.5, z0: 8, z1: 8.6, y: 2, h: 1.3 },
  { tur: 'kulube', x0: 1.5, x1: 6.5, z0: 29, z1: 34.5, y: 0, h: 3.4 },
  { tur: 'terazi', x0: -1.3, x1: 1.3, z0: -25.3, z1: -22.1, y: 3, h: 6.2 },
  { tur: 'duvarcik', x0: -16.5, x1: -14, z0: -21.6, z1: -21, y: 3, h: 1.3 },
  { tur: 'sandik', x0: 16.6, x1: 17.7, z0: -24.3, z1: -23.2, y: 3, h: 1.1 },
];

// Revak: orta meydanın batı kenarı. Sütunlar çarpışır, üstünde döşeme var.
export const REVAKLAR = [
  { x0: -8, x1: -5.2, z0: -6, z1: 8, y: 2, tavan: 5.4, ust: 5.9, sutunX: -5.5, sutunZ: [-5.7, -1.7, 1.55, 4.8, 7.7], r: 0.26 },
];
// Kayıkhane çatısı (B yolunun kapalı bölümü)
export const ORTULER = [{ x0: 21, x1: 33.5, z0: 16, z1: 23, y: 4.3, ust: 4.6, ad: 'kayikhane' }, { x0: 4.5, x1: 8.5, z0: 10, z1: 13.2, y: 5, ust: 5.3 }];
// Pahlı köşeler: [köşe x, z, x yönünde kol, z yönünde kol, taban y, tepe y, ton]
export const KOSELER = [
  [-16, 5, -2.6, -2.6, 2, 6.2, 1], [-38, -17, 3, 3, 2, 6.4, 3], [16, -18, 3, 3, 2, 6.6, 2], [40, 4, -3, -3, 2, 6, 0],
  [-11, -37, 3, 3, 3, 7.6, 1], [11, -37, -3, 3, 3, 7.6, 1], [-33.5, 21, 2.6, -2.6, 2, 6.6, 0], [-22.5, 15, -2.4, 2.4, 2, 6.6, 1],
  [-28, 33.5, 2.6, -2.6, 0, 5, 1], [21, 16, 2.2, 2.2, 0, 4.25, 1], [27, -28, -2.6, 2.6, 3, 7, 2], [-26, -25, 2.4, 2.4, 3, 7, 0],
  [12, 10, -2, 2, 2, 6.4, 1], [4.5, 13.2, 1.5, -1.5, 2, 4.95, 0], [8, -6, -1.4, 1.4, 2, 6.2, 1],
];
// Çardak (B bahçesi)
export const CARDAK = { x0: 16.6, x1: 20.6, z0: -5.4, z1: -1.8, y: 2, h: 2.75, r: 0.09 };

// Korkuluklar: manzaraya açık kenarlar. Üstlerinde görünmez engel vardır.
export const KORKULUKLAR = [
  { x0: -12, x1: 12, z0: 38, z1: 38.4, y: 0, h: 1.1 }, { x0: 12, x1: 27, z0: 35.5, z1: 35.9, y: 0, h: 1.1 },
  { x0: 12, x1: 12.4, z0: 35.9, z1: 38.4, y: 0, h: 1.1 }, { x0: -38.4, x1: -38, z0: -10, z1: 5, y: 2, h: 2.7 },
];

export const BOLGELER = {
  A: { ad: 'Kubbe Avlusu', kurma: [-31, -23, -10, -2], alan: [-38, -16, -17, 5], renk: '#ff9a4a' },
  B: { ad: 'Sarnıç Bahçesi', kurma: [24, 32, -10.5, -2.5], alan: [16, 40, -18, 4], renk: '#35d0c4' },
};

// Çağrı adları: küçük olan önce gelir (iç içe alanlarda ilk eşleşen geçerli)
export const YERLER = [
  ['A Teleskop Terası', -38, -34, -10, 2.5], ['B Üst Teras', 35, 40, -18, -5.5],
  ['A Kurma', -31, -23, -10, -2], ['B Kurma', 24, 32, -10.5, -2.5],
  ['A Kemeri', -33.5, -28, 5, 10], ['B Kemeri', 28, 33.5, 4, 10],
  ['A Avlu', -38, -16, -17, 5], ['B Bahçe', 16, 40, -18, 4],
  ['Yelkenci Yokuşu', -33.5, -22.5, 10, 28], ['Kayıkhane', 21, 33.5, 16, 23], ['Kayıkhane Merdiveni', 28, 33.5, 10, 16],
  ['Halat Yolu', -28, -12, 28, 33.5], ['Balıkçı Yolu', 12, 27, 23, 35.5],
  ['İskele', -12, 12, 26, 38], ['Revaklı Sokak', -6, 1, 8, 26], ['Revak', -8, -5.2, -6, 8], ['Güneş Saati', -8, 8, -6, 8],
  ['Alt Geçit', 4.5, 12, 8, 26], ['Mercek Geçidi', -16, -8, -5.5, -2], ['Çini Geçidi', 8, 16, 0, 3.5], ['Rasat Merdiveni', 4, 8, -20, -6],
  ['A Arkası', -26, -11, -25, -17], ['B Arkası', 11, 27, -28, -18], ['Üst Kasaba', -11, 11, -37, -20],
];
export const yerAdi = (x, z) => (YERLER.find(([, a, b, c, d]) => x >= a && x <= b && z >= c && z <= d) || [''])[0];

export const DOGMA = {
  saldiran: [[-8, 36], [-4.5, 36.5], [-1, 36.3], [8.4, 35.6], [10.4, 36.3]].map(([x, z]) => ({ x, y: 0, z, yaw: 0 })),
  savunan: [[-7, -31], [-3.5, -32], [0, -31.5], [3.5, -32], [7, -31]].map(([x, z]) => ({ x, y: 3, z, yaw: Math.PI })),
};

// Alım evresi bariyerleri: evre bitince kalkar (sim/raunt.js). y: taban. Savunanınkiler iki bölgeyi de içine alır, orta boştur.
export const BARIYERLER = [
  { taraf: 'saldiran', ad: 'Halat Yolu', x0: -12.3, x1: -12, z0: 28, z1: 33.5, y: 0 },
  { taraf: 'saldiran', ad: 'Balıkçı Yolu', x0: 12, x1: 12.3, z0: 30, z1: 35.5, y: 0 },
  { taraf: 'saldiran', ad: 'Revaklı Sokak', x0: -6, x1: 1, z0: 26, z1: 26.3, y: 0 },
  { taraf: 'saldiran', ad: 'Alt Geçit', x0: 8.5, x1: 12, z0: 26, z1: 26.3, y: 0 },
  { taraf: 'savunan', ad: 'A Kemeri', x0: -33.5, x1: -28, z0: 5.3, z1: 5.7, y: 2 },
  { taraf: 'savunan', ad: 'Mercek Geçidi', x0: -15.7, x1: -15.3, z0: -5.5, z1: -2, y: 2 },
  { taraf: 'savunan', ad: 'Rasat Merdiveni', x0: 4, x1: 8, z0: -6.7, z1: -6.3, y: 2 },
  { taraf: 'savunan', ad: 'Çini Geçidi', x0: 15.3, x1: 15.7, z0: 0, z1: 3.5, y: 2 },
  { taraf: 'savunan', ad: 'B Kemeri', x0: 28, x1: 33.5, z0: 4.3, z1: 4.7, y: 2 },
];
export const bariyerParcalari = () => BARIYERLER.map((b) => kutu(b.x0, b.x1, b.y - 1, TAVAN, b.z0, b.z1, { engel: true, mermi: false, bariyer: b.taraf }));

// Ulti küreleri: iki yan yolda, bölgelerin dışında; her raunt yenilenir
export const KURELER = [{ id: 'A', x: -30.8, y: 2, z: 15.5 }, { id: 'B', x: 30.5, y: 0, z: 19.5 }];

// Süre ölçüm noktaları (testler/harita.test.js hesaplar)
export const OLCUM = {
  gecitA: [-30.75, 8], gecitB: [30.75, 7.5], ortaMeydan: [-2.5, 9],
  tutusA: [-23.2, -14], tutusB: [24.2, -15.5], kurmaA: [-29.5, -4], kurmaB: [28, -3.5], saldiran: [0, 36], savunan: [0, -28],
};

// Antrenman kuklaları: yol verilirse iki nokta arasında gidip gelir
export const KUKLALAR = [
  { x: -25, z: -12 }, { x: -33, z: -4 }, { x: -36, z: -5 }, { yol: [[-22, -8], [-22, -1.5]], hiz: 2.6 },
  { x: 31.5, z: -12.5 }, { x: 37.5, z: -12 }, { yol: [[25, 1.5], [36, 1.5]], hiz: 5.4 }, { x: 21.4, z: -16.4 },
  { x: -3, z: 4.2 }, { yol: [[-2, -4.6], [3.5, -4.6]], hiz: 3 }, { x: 6.8, z: 3.4, comel: true }, { x: -2.6, z: 10.5 },
  { yol: [[-24, 18], [-31, 18]], hiz: 2.6 }, { x: 27, z: 18 }, { x: 9, z: 28 }, { yol: [[-8, 29], [-1, 29]], hiz: 4 },
];

// --- Çarpışma parçaları
export function kemerProfili(k) { // açıklığın yarı genişliği ve tepe yüksekliği
  const a = k.eksen === 'x' ? k.x1 - k.x0 : k.z1 - k.z0, r = a / 2 - k.pay;
  return { orta: k.eksen === 'x' ? (k.x0 + k.x1) / 2 : (k.z0 + k.z1) / 2, r, basik: Math.min(r, 1.5) };
}

const GORUNMEZ = { engel: true, mermi: false };
// Çatı, kule, kemer, pahlı köşe, revak ve örtü üstleri kapalı: çift çanta (~7,3 m) ve dikey sıçrama (4 m) buralara çıkarıyordu.
// Yalnız üst yüzeyden yukarısı kapanır; altından geçiş, mermi ve görüş etkilenmez.
export function catiEngelleri() {
  const p = [], ust = (o, y) => p.push(kutu(o.x0, o.x1, y, TAVAN, o.z0, o.z1, GORUNMEZ));
  for (const b of YAPILAR) ust(b, b.y);
  p.push(silindir(KULE.x, KULE.z, KULE.r, KULE.y1, TAVAN, GORUNMEZ));
  for (const o of [...KEMERLER, ...REVAKLAR, ...ORTULER]) ust(o, o.ust);
  for (const [x, z, a, b, , y1] of KOSELER) p.push(prizma([[x, z], [x + a, z], [x, z + b]], y1, TAVAN, GORUNMEZ));
  return p;
}

export function carpismaParcalari() {
  const p = [];
  for (const [x0, x1, z0, z1, y, m] of ZEMINLER) p.push(kutu(x0, x1, y - 4, y, z0, z1, { m, zemin: true }));
  for (const [x0, x1, z0, z1, e, a, b] of MERDIVENLER) p.push(rampa(x0, x1, z0, z1, e, a, b, { m: 'tas', zemin: true }));
  for (const b of YAPILAR) p.push(kutu(b.x0, b.x1, -4, b.y, b.z0, b.z1, { m: 'siva', yapi: true }));
  p.push(silindir(KULE.x, KULE.z, KULE.r, -2, KULE.y1, { m: 'siva', yapi: true }));
  for (const k of KEMERLER) {
    const { orta, r, basik } = kemerProfili(k), x = k.eksen === 'x', ek = { m: 'tas' };
    const dik = (a, b, y0, y1) => p.push(x ? kutu(a, b, y0, y1, k.z0, k.z1, ek) : kutu(k.x0, k.x1, y0, y1, a, b, ek));
    const [a, b] = x ? [k.x0, k.x1] : [k.z0, k.z1], bas = k.y + k.bas;
    dik(a, orta - r, k.y - 1, k.ust); dik(orta + r, b, k.y - 1, k.ust); dik(orta - r, orta + r, bas + basik, k.ust);
    const n = 6; // kemer eğrisi basamaklarla yaklaşıklanır
    for (let i = 0; i < n; i++) {
      const u0 = 1 - i / n * 0.5, u1 = 1 - (i + 1) / n * 0.5, um = (u0 + u1) / 2, h = Math.sqrt(Math.max(0, 1 - um * um)) * basik;
      dik(orta - u0 * r, orta - u1 * r, bas + h, bas + basik); dik(orta + u1 * r, orta + u0 * r, bas + h, bas + basik);
    }
  }
  for (const [x, z, a, b, y0, y1] of KOSELER) p.push(prizma([[x, z], [x + a, z], [x, z + b]], y0 - 1, y1, { m: 'siva' }));
  p.push(...catiEngelleri());
  const malz = { sandik: 'ahsap', fici: 'ahsap', tezgah: 'ahsap', kulube: 'ahsap', kup: 'siva' };
  for (const s of SIPERLER) {
    const ek = { m: malz[s.tur] || 'tas', siper: s.tur };
    if (s.r) p.push(silindir(s.x, s.z, s.r, s.y - 0.5, s.y + s.h, ek)); else p.push(kutu(s.x0, s.x1, s.y - 0.5, s.y + s.h, s.z0, s.z1, ek));
    if (s.h > USTE_CIKILMAZ) p.push(kutu(s.x0 ?? s.x - s.r, s.x1 ?? s.x + s.r, s.y + s.h, TAVAN, s.z0 ?? s.z - s.r, s.z1 ?? s.z + s.r, GORUNMEZ));
    // su ve teleskop üstüne çıkılmaz
    if (s.tur === 'havuz') { p.push(silindir(s.x, s.z, s.r, s.y + 1, TAVAN, { engel: true, mermi: false })); p.push(silindir(s.x, s.z, 0.32, s.y + 1, s.y + 2.5, { m: 'tas' })); }
    if (s.tur === 'cinar') { p.push(silindir(s.x, s.z, 0.55, s.y, s.y + 7, { m: 'ahsap' })); p.push(silindir(s.x, s.z, s.r, s.y + 1, TAVAN, { engel: true, mermi: false })); }
    if (s.tur === 'teleskop') p.push(silindir(s.x, s.z, s.r, s.y + 2, TAVAN, { engel: true, mermi: false }));
  }
  for (const r of REVAKLAR) {
    for (const z of r.sutunZ) p.push(silindir(r.sutunX, z, r.r, r.y - 0.5, r.tavan, { m: 'tas' }));
    p.push(kutu(r.x0, r.x1, r.tavan, r.ust, r.z0, r.z1, { m: 'siva' }));
  }
  for (const o of ORTULER) p.push(kutu(o.x0, o.x1, o.y, o.ust, o.z0, o.z1, { m: 'ahsap' }));
  { const c = CARDAK; for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) p.push(silindir(x, z, c.r, c.y, c.y + c.h, { m: 'ahsap' })); }
  for (const k of KORKULUKLAR) {
    p.push(kutu(k.x0, k.x1, k.y - 1, k.y + k.h, k.z0, k.z1, { m: 'tas' }));
    p.push(kutu(k.x0 - 0.3, k.x1 + 0.3, k.y + k.h - 0.5, 30, k.z0, k.z1, { engel: true, mermi: false }));
  }
  return p;
}

/* ÖLÇÜLEN VARIŞ SÜRELERİ (tüfekle koşu 5,4 m/sn, testler/harita.test.js; hedefler replica/recon.md 6.2)
   saldıran -> A geçidi 8,6 sn | saldıran -> B geçidi 8,8 sn   (hedef 7-9)
   savunan -> A tutuşu 5,4 sn  | savunan -> B tutuşu 5,7 sn    (hedef 4-6; savunan ~3 sn önce)
   saldıran -> A kurma 10,8 sn | saldıran -> B kurma 10,8 sn
   A <-> B rotasyonu 11,2 sn (orta, en kısa) | saldıran -> orta meydan 5,1 sn | en uzun görüş hattı 45 m */
