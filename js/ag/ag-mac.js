// AĞ MAÇI (host tarafı): sim/mac.js'in üstüne uzak oyuncular, gecikme telafisi, bot devralma ve yayın kaydı ekler. sim dosyaları değişmez.
import { ADIM } from '../sim/ayar.js';
import { hareketDurumu } from '../sim/hareket.js';
import { karma } from '../sim/rastgele.js';
import { Mac, BEN } from '../sim/mac.js';
import { SILAHLAR, KALKANLAR } from '../sim/silah-veri.js';
import { vurulmaYavasi } from '../sim/silah.js';
import { silahBirak, yerdenAl } from '../sim/envanter.js';
import { botOlustur } from '../sim/bot.js';
import { varsayilanGezinme } from '../sim/gezinme.js';
import { SILAH_LISTE } from './protokol.js';
import { oluyken } from '../sim/yetenek/tutsu.js';

export const GERI_AZAMI = 30;          // gecikme telafisi en çok 30 tick = 500 ms geri sarar: 100 ms tampon + ~350 ms'ye dek gidiş dönüş (18 iken 200 ms üstünde her mermi boşa gidiyordu)
const TARIH = 48, SICRAMA = 1.5;       // m: iki tick arası bundan büyükse ışınlanmadır, araya değer konmaz
const KUYRUK_AZAMI = 12, BOS_BIRAK = 15; // girdisi 15 tick gelmeyen oyuncu tuşları bırakmış sayılır
const TAKIM = (t) => t === 'dost' || t === 'dusman';

// Misafir ekranındaki modele nişan alır; model duruşundan gelen kapsüller (durus(no), ana.js verir; yoksa ortak kutular) sarılan ana taşınır.
export function kutuTasi(l, h, [x, y, z, yaw]) {
  const c = Math.cos(yaw - h.yaw), s = Math.sin(yaw - h.yaw), p = (q) => { const a = q[0] - h.x, b = q[2] - h.z; return [x + a * c + b * s, y + q[1] - h.y, z - a * s + b * c]; };
  return l.map((k) => ({ ...k, a: p(k.a), b: p(k.b) }));
}

// Mac kurucusu 5'e 5 kurar. Kadrodaki kişiler dünyaya önceden (kendi takım ve karakteriyle) eklenir, fazlası sonra çıkarılır.
export class KadroMac extends Mac {
  constructor({ w, V, kadro, karakterler, saldiran = 'dost', tohum = 1, ayar = {}, yer = [], adlar = {} }) {
    kadro = [...kadro].sort((a, b) => a.no - b.no); if (!kadro.length || kadro.length > 10 || kadro.some((q, i) => q.no !== i + 1 || !TAKIM(q.takim))) throw new Error('Kadro 1..10 arası aralıksız numaralı olmalı');
    for (const q of kadro) { const o = w.oyuncu(q.no); if (o && o.karakter === q.karakter && o.takim === q.takim) continue; w.oyuncular.delete(q.no); const p = V.DOGMA.saldiran[(q.no - 1) % 5]; w.oyuncuEkle({ no: q.no, takim: q.takim, karakter: q.karakter, h: hareketDurumu(p.x, p.y, p.z) }); }
    const ben = kadro[0]; super({ w, V, karakter: ben.karakter, karakterler, adlar, taraf: saldiran === 'dost' ? 'saldiran' : 'savunan', tohum, ayar, yer });
    for (let no = kadro.length + 1; no <= 10; no++) { w.oyuncular.delete(no); this.r.kayit.delete(no); this.kisi.delete(no); }
    this.botlar.clear(); this.kadro = kadro; for (const q of kadro) Object.assign(this.kisi.get(q.no), { takim: q.takim, karakter: q.karakter, ad: q.no === BEN ? 'Sen' : q.ad || (adlar[q.karakter] || q.karakter) + ' (bot)', bot: !q.uye });
  }
}

