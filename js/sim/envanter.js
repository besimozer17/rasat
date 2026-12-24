// Envanter: 1 ana silah, 2 tabanca, 3 bıçak. Yere bırakma, yerden alma. three.js'e bağlı değil.
import { ADIM } from './ayar.js';
import { SILAHLAR, BICAK } from './silah-veri.js';

export const doluMermi = (ad) => (SILAHLAR[ad].sarjor ? { sarjor: SILAHLAR[ad].sarjor, yedek: SILAHLAR[ad].yedek, atildi: false } : null);

export function silahDurumu(adlar = ['tufek', 'tabanca', 'bicak']) {
  const w = {
    yuva: [null, null, null, null], mermi: {}, elde: adlar[0], onceki: adlar[adlar.length - 1],
    bekle: 0, cekme: SILAHLAR[adlar[0]].cekme, dolum: 0, surgu: 0, seri: 0, seriKalan: 0, atistan: 9, tepmeP: 0, tepmeY: 0, birakP: 0, birakY: 0, birakS: 0, cekP: 0, sonPitch: null, denge: 0,
    nisan: 0, kademe: 0, zumK: 1, zum: 1, tetik: false, sagTetik: false, vurus: null, incele: false, kuyruk: false, tohum: 1, atisNo: 0,
  };
  for (const a of adlar) { w.yuva[SILAHLAR[a].yuva] = a; const m = doluMermi(a); if (m) w.mermi[a] = m; }
  return w;
}

export function silahCek(w, ad, olaylar = []) {
  w.onceki = w.elde; w.elde = ad; w.cekme = SILAHLAR[ad].cekme; w.dolum = 0; w.bekle = 0; w.surgu = 0; w.nisan = 0; w.kademe = 0; w.zumK = 1; w.zum = SILAHLAR[ad].nisan?.zum[0] || 1; w.vurus = null; w.kuyruk = false;
  w.seri = w.seriKalan = w.tepmeP = w.tepmeY = 0; w.incele = false;
  olaylar.push({ tip: 'cek', silah: ad });
}

// Yuvaya koyar; yerinden çıkan silahı {ad, mermi, skin} olarak döndürür (yoksa null). skin: yerden alınan silahın görünümü
export function silahKoy(w, ad, { mermi = null, skin = null, cek = true } = {}, olaylar = []) {
  const y = SILAHLAR[ad].yuva; if (y === 3) return null; const cikan = yuvadanCikar(w, y);
  w.yuva[y] = ad; w.mermi[ad] = mermi || doluMermi(ad); (w.gorunum ||= {})[ad] = skin;
  if (cek || !w.yuva.includes(w.elde)) silahCek(w, ad, olaylar);
  return cikan;
}
export function yuvadanCikar(w, y) {
  const ad = w.yuva[y]; if (!ad || y === 3) return null; const c = { ad, mermi: w.mermi[ad], skin: w.gorunum?.[ad] || null }; w.yuva[y] = null; delete w.mermi[ad]; if (w.gorunum) delete w.gorunum[ad]; return c;
}
export const enIyi = (w) => w.yuva[1] || w.yuva[2] || BICAK;

// --- Yerdeki silahlar
let kimlik = 0;
export function yereKoy(yer, s, { x, y, z, vx = 0, vy = 0, vz = 0, yaw = 0 }) { const o = { id: ++kimlik, ...s, x, y, z, vx, vy, vz, yaw, t: 0, durdu: false }; yer.push(o); if (yer.length > 24) yer.shift(); return o; }
// G: eldekini bakış yönüne atar. Bıçak bırakılmaz.
export function silahBirak(w, yer, d, yaw, olaylar = []) {
  const s = SILAHLAR[w.elde]; if (!s.sarjor) return null; const c = yuvadanCikar(w, s.yuva), b = [-Math.sin(yaw), -Math.cos(yaw)];
  const o = yereKoy(yer, c, { x: d.x + b[0] * 0.35, y: d.y + 1.25, z: d.z + b[1] * 0.35, vx: d.vx + b[0] * 4.2, vy: 2.2, vz: d.vz + b[1] * 4.2, yaw: yaw + 0.4 });
  silahCek(w, enIyi(w), olaylar); olaylar.push({ tip: 'birak', silah: o.ad, yer: o }); return o;
}
export function yerAdim(yer, dunya, dt = ADIM) {
  for (const o of yer) {
    o.t += dt; if (o.durdu) continue; o.vy -= 14 * dt; const v = Math.hypot(o.vx, o.vz), u = v * dt;
    if (v > 0.05 && dunya.isin(o.x, o.y, o.z, o.vx / v, 0, o.vz / v, u + 0.18)) { o.vx *= -0.25; o.vz *= -0.25; } else { o.x += o.vx * dt; o.z += o.vz * dt; }
    const ny = o.y + o.vy * dt, z = dunya.zemin(o.x, o.z, 0.05, o.y + 0.05); if (z && ny <= z.y + 0.04) { o.y = z.y + 0.04; if (o.vy < -2.5) { o.vy *= -0.22; o.vx *= 0.45; o.vz *= 0.45; o.ses = true; } else o.durdu = true; } else o.y = ny;
    if (o.y < -12) o.durdu = true;
  }
}
// En yakın alınabilir silah: bakılan öncelikli
export function yerdeBul(yer, d, yaw, menzil = 1.9) {
  let en = null, e = Infinity; for (const o of yer) { if (o.t < 0.45) continue; const dx = o.x - d.x, dz = o.z - d.z, u = Math.hypot(dx, dz); if (u > menzil || Math.abs(o.y - d.y) > 1.4) continue; const c = u < 0.3 ? 1 : (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / u, p = u - c * 0.8; if (p < e) { e = p; en = o; } } return en;
}
// Yerden al: yuva doluysa eldeki yere düşer (yer değiştirme)
export function yerdenAl(w, yer, o, d, olaylar = [], cek = true) {
  const i = yer.indexOf(o); if (i < 0) return false; yer.splice(i, 1); const c = silahKoy(w, o.ad, { mermi: o.mermi, skin: o.skin, cek }, olaylar);
  if (c) yereKoy(yer, c, { x: d.x, y: d.y + 0.6, z: d.z, yaw: o.yaw }); olaylar.push({ tip: 'aldi', silah: o.ad }); return true;
}
// Üstünden geçince yalnız BOŞ yuvaya alınır
export function kendiligindenAl(w, yer, d, olaylar = []) {
  for (const o of yer) if (o.t > 0.9 && !w.yuva[SILAHLAR[o.ad].yuva] && Math.hypot(o.x - d.x, o.z - d.z) < 0.75 && Math.abs(o.y - d.y) < 1) return yerdenAl(w, yer, o, d, olaylar, SILAHLAR[w.elde].yuva === 3 || SILAHLAR[o.ad].yuva === 1); return false;
}
