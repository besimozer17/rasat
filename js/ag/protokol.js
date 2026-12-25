// PROTOKOL: ağdan geçen her şeyin biçimi. Saf; ağ, DOM ve three bilmez.
// Sık giden iki paket ikilidir (girdi, anlık görüntü), seyrek gidenler kısa JSON'dur ({t: tür, ...}).
//   girdi (istemci -> host, 60/sn, güvenilmez): seq, son alınan görüntü, bakılan tick, son YEDEK girdi (d 24 bit, yaw 16, pitch 16)
//   görüntü (host -> istemci, 30/sn, güvenilmez): alıcının son onayladığı görüntüye göre yalnız değişen alanlar + alıcının kendi tam hareket durumu
// Biçim değişirse SURUM artar; host farklı sürümü odaya almaz.
import { SILAHLAR } from '../sim/silah-veri.js';

export const SURUM = 17;
export const PAKET = { GIRDI: 1, GORUNTU: 2 };
export const YEDEK = 5;               // her pakette son 5 girdi: %10 kayıpta bir girdinin hiç varmama olasılığı 1e-5
export const GORUNTU_ARA = 2;         // kaç tickte bir görüntü: 60 / 2 = 30/sn
export const AZAMI_METIN = 65536, AZAMI_ISTEK = 2048, AZAMI_GIRDI = 13 + 12 * 7;
export const SILAH_LISTE = Object.keys(SILAHLAR);
const D_MASKE = (1 << 21) - 1, PI2 = Math.PI * 2, PITCH = 1.56;

// --- bayt yazıcı / okuyucu. Okuyucu taşarsa RangeError atar; çözücüler bunu null'a çevirir.
export class Yaz {
  constructor(n = 8192) { this.b = new Uint8Array(n); this.v = new DataView(this.b.buffer); this.i = 0; }
  u8(x) { this.v.setUint8(this.i, x); this.i += 1; } i8(x) { this.v.setInt8(this.i, x); this.i += 1; }
  u16(x) { this.v.setUint16(this.i, x); this.i += 2; } i16(x) { this.v.setInt16(this.i, x); this.i += 2; }
  u32(x) { this.v.setUint32(this.i, x); this.i += 4; } f32(x) { this.v.setFloat32(this.i, x); this.i += 4; }
  metin(s) { const q = new TextEncoder().encode(s); this.u16(q.length); this.b.set(q, this.i); this.i += q.length; }
  son() { return this.b.slice(0, this.i); }
}
export class Oku {
  constructor(b) { this.b = b; this.v = new DataView(b.buffer, b.byteOffset, b.byteLength); this.i = 0; }
  u8() { const x = this.v.getUint8(this.i); this.i += 1; return x; } i8() { const x = this.v.getInt8(this.i); this.i += 1; return x; }
  u16() { const x = this.v.getUint16(this.i); this.i += 2; return x; } i16() { const x = this.v.getInt16(this.i); this.i += 2; return x; }
  u32() { const x = this.v.getUint32(this.i); this.i += 4; return x; } f32() { const x = this.v.getFloat32(this.i); this.i += 4; return x; }
  metin() { const n = this.u16(); if (this.i + n > this.b.byteLength) throw new RangeError('metin'); const s = new TextDecoder().decode(this.b.subarray(this.i, this.i + n)); this.i += n; return s; }
  get bitti() { return this.i === this.b.byteLength; }
}

// --- açılar. İstemci tahmini de yuvarlanmış açıyla yürür (girdiYuvarla): iki uç birebir aynı sayıyı kullanır.
export const yawKodla = (a) => Math.round(((a % PI2) + PI2) % PI2 / PI2 * 65536) & 0xffff;
export const yawCoz = (n) => { const a = n / 65536 * PI2; return a > Math.PI ? a - PI2 : a; };
export const pitchKodla = (a) => Math.round(Math.max(-PITCH, Math.min(PITCH, a)) / PITCH * 32767);
export const pitchCoz = (n) => Math.max(-PITCH, Math.min(PITCH, n / 32767 * PITCH));
export const girdiYuvarla = (g) => ({ seq: g.seq, d: g.d & D_MASKE, yaw: yawCoz(yawKodla(g.yaw)), pitch: pitchCoz(pitchKodla(g.pitch)) });

