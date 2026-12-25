// YETENEK DÜNYASI: oyuncular, mermiler, alanlar, robotlar. Sabit 60 Hz adım, belirlenimci (aynı tohum + aynı girdi = aynı sonuç).
//
// Kullanım (host): const w = new YetenekDunyasi({ harita: new Dunya(parcalar), ...haritaArayuzu(V), tohum });
//   w.oyuncuEkle({ no, takim, karakter, h: hareketDurumu(...) });  w.adim(new Map([[no, girdi]])) -> olaylar
// Ana sim kendi döngüsünü kullanacaksa adim() yerine: once(girdiler) -> her oyuncu için hareket(o) -> sonra() -> olaylar.
// Silah hasarı hasarUygula() üzerinden geçmelidir (geri dönüş, ulti puanı, leşle yenilenme orada).
import { ADIM, HAREKET } from '../ayar.js';
import { DUGME, girdi } from '../girdi.js';
import { boy, hareketDurumu } from '../hareket.js';
import { rastgele, karma } from '../rastgele.js';
import { hasarVer, isinKapsul, vurusKutulari } from '../silah.js';
import { KatmanliDunya, KisiKatmani, ayir, doluMu, kisiFoto } from './carpisma-ek.js';
import { DURUM, YUVALAR, bosa, iade, lesSay, guduyor, mesgulMu, puanEkle, rauntSifirla, satinAl, yonlendiriyor, yuvaKur } from './durum.js';
import { ETKI, etkiBul, etkiSil, etkiVer, etkilerAdim, gorunmezMi, kisit, sabitMi } from './durum-etkisi.js';
import { alanBitir, alanlarAdim, gorusKesik, kristalKir } from './alan.js';
import { cekimBitir, govde, hareketYetenekKur, hareketliAdim } from './hareket-yetenek.js';
import { bakis, gecerliYer, govdeSigar, goz, guvenliYer } from './hedefleme.js';
import { istekleriCikar } from './girdi.js';
import { AZAMI_CAN, azamiCan, setKur } from './kadro.js';
import { HILE_YOK } from '../hile.js';
import { OlayKuyrugu } from './olaylar.js';
import { kopyaKaldir, kopyalarAdim, robotKaldir, robotlarAdim } from './robot.js';
import { omurgaAdim, omurgaDurumu, omurgaLes, omurgaOldu, omurgaRauntBasi, omurgaRauntSonu, tepeGorusu, yoldasKaldir, yoldaslarAdim } from './omurgakiran.js';
import { bicimBitir, izYolu, susturmaYeri, tebdilAdim, tebdilOldu, tebdilRauntBasi } from './tebdil.js';
import { cakinMi, cakinOldu, cakinRauntBasi, kosuEsitle, kosuOlayi } from './cakin.js';
import { kulOldu, tutsuAdim, tutsuOlum, tutsuRauntBasi, tutsuRauntSonu, yaraYaz } from './tutsu.js';
import { silahIsabeti, yildirayAdim, yildirayRauntBasi } from './yildiray.js';
import { kordonEsle, kordonHak, kordonKes, kordonRauntBasi, kordonRauntSonu, kordonTakildi } from './sarkac.js';
import { basincKes, derinYanki, kazanEsle, kazanHak, kazanOlayi, kazanSogut, tuncRauntBasi } from './tunc.js';
import { hamleVur, kanatHasar, siperEsle, siperRauntBasi, takimGozu } from './siper.js';
import { damlaKes, ebruRauntBasi, perdePayi, sezgiAdim } from './ebru.js';
import { MERCEK_BOY, fenerRauntBasi, mercekBitir, taramaAdim, taramaKes } from './fener.js';
import { baslangicRuhu, mezarBitir, olumIsle, ruhlarAdim } from './ruh.js';
import { panelVur, kapiHasar, kapiTusu, kapilarAdim, kapilariKur } from '../kapi.js';
import { hazirTemizle, iptalEt, istekIsle, mermiSonu, mermilerAdim, yuvaBirak, yuvalarAdim } from './yetenekler.js';
import { birim, derece, fark, uzaklik } from './vektor.js';

const IYI_DURMA = 1; // hasar alınca iyileşme kaç saniye duraklar (bizim: kaynak yalnız 'kısa süre' der)
const HAREKET_TURU = { atilma: 'atilma', simsekAdimi: 'atilma', kapiHamlesi: 'atilma', boyaSuzulus: 'atilma', hareketCapasi: 'capa' }; // yetenek türü -> hy alanı

export class YetenekDunyasi {
  constructor({ harita, yurunur = null, sinir = null, gezinme = null, kapiVeri = [], tohum = 1, dusmeHasari = true }) {
    Object.assign(this, { carp: new KatmanliDunya(harita), yurunur, sinir, gezinme, kapiVeri, tohum, dusmeHasari });
    this.n = 0; this.sayac = 0; this.hile = HILE_YOK; /* js/sim/hile.js; Raunt yazar, Mac.kapat geri alır */ this.kilitli = false; // kilitli: alım evresi. Yetenekler kullanılır; bariyer aşılmaz, rakibe etki ve kimseye hasar geçmez
    this.oyuncular = new Map(); this.kuyruk = new OlayKuyrugu(); this.nesneler = [];
    this.carp.yurunur = yurunur; // Sarkaç'ın tırmanışı: konuk tahmini de çatıyı aynı yerden bilir
    this.temizle();
  }
  temizle() { this.mermiler = []; this.alanlar = []; this.robotlar = []; this.kopyalar = []; this.golgeler = []; this.olumler = []; this.ruhlar = []; this.hayaletler = []; this.sutunlar = []; this.yoldaslar = []; this.kirmalar = []; this.sonGorulen = []; this.vurulanlar = new Set(); this.yaralar = new Map(); this.erisim = null; this.carp.ek.length = 0; this.nova = null; /* yerdeki / kurulu Nova; Raunt yazar */ kapilariKur(this); }
  mermiKir(m) { mermiSonu(this, m, 'kirildi'); const o = this.oyuncu(m.sahip); if (o?.ayna?.mermi === m.no) this.aynaBitir(o, 'kirildi'); }
  alanKir(a, neden = 'kirildi') { alanBitir(this, a, neden); }

