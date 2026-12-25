// HOST OTURUMU: odayı kurar, katılanları denetler, maçı 60 Hz yürüten AgMac'in sonucunu dağıtır. Oyunun tek yetkilisi budur.
//   const o = new HostOturum({ tasiyici: peerTasiyici, ad, karakterler, olay });  olay: {acik(kod), oda(ozet), mac(ayar), hata(tur), uyari(yazi)}
//   o.takim(t) o.karakter(k) o.ayarla({...}) o.cikar(id) o.baslat() · maç başlayınca: const mac = o.macKur({ w, V, yer, adlar }) (Mac ile aynı arayüz)
//   o.kalp() saniyede birkaç kez çağrılır (nabiz ile); o.kapat() herkese haber verip odayı kapatır.
// HOST GÖÇÜ YOK: host kapanırsa maç biter, herkes 'host-kapandi' iletisini görür. Göç, bütün sim durumunun (bot belleği dahil) taşınmasını isterdi.
import { AgMac } from './ag-mac.js';
import { Oda } from './oda.js';
import { SURUM, GORUNTU_ARA, AZAMI_ISTEK, SILAH_LISTE, adTemizle, coz, girdiCoz, goruntuKodla, jetonUret, kisiAlan, kodUret, kodla } from './protokol.js';
import { DUGME } from '../sim/girdi.js';
import { kapiImza, kapiYaz } from '../sim/kapi.js';
import { YUVALAR } from '../sim/yetenek/durum.js';
import { AZAMI_SINYAL, SohbetDagitici } from './sohbet.js';

const PING_MS = 1000, SESSIZ_MS = 8000, LOBI_SESSIZ_MS = 20000, TANIS_MS = 10000, LOBI_KOPUK_MS = 30000, MAC_KOPUK_MS = 3000;
const HIZ = { ikili: 150, metin: 40 }, KARE_SAKLA = 64;
const ATLA = new Set(['istekKabul', 'yolDegisti', 'etkiBitti', 'hareketBitti', 'parcaHasar', 'krediDegisti']); // istemcinin işi olmayan olaylar
const YALNIZ_SAHIBI = new Set(['istekRet', 'ultiHazir', 'nesneAlindi', 'izYolu', 'secim', 'hakYenilendi', 'bicakYenilendi', 'firsatDogdu', 'yukDoldu', 'sezgi']); // izYolu: Tebdil'in iz çizgisi rakibin yerini taşır, yalnız sahibine gider
const DUYMA = 30; // m: ayak sesi bundan uzağa gönderilmez

export class HostOturum {
  constructor({ tasiyici, ad, karakterler, olay = {}, kod = kodUret(), tohum = null, simdi = () => performance.now() }) {
    Object.assign(this, { tasiyici, olay, simdi, karakterler, tohum, mac: null, ayarMac: null, kapandi: false, acildi: false, deneme: 0, sonPing: 0, imzaOda: '' });
    this.baglar = new Map(); this.uyeDurum = new Map(); this.kesilecek = []; this.kareler = []; this.oda = new Oda({ kod, karakterler }); this.ben = this.oda.ekle({ ad: adTemizle(ad), host: true }); this.ben.hazir = true; this.dagitici = new SohbetDagitici(this); this.ac();
  }
  get kod() { return this.oda.kod; }
  ac() {
    this.t = this.tasiyici.hostAc(this.kod, {
      acik: () => { this.acildi = true; this.olay.acik?.(this.kod); this.odaYay(true); },
      hata: (tur) => { if (tur === 'kod-dolu' && !this.acildi && this.deneme++ < 5) { this.oda.kod = kodUret(); this.ac(); return; } this.olay.hata?.(tur); },
      baglandi: (b) => { this.baglar.set(b, { b, uye: null, ilk: this.simdi(), son: this.simdi(), sayT: 0, ikili: 0, metin: 0, pingT: 0, rtt: 0 }); },
      kapandi: (b) => this.koptu(b), mesaj: (b, v) => this.mesaj(b, v),
    });
  }
  yolla(b, t, veri) { this.t.gonder(b, kodla(t, veri)); }
  herkese(t, veri) { const s = kodla(t, veri); for (const q of this.baglar.values()) if (q.uye) this.t.gonder(q.b, s); }
  // Ret / çıkarma iletisi yola çıksın diye bağ kısa süre sonra kesilir
  kes(b, t, veri) { const q = this.baglar.get(b); if (t) this.yolla(b, t, veri); if (q) { q.bitti = true; this.kesilecek.push({ b, t: this.simdi() + 400 }); } }

