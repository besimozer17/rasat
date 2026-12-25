// BOT YAPAY ZEKÂSI. three.js'e ve sim'in iç durumuna bağlı değil: yalnız 'gorus' okur, gerçek oyuncuyla aynı girdiyi üretir.
// Rastgelelik yalnız tohumdan gelir: aynı tohum + aynı görüş dizisi = aynı girdi dizisi.
//
// Host döngüsü (her 60 Hz adımda):
//   const gozler = new BotGozleri(w);                       // w: YetenekDunyasi, bütün botlar paylaşır
//   const bot = botOlustur({ no, takim, zorluk: 'orta', tohum });
//   const g = gozler.al(no, { silah, hesap, raunt, spike, olaylar, sesler });
//   girdiler.set(no, bot.adim(g, ADIM));                    // {seq, d, yaw, pitch}
//   (raunt.js ile: { ...rauntGorusu(r.ozet(takim), r.tohum) } raunt ve spike alanlarını verir; takım başına adımda bir kez çağırmak yeter)
//   for (const i of bot.istekleriAl()) w.istek(no, i);       // haritadan seçilen yeteneklerin hedefi (oyuncunun harita tıkı)
//   for (const [tur, ad] of bot.alimAl()) satinAl(o, tur, ad); // yalnız alım evresinde dolar (ekonomi.js)
// gorus alanları:
//   ben {no, takim, karakter, h, can, kalkan, canli, yaw, pitch, set, yuva, elde, etkiler, ruh, atesKilidi, susturma: içinde durduğu susturma alanı | null, bicim: Tebdil'in biçimi | null, silah: envanter durumu}
//   dusmanlar [{kimlik,x,y,z,comel,vx,vz}] görülenler · isaretler [{kimlik,x,y,z}] takımın mini haritası · sesler [{tip,x,y,z}] yeni duyulanlar
//   vuruslar [yaw] yeni yenen hasarın yönü · takim [{no,x,y,z,can,canli,dirildi}] · alanlar [{no,tur,x,y,z,r,takim,sahip,noktalar?}] · flaslar [{no,x,y,z}]
//   spike {durum: 'yok'|'tasiniyor'|'yerde'|'kurulu', tasiyan, x, y, z, kalan, cozuluyor, cozmeSuresi}
//   raunt {no, evre: 'alim'|'oyun'|'kuruldu'|'son'|'bitti', kalan, saldiran: takım, tohum, son?, serbest?} · hesap {kredi}
import { ADIM, ISABET } from './ayar.js';
import { DUGME as D, girdi } from './girdi.js';
import { gozY } from './hareket.js';
import { SILAHLAR, KALKANLAR } from './silah-veri.js';
import { rastgele, karma } from './rastgele.js';
import { varsayilanGezinme, Yolcu } from './gezinme.js';
import { YETENEK_DUGME as YD } from './yetenek/girdi.js';
import { yaninda, DURUM, alinirMi, hazirMi } from './yetenek/durum.js';
import { mermiAdim, mermiKur } from './yetenek/mermi.js';
import { gorunmezMi, kisit, korSonme } from './yetenek/durum-etkisi.js';
import { oluyken } from './yetenek/tutsu.js';
import { bagUclari, bagYeri, cikisYeri, gergiYeri } from './yetenek/sarkac.js';
import { azamiCan } from './yetenek/kadro.js';
import { kapiOnde, kapiKirik } from './yetenek/siper.js';
import { kapiEngeli, kapiKapali, kapiKeser, yoldakiKapi } from './kapi.js';
import { damlaBoyu, damlaHizi, yonSapmasi } from './yetenek/ebru.js';
import { birim, fark, ileri, nokta, uzaklik } from './yetenek/vektor.js';

// --- BÜTÜN ZORLUK AYARLARI. tepki: [enAz, enÇok] sn · hata: nişan hatası (derece; zamanla oturur) · oturma: hatanın yarılanma süresi sn · kalan: oturunca hatanın kalan payı
// donus: bakış yayının sertliği (rad/sn) · azamiDonus: derece/sn · sekme: tepme telafisi payı · kafa: kafaya nişan olasılığı · ongoru: hareketli hedefi izleme payı
// yetenek: koşul oluşunca karar başına kullanma olasılığı · yetenekAra: iki yetenek arası sn · flasKac: gördüğü flaştan dönme olasılığı · sesHata: m
export const ZORLUKLAR = {
  kolay: { tepki: [0.55, 0.85], hata: 2.8, kalan: 0.62, oturma: 0.9, donus: 8, azamiDonus: 300, sekme: 0.35, kafa: 0.15, ongoru: 0.4, yetenek: 0.06, yetenekAra: 9, flasKac: 0.1, sesHata: 4, sessiz: 0, durma: 0.6, cekilme: 20 },
  orta: { tepki: [0.32, 0.5], hata: 1.4, kalan: 0.4, oturma: 0.5, donus: 12, azamiDonus: 480, sekme: 0.65, kafa: 0.4, ongoru: 0.7, yetenek: 0.15, yetenekAra: 5, flasKac: 0.4, sesHata: 2, sessiz: 0.5, durma: 0.9, cekilme: 35 },
  zor: { tepki: [0.19, 0.3], hata: 0.85, kalan: 0.35, oturma: 0.28, donus: 17, azamiDonus: 720, sekme: 0.9, kafa: 0.72, ongoru: 0.92, yetenek: 0.3, yetenekAra: 3, flasKac: 0.75, sesHata: 1, sessiz: 0.85, durma: 1, cekilme: 45 },
};
export const BAKIS_KONISI = 100; // derece, tam açı
const SES_MENZIL = { ayakSesi: 30, atildi: 25, atis: 60 };
const RAD = Math.PI / 180, KARAR = 0.17, SORGU = 6, HARITA_SORGU = 15;
const TEHLIKE = ['ates', 'tehlike', 'atesDuvari', 'firtina'];

const sar = (a) => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a <= -Math.PI ? a + 2 * Math.PI : a; };
const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const uz2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const nk = (p) => ({ x: p[0], y: p[1], z: p[2] });
const dz = (p) => [p.x, p.y, p.z];

export const botOlustur = (o) => new Bot(o);

export class Bot {
  constructor({ no, takim, zorluk = 'orta', tohum = 1, gezinme = null }) {
    Object.assign(this, { no, takim, zorluk, z: ZORLUKLAR[zorluk] || ZORLUKLAR.orta, gez: gezinme || varsayilanGezinme() });
    this.r = rastgele(karma(tohum, no, 911)); this.yolcu = new Yolcu(this.gez, this.r); this.kapiIs = null; this.kapiYolcu = null; this.kapiPlan = -1;
    this.t = 0; this.seq = 0; this.d = 0; this.yaw = null; this.pitch = 0; this.vy = 0; this.vp = 0; this.rauntNo = null; this.evre = null;
    this.istekler = []; this.alimlar = []; this.sifirla();
  }
  sifirla() {
    this.hafiza = new Map(); this.kararT = this.t + (this.no % 7) * KARAR / 7; this.gorev = { tur: 'bekle', bak: null }; this.gecti = 0;
    this.hedefNo = null; this.seriKalan = 0; this.seriBekle = 0; this.nisanHata = { y: 0, p: 0, bas: 0 }; this.hataT = 0; this.kafaya = true;
    this.is = null; this.yetenekT = this.t + 1 + this.r() * 2; this.yuvaT = {}; this.atisT = {}; this.kacT = 0; this.kacYon = 0; this.flasGorulen = new Set();
    this.vurusT = -9; this.vurusYon = 0; this.siper = null; this.siperT = 0; this.kacis = null; this.yanYon = this.r() < 0.5 ? -1 : 1; this.yanT = 0; this.bakT = 0; this.bakEk = 0;
    this.gergiT = 0; this.kazanT = 0; this.kordon = null; this.alanImza = ''; this.tehlikeler = []; this.dumanT = 0; this.sonOlumT = -99; this.olu = new Set(); this.tut = 0; this.tutT = 0; this.gorT = -9; this.donT = 0; this.nerede = null; this.yavasIste = false; this.susT = -9; this.yolcu.dur(); this.kapiIs = null; this.kapiPlan = -1;
  }
  istekleriAl() { const l = this.istekler; if (l.length) this.istekler = []; return l; }
  alimAl() { const l = this.alimlar; if (l.length) this.alimlar = []; return l; }
  ara([a, b]) { return a + (b - a) * this.r(); }

  adim(g, dt) {
    this.t += dt; this.seq++; const b = g.ben, h = b.h;
    if (this.yaw === null) { this.yaw = b.yaw ?? 0; this.pitch = b.pitch ?? 0; }
    const rn = g.raunt?.no ?? 0, evre = g.raunt?.evre || 'oyun';
    if (rn !== this.rauntNo) { this.rauntNo = rn; this.sifirla(); this.alindi = this.novaAlindi = false; this.yerdeT = null; this.yaw = b.yaw ?? this.yaw; this.pitch = 0; this.vy = this.vp = 0; }
    if (!b.canli) { this.is = null; this.yolcu.dur(); this.d = this.oluKarar(b); return girdi(this.seq, this.d, this.yaw, this.pitch); } this.oluT = 0;
    this.goz = { x: h.x, y: gozY(h), z: h.z };
    if (evre === 'alim') {
      if (!this.alindi && this.t >= this.kararT) { this.alindi = true; this.alimlar = alimListesi(this, g); }
      if (!g.raunt.serbest) return this.novaAl(g, dt);
    } else if (evre === 'oyun' || evre === 'kuruldu') this.gecti += dt;
    this.algi(g);
    if (this.t >= this.kararT) { this.kararT = this.t + KARAR; this.karar(g); }
    const k = { d: 0, dx: 0, dz: 0, dur: false, bak: null, donus: 6, azami: 260 };
    if (b.susturma) this.susT = this.t + 0.5; this.hareketSec(g, k, dt); this.bakisSec(g, k); this.yetenekYurut(g, k); this.bicimYurut(g, k); this.kosuYurut(g, k); this.kazanYurut(g, k); this.silahKullan(g, k);
    this.dondur(k, dt); this.tuslar(b, k);
    this.d = k.d; return girdi(this.seq, k.d, this.yaw, this.pitch);
  }

  // Alım evresi: yalnız botlardan oluşan saldıran takımda plana göre seçilen bot yerdeki Nova'yı alır; takımda insan varsa ona bırakılır
  novaAl(g, dt) {
    const sp = g.spike, k = { d: 0, dx: 0, dz: 0, dur: true, donus: 6, azami: 260 }, l = (g.takim || []).filter((q) => q.canli).map((q) => q.no).concat(this.no).sort((a, b) => a - b), h = g.ben.h;
    if (sp?.durum === 'yerde' && g.raunt.saldiran === this.takim && !g.raunt.insan?.size && l[karma(g.raunt.tohum ?? 0, this.rauntNo, 7) % l.length] === this.no) { this.yolcu.git([sp.x, sp.y, sp.z], []); const a = this.yolcu.adim(h, dt); k.dx = a.dx; k.dz = a.dz; }
    if (k.dx || k.dz || Math.hypot(h.vx, h.vz) > 1.2) this.tuslar(g.ben, k); this.d = k.d; return girdi(this.seq, k.d, this.yaw, this.pitch);
  }

