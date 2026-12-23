// Nişangâh: ayar alanları, hazır şablonlar, kod olarak dışa/içe aktarma, çizim. DOM dışında bağımlılığı yok (Node'da test edilir).
export const TURLER = { arti: 'Artı', nokta: 'Yalnız nokta', artinokta: 'Artı + nokta', daire: 'Daire' };
// alan: [koddaki kısaltma, tip ya da [en az, en çok, adım], varsayılan]
export const ALAN = {
  tur: ['t', 'tur', 'arti'], renk: ['r', 'renk', '#7dffb2'],
  cerceve: ['k', 'ac', true], cerceveKalin: ['kk', [1, 4, 1], 1], cerceveOpak: ['ko', [0, 1, 0.05], 0.6],
  noktaKalin: ['n', [1, 14, 1], 3], noktaOpak: ['no', [0, 1, 0.05], 1],
  ic: ['i', 'ac', true], boy: ['ib', [0, 30, 1], 6], kalin: ['ik', [1, 10, 1], 2], bosluk: ['ig', [0, 25, 1], 3], icOpak: ['io', [0, 1, 0.05], 1], icHareket: ['ih', 'ac', true], icAtes: ['ia', 'ac', true],
  dis: ['d', 'ac', false], disBoy: ['db', [0, 30, 1], 2], disKalin: ['dk', [1, 10, 1], 2], disBosluk: ['dg', [0, 45, 1], 10], disOpak: ['do', [0, 1, 0.05], 0.4], disHareket: ['dh', 'ac', true], disAtes: ['da', 'ac', true],
  daireR: ['c', [2, 40, 1], 9], daireKalin: ['ck', [1, 8, 1], 2], daireOpak: ['co', [0, 1, 0.05], 1], daireNokta: ['cn', 'ac', true],
};
export const varsayilan = () => Object.fromEntries(Object.entries(ALAN).map(([a, q]) => [a, q[2]]));
const uygun = (tip, v) => (tip === 'tur' ? v in TURLER && Object.hasOwn(TURLER, v) : tip === 'renk' ? /^#[0-9a-f]{6}$/i.test(v) : tip === 'ac' ? typeof v === 'boolean' : typeof v === 'number' && Number.isFinite(v));
// Bilinmeyen alanı atar, sayıyı sınırına ve adımına oturtur, bozuk değeri varsayılana çevirir
export function temizle(n = {}) { const s = varsayilan(); for (const [a, [, tip]] of Object.entries(ALAN)) if (uygun(tip, n?.[a])) s[a] = Array.isArray(tip) ? +(Math.round(Math.min(tip[1], Math.max(tip[0], n[a])) / tip[2]) * tip[2]).toFixed(2) : n[a]; return s; }
export const SABLONLAR = [['Klasik', {}], ['Sabit', { icHareket: false, icAtes: false }], ['İnce artı', { boy: 4, kalin: 1, bosluk: 2, renk: '#3cf0ff' }], ['Tek nokta', { tur: 'nokta', noktaKalin: 4, renk: '#ffffff' }], ['Artı + nokta', { tur: 'artinokta', noktaKalin: 2, boy: 5, bosluk: 4 }], ['Daire', { tur: 'daire', renk: '#e6ff3c' }], ['Çift açılan', { dis: true, renk: '#ff6ad5' }]].map(([ad, f]) => [ad, { ...varsayilan(), ...f }]);

export const kodla = (n) => 'RSN1;' + Object.entries(ALAN).map(([a, [k, tip]]) => k + '=' + (tip === 'ac' ? +n[a] : tip === 'renk' ? n[a].slice(1) : n[a])).join(';');
export function coz(metin) { // geçersiz kodda null
  const p = String(metin).trim().split(';'); if (p.shift() !== 'RSN1' || !p.length) return null; const m = new Map(p.filter(Boolean).map((q) => q.split('='))), n = varsayilan();
  for (const [a, [k, tip]] of Object.entries(ALAN)) if (m.has(k)) { const h = m.get(k) ?? '', v = tip === 'ac' ? (h === '1' ? true : h === '0' ? false : null) : tip === 'renk' ? '#' + h.toLowerCase() : tip === 'tur' ? h : h === '' ? NaN : +h; if (!uygun(tip, v)) return null; n[a] = v; }
  return temizle(n);
}

export const acilir = (n) => (n.tur === 'daire' ? n.icHareket || n.icAtes : n.tur !== 'nokta' && ((n.ic && (n.icHareket || n.icAtes)) || (n.dis && (n.disHareket || n.disAtes))));
// Sim yayılımının duran, ilk mermiye göre fazlası, ekran pikseli: [hareket + sersem, ateş]
export function acilma(yayilim, S, d, w, pxDer) {
  const dur = { vx: 0, vz: 0, yerde: true, comel: d.comel }, a0 = yayilim(S, dur, 0, w.nisan), px = (a) => Math.round(a * pxDer * 2) / 2;
  return [px(yayilim(S, d, 0, w.nisan) - a0 + (w.isabetEk || 0)), px(yayilim(S, dur, w.seri, w.nisan) - a0)];
}
// hareket ve ateş hatası (piksel): çizgiler bu kadar dışarı açılır
export function ac(e, n, hareket, ates) { e.style.setProperty('--ic', (n.icHareket ? hareket : 0) + (n.icAtes ? ates : 0)); e.style.setProperty('--dis', (n.disHareket ? hareket : 0) + (n.disAtes ? ates : 0)); }
export function ciz(e, n) {
  const c = n.cerceve ? 'box-shadow:0 0 0 ' + n.cerceveKalin + 'px rgba(0,0,0,' + n.cerceveOpak + ')' : '', p = (s, o, x, z, w, h) => '<i class="' + s + '" style="left:' + x + 'px;top:' + z + 'px;width:' + w + 'px;height:' + h + 'px;opacity:' + o + ';background:' + n.renk + ';' + c + '"></i>';
  const grup = (s, o, b, k, g) => (b > 0 ? p(s + ' sol', o, -g - b, -k / 2, b, k) + p(s + ' sag', o, g, -k / 2, b, k) + p(s + ' yuk', o, -k / 2, -g - b, k, b) + p(s + ' asa', o, -k / 2, g, k, b) : ''), q = n.noktaKalin, arti = n.tur === 'arti' || n.tur === 'artinokta';
  let h = arti ? (n.dis ? grup('cDis', n.disOpak, n.disBoy, n.disKalin, n.disBosluk) : '') + (n.ic ? grup('cIc', n.icOpak, n.boy, n.kalin, n.bosluk) : '') : '';
  if (n.tur === 'daire') h += '<i class="halka" style="--r:' + n.daireR + ';border:' + n.daireKalin + 'px solid ' + n.renk + ';opacity:' + n.daireOpak + ';' + (c ? c + ',inset 0 0 0 ' + n.cerceveKalin + 'px rgba(0,0,0,' + n.cerceveOpak + ')' : '') + '"></i>';
  if (n.tur === 'nokta' || n.tur === 'artinokta' || (n.tur === 'daire' && n.daireNokta)) h += p(q > 3 ? 'yuvar' : '', n.noktaOpak, -q / 2, -q / 2, q, q);
  e.innerHTML = h; ac(e, n, 0, 0);
}
