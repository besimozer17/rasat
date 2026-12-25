// Oyunun kullanacağı arayüz: ajanOlustur(kimlik, {takim, lod}) -> ajan; ajan.animasyonGuncelle(durum, dt)
import * as THREE from 'three';
import { KN, iskeletKur } from './iskelet.js';
import { Orucu, ara } from './govde-orgu.js';
import { dokuDizisi, DETAY } from './doku.js';
import { karakterMalzemesi, onDerinlik, camMalzemesi, derinlikMalzemesi, hatMalzemesi, dusmanRengi, DUSMAN_RENKLERI, TAKIM } from './malzeme.js';
import { Canlandirici } from './animasyon.js';
import { VucutEfekti } from './efekt.js';
import { kutuGorseli, dunyaKapsulleri } from './vurus-kutusu.js';
import { ornekSilah } from './tutulan.js';
import { bicimAdi, BicimModeli, BICIMLER, BICIM_KUTU, DONUSUM_SURE } from './bicim.js';
import { Esya, yetenekBul, YETENEK, YUVALAR, ASAMALAR } from './yetenek.js';
export { YETENEK, YUVALAR, ASAMALAR, yetenekBul, BICIMLER };
// Işınlanma biçimleri: v = [dışa itme, yükselme, parça büyüklüğü (küçük sayı iri parça), süpürme (+ baştan, - ayaktan)]
export const ISIN = { golge: { v: [0.05, -0.12, 1, 0.7], renk: '#ff3a34', sure: 0.7 }, kristal: { v: [0.16, 0.05, 0.42, 0.15], renk: '#ffb23c', sure: 0.3 }, koz: { v: [0.03, 0.22, 1.5, -0.8], renk: '#ff6a1c', sure: 0.9 } };
// Etki ışımaları: [renk, güç, akış hızı]
const DURUM = { iyilesme: ['#4dffa0', 0.32, 5], yaniyor: ['#ff5a14', 0.65, 13], yavas: ['#5f8cff', 0.36, 2], kilit: ['#8fb8ff', 0.4, 3], sersem: ['#ffe08a', 0.14, 8] }, _renk = new THREE.Color();
import { KADRO, TASLAK, MODEL, kadroBul } from './kadro.js';
export { KADRO, TASLAK, kadroBul, TAKIM, dusmanRengi, DUSMAN_RENKLERI };
const GEO = {};
const YUZLU = [...KADRO, ...TASLAK]; // yüz katı sırası: oyundakiler, ardından gövdesi hazır bekleyenler
export const ortakDoku = () => dokuDizisi(YUZLU.map((k) => MODEL[k.kimlik].yuz), YUZLU.map((k) => MODEL[k.kimlik].desen).find(Boolean));
export const yuzKati = (kimlik) => DETAY + YUZLU.findIndex((k) => k.kimlik === kimlik);
// Kafa insan ölçüsündedir (boyun ~1/7,3'ü) ve oranı bozulmadan, vuruş kutusunun (vurus-kutusu.js) ortasında durur; kutu kafayı her yönden sarar.
// Kutunun dışına taşan süs (boynuz, saç ucu, siper) yumuşakça kısalır. basW: köşenin kafaya bağlılığı (düşman kafası açık renkte çizilir)
const KAFA = { y: 1.697, z: 0.008, r: [0.15, 0.164, 0.158], olc: 1.03 };
function kafaEsitle(g, lod) {
  const P = g.attributes.position, Nr = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = P.count, w = new Float32Array(n), [rx, ry, rz] = KAFA.r;
  for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) if (I.getComponent(i, j) === KN.bas) w[i] += W.getComponent(i, j); }
  const sx = KAFA.olc, sy = KAFA.olc, sz = KAFA.olc;
  for (let i = 0; i < n; i++) if (w[i] > 0) {
    const W1 = w[i], kx = 1 + (sx - 1) * W1, ky = 1 + (sy - 1) * W1, kz = 1 + (sz - 1) * W1, x = P.getX(i) * kx, y = 1.565 + (P.getY(i) - 1.565) * ky, z = 0.01 + (P.getZ(i) - 0.01) * kz, u = Math.min(1, Math.max(0, (y - 1.535) / 0.06)) * W1;
    const a = x / rx, b = (y - KAFA.y) / ry, c = (z - KAFA.z) / rz, r = Math.hypot(a, b, c) || 1e-6, f = r > 1 ? 1 + ((1 + (r - 1) * 0.5) / r - 1) * u : 1;
    P.setXYZ(i, x * f, KAFA.y + (y - KAFA.y) * f, KAFA.z + (z - KAFA.z) * f);
    if (Nr) { const nx = Nr.getX(i) / kx, ny = Nr.getY(i) / ky, nz = Nr.getZ(i) / kz, l = Math.hypot(nx, ny, nz) || 1; Nr.setXYZ(i, nx / l, ny / l, nz / l); }
  }
  // uzak örgüde yüz normali bir ölçü baş elipsoidine çekilir (seyrek üçgenler leke yapmasın); yakın örgüde yüz düzlemleri olduğu gibi kalır
  const Kt = g.attributes.katman; if (Nr && Kt && lod) for (let i = 0; i < n; i++) if (Kt.getX(i) >= 7 && P.getZ(i) < 0.02) { const a = P.getX(i) / (rx * rx), b = (P.getY(i) - KAFA.y) / (ry * ry), c = (P.getZ(i) - KAFA.z) / (rz * rz), l = Math.hypot(a, b, c) || 1, q = 0.35, x = Nr.getX(i) + q * a / l, y = Nr.getY(i) + q * b / l, z = Nr.getZ(i) + q * c / l, m = Math.hypot(x, y, z) || 1; Nr.setXYZ(i, x / m, y / m, z / m); }
  P.needsUpdate = true; g.setAttribute('basW', new THREE.BufferAttribute(w, 1)); return g;
}
export function ajanGeometrisi(kimlik, lod) { const a = kimlik + lod; if (!GEO[a]) { const kis = MODEL[kimlik].kis?.[lod], o = new Orucu(lod, kis); MODEL[kimlik].beden(o, yuzKati(kimlik)); GEO[a] = kafaEsitle(o.bitir(), lod); GEO[a].boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.45); } return GEO[a]; }
// Gölge ve düşman hattı yalnız katı yüzeyi çizer (saç kartı ve tül zaten orada görünmüyordu)
const yalnizKati = (g) => g.userData.kati && g.setDrawRange(0, g.userData.kati), hepsi = (g) => g.setDrawRange(0, Infinity);
export const LOD_UZAK = [15, 35], LOD_YAKIN = 5; // metre: oyunda <5 m -> 0 (vitrin örgüsü), <15 m -> 1, <35 m -> 2, ötesi 3
// Yakın örgü boş zamanda örülür; hazır olana dek 1 kullanılır (maç içinde takılma olmasın)
const SIRA = []; let siraVar = false, yakinIsci = null;
// Yakın örgüyü başka yerde (cizim/orgu-isci.js) kurduran oyun: f(kimlik) true dönerse örgü geometriKoy ile gelir
export const yakinIsciKoy = (f) => { yakinIsci = f; }, geometriVar = (kimlik, lod) => !!GEO[kimlik + lod], geometriKoy = (kimlik, lod, g) => (GEO[kimlik + lod] ||= g);
const bosta = (f) => (globalThis.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 60));
function yakinIste(k) { if (GEO[k + '0'] || SIRA.includes(k) || yakinIsci?.(k)) return; SIRA.push(k); if (siraVar) return; siraVar = true; const adim = () => { const q = SIRA.shift(); if (q) ajanGeometrisi(q, 0); if (SIRA.length) bosta(adim); else siraVar = false; }; bosta(adim); }

