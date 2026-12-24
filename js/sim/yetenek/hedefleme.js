// Hedef seçimi ve yer geçerliliği. w: YetenekDunyasi (carp: katmanlı çarpışma, yurunur?, sinir?).
import { HAREKET as H } from '../ayar.js';
import { gozY } from '../hareket.js';
import { yon } from '../girdi.js';
import { RET } from './olaylar.js';
import { birim, derece, fark, ileri, uzaklik } from './vektor.js';

export const goz = (o) => [o.h.x, gozY(o.h), o.h.z];
export const bakis = (o) => yon(o.yaw, o.pitch);
export const sayiMi = (l) => Array.isArray(l) && l.length > 0 && l.every(Number.isFinite);

export const govdeSigar = (w, x, y, z) => !w.carp.dolu(x, z, 0.3, y + 0.12, y + H.boy);
export function gecerliYer(w, x, y, z) {
  if (!sayiMi([x, y, z])) return false;
  const t = w.carp.zemin(x, z, 0.3, y + 0.15);
  return !!t && Math.abs(t.y - y) < 0.2 && govdeSigar(w, x, y, z) && (!w.yurunur || w.yurunur(x, y, z));
}

// Noktanın altındaki zemine oturtur; duvara yakınsa en çok 0,5 m kaydırır. Yoksa null.
function oturt(w, x, y, z, dusus) {
  let t = w.carp.zemin(x, z, 0.3, y + 0.15);
  if (!t || y - t.y > dusus) return null;
  const k = { x, z, vx: 0, vz: 0 };
  w.carp.it(k, H.yaricap, t.y + 0.12, t.y + H.boy);
  if (Math.hypot(k.x - x, k.z - z) > 0.5) return null;
  t = w.carp.zemin(k.x, k.z, 0.3, t.y + 0.15);
  return t && gecerliYer(w, k.x, t.y, k.z) ? [k.x, t.y, k.z] : null;
}

// Kısa ışınlanma: istemci 'hedef' verdiyse o denetlenir, yoksa nişangâhın baktığı yer. {nokta} | {neden}
export function isinlanmaHedefi(w, o, t, hedef = null) {
  const g = goz(o);
  let q = null, dusus = t.dusus;
  if (hedef) {
    if (!sayiMi(hedef) || hedef.length !== 3) return { neden: RET.konum };
    if (uzaklik(g, hedef) > t.menzil + 0.6) return { neden: RET.uzak };
    q = hedef; dusus = 0.6;
  } else {
    const v = bakis(o), c = w.carp.isin(...g, ...v, t.menzil);
    q = ileri(g, v, c ? c.t : t.menzil);
    if (c && c.ny < 0.6) q = [q[0] + c.nx * 0.45, q[1] + Math.min(0, c.ny) * 0.3, q[2] + c.nz * 0.45];
  }
  const p = oturt(w, ...q, dusus);
  if (!p || ![0.3, 0.9, 1.6].some((y) => w.carp.goruyor(g, [p[0], p[1] + y, p[2]]))) return { neden: RET.konum };
  return { nokta: p };
}

// Haritadan (üstten) seçilen x,z için geçerli en alçak zemin; duvar içi, çatı ve harita dışı null. sigma: gövde de sığmalı
export function haritaHedefi(w, x, z, sigma = true) {
  if (!sayiMi([x, z])) return null;
  const l = w.carp.yakin(x, z, 0.3).filter((p) => p.oyuncu !== false && !p.engel).map((p) => w.carp.ust(p, x, z, 0.3)).filter((y) => y > -Infinity).sort((a, b) => a - b);
  for (const y of l) if (sigma ? gecerliYer(w, x, y, z) : (!w.yurunur || w.yurunur(x, y, z)) && !w.carp.dolu(x, z, 0.05, y + 0.12, y + 1)) return [x, y, z];
  return null;
}

// Gökten inen duman: noktanın üstü açık en yüksek yüzeyi (tabandan en çok 'azami' yukarıda). Sandık ya da alçak duvar seçilirse üstüne oturur.
export function goktenNokta(w, x, z, azami = 3.2) {
  if (!sayiMi([x, z])) return null; const taban = haritaHedefi(w, x, z, false);
  const l = w.carp.yakin(x, z, 0.3).filter((p) => p.oyuncu !== false && !p.engel).map((p) => w.carp.ust(p, x, z, 0.3)).filter((y) => y > -Infinity); if (!l.length) return null;
  const alt = taban ? taban[1] : Math.min(...l), y = Math.max(...l.filter((q) => q <= alt + azami && !w.carp.dolu(x, z, 0.05, q + 0.12, q + 1)), -Infinity);
  return y > -Infinity ? [x, y, z] : taban;
}

