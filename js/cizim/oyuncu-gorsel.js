// Karakter modellerini (js/ajan) sim oyuncusuna bağlar: dünyadaki gövde (kukla, yankı) ve birinci şahıs elleri.
import * as THREE from 'three';
import { ajanOlustur, yoldasOlustur, KADRO as MODEL_KADRO } from '../ajan/ajan.js';
import { KARAKTERLER as SIM_KADRO } from '../sim/yetenek/kadro.js';
import { elOlustur } from '../ajan/eller.js';
import { ElIsik } from '../ajan/el-isik.js';
import { dunyaSilahi } from './silah-model.js';
import { elRengi } from './eller.js';
import { bicimi, etkiBul, gorunmezMi } from '../sim/yetenek/durum-etkisi.js';
import { DURUM } from '../sim/yetenek/durum.js';
import { hatAcikMi, kayiyor, kosuyor } from '../sim/yetenek/cakin.js';
import { kazanYaniyor } from '../sim/yetenek/tunc.js';
import { siperMi } from '../sim/yetenek/siper.js';
import { kapiSirtta } from '../ajan/siper-kapi.js';
import { DurumSimge } from './durum-simge.js';
import { atmaSuresi } from '../ajan/yetenek.js';
import { DUGME } from '../sim/girdi.js';

// Oyuna yalnız kural tarafı (sim kadrosu) yazılmış karakterler girer; modeli hazır olan ötekiler galeride görünür
const KADRO = MODEL_KADRO.filter((k) => SIM_KADRO[k.kimlik]);
const golgeGeo = new THREE.CircleGeometry(0.4, 20).rotateX(-Math.PI / 2), golgeMal = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.34, depthWrite: false });
const dondur = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c - z * s, x * s + z * c]; }; // dünya yönü -> model uzayı

// Dost işareti: ad + aşağı ok. Ekranda hep aynı boyda, duvar arkasından da görünür; düşmana hiç kurulmaz.
function dostIsareti(ad) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80; const x = c.getContext('2d'); x.font = '600 30px "Segoe UI", system-ui, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = '#06202acc'; x.fillStyle = '#9fe9f2'; x.strokeText(ad, 128, 36, 240); x.fillText(ad, 128, 36, 240);
  x.beginPath(); x.moveTo(114, 50); x.lineTo(142, 50); x.lineTo(128, 68); x.closePath(); x.stroke(); x.fillStyle = '#4fe3e8'; x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, sizeAttenuation: false, fog: false, toneMapped: false })); s.scale.set(0.186, 0.058, 1); s.center.set(0.5, 0.1); s.renderOrder = 40; return s;
}