  // --- algı ve hafıza
  algi(g) {
    const t = this.t, m = this.hafiza;
    for (const e of m.values()) e.gorunur = false;
    for (const q of g.dusmanlar || []) {
      let e = m.get(q.kimlik);
      if (!e || !e.goz || t - e.t > 1.5) { const once = !!e; e = { kimlik: q.kimlik, goz: true, ilk: t, tepki: this.ara(this.z.tepki) * (once ? 0.85 : 1), t }; m.set(q.kimlik, e); }
      else if (t - e.t > 0.25) { e.ilk = t; e.tepki = Math.max(this.z.tepki[0] * 0.6, this.ara(this.z.tepki) * 0.6); } // aynı köşeden yeniden çıkan: daha hazır
      e.x = q.x; e.y = q.y; e.z = q.z; e.comel = q.comel || 0; e.ufak = !!q.ufak; e.kapida = !!q.kapida; e.vx = q.vx || 0; e.vz = q.vz || 0; e.t = t; e.gorunur = true; this.gorT = t;
    }
    for (const q of g.isaretler || []) { const e = m.get(q.kimlik); if (e?.gorunur) continue; if (!e || !e.goz || t - e.t > 0.6) m.set(q.kimlik, { kimlik: q.kimlik, goz: false, x: q.x, y: q.y, z: q.z, comel: 0, vx: 0, vz: 0, t, ilk: t, tepki: 9 }); }
    for (const s of g.sesler || []) {
      const u = uz2(s, this.goz); if (u > (s.menzil ?? SES_MENZIL[s.tip] ?? 20)) continue;
      const p = this.z.sesHata * (0.4 + u / 20), x = s.x + (this.r() - 0.5) * p, z = s.z + (this.r() - 0.5) * p; m.set('ses', { kimlik: 'ses', ses: true, x, y: s.y, z, comel: 0, vx: 0, vz: 0, t, ilk: t, tepki: 9 });
    }
    for (const y of g.vuruslar || []) { this.vurusT = t; this.vurusYon = sar(y + (this.r() - 0.5) * 0.35); }
    for (const f of g.flaslar || []) if (!this.flasGorulen.has(f.no)) { this.flasGorulen.add(f.no); if (this.r() < this.z.flasKac && uz2(f, this.goz) < 20) { this.kacT = t + 0.65; this.kacYon = this.yonu(f) + Math.PI; } }
    for (const q of g.takim || []) if (!q.canli && !this.olu.has(q.no)) { this.olu.add(q.no); this.sonOlumT = t; } else if (q.canli) this.olu.delete(q.no);
    for (const [k, e] of m) if (t - e.t > 12) m.delete(k);
    this.gor = null; let en = Infinity;
    for (const e of m.values()) if (e.gorunur) { const u = uz2(e, this.goz) - (e.kimlik === this.hedefNo ? 4 : 0) + (e.ufak ? 8 : 0); if (u < en) { en = u; this.gor = e; } }
    if (this.gor && this.gor.kimlik !== this.hedefNo) this.hedefSec(g, this.gor);
    if (!this.gor && this.hedefNo !== null && t - this.gorT > 1.5) this.hedefNo = null;
  }
  hedefSec(g, e) { this.hedefNo = e.kimlik; this.nisanHata.bas = this.t; this.hataT = 0; this.seriKalan = 0; const s = SILAHLAR[g.ben.silah?.elde]?.sinif; this.kafaya = s !== 'pompali' && s !== 'nisanci' && this.r() < this.z.kafa; }
  // En yeni ipucu (görülmüş, işaretli ya da duyulmuş), 'yas' saniyeden yeni
  ipucu(yas, uzak = 40) { let en = null; for (const e of this.hafiza.values()) if (!e.gorunur && this.t - e.t <= yas && uz2(e, this.goz) < uzak && (!en || (e.t - (e.ses ? 1 : 0)) > (en.t - (en.ses ? 1 : 0)))) en = e; return en; }
  yonu(p) { return Math.atan2(-(p.x - this.goz.x), -(p.z - this.goz.z)); }
  egim(p) { return Math.atan2(p.y - this.goz.y, Math.max(0.3, uz2(p, this.goz))); }

  // --- 6 Hz karar: tehlike, görev, yetenek seçimi
  karar(g) {
    this.alanlariOku(g);
    const s = this.saldiran = g.raunt?.saldiran === this.takim; this.takimim = (g.takim || []).filter((q) => q.canli);
    const sira = [...this.takimim.map((q) => q.no), this.no].sort((a, b) => a - b); this.sira = sira.indexOf(this.no); this.sayi = sira.length;
    this.plan = karma(g.raunt?.tohum ?? 0, this.rauntNo, s ? 7 : 13); // takımın ortak kararı: bütün botlarda aynı çıkar
    this.gorev = s ? this.saldiriGorevi(g) : this.savunmaGorevi(g);
    if (this.gorev.yer) this.yolcu.git(this.gorev.yer, this.engeller); else this.yolcu.dur();
    this.nerede = this.gez.bolgeAdi(this.goz.x, this.goz.z);
    if (!this.is && this.t >= this.yetenekT && g.raunt?.evre !== 'alim') this.yetenekSec(g);
    else if (!this.is && g.raunt?.evre !== 'alim' && g.ben.set && Object.values(g.ben.set).some((t) => KURALLAR[t?.id]?.acil)) this.yetenekSec(g, true); // can derdi iki yetenek arasını beklemez
  }
  alanlariOku(g) {
    const b = g.ben, l = [], e = []; let imza = ''; this.dumanlar = [];
    for (const a of g.alanlar || []) {
      const zararsiz = (a.tur === 'firtina' && a.takim === this.takim) || a.sahip === this.no && (a.tur === 'atesDuvari' || b.set?.pasif?.id === 'atesIyilesme');
      if (TEHLIKE.includes(a.tur) && !zararsiz) {
        if (a.noktalar) for (let i = 0; i < a.noktalar.length; i += 2) l.push({ x: a.noktalar[i].x, z: a.noktalar[i].z, r: 1.3, ek: 14 }); else l.push({ x: a.x, z: a.z, r: a.r + 0.5, ek: 14 });
        imza += a.no + ':' + (a.noktalar ? a.noktalar.length >> 3 : 0) + ' ';
      } else if (a.tur === 'duman') { this.dumanlar.push(a); e.push({ x: a.x, z: a.z, r: a.r, ek: 2.5 }); imza += a.no + ' '; }
      else if (a.tur === 'esikKapi') { e.push({ x: a.x, z: a.z, r: 0.95, ek: 3 }); imza += a.no + ' '; } /* dikili kapı: yanından dolaş */
      else if (a.takim !== this.takim && (a.tur === 'yavas' || a.tur === 'agit' || a.tur === 'kirilma' || ((a.tur === 'boyaLekesi' || a.tur === 'dugumAg') && !a.etkin))) { e.push({ x: a.x, z: a.z, r: a.r, ek: 3 }); imza += a.no + ' '; }
    }
    for (const q of g.kapilar || []) if (kapiKapali(q)) { e.push(kapiEngeli(q)); imza += 'K' + q.no + ' '; } // kapalı düğmeli kapı: başka yoldan
    this.tehlikeler = l; this.engeller = [...l, ...e];
    if (imza !== this.alanImza) { this.alanImza = imza; this.yolcu.engeller = this.engeller; this.yolcu.yol = null; this.yolcu.planT = Math.min(this.yolcu.planT, this.yolcu.t); }
    this.kacis = l.some((o) => uz2(o, this.goz) < o.r) ? this.gez.cikis(dz(b.h), l) : null; if (this.kacis && kapiKeser(g.kapilar, b.h, this.kacis)) this.kacis = null;
  }
  bolge(k) { const b = this.gez.bolgeler; return b[k] || Object.values(b)[0]; }
  spikeAlani(sp) { return this.gez.kurmada(sp.x, sp.z) || this.gez.bolgeAdi(sp.x, sp.z) || this.enYakinBolge(sp); }
  enYakinBolge(p) { let en = null, e = Infinity; for (const [k, b] of Object.entries(this.gez.bolgeler)) { const u = Math.hypot(b.merkez[0] - p.x, b.merkez[2] - p.z); if (u < e) { e = u; en = k; } } return en; }
  enYakinMi(p, haric = 0) { const u = uz2(p, this.goz); return !this.takimim.some((q) => { if (haric?.has?.(q.no) || q.no === haric) return false; const v = uz2(p, q); return v < u - 0.01 || (Math.abs(v - u) <= 0.01 && q.no < this.no); }); }
  kalkanYeri(l, k) { return l[(this.sira + k) % l.length]; }

  saldiriGorevi(g) {
    const sp = g.spike || { durum: 'yok' }, adlar = Object.keys(this.gez.bolgeler), kalan = g.raunt?.kalan ?? 99, benTasiyorum = sp.durum === 'tasiniyor' && sp.tasiyan === this.no;
    if (sp.durum === 'kurulu') { // koru: bombayı gören ayrı noktalar; çözülüyorsa bombaya bak ve yaklaş
      const b = this.bolge(this.spikeAlani(sp)), k = this.kalkanYeri(b.koruma, this.plan % 3), s = nk([sp.x, sp.y ?? 0, sp.z]);
      if (sp.cozuluyor) return { tur: 'koru', alan: b, yer: this.gez.goruyor(dz(g.ben.h), dz(s), 1.6, 0.9) ? null : dz(s), bak: { ...s, y: s.y + 1 }, acil: true };
      if (sp.kalan != null && sp.kalan < 4 && uz2(s, this.goz) < 18) return { tur: 'kac', yer: this.uzaklas(s), bak: null, acil: true };
      return { tur: 'koru', alan: b, yer: k.yer, bak: this.tutusBakisi(b, s) };
    }
    // yerdeki Nova: insan takım arkadaşına 4 sn öncelik; almazsa en yakın bot alır (yerde unutulup raunt kilitlenmesin)
    if (sp.durum !== 'yerde') { this.yerdeT = null; if (sp.durum === 'tasiniyor') this.novaAlindi = true; } else this.yerdeT ??= this.gecti;
    const insan = g.raunt?.insan, bekle = !!insan?.size && this.gecti - this.yerdeT < 4;
    if (sp.durum === 'yerde' && !(bekle && !this.novaAlindi) && this.enYakinMi(sp, bekle ? 0 : insan)) return { tur: 'al', yer: [sp.x, sp.y ?? 0, sp.z], acil: true };
    let ad = adlar[this.plan % adlar.length]; const tas = sp.durum === 'tasiniyor' && this.takimim.find((q) => q.no === sp.tasiyan);
    if (tas) ad = this.gez.bolgeAdi(tas.x, tas.z) || ad; // spike'ı taşıyan başka alana girdiyse ona uy
    const b = this.bolge(ad), gir = b.girisler?.length ? b.girisler : [{ yer: b.merkez, once: b.merkez }], ana = (this.plan >>> 4) % gir.length;
    const gr = gir[this.sira < 3 || benTasiyorum ? ana : (ana + 1) % gir.length], girisSn = 13 + (this.plan >>> 8) % 9 + (benTasiyorum ? 2 : 0);
    const icerde = this.takimim.some((q) => this.gez.bolgeAdi(q.x, q.z) === ad);
    if (this.gecti < girisSn && kalan > 45 && !icerde && this.nerede !== ad) return { tur: 'toplan', alan: b, giris: gr, yer: gr.once, bak: nk([gr.yer[0], gr.yer[1] + 1.5, gr.yer[2]]), hazirlik: girisSn - this.gecti };
    if (benTasiyorum) {
      const l = b.kurmaYerleri; if (this.kurmaYeri?.r !== this.rauntNo || this.kurmaYeri.ad !== ad) this.kurmaYeri = { r: this.rauntNo, ad, yer: l[(this.r() * l.length) | 0] };
      const yerinde = this.gez.kurmada(this.goz.x, this.goz.z) === ad, sakin = this.t - this.gorT > 1.2 && this.t - this.vurusT > 1.2;
      const kuruyor = yerinde && !this.gor && (sakin || kalan < 12) && (this.yolcu.vardi || this.gorev.kur || uz2(nk(this.kurmaYeri.yer), this.goz) < 1.2 || kalan < 12);
      return { tur: 'kur', alan: b, giris: gr, yer: kuruyor ? null : this.kurmaYeri.yer, kur: kuruyor, bak: this.tutusBakisi(b, null) };
    }
    const k = this.kalkanYeri(b.koruma, this.plan % 5); return { tur: 'gir', alan: b, giris: gr, yer: k.yer, bak: this.tutusBakisi(b, null) };
  }
  savunmaGorevi(g) {
    const sp = g.spike || { durum: 'yok' }, adlar = Object.keys(this.gez.bolgeler);
    if (sp.durum === 'kurulu') {
      const b = this.bolge(this.spikeAlani(sp)), s = nk([sp.x, sp.y ?? 0, sp.z]), u = uz2(s, this.goz), sure = sp.cozmeSuresi ?? 7, kalan = sp.kalan ?? 40;
      if (kalan < sure - 0.2 && !this.gorev.coz) return { tur: 'kac', yer: u < 30 ? this.uzaklas(s) : null, acil: true };
      const yakin = this.takimim.filter((q) => uz2(q, s) < 18).length, acele = kalan < sure + 12, ben = this.enYakinMi(s);
      if (!acele && u > 14 && u < 24 && yakin < Math.min(2, this.takimim.length) && this.gecti - (this.retakeT ??= this.gecti) < 9) return { tur: 'geriAl', alan: b, yer: null, bak: { ...s, y: s.y + 1.4 } }; // takımı bekle
      if (ben) { const yerinde = u < 1.1, sakin = this.t - this.gorT > 1.5; return { tur: 'coz', alan: b, yer: yerinde && (sakin || acele) ? null : dz(s), coz: yerinde && !this.gor && (sakin || acele), bak: this.tutusBakisi(b, s), acil: true }; }
      return { tur: 'geriAl', alan: b, yer: this.kalkanYeri(b.koruma, 1).yer, bak: this.tutusBakisi(b, s) };
    }
    this.retakeT = undefined;
    // yer dağılımı: 2 + 2 + 1 (son kişi ortadan dönen). Tehdit bir alanda toplanınca dönülür.
    const p = this.plan % adlar.length, orta = this.sayi >= 5 && this.sira === 4; let ad = adlar[(this.sira + p) % adlar.length];
    const say = {}; for (const e of this.hafiza.values()) if (this.t - e.t < 5) { const k = this.gez.bolgeAdi(e.x, e.z); if (k) say[k] = (say[k] || 0) + (e.ses ? 0.6 : 1); }
    if (sp.durum === 'yerde') { const k = this.gez.bolgeAdi(sp.x, sp.z); if (k) say[k] = (say[k] || 0) + 1; }
    for (const k of adlar) if (k !== ad && (say[k] || 0) >= (orta ? 1 : 2) && !(say[ad] >= 1)) { this.donAd = k; this.donT = this.t + 12; }
    const donuyor = this.t < this.donT; if (donuyor) ad = this.donAd;
    const b = this.bolge(ad), l = b.tutma; if (this.t > this.tutT) { this.tutT = this.t + 14 + this.r() * 14; this.tut = (this.r() * l.length) | 0; }
    const k = l[(this.tut + this.sira) % l.length], gr = b.girisler?.[k.giris]; return { tur: 'tut', alan: b, giris: gr, yer: k.yer, bak: { x: k.bak[0], y: k.bak[1] + 1.5, z: k.bak[2] }, donuyor };
  }
  uzaklas(s) { const b = Object.values(this.gez.bolgeler).map((q) => q.merkez).sort((p, q) => Math.hypot(q[0] - s.x, q[2] - s.z) - Math.hypot(p[0] - s.x, p[2] - s.z)); return b[0]; }
  // Alan içinde beklerken bakılacak yer: girişler arasında gezinir
  tutusBakisi(b, s) { const l = b.girisler || []; if (!l.length) return s && { ...s, y: s.y + 1 }; const q = l[(this.sira + Math.floor(this.t / 3.5)) % l.length].yer; return { x: q[0], y: q[1] + 1.5, z: q[2] }; }

