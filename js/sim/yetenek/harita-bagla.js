// Gerçek harita verisinden yetenek dünyasının istediği arayüz: yürünebilir yer ve sınırlar.
import { varsayilanGezinme } from '../gezinme.js';
// V: harita-veri.js modülü (ZEMINLER: [x0,x1,z0,z1,y], MERDIVENLER: [x0,x1,z0,z1,eksen,y0,y1]).
const USTE_PAY = 3.3; // zeminden bu kadar yüksekteki kutu/siper üstü geçerli; çatılar değil

export function haritaArayuzu(V) {
  const l = [...V.ZEMINLER.map(([x0, x1, z0, z1, y]) => [x0, x1, z0, z1, y, y]), ...V.MERDIVENLER.map(([x0, x1, z0, z1, , a, b]) => [x0, x1, z0, z1, Math.min(a, b), Math.max(a, b)])];
  const uc = (i, f) => f(...l.map((a) => a[i]));
  return {
    kapiVeri: V.KAPILAR || [], // düğmeli kapılar (sim/kapi.js); çoğu haritada yoktur
    gezinme: () => varsayilanGezinme(null, V), // İz Süren'in yolu; botlarla aynı ızgara, ilk gerektiğinde kurulur
    yurunur: (x, y, z) => l.some(([x0, x1, z0, z1, a, b]) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && y >= a - 0.1 && y <= b + USTE_PAY),
    sinir: { x0: uc(0, Math.min), x1: uc(1, Math.max), z0: uc(2, Math.min), z1: uc(3, Math.max) },
  };
}