  // --- küçük yardımcılar
  yeniNo() { return ++this.sayac; }
  tohumla(no) { return karma(this.tohum, no); }
  rast(no) { return rastgele(this.tohumla(no)); }
  olay(tip, veri) { return this.kuyruk.ekle(this.n, tip, veri); }
  oyuncu(no) { return this.oyuncular.get(no); }

  oyuncuEkle({ no, takim, karakter = 'ozel', set, h = hareketDurumu(), can = AZAMI_CAN, kalkan = 50, silahHiz = 5.4 }) {
    if (!Number.isInteger(no) || no <= 0 || this.oyuncular.has(no)) throw new Error('Geçersiz ya da kullanılan oyuncu numarası: ' + no);
    const o = {
      no, takim, karakter, set: setKur(set || karakter), h, yaw: 0, pitch: 0, oncekiYaw: 0, can, kalkan, canli: true, silahHiz,
      yuva: {}, elde: null, tetikBekle: false, hy: hareketYetenekKur(), etkiler: [], g: girdi(), oncekiD: 0, istekler: [], geri: null, ayna: null,
      dirildi: false, diriliyor: null, sonYer: { x: h.x, y: h.y, z: h.z }, atesIyi: {}, uzakEl: 0, uzakIs: null, belirT: 0, iyiDur: 0, spikeIslemde: false, gorunmezdi: false,
      ruh: 0, gecici: 0, geciciT: 0, geciciSonme: 0, mezar: null, tepe: null, donma: null, omurga: null, bicim: null,
    }; fenerRauntBasi(o);
    o.ruh = baslangicRuhu(o); cakinRauntBasi(o); tutsuRauntBasi(o); yildirayRauntBasi(o); kordonRauntBasi(o); tuncRauntBasi(o); siperRauntBasi(o); ebruRauntBasi(o);
    for (const y of YUVALAR) if (o.set[y]) o.yuva[y] = yuvaKur(y, o.set[y]);
    this.oyuncular.set(no, o);
    return o;
  }

  // --- adım
  istek(no, i) { const o = this.oyuncu(no); return o ? istekIsle(this, o, i) : { ok: false }; }

