// Atış, isabet, geri tepme, hasar, kalkan (tablo: silah-veri.js, yuvalar: envanter.js). three.js'e bağlı değil.
import { ADIM, HAREKET as H, ISABET as I } from './ayar.js';
import { DUGME as D, yon } from './girdi.js';
import { rastgele, karma } from './rastgele.js';
import { yatayHiz } from './hareket.js';
import { isinParca } from './carpisma.js';
import { SILAHLAR, KALKANLAR, DELME, VARSAYILAN_EMME, BICAK, delmeCarpani } from './silah-veri.js';
import { silahCek } from './envanter.js';

export { SILAHLAR, KALKANLAR, DELME };
export { silahDurumu, silahCek } from './envanter.js';

// [[x, değer]...] noktaları arasında doğrusal; uçların dışında sabit
export function egri(n, x) {
  if (x <= n[0][0]) return n[0][1];
  for (let i = 1; i < n.length; i++) if (x <= n[i][0]) { const [a, p] = n[i - 1], [b, q] = n[i]; return x === b ? q : p + (q - p) * (x - a) / (b - a); }
  return n[n.length - 1][1];
}

// i. merminin birikmiş tepme sapması {p: yukarı, y: sola+} (derece). Aynı tohum -> aynı desen.
// Yan sapma kaynaktaki eğriyi izler (ilk yön tohumdan); yonSure dolunca her atışta %10 olasılıkla öbür yana, en çok eğrinin en dik adımıyla geçer.
export function desen(s, i, tohum = 1) {
  if (!s.dikey) return { p: 0, y: 0 };
  let p = 0, y = 0, son = 0;
  const r = rastgele(karma(tohum, 77)), t = s.yatay; let yon = r() < 0.5 ? 1 : -1;
  const adim = t ? Math.max(...t.slice(1).map(([x, v], j) => Math.abs((v - t[j][1]) / (x - t[j][0])))) : 0;
  for (let k = 1; k <= i; k++) {
    p += s.dikey[Math.min(k, s.dikey.length - 1)] * ((s.ilkTepme || I.ilkTepme)[k - 1] ?? 1); if (!t) continue;
    if (s.yonSure && r() < I.yonOlasilik && k > (s.yonBas || 0) && (k - son) / s.atisHizi >= s.yonSure) { yon = -yon; son = k; }
    const f = yon * egri(t, k) * ((s.ilkTepme || I.ilkTepme)[k - 1] ?? 1) - y; y += Math.sign(f) * Math.min(Math.abs(f), adim);
  }
  return { p, y };
}

// Vurulunca yavaşlama: hareket durumundaki yavasT değeri (sn). Pompalı 10 m ötesinde %30, duvar arkasından gelen mermi %25, ötekiler tam (%72,5). Yavaşlama yavasT ile orantılı ve erir.
export function vurulmaYavasi(silah, uzak = 0, duvar = false) {
  const oran = duvar ? 0.25 : SILAHLAR[silah]?.sinif === 'pompali' && uzak > 10 ? 0.3 : H.vurulmaYavas; return H.vurulmaSure * Math.min(1, oran / H.vurulmaYavas);
}
// O anki yayılım yarı açısı (derece). Dürbün, TAM açılana dek isabet vermez. ikincil: sağ tık dağınık seri
export function yayilim(s, d, seri = 0, nisan = 0, ikincil = false) {
  const oran = yatayHiz(d) / s.hiz; if (ikincil) s = s.ikincil; const n = s.nisan?.tur === 'durbun' ? (nisan >= 1 ? 1 : 0) : nisan;
  let a = egri(s.sapma, seri); if (s.tur === 'oto' && seri > 0 && a > s.ilk) a = s.ilk + (a - s.ilk) * (I.ilkYayilim[seri] ?? 1); if (n) { const b = nisanSapma(s, seri, a); a = n >= 1 ? b : a + (b - a) * n; }
  if (d.comel > 0.5) a *= s.comelCarpan ?? I.comelCarpan;
  if (!d.yerde) return a + s.havaHata;
  if (d.inisT > 0) a += Math.min(I.inisHata, s.havaHata) * (d.inisT / H.inisCezaSn);
  if (oran > (s.esik ?? I.esik)) a += d.comel > 0.5 ? s.comelHata : oran > Math.max(s.kosEsik, H.yuruCarpan + 0.02) ? s.kosHata : s.yuruHata; // eşik aşılınca ceza bir anda gelir
  return a;
}
// Nişanda art arda atış: kalça eğrisi nisanIlk..nisanAzami arasına taşınır (kaynaktaki ×1,15 − sabit kuralı); dürbün 0'da kalır
function nisanSapma(s, seri, kalca) {
  if (s.nisanSapma) return egri(s.nisanSapma, seri);
  const son = s.sapma[s.sapma.length - 1][1] - s.ilk; return s.nisanIlk + (son ? (kalca - s.ilk) / son : 0) * (s.nisanAzami - s.nisanIlk);
}

