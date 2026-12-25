// SARKAÇ'ın kuralları: Gergin İp (pasif), Düğüm (C), Gergi (Q), Sarkaç (E), Dolama (X). Sayılar kadro.js'te.
// Pasif ve E hareketliAdim içinde yürür: host ve konuk tahmini birebir aynı kodu çalıştırır. Durum o.hy.ip:
//   {hak, p: önceki adımın tuşları, a: [x,y,z] kordonun takıldığı yer | null, yol: köşelere dolandığı noktalar, L: serbest kordon boyu, H: makaranın sardığı boy, g: gergin mi, t: takılı süre,
//    c: tırmanış {on: kenarın önü, son: basılacak yer, ust: aşılan kenarın yüksekliği, e: 0 çekiliyor | 1 kenarı aşıyor, v: hız, dur: takılma} | null, m: basılı tutulursa sallanılacak yer | null,
//    b: {nx, nz, t} duvarda asılı | null, kul: bu havalanışta asıldı mı, uc: bırakıp uçuyor, e: tutunduğu kristal parçası, y0: takıldığı yükseklik, son: kopma nedeni}
// Öbür oyunculara ve geç katılana görünen hâli etkilerdedir: 'sarkacta' {x, y, z, yol} · 'asili' {nx, nz} · 'dolandi' {x, y, z: makara}.
import { ADIM, HAREKET as HR } from '../ayar.js';
import { DUGME as D, yon } from '../girdi.js';
import { boy, cekimi, gozY } from '../hareket.js';
import { isinParca } from '../carpisma.js';
import { isinKapsul } from '../silah.js';
import { alanBitir, alanKur } from './alan.js';
import { harca } from './durum.js';
import { etkiBul, sabitMi } from './durum-etkisi.js';
import { YETENEK_DUGME } from './girdi.js';
import { govde, tasi, tusYonu } from './hareket-yetenek.js';
import { bakis, goz } from './hedefleme.js';
import { RET } from './olaylar.js';
import { ileri, nokta, sinirla, uzaklik } from './vektor.js';

const YON = D.ileri | D.geri | D.sol | D.sag, UCUS_TAVAN = 25; // m: bırakınca en çok bu yüksekliğe fırlar (görünmez duvarlar 30 m'de biter)
export const sarkacTanimi = (o) => (o?.set?.E?.tur === 'sarkac' ? o.set.E : null);
export const gerginTanimi = (o) => (o?.set?.pasif?.tavan || o?.set?.pasif?.id === 'gerginIp' ? o.set.pasif : null);
export const sallaniyor = (o) => !!o?.hy?.ip?.a;
export const asili = (o) => !!o?.hy?.ip?.b;

