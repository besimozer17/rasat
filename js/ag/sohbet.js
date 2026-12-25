// SOHBET DAĞITICISI (yalnız hostta çalışır): yazılı iletiyi süzer, sesli sohbetin kimler arasında kurulacağına karar verir. DOM ve ses bilmez.
// Yazı: takım iletisi YALNIZ o takımın üyelerine yollanır; rakibe ağdan hiç gitmez. Ölü oyuncu da yazabilir (takım -> takım, herkes -> herkes), iletisi 'ölü' işaretlidir.
// Ses: medya hosttan GEÇMEZ, oyuncular arasında doğrudan akar. Host her üyeye konuşabileceği kişilerin listesini verir ve tanışma iletilerini
//      yalnız izinli çiftler arasında taşır: lobide herkes, maçta yalnız takım arkadaşları. Rakiple bağlantı bu yüzden kurulamaz.
//   istemci -> host: soh {k: 't'|'h', m} · sesDurum {acik, mik} · si {kime, v}
//   host -> üye: soh {id, ad, tk, k, m, olu} · sis {tur, ad} · sohRet {neden, sn} · sesL {k: 'lobi'|'herkes'|'takim', l: [{id, no, mik}]} · si {kimden, v}
export const SOHBET_BOY = 120, AZAMI_SINYAL = 16384; // ses tanışması (SDP) sıradan istekten uzundur
const PATLAMA = 5, DOLUM_MS = 1500, RET_MS = 1000;   // art arda 5 ileti, sonra 1,5 sn'de bir
const SDP_BOY = 12000, ADAY_AZAMI = 24, SINYAL = new Set(['teklif', 'yanit', 'aday', 'yeniden']);
export const SOHBET_ILETI = new Set(['soh', 'sis', 'sohRet', 'sesL', 'si']);

