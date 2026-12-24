// Yerde kendi giden nesneler: takip robotu ve yankı (sahte kopya).
import { ADIM, HAREKET as H } from '../ayar.js';
import { govde } from './hareket-yetenek.js';
import { patlat } from './alan.js';
import { birim, derece, fark, uzaklik } from './vektor.js';

// Yatay gidiş + zemine oturma. Dönen: çarpılan yüzeyin birim normali ve kaybedilen hız ya da null.
export function yuru(w, n, hiz, r, b, carp0 = w.carp, yaw = n.yaw) {
  const adim = Math.max(1, Math.ceil(hiz * ADIM / 0.1)), dt = ADIM / adim;
  let carp = null;
  for (let i = 0; i < adim && !carp; i++) {
    const vx = -Math.sin(yaw) * hiz, vz = -Math.cos(yaw) * hiz, k = { x: n.x + vx * dt, z: n.z + vz * dt, vx, vz };
    carp0.it(k, r, n.y + (n.yerde ? 0.35 : 0.01), n.y + b);
    n.x = k.x; n.z = k.z;
    const fx = k.vx - vx, fz = k.vz - vz, u = Math.hypot(fx, fz);
    if (u > 1e-3) carp = { nx: fx / u, nz: fz / u, kayip: u };
  }
  const z = w.carp.zemin(n.x, n.z, r * 0.9, n.y + (n.yerde ? 0.36 : 0.01));
  if (z && (n.yerde ? z.y >= n.y - 0.4 : n.y + n.vy * ADIM <= z.y)) { n.y = z.y; n.vy = 0; n.yerde = true; }
  else { n.yerde = false; n.vy -= H.yercekimi * ADIM; n.y += n.vy * ADIM; }
  return carp;
}

export function onYer(w, o) { // sahibinin 0,7 m önü; doluysa kendi yeri
  const vx = -Math.sin(o.yaw), vz = -Math.cos(o.yaw), c = w.carp.isin(o.h.x, o.h.y + 0.6, o.h.z, vx, 0, vz, 1.1);
  const k = { x: o.h.x, y: o.h.y, z: o.h.z, vx: 0, vz: 0 };
  if (!c) for (let i = 0; i < 7; i++) { k.x += vx * 0.1; k.z += vz * 0.1; w.carp.it(k, H.yaricap, k.y + (o.h.yerde ? H.basamak : 0.01), k.y + H.boy); } // köşe ve görünmez engel ışına takılmaz
  return { x: k.x, y: k.y, z: k.z };
}
const ortak = (w, o, s) => ({ no: w.yeniNo(), kok: s.ornek, sahip: o.no, takim: o.takim, ...onYer(w, o), vy: 0, yaw: o.yaw, yerde: o.h.yerde, bitti: false });

export function robotKur(w, o, s, t) {
  const n = { ...ortak(w, o, s), can: t.robot.can, kalan: t.robot.sure, hedef: 0, alarm: false, sicrama: null, t };
  w.robotlar.push(n); w.olay('robotKuruldu', { robot: n.no, sahip: o.no, takim: o.takim, x: n.x, y: n.y, z: n.z, yaw: n.yaw });
}
export function robotKaldir(w, n, neden) { if (!n.bitti) { n.bitti = true; w.olay('robotKalkti', { robot: n.no, neden, x: n.x, y: n.y, z: n.z }); } }

function robotPatla(w, n) {
  if (n.bitti) return;
  robotKaldir(w, n, 'patladi');
  patlat(w, [n.x, n.y + 0.4, n.z], n.t.patlama, { sahip: n.sahip, ornek: n.no, tur: 'takipRobotu' });
}

function sicramaAdim(w, n) { // hedefe doğru sıçrar, varınca ya da engele değince patlar
  const s = n.sicrama, h = w.oyuncu(n.hedef);
  if (h?.canli) s.son = govde(h.h);
  const v = fark(s.son, [n.x, n.y, n.z]), pay = Math.min(1, ADIM / Math.max(ADIM, s.kalan)), u = Math.hypot(...v) || 1;
  const c = w.carp.isin(n.x, n.y + 0.2, n.z, v[0] / u, v[1] / u, v[2] / u, u * pay + 0.2);
  if (!c) { n.x += v[0] * pay; n.y += v[1] * pay; n.z += v[2] * pay; }
  s.kalan -= ADIM;
  if (s.kalan <= 1e-9 || c) robotPatla(w, n);
}