// Ulti silahı eldeyken atılan çanta (ultiyle): ana duruş rokette kalır, yalnız sol el atar
const ultiElde = (o, y) => !!o?.set?.[y]?.ultiyle && !!o.elde && o.elde !== y && !!o.set[o.elde]?.kusanincaHarca, cantaNo = (o) => { for (const y of ['C', 'Q', 'E']) if (o.set?.[y]?.ultiyle) return o.yuva?.[y]?.durum === DURUM.YENIDEN ? o.yuva[y].ornek || 1 : 0; return 0; };
const atilan = (o) => { for (const y of ['C', 'Q', 'E', 'X']) if (o.yuva?.[y]?.durum === DURUM.ATIYOR && !ikiBasis(o, y) && !ultiElde(o, y) && o.set[y].tur !== 'enerjiBicaklari') return y; return null; }, sagTik = (o) => !!((o.g?.d || 0) & DUGME.nisan); // gerilme evresi (atma süresi)
// İki basışlı yetenekler (Poyraz E, Vektör C Q E X): ilk basış çağırır / hazırlar ('topluAt'), ikinci basış atar ('at'). İkinci basış anı ve yönlendirme yetenek-bagla'dan gelir: o.ikinciGor {yuva}, o.gudumGor
const dolumu = (o) => { const e = etkiBul(o, 'boyaDoluyor'), t = e && o.set?.Q; return e ? Math.max(0.001, Math.min(1, (e.sure - e.kalan) / (t?.dolum || 1))) : 0; }; // Ebru'nun damlası: 0-1
const ikiBasis = (o, y) => { const t = o?.set?.[y]; return !!t && (t.tur === 'atilma' || t.bekle > 0); };
// Atılma konukta öbür oyuncular için olaydan bilinir (hy gelmez): o.atilmaGor {yon, bit}
const atiliyor = (o) => (!!o.hy.atilma && !o.hy.atilma.kay && !o.hy.atilma.kapi) || o.atilmaGor?.bit > performance.now(), atilmaYonu = (v, yaw) => { const [sag, geri] = dondur(v[0], v[v.length - 1], yaw); return [sag, -geri]; };
// Sarkaç: kordonda ('e') ya da duvarda ('pasif') asılı. hy.ip yoksa (konukta öbür oyuncu) etkilerden
const AKIM = { basincTopu: 'basincAkim', fenerTaramasi: 'fenerAkim' }, akiyor = (o) => !!(o?.canli && AKIM[o.set?.X?.tur] && o.elde === 'X' && etkiBul(o, AKIM[o.set.X.tur])), kazanda = (o) => !!(o?.canli && o.set?.E?.tur === 'kazanKalkisi' && (o.hy?.kz ? kazanYaniyor(o) : etkiBul(o, 'buharda'))); // Tunç: basınç akarken 'etkin' duruş; kalkışta silah elde kalır, yalnız sol el vanayı çeker
const ipKip = (o) => { if (!o?.canli || o.set?.E?.tur !== 'sarkac') return null; const k = o.hy?.ip; return (k ? k.a : etkiBul(o, 'sarkacta')) ? 'e' : (k ? k.b : etkiBul(o, 'asili')) ? 'pasif' : null; };
// Siper: kapı hamlesi ('q') ya da kalkık kapı ('e'). hy.kp yoksa (konukta öbür oyuncu) etkilerden
const kapisiGitti = (o) => o.hy?.kp?.kir > 0 || performance.now() - (o.kapiKirG ?? -1e9) < 500; // kırılan kapı inmez, yok olur
const ISIKSIZ = { asama: null };
const kapiDurus = (o) => (!o?.canli ? null : o.hy?.atilma?.kapi || etkiBul(o, 'hamlede') ? 'q' : (o.hy?.kp ? o.hy.kp.on : etkiBul(o, 'kapida')) ? 'e' : null);
const donusumSn = (o) => o.etkiler.find((e) => e.tur === 'donusum')?.sure;

