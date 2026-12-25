// İSTEMCİ OTURUMU ve AYNA MAÇ. Oturum bağlanır, lobiyi gösterir, koparsa kendiliğinden yeniden bağlanır.
//   const o = new IstemciOturum({ tasiyici: peerTasiyici, kod, ad, jeton?, olay });
//   olay: {oda(ozet, benId), mac(ayar), hal('baglaniyor'|'bagli'|'koptu'|'kapandi', neden?), uyari(neden), lobiye(), jeton(jeton)}
//   o.takim(t) o.karakter(k) o.hazir(v) · maç başlayınca: const mac = o.macKur({ w, V, yer, adlar }) · o.kalp() · o.kapat()
// IstemciMac, Mac ile aynı arayüzü verir (once -> hareket -> silahlar -> sonra); ana.js kimin yürüttüğünü bilmez. Kendi oyuncusu tahminle
// (host ile aynı hareketliAdim) yürür, host onayı gelince onaylanmamış girdiler yeniden oynatılır; ötekiler TAMPON kadar geriden, iki görüntü arasında gösterilir.
import { ADIM, HAREKET } from '../sim/ayar.js';
import { boy, hareketDurumu, gozY } from '../sim/hareket.js';
import { prizma } from '../sim/carpisma.js';
import { EVRE } from '../sim/raunt.js';
import { atisCoz, yuruHizi } from '../sim/silah.js';
import { SILAHLAR } from '../sim/silah-veri.js';
import { silahCek } from '../sim/envanter.js';
import { alimAdim } from '../sim/ekonomi.js';
import { gulleYon, hareketliAdim, hareketYetenekKur, itme, patlamaItmesi } from '../sim/yetenek/hareket-yetenek.js';
import { hizVer, mermiAdim, mermiKur } from '../sim/yetenek/mermi.js';
import { bakis } from '../sim/yetenek/hedefleme.js';
import { etkiBul, kisit, sabitMi } from '../sim/yetenek/durum-etkisi.js';
import { KisiKatmani } from '../sim/yetenek/carpisma-ek.js';
import { DUGME } from '../sim/girdi.js';
import { DURUM, YUVALAR, gec, harca } from '../sim/yetenek/durum.js';
import { YETENEK_DUGME } from '../sim/yetenek/girdi.js';
import { yaninaYer, nisanAyari, ultiHazirla } from '../sim/yetenek/yetenekler.js';
import { YETENEKLER } from '../sim/yetenek/kadro.js';
import { kapiKonum, kapiKonumla, kapiOku, kapilarAdim, kapilariKur } from '../sim/kapi.js';
import { hamleBasla, kapiParcasi } from '../sim/yetenek/siper.js';
import { KadroMac } from './ag-mac.js';
import { SOHBET_ILETI } from './sohbet.js';
import { SURUM, SILAH_LISTE, adTemizle, alanCoz, canOlcek, cevirici, coz, girdiKodla, girdiYuvarla, goruntuCoz, kodla } from './protokol.js';

export const TAMPON = 6;               // tick: ötekiler 100 ms geriden gösterilir (30/sn görüntüde art arda 2 kayıp boşluk yapmaz)
const YER_NO = 1e6, KARE_SAKLA = 128, SICRAMA = 1.5, DUZELT_SN = 0.1, DUZELT_AZAMI = 1; // m: bundan büyük fark yumuşatılmaz
const GECIKMELI = new Set(['oldu', 'ayakSesi', 'kristalAdim', 'dogdu', 'hasar']); // ötekilerle ilgili bu olaylar, görüntüleri o ana gelince verilir
const SESSIZ_MS = 8000, LOBI_SESSIZ_MS = 20000, DENE_MS = 60000, KALICI = new Set(['surum', 'dolu', 'mac-suruyor', 'cikarildin', 'baska-pencere', 'cok-hizli']);