// Yürüme hızı: nişan/dürbün silaha göre yavaşlatır (hareketAdim'a silahHiz olarak verilir)
export const yuruHizi = (w) => { const s = SILAHLAR[w.elde]; return s.hiz * (1 + ((s.nisan?.hareket ?? 1) - 1) * w.nisan); };
// Yakınlaştırma: kademeli dürbünde kademe geçişi yumuşar (w.zum)
export const zumHedef = (s, kademe) => (s.nisan ? s.nisan.zum[Math.max(0, Math.min(kademe, s.nisan.zum.length) - 1)] : 1);
export function atisHizi(s, w) {
  const n = s.nisan ? w.nisan : 0; if (s.azamiHiz) return s.atisHizi + (s.azamiHiz - s.atisHizi) * Math.max(n, Math.min(1, w.seri / s.hizMermi));
  return s.atisHizi * (1 + ((s.nisan?.atis ?? 1) - 1) * n);
}

export function hasarBul(ad, uzaklik, bolge) {
  const l = SILAHLAR[ad].hasar; if (!l) return 0;
  const [, kafa, govde, bacak] = l.find(([u]) => uzaklik <= u) || l[l.length - 1];
  return bolge === 'kafa' ? kafa : bolge === 'govde' ? govde : bacak;
}