// --- E: kordonun takılacağı yer. Nişangâhın değdiği yüzey; alçak kalıyorsa biraz yukarısı, boşluğa (çatının üstüne) bakıyorsa biraz aşağısı denenir. Zemine, bariyerin arkasına takılmaz.
const DENE = [0, 0.1, -0.1, 0.2, -0.2, 0.32, -0.32]; // rad
export function bagYeri(o, yaw, pitch, dunya, t = sarkacTanimi(o)) {
  const c = dunya.carp || dunya, d = o.h, G = [d.x, gozY(d), d.z];
  for (const ek of DENE) {
    const v = yon(yaw, Math.min(1.5, pitch + ek)), s = c.isin(...G, ...v, t.menzil); if (!s || s.ny > 0.6 || s.t < (o.set?.pasif?.tavan ? .8 : 2)) continue;
    const p = ileri(G, v, s.t); if (p[1] - G[1] < t.enAz || (c.ek || []).some((q) => q.engel && isinParca(q, ...G, ...v, s.t))) continue;
    return { p: [p[0] + s.nx * 0.06, p[1] + s.ny * 0.06, p[2] + s.nz * 0.06].map((q) => Math.round(q * 1000) / 1000), n: [s.nx, s.ny, s.nz], parca: s.parca };
  }
  return null;
}
// Kordonla ÇIKILACAK yer: nişangâhın değdiği duvarın / kutunun / balkonun kenarı ve üstündeki basılacak zemin. Aday bulununca çekiliş baştan sona denenir;
// işaret (onizleme.js), oyuncu ve bot aynı işlevi okuduğu için "çıkılır" görünen yere gerçekten çıkılır. Dönen: {on, son, ust, p: kordonun ucu} | null
const BAK = [[0, 0], [0, 0.04], [0, -0.04], [0, 0.09], [0, -0.09], [0.05, 0], [-0.05, 0], [0, 0.15], [0, -0.15], [0, 0.22], [0, -0.22]], GOV = HR.yaricap - 0.03; // [yaw, pitch] rad: kenara kabaca bakmak yeter
export function cikisYeri(o, yaw, pitch, dunya, t = sarkacTanimi(o)) {
  const c = dunya.carp || dunya, d = o.h, G = [d.x, gozY(d), d.z]; let dene = 5;
  for (const [ey, ep] of BAK) {
    const v = yon(yaw + ey, sinirla(pitch + ep, -1.5, 1.5)), s = c.isin(...G, ...v, t.menzil); if (!s || s.t < 1 || s.ny < -0.7) continue;
    if ((c.ek || []).some((q) => q.engel && isinParca(q, ...G, ...v, s.t))) continue;
    const y = kenarBul(c, d, ileri(G, v, s.t), s, v, t); if (!y) continue;
    y.e = s.parca.alan ? [s.parca.alan, s.parca.i] : null; if (dener(o, y, c, t)) return y; if (!--dene) return null;
  }
  return null;
}
function kenarBul(c, d, p, s, v, t) {
  const h = Math.hypot(v[0], v[2]) || 1, n = Math.hypot(s.nx, s.nz); let ic, adaylar; // ic: kenardan içeri yatay yön
  if (s.ny > 0.6) { // üstüne bakılıyor: oyuncuya doğru gelip kenarı bul
    ic = [v[0] / h, v[2] / h]; let u = 0; while (u < 4 && (c.zemin(p[0] - ic[0] * u, p[2] - ic[1] * u, 0.05, p[1] + 0.3)?.y ?? -99) > p[1] - 0.6) u += 0.1; if (u >= 4) return null;
    p = [p[0] - ic[0] * u, p[1], p[2] - ic[1] * u]; adaylar = [Math.max(0.45, u), 0.45];
  } else { if (n < 0.5) return null; ic = [-s.nx / n, -s.nz / n]; adaylar = [0.45, 0.8, 1.2, 1.7]; }
  for (const u of adaylar) {
    const x = p[0] + ic[0] * u, z = p[2] + ic[1] * u, l = [...new Set(c.yakin(x, z, GOV).filter((q) => q.oyuncu !== false && !q.engel).map((q) => c.ust(q, x, z, GOV)))].filter((y) => y >= p[1] - 1.2 && y <= p[1] + t.uzan).sort((a, b) => a - b);
    for (const y of l) {
      const on = [p[0] - ic[0] * 0.45, 0, p[2] - ic[1] * 0.45], dip = c.zemin(on[0], on[2], 0.2, y + 0.1)?.y ?? -99;
      if (dip > y - 0.9 || (y < d.y + 0.9 && (y < d.y - 1.5 || dip > d.y - 1.2)) || c.dolu(x, z, GOV, y + 0.12, y + HR.boy) || (c.yurunur && !c.yurunur(x, y, z))) continue; // ya yukarısı ya da boşluğun karşısı
      let ust = y; for (let k = -0.45; k <= u; k += 0.12) ust = Math.max(ust, c.zemin(p[0] + ic[0] * k, p[2] + ic[1] * k, GOV, y + 1.4)?.y ?? y); // korkuluğun üstünden aşar
      ust += 0.04; let acik = true; for (let k = -0.45; k <= u && acik; k += 0.15) acik = !c.dolu(p[0] + ic[0] * k, p[2] + ic[1] * k, GOV, ust + 0.02, ust + HR.boy); if (!acik) continue;
      const yaz = (q) => q.map((a) => Math.round(a * 1000) / 1000); return { on: yaz([on[0], ust, on[2]]), son: yaz([x, y, z]), ust, p: yaz([p[0], Math.max(p[1], y - 0.05), p[2]]) };
    }
  }
  return null;
}
const cikBasla = (y, d) => ({ on: y.on, son: y.son, ust: y.ust, e: 0, v: Math.max(6, Math.min(14, Math.hypot(d.vx, d.vz))), dur: 0 });
// Çekilişin tek adımı. Dönen: 0 sürüyor · 1 kenarın üstünde · -1 takıldı
function cikAdim(d, k, t, w) {
  k.v = Math.min(t.cekis, k.v + t.cekisIvme * ADIM); const hedef = k.e ? [k.son[0], k.on[1], k.son[2]] : k.on, f = [hedef[0] - d.x, hedef[1] - d.y, hedef[2] - d.z], u = Math.hypot(...f), hiz = k.e ? Math.min(k.v, t.asma) : k.v, yol = Math.min(u, hiz * ADIM);
  if (u > 1e-4) {
    const v = f.map((a) => a / u * yol / ADIM), x = d.x, y = d.y, z = d.z; d.yerde = false; tasi(d, ...v, ADIM, w);
    if (Math.hypot(d.x - x, d.y - y, d.z - z) < yol * 0.4) { // araya giren çıkıntı: önce yükselir, olmazsa yana açılır
      d.yerde = false; if (f[1] > 0.05) tasi(d, 0, Math.min(f[1] / ADIM, hiz), 0, ADIM, w); if (d.y - y < 0.01) { const h = Math.hypot(f[0], f[2]) || 1; tasi(d, f[0] / h * hiz * 0.7, 0, f[2] / h * hiz * 0.7, ADIM, w); }
      if (Math.hypot(d.x - x, d.y - y, d.z - z) < yol * 0.2 && ++k.dur > 8) return -1;
    }
    d.vx = v[0]; d.vy = v[1]; d.vz = v[2];
  }
  if (Math.hypot(hedef[0] - d.x, hedef[1] - d.y, hedef[2] - d.z) > 0.06) return 0; if (!k.e) { k.e = 1; return 0; } return 1;
}
function dener(o, y, c, t) { // çekilişi boş bir kopyada baştan sona yürütür
  const d = { ...o.h, comel: 0 }, k = cikBasla(y, d); for (let i = 0; i < 200; i++) { const s = cikAdim(d, k, t, c); if (s) return s > 0; } return false;
}
function kopar(o, k, olaylar, neden) { // hız olduğu gibi kalır
  const t = sarkacTanimi(o), d = o.h; Object.assign(k, { a: null, c: null, m: null, yol: [], g: 0, uc: 1, son: neden }); o.hy.kalkis ??= k.y0; d.tepeY = d.y; if (t) o.hy.silahT = Math.max(o.hy.silahT, t.silahAcma);
  d.vy = Math.min(d.vy, Math.sqrt(2 * cekimi(d) * Math.max(0, UCUS_TAVAN - d.y))); olaylar.push({ tip: 'ipKoptu', neden });
}
const engelli = (c, p, A) => { const f = [A[0] - p[0], A[1] - p[1], A[2] - p[2]], u = Math.hypot(...f); return u < 0.2 ? null : c.isin(...p, f[0] / u, f[1] / u, f[2] / u, u - 0.12); };
const yuzeyYok = (c, k) => k.e && !(c.ek || []).some((q) => q.alan === k.e[0] && q.i === k.e[1]);
function firlat(o, k, g, t, olaylar) { // Boşluk: kordonu bırakıp yukarı ve tuş yönüne fırlar
  const d = o.h, [x, z] = tusYonu(g.d, g.yaw), h = Math.hypot(d.vx, d.vz) + t.firlat[0], y = Math.max(0, d.vy) * 0.6 + t.firlat[1]; if (g.d & YON || h < 6) { const q = Math.min(t.azamiHiz, Math.max(h, 6)); d.vx = x * q; d.vz = z * q; } else { const u = Math.hypot(d.vx, d.vz) || 1, q = Math.min(t.azamiHiz, h) / u; d.vx *= q; d.vz *= q; }
  d.vy = Math.min(13, y); d.yerde = false; d.zipBasili = true; kopar(o, k, olaylar, 'firladi');
}
function cik(o, g, w, k, t, olaylar) {
  if (yuzeyYok(w.carp || w, k)) { kopar(o, k, olaylar, 'yuzey'); return false; } const d = o.h; dogrul(d, g, w); const s = cikAdim(d, k.c, t, w); d.tepeY = d.y; k.g = 1; if (!s) return true;
  if (s < 0) { d.vx *= 0.3; d.vz *= 0.3; d.vy = Math.max(0, Math.min(3, d.vy)); kopar(o, k, olaylar, 'takildi'); return true; }
  const [x, y, z] = k.c.son, f = Math.hypot(d.vx, d.vz) || 1, q = g.d & YON ? 5 : 1.5, y0 = k.y0; d.vx *= q / f; d.vz *= q / f; d.vy = 0; if (d.y - y < 0.12) { d.y = y; d.yerde = true; } // korkuluğu aşan, öbür yanına düşer
  kopar(o, k, olaylar, 'cikti'); k.uc = 0; o.hy.kalkis = d.yerde ? null : Math.min(y0, y); o.hy.silahT = t.cikisSilah; d.tepeY = d.y; return true;
}
function dogrul(d, g, w) { // hareketAdim çalışmadığı adımlarda: çömelme kalkar, göz oturur
  if (d.comel > 0) { const yeni = Math.max(0, d.comel - ADIM / HR.kalkmaSuresi); if (w.tavan(d.x, d.z, HR.yaricap - 0.02, d.y + boy(d)) >= d.y + HR.boy + (HR.boyComel - HR.boy) * yeni) d.comel = yeni; }
  d.gozSapma *= Math.exp(-ADIM * 16); d.zipBasili = !!(g.d & D.zipla); d.yavasT = Math.max(0, d.yavasT - ADIM); d.inisT = 0;
}

