// TIRMANILABİLİR BALKONLAR: cepheden taşan, yürüyerek ve zıplayarak çıkılamayan, üstünde durulan çıkmalar (Sarkaç, Ebru, Yıldıray, Tunç, Poyraz, Fitil çıkar).
// Harita dosyası yalnız yer verir: { x0, x1, z0, z1, y: döşeme üstü, dis: dışa bakan yön 'n' z- | 's' z+ | 'w' x- | 'e' x+, tur }.
// Çarpışma da görüntü de (cizim/balkon.js) AYNI parça listesinden üretilir: görünen her döşeme, direk, küpeşte ve payanda çarpışır.
// Kurallar (testler/harita-balkon.test.js): döşeme zeminden tam YUKSEK m yukarıda. 3,2'den yüksek: gökten inen duman altındaki yola iner (hedefleme.js goktenNokta);
// 3,3'ten alçak: yetenekler basılacak yer sayar (yetenek/harita-bagla.js USTE_PAY). Korkuluk 0,95 m ve aralıklıdır: çömelen de görünür, vurulur.
import { kutu } from '../carpisma.js';
import { BUYUTME } from './buyut.js';

export const YUKSEK = 3.25, KORKULUK = 0.95;
// dikme: [en, aralık, alttan boşluk] (küpeşte altındaki ince parçalar), orta: ara kuşak var mı, direk: köşe direğinin eni; m: çarpışma malzemesi
export const BALKON_TUR = {
  liman: { dikme: [0.035, 0.42, 0], orta: false, direk: 0.1, doseme: 'ahsap', korkuluk: 'metal' },   // İskele: ahşap döşeme, demir parmaklık
  rasat: { dikme: null, orta: true, direk: 0.1, doseme: 'metal', korkuluk: 'metal' },                // Kırıkay: metal seki, iki kuşak
  han: { dikme: [0.13, 0.55, 0.14], orta: false, direk: 0.1, doseme: 'ahsap', korkuluk: 'ahsap' },   // Ayazhan: kütük balkon, boyalı tahtalar
  kanyon: { dikme: [0.07, 0.62, 0], orta: true, direk: 0.1, doseme: 'tas', korkuluk: 'ahsap' },      // Alyar: taş çıkma, ahşap kafes
};

