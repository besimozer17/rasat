// Harita verisinden ortak hesaplar: her haritanın çarpışma parçaları, bariyerleri ve yer adları aynı kurallarla üretilir.
// haritaKur(veri) -> veri + { yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari }. Yeni harita yalnız veri dosyasıdır.
import { kutu, rampa, silindir, prizma } from '../carpisma.js';
import { balkonParcalari } from './balkon.js';
import { kapiParcalari } from './kepenk.js';

export const TAVAN = 30; // görünmez engellerin üst sınırı (hiçbir yetenek buraya çıkaramaz)
const USTE_CIKILMAZ = 3.3; // siper bundan yüksekse üstüne çıkılmaz (yetenek/harita-bagla.js USTE_PAY ile aynı sınır)
const GORUNMEZ = { engel: true, mermi: false };

export function kemerProfili(k) { // açıklığın yarı genişliği ve tepe yüksekliği
  const a = k.eksen === 'x' ? k.x1 - k.x0 : k.z1 - k.z0, r = a / 2 - k.pay;
  return { orta: k.eksen === 'x' ? (k.x0 + k.x1) / 2 : (k.z0 + k.z1) / 2, r, basik: Math.min(r, 1.5) };
}

export function haritaKur(veri) {
  const { ZEMINLER, MERDIVENLER, YAPILAR, KEMERLER, SIPERLER, KORKULUKLAR, BARIYERLER, YERLER, KULE = null, CARDAK = null, REVAKLAR = [], ORTULER = [], KOSELER = [], BALKONLAR = [], KAPILAR = [] } = veri;
  const yerAdi = (x, z) => (YERLER.find(([, a, b, c, d]) => x >= a && x <= b && z >= c && z <= d) || [''])[0];
  const bariyerParcalari = () => BARIYERLER.map((b) => kutu(b.x0, b.x1, b.y - 1, TAVAN, b.z0, b.z1, { engel: true, mermi: false, bariyer: b.taraf }));

  // Çatı, kule, kemer, pahlı köşe, revak ve örtü üstleri kapalı: çift çanta (~7,3 m) ve dikey sıçrama (4 m) buralara çıkarıyordu.
  // Yalnız üst yüzeyden yukarısı kapanır; altından geçiş, mermi ve görüş etkilenmez.
  function catiEngelleri() {
    const p = [], ust = (o, y) => p.push(kutu(o.x0, o.x1, y, TAVAN, o.z0, o.z1, GORUNMEZ));
    for (const b of YAPILAR) ust(b, b.y);
    if (KULE) p.push(silindir(KULE.x, KULE.z, KULE.r, KULE.y1, TAVAN, GORUNMEZ));
    for (const o of [...KEMERLER, ...REVAKLAR, ...ORTULER]) ust(o, o.ust);
    for (const [x, z, a, b, , y1] of KOSELER) p.push(prizma([[x, z], [x + a, z], [x, z + b]], y1, TAVAN, GORUNMEZ));
    return p;
  }
  
  function carpismaParcalari() {
    const p = [];
    for (const [x0, x1, z0, z1, y, m] of ZEMINLER) p.push(kutu(x0, x1, y - 4, y, z0, z1, { m, zemin: true }));
    for (const [x0, x1, z0, z1, e, a, b] of MERDIVENLER) p.push(rampa(x0, x1, z0, z1, e, a, b, { m: 'tas', zemin: true }));
    for (const b of YAPILAR) p.push(kutu(b.x0, b.x1, -4, b.y, b.z0, b.z1, { m: 'siva', yapi: true }));
    if (KULE) p.push(silindir(KULE.x, KULE.z, KULE.r, -2, KULE.y1, { m: 'siva', yapi: true }));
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
    const malz = { sandik: 'ahsap', fici: 'ahsap', tezgah: 'ahsap', kulube: 'ahsap', kup: 'siva', kasa: 'ahsap' };
    for (const s of SIPERLER) {
      const ek = { m: malz[s.tur] || 'tas', siper: s.tur };
      if (s.r) p.push(silindir(s.x, s.z, s.r, s.y - 0.5, s.y + s.h, ek)); else p.push(kutu(s.x0, s.x1, s.y - 0.5, s.y + s.h, s.z0, s.z1, ek));
      if (s.h > USTE_CIKILMAZ) p.push(kutu(s.x0 ?? s.x - s.r, s.x1 ?? s.x + s.r, s.y + s.h, TAVAN, s.z0 ?? s.z - s.r, s.z1 ?? s.z + s.r, GORUNMEZ));
      if (s.kapali) p.push(silindir(s.x, s.z, s.r, s.y + s.h, TAVAN, GORUNMEZ)); // sivri nesne: üstünde durulmaz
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
    if (CARDAK) { const c = CARDAK; for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) p.push(silindir(x, z, c.r, c.y, c.y + c.h, { m: 'ahsap' })); }
    for (const b of BALKONLAR) p.push(...balkonParcalari(b));
    for (const k of KAPILAR) p.push(...kapiParcalari(k, TAVAN)); // yalnız üstteki kasa; levha oyunda iner çıkar (sim/kapi.js)
    for (const k of KORKULUKLAR) {
      p.push(kutu(k.x0, k.x1, k.y - 1, k.y + k.h, k.z0, k.z1, { m: 'tas' }));
      p.push(kutu(k.x0 - 0.3, k.x1 + 0.3, k.y + k.h - 0.5, 30, k.z0, k.z1, { engel: true, mermi: false }));
    }
    return p;
  }

  return Object.freeze({ ...veri, TAVAN, KULE, CARDAK, REVAKLAR, ORTULER, KOSELER, BALKONLAR, KAPILAR, yerAdi, bariyerParcalari, kemerProfili, catiEngelleri, carpismaParcalari });
}