// Sarkaç hareketi: kordon gerginken yalnız teğet hız kalır (sürat korunur), yerçekimi onu hızlandırır; makara kordonu yere değmeyecek boya sarar.
function salin(o, g, w, k, t, olaylar) {
  const d = o.h, c = w.carp || w, dt = ADIM, A = k.yol.length ? k.yol[k.yol.length - 1] : k.a, p = [d.x, d.y + t.pay, d.z];
  if (yuzeyYok(c, k)) { kopar(o, k, olaylar, 'yuzey'); return false; } // tutunduğu kristal kırıldı
  dogrul(d, g, w); const r = [p[0] - A[0], p[1] - A[1], p[2] - A[2]], u = Math.hypot(...r) || 1e-6, n = r.map((q) => q / u); let v = [d.vx, d.vy, d.vz];
  if (k.g) { const q = nokta(v, n); v = v.map((a, i) => a - n[i] * q); } // makaranın çekme hızı salınıma karışmaz
  v[1] -= cekimi(d) * dt;
  if (g.d & YON) { // tuşlarla hafif salınım verme
    const y = tusYonu(g.d, g.yaw), f = [y[0], 0, y[1]], q = k.g ? nokta(f, n) : 0, e = f.map((a, i) => a - n[i] * q), s = t.ivme * (o.hizK || 1) * dt; if (nokta(v, f) < t.azamiHiz) v = v.map((a, i) => a + e[i] * s);
  }
  const hz = Math.hypot(...v); if (hz > t.azamiHiz) v = v.map((a) => a * t.azamiHiz / hz);
  let sar = 0; if (k.L > k.H) { sar = Math.min(t.sarma[1], t.sarma[0] + k.t * t.sarma[2]); const L = Math.max(k.H, k.L - sar * dt); sar = (k.L - L) / dt; k.L = L; }
  let q = p.map((a, i) => a + v[i] * dt); const r2 = q.map((a, i) => a - A[i]), u2 = Math.hypot(...r2) || 1e-6, gergin = u2 >= k.L - 1e-7, n2 = r2.map((a) => a / u2);
  if (gergin) {
    q = n2.map((a, i) => A[i] + a * k.L); const s0 = nokta(v, n), hiz = k.g ? Math.hypot(...v.map((a, i) => a - n[i] * s0)) : 0, m = nokta(v, n2), y = v.map((a, i) => a - n2[i] * m), yu = Math.hypot(...y);
    v = k.g && yu > 1e-6 ? y.map((a) => a * hiz / yu) : y; // gergin kordonda yön döner, sürat aynı kalır
  }
  d.yerde = false; const ist = q.map((a, i) => (a - p[i]) / dt), s = tasi(d, ...ist, dt, w), kay = [ist[0] - s.vx, ist[1] - s.vy, ist[2] - s.vz], ku = Math.hypot(...kay);
  if (ku > 1e-6) { const l = kay.map((a) => a / ku), m = nokta(v, l); if (m > 0) v = v.map((a, i) => a - l[i] * m); } // çarptığı yüzeye giden hız ölür, kalanı sürer
  if (gergin && sar) v = v.map((a, i) => a - n2[i] * sar);
  if (d.yerde && v[1] < 0) v[1] = 0; [d.vx, d.vy, d.vz] = v; d.tepeY = d.y; k.g = gergin ? 1 : 0;
  // köşeye dolanma / çözülme
  const p1 = [d.x, d.y + t.pay, d.z]; let kes = engelli(c, p1, A);
  if (kes) {
    let lo = p, hi = p1; if (!engelli(c, p, A)) for (let i = 0; i < 7; i++) { const m = lo.map((a, j) => (a + hi[j]) / 2), e = engelli(c, m, A); if (e) { hi = m; kes = e; } else lo = m; }
    const f = [A[0] - lo[0], A[1] - lo[1], A[2] - lo[2]], fu = Math.hypot(...f) || 1, kose = f.map((a, i) => Math.round((lo[i] + a / fu * Math.min(fu, kes.t)) * 1000) / 1000), par = uzaklik(kose, A);
    if (k.yol.length >= t.dolanma || k.L - par < 0.8) { kopar(o, k, olaylar, 'kose'); return true; }
    k.yol.push(kose); k.L -= par; k.H = Math.max(0.8, k.H - par);
  } else if (k.yol.length) { const once = k.yol.length > 1 ? k.yol[k.yol.length - 2] : k.a; if (!engelli(c, p1, once)) { const par = uzaklik(A, once); k.yol.pop(); k.L += par; k.H += par; } }
  const A2 = k.yol.length ? k.yol[k.yol.length - 1] : k.a; if (uzaklik(p1, A2) > k.L + 2.5) kopar(o, k, olaylar, 'gergin');
  return true;
}

