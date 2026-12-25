// MAÇ SUNUCUSU: raunt kuralları + botlar + silahlar tek döngüde. three.js'e ve DOM'a bağlı değil (testler/mac.test.js baştan sona oynatır).
//
// Adım sırası (60 Hz): g = once(girdi) -> hareket() -> [1 numaranın silahı: çağıran, g ile] -> silahlar() -> {dunya, raunt} = sonra()
// once(null): 1 numarayı da bot oynar; silahlar(true): 1 numaranın silahı da burada yürür (testte).
import { ADIM } from './ayar.js';
import { DUGME as D } from './girdi.js';
import { gozY, hareketDurumu } from './hareket.js';
import { rastgele, karma } from './rastgele.js';
import { SILAHLAR, silahAdim, atisCoz, hasarBul, kalkanAdim, mermiYolu, vurulmaYavasi, yuruHizi } from './silah.js';
import { kendiligindenAl } from './envanter.js';
import { Raunt, EVRE } from './raunt.js';
import { BotGozleri, botOlustur, rauntGorusu } from './bot.js';
import { varsayilanGezinme } from './gezinme.js';
import { HILE_YOK } from './hile.js';

export const BEN = 1;
export const BICAK_ACI = [0, 0.3, -0.3], BICAK_PAY = 0.25; // bıçağın kordon kesme yelpazesi ve payı
const SUSTURUCU_MENZIL = 14; // m: susturuculu silah bundan uzakta duyulmaz

export class Mac {
  // taraf: 'saldiran' | 'savunan' (1 numaranın ilk yarıdaki tarafı). karakterler: bütün kadro kimlikleri. ayar: raunt.js RAUNT üstüne yazar
  constructor({ w, V, karakter, karakterler, adlar = {}, taraf = 'saldiran', zorluk = 'orta', tohum = 1, ayar = {}, yer = [] }) {
    const biz = 'dost', on = 'dusman'; Object.assign(this, { w, V, yer, zorluk, tohum }); w.tohum = tohum; w.temizle();
    this.r = new Raunt({ w, V, tohum, ayar, takimlar: taraf === 'saldiran' ? [biz, on] : [on, biz], yer });
    const kalan = karakterler.filter((k) => k !== karakter), rs = rastgele(karma(tohum, 91)); for (let i = kalan.length - 1; i > 0; i--) { const j = Math.floor(rs() * (i + 1)); [kalan[i], kalan[j]] = [kalan[j], kalan[i]]; }
    const kadro = [karakter, ...kalan, karakter]; // 10 karakter, 10 kişi: herkes ayrı. Kadro 9 kişiyse oyuncunun karakteri karşı takımda bir kez daha çıkar
    this.kisi = new Map(); this.botlar = new Map(); const gezinme = varsayilanGezinme(null, V);
    for (let i = 0; i < 10; i++) {
      const no = i + 1, takim = i < 5 ? biz : on, kar = kadro[i % kadro.length], p = V.DOGMA.saldiran[i % 5];
      if (!w.oyuncu(no)) w.oyuncuEkle({ no, takim, karakter: kar, h: hareketDurumu(p.x, p.y, p.z) });
      this.r.oyuncuEkle(no); this.kisi.set(no, { no, takim, karakter: kar, ad: no === BEN ? 'Sen' : adlar[kar] || kar, asist: 0 });
      this.botlar.set(no, botOlustur({ no, takim, zorluk, tohum: karma(tohum, no), gezinme }));
    }
    this.gozler = new BotGozleri(w); this.g = new Map(); this.olaylar = []; this.sesler = []; this.sonVurus = new Map(); this.yara = new Map(); this.ozetler = {}; this.sure = 0; this.ozetle();
  }
  basla() { const l = this.r.basla(); this.ozetle(); return l; }
  get bitti() { return this.r.evre === EVRE.BITTI; }
  kayit(no) { return this.r.kayit.get(no); }
  ozetle() { for (const t of this.r.takimlar) this.ozetler[t] = this.r.ozet(t); }

