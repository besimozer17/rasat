// HİS AYARLARI: hareket ve isabetin bütün sayıları burada. İnce ayar için yalnız bu dosya değişir.
// Birimler: metre, saniye, derece. Kaynak ve gerekçe: replica/recon.md bölüm 3-4.
export const ADIM = 1 / 60; // sabit simülasyon adımı

// İkinci kaynağın başlangıç önerileri (recon.md ile çelişen yerde recon temel alındı): tabanca 5,7 · bıçak 6,7 ·
// Shift 2,8-3,0 (bizde tüfekle 2,97) · çömelme 1,9-2,0 (bizde 1,94) · yerçekimi 21
// (bizde 14: havada 0,81 sn; 21 seçilirse 0,66 sn, daha sert iniş) · göz 1,65 · yarıçap 0,32.
export const HAREKET = {
  yaricap: 0.35, boy: 1.80, boyComel: 1.25, goz: 1.62, gozComel: 1.10,
  yuruCarpan: 0.55,      // Shift: sessiz yürüyüş
  comelCarpan: 0.36,     // Ctrl: çömelme (tüfekle 1,94 m/sn; kaynak 1,9-2,0)
  nisanCarpan: 0.75,     // sağ tık nişan
  ivme: 11.7,            // ~0,12 sn'de azami hız
  karsiIvme: 9.3,        // ters tuş (ya da iki zıt tuş birden): tam hızdan sıfıra ~5 adım (0,08 sn), sonra öbür yöne hızlanır
  surtunme: 6,           // tuş basılıyken ve koşu hızının üstünde (savrulma) geçerli
  durmaHizi: 1.1,        // bu hızın altında sürtünme sabitlenir: son santimler kaymaz
  birakSurtunme: 11, birakDurma: 2.2, // tuş bırakınca: tam hızdan sıfıra ~11 adım (0,18 sn)
  havaIvme: 1.8,         // havada yön denetimi az; tavşan zıplaması hız kazandırmaz
  yercekimi: 14, ziplamaYuk: 1.15, comelZiplamaEk: 0.20, azamiDusme: 30,
  basamak: 0.45, comelmeSuresi: 0.13, kalkmaSuresi: 0.16,
  inisCezaSn: 0.225,     // inişten sonra isabetsiz süre
  inisHizCarpan: 0.86,   // iniş anında yatay hız kaybı
  dusmeGuvenli: 4, dusmeHasar: 12,
  adimBoyu: 2.15,        // kaç metrede bir ayak sesi
  sesEsigi: 0.62,        // hızın bu oranı üstünde ayak sesi duyulur
  vurulmaYavas: 0.725, vurulmaSure: 0.4, // oran kaynaktan; süre kaynakta kesin değil (bizim değer)
};

export const ISABET = {
  esik: 0.275,           // azami hızın bu oranı altında tam isabet; aşılınca ceza bir anda gelir (silahın kendi `esik`i varsa o)
  inisHata: 7,           // inişte eklenen hata, inisCezaSn boyunca söner (havadaki cezayı aşmaz)
  yonOlasilik: 0.1,      // yan tekmenin yön değiştirme olasılığı (atış başına)
  comelCarpan: 0.85,     // çömelince yayılım ve tepme
  toparlanma: 0.375,     // silahın kendi `toparlanma`sı yoksa: beklemeden sonra desenin sıfırlanma süresi
  toparlanmaGecikme: 1.25, // atış aralığının bu katı kadar bekleyip toparlanır
  kameraPay: 1,          // tepmenin kameraya yansıyan payı. 1: nişangâh hep bir sonraki merminin yönünü gösterir (0,55 iken seride mermi nişangâhın 3,6° üstüne gidiyordu). Yalnız görüntü: merminin yolu buna bağlı değil
};

export const CAN = { can: 100, kalkan: 50 };