// Parçalar: kutu + rol (doseme | direk | kupeste | orta | dikme | payanda). Sabitler oyun metresidir; çizim ölçüsünde (olc yok) yatayda küçülür.
export function balkonParcalari(b) {
  const q = b.olc ?? 1 / BUYUTME, T = BALKON_TUR[b.tur], y = b.y, l = [], yat = b.dis === 'n' || b.dis === 's', art = b.dis === 's' || b.dis === 'e';
  const L = (yat ? b.x1 - b.x0 : b.z1 - b.z0) / q, D = (yat ? b.z1 - b.z0 : b.x1 - b.x0) / q, bas = yat ? b.x0 : b.z0, duvar = yat ? (art ? b.z0 : b.z1) : art ? b.x0 : b.x1, yon = art ? 1 : -1;
  const ekle = (rol, u0, u1, d0, d1, y0, y1, m) => { const a = bas + u0 * q, c = bas + u1 * q, e = duvar + yon * d0 * q, f = duvar + yon * d1 * q, i = Math.min(e, f), j = Math.max(e, f); l.push(yat ? kutu(a, c, y0, y1, i, j, { m, balkon: rol }) : kutu(i, j, y0, y1, a, c, { m, balkon: rol })); };
  const R = T.korkuluk, w = T.direk, K = KORKULUK, A = 0.09; ekle('doseme', 0, L, 0, D, y - 0.2, y, T.doseme);
  ekle('kupeste', 0, L, D - w, D, y + K - A, y + K, R); for (const u of [0, L - w]) ekle('kupeste', u, u + w, 0, D - w, y + K - A, y + K, R);
  if (T.orta) { ekle('orta', w, L - w, D - w + 0.02, D - 0.02, y + 0.5, y + 0.56, R); for (const u of [0, L - w]) ekle('orta', u + 0.02, u + w - 0.02, 0, D - w, y + 0.5, y + 0.56, R); }
  const n = Math.max(1, Math.round((L - w) / 1.7)); for (let i = 0; i <= n; i++) { const u = (L - w) * i / n; ekle('direk', u, u + w, D - w, D, y, y + K - A, R); }
  if (T.dikme) {
    const [e, ara, alt] = T.dikme, orta = D - w / 2, k = Math.min(0.02, e / 2), dizi = (a, c, is) => { const m = Math.max(1, Math.round((c - a) / ara)); for (let i = 1; i < m; i++) is(a + (c - a) * i / m); };
    for (let i = 0; i < n; i++) dizi((L - w) * i / n + w / 2, (L - w) * (i + 1) / n + w / 2, (u) => ekle('dikme', u - e / 2, u + e / 2, orta - k, orta + k, y + alt, y + K - A, R));
    for (const u of [w / 2, L - w / 2]) dizi(0, orta, (d) => ekle('dikme', u - k, u + k, d - e / 2, d + e / 2, y + alt, y + K - A, R));
  }
  for (const u of L > 4.2 ? [0.3, L / 2, L - 0.3] : [0.3, L - 0.3]) ekle('payanda', u - 0.07, u + 0.07, 0, 0.5, y - 0.6, y - 0.2, T.doseme === 'metal' ? 'metal' : T.doseme);
  return l;
}
// Noktanın üstünde durduğu balkon (küpeşte dahil) ya da null
export const balkonBul = (l, x, y, z, p = 0) => (l || []).find((b) => x >= b.x0 - p && x <= b.x1 + p && z >= b.z0 - p && z <= b.z1 + p && y >= b.y - 0.1 && y <= b.y + KORKULUK + 0.1) || null;
// Balkonda (ya da Ağ Evi'nin damında) bırakılan Nova'nın ineceği yer: yalnız tırmananın çıktığı yerde kalırsa takımın gerisi alamaz, raunt kilitlenir.
// carp: çarpışma dünyası. Yüksekte değilse p olduğu gibi döner.
export function inisYeri(V, carp, p) {
  const b = balkonBul(V.BALKONLAR, p.x, p.y, p.z, 0.35), s = b ? null : (V.SIPERLER || []).find((q) => q.tur === 'kulube' && p.y > q.y + q.h - 0.1 && p.x > q.x0 - 0.35 && p.x < q.x1 + 0.35 && p.z > q.z0 - 0.35 && p.z < q.z1 + 0.35), q = b || s; if (!q) return p;
  const ust = b ? b.y - 0.7 : s.y + s.h - 0.5, U = b ? 0.3 : 0.6, dis = b ? b.dis : [['w', p.x - q.x0], ['e', q.x1 - p.x], ['n', p.z - q.z0], ['s', q.z1 - p.z]].sort((a, c) => a[1] - c[1])[0][0], yat = dis === 'n' || dis === 's';
  const [u0, u1, u] = yat ? [q.x0, q.x1, p.x] : [q.z0, q.z1, p.z], d = { n: q.z0 - U, s: q.z1 + U, w: q.x0 - U, e: q.x1 + U }[dis]; let en = null, e = Infinity;
  for (const v of [u, u0 + 0.7, (u0 + u1) / 2, u1 - 0.7]) { // önündeki yolun en alçak yeri (sandık üstü değil), eşitse en yakını
    const k = Math.max(u0 + 0.7, Math.min(u1 - 0.7, v)), [x, z] = yat ? [k, d] : [d, k], t = carp.zemin(x, z, 0.35, ust); if (!t) continue; const m = Math.round(t.y) * 10 + Math.abs(k - u); if (m < e) { e = m; en = { ...p, x, y: t.y, z }; }
  }
  return en || p;
}
