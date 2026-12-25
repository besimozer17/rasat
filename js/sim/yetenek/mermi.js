// Fırlatılan nesne fiziği. Merkez ışını adım boyunca kesintisiz izlenir: hız ne olursa olsun duvardan geçmez.
// temas: 'patla' (ilk değişte) | 'yapis' | 'sek' | 'dur' (değdiği yerde süresini bekler) | 'zemin' (duvardan seker, yere değince biter)
// zeminSekme: 'zemin'de bitmeden önce yatay zeminden kaç kez seker · serbestCekim: tuşla yönlendirme bırakılınca işleyen yerçekimi
import { birim, dondur, ileri, nokta, uz, uzaklik, yatayDon } from './vektor.js';

export const mermiKur = (no, veri) => ({
  no, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.1, cekim: 14, temas: 'patla', sekme: 0.4, surtunme: 0.8, omur: 5, yas: 0,
  yapisik: false, bekleyen: false, durdu: false, bitti: false, kavis: null, birakildi: false, serbestCekim: 0, sekmeSay: 0, zeminSekme: 0, zeminSay: 0, nx: 0, ny: 1, nz: 0, ...veri,
});

export const mermiHiz = (m) => Math.hypot(m.vx, m.vy, m.vz);
export function hizVer(m, v, hiz) { m.vx = v[0] * hiz; m.vy = v[1] * hiz; m.vz = v[2] * hiz; }

// Yeniden basınca: süratini koruyup bakış yönüne döner
export function yonlendir(m, v, hiz = mermiHiz(m)) { hizVer(m, v, hiz); m.bekleyen = false; m.durdu = false; }

// Fareyi izleme: nişan çizgisinin mermiden biraz ilerisindeki noktaya döner; böylece nişangâha oturur
function kavisAdim(m, dt, nisan, dunya) {
  const k = m.kavis, hiz = mermiHiz(m);
  if (hiz < 1e-6) return;
  const v = [m.vx / hiz, m.vy / hiz, m.vz / hiz];
  if (k.kip === 'sabit') { hizVer(m, yatayDon(v, k.donus * dt), hiz); return; }
  if (!nisan) return;
  if (k.kip === 'tut' && !nisan.basili && !nisan.sag) return; // tuş ya da sağ tık basılı tutuldukça döner, bırakınca düz gider
  if (k.kip === 'tus' && (m.birakildi ||= !nisan.basili)) return; // bir kez bırakılan yeniden yönlendirilemez
  const p = [m.x, m.y, m.z], c = k.kip === 'tut' ? dunya.isin(...nisan.goz, ...nisan.yon, 60) : null; // 'tut': fırlatıldığı andaki gibi nişangâhın değdiği yere; kısa basış yolu saptırmaz
  const h = ileri(nisan.goz, nisan.yon, Math.max(uzaklik(nisan.goz, p) + 5, k.kip === 'tut' ? c?.t ?? 60 : 0));
  hizVer(m, dondur(v, birim([h[0] - p[0], h[1] - p[1], h[2] - p[2]]), k.donus * dt), hiz);
}

// nisan: {goz, yon, basili} ya da null. hedefBul(a, yon, uzunluk): oyuncuya çarpma sorgusu -> {t, hedef} | null
// Dönen: null | 'sure' | 'temas' | 'yapisti' | 'sekti' | 'kayip'
export function mermiAdim(m, dunya, dt, nisan = null, hedefBul = null) {
  m.yas += dt;
  if (m.yas >= m.omur - 1e-9) return 'sure';
  if (m.yapisik) { if (!m.parca?.kalkti) return null; m.yapisik = false; m.parca = null; } // tutunduğu parça kırıldı: düşer
  if (m.bekleyen) return null;
  if (m.kavis) kavisAdim(m, dt, nisan, dunya);
  if (m.durdu) return m.yerPay ? 'sure' : null;
  if (m.yerPay && m.vy < 0 && dunya.isin(m.x, m.y, m.z, 0, -1, 0, m.yerPay)) return 'sure'; // düşerken yere yaklaşınca patlar
  let sonuc = null, kalan = dt;
  const cekim = m.birakildi ? m.serbestCekim : m.cekim;
  m.vy -= cekim * dt / 2;
  for (let tur = 0; tur < 5 && kalan > 1e-7; tur++) {
    const hiz = mermiHiz(m);
    if (hiz < 1e-6) break;
    const v = [m.vx / hiz, m.vy / hiz, m.vz / hiz], yol = hiz * kalan;
    const c = dunya.isin(m.x, m.y, m.z, v[0], v[1], v[2], yol + m.r * 4);
    const h = hedefBul && hedefBul([m.x, m.y, m.z], v, c ? Math.min(c.t, yol) : yol);
    if (h) {
      m.x += v[0] * h.t; m.y += v[1] * h.t; m.z += v[2] * h.t; m.hedef = h.hedef; m.nx = -v[0]; m.ny = -v[1]; m.nz = -v[2];
      return 'temas';
    }
    // merkezin yüzeye r kadar yaklaştığı an (sığ açıda en çok 4r geriden); yüzeye dik uzaklık = t × |v·n|
    const vn = c ? Math.max(0.25, -(v[0] * c.nx + v[1] * c.ny + v[2] * c.nz)) : 1, temasT = c ? c.t - m.r / vn : Infinity;
    if (temasT > yol) { m.x += v[0] * yol; m.y += v[1] * yol; m.z += v[2] * yol; break; }
    // temas noktası: yüzeyden yarıçap kadar açıkta; dar yerde karşı yüzeyi aşmaz
    const q = [m.x + v[0] * c.t, m.y + v[1] * c.t, m.z + v[2] * c.t];
    const kars = dunya.isin(q[0] + c.nx * 1e-3, q[1] + c.ny * 1e-3, q[2] + c.nz * 1e-3, c.nx, c.ny, c.nz, m.r * 2);
    const acik = kars ? Math.min(m.r, kars.t / 2) : m.r;
    kalan *= 1 - Math.max(0, Math.min(1, temasT / yol));
    m.x = q[0] + c.nx * acik; m.y = q[1] + c.ny * acik; m.z = q[2] + c.nz * acik; m.nx = c.nx; m.ny = c.ny; m.nz = c.nz;
    if (m.temas === 'yapis') { m.yapisik = true; m.parca = c.parca; m.vx = m.vy = m.vz = 0; return 'yapisti'; }
    if (m.temas === 'dur') { m.durdu = true; m.vx = m.vy = m.vz = 0; return 'sekti'; }
    if (m.temas === 'patla' || (m.temas === 'zemin' && c.ny > 0.6 && m.zeminSay++ >= m.zeminSekme)) return 'temas';
    // sekme: dik bileşen döner, teğet bileşen sürtünür
    const dik = nokta([m.vx, m.vy, m.vz], [c.nx, c.ny, c.nz]);
    const tx = m.vx - dik * c.nx, ty = m.vy - dik * c.ny, tz = m.vz - dik * c.nz, e = -dik * m.sekme;
    m.vx = tx * m.surtunme + c.nx * e; m.vy = ty * m.surtunme + c.ny * e; m.vz = tz * m.surtunme + c.nz * e;
    m.sekmeSay++; sonuc = 'sekti';
    if (c.ny > 0.7 && uz([m.vx, m.vy, m.vz]) < 0.7) { m.durdu = true; m.vx = m.vy = m.vz = 0; return m.temas === 'zemin' ? 'temas' : sonuc; }
  }
  m.vy -= cekim * dt / 2;
  return m.y < -30 ? 'kayip' : sonuc;
}