// Bir adım. d: hareket durumu. Dönen olaylar:
//  atis {silah, no, yayilim, yaw, pitch, sacmalar?: [{yaw,pitch}], ikincil?: true (sağ tık dağınık seri, birden çok mermi harcar)} · kuru · dolumBasla · fisek · dolumBitti · surgu · cek · savur · savurVurus · incele · durbun {kademe}
// c: yetenek etkileri {kilit, nisanKapali, atis, dolum, cekme, toparlanma, isabetEk, susturma: ateşli silah çalışmaz, yalnizBicak: eline başka silah alamaz, yalnizTabanca: kapı kalkıkken tabanca kendiliğinden çekilir (değeri çekme süresi), inince eski silah döner, bicak: bıçak hızı çarpanı} (yoksa etkisiz)
export function silahAdim(w, g, d, olaylar = [], tohum = 0, c = null) {
  const dt = ADIM, dtA = dt * (c?.atis ?? 1); w.isabetEk = c?.isabetEk || 0;
  // Yetenek sürerken (kilit) ya da onun için (sagYut: cisim yönlendirme, kayma) basılan sağ tık yutulur: bırakılıp yeniden basılmadan gez / dürbün açmaz. Yetenekten önceki gez de geri gelmez.
  if (!(g.d & D.nisan)) w.sagYut = false; else if (c?.kilit || c?.sagYut) w.sagYut = true;
  if (c?.kilit) { if (w.kademe && SILAHLAR[w.elde].nisan?.tur === 'durbun') olaylar.push({ tip: 'durbun', kademe: 0 }); w.kademe = 0; w.gezAcik = false; w.sagTetik = false; g = { ...g, d: g.d & ~(D.ates | D.nisan | D.doldur | D.incele) }; w.kuyruk = false; w.seriKalan = 0; w.vurus = null; }
  if (c?.yalnizBicak) { g = { ...g, d: g.d & ~(D.silah1 | D.silah2 | D.silah4) }; if (!SILAHLAR[w.elde].yakin) silahCek(w, BICAK, olaylar); }
  if (c?.yalnizTabanca && !c.yalnizBicak) {
    g = { ...g, d: g.d & ~(D.silah1 | D.silah2 | D.silah3 | D.silah4 | D.nisan) }; const t = w.yuva[2]; if (t && w.elde !== t) { if (!w.kapiOnce) w.kapiOnce = w.elde; silahCek(w, t, olaylar); w.cekme = Math.min(w.cekme, c.yalnizTabanca); } if (SILAHLAR[w.elde].yuva !== 2) g = { ...g, d: g.d & ~D.ates };
  } else if (w.kapiOnce) { const ad = w.kapiOnce; w.kapiOnce = null; if (w.yuva.includes(ad) && w.elde !== ad && !c?.yalnizBicak) { silahCek(w, ad, olaylar); w.cekme *= 0.6; } }
  if (c?.susturma && !SILAHLAR[w.elde].yakin) { g = { ...g, d: g.d & ~(D.ates | D.nisan) }; w.kuyruk = false; w.seriKalan = 0; }
  const basili = !!(g.d & D.ates), ilkBasis = basili && !w.tetik, sag = !!(g.d & D.nisan) && !w.sagYut, ilkSag = sag && !w.sagTetik;
  for (let i = 1; i <= 3; i++) { const ad = w.yuva[i]; if (g.d & D['silah' + i] && ad && w.elde !== ad) { silahCek(w, ad, olaylar); break; } }
  const s = SILAHLAR[w.elde], m = w.mermi[w.elde]; if (c?.sinirsizMermi && m) { m.sarjor = Math.max(m.sarjor, s.sarjor); w.dolum = 0; w.bitmez = true; } else w.bitmez = false; // hile: şarjör hiç eksilmez
  const kb = s.yakin ? c?.bicak ?? 1 : 1; // Yırtıcı pasifi: savurma ve vuruş anı birlikte hızlanır
  w.bekle = Math.max(-dt, w.bekle - dtA * kb); w.atistan += dt * (c?.toparlanma ?? 1);
  if (w.surgu > 0) w.surgu = Math.max(0, w.surgu - dtA);
  if (w.cekme > 0) w.cekme = Math.max(0, w.cekme - dt * (c?.cekme ?? 1));
  const hazir = w.cekme <= 0;
  // seri boyunca aşağı çekilen açı (derece), karşılanacak tepmeyle sınırlı
  w.cekP = w.seri > 0 && w.sonPitch != null ? Math.max(0, Math.min(w.tepmeP, (w.cekP || 0) + (w.sonPitch - g.pitch) * 180 / Math.PI)) : 0; w.sonPitch = g.pitch;

  // nişan kipi oyuncu ayarından gelir: w.gezAcKapa (gez tıkla aç / kapa; yoksa basılı tut), w.durbunTut (dürbün basılı tut, yalnız 1. kademe; yoksa tıkla, kademe döngüsü).
  // varsayılan (botlar, testler): gez basılı tutulur; dürbün tıkla açılır, kademe değiştirir, son tıkta kapanır. Sürgü çekilirken dürbünden çıkılır, sonra kendiliğinden döner.
  let nisanIstek = false; const kapali = !!c?.nisanKapali; if (kapali && s.nisan) { if (w.kademe && s.nisan.tur === 'durbun') olaylar.push({ tip: 'durbun', kademe: 0 }); w.kademe = 0; w.gezAcik = false; } // sersemken nişan alınmaz
  if (s.nisan) {
    if (kapali) nisanIstek = false; else if (s.nisan.tur === 'durbun') {
      if (!hazir || w.dolum > 0) w.kademe = 0; else if (w.durbunTut) { const k = sag ? 1 : 0; if (k !== w.kademe) { w.kademe = k; olaylar.push({ tip: 'durbun', kademe: k }); } } else if (ilkSag) { w.kademe = (w.kademe + 1) % (s.nisan.zum.length + 1); olaylar.push({ tip: 'durbun', kademe: w.kademe }); }
      nisanIstek = w.kademe > 0 && w.surgu <= 0;
    } else { if (!hazir || w.dolum > 0) w.gezAcik = false; else if (ilkSag) w.gezAcik = !w.gezAcik; nisanIstek = hazir && w.dolum <= 0 && (w.gezAcKapa ? !!w.gezAcik : sag); w.kademe = nisanIstek ? 1 : 0; }
    w.nisan = Math.max(0, Math.min(1, w.nisan + (nisanIstek ? dt : -dt) / s.nisan.sure)); if (w.nisan > 1 - 1e-9) w.nisan = 1;
    if (w.kademe) w.zumK = w.kademe; const hz = zumHedef(s, w.zumK || 1); w.zum += (hz - w.zum) * Math.min(1, dt * 18); if (w.nisan === 0) w.zum = hz;
  } else { w.nisan = 0; w.zum = 1; w.kademe = 0; w.gezAcik = false; }

  if (g.d & D.incele && hazir && !w.incele && w.dolum <= 0) { w.incele = true; olaylar.push({ tip: 'incele' }); }
  if (basili || nisanIstek || (sag && s.ikincil) || w.dolum > 0 || !hazir) w.incele = false;

  // dolum. Fişekli silah tek tek dolar ve ateşle kesilir.
  if (w.dolum > 0) {
    w.dolum -= dt * (c?.dolum ?? 1);
    if (s.dolumTur === 'fisek' && ilkBasis && m.sarjor > 0) { w.dolum = 0; olaylar.push({ tip: 'dolumBitti' }); }
    else if (w.dolum <= 1e-9) {
      const n = s.dolumTur === 'fisek' ? 1 : Math.min(s.sarjor - m.sarjor, m.yedek); m.sarjor += n; m.yedek -= n; w.dolum = 0;
      if (s.dolumTur === 'fisek') { olaylar.push({ tip: 'fisek' }); if (m.sarjor < s.sarjor && m.yedek > 0) w.dolum = s.dolum; }
      if (w.dolum <= 0) olaylar.push({ tip: 'dolumBitti' });
    }
  } else if (m && hazir && m.sarjor < s.sarjor && m.yedek > 0 && w.bekle <= 0 && !w.seriKalan && (g.d & D.doldur || (m.sarjor === 0 && (ilkBasis || (ilkSag && s.ikincil))))) {
    w.dolum = s.dolum; w.kuyruk = false; olaylar.push({ tip: 'dolumBasla' });
  }

  // ateş
  if (s.yakin) {
    if (w.vurus && (w.vurus.t -= dt * kb) <= 0) {
      olaylar.push({ tip: 'savurVurus', agir: w.vurus.agir, sira: w.atisNo, yaw: g.yaw, pitch: g.pitch, hasar: (w.vurus.agir ? s.agir : s.hafif).hasar, menzil: s.menzil });
      w.vurus = null;
    }
    if (hazir && w.bekle <= 0 && (basili || sag)) {
      const t = basili ? s.hafif : s.agir; w.bekle = t.sure + (kb > 1 ? w.bekle : 0) /* adım artığı taşınır: hız tam ×1,3 */; w.vurus = { t: t.an, agir: !basili };
      w.atisNo++; olaylar.push({ tip: 'savur', agir: !basili, no: w.atisNo });
    }
  } else if (hazir && w.dolum <= 0 && w.bekle <= 0 && (w.seriKalan > 0 || (s.tam ? basili : ilkBasis || w.kuyruk === true))) {
    if (m.sarjor > 0) atesEt(w, s, m, g, d, olaylar, tohum);
    else { w.seriKalan = 0; if (ilkBasis) olaylar.push({ tip: 'kuru' }); }
  } else if (s.ikincil && hazir && w.dolum <= 0 && w.bekle <= 0 && (ilkSag || w.kuyruk === 'sag')) {
    if (m.sarjor > 0) atesEt(w, s, m, g, d, olaylar, tohum, true); else if (ilkSag) olaylar.push({ tip: 'kuru' });
  } else if (!s.tam && (ilkBasis || (ilkSag && s.ikincil)) && hazir && w.dolum <= 0 && w.bekle < 0.08) w.kuyruk = ilkBasis ? true : 'sag'; // erken tık yutulmaz

  // toparlanma: kısa gecikmeden sonra desen yumuşakça sıfıra döner
  if (w.seri > 0 && s.atisHizi) {
    const g0 = I.toparlanmaGecikme / s.atisHizi;
    if (w.atistan > g0) {
      const f = Math.min(1, (w.atistan - g0) / (s.toparlanma ? Math.max(ADIM, s.toparlanma - g0) : I.toparlanma)), e = 1 - f * f * (3 - 2 * f);
      w.tepmeP = w.birakP * e; w.tepmeY = w.birakY * e; w.seri = w.birakS * e;
      if (f >= 1) { w.seri = w.tepmeP = w.tepmeY = 0; }
    }
  }
  w.tetik = basili; if (!c?.kilit) w.sagTetik = sag;
  return olaylar;
}

