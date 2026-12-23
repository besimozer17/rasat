// Fare hassasiyeti matematiği: DOM bilmez, Node'da sınanır. Hassasiyet S iken bir fare sayımı kamerayı S × YAW derece döndürür.
export const YAW = 0.07;
// Öbür oyunlarda hassasiyet 1 iken sayım başına derece. Fortnite yüzde değeriyle (ör. 8), Rainbow Six varsayılan 0,02 çarpanıyla girilir.
export const OYUNLAR = { valorant: ['VALORANT', 0.07], cs: ['CS2 / CS:GO', 0.022], apex: ['Apex Legends', 0.022], overwatch: ['Overwatch 2', 0.0066], cod: ['Call of Duty / Warzone', 0.0066], fortnite: ['Fortnite (yüzde)', 0.005555], r6: ['Rainbow Six Siege (çarpan 0,02)', 0.00572958] };
export const EN_AZ = 0.01, EN_COK = 10;
const sayi = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
export function cevir(oyun, s) { const o = Object.hasOwn(OYUNLAR, oyun) ? OYUNLAR[oyun] : null; if (!o || !sayi(s)) return null; return Math.min(EN_COK, Math.max(EN_AZ, +(s * o[1] / YAW).toFixed(3))); } // bizdeki karşılığı ya da null
export const edpi = (dpi, s) => Math.round(dpi * s * 10) / 10;
export const cm360 = (dpi, s) => (sayi(dpi) && sayi(s) ? 360 / (s * YAW) / dpi * 2.54 : null); // tam tur için farenin gideceği yol
export function oku(metin) { const v = parseFloat(String(metin).trim().replace(',', '.')); return sayi(v) ? v : null; } // 0,35 ve 0.35