  // --- hareket
  hareketSec(g, k, dt) {
    const b = g.ben, h = b.h, e = this.gor, gv = this.gorev, kor = (b.etkiler || []).find((q) => q.tur === 'kor' && (q.siddet ?? 1) > 0.4 && q.kalan > korSonme(q.sure) * 0.5);
    const git = (p, varis = 0.4) => { const x = p[0] - h.x, z = p[2] - h.z, u = Math.hypot(x, z); if (u > varis) { k.dx = x / u; k.dz = z / u; return true; } return false; };
    if (this.kacis) { git(this.kacis); this.yolcu.bekledi(h); return; } // yanan yerden çık: her şeyden önce
    if (gv.kur || gv.coz) { k.d |= D.kullan; k.dur = true; this.yolcu.bekledi(h); if (!e) return; }
    const w = b.silah, m = w?.mermi?.[w.elde], dolu = !m || m.sarjor > 0, ip = this.ipucu(kor ? 4 : 2.5, 30), tehdit = e || ip;
    // siper: kör, az canlı ya da şarjörsüzken tehdidin göremediği yere çekil
    if (tehdit && this.t > this.siperT && (kor || (e && (b.can <= this.z.cekilme || !dolu)))) { this.siperT = this.t + 1; this.siper = this.gez.siper(dz(h), [tehdit.x, tehdit.y, tehdit.z], 8, this.tehlikeler); if (this.siper && kapiKeser(g.kapilar, h, this.siper)) this.siper = null; }
    if (this.siper && (this.t > this.siperT + 1.5 || !tehdit)) this.siper = null;
    if (this.siper) { if (git(this.siper)) { this.yolcu.bekledi(h); return; } if (!e) { k.dur = true; if (kor) k.d |= D.comel; this.yolcu.bekledi(h); return; } }
    const bicimde = b.bicim && b.bicim.tur !== 'azman'; // ateş edemez: durup savaşmaz, yoluna koşar
    if (e && !kor && !bicimde) { this.savasHareketi(b, e, k); this.yolcu.bekledi(h); return; }
    // az önce görülen düşman: kısa süre açıyı tut, sonra göreve dön
    if (ip && ip.goz && this.t - ip.t < 1.4 && !gv.acil && !bicimde) { k.dur = true; this.yolcu.bekledi(h); return; }
    if (this.is?.dur) { k.dur = true; this.yolcu.bekledi(h); return; }
    if (g.kapilar && this.kapiyaGit(g, k, dt)) { this.yolcu.bekledi(h); return; }
    const a = this.yolcu.adim(h, dt); if (!a.dx && !a.dz) return;
    // duman: acelesi yoksa kenarında bekle (en çok 5 sn), içeride durma
    if (!gv.acil && this.dumanlar?.length) {
      const x = h.x + a.dx * 1.2, z = h.z + a.dz * 1.2;
      for (const s of this.dumanlar) if (Math.hypot(s.x - x, s.z - z) < s.r && Math.hypot(s.x - h.x, s.z - h.z) >= s.r) { this.dumanT ||= this.t + 5; if (this.t < this.dumanT) { k.dur = true; this.yolcu.bekledi(h); return; } }
    } else this.dumanT = 0;
    k.dx = a.dx; k.dz = a.dz; if (a.zipla) k.d |= D.zipla;
    if (!gv.acil && gv.tur !== 'gir' && gv.tur !== 'kur' && this.sessizMi(ip)) k.d |= D.yuru;
  }
  // Düğmeli kapı: yol ancak kapalı bir kapıdan geçiyorsa (başka geçit yok) bu taraftaki en yakın düğmeye gider, basar, açılmasını yanında bekler
  kapiyaGit(g, k, dt) {
    const h = g.ben.h, y = this.yolcu; if (!y.yol) return false;
    if (this.kapiPlan !== y.plan) {
      this.kapiPlan = y.plan; const q = yoldakiKapi(g.kapilar, y.yol, y.i), eski = this.kapiIs; this.kapiIs = null;
      if (q) { let en = null, e = Infinity; for (const d of q.dugmeler) { const p = this.gez.yakinYer(d.x + d.nx * 0.85, d.z + d.nz * 0.85, null, 1.2), l = p && Math.abs(p[1] - d.y) < 2.2 && this.gez.yol(dz(h), p, this.engeller), u = l ? this.gez.uzunluk(l) : Infinity; if (u < e && !yoldakiKapi(g.kapilar, l)) { e = u; en = { d, p }; } } this.kapiIs = { k: q, ...en, bas: eski?.k === q ? eski.bas : this.t }; this.kapiYolcu ||= new Yolcu(this.gez); }
    }
    const i = this.kapiIs; if (!i) return false; if (!kapiKapali(i.k)) { this.kapiIs = null; return false; }
    if (!i.d) { const p = [(i.k.v.x0 + i.k.v.x1) / 2, h.y, (i.k.v.z0 + i.k.v.z1) / 2]; if (Math.hypot(p[0] - h.x, p[2] - h.z) > 3) return false; k.dur = true; k.bak = { x: p[0], y: h.y + 1.5, z: p[2] }; return true; } // bu yanda düğme yok: önünde bekler
    const u = Math.hypot(i.d.x - h.x, i.d.z - h.z); if (u > 1.35) { this.kapiYolcu.git(i.p, this.engeller); const a = this.kapiYolcu.adim(h, dt, 0.35); k.dx = a.dx; k.dz = a.dz; if (a.zipla) k.d |= D.zipla; if (u > 3 || a.dx || a.dz) return true; k.dx = (i.d.x - h.x) / u; k.dz = (i.d.z - h.z) / u; return true; }
    k.dur = true; k.bak = i.d; if (i.k.hedef && i.k.bek <= 0 && !(this.d & D.kullan) && Math.abs(sar(this.yonu(i.d) - this.yaw)) < 0.6) k.d |= D.kullan; return true;
  }
  sessizMi(ip) { if (this.t > this.bakSesT || this.bakSesT === undefined) { this.bakSesT = this.t + 3; this.yavasIste = this.r() < this.z.sessiz; } return this.yavasIste && ((ip && uz2(ip, this.goz) < 16) || (this.gorev.tur === 'toplan' && this.gorev.yer && Math.hypot(this.gorev.yer[0] - this.goz.x, this.gorev.yer[2] - this.goz.z) < 6)); }
  yakinDovus(b) { return b.bicim?.tur === 'azman' || !!b.susturma || this.t < this.susT; } // silahlar susmuş: bıçak (alandan çıkınca yarım saniye daha, sınırda gidip gelmesin)
  savasHareketi(b, e, k) {
    const h = b.h, u = uz2(e, h), yd = this.yakinDovus(b), a = b.susturma, s = SILAHLAR[yd ? 'bicak' : b.silah?.elde], yakinci = s && (s.yakin || s.sinif === 'pompali' || (s.sinif === 'hafif' && u > 16));
    const yx = (e.x - h.x) / (u || 1), yz = (e.z - h.z) / (u || 1), ac = (x, z) => this.gez.yurunur(h.x + x * 0.9, h.z + z * 0.9);
    if (a && a.takim !== b.takim && u > 8) { // rakibin alanında, düşman bıçağa uzak: en kısa yoldan dışarı
      const m = Math.hypot(h.x - a.x, h.z - a.z) || 1, dx = (h.x - a.x) / m, dy = (h.z - a.z) / m;
      for (const f of [0, 0.7, -0.7, 1.4, -1.4]) { const x = dx * Math.cos(f) - dy * Math.sin(f), z = dx * Math.sin(f) + dy * Math.cos(f); if (ac(x, z)) { k.dx = x; k.dz = z; return; } }
    }
    if (yakinci && u > (s.yakin ? 1.2 : 8)) { if (ac(yx, yz)) { k.dx = yx; k.dz = yz; } return; }
    const atabilir = this.t >= e.ilk + e.tepki && this.t >= this.seriBekle; // ateş anında dur, arada yana adımla
    if (atabilir && u > 5) { k.dur = true; if (u > 18 && this.seriKalan > 2 && this.zorluk !== 'kolay') k.d |= D.comel; return; }
    if (this.t > this.yanT) { this.yanT = this.t + 0.25 + this.r() * 0.45; if (this.r() < 0.6) this.yanYon *= -1; }
    let x = -yz * this.yanYon, z = yx * this.yanYon; if (!ac(x, z)) { this.yanYon *= -1; x = -x; z = -z; } if (ac(x, z)) { k.dx = x; k.dz = z; }
  }

  // --- bakış
  bakisSec(g, k) {
    this.kordon = null; const t = this.t, e = this.gor, gv = this.gorev, hizli = () => { k.donus = this.z.donus; k.azami = this.z.azamiDonus; };
    if (t < this.kacT) { k.yaw = this.kacYon; k.pitch = 0; hizli(); return; }
    if (e && t >= e.ilk + e.tepki * 0.55) { hizli(); this.nisanAl(g, e, k); return; }
    if (e) { k.yaw = this.yaw; k.pitch = this.pitch; return; } // henüz fark etmedi: bakış donar
    if (t - this.vurusT < 1.2 && t - this.vurusT > this.z.tepki[0] * 0.7) { k.yaw = this.vurusYon; k.pitch = 0; hizli(); return; }
    const ip = this.ipucu(4, 32); if (ip && t - ip.t > (ip.goz ? 0 : this.z.tepki[0])) { k.bak = { x: ip.x, y: ip.y + 1.5, z: ip.z }; k.donus = Math.min(10, this.z.donus); k.azami = 360; return; }
    if ((this.kordon = this.kordonNoktasi(g.ben))) { k.bak = this.kordon; hizli(); return; }
    if (k.bak) return; // kapı düğmesine bakıyor
    if (gv.bak && (this.yolcu.vardi || !gv.yer)) { k.bak = gv.bak; this.salin(k, 6); return; }
    const p = this.yolcu.ileri(g.ben.h, 6); // yolun ilerisine, kafa hizasına bak; alana girerken köşelere göz at
    if (p) { k.bak = { x: p[0], y: p[1] + 1.55, z: p[2] }; if (gv.tur === 'gir' || gv.tur === 'kur' || gv.tur === 'geriAl' || gv.tur === 'coz') this.salin(k, 40); } else if (gv.bak) k.bak = gv.bak;
  }
  salin(k, aci) { const t = this.t; if (t > this.bakT) { const goz = this.r() < 0.45; this.bakEk = goz ? (this.r() - 0.5) * 2 * aci * RAD : 0; this.bakT = t + (goz ? 0.45 : 0.7 + this.r() * 0.8); } k.ekYaw = this.bakEk; }
  nisanAl(g, e, k) {
    const w = g.ben.silah, h = g.ben.h, z = this.z, u = Math.max(0.5, uz2(e, h)), t = this.t, sersem = (g.ben.etkiler || []).some((q) => q.tur === 'sersem'), kirik = !sersem && !!yonSapmasi(g.ben); // sersemken hedefte duramaz
    if (sersem !== !!this.sersemdi) { this.sersemdi = sersem; this.hataT = 0; }
    if (t > this.hataT) { // hata zamanla oturur; hedef hızlı kayıyorsa büyür
      this.hataT = t + 0.22 + this.r() * 0.16; const yas = t - this.nisanHata.bas, yanal = Math.abs((e.vx * (e.z - h.z) - e.vz * (e.x - h.x)) / u), n = z.hata * (z.kalan + (1 - z.kalan) * Math.pow(0.5, yas / z.oturma)) * (0.6 + 6 / (u + 4)) * (1 + yanal * 0.3 * (1.05 - z.ongoru)) * (sersem ? 2 : 1) + (sersem ? 3.5 : kirik ? 1.2 : 0), a = this.r() * 2 * Math.PI, q = n * Math.sqrt(this.r());
      this.nisanHata.y = Math.cos(a) * q * RAD; this.nisanHata.p = Math.sin(a) * q * 0.7 * RAD;
    }
    const on = (1.4 / z.donus) * z.ongoru, x = e.x + (e.vx - h.vx) * on, zz = e.z + (e.vz - h.vz) * on, y = e.y + (e.kapida && this.zorluk !== 'kolay' ? 0.22 /* kapının altı açık: ayaklarına */ : this.kafaya ? 1.66 - 0.52 * e.comel : 1.2 - 0.46 * e.comel);
    let yaw = this.yonu({ x, z: zz }), pitch = this.egim({ x, y, z: zz });
    this.gercek = { yaw: this.yonu(e) + this.nisanHata.y, pitch: this.egim({ x: e.x, y, z: e.z }) + this.nisanHata.p, u };
    if (w) w.dengesiz = true; // fareyle karşılama kolaylığı yalnız insanda
    if (w && !g.ben.elde) { yaw -= w.tepmeY * z.sekme * RAD; pitch -= w.tepmeP * z.sekme * RAD; }
    k.yaw = yaw + this.nisanHata.y; k.pitch = pitch + this.nisanHata.p;
  }
  dondur(k, dt) { // yay: hızlanır, hafif aşar, oturur
    if (k.bak) { k.yaw = this.yonu(k.bak); k.pitch = this.egim(k.bak); }
    if (k.yaw === undefined) { k.yaw = this.yaw; k.pitch = this.pitch * 0.98; }
    const o = k.donus, s = 2 * 0.72 * o, ust = k.azami * RAD, ey = sar(k.yaw + (k.ekYaw || 0) - this.yaw), ep = sinirla(k.pitch, -1.5, 1.5) - this.pitch;
    this.vy = sinirla(this.vy + (o * o * ey - s * this.vy) * dt, -ust, ust); this.vp = sinirla(this.vp + (o * o * ep - s * this.vp) * dt, -ust, ust);
    this.yaw = sar(this.yaw + this.vy * dt); this.pitch = sinirla(this.pitch + this.vp * dt, -1.5, 1.5);
  }

