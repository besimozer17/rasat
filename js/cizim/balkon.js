// Tırmanılabilir balkonların görüntüsü. Çarpışma parçalarının (sim/haritalar/balkon.js) AYNISI çizilir: her kutu bir çarpışma kutusudur.
// Eklenen süsler ya duvara yapışık (kapı, en çok 6 cm) ya da kutuların yüzündedir. Geometri ortak örgüye yazılır: çizim çağrısı artmaz.
import { yuzey } from './yapi.js';
import { balkonParcalari } from '../sim/haritalar/balkon.js';
import * as V from '../sim/harita-ham.js';

const yatay = (b) => b.dis === 'n' || b.dis === 's', orta = (b) => (yatay(b) ? (b.x0 + b.x1) / 2 : (b.z0 + b.z1) / 2);
// Balkonun duvar yüzü: u boyunca, d dışa
export const balkonYuzu = (o, b) => (yatay(b) ? yuzey(o, 'x', b.dis === 's' ? b.z0 : b.z1, b.dis === 's' ? 1 : -1) : yuzey(o, 'z', b.dis === 'e' ? b.x0 : b.x1, b.dis === 'e' ? 1 : -1));
// Cephedeki bu nokta (pencere ortası) balkon kapısının yerinde mi: oraya pencere açılmaz
export const balkonKapisi = (p) => V.BALKONLAR.some((b) => { const y = yatay(b), w = b.dis === 's' ? b.z0 : b.dis === 'n' ? b.z1 : b.dis === 'e' ? b.x0 : b.x1; return Math.abs((y ? p[2] : p[0]) - w) < 0.3 && Math.abs((y ? p[0] : p[2]) - orta(b)) < 1.35 && p[1] > b.y - 1 && p[1] < b.y + 2.9; });
// malz: rol -> örgü ayarı ({k, r, ...}; pah: kırık kenar) ya da işlev (parça, b) -> ayar. kapi: {cerceve, kanat, cam?}. sus(o, b, f, u0, u1, derinlik): haritanın kendi süsü
export function balkonlar(o, malz, kapi, sus = null) {
  for (const b of V.BALKONLAR) {
    for (const p of balkonParcalari(b)) { const m = malz[p.balkon], s = typeof m === 'function' ? m(p, b) : m; o.kutu(p.x0, p.x1, p.y0, p.y1, p.z0, p.z1, s, s.pah || 0, 'xXyYzZ'); }
    const f = balkonYuzu(o, b), m = orta(b), y = b.y, w = 0.5, h = 2.05, c = kapi.cerceve, k = kapi.kanat(b);
    f.kutu(m - w - 0.12, m - w, y, y + h, 0, 0.06, c); f.kutu(m + w, m + w + 0.12, y, y + h, 0, 0.06, c); f.kutu(m - w - 0.18, m + w + 0.18, y + h, y + h + 0.15, 0, 0.06, c, 0.01);
    for (const [u0, u1] of [[m - w, m - 0.012], [m + 0.012, m + w]]) { // iki kanat: altı tabla, üstü cam
      f.kutu(u0, u1, y + 0.02, y + h, 0, 0.022, k); f.kutu(u0 + 0.09, u1 - 0.09, y + 0.16, y + 0.72, 0.022, 0.036, { ...k, r: k.r.map((v) => v * 1.15) });
      o.dortgen(f.W(u0 + 0.09, y + 0.86, 0.026), f.W(u1 - 0.09, y + 0.86, 0.026), f.W(u1 - 0.09, y + h - 0.12, 0.026), f.W(u0 + 0.09, y + h - 0.12, 0.026), f.n, { ...kapi.cam, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    }
    if (sus) sus(o, b, f, yatay(b) ? b.x0 : b.z0, yatay(b) ? b.x1 : b.z1, yatay(b) ? b.z1 - b.z0 : b.x1 - b.x0);
  }
}
