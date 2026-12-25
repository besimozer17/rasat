// Oyunun ısınma listesi: neyin ne zaman hazırlanacağı. Motoru isinma.js, yakın örgü işçisi orgu-isci.js.
import * as THREE from 'three';
import { ajanOlustur, ajanGeometrisi, geometriKoy, geometriVar, yakinIsciKoy } from '../ajan/ajan.js';
import { esyaGeo, YETENEK } from '../ajan/yetenek.js';
import { SILAHLAR } from '../sim/silah-veri.js';
import { dunyaSilahi, silahModeli, yerModeli } from './silah-model.js';
import { simgeDokulari } from './durum-simge.js';
import { parlama } from '../yefekt/parlama.js';
import { Isinma } from './isinma.js';
import { OrguIscisi } from './orgu-isci.js';
import { varsayilanGezinme } from '../sim/gezinme.js';
import * as V from '../sim/harita-veri.js';

export class OyunIsinmasi {
  // skin(ad): oyuncunun o silahtaki görünümü · yefekt: efekt motoru · elde: birinci şahıs silahı
  constructor({ sahne, yefekt, elde, skin }) {
    Object.assign(this, { sahne, yefekt, elde, skin }); this.i = new Isinma(sahne.r); this.isci = new OrguIscisi(); this.istenen = new Set(); this.yer = new THREE.MeshBasicMaterial(); this.yerGeo = new THREE.PlaneGeometry(1, 1);
    yakinIsciKoy((k) => { if (!this.isci.calisir) return false; if (!this.istenen.has(k)) { this.istenen.add(k); this.i.ekle(() => this.yakinKur(k), true); } return true; });
  }
  get bos() { return this.i.bos; }
  get ozet() { return { ...this.i.ozet, isci: this.isci.calisir }; }
  kare(ms) { this.i.kare(ms); }
  bitir(enCok, ilerle) { return this.i.bitir(enCok, ilerle); }
  *dunya(kokler) { yield* this.i.hazirla(this.sahne.dunya, this.sahne.kam, kokler); }
  *on(kokler) { yield* this.i.hazirla(this.sahne.on, this.sahne.onKam, kokler); }

  // Yakın örgü: işçiden gelir, ekran kartına yüklenir, ancak ondan sonra oyuna verilir
  *yakinKur(k) {
    if (geometriVar(k, 0)) return; let g = null; yield this.isci.iste(k, 0).then((q) => { g = q; }); if (geometriVar(k, 0)) return;
    if (!g) g = ajanGeometrisi(k, 0); const m = new THREE.Mesh(g, this.yer); this.i.ciz([m], this.sahne.dunya, this.sahne.kam, []); geometriKoy(k, 0, g);
  }
  *esyalar(kimlik, sev) { for (const T of Object.values(YETENEK[kimlik] || {})) for (const ad of new Set([T?.esya, T?.esyaEl, T?.arac, T?.arac && T.arac + 'Bos', T?.kirik])) if (ad && ad !== 'kure') { try { esyaGeo(ad, sev); } catch { /* bu adla ayrı örgü yok */ } yield; } }

  // Sayfa açılınca bir kez, menüde
  taban() { this.i.ekle(() => this._taban()); }
  *_taban() {
    yield* this.dunya(); yield* this.on(); yield* this.on(this.elde.isit()); parlama.isit(this.sahne.r, this.yefekt); yield;
    const d = simgeDokulari(); yield new Promise((f) => setTimeout(f, 150)); for (const t of d) { this.sahne.r.initTexture(t); yield; }
    { const a = this.tutucu = ajanOlustur('poyraz', { takim: 'dusman', lod: 3, golge: false }); a.gorunmez('dost'); const o = { transparent: true, depthWrite: false, toneMapped: false }; a.kok.add(new THREE.Sprite(new THREE.SpriteMaterial({ ...o, map: d[0], sizeAttenuation: false, fog: false })), new THREE.Mesh(this.yerGeo, new THREE.MeshBasicMaterial(o))); a.kok.updateMatrixWorld(true); yield; yield* this.dunya([a.kok]); } // görünmezlik camı, dost işareti, durum halkası: birer örnek hep yaşar, programları silinmez
    for (const ad of Object.keys(SILAHLAR)) { const l = [dunyaSilahi(ad, 'nobetci').ag]; yield; for (const s of new Set(['nobetci', this.skin(ad) || 'nobetci'])) { l.push(yerModeli(ad, s)); yield; } yield* this.dunya(l); const m = silahModeli(ad, this.skin(ad) || 'nobetci'); yield; yield* this.on([m.kok]); }
  }
  harita() { this.i.ekle(() => this.dunya(), true); }
  // Karakter seçilince: birinci şahıs eller + (Tebdil) kendi gövdesinin biçimleri ve İz Süren'in yol ızgarası. elBekler: eller hazır olana dek menü arkasında çizilmez
  eller(m, govde = null) { this.elBekler = m; this.i.ekle(() => this._eller(m, govde)); }
  *_eller(m, govde) {
    try { if (m?.kok.parent) { yield* this.esyalar(m.kimlik, 0); yield* this.on([m.kok]); } } finally { if (this.elBekler === m) this.elBekler = null; }
    if (govde?.kok.parent) yield* this.govde(govde); if (m?.kimlik === 'tebdil' && m.kok.parent) { varsayilanGezinme(null, V); yield; }
  }
  // Maçtaki kişiler (OyuncuGorseli): her uzaklık örgüsü, eşyaları ve malzemeleri
  mac(kisiler) { const l = [...kisiler]; for (const k of new Set(l.map((g) => g.kimlik))) if (this.isci.calisir && !geometriVar(k, 0)) this.isci.iste(k, 0); this.i.ekle(() => this._mac(l)); }
  *_mac(l) {
    const yasar = (g) => !!g.kok.parent; yield* this.dunya();
    for (const g of l) { if (!yasar(g)) continue; for (const s of [3, 2, 1]) { ajanGeometrisi(g.kimlik, s); yield; } yield* this.esyalar(g.kimlik, 2); }
    for (const g of l) { if (!yasar(g)) continue; yield* this.yakinKur(g.kimlik); this.katlar(g.a); yield; yield* this.govde(g); }
  }
  *govde(g) { for (const k in g.a.bm || {}) for (const s of [3, 2, 1]) { if (!g.kok.parent) return; this.katlar(g.a.bm[k], [s]); yield; } yield* this.dunya([g.kok]); }
  katlar(a, l = [0, 1, 2, 3]) { const eski = a.lod; for (const s of l) a.lodSec(s); a.lodSec(eski); }
}
