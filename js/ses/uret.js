// SES ÜRETİM ALETLERİ: saf sayı işleri (WebAudio yok), hem tarayıcıda / işçide hem Node testinde aynı sonucu verir.
// Bir ses = katmanların toplamı. Her katman ayrı üretilir (gürültü, ton, kipler), süzülür, zarflanır, tepe 1'e getirilir ve karıştırılır.
export const SR = 44100;
const PI2 = Math.PI * 2;

export function rng(t) { let s = t >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
export const tohumla = (ad, n = 0) => { let h = 2166136261 ^ n; for (const c of ad) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const bos = (sn) => new Float32Array(Math.max(1, Math.ceil(sn * SR)));
export function gurultu(sn, r) { const x = bos(sn); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; }

// İki kutuplu süzgeç (yerinde). f sayı ya da f(t): süpürülen süzgeç
export function suz(x, tip, f, q = 0.707, db = 0) {
  let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const fn = typeof f === 'function' ? f : null;
  const kur = (hz) => {
    const w = PI2 * Math.min(SR * 0.47, Math.max(15, hz)) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40); let a0 = 1 + al;
    if (tip === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a1 = -2 * c; a2 = 1 - al; }
    else if (tip === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a1 = -2 * c; a2 = 1 - al; }
    else if (tip === 'bp') { b0 = al; b1 = 0; b2 = -al; a1 = -2 * c; a2 = 1 - al; }
    else { b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; } // 'tepe': çan eğrisi
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  };
  kur(fn ? fn(0) : f);
  for (let i = 0; i < x.length; i++) { if (fn && i % 32 === 0 && i) kur(fn(i / SR)); const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; }
  return x;
}
// Doğrusal giriş + üstel sönüm; tut: sönüm başlamadan bekleme
export function zarf(x, atak, k, tut = 0) { const a = Math.round(atak * SR), b = a + Math.round(tut * SR), c = Math.exp(-k / SR); let g = 1; for (let i = 0; i < x.length; i++) { if (i < a) x[i] *= i / a; else { if (i > b) g *= c; x[i] *= g; } } return x; }
export function ton(sn, f, tur = 'sin') { const x = bos(sn), fn = typeof f === 'function' ? f : null; let p = 0, d = (fn ? fn(0) : f) / SR; for (let i = 0; i < x.length; i++) { if (fn && !(i & 7)) d = fn(i / SR) / SR; p += d; if (p >= 1) p -= 1; x[i] = tur === 'sin' ? Math.sin(PI2 * p) : tur === 'ucgen' ? 1 - 4 * Math.abs(p - 0.5) : 2 * p - 1; } return x; }
export const supur = (f0, f1, k) => (t) => f1 + (f0 - f1) * Math.exp(-k * t);
// Kipler: vurulan katı cismin çınlaması. [Hz, güç, sönüm]; uyumsuz oranlar metal gibi duyulur
export function kipler(sn, l, r = () => 0.25) { const x = bos(sn); for (const [f, g, k] of l) { if (f > SR * 0.45) continue; const w = PI2 * f / SR, c = 2 * Math.cos(w), d = Math.exp(-k / SR), ph = r() * 0.6; let a = Math.sin(ph) * g, b = Math.sin(ph - w) * g / d; for (let i = 0; i < x.length; i++) { x[i] += a; const y = c * d * a - d * d * b; b = a; a = y; } } return x; }
// Namlu basınç dalgası (Friedlander biçimi): sert ön cephe, ters yöne geçip söner. T: artı evre süresi (sn)
export function basinc(sn, T) { const x = bos(sn); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (1 - t / T) * Math.exp(-t / T); } return x; }