export class AgMac extends KadroMac {
  constructor(o) {
    super(o); this.tik = 0; this.insan = new Map(); this.tarih = []; this.gecerli = new Map(); this.yayin = { d: [], r: [], s: [] }; this.aktif = new Map(); this.kanca = null; this.icte = false; this.benDolum = 0;
    for (const q of this.kadro) if (q.uye && q.no !== BEN) this.insanaVer(q.no); else this.botKur(q.no, q.zorluk); this.ozetle();
    const w = this.w, eski = w.nesneAl; this.nesneAlEski = eski; w.nesneAl = (o, n) => { if (!this.insan.has(o.no)) return eski?.(o, n); if (n.yer && this.yer.includes(n.yer)) yerdenAl(this.kayit(o.no).silah, this.yer, n.yer, o.h); }; // uzaktan alma pasifi uzak oyuncuda da çalışır
  }
  botKur(no, zorluk) { const { takim } = this.kisi.get(no); this.botlar.set(no, botOlustur({ no, takim, zorluk: zorluk || this.zorluk, tohum: karma(this.tohum, no), gezinme: varsayilanGezinme(null, this.V) })); }
  // Kopan oyuncunun yerine bot geçer; dönünce geri alır. Can, para, silah ve yetenekler aynen sürer.
  botaVer(no, zorluk = 'orta') { if (!this.insan.delete(no)) return false; this.botKur(no, zorluk); return true; }
  insanaVer(no) { this.botlar.delete(no); this.insan.set(no, { kuyruk: [], islenen: 0, izT: 0, sonD: 0, bosT: 0, enAz: 99, say: 0 }); }

  // --- girdi kuyruğu: tick başına en çok BİR girdi yürütülür, bu yüzden hızlı saat ya da fazla paket kimseyi hızlandırmaz
  girdiAl(no, { liste, izT }) {
    const q = this.insan.get(no); if (!q) return; const son = liste[liste.length - 1].seq;
    if (q.islenen && son > q.islenen + 600) return; // akla sığmayan sıçrama
    for (const g of liste) if (g.seq > q.islenen && !q.kuyruk.some((k) => k.seq === g.seq)) q.kuyruk.push({ ...g, izT: izT - (son - g.seq) });
    q.kuyruk.sort((a, b) => a.seq - b.seq);
  }
  tuket(no, q) {
    const k = this.kayit(no); if (!q.kuyruk.length) { q.enAz = 0; q.izT++; if (++q.bosT === BOS_BIRAK) { k.ham = { ...k.ham, d: 0 }; q.sonD = 0; } return; }
    let g = q.kuyruk.shift(), bas = g.d & ~q.sonD; q.bosT = 0; q.enAz = Math.min(q.enAz, q.kuyruk.length); const atla = () => { const s = q.kuyruk.shift(); bas |= s.d & ~g.d; g = s; };
    if (q.kuyruk.length > KUYRUK_AZAMI) while (q.kuyruk.length > 2) atla(); else if (++q.say >= 60) { if (q.enAz >= 2) atla(); q.say = 0; q.enAz = 99; } // sürekli fazla: gecikmeyi birer birer erit; atlananın yeni basılan tuşu yitmez
    k.ham = { seq: g.seq, d: g.d | bas, yaw: g.yaw, pitch: g.pitch }; q.islenen = g.seq; q.izT = g.izT; q.sonD = g.d;
  }
  once(q) {
    let uzak = false; for (const [no, i] of this.insan) { this.tuket(no, i); uzak ||= this.w.oyuncu(no).set.pasif?.id === 'uzaktanAlma'; }
    if (uzak) this.w.nesneler = this.yer.map((o) => ({ no: o.id, tur: 'silah', x: o.x, y: o.y + 0.1, z: o.z, yer: o })); return super.once(q);
  }