  // --- silah
  silahKullan(g, k) {
    const b = g.ben, w = b.silah; if (!w || this.is || b.elde) { if (b.elde && !this.is) this.ultiSilahi(g, k); return; }
    const e = this.gor, s = SILAHLAR[w.elde], m = w.mermi[w.elde], toplam = (y) => { const q = w.mermi[w.yuva[y]]; return q ? q.sarjor + q.yedek : 0; }, t = this.t;
    const bas = (bit) => { if (!(this.d & bit)) k.d |= bit; };
    // elde ne olmalı: ana silah > tabanca > bıçak; yakında şarjör boşsa tabancaya geç
    const yd = this.yakinDovus(b); let yuva = yd ? 3 : toplam(1) ? 1 : toplam(2) ? 2 : 3; const u = e ? uz2(e, b.h) : 99;
    if (yuva === 1 && e && u < 14 && w.mermi[w.yuva[1]].sarjor === 0 && w.mermi[w.yuva[2]]?.sarjor > 3) yuva = 2;
    if (w.yuva[yuva] && w.elde !== w.yuva[yuva] && (yd || !(w.elde === w.yuva[2] && e && m?.sarjor > 0))) { bas(D['silah' + yuva]); return; }
    if (m && w.dolum <= 0 && w.cekme <= 0 && m.yedek > 0 && (m.sarjor === 0 || (!e && t - this.gorT > 2 && !this.ipucu(2, 20) && m.sarjor < s.sarjor * 0.6))) { bas(D.doldur); return; }
    const durbun = s.nisan?.tur === 'durbun';
    if (durbun) { const ist = (e || this.ipucu(3, 40)) && (e ? u > 7 : true); if (w.surgu <= 0 && w.cekme <= 0 && w.dolum <= 0 && !!ist !== w.kademe > 0) bas(D.nisan); }
    else if (s.nisan && e && u > 20 && this.zorluk !== 'kolay' && s.sinif !== 'tabanca') k.d |= D.nisan;
    if (this.kordon && !b.atesKilidi && !(this.d & D.ates) && Math.hypot(sar(this.yaw - this.yonu(this.kordon)), this.pitch - this.egim(this.kordon)) < 0.05) { k.d |= D.ates; return; }
    if (!e || b.atesKilidi || !this.gercek || t < e.ilk + e.tepki || w.dolum > 0 || w.cekme > 0) return;
    if (s.yakin) { if (u < s.menzil) k.d |= D.ates; return; }
    if (!m || m.sarjor <= 0 || t < this.seriBekle || (durbun && u > 7 && w.nisan < 1)) return;
    const hy = sar(this.yaw + w.tepmeY * RAD - this.gercek.yaw), hp = this.pitch + w.tepmeP * RAD - this.gercek.pitch, pay = Math.atan((this.kafaya ? 0.17 : 0.3) / u) * (s.sinif === 'pompali' ? 1.6 : 1) + (this.seriKalan > 0 ? 0.018 : 0);
    if (Math.hypot(hy, hp) > pay || this.dostVar(u)) return;
    const hiz = Math.hypot(b.h.vx, b.h.vz), yakin = u < 5 || (s.sinif !== 'tufek' && s.sinif !== 'nisanci' && s.sinif !== 'agir' && u < 8); // koşarken ateş yok (çok yakın dışında)
    if (!yakin && (hiz > s.hiz * (s.esik ?? ISABET.esik) * 0.98 || !b.h.yerde)) { if (this.durmaZar === undefined || t > this.durmaT) { this.durmaT = t + 0.4; this.durmaZar = this.r() < this.z.durma; } if (this.durmaZar) { k.dur = true; k.dx = k.dz = 0; return; } }
    if (this.seriKalan <= 0) this.seriKalan = !s.tam ? 1 : u < 9 ? 14 : u < 16 ? 5 + ((this.r() * 3) | 0) : u < 25 ? 3 + ((this.r() * 2) | 0) : 1 + ((this.r() * 2) | 0);
    if (!s.tam && this.d & D.ates) return; // tek tek: tetiği bırak
    if (s.tam || w.bekle <= 0) k.d |= D.ates; if (w.bekle > 1 / 60 + 1e-6) return;
    if (--this.seriKalan <= 0) this.seriBekle = t + (s.tam ? (u < 9 ? 0.12 : 0.24 + u * 0.007) : u < 12 ? 0.04 : 0.08 + u * 0.008) * (this.zorluk === 'kolay' ? 1.5 : 1);
  }
  dostVar(u) { const x = -Math.sin(this.yaw), z = -Math.cos(this.yaw); return (this.takimim || []).some((q) => { const a = q.x - this.goz.x, c = q.z - this.goz.z, i = a * x + c * z; return i > 0.3 && i < u && Math.abs(a * z - c * x) < 0.45 && Math.abs(q.y + 0.9 - this.goz.y - Math.tan(this.pitch) * i) < 1.1; }); }
  ultiSilahi(g, k) { // elde tutulan ulti silahı (kesiciler, kor topu)
    const y = g.ben.elde, s = g.ben.yuva[y], e = this.gor, tur = g.ben.set[y].tur; if (tur === 'basincTopu' || tur === 'fenerTaramasi') { const p = e || this.ipucu(3, 24); if (p && s.durum === DURUM.NISAN && (uz2(p, this.goz) < g.ben.set[y].menzil - 2 || g.ben.etkiler.some((q) => q.tur === 'basincDolum' || q.tur === 'fenerDolum'))) k.d |= D.ates; return; } /* kazan ve fener: dolarken de basılı tutulur */ if (tur === 'canliHat') { if (e && this.gercek && s.durum === DURUM.NISAN && this.t >= e.ilk + e.tepki * 0.6 && this.gercek.u < g.ben.set[y].menzil && Math.hypot(sar(this.yaw - this.gercek.yaw), this.pitch - this.gercek.pitch) < Math.atan(0.9 / this.gercek.u)) k.d |= D.ates; return; } /* ışın basılı tutulur */ if (tur !== 'enerjiBicaklari' && tur !== 'roketatar') { if (!(this.d & YD.iptal) && (s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR)) k.d |= YD.iptal; return; }
    if (tur === 'roketatar' && s.pencere > 0 && s.pencere < 0.3 && !e) return;
    if (!e || s.durum !== DURUM.NISAN || !this.gercek || this.t < e.ilk + e.tepki || this.d & D.ates || g.ben.atesKilidi && !g.ben.elde) return;
    if (tur === 'roketatar' && this.gercek.u < 5) return; // kendini patlatma
    if (Math.hypot(sar(this.yaw - this.gercek.yaw), this.pitch - this.gercek.pitch) < Math.atan((tur === 'roketatar' ? 0.8 : 0.2) / this.gercek.u)) k.d |= D.ates;
  }

  // Dünya yönünü bakışa göre tuşlara çevirir. dur: ters adımla hızla durur
  tuslar(b, k) {
    const h = b.h; let { dx, dz: z } = k;
    if (k.dur && !dx && !z) { const v = Math.hypot(h.vx, h.vz); if (v > 1.2 && h.yerde) { dx = -h.vx / v; z = -h.vz / v; } else return; }
    if (!dx && !z) return;
    const kayik = yonSapmasi(b); this.kirikT = kayik ? (this.kirikT || 0) + ADIM : 0; const bak = this.yaw + kayik * Math.min(0.7, this.kirikT * 0.4); // Ebru'nun alanında yönü kayar, insan gibi zamanla ve eksik düzeltir
    const s = Math.sin(bak), c = Math.cos(bak), i = -s * dx - c * z, y = c * dx - s * z;
    if (i > 0.38) k.d |= D.ileri; else if (i < -0.38) k.d |= D.geri; if (y > 0.38) k.d |= D.sag; else if (y < -0.38) k.d |= D.sol;
  }