  // --- gelen
  mesaj(b, v) {
    const q = this.baglar.get(b); if (!q || q.bitti || this.kapandi) return; const t = this.simdi(), ikili = typeof v !== 'string'; q.son = t;
    if (t - q.sayT >= 1000) { q.sayT = t; q.ikili = q.metin = 0; } const n = ++q[ikili ? 'ikili' : 'metin'], s = HIZ[ikili ? 'ikili' : 'metin']; if (n > s) { if (n > s * 5) { this.kes(b, 'ret', { neden: 'cok-hizli' }); this.koptu(b, true); } return; } // sınır: fazlası yok sayılır, aşırısı atılır
    if (ikili) { const g = girdiCoz(v), u = q.uye && this.uyeDurum.get(q.uye); if (!g || !u?.yuklu || !this.mac) return; if (!g.goruntu) u.onay = 0; else if (g.goruntu > u.onay && this.kareler.some((k) => k.tick === g.goruntu)) u.onay = g.goruntu; g.izT = Math.min(g.izT, this.mac.tik); this.mac.girdiAl(u.no, g); return; }
    const m = coz(v, v.startsWith('{"t":"si"') ? AZAMI_SINYAL : AZAMI_ISTEK); if (!m) return; if (m.t === 'katil') return this.katil(b, q, m); if (!q.uye) return; const id = q.uye, u = this.uyeDurum.get(id);
    switch (m.t) {
      case 'p': this.yolla(b, 'q', { z: m.z }); break;
      case 'q': if (m.z === q.pingT && q.pingT) { q.rtt = Math.max(0, t - q.pingT); const o = this.oda.uye(id); if (o) o.ping = Math.min(9999, Math.round(q.rtt)); } break;
      case 'takim': if (this.oda.takimSec(id, m.v)) this.odaYay(); else this.yolla(b, 'uyari', { neden: 'takim-dolu' }); break;
      case 'karakter': if (this.oda.karakterSec(id, m.v)) this.odaYay(); else this.yolla(b, 'uyari', { neden: 'karakter-dolu' }); break;
      case 'hazir': if (this.oda.hazirSec(id, m.v === true)) this.odaYay(); break;
      case 'soh': case 'sesDurum': case 'si': this.dagitici.mesaj(id, m); break;
      case 'git': this.kes(b); this.ayrildi(id); break;
      case 'hazirim': if (this.mac?.r.evre && u) this.tamGonder(u, b); break;
      case 'is': if (this.mac && u?.yuklu && Number.isInteger(m.no) && m.no > u.is && Array.isArray(m.l)) { u.is = m.no; for (const i of m.l.slice(0, 16)) { const id2 = this.mac.istekYap(u.no, i); if (id2 !== null) u.yer.delete(id2); } u.imza.delete('h'); u.imza.delete('s'); u.imza.delete('y'); } break; // işlenen isteğin sonucu her zaman yeniden gider
    }
  }
  katil(b, q, m) {
    if (q.uye) return; if (m.surum !== SURUM) return this.kes(b, 'ret', { neden: 'surum', host: SURUM });
    const eski = typeof m.jeton === 'string' && m.jeton.length === 32 ? [...this.uyeDurum].find(([, u]) => u.jeton === m.jeton)?.[0] : null; let o = eski && this.oda.uye(eski);
    if (o) { for (const [k, x] of this.baglar) if (x.uye === o.id) { x.uye = null; this.kes(k, 'ret', { neden: 'baska-pencere' }); } o.bagli = true; }
    else {
      if (this.oda.evre !== 'lobi') return this.kes(b, 'ret', { neden: 'mac-suruyor' }); o = this.oda.ekle({ ad: adTemizle(m.ad) }); if (!o) return this.kes(b, 'ret', { neden: 'dolu' });
      this.uyeDurum.set(o.id, { id: o.id, jeton: jetonUret(), no: 0, yuklu: false, onay: 0, is: 0, imza: new Map(), yer: new Set(), kopT: 0 });
    }
    q.uye = o.id; const u = this.uyeDurum.get(o.id); u.kopT = 0; u.yuklu = false; this.yolla(b, 'hosgeldin', { jeton: u.jeton, id: o.id, surum: SURUM });
    if (this.ayarMac && u.no) { if (this.mac && !this.mac.insan.has(u.no)) this.mac.insanaVer(u.no); this.yolla(b, 'basla', { ...this.ayarMac, ben: u.no }); } this.odaYay(true);
  }
  koptu(b, kovuldu = false) {
    const q = this.baglar.get(b); if (!q) return; if (!kovuldu) this.baglar.delete(b); const o = q.uye && this.oda.uye(q.uye), u = this.uyeDurum.get(q.uye); q.uye = null; if (!o) return;
    o.bagli = false; o.hazir = false; u.kopT = this.simdi(); u.yuklu = false; this.odaYay();
  }
  ayrildi(id) { // isteyerek çıkan ya da çıkarılan: yeri hemen bota kalır, jetonu geçersizdir
    const u = this.uyeDurum.get(id); for (const q of this.baglar.values()) if (q.uye === id) q.uye = null; if (u?.no && this.mac) this.mac.botaVer(u.no); this.uyeDurum.delete(id); this.oda.cikar(id); this.odaYay();
  }

