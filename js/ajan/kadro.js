// Kadro veri tablosu: oyunun kullanacağı ad, rol, tanıtım ve renkler.
import poyraz from './poyraz.js'; import kor from './kor.js'; import fitil from './fitil.js'; import vektor from './vektor.js'; import esik from './esik.js'; import maresal from './maresal.js'; import mercan from './mercan.js'; import perde from './perde.js'; import yas from './yas.js'; import omurgakiran from './omurgakiran.js'; import tebdil from './tebdil.js';
export const MODEL = { poyraz, kor, fitil, vektor, esik, maresal, mercan, perde, yas, omurgakiran, tebdil };
// tarz: bekleme ve hareket kişiliği (animasyon.js okur)
export const KADRO = [
  { kimlik: 'poyraz', ad: 'POYRAZ', rol: 'Öncü', tanitim: 'Havanın yer değiştirebildiği bir dünyadan geldi. Basınç halkaları bileğinde, rüzgâr her zaman bir adım önünde.', renk: '#2a62ff', renk2: '#e08a4a', tarz: { zipZip: 1, hiz: 1.15, egil: -0.03, agirlik: 0.8 } },
  { kimlik: 'kor', ad: 'KOR', rol: 'Öncü', tanitim: 'Güneşi sönen bir evrenin son közünü göğsünde taşır. Çatlakları ısındıkça ışık sızar.', renk: '#ff5416', renk2: '#7a1826', tarz: { omuz: 1, hiz: 0.95, egil: -0.07, agirlik: 1.1 } },
  { kimlik: 'fitil', ad: 'FİTİL', rol: 'Öncü', tanitim: 'Hurdadan saray kuran bir şehrin en gürültülü mucidi. Sırtındaki makine bazen ona da sürpriz yapar.', renk: '#f2b01c', renk2: '#4a2470', tarz: { kipir: 1, hiz: 1.25, egil: -0.05, agirlik: 0.9 } },
  { kimlik: 'vektor', ad: 'VEKTÖR', rol: 'Öncü', tanitim: 'Yerçekiminin bir tercih olduğu yerden. Zırhı bedenine değmez, yalnız ona eşlik eder.', renk: '#7fb4ff', renk2: '#17245c', tarz: { suzul: 1, hiz: 0.75, egil: 0.02, agirlik: 0.6 } },
  { kimlik: 'esik', ad: 'EŞİK', rol: 'Perdeleyici', tanitim: 'İki evrenin arasında kaldı. Parçaları durmadan kopar, durmadan geri döner.', renk: '#ff3a34', renk2: '#a8713a', tarz: { salin: 1, titre: 1, hiz: 0.7, egil: -0.1, agirlik: 0.75 } },
  { kimlik: 'maresal', ad: 'MAREŞAL', rol: 'Perdeleyici', tanitim: 'Bin yıllık bir savaşın komutanı. Haritasında gördüğü her yere sözü geçer.', renk: '#ffc22e', renk2: '#1f4a36', tarz: { vakur: 1, hiz: 0.7, egil: 0.02, agirlik: 1.35 } },
  { kimlik: 'mercan', ad: 'MERCAN', rol: 'Koruyucu', tanitim: 'Kristal denizinin şifacısı. Kehribar onda yara değil, yara onda kehribar olur.', renk: '#ff9a1c', renk2: '#d8bd8e', tarz: { sakin: 1, hiz: 0.8, egil: 0, agirlik: 0.9 } },
  { kimlik: 'perde', ad: 'PERDE', rol: 'Öncü', tanitim: 'Aynaların arkasındaki boyuttan. Baktığın yerde durduğundan hiçbir zaman emin olamazsın.', renk: '#b79cff', renk2: '#dfe4ee', tarz: { silik: 1, suzul: 0.4, hiz: 0.65, egil: 0.03, agirlik: 0.65 } },
  { kimlik: 'yas', ad: 'YAS', rol: 'Öncü', tanitim: 'Kimsenin yasını tutmadığı ölülerin evreninden. Düşenlerin ruhunu kafesine alır; her biri onu biraz daha ayakta tutar.', renk: '#ff5fa8', renk2: '#7fe8dc', kure: '#59e0d2', tarz: { hayalet: 1, suzul: 1.3, salin: 0.6, hiz: 0.7, egil: 0.0, agirlik: 0.6 } },
  { kimlik: 'omurgakiran', ad: 'OMURGAKIRAN', rol: 'Öncü', tanitim: 'Gökyüzü büyüklüğünde bir yaratığın son omurgasını sırtında taşır. O omurga hâlâ canlıdır; dimdik durabilen kimseyi de sevmez.', renk: '#b8f25a', renk2: '#e6dcc0', tarz: { omuz: 1, salin: 0.5, hiz: 0.75, egil: -0.09, agirlik: 1.15 } },
  { kimlik: 'tebdil', ad: 'TEBDİL', rol: 'Öncü', tanitim: 'Kimsenin tek bir bedende doğmadığı bir evrenden. Dört biçimini üstünde taşır; hangisinin asıl olduğunu kendisi de unuttu.', renk: '#f04ae0', renk2: '#1c6a70', tarz: { kipir: 0.6, salin: 0.6, hiz: 0.9, egil: -0.06, agirlik: 0.85 } },
];
export const kadroBul = (k) => KADRO.find((x) => x.kimlik === k) || KADRO[0];