// --- girdi paketi. liste: eskiden yeniye, ardışık seq. izT: istemcinin öbür oyuncuları gösterdiği an (kesirli tick)
export function girdiKodla({ liste, goruntu = 0, izT = 0 }) {
  const y = new Yaz(AZAMI_GIRDI + 1), l = liste.slice(-YEDEK); y.u8(PAKET.GIRDI); y.u32(l[l.length - 1].seq); y.u32(goruntu); y.u32(Math.max(0, Math.round(izT * 16))); y.u8(l.length);
  for (const g of l) { const d = g.d & D_MASKE; y.u8(d >>> 16); y.u16(d & 0xffff); y.u16(yawKodla(g.yaw)); y.i16(pitchKodla(g.pitch)); }
  return y.son();
}
export function girdiCoz(b) { // bozuksa null
  if (!(b instanceof Uint8Array) || b.byteLength > AZAMI_GIRDI + 1 || b.byteLength < 21 || b[0] !== PAKET.GIRDI) return null;
  try {
    const o = new Oku(b); o.u8(); const son = o.u32(), goruntu = o.u32(), izT = o.u32() / 16, n = o.u8(); if (!n || n > 12 || son < n || b.byteLength !== 14 + n * 7) return null;
    const liste = []; for (let i = 0; i < n; i++) { const d = ((o.u8() << 16) | o.u16()) & D_MASKE; liste.push({ seq: son - n + 1 + i, d, yaw: yawCoz(o.u16()), pitch: pitchCoz(o.i16()) }); }
    return { liste, goruntu, izT };
  } catch { return null; }
}

// --- anlık görüntü. Oyuncu alanları tam sayıdır: [x, y, z (1/256 m), yaw, pitch, can, kalkan, bitler]
// Can bir bayttır: 255'i aşan can hilesinde ikişer ikişer gider, alıcı aynı oranla açar
export const canOlcek = (azami = 100) => (azami > 255 ? 2 : 1);
const ALAN = 8, k256 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 256)));
export function kisiAlan(o, silah) {
  const h = o.h, b = (o.canli ? 1 : 0) | (h.yerde ? 2 : 0) | (Math.round(h.comel * 7) << 2) | (o.hy.suzuluyor ? 32 : 0) | (silah.nisan > 0.5 ? 64 : 0) | (Math.max(0, SILAH_LISTE.indexOf(silah.elde)) << 7);
  return [k256(h.x), k256(h.y), k256(h.z), yawKodla(o.yaw), Math.round(pitchKodla(o.pitch) / 258), Math.ceil(Math.max(0, o.can) / canOlcek(o.azamiCan)), Math.ceil(Math.max(0, o.kalkan)), b];
}
export const alanCoz = (a) => ({ x: a[0] / 256, y: a[1] / 256, z: a[2] / 256, yaw: yawCoz(a[3]), pitch: pitchCoz(a[4] * 258), can: a[5], kalkan: a[6], canli: !!(a[7] & 1), yerde: !!(a[7] & 2), comel: ((a[7] >> 2) & 7) / 7, suzuluyor: !!(a[7] & 32), nisan: a[7] & 64 ? 1 : 0, silah: SILAH_LISTE[a[7] >> 7] || SILAH_LISTE[0] });
const alanYaz = (y, i, v) => (i < 3 ? y.i16(v) : i === 3 || i === 7 ? y.u16(v) : i === 4 ? y.i8(v) : y.u8(Math.min(255, v)));
const alanOku = (o, i) => (i < 3 ? o.i16() : i === 3 || i === 7 ? o.u16() : i === 4 ? o.i8() : o.u8());
export const NESNE = ['mermi', 'robot', 'kopya', 'yoldas'];
const HAREKET_ALAN = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'comel', 'inisT', 'yol', 'gozSapma', 'tepeY', 'yavasT', 'kalk', 'tabanUst'];