export class IstemciOturum {
  constructor({ tasiyici, kod, ad, jeton = null, olay = {}, simdi = () => performance.now() }) { Object.assign(this, { tasiyici, kod, ad: adTemizle(ad), jeton, olay, simdi, mac: null, ayarMac: null, oda: null, benId: null, hal: null, son: 0, ping: 0, pingT: 0, pingZ: 0, kopT: 0, deneT: 0, denemeN: 0, girdi: false, bekleyen: [] }); this.baglan(); }
  halYaz(h, neden) { this.hal = h; this.olay.hal?.(h, neden); }
  baglan() {
    this.deneT = 0; this.halYaz('baglaniyor'); const nesil = this.nesil = (this.nesil || 0) + 1, bu = (f) => (...a) => { if (nesil === this.nesil && this.hal !== 'kapandi') f(...a); }; this.son = this.simdi(); this.girdi = false; this.tAcik = false;
    this.t = this.tasiyici.baglan(this.kod, { acik: bu(() => { this.tAcik = true; this.son = this.simdi(); this.yolla('katil', { surum: SURUM, ad: this.ad, jeton: this.jeton || undefined }); }), hata: bu((tur) => this.koptu(tur)), kapandi: bu(() => this.koptu('koptu')), mesaj: bu((_, v) => this.mesaj(v)) });
  }
  yolla(t, veri) { this.t?.gonder('host', kodla(t, veri)); }
  bitir(neden) { this.halYaz('kapandi', neden); this.t?.kapat(); if (this.mac) this.mac.hostYok = true; }
  koptu(tur) { // hiç girememişse hata kesindir; girmişse DENE_MS boyunca yeniden dener
    this.t?.kapat(); if (!this.benId || tur === 'tarayici' || tur === 'kutuphane') return this.bitir(tur); const t = this.simdi(); this.kopT ||= t; if (t - this.kopT > DENE_MS) return this.bitir('host-yok');
    this.halYaz('koptu'); this.girdi = false; this.deneT = t + Math.min(5000, 500 * 2 ** this.denemeN++);
  }
  mesaj(v) {
    this.son = this.simdi(); if (typeof v !== 'string') { this.mac?.goruntuAl(v); return; } const m = coz(v); if (!m) return;
    switch (m.t) {
      case 'hosgeldin': this.jeton = m.jeton; this.benId = m.id; this.kopT = 0; this.denemeN = 0; this.olay.jeton?.(m.jeton); this.halYaz('bagli'); break;
      case 'ret': this.bitir(KALICI.has(m.neden) ? m.neden : 'ret'); break; case 'kapandi': this.bitir('host-kapandi'); break; case 'uyari': this.olay.uyari?.(m.neden); break;
      case 'oda': this.oda = m.oda; if (m.oda.evre === 'lobi' && this.ayarMac) { this.ayarMac = null; this.olay.lobiye?.(); } this.olay.oda?.(m.oda, this.benId); break; // kopukken maç bitmiş olabilir
      case 'p': this.yolla('q', { z: m.z }); break; case 'q': if (m.z === this.pingZ) this.ping = Math.round(this.simdi() - this.pingT); break;
      case 'basla': { const ayni = this.mac && this.ayarMac?.tohum === m.tohum; this.ayarMac = m; if (ayni) this.hazirim(); else { this.bekleyen = []; this.olay.mac?.(m); } break; } // aynı maça dönüş: sahne yeniden kurulmaz
      case 'lobiye': if (this.ayarMac) { this.ayarMac = null; this.olay.lobiye?.(); } break;
      default: if (SOHBET_ILETI.has(m.t)) this.olay.sohbet?.(m); else this.mac?.mesajAl(m);
    }
  }
  hazirim() { this.hazirT = this.simdi(); this.yolla('hazirim'); }
  macKur({ w, V, yer = [], adlar = {}, ayar = {} }) {
    const a = this.ayarMac, c = cevirici(a.ben, a.kadro.find((k) => k.no === a.ben).takim !== 'dost'), kadro = a.kadro.map((k) => ({ ...k, no: c.no(k.no), takim: c.tk(k.takim) }));
    const m = this.mac = new IstemciMac({ w, V, yer, adlar, kadro, karakterler: [...new Set(kadro.map((k) => k.karakter))], saldiran: c.tk(a.saldiran), tohum: a.tohum, ayar: { ...a.ayar, ...ayar }, oturum: this, cev: c, elTohum: a.tohum + a.ben }), kapat = m.kapat.bind(m); m.ag = this; m.kapat = () => { kapat(); if (this.mac === m) this.mac = null; }; return m;
  }
  takim(v) { this.yolla('takim', { v }); } karakter(v) { this.yolla('karakter', { v }); } hazir(v) { this.yolla('hazir', { v: !!v }); }
  sohbetYolla(k, m) { if (this.hal !== 'bagli') return false; this.yolla('soh', { k, m }); return true; }
  sesDurum(v) { if (this.hal === 'bagli') this.yolla('sesDurum', v); }
  sinyal(kime, v) { if (this.hal === 'bagli') this.yolla('si', { kime, v }); }
  kalp() {
    const t = this.simdi(), ara = t - (this.kalpT ?? t); this.kalpT = t; if (this.hal === 'kapandi') return; if (ara > 2000) this.son = Math.min(t, this.son + ara); /* sayfanın kendi takılması (model derleme, yük) karşı tarafın sessizliği sayılmaz */ if (this.deneT) { if (t >= this.deneT) this.baglan(); return; }
    if (this.tAcik && t - this.son > (this.ayarMac ? SESSIZ_MS : LOBI_SESSIZ_MS)) return this.koptu('koptu'); if (this.hal === 'bagli' && this.mac && this.ayarMac && !this.girdi && t - this.hazirT > 500) this.hazirim(); // host henüz yüklenmediyse yeniden sorar
    if (this.hal === 'bagli' && t - this.pingT > 1000) { this.pingT = t; this.pingZ = Math.round(t); this.yolla('p', { z: this.pingZ }); }
  }
  kapat() { if (this.hal === 'kapandi') return; this.yolla('git'); this.hal = 'kapandi'; const t = this.t; setTimeout(() => t.kapat(), 200); }
}

const anahtar = (l) => { const m = new Map(); for (const a of l) { const k = a.tur + ':' + a.ad; m.set(k, (m.get(k) || 0) + 1); } return m; };
export class IstemciMac extends KadroMac {
  constructor(o) {
    super(o); const { w } = this, b = w.oyuncu(1); Object.assign(this, { istemci: true, oturum: o.oturum, cev: o.cev, elTohum: o.elTohum, b, gercek: { ...b.h }, sapma: [0, 0, 0], tarihce: [], kareler: new Map(), sonKare: 0, fark: null, izT: 0, enAz: 0, olayD: [], olayR: [], atislar: [], bekleyen: [], isNo: 0, isler: [], bilinenAlim: new Map(), bilinenYer: new Set(), hizCarpani: 1, olcum: { duzeltme: 0, azami: 0 }, tablolar: null, seq0: 0, hazir: false, roketAt: null, roketV: null, cantalar: [], cantaNo: 0, cantaD: 0, tahmin: {} });
    // Dünyayı host yürütür: yerel hasar ve istek çağrıları etkisizdir ya da hosta gider
    this.ezilen = { hasarUygula: () => ({ verilen: 0, oldu: false }), nesneHasar: () => false, parcaHasar: () => false, kordonKes: () => [], istek: (no, i) => { if (no === 1) this.isler.push(['istek', i]); return { ok: true }; } }; Object.assign(w, this.ezilen);
    const r = this.r; r.spikeBirak = (no) => { if (no !== 1 || r.spike.tasiyan !== 1) return false; this.isler.push(['nova']); return true; }; r.evre = EVRE.ALIM; r.kureler = (this.V.KURELER || []).map((q) => ({ ...q, alindi: false, islem: null })); w.kilitli = true; this.ozetle();
  }
  silahIste(ad) { this.isler.push(['iste', ad]); return { ok: true }; }
  silahVer(no) { this.isler.push(['ver', this.cev.no(no)]); return { ok: true }; }
  ozetle() { if (!this.istemci) super.ozetle(); else for (const t of this.r.takimlar) this.ozetler[t] ||= this.r.ozet(t); }
  basla() { this.oturum.hazirim(); return []; }
  get simdiTick() { return this.fark === null ? 0 : this.oturum.simdi() * 0.06 + this.fark; }