function atesEt(w, s, m, g, d, olaylar, tohum, ikincil = false) {
  if (w.seri < 0.01) { w.seri = 0; w.tohum = karma(tohum, 13, w.atisNo); } // tohum yalnız atış sırasından: ağda host aynı mermiyi bir tick kayık yürütse de iki uçta aynı yere gider
  const i = Math.round(w.seri), t = desen(s, i, w.tohum), rad = Math.PI / 180;
  const k = (d.comel > 0.5 ? s.comelCarpan ?? I.comelCarpan : 1) * (1 + ((s.nisan?.tepme ?? 1) - 1) * w.nisan);
  const dg = i > 0 ? w.denge || 0 : 0; w.tepmeP = t.p * k; w.tepmeY = t.y * k * (1 - I.dengeYan * dg);
  const harca = ikincil ? Math.min(s.ikincil.mermi, m.sarjor) : 1, a = yayilim(s, d, i, w.nisan, ikincil) * (1 - I.dengeYayilim * dg) + (w.isabetEk || 0), r = rastgele(karma(tohum, 31, w.atisNo));
  const sac = () => { const f = r() * Math.PI * 2, q = a * Math.sqrt(r()); return { yaw: g.yaw + (w.tepmeY + Math.cos(f) * q) * rad, pitch: g.pitch + (w.tepmeP + Math.sin(f) * q) * rad }; };
  const o = { tip: 'atis', silah: w.elde, no: i, yayilim: a, delme: s.delme, nisan: w.nisan };
  if (ikincil) o.ikincil = true;
  if (ikincil || s.sacma > 1) {
    o.sacmalar = Array.from({ length: ikincil ? harca : s.sacma }, sac);
    if (ikincil) { const f0 = r() * Math.PI * 2; o.sacmalar = o.sacmalar.map((_, j) => { const f = f0 + (j + (r() - 0.5) * 0.5) * Math.PI * 2 / harca, q = a * (0.5 + 0.5 * r()); return { yaw: g.yaw + (w.tepmeY + Math.cos(f) * q) * rad, pitch: g.pitch + (w.tepmeP + Math.sin(f) * q) * rad }; }); } // üç mermi üç ayrı yana açılır, aynı tarafa yığılmaz
    o.yaw = g.yaw + w.tepmeY * rad; o.pitch = g.pitch + w.tepmeP * rad; } else Object.assign(o, sac());
  olaylar.push(o);
  if (!w.bitmez) m.sarjor -= harca; m.atildi = true; w.atisNo++; w.seri = i + harca; w.atistan = 0;
  const sonra = desen(s, i + harca, w.tohum); // kamera bir sonraki merminin yerine tırmanır
  w.denge = w.dengesiz || !(w.tepmeP > 0.2) ? 0 : Math.min(1, (w.cekP || 0) / (0.8 * w.tepmeP)); // bir sonraki mermide geçerli: kamera ile mermi aynı kalır
  w.tepmeP = sonra.p * k; w.tepmeY = sonra.y * k * (1 - I.dengeYan * w.denge); w.birakP = w.tepmeP; w.birakY = w.tepmeY; w.birakS = w.seri;
  // seri atış kipi: nişandayken tetik n mermi atar; seri başlayınca tetik bırakılsa da biter. Ortalama hız = atisHizi × nisan.atis
  const n = s.nisan?.seri;
  if (n && (w.seriKalan > 0 || w.nisan > 0.5)) {
    if (!w.seriKalan) w.seriKalan = n; w.seriKalan--;
    w.bekle += w.seriKalan ? 1 / s.nisan.seriHiz : n / (s.atisHizi * s.nisan.atis) - (n - 1) / s.nisan.seriHiz;
  } else w.bekle += 1 / (ikincil ? s.ikincil.hiz : atisHizi(s, w));
  if (s.surguSure && m.sarjor > 0) { w.surgu = s.surguSure; olaylar.push({ tip: 'surgu', tur: s.tur }); }
  w.kuyruk = false;
}