// kare: {tick, kisiler: Map no -> alanlar, nesneler: [{tur, no, x, y, z, yaw}]} · taban: alıcının onayladığı kare ya da null
// ben: {h, hy} (ölüyse null) · ack: işlenen son girdi · kuyruk: hosttaki bekleyen girdi sayısı
export function goruntuKodla({ kare, taban = null, ben = null, ack = 0, kuyruk = 0 }) {
  const y = new Yaz(); y.u8(PAKET.GORUNTU); y.u32(kare.tick); y.u32(taban ? taban.tick : 0); y.u32(ack); y.u8(Math.min(255, kuyruk));
  const yer = y.i; let n = 0; y.u8(0);
  for (const [no, a] of kare.kisiler) { const t = taban?.kisiler.get(no); let m = 0; for (let i = 0; i < ALAN; i++) if (!t || t[i] !== a[i]) m |= 1 << i; if (!m) continue; n++; y.u8(no); y.u8(m); for (let i = 0; i < ALAN; i++) if (m & (1 << i)) alanYaz(y, i, a[i]); }
  y.b[yer] = n; const l = kare.nesneler.slice(0, 80); y.u8(l.length);
  for (const q of l) { y.u8(q.tur); y.u32(q.no); y.i16(k256(q.x)); y.i16(k256(q.y)); y.i16(k256(q.z)); y.u8(yawKodla(q.yaw || 0) >> 8); }
  const hy = ben?.hy, ozel = hy && (hy.atilma || hy.capa || hy.cekim || hy.kos || hy.ip || hy.kz || hy.kp || hy.hb); y.u8((ben ? 1 : 0) | (ozel ? 2 : 0)); if (!ben) return y.son();
  for (const k of HAREKET_ALAN) y.f32(ben.h[k] || 0); y.f32(hy.affi); y.f32(hy.silahT); y.u8((ben.h.yerde ? 1 : 0) | (ben.h.zipBasili ? 2 : 0) | (hy.suzuluyor ? 4 : 0) | (hy.kalkis != null ? 8 : 0)); if (hy.kalkis != null) y.f32(hy.kalkis);
  if (ozel) y.metin(JSON.stringify({ a: hy.atilma, c: hy.capa && { ...hy.capa, t: undefined }, k: hy.cekim, s: hy.kos, i: hy.ip || undefined, z: hy.kz || undefined, d: hy.kp || undefined, h: hy.hb || undefined })); // capa.t yetenek tablosudur, alıcı kendi tablosundan koyar
  return y.son();
}
// tabanBul(tick) -> kare. Tabanı bulunamayan ya da bozuk paket null döner.
export function goruntuCoz(b, tabanBul) {
  if (!(b instanceof Uint8Array) || b[0] !== PAKET.GORUNTU) return null;
  try {
    const o = new Oku(b); o.u8(); const tick = o.u32(), tt = o.u32(), ack = o.u32(), kuyruk = o.u8(), taban = tt ? tabanBul(tt) : null; if (tt && !taban) return null;
    const kisiler = new Map(taban ? taban.kisiler : []), n = o.u8();
    for (let j = 0; j < n; j++) { const no = o.u8(), m = o.u8(), a = kisiler.has(no) ? [...kisiler.get(no)] : new Array(ALAN).fill(0); for (let i = 0; i < ALAN; i++) if (m & (1 << i)) a[i] = alanOku(o, i); kisiler.set(no, a); }
    const nesneler = []; for (let j = o.u8(); j > 0; j--) nesneler.push({ tur: o.u8(), no: o.u32(), x: o.i16() / 256, y: o.i16() / 256, z: o.i16() / 256, yaw: yawCoz(o.u8() << 8) });
    const by = o.u8(); let ben = null;
    if (by & 1) { const h = {}; for (const k of HAREKET_ALAN) h[k] = o.f32(); const hy = { atilma: null, capa: null, cekim: null, affi: o.f32(), silahT: o.f32(), suzuluyor: false, kos: null, ip: null, kz: null, kp: null }, f = o.u8(); h.yerde = !!(f & 1); h.zipBasili = !!(f & 2); hy.suzuluyor = !!(f & 4); hy.kalkis = f & 8 ? o.f32() : null; if (by & 2) { const q = JSON.parse(o.metin()); hy.atilma = q.a || null; hy.capa = q.c || null; hy.cekim = q.k || null; hy.kos = q.s || null; hy.ip = q.i || null; hy.kz = q.z || null; hy.kp = q.d || null; if (q.h) hy.hb = q.h; } ben = { h, hy }; }
    return o.bitti ? { kare: { tick, kisiler, nesneler }, ack, kuyruk, ben } : null;
  } catch { return null; }
}