  // --- gecikme telafisi: atıcı uzaktaysa düşmanlar onun ekranında gördüğü ana sarılır (en çok GERI_AZAMI)
  dusmanlar(o) {
    const l = super.dusmanlar(o), q = this.insan.get(o.no); if (!q) return l; const t = Math.max(this.tik + 1 - GERI_AZAMI, Math.min(this.tik, q.izT));
    for (const h of l) { const e = this.gecmis(h.no, t) || [h.x, h.y, h.z, h.yaw, h.comel]; if (Math.abs(e[4] - h.comel) < 0.3) { const d = this.durus?.(h.no); if (d) h.kutular = kutuTasi(d, h, e); } [h.x, h.y, h.z, h.yaw, h.comel] = e; } return l;
  }
  gecmis(no, t) {
    t = Math.max(t, this.gecerli.get(no) || 0); const a = this.tarih[Math.floor(t) % TARIH]?.get(no), b = this.tarih[Math.ceil(t) % TARIH]?.get(no), f = t - Math.floor(t); if (!a || !b) return null;
    const d = Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3])); return [0, 1, 2, 3, 4].map((i) => a[i] + (i === 3 ? d : b[i] - a[i]) * f);
  }
  tarihYaz() {
    const once = this.tarih[(this.tik - 1 + TARIH) % TARIH], m = new Map();
    for (const { o } of this.r.kayit.values()) { const h = o.h, e = once?.get(o.no); if (!e || Math.hypot(h.x - e[0], h.y - e[1], h.z - e[2]) > SICRAMA) this.gecerli.set(o.no, this.tik); m.set(o.no, [h.x, h.y, h.z, o.yaw, h.comel]); }
    this.tarih[this.tik % TARIH] = m;
  }

  // --- yayın kaydı: host oturumu alıp dağıtır
  atisYay(o, e, isabetler = []) { const l = (e.sacmalar || [e]).flatMap((s) => [s.yaw, s.pitch]), h = o.h; this.yayin.s.push({ k: 'a', oyuncu: o.no, w: SILAH_LISTE.indexOf(e.silah), p: [h.x, h.y, h.z, h.comel, h.gozSapma], l, i: isabetler.map((q) => ({ oyuncu: q.no, b: q.bolge, n: q.nokta, v: q.v, k: q.kalkan, r: q.kirildi, o: q.oldu })) }); }
  // Hostun kendi silahını ana.js yürütür; atışı buradan öğreniriz. e verilmezse bakış yönü kullanılır (yalnız iz görüntüsü).
  atisSesi(o, silah, e = null) { super.atisSesi(o, silah); if (!this.icte && o.no === BEN) this.atisYay(o, { yaw: o.yaw, pitch: o.pitch, ...e, silah }); }
  atis(o, e) { this.icte = true; try { const c = super.atis(o, e); this.atisYay(o, e, c.isabetler); return c; } finally { this.icte = false; } }
  savur(o, e) { const c = super.savur(o, e); this.yayin.s.push({ k: 'v', oyuncu: o.no, g: c.agir ? 1 : 0, n: c.sira }); return c; }
  silahlar(benDe) {
    const l = super.silahlar(benDe), b = this.kayit(BEN).silah.dolum; for (const c of l) if (c.tip === 'dolum') this.yayin.s.push({ k: 'd', oyuncu: c.no });
    if (!benDe && b > 0 && this.benDolum <= 0) this.yayin.s.push({ k: 'd', oyuncu: BEN }); this.benDolum = b; return l;
  }
  basla() { const l = super.basla(); this.tarihYaz(); return l; }
  sonra() {
    const c = super.sonra(); this.tik++; this.tarihYaz();
    for (const e of c.dunya) {
      if (e.tip === 'hasar' && e.tur === 'silah' && this.insan.has(e.oyuncu)) { const s = this.sonVurus.get(e.oyuncu), h = this.w.oyuncu(e.oyuncu).h, k = this.w.oyuncu(e.kaynak)?.h; h.yavasT = Math.max(h.yavasT, vurulmaYavasi(s?.silah, k ? Math.hypot(k.x - h.x, k.z - h.z) : 0, !!s?.duvar)); } // hostun oyuncusunda bunu ana.js yapar
      const sv = (e.tip === 'hasar' || e.tip === 'oldu') && e.tur === 'silah' && this.sonVurus.get(e.oyuncu); this.yayin.d.push(sv ? { ...e, sv: { kaynak: sv.kaynak, silah: sv.silah, kafa: sv.kafa, duvar: !!sv.duvar, v: sv.v } } : e); this.aktifYaz(e);
    }
    for (const e of c.raunt) { this.yayin.r.push(e); if (e.tip === 'rauntBasladi') this.aktif.clear(); }
    this.kanca?.(); return c;
  }
  // Sürmekte olan nesnelerin doğuş olayları: sonradan (yeniden) bağlanan görsellerini bunlardan kurar
  aktifYaz(e) {
    const a = this.aktif, ek = (k) => a.set(k, { e, n: this.tik }), ALAN = 'a' + e.alan;
    switch (e.tip) {
      case 'alanOlustu': ek(ALAN); break; case 'alanKalkti': for (const k of [...a.keys()]) if (k === ALAN || k.startsWith(ALAN + ':')) a.delete(k); break;
      case 'duvarNoktasi': ek(ALAN + ':n' + a.size); break; case 'parcaKirildi': ek(ALAN + ':p' + e.i); break;
      case 'robotKuruldu': ek('r' + e.robot); break; case 'robotKalkti': a.delete('r' + e.robot); break;
      case 'kopyaOlustu': ek('k' + e.kopya); break; case 'kopyaKalkti': a.delete('k' + e.kopya); break;
      case 'mermiDogdu': ek('m' + e.mermi); break; case 'mermiCarpti': if (e.neden !== 'yapisti') a.delete('m' + e.mermi); break;
      case 'yoldasKuruldu': ek('y' + e.yoldas); break; case 'yoldasKalkti': a.delete('y' + e.yoldas); break;
      case 'ruhOlustu': ek('u' + e.ruh); break; case 'ruhToplandi': case 'ruhSondu': a.delete('u' + e.ruh); break;
      case 'bicimBasladi': ek('b' + e.oyuncu); break; case 'bicimBitti': a.delete('b' + e.oyuncu); break;
      case 'sutunOlustu': ek('s' + e.sutun); break; case 'sutunSondu': a.delete('s' + e.sutun); break;
    }
  }
  aktifListe() { return [...this.aktif.values()].map(({ e, n }) => { const g = (this.tik - n) * ADIM, s = { ...e }; if (s.sure > 0) s.sure = Math.max(0.1, s.sure - Math.max(0, g - (s.gecikme || 0))); if (s.gecikme > 0) s.gecikme = Math.max(0, s.gecikme - g); if (s.kalan > 0) s.kalan = Math.max(0.1, s.kalan - g); return s; }); }

  // --- istemci istekleri: ['al'|'sat', tür, ad] · ['birak'] · ['yerden', id] · ['nova'] · ['istek', {tur, yuva, hedef}]. Hepsi burada yeniden denetlenir.
  istekYap(no, i) {
    const k = this.kayit(no); if (!k || !this.insan.has(no) || !Array.isArray(i)) return null; const { o } = k, [tur, a, b] = i;
    if (tur === 'al' || tur === 'sat') { const var_ = a === 'silah' ? Object.hasOwn(SILAHLAR, b) : a === 'kalkan' ? Object.hasOwn(KALKANLAR, b) : a === 'yetenek' && (b === 'C' || b === 'Q' || b === 'E'); if (var_ && o.canli) this.r[tur === 'al' ? 'satinAl' : 'geriSat'](no, a, b); return null; }
    if (tur === 'iste') { this.r.silahIste(no, a); return null; } if (tur === 'ver') { if (Number.isInteger(a)) this.r.silahVer(no, a); return null; }
    if (tur === 'nova') { this.r.spikeBirak(no); return null; } if (!o.canli && !(tur === 'istek' && oluyken(o, a?.yuva))) return null; // Tütsü ölüyken duman kurabilir
    if (tur === 'birak') { silahBirak(k.silah, this.yer, o.h, o.yaw, []); return null; }
    if (tur === 'yerden') { const s = this.yer.find((q) => q.id === a); if (s && Math.hypot(s.x - o.h.x, s.z - o.h.z) < 2.6 && Math.abs(s.y - o.h.y) < 1.6) yerdenAl(k.silah, this.yer, s, o.h); return s ? a : null; }
    if (tur === 'istek' && a && typeof a === 'object') { const h = a.hedef, t = { tur: String(a.tur), yuva: String(a.yuva), alt: !!a.alt }; if (h !== undefined) { if (!Array.isArray(h) || h.length > 3 || !h.every(Number.isFinite)) return null; t.hedef = h.map(Number); } if (Number.isFinite(a.aci)) t.aci = a.aci; this.w.istek(no, t); }
    return null;
  }
  kapat() { this.kanca = null; this.w.nesneAl = this.nesneAlEski; super.kapat(); }
}