  // --- yetenek
  baglam(g) {
    const b = g.ben, gv = this.gorev, gy = gv.giris?.yer || gv.alan?.merkez, u = gy ? Math.hypot(gy[0] - this.goz.x, gy[2] - this.goz.z) : 99, son = this.ipucu(3, 35), sp = g.spike || {};
    return {
      b, g, gv, gor: this.gor, son: son && !son.ses ? son : null, ses: son, uSon: son ? uz2(son, this.goz) : 99, uGor: this.gor ? uz2(this.gor, this.goz) : 99, can: b.can,
      giriyor: !!gy && (((gv.tur === 'gir' || gv.tur === 'kur') && u < 15) || (gv.tur === 'geriAl' && gv.yer != null)), hazirlik: gv.tur === 'toplan' && gv.hazirlik < 3, tutuyor: gv.tur === 'tut' && this.yolcu.vardi,
      guvenli: !this.gor && !this.ipucu(3, 25) && this.t - this.vurusT > 3, giris: gy ? nk(gy) : null, uGiris: u, kurulu: sp.durum === 'kurulu', cozuluyor: this.saldiran && sp.durum === 'kurulu' && sp.cozuluyor, sp,
    };
  }
  yetenekSec(g, acil = false) {
    const b = g.ben; if (!b.yuva || !b.set || b.elde || b.bicim || yonSapmasi(b) || this.gorev.kur || this.gorev.coz || b.h.yerde === false) return; const c = this.baglam(g);
    for (const y of ['X', 'E', 'Q', 'C']) {
      const s = b.yuva[y], t = b.set[y], q = t && KURALLAR[t.id]; if (!s || !q || (acil && !q.acil) || this.t < (this.yuvaT[y] || 0)) continue;
      if (s.durum === DURUM.YENIDEN) { const r = !s.sakli ? q.yeniden?.(this, c) : c.gor || c.son; if (r) { if (!(s.sakli && t.yonlendirirken)) { this.is = { yuva: y, t, q, asama: 'yeniden', bas: this.t, ...(r.nokta && !s.sakli ? { nokta: { ...r.nokta } } : {}) }; return; } } else continue; }
      else if (s.durum !== DURUM.BOSTA || !hazirMi(s, t) || (t.ruh && b.ruh < t.ruh)) continue;
      const h = q.an(this, c); if (!h) continue; this.yuvaT[y] = this.t + 0.6; if (this.r() > this.z.yetenek * (q.oncelik || 1)) continue;
      this.is = { yuva: y, t, q, asama: 'nisan', bas: this.t, dur: !t.aninda && !q.kosarak, ...h }; if (this.is.nokta) this.is.nokta = { ...this.is.nokta }; return;
    }
  }
  // Ölü Tütsü: önce perdesini indirir (saldırırken bölgenin tutma noktasına, savunurken girişe), sonra küllerinden kalkar
  oluKarar(b) {
    if (!b.oluyken) return 0; this.oluT = (this.oluT || 0) + ADIM; if (this.oluT <= ADIM) { this.kulIste = this.r() < 0.35 + this.z.yetenek * 2; this.perdeIste = this.r() < 0.3 + this.z.yetenek * 2; }
    const E = b.yuva.E, X = b.yuva.X, bas = (q) => (this.d & q ? 0 : q);
    if (b.elde === 'E') { // haritada: yer seç ve onayla
      if (E.durum !== DURUM.NISAN) return 0; const gv = this.gorev, p = this.saldiran ? gv.alan?.tutma?.[0]?.yer : gv.giris?.yer; if (!p || Math.hypot(p[0] - b.h.x, p[2] - b.h.z) > b.set.E.menzil - 2 || this.perdeSecti > 1) { this.perdeIste = false; this.perdeSecti = 0; return bas(YD.iptal); }
      if (!this.perdeSecti) { this.perdeSecti = 1; this.istekler.push({ tur: 'secim', yuva: 'E', hedef: [p[0], p[2]] }); return 0; } this.perdeSecti = 2; return bas(D.nisan);
    }
    this.perdeSecti = 0; if (b.oluyken.E && this.perdeIste && this.oluT > 0.5 && this.oluT < 1.6 && hazirMi(E, b.set.E)) { this.perdeIste = this.d & YD.E ? this.perdeIste : false; return bas(YD.E); }
    return b.oluyken.X && this.kulIste && this.oluT > (E.hak ? 2.2 : 0.8) && hazirMi(X, b.set.X) ? bas(YD.X) : 0;
  }
  kosuYurut(g, k) { if (g.ben.kosuyor && (this.gor || this.gorev.kur || this.gorev.coz || this.siper) && !(this.d & YD.E)) k.d |= YD.E; } // Çakın: düşman görününce koşuyu keser, silah aynı anda döner
  kazanYurut(g, k) { if (this.t < (this.kazanT || 0) && !this.gorev.kur && !this.gorev.coz) { k.d |= YD.E; this.yolcu.bekledi(g.ben.h); } } // Tunç: tuş basılı kaldıkça yükselir, silahı açıktır
  bicimYurut(g, k) { // Tebdil: işi biten biçimden erken çıkar
    const q = g.ben.bicim, e = this.gor, gv = this.gorev; if (!q || q.evre !== 'etkin' || q.tur === 'azman') return;
    const cik = gv.kur || gv.coz || (e && q.tur === 'izSuren') || (e && q.tur === 'kivilcim' && g.ben.can > this.z.cekilme && uz2(e, this.goz) < 15);
    if (cik && !(this.d & YD[q.yuva])) k.d |= YD[q.yuva];
  }
  isBitti(ceza = 0) { const i = this.is; this.is = null; this.yetenekT = this.t + this.z.yetenekAra * (0.7 + 0.6 * this.r()); this.yuvaT[i.yuva] = this.t + 1 + ceza; }
  yetenekYurut(g, k) {
    const i = this.is; if (!i) return; const b = g.ben, s = b.yuva[i.yuva], t = i.t, bit = YD[i.yuva], bos = !(this.d & (bit | D.ates | D.nisan)), sure = this.t - i.bas;
    if (i.asama === 'yeniden') { if (s.durum !== DURUM.YENIDEN) { this.isBitti(); return; } if (i.yon) { k.bak = i.yon; } if (i.nokta && sure < 1.2) { const yaw = this.yonu(i.nokta), pitch = this.egim(i.nokta); k.bak = null; k.yaw = yaw; k.pitch = pitch; k.ekYaw = 0; k.donus = Math.max(9, this.z.donus * 0.8); k.azami = 420; if (Math.hypot(sar(yaw - this.yaw), pitch - this.pitch) >= 0.06) return; } if (bos) { k.d |= bit; if (t.bekle && i.q.flas) this.atildi(i); this.isBitti(); } return; }
    if (i.salin) { this.salinimYurut(b, k, i, bit); return; }
    if (i.kalk) { if (!(this.d & bit)) { this.kazanT = this.t + i.kalk; this.atildi(i, k); this.isBitti(2); } return; }
    const elde = b.elde === i.yuva;
    if (sure > 4 || (this.gor && !i.savas && !(t.aninda && i.asama === 'nisan') && sure > 0.15 && s.durum !== DURUM.ATIYOR)) { // düşman çıktı: silaha dön
      if (elde && (s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR)) { if (!(this.d & YD.iptal)) k.d |= YD.iptal; }
      this.isBitti(2); return;
    }
    let dogru = true;
    if (i.izle && this.gor) i.nokta = zemin(this.gor, i.izle);
    if (i.nokta) { // hedefe dön; fırlatılanlarda yay hesabı
      const p = i.nokta, yaw = this.yonu(p), pitch = i.yay ? (t.mermi.zeminSekme ? sekmeliAci(uz2(p, this.goz), p.y - this.goz.y, t.hiz[0], t.mermi) : yayAcisi(uz2(p, this.goz), p.y - this.goz.y, i.hiz || t.hiz[0], t.mermi.cekim)) : this.egim(p);
      k.bak = null; k.yaw = yaw; k.pitch = pitch; k.ekYaw = 0; k.donus = Math.max(9, this.z.donus * 0.8); k.azami = 420; dogru = Math.hypot(sar(yaw - this.yaw), pitch - this.pitch) < 0.06;
    }
    if (t.aninda) { if (dogru && bos) { k.d |= bit; if (!t.bekle) this.atildi(i, k); this.isBitti(); if (t.bekle || t.hazirSure) this.yetenekT = this.yuvaT[i.yuva] = this.t + 0.35; /* iki basışlı: ikincisi gecikmesin */ } return; }
    if (i.asama === 'nisan') { if (bos) { k.d |= bit; i.asama = 'kusan'; i.basT = this.t; } return; }
    if (!elde) { if (i.atti || this.t - i.basT > 0.3) { if (i.atti) this.atildi(i, k); this.isBitti(i.atti ? 0 : 5); } return; } // elden çıktı ya da kuşanma reddedildi
    if (i.silah) { this.isBitti(); return; } // ulti silahı: gerisini ultiSilahi yürütür
    if (s.durum !== DURUM.NISAN) return;
    if (i.atti && this.t - i.atti > 0.5) { k.d |= YD.iptal; this.isBitti(5); return; } // reddedildi (menzil dışı, geçersiz yer)
    if (i.tut && !i.atti) { // Ebru: damla sol tık basılıyken büyür, bırakınca gider
      if (!i.tutT) { if (!dogru || !bos) return; i.tutT = this.t; } const n = this.t - i.tutT; if (n < i.tut || (!dogru && n < i.tut + 0.6)) k.d |= D.ates; else i.atti = this.t; return;
    }
    if (i.atti || !dogru || !bos) return;
    if (i.harita) { // oyuncunun harita tıkları
      if (t.tur === 'haritaDumani') { if (!i.secti) { i.secti = true; for (const h of i.harita.slice(0, s.hak)) this.istekler.push({ tur: 'secim', yuva: i.yuva, hedef: h }); return; } k.d |= D.nisan; } else this.istekler.push({ tur: 'kullan', yuva: i.yuva, hedef: i.harita[0] });
    } else if (t.tekrar === 'onay') { const u = sinirla(uz2(i.nokta, this.goz), ...t.uzak), f = u - s.uzak; if (Math.abs(f) > 0.5) { i.ayar = true; k.d |= f > 0 ? D.ates : D.nisan; return; } k.d |= bit; }
    else k.d |= i.alt ? D.nisan : D.ates;
    i.atti = this.t;
  }
  // Sarkaç: kordonu tak, E basılı kalsın, dipten yükselirken bırak. Düşman görününce hemen bırakır (silah geri gelir)
  salinimYurut(b, k, i, bit) {
    const h = b.h, sure = this.t - (i.tuttu ?? this.t); k.yaw = i.tuttu ? i.salin.yon : i.salin.yaw; k.pitch = i.tuttu && !i.salin.cik ? 0.05 : i.salin.pitch; k.bak = null; k.ekYaw = 0; k.donus = Math.max(9, this.z.donus * 0.8); k.azami = 420;
    if (!i.tuttu) { if (this.t - i.bas > 1.2 || this.gor) this.isBitti(2); else if (!(this.d & bit) && Math.hypot(sar(k.yaw - this.yaw), k.pitch - this.pitch) < 0.05) { i.tuttu = this.t; k.d |= bit; } return; }
    const ip = (b.etkiler || []).some((q) => q.tur === 'sarkacta'); this.yolcu.bekledi(h); k.dx = -Math.sin(i.salin.yon); k.dz = -Math.cos(i.salin.yon); k.dur = false;
    if (i.salin.cik) { if (sure > 0.1 && (!ip || sure > 2.5)) { this.atildi(i); this.isBitti(); } else if (sure < 0.07) k.d |= bit; return; } // kısa basış: kenara çıkar
    if ((sure > 0.15 && !ip) || this.gor || sure > 1.7 || (sure > 0.5 && h.vy > 2.2)) { this.atildi(i); this.isBitti(); } else k.d |= bit;
  }
  // Dolama'ya yakalanan bot, düşman görünmüyorsa kendi kordonunu vurup koparır
  kordonNoktasi(b) { const e = !this.gor && !this.is && (b.etkiler || []).find((q) => q.tur === 'dolandi'); if (!e) return null; const [p, q] = bagUclari({ x: e.x, y: e.y - 0.75, z: e.z }, b.h), f = Math.min(0.7, 1.6 / (Math.hypot(p[0] - q[0], p[2] - q[2]) || 1)); return nk(q.map((v, i) => v + (p[i] - v) * f)); }
  atildi(i) { this.atisT[i.yuva] = this.t; if (i.q.flas) { this.kacT = this.t + 0.75; this.kacYon = this.yaw + Math.PI * 0.8; } }
}

// Yerden sekerek açılan bombada ilk değiş yeri hedefin berisinde seçilir
// Yerden sekerek ilerleyen bomba: düz zeminde gerçek mermi adımıyla denenir, hedefe en yakın açılan eğim (rad) seçilir
const sekmeli = new Map();
export function sekmeliAci(u, dy, v, mermi) {
  const anahtar = [Math.round(u * 2), Math.round(dy * 2), v].join(), once = sekmeli.get(anahtar); if (once !== undefined) return once; let iyi = 0, enAz = Infinity;
  const yer = { isin: (x, y, z, vx, vy, vz, uzun) => { const t = vy < 0 ? (dy - y) / vy : -1; return t >= 0 && t <= uzun ? { t, nx: 0, ny: 1, nz: 0 } : null; } };
  for (let a = -0.6; a <= 0.3; a += 0.02) {
    const m = mermiKur(0, { ...mermi, vx: v * Math.cos(a), vy: v * Math.sin(a) }); for (let s = null, i = 0; i < 300 && s !== 'temas' && s !== 'sure' && s !== 'kayip'; i++) s = mermiAdim(m, yer, ADIM);
    if (Math.abs(m.x - u) < enAz) { enAz = Math.abs(m.x - u); iyi = a; }
  }
  sekmeli.set(anahtar, iyi); return iyi;
}
// Atış yayının alçak açısı; erişmiyorsa 45 derece
export function yayAcisi(u, dy, v, c) { if (!c) return Math.atan2(dy, u); const k = v * v, q = k * k - c * (c * u * u + 2 * dy * k); return q < 0 ? Math.PI / 4 : Math.atan2(k - Math.sqrt(q), c * u); }

