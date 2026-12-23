// KONUŞMA: spiker ve karakter sözleri. Altyazı her zaman çizilir (ayardan kapatılabilir); ses sırası: KAYIT'taki dosya > cihazın Türkçe okuma sesi > yalnız kısa imza sesi.
import { KAYIT, ONCELIK, REPLIK, SPIKER, SPIKER_ONCELIK } from '../veri/replikler.js';
import { KonusmaSirasi, okumaSuresi } from './kural.js';

export class Konusma {
  // ses: Ses motoru · altyazi(q | null) · ayar() -> {ana, konusma, okuma}
  constructor({ ses, altyazi, ayar, zaman = () => performance.now() / 1000, rastgele = Math.random }) { Object.assign(this, { ses, altyazi, ayar, zaman, rastgele }); this.sira = new KonusmaSirasi(); this.sonSoz = new Map(); this.sesTr = null; this.no = 0; this.sesBul(); globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden) this.sus(); }); globalThis.addEventListener?.('pagehide', () => this.sustur()); } // sayfa kapanınca okuma sesi sürmesin
  sesBul() { const s = globalThis.speechSynthesis; if (!s) return; const bak = () => { const l = s.getVoices().filter((v) => /^tr([-_]|$)/i.test(v.lang)); this.sesTr = l.find((v) => v.localService) || l[0] || null; }; bak(); if (!this.sesTr) s.addEventListener?.('voiceschanged', bak); } // yerel ses yeğlenir: metin dışarı gitmez
  sec(kok, l) { if (!l?.length) return null; const s = this.sonSoz.get(kok); let i = Math.floor(this.rastgele() * l.length); if (i === s && l.length > 1) i = (i + 1) % l.length; this.sonSoz.set(kok, i); return { metin: l[i], id: kok + '.' + i }; }
  spiker(tur, yer = {}) { const q = this.sec('spiker.' + tur, SPIKER[tur]); return q && this.iste({ ...q, kim: 'spiker', ad: 'Spiker', tur, oncelik: SPIKER_ONCELIK[tur] || 4, ses: SPIKER.ses }, yer); }
  // o: {ad (görünen), dost, zorla}
  karakter(kimlik, tur, { ad, dost = true, zorla = false } = {}) { const r = REPLIK[kimlik]; if (!r) return null; const [oncelik, oran] = ONCELIK[tur]; if (!zorla && this.rastgele() > oran) return null; const q = this.sec(kimlik + '.' + tur, r[tur]); return q && this.iste({ ...q, kim: kimlik + (dost ? '' : '!'), kimlik, ad, dost, tur: dost ? tur : tur + '!', oncelik, ses: r.ses }); }
  iste(q, yer = {}) { q.metin = q.metin.replace(/\{(\w+)\}/g, (_, k) => yer[k] ?? ''); q.sure = okumaSuresi(q.metin, q.ses.hiz) + 0.25; const t = this.zaman(), s = this.sira.iste(q, t); if (s === 'kes') this.sustur(); if (s === 'basla' || s === 'kes') this.baslat(q); return s; }
  baslat(q) {
    const no = ++this.no, { ana, konusma, okuma } = this.ayar(), bitti = () => { if (no === this.no) { this.sira.bitti(this.zaman()); if (this.okunan === no) this.okunan = 0; } }; this.altyazi?.(q); this.bitis = this.zaman() + q.sure + 0.35; if (!(ana * konusma > 0)) return;
    if (q.kimlik) this.ses.cal('imza_' + q.kimlik, { guc: q.dost ? 0.4 : 0.55, perde: q.dost ? 1 : 0.8, oyna: 0, kanal: 'konusma' }); else this.ses.cal('telsizAc', { guc: 0.5, kanal: 'konusma' }); if (q.oncelik >= 3) this.ses.onemli(q.sure, 0.72);
    if (KAYIT[q.id]) return void this.kayitCal(KAYIT[q.id], bitti); const S = globalThis.speechSynthesis; if (!okuma || !S || !this.sesTr) return;
    const u = new SpeechSynthesisUtterance(q.metin); u.voice = this.sesTr; u.lang = this.sesTr.lang; u.pitch = Math.max(0, q.ses.perde * (q.dost === false ? 0.75 : 1)); u.rate = q.ses.hiz; u.volume = Math.min(1, ana * konusma * 1.1); u.onend = bitti; u.onerror = bitti;
    // okuma uzarsa sıradaki söz üstüne binmesin: gerçek bitiş beklenir (en çok 8 sn)
    this.okunan = no; const s = this.sira.simdi; if (s) s.son = this.zaman() + 8; u.onstart = () => { if (no === this.no) this.bitis = Math.max(this.bitis, this.zaman() + q.sure); }; setTimeout(() => { if (no === this.no && this.okunan === no && !S.speaking) bitti(); }, 1500); setTimeout(() => { if (no === this.no && !document.hidden) S.speak(u); }, 130); // önce imza
    this.u = u; // tarayıcı çöp toplarsa onend gelmez
  }
  async kayitCal(yol, bitti) { try { const c = this.ses.ctx, b = await c.decodeAudioData(await (await fetch(yol)).arrayBuffer()), s = c.createBufferSource(); s.buffer = b; s.connect(this.ses.yol.konusma); s.onended = bitti; s.start(); this.kaynak = s; } catch { bitti(); } }
  sustur() { globalThis.speechSynthesis?.cancel(); try { this.kaynak?.stop(); } catch { /* bitmiş */ } this.kaynak = null; this.okunan = 0; }
  sus() { this.sustur(); this.sira.sus(); this.no++; this.altyazi?.(null); this.bitis = 0; } // menü, duraklatma, maç sonu
  kare() { const t = this.zaman(), q = this.sira.adim(t); if (q) this.baslat(q); else if (this.bitis && t > this.bitis && !this.okunan) { this.bitis = 0; this.altyazi?.(null); } }
}