// --- pasif: havada değilen duvar
function duvarBul(d, w) {
  const c = w.carp || w; let en = null;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, s = c.isin(d.x, d.y + 1, d.z, Math.cos(a), 0, Math.sin(a), HR.yaricap + 0.14); if (s && Math.abs(s.ny) < 0.3 && s.parca.oyuncu !== false && (!en || s.t < en.t)) en = s; }
  return en;
}

function salinBasla(o, y, w, k, t) {
  const d = o.h, c = w.carp || w, L = uzaklik(y.p, [d.x, d.y + t.pay, d.z]), alt = Math.max(c.zemin(d.x, d.z, 0.3, d.y + 0.3)?.y ?? -99, c.zemin(y.p[0] + y.n[0] * 0.6, y.p[2] + y.n[2] * 0.6, 0.2, y.p[1] - 0.5)?.y ?? -99, d.y - 6);
  Object.assign(k, { a: y.p, yol: [], t: 0, g: 0, L, H: o.set.pasif?.tavan && y.n[1]<-.8 ? .55 : sinirla(y.p[1] - alt - t.pay - t.acik, 1.2, L), e: y.parca.alan ? [y.parca.alan, y.parca.i] : null }); if (d.yerde) { d.yerde = false; d.vy = Math.max(d.vy, t.kalkis); }
}