// --- YETENEK KURALLARI. an(bot, c) -> null | {nokta (bakılacak yer), yay, harita: [[x,z]], alt, silah, savas (düşman görünürken de sürer)} · yeniden(bot, c) -> bool
const zemin = (p, y = 0.2) => ({ x: p.x, y: p.y + y, z: p.z });
const onum = (b, c, u, y = 0) => { const p = b.yolcu.ileri(c.b.h, u); return p ? { x: p[0], y: p[1] + y, z: p[2] } : { x: b.goz.x - Math.sin(b.yaw) * u, y: c.b.h.y + y, z: b.goz.z - Math.cos(b.yaw) * u }; };
const girisHedefi = (c) => (c.tutuyor && c.ses && c.giris ? c.giris : null); // savunurken girişten ses geldi
const bombala = (c, enAz, enCok) => { const p = c.cozuluyor ? nk([c.sp.x, c.sp.y ?? 0, c.sp.z]) : c.son && !c.gor ? c.son : girisHedefi(c); if (!p) return null; const u = Math.hypot(p.x - c.b.h.x, p.z - c.b.h.z); return u >= enAz && u <= enCok ? { nokta: zemin(p), yay: true } : null; };
const flas = (b, c) => (c.gor ? null : c.son && c.uSon < 22 ? { nokta: zemin(c.son, 1.8) } : (c.giriyor || c.hazirlik) && c.uGiris > 3 && c.uGiris < 18 ? { nokta: zemin(c.giris, 1.9) } : null);
const kacisYeri = (b, c) => { const e = c.gor || c.son; if (!e || c.can > 45) return null; const p = b.gez.siper(dz(c.b.h), [e.x, e.y, e.z], 9); return p && { nokta: nk(p), savas: true }; };
// Duman yerleri: savunurken girişin darlığı, saldırırken savunanın baktığı uzak tutma noktaları
const dumanYerleri = (c) => { const a = c.gv.alan; if (!a) return []; if (c.tutuyor) return c.ses && c.giris ? [c.giris] : []; if (!c.hazirlik && !(c.giriyor && c.uGiris > 3)) return []; return a.tutma.map((q) => nk(q.yer)).sort((p, q) => uz2(q, c.giris || p) - uz2(p, c.giris || q)).slice(0, 2); };
const darMi = (b, c) => { let n = 0; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (!b.gez.goruyor(dz(c.b.h), [c.b.h.x + Math.cos(a) * 9, c.b.h.y, c.b.h.z + Math.sin(a) * 9], 1.4, 1.4)) n++; } return n >= 4; }; // çevresinin yarısı 9 m içinde kapalı
const cekimYeri = (b, c) => (c.son && !c.gor && c.uSon > 5 && c.uSon < 22 ? { nokta: zemin(c.son, 1) } : null), capaYeri = (b, c) => (c.giriyor && c.uGiris < 10 && !c.gor ? { nokta: onum(b, c, 9, 2.6) } : null), kaldirmaYeri = (b, c) => (c.son && c.uSon < 25 && c.uSon > 7 ? { nokta: zemin(c.son, 1.2) } : null);
export const KURALLAR = {
  // poyraz
  canta: { an: (b, c) => (c.son && !c.gor && c.uSon < 12 ? { nokta: zemin(c.son, 0.6) } : null), yeniden: (b) => b.t - (b.atisT.C ?? 0) > 1.7 }, // 1,5 sn'den önce yalnız iter
  cekimCekirdegi: { an: cekimYeri, yeniden: (b, c) => yaninda(c.b, 'E') && cekimYeri(b, c) },
  atilma: { oncelik: 2, an: (b, c) => ((c.giriyor && c.uGiris < 14) || (c.gor && c.can < 50) ? { savas: true } : null), yeniden: (b, c) => (c.giriyor && c.uGiris < 8) || (!!c.gor && c.can < 50) }, // girişe yaklaşırken hazırlar, kapıda atılır
  enerjiBicaklari: { an: (b, c) => (c.gor || c.son || c.giriyor ? { silah: true, savas: true } : null) },
  // kor
  atesDuvari: { an: (b, c) => (c.giriyor && c.uGiris < 12 && !c.gor ? { nokta: zemin(c.giris, 1.5) } : girisHedefi(c) ? { nokta: zemin(c.giris, 1.5) } : null) },
  yakiciBomba: { an: (b, c) => bombala(c, 12, 30) },
  dikeySicrama: { an: (b, c) => (c.gor && c.can < 40 && c.uGor < 12 ? { savas: true } : null) },
  geriDonus: { oncelik: 2, an: (b, c) => (c.can > 60 && (c.gor || (c.giriyor && c.ses)) ? { savas: true } : null) },
  // fitil
  takipRobotu: { an: (b, c) => (c.son && !c.gor && c.uSon < 20 ? { nokta: zemin(c.son, 1) } : c.giriyor || c.hazirlik ? { nokta: zemin(c.giris || onum(b, c, 6), 1) } : null) },
  atesKuresi: { an: (b, c) => bombala(c, 6, 20) },
  kavisliDuman: { an: (b, c) => (c.giriyor && !c.gor && c.uGiris > 4 ? { nokta: zemin(c.giris, 2) } : c.gor && c.can < 40 && c.uGor > 8 ? { nokta: zemin(c.gor, 1.5), savas: true } : null) },
  roketatar: { an: (b, c) => (c.son || c.gor || c.giriyor ? { silah: true, savas: true } : null) },
  // vektor
  hareketCapasi: { an: capaYeri, yeniden: (b, c) => yaninda(c.b, 'C') && capaYeri(b, c) },
  karanlikDalga: { an: flas },
  gucAlani: { an: (b, c) => (!c.gor && (c.giriyor || (c.tutuyor && c.ses) || (c.son && c.uSon < 25)) ? { nokta: onum(b, c, 2.5) } : null) },
  havayaKaldirma: { an: kaldirmaYeri, yeniden: (b, c) => yaninda(c.b, 'X') && kaldirmaYeri(b, c) },
  // esik
  agTuzagi: { an: (b, c) => bombala(c, 6, 22) },
  yavaslatma: { an: (b, c) => bombala(c, 6, 22) },
  kavisliFlas: { flas: true, an: (b, c) => { const h = flas(b, c); return h && { ...h, alt: b.r() < 0.5 }; } },
  golgeDumani: { oncelik: 2, an: (b, c) => { const p = dumanYerleri(c)[0]; return p ? { nokta: zemin(p, 1.4) } : null; } },
  haritaIsinlanma: { an: (b, c) => (c.guvenli && c.gv.yer && Math.hypot(c.gv.yer[0] - b.goz.x, c.gv.yer[2] - b.goz.z) > 38 && (c.gv.donuyor || c.kurulu) ? { harita: [[c.gv.yer[0], c.gv.yer[2]]] } : null) },
  // maresal
  iyilestirme: {
    oncelik: 3, an: (b, c) => {
      if (c.gor || !c.guvenli) return null; if (c.can < 60) return { alt: true };
      const q = b.takimim.find((o) => o.can < 60 && uz2(o, b.goz) < 12 && b.gez.goruyor(dz(c.b.h), dz(o), 1.6, 1)); return q ? { nokta: zemin(q, 1) } : null;
    },
  },
  parcaliBomba: { an: (b, c) => bombala(c, 7, 22) },
  haritaDumani: { oncelik: 2, an: (b, c) => { const l = dumanYerleri(c).filter((p) => uz2(p, b.goz) < 54); return l.length ? { harita: l.map((p) => [p.x, p.z]) } : null; } },
  koza: { an: (b, c) => { const p = c.cozuluyor ? c.sp : c.son && !c.gor && c.uSon > 11 ? c.son : null; return p && uz2(p, b.goz) < 58 && uz2(p, b.goz) > 9 ? { harita: [[p.x, p.z]] } : null; } },
  yorungeSaldirisi: { an: (b, c) => { const p = c.cozuluyor ? c.sp : c.son && !c.gor && c.uSon > 11 ? c.son : null; return p && uz2(p, b.goz) < 58 && uz2(p, b.goz) > 9 ? { harita: [[p.x, p.z]] } : null; } },
  // mercan
  kristalDuvar: { an: (b, c) => (c.tutuyor && c.uGiris < 11.5 && b.gecti < 25 && !c.gor ? { nokta: zemin(c.giris, 0) } : c.son && !c.gor && c.can < 45 && c.uSon > 7 ? { nokta: { x: b.goz.x + (c.son.x - b.goz.x) * 4 / c.uSon, y: c.b.h.y, z: b.goz.z + (c.son.z - b.goz.z) * 4 / c.uSon } } : null) },
  kisaIsinlanma: { an: (b, c) => kacisYeri(b, c) || (c.giriyor && !c.gor && c.uGiris < 8 ? { nokta: onum(b, c, 8, 0) } : null) },
  yonluFlas: { flas: true, an: flas, yeniden: (b, c) => yaninda(c.b, 'Q') && flas(b, c) },
  diriltme: { oncelik: 4, an: (b, c) => { if (!c.guvenli) return null; const q = (c.g.takim || []).find((o) => !o.canli && !o.dirildi && uz2(o, b.goz) < 9 && b.gez.goruyor(dz(c.b.h), dz(o), 1.6, 0.4)); return q ? { nokta: zemin(q, 0.4) } : null; } },
  // perde
  yanki: { an: (b, c) => ((c.giriyor || c.hazirlik) && !c.gor ? { nokta: zemin(c.giris || onum(b, c, 6), 1.5) } : null) },
  aynaKirigi: { an: (b, c) => (c.tutuyor && c.guvenli && c.uGiris < 20 ? { nokta: zemin(c.giris, 3) } : null), yeniden: (b, c) => c.guvenli && !c.b.etkiler.some((e) => e.tur === 'aynada') },
  nabiz: { oncelik: 2, an: (b, c) => (!c.gor && (c.giriyor || c.ses || (c.kurulu && !b.saldiran)) ? {} : null) },
  perdeAlani: { an: (b, c) => (!c.gor && (c.giriyor || (c.gv.tur === 'coz' && Math.hypot(c.sp.x - b.goz.x, c.sp.z - b.goz.z) < 12)) ? { nokta: onum(b, c, 4, 0) } : null) },
  // yas
  agit: { an: (b, c) => { const p = c.son && !c.gor ? c.son : girisHedefi(c); return p && uz2(p, b.goz) < 22 && uz2(p, b.goz) > 4 ? { nokta: zemin(p), yay: true } : null; } },
  sonNefes: { an: (b, c) => (!c.gor && b.t - b.sonOlumT < 6 ? {} : null) },
  ruhIcme: { oncelik: 3, an: (b, c) => (c.can < 65 ? { savas: true } : null) },
  mezarCagrisi: { an: (b, c) => { const p = c.gor || c.son || (c.giriyor && c.giris); return p ? { savas: true, nokta: { x: p.x, y: p.y, z: p.z } } : null; } },
  // omurgakiran
  tepeBakisi: { oncelik: 6, an: (b, c) => (c.guvenli && !c.kurulu && b.gecti < 15 ? {} : null) }, // raunt başı bilgisi
  kucukYoldas: { oncelik: 6, an: (b, c) => (!c.gor && !c.kurulu ? {} : null) },
  donma: { oncelik: 8, acil: true, an: (b, c) => (c.can < 40 && b.t - b.vurusT < 1 ? { savas: true } : null) },
  omurgaKiran: { an: () => null }, // kendiliğinden tetiklenir
  // tebdil
  kivilcimKosusu: { oncelik: 3, an: (b, c) => ((c.gor && c.can <= b.z.cekilme && c.uGor > 4) || (c.giriyor && !c.gor && c.uGiris > 9) ? { savas: true } : null) }, // çekilme ya da hızlı giriş
  izSuren: { oncelik: 4, an: (b, c) => (!c.gor && b.gecti > 8 && b.t - b.gorT > 8 ? {} : null) },
  gulle: { oncelik: 2, an: (b, c) => { const p = c.gor && c.uGor > 2 && c.uGor < 9 ? c.gor : !c.gor && c.son && c.uSon > 2 && c.uSon < 14 ? c.son : null; return p && { nokta: zemin(p, 1), savas: true }; } },
  azman: { oncelik: 3, an: (b, c) => { const e = c.gor || c.son; return e && uz2(e, b.goz) < 13 && b.takimim.some((q) => uz2(q, b.goz) < 15) && darMi(b, c) ? { savas: true } : null; } },
  // cakin
  akimKoridoru: { oncelik: 2, an: (b, c) => (c.giriyor && c.uGiris > 3 && !c.gor ? { nokta: zemin(c.giris, 1.5) } : c.cozuluyor && uz2(c.sp, b.goz) > 8 ? { nokta: zemin(c.sp, 1.5) } : null) },
  sekenSarj: { an: (b, c) => bombala(c, 6, 22) },
  simsekKosu: { oncelik: 4, kosarak: true, an: (b, c) => (!c.gor && !c.b.kosuyor && (c.b.pil ?? 0) > 45 && !c.tutuyor && ((c.giriyor && c.uGiris > 7) || (c.kurulu && !b.saldiran) || (b.gecti < 12 && c.guvenli)) ? {} : null) },
  canliHat: { an: (b, c) => (c.gor || (c.son && c.uSon < 30) || c.giriyor ? { silah: true, savas: true } : null) },
  // tutsu
  canPayi: { oncelik: 8, acil: true, an: (b, c) => (c.b.firsatT > 0 && (c.can < 90 || c.gor || c.giriyor) ? { savas: true } : null) },
  curutenTutsu: { oncelik: 2, an: (b, c) => bombala(c, 5, 22) },
  buhur: { oncelik: 2, an: (b, c) => { const l = dumanYerleri(c).filter((p) => uz2(p, b.goz) < 58); return l.length ? { harita: l.map((p) => [p.x, p.z]) } : null; } },
  kullerden: { an: () => null }, // yalnız ölüyken: oluKarar
  // yildiray
  yildirimTopu: { oncelik: 2, an: (b, c) => (c.gor && c.uGor > 4 && c.uGor < 24 ? { nokta: zemin(c.gor, 1.1), savas: true } : c.son && c.uSon < 24 ? { nokta: zemin(c.son, 1.1) } : girisHedefi(c) && c.uGiris < 24 ? { nokta: zemin(c.giris, 1.1) } : null) }, // kendiliğinden döner
  gokInisi: { oncelik: 2, an: (b, c) => { const p = c.son && !c.gor && c.uSon > 6 ? c.son : c.giriyor && !c.gor && c.uGiris > 8 ? c.giris : null; return p && uz2(p, b.goz) < 20.5 ? { nokta: zemin(p, 0) } : null; } },
  simsekAdimi: { oncelik: 3, an: (b, c) => kacisYeri(b, c) || (c.giriyor && !c.gor && c.uGiris < 15 && c.uGiris > 4 ? { nokta: zemin(c.giris, 1.5) } : null) },
  firtina: { oncelik: 2, an: (b, c) => { const p = c.cozuluyor ? c.sp : c.son && !c.gor && c.uSon > 8 ? c.son : c.hazirlik && c.giris; return p && uz2(p, b.goz) < 43 ? { harita: [[p.x, p.z]] } : null; } },
  // sarkac
  dugum: { oncelik: 2, an: (b, c) => (c.gor && c.uGor > 3 && c.uGor < 18 ? { nokta: zemin(c.gor, 0.5), yay: true, savas: true } : c.son && c.uSon > 3 && c.uSon < 14 ? { nokta: zemin(c.son, 0.4), yay: true } : null) },
  gergi: { oncelik: 3, an: (b, c) => { if (!c.tutuyor || !c.guvenli || !c.giris || b.t < (b.gergiT || 0)) return null; b.gergiT = b.t + 1.5; const p = gergiNoktasi(b, c); return p && { nokta: p }; } }, // tuttuğu girişin yoluna gerer
  sarkac: { oncelik: 4, kosarak: true, an: (b, c) => { const y = !c.gor && !c.tutuyor && c.b.yuva.E.hak > 0 && tirmanisYeri(b, c); if (y) return { salin: y }; if (c.gor || c.tutuyor || c.b.yuva.E.hak < 1 || !((c.giriyor && c.uGiris > 9) || (c.kurulu && !b.saldiran) || c.gv.donuyor || (b.gecti < 12 && c.guvenli))) return null; const s = salinimYeri(b, c); return s && { salin: s }; } },
  dolama: { oncelik: 3, an: (b, c) => ((c.gor && c.uGor < 10.5) || (c.son && c.uSon < 9) ? { savas: true } : null) },
  // tunc
  buharPuskurtme: { oncelik: 6, an: (b, c) => (c.gor && c.uGor < 9.5 ? { nokta: zemin(c.gor, 1), savas: true } : c.son && c.uSon < 9 ? { nokta: zemin(c.son, 1) } : girisHedefi(c) && c.uGiris < 8 ? { nokta: zemin(c.giris, 1) } : null) },
  korSiseleri: { oncelik: 2, an: (b, c) => (c.gor && c.uGor > 5 && c.uGor < 25 ? { nokta: zemin(c.gor, 1), savas: true } : c.son && c.uSon > 5 && c.uSon < 22 ? { nokta: zemin(c.son, 1) } : null) },
  kazanKalkisi: { oncelik: 3, kosarak: true, an: (b, c) => { const k = c.b.yuva.E; return k.hak > 0 && ((c.gor && c.uGor > 7 && c.uGor < 26 && c.can > 45) || (c.giriyor && !c.gor && c.uGiris < 12 && c.uGiris > 4)) ? { kalk: 1.1 + 0.6 * b.r(), savas: true } : null; } }, // siperin üstünden bakar
  basincTopu: { oncelik: 2, an: (b, c) => ((c.gor && c.uGor < 22) || (c.son && c.uSon < 18) || (c.cozuluyor && uz2(c.sp, b.goz) < 16) ? { silah: true, savas: true } : null) },
  // siper
  esikTasi: { oncelik: 2, an: (b, c) => { const p = c.gor ? (c.can < 55 && c.uGor > 7 ? c.gor : null) : c.son && c.uSon > 6 ? c.son : (c.tutuyor && c.uGiris < 22 && c.uGiris > 5 && b.gecti < 30) || c.cozuluyor ? c.giris : null; if (!p) return null; const u = uz2(p, b.goz) || 1, m = 2.4; return { nokta: { x: b.goz.x + (p.x - b.goz.x) * m / u, y: c.b.h.y, z: b.goz.z + (p.z - b.goz.z) * m / u }, savas: !!c.gor }; } }, // tehditle arasına diker
  kapiHamlesi: { oncelik: 6, an: (b, c) => { const p = c.gor || c.son, u = c.gor ? c.uGor : c.uSon; return p && u > 1.5 && u < 13.5 && Math.abs(p.y - c.b.h.y) < 1.2 && b.gez.goruyor(dz(c.b.h), dz(p), 0.9, 0.9) ? { nokta: zemin(p, 1.4), savas: true } : null; } },
  kapiKaldir: { oncelik: 4, kosarak: true, an: (b, c) => { if (c.b.kapiYok) return null; const m = c.b.silah?.mermi?.[c.b.silah.elde], bos = m && m.sarjor <= 0; return (c.gor && c.uGor > 4 && (c.can < 60 || bos || c.uGor < 18)) || (c.giriyor && !c.gor && c.ses && c.uGiris < 12) ? { kalk: 1.2 + 0.8 * b.r(), savas: true } : null; } }, // yaralı ya da şarjörsüzken kapının ardında çekilir
  toplan: { oncelik: 3, an: (b, c) => { const n = b.takimim.filter((q) => uz2(q, b.goz) < 13).length; return ((c.gor && c.uGor > 9) || (!c.gor && (c.giriyor || c.son))) && n >= 1 ? { savas: true } : null; } }, // burun burunayken çağırmaz: orada Q ya da silah
  // ebru
  boyaBagi: { oncelik: 5, an: (b, c) => (c.gor && c.uGor > 2 && c.uGor < 18 ? { nokta: zemin(c.gor, 0.4), izle: 0.4, savas: true } : c.son && c.uSon > 4 && c.uSon < 17 ? { nokta: zemin(c.son, 0.1) } : null) },
  boyaDamlasi: { oncelik: 3, an: (b, c) => { const p = c.gor || c.son || (c.cozuluyor ? c.sp : girisHedefi(c)), u = p ? uz2(p, b.goz) : 99; if (u < 4 || u > 17) return null; const t = c.b.set.Q, tut = c.gor ? 0.35 + 0.4 * b.r() : 1.1; return { nokta: zemin(p, 0.6), izle: 0.8, yay: true, hiz: damlaHizi(t, damlaBoyu(t, tut)), tut, savas: !!c.gor }; } },
  boyaSuzulus: { oncelik: 3, kosarak: true, an: (b, c) => ((c.gor && c.uGor > 5 && c.can < 60) || (c.giriyor && !c.gor && c.uGiris < 14 && c.uGiris > 3) ? { savas: true } : null) }, // perde önde kalır: vuruşurken de
  gerceklikKirilmasi: { oncelik: 3, an: (b, c) => { const p = c.cozuluyor ? c.sp : c.gor && c.uGor > 5 ? c.gor : c.son && c.uSon > 5 ? c.son : c.giriyor && c.ses ? c.giris : null; return p && uz2(p, b.goz) < 26 ? { nokta: zemin(p, 0.1), savas: !!c.gor } : null; } },
  // fener
  kirikIsik: { oncelik: 4, an: (b, c) => { if (c.gor) return c.uGor > 2 && c.uGor < 40 ? { nokta: zemin(c.gor, 1.25), izle: 1.25, savas: true } : null; if (!c.son || c.uSon > 24 || b.t < (b.sekmeT || 0)) return null; b.sekmeT = b.t + 0.8; const p = sekmeYonu(b, c.son); return p && { nokta: p }; } },
  itisHuzmesi: { oncelik: 6, an: (b, c) => (c.gor && c.uGor < 10 ? { nokta: zemin(c.gor, 1.1), izle: 1.1, savas: true } : c.son && c.uSon < 9 ? { nokta: zemin(c.son, 1) } : girisHedefi(c) && c.uGiris < 9 ? { nokta: zemin(c.giris, 1) } : null) },
  mercekKur: { oncelik: 5, an: (b, c) => { if (c.gor || !c.guvenli || !c.giris || !(c.tutuyor || c.hazirlik) || c.uGiris < 3 || c.uGiris > 20) return null; const u = Math.min(4, c.uGiris - 1.5) / c.uGiris; return { nokta: { x: b.goz.x + (c.giris.x - b.goz.x) * u, y: c.b.h.y, z: b.goz.z + (c.giris.z - b.goz.z) * u } }; }, // önüne diker, girişe bakar
    yeniden: (b, c) => { const a = (c.g.alanlar || []).find((q) => q.tur === 'mercek' && q.sahip === b.no); return !!a && c.guvenli && !c.tutuyor && !c.hazirlik && uz2(a, b.goz) < 8; } }, // yola çıkarken toplar
  fenerTaramasi: { oncelik: 2, an: (b, c) => ((c.gor && c.uGor < 40) || (c.son && c.uSon < 28) || (c.cozuluyor && uz2(c.sp, b.goz) < 25) ? { silah: true, savas: true } : null) },
};
// Köşenin arkasındaki son yere, bir duvardan sekerek varan ışığın yönü
function sekmeYonu(b, h) {
  const g = [b.goz.x, b.goz.y, b.goz.z], q = [h.x, h.y + 1.1, h.z], y0 = b.yonu(h), dunya = b.gez.dunya; if (dunya.goruyor(g, q)) return nk(q);
  for (let i = 1; i <= 18; i++) for (const yan of [1, -1]) {
    const y = y0 + yan * i * 0.09, v = [-Math.sin(y), 0, -Math.cos(y)], c = dunya.isin(...g, ...v, 30); if (!c || Math.abs(c.ny) > 0.3) continue;
    const n = [c.nx, c.ny, c.nz], k = nokta(v, n), w = birim(v.map((e, j) => e - 2 * k * n[j])), a = ileri(ileri(g, v, c.t), n, 0.02), u = nokta(fark(q, a), w); if (u < 1 || u > 26) continue;
    const p = ileri(a, w, u); if (uzaklik(p, q) < 0.9 && dunya.goruyor(a, p)) return nk(ileri(g, v, c.t));
  }
  return null;
}
// Girişe giden yolda iki yanında yeterince yakın duvar olan yer
function gergiNoktasi(b, c) {
  const h = c.b.h, yon = b.yonu(c.giris);
  for (const y of [0, 0.2, -0.2, 0.4, -0.4]) for (const u of [8, 10, 6, 4]) {
    if (u > c.uGiris + 1) continue; const x = h.x - Math.sin(yon + y) * u, z = h.z - Math.cos(yon + y) * u, yer = b.gez.yukseklik(x, z); if (!(Math.abs(yer - h.y) <= 2)) continue;
    const p = { x, y: yer, z }; if (gergiYeri({ carp: b.gez.dunya }, { h, yaw: yon + y, pitch: b.egim(p) }, c.b.set.Q).a) return p;
  }
  return null;
}
// Yolu yukarı çıkıyorsa merdiveni dolaşmak yerine kenara tırmanır; varılan yer yürüyüş ızgarasında olmalı
function tirmanisYeri(b, c) {
  const h = c.b.h, t = c.b.set.E;
  for (const u of [8, 13, 19, 25]) {
    const p = b.yolcu.ileri(h, u); if (!p) return null; if (p[1] - h.y < 1.3) continue; const uzak = Math.hypot(p[0] - h.x, p[2] - h.z); if (uzak < 2.5 || uzak > 22) continue;
    const yaw = b.yonu(nk(p)), pitch = b.egim({ x: p[0], y: p[1] - 0.15, z: p[2] });
    for (const ek of [0, 0.18, -0.18]) { const y = cikisYeri(c.b, yaw + ek, pitch, b.gez.dunya, t); if (y && Math.abs(y.son[1] - p[1]) < 0.8 && Math.abs(b.gez.yukseklik(y.son[0], y.son[2]) - y.son[1]) < 0.25) return { yaw: yaw + ek, pitch, yon: yaw + ek, cik: true }; }
  }
  return null;
}
// Önü 13 m açık yolda, gidilen yönün biraz yanındaki yüksek yüzey
function salinimYeri(b, c) {
  const h = c.b.h, p = b.yolcu.ileri(h, 13); if (!p || Math.hypot(p[0] - h.x, p[2] - h.z) < 11 || Math.abs(p[1] - h.y) > 1.2 || !b.gez.goruyor(dz(h), p, 0.5, 0.5)) return null; const yon = b.yonu(nk(p));
  for (const y of [0.2, -0.2, 0.35, -0.35, 0]) for (const e of [0.6, 0.45, 0.75]) { const s = bagYeri(c.b, yon + y, e, b.gez.dunya); if (s && s.p[1] - h.y > 4 && Math.hypot(s.p[0] - h.x, s.p[2] - h.z) > 4) return { yaw: yon + y, pitch: e, yon }; }
  return null;
}