  // --- lobi (hostun düğmeleri)
  odaYay(hep = false) { this.dagitici.oda(); const z = this.oda.ozet(), s = JSON.stringify(z); if (!hep && s === this.imzaOda) return; this.imzaOda = s; this.herkese('oda', { oda: z }); this.olay.oda?.(z, this.ben.id); }
  sonucla(v) { if (v) this.odaYay(); return v; }
  takim(t, id = this.ben.id) { const v = this.sonucla(this.oda.takimSec(id, t)); if (!this.ben.hazir) { this.ben.hazir = true; this.odaYay(); } return v; } // host başkasını da taşıyabilir
  karakter(k) { return this.sonucla(this.oda.karakterSec(this.ben.id, k)); }
  hazir() {} // host başlat düğmesini kullanır
  ayarla(a) { return this.sonucla(this.oda.ayarla(a)); }
  cikar(id) { if (id === this.ben.id) return; for (const q of [...this.baglar.values()]) if (q.uye === id) this.kes(q.b, 'ret', { neden: 'cikarildin' }); this.ayrildi(id); }
  baslat() {
    const neden = this.oda.engel(); if (neden) return { ok: false, neden }; const tohum = this.tohum ?? (crypto.getRandomValues(new Uint32Array(1))[0] % 1e9) + 1, z = this.oda.kadro(tohum); // sabit tohum yalnız testte
    this.oda.evre = 'macta'; this.ayarMac = { ...z, tohum, harita: this.oda.ayar.harita, ayar: { kazan: this.oda.ayar.kazan, hile: { ...this.oda.ayar.hile } } }; for (const k of z.kadro) { const u = k.uye && this.uyeDurum.get(k.uye); if (u) Object.assign(u, { no: k.no, yuklu: false }); }
    for (const q of this.baglar.values()) { const u = this.uyeDurum.get(q.uye); if (u?.no) this.yolla(q.b, 'basla', { ...this.ayarMac, ben: u.no }); }
    this.odaYay(); this.olay.mac?.({ ...this.ayarMac, ben: 1 }); return { ok: true };
  }