  once(girdiler) {
    this.n++; if (this.hile.yetenek) this.hepsiniDoldur();
    for (const o of this.oyuncular.values()) {
      const g = girdiler.get(o.no) || o.g; // girdi gelmediyse sonuncusu sürer
      o.g = g; o.oncekiYaw = o.yaw; o.yaw = g.yaw; o.pitch = g.pitch;
      if (!(g.d & DUGME.ates)) o.tetikBekle = false;
      kapiTusu(this, o, g); // düğme: yetenek F'lerinden önce
      for (const i of istekleriCikar(o, g)) istekIsle(this, o, i);
      yuvalarAdim(this, o);
    }
    this.fotoCek();
  }
  canlilar() { return [...this.oyuncular.values()].filter((o) => o.canli && !o.tepe) /* yerde gövdesi olanlar */.sort((a, b) => a.no - b.no); }
  fotoCek() { this.foto = this.canlilar().map(kisiFoto); this.fotoN = this.n; } // adım başındaki konumlar: çarpışma sıradan bağımsız
  // Hareket dünyası: harita + kristal + öbür canlı oyuncular (dost, düşman, görünmez)
  kisiDunyasi(d, ...haric) { if (this.fotoN !== this.n) this.fotoCek(); return new KisiKatmani(this.carp, this.foto, d, haric); }
  hareket(o) {
    kosuEsitle(this, o); kordonHak(o); kazanHak(o); const hm = o.hy.atilma?.kapi ? o.hy.atilma : null, yerdeydi = o.h.yerde, ses = etkiBul(o, 'kivilcim')?.sesMenzil, kd = etkiBul(o, 'gulle') || hm ? new KisiKatmani(this.carp, [], o.h, []) /* gülle ve kapı hamlesi oyuncuya takılmaz, çarpıp savurur */ : this.kisiDunyasi(o.h, o.no), l = hareketliAdim(o, o.g, kd, o.silahHiz), yer = { oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z };
    if (o.canli && o.h.yerde && !kd.uzerinde(o.h)) o.sonYer = { x: o.h.x, y: o.h.y, z: o.h.z };
    if (yerdeydi && !o.h.yerde && o.h.vy > 0 && etkiBul(o, 'yavas')?.agir) this.olay('kristalAdim', yer); // kristalde zıplamak da ses çıkarır
    for (const e of l) {
      if (e.tip === 'adim') { this.olay('ayakSesi', ses ? { ...yer, menzil: ses } : yer); if (etkiBul(o, 'yavas')) this.olay('kristalAdim', yer); }
      else if (e.tip === 'inis') { if (e.hasar > 0 && o.set.pasif?.dusmez) this.olay('agirInis', yer); else if (this.dusmeHasari && e.hasar > 0) this.hasarUygula(o.no, e.hasar, { tur: 'dusme' }); }
      else if (e.tip === 'cekimBitti') this.cekimSonu(o, e);
      else if (e.tip === 'kosuBasladi' || e.tip === 'kosuBitti' || e.tip === 'kaymaBasladi') kosuOlayi(this, o, e);
      else if (e.tip === 'ipTakildi') { kordonTakildi(o); if (o.elde) iptalEt(this, o, o.yuva[o.elde], o.set[o.elde]); }
      else if (e.tip === 'ipIade') { const s = o.yuva.E; s.hak = Math.min(o.set.E.hak, s.hak + 1); }
      else if (e.tip === 'kapiKalkti') { if (o.elde) iptalEt(this, o, o.yuva[o.elde], o.set[o.elde]); }
      else if (e.tip === 'kazanDoldu') kazanOlayi(this, o, e);
      else if (e.tip === 'hareketBitti') { this.olay('hareketBitti', { oyuncu: o.no, tur: e.tur, carpti: e.carpti }); if (e.tur === 'gulle') bicimBitir(this, o, 'duvar'); }
    }
    if (hm) hamleVur(this, o, hm, l.some((e) => e.tip === 'hareketBitti' && e.carpti));
    return l;
  }
  // Konumu hareket() dışında hesaplanan oyuncu (antrenman kuklası): istenen k.x, k.z duvar, kristal ve oyuncu çarpışmasından
  // geçirilip k'ye geri yazılır. o.h henüz eski konumdayken çağrılır.
  elleTasi(o, k) { const q = { x: k.x, z: k.z, vx: 0, vz: 0 }; this.kisiDunyasi(o.h, o.no).it(q, HAREKET.yaricap, k.y + HAREKET.basamak, k.y + boy(o.h)); k.x = q.x; k.z = q.z; }
  cekimSonu(o, e) {
    this.olay('hareketBitti', { oyuncu: o.no, tur: 'cekim', carpti: e.carpti });
    if (e.carpti) this.etkiVer(o, 'sersem', e.cekim.sersem, {}, e.cekim);
  }
  sonra() {
    ayir(this.canlilar(), this.carp, sabitMi); kordonEsle(this); kazanEsle(this); siperEsle(this);
    for (const o of this.oyuncular.values()) {
      if (o.canli && o.hy.cekim && !o.hy.cekim.yumusak) this.oyuncuCarpismasi(o);
      for (const y of YUVALAR) { // hareketi biten ya da dış etkiyle kesilen yetenek yuvasını bırakır
        const t = o.set[y], a = HAREKET_TURU[t?.tur];
        if (!a || o.hy[a] || o.yuva[y].durum !== DURUM.ETKIN) continue;
        if (t.silahAcma) o.hy.silahT = t.silahAcma;
        yuvaBirak(this, o.no, y, o.yuva[y].ornek);
      }
    }
    mermilerAdim(this); alanlarAdim(this); robotlarAdim(this); yoldaslarAdim(this); kopyalarAdim(this); ruhlarAdim(this);
    for (const o of this.oyuncular.values()) {
      if (o.belirT > 0) o.belirT = Math.max(0, o.belirT - ADIM);
      if (o.canli) etkilerAdim(o, ADIM, (e) => this.olay('etkiBitti', { oyuncu: o.no, tur: e.tur, anahtar: e.anahtar }), (e, n) => this.iyilesti(o, e, n));
      this.aynaAdim(o); this.dirilisAdim(o);
      if (o.geri && (o.geri.kalan -= ADIM) <= 1e-9) this.geriDon(o, 'sure');
      const g = o.canli && gorunmezMi(o);
      if (g !== o.gorunmezdi) { o.gorunmezdi = g; this.olay('gorunurlukDegisti', { oyuncu: o.no, gorunmez: g }); }
    }
    kapilarAdim(this); omurgaAdim(this); yildirayAdim(this); tebdilAdim(this); tutsuAdim(this); sezgiAdim(this); taramaAdim(this);
    for (const g of [...this.golgeler]) if (g.bekle > 0) { if ((g.bekle -= ADIM) <= 1e-9) this.golgeAc(g); } else if ((g.kalan -= ADIM) <= 1e-9) this.golgeBitir(g, 'tamam');
    if (this.hile.yetenek) this.hepsiniDoldur(); return this.kuyruk.bosalt();
  }
  // Hile: hak, bekleme ve ulti puanı hiç eksilmez. Sürmekte olan yuvaya dokunmaz (pil: cakin.js kosuAdim)
  hepsiniDoldur() {
    for (const o of this.oyuncular.values()) {
      for (const y of YUVALAR) { const s = o.yuva[y], t = o.set[y]; if (!s) continue; if (t.hak) { s.hak = t.hak; s.tavan = Math.max(s.tavan, t.hak); } if (t.ulti) s.puan = t.ulti; s.bekleme = 0; s.oldurme = 0; if (s.durum === DURUM.BEKLEME || s.durum === DURUM.DEVRE_DISI) bosa(s, t); }
      if (o.set.pasif?.id === 'ruhHasadi') o.ruh = o.set.pasif.azami;
    }
  }
  adim(girdiler = new Map()) { this.once(girdiler); for (const o of [...this.oyuncular.values()]) this.hareket(o); return this.sonra(); }

  oyuncuCarpismasi(o) { // çekilirken başka oyuncuya çarpan sersemler
    const c = o.hy.cekim, v = birim([c.x - o.h.x, 0, c.z - o.h.z]);
    for (const h of this.oyuncular.values()) {
      const fx = h.h.x - o.h.x, fz = h.h.z - o.h.z;
      if (h === o || !h.canli || h.tepe || Math.hypot(fx, fz) > 0.72 || Math.abs(h.h.y - o.h.y) > 1.6 || fx * v[0] + fz * v[2] <= 0) continue;
      const l = []; cekimBitir(o, true, l); this.cekimSonu(o, l[0]); return;
    }
  }