// --- Vuruş bölgeleri: bütün karakterlerde aynı. h = {x,y,z,yaw,comel}
export function vurusKutulari(h) {
  const k = h.comel || 0, s = Math.sin(h.yaw || 0), c = Math.cos(h.yaw || 0), bas = 1.66 - 0.52 * k, on = 0.1 * k + 0.03;
  const p = (sag, y, ileri) => [h.x + c * sag - s * ileri, h.y + y, h.z - s * sag - c * ileri];
  return [
    { bolge: 'kafa', a: p(0, bas + 0.02, on), b: p(0, bas + 0.05, on), r: 0.15 },
    { bolge: 'govde', a: p(0, 1.02 - 0.42 * k, 0), b: p(0, 1.36 - 0.5 * k, 0), r: 0.23 },
    { bolge: 'bacak', a: p(0.11, 0.1, 0.12 * k), b: p(0.1, 0.86 - 0.4 * k, 0), r: 0.1 },
    { bolge: 'bacak', a: p(-0.11, 0.1, 0.12 * k), b: p(-0.1, 0.86 - 0.4 * k, 0), r: 0.1 },
  ];
}

// Işın - kapsül (iki uçlu)
export function isinKapsul(o, v, a, b, r) {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], oa = [o[0] - a[0], o[1] - a[1], o[2] - a[2]];
  const nk = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const baba = nk(ba, ba), bard = nk(ba, v), baoa = nk(ba, oa), rdoa = nk(v, oa), oaoa = nk(oa, oa);
  const A = baba - bard * bard; let B = baba * rdoa - baoa * bard, C = baba * oaoa - baoa * baoa - r * r * baba, h = B * B - A * C;
  if (h >= 0 && A > 1e-9) {
    const t = (-B - Math.sqrt(h)) / A, y = baoa + t * bard;
    if (y > 0 && y < baba) return t > 0 ? t : null;
  }
  let en = null;
  for (const q of [a, b]) {
    const oc = [o[0] - q[0], o[1] - q[1], o[2] - q[2]], bb = nk(v, oc), hh = bb * bb - (nk(oc, oc) - r * r);
    if (hh > 0) { const t = -bb - Math.sqrt(hh); if (t > 0 && (en === null || t < en)) en = t; }
  }
  return en;
}