// Görünmez ve yön değiştiren karakterler atılır (emoji birleştirici 200D kalır), üst üste yığılan imler kısalır. Boşsa ''
export function metinTemizle(s) {
  if (typeof s !== 'string') return ''; s = s.normalize('NFC').replace(/[\r\n\t]+/g, ' ').replace(/(?!\u{200d})[\p{Cc}\p{Cf}\p{Cs}\p{Co}]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim();
  return /[^\s\u{200d}\u{fe0f}\u{3164}\u{ffa0}\u{115f}\u{1160}\u{2800}]/u.test(s) ? [...s].slice(0, SOHBET_BOY).join('').trim() : '';
}
// Tanışma iletisinin yalnız bilinen alanları geçer. Bozuksa null
export function sinyalTemizle(v) {
  if (!v || typeof v !== 'object' || !SINYAL.has(v.tur)) return null; if (v.tur === 'yeniden') return { tur: v.tur }; if (!Number.isSafeInteger(v.j)) return null;
  if (v.tur !== 'aday') return typeof v.sdp === 'string' && v.sdp.length <= SDP_BOY ? { tur: v.tur, j: v.j, sdp: v.sdp } : null;
  if (!Array.isArray(v.l) || v.l.length > ADAY_AZAMI) return null; const l = [];
  for (const a of v.l) { if (typeof a?.candidate !== 'string' || a.candidate.length > 600) return null; l.push({ candidate: a.candidate, sdpMid: typeof a.sdpMid === 'string' ? a.sdpMid.slice(0, 16) : null, sdpMLineIndex: Number.isInteger(a.sdpMLineIndex) ? a.sdpMLineIndex : null }); }
  return { tur: 'aday', j: v.j, l };
}

export class SohbetDagitici {
  constructor(h) { Object.assign(this, { h, kova: new Map(), ses: new Map(), imza: new Map(), bilinen: new Map(), kirli: false }); } // h: HostOturum
  ilet(id, t, veri) { const h = this.h; if (id === h.ben.id) { h.olay.sohbet?.({ t, ...veri }); return; } const q = h.bagBul(id); if (q && !q.bitti) h.yolla(q.b, t, veri); }
  bag(id) { return id === this.h.ben.id ? 'host' : this.h.bagBul(id)?.b || null; } // her (yeniden) bağlanışta değişir: karşı taraf eski ses bağını bırakır
  mesaj(id, m) { if (m.t === 'soh') this.yaz(id, m.k, m.m); else if (m.t === 'sesDurum') this.sesDurum(id, m); else if (m.t === 'si') this.sinyal(id, m.kime, m.v); }

  // --- yazı
  yaz(id, k, ham) {
    const h = this.h, u = h.oda.uye(id), m = metinTemizle(ham), t = h.simdi(); if (!u?.bagli || !m || (k !== 't' && k !== 'h')) return false;
    let q = this.kova.get(id); if (!q) this.kova.set(id, q = { hak: PATLAMA, t, retT: -RET_MS }); q.hak = Math.min(PATLAMA, q.hak + (t - q.t) / DOLUM_MS); q.t = t;
    const ret = (veri) => { if (t - q.retT >= RET_MS) { q.retT = t; this.ilet(id, 'sohRet', veri); } return false; };
    if (q.hak < 1) return ret({ neden: 'hiz', sn: Math.ceil((1 - q.hak) * DOLUM_MS / 1000) }); q.hak--; if (k === 't' && !u.takim) return ret({ neden: 'takimsiz' });
    const no = id === h.ben.id ? 1 : h.uyeDurum.get(id)?.no, olu = !!(h.mac && no && h.mac.w.oyuncu(no)?.canli === false), veri = { id, ad: u.ad, tk: u.takim, k, m, ...(olu ? { olu: 1 } : {}) };
    for (const a of h.oda.uyeler) if (a.bagli && (k === 'h' || a.takim === u.takim)) this.ilet(a.id, 'soh', veri); return true;
  }
  // Oda her değiştiğinde (HostOturum.odaYay): giren çıkan satırları + ses listeleri
  oda() {
    const h = this.h; if (h.kapandi) return; const uyeler = h.oda.uyeler, l = [];
    for (const u of uyeler) { const e = this.bilinen.get(u.id); if (!e) { if (u.id !== h.ben.id) l.push(['katildi', u.ad]); } else if (e.bagli !== u.bagli) l.push([u.bagli ? 'dondu' : 'koptu', u.ad]); }
    for (const [id, e] of this.bilinen) if (!uyeler.some((u) => u.id === id)) { l.push(['ayrildi', e.ad]); this.kova.delete(id); this.ses.delete(id); this.imza.delete(id); }
    this.bilinen = new Map(uyeler.map((u) => [u.id, { ad: u.ad, bagli: u.bagli }])); for (const [tur, ad] of l) for (const u of uyeler) if (u.bagli) this.ilet(u.id, 'sis', { tur, ad }); this.listele();
  }

  // --- ses
  izinli(a, b) { const o = this.h.oda, x = o.uye(a), y = o.uye(b); return a !== b && !!x?.bagli && !!y?.bagli && !!this.ses.get(a)?.acik && !!this.ses.get(b)?.acik && (o.evre === 'lobi' || o.ayar.ses === 'herkes' || (!!x.takim && x.takim === y.takim)); }
  sesDurum(id, v) { this.ses.set(id, { acik: v?.acik === true, mik: v?.mik === true }); this.kirli = true; } // kalp() toplu yayar: aç-kapa yağmuru herkese yansımaz
  sinyal(id, kime, ham) { const v = sinyalTemizle(ham); if (!v || !Number.isInteger(kime) || !this.izinli(id, kime)) return false; this.ilet(kime, 'si', { kimden: id, v }); return true; }
  listele() { // yalnız listesi değişene gider
    this.kirli = false; const { oda } = this.h; for (const u of oda.uyeler) {
      if (!u.bagli || !this.ses.has(u.id)) { this.imza.delete(u.id); continue; } const veri = { k: oda.evre === 'lobi' ? 'lobi' : oda.ayar.ses, l: oda.uyeler.filter((q) => this.izinli(u.id, q.id)).map((q) => ({ id: q.id, no: this.bag(q.id), mik: this.ses.get(q.id).mik })) };
      const s = this.bag(u.id) + JSON.stringify(veri); if (this.imza.get(u.id) !== s) { this.imza.set(u.id, s); this.ilet(u.id, 'sesL', veri); }
    }
  }
  kalp() { if (this.kirli) this.listele(); }
}