// Her hareket adımının başında (hareketliAdim). serbest: kısıtlayan etki yok. true: hareketi bu adımda kordon yürüttü.
export function kordonAdim(o, g, w, serbest, olaylar, gizli = false) {
  const t = sarkacTanimi(o), tp = gerginTanimi(o); if (!t && !tp) return false;
  const d = o.h, E = YETENEK_DUGME.E, k = o.hy.ip ||= { hak: o.yuva?.E?.hak || 0, p: g.d, a: null, c: null, m: null, yol: [], b: null, kul: 0, uc: 0 }, yeni = g.d & ~k.p;
  k.p = g.d; if (o.yetSinirsiz && t) k.hak = t.hak; if (d.yerde && !k.a) k.kul = k.uc = 0;
  if (!serbest) { if (k.a) kopar(o, k, olaylar, 'etki'); k.b = null; return false; }
  if (tp?.tavan && !d.yerde && !k.kul && g.d & D.zipla && !d.comel) {
    const c = w.carp || w, hit = c.isin(d.x,d.y+1,d.z,0,1,0,boy(d)-1+.32);
    if (hit && hit.ny < -.8 && !hit.parca.kapi && !hit.parca.alan && !hit.parca.engel) {
      if (k.a) kopar(o,k,olaylar,'tavan');
      k.b = {nx:0,nz:0,t:tp.sure,tavan:true};
      k.kul=1; k.uc=0; o.hy.affi=0;
      olaylar.push({tip:'duvaraAsildi'});
    }
  }
  if (k.a) {
    k.t += ADIM; if (yeni & D.zipla) { firlat(o, k, g, t, olaylar); return false; }
    if (k.c) { // kısa basış: kenara çıkar · tuş 'tut'tan uzun basılı kalırsa ve yol hâlâ uzunsa aynı kordonla sallanır
      if (!(g.d & E)) k.m = null; else if (k.m && k.t > t.tut) { const q = k.m; k.m = null; if (!k.c.e && uzaklik(k.c.on, [d.x, d.y, d.z]) > t.donusUzak) { k.c = null; salinBasla(o, q, w, k, t); } }
    } else if (!(g.d & E)) { const kisa = k.t < t.vazgec; kopar(o, k, olaylar, 'birakti'); if (kisa) { k.hak++; o.hy.silahT = 0; olaylar.push({ tip: 'ipIade' }); } } // çıkılacak yer yokken kısa dokunuş hak yakmaz
    else if (k.t >= t.azami) kopar(o, k, olaylar, 'sure');
    if (!k.a) return false;
  } else if (t && yeni & E) {
    const ol = k.hak > 0 && !gizli /* görünmezken yetenek yok */, y = ol ? cikisYeri(o, g.yaw, g.pitch, w, t) : null, m = ol ? bagYeri(o, g.yaw, g.pitch, w, t) : null; if (!y && !m) olaylar.push({ tip: 'ipBos' });
    else {
      Object.assign(k, { c: null, m: null, yol: [], b: null, kul: 0, uc: 0, y0: d.y }); if (y) { Object.assign(k, { a: y.p, c: cikBasla(y, d), m: m && { p: m.p, n: m.n, parca: m.parca.alan ? { alan: m.parca.alan, i: m.parca.i } : {} }, t: 0, g: 1, e: y.e }); d.yerde = false; } else salinBasla(o, m, w, k, t);
      k.hak--; o.hy.affi = 0; olaylar.push({ tip: 'ipTakildi', x: k.a[0], y: k.a[1], z: k.a[2], cikis: !!y });
    }
  }
  if (k.c) return cik(o, g, w, k, t, olaylar);
  if (k.a) return salin(o, g, w, k, t, olaylar);
  if (!tp) return false;
  if (k.b) {
    k.b.t -= ADIM;
    if (k.b.tavan && (!(g.d & D.zipla) || yeni & E)) {
      k.b=null; d.vy=-1; d.zipBasili=false; return false;
    }
    if (!(g.d & D.zipla)) { // bırakınca duvardan sıçrar: bakışa, duvarın içine değil
      const [x, , z] = yon(g.yaw, 0), q = Math.min(0, x * k.b.nx + z * k.b.nz), y = [x - q * k.b.nx + k.b.nx * tp.duvarPay, z - q * k.b.nz + k.b.nz * tp.duvarPay], u = Math.hypot(...y) || 1, h = tp.sicrama[0] * (o.hizK || 1);
      d.vx = y[0] / u * h; d.vz = y[1] / u * h; d.vy = tp.sicrama[1]; d.tepeY = d.y; d.zipBasili = false; k.b = null; olaylar.push({ tip: 'duvardanSicradi' }); return false;
    }
    if (k.b.t <= 1e-9) { k.b = null; return false; }
    dogrul(d, g, w); d.vx = d.vy = d.vz = 0; d.tepeY = d.y; return true;
  }
  if (!d.yerde && !k.kul && g.d & D.zipla && d.vy <= tp.enCokVy) {
    const s = duvarBul(d, w); if (!s) return false; const u = Math.hypot(s.nx, s.nz) || 1;
    k.b = { nx: s.nx / u, nz: s.nz / u, t: tp.sure }; k.kul = 1; k.uc = 0; d.vx = d.vy = d.vz = 0; d.tepeY = d.y; o.hy.affi = 0; olaylar.push({ tip: 'duvaraAsildi' }); return true;
  }
  return false;
}

// --- host: hak yuvada durur, tahmin için hy'ye yansır; takılma ve kopma etkiden herkese görünür
export function kordonHak(o) { if (o.hy.ip && sarkacTanimi(o)) o.hy.ip.hak = o.yuva.E?.hak || 0; }
export function kordonTakildi(o) { harca(o.yuva.E, o.set.E); }
export function kordonEsle(w) { // her adım sonunda: ölüm, ışınlanma, sersemleme, raunt sonu, hepsi buradan geçer
  for (const o of w.oyuncular.values()) {
    const k = o.hy.ip; if (!k && !o.ipVar && !o.asiliVar) continue; const { x, y, z } = o.h;
    if (k?.a) {
      const e = etkiBul(o, 'sarkacta') || w.etkiVer(o, 'sarkacta', sarkacTanimi(o).azami + 0.5, { x: k.a[0], y: k.a[1], z: k.a[2], yol: [] }, { sahip: o.no });
      if (e && (e.x !== k.a[0] || e.y !== k.a[1] || e.z !== k.a[2])) Object.assign(e, { x: k.a[0], y: k.a[1], z: k.a[2] }); // tırmanıştan sallanmaya döndü
      if (e && (e.yol.length !== k.yol.length || e.yol.some((q, i) => q !== k.yol[i]))) e.yol = [...k.yol];
      if (!o.ipVar) { o.ipVar = true; w.olay('sarkacTakildi', { oyuncu: o.no, x: k.a[0], y: k.a[1], z: k.a[2] }); }
    } else if (o.ipVar) { o.ipVar = false; if (etkiBul(o, 'sarkacta')) w.etkiKaldir(o, 'sarkacta'); w.olay('sarkacKoptu', { oyuncu: o.no, neden: k?.son || 'etki', x, y, z }); }
    if (k?.b) { if (!o.asiliVar) { o.asiliVar = true; w.etkiVer(o, 'asili', k.b.t + 0.1, { nx: k.b.nx, nz: k.b.nz }, { sahip: o.no }); w.olay('duvaraAsildi', { oyuncu: o.no, x, y, z, nx: k.b.nx, nz: k.b.nz }); } }
    else if (o.asiliVar) { o.asiliVar = false; if (etkiBul(o, 'asili')) w.etkiKaldir(o, 'asili'); w.olay('duvardanAyrildi', { oyuncu: o.no, sicradi: o.h.vy > 2, x, y, z }); }
  }
}
export function kordonRauntSonu(w) { for (const o of w.oyuncular.values()) { const k = o.hy.ip; if (k?.a) kopar(o, k, [], 'raunt'); if (k) k.b = null; } }
export function kordonRauntBasi(o) { o.ipVar = o.asiliVar = false; }