  // --- hosttan gelenler
  goruntuAl(b) {
    const q = goruntuCoz(b, (t) => this.kareler.get(t)); if (!q) { if (b[0] === 2 && !this.kareler.size) this.sonKare = 0; return; } const { kare } = q; if (this.kareler.has(kare.tick)) return;
    kare.alan = new Map([...kare.kisiler].map(([no, a]) => [this.cev.no(no), alanCoz(a)])); { const z = this.b.azamiCan, k = canOlcek(z); if (k > 1) for (const q of kare.alan.values()) q.can = Math.min(z, q.can * k); } this.kareler.set(kare.tick, kare); if (this.kareler.size > KARE_SAKLA) this.kareler.delete(this.kareler.keys().next().value);
    const s = kare.tick - this.oturum.simdi() * 0.06; this.fark = this.fark === null ? s : this.fark + (s - this.fark) * (s > this.fark ? 0.25 : 0.02); // en az geciken paketlere yakın durur
    if (kare.tick <= this.sonKare) return; this.sonKare = kare.tick; this.hizCarpani = q.kuyruk > 4 ? 0.98 : q.kuyruk === 0 ? 1.02 : 1; if (kare.tick < this.enAz) return;
    const k = kare.alan.get(1), o = this.b; if (k) { o.can = k.can; o.kalkan = k.kalkan; o.canli = k.canli; } if (q.ben) this.uzlas(q.ben, q.ack);
  }
  mesajAl(m) {
    if (m.t === 'tam') { this.tam(m); return; } if (!this.hazir) return;
    if (m.t === 'o') { const c = this.cev.nesne(m); for (const e of c.r) this.olayKoy(this.olayR, e, m.n); for (const e of c.d) this.olayKoy(this.olayD, e, m.n); for (const e of c.s) this.bekleyen.push({ n: m.n, l: 's', e }); }
    else if (m.t === 'yer') this.yerAl(m); else if (m.t === 'ek') this.ekAl(this.cev.nesne(m), m);
  }
  olayKoy(l, e, n) { const benim = e.oyuncu === 1 || e.kaynak === 1; if (e.tip === 'rauntBasladi') { for (const q of this.bekleyen.splice(0)) if (q.l !== 's') this[q.l].push(q.e); } if (GECIKMELI.has(e.tip) && !benim) this.bekleyen.push({ n, l: l === this.olayD ? 'olayD' : 'olayR', e }); else { if (e.tip === 'dogdu') { this.enAz = n; this.yerlestir(e); } l.push(e); } }
  yerlestir(e) { Object.assign(this.gercek, hareketDurumu(e.x, e.y, e.z)); Object.assign(this.b.h, this.gercek); this.sapma = [0, 0, 0]; this.tarihce = []; this.b.hy = hareketYetenekKur(); this.b.yaw = this.b.oncekiYaw = e.yaw; this.b.canli = true; }
  tam(m) { // ilk yükleme ya da yeniden bağlanma: her şey baştan
    const c = this.cev.nesne({ r: m.r, d: m.d }); this.dunyaBosalt(); this.w.carp.ek.length = 0; kapilariKur(this.w); this.r.bariyerler = []; this.evreYaz(m.evre, true); this.bekleyen = []; this.olayD = []; this.olayR = []; this.isNo = 0; this.isler = []; this.hazir = true; this.yer.length = 0; this.yerAl({ ekle: m.yer, sil: [] }); this.seqBas = null;
    for (const e of c.r) this.olayKoy(this.olayR, e, m.n); this.olayD.push(...c.d); this.oturum.girdi = true;
  }
  dunyaBosalt() { const w = this.w; this.cantalar = []; this.tahmin = {}; for (const a of w.alanlar) for (const p of a.parcalar || []) if (!p.kalkti) w.carp.cikar(p); for (const k of ['mermiler', 'alanlar', 'robotlar', 'kopyalar', 'golgeler', 'olumler', 'ruhlar', 'hayaletler', 'sutunlar', 'yoldaslar', 'kirmalar', 'sonGorulen']) w[k] = []; }
  yerAl({ ekle = [], sil = [] }) {
    const y = this.yer, s = new Set(sil.map((id) => id + YER_NO)); for (let i = y.length - 1; i >= 0; i--) if (s.has(y[i].id) || (y[i].id < YER_NO && ekle.length)) y.splice(i, 1);
    for (const q of ekle) if (!y.some((k) => k.id === q.id + YER_NO)) y.push({ ...q, id: q.id + YER_NO }); this.bilinenYer = new Set(y.map((q) => q.id));
  }
  ekAl(c, ham) {
    for (const v of c.k || []) { const o = this.w.oyuncu(v.oyuncu); if (!o) continue; if (!(o.no === 1 && this.tahmin.X?.elde && ham.seq < this.tahmin.X.seq)) o.elde = v.elde; const gy = o.no === 1 && etkiBul(o, 'gulle')?.yon; o.etkiler = v.etkiler; const gl = o.no === 1 && etkiBul(o, 'gulle'); if (gl) { this.gulleT = { seq: ham.seq, yon: gl.yon }; gl.yon = gy ?? gl.yon; } o.ruh = v.ruh; o.gecici = v.gecici; o.diriliyor = v.diriliyor ? { kalan: 1 } : null; o.donma = v.donma ? {} : null; o.tepe = v.tepe ? { ...v.tepe, t: v.tepe.evre === 'yildirim' ? YETENEKLER.gokInisi : YETENEKLER.tepeBakisi } : null; }
    if (c.l) { this.tablolar = c.l; for (const q of c.l) { const k = this.kayit(q.oyuncu), p = this.kisi.get(q.oyuncu); Object.assign(k, { les: q.l, olum: q.o, kurma: q.u, cozme: q.c }); p.asist = q.a; p.bot = !!q.b; if (q.oyuncu !== 1) { k.hesap.kredi = q.kr ?? 0; if (q.s) k.silah.yuva = q.s.map((i) => SILAH_LISTE[i] || null); } } }
    if (ham.kp) this.kapiAl(ham.kp, ham.seq); if (c.z) this.ozetAl(c.z); const b = this.b, k = this.kayit(1);
    if (c.m) { Object.assign(b, { kalkanTur: c.m.kalkanTur, havuz: c.m.havuz, tetikBekle: c.m.tb, omurga: c.m.omurga || null, yuk: c.m.yuk || 0, inisHedef: c.m.inis || null }); ['geri', 'ayna', 'mezar'].forEach((a, i) => { b[a] = c.m[a] ? { ...c.m[a], kalan: c.m.kalan[i] || 0 } : null; }); }
    if (ham.is < this.isNo) return; // yoldaki isteğimiz henüz işlenmedi: eski hesap ve silah gelmiş sayılmaz, host işleyince yenisini yollar
    if (c.h) { Object.assign(k.hesap, { kredi: c.h.kredi, kayipSeri: c.h.kayipSeri, alinan: c.h.alinan, evre: c.h.evre }); this.bilinenAlim = anahtar(c.h.alinan); }
    if (c.y) for (const y of YUVALAR) if (b.yuva[y] && c.y[y]) { const th = this.tahmin[y]; if (th && ham.seq < th.seq) { th.host = { ...c.y[y] }; continue; } delete this.tahmin[y]; /* tahminden önceki host durumu tahmini geri almaz */ const s = b.yuva[y], { uzak, aci } = s, n = c.y[y], tut = s.durum === DURUM.NISAN && n.durum === DURUM.NISAN && (n.tut || b.g?.d & (DUGME.ates | DUGME.nisan)); Object.assign(s, n); if (tut) { if (Math.abs(uzak - n.uzak) < 6) s.uzak = uzak; if (Math.abs(aci - n.aci) < 1.2) s.aci = aci; } } /* ayar sürerken gecikmeli host değeri işaretçiyi geri çekmez */ if (ham.s) this.silahAl(ham.s, ham.seq);
  }
  // Düğmeli kapı: host durumu 'seq' girdisinin sonundandır; onaylanmamış her girdi kadar ileri yürütülür, yeniden oynatma o andaki levhayı görsün diye kaydedilir
  kapiAl(l, seq) { const { w } = this; kapiOku(w, l); for (const t of this.tarihce) if (t.seq > seq) { t.kp = kapiKonum(w); this.kapiYurut(); } }
  kapiYurut() { const { w, b } = this; if (w.kapilar.length) kapilarAdim(w, { yetkili: false, o: { canli: b.canli, tepe: b.tepe, h: this.gercek } }); }
  // Silah tahmini yalnız host ile o girdideki kayıt uyuşmuyorsa düzeltilir; onaydan sonra atılan mermiler düşülmüş kalır
  silahAl(s, seq) {
    const w = this.kayit(1).silah, t = this.tarihce.find((q) => q.seq === seq)?.s; if (JSON.stringify(w.yuva) !== JSON.stringify(s.yuva)) { w.yuva = [...s.yuva]; } w.gorunum = s.gorunum;
    for (const ad of Object.keys(w.mermi)) if (!s.mermi[ad]) delete w.mermi[ad];
    for (const [ad, m] of Object.entries(s.mermi)) { const o = t?.mermi[ad], n = w.mermi[ad]; if (n && o && o[0] === m.sarjor && o[1] === m.yedek) continue; if (n && o) { n.sarjor = Math.max(0, m.sarjor + Math.min(0, n.sarjor - o[0])); n.yedek = m.yedek; n.atildi = m.atildi; } else w.mermi[ad] = { ...m }; }
    if (!t) w.atisNo = s.atisNo; else if (t.atisNo !== s.atisNo) w.atisNo += s.atisNo - t.atisNo; if ((!t || t.elde !== s.elde || !w.yuva.includes(w.elde)) && w.elde !== s.elde) silahCek(w, s.elde);
  }
  ozetAl(z) {
    const r = this.r, V = this.V; this.evreYaz(z.evre); r.no = z.raunt; Object.assign(r.skor, z.skor); r.saldiran = z.saldiran; r.uzatma = z.uzatma; r.kazanan = z.kazanan; r.sonuc = z.sonuc; r.kalan = Math.round(z.kalan * 60);
    const s = z.spike, i = s.islem; Object.assign(r.spike, { durum: s.durum, tasiyan: s.tasiyan ?? null, x: s.x ?? 0, y: s.y ?? 0, z: s.z ?? 0, bolge: s.bolge ?? null, islem: i ? { no: i.oyuncu, tur: i.tur, t: 0 } : null });
    r.kureler = (V.KURELER || []).map((q) => { const k = z.kureler.find((a) => a.id === q.id); return { ...q, alindi: !!k?.alindi, islem: k?.oyuncu ? { no: k.oyuncu, t: 0 } : null }; }); this.ozetler.dost = z; this.ozetler.dusman = z;
  }
  evreYaz(e, zorla = false) {
    const r = this.r, w = this.w; if (e === r.evre && !zorla) return; r.evre = e; w.kilitli = e === EVRE.ALIM; for (const p of r.bariyerler) w.carp.cikar(p); r.bariyerler = e === EVRE.ALIM ? (this.V.bariyerParcalari?.() || []).map((p) => w.carp.ekle(p)) : [];
  }