// Uzak Gölge'nin işaretçisi (bakış çizgisinde, duvarlardan geçer) ve altındaki açılma yeri. İşaretçi zeminin altına indiyse oradaki en alçak zemine çıkar.
export function golgeHedefi(w, o, uzak) {
  const p = ileri(goz(o), bakis(o), uzak), [px, py, pz] = p, k = w.sinir, z = w.carp.zemin(px, pz, 0.1, py + 0.3), y = z ? z.y : haritaHedefi(w, px, pz, false)?.[1];
  return { isaret: p, disarida: !!k && (px < k.x0 || px > k.x1 || pz < k.z0 || pz > k.z1), yer: y === undefined ? [px, Math.max(py - 1.2, 0), pz] : guvenliYer(w, px, y, pz) };
}

// Mezar Çağrısı'nın ilk mezarı: yatay bakış yönünde 'uzak' kadar ileride, duvar arkası olur. {yer, olur}
export function mezarHedefi(w, o, uzak) {
  const q = golgeHedefi(w, { h: o.h, yaw: o.yaw, pitch: 0 }, uzak);
  return { yer: q.yer, olur: !q.disarida && gecerliYer(w, ...q.yer) };
}

// Bakılan zemin. duvardanIn: duvara bakılıyorsa dibindeki zemine iner. {nokta} | {neden}
export function bakilanZemin(w, o, menzil, duvardanIn = false) {
  const g = goz(o), v = bakis(o), c = w.carp.isin(...g, ...v, menzil);
  if (!c) { // menzilden uzağa bakıyor: reddetme, o yöndeki en uzak zemine koy
    const u = menzil * 0.93, y = Math.hypot(v[0], v[2]); if (v[1] > 0.25 || y < 0.3) return { neden: RET.uzak }; // göğe bakarken harcanmaz
    const x = g[0] + v[0] / y * u, zz = g[2] + v[2] / y * u, z = w.carp.zemin(x, zz, 0.1, g[1] + 1); if (!z || Math.abs(g[1] - z.y) > 5) return { neden: RET.uzak };
    const n = [x, z.y, zz]; return w.carp.goruyor(g, [x, z.y + 0.3, zz]) ? { nokta: n } : { neden: RET.uzak };
  }
  const q = ileri(g, v, c.t);
  if (c.ny >= 0.6) return { nokta: q };
  if (!duvardanIn) return { neden: RET.konum };
  const x = q[0] + c.nx * 0.3, zz = q[2] + c.nz * 0.3, z = w.carp.zemin(x, zz, 0.1, q[1]);
  return z && q[1] - z.y < 6 ? { nokta: [x, z.y, zz] } : { neden: RET.konum };
}

// Nişangâha en yakın aday (görüş hattı şart). yer(a) -> [x,y,z]. {hedef} | {neden}
export function koniHedef(w, o, adaylar, yer, koni, menzil) {
  const g = goz(o), v = bakis(o);
  let en = null, enAci = Infinity, uzak = false;
  for (const a of adaylar) {
    const p = yer(a), u = uzaklik(g, p), aci = derece(birim(fark(p, g)), v);
    if (aci > koni + Math.atan2(0.4, u) * 180 / Math.PI || !w.carp.goruyor(g, p)) continue;
    if (u > menzil) { uzak = true; continue; }
    if (aci < enAci) { en = a; enAci = aci; }
  }
  return en ? { hedef: en } : { neden: uzak ? RET.uzak : RET.hedef };
}

// Kayıtlı yer sonradan dolduysa (ör. üstünde duvar çıktı) en yakın boş yer
export function guvenliYer(w, x, y, z) {
  if (gecerliYer(w, x, y, z)) return [x, y, z];
  for (let r = 0.5; r <= 4; r += 0.5) for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r, t = w.carp.zemin(qx, qz, 0.3, y + 0.5);
    if (t && gecerliYer(w, qx, t.y, qz)) return [qx, t.y, qz];
  }
  return [x, y, z];
}