// --- JSON iletileri. Sayılar binde bire yuvarlanır.
const kisalt = (_, v) => (typeof v === 'number' && !Number.isInteger(v) ? (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null) : v);
export const kodla = (t, veri = {}) => JSON.stringify({ t, ...veri }, kisalt);
export function coz(ham, azami = AZAMI_METIN) { if (typeof ham !== 'string' || ham.length > azami) return null; try { const m = JSON.parse(ham); return m && typeof m === 'object' && !Array.isArray(m) && typeof m.t === 'string' ? m : null; } catch { return null; } }

// --- numara ve takım çevirisi: her oyuncu kendini 1 numara ve 'dost' takımda görür; arayüz tek kişilik maçla aynı kalır
const KISI = new Set(['oyuncu', 'kaynak', 'sahip', 'olen', 'kurtulan', 'hedefler', 'tasiyan', 'hedefKisi', 'azman', 'kisiler']), TAKIM = new Set(['takim', 'kazanan', 'saldiran', 'savunan', 'anahtar']);
export function cevirici(benNo, takimDegis) {
  const no = (n) => (n === benNo ? 1 : n === 1 ? benNo : n), tk = (t) => (!takimDegis ? t : t === 'dost' ? 'dusman' : t === 'dusman' ? 'dost' : t);
  const cev = (v, k) => {
    if (Array.isArray(v)) return v.map((q) => cev(q, typeof q === 'number' ? k : null)); /* numara dizisi: olen, hedefler */ if (v && typeof v === 'object') {
      const s = {}; for (const a in v) { if (k === 'krediler') s[no(+a)] = v[a]; else s[a === 'dost' || a === 'dusman' ? tk(a) : a] = cev(v[a], a); }
      if ((v.tip === 'robotAlarm' || v.tip === 'robotSicradi' || v.tip === 'bicakAtildi' || v.tip === 'gulleCarpti') && typeof v.hedef === 'number') s.hedef = no(v.hedef); return s;
    }
    return KISI.has(k) && typeof v === 'number' ? no(v) : TAKIM.has(k) && typeof v === 'string' ? tk(v) : v;
  };
  return { no, tk, nesne: (v) => cev(v, null) };
}

// --- oda kodu ve ad
export const KOD_HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ', KOD_BOYU = 5; // I ve O yok: 1 ve 0 ile karışır
export function kodUret() { let s = ''; while (s.length < KOD_BOYU) { const [b] = crypto.getRandomValues(new Uint8Array(1)); if (b < 240) s += KOD_HARF[b % 24]; } return s; }
export const kodTemizle = (s) => [...String(s || '').toUpperCase()].filter((c) => KOD_HARF.includes(c)).slice(0, KOD_BOYU).join('');
export const jetonUret = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const AD_BOYU = 16;
export const adTemizle = (s) => String(typeof s === 'string' ? s : '').normalize('NFC').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, AD_BOYU);