// --- ALIM. Dönen: [['silah', ad] | ['kalkan', ad] | ['yetenek', yuva], ...] öncelik sırasıyla, toplamı krediyi aşmaz
export function alimListesi(bot, g) {
  const b = g.ben, l = []; let k = g.hesap?.sinirsiz ? 99999 : g.hesap?.kredi ?? 0; const kayip = 1900, tam = 3900, son = !!g.raunt?.son, r = bot.r, w = b.silah;
  const al = (tur, ad, f) => { if (f > k) return false; k -= f; l.push([tur, ad]); return true; };
  const ana = w?.yuva?.[1], anaDeger = ana ? SILAHLAR[ana].fiyat : 0, kalkanVar = KALKANLAR[b.kalkanTur]?.fiyat && b.kalkan >= KALKANLAR[b.kalkanTur].puan ? KALKANLAR[b.kalkanTur].fiyat : 0;
  const tamAlim = son || k + anaDeger >= tam || k >= 2600; if (!tamAlim && k > 1000) k = Math.max(0, k + kayip - tam); // biriktir: kaybetsek de gelecek raunt tam alım olsun
  const zirh = () => { if (kalkanVar < 1000 && !al('kalkan', 'gokdemir', 1000) && kalkanVar < 400) al('kalkan', 'hale', 400); };
  if (tamAlim && anaDeger < 2000) {
    const pay = kalkanVar ? 0 : 400, sec = bot.zorluk === 'kolay' && r() < 0.35 ? ['gurup', 'tulu', 'kuyruklu', 'saganak', 'ulker'] : k >= 5700 && r() < 0.15 ? ['zenit'] : r() < 0.55 ? ['tufek', 'ufuk', 'tulu', 'gurup', 'ulker'] : ['ufuk', 'tufek', 'sekstant', 'gurup', 'ulker'];
    const ad = sec.find((a) => SILAHLAR[a].fiyat + pay <= k && SILAHLAR[a].fiyat > anaDeger); if (ad) al('silah', ad, SILAHLAR[ad].fiyat);
    zirh();
  } else if (tamAlim || anaDeger) zirh();
  else if (k >= 400) { if (r() < 0.6 || k < 450) al('kalkan', 'hale', 400); else if (w?.yuva?.[2] === 'tabanca') { const ad = k >= 800 && r() < 0.4 ? 'zuhal' : 'simsek'; al('silah', ad, SILAHLAR[ad].fiyat); } }
  for (const y of ['E', 'C', 'Q']) { const t = b.set?.[y], s = b.yuva?.[y]; if (t && s && alinirMi(y, t)) for (let n = s.hak; n < t.hak; n++) if (!al('yetenek', y, t.fiyat)) break; }
  return l;
}

