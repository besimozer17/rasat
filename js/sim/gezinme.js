// GEZİNME: botların yol bulması. yol.js ızgarasının (yürünebilir hücre yükseklikleri) üstüne A*, yol düzleştirme,
// sıkışma algılama ve adlandırılmış bölgeler. three.js'e bağlı değil; haritayı yalnız okur, eksik alanlara dayanıklıdır.
//
// Kullanım: const g = varsayilanGezinme();  g.yol([x,y,z], [x,z]) -> [[x,y,z], ...] | null
//           const y = new Yolcu(g); y.git([x,z]); const a = y.adim(h, dt); // a: {dx, dz, zipla, comel, vardi} (dünya yönü, birim)
import { HAREKET as H } from './ayar.js';
import { Dunya } from './carpisma.js';
import { YolIzgarasi } from './yol.js';
import { kutuKeser } from './kapi.js';
import * as ETKIN from './harita-veri.js';

const KOK2 = Math.SQRT2;
const YON8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, KOK2], [1, -1, KOK2], [-1, 1, KOK2], [-1, -1, KOK2]];
const KOSE = [0, 0, 0, 0, 1 | 4, 1 | 8, 2 | 4, 2 | 8]; // çaprazların iki yan komşusu (YON8 sırasıyla)
const EGIM = 0.5; // bir hücrede yürünebilen en çok yükseklik farkı
const icinde = (r, x, z) => !!r && x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3];

export class Gezinme {
  // tohumlar: yürünebilir alanın taşma noktaları (doğma yerleri) · bolgeler: {A: {kurma:[x0,x1,z0,z1], alan:[...]}, ...}
  constructor(dunya, { tohumlar = [[0, 0, 0]], bolgeler = null, dogma = null, izgara = {} } = {}) {
    this.dunya = dunya; this.iz = new YolIzgarasi(dunya, izgara);
    for (const [x, y, z] of tohumlar) if (Number.isNaN(this.iz.y[this.iz.no(x, z)])) this.iz.doldur(x, y, z);
    const n = this.iz.y.length; this.nx = this.iz.nx; this.nz = this.iz.nz; this.adim = this.iz.adim;
    this.g = new Float32Array(n); this.nereden = new Int32Array(n); this.damga = new Uint32Array(n); this.kapali = new Uint32Array(n); this.sira = 0;
    this.ek = new Float32Array(n); this.ekli = [];
    this.acikligiHesapla(); this.dogma = dogma; this.bolgeler = this.bolgeleriKur(bolgeler);
  }

  // Hücrenin en yakın engele uzaklığı (hücre sayısı, en çok 4): yollar duvara sürtmesin, dar kapı yine geçilsin
  acikligiHesapla() {
    const { nx } = this, y = this.iz.y, a = this.aciklik = new Uint8Array(y.length); let kenar = [];
    for (let i = 0; i < y.length; i++) if (!Number.isNaN(y[i])) {
      a[i] = 4;
      if (YON8.some(([p, q]) => !this.gecis(i, i + p + q * nx))) { a[i] = 1; kenar.push(i); }
    }
    for (let k = 2; k < 4; k++) {
      const yeni = [];
      for (const i of kenar) for (const [p, q] of YON8) { const j = i + p + q * nx; if (a[j] === 4) { a[j] = k; yeni.push(j); } }
      kenar = yeni;
    }
  }
  gecis(i, j) { const y = this.iz.y, f = y[i] - y[j]; return f <= EGIM && f >= -EGIM; } // NaN -> false
  yurunur(x, z) { const { iz } = this, a = (x - iz.x0) / iz.adim, b = (z - iz.z0) / iz.adim; return a > 0 && b > 0 && a < iz.nx - 1 && b < iz.nz - 1 && !Number.isNaN(iz.y[iz.no(x, z)]); }
  yukseklik(x, z) { return this.yurunur(x, z) ? this.iz.y[this.iz.no(x, z)] : NaN; }