// Mermi: duvar ve hedefler arasında ilk çarpan. Kafa ile gövde aynı ışında: önce değen bölge geçerli.
export function mermiAt(dunya, o, yaw, pitch, hedefler, azami = 150) {
  const v = yon(yaw, pitch), duvar = dunya.isin(o[0], o[1], o[2], v[0], v[1], v[2], azami);
  let t = duvar ? duvar.t : azami, hedef = null, bolge = null;
  for (const h of hedefler) {
    if (h.can <= 0) continue;
    for (const k of h.kutular || vurusKutulari(h)) { // kutular: gerçek duruştan gelen kapsüller (varsa)
      const q = isinKapsul(o, v, k.a, k.b, k.r);
      if (q !== null && q < t) { t = q; hedef = h; bolge = k.bolge; }
    }
  }
  return { t, v, nokta: [o[0] + v[0] * t, o[1] + v[1] * t, o[2] + v[2] * t], duvar: hedef ? null : duvar, hedef, bolge };
}

// Hasar: bölge çarpanı n'nin içindedir. Hafif/ağır kalkan %66'sını emer, kalanı ve taşanı cana geçer; Gelgit %100 emer.
// h: {can, kalkan, kalkanTur?, havuz?}. o.zirhsiz: düşme gibi kalkanın emmediği hasar. Kesirli tutulur, arayüz yukarı yuvarlar.
export function hasarVer(h, n, o = {}) {
  const t = KALKANLAR[h.kalkanTur], once = h.kalkan || 0, emme = o.zirhsiz ? 0 : t ? t.emme : VARSAYILAN_EMME;
  const e = Math.min(once, n * emme); let k = once - e, c = h.can - (n - e);
  if (k < 1e-6) k = 0; if (c < 1e-6) c = 0; h.kalkan = k; h.can = c;
  if (t?.havuz) h.yenilenT = 0; // yeni hasar sayacı sıfırlar
  return { oldu: c <= 0, kirildi: e > 0 && k === 0, emilen: e, cana: n - e };
}
export function kalkanTak(h, tur) { const t = KALKANLAR[tur]; h.kalkanTur = t ? tur : null; h.kalkan = t ? t.puan : 0; h.havuz = t ? t.havuz : 0; h.yenilenT = 0; return h; }
// Gelgit: son hasardan 3 sn sonra havuzdan saniyede 12,5 puan
export function kalkanAdim(h, dt = ADIM) {
  const t = KALKANLAR[h.kalkanTur]; if (!t?.havuz || h.can <= 0 || !(h.havuz > 0) || h.kalkan >= t.puan) return false;
  h.yenilenT = (h.yenilenT || 0) + dt; if (h.yenilenT < t.gecikme - 1e-9) return false;
  const e = Math.min(t.dolumHizi * dt, h.havuz, t.puan - h.kalkan); h.kalkan += e; h.havuz -= e; if (h.havuz < 1e-9) h.havuz = 0; if (t.puan - h.kalkan < 1e-6) h.kalkan = t.puan; return true;
}
// Tam canlı hedefe art arda kaç atış (pompalıda bütün saçmalar isabet). Alım menüsü bunu gösterir.
export function oldurmeSayisi(ad, uzaklik, bolge, kalkanTur = null, can = 100) {
  const n = hasarBul(ad, uzaklik, bolge); if (!n) return Infinity; const h = kalkanTak({ can }, kalkanTur); let k = 0;
  while (h.can > 0) { k++; for (let i = 0; i < SILAHLAR[ad].sacma; i++) if (h.can > 0) hasarVer(h, n); } return k;
}

