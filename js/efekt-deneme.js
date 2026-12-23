// ?efekt=1: bütün efektleri sırayla gösterir. &adim=N yalnız o adımı yineler (ekran görüntüsü için).
import { SKINLER } from './veri/skinler.js';
import { SILAHLAR } from './sim/silah.js';
export function efektDenemesi(R, P) {
  const { efekt, ekran, hud, ses, kuklalar } = R, k = kuklalar[0], x = -22, z = -9, y = 2, duvarN = [0, 0, 1];
  Object.assign(R.d, { x: -22, y: 2, z: -3 }); R.g.yaw = 0; R.g.pitch = -0.04; k.t = { x, z }; Object.assign(k, { x, z, y, can: 100, kalkan: 50 });
  Object.assign(kuklalar[3], { t: { x: -36, z: 1 }, x: -36, z: 1 }); // yürüyen kukla araya girmesin
  const diril = (kal) => { k.can = 100; k.kalkan = kal; k.g.dirilt(); }, vur = (b, n, kal, silah = 'tufek') => { diril(kal); R.vur(k, b, n, [x, y + { kafa: 1.66, govde: 1.25, bacak: 0.5 }[b], z + 0.2], [0, 0, -1], silah); };
  const yuzey = (m, dx) => efekt.yuzeyIsabet([x + dx, y + 1.4, z + 1.5], duvarN, m), A = [];
  const ek = (ad, f, sn = 1.7) => A.push([ad, f, sn]);
  ek('Gövde isabeti (kalkansız)', () => vur('govde', 40, 0)); ek('Bacak isabeti', () => vur('bacak', 34, 0)); ek('Kafa isabeti', () => vur('kafa', 78, 0, 'tabanca')); ek('Kalkana isabet', () => vur('govde', 26, 50)); ek('Kalkan kırılması', () => vur('govde', 60, 50));
  ek('Yüzeyler: sıva, taş, ahşap, metal, karo, çakıl', () => ['siva', 'tas', 'ahsap', 'metal', 'karo', 'cakil'].forEach((m, i) => yuzey(m, -1.5 + i * 0.6)));
  for (const s of SKINLER) ek('Öldürme: ' + s.ad, () => { const e = R.ayar.skin.tufek; R.ayar.skin.tufek = s.id; vur('kafa', 155, 0); R.ayar.skin.tufek = e; }, 2.4);
  ek('Namlu alevi, iz, kovan', () => { let n = 0; const t = setInterval(() => { R.olayIsle({ tip: 'atis', silah: R.w.elde, yaw: R.g.yaw + (Math.random() - 0.5) * 0.12, pitch: 0.06 }); if (++n > 9) clearInterval(t); }, 105); }, 2);
  ek('Hasar alma: kızarma, yön, sarsıntı', () => { R.oyuncu.can = 100; R.oyuncu.kalkan = 0; R.hasarAl(34, { x: x + 8, z: -3, ad: 'Deneme' }); setTimeout(() => R.hasarAl(18, { x: x - 2, z: 6, ad: 'Deneme' }), 400); });
  ek('Kendi ölümün', () => { R.oyuncu.can = 5; R.oyuncu.kalkan = 0; R.hasarAl(155, { x, z, ad: 'Kukla 1', kafa: true }); R.oyuncu.dogus = 99; setTimeout(() => { R.oyuncu.can = 100; R.oyuncu.kalkan = 50; R.hud.oldun(null); ekran.kapa('olum'); }, 2300); }, 2.8);
  ek('Şablon: küre (duman)', () => { diril(50); efekt.b.ac('kure', { x: x - 2.4, y: y + 0.6, z: z - 1, r: 2.1, renk: '#9fb7c9', sure: 2.2 }); }, 2.4); ek('Şablon: alan', () => efekt.b.ac('alan', { x, y, z: z + 1, r: 2.6, renk: '#ff7a2a', sure: 2.2 }), 2.4); ek('Şablon: duvar', () => efekt.b.ac('duvar', { x: x + 0.5, y, z: z + 1.4, en: 5, boy: 2.8, renk: '#35d0c4', sure: 2.2 }), 2.4);
  ek('Kör olma', () => { ekran.ac('kor', 1.6); ses.cal('kor', { guc: 0.4 }); }, 2); ek('Sersemleme', () => ekran.ac('sersem', 2.2), 2.4); ek('Yanma', () => ekran.ac('yanma', 2), 2.3); ek('Beşli seri rozeti', () => { hud.rozet(5, { kafa: true, renk: '#ff7a3c' }); ses.cal('oldur5', { guc: 0.6 }); }, 2.2);
  ek('Gövde isabeti, kan kapalı (kıvılcım)', () => { const e = R.ayar.kan; R.ayar.kan = false; vur('govde', 40, 0); R.ayar.kan = e; }); ek('Öldürme, ceset kapalı (ışıklı işaret)', () => { const e = R.ayar.ceset; R.ayar.ceset = false; vur('govde', 155, 0); R.ayar.ceset = e; }, 3.6); ek('Kafa isabeti, ölmeden, kalkanlı', () => vur('kafa', 78, 50, 'tabanca'));
  const tek = P.has('adim') ? +P.get('adim') : null; let i = tek ?? 0, t = 0.8; R.denemeAdlari = A.map((a) => a[0]); R.denemeCal = (n) => A[n][1]();
  return (dt) => { if (tek !== null && tek < 0) return; t -= dt; if (t > 0) return; const a = A[i]; hud.uyari((i + 1) + ' / ' + A.length + '  ' + a[0], 0, true); a[1](); t = a[2]; if (tek === null) i = (i + 1) % A.length; };
}
export { SILAHLAR };
