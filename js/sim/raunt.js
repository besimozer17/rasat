// RAUNT AKIŞI: evreler, spike, ulti küreleri, skor, ekonomi bağlantısı. Görselsiz, belirlenimci (yalnız tohum + girdi); host yürütür.
//
// Kullanım (host, her 60 Hz adımda):
//   const r = new Raunt({ w, V, tohum });  r.oyuncuEkle(no) (w.oyuncuEkle'den sonra);  r.basla() -> ilk olaylar
//   const g = r.once(girdiler);   // kurarken/çözerken hareket ve ateşi, spike yakınında F'yi süzer: SİLAH KODU DA BU g'yi KULLANMALI
//   w.once(g); her oyuncu: w.hareket(o); silah adımı ve hasar (r.hasarAcik ise); const l = w.sonra();
//   const olaylar = r.sonra(l);   // {tip, ...} düz nesneler
// Silah yoksa kısaca r.adim(girdiler) -> {dunya, raunt}.
//
// Olaylar: rauntBasladi · evreDegisti · dogdu · yariDegisti · spikeAlindi · spikeDustu · kurmaBasladi · cozmeBasladi · islemKesildi ·
//   spikeKuruldu · spikeCozuldu · spikePatladi · kureBasladi · kureKesildi · kureAlindi · krediDegisti · rauntBitti{kazanan, neden} · macBitti
import { ADIM } from './ayar.js';
import { DUGME as D } from './girdi.js';
import { hareketDurumu } from './hareket.js';
import { karma, rastgele } from './rastgele.js';
import { kalkanTak } from './silah.js';
import { SILAHLAR, VARSAYILAN_TABANCA, BICAK } from './silah-veri.js';
import { doluMermi, enIyi, silahCek, silahDurumu, silahKoy, yereKoy, yuvadanCikar } from './envanter.js';
import { ALIM_SURESI, KREDI, alimAcik, alimAdim, alimBitti, geriSat, hediyeEt, hesapKur, odul, rauntBasla, rauntBitir, satinAl, yariSifirla } from './ekonomi.js';
import { alinirMi } from './yetenek/durum.js';
import { inisYeri } from './haritalar/balkon.js';
import { kisit } from './yetenek/durum-etkisi.js';
import { donebilir } from './yetenek/tutsu.js';
import { goz } from './yetenek/hedefleme.js';
import { HILE_YOK, YENIDEN_SN, hileAyari, hileOyuncu, hileTemizle } from './hile.js';

// Süreler saniye, uzaklıklar metre. Kaynak: replica/recon.md bölüm 1 ve 5.
export const RAUNT = {
  kazan: 13,             // bu kadar raunt alan kazanır; taraf kazan-1 rauntta değişir, iki takım da kazan-1 olursa uzatma
  fark: 2,               // uzatmada gereken fark
  alim: ALIM_SURESI.normal, alimIlk: ALIM_SURESI.ilk, oyun: 100, sayac: 45, son: 7,
  kurma: 4, cozme: 7, cozmeYari: 3.5, kure: 3,
  almaUzak: 1.1, birakmaBekle: 1, cozmeUzak: 1.7, kureUzak: 1.5,
  patlamaOlum: 24, patlamaHiz: 20, // Nova çemberi: merkezden bu hızla (m/sn) açılır, değdiğini öldürür, sınırda söner; duvar engellemez
  uzatmaUltiEksik: 3,    // uzatmaya ulti dolmasına bu kadar puan kala girilir
};
export const EVRE = { ALIM: 'alim', OYUN: 'oyun', KURULDU: 'kuruldu', SON: 'son', BITTI: 'bitti' };
export const NEDEN = { ELENME: 'elenme', SURE: 'sure', PATLAMA: 'patlama', COZME: 'cozme' };
// Spike sesi: kurulduktan sonra geçen saniyeye göre saniyedeki bip
export const bipHizi = (gecen) => (gecen < 25 ? 1 : gecen < 35 ? 2 : gecen < 40 ? 4 : 8);

const SERBEST = D.comel | D.yuru; // spike / küre işlemi sürerken geçerli kalan tuşlar (bakış serbest)
const adet = (sn) => Math.round(sn / ADIM);
const yakin = (h, p, u, dy = 1.4) => Math.hypot(h.x - p.x, h.z - p.z) <= u && Math.abs(h.y - p.y) <= dy;