// Merminin bütün yolu: malzeme, kalınlık ve silahın delme gücü yetiyorsa tek engeli deler, hasarı düşer.
// parcalar: [{a, b, duvar, cikis}], isabet: {hedef, bolge, nokta, uzak, carpan, delik}
export function mermiYolu(dunya, o, yaw, pitch, hedefler, azami = 150, guc = 'orta') {
  const s = { parcalar: [], isabet: null, v: yon(yaw, pitch) }; let a = o, yol = 0, carpan = 1, delik = false;
  for (let i = 0; i < 3; i++) {
    const m = mermiAt(dunya, a, yaw, pitch, hedefler, azami - yol), p = { a, b: m.nokta, duvar: m.duvar }; s.parcalar.push(p); yol += m.t;
    if (m.hedef) { s.isabet = { hedef: m.hedef, bolge: m.bolge, nokta: m.nokta, uzak: yol, carpan, delik }; break; }
    if (!m.duvar || delik || !guc || !DELME[m.duvar.parca.m]?.[guc]) break;
    const u = 6, g = [0, 1, 2].map((j) => m.nokta[j] + s.v[j] * u), c = isinParca(m.duvar.parca, ...g, ...s.v.map((q) => -q), u); if (!c) break;
    const k = delmeCarpani(m.duvar.parca.m, guc, u - c.t); if (!k) break;
    p.cikis = { nokta: [0, 1, 2].map((j) => g[j] - s.v[j] * c.t), n: [c.nx, c.ny, c.nz] }; a = [0, 1, 2].map((j) => p.cikis.nokta[j] + s.v[j] * 0.01); yol += u - c.t; carpan = k; delik = true;
  }
  return s;
}
// Bir atış olayının bütün saçmaları: hedef başına toplanmış isabetler
// nesne(o, v, azami) -> {no, t} | null: yetenek nesneleri (robot, kopya, kristal çekirdek) mermiyi durdurur
export function atisCoz(dunya, goz, o, hedefler, nesne = null) {
  const yollar = (o.sacmalar || [o]).map((q) => mermiYolu(dunya, goz, q.yaw, q.pitch, hedefler, 150, o.delme)), t = new Map(), nesneler = [];
  if (nesne) for (const y of yollar) {
    const p = y.parcalar[0], u = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]), n = nesne(p.a, y.v, u); if (!n) continue;
    p.b = [0, 1, 2].map((j) => p.a[j] + y.v[j] * n.t); p.duvar = null; p.cikis = undefined; y.parcalar.length = 1; y.isabet = null; nesneler.push({ no: n.no, hasar: hasarBul(o.silah, n.t, 'govde'), nokta: p.b });
  }
  for (const y of yollar) if (y.isabet) {
    const q = y.isabet, n = Math.max(1, Math.floor(hasarBul(o.silah, q.uzak, q.bolge) * q.carpan + 1e-6)), e = t.get(q.hedef);
    if (!e) t.set(q.hedef, { hedef: q.hedef, liste: [n], toplam: n, bolge: q.bolge, nokta: q.nokta, v: y.v, delik: q.delik, uzak: q.uzak });
    else { e.liste.push(n); e.toplam += n; if (q.bolge === 'kafa' && e.bolge !== 'kafa') { e.bolge = 'kafa'; e.nokta = q.nokta; } }
  }
  return { yollar, isabetler: [...t.values()], nesneler };
}