function hedefAra(w, n) { // görüş konisi + görüş hattı; duman ve görünmezlik saklar
  const r = n.t.robot, goz = [n.x, n.y + 0.45, n.z], ileri = [-Math.sin(n.yaw), 0, -Math.cos(n.yaw)];
  let en = null, u0 = r.menzil;
  for (const o of w.oyuncular.values()) {
    if (!o.canli || o.tepe || o.takim === n.takim || !w.hedefGorunur(n.takim, o)) continue;
    const g = govde(o.h), u = uzaklik(goz, g);
    if (u < u0 && derece(birim([g[0] - n.x, 0, g[2] - n.z]), ileri) <= r.koni && w.gorusAcik(goz, g)) { en = o; u0 = u; }
  }
  return en && { o: en, u: u0 };
}

export function robotlarAdim(w) {
  for (const n of [...w.robotlar]) {
    if (n.bitti) continue;
    if (n.sicrama) { sicramaAdim(w, n); continue; }
    const r = n.t.robot;
    n.kalan -= ADIM;
    if (n.kalan <= 1e-9 && n.kilit && n.hedef) { robotPatla(w, n); continue; } // kovalarken süresi bitti: olduğu yerde patlar
    if (n.kalan <= 1e-9 || n.y < -30) { robotKaldir(w, n, 'sure'); continue; }
    if (r.sure - n.kalan < r.kurulma - 1e-9 && !n.alarm) { yuru(w, n, 0, r.r, r.boy); continue; } // açılıyor: süreden sayılır
    const h = hedefAra(w, n);
    if (h) {
      if (!n.alarm) { n.alarm = true; w.olay('robotAlarm', { robot: n.no, hedef: h.o.no }); }
      if (!n.kilit && n.kalan <= r.sonAn) { n.kilit = true; n.kalan += r.sonEk; } // ömür sabittir; yalnız son saniyede hedef görüyorsa bir kez uzar: ona gidip patlar
      n.hedef = h.o.no; n.yaw = Math.atan2(-(h.o.h.x - n.x), -(h.o.h.z - n.z));
      if (h.u <= r.sicramaUzak) { n.sicrama = { kalan: r.sicramaSure, son: govde(h.o.h) }; w.olay('robotSicradi', { robot: n.no, hedef: n.hedef }); continue; }
    } else n.hedef = 0;
    const c = yuru(w, n, h ? r.kovaHiz : r.hiz, r.r, r.boy);
    if (c && !h) { // yansıma: v − 2(v·n)n
      const vx = -Math.sin(n.yaw), vz = -Math.cos(n.yaw), k = 2 * (vx * c.nx + vz * c.nz);
      n.yaw = Math.atan2(-(vx - k * c.nx), -(vz - k * c.nz)); w.olay('robotSekti', { robot: n.no, x: n.x, y: n.y, z: n.z, yaw: n.yaw });
    }
  }
  w.robotlar = w.robotlar.filter((n) => !n.bitti);
}

// --- Yankı: koşan oyuncu gibi görünür ve ses çıkarır, hasar vermez
export function kopyaKur(w, o, s, t) {
  const n = { ...ortak(w, o, s), karakter: o.karakter, comel: 0, can: t.kopya.can, kalan: t.kopya.sure, yol: 0, isaret: {}, t: t.kopya };
  w.kopyalar.push(n); w.olay('kopyaOlustu', { kopya: n.no, sahip: o.no, takim: o.takim, karakter: o.karakter, x: n.x, y: n.y, z: n.z, yaw: n.yaw });
}
export function kopyaKaldir(w, n, neden) { if (!n.bitti) { n.bitti = true; w.olay('kopyaKalkti', { kopya: n.no, neden, x: n.x, y: n.y, z: n.z }); } }

export function kopyalarAdim(w) {
  for (const n of [...w.kopyalar]) {
    if (n.bitti) continue;
    for (const k in n.isaret) if ((n.isaret[k] -= ADIM) <= 0) delete n.isaret[k];
    n.kalan -= ADIM;
    if (n.kalan <= 1e-9 || n.y < -30) { kopyaKaldir(w, n, 'sure'); continue; }
    const c = yuru(w, n, n.t.hiz, H.yaricap, H.boy, w.kisiDunyasi(n, n.sahip)); // oyuncunun içinden geçmez: çarpınca dağılır
    if (c && c.kayip > n.t.hiz * 0.5) { kopyaKaldir(w, n, 'engel'); continue; } // sürtünerek geçer, takılınca dağılır
    n.yol += n.t.hiz * ADIM;
    if (n.yol >= n.t.adimBoyu) { n.yol -= n.t.adimBoyu; w.olay('ayakSesi', { oyuncu: n.sahip, x: n.x, y: n.y, z: n.z }); }
  }
  w.kopyalar = w.kopyalar.filter((n) => !n.bitti);
}