export class Raunt {
  constructor({ w, V, tohum = 1, ayar = {}, takimlar = ['a', 'b'], yer = [] }) {
    const hile = hileTemizle(ayar.hile); Object.assign(this, { w, V, tohum, takimlar, yer, ayar: { ...RAUNT, ...hileAyari(hile), ...ayar, hile } }); w.hile = hile; // ayar.hile: js/sim/hile.js
    this.yari = this.ayar.kazan - 1; this.no = 0; this.skor = { [takimlar[0]]: 0, [takimlar[1]]: 0 }; this.saldiran = takimlar[0]; // ilk yarıda ilk takım saldırır
    this.uzatma = false; this.evre = null; this.kalan = 0; this.kayit = new Map(); this.istekler = []; this.olaylar = []; this.bariyerler = []; this.sonuc = null; this.kazanan = null;
    this.spike = this.bosSpike(); this.kureler = [];
  }
  get savunan() { return this.diger(this.saldiran); }
  get hasarAcik() { return this.evre !== EVRE.ALIM; } // bariyer görünmezdir, mermi geçer: alım evresinde silah hasarı uygulanmaz
  diger(t) { return this.takimlar[t === this.takimlar[0] ? 1 : 0]; }
  taraf(no) { return this.w.oyuncu(no).takim === this.saldiran ? 'saldiran' : 'savunan'; }
  takim(t) { return [...this.kayit.values()].filter((k) => k.o.takim === t); }
  olay(tip, veri = {}) { const e = { tip, ...veri }; this.olaylar.push(e); return e; }
  bosalt() { const l = this.olaylar; this.olaylar = []; return l; }
  bosSpike() { return { durum: 'yok', tasiyan: null, x: 0, y: 0, z: 0, bolge: null, kalan: 0, kayit: 0, islem: null }; }

  // o: w.oyuncuEkle ile eklenmiş oyuncu. hesap ve silah verilmezse kurulur; k.silah nesnesi maç boyu aynı kalır.
  oyuncuEkle(no, { hesap = hesapKur(), silah = silahDurumu(this.basSilah) } = {}) {
    const o = this.w.oyuncu(no); if (!o) throw new Error('Önce w.oyuncuEkle: ' + no); if (!this.takimlar.includes(o.takim)) throw new Error('Bilinmeyen takım: ' + o.takim);
    const k = { no, o, hesap, silah, ham: o.g, tur: null, maske: false, almaz: 0, canliydi: o.canli, dusen: null, les: 0, olum: 0, kurma: 0, cozme: 0, dogT: 0 }, { hile } = this.ayar;
    hileOyuncu(o, hile); if (hile.para) Object.assign(hesap, { sinirsiz: true, kredi: KREDI.azami }); if (hile.bicak) hesap.silahYok = true;
    // Alım menüsü bu listeyi okur; hak doğrudan yetenek yuvasına bağlıdır
    hesap.yetenekler = ['C', 'Q', 'E'].filter((y) => o.yuva[y] && alinirMi(y, o.set[y])).map((y) => ({ yuva: y, ad: o.set[y].ad, fiyat: o.set[y].fiyat, azami: o.set[y].hak, simge: o.set[y].id, get hak() { return o.yuva[y].hak; }, set hak(n) { o.yuva[y].hak = n; } }));
    o.silah = silah; // Küçük Yoldaş sahibinin elindeki silah türünü buradan okur
    kalkanTak(o, null); this.kayit.set(no, k); return k;
  }
  get basSilah() { return this.ayar.hile.bicak ? [BICAK] : [VARSAYILAN_TABANCA, BICAK]; }
  alimNesnesi(k) { return { hesap: k.hesap, w: k.silah, oyuncu: k.o, yer: this.yer, d: k.o.h }; }
  satinAl(no, tur, ad, olaylar) { return satinAl(this.alimNesnesi(this.kayit.get(no)), tur, ad, olaylar); }
  // Takımdan silah isteme (kişi başına tek istek; aynısını yeniden istemek geri alır) ve isteği karşılama. Yalnız alım evresinde.
  silahIste(no, ad) {
    const k = this.kayit.get(no); if (!k?.o.canli || this.evre !== EVRE.ALIM || !alimAcik(k.hesap, k.o)) return { ok: false, neden: 'kapali' }; if (k.hesap.silahYok) return { ok: false, neden: 'bicak' }; if (typeof ad !== 'string' || !Object.hasOwn(SILAHLAR, ad) || !(SILAHLAR[ad].fiyat > 0)) return { ok: false, neden: 'yok' };
    const eski = this.istekler.find((q) => q.no === no); this.istekler = this.istekler.filter((q) => q !== eski); if (eski?.silah === ad) return { ok: true, geri: true }; if (k.silah.yuva[SILAHLAR[ad].yuva] === ad) return { ok: false, neden: 'sahip' };
    this.istekler.push({ no, silah: ad, t: 0 }); return { ok: true };
  }
  silahVer(no, alan) {
    const v = this.kayit.get(no), a = this.kayit.get(alan), q = this.istekler.find((i) => i.no === alan); if (!v || !a || !q || no === alan || v.o.takim !== a.o.takim || !v.o.canli || !a.o.canli || this.evre !== EVRE.ALIM) return { ok: false, neden: 'yok' };
    const r = hediyeEt(this.alimNesnesi(v), this.alimNesnesi(a), q.silah); if (r.ok || r.neden === 'sahip') this.istekler = this.istekler.filter((i) => i !== q); return r;
  }
  geriSat(no, tur, ad, olaylar) { return geriSat(this.alimNesnesi(this.kayit.get(no)), tur, ad, olaylar); }

