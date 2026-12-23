// İSABET ÖZ SINAMASI: gerçek model kutuları + gerçek mermi ışını. Konsolda: await __rasat.isabetSina()  (antrenmanda, ?oyna=1)
// Ölçer: (1) duran / çömelen / koşan hedefe tek atış, (2) ilk merminin nişangâh ortasından sapması, (3) seri sapması, (4) bütün karakterlerde
// beden ile kutunun örtüşmesi, (5) ekranda GÖRÜNMEYEN modelin kutularının görünenle aynı olması (host görmediği hedefte misafirin mermisini böyle sayar).
import { DUGME as D } from './sim/girdi.js';
import { isinKapsul } from './sim/silah.js';
import { OyuncuGorseli } from './cizim/oyuncu-gorsel.js';

const kare = (n = 1) => new Promise((f) => { const g = () => (n-- > 0 ? requestAnimationFrame(g) : f()); g(); }), dizi = (v) => (v.toArray ? v.toArray() : v), orta = (q) => [0, 1, 2].map((i) => (dizi(q.a)[i] + dizi(q.b)[i]) / 2), DER = 180 / Math.PI;
const bul = (l, b) => { const q = l.filter((x) => x.bolge === b); return orta(b === 'govde' ? q.find((x) => x.ad === 'gogus') || q[0] : q[0]); };
export function acikYol(dunya, boy = 32) { // boy metre düz, engelsiz şerit; bulunamazsa daha kısası
  for (; boy >= 14; boy -= 3) for (let x = -40; x <= 40; x += 1) for (let z = -40; z <= 40; z += 1) for (const [ux, uz] of [[1, 0], [0, 1]]) {
    const ys = []; for (let s = 0; s <= boy; s++) { const q = dunya.zemin(x + ux * s, z + uz * s, 0.3, 9); if (!q) break; ys.push(q.y); } if (ys.length <= boy || Math.max(...ys) - Math.min(...ys) > 0.02) continue; const y = ys[0];
    if ([0.3, 1, 1.7].every((h) => [-0.5, 0, 0.5].every((k) => dunya.goruyor([x + uz * k, y + h, z + ux * k], [x + ux * boy + uz * k, y + h, z + uz * boy + ux * k])))) return { x, y, z, ux, uz, boy };
  }
  return null;
}
const nisanla = (R, p) => { const d = R.d, dx = p[0] - d.x, dy = p[1] - R.sahne.kam.position.y, dz = p[2] - d.z; R.g.yaw = Math.atan2(-dx, -dz); R.g.pitch = Math.atan2(dy, Math.hypot(dx, dz)); };
// Tek atış: {bolge | null, sapma: derece ve piksel (çizilen kameranın ortasına göre)}
async function atis(R) {
  let bolge = null, son = null; const e = R.efekt, h0 = e.hedefIsabet, m0 = e.mermiIzi; e.hedefIsabet = function (p, v, b, ...z) { bolge = b; return h0.call(this, p, v, b, ...z); }; e.mermiIzi = function (a, b, ...z) { son ||= b; return m0.call(this, a, b, ...z); };
  const n0 = R.w.atisNo, T = R.THREE, kam = R.sahne.kam; let n = 0, on = null; while (R.w.atisNo === n0 && n++ < 40) { on = kam.clone(); R.bas(D.ates); await kare(); } delete e.hedefIsabet; delete e.mermiIzi; if (!son) return { bolge, sapma: null };
  const v = new T.Vector3(...son).project(on), bak = new T.Vector3(); on.getWorldDirection(bak); const y = new T.Vector3(...son).sub(on.position).normalize(); return { bolge, sapma: bak.angleTo(y) * DER, px: Math.hypot(v.x * innerWidth / 2, v.y * innerHeight / 2) };
}
const sonuc = (n, l, b) => ({ isabet: l.filter((q) => q.bolge).length + '/' + n, bolge: l.filter((q) => q.bolge === b).length + '/' + n });
export async function atisSinavi(R, n = 20) {
  const en = acikYol(R.dunya); if (!en) return { hata: 'açık yol yok' }; const c = {}, k = R.kuklalar[0]; R.ayar.kuklaAtes = false; const doldur = () => { const m = R.w.mermi[R.w.elde]; m.sarjor = 25; for (let i = 0; i < 45; i++) R.adim(); };
  R.kuklalar.forEach((q, i) => { if (q !== k) { q.t = { x: -36, z: 1 }; Object.assign(q, { x: -36, z: 1 }); Object.assign(q.o.h, { x: -36 + i * 0.01, z: 1 }); } });
  const koy = async (m, comel = false, yol = null) => { const x = en.x + en.ux * (1 + m), z = en.z + en.uz * (1 + m); k.t = yol ? { yol, hiz: 5.4 } : { x, z, comel }; Object.assign(k, { x, z, y: en.y, can: 100, comel: +comel, hedefN: 1, dur: 0 }); Object.assign(k.o.h, { x, y: en.y, z, vx: 0, vz: 0, comel: +comel }); Object.assign(R.d, { x: en.x + en.ux, y: en.y, z: en.z + en.uz, vx: 0, vz: 0, vy: 0, comel: 0 }); nisanla(R, [x, en.y + 1.3, z]); await kare(40); };
  const dizi20 = async (b, yol) => { const l = []; for (let i = 0; i < n; i++) { k.can = 1e5; k.kalkan = 0; if (k.g.olu) k.g.dirilt(); /* ölürse model yatar, sonraki atışlar yatan kutulara gider */ doldur(); if (yol) await kare(12); else await kare(2); const p = bul(k.g.kutular(k), b); nisanla(R, p); l.push(await atis(R)); } k.can = 100; return sonuc(n, l, b); };
  R.sec('tufek'); await kare(60); for (const m of [10, Math.min(30, en.boy - 2)]) { await koy(m); for (const b of ['govde', 'kafa']) c['duran ' + b + ' ' + m + ' m'] = await dizi20(b); }
  await koy(10, true); for (const b of ['govde', 'kafa']) c['çömelen ' + b + ' 10 m'] = await dizi20(b); { const m = 12, s = [-3, 3].map((q) => [en.x + en.ux * (1 + m) + en.uz * q, en.z + en.uz * (1 + m) + en.ux * q]); await koy(m, false, s); c['koşan govde 12 m'] = await dizi20('govde', true); }
  return c;
}
// Duvara: 10 tek ilk mermi ve şarjör boyu seri. Sapma, atış anında ÇİZİLEN kameranın ortasına göredir.
export async function duvarSinavi(R, { yer = null, silah = 'tufek', seri = 25, ilk = 10 } = {}) {
  R.sec(silah); if (yer) { Object.assign(R.d, { x: yer[0], y: yer[1], z: yer[2], vx: 0, vz: 0, vy: 0, comel: 0 }); R.g.yaw = yer[3]; R.g.pitch = yer[4] || 0; } await kare(70); const m = R.w.mermi[R.w.elde], tek = [], ser = [];
  for (let i = 0; i < ilk; i++) { m.sarjor = 25; for (let j = 0; j < 60; j++) R.adim(); await kare(25); tek.push(await atis(R)); }
  for (let j = 0; j < 90; j++) R.adim(); await kare(25); m.sarjor = seri; const say0 = { ...R.efekt.sayac }, T = R.THREE, m0 = R.efekt.mermiIzi, kam = R.sahne.kam, a0 = R.ses.atis; let ses = 0, n = 0; R.ses.atis = function (...z) { ses++; return a0.apply(this, z); };
  let on = kam.clone(); R.efekt.mermiIzi = function (a, b, ...z) { const v = new T.Vector3(...b).project(on), d = new T.Vector3(); on.getWorldDirection(d); ser.push({ aci: +(d.angleTo(new T.Vector3(...b).sub(on.position).normalize()) * DER).toFixed(2), px: +Math.hypot(v.x * innerWidth / 2, v.y * innerHeight / 2).toFixed(1), tirman: +((kam.rotation.x - R.g.pitch) * DER).toFixed(2) }); return m0.call(this, a, b, ...z); };
  const n0 = R.w.atisNo; while (m.sarjor > 0 && n++ < 900) { on = kam.clone(); R.bas(D.ates); await kare(); } delete R.efekt.mermiIzi; delete R.ses.atis; const f = (l, a) => l.map((q) => q[a]).filter((q) => q !== null && q !== undefined), ort = (l) => +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(3);
  return { ilk: ilk && { n: tek.length, ortDerece: ort(f(tek, 'sapma')), enDerece: +Math.max(...f(tek, 'sapma')).toFixed(3), ortPx: ort(f(tek, 'px')), enPx: +Math.max(...f(tek, 'px')).toFixed(1) }, seri: { mermi: R.w.atisNo - n0, iz: R.efekt.sayac.iz - say0.iz, delik: R.efekt.sayac.delik - say0.delik, ses, besinci: ser[4], onuncu: ser[9], sonuncu: ser.at(-1) } };
}
// Görünen ve görünmeyen aynı kişi: çömel-kalk ve öl-diril sonrası kutu farkı (m)
export async function gizliSinavi(R) {
  const c = {}; for (const kim of R.KARAKTERLER) { const [a, b] = [0, 1].map(() => { const g = new OyuncuGorseli(kim, 'dusman', { silah: 'tufek' }); R.sahne.dunya.add(g.kok); return g; }); b.hep = true; b.gorunur = false; const k = { x: 0, y: 60, z: 0, yaw: 0, comel: 1, can: 100 }, don = (n) => { for (let i = 0; i < n; i++) { a.guncelle(1 / 60, k, null, 5); b.guncelle(1 / 60, k, null, 5); } };
    don(50); a.ol(k, [0, 0, 1], true); b.ol(k, [0, 0, 1], true); don(90); a.dirilt(); b.dirilt(); k.comel = 0; don(50); const p = a.kutular(k), q = b.canliKutular(k); c[kim] = q ? +Math.max(...p.map((x, i) => Math.hypot(...orta(x).map((v, j) => v - orta(q[i])[j])))).toFixed(3) : 'kutu yok'; a.yokEt(); b.yokEt(); await kare(); }
  return c;
}
// Bedene değen ışınların kaçı kutuya da değiyor (%) — bütün karakterler, duran / koşan / çömelen
export async function modelSinavi(R) {
  const T = R.THREE, c = {}; for (const kim of R.KARAKTERLER) for (const [du, vz, co] of [['duran', 0, 0], ['koşan', -5.4, 0], ['çömelen', 0, 1]]) {
    const g = new OyuncuGorseli(kim, 'dusman', { silah: 'tufek' }); R.sahne.dunya.add(g.kok); const k = { x: 0, y: 60, z: 0, yaw: 0, comel: co, can: 100 }; for (let i = 0; i < 50; i++) { k.z += vz / 60; k.vz = vz; g.guncelle(1 / 60, k, null, 5); } g.kok.updateMatrixWorld(true);
    const bx = g.kutular(k).map((q) => ({ ...q, a: dizi(q.a), b: dizi(q.b) })), m = g.a.aglar.find((q) => q?.visible), rc = new T.Raycaster(); m.boundingBox = null; m.computeBoundingSphere(); m.boundingSphere.radius += 1.5; let beden = 0, iki = 0; for (let y = 0.05; y < 1.95; y += 0.09) for (let x = -0.45; x <= 0.45; x += 0.075) { rc.set(new T.Vector3(x, 60 + y, k.z - 8), new T.Vector3(0, 0, 1)); if (!rc.intersectObject(m, false).length) continue; beden++; if (bx.some((q) => isinKapsul([x, 60 + y, k.z - 8], [0, 0, 1], q.a, q.b, q.r) !== null)) iki++; }
    c[kim + ' ' + du] = beden ? Math.round(100 * iki / beden) : null; g.yokEt(); await kare(); }
  return c;
}
// Gözle denetim: # ikisi, o yalnız beden (mermi geçer), + yalnız kutu, H kafa kutusu + beden
export function siluet(R, kim, { comel = 0, vz = 0, d = 0.05, silah = 'tufek' } = {}) {
  const T = R.THREE, g = new OyuncuGorseli(kim, 'dusman', { silah }); R.sahne.dunya.add(g.kok); const k = { x: 0, y: 60, z: 0, yaw: 0, comel, can: 100 }; for (let i = 0; i < 50; i++) { k.z += vz / 60; g.guncelle(1 / 60, k, null, 5); } g.kok.updateMatrixWorld(true);
  const bx = g.kutular(k).map((q) => ({ ...q, a: dizi(q.a), b: dizi(q.b) })), m = g.a.aglar.find((q) => q?.visible), rc = new T.Raycaster(); m.boundingSphere.radius += 1.5; const l = []; for (let y = 2; y > 0; y -= d) { let s = ''; for (let x = -0.55; x <= 0.55; x += d) { const o = [x, 60 + y, k.z - 8]; rc.set(new T.Vector3(...o), new T.Vector3(0, 0, 1)); const b = rc.intersectObject(m, false).length > 0; let en = null; for (const q of bx) { const t = isinKapsul(o, [0, 0, 1], q.a, q.b, q.r); if (t !== null && (!en || t < en.t)) en = { t, b: q.bolge }; } s += b ? (en ? { kafa: 'H', govde: '#', bacak: '|' }[en.b] : 'o') : en ? '+' : '.'; } l.push(s); } const kb = bx.map((q) => q.bolge[0] + (q.ad || '') + ' ' + q.a.map((v, i) => (v - [0, 60, k.z][i]).toFixed(2)).join() + ' ' + q.b.map((v, i) => (v - [0, 60, k.z][i]).toFixed(2)).join() + ' r' + q.r); g.yokEt(); return { l, kb };
}
export async function isabetSina(R, { n = 20 } = {}) {
  const c = { gizli: await gizliSinavi(R), model: await modelSinavi(R), atis: await atisSinavi(R, n), duvar: await duvarSinavi(R) }; const kotu = [];
  for (const [k, v] of Object.entries(c.gizli)) if (!(v <= 0.05)) kotu.push('görünmeyen model ' + k + ': ' + v); for (const [k, v] of Object.entries(c.atis)) if (v.isabet && !k.startsWith('koşan') && v.isabet !== n + '/' + n) kotu.push(k + ': ' + v.isabet); if (c.duvar.ilk.enDerece > 0.6) kotu.push('ilk mermi sapması ' + c.duvar.ilk.enDerece + '°');
  c.tamam = !kotu.length; c.kotu = kotu; console[kotu.length ? 'error' : 'log']('[isabet sınaması] ' + (kotu.length ? 'SORUN: ' + kotu.join(' · ') : 'tamam')); console.table?.(c.atis); return c;
}