// Kesici fiskesi: atan el savurur, dizi sürüyorsa öbür el aynı anda gerilir; esya hangi yandan eksileceğini öğrenir
function bicakFiske(F, esya, e) { const y = e.el === 'sol' ? 'L' : 'R'; F.basla(y, 'bicakAt'); esya.atan = y; if (e.toplu && e.kalan > 0 && e.sira < 2) F.basla(y === 'L' ? 'R' : 'L', 'bicakGer'); }
// k: {x,y,z,yaw,comel,can}; o: sim oyuncusu (yankıda null)
export class OyuncuGorseli {
  constructor(kimlik, takim, { silah = 'tufek', skin = 'nobetci', ad = '' } = {}) {
    this.kimlik = kimlik; this.a = ajanOlustur(kimlik, { takim, lod: 2, golge: false }); const s = dunyaSilahi(silah, skin); this.a.silahKoy(s.ag, { dayanak: s.dayanak }); this.silahAdi = silah; this.a.can.tekEl = silah === 'bicak'; if (kimlik === 'tebdil') this.a.bicimHazirla(); // ilk dönüşümde takılma olmasın
    this.kok = new THREE.Group(); this.golge = new THREE.Mesh(golgeGeo, golgeMal); this.golge.renderOrder = 1; this.kok.add(this.a.kok, this.golge); this.gorunur = true; this.olu = false; this.olumT = 0; this.kip = null; this.vx = this.vz = 0; this.kutuL = null;
    this.isaret = takim === 'dost' && ad ? dostIsareti(ad) : null; this.isaretAcik = true; this.a.can.cokKat = 0.45; /* oyunda yetenek pozu gövdeyi az çökertir: göz yüksekliği değişmediği için siperden haksız bakış olmasın */ if (this.isaret) this.kok.add(this.isaret);
  }
  silahSec(ad, skin = 'nobetci') { if (ad === this.silahAdi) return; this.silahAdi = ad; const s = dunyaSilahi(ad, skin); this.a.silahKoy(s.ag, { dayanak: s.dayanak }); this.a.can.tekEl = ad === 'bicak'; this.a.oynat('cek'); }
  // Yetenek duruşu: elde (kuşanma) ağdan herkese gelir; 'atildi' olayı atti() ile bırakmayı oynatır
  atti(yuva, alt = false, toplu = false) { if (this.olu) return; if (ultiElde(this.o, yuva)) return void this.a.can.fiske.basla('L', 'cantaAt'); const y = yuva.toLowerCase(); if (toplu || ikiBasis(this.o, yuva)) this.a.yetenekDurusu(y, 'topluAt'); else this.a.can.akis.cikti(y, alt); }
  // 'bicakAtildi': yalnız atan el fiske atar, öbürü o sırada gerilip sıradakini alır (sol, sağ, sol)
  bicakAt(e) { this.kesKal = e.kalan; if (!this.olu) bicakFiske(this.a.can.fiske, this.a.esya, e); }
  yetenekSur(o) {
    this.a.can.akis.dolum = dolumu(o);
    { const c = cantaNo(o); if (this.cantaO && c !== this.cantaO && !c && o.elde === 'X') this.a.can.fiske.bitir(); this.cantaO = c; }
    if (o.ikinciGor !== this.ikinciO) { this.ikinciO = o.ikinciGor; if (o.ikinciGor) this.a.yetenekDurusu(o.ikinciGor.yuva.toLowerCase(), 'at'); } this.a.can.akis.gudum = !!o.gudumGor;
    if (this.novaIs || o.donma || this.hat || this.ip) return; const A = this.a.can.akis, at = atilan(o), el = at || o.elde; if (at && this.atO !== at) { A.alt = sagTik(o); this.a.yetenekDurusu(at.toLowerCase(), 'at', atmaSuresi(this.kimlik, at)); } this.atO = at;
    if (el) { if (!at && this.elO !== el && !(A.hizli && A.yuva === el.toLowerCase())) this.a.yetenekDurusu(el.toLowerCase(), 'kusan'); this.elO = el; if (o.yuva?.[el]) this.a.bicakSayisi = o.set[el].tur === 'enerjiBicaklari' ? o.yuva[el].kalan || this.kesKal || null : null; }
    else { this.elO = null; this.kesKal = 0; if (A.asama && !A.hizli && A.yuva !== 'pasif' && !o.hy.capa && !(o.hy.atilma && !o.hy.atilma.kay)) this.a.yetenekDurusu(null); }
  }
  // Bıçak savurma (biçimdeyken pençe). Ağ olayı ağır / sıra bilgisini taşımıyorsa hafif savurmalar sırayla oynar
  pence(agir = false, no = this.savurNo = (this.savurNo ?? -1) + 1, vurusta = true) { if (this.a.bicimGor) this.a.oynat('pence'); else if (!this.olu) this.a.can.savur(!!agir, no, vurusta); }
  yerlestir(k) { this.a.kok.position.set(k.x, k.y, k.z); this.a.kok.rotation.y = k.yaw; this.golge.position.set(k.x, k.y + 0.025, k.z); }
  // Host: ekranda olmasa da duruş yürür (hep), çünkü misafirin mermisi bu duruşa göre sayılır. Bayat duruş (sekme gizli, yeni kurulmuş model) kutu vermez.
  canliKutular(k) { return !this.olu && performance.now() - (this.canT || -1e9) < 250 ? this.kutular(k) : null; }
  // Gerçek duruştan vuruş kapsülleri (dizi biçiminde)
  kutular(k) { this.yerlestir(k); this.kutuL = this.a.kutular(this.kutuL || []); return this.kutuL.map((q) => ({ bolge: q.bolge, a: q.a.toArray(), b: q.b.toArray(), r: q.r })); }
  vuruldu(k, v, guc = 1, ek) { const [x, z] = dondur(-v[0], -v[2], k.yaw); this.a.vuruldu(x, z, guc, ek); }
  // Beden merminin gittiği yöne yığılır: düşüş 'arka' / 'on' seçilir, gövde kalan açı kadar döner ve darbe kadar kayar
  ol(k, v, ceset = true, { kafa = false, guc = 0.5 } = {}) {
    const [x, z] = v ? dondur(-v[0], -v[2], k.yaw) : [0, -1], h = v ? Math.hypot(v[0], v[2]) : 0; this.dus = null; if (h > 0.05) { const s = z < 0 ? 1 : -1, y = Math.atan2(v[0] * s, v[2] * s) - k.yaw; this.dus = { don: Math.atan2(Math.sin(y), Math.cos(y)), x: v[0] / h * (0.12 + 0.2 * guc), z: v[2] / h * (0.12 + 0.2 * guc) }; } this.olu = true; this.olumT = 0; this.ceset = ceset; this.a.gorunmez(null); this.kip = null; this.a.ol(z < 0 ? 'arka' : 'on'); if (v) this.a.darbe(x, z, kafa ? 'kafa' : 'govde', kafa ? 1.7 : 1.3 + guc); }
  // Nova başında: diz çöküp aygıta uzanır (is: 'kurma' | 'cozme' | null)
  nova(is) { if (is === (this.novaIs || null)) return; this.novaIs = is; this.a.yetenekDurusu(is ? (is === 'kurma' ? 'nova' : 'novaCoz') : null, 'kusan'); }
  dirilt() { this.olu = false; this.novaIs = this.elO = this.atO = null; this.dus = null; this.a.cozul(0); this.a.dirilt(0); this.ox = undefined; }
  guncelle(dt, k, o, uzak, nisan = 0) {
    this.yerlestir(k); if (this.olu && this.dus) { const f = Math.min(1, (this.olumT + dt) / 0.42), e = 1 - (1 - f) ** 3, K = this.a.kok; K.rotation.y += this.dus.don * e; K.position.x += this.dus.x * e; K.position.z += this.dus.z * e; } if (this.ox === undefined) { this.ox = k.x; this.oy = k.y; this.oz = k.z; }
    if (dt > 0) { const x = (k.x - this.ox) / dt, y = (k.y - this.oy) / dt, z = (k.z - this.oz) / dt, h = 1 - Math.exp(-dt * 16), at = Math.hypot(x, z) > 40; this.vx += ((at ? 0 : x) - this.vx) * h; this.vz += ((at ? 0 : z) - this.vz) * h; this.vy = at ? 0 : y; this.ox = k.x; this.oy = k.y; this.oz = k.z; }
    if (this.olu) { this.olumT += dt; const son = this.ceset ? 2.7 : 0.7, c = Math.max(0, Math.min(1, (this.olumT - son) / 0.6)); if (c > 0) this.a.cozul(c); }
    if (o && !this.olu && this.kimlik === 'tebdil') this.a.bicim(bicimi(o), { sure: donusumSn(o) });
    const gor = this.gorunur && !o?.tepe && !(this.olu && this.olumT > (this.ceset ? 3.35 : 1.35)); this.a.donmus(!!o?.donma); this.a.kok.visible = gor; if (this.isaret) { this.isaret.visible = this.isaretAcik && !this.olu && !o?.tepe; /* gövde duvar arkasında çizilmese de işaret görünür */ this.isaret.position.set(k.x, k.y + 2.02 - 0.55 * (k.comel || 0), k.z); } if (o) (this.simge ||= new DurumSimge(this.kok)).guncelle(dt, k, o, gor && !this.olu); this.golge.visible = gor && !this.olu && (!o || o.h.yerde) && !this.kip; if (!gor && !this.a.bd && !this.hep) { this.a.can.akis.ilerle(dt); return; } /* görünmezken yetenek akışı yürür, görününce yarıdan sürmez */ this.canT = performance.now(); // görünmese de dönüşüm tamamlanır (vuruş kutuları biçimden gelir)
    this.a.mesafeyeGore(uzak); const [sag, geri] = dondur(this.vx, this.vz, k.yaw), v = { vx: sag, vz: -geri, vy: this.vy || 0, comel: k.comel || 0, yerde: o ? o.h.yerde : true, nisan }; this.yerCom = v.yerde ? v.comel : Math.min(this.yerCom ?? 0, v.comel); v.cekik = v.yerde ? 0 : 0.52 * (v.comel - this.yerCom); /* havada çekilen ayak (m); ağdan gelmediği için çömelme artışından bulunur */
    if (o) {
      const kip = o.canli && gorunmezMi(o) ? (o.takim === 1 || o.takim === 'dost' ? 'dost' : 'dusman') : null; if (kip !== this.kip) { this.kip = kip; this.a.gorunmez(kip); }
      Object.assign(v, { suzulme: o.hy.suzuluyor, kay: kayiyor(o) || (o.kayBit > performance.now() && k.comel > 0.25 && o.h.yerde) /* konukta öbür oyuncunun hy'si gelmez: olaydan */, kosu: kosuyor(o) || !!etkiBul(o, 'simsek'), atilma: atiliyor(o), atilmaYon: o.atilmaGor && atilmaYonu(o.atilmaGor.yon, k.yaw), savrulma: !!o.hy.cekim, ruhSayisi: o.ruh, kilit: !!etkiBul(o, 'askida') || !!etkiBul(o, 'boyaBagi'), korluk: o.etkiler.some((e) => e.tur === 'kor') ? 1 : 0, sersem: o.etkiler.some((e) => e.tur === 'sersem'), yavas: o.etkiler.some((e) => e.tur === 'yavas' && e.anahtar !== 'basinc'), agir: o.etkiler.some((e) => e.tur === 'yavas' && e.anahtar === 'basinc') /* buhar akımı: ağır yürür ama buz tutmaz */, yaniyor: o.etkiler.some((e) => e.tur === 'yanma'), iyilesme: o.etkiler.some((e) => e.tur === 'iyilesme') });
    }
    if (o?.set?.X?.tur === 'canliHat') { const h = !this.olu && hatAcikMi(o); if (h !== !!this.hat) { this.hat = h; this.a.yetenekDurusu(h ? 'x' : null, 'etkin'); } }
    if (AKIM[o?.set?.X?.tur]) { const h = !this.olu && akiyor(o); if (h !== !!this.hat) { this.hat = h; this.a.yetenekDurusu(h || o.elde === 'X' ? 'x' : null, h ? 'etkin' : 'nisan'); } const k = !this.olu && kazanda(o); if (k && !this.kazanO && !o.elde) this.a.can.fiske.basla('L', 'vana'); this.kazanO = k; }
    if (o?.set?.E?.tur === 'sarkac') { const ip = this.olu ? null : ipKip(o); if (ip !== (this.ip || null)) { this.ip = ip; this.a.yetenekDurusu(ip, 'etkin'); } }
    if (siperMi(o)) { const ip = this.olu || this.novaIs ? null : kapiDurus(o); kapiSirtta(this.a, !ip && (this.olu || !kapisiGitti(o))); /* eldeyken ya da kırıkken sırtta yok */ if (ip !== (this.ip || null)) { const y = ip || this.ip; this.ip = ip; if (!ip && kapisiGitti(o)) this.a.yetenekDurusu(null); else this.a.yetenekDurusu(y, ip ? 'etkin' : 'topluAt'); } } // Siper: kapı kalkık ya da hamlede; inerken 'topluAt'
    { const ks = !!v.kosu && !v.kay; this.kayT = v.kay ? 0 : (this.kayT ?? 9) + dt; if (ks && !this.kosuO && !this.olu && this.kayT > 0.6 && this.kimlik === 'cakin') this.a.yetenekDurusu('e', 'topluAt'); this.kosuO = ks; } // Çakın: koşuya kalkış anı (kaymadan koşuya dönerken oynamaz)
    if (o?.kapiSars !== this.kapiS) { this.kapiS = o.kapiSars; if (!this.olu) this.a.can.vuruldu(0, -1, 0.42); } // eldeki kapıya giren mermi bedeni geri iter
    this.o = o; if (o && !this.olu && o.canli !== false) this.yetenekSur(o);
    this.a.animasyonGuncelle(v, dt);
  }
  yokEt() { this.simge?.yokEt(); this.a.yokEt(); if (this.isaret) { this.isaret.material.map.dispose(); this.isaret.material.dispose(); } this.kok.removeFromParent(); }
}