  // (x,z)'ye en yakın yürünebilir hücre; y verilirse kat farkı cezalıdır
  yakinHucre(x, z, y = null, azami = 4) {
    const { iz, nx, nz } = this, a = Math.round((x - iz.x0) / iz.adim), b = Math.round((z - iz.z0) / iz.adim), R = Math.ceil(azami / iz.adim);
    let en = -1, e = Infinity;
    for (let r = 0; r <= R && r * iz.adim <= e; r++) for (let p = -r; p <= r; p++) for (let q = -r; q <= r; q++) {
      if (Math.max(Math.abs(p), Math.abs(q)) !== r) continue;
      const A = a + p, B = b + q; if (A < 1 || B < 1 || A >= nx - 1 || B >= nz - 1) continue;
      const i = A + B * nx, h = iz.y[i]; if (Number.isNaN(h)) continue;
      const u = Math.hypot(iz.x0 + A * iz.adim - x, iz.z0 + B * iz.adim - z) + (y === null ? 0 : Math.max(0, Math.abs(h - y) - 0.5) * 2);
      if (u < e) { e = u; en = i; }
    }
    return en;
  }
  yer(i) { const [x, z] = this.iz.konum(i); return [x, this.iz.y[i], z]; }
  yakinYer(x, z, y = null, azami = 4) { const i = this.yakinHucre(x, z, y, azami); return i < 0 ? null : this.yer(i); }

