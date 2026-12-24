// ANLATICI: maç olayından söz seçer. Saf karar (secRaunt / secDunya) + bağlayan sınıf. b: durum özeti
//  b: {ben, canliBen, saldiran: bool, kisi(no) -> {no, takim, karakter, ad, canli, uzak} | null, dostlar() -> canlı takım arkadaşları (ben dahil), skor: {biz, on}, kazan}
// Dönen: null | {spiker, yer} | {no, tur}

// yeteneğe özel söz: her atışta söylenir (ONCELIK'te oranı 1)
export const OZEL_SOZ = { yakiciBomba: 'molly' };
export function secRaunt(o, b) {
  switch (o.tip) {
    case 'rauntBasladi': if (o.uzatma && b.skor.biz === b.skor.on) return { spiker: 'uzatma' }; if (b.skor.biz >= b.kazan - 1 && b.skor.biz > b.skor.on) return { spiker: 'macSayisiBiz' }; if (b.skor.on >= b.kazan - 1 && b.skor.on > b.skor.biz) return { spiker: 'macSayisiOn' }; return { spiker: b.saldiran ? 'rauntBasSal' : 'rauntBasSav', yer: { n: o.raunt } };
    case 'evreDegisti': { if (o.evre !== 'oyun') return null; const l = b.dostlar(); return l.length ? { no: l[Math.floor(b.r() * l.length)].no, tur: 'raunt' } : null; }
    case 'spikeKuruldu': return { spiker: 'novaKuruldu', yer: { b: o.bolge } };
    case 'spikeCozuldu': return { spiker: 'novaCozuldu' };
    case 'spikePatladi': return { spiker: 'novaPatladi' };
    case 'spikeDustu': { const l = b.dostlar().filter((k) => b.goruyor?.(k.no, o)); return l.length ? { no: l[0].no, tur: 'nova' } : null; }
    case 'rauntBitti': return b.macBitti ? null : { spiker: o.kazanan === 'dost' ? 'rauntAl' : 'rauntVer' };
    case 'macBitti': return { spiker: o.kazanan === 'dost' ? 'macAl' : 'macVer' };
  }
  return null;
}
export function secDunya(o, b) {
  if (o.tip === 'atildi') { const k = b.kisi(o.oyuncu); if (!k) return null; const dost = k.takim === 'dost'; if (o.yuva === 'X') return { no: k.no, tur: dost ? 'ultiDost' : 'ultiDusman' }; return k.no === b.ben || (dost && k.uzak < 22) ? { no: k.no, tur: OZEL_SOZ[o.yetenek] || 'yetenek' } : null; } // düşmanın olağan yeteneği söz söylemez: yerini ele vermez
  if (o.tip === 'kusanildi' && o.yuva === 'X' && ['roketatar', 'enerjiBicaklari'].includes(o.yetenek)) { const k = b.kisi(o.oyuncu); return k && { no: k.no, tur: k.takim === 'dost' ? 'ultiDost' : 'ultiDusman' }; } // kuşanınca harcanan ultiler atış anında geç kalır
  if (o.tip === 'oldu') {
    const olen = b.kisi(o.oyuncu), vuran = b.kisi(o.kaynak), d = b.dostlar(); if (!olen) return null;
    if (olen.takim === 'dost') { if (d.length === 1 && d[0].no === b.ben && olen.no !== b.ben) return { spiker: 'tekKaldin' }; const y = d.filter((k) => k.no !== olen.no && k.no !== b.ben).sort((p, q) => p.uzak - q.uzak)[0]; return y ? { no: y.no, tur: 'dostOlum' } : null; }
    if (vuran?.takim === 'dost') { if (vuran.no === b.ben && b.seri >= 5) return { spiker: 'silindi' }; return vuran.no === b.ben || vuran.uzak < 25 ? { no: vuran.no, tur: 'oldurme' } : null; }
  }
  return null;
}
export class Anlatici {
  constructor(konusma) { this.k = konusma; this.sayac(); }
  sayac() { this.son30 = this.son10 = false; this.gorulen = new Set(); }
  soyle(s, b) { if (!s) return null; if (s.spiker) return this.k.spiker(s.spiker, s.yer); const k = b.kisi(s.no); return k && this.k.karakter(k.karakter, s.tur, { ad: k.ad, dost: k.takim === 'dost' }); }
  raunt(o, b) { if (o.tip === 'rauntBasladi') { this.sayac(); if (this.yari) { this.yari = false; } } if (o.tip === 'yariDegisti') { this.yari = true; return this.k.spiker('yari'); } return this.soyle(secRaunt(o, b), b); }
  dunya(o, b) { if (o.tip === 'atildi' && o.yuva === 'X') { const a = o.oyuncu + ':' + o.ornek; if (this.gorulen.has(a) || ['roketatar', 'enerjiBicaklari'].includes(o.yetenek)) return null; this.gorulen.add(a); } return this.soyle(secDunya(o, b), b); }
  sure(evre, kalan) { if (evre === 'oyun' && kalan <= 30 && kalan > 26 && !this.son30) { this.son30 = true; return this.k.spiker('son30'); } if (evre === 'oyun' && kalan <= 10 && kalan > 7 && !this.son10) { this.son10 = true; return this.k.spiker('son10'); } return null; }
}