  // --- maç
  macKur({ w, V, yer = [], adlar = {}, ayar = {} }) {
    this.kareler = []; const m = this.mac = new AgMac({ w, V, yer, adlar, karakterler: this.karakterler, ...this.ayarMac, ayar: { ...this.ayarMac.ayar, ...ayar } }); m.kanca = () => this.adim(); m.ag = this;
    const kapat = m.kapat.bind(m); m.kapat = () => { kapat(); if (this.mac === m) this.macBitti(); }; return m;
  }
  macBitti() { // maç bitti ya da host menüye döndü: herkes lobiye
    if (this.oda.evre !== 'macta') return; this.mac = null; this.ayarMac = null; this.oda.evre = 'lobi'; for (const u of this.uyeDurum.values()) Object.assign(u, { no: 0, yuklu: false });
    for (const o of [...this.oda.uyeler]) { if (!o.host) o.hazir = false; if (!o.bagli) { this.oda.cikar(o.id); this.uyeDurum.delete(o.id); } } if (!this.kapandi) { this.herkese('lobiye'); this.odaYay(true); }
  }
  bagBul(id) { for (const q of this.baglar.values()) if (q.uye === id) return q; return null; }
  tamGonder(u, b) { // yüklenen ya da yeniden bağlanan istemciye bütün durum
    const m = this.mac, r = m.r, o = m.w.oyuncu(u.no); if (!m.insan.has(u.no)) m.insanaVer(u.no); else m.insan.set(u.no, { kuyruk: [], islenen: 0, izT: 0, sonD: 0, bosT: 0, enAz: 99, say: 0 });
    Object.assign(u, { yuklu: true, onay: 0, is: 0, tam: true }); u.imza.clear(); u.yer = new Set(m.yer.map((y) => y.id)); const { evre, no: raunt, saldiran, savunan, uzatma, skor } = r;
    this.yolla(b, 'tam', { n: m.tik, evre, yer: m.yer, r: [{ tip: 'rauntBasladi', raunt, saldiran, savunan, uzatma, skor, sure: r.kalan / 60 }, { tip: 'dogdu', oyuncu: u.no, taraf: r.taraf(u.no), x: o.h.x, y: o.h.y, z: o.h.z, yaw: o.yaw }], d: m.aktifListe() });
  }
  adim() { // her sim adımının sonunda (AgMac.kanca)
    const m = this.mac; if (!m) return; if (m.tik % GORUNTU_ARA && !m.bitti) return; const y = m.yayin; m.yayin = { d: [], r: [], s: [] };
    const kare = { tick: m.tik, kisiler: new Map([...m.r.kayit.values()].map((k) => [k.no, kisiAlan(k.o, k.silah)])), nesneler: [] }; for (const [tur, l] of [[0, m.w.mermiler], [1, m.w.robotlar], [2, m.w.kopyalar], [3, m.w.yoldaslar]]) for (const q of l) kare.nesneler.push({ tur, no: q.no, x: q.x, y: q.y, z: q.z, yaw: q.yaw });
    this.kareler.push(kare); if (this.kareler.length > KARE_SAKLA) this.kareler.shift(); const ortak = this.ortakBolum(m), simdiYer = new Map(m.yer.map((q) => [q.id, q]));
    for (const q of this.baglar.values()) {
      const u = this.uyeDurum.get(q.uye); if (!u?.yuklu) continue; const o = m.w.oyuncu(u.no), g = m.insan.get(u.no); if (!o || !g) continue;
      const d = y.d.filter((e) => this.gorur(e, o, m)), r = y.r.filter((e) => this.gorur(e, o, m)).map((e) => e.tip === 'cozmeBasladi' && o.takim === m.r.saldiran ? { tip: e.tip } : e), s = y.s.filter((e) => e.oyuncu !== u.no); if (d.length || r.length || s.length) this.yolla(q.b, 'o', { n: m.tik, d, r, s });
      const ekle = [...simdiYer.values()].filter((k) => !u.yer.has(k.id)), sil = [...u.yer].filter((id) => !simdiYer.has(id)); if (ekle.length || sil.length) { this.yolla(q.b, 'yer', { ekle, sil }); u.yer = new Set(simdiYer.keys()); }
      const ek = this.bolumler(m, u, o, ortak); if (ek) this.yolla(q.b, 'ek', { n: m.tik, is: u.is, seq: g.islenen, ...ek });
      this.t.gonder(q.b, goruntuKodla({ kare, taban: u.onay ? this.kareler.find((k) => k.tick === u.onay) || null : null, ben: o.canli ? o : null, ack: g.islenen, kuyruk: g.kuyruk.length }), { guvenilir: false });
    }
  }
  gorur(e, o, m) { // olay süzgeci: bant genişliği + karşı takımın bilmemesi gerekenler
    if (ATLA.has(e.tip)) return false; if (YALNIZ_SAHIBI.has(e.tip)) return e.oyuncu === o.no; if (e.tip === 'hasar') return e.oyuncu === o.no || e.kaynak === o.no;
    if (e.tip === 'kepenkRed') return Math.hypot(e.x - o.h.x, e.z - o.h.z) < DUYMA;
    if (e.tip === 'ayakSesi' || e.tip === 'kristalAdim') return e.oyuncu !== o.no && Math.hypot(e.x - o.h.x, e.z - o.h.z) < Math.max(DUYMA, e.menzil || 0); if (e.tip === 'sonKonumlar' || e.tip === 'yankiVurdu' || e.tip === 'taramaBuldu' || e.tip === 'mercekGordu') return e.takim === o.takim; if (e.tip === 'islemKesildi') return o.takim === m.w.oyuncu(e.oyuncu)?.takim; /* rakip, bırakıldığını hileyle de öğrenemez */ if (e.tip === 'spikeAlindi' || e.tip === 'spikeDustu') return o.takim === m.r.saldiran; return true;
  }
  // Yavaş değişen durum bölüm bölüm, yalnız imzası değişince gider. Geri sayımlar imzaya girmez; istemci kendi sayar.
  ortakBolum(m) {
    const kisi = [], etki = (e) => [e.tur, e.anahtar, e.siddet, e.carpan, e.bonus, e.gorus, e.kalan > 0.5 ? Math.round((m.tik + e.kalan * 60) / 6) : 0, e.tur === 'sarkacta' || e.tur === 'dolandi' ? [e.x, e.y, e.z, e.yol] : 0];
    for (const { o } of m.r.kayit.values()) { const v = { oyuncu: o.no, elde: o.elde, etkiler: o.etkiler, ruh: o.ruh, gecici: Math.ceil(o.gecici), diriliyor: !!o.diriliyor, donma: !!o.donma, tepe: o.tepe && { evre: o.tepe.evre, kalan: o.tepe.kalan, x: o.tepe.x, y: o.tepe.y, z: o.tepe.z, yaw: o.tepe.yaw } }; kisi.push(['k' + o.no, JSON.stringify([o.elde, o.etkiler.map(etki), o.ruh, v.gecici, v.diriliyor, v.donma, o.tepe?.evre]), v]); }
    const tab = {}; for (const t of m.r.takimlar) tab[t] = [...m.kisi.values()].map((k) => { const q = m.kayit(k.no), dost = k.takim === t; return { oyuncu: k.no, l: q.les, o: q.olum, a: k.asist, u: q.kurma, c: q.cozme, b: m.botlar.has(k.no) ? 1 : 0, ...(dost ? { kr: q.hesap.kredi, s: q.silah.yuva.map((s) => SILAH_LISTE.indexOf(s)) } : {}) }; });
    const oz = {}; for (const t of m.r.takimlar) { const z = m.ozetler[t], s = z.spike; oz[t] = [JSON.stringify([z.evre, z.raunt, z.skor, z.saldiran, z.uzatma, z.canli, z.sonuc, z.kazanan, z.istekler, s.durum, s.tasiyan, s.durum === 'tasiniyor' ? 0 : [s.x, s.y, s.z], s.bolge, s.kayit, s.islem && [s.islem.oyuncu, s.islem.tur, s.islem.yetisir], z.kureler.map((q) => [q.alindi, q.oyuncu]), Math.floor(m.tik / 60)]), z]; } // saniyede bir de saat eşitlenir
    return { kisi, tab, oz };
  }
  bolumler(m, u, o, ortak) {
    const c = {}; let var_ = false; const koy = (ad, imza, veri) => { if (u.imza.get(ad) === imza) return; u.imza.set(ad, imza); c[ad] = veri; var_ = true; };
    for (const [ad, imza, v] of ortak.kisi) if (u.imza.get(ad) !== imza) { u.imza.set(ad, imza); (c.k ||= []).push(v); var_ = true; }
    koy('l', JSON.stringify(ortak.tab[o.takim]), ortak.tab[o.takim]); koy('z', ...ortak.oz[o.takim]);
    if (m.w.kapilar.length) koy('kp', m.r.no + '|' + kapiImza(m.w), kapiYaz(m.w)); // düğmeli kapılar: hareket başında bir kez gider, gerisini konuk aynı adımla yürütür
    const k = m.kayit(u.no), h = k.hesap, hv = { kredi: h.kredi, kayipSeri: h.kayipSeri, alinan: h.alinan }, sv = { yuva: k.silah.yuva, gorunum: k.silah.gorunum || {}, mermi: k.silah.mermi, elde: k.silah.elde, atisNo: k.silah.atisNo };
    koy('h', JSON.stringify([hv, h.evre.acik]), { ...hv, evre: h.evre }); koy('s', JSON.stringify(sv), sv);
    const y = {}; for (const a of YUVALAR) if (o.yuva[a]) { const { ist, ...q } = o.yuva[a]; q.tut = o.elde === a && !!(o.g?.d & (DUGME.ates | DUGME.nisan)); y[a] = q; } koy('y', JSON.stringify(Object.values(y).map(({ t, pencere, bekleme, uzak, aci, ...q }) => [q, q.tut ? [Math.round(uzak / 4), Math.round(aci * 2)] : [uzak, aci]])), y); // basılıyken seyrek, bırakınca kesin değer: işaretçiyi konuk kendi yürütür
    const kay = (q) => q && { yuva: q.yuva, x: q.x, y: q.y, z: q.z, mermi: q.mermi }, mv = { kalkanTur: o.kalkanTur, tb: o.tetikBekle, geri: kay(o.geri), ayna: kay(o.ayna), mezar: kay(o.mezar), omurga: o.omurga, ...(o.yuk ? { yuk: o.yuk } : {}), ...(o.inisHedef ? { inis: o.inisHedef } : {}) /* Yıldıray: iniş yeri yalnız sahibine */ }; koy('m', JSON.stringify(mv), { ...mv, havuz: o.havuz, kalan: [o.geri?.kalan, o.ayna?.kalan, o.mezar?.kalan] });
    return var_ ? c : null;
  }