// Küçük Yoldaş: sahibinin silahını taşıyan 0,55 ölçekli gövde. n: w.yoldaslar kaydı
export class YoldasGorseli {
  constructor(kimlik, takim) { this.a = yoldasOlustur(kimlik, { takim, silah: false }); this.kok = new THREE.Group(); this.golge = new THREE.Mesh(golgeGeo, golgeMal); this.golge.scale.setScalar(0.55); this.golge.renderOrder = 1; this.kok.add(this.a.kok, this.golge); this.vx = this.vz = 0; this.silahSec('tabanca'); }
  silahSec(ad) { if (ad === this.silahAdi) return; this.silahAdi = ad; const s = dunyaSilahi(ad, 'nobetci'); this.a.silahKoy(s.ag, { dayanak: s.dayanak }); }
  ates() { this.a.oynat('ates'); }
  guncelle(dt, n, silah = 'tabanca', uzak = 0) { // yer kare kare yumuşatılır (sim ve ağ basamakları görünmesin)
    if (!this.y || Math.hypot(n.x - this.y.x, n.y - this.y.y, n.z - this.y.z) > 2) this.y = { x: n.x, y: n.y, z: n.z, yaw: n.yaw }; const y = this.y, h = 1 - Math.exp(-dt * 22), x0 = y.x, z0 = y.z, d = Math.atan2(Math.sin(n.yaw - y.yaw), Math.cos(n.yaw - y.yaw)); y.x += (n.x - y.x) * h; y.y += (n.y - y.y) * h; y.z += (n.z - y.z) * h; y.yaw += d * h;
    if (dt > 0) { this.vx += ((y.x - x0) / dt - this.vx) * h; this.vz += ((y.z - z0) / dt - this.vz) * h; } this.silahSec(silah); this.a.kok.position.set(y.x, y.y, y.z); this.a.kok.rotation.y = y.yaw; this.golge.position.set(y.x, y.y + 0.025, y.z);
    this.a.mesafeyeGore(uzak); const [sag, geri] = dondur(this.vx, this.vz, y.yaw); this.a.animasyonGuncelle({ vx: sag, vz: -geri, vy: 0, comel: 0, yerde: n.yerde !== false, nisan: n.pitch || 0 }, dt);
  }
  yokEt() { this.a.yokEt(); this.kok.removeFromParent(); }
}