  // engeller: [{x, z, r, ek}] ek: hücre başına metre cinsinden ek maliyet (ateş, duman, tıkalı yer, çekinilen bölge). kutu: [x0, x1, z0, z1] varsa daire yerine o (kapalı düğmeli kapı)
  engelleriYaz(l) {
    const { iz, nx, nz } = this;
    for (const o of l) {
      if (o.kutu) { const [x0, x1, z0, z1] = o.kutu; for (let b = Math.max(1, Math.ceil((z0 - iz.z0) / iz.adim)); b <= Math.min(nz - 2, Math.floor((z1 - iz.z0) / iz.adim)); b++) for (let a = Math.max(1, Math.ceil((x0 - iz.x0) / iz.adim)); a <= Math.min(nx - 2, Math.floor((x1 - iz.x0) / iz.adim)); a++) { const i = a + b * nx; if (!this.ek[i]) this.ekli.push(i); this.ek[i] = Math.max(this.ek[i], o.ek); } continue; }
      const a0 = Math.max(1, Math.floor((o.x - o.r - iz.x0) / iz.adim)), a1 = Math.min(nx - 2, Math.ceil((o.x + o.r - iz.x0) / iz.adim));
      const b0 = Math.max(1, Math.floor((o.z - o.r - iz.z0) / iz.adim)), b1 = Math.min(nz - 2, Math.ceil((o.z + o.r - iz.z0) / iz.adim));
      for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
        const x = iz.x0 + a * iz.adim - o.x, z = iz.z0 + b * iz.adim - o.z; if (x * x + z * z > o.r * o.r) continue;
        const i = a + b * nx; if (!this.ek[i]) this.ekli.push(i); this.ek[i] = Math.max(this.ek[i], o.ek ?? 5);
      }
    }
  }
  engelleriSil() { for (const i of this.ekli) this.ek[i] = 0; this.ekli.length = 0; }

  // A*: hücre dizisi ya da null
  hucreYolu(s, h, engeller = []) {
    if (s < 0 || h < 0) return null; if (s === h) return [s];
    const { nx, g, nereden, damga, kapali, aciklik, ek, adim } = this, y = this.iz.y, d = ++this.sira, hx = h % nx, hz = (h - hx) / nx, K1 = KOK2 - 1;
    const sez = (i) => { const q = (i / nx) | 0; let a = i - q * nx - hx, b = q - hz; if (a < 0) a = -a; if (b < 0) b = -b; return (a > b ? a + K1 * b : b + K1 * a) * adim; };
    const dj = this.komsu ||= Int32Array.from(YON8, (Y) => Y[0] + Y[1] * nx), dg = this.komsuG ||= Float64Array.from(YON8, (Y) => Y[2] * adim);
    // ikili yığın (hücre + öncelik iki düz dizide, nesne üretmeden): aynı hücre birden çok kez girebilir, kapalı olan atlanır
    const H_ = this.yigH ||= new Int32Array(y.length * 8 + 8), O_ = this.yigO ||= new Float64Array(y.length * 8 + 8); let say = 0;
    const kat = (i, o) => { let k = say++; while (k) { const p = (k - 1) >> 1; if (O_[p] <= o) break; H_[k] = H_[p]; O_[k] = O_[p]; k = p; } H_[k] = i; O_[k] = o; };
    const al = () => {
      const u = H_[0]; say--; if (say) { const eh = H_[say], eo = O_[say]; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= say) break; if (c + 1 < say && O_[c + 1] < O_[c]) c++; if (O_[c] >= eo) break; H_[k] = H_[c]; O_[k] = O_[c]; k = c; } H_[k] = eh; O_[k] = eo; } return u;
    };
    this.engelleriYaz(engeller);
    g[s] = 0; damga[s] = d; nereden[s] = -1; kat(s, sez(s)); let bulundu = false;
    while (say) {
      const i = al(); if (kapali[i] === d) continue; kapali[i] = d; if (i === h) { bulundu = true; break; }
      const yi = y[i], gi = g[i]; let acik = 0; // ilk dört yön: geçilebilen komşular (çapraz köşe sınaması bunları kullanır)
      for (let v = 0; v < 8; v++) {
        const j = i + dj[v], f = yi - y[j], gec = f <= EGIM && f >= -EGIM; if (v < 4 && gec) acik |= 1 << v;
        if (!gec || kapali[j] === d || (v > 3 && (acik & KOSE[v]) !== KOSE[v])) continue; // köşe kesilmez
        const n = gi + dg[v] * (aciklik[j] === 1 ? 1.8 : aciklik[j] === 2 ? 1.2 : 1) + ek[j];
        if (damga[j] !== d || n < g[j] - 1e-5) { g[j] = n; damga[j] = d; nereden[j] = i; kat(j, n + sez(j)); }
      }
    }
    this.engelleriSil(); if (!bulundu) return null;
    const l = []; for (let i = h; i >= 0; i = nereden[i]) l.push(i); return l.reverse();
  }

  // İki hücre arası düz yürünebilir mi (gövde genişliğiyle)
  duz(i, j) {
    const { iz } = this, [x0, z0] = iz.konum(i), [x1, z1] = iz.konum(j), u = Math.hypot(x1 - x0, z1 - z0); if (u < 1e-6) return true;
    const dx = (x1 - x0) / u, dz = (z1 - z0) / u, n = Math.ceil(u / 0.2), s = 0.22; let once = iz.y[i];
    for (let k = 1; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, y = iz.y[iz.no(x, z)];
      if (!(Math.abs(y - once) <= EGIM)) return false; once = y;
      if (!(Math.abs(iz.y[iz.no(x - dz * s, z + dx * s)] - y) <= EGIM) || !(Math.abs(iz.y[iz.no(x + dz * s, z - dx * s)] - y) <= EGIM)) return false;
    }
    return true;
  }
  yumusat(l, engeller = []) {
    if (l.length < 3) return l;
    const kesen = (i, j) => engeller.some((o) => { // düz çizgi ek maliyetli alana girmesin
      const [ax, az] = this.iz.konum(i), [bx, bz] = this.iz.konum(j); if (o.kutu) return kutuKeser(o.kutu, ax, az, bx, bz); const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((o.x - ax) * dx + (o.z - az) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(ax + dx * t - o.x, az + dz * t - o.z) < o.r;
    });
    const c = [l[0]]; let k = 0;
    while (k < l.length - 1) {
      let n = k + 1, adim = 8;
      while (adim >= 1) { const m = Math.min(l.length - 1, n + adim); if (m > n && this.duz(l[k], l[m]) && !kesen(l[k], l[m])) n = m; else adim >>= 1; }
      c.push(l[n]); k = n;
    }
    return c;
  }
  // a: [x,y,z] ya da [x,z]; b aynı. Dönen: [[x,y,z], ...] (ilk nokta başlangıç hücresi) ya da null
  yol(a, b, engeller = []) {
    const uc = (p) => (p.length > 2 ? this.yakinHucre(p[0], p[2], p[1]) : this.yakinHucre(p[0], p[1]));
    const l = this.hucreYolu(uc(a), uc(b), engeller); return l && this.yumusat(l, engeller).map((i) => this.yer(i));
  }
  uzunluk(yol) { let u = 0; for (let i = 1; i < yol.length; i++) u += Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][2] - yol[i - 1][2]); return u; }

  goruyor(a, b, ya = H.goz, yb = 1.4) { return this.dunya.goruyor([a[0], a[1] + ya, a[2]], [b[0], b[1] + yb, b[2]]); }
  // Tehdidin göremediği en yakın yer (yoksa null). r: arama yarıçapı
  siper(p, tehdit, r = 8, kacin = []) {
    let en = null, e = Infinity;
    for (let u = 1.5; u <= r && !en; u += 1.5) for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + u, x = p[0] + Math.cos(a) * u, z = p[2] + Math.sin(a) * u; if (!this.yurunur(x, z)) continue;
      const q = [x, this.yukseklik(x, z), z]; if (Math.abs(q[1] - p[1]) > 1.5 || kacin.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5)) continue;
      const m = u - 0.3 * Math.hypot(x - tehdit[0], z - tehdit[2]); if (m >= e) continue;
      if (this.goruyor(tehdit, q) || !this.duz(this.yakinHucre(p[0], p[2], p[1]), this.iz.no(x, z))) continue;
      en = q; e = m;
    }
    return en;
  }
  // Alanlardan (ateş, bomba) en kısa çıkış
  cikis(p, alanlar) {
    for (let u = 1; u <= 10; u += 1) { let en = null, e = Infinity; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, x = p[0] + Math.cos(a) * u, z = p[2] + Math.sin(a) * u; if (!this.yurunur(x, z) || alanlar.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.6)) continue; const y = this.yukseklik(x, z); if (Math.abs(y - p[1]) < e) { e = Math.abs(y - p[1]); en = [x, y, z]; } } if (en) return en; }
    return null;
  }

  // --- bölgeler
  bolgeleriKur(b) {
    const s = {}, [x0, x1, z0, z1] = this.sinirlar(); let k = b;
    if (!k || !Object.keys(k).length) { // haritada yoksa: iki yan üçte birden türet
      const m = (z0 + z1) / 2, e = (x1 - x0) / 4, yap = (x) => ({ kurma: [x - 3, x + 3, m - 3, m + 3], alan: [x - 9, x + 9, m - 9, m + 9] }); k = { A: yap(x0 + e), B: yap(x1 - e) };
    }
    for (const [ad, v] of Object.entries(k)) {
      const alan = v.alan || v.kurma, kr = v.kurma || v.spike || alan; if (!alan) continue;
      const m = this.yakinYer((kr[0] + kr[1]) / 2, (kr[2] + kr[3]) / 2, null, 8); if (!m) continue;
      s[ad] = { ad: v.ad || ad, alan, kurma: kr, merkez: m };
    }
    for (const c of Object.values(s)) { c.kurmaYerleri = this.ornekle(c.kurma, 1).filter((q) => icinde(c.kurma, q[0], q[2])); if (!c.kurmaYerleri.length) c.kurmaYerleri = [c.merkez]; }
    const d = this.dogma; if (d?.saldiran?.length && d?.savunan?.length) for (const c of Object.values(s)) this.taktikYerler(c, d.saldiran[0], d.savunan[0]);
    else for (const c of Object.values(s)) { c.girisler = [{ yer: c.merkez, once: c.merkez, uzak: 0 }]; c.tutma = [{ yer: c.merkez, bak: c.merkez, giris: 0 }]; c.koruma = [{ yer: c.merkez, bak: c.merkez }]; } // doğma bilgisi yoksa en yalın yerler
    return s;
  }
  sinirlar() { const s = [Infinity, -Infinity, Infinity, -Infinity]; this.iz.y.forEach((y, i) => { if (Number.isNaN(y)) return; const [x, z] = this.iz.konum(i); s[0] = Math.min(s[0], x); s[1] = Math.max(s[1], x); s[2] = Math.min(s[2], z); s[3] = Math.max(s[3], z); }); return s; }
  ornekle(r, ara = 1.5) { const l = []; for (let x = r[0]; x <= r[1]; x += ara) for (let z = r[2]; z <= r[3]; z += ara) if (this.yurunur(x, z)) l.push([x, this.yukseklik(x, z), z]); return l; }
  // Girişler (saldıranın alana girdiği ayrı yerler), tutma noktaları (girişi gören, siperli) ve kurulu bombayı koruma noktaları
  taktikYerler(c, sal, sav) {
    const gir = [], ceza = [];
    for (let k = 0; k < 4 && gir.length < 3; k++) {
      const l = this.hucreYolu(this.yakinHucre(sal.x, sal.z, sal.y), this.iz.no(c.merkez[0], c.merkez[2]), ceza); if (!l) break;
      const i = l.findIndex((h) => { const [x, z] = this.iz.konum(h); return icinde(c.alan, x, z); }), p = this.yer(l[Math.max(0, i)]);
      const m = i > 0 ? i * this.adim : 0; ceza.push({ x: p[0], z: p[2], r: 3, ek: 40 });
      if (!gir.some((q) => Math.hypot(q.yer[0] - p[0], q.yer[2] - p[2]) < 5)) gir.push({ yer: p, once: this.yer(l[Math.max(0, i - Math.round(8 / this.adim))]), uzak: m });
    }
    c.girisler = gir; const l = this.ornekle(c.alan, 1.5);
    const siperli = (q) => this.aciklik[this.iz.no(q[0], q[2])] <= 2;
    const sec = (puan, n) => { const s = []; for (const [q] of l.filter(siperli).map((q) => [q, puan(q)]).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1])) if (!s.some((r) => Math.hypot(r[0] - q[0], r[2] - q[2]) < 5) && s.push(q) >= n) break; return s; };
    const uz = (q, p) => Math.hypot(q[0] - p[0], q[2] - p[2]);
    c.tutma = gir.flatMap((g, i) => sec((q) => { const u = uz(q, g.yer); return u < 7 || u > 24 || !this.goruyor(q, g.yer) ? 0 : 10 - Math.abs(u - 14) * 0.4 - uz(q, [sav.x, sav.y, sav.z]) * 0.05; }, 3).map((yer) => ({ yer, bak: g.yer, giris: i })));
    c.koruma = sec((q) => { const u = uz(q, c.merkez); return u < 6 || u > 20 || !this.goruyor(q, c.merkez, H.goz, 0.5) ? 0 : 10 - Math.abs(u - 13) * 0.4; }, 6).map((yer) => ({ yer, bak: c.merkez }));
    if (!c.tutma.length) c.tutma = [{ yer: c.merkez, bak: gir[0]?.yer || c.merkez, giris: 0 }]; if (!c.koruma.length) c.koruma = [{ yer: c.merkez, bak: c.merkez }];
  }
  bolgeAdi(x, z) { for (const [k, b] of Object.entries(this.bolgeler)) if (icinde(b.alan, x, z)) return k; return null; }
  kurmada(x, z) { for (const [k, b] of Object.entries(this.bolgeler)) if (icinde(b.kurma, x, z)) return k; return null; }
}