  basla() { this.rauntKur(); return this.bosalt(); }

  // --- raunt kurulumu
  rauntKur() {
    const oynanan = this.no++, uzatma = oynanan >= 2 * this.yari, degisti = oynanan === this.yari || uzatma, sifir = oynanan === 0 || degisti;
    const ilkUzatma = uzatma && !this.uzatma, yariBasi = oynanan === 0 || oynanan === this.yari || ilkUzatma;
    if (degisti) { this.saldiran = this.savunan; this.uzatma = uzatma; this.olay('yariDegisti', { saldiran: this.saldiran, savunan: this.savunan, uzatma, skor: { ...this.skor } }); }
    for (const t of this.takimlar) this.yerlestir(t);
    const sag = new Set([...this.kayit.values()].filter((k) => k.o.canli && !sifir).map((k) => k.no)); // w.rauntBasi herkesi canlandırmadan önce
    this.w.rauntBasi({ yariBasi });
    this.yer.length = 0; this.sonuc = null; this.istekler = [];
    for (const k of this.kayit.values()) {
      Object.assign(k, { tur: null, maske: false, almaz: 0, canliydi: true, dusen: null, dogT: 0 });
      if (!sag.has(k.no)) this.silahSifirla(k);
      else { for (const ad of Object.keys(k.silah.mermi)) k.silah.mermi[ad] = doluMermi(ad); silahCek(k.silah, enIyi(k.silah)); }
      if (sifir) yariSifirla(k.hesap, { uzatma }); if (k.hesap.sinirsiz) k.hesap.kredi = KREDI.azami;
      if (ilkUzatma && k.o.yuva.X) k.o.yuva.X.puan = Math.max(0, k.o.set.X.ulti - this.ayar.uzatmaUltiEksik);
    }
    const sure = yariBasi && !uzatma ? this.ayar.alimIlk : this.ayar.alim;
    for (const k of this.kayit.values()) rauntBasla(k.hesap, { sure });
    this.bariyerler = (this.V.bariyerParcalari?.() || []).map((p) => this.w.carp.ekle(p));
    this.kureler = (this.V.KURELER || []).map((q) => ({ ...q, alindi: false, islem: null }));
    this.spike = { ...this.bosSpike(), ...this.spikeYeri() }; // raunt başında kimseye verilmez: saldıranların doğma alanında yerde durur, üstünden geçen alır
    this.w.kilitli = true; this.evreGec(EVRE.ALIM, sure);
    this.olay('rauntBasladi', { raunt: this.no, saldiran: this.saldiran, savunan: this.savunan, uzatma, skor: { ...this.skor }, sure });
  }
  spikeYeri() { // saldıran doğma noktalarının ortasına en yakın boş yer: kimsenin ayağının dibinde değil, en yakın doğma noktasından düz yürünür (bariyer içinde kalır)
    const l = this.V.DOGMA.saldiran, c = this.w.carp, n = l.length, ort = (f) => l.reduce((a, p) => a + f(p), 0) / n, ox = ort((p) => p.x), oz = ort((p) => p.z), uzak = this.ayar.almaUzak + 0.5, ileri = Math.atan2(ort((p) => -Math.sin(p.yaw)), ort((p) => -Math.cos(p.yaw)));
    const y0 = (x, z, y) => { const t = c.zemin(x, z, 0.35, y + 0.5); return t && Math.abs(t.y - y) < 0.6 && !c.dolu(x, z, 0.45, t.y + 0.1, t.y + 1.8) ? t.y : null; };
    for (let r = 0; r <= 9; r += 0.3) for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = ileri + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, x = ox + Math.sin(a) * r, z = oz + Math.cos(a) * r, e = l.reduce((p, q) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(p.x - x, p.z - z) ? q : p)), u = Math.hypot(e.x - x, e.z - z); if (u < uzak) continue;
      let y = e.y; for (let k = 1, m = Math.ceil(u / 0.3); k <= m && y !== null; k++) y = y0(e.x + (x - e.x) * k / m, e.z + (z - e.z) * k / m, y); if (y !== null) return { durum: 'yerde', ilk: true, x, y, z };
    }
    const e = l[n >> 1]; return { durum: 'yerde', ilk: true, x: e.x, y: e.y, z: e.z }; // ilk: bu raunt daha kimse almadı
  }
  silahSifirla(k) { const { tohum, atisNo } = k.silah; Object.assign(k.silah, silahDurumu(this.basSilah), { gorunum: {}, tohum, atisNo }); /* atış sırası sürer: her raunt aynı saçılım çıkmasın */ kalkanTak(k.o, null); }
  yerlestir(t) { // doğma noktaları tohumla karılır
    const taraf = t === this.saldiran ? 'saldiran' : 'savunan', n = [...this.V.DOGMA[taraf]], r = rastgele(karma(this.tohum, this.no, taraf === 'saldiran' ? 1 : 2));
    for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; }
    this.takim(t).forEach((k, i) => {
      const p = n[i % n.length], o = k.o; Object.assign(o.h, hareketDurumu(p.x, p.y, p.z)); o.yaw = o.oncekiYaw = p.yaw; o.pitch = 0;
      k.ham = o.g = { ...o.g, d: 0, yaw: p.yaw, pitch: 0 }; this.olay('dogdu', { oyuncu: k.no, taraf, x: p.x, y: p.y, z: p.z, yaw: p.yaw }); // istemci bakışını yaw'a çevirir
    });
  }
  evreGec(evre, sn) { this.evre = evre; this.kalan = adet(sn); this.olay('evreDegisti', { evre, sure: sn }); }
  oyunBasla() {
    for (const p of this.bariyerler) this.w.carp.cikar(p); this.bariyerler = []; this.w.alimBitti();
    for (const k of this.kayit.values()) { k.hesap.evre = { acik: false, kalan: 0 }; if (!k.hesap.silahYok) alimBitti(k.silah); }
    this.istekler = []; this.evreGec(EVRE.OYUN, this.ayar.oyun);
  }

  // --- etkileşim (F): spike > küre > karakterin kendi etkileşimi (Yas ruhu, yerden silah)
  bolge(x, z) { return Object.keys(this.V.BOLGELER).find((b) => { const [x0, x1, z0, z1] = this.V.BOLGELER[b].kurma; return x >= x0 && x <= x1 && z >= z0 && z <= z1; }) || null; }
  islemTuru(k) { // bu oyuncu F'ye bassa ne yapar: 'kurma' | 'cozme' | 'kure' | null
    const { o } = k, s = this.spike; if (this.evre !== EVRE.OYUN && this.evre !== EVRE.KURULDU) return null;
    if (!o.canli || !o.h.yerde || o.hy.atilma || o.hy.capa || o.hy.cekim || o.hy.ip?.a) return null; const q = kisit(o); if (q.kilit || q.askida || q.islemYok) return null;
    if (this.evre === EVRE.OYUN && s.tasiyan === k.no && this.bolge(o.h.x, o.h.z)) return 'kurma';
    if (this.evre === EVRE.KURULDU && o.takim === this.savunan && (!s.islem || s.islem.no === k.no) && yakin(o.h, s, this.ayar.cozmeUzak) && this.w.carp.goruyor(goz(o), [s.x, s.y + 0.3, s.z])) return 'cozme';
    return this.kureBul(k) ? 'kure' : null;
  }
  kureBul(k) { const { o } = k; if (!o.yuva.X || o.yuva.X.puan >= o.set.X.ulti) return null; return this.kureler.find((q) => !q.alindi && (!q.islem || q.islem.no === k.no) && yakin(o.h, q, this.ayar.kureUzak)) || null; }
  // Arayüz ipucu ve "yerden silah al" önceliği: null değilse F bu işe gider
  etkilesim(no) { return this.islemTuru(this.kayit.get(no)); }

  once(girdiler = new Map()) {
    const cikti = new Map(), s = this.spike, yerde = s?.durum === 'yerde' && (this.evre === EVRE.ALIM || this.evre === EVRE.OYUN), eski = this.w.nesneler || []; // yerdeki Nova'yı saldıranın Vektör'ü uzaktan çekebilir (kurmaz, çözmez)
    if (yerde || eski.some((n) => n.tur === 'bomba')) { this.w.nesneler = eski.filter((n) => n.tur !== 'bomba'); if (yerde) this.w.nesneler.push({ no: 'nova', tur: 'bomba', x: s.x, y: s.y + 0.1, z: s.z, takim: this.saldiran }); }
    this.w.nova = s && (s.durum === 'yerde' || s.durum === 'kurulu') ? { x: s.x, y: s.y, z: s.z } : null; // üstüne düğmeli kapı kapanmaz (kapi.js)
    for (const k of this.kayit.values()) {
      const g = k.ham = girdiler.get(k.no) || k.ham; let d = g.d; // girdi gelmediyse süzülmemiş sonuncusu sürer
      if (!(d & D.kullan)) { k.maske = false; k.tur = null; } else if ((k.tur = this.islemTuru(k))) { k.maske = true; d &= SERBEST; if (k.tur !== 'kure') d |= D.comel; /* kurarken ve çözerken kendiliğinden çömelir; bitince / bırakınca kendi Ctrl'si geçerlidir */ }
      if (k.maske) d &= ~D.kullan; // tuş bırakılana dek başka etkileşime gitmez
      cikti.set(k.no, d === g.d ? g : { ...g, d });
    }
    for (const [no, g] of girdiler) if (!cikti.has(no)) cikti.set(no, g);
    return cikti;
  }
  adim(girdiler) { const dunya = this.w.adim(this.once(girdiler)); return { dunya, raunt: this.sonra(dunya) }; }

  sonra(dunyaOlaylari = []) {
    if (this.evre === null || this.evre === EVRE.BITTI) return this.bosalt();
    this.lesleriIsle(dunyaOlaylari); this.olumleriIsle();
    for (const e of dunyaOlaylari) if (e.tip === 'nesneAlindi' && e.tur === 'bomba' && this.spike.durum === 'yerde') { const k = this.kayit.get(e.oyuncu); if (k?.o.canli && k.o.takim === this.saldiran) this.spikeVer(k); }
    if (this.evre === EVRE.ALIM) {
      for (const k of this.kayit.values()) alimAdim(k.hesap, ADIM);
      this.spikeAlma(); if (--this.kalan <= 0) this.oyunBasla();
    } else if (this.evre === EVRE.SON) { if (--this.kalan <= 0) { if (this.kazanan) this.evreGec(EVRE.BITTI, 0); else this.rauntKur(); } }
    else this.oyunAdim();
    return this.bosalt();
  }
  oyunAdim() {
    if (this.spike.dalga !== undefined) { if (this.dalgaAdim()) this.bitir(this.saldiran, NEDEN.PATLAMA); return; } // çember açılırken başka hiçbir şey raundu bitirmez
    if (this.ayar.hile.yeniden) this.dogusAdim(); this.spikeAlma(); this.kureAdim(); this.kalan--;
    if (this.evre === EVRE.KURULDU) this.w.spikeKristali(this.spike);
    const son = this.islemAdim(), s = this.spike; // aynı adımda çözme patlamadan önce gelir
    if (son === 'cozme') return this.bitir(this.savunan, NEDEN.COZME);
    if (this.evre === EVRE.KURULDU && --s.kalan <= 0) return this.patlat();
    const bitti = (t) => { if (this.ayar.hile.yeniden) return false; /* herkes geri gelir: raundu süre ya da Nova bitirir */ const l = this.takim(t); return l.length > 0 && l.every((k) => !k.o.canli && !donebilir(k.o)); }; // dirilmekte olan yaşıyor sayılır
    const sal = bitti(this.saldiran), sav = bitti(this.savunan);
    if (this.evre === EVRE.KURULDU) { if (sav) this.bitir(this.saldiran, NEDEN.ELENME); return; } // saldıran bitse de raunt sürer
    if (sal) return this.bitir(this.savunan, NEDEN.ELENME); // ikisi birden biterse savunan alır
    if (sav) return this.bitir(this.saldiran, NEDEN.ELENME);
    if (this.kalan <= 0) this.bitir(this.savunan, NEDEN.SURE);
  }

  // --- leş, ölüm, donanım
  kredi(k, tur) { const once = k.hesap.kredi; odul(k.hesap, tur); this.olay('krediDegisti', { oyuncu: k.no, neden: tur, miktar: k.hesap.kredi - once, kredi: k.hesap.kredi }); }
  lesleriIsle(l) { // ulti puanını w kendisi verir
    for (const e of l) if (e.tip === 'oldu') {
      const k = this.kayit.get(e.kaynak), h = this.kayit.get(e.oyuncu); if (h) h.olum++;
      if (k && h && k.o.takim !== h.o.takim) { k.les++; this.kredi(k, 'les'); }
    }
  }
  olumleriIsle() {
    for (const k of this.kayit.values()) {
      if (k.canliydi === k.o.canli) continue; k.canliydi = k.o.canli; const p = k.o.sonYer, w = k.silah;
      if (!k.o.canli) { // ana silahı (yoksa satın alınmış tabancası) ve spike yere düşer
        if (this.spike.tasiyan === k.no) this.spikeDusur(k, 'olum');
        if (this.ayar.hile.yeniden) continue; // silahıyla geri doğacak
        const y = w.yuva[1] ? 1 : w.yuva[2] && w.yuva[2] !== VARSAYILAN_TABANCA ? 2 : 0; if (!y) continue;
        k.dusen = yereKoy(this.yer, yuvadanCikar(w, y), { x: p.x, y: p.y + 0.6, z: p.z, yaw: k.o.yaw }); silahCek(w, enIyi(w));
      } else { // diriltildi: silahı hâlâ yerdeyse geri alır
        const i = this.yer.indexOf(k.dusen); if (i >= 0) { this.yer.splice(i, 1); silahKoy(w, k.dusen.ad, { mermi: k.dusen.mermi, skin: k.dusen.skin }); } k.dusen = null; if (!k.hesap.silahYok) alimBitti(w);
      }
    }
  }

  // --- hile: ölünce yeniden doğma. Kendi doğma noktalarından boş ve düşmana en uzak olanı; silah, kalkan ve kalan haklar korunur
  dogusAdim() { for (const k of this.kayit.values()) if (k.o.canli || k.o.diriliyor) k.dogT = 0; else if (++k.dogT >= adet(YENIDEN_SN)) this.yenidenDogur(k); }
  yenidenDogur(k) {
    const { o } = k, taraf = this.taraf(k.no), canli = [...this.kayit.values()].filter((q) => q !== k && q.o.canli).map((q) => q.o), uzak = (p, l) => l.reduce((a, q) => Math.min(a, Math.hypot(q.h.x - p.x, q.h.z - p.z)), 99), puan = (p) => uzak(p, canli.filter((q) => q.takim !== o.takim)) - (uzak(p, canli) < 1 ? 1000 : 0);
    const p = this.V.DOGMA[taraf].reduce((a, q) => (puan(q) > puan(a) ? q : a)); this.w.dogur(o, p); kalkanTak(o, o.kalkanTur); Object.assign(k, { dogT: 0, canliydi: true, dusen: null, tur: null, maske: false }); k.ham = o.g;
    for (const ad of Object.keys(k.silah.mermi)) k.silah.mermi[ad] = { ...doluMermi(ad), atildi: true }; silahCek(k.silah, enIyi(k.silah)); this.olay('dogdu', { oyuncu: k.no, taraf, x: o.h.x, y: o.h.y, z: o.h.z, yaw: p.yaw });
  }

  // --- spike
  spikeVer(k) { Object.assign(this.spike, { durum: 'tasiniyor', tasiyan: k.no, ilk: false }); this.olay('spikeAlindi', { oyuncu: k.no }); }
  spikeDusur(k, neden) { // son bastığı yere düşer: erişilmez yerde kalmaz
    const p = inisYeri(this.V, this.w.carp || this.w, k.o.sonYer); /* balkondan önündeki yola iner */ Object.assign(this.spike, { durum: 'yerde', tasiyan: null, x: p.x, y: p.y, z: p.z }); this.olay('spikeDustu', { oyuncu: k.no, neden, x: p.x, y: p.y, z: p.z });
  }
  spikeBirak(no) { // isteyerek bırakma; bırakan kısa süre yeniden almaz
    if (this.spike.tasiyan !== no || this.spike.islem || (this.evre !== EVRE.ALIM && this.evre !== EVRE.OYUN)) return false;
    const k = this.kayit.get(no); k.almaz = adet(this.ayar.birakmaBekle); this.spikeDusur(k, 'birakti'); return true;
  }
  spikeAlma() {
    const s = this.spike; for (const k of this.kayit.values()) if (k.almaz > 0) k.almaz--;
    if (s.durum !== 'yerde') return;
    const z = this.w.carp.zemin(s.x, s.z, 0.1, s.y + 0.1); if (z && z.y < s.y) s.y = Math.max(z.y, s.y - 0.1); // altındaki kristal kalktıysa iner
    const k = this.takim(this.saldiran).find((q) => q.o.canli && !q.o.tepe && !q.almaz && yakin(q.o.h, s, this.ayar.almaUzak)); if (k) this.spikeVer(k);
  }
  islemAdim() { // kurma ve çözme ilerlemesi. Biten iş: 'kurma' | 'cozme' | null
    const s = this.spike, a = this.ayar, surer = (k, tur) => k.tur === tur && this.islemTuru(k) === tur;
    if (s.islem && !surer(this.kayit.get(s.islem.no), s.islem.tur)) this.islemKes();
    if (!s.islem) {
      const k = [...this.kayit.values()].find((q) => surer(q, 'kurma') || surer(q, 'cozme')); if (!k) return null;
      s.islem = { no: k.no, tur: k.tur, t: k.tur === 'cozme' ? s.kayit : 0 }; this.w.spikeIslemi(k.no, true);
      this.olay(k.tur + 'Basladi', { oyuncu: k.no, x: k.o.h.x, y: k.o.h.y, z: k.o.h.z, bastan: s.islem.t === 0 });
    }
    const i = s.islem, k = this.kayit.get(i.no); i.t++;
    if (i.tur === 'cozme' && i.t >= adet(a.cozmeYari)) s.kayit = adet(a.cozmeYari);
    if (i.t < adet(a[i.tur])) return null;
    this.w.spikeIslemi(k.no, false); s.islem = null; this.w.ultiOlay(k.no, i.tur); k[i.tur]++;
    if (i.tur === 'cozme') { s.durum = 'cozuldu'; this.olay('spikeCozuldu', { oyuncu: k.no, kalan: s.kalan * ADIM }); this.kredi(k, 'cozme'); return 'cozme'; }
    const h = k.o.h; Object.assign(s, { durum: 'kurulu', tasiyan: null, x: h.x, y: h.y, z: h.z, bolge: this.bolge(h.x, h.z), kalan: adet(a.sayac) + 1, kayit: 0 }); // +1: bu adım sayılmaz
    this.olay('spikeKuruldu', { oyuncu: k.no, bolge: s.bolge, x: s.x, y: s.y, z: s.z, sure: a.sayac });
    for (const q of this.takim(this.saldiran)) this.kredi(q, 'kurma');
    this.evreGec(EVRE.KURULDU, a.sayac); return 'kurma';
  }
  islemKes() {
    const s = this.spike, i = s.islem; if (!i) return; s.islem = null; this.w.spikeIslemi(i.no, false);
    this.olay('islemKesildi', { oyuncu: i.no, tur: i.tur, kayitli: i.tur === 'cozme' ? s.kayit * ADIM : 0 });
  }
  patlat() {
    const s = this.spike, a = this.ayar; this.islemKes(); s.durum = 'patladi'; s.dalga = 0; this.olay('spikePatladi', { x: s.x, y: s.y, z: s.z, bolge: s.bolge, r: a.patlamaOlum, hiz: a.patlamaHiz });
  }
  dalgaAdim() { // true: çember sınırına vardı
    const s = this.spike, a = this.ayar; s.dalga = Math.min(a.patlamaOlum, s.dalga + a.patlamaHiz * ADIM);
    for (const { no, o } of this.kayit.values()) {
      if (o.canli && Math.hypot(o.h.x - s.x, o.h.y - s.y, o.h.z - s.z) <= s.dalga) this.w.hasarUygula(no, 999, { tur: 'spike', zirhsiz: true });
    }
    this.olumleriIsle(); return s.dalga >= a.patlamaOlum;
  }

  // --- ulti küreleri
  kureAdim() {
    for (const q of this.kureler) {
      if (q.alindi) continue; const uygun = (k) => k.tur === 'kure' && this.islemTuru(k) === 'kure' && this.kureBul(k) === q;
      if (q.islem && !uygun(this.kayit.get(q.islem.no))) { this.olay('kureKesildi', { oyuncu: q.islem.no, kure: q.id }); q.islem = null; }
      if (!q.islem) { const k = [...this.kayit.values()].find(uygun); if (!k) continue; q.islem = { no: k.no, t: 0 }; this.olay('kureBasladi', { oyuncu: k.no, kure: q.id, x: q.x, y: q.y, z: q.z }); }
      if (++q.islem.t < adet(this.ayar.kure)) continue;
      const { no } = q.islem; q.alindi = true; q.islem = null; this.w.ultiOlay(no, 'kure'); this.olay('kureAlindi', { oyuncu: no, kure: q.id });
    }
  }

  // --- raunt sonu
  bitir(kazanan, neden) {
    this.islemKes(); this.w.rauntBitti(); for (const q of this.kureler) q.islem = null;
    const kuruldu = this.spike.bolge !== null, krediler = {}; this.skor[kazanan]++;
    for (const k of this.kayit.values()) { // kuramadan ya da patlamadan sağ çıkan kaybeden yalnız 1.000 alır
      const kazandi = k.o.takim === kazanan, saldiran = k.o.takim === this.saldiran, sagKaldi = k.o.canli && (saldiran ? !kuruldu : neden === NEDEN.PATLAMA), once = k.hesap.kredi;
      rauntBitir(k.hesap, { kazandi, sagKaldi }); krediler[k.no] = k.hesap.kredi - once;
    }
    const s = this.skor[kazanan], r = this.skor[this.diger(kazanan)]; this.sonuc = { kazanan, neden, taraf: kazanan === this.saldiran ? 'saldiran' : 'savunan' };
    if (s >= this.ayar.kazan && s - r >= this.ayar.fark) this.kazanan = kazanan;
    this.evreGec(EVRE.SON, this.ayar.son); this.olay('rauntBitti', { raunt: this.no, ...this.sonuc, skor: { ...this.skor }, krediler });
    if (this.kazanan) this.olay('macBitti', { kazanan, skor: { ...this.skor }, uzatma: this.uzatma });
  }
  // Uzatma ve yarı başında kredi sabitlenir; arayüzün "gelecek raunt" kutusu bunu gösterir (null: olağan hesap)
  gelecekSabitKredi() { return this.no >= 2 * this.yari ? KREDI.uzatma : this.no === this.yari ? KREDI.baslangic : null; }

  // --- arayüz ve ağ özeti. takim verilirse o takımın bilmemesi gereken spike yeri gizlenir.
  ozet(takim = null) {
    const s = this.spike, a = this.ayar, i = s.islem;
    let gizli = takim === this.savunan && (s.durum === 'tasiniyor' || s.durum === 'yerde');
    if (gizli && s.durum === 'yerde') gizli = !this.takim(takim).some((k) => k.o.canli && this.w.gozGorur(k.o, [s.x, s.y + 0.2, s.z]));
    const cozGizli = takim === this.saldiran && i?.tur === 'cozme'; // çözmenin sürdüğünü ve yarıya vardığını saldıran bilemez: elindeki tek bilgi başlangıç sesidir
    const tas = s.tasiyan ? this.kayit.get(s.tasiyan).o.h : s, canli = (t) => this.takim(t).filter((k) => k.o.canli).length;
    return {
      evre: this.evre, raunt: this.no, kalan: this.evre === EVRE.KURULDU ? s.kalan * ADIM : Math.max(0, this.kalan) * ADIM, skor: { ...this.skor }, saldiran: this.saldiran, savunan: this.savunan,
      uzatma: this.uzatma, canli: { [this.takimlar[0]]: canli(this.takimlar[0]), [this.takimlar[1]]: canli(this.takimlar[1]) }, sonuc: this.sonuc, kazanan: this.kazanan, istekler: this.istekler.filter((q) => takim === null || this.kayit.get(q.no)?.o.takim === takim).map((q) => ({ oyuncu: q.no, silah: q.silah })),
      spike: gizli ? { durum: 'bilinmiyor' } : {
        durum: s.durum, tasiyan: s.tasiyan, x: tas.x, y: tas.y, z: tas.z, bolge: s.bolge, kayit: takim === this.saldiran ? 0 : s.kayit / adet(a.cozme), bip: s.durum === 'kurulu' ? bipHizi((a.sayac - s.kalan * ADIM) * (a.hile.sayac === HILE_YOK.sayac ? 1 : HILE_YOK.sayac / a.sayac)) : 0, // kısa ya da uzun sayaçta tempo orantılı artar
        islem: cozGizli ? null : i && { oyuncu: i.no, tur: i.tur, oran: i.t / adet(a[i.tur]), yetisir: i.tur !== 'cozme' || adet(a.cozme) - i.t <= s.kalan },
      },
      kureler: this.kureler.map((q) => ({ id: q.id, x: q.x, y: q.y, z: q.z, alindi: q.alindi, oyuncu: q.islem?.no ?? null, oran: q.islem ? q.islem.t / adet(a.kure) : 0 })),
    };
  }
}