  // --- etkiler, can
  etkiVer(o, tur, sure, veri = {}, kaynak = {}) {
    if (!o.canli || o.tepe) return null; // tepedekinin gövdesi yerde değil
    if (this.kilitli && kaynak.sahip && this.oyuncu(kaynak.sahip)?.takim !== o.takim) return null; // alım evresinde bariyerin ötesine etki geçmez
    const r = etkiVer(o, tur, sure, veri);
    if (tur === 'bastirilmis') { if (o.elde) iptalEt(this, o, o.yuva[o.elde], o.set[o.elde]); hazirTemizle(this, o); }
    if (tur === 'kirik' && r.yeni && o.elde) iptalEt(this, o, o.yuva[o.elde], o.set[o.elde]); // Ebru X: eldeki düşer, hazırda bekleyenler ve süren etkiler durur
    if (r.yeni) this.olay('etkiBasladi', { oyuncu: o.no, tur, sure: r.etki.kalan, siddet: veri.siddet ?? null, kaynak: kaynak.sahip ?? null, ornek: kaynak.ornek ?? kaynak.no ?? null });
    return r.etki;
  }
  etkiKaldir(o, tur) { for (const e of etkiSil(o, tur)) this.olay('etkiBitti', { oyuncu: o.no, tur, anahtar: e.anahtar }); }
  iyilesti(o, e, n) { // her karede değil, 5 can biriktikçe bildirilir
    if (e.kok) o.atesIyi[e.kok] = (o.atesIyi[e.kok] || 0) + n;
    e.bildir = (e.bildir || 0) + n;
    if (e.bildir >= 5 || e.kalanCan <= 1e-6 || (!e.tasma && o.can + 1e-6 >= azamiCan(o))) { this.olay('iyilesti', { oyuncu: o.no, miktar: e.bildir, can: o.can, gecici: o.gecici }); e.bildir = 0; }
  }

  // Bütün hasarın tek kapısı. b: {kaynak, ornek, tur, bolge, tekSefer, zirhsiz, yoldas (Küçük Yoldaş'ın vuruşu)}. tekSefer: aynı örnek aynı oyuncuya bir kez vurur.
  // Yalnız kafa hilesi: mermi de yetenek de yalnız kafaya değince işler. Nova ve düşme hep öldürür; yalnız bıçak da açıksa bıçak sayılır.
  kafaDisi(b) { const t = b.tur || 'silah'; return this.hile.kafa && b.bolge !== 'kafa' && t !== 'spike' && t !== 'dusme' && !(t === 'silah' && this.hile.bicak); }
  hasarUygula(no, miktar, b = {}) {
    const o = this.oyuncu(no), bos = { verilen: 0, oldu: false };
    if (!o?.canli || !(miktar > 0) || (this.kilitli && b.tur !== 'dusme') || this.kafaDisi(b) || (kisit(o).hasarAlmaz && !(o.donma && b.tur === 'spike'))) return bos; // Nova patlaması donmuşu korumaz
    if (b.tekSefer) { const k = b.ornek + ':' + no; if (this.vurulanlar.has(k)) return bos; this.vurulanlar.add(k); }
    miktar *= kisit(o).hasarCarpan * perdePayi(this, o, b); o.iyiDur = IYI_DURMA;
    const emilen = Math.min(o.gecici, miktar), once = o.can + o.kalkan; o.gecici -= emilen; // geçici kalkan önce ve tamamen emer
    const r = miktar > emilen ? hasarVer(o, miktar - emilen, b) : { oldu: false }, verilen = emilen + once - o.can - o.kalkan, gizli = etkiBul(o, 'gorunmez');
    this.olay('hasar', { oyuncu: no, miktar: verilen, can: o.can, kalkan: o.kalkan, gecici: o.gecici, kaynak: b.kaynak ?? 0, tur: b.tur || 'silah', bolge: b.bolge || null, ornek: b.ornek ?? null });
    if (b.kaynak) { yaraYaz(this, no, b.kaynak); if (!b.tur || b.tur === 'silah') { silahIsabeti(this, o, b); derinYanki(this, o, b); } }
    if (gizli) o.belirT = gizli.hasarBelirme;
    if (!r.oldu) return { verilen, oldu: false };
    if (o.geri) { this.geriDon(o, 'olum'); return { verilen, oldu: false, geriDondu: true }; }
    this.oldur(o, b);
    return { verilen, oldu: true };
  }
  oldur(o, b) {
    damlaKes(this, o);
    hazirTemizle(this, o);
    o.canli = false; o.can = 0; o.elde = null; o.etkiler = []; o.hy = hareketYetenekKur(); o.belirT = 0; o.spikeIslemde = false; o.gecici = 0;
    mezarBitir(this, o, 'olum');
    if (o.ayna) this.aynaBitir(o, 'olum');
    for (const g of this.golgeler.filter((q) => q.sahip === o.no)) this.golgeBitir(g, 'iptal'); // geçiş hazırlığında vuruldu
    omurgaOldu(this, o); tebdilOldu(this, o); cakinOldu(this, o); basincKes(this, o, 'olum'); taramaKes(this, o, 'olum'); tutsuOlum(this, o, b);
    for (const m of this.mermiler) if (m.sahip === o.no && !m.bitti && (m.bekleyen || m.son === 'canta')) mermiSonu(this, m, 'kirildi');
    for (const y of YUVALAR) { const s = o.yuva[y]; if (s && mesgulMu(s) && o.set[y].tur !== 'aynaKirigi') bosa(s, o.set[y]); } // ayna raunt boyu yerinde kalır
    this.olay('oldu', { oyuncu: o.no, kaynak: b.kaynak ?? 0, tur: b.tur || 'silah', ...o.sonYer });
    olumIsle(this, o);
    this.ultiOlay(o.no, 'olum');
    const k = this.oyuncu(b.kaynak);
    if (!k || k.takim === o.takim) return;
    if (b.tur !== 'omurgaKiran') this.ultiOlay(k.no, 'oldurme'); // ultinin öldürdükleri puan vermez
    omurgaLes(this, k, b);
    if (b.yoldas) return; // Yoldaş'ın öldürmesi imzayı yenilemez
    for (const y of YUVALAR) if (k.yuva[y] && lesSay(k.yuva[y], k.set[y])) this.olay('hakYenilendi', { oyuncu: k.no, yuva: y, hak: k.yuva[y].hak });
  }
  // neden: 'oldurme' | 'olum' | 'kurma' | 'cozme' | 'kure' (ilk ikisi hasarUygula'dan kendiliğinden gelir)
  ultiOlay(no, neden) { const o = this.oyuncu(no); if (o?.yuva.X && puanEkle(o.yuva.X, o.set.X, neden)) this.olay('ultiHazir', { oyuncu: no }); }

