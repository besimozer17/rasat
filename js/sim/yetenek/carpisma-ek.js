// Haritanın üstüne eklenen geçici katı parçalar (kristal duvar). Dunya ile aynı arayüz: hareketAdim, ışın ve görüş
// bunu haritanın kendisi gibi kullanır; statik ızgara değişmez.
import { Dunya, isinParca } from '../carpisma.js';
import { HAREKET as H } from '../ayar.js';
import { boy } from '../hareket.js';

export class KatmanliDunya extends Dunya {
  constructor(taban) { super([]); this.taban = taban; this.ek = []; }
  ekle(p) { this.ek.push(p); return p; }
  cikar(p) { const i = this.ek.indexOf(p); if (i >= 0) this.ek.splice(i, 1); p.kalkti = true; }
  yakin(x, z, r, cikti = []) {
    this.taban.yakin(x, z, r, cikti);
    for (const p of this.ek) if (p.x0 <= x + r && p.x1 >= x - r && p.z0 <= z + r && p.z1 >= z - r) cikti.push(p);
    return cikti;
  }
  isin(ox, oy, oz, dx, dy, dz, azami = 200) {
    let s = this.taban.isin(ox, oy, oz, dx, dy, dz, azami), en = s ? s.t : azami;
    for (const p of this.ek) {
      if (p.mermi === false) continue;
      const c = isinParca(p, ox, oy, oz, dx, dy, dz, en);
      if (c) { s = c; en = c.t; }
    }
    return s;
  }
}

// --- OYUNCULAR ARASI ÇARPIŞMA
const R = H.yaricap, CAP = 2 * R;
const USTTE = 0.3;       // bu kadar iç içe gelen ayak / baş "üstünde" sayılır, yana itilmez
const AYIRMA = 0.1;      // üst üste gelen oyuncular adım başına en çok bu kadar kayar (yumuşak)
export const kisiFoto = (o) => ({ no: o.no, x: o.h.x, y: o.h.y, z: o.h.z, ust: o.h.y + boy(o.h) });
export const doluMu = (kisiler, x, y, z, pay = 0.02) => kisiler.some((q) => Math.hypot(q.x - x, q.z - z) < CAP - pay && y < q.ust - 0.05 && y + H.boy > q.y + 0.05);

// Bir oyuncunun gözünden dünya: harita + kristal + öbür oyuncular (dik silindir). Hareket kodu bunu haritanın kendisi
// gibi kullanır; böylece yürüme, atılma, çapa, savrulma ve düşme aynı kurala uyar. foto: adım BAŞINDAKİ konumlar;
// bu yüzden sonuç oyuncuların hangi sırayla ilerletildiğine bağlı değildir. d: ilerletilecek hareket durumu.
export class KisiKatmani extends Dunya {
  constructor(carp, foto, d, haric) {
    super([]); this.carp = carp; this.yurunur = carp.yurunur; this.kisiler = []; this.son = { x: d.x, z: d.z };
    const ust = d.y + boy(d);
    for (const q of foto) {
      const u = Math.hypot(q.x - d.x, q.z - d.z);
      if (haric.includes(q.no) || u > 4) continue; // bir adımda ulaşılamaz
      let r = R, y0 = q.y, y1 = q.ust;
      if (d.y >= q.ust - USTTE) { if (!d.yerde) y1 = Math.min(y1, d.y); } // başının üstündeyim: basılır
      else if (q.y >= ust - USTTE) { // o benim başımda: yeri varsa zıplayınca / kalkınca yükselir, yoksa tavandır
        if (carp.tavan(q.x, q.z, R * 0.92, q.ust) - q.ust > USTTE) continue;
        y0 = Math.max(y0, ust);
      } else { r = Math.min(R, u - R); if (r <= 0.01) continue; } // zaten iç içeyse daha çok giremez; çıkarma işi ayir()'da
      this.kisiler.push({ t: 's', kisi: q.no, m: 'tas', x: q.x, z: q.z, r, x0: q.x - r, x1: q.x + r, z0: q.z - r, z1: q.z + r, y0, y1 });
    }
  }
  yakin(x, z, r, cikti = []) {
    this.carp.yakin(x, z, r, cikti);
    for (const p of this.kisiler) if (p.x0 <= x + r && p.x1 >= x - r && p.z0 <= z + r && p.z1 >= z - r) cikti.push(p);
    return cikti;
  }
  it(k, r, yAlt, yUst) {
    let degdi = super.it(k, r, yAlt, yUst);
    if (!this.kisiler.length) return degdi;
    degdi = this.carp.it(k, r, yAlt, yUst) || degdi; // son söz duvarın: oyuncu itişi kimseyi duvara gömemez
    if (this.kisiler.some((p) => p.y0 < yUst && p.y1 > yAlt && Math.hypot(k.x - p.x, k.z - p.z) < p.r + r - 2e-3)) {
      k.x = this.son.x; k.z = this.son.z; k.vx = k.vz = 0; this.carp.it(k, r, yAlt, yUst); degdi = true; // duvarla oyuncu arasına sığmıyor
    }
    this.son.x = k.x; this.son.z = k.z;
    return degdi;
  }
  uzerinde(d) { return d.yerde && this.kisiler.some((p) => Math.abs(p.y1 - d.y) < 0.12 && Math.hypot(d.x - p.x, d.z - p.z) < CAP); }
}

// Üst üste gelmiş oyuncuları (doğma, kristal, iki tarafın aynı adımda ilerlemesi) yarı yarıya ayırır. Bütün itişler önce
// hesaplanır, sonra uygulanır; duvar çarpışması geçerlidir. l: canlı oyuncular, no sırasında.
// sabit(o): itilmeyen (donmuş) oyuncu; onunla çakışan bütün payı kendisi kayar.
export function ayir(l, carp, sabit = () => false) {
  let it = null;
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i].h, b = l[j].h, dx = b.x - a.x, dz = b.z - a.z;
    if (dx > CAP || dx < -CAP || dz > CAP || dz < -CAP) continue;
    const u = Math.hypot(dx, dz), pay = CAP - u;
    if (pay < 1e-3 || a.y >= b.y + boy(b) - USTTE || b.y >= a.y + boy(a) - USTTE) continue;
    const aci = l[i].no * 2.4 + l[j].no, nx = u > 1e-4 ? dx / u : Math.cos(aci), nz = u > 1e-4 ? dz / u : Math.sin(aci), si = sabit(l[i]), sj = sabit(l[j]), k = Math.min(AYIRMA, si || sj ? pay : pay / 2);
    it ||= l.map(() => [0, 0]);
    if (!si) { it[i][0] -= nx * k; it[i][1] -= nz * k; } if (!sj) { it[j][0] += nx * k; it[j][1] += nz * k; }
  }
  it?.forEach(([x, z], i) => {
    const u = Math.hypot(x, z); if (u < 1e-6) return;
    const h = l[i].h, f = Math.min(1, AYIRMA / u), k = { x: h.x + x * f, z: h.z + z * f, vx: 0, vz: 0 };
    carp.it(k, R, h.y + (h.yerde ? H.basamak : 0) + 0.001, h.y + boy(h));
    if (Math.hypot(k.x - h.x, k.z - h.z) <= CAP) { h.x = k.x; h.z = k.z; }
  });
}