// raunt.js Raunt.ozet(takim) çıktısını gorus.raunt + gorus.spike biçimine çevirir (o takımdan gizlenen spike gizli kalır)
// cozmeSesi: son çözme başlangıç sesinin w.n adımı (null: duyulmadı); saldıran botun cozuluyor bilgisi yalnız bundan ve gözünden çıkar
export function rauntGorusu(z, tohum = 0, { cozme = 7, serbest = false, son = false, cozmeSesi = null, insan = null } = {}) { // insan: takımın yaşayan insan oyuncuları (Set)
  const s = z.spike;
  return { raunt: { no: z.raunt, evre: z.evre, kalan: z.kalan, saldiran: z.saldiran, tohum, serbest, son, insan }, spike: { durum: s.durum, tasiyan: s.tasiyan, x: s.x, y: s.y, z: s.z, kalan: s.durum === 'kurulu' ? z.kalan : null, cozuluyor: s.islem?.tur === 'cozme', cozmeSuresi: cozme * (1 - (s.kayit || 0)), cozmeSesi } };
}

// --- GÖZLER: YetenekDunyasi'ndan yalnız botun bilmeye hakkı olanı süzer. Görüş sorgusu botlara kademeli dağıtılır (SORGU adımda bir).
export class BotGozleri {
  constructor(w) { this.w = w; this.kayit = new Map(); this.harita = new Map(); }
  miniHarita(takim) { const w = this.w; let m = this.harita.get(takim); if (!m || w.n - m.n >= HARITA_SORGU || w.n < m.n) this.harita.set(takim, (m = { n: w.n, l: w.miniHarita(takim).map((q) => ({ kimlik: q.oyuncu, x: q.x, y: q.y, z: q.z })) })); return m; }
  // ek: {silah, hesap, raunt, spike, olaylar: bu adımın w olayları, sesler: silah sesleri [{tip:'atis', oyuncu, x, y, z, menzil?}]}
  al(no, ek = {}) {
    const w = this.w, o = w.oyuncu(no); let k = this.kayit.get(no);
    if (!k) this.kayit.set(no, (k = { son: -99, gorulen: [], g: { ben: {}, dusmanlar: [], isaretler: [], sesler: [], vuruslar: [], takim: [], alanlar: [], flaslar: [] } }));
    const g = k.g, b = g.ben;
    Object.assign(b, { no, takim: o.takim, karakter: o.karakter, h: o.h, can: o.can * 100 / azamiCan(o), /* yüzde: can hilesinde eşikler aynı kalsın */ kalkan: o.kalkan, kalkanTur: o.kalkanTur, canli: o.canli, yaw: o.yaw, pitch: o.pitch, set: o.set, yuva: o.yuva, elde: o.elde, etkiler: o.etkiler, ruh: o.ruh, firsatT: o.firsatT, pil: o.pil, kosuyor: !!o.hy?.kos?.on, oluyken: o.canli ? null : { E: oluyken(o, 'E'), X: oluyken(o, 'X') }, silah: ek.silah || null, kapiYok: kapiKirik(o) });
    g.raunt = ek.raunt; g.spike = ek.spike; g.hesap = ek.hesap; if (w.kapilar.length) g.kapilar = w.kapilar; g.sesler.length = g.vuruslar.length = g.dusmanlar.length = 0; g.isaretler = [];
    if (!o.canli) return g;
    b.atesKilidi = w.atesKilidi(no); b.susturma = w.susturma(no); b.bicim = o.bicim;
    if (w.n - k.son >= SORGU || w.n < k.son || (w.n + no) % SORGU === 0) { k.son = w.n; this.sorgula(o, k); }
    for (const q of k.gorulen) { // iki sorgu arasında görülenin yeri güncel kalır
      const n = q.n, h = n.h || n; if (n.canli === false || n.tepe || n.bitti) continue;
      q.x = h.x; q.y = h.y; q.z = h.z; q.comel = h.comel || (n.tur === 'mercek' ? 1 : 0); q.vx = h.vx || 0; q.vz = h.vz || 0; q.kapida = !!n.h && kapiOnde(n) && Math.cos(Math.atan2(-(o.h.x - h.x), -(o.h.z - h.z)) - (n.yaw || 0)) > 0.4; g.dusmanlar.push(q);
    }
    const sp = ek.spike; if (sp?.durum === 'kurulu' && sp.cozmeSesi !== undefined && o.takim === ek.raunt?.saldiran) g.spike = { ...sp, cozuluyor: this.cozmeSanisi(k, sp) };
    const m = this.miniHarita(o.takim); if (k.haritaN !== m.n) { k.haritaN = m.n; g.isaretler = m.l; }
    if (o.tepe) g.isaretler = w.tepeGorus(no).map((q) => ({ kimlik: q.oyuncu, x: q.x, y: q.y, z: q.z })); // kuşbakışını yalnız kendisi bilir
    if (o.sezgi && !g.isaretler.some((q) => q.kimlik === o.sezgi.kimlik)) g.isaretler = [...g.isaretler, { kimlik: o.sezgi.kimlik, x: o.sezgi.x, y: o.sezgi.y, z: o.sezgi.z }]; // Sezgi: kaba yer, yalnız Ebru'ya
    const iz = o.bicim?.iz; if (iz?.yol.length && iz.n === w.n) { const [x, y, z] = iz.yol[iz.yol.length - 1]; g.isaretler = [...g.isaretler, { kimlik: iz.hedef, x, y, z }]; } // İz Süren'in çizgisini yalnız kendisi görür
    const duy = (e, tip) => { const s = w.oyuncu(e.oyuncu); if (s && s.takim !== o.takim && Math.hypot(e.x - o.h.x, e.z - o.h.z) < (e.menzil ?? SES_MENZIL[tip]) && w.sesDuyar(no, e)) g.sesler.push({ tip, x: e.x, y: e.y, z: e.z, menzil: e.menzil }); };
    for (const e of ek.olaylar || []) {
      if (e.tip === 'ayakSesi' || e.tip === 'atildi') duy(e, e.tip);
      else if (e.tip === 'yoldasAtes') duy(e, 'atis');
      else if (e.tip === 'hasar' && e.oyuncu === no && e.kaynak && e.kaynak !== no) { const s = w.oyuncu(e.kaynak); if (s) g.vuruslar.push(Math.atan2(-(s.h.x - o.h.x), -(s.h.z - o.h.z))); }
    }
    for (const e of ek.sesler || []) duy(e, e.tip || 'atis');
    return g;
  }
  cozmeSanisi(k, sp) { // saldıran, insan gibi: sesi her yerden duyar; bırakıldığını ancak bombayı görürse ya da süre dolunca anlar (sahte çözmeye kanar)
    if (k.cozSes !== sp.cozmeSesi) { k.cozSes = sp.cozmeSesi; k.cozBos = false; } if (k.gorulen.some((q) => q.n.canli && q.n.spikeIslemde)) { k.cozBos = false; return true; }
    if (k.bombaGor && k.son === this.w.n) k.cozBos = true; return sp.cozmeSesi !== null && !k.cozBos && this.w.n - sp.cozmeSesi < sp.cozmeSuresi * 60;
  }
  sorgula(o, k) {
    const w = this.w, g = k.g, kon = BAKIS_KONISI / 2 * RAD, y = gozY(o.h), onde = (x, yy, z) => { const u = Math.hypot(x - o.h.x, z - o.h.z); return u < 0.6 || (Math.abs(sar(Math.atan2(-(x - o.h.x), -(z - o.h.z)) - o.yaw)) <= kon && Math.abs(Math.atan2(yy - y, u) - o.pitch) < 0.75); };
    const sp = g.spike; k.bombaGor = sp?.durum === 'kurulu' && onde(sp.x, sp.y + 0.9, sp.z) && w.gozGorur(o, [sp.x, sp.y + 0.9, sp.z]);
    const eski = k.gorulen; k.gorulen = []; g.takim = []; const ekle = (kimlik, n) => k.gorulen.push(eski.find((q) => q.kimlik === kimlik && q.n === n) || { kimlik, n, ufak: !!n.t?.olcek });
    for (const h of w.oyuncular.values()) {
      if (h.takim === o.takim) { if (h !== o) { const p = h.canli ? h.h : h.sonYer; g.takim.push({ no: h.no, x: p.x, y: p.y, z: p.z, can: h.can * 100 / azamiCan(h), canli: h.canli, dirildi: h.dirildi || !!h.diriliyor }); } continue; }
      if (h.canli && onde(h.h.x, h.h.y + 1.2, h.h.z) && !gorunmezMi(h) && w.gorunurluk(o.no, h.no).gorunur) ekle(h.no, h);
    }
    for (const q of w.kopyalar) if (!q.bitti && q.takim !== o.takim && onde(q.x, q.y + 1.2, q.z) && w.gozGorur(o, [q.x, q.y + 0.9, q.z])) ekle('k' + q.no, q); // yankı gerçek sanılır
    for (const q of w.yoldaslar) if (!q.bitti && q.takim !== o.takim && onde(q.x, q.y + 0.6, q.z) && w.gozGorur(o, [q.x, q.y + 0.6, q.z])) ekle('y' + q.no, q);
    if (!k.gorulen.length) for (const a of w.alanlar) if (a.tur === 'mercek' && !a.bitti && a.takim !== o.takim && Math.hypot(a.x - o.h.x, a.z - o.h.z) < 20 && onde(a.x, a.y + 1, a.z) && w.gozGorur(o, [a.x, a.y + 1, a.z])) k.gorulen.push(eski.find((q) => q.n === a) || { kimlik: 'm' + a.no, n: a, ufak: true }); // Fener'in merceği: karşısında kimse yoksa vurur
    const kor = kisit(o).korluk > 0.8, gz = [o.h.x, y, o.h.z];
    g.alanlar = w.alanlar.filter((a) => !a.bitti && (a.takim === o.takim || a.tur === 'tehlike' || Math.hypot(a.x - o.h.x, a.z - o.h.z) < a.r + 3 || w.carp.goruyor(gz, [a.x, a.y + 1.5, a.z])));
    g.flaslar = kor ? [] : w.mermiler.filter((m) => !m.bitti && m.son === 'flas' && m.sahip !== o.no && onde(m.x, m.y, m.z) && w.gozGorur(o, [m.x, m.y, m.z])).map((m) => ({ no: m.no, x: m.x, y: m.y, z: m.z }));
  }
}

KURALLAR.agCekisi = KURALLAR.sarkac;
KURALLAR.agDugumu = KURALLAR.dugum;