  // Botlar düşünür, raunt girdileri süzer, yetenek dünyası adıma başlar. Dönen: 1 numaranın süzülmüş girdisi
  once(q) {
    const { w, r } = this, gor = {}, son = r.gelecekSabitKredi() !== null, g = new Map(), sesler = this.sesler; this.sesler = []; this.sure += ADIM;
    for (const t of r.takimlar) gor[t] = rauntGorusu(this.ozetler[t], r.tohum, { cozme: r.ayar.cozme, son, cozmeSesi: this.cozmeSesi ?? null, insan: new Set([...r.kayit.values()].filter((k) => k.o.takim === t && k.o.canli && (k.no === BEN && q ? true : !this.botlar.has(k.no))).map((k) => k.no)) });
    // Nova'yı ilk alma önceliği insanda: alım evresi + 4 sn boyunca üstünden geçen bot almaz
    if (r.spike.ilk && gor[r.saldiran].raunt.insan.size && (r.evre === 'alim' || r.kalan > (r.ayar.oyun - 4) / ADIM)) for (const no of this.botlar.keys()) if (no !== BEN || !q) { const k = r.kayit.get(no); if (k) k.almaz = Math.max(k.almaz, 2); }
    for (const [no, b] of this.botlar) {
      if (no === BEN && q) { g.set(no, q); continue; }
      const k = r.kayit.get(no), z = gor[k.o.takim]; g.set(no, b.adim(this.gozler.al(no, { silah: k.silah, hesap: k.hesap, raunt: z.raunt, spike: z.spike, olaylar: this.olaylar, sesler }), ADIM));
      for (const i of b.istekleriAl()) w.istek(no, i);
      for (const [tur, ad] of b.alimAl()) r.satinAl(no, tur, ad);
    }
    this.botVer(!!q); this.g = r.once(g); w.once(this.g); return this.g.get(BEN);
  }
  // Takımdan silah isteme: 1 numaranın istekleri. İnsanın isteğini 1 sn içinde kimse karşılamazsa parası en çok kalan bot alır
  silahIste(ad) { return this.r.silahIste(BEN, ad); }
  silahVer(no) { return this.r.silahVer(BEN, no); }
  botVer(insanBen) {
    const { r } = this, bot = (no) => this.botlar.has(no) && !(no === BEN && insanBen); for (const i of [...r.istekler]) {
      if (bot(i.no) || ++i.t < 60 || i.t % 30) continue; const t = r.kayit.get(i.no).o.takim, l = [...r.kayit.values()].filter((k) => k.o.takim === t && bot(k.no) && k.o.canli).sort((a, b) => b.hesap.kredi - a.hesap.kredi || a.no - b.no); if (l[0]) r.silahVer(l[0].no, i.no);
    }
  }
  hareket() { // herkes aynı yoldan: w.hareket (duvar, kristal ve oyuncu çarpışması orada)
    let ben = []; for (const k of this.r.kayit.values()) { k.o.silahHiz = yuruHizi(k.silah); const l = this.w.hareket(k.o); if (k.no === BEN) ben = l; } return ben;
  }
  dusmanlar(o) { const l = []; for (const h of this.w.oyuncular.values()) if (h.canli && !h.tepe && (h.takim !== o.takim || (this.w.hile.dost && h !== o))) l.push({ no: h.no, x: h.h.x, y: h.h.y, z: h.h.z, yaw: h.yaw, comel: h.h.comel, can: h.can }); return l; }
  atisSesi(o, silah) { this.sesler.push({ tip: 'atis', oyuncu: o.no, x: o.h.x, y: o.h.y, z: o.h.z, menzil: SILAHLAR[silah].susturucu ? SUSTURUCU_MENZIL : undefined }); }
  // Silah hasarının tek kapısı. liste: tek hasar ya da saçma listesi. Alım evresinde null döner.
  vur(kaynak, no, liste, { bolge = 'govde', silah, v = null, duvar = false } = {}) {
    if (!this.r.hasarAcik || this.w.kafaDisi({ tur: 'silah', bolge })) return null; const h = this.w.oyuncu(no), kalkan = h.kalkan > 0; let oldu = false, n = 0; this.sonVurus.set(no, { kaynak, silah, kafa: bolge === 'kafa', duvar, v });
    for (const q of [].concat(liste)) { if (!h.canli) break; const e = this.w.hasarUygula(no, q, { kaynak, tur: 'silah', bolge }); n += q; oldu = e.oldu; }
    return { oldu, n, kalkan, kirildi: kalkan && h.kalkan <= 0 };
  }
  // Botların silahları. Dönen: çizim ve ses için [{tip: 'atis'|'savur'|'dolum', no, silah, ...}]
  silahlar(benDe = false) {
    const { w, r } = this, cikti = [];
    for (const k of r.kayit.values()) {
      const o = k.o, g = this.g.get(k.no); kalkanAdim(o); if ((k.no === BEN && !benDe) || !o.canli || !g) continue;
      for (const e of silahAdim(k.silah, g, o.h, [], r.tohum + k.no, { ...w.carpanlar(k.no), kilit: w.atesKilidi(k.no) })) {
        if (e.tip === 'atis') cikti.push(this.atis(o, e)); else if (e.tip === 'savurVurus') cikti.push(this.savur(o, e)); else if (e.tip === 'dolumBasla') cikti.push({ tip: 'dolum', no: k.no, silah: k.silah.elde });
      }
      kendiligindenAl(k.silah, this.yer, o.h, []);
    }
    return cikti;
  }
  atis(o, e) {
    const a = [o.h.x, gozY(o.h), o.h.z], c = atisCoz(this.w.takimGozu(o.takim), a, e, this.dusmanlar(o), (p, v, u) => this.w.isinNesne(p, v, u, o.takim)); this.atisSesi(o, e.silah);
    if (this.r.hasarAcik) { this.kordonlar(o, c.yollar.flatMap((y) => y.parcalar.map((p) => ({ a: p.a, b: p.b, v: y.v }))),0,{sarjor:SILAHLAR[e.silah].sarjor,vurulan:new Set()}); for (const q of c.nesneler) this.w.nesneHasar(q.no, q.hasar, o.no); for (const y of c.yollar) for (const p of y.parcalar) if (p.duvar?.parca.alan) this.w.parcaHasar(p.duvar.parca, hasarBul(e.silah, Math.hypot(p.b[0] - a[0], p.b[2] - a[2]), 'govde')); }
    const isabetler = []; for (const q of c.isabetler) { const s = this.vur(o.no, q.hedef.no, q.liste, { bolge: q.bolge, silah: e.silah, v: q.v, duvar: q.delik }); if (s) isabetler.push({ no: q.hedef.no, bolge: q.bolge, nokta: q.nokta, v: q.v, ...s }); }
    return { tip: 'atis', no: o.no, silah: e.silah, a, yollar: c.yollar, isabetler };
  }
  // Atış ya da savurma yolu Sarkaç'ın kordonuna değdiyse keser
  kordonlar(o, l, pay = 0, atis) { for (const { a, b, v } of l) this.w.kordonKes(a, v, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o.takim, pay, atis); }
  savur(o, e) {
    const a = [o.h.x, gozY(o.h), o.h.z], l = this.dusmanlar(o), isabetler = []; if (this.r.hasarAcik) for (const f of BICAK_ACI) { const p = mermiYolu(this.w.carp, a, e.yaw + f, e.pitch, [], e.menzil), q = p.parcalar[0]; this.kordonlar(o, [{ a, b: q.b, v: p.v }], BICAK_PAY); }
    for (const f of [0, 0.16, -0.16, 0.3, -0.3]) { const y = mermiYolu(this.w.takimGozu(o.takim), a, e.yaw + f, e.pitch, l, e.menzil), q = y.isabet; if (!q || q.delik) continue; const arka = Math.cos(q.hedef.yaw - o.yaw) > 0.5, s = this.vur(o.no, q.hedef.no, e.hasar * (arka ? 2 : 1), { silah: 'bicak', v: y.v }); if (s) isabetler.push({ no: q.hedef.no, bolge: 'govde', nokta: q.nokta, v: y.v, ...s }); break; }
    return { tip: 'savur', no: o.no, silah: 'bicak', agir: !!e.agir, sira: e.sira || 0, a, isabetler }; // sira: savurma çeşidi (çizim)
  }
  sonra() {
    const dunya = this.w.sonra(), raunt = this.r.sonra(dunya); this.olaylar = dunya;
    for (const e of dunya) {
      if (e.tip === 'hasar' && e.tur === 'silah') { const s = this.sonVurus.get(e.oyuncu), h = this.w.oyuncu(e.oyuncu)?.h, k = this.w.oyuncu(e.kaynak)?.h; if (h && s) h.yavasT = Math.max(h.yavasT, vurulmaYavasi(s.silah, k ? Math.hypot(k.x - h.x, k.z - h.z) : 0, !!s.duvar)); } // vurulan HERKES yavaşlar: insan, bot, konuk
      if (e.tip === 'hasar' && e.kaynak && this.kisi.get(e.kaynak)?.takim !== this.kisi.get(e.oyuncu)?.takim) { let m = this.yara.get(e.oyuncu); if (!m) this.yara.set(e.oyuncu, (m = new Map())); m.set(e.kaynak, (m.get(e.kaynak) || 0) + e.miktar); }
      else if (e.tip === 'oldu') { for (const [no, n] of this.yara.get(e.oyuncu) || []) if (no !== e.kaynak && n >= 25) this.kisi.get(no).asist++; this.yara.delete(e.oyuncu); }
    }
    for (const e of raunt) if (e.tip === 'cozmeBasladi') this.cozmeSesi = this.w.n; else if (e.tip === 'rauntBasladi') { this.cozmeSesi = null; this.yara.clear(); this.sonVurus.clear(); this.olaylar = []; this.sesler = []; }
    this.ozetle(); return { dunya, raunt };
  }
  // Skor tablosu satırları (takım içinde leşe göre)
  tablo(takim) { return [...this.kisi.values()].filter((k) => k.takim === takim).map((k) => { const q = this.kayit(k.no); return { ...k, ben: k.no === BEN, les: q.les, olum: q.olum, kurma: q.kurma, cozme: q.cozme, kredi: q.hesap.kredi, canli: q.o.canli, can: q.o.can, silah: q.silah.yuva[1] || q.silah.yuva[2], tasiyor: this.r.spike.tasiyan === k.no }; }).sort((a, b) => b.les - a.les || a.olum - b.olum || a.no - b.no); }
  // Dünyayı antrenmana geri verir
  kapat() { for (const p of this.r.bariyerler) this.w.carp.cikar(p); this.r.bariyerler = []; this.w.temizle(); this.w.kilitli = false; this.w.hile = HILE_YOK; for (const no of this.kisi.keys()) this.w.oyuncular.delete(no); this.yer.length = 0; }
}
export { D as DUGME };