  // --- kendi oyuncun: tahmin ve uzlaşma
  yurut(g, hiz) {
    const o = this.b, d = o.h, yaw = o.yaw, l = o.etkiler, gl = etkiBul(o, 'gulle'), top = gl && !this.gulleDurdu; if (gl && !top) o.etkiler = l.filter((e) => e !== gl); // duvara çarptı: host haberi gelene dek duvar boyunca kaymasın
    o.kilitli = this.w.kilitli; o.h = this.gercek; o.yaw = g.yaw; if (o.hy.hb > 0 && --o.hy.hb === 0) hamleBasla(o, o.set.Q); /* Siper: yüklenme bitti */ try { const s = hareketliAdim(o, g, top ? new KisiKatmani(this.w.carp, [], this.gercek, []) : this.w.kisiDunyasi(this.gercek, 1), hiz); if (top && s.some((e) => e.tip === 'hareketBitti' && e.tur === 'gulle')) this.gulleDurdu = true; return s; } finally { o.h = d; o.yaw = yaw; o.etkiler = l; }
  }
  uzlas(s, ack) {
    const h = this.gercek, x = h.x, y = h.y, z = h.z; Object.assign(h, s.h); const hy = s.hy; if (hy.capa) hy.capa.t = Object.values(this.b.set).find((t) => t?.tur === 'hareketCapasi'); this.b.hy = hy;
    const gl = etkiBul(this.b, 'gulle'), gt = this.gulleT; if (gl && gt) { for (const t of this.tarihce) if (t.seq > gt.seq && t.seq <= ack) gt.yon = gulleYon(gt.yon ?? t.g.yaw, t.g.yaw, gl.donus); gt.seq = Math.max(gt.seq, ack); gl.yon = gt.yon; } // yuvarlanma yönü hostun onayladığı girdiden yeniden kurulur, yoksa her yeniden oynatmada fazladan döner
    const kp = this.w.kapilar.length ? kapiKonum(this.w) : null; this.gulleDurdu = false; for (const t of this.tarihce) if (t.seq > ack) { if (kp && t.kp) kapiKonumla(this.w, t.kp); if (t.itme) this.cantaIt(t.itme, t.g); if (t.tep) this.geriTep(t.tep); this.yurut(t.g, t.hiz); }
    if (kp) kapiKonumla(this.w, kp);
    const f = [x - h.x, y - h.y, z - h.z], u = Math.hypot(...f); this.olcum.duzeltme = u; this.olcum.azami = Math.max(this.olcum.azami, u); if (u > DUZELT_AZAMI) this.sapma = [0, 0, 0]; else if (u > 1e-4) this.sapma = this.sapma.map((a, i) => a + f[i]); // görüntü yerinde kalır, fark 0,1 sn'de erir
  }
  silahImza() { const w = this.kayit(1).silah; return { elde: w.elde, atisNo: w.atisNo, mermi: Object.fromEntries(Object.entries(w.mermi).map(([a, m]) => [a, [m.sarjor, m.yedek]])) }; }
  once(q) {
    const { w, b, tarihce } = this; w.n++; this.sure += ADIM; if (tarihce.length) tarihce[tarihce.length - 1].s ||= this.silahImza(); this.isleriBul(); this.zaman();
    if (this.fark !== null) this.izT = Math.max(this.izT - 30, Math.min(this.sonKare, Math.max(this.izT, this.simdiTick - TAMPON))); if (this.izT > this.sonKare) this.izT = this.sonKare;
    const seq = this.seq0 = Math.max(this.seq0 + 1, q?.seq || 0), ham = girdiYuvarla(q ? { ...q, seq } : { seq, d: 0, yaw: b.yaw, pitch: b.pitch }), g = this.r.once(new Map([[1, ham]])).get(1);
    b.g = g; b.oncekiYaw = b.yaw; b.yaw = g.yaw; b.pitch = g.pitch; if (!(g.d & 128)) b.tetikBekle = false; if (b.elde && b.yuva[b.elde]) nisanAyari(b, b.yuva[b.elde], b.set[b.elde]); this.sonG = g; this.cantaTus(g); this.gidecek = [...(this.gidecek || []), ham].slice(-5); this.digerleri();
    if (this.oturum.girdi) this.oturum.t.gonder('host', girdiKodla({ liste: this.gidecek, goruntu: this.sonKare, izT: this.izT }), { guvenilir: false }); return g;
  }
  hareket() {
    const o = this.b, h = this.gercek, g = this.sonG, hiz = o.silahHiz = yuruHizi(this.kayit(1).silah), l = o.canli ? this.yurut(g, hiz) : []; if (o.canli) { this.tarihce.push({ seq: g.seq, g, hiz, s: null, itme: this.cantaP, tep: this.roketV, kp: this.w.kapilar.length ? kapiKonum(this.w) : null }); this.roketV = null; if (this.tarihce.length > 180) this.tarihce.shift(); }
    const e = Math.exp(-ADIM / DUZELT_SN * 3); this.sapma = this.sapma.map((a) => (Math.abs(a) < 1e-4 ? 0 : a * e)); Object.assign(o.h, h); o.h.x += this.sapma[0]; o.h.y += this.sapma[1]; o.h.z += this.sapma[2]; if (o.h.yerde) o.sonYer = { x: h.x, y: h.y, z: h.z }; return l;
  }
  // --- Fitil'in çantası kendi ekranında gidiş dönüş beklemez: atış, uçuş, patlatma ve itiş burada hostla aynı kurallarla yürür.
  // Yerel çantanın numarası eksidir; hostun aynı çanta için yolladığı olaylar ona çevrilir, zaten gösterilenler yutulur. Hasarı yalnız host verir.
  cantaTus(g) {
    const { b, w } = this, yeni = g.d & ~this.cantaD; this.cantaD = g.d; this.cantaP = null; this.roketTus(g, yeni); const y = YUVALAR.find((k) => b.set[k]?.tur === 'canta'); if (!y || !this.oturum.girdi) return;
    const s = b.yuva[y], t = b.set[y], ses = (tip, v) => this.olayD.push({ tip, ...v });
    for (const p of this.cantalar) if (p.host === null && !p.roket && ++p.bekle > 150) { // host kabul etmedi
      this.cantalar = this.cantalar.filter((q) => q !== p); if (!p.patladi) ses('mermiCarpti', { mermi: p.m.no, tur: 'canta', neden: 'kayip', x: p.m.x, y: p.m.y, z: p.m.z, nx: 0, ny: 1, nz: 0 }); const th = this.tahmin[y]; if (th) { Object.assign(s, th.host || p.eski); delete this.tahmin[y]; }
    }
    if (!(yeni & YETENEK_DUGME[y]) || !b.canli || kisit(b).yetenekKilidi || b.hy.cekim || b.hy.ip?.a || b.donma || b.tepe) return;
    if (s.durum === DURUM.YENIDEN) {
      const p = this.cantalar.find((q) => !q.patladi && !q.roket); if (!p) return; const { m } = p, yer = { x: m.x, y: m.y, z: m.z }; p.patladi = true;
      ses('mermiCarpti', { mermi: m.no, tur: 'canta', neden: 'yeniden', ...yer, nx: m.nx, ny: m.ny, nz: m.nz }); ses('patlama', { ornek: m.no, tur: t.id, sahip: 1, ...yer, r: t.patlama.r, tohum: -m.no * 7919 }); ses('yeniden', { oyuncu: 1, yuva: y, yetenek: t.id, ornek: s.ornek });
      this.cantaP = [m.x, m.y, m.z]; this.cantaIt(this.cantaP, g); gec(s, DURUM.TOPARLANMA, t.ardisik); this.tahmin[y] = { seq: g.seq }; const x = b.yuva.X, d = x?.durum; ultiHazirla(b, s, t); if (x && x.durum !== d) this.tahmin.X = { seq: g.seq };
    } else if (s.hak > 0 && (s.durum === DURUM.BOSTA || (s.durum === DURUM.TOPARLANMA && !(s.t > 0)))) {
      const eski = { ...s }, h = this.gercek, no = -++this.cantaNo, x = h.x, yy = gozY(h), z = h.z; if (!harca(s, t)) return; s.ornek = no; gec(s, DURUM.YENIDEN);
      const m = mermiKur(no, { ...t.mermi, x, y: yy, z, kok: no, sahip: 1, takim: b.takim, yuva: y, son: 'canta', t, omur: t.omur, can: t.can }); hizVer(m, bakis(b), t.mermi.hiz); if (!h.yerde) { m.vx += h.vx * t.miras; m.vy += h.vy * t.miras; m.vz += h.vz * t.miras; }
      this.cantalar.push({ m, host: null, eski, bekle: 0, patladi: false, yapisti: false, atildi: false }); this.tahmin[y] = { seq: g.seq };
      ses('atildi', { oyuncu: 1, yuva: y, alt: false, yetenek: t.id, ornek: no, x, y: yy, z, yaw: b.yaw, pitch: b.pitch, tohum: -no * 7919 }); ses('mermiDogdu', { mermi: no, kok: no, tur: 'canta', sahip: 1, takim: b.takim, x, y: yy, z, vx: m.vx, vy: m.vy, vz: m.vz, bekleyen: false, tohum: -no * 7919, yerel: m });
    }
  }
  roketTus(g, yeni) { // omuz roketi de tıkla birlikte namludan çıkar (kadro atma süresi: tıktan sonraki adım); patlaması ve hasarı hosttan gelir
    const { b } = this, s = b.yuva.X, t = b.set.X; if (t?.tur !== 'roketatar' || !this.oturum.girdi) return; const ses = (tip, v) => this.olayD.push({ tip, ...v });
    for (const p of this.cantalar) if (p.roket && p.host === null && ++p.bekle > 150) { this.cantalar = this.cantalar.filter((q) => q !== p); if (!p.vurdu) ses('mermiCarpti', { mermi: p.m.no, tur: 'roketatar', neden: 'kayip', x: p.m.x, y: p.m.y, z: p.m.z, nx: 0, ny: 1, nz: 0 }); const th = this.tahmin.X; if (th) { Object.assign(s, th.host || p.eski); b.elde = 'X'; delete this.tahmin.X; } }
    if (!b.canli || b.elde !== 'X') { this.roketAt = null; return; }
    if (this.roketAt) {
      const eski = this.roketAt, h = this.gercek, no = -++this.cantaNo, v = bakis(b), x = h.x, y = gozY(h), z = h.z, m = mermiKur(no, { ...t.mermi, x, y, z, kok: no, sahip: 1, takim: b.takim, yuva: 'X', son: 'roketatar', t }); this.roketAt = null; hizVer(m, v, t.mermi.hiz);
      this.cantalar.push({ m, roket: true, host: null, eski, bekle: 0, patladi: false, vurdu: false, atildi: true }); this.roketV = v.map((q) => -q * t.geriTepme); this.geriTep(this.roketV); s.kalan = 0; s.pencere = 0; gec(s, DURUM.TOPARLANMA, t.toparlanma); b.elde = null; b.tetikBekle = !!(g.d & DUGME.ates); this.tahmin.X = { seq: g.seq, elde: true };
      ses('mermiDogdu', { mermi: no, kok: no, tur: 'roketatar', sahip: 1, takim: b.takim, x, y, z, vx: m.vx, vy: m.vy, vz: m.vz, bekleyen: false, tohum: -no * 7919, yerel: m });
    } else if (yeni & DUGME.ates && s.durum === DURUM.NISAN && !kisit(b).yetenekKilidi && !b.hy.cekim && !b.hy.ip?.a) { this.roketAt = { ...s }; gec(s, DURUM.ATIYOR, t.atma); this.tahmin.X = { seq: g.seq }; }
  }
  geriTep(v) { const o = this.b, d = o.h; o.h = this.gercek; try { itme(o, ...v); } finally { o.h = d; } }
  cantaIt(p, g) { // kendi patlamasının itişi (alan.js patlat ile aynı ölçü)
    const o = this.b, t = Object.values(o.set).find((q) => q?.tur === 'canta')?.patlama, h = this.gercek, d = o.h, yaw = o.yaw, eg = o.g; if (!t || sabitMi(o)) return; const by = boy(h), yk = Math.max(h.y + 0.1, Math.min(h.y + by, p[1]));
    if (Math.max(0, Math.hypot(p[0] - h.x, p[1] - yk, p[2] - h.z) - HAREKET.yaricap) >= t.itmeR || ![by / 2, 0.25, by - 0.1].some((q) => this.w.carp.goruyor(p, [h.x, h.y + q, h.z]))) return;
    o.h = h; o.yaw = g.yaw; o.g = g; try { patlamaItmesi(o, p, t.itmeR, t.itme, t.azamiDikey, t.itmeTam, t.tusPay, t.dikeyPay); } finally { o.h = d; o.yaw = yaw; o.g = eg; }
  }
  cantaSuz(e) { // host olayı -> gösterilecek olay | null (zaten gösterildi)
    const l = this.cantalar; if (!l.length || e.yerel || e.mermi < 0 || e.ornek < 0) return e; const sil = (p) => { this.cantalar = l.filter((q) => q !== p); }, kendi = e.oyuncu === 1 && this.b.set[e.yuva]?.tur === 'canta';
    if (e.tip === 'atildi' && kendi) { const p = l.find((q) => !q.atildi); if (!p) return e; p.atildi = true; return null; }
    if (e.tip === 'mermiDogdu' && e.sahip === 1 && (e.tur === 'canta' || e.tur === 'roketatar')) { const p = l.find((q) => q.host === null && !!q.roket === (e.tur === 'roketatar')); if (!p) return e; p.host = e.mermi; return null; }
    if (e.tip === 'yeniden' && kendi) { const p = l.find((q) => q.patladi); if (!p) return e; sil(p); return null; }
    if (e.tip === 'patlama') { const p = l.find((q) => q.patladi && q.host === e.ornek); if (p?.sureDoldu) sil(p); return p ? null : e; }
    const p = e.mermi === undefined ? null : l.find((q) => q.host === e.mermi); if (!p) return e; if (e.tip === 'mermiYon' && !p.roket) Object.assign(p.m, { vx: e.vx, vy: e.vy, vz: e.vz }); /* Ebru'nun perdesi yavaşlattı */ if (e.tip !== 'mermiCarpti') return { ...e, mermi: p.m.no };
    if (p.roket) { sil(p); return p.vurdu ? null : { ...e, mermi: p.m.no }; }
    if (e.neden === 'yapisti') { if (p.patladi) return null; Object.assign(p.m, { x: e.x, y: e.y, z: e.z, nx: e.nx, ny: e.ny, nz: e.nz, vx: 0, vy: 0, vz: 0, yapisik: true }); const ilk = !p.yapisti; p.yapisti = true; return ilk ? { ...e, mermi: p.m.no } : null; }
    if (!p.patladi) { sil(p); return { ...e, mermi: p.m.no }; } if (e.neden === 'kirildi') sil(p); else if (e.neden !== 'yeniden') p.sureDoldu = true; return null;
  }
  cantaUc(l) { for (const p of this.cantalar) { const { m } = p; if (p.patladi || p.vurdu || m.yas + ADIM * 1.5 >= m.omur) continue; const r = mermiAdim(m, this.w.carp, ADIM); if (p.roket) { if (r) { p.vurdu = true; const e = { tip: 'mermiCarpti', mermi: m.no, tur: 'roketatar', neden: r, x: m.x, y: m.y, z: m.z, nx: m.nx, ny: m.ny, nz: m.nz }; this.dunyaIsle(e); l.push(e); } } else if (r === 'yapisti' && !p.yapisti) { p.yapisti = true; l.push({ tip: 'mermiCarpti', mermi: m.no, tur: 'canta', neden: r, x: m.x, y: m.y, z: m.z, nx: m.nx, ny: m.ny, nz: m.nz }); } } }
  // --- öbür oyuncular: izT anına ara değer
  digerleri() {
    let a = null, b = null; for (const k of this.kareler.values()) { if (k.tick <= this.izT && (!a || k.tick > a.tick)) a = k; if (k.tick >= this.izT && (!b || k.tick < b.tick)) b = k; } a ||= b; b ||= a; if (!a) return; const f = b.tick > a.tick ? (this.izT - a.tick) / (b.tick - a.tick) : 0;
    for (const [no, p] of a.alan) {
      if (no === 1) continue; const o = this.w.oyuncu(no), k = this.kayit(no), q = b.alan.get(no) || p; if (!o) continue; const h = o.h, s = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > SICRAMA, u = s ? (f < 0.5 ? 0 : 1) : f, L = (m, n) => m + (n - m) * u, x = h.x, z = h.z, d = Math.atan2(Math.sin(q.yaw - p.yaw), Math.cos(q.yaw - p.yaw)), y = f < 0.5 ? p : q;
      h.x = L(p.x, q.x); h.y = L(p.y, q.y); h.z = L(p.z, q.z); h.vx = s ? 0 : (h.x - x) / ADIM; h.vz = s ? 0 : (h.z - z) / ADIM; h.comel = L(p.comel, q.comel); h.yerde = y.yerde; o.yaw = p.yaw + d * f; o.pitch = L(p.pitch, q.pitch); o.can = y.can; o.kalkan = y.kalkan; o.canli = y.canli; o.hy.suzuluyor = y.suzuluyor; k.silah.elde = y.silah; k.silah.nisan = y.nisan; if (o.canli) o.sonYer = { x: h.x, y: h.y, z: h.z };
    }
  }
  // --- yerel arayüzün yaptığı alım, bırakma ve yerden alma: farktan bulunup hosta istek olarak gider (ana.js ve alim.js değişmeden çalışır)
  isleriBul() {
    if (!this.hazir) return; const l = this.isler.splice(0), h = this.kayit(1).hesap, y = anahtar(h.alinan), e = this.bilinenAlim; for (const [k, n] of e) for (let i = y.get(k) || 0; i < n; i++) l.push(['sat', ...k.split(':')]); for (const [k, n] of y) for (let i = e.get(k) || 0; i < n; i++) l.push(['al', ...k.split(':')]); this.bilinenAlim = y;
    const yer = new Set(this.yer.map((q) => q.id)), eksik = [...this.bilinenYer].filter((id) => id >= YER_NO && !yer.has(id)), yeni = [...yer].filter((id) => !this.bilinenYer.has(id)); if (eksik.length) l.push(...eksik.map((id) => ['yerden', id - YER_NO])); else if (yeni.length) l.push(['birak']); this.bilinenYer = yer;
    if (l.length && this.oturum.girdi) for (let i = 0; i < l.length; i += 16) this.oturum.yolla('is', { no: ++this.isNo, l: l.slice(i, i + 16) });
  }
  // --- süreler: host yalnız değişince yollar, geri sayımlar burada akar
  zaman() {
    const { w, b, r } = this, az = (o, k, en = 0) => { if (o[k] > en) o[k] = Math.max(en, o[k] - ADIM); }; alimAdim(this.kayit(1).hesap, ADIM); for (const o of w.oyuncular.values()) { for (const e of o.etkiler) az(e, 'kalan', 0.02); if (o.tepe) az(o.tepe, 'kalan'); } for (const l of ['kirmalar', 'sonGorulen']) { for (const q of w[l]) q.kalan -= ADIM; if (w[l].length) w[l] = w[l].filter((q) => q.kalan > 0); }
    for (const y of YUVALAR) if (b.yuva[y]) { az(b.yuva[y], 't'); az(b.yuva[y], 'bekleme', 0.01); az(b.yuva[y], 'pencere', 0.01); } for (const k of ['geri', 'ayna', 'mezar']) if (b[k]) az(b[k], 'kalan', 0.01);
    const z = this.ozetler.dost, s = z.spike; az(z, 'kalan'); if (r.kalan > 0) r.kalan--; if (s.islem) s.islem.oran = Math.min(1, s.islem.oran + ADIM / r.ayar[s.islem.tur]); for (const q of z.kureler) if (q.oyuncu) q.oran = Math.min(1, q.oran + ADIM / r.ayar.kure); if (s.durum === 'tasiniyor' && s.tasiyan) { const h = w.oyuncu(s.tasiyan)?.h; if (h) { s.x = h.x; s.y = h.y; s.z = h.z; } }
    for (const m of w.mermiler) if (m.bekleyen) { const o = w.oyuncu(m.sahip); if (o) [m.x, m.y, m.z] = yaninaYer(w, o, m.yuva); } // yanında bekleyen cisim kendi ekranındaki oyuncuyla birlikte gider
    if (b.uzakEl > 0) b.uzakEl = Math.max(0, b.uzakEl - ADIM); if (b.firsatT > 0) b.firsatT = Math.max(0, b.firsatT - ADIM); b.oluT = b.canli ? 0 : (b.oluT || 0) + ADIM;
    for (const a of w.alanlar) { if (a.gecikme > 0) { a.gecikme -= ADIM; continue; } a.etkin = true; a.yas += ADIM; if (a.tur === 'kristal') for (const p of a.parcalar) p.y1 = Math.max(p.y1, p.taban + a.t.yukseklik * Math.min(1, a.yas / a.t.buyume)); }
    const k = this.kareler.get(this.sonKare); if (k) for (const n of k.nesneler) { const o = [w.mermiler, w.robotlar, w.kopyalar, w.yoldaslar][n.tur].find((q) => q.no === n.no); if (o && !o.bekleyen) { o.x += (n.x - o.x) * 0.5; o.y += (n.y - o.y) * 0.5; o.z += (n.z - o.z) * 0.5; if (n.tur) o.yaw = n.yaw; } }
  }
  silahlar() { // ötekilerin atışları: iz yerel dünyada yeniden hesaplanır, isabeti host söyler
    const l = []; for (const s of this.atislar.splice(0)) {
      if (s.k === 'd') { const silah = this.kayit(s.oyuncu)?.silah.elde; if (silah) l.push({ tip: 'dolum', no: s.oyuncu, silah }); continue; } const o = this.w.oyuncu(s.oyuncu); if (!o) continue; if (s.k === 'v') { l.push({ tip: 'savur', no: s.oyuncu, silah: 'bicak', agir: !!s.g, sira: s.n | 0, a: [o.h.x, o.h.y + 1.5, o.h.z], isabetler: [] }); continue; }
      const silah = SILAH_LISTE[s.w] || SILAH_LISTE[0], a = [s.p[0], gozY({ y: s.p[1], comel: s.p[3], gozSapma: s.p[4] }), s.p[2]], c = []; for (let i = 0; i + 1 < s.l.length; i += 2) c.push({ yaw: s.l[i], pitch: s.l[i + 1] }); if (!c.length) continue;
      const y = atisCoz(this.w.takimGozu(o.takim), a, { silah, delme: SILAHLAR[silah].delme, yaw: c[0].yaw, pitch: c[0].pitch, ...(c.length > 1 ? { sacmalar: c } : {}) }, []); if (c.length === 1 && s.i.length === 1) { const p = y.yollar[0].parcalar; p.length = 1; p[0].b = s.i[0].n; p[0].duvar = null; p[0].cikis = undefined; } l.push({ tip: 'atis', no: s.oyuncu, silah, a, yollar: y.yollar, isabetler: s.i.map((q) => ({ no: q.oyuncu, bolge: q.b, nokta: q.n, v: q.v, kalkan: q.k, kirildi: q.r, oldu: q.o })) });
    } return l;
  }
  sonra() {
    const kal = []; for (const q of this.bekleyen) if (q.n > this.izT + 0.5 && q.n < this.sonKare + 120) kal.push(q); else if (q.l === 's') this.atislar.push(q.e); else this[q.l].push(q.e); this.bekleyen = kal;
    const dunya = this.olayD.map((e) => this.cantaSuz(e)).filter(Boolean), raunt = this.olayR; this.olayD = []; this.olayR = []; for (const e of raunt) if (e.tip === 'rauntBasladi') { this.dunyaBosalt(); this.sonVurus.clear(); Object.assign(this.b, { firsatT: 0, uzakEl: 0, oluT: 0, sonuclandi: false, pil: this.b.set.pasif?.azami || 0, kapiCan: undefined, kapiKir: 0 }); } else if (e.tip === 'rauntBitti') this.b.sonuclandi = true; for (const e of dunya) this.dunyaIsle(e); this.cantaUc(dunya); this.kapiYurut(); return { dunya, raunt };
  }
  dunyaIsle(e) { // host olayından yerel dünya kaydı (görsel katman ve görüş sorguları okur)
    const w = this.w, sil = (l, no) => { const i = l.findIndex((q) => q.no === no); if (i >= 0) l.splice(i, 1); }, alan = () => w.alanlar.find((a) => a.no === e.alan); if (e.sv) this.sonVurus.set(e.oyuncu, e.sv);
    switch (e.tip) {
      case 'mermiDogdu': if (e.yerel) { w.mermiler.push(e.yerel); break; } w.mermiler.push({ no: e.mermi, kok: e.kok, son: e.tur, sahip: e.sahip, takim: e.takim, x: e.x, y: e.y, z: e.z, vx: e.vx, vy: e.vy, vz: e.vz, nx: 0, ny: 1, nz: 0, can: 0, bitti: false, ...(e.bekleyen ? { bekleyen: true, yuva: e.yuva } : {}) }); break;
      case 'yanindaBitti': { const m = w.mermiler.find((q) => q.no === e.mermi); if (m) m.bekleyen = false; break; }
      case 'nesneAlindi': if (e.oyuncu === 1) this.b.uzakEl = this.b.set.pasif.bekleme - this.b.set.pasif.alma; break;
      case 'mermiCarpti': if (e.neden === 'yapisti') { const m = w.mermiler.find((q) => q.no === e.mermi); if (m) Object.assign(m, { x: e.x, y: e.y, z: e.z, nx: e.nx, ny: e.ny, nz: e.nz }); } else sil(w.mermiler, e.mermi); break;
      case 'alanOlustu': { const a = { ...e, no: e.alan, yas: 0, etkin: !(e.gecikme > 0), bitti: false, son: {}, vurulan: [], noktalar: [] }; w.alanlar.push(a); if (a.tur === 'kristal') { a.parcalar = []; const ux = Math.cos(a.yaw), uz = -Math.sin(a.yaw), g = a.t.genislik / 2, k = a.t.kalinlik / 2; for (const q of a.yerler) a.parcalar.push(w.carp.ekle(prizma([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [q.x + ux * g * i - uz * k * j, q.z + uz * g * i + ux * k * j]), q.y - 0.5, q.y, { m: 'kristal', alan: a.no, i: q.i, can: a.t.can, taban: q.y, guclu: false, kalkti: false }))); } else if (a.tur === 'esikKapi') a.parcalar = [w.carp.ekle(kapiParcasi(a))]; break; }
      case 'parcaHasar': { const p = alan()?.parcalar?.find((q) => q.i === e.i); if (p) p.can = e.can; break; }
      case 'duvarNoktasi': alan()?.noktalar.push({ x: e.x, y: e.y, z: e.z, bagli: e.bagli }); break;
      case 'parcaKirildi': { const p = alan()?.parcalar?.find((q) => q.i === e.i); if (p && !p.kalkti) w.carp.cikar(p); break; }
      case 'alanKalkti': for (const p of alan()?.parcalar || []) if (!p.kalkti) w.carp.cikar(p); sil(w.alanlar, e.alan); break;
      case 'robotKuruldu': w.robotlar.push({ no: e.robot, sahip: e.sahip, takim: e.takim, x: e.x, y: e.y, z: e.z, yaw: e.yaw, can: 60, bitti: false }); break; case 'robotKalkti': sil(w.robotlar, e.robot); break;
      case 'kopyaOlustu': w.kopyalar.push({ no: e.kopya, sahip: e.sahip, takim: e.takim, karakter: e.karakter, x: e.x, y: e.y, z: e.z, yaw: e.yaw, comel: 0, can: 1, isaret: {}, bitti: false }); break; case 'kopyaKalkti': sil(w.kopyalar, e.kopya); break;
      case 'yoldasKuruldu': if (!w.yoldaslar.some((q) => q.no === e.yoldas)) w.yoldaslar.push({ no: e.yoldas, sahip: e.sahip, takim: e.takim, x: e.x, y: e.y, z: e.z, yaw: e.yaw, pitch: 0, vx: 0, vz: 0, comel: 1, yerde: true, can: e.can, bitti: false, t: YETENEKLER.kucukYoldas.yoldas }); break;
      case 'yoldasTasindi': case 'yoldasHasar': { const n = w.yoldaslar.find((q) => q.no === e.yoldas); if (n) e.tip === 'yoldasHasar' ? (n.can = e.can) : Object.assign(n, { x: e.x, y: e.y, z: e.z }); break; } case 'yoldasKalkti': sil(w.yoldaslar, e.yoldas); break;
      case 'sonKonumlar': w.sonGorulen.push({ takim: e.takim, kalan: e.sure, liste: e.konumlar }); break; case 'omurgaUyari': w.kirmalar.push({ oyuncu: e.oyuncu, takim: e.takim, kalan: e.sure }); break; case 'omurgaSayac': { const o = w.oyuncu(e.oyuncu); if (o) o.omurga = { ...o.omurga, les: e.les, esik: e.esik }; break; }
      case 'firsatDogdu': if (e.oyuncu === 1) this.b.firsatT = e.sure; break; case 'atildi': if (e.oyuncu === 1 && e.yetenek === 'canPayi') this.b.firsatT = 0; break;
      case 'gorunurlukDegisti': { const o = w.oyuncu(e.oyuncu); if (o) o.belirT = e.gorunmez ? 0 : 99; break; } // hasar ya da fener ışığı görünmezliği kaldırdı: süreyi host bilir
      case 'golgeOlustu': w.golgeler.push({ no: e.golge, sahip: e.oyuncu, takim: w.oyuncu(e.oyuncu)?.takim, x: e.x, y: e.y, z: e.z, r: 0.5, can: 1 }); break; case 'golgeKalkti': sil(w.golgeler, e.golge); break;
      case 'ruhOlustu': w.ruhlar.push({ no: e.ruh, oyuncu: e.oyuncu, x: e.x, y: e.y, z: e.z, kalan: e.sure }); break; case 'ruhToplandi': case 'ruhSondu': sil(w.ruhlar, e.ruh); break;
    }
  }
  kapat() { for (const k of Object.keys(this.ezilen)) delete this.w[k]; this.dunyaBosalt(); super.kapat(); }
}
