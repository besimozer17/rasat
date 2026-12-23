// Antrenman kuklaları. Konumu kendileri yazmaz: istedikleri yürüyüşü bildirir, çağıran w.hareket ile taşır (duvardan geçmezler).
import { ADIM } from './ayar.js';
import { DUGME as D, girdi } from './girdi.js';
import { hareketDurumu } from './hareket.js';
import { rastgele } from './rastgele.js';
import { kalkanTak, kalkanAdim } from './silah.js';
export const kuklaKur = (liste, dunya) => liste.map((t, i) => { const [x, z] = t.yol ? t.yol[0] : [t.x, t.z], y = dunya.zemin(x, z, 0.1, 4.2).y; return { no: i + 1, ad: 'Kukla ' + (i + 1), t, x, y, z, yaw: 0, comel: t.comel ? 1 : 0, can: 100, kalkan: 50, kalkanTur: 'gokdemir', havuz: 0, tur: 'gokdemir', yuru: null, sikis: 0, bekle: 0, hedefN: 1, atis: 1 + (i % 5) * 0.3, r: rastgele(i + 40) }; });

// oyuncu: {x,y,z,can}; karsilik: kuklalar ateş eder mi. olaylar: {tip:'dogdu'|'ates', k, ...}. k.yuru: gideceği yön (yaw) ya da null
export function kuklaAdim(k, dunya, oyuncu, karsilik, olaylar) {
  k.yuru = null;
  if (k.can <= 0) { k.bekle -= ADIM; if (k.bekle <= 0) { const [x, z] = k.t.yol ? k.t.yol[0] : [k.t.x ?? k.x, k.t.z ?? k.z]; k.x = x; k.z = z; k.y = dunya.zemin(x, z, 0.1, 4.2).y; k.hedefN = 1; k.dur = k.sikis = 0; k.can = 100; kalkanTak(k, k.tur); olaylar.push({ tip: 'dogdu', k }); } return; }
  kalkanAdim(k);
  const dx = oyuncu.x - k.x, dz = oyuncu.z - k.z, uz = Math.hypot(dx, dz);
  if (k.t.yol) {
    const [hx, hz] = k.t.yol[k.hedefN], u = Math.hypot(hx - k.x, hz - k.z);
    if (k.dur > 0) { k.dur -= ADIM; if (k.dur <= 0) k.hedefN = 1 - k.hedefN; }
    else if (u < 0.25 || k.sikis > 1) { k.dur = 0.7; k.sikis = 0; k.enYakin = Infinity; } // vardı ya da önü kapalı: geri döner
    else { k.yuru = Math.atan2(-(hx - k.x), -(hz - k.z)); if (u < (k.enYakin ?? Infinity) - 0.02) { k.enYakin = u; k.sikis = 0; } else k.sikis += ADIM; }
  }
  const hy = uz < 30 ? Math.atan2(-dx, -dz) : k.yaw; let f = hy - k.yaw; f = Math.atan2(Math.sin(f), Math.cos(f)); k.yaw += f * Math.min(1, ADIM * 5);
  if (karsilik && oyuncu.can > 0 && uz < 32 && (k.atis -= ADIM) <= 0) {
    k.atis = 0.9 + k.r() * 0.8; const a = [k.x, k.y + 1.45, k.z], b = [oyuncu.x, oyuncu.y + 1.2, oyuncu.z];
    if (dunya.goruyor(a, b)) olaylar.push({ tip: 'ates', k, a, b, isabet: k.r() < 0.55 - uz * 0.01, bolge: k.r() < 0.12 ? 'kafa' : 'govde' });
  }
}
// Kuklayı oyuncuyla aynı yoldan taşır. k.o: yetenek dünyasındaki kaydı. Yürüyüş yönü ile bakış yönü ayrıdır.
export function kuklaTasi(k, w, seq = 0) {
  const o = k.o, h = o.h; if (!o.canli) return; o.silahHiz = k.t.hiz || 5.4; const c = k.t.comel ? D.comel : 0;
  o.g = girdi(seq, (k.yuru === null ? 0 : D.ileri) | c, k.yuru ?? k.yaw, 0); w.hareket(o); o.g = girdi(seq, c, k.yaw, 0); o.yaw = k.yaw; k.x = h.x; k.y = h.y; k.z = h.z; k.comel = h.comel;
}
export function kuklaDogur(k) { Object.assign(k.o.h, hareketDurumu(k.x, k.y, k.z)); k.o.h.comel = k.t.comel ? 1 : 0; }
