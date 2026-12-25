// Haritayı yatayda büyütür (yükseklikler aynı kalır). Harita dosyaları çizim ölçüsündedir; oyun, büyütülmüş veriyi kullanır.
// Görsel, çizim ölçüsünde örülüp aynı katsayıyla büyütülür (cizim/harita-gorsel.js): çarpışma ile görüntü birebir çakışır.
export const BUYUTME = 1.25;
const YATAY = new Set(['x', 'z', 'x0', 'x1', 'z0', 'z1', 'r', 'sutunX', 'sutunZ', 'yol', 'pay']); // pay: kemer ayağı
const kat = (v, k) => (typeof v === 'number' ? Math.round(v * k * 1e4) / 1e4 : Array.isArray(v) ? v.map((q) => kat(q, k)) : v);
const nesne = (o, k) => o && Object.fromEntries(Object.entries(o).map(([a, v]) => [a, YATAY.has(a) ? kat(v, k) : v]));
const dizi = (l, k, bas, son) => l && l.map((q) => q.map((v, i) => (i >= bas && i < son ? kat(v, k) : v)));
export function buyut(h, k = BUYUTME) {
  const s = { ...h };
  for (const a of ['YAPILAR', 'KEMERLER', 'SIPERLER', 'REVAKLAR', 'ORTULER', 'KORKULUKLAR', 'BARIYERLER', 'KURELER', 'KUKLALAR']) if (h[a]) s[a] = h[a].map((q) => nesne(q, k));
  for (const a of ['ZEMINLER', 'MERDIVENLER', 'KOSELER']) s[a] = dizi(h[a], k, 0, 4);
  if (h.BALKONLAR) s.BALKONLAR = h.BALKONLAR.map((q) => ({ ...nesne(q, k), olc: k / BUYUTME })); // olc: korkuluk kalınlığı gibi sabitlerin ölçüsü
  if (h.KAPILAR) s.KAPILAR = h.KAPILAR.map((q) => ({ ...nesne(q, k), paneller: q.paneller?.map(p=>nesne(p,k)), dugmeler: (q.dugmeler || []).map((d) => nesne(d, k)) }));
  s.YERLER = dizi(h.YERLER, k, 1, 5); s.KULE = nesne(h.KULE, k); s.CARDAK = nesne(h.CARDAK, k);
  s.BOLGELER = Object.fromEntries(Object.entries(h.BOLGELER).map(([b, q]) => [b, { ...q, kurma: kat(q.kurma, k), alan: kat(q.alan, k) }]));
  s.DOGMA = Object.fromEntries(Object.entries(h.DOGMA).map(([t, l]) => [t, l.map((q) => nesne(q, k))])); s.OLCUM = kat2(h.OLCUM, k);
  return s;
}
const kat2 = (o, k) => o && Object.fromEntries(Object.entries(o).map(([a, v]) => [a, kat(v, k)]));