// --- C: Düğüm. Makaranın düştüğü yerde (düşmana değdiyse ayağının dibinde) halka açılır; gecikme bitince içinde GÖRÜLEN herkes ortaya çekilir, sonra ayağı bağlanır
const dusmanlar = (w, takim) => [...w.oyuncular.values()].filter((h) => h.canli && !h.tepe && h.takim !== takim);
export function dugumle(w, m, [x, y, z], t, b) {
  const h = m.hedef ? w.oyuncu(m.hedef) : null, o = w.oyuncu(m.sahip), yy = h ? h.h.y + 0.1 : y + 0.1, q = h ? [h.h.x, h.h.z] : [x, z]; if (!o) return;
  const a = alanKur(w, o, { ornek: b.ornek }, 'dugumAg', { x: q[0], y: w.carp.zemin(q[0], q[1], 0.1, yy)?.y ?? y, z: q[1], ...t.alan, sure: t.alan.r / t.alan.cek + 0.5, tut: t.alan.tut, gecikmeli: true }); a.tutulan = new Map();
}
export function dugumAgAdim(w, a) {
  if (w.kilitli) return; const m = [a.x, a.y + 0.7, a.z];
  if (!a.vurdu) {
    a.vurdu = true;
    for (const h of dusmanlar(w, a.takim)) {
      const dx = h.h.x - a.x, dz = h.h.z - a.z, u = Math.hypot(dx, dz); if (u > a.r + HR.yaricap || Math.abs(h.h.y - a.y) > a.yuk || sabitMi(h) || ![[h.h.x, h.h.y + 0.5, h.h.z], govde(h.h), [h.h.x, h.h.y + boy(h.h) - 0.15, h.h.z]].some((p) => w.carp.goruyor(m, p))) continue;
      const f = u > a.ara ? a.ara / u : 1, yol = u - a.ara; a.tutulan.set(h.no, 0);
      if (yol > 0.15) { h.hy.cekim = { x: a.x + dx * f, y: govde(h.h)[1], z: a.z + dz * f, hiz: a.cek, kalan: yol / a.cek + ADIM, carpmaHiz: 1e6, yumusak: 1, sahip: a.sahip, ornek: a.kok }; w.olay('hareketBasladi', { oyuncu: h.no, tur: 'cekim', x: a.x, y: a.y, z: a.z }); }
      w.olay('dugumTuttu', { oyuncu: a.sahip, hedefKisi: h.no, x: h.h.x, y: h.h.y, z: h.h.z, sure: a.tut });
    }
    return;
  }
  for (const [no, d] of a.tutulan) { const h = w.oyuncu(no); if (d || !h?.canli) { a.tutulan.delete(no); continue; } if (!h.hy.cekim) { a.tutulan.set(no, 1); w.etkiVer(h, 'dugumlu', a.tut, {}, a); } } // çekilme bitti: bağlanır
}