const _dq = new THREE.Quaternion(), _de = new THREE.Euler(), _ters = new THREE.Matrix4(), BK = ['uylukL', 'baldirL', 'ayakL', null, 'uylukR', 'baldirR', 'ayakR', null];
class Ajan {
  constructor(kimlik, { takim = 'dost', lod = 1, silah = true, efekt = true, golge = true, ruhSayisi = 3 } = {}) {
    const K = MODEL[kimlik], bil = kadroBul(kimlik); this.kimlik = kimlik; this.bilgi = bil; this.kok = new THREE.Group(); this.kok.name = 'ajan-' + kimlik; this.isk = iskeletKur(K.susler); this.kemik = this.isk.b; this.kok.add(this.kemik.kok); this.mal = karakterMalzemesi(ortakDoku(), { takim, catlak: K.catlak }); this.u = this.mal.userData.u; this.kenarGuc = K.kenar || 0.55; this.aglar = [null, null, null, null]; this.lod = -1;
    this.can = new Canlandirici(this.isk, kimlik, bil.tarz); this.yogunluk = 0; this._yog = 0; this._gor = 0; this.gorunmezlik = null; this._golge = golge; this.saat = Math.random() * 10; this.olumT = -1;
    if (efekt) { this.efekt = new VucutEfekti(K.efekt, this.isk); this.kok.add(this.efekt.ag); } if (silah) { this.silah = new THREE.Group(); this.silahAg = new THREE.Mesh(ornekSilah(0), this.mal); this.silah.add(this.silahAg); this.kok.add(this.silah); } this.esya = new Esya(this.mal, this.u.uZ, lod >= 2 ? 2 : 1); this.kok.add(this.esya.kok); this.bicakSayisi = null; this.isin = null; this.baglanti = {}; for (const k of ['govde', 'avucL', 'avucR']) { const g = this.baglanti[k] = new THREE.Object3D(); g.name = 'bag-' + k; this.kok.add(g); } if (K.vitrinEsya) this.vEsya = Object.entries(K.vitrinEsya()).map(([y, g]) => { const m = new THREE.Mesh(g, this.mal); m.visible = false; m.castShadow = golge; this.baglanti['avuc' + y].add(m); return m; }); /* yalnız vitrin duruşunda elde görünen alet (Ebru: biz ve tarak) */ this.ruhSayisi = ruhSayisi; this.takimAyarla(takim); this.lodSec(lod);
  }
  lodSec(l) { if (l === this.lod) return; this.lod = l; if (!this.aglar[l]) { const m = new THREE.SkinnedMesh(ajanGeometrisi(this.kimlik, l), this.mal); m.onBeforeShadow = () => yalnizKati(m.geometry); m.onAfterShadow = () => hepsi(m.geometry); m.bind(this.isk.iskelet, new THREE.Matrix4()); m.computeBoundingSphere = () => {}; m.boundingSphere = m.geometry.boundingSphere; m.castShadow = this._golge; m.receiveShadow = true; this.aglar[l] = m; this.kok.add(m); if (l < 3) { const on = new THREE.SkinnedMesh(m.geometry, this.onMal ||= onDerinlik(this.mal)); on.bind(this.isk.iskelet, new THREE.Matrix4()); on.computeBoundingSphere = () => {}; on.boundingSphere = m.boundingSphere; on.renderOrder = -1; on.raycast = () => {}; on.onBeforeRender = () => on.geometry.setDrawRange(0, this.u.uEr.value > 0 || this.u.uSolu.value > 0 ? 0 : on.geometry.userData.kati); /* çözülürken kapalı: delikten arkası görünmeli */ on.onAfterRender = () => hepsi(on.geometry); m.add(on); } } this.aglar.forEach((m, i) => { if (m) m.visible = i === l; }); if (this.silahAg && this.ornek !== false) this.silahAg.geometry = ornekSilah(Math.max(0, l - 1)); if (this.gorunmezlik) this._camla(); }
  mesafeyeGore(m) { this._oyun = true; if (m < LOD_UZAK[1]) yakinIste(this.kimlik); this.lodSec(m < LOD_YAKIN + (this.lod === 0 ? 1 : 0) && GEO[this.kimlik + '0'] ? 0 : m < LOD_UZAK[0] ? 1 : m < LOD_UZAK[1] ? 2 : 3); }
  takimAyarla(t) { this.takim = t; const e = t === 'dusman'; this.u.uT.value = TAKIM[t] || TAKIM.dost; this.u.uKenar.value = this.kenarGuc * (e ? 0.7 : 0.05); if (e && !this.hat) { this.hatMal = hatMalzemesi(this.u); this.hat = new THREE.SkinnedMesh(ajanGeometrisi(this.kimlik, Math.max(1, this.lod)), this.hatMal); this.hat.bind(this.isk.iskelet, new THREE.Matrix4()); this.hat.computeBoundingSphere = () => {}; { const h = this.hat; h.onBeforeRender = () => yalnizKati(h.geometry); h.onAfterRender = () => hepsi(h.geometry); } this.kok.add(this.hat); } if (this.hat) { this.hatMal.uniforms.uT.value = this.u.uT.value; this._hatSec(); } }
  // Vurgu yalnız düşmanda: ceset, görünmezlik ve ışınlanmada kapanır
  _hatSec() { const h = this.hat, e = this.takim === 'dusman' && !this.can.olu, g = this.u; g.uDus.value = e ? 1 : 0; if (!h) return; const G = this.aglar[Math.max(0, this.lod)]?.geometry; if (G && h.geometry !== G) h.geometry = G; h.boundingSphere = h.geometry.boundingSphere; h.visible = e && !!G && g.uSolu.value < 0.02 && g.uEr.value < 0.02; }
  // Oyunun kendi silahı: nesne orijini kabza, namlu -z; dayanak sol elin tuttuğu nokta
  silahKoy(nesne, { dayanak } = {}) { if (!this.silah) { this.silah = new THREE.Group(); this.kok.add(this.silah); } this.silah.clear(); this.ornek = false; if (nesne) this.silah.add(nesne); if (dayanak) this.can.dayanak.fromArray(dayanak); }
  oynat(ad) { if (this.bicimGor) { if (!/^(cek|sarjor|zipla)$/.test(ad)) this.bm[this.bicimGor].oynat(); return; } this.can.oynat(ad); }                 // 'cek' | 'ates' | 'sarjor' | 'at' | 'ulti' | 'zipla'
  vuruldu(x, z, guc = 1, { bolge, kalkan = false } = {}) { this.can.vuruldu(x, z, guc); if (this.bicimGor) this.bm[this.bicimGor].vuruldu(x, z, guc); this.u.uEr2.value.set(kalkan ? '#6fc4ff' : '#ffffff'); this.u.uFlas.value = kalkan ? 0.6 : 0.4; if (bolge) this.darbe(x, z, bolge, guc); } // darbenin geldiği yön (model uzayı)
  // Anlık irkilme (yalnız GÖRÜNTÜ): bir karede tepeye çıkar, ~0,15 sn'de söner. Vuruş kutuları bu kayma çıkarılarak hesaplanır (kutular), isabet kuralı değişmez.
  darbe(x, z, bolge = 'govde', guc = 1) { const L = Math.hypot(x, z) || 1, a = -z / L * guc, b = x / L * guc; this._darbeGeri(); this.dar = { t: 0, l: bolge === 'kafa' ? [['bas', 0.5 * a, 0.42 * b], ['boyun', 0.2 * a, 0.16 * b], ['gogus', 0.05 * a, 0.05 * b]] : bolge === 'bacak' ? [['gogus', -0.12 * a, 0.08 * b], ['bas', -0.08 * a, 0]] : [['gogus', 0.13 * a, 0.14 * b], ['boyun', -0.1 * a, 0.05 * b], ['bas', -0.14 * a, 0.06 * b]] }; this.darQ ||= [0, 1, 2].map(() => new THREE.Quaternion()); this._darbeKoy(0); }
  _darbeKoy(dt) { const D = this.dar; if (!D || this.bicimGor) return; D.t += dt; if (D.t > 0.45) { this.dar = null; return; } const e = D.t < 0.03 ? 1 : Math.exp(-(D.t - 0.03) * 13); D.l.forEach(([k, a, b], i) => { const q = this.kemik[k].quaternion; this.darQ[i].copy(q); q.multiply(_dq.setFromEuler(_de.set(a * e, 0, b * e))); }); D.ac = true; }
  _darbeGeri() { const D = this.dar; if (!D?.ac) return; D.ac = false; D.l.forEach(([k], i) => this.kemik[k].quaternion.copy(this.darQ[i])); }
  ol(yon = 'arka') { this._darbeGeri(); if (this.bicimAd || this.bicimGor) this.bicim(null, { aninda: true }); this.can.ol(yon); this.olumT = 0; } dirilt(sure = 1.5) { this._darbeGeri(); this.dar = null; this.can.dirilt(sure); this.isin = null; this.olumT = -1; this.u.uEr.value = 0; this.kok.visible = true; }
  // Yetenek duruşu: yuva 'c'|'q'|'e'|'x'|'pasif' (null: bırak), asama 'kusan'|'nisan'|'at'|'topluAt'|'etkin'. Döner {sure, birak} (sn).
  // 'at' bitince kendiliğinden: araç ve bıçaklar kuşanmaya, kalıcı ultiler 'etkin'e, ötekiler silaha döner.
  yetenekDurusu(yuva, asama = 'kusan', gerim = 0) { const o = this.can.akis.baslat(yuva, asama, gerim), T = yuva && yetenekBul(this.kimlik, yuva); if (T?.isin && asama === 'etkin') this.isinlan('cik', T.isin); return o; }
  // Buz heykeli (Omurgakıran E): true dondurur, false çözer. Donukken animasyonGuncelle çağrılmaya devam eder, beden kıpırdamaz.
  donmus(ac = true) { if (ac === !!this.can.akis.donuk) return; this.yetenekDurusu(ac ? 'e' : null, 'at'); }
  // Işınlanma: 'cik' çözülür, 'gir' toplanır, 'iptal' bulunduğu yerden geri sarar. bicim: 'golge'|'kristal'|'koz' ya da {v, renk, sure}
  isinlan(yon = 'cik', bicim) { const I = (typeof bicim === 'object' ? bicim : ISIN[bicim]) || this.isin?.I || ISIN.golge; this.isin = { I, hedef: yon === 'cik' ? 1 : 0, hiz: (yon === 'iptal' ? 1.6 : 1) / I.sure, k: this.isin ? this.isin.k : yon === 'gir' ? 1 : 0 }; if (yon === 'gir') this.isin.k = 1; this.u.uErV.value.fromArray(I.v); this.u.uErR.value.set(I.renk); return I.sure; }
  cozul(k) { this.isin = null; this.u.uErV.value.set(0, 0, 1, 0); this.u.uErR.value.set('#ffd9a0'); this.u.uEr.value = k; }                // 0-1 çözülerek yok olma
  // Görünmezlik (ortak): null | 'dost' (camsı siluet) | 'dusman' (görünmez, yakında hafif titreme)
  gorunmez(kip) { this.gorunmezlik = kip; if (!kip) { this._cam?.forEach((m) => (m.visible = false)); return; } this._camla(); }
  _camla() { if (!this.camMal) { this.camMal = camMalzemesi({ renk: this.bilgi.renk2 }); this.camMal.uniforms.uBk = this.u.uBk; this.camMal.uniforms.uEtek = this.u.uEtek; this.derMal = derinlikMalzemesi(this.camMal); this._cam = [this.derMal, this.camMal].map((mal, i) => { const m = new THREE.SkinnedMesh(this.aglar[this.lod].geometry, mal); m.bind(this.isk.iskelet, new THREE.Matrix4()); m.computeBoundingSphere = () => {}; m.boundingSphere = this.aglar[this.lod].geometry.boundingSphere; m.renderOrder = 4 + i; this.kok.add(m); return m; }); } this._cam.forEach((m) => { m.geometry = this.aglar[this.lod].geometry; m.boundingSphere = m.geometry.boundingSphere; m.visible = true; }); this.camMal.uniforms.uDusman.value = this.gorunmezlik === 'dusman' ? 1 : 0; }
  // Biçim değiştirme (Tebdil): 'kosucu' | 'izsuren' | 'gulle' | 'azman' | null (insan hâli); sim kimlikleri de olur ('kivilcim', 'izSuren'). Döner: dönüşüm süresi (sn).
  // Yarı yolda beden değişir (parlama + pul pul çözülüp toplanma + ölçek). aninda: geçişsiz. Biçimdeyken oynat('ates' ya da 'pence') o biçimin saldırısıdır; silah, eşya ve insan efekti gizlenir; ol() insan hâline döndürür.
  bicim(ad, { sure, aninda = false } = {}) {
    const h = bicimAdi(ad); if ((ad && !h) || h === (this.bicimAd || null)) return 0; const s = aninda ? 0 : sure ?? DONUSUM_SURE[h || this.bicimAd]; this.bicimAd = h; if (h) this.bicimHazirla(h); this.bd = { t: (this.bicimGor || null) === h ? s / 2 : 0, s }; if (!s) this._bicimDegis(); return s;
  }
  // Adsız çağrı dördünü önceden kurar (maç başında; ilk dönüşümde takılma olmasın)
  bicimHazirla(ad) { for (const k of ad ? [bicimAdi(ad)] : BICIMLER) if (!(this.bm ||= {})[k]) { const m = this.bm[k] = new BicimModeli(k, { mal: this.mal, lod: Math.max(this._oyun ? 1 : 0, this.lod), golge: this._golge, efekt: !!this.efekt }); m.kok.visible = false; this.kok.add(m.kok); } }
  _bicimDegis() { const y = this.bicimAd || null; if (y === (this.bicimGor || null)) return; this.bicimGor = y; for (const k in this.bm) this.bm[k].kok.visible = k === y; if (y) this.bm[y].s.sal = -1; else if (!this.can.olu) this.can.oynat('cek'); }
  _bicimKare(durum, dt) {
    const u = this.u, B = this.bd, kk = this.kemik.kok; let e = 0, ikinci = true;
    if (B) {
      B.t += dt; const k = B.s ? Math.min(1, B.t / B.s) : 1, son = k >= 1; ikinci = k >= 0.5; if (ikinci) this._bicimDegis(); e = 1 - Math.abs(2 * k - 1); e = e * e * (3 - 2 * e);
      if (!this.isin && !this.can.olu) { if (son) { u.uEr.value = 0; u.uErV.value.set(0, 0, 1, 0); } else { u.uErV.value.set(0.05, 0.1, 0.8, -0.35); u.uErR.value.set('#ff6cf0'); u.uEr.value = 0.62 * e; } }
      if (son) this.bd = null; else { u.uDur.value.set(1, 0.18, 0.85, 1.5 * e); u.uDurH.value = 16; u.uFlas.value = Math.max(u.uFlas.value, 0.9 * e * e); }
    }
    const a = this.bicimGor, sx = ikinci ? 1 - 0.45 * e : 1 - 0.3 * e, sy = ikinci ? 1 - 0.38 * e : 1 + 0.1 * e;
    if (!a) { if (this.bd || this._bk) { kk.scale.set(sx, sy, sx); kk.position.y *= sy; this._bk = !!this.bd; } if (this.bd && !ikinci && this.silah) this.silah.visible = false; if (this.efekt) this.efekt.ag.visible = true; return; }
    kk.scale.set(1, 1, 1); this._bk = true; const m = this.bm[a], C = this.baglanti; for (const g of this.aglar) if (g) g.visible = false; if (this.hat) this.hat.visible = false; if (this.silah) this.silah.visible = false; this.esya.kok.visible = false; if (this.efekt) this.efekt.ag.visible = false;
    m.kok.scale.set(sx * m.olc, sy * m.olc, sx * m.olc); m.lodSec(Math.max(this._oyun ? 1 : 0, this.lod)); m.guncelle(durum, dt); m.aglar[m.lod].visible = this._gor < 0.995; m.hatSec(this.hatMal, this.takim === 'dusman' && u.uSolu.value < 0.02 && u.uEr.value < 0.02);
    C.govde.position.copy(m.R.P.govde).multiplyScalar(m.olc); for (const y of ['L', 'R']) { const p = m.R.P['el' + y] ? 'el' + y : m.R.P['pati' + y] ? 'pati' + y : 'govde'; C['avuc' + y].position.copy(m.R.P[p]).multiplyScalar(m.olc); C['avuc' + y].quaternion.copy(m.R.Q[p]); }
  }
  // durum: animasyon.js guncelle açıklaması + yogunluk (0-1: yetenek kuşanık / ulti hazır)
  animasyonGuncelle(durum, dt) {
    // Donma: duruş 0,25 sn'de oturur, sonra beden, kumaş ve parçacıklar durur; buz ayaktan başa kapanır, çözülünce hızla çekilir
    const donuk = !this.can.olu && this.can.akis.donuk; this.buzT = donuk ? (this.buzT || 0) + dt : 0; const ub = this.u.uBuz; { const y = donuk ? 1 : 0.42 * this.can.et.yavas; ub.value += Math.max(-dt * 6, Math.min(dt * 4.5, y - ub.value)); } /* yavaşlatılmışken yalnız bacaklar buz tutar */ const kati = this.buzT > 0.25;
    { const k = this.kok; this.can.dunya(k.position.x, k.position.z, k.rotation.y, k.scale.x || 1); } // göz kırpma: 2-6 sn'de bir, ~0,16 sn; ölünce ve donunca kapalı kalmaya yakın
    this.kirT = (this.kirT ?? 1 + Math.random() * 3) - dt; if (this.kirT < -0.16) this.kirT = Math.random() < 0.15 ? 0.12 : 2 + Math.random() * 4; this.u.uKirp.value = this.can.olu ? Math.min(1, this.u.uKirp.value + dt * 3) : this.kirT < 0 ? Math.sin(Math.min(1, -this.kirT / 0.16) * Math.PI) ** 0.7 : 0;
    this._darbeGeri(); if (!kati) this.can.guncelle(durum, dt); this._darbeKoy(dt); this.saat += kati ? 0 : dt; const u = this.u, z = this.saat, h = 1 - Math.exp(-dt * 5); this._yog += (Math.max(durum.yogunluk ?? this.yogunluk, durum.suzulme ? 1.4 : 0, durum.kusanik || durum.harita ? 0.6 : 0, this.can.akis.asama ? (this.can.akis.yuva === 'x' ? 1 : 0.7) : 0, this.can.ulti) - this._yog) * h; this._gor += ((this.gorunmezlik ? 1 : 0) - this._gor) * (1 - Math.exp(-dt * 4)); if (this.gorunmezlik && this._gor > 0.985) this._gor = 1; if (!this.gorunmezlik && this._gor < 0.01) this._gor = 0;
    u.uZ.value = z; u.uY.value = this._yog; u.uRuz.value = Math.min(1.4, Math.hypot(durum.vx || 0, durum.vz || 0) / 5 + Math.abs(durum.vy || 0) * 0.1); u.uFlas.value = Math.max(0, u.uFlas.value - dt * 6); let s = this._gor; if (this.bilgi.tarz.silik && !this.can.olu && !this.can.akis.asama) { const p = (z * 0.13) % 1; s = Math.max(s, 0.62 * Math.max(0, 1 - Math.abs(p - 0.5) / 0.045)); } u.uSolu.value = s; u.uDagil.value = this.olumT >= 0 ? 0 : 0; if (this.olumT >= 0) this.olumT += dt;
    if (this.isin) { const I = this.isin; I.k = Math.max(0, Math.min(1, I.k + Math.sign(I.hedef - I.k) * Math.min(Math.abs(I.hedef - I.k), dt * I.hiz))); u.uEr.value = I.k; if (!I.hedef && I.k <= 0) { this.isin = null; u.uErV.value.set(0, 0, 1, 0); } }
    { let ad = null, m = 0; for (const k in DURUM) { const v = this.can.et[k] * DURUM[k][1]; if (v > m) { m = v; ad = k; } } if (ad && m > 0.01) { _renk.set(durum.durumRengi || DURUM[ad][0]); u.uDur.value.set(_renk.r, _renk.g, _renk.b, m); u.uDurH.value = DURUM[ad][2]; } else u.uDur.value.w = 0; }
    const C = this.can; this.esya.goster(C.akis, C.esP, C.esQ, dt, C.akis.T?.disKat || 1); const bs = C.olu ? 0 : this.bicakSayisi ?? (C.akis.asama && C.akis.T?.bicak ? 5 : 0); this.esya.bicaklar(C.el, bs, z, dt, C.fiske, C); this.esya.kok.visible = this._gor < 0.5 && u.uEr.value < 0.9; this.baglanti.govde.position.copy(this.kemik.kok.position); this.baglanti.govde.position.y += 0.12; for (const y of ['L', 'R']) { this.baglanti['avuc' + y].position.copy(C.el[y].p); this.baglanti['avuc' + y].quaternion.copy(C.el[y].q); } if (this.vEsya) for (const m of this.vEsya) m.visible = C.vit > 0.6 && !C.olu && !C.akis.asama && this._gor < 0.5;
    const g = s < 0.995; this.aglar[this.lod].visible = g; this._hatSec(); if (this.silah) { const w = this.silah; w.position.copy(this.can.silahP); w.quaternion.copy(this.can.silahQ); const k = Math.max(0.0001, this.can.silahGor); w.scale.setScalar(k); w.visible = k > 0.02 && (g || this.gorunmezlik === 'dost'); }
    if (this.bm || this.bd) this._bicimKare(durum, dt);
    if (this.camMal) { const c = this.camMal.uniforms; c.uZ.value = z; c.uRuz.value = u.uRuz.value; c.uY.value = this._yog; c.uG.value = this._gor; } if (durum.ruhSayisi !== undefined) this.ruhSayisi = durum.ruhSayisi; this.kok.updateMatrixWorld(true); { _ters.copy(this.kok.matrixWorld).invert(); const K = u.uBk.value; for (let i = 0; i < 8; i++) if (BK[i]) K[i].setFromMatrixPosition(this.kemik[BK[i]].matrixWorld).applyMatrix4(_ters); else K[i].set(0, -0.045, -0.15).applyMatrix4(this.kemik[BK[i - 1]].matrixWorld).applyMatrix4(_ters); u.uEtek.value += ((this.can.olu ? 0 : 1) - u.uEtek.value) * (1 - Math.exp(-dt * 12)); }
    if (this.bicimGor) this.bm[this.bicimGor].efektGuncelle(0.25, (1 - this._gor) * (1 - u.uEr.value));
    if (this.efekt) { const e = this.efekt.u; e.uRuh.value += (Math.max(0, Math.min(4, this.ruhSayisi)) - e.uRuh.value) * (1 - Math.exp(-dt * 6)); e.uAv.value.set(this.can.avuc.p.x, this.can.avuc.p.y, this.can.avuc.p.z, this.can.avuc.w); const ha = this.kimlik !== 'maresal' ? 1 : this._hrt = (this._hrt || 0) + ((/* kol haritası yalnız E ve X'te açılır */ this.can.akis.asama && /^[ex]$/.test(this.can.akis.yuva) ? 0.5 : 0) - (this._hrt || 0)) * (1 - Math.exp(-dt * 12)); if (this.kimlik === 'maresal' && !this.bicimGor) this.efekt.ag.visible = ha > 0.01; this.efekt.guncelle(this.kok, z, this._yog, ha * (1 - this._gor) * (1 - u.uEr.value) * (this.olumT >= 0 ? Math.max(0, 1 - this.olumT) : 1)); }
  }
  kutular(cikis) { if (this.dar?.ac) { this._darbeGeri(); const k = this.kutular(cikis); this._darbeKoy(0); this.kok.updateMatrixWorld(true); return k; } this.kok.updateMatrixWorld(true); if (cikis && (cikis.bicim || null) !== (this.bicimGor || null)) { cikis.length = 0; cikis.bicim = this.bicimGor; } if (this.bicimGor) return this.bm[this.bicimGor].kutular(cikis); return dunyaKapsulleri(this.kemik, cikis); }
  kutuGoster(ac) { const b = this.bicimGor || null; if (ac && (!this.kg || (this.kg.bicim || null) !== b)) { this.kg?.grup.removeFromParent(); this.kg = b ? kutuGorseli(this.bm[b].R.b, BICIM_KUTU[b], this.bm[b].R.bag) : kutuGorseli(this.kemik); this.kg.bicim = b; } return this.kg; }
  yokEt() { for (const k in this.bm) this.bm[k].yokEt();this.esya.yokEt(); this.mal.dispose(); this.onMal?.dispose(); this.hatMal?.dispose(); this.camMal?.dispose(); this.derMal?.dispose(); this.efekt?.ag.material.dispose(); this.isk.iskelet.dispose(); this.kok.removeFromParent(); }
}
export const ajanOlustur = (kimlik, secenek) => new Ajan(kimlik, secenek);
// Küçük Yoldaş: aynı modelin 0,55 ölçekli sade sürümü (düşük ayrıntı, gölgesiz, vücut efektsiz). Arayüzü ajanla birebir aynı; silahı silahKoy ile verilir.
export const YOLDAS_OLCEK = 0.55;
export function yoldasOlustur(kimlik = 'omurgakiran', { takim = 'dost', silah = true, lod = 2 } = {}) { const a = new Ajan(kimlik, { takim, lod, silah, efekt: false, golge: false }); a.kok.name = 'yoldas-' + kimlik; a.kok.scale.setScalar(YOLDAS_OLCEK); a.yoldas = true; a.mesafeyeGore = (m) => a.lodSec(m < LOD_UZAK[0] ? 2 : 3); return a; }