  // --- yer değiştirme
  // İstenen yer; duvar içi ya da (o verilirse) başka oyuncuyla doluysa en yakın boş yer. Duvarın arkasına kaydırmaz.
  bosYer(p, o = null) {
    const l = o ? this.canlilar().filter((q) => q !== o).map(kisiFoto) : [], uygun = (x, y, z) => gecerliYer(this, x, y, z) && !doluMu(l, x, y, z);
    if (!doluMu(l, ...p) && (o ? govdeSigar(this, ...p) : gecerliYer(this, ...p))) return p;
    for (let r = 0.35; r <= 4.2; r += 0.35) for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r, t = this.carp.zemin(x, z, 0.3, p[1] + 0.5);
      if (t && uygun(x, t.y, z) && this.carp.goruyor([p[0], p[1] + 0.9, p[2]], [x, t.y + 0.9, z])) return [x, t.y, z];
    }
    return guvenliYer(this, ...p);
  }
  isinla(o, p, tur) {
    p = this.bosYer(p, o);
    const h = o.h, nereden = [h.x, h.y, h.z];
    h.x = p[0]; h.y = p[1]; h.z = p[2]; h.vx = h.vy = h.vz = 0; h.yerde = true; h.tepeY = p[1]; h.gozSapma = 0; o.hy = hareketYetenekKur();
    for (const tur of ['dugumlu', 'dolandi', 'boyaBagi']) if (etkiBul(o, tur)) this.etkiKaldir(o, tur); // ışınlanan, kordondan sıyrılır
    o.sonYer = { x: h.x, y: h.y, z: h.z };
    this.olay('isinlandi', { oyuncu: o.no, tur, nereden, nereye: [...p] });
  }
  geriDon(o, neden) {
    const g = o.geri; o.geri = null; o.etkiler = o.etkiler.filter((e) => ETKI[e.tur].hazirlik); o.can = g.can; o.kalkan = g.kalkan; o.gecici = 0; o.belirT = 0; o.spikeIslemde = false;
    if (o.ayna) this.aynaBitir(o, 'donus');
    if (o.elde) { bosa(o.yuva[o.elde], o.set[o.elde]); o.elde = null; }
    for (const s of this.golgeler.filter((q) => q.sahip === o.no)) this.golgeBitir(s, 'iptal');
    this.isinla(o, this.bosYer([g.x, g.y, g.z]), 'geriDonus');
    this.etkiVer(o, 'birlesme', g.birlesme, {}, { sahip: o.no }); yuvaBirak(this, o.no, g.yuva, g.ornek);
    this.olay('geriDondu', { oyuncu: o.no, neden, yaw: g.yaw, pitch: g.pitch, can: o.can, kalkan: o.kalkan });
  }
  golgeKur(o, s, t, p) {
    const g = { no: this.yeniNo(), sahip: o.no, takim: o.takim, x: p[0], y: p[1], z: p[2], can: t.golgeCan, r: t.golgeR, bekle: t.hazirlik, kalan: t.sure, yuva: s.yuva, ornek: s.ornek };
    this.golgeler.push(g); this.etkiVer(o, 'gecis', t.hazirlik + 0.1, {}, { sahip: o.no }); // hazırlıkta yerinde ve vurulabilir
  }
  golgeAc(g) { // hazırlık bitti: gövde gölgeye geçer, varış yerindeki gölge vurulabilir
    const o = this.oyuncu(g.sahip); g.bekle = 0; this.etkiVer(o, 'golgede', g.kalan + 0.1, {}, { sahip: o.no });
    this.olay('golgeOlustu', { golge: g.no, oyuncu: o.no, x: g.x, y: g.y, z: g.z, sure: g.kalan });
  }
  golgeBitir(g, neden) { // neden: tamam | iptal | kirildi | dolu
    if (!g || !this.golgeler.includes(g)) return;
    this.golgeler.splice(this.golgeler.indexOf(g), 1);
    const o = this.oyuncu(g.sahip); for (const tur of ['gecis', 'golgede']) if (etkiSil(o, tur).length) this.olay('etkiBitti', { oyuncu: o.no, tur, anahtar: '' });
    if (neden === 'tamam' && !gecerliYer(this, g.x, g.y, g.z)) neden = 'dolu'; // hedefte sonradan duvar çıktı
    if (neden === 'tamam') this.isinla(o, [g.x, g.y, g.z], 'harita');
    this.olay('golgeKalkti', { golge: g.no, oyuncu: o.no, neden }); yuvaBirak(this, o.no, g.yuva, g.ornek);
  }
  dirilisAdim(o) {
    if (!o.diriliyor || (o.diriliyor.kalan -= ADIM) > 1e-9) return;
    const d = o.diriliyor; Object.assign(o, { diriliyor: null, dirildi: d.kul ? o.dirildi : true, canli: true, can: d.can * azamiCan(o) / AZAMI_CAN, kalkan: 0, etkiler: [] });
    kristalKir(this, o.sonYer.x, o.sonYer.y, o.sonYer.z, HAREKET.yaricap); // üstüne kurulmuş duvar dirileni sıkıştıramaz
    this.isinla(o, this.bosYer([o.sonYer.x, o.sonYer.y, o.sonYer.z]), 'dirilis');
    this.olay('dirildi', { oyuncu: o.no, sahip: d.sahip, x: o.h.x, y: o.h.y, z: o.h.z, ...(d.kul ? { kul: true } : {}) }); if (d.kul) kulOldu(this, o, d.kul);
  }

  // --- ayna kırığı: sahibi süre boyunca o noktadan bakar, gördüğü düşmanlar işaretlenir
  aynaAdim(o) {
    if (!o.ayna) return;
    const m = this.mermiler.find((q) => q.no === o.ayna.mermi && !q.bitti);
    if (!m) { this.aynaBitir(o, 'kirildi'); return; }
    const t = m.t.bakis, p = [m.x + m.nx * 0.1, m.y + m.ny * 0.1, m.z + m.nz * 0.1], v = bakis(o);
    for (const h of this.oyuncular.values()) {
      if (!h.canli || h.tepe || h.takim === o.takim || gorunmezMi(h)) continue;
      const g = govde(h.h); if (uzaklik(p, g) > t.menzil || derece(birim(fark(g, p)), v) > t.koni) continue;
      if (this.gorusAcik(p, g) || this.gorusAcik(p, goz(h))) this.etkiVer(h, 'isaretli', t.isaretSure, { anahtar: o.takim }, { sahip: o.no, no: m.no });
    }
    if ((o.ayna.kalan -= ADIM) <= 1e-9) this.aynaBitir(o, 'sure');
  }
  aynaBitir(o, neden) {
    const a = o.ayna; if (!a) return;
    o.ayna = null;
    if (etkiSil(o, 'aynada').length) this.olay('etkiBitti', { oyuncu: o.no, tur: 'aynada', anahtar: '' });
    this.olay('aynaBakis', { oyuncu: o.no, acik: false, neden });
    const m = this.mermiler.find((q) => q.no === a.mermi); if (m) mermiSonu(this, m, 'kirildi'); // bir kez kullanılır
    yuvaBirak(this, o.no, a.yuva, a.ornek);
  }

  // --- vurulabilen nesneler (n: iç kayıt)
  vurulabilirler() {
    const l = [];
    for (const m of this.mermiler) if (!m.bitti && m.can > 0) l.push({ no: m.no, tur: m.son, takim: m.takim, x: m.x, y: m.y, z: m.z, r: 0.18, n: m });
    for (const r of this.robotlar) if (!r.bitti) l.push({ no: r.no, tur: 'robot', takim: r.takim, x: r.x, y: r.y + 0.3, z: r.z, r: 0.32, n: r });
    for (const k of this.kopyalar) if (!k.bitti) l.push({ no: k.no, tur: 'kopya', takim: k.takim, x: k.x, y: k.y + 0.9, z: k.z, r: 0.4, n: k });
    for (const n of this.yoldaslar) if (!n.bitti) l.push({ no: n.no, tur: 'yoldas', takim: n.takim, x: n.x, y: n.y + n.t.boy / 2, z: n.z, r: 0.27, n });
    for (const g of this.golgeler) if (!(g.bekle > 0)) l.push({ no: g.no, tur: 'golge', takim: g.takim, x: g.x, y: g.y + 1, z: g.z, r: g.r, n: g });
    for (const a of this.alanlar) if (a.tur === 'mercek' && !a.bitti) l.push({ no: a.no, tur: 'mercek', takim: a.takim, x: a.x, y: a.y + MERCEK_BOY, z: a.z, r: 0.3, n: a });
    return l;
  }
  // Silah ışını nesneye çarpıyor mu: {no, t} | null. Yalnız karşı takımın nesneleri.
  isinNesne(o, v, azami, takim) {
    let en = null;
    for (const n of this.vurulabilirler()) {
      if (n.takim === takim) continue;
      const boyu = n.tur === 'golge' ? 0.6 : n.tur === 'yoldas' ? 0.25 : 0, alt = n.tur === 'mercek' ? 0.95 : boyu /* sehpası da vurulur */, kutular = n.tur === 'kopya' ? vurusKutulari(n.n) : [{ a: [n.x, n.y - alt, n.z], b: [n.x, n.y + boyu, n.z], r: n.r }];
      for (const k of kutular) { const t = isinKapsul(o, v, k.a, k.b, k.r); if (t !== null && t < (en ? en.t : azami)) en = { no: n.no, t }; }
    }
    return en;
  }
  nesneHasar(no, miktar, kaynak = 0) {
    const v = this.vurulabilirler().find((q) => q.no === no); if (!v || !(miktar > 0) || this.oyuncu(kaynak)?.takim === v.takim) return false;
    v.n.can -= miktar; if (v.n.can > 0) { if (v.tur === 'yoldas') this.olay('yoldasHasar', { yoldas: no, sahip: v.n.sahip, kaynak, can: v.n.can }); return false; }
    this.olay('nesneKirildi', { nesne: no, tur: v.tur, kaynak, x: v.x, y: v.y, z: v.z });
    if (v.tur === 'robot') robotKaldir(this, v.n, 'kirildi');
    else if (v.tur === 'yoldas') yoldasKaldir(this, v.n, 'kirildi');
    else if (v.tur === 'kopya') kopyaKaldir(this, v.n, 'kirildi');
    else if (v.tur === 'golge') this.golgeBitir(v.n, 'kirildi');
    else if (v.tur === 'mercek') mercekBitir(this, v.n, 'kirildi');
    else { const o = this.oyuncu(v.n.sahip); mermiSonu(this, v.n, 'kirildi'); if (o.ayna?.mermi === no) this.aynaBitir(o, 'kirildi'); }
    return true;
  }
  takimGozu(takim) { return takimGozu(this, takim); } // Siper'in kapıları: kendi takımının mermisini geçirir, karşı takımınkini keser
  kordonKes(a, v, u, takim, pay, atis) { if (atis?.sarjor && !pay) panelVur(this,a,v,u); return kordonKes(this, a, v, u, takim, pay, atis); } // Sarkaç'ın kordonları: mermi ve bıçak yolu üstündekileri keser, durmaz
  // Kristal parçası: ana sim'in ışını 'alan' taşıyan bir parçaya çarpınca çağrılır
  parcaHasar(p, miktar) {
    if (p.kanat) return kanatHasar(this, p.kanat, miktar); // elde kalkık kapı
    if (p.kapi !== undefined) return kapiHasar(this, p, miktar); // düğmeli kapı
    if (!p.alan || p.kalkti || !(miktar > 0)) return false;
    p.can -= miktar;
    if (p.can > 0) { this.olay('parcaHasar', { alan: p.alan, i: p.i, can: p.can }); return false; }
    this.carp.cikar(p); this.olay('parcaKirildi', { alan: p.alan, i: p.i }); this.olay('yolDegisti', { alan: p.alan });
    const a = this.alanlar.find((q) => q.no === p.alan); if (a && a.parcalar.every((q) => q.kalkti)) alanBitir(this, a, 'kirildi');
    return true;
  }

  spikeKristali(s) { kristalKir(this, s.x, s.y, s.z, 0.25); } // kurulu Nova'ya değen kristal parçası kırılır

  // --- görüş
  gorusAcik(a, b) { return takimGozu(this, null).goruyor(a, b) && !gorusKesik(this.alanlar, a, b); }
  hedefGorunur(takim, o) { return o.takim === takim || !gorunmezMi(o); }
  // Botlar, işaretler ve ağ süzgeci buradan sorar. gorunur: gözle görür; titreme: görünmez ama çok yakın; isaretli: yeri takımca biliniyor
  gorunurluk(gozNo, hedefNo) {
    const o = this.oyuncu(gozNo), h = this.oyuncu(hedefNo), s = { gorunur: false, titreme: false, isaretli: false };
    if (!o || !h?.canli || h.tepe) return s;
    s.isaretli = !!etkiBul(h, 'isaretli', o.takim) || (o.tepe?.evre === 'tepede' && h.takim !== o.takim); // kuşbakışı yalnız kendisine gösterir
    if (!o.canli || ![govde(h.h), goz(h), [h.h.x, h.h.y + 0.2, h.h.z]].some((p) => this.gozGorur(o, p))) return s;
    if (this.hedefGorunur(o.takim, h)) s.gorunur = true;
    else s.titreme = uzaklik(govde(o.h), govde(h.h)) <= etkiBul(h, 'gorunmez').titremeUzak;
    return s;
  }
  gozGorur(o, p) { const k = kisit(o), g = goz(o); return !o.tepe && k.korluk <= 0.8 && uzaklik(g, p) <= k.gorus && this.gorusAcik(g, p); } // yön değil, hat ve durum
  // Takımın mini haritasında görünen düşmanlar. Yankı, sahibi gibi bildirilir: istemci sahte olduğunu buradan anlayamaz.
  miniHarita(takim) {
    const l = [], bizim = [...this.oyuncular.values()].filter((o) => o.takim === takim && o.canli);
    for (const h of this.oyuncular.values()) if (h.canli && !h.tepe && h.takim !== takim && (etkiBul(h, 'isaretli', takim) || bizim.some((o) => this.gorunurluk(o.no, h.no).gorunur))) l.push({ oyuncu: h.no, x: h.h.x, y: h.h.y, z: h.h.z });
    for (const k of this.kopyalar) if (k.takim !== takim && (k.isaret[takim] > 0 || bizim.some((o) => this.gozGorur(o, [k.x, k.y + 0.9, k.z])))) l.push({ oyuncu: k.sahip, x: k.x, y: k.y, z: k.z });
    for (const s of this.sonGorulen) if (s.takim === takim) for (const q of s.liste) if (this.oyuncu(q.oyuncu)?.canli && !l.some((e) => e.oyuncu === q.oyuncu)) l.push({ ...q, son: true }); // son: eski konum, canlı değil
    return l;
  }
  tepeGorus(no) { return tepeGorusu(this, no); } // Tepe Bakışı sürerken yalnız o oyuncuya gösterilecek düşmanlar
  omurgaDurumu(no) { return omurgaDurumu(this, no); }
  izYolu(no) { return izYolu(this, no); } // İz Süren: [[x,y,z], ...] (yerde, ~1 m arayla); yalnız sahibinin ekranı için

  // --- ana sim'in okuyacağı kilit ve çarpanlar
  atesKilidi(no) { const o = this.oyuncu(no); return !o.canli || !!o.elde || Object.values(o.yuva).some((s) => s.sira) || o.tetikBekle || (!!o.hy.atilma && !o.hy.atilma.kay) || !!o.hy.kos?.on || !!o.hy.ip?.a || (!!o.hy.kp?.on && o.hy.kp.t < 1) || !!o.hy.cekim || o.hy.silahT > 0 || yonlendiriyor(o) || kisit(o).atesKilidi || YUVALAR.some((y) => o.yuva[y]?.durum === DURUM.ATIYOR); }
  // Azman'ın alanında mı: {oyuncu (Azman), takim, x, y, z, r} | null. atesKilidi'nden ayrı: yalnız ateşli silah susar (silahAdim, carpanlar().susturma ile uygular)
  susturma(no) { const o = this.oyuncu(no); return !o?.canli || o.tepe ? null : susturmaYeri(this, govde(o.h)); }
  sesDuyar(no, olay) { return !(kisit(this.oyuncu(no)).sagir && (olay.tip === 'ayakSesi' || olay.tip === 'kristalAdim')); } // ses katmanı ve botlar süzer
  carpanlar(no) { const o = this.oyuncu(no), k = kisit(o); if (o.hy.atilma?.kay || o.hy.kos?.yut || o.hy.kp?.on) k.nisanKapali = k.sagYut = true; if (o.hy.kp?.on) k.yalnizTabanca = o.set.E.tabancaCekme; /* Siper: kapı bir elde, tabanca öbüründe */ if (guduyor(o)) k.sagYut = true; if (this.hile.bicak) k.yalnizBicak = true; if (this.hile.mermi) k.sinirsizMermi = true; return k; } // kayarken ve cisim yönlendirirken basılan sağ tık bırakılana dek gez açmaz (silahAdim)
  spikeIslemi(no, suruyor) { const o = this.oyuncu(no); if (o) o.spikeIslemde = !!suruyor; } // kurma/çözme sürdükçe görünmezlik kalkar

  // --- ekonomi ve raunt
  satinAl(no, yuva, kredi) { const o = this.oyuncu(no), s = o?.yuva[yuva]; return s ? satinAl(s, o.set[yuva], kredi) : null; }
  iade(no, yuva, kredi) { const o = this.oyuncu(no), s = o?.yuva[yuva]; return s ? iade(s, o.set[yuva], kredi) : null; }
  // Yerleştirmeyi ana sim yapar: önce o.h'yi doğma noktasına kurar, sonra bunu çağırır.
  rauntBitti() { for (const o of this.oyuncular.values()) hazirTemizle(this, o); omurgaRauntSonu(this); tutsuRauntSonu(this); kordonRauntSonu(this); } // raunt sonuçlanınca: tepedeki iner
  // Alım evresi bitti: alımda harcanan bedava imza (E) yeniden dolu gelir; satın alınanlar harcandığı gibi kalır
  alimBitti() {
    this.kilitli = false; this.erisim = null;
    for (const o of this.oyuncular.values()) {
      const s = o.yuva.E, t = o.set.E; if (cakinMi(o)) { o.pil = o.set.pasif.azami; if (o.hy.kos) o.hy.kos.pil = o.pil; } kazanSogut(o);
      if (!s || t.pasif || s.hak >= (t.bedava ?? t.hak) || o.etkiler.some((e) => ETKI[e.tur].hazirlik && (e.anahtar || 'E') === 'E')) continue; // hazırda bekleyen imza zaten elindedir
      s.hak = t.bedava ?? t.hak; s.tavan = Math.max(s.tavan, s.hak); s.bekleme = 0; s.oldurme = 0; this.olay('hakYenilendi', { oyuncu: o.no, yuva: 'E', hak: s.hak });
    }
  }
  tazele(o) { // sağlam ve etkisiz; konumu çağıran önceden yazar
    Object.assign(o, {
      canli: true, can: azamiCan(o), elde: null, etkiler: [], hy: hareketYetenekKur(), geri: null, ayna: null, dirildi: false, diriliyor: null, atesIyi: {},
      uzakEl: 0, uzakIs: null, belirT: 0, iyiDur: 0, spikeIslemde: false, gorunmezdi: false, sonYer: { x: o.h.x, y: o.h.y, z: o.h.z }, gecici: 0, geciciT: 0, mezar: null,
    }); fenerRauntBasi(o); cakinRauntBasi(o); tutsuRauntBasi(o); yildirayRauntBasi(o); kordonRauntBasi(o); tuncRauntBasi(o); siperRauntBasi(o); ebruRauntBasi(o);
  }
  // Hile: raunt içinde yeniden doğma. Haklar ve ruhlar kaldığı gibi sürer. p: {x, y, z, yaw}
  dogur(o, p) {
    hazirTemizle(this, o); if (o.elde) bosa(o.yuva[o.elde], o.set[o.elde]); this.yaralar.delete(o.no); Object.assign(o.h, hareketDurumu(p.x, p.y, p.z)); const [x, y, z] = this.bosYer([p.x, p.y, p.z], o); Object.assign(o.h, { x, y, z, tepeY: y });
    o.yaw = o.oncekiYaw = p.yaw; o.pitch = 0; o.g = { ...o.g, d: 0, yaw: p.yaw, pitch: 0 }; this.tazele(o);
  }
  rauntBasi({ yariBasi = false } = {}) {
    for (const o of this.oyuncular.values()) hazirTemizle(this, o);
    omurgaRauntBasi(this); tebdilRauntBasi(this);
    for (const a of this.alanlar) alanBitir(this, a, 'raunt');
    for (const o of this.oyuncular.values()) mezarBitir(this, o, 'raunt');
    this.temizle();
    for (const o of this.oyuncular.values()) {
      this.tazele(o); o.ruh = baslangicRuhu(o);
      for (const y of YUVALAR) if (o.yuva[y]) rauntSifirla(o.yuva[y], o.set[y], yariBasi);
    }
  }
}