// Birinci şahıs: silah elde.js'te, yetenek kullanırken karakterin kendi elleri görünür
// Silah tutan eldiven: karakter renginin koyu, soluk kumaş tonu (parlak plastik değil)
const elTonu = (h) => { const c = new THREE.Color(h), t = {}; c.getHSL(t); return '#' + c.setHSL(t.h, t.s * 0.32, Math.min(0.24, t.l * 0.4)).getHexString(); };
export class BirinciSahis {
  constructor(sahneOn, elde) { this.sahne = sahneOn; this.elde = elde; this.m = null; this.kimlik = null; this.onceki = null; this.gT = 9; this.gor = false; this.isik = new ElIsik(); sahneOn.add(this.isik.kok); }
  sec(kimlik) { if (this.kimlik === kimlik) return; this.m?.yokEt(); this.kimlik = kimlik; this.m = elOlustur(kimlik, { takim: 'dost' }); this.m.silahKoy(null); this.m.kok.visible = false; if (kimlik === 'tebdil') this.m.bicimHazirla(); this.sahne.add(this.m.kok); const b = KADRO.find((k) => k.kimlik === kimlik); if (b) elRengi(elTonu(b.renk), elTonu(b.renk2), b.kimlik); this.onceki = null; }
  durus(yuva, asama, alt = false) { this.m?.yetenekDurusu(yuva, asama); if (this.m) this.m.akis.alt = alt; } // alt: sağ tık atışı, alttan bırakma pozu
  atti(yuva, alt = false) { if (!this.m) return; if (ultiElde(this.o, yuva)) return void this.m.fiske.basla('L', 'cantaAt'); const y = yuva.toLowerCase(), A = this.m.akis; if (this.o?.set?.[yuva]?.ultiyle) { this.m.yetenekDurusu(y, 'at'); A.t = A.bir; this.hemen = true; return; } /* çanta basışla aynı anda elden çıkar: el bırakma duruşunda belirir */ if (ikiBasis(this.o, yuva)) return void this.durus(y, 'topluAt'); if (A.yuva !== y) this.m.yetenekDurusu(y, 'at'); A.cikti(y, alt); }
  bicakAt(e) { if (!this.m) return; bicakFiske(this.m.fiske, this.m.esya, e); if (!e.kalan) this.durus('x', 'topluAt'); }
  birak() { this.m?.fiske.bitir(); this.m?.yetenekDurusu(null); this.m?.bicim(null, { aninda: true }); }
  pence() { if (this.m?.bicimGor) this.m.pence(); }
  // elde.guncelle'den SONRA çağrılır; true: yetenek elleri görünüyor (silah gizli)
  guncelle(dt, o, sallanti, nova = null) { // nova: 'kurma' | 'cozme' sürerken eller aygıttadır
    if (!this.m) return false; this.o = o; { const k = kazanda(o); if (k && !this.kazanO && !o.elde) this.m.fiske.basla('L', 'vana'); this.kazanO = k; } { const A = this.m.akis; A.dolum = dolumu(o); A.gudum = !!o.gudumGor; if (o.ikinciGor !== this.ikinciO) { this.ikinciO = o.ikinciGor; if (o.ikinciGor) this.durus(o.ikinciGor.yuva.toLowerCase(), 'at'); } if (A.hizli && o.silah?.atistan < 0.06 && (A.asama === 'topluAt' ? A.T.cagriSure : A.t > A.bir && A.T.yonlu)) this.m.yetenekDurusu(null); /* ateş edilirse el silaha döner */ }
    if (nova !== (this.nova || null)) { this.nova = nova; if (nova) this.durus(nova === 'kurma' ? 'nova' : 'novaCoz', 'kusan'); else this.m.yetenekDurusu(null); } { const at = atilan(o); if (at && this.atO !== at) { this.m.yetenekDurusu(at.toLowerCase(), 'at', atmaSuresi(this.kimlik, at)); this.m.akis.alt = sagTik(o); } this.atO = at; } const c = cantaNo(o), patladi = this.cantaO && !c; this.cantaO = c; const s = o.elde && o.yuva[o.elde], a = this.m.akis.asama;
    if (s) { const y = o.elde.toLowerCase(), n = s.durum === DURUM.NISAN ? 'nisan' : s.durum === DURUM.KUSANIYOR ? 'kusan' : null; const hat = hatAcikMi(o) || akiyor(o); if (hat) { if (this.onceki !== 'hat') this.durus('x', 'etkin'); this.onceki = 'hat'; } else if (n && this.onceki !== y + n) { if (n === 'nisan' || a !== 'kusan') this.durus(y, n); this.onceki = y + n; } this.m.bicakSayisi = o.set[o.elde].tur === 'enerjiBicaklari' ? s.kalan : null; if (patladi && o.elde === 'X' && o.set.X.kusanincaHarca && n) { if (this.m.akis.yuva !== 'x') this.durus('x', 'nisan'); this.m.hazirOl(); this.gT = this.sT = 9; } /* çanta patladı: roket o karede omuzda ve ateşe hazır */ }
    else if (o.donma) { this.m.bicakSayisi = null; if (!a) this.durus('e', 'at'); this.onceki = null; } // donma: poz süre boyunca tutulur
    else if (kosuyor(o) && !nova) { this.m.bicakSayisi = null; if (this.m.akis.yuva !== 'e' || a !== 'etkin') this.durus('e', 'etkin'); this.onceki = null; } // Çakın koşarken silah iner, kollar çalışır
    else if (ipKip(o) && !nova) { this.m.bicakSayisi = null; const y = ipKip(o); if (this.m.akis.yuva !== y || a !== 'etkin') this.durus(y, 'etkin'); this.onceki = null; } // Sarkaç asılıyken iki el kordonda
    else if (siperMi(o) && kapiDurus(o) && !nova) { this.m.bicakSayisi = null; const y = kapiDurus(o); if (this.m.akis.yuva !== y || a !== 'etkin') this.durus(y, 'etkin'); this.onceki = null; this.kapiO = y; } // Siper: hamlede kapı iki elde; kaldırınca sol elde, sağda tabanca
    else if (this.kapiO) { if (kapisiGitti(o)) this.m.yetenekDurusu(null); else this.durus(this.kapiO, 'topluAt'); this.kapiO = null; this.onceki = null; }
    else { this.m.bicakSayisi = this.m.akis.yuva === 'x' && this.m.akis.T?.bicak ? 0 : null; if (a && !nova && a !== 'at' && a !== 'topluAt' && (!o.hy.atilma || o.hy.atilma.kay) && !o.hy.capa) this.m.yetenekDurusu(null); this.onceki = null; }
    if (o.kapiSars !== this.kapiS) { this.kapiS = o.kapiSars; if (kapiDurus(o)) this.m.tep = 1.3; }
    if (this.kimlik === 'tebdil') this.m.bicim(bicimi(o), { sure: donusumSn(o) }); const g = !!s || !!this.m.akis.asama || !!this.m.bicimGor || !!this.m.bd; this.gT += dt; if (g !== this.gor) { this.gor = g; this.gT = 0; if (g && !this.m.kok.visible) { if (this.hemen) this.m.guncelle({}, 0, true); else this.m.guncelle({ poz: 'alt' }, 0, true); this.m.kok.position.y = 0; } } this.hemen = false;
    this.m.guncelle({ poz: g ? 'tut' : 'alt', sallanti, yogunluk: 0.3 }, dt); this.isik.guncelle(this.kimlik === 'siper' ? ISIKSIZ : this.m.akis, /* meşe kapı ışımaz */ this.kimlik, this.m.esyaYer, this.m.esya.g, dt, this.m.ikiEl ? this.m.esyaYer2 : null); this.m.kok.visible = g || this.gT < 0.12; if (!g) this.m.kok.position.y -= dt * 2.6; else { const b = this.m.bicimGor, y = b === 'kosucu' ? 0.1 : b === 'izsuren' ? 0.05 : 0; this.m.kok.position.y += (y - this.m.kok.position.y) * (1 - Math.exp(-dt * 12)); } /* biçim elleri göstergelerin üstünde kalsın */ // geçiş: silah 0,12 sn'de iner, yetenek bitince 0,2 sn'de alttan kalkar (atış hazırlığını geciktirmez, yalnız görüntü)
    { const yan = !!this.m.akis.T?.silahli && !!this.m.akis.asama, gs = g && !yan; this.elde.tekEl = yan; this.sT = (this.sT ?? 9) + dt; if (gs !== this.gs) { this.gs = gs; this.sT = 0; } } { const g = this.gs, e = this.elde.kok, t = this.sT, k = g ? Math.min(1, t / 0.12) ** 2 : Math.max(0, 1 - t / 0.2) ** 2; e.position.y = -0.3 * k; e.rotation.x = -0.35 * k; { const kz = !!kazanda(o) && !g; this.kzT = kz ? (this.kzT ?? 0) + dt : undefined; this.kzG = (this.kzG || 0) + ((kz ? 1 : 0) - (this.kzG || 0)) * (1 - Math.exp(-dt * (kz ? 16 : 8))); const w = this.kzG; if (w > 0.004) { const q = this.kzT ?? 9, v = 0.35 + 0.65 * Math.exp(-q * 5), z = this.kzS = (this.kzS || 0) + dt; e.position.y -= (0.022 + 0.05 * Math.exp(-q * 6)) * w; e.rotation.x -= (0.03 + 0.12 * Math.exp(-q * 6)) * w; e.position.x += 0.0032 * Math.sin(z * 71) * v * w; e.position.y += 0.0036 * Math.sin(z * 58 + 1) * v * w; e.rotation.z += 0.012 * Math.sin(z * 47) * v * w; } } /* Tunç: kazan iterken silah hafif iner, omuz titrer; ateş açık kalır */ if (g && t >= 0.12) e.visible = false; } return g;
  }
}
export { KADRO, bicimi };
