// DENEME VERİSİ: düğmeli kapı motorunu denemek için İskele'ye eklenen iki kapı. Menüde görünmez; yalnız ?kapideneme=1 ve testler/kapi.test.js okur.
// Ölçüler öbür harita dosyaları gibi çizim ölçüsündedir (buyut.js büyütür).
const SAGA = -Math.PI / 2, KUZEYE = 0; // düğmenin baktığı yön
export const DENEME_HARITA = 'iskele';
export const DENEME_KAPILAR = [
  { no: 1, x0: 4, x1: 8, z0: -8.3, z1: -8, y: 2, h: 3, acik: true, dugmeler: [{ x: 4, y: 3.25, z: -7.45, yaw: SAGA }, { x: 4, y: 3.25, z: -9.1, yaw: SAGA }] }, // orta kuzey geçidi
  { no: 2, x0: -12.15, x1: -11.85, z0: -5.5, z1: -2, y: 2, h: 3, acik: false, dugmeler: [{ x: -11, y: 3.25, z: -2, yaw: KUZEYE }, { x: -13, y: 3.25, z: -2, yaw: KUZEYE }] }, // orta ile A avlusu arası
];
