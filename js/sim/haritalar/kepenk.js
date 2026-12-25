// Düğmeli kapının SABİT bölümü ve ölçüleri (kural ve durum: sim/kapi.js; KAPILAR kaydının alanları orada yazılı).
import { kutu } from '../carpisma.js';

export const KAPI = { sure: 1.5, bekle: 2.6, can: 1500, menzil: 1.7, koni: 65, kasa: 0.55, kasaPay: 0.14, ustPay: 0.02 }; // bekle: basıştan sonra (hareket dahil) yeni basış alınmaz
export const kapiEksen = (v) => v.eksen || (v.x1 - v.x0 >= v.z1 - v.z0 ? 'x' : 'z'); // açıklığın uzandığı eksen
// Sabit bölüm (haritanın çarpışması): açıklığın üstündeki sarma kasası ve onun üstü. Levha burada YOKTUR; botların ızgarası da böylece geçidi açık sayar.
export function kapiKasasi(v) {
  const x = kapiEksen(v) === 'x', p = KAPI.kasaPay, y0 = v.y + v.h, y1 = v.ust ?? y0 + KAPI.kasa, k = x ? [v.x0, v.x1, v.z0 - p, v.z1 + p] : [v.x0 - p, v.x1 + p, v.z0, v.z1];
  return { x0: k[0], x1: k[1], z0: k[2], z1: k[3], y0, y1 };
}
export function kapiParcalari(v, tavan = 30) {
  const { x0, x1, z0, z1, y0, y1 } = kapiKasasi(v), l = [kutu(x0, x1, y0, y1, z0, z1, { m: 'metal', kasa: v.no })];
  if (!v.ustAcik) l.push(kutu(x0, x1, y1, tavan, z0, z1, { engel: true, mermi: false })); return l;
}
