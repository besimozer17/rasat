// HİS AYARLARI: hareket ve isabetin bütün sayıları burada. İnce ayar için yalnız bu dosya değişir.
// Birimler: metre, saniye, derece. Kaynak ve gerekçe: replica/recon.md bölüm 3-4.
export const ADIM = 1 / 60; // sabit simülasyon adımı

// İkinci kaynağın başlangıç önerileri (recon.md ile çelişen yerde recon temel alındı): tabanca 5,7 · bıçak 6,7 ·
// çömelme 1,9-2,0 (bizde 1,94) · göz 1,65 · yarıçap 0,32. 24.12: zıplama, durma, düşme replica/hareket-kesif.md'ye eşitlendi.
export const HAREKET = {
  yaricap: 0.35, boy: 1.80, boyComel: 1.25, goz: 1.62, gozComel: 1.10,
  yuruCarpan: 0.61,      // Shift: sessiz yürüyüş (tüfekle 3,29)
  comelCarpan: 0.36,     // Ctrl: çömelme (tüfekle 1,94 m/sn; kaynak 1,9-2,0)
  nisanCarpan: 0.75,     // sağ tık nişan
  ivme: 9,               // ~0,17 sn'de azami hız (kaynak kesin değil: 0,12-0,26 arası; surtunme 6 iken 6'nın altına inemez)
  karsiIvme: 3.7,        // ters tuş (ya da iki zıt tuş birden): tam hızdan sıfıra ~0,15 sn (kaynak 0,16), sonra öbür yöne hızlanır
  surtunme: 6,           // tuş basılıyken ve koşu hızının üstünde (savrulma) geçerli
  durmaHizi: 1.1,        // bu hızın altında sürtünme sabitlenir: son santimler kaymaz
  birakSurtunme: 11, birakDurma: 2.2, // tuş bırakınca: tam hızdan sıfıra ~11 adım (0,18 sn)
  havaIvme: 4.5,         // havada yön tuşu hemen hissedilir (24.12 kullanıcı isteği; 1,8 idi). Toplam hız artmaz: hareket.js sınırlar
  yercekimi: 20.4, ziplamaYuk: 1.15, /* havada 0,68 sn; kaynak 0,672 */ havaBasamak: 0.28, /* zıplarken kenara takılan ayak kendini çeker: 1,40 m'ye dek kutuya çömelmeden çıkılır */ azamiDusme: 30,
  basamak: 0.45, comelmeSuresi: 0.25, kalkmaSuresi: 0.25,
  inisCezaSn: 0.225,     // inişten sonra isabetsiz süre
  inisHizCarpan: 0.86,   // iniş anında yatay hız kaybı
  dusmeGuvenli: 4, dusmeTaban: 10, dusmeHasar: 10, // 4 m'ye dek hasarsız; 4 m'de 10, 8 m'de 50, 13 m'de 100 (haritalarda en büyük düşüş 4,2 m: kaynaktaki 8 m bizde hiç işlemiyordu)
  adimBoyu: 2.15,        // kaç metrede bir ayak sesi
  sesEsigi: 0.62,        // hızın bu oranı üstünde ayak sesi duyulur
  vurulmaYavas: 0.725, vurulmaSure: 0.4, // oran kaynaktan; süre kaynakta kesin değil (bizim değer)
};

export const ISABET = {
  esik: 0.275,           // azami hızın bu oranı altında tam isabet; aşılınca ceza bir anda gelir (silahın kendi `esik`i varsa o)
  inisHata: 7,           // inişte eklenen hata, inisCezaSn boyunca söner (havadaki cezayı aşmaz)
  yonOlasilik: 0.1,      // yan tekmenin yön değiştirme olasılığı (atış başına)
  dengeYayilim: 0.45, dengeYan: 0.4, // seride fareyi geri çekip dikey tepmeyi karşılayan oyuncuda dağılma ve yana kayma en çok bu kadar azalır (24.12 kullanıcı isteği)
  ilkTepme: [0.35, 0.4, 0.4, 0.5, 0.75], ilkYayilim: [1, 0.55, 0.7], // serinin ilk mermileri: tepmenin ve dağılma artışının bu kadarı uygulanır, tam güce 6. mermide varır (bizim his kararımız: kısa seri kontrollü, uzun seri zor)
  comelCarpan: 0.85,     // çömelince yayılım ve tepme
  toparlanma: 0.375,     // silahın kendi `toparlanma`sı yoksa: beklemeden sonra desenin sıfırlanma süresi
  toparlanmaGecikme: 1.25, // atış aralığının bu katı kadar bekleyip toparlanır
  kameraPay: 1,          // tepmenin kameraya yansıyan payı. 1: nişangâh hep bir sonraki merminin yönünü gösterir (0,55 iken seride mermi nişangâhın 3,6° üstüne gidiyordu). Yalnız görüntü: merminin yolu buna bağlı değil
};

export const CAN = { can: 100, kalkan: 50 };
