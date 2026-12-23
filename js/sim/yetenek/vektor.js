// Küçük vektör yardımcıları (dizi [x,y,z])
export const uz = (v) => Math.hypot(v[0], v[1], v[2]);
export const fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const birim = (v) => { const u = uz(v); return u > 1e-9 ? [v[0] / u, v[1] / u, v[2] / u] : [0, 0, 0]; };
export const ileri = (a, v, t) => [a[0] + v[0] * t, a[1] + v[1] * t, a[2] + v[2] * t];
export const uzaklik = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
export const aciFark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const derece = (a, b) => Math.acos(sinirla(nokta(a, b), -1, 1)) * 180 / Math.PI; // iki birim yön arası açı

// Birim v'yi birim h'ye en çok 'aci' radyan döndürür
export function dondur(v, h, aci) {
  const c = sinirla(nokta(v, h), -1, 1), t = Math.acos(c);
  if (t <= aci || t < 1e-6) return [...h];
  let dik = fark(h, [v[0] * c, v[1] * c, v[2] * c]);
  if (uz(dik) < 1e-6) dik = Math.abs(v[1]) < 0.9 ? [-v[2], 0, v[0]] : [1, 0, 0]; // tam ters yön: yatayda dön
  dik = birim(dik);
  const k = Math.cos(aci), s = Math.sin(aci);
  return birim([v[0] * k + dik[0] * s, v[1] * k + dik[1] * s, v[2] * k + dik[2] * s]);
}
// Yatay düzlemde sola (+) döndürme; yaw ile aynı işaret
export const yatayDon = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