  // --- bakım: ping, sessiz bağ, kopanların süresi
  kalp() {
    if (this.kapandi) return; const t = this.simdi(), ara = t - (this.kalpT ?? t), sessiz = this.oda.evre === 'lobi' ? LOBI_SESSIZ_MS : SESSIZ_MS; this.kalpT = t; if (ara > 2000) for (const q of this.baglar.values()) q.son = Math.min(t, q.son + ara); /* kendi takılması misafirin sessizliği sayılmaz */ this.kesilecek = this.kesilecek.filter((k) => { if (k.t > t) return true; this.t.at(k.b); this.baglar.delete(k.b); return false; });
    const ping = t - this.sonPing >= PING_MS; if (ping) this.sonPing = t;
    for (const q of [...this.baglar.values()]) { if (q.bitti) continue; if (t - q.son > sessiz || (!q.uye && t - q.ilk > TANIS_MS)) { this.t.at(q.b); this.koptu(q.b); continue; } if (ping && q.uye) { q.pingT = Math.round(t); this.yolla(q.b, 'p', { z: q.pingT }); } }
    for (const u of [...this.uyeDurum.values()]) { if (!u.kopT) continue; if (this.oda.evre === 'lobi') { if (t - u.kopT > LOBI_KOPUK_MS) this.ayrildi(u.id); } else if (this.mac && u.no && this.oda.ayar.kopan === 'bot' && t - u.kopT > MAC_KOPUK_MS && this.mac.botaVer(u.no)) this.olay.uyari?.((this.oda.uye(u.id)?.ad || 'Oyuncu') + ' koptu; dönene dek yerine bot oynuyor.'); }
    if (ping) this.odaYay(); this.dagitici.kalp();
  }
  // --- sohbet (js/ag/sohbet.js). IstemciOturum'da aynı adlarla durur; gelenler olay.sohbet(ileti) ile verilir
  sohbetYolla(k, m) { this.dagitici.yaz(this.ben.id, k, m); return true; }
  sesDurum(v) { this.dagitici.sesDurum(this.ben.id, v); }
  sinyal(kime, v) { this.dagitici.sinyal(this.ben.id, kime, v); }
  kapat() { if (this.kapandi) return; this.herkese('kapandi'); this.kapandi = true; const t = this.t; setTimeout(() => t.kapat(), 300); }
}