const hazir = new Map();
// Harita başına tek (paylaşılan) gezinme. İlk çağrıda kurulur; botlar aynı nesneyi kullanır. veri: harita (verilmezse etkin olan)
export function varsayilanGezinme(dunya = null, V = ETKIN) {
  const k = V.KIMLIK, var_ = hazir.get(k); if (var_) return var_;
  const d = V.DOGMA || {}, t = [...(d.saldiran || []), ...(d.savunan || [])].map((p) => [p.x, p.y ?? 0, p.z]);
  const g = new Gezinme(dunya || new Dunya(V.carpismaParcalari()), { tohumlar: t.length ? t : undefined, bolgeler: V.BOLGELER || V.SPIKE_ALANLARI || null, dogma: d }); hazir.set(k, g); return g;
}

// YOLCU: tek botun yol izleyicisi. git() hedef verir; adim() her karede yürünecek yönü döndürür. Yol en erken planAra'da bir yenilenir.
export class Yolcu {
  constructor(gezinme, rast = () => 0.5) { Object.assign(this, { gez: gezinme, rast, hedef: null, yol: null, i: 0, t: 0, planT: 0, kontrolT: 0, son: null, sikisma: 0, yanT: 0, yan: 1, ziplaT: 0, tikali: [], engeller: [], plan: 0, ulasilmaz: false }); }
  git(hedef, engeller = null) {
    if (engeller) this.engeller = engeller;
    if (!hedef) { this.dur(); return; }
    const h = hedef.length > 2 ? hedef : [hedef[0], this.gez.yukseklik(hedef[0], hedef[1]) || 0, hedef[1]];
    if (this.hedef && Math.hypot(h[0] - this.hedef[0], h[2] - this.hedef[2]) < 0.6 && (this.yol || this.vardi)) return;
    this.hedef = h; this.yol = null; this.vardi = false; this.sikisma = 0; this.son = null; this.ulasilmaz = false; this.planT = Math.min(this.planT, this.t);
  }
  dur() { this.hedef = null; this.yol = null; this.son = null; this.vardi = false; }
  planla(h) {
    this.tikali = this.tikali.filter((o) => o.bitis > this.t);
    this.yol = this.gez.yol([h.x, h.y, h.z], this.hedef, [...this.engeller, ...this.tikali]); this.i = 1; this.plan++; this.planT = this.t + 0.5; this.son = [h.x, h.z]; this.kontrolT = this.t + 0.5;
    if (!this.yol) { this.ulasilmaz = true; this.planT = this.t + 2; }
  }
  // Yol üstünde u metre ilerideki nokta (bakış için)
  ileri(h, u) {
    if (!this.yol) return null; let x = h.x, y = h.y, z = h.z;
    for (let i = this.i; i < this.yol.length; i++) { const p = this.yol[i], d = Math.hypot(p[0] - x, p[2] - z); if (d >= u) { const f = u / d; return [x + (p[0] - x) * f, y + (p[1] - y) * f, z + (p[2] - z) * f]; } u -= d; [x, y, z] = p; }
    return [x, y, z];
  }
  adim(h, dt, varis = 0.5) {
    this.t += dt; const a = { dx: 0, dz: 0, zipla: false, vardi: false }; if (!this.hedef) return a;
    if (Math.hypot(this.hedef[0] - h.x, this.hedef[2] - h.z) < varis && Math.abs(this.hedef[1] - h.y) < 1.2) { this.vardi = true; this.yol = null; this.son = null; a.vardi = true; return a; }
    this.vardi = false;
    if (!this.yol) { if (this.t < this.planT) return a; this.planla(h); if (!this.yol) return a; }
    while (this.i < this.yol.length - 1 && Math.hypot(this.yol[this.i][0] - h.x, this.yol[this.i][2] - h.z) < 0.4) this.i++;
    const p = this.yol[Math.min(this.i, this.yol.length - 1)]; let dx = p[0] - h.x, dz = p[2] - h.z; const u = Math.hypot(dx, dz) || 1; dx /= u; dz /= u;
    if (u < 0.3 && this.i >= this.yol.length - 1) { this.vardi = a.vardi = true; this.yol = null; return a; } // hedef hücresine varıldı (hedefin kendisi dolu olabilir)
    // sıkışma: yarım saniyede 0,45 m'den az yol
    if (this.t >= this.kontrolT) {
      const y = this.son ? Math.hypot(h.x - this.son[0], h.z - this.son[1]) : 9;
      if (y < 0.45) {
        this.sikisma++; this.ziplaT = this.t + 0.1; this.yan = this.rast() < 0.5 ? -1 : 1;
        if (this.sikisma >= 2) { this.tikali.push({ x: h.x + dx * 1, z: h.z + dz * 1, r: 0.9, ek: 30, bitis: this.t + 8 }); this.yanT = this.t + 0.35; }
        this.planla(h);
      } else this.sikisma = 0;
      this.son = [h.x, h.z]; this.kontrolT = this.t + 0.5;
    }
    if (this.t < this.yanT) { const c = dx; dx = dx * 0.2 - dz * this.yan; dz = dz * 0.2 + c * this.yan; const k = Math.hypot(dx, dz) || 1; dx /= k; dz /= k; }
    a.dx = dx; a.dz = dz; a.zipla = this.t < this.ziplaT; a.kalan = u; return a;
  }
  bekledi(h) { this.son = [h.x, h.z]; this.kontrolT = this.t + 0.5; } // bot bilerek durdu: sıkışma sayılmaz
}