// --- Q: Gergi. Duvara bakılıyorsa o duvardan karşısına, yere bakılıyorsa iki yandaki duvara gerilir. {a, b} | {neden}
export function gergiYeri(w, o, t) {
  const g = goz(o), v = bakis(o), c = w.carp, s = c.isin(...g, ...v, t.menzil); if (!s) return { neden: RET.uzak };
  const p = ileri(g, v, s.t), engel = (a, b) => { const f = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], u = Math.hypot(...f); return u > 1e-6 && (c.ek || []).some((q) => q.engel && isinParca(q, ...a, f[0] / u, f[1] / u, f[2] / u, u)); }; if (engel(g, p)) return { neden: RET.konum };
  let yonler, x, z, y; const h = Math.hypot(s.nx, s.nz);
  if (s.ny < 0.6 && h > 0.5) { x = p[0] + s.nx / h * 0.05; z = p[2] + s.nz / h * 0.05; y = c.zemin(x + s.nx / h * 0.3, z + s.nz / h * 0.3, 0.1, p[1] + 0.1)?.y; yonler = [[s.nx / h, s.nz / h]]; }
  else if (s.ny >= 0.6) { [x, y, z] = p; yonler = [[Math.cos(o.yaw), -Math.sin(o.yaw)], [-Math.cos(o.yaw), Math.sin(o.yaw)]]; }
  if (y === undefined || p[1] - y > 5) return { neden: RET.konum };
  const uc = yonler.map(([ex, ez]) => { const q = c.isin(x, y + t.tutma, z, ex, 0, ez, t.uzun[1]); return q && Math.abs(q.ny) < 0.6 ? { x: x + ex * q.t, z: z + ez * q.t, ex, ez } : null; }); if (uc.some((q) => !q)) return { neden: RET.hedef };
  const taban = (q) => c.zemin(q.x - q.ex * 0.35, q.z - q.ez * 0.35, 0.1, y + 1.2)?.y, a = yonler.length > 1 ? uc[1] : { x: x - s.nx / h * 0.05, z: z - s.nz / h * 0.05 }, b = uc[0], ay = yonler.length > 1 ? taban(a) : y, by = taban(b), u = Math.hypot(b.x - a.x, b.z - a.z);
  if (ay === undefined || by === undefined || Math.abs(ay - by) > 1.6 || u < t.uzun[0] || u > t.uzun[1] || engel([a.x, ay + 0.9, a.z], [b.x, by + 0.9, b.z])) return { neden: RET.konum };
  return { a: [a.x, ay, a.z], b: [b.x, by, b.z] };
}
export function gergiKur(w, o, s, t, { a, b }) {
  return alanKur(w, o, s, 'gergi', { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: Math.hypot(b[0] - a[0], b[2] - a[2]) / 2, a, b, degen: [], ...t.alan });
}
const perdeYakin = (al, x, z) => { const dx = al.b[0] - al.a[0], dz = al.b[2] - al.a[2], f = sinirla(((x - al.a[0]) * dx + (z - al.a[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return { u: Math.hypot(x - al.a[0] - dx * f, z - al.a[2] - dz * f), y: al.a[1] + (al.b[1] - al.a[1]) * f, f }; };
export function gergiAdim(w, al) {
  for (const h of dusmanlar(w, al.takim)) {
    const q = perdeYakin(al, h.h.x, h.h.z), deger = q.u < HR.yaricap + 0.12 && h.h.y < q.y + al.yukseklik && h.h.y + boy(h.h) > q.y + 0.1, i = al.degen.indexOf(h.no);
    if (!deger) { if (i >= 0) al.degen.splice(i, 1); continue; }
    if (!w.etkiVer(h, 'yavas', al.yavasSure, { anahtar: 'gergi', carpan: al.carpan }, al)) continue; w.etkiVer(h, 'isaretli', al.isaretSure, { anahtar: al.takim }, al);
    if (i < 0) { al.degen.push(h.no); const son = al.tuttu?.[h.no] ?? -99; if (al.yas - son >= al.tutAra) { (al.tuttu ||= {})[h.no] = al.yas; w.etkiVer(h, 'dugumlu', al.tut, {}, al); } w.olay('gergiGecti', { alan: al.no, sahip: al.sahip, takim: al.takim, hedefKisi: h.no, x: h.h.x, y: h.h.y + 0.9, z: h.h.z }); }
  }
}

// --- X: Dolama. Makara yere saplanır, kordonlar halka gibi yayılır; görülen düşman makaraya bağlanır
export function dolamaKur(w, o, s, t) {
  const h = o.h, y = w.carp.zemin(h.x, h.z, 0.3, h.y + 0.1)?.y ?? h.y;
  alanKur(w, o, s, 'dolama', { x: h.x, y, z: h.z, ...t.alan, sure: t.alan.r / t.alan.hiz + t.alan.tut + 0.1, gecikmeli: true, yol: 0, baglar: [], degen: [] });
}
export const bagUclari = (al, h) => [[al.x, al.y + 0.75, al.z], [h.x, h.y + 0.55, h.z]];
const bagEtkisi = (o, al) => o?.canli && o.etkiler.find((e) => e.tur === 'dolandi' && e.no === al.no);
function kozaAdim(w,al) {
  if (!al.secildi) {
    al.secildi=true;
    const mesafe=h=>Math.hypot(h.h.x-al.x,h.h.z-al.z);
    const h=dusmanlar(w,al.takim).filter(o=>mesafe(o)<=al.r && !o.etkiler.some(e=>e.tur==='dolandi'))
      .sort((a,b)=>mesafe(a)-mesafe(b)||a.no-b.no)[0];
    if (!h || !w.etkiVer(h,'dolandi',al.tut,{x:h.h.x,y:h.h.y+1.6,z:h.h.z,no:al.no,koza:true},al)) {
      al.sure=0; return;
    }
    al.baglar.push(h.no); al.sonTik=0; al.kalan=2;
    w.olay('dolamaTuttu',{alan:al.no,sahip:al.sahip,hedefKisi:h.no,x:h.h.x,y:h.h.y,z:h.h.z,sure:al.tut});
  }
  const no=al.baglar[0];
  if (!no || !bagEtkisi(w.oyuncu(no),al)) { al.sure=0; return; }
  if (al.yas-al.sonTik>=.5-1e-6) {
    al.sonTik+=.5;
    w.hasarUygula(no,al.tikHasar,{kaynak:al.sahip,ornek:al.kok,tur:'koza'});
  }
}
export function dolamaAdim(w, al) {
  if (al.koza) return kozaAdim(w,al);
  al.yol = Math.min(al.r, al.yol + al.hiz * ADIM);
  if (al.yas <= al.r / al.hiz + 0.05) for (const h of dusmanlar(w, al.takim)) {
    if (al.degen.includes(h.no)) continue; const u = Math.hypot(h.h.x - al.x, h.h.z - al.z); if (u > al.yol + HR.yaricap || Math.abs(h.h.y - al.y) > al.yuk || ![0.55, boy(h.h) - 0.2].some((q) => w.carp.goruyor([al.x, al.y + 0.75, al.z], [h.h.x, h.h.y + q, h.h.z]))) continue;
    al.degen.push(h.no); if (!w.etkiVer(h, 'dolandi', al.tut, { x: al.x, y: al.y + 0.75, z: al.z, no: al.no }, { sahip: al.sahip, ornek: al.no })) continue; // korumalı ya da havadaki hedef tutulmaz
    al.baglar.push(h.no); w.olay('dolamaTuttu', { alan: al.no, sahip: al.sahip, hedefKisi: h.no, x: h.h.x, y: h.h.y, z: h.h.z, sure: al.tut });
  }
  for (const no of [...al.baglar]) if (!bagEtkisi(w.oyuncu(no), al)) bagBitir(w, al, no, 'sure');
}
function bagBitir(w, al, no, neden) { const i = al.baglar.indexOf(no), o = w.oyuncu(no); if (i < 0) return; al.baglar.splice(i, 1); w.olay('dolamaKoptu', { alan: al.no, hedefKisi: no, neden, x: o?.h.x ?? al.x, y: o?.h.y ?? al.y, z: o?.h.z ?? al.z }); }
// saglam: her mermi bir büküm açar; sonuncusu koparır
function bagVur(w, al, no, hemen) {
  const c = al.bukum ||= {}; c[no] = (c[no] ?? al.saglam) - 1; if (hemen || c[no] <= 0) return bagKes(w, al, no);
  const h = w.oyuncu(no).h; w.olay('dolamaYiprandi', { alan: al.no, hedefKisi: no, kalan: c[no], x: h.x, y: h.y + 0.6, z: h.z });
}
function bagKes(w, al, no) { w.etkiKaldir(w.oyuncu(no), 'dolandi'); bagBitir(w, al, no, 'kesildi'); }

// Mermi / bıçak kordona değdi mi. Kordon mermiyi durdurmaz: yolundaki hepsi kesilir. a: başlangıç, v: yön, u: yol, pay: bıçak için kalınlık payı. Dönen: kesilen yerler
export function kordonKes(w, a, v, u, takim, pay = 0, atis) {
  const l = []; if (w.kilitli) return l;
  for (const al of [...w.alanlar]) {
    if (al.bitti || al.takim === takim) continue;
    if (al.tur === 'gergi' && al.etkin !== false) {
      const ex = al.b[0] - al.a[0], ez = al.b[2] - al.a[2], dx = v[0] * (u + pay), dz = v[2] * (u + pay), det = dx * ez - dz * ex; if (Math.abs(det) < 1e-9) continue;
      const t = ((al.a[0] - a[0]) * ez - (al.a[2] - a[2]) * ex) / det, e = ((al.a[0] - a[0]) * dz - (al.a[2] - a[2]) * dx) / det; if (t < 0 || t > 1 || e < 0 || e > 1) continue;
      const y = a[1] + v[1] * (u + pay) * t, taban = al.a[1] + (al.b[1] - al.a[1]) * e; if (y < taban - pay || y > taban + al.yukseklik + 0.06 + pay) continue;
      l.push([a[0] + dx * t, y, a[2] + dz * t]); alanBitir(w, al, 'kesildi');
    } else if (al.tur === 'dolama') for (const no of [...al.baglar]) {
      const h = w.oyuncu(no); if (!h) continue; if (al.koza) {
        if (!atis?.sarjor || pay || atis.vurulan.has(al.no) || h.takim!==takim) continue;
        const p=h.h, t=isinKapsul(a,v,[p.x,p.y+.35,p.z],[p.x,p.y+1.45,p.z],al.kalin);
        if (t===null || t>u) continue;
        atis.vurulan.add(al.no); al.kalan-=1/atis.sarjor;
        if (al.kalan<=1e-8) bagKes(w,al,no);
        continue;
      }
      const t = isinKapsul(a, v, ...bagUclari(al, h.h), al.kalin + pay); if (t === null || t > u + pay) continue; l.push(ileri(a, v, t)); bagVur(w, al, no, pay > 0);
    }
  }
  return l;
}
export function kordonPatlama(w, p, r, takim) { // patlama yakınındaki kordonları koparır
  for (const al of [...w.alanlar]) {
    if (al.bitti || al.takim === takim || w.kilitli) continue;
    if (al.tur === 'gergi') { const q = perdeYakin(al, p[0], p[2]), m = [al.a[0] + (al.b[0] - al.a[0]) * sinirla(q.f, 0.03, 0.97), sinirla(p[1], q.y + 0.1, q.y + al.yukseklik), al.a[2] + (al.b[2] - al.a[2]) * sinirla(q.f, 0.03, 0.97)]; if (uzaklik(p, m) < r && w.carp.goruyor(p, m)) alanBitir(w, al, 'kesildi'); }
    else if (al.tur === 'dolama' && !al.koza) for (const no of [...al.baglar]) { const h = w.oyuncu(no).h; const [a, b] = bagUclari(al, h), f = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = sinirla(nokta([p[0] - a[0], p[1] - a[1], p[2] - a[2]], f) / (nokta(f, f) || 1), 0, 1), m = a.map((q, i) => q + f[i] * t); if (uzaklik(p, m) < r && w.carp.goruyor(p, m)) bagKes(w, al, no); }
  }
}