export const tepeBul = (x) => { let m = 0; for (const v of x) { const a = v < 0 ? -v : v; if (a > m) m = a; } return m; };
export function olcekle(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
export const birim = (x, t = 1) => olcekle(x, t / (tepeBul(x) || 1));
export function ekle(h, x, at = 0, g = 1) { const o = Math.round(at * SR), n = Math.min(x.length, h.length - o); for (let i = Math.max(0, -o); i < n; i++) h[o + i] += x[i] * g; return h; }
// Yumuşak kırpma: s büyüdükçe kalınlaşır; e: eşit olmayan kırpma (çift harmonikler = sıcaklık)
export function doyur(x, s, e = 0) { const n = Math.tanh(s), k = Math.tanh(s * e); for (let i = 0; i < x.length; i++) x[i] = (Math.tanh(s * (x[i] + e)) - k) / n; return x; }
export function bitir(x, sn = 0.02) { const n = Math.min(x.length, Math.round(sn * SR)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }
export function dcAl(x) { return suz(x, 'hp', 24, 0.6); }

// Algılanan gürlük (dB): 80 Hz altı ve 7 kHz üstü kısılmış kopyada en yüksek 50 ms'lik enerji
export function gurluk(x) { const y = suz(suz(Float32Array.from(x), 'hp', 90, 0.6), 'tepe', 3000, 0.8, 4), w = Math.round(SR * 0.05), a = w >> 2; let m = 0; for (let i = 0; i < y.length; i += a) { let s = 0; for (let j = i; j < Math.min(y.length, i + w); j++) s += y[j] * y[j]; m = Math.max(m, s / w); } return 10 * Math.log10(m + 1e-12); }

// Metal parça tıkırtısı: küçük gürültü vuruşu + kipler. boy büyüdükçe pes ve ağır (0,5 küçük mandal .. 2 ağır sürgü)
export function tikirti(r, { f = 2400, boy = 1, k = 90, parlak = 1, plastik = 0, sn = 0.12 } = {}) {
  const x = bos(sn), o = (1 - 0.5 * plastik) / boy, kk = k * (1 + plastik * 1.6) / Math.sqrt(boy);
  ekle(x, birim(zarf(suz(suz(gurultu(sn, r), 'hp', 900 * o), 'lp', 9000 * parlak), 0.0004, 420)), 0, 0.75);
  ekle(x, birim(kipler(sn, [[f * o, 1, kk], [f * 1.47 * o, 0.7, kk * 1.2], [f * 2.09 * o, 0.5 * parlak, kk * 1.5], [f * 2.83 * o, 0.3 * parlak, kk * 2], [f * 0.41 * o, 0.8, kk * 1.7]], r)), 0, 0.6);
  ekle(x, birim(zarf(ton(sn, 210 / boy), 0.001, 130 / boy)), 0, 0.3 * boy);
  return birim(bitir(x));
}
// Sürtünen metal / kumaş: bant geçiren gürültü, yumuşak kabarma
export function surtunme(r, sn, f = 2600, q = 1.1, f2 = f * 1.4) { const x = suz(gurultu(sn, r), 'bp', (t) => f + (f2 - f) * t / sn, q); for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] *= Math.sin(Math.PI * u) ** 0.8 * (0.75 + 0.25 * Math.sin(u * 60)); } return birim(x); }

// YANKI: üretilmiş dürtü yanıtı [sol, sağ]. Açık: gecikmeli tek tek yansımalar + uzun seyrek kuyruk; kapalı: hemen başlayan kısa, yoğun oda
export function durtu(tur) {
  const acik = tur === 'acik', sn = acik ? 1.9 : 0.6, cik = [];
  for (const kan of [0, 1]) {
    const r = rng(tohumla('durtu' + tur, kan)), x = bos(sn);
    for (const [f, q, k, g, ge] of acik ? [[320, 0.5, 2.6, 0.55, 0.06], [1100, 0.6, 3.6, 0.5, 0.05], [3200, 0.7, 7, 0.3, 0.045]] : [[380, 0.5, 8, 0.75, 0.004], [1500, 0.6, 10, 0.7, 0.003], [4200, 0.7, 15, 0.4, 0.002]])
      ekle(x, birim(zarf(suz(gurultu(sn - ge, r), 'bp', f, q), acik ? 0.07 : 0.004, k)), ge, g);
    const n = acik ? 9 : 14; for (let i = 0; i < n; i++) { const an = acik ? 0.028 + 0.26 * ((i + r() * 0.8) / n) ** 1.2 : 0.003 + 0.05 * ((i + r()) / n), y = suz(zarf(gurultu(0.012, r), 0.0003, 420), 'lp', (acik ? 5200 : 7500) * Math.exp(-i * 0.13)); ekle(x, birim(y), an, (acik ? 1.5 : 1.1) * Math.exp(-i * (acik ? 0.24 : 0.12)) * (r() < 0.5 ? -1 : 1)); }
    cik.push(bitir(dcAl(x), 0.15));
  }
  let e = 0; for (const x of cik) for (const v of x) e += v * v; for (const x of cik) olcekle(x, 1 / Math.sqrt(e / 2)); return cik; // birim enerji: yankı düzeyi yalnız gönderme payıyla ayarlanır
}
