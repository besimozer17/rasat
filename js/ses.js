// SES MOTORU: üretilmiş sesleri çalar (dış dosya yok). Üretim: ses/uret.js + ses/silah-ses.js + ses/kitap.js (arka planda, ses/isci.js); kurallar: ses/kural.js.
// Yol: kaynak -> süzgeç -> düzey -> yön (HRTF) -> kanal (silah, efekt, ayak, yetenek, ortam) -> dünya süzgeci -> kısma -> ana -> sıkıştırıcı -> tavan
//      vuruş, arayüz ve konuşma kanalları dünya süzgecinden geçmez: ölünce ve sağırken de net kalır.
import { durtu } from './ses/uret.js';
import { RECETE, EL_ADIMLARI, elUret, silahUret } from './ses/silah-ses.js';
import { KITAP, sesUret } from './ses/kitap.js';
import { SesHavuzu, aciklik, duzey, engelDuzeyi, engelPayi, kategori, tizlik, yakinUzak } from './ses/kural.js';
import { SILAHLAR } from './sim/silah-veri.js';

const VARSAYILAN = { ana: 0.8, efekt: 0.9, ayak: 1, konusma: 0.8, ortam: 0.6, vurus: 0.9, hrtf: true };
const KAT = [[/^adim_|^inis$|^zipla$/, 'ayak'], [/^nova/, 'nova'], [/^kepenk(Bas|Red)$/, 'el'], [/^kepenk/, 'kepenk'], [/^olum/, 'olum'], [/^kovan/, 'ufak'], [/^(savur|bicak|silahDus)/, 'el']]; // adından kategori
const GERI = /^(vur|kalp|kalkanKir|oldur|takimSil|hasar|olum$|tini_)/, ARA = /^(dugme|satin|geriSat|red|menuAc|kalkanTak|telsiz|raunt|evre|mac|sonSn|kureAl|imza_)/;
const VURUS_YOL = 2; // sıkıştırıcının kendi yükseltmesinin karşılığı (ölçüm: IS_OZET vurus-hissi)
const rast = (a) => 1 + (Math.random() * 2 - 1) * a, SAG = [];

export class Ses {
  constructor() { this.ayar = { ...VARSAYILAN }; this.c = null; this.b = new Map(); this.bekler = new Set(); this.havuz = new SesHavuzu(44); this.son = new Map(); this.artci = new Map(); this.sagir = 0; this.olumT = 0; this.cevreT = 0; this.acik = 0.8; }
  get ctx() { return this.c; }
  get calisir() { return !!this.c && (this.c.state === 'running' || this.cevrimdisi); }

  // c: ölçüm için OfflineAudioContext verilebilir
  basla(c) {
    if (this.c) { if (!this.cevrimdisi) this.c.resume(); return; } const C = globalThis.AudioContext; if (!c && !C) return; this.cevrimdisi = !!c; c = this.c = c || new C({ latencyHint: 'interactive', sampleRate: 44100 });
    const g = (v = 1) => { const q = c.createGain(); q.gain.value = v; return q; }, y = this.yol = { ana: g(), dunya: c.createBiquadFilter(), kisma: g(), yankiG: g(), yAcik: g(0.8), yKapali: g(0.2) };
    y.dunya.type = 'lowpass'; y.dunya.frequency.value = 20000; y.dunya.Q.value = 0.5; y.dunya.connect(y.kisma).connect(y.ana);
    for (const k of ['silah', 'efekt', 'ayak', 'yetenek', 'ortam']) (y[k] = g()).connect(y.dunya); for (const k of ['arayuz', 'konusma']) (y[k] = g()).connect(y.ana);
    const sk = c.createDynamicsCompressor(); sk.threshold.value = -15; sk.knee.value = 12; sk.ratio.value = 5; sk.attack.value = 0.005; sk.release.value = 0.13;
    const on = g(0.5), tavan = c.createWaveShaper(), e = new Float32Array(2049); for (let i = 0; i < e.length; i++) { const v = (i / 1024 - 1) * 2, a = Math.abs(v); e[i] = Math.sign(v) * (a < 0.65 ? a : 0.65 + 0.31 * Math.tanh((a - 0.65) / 0.31)); } tavan.curve = e; // çıkış hiçbir zaman 0,96'yı aşmaz
    y.ana.connect(sk).connect(on).connect(tavan).connect(c.destination); y.vurus = g(); y.vAna = g(); y.vurus.connect(y.vAna).connect(on); // vuruş onayı sıkıştırıcıya girmez: kendi silahının gümbürtüsü onu aşağı çekemez
    for (const [tur, h] of [['acik', y.yAcik], ['kapali', y.yKapali]]) { const v = c.createConvolver(), [a, b] = durtu(tur), t = c.createBuffer(2, a.length, 44100); t.getChannelData(0).set(a); t.getChannelData(1).set(b); v.normalize = false; v.buffer = t; y.yankiG.connect(v).connect(h).connect(y.dunya); }
    this.ayarla({}); if (!this.cevrimdisi) { this.isciKur(); this.ortam(); document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else c.resume(); }); } // arka plandaki sekme ses çıkarmaz
  }
  ayarla(a) { for (const k in a) if (a[k] !== undefined) this.ayar[k] = a[k]; if (!this.c) return; const y = this.yol, q = this.ayar, k = (p, v) => { p.gain.value = v; }; k(y.ana, q.ana); k(y.vAna, q.ana * VURUS_YOL); k(y.silah, q.efekt * 1.7); k(y.efekt, q.efekt); k(y.yetenek, q.efekt); k(y.arayuz, q.efekt); k(y.ayak, q.ayak); k(y.ortam, q.ortam); k(y.konusma, q.konusma); k(y.vurus, q.vurus); }
  baglanti() { return this.c && { x: this.c, cikis: this.yol.yetenek, yanki: this.yol.yankiG }; } // yetenek sesleri aynı yoldan geçer (yefekt/ses.js)

  // --- üretim ve önbellek
  isciKur() {
    const l = [...['vurGovde', 'vurBacak', 'vurKafa', 'vurKalkan', 'oldur1', 'oldur2', 'oldurKafa', 'hasar', 'hasarKafa', 'hasarKalkan', 'adim_tas', 'adim_karo', 'inis', 'zipla'], ...Object.keys(KITAP)].map((ad) => ({ tur: 'ses', ad })); l.splice(14, 0, ...['tabanca', 'tufek'].flatMap((a) => this.isler(a)));
    for (const a of Object.keys(RECETE)) l.push({ tur: 'silah', ad: a }); for (const a of [...Object.keys(RECETE), 'bicak']) l.push(...this.isler(a)); const s = l.filter((q) => { const k = this.anahtar(q); if (this.bekler.has(k)) return false; this.bekler.add(k); return true; });
    try { this.isci = new Worker(new URL('./ses/isci.js', import.meta.url), { type: 'module' }); this.isci.onmessage = (e) => { const q = e.data; if (q.v) this.koy(this.anahtar(q), q.v); }; this.isci.onerror = () => { this.isci = null; this.yavasUret(s); }; this.isci.postMessage({ l: s }); } catch { this.isci = null; this.yavasUret(s); }
  }
  yavasUret(l) { const adim = () => { const q = l.shift(); if (!q) return; this.al(this.anahtar(q)); setTimeout(adim, 60); }; setTimeout(adim, 60); } // işçi yoksa: arada bir, teker teker
  isler(a) { return [...(RECETE[a] ? [{ tur: 'silah', ad: a }] : []), ...EL_ADIMLARI.map((adim) => ({ tur: 'el', ad: a, adim })), ...(SILAHLAR[a]?.surguSure ? [{ tur: 'el', ad: a, adim: 'surgu', sure: SILAHLAR[a].surguSure }] : [])]; }
  anahtar(q) { return q.tur === 'silah' ? 'silah:' + q.ad : q.tur === 'el' ? 'el:' + q.ad + ':' + q.adim : q.ad; }
  tampon(k) { const t = this.c.createBuffer(k.length, k[0].length, 44100); k.forEach((x, i) => t.getChannelData(i).set(x)); return t; }
  koy(ad, v) { if (this.b.has(ad)) return; this.b.set(ad, ad.startsWith('silah:') ? { ...v, kuru: v.kuru.map((x) => this.tampon([x])), mekanik: v.mekanik.map((x) => this.tampon([x])), kuyruk: this.tampon(v.kuyruk), uzak: this.tampon([v.uzak]) } : v.map((k) => this.tampon(k))); }
  al(ad) { // önbellekten; yoksa hemen üretir
    let v = this.b.get(ad); if (v) return v; const [t, a, adim] = ad.split(':'), h = t === 'silah' ? silahUret(a) : t === 'el' ? [0, 1].map((n) => [elUret(a, adim, n, SILAHLAR[a]?.surguSure)]) : sesUret(ad); if (!h) return null; this.koy(ad, h); return this.b.get(ad);
  }
  hazirla(silah) { if (!this.c || this.b.has('silah:' + silah)) return; if (this.isci) this.isci.postMessage({ once: true, l: this.isler(silah) }); }
  cesit(ad, l) { if (l.length < 2) return l[0]; const s = this.son.get(ad); let i = (Math.random() * (l.length - (s === undefined ? 0 : 1))) | 0; if (s !== undefined && i >= s) i++; this.son.set(ad, i); return l[i]; } // art arda aynı çeşit gelmez

  // --- çalma. Dönen: {dur(sn)} ya da SAG (çalınmadı)
  // {tampon, guc, perde, lp, yer: [x,y,z], pan, kanal, yanki, onc, gecikme}
  oynat({ tampon, guc, perde = 1, lp = 20000, yer, pan = 0, kanal, yanki = 0, onc = 5, gecikme = 0, atla = 0 }) {
    const c = this.c, t = c.currentTime, son = t + gecikme + tampon.duration / perde; if (guc < 0.004) return null; const kayit = { onc, guc, son }, h = this.havuz.iste(kayit, t); if (!h.olur) return null; h.at?.dur?.(0.02);
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = tampon; s.playbackRate.value = perde; g.gain.value = guc; let u = s; if (lp < 18000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.6; u.connect(f); u = f; } u.connect(g); u = g; const bag = [s, g];
    if (yer) { const p = c.createPanner(); p.panningModel = this.ayar.hrtf && this.havuz.l.length < 26 ? 'HRTF' : 'equalpower'; p.distanceModel = 'linear'; p.rolloffFactor = 0; if (p.positionX) { p.positionX.value = yer[0]; p.positionY.value = yer[1]; p.positionZ.value = yer[2]; } else p.setPosition(...yer); g.connect(p); u = p; bag.push(p); }
    else if (pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan)); g.connect(p); u = p; bag.push(p); }
    u.connect(kanal); if (yanki > 0) { const w = c.createGain(); w.gain.value = yanki; g.connect(w).connect(this.yol.yankiG); bag.push(w); } s.start(t + gecikme, atla); s.onended = () => { for (const q of bag) q.disconnect(); kayit.son = 0; };
    kayit.dur = (sn = 0.04) => { const z = c.currentTime; g.gain.setTargetAtTime(0, z, sn / 3); try { s.stop(z + sn + 0.02); } catch { /* bitmiş */ } }; return kayit;
  }
  kanali(ad, o = {}) { return this.yol[o.kanal || (GERI.test(ad) ? 'vurus' : ARA.test(ad) ? 'arayuz' : KAT[0][0].test(ad) ? 'ayak' : 'efekt')]; }
  // Konumsuz ses. {guc, perde, oyna, uzak, pan, gecikme, kanal, yanki}
  cal(ad, { guc = 1, perde = 1, oyna = 0.04, uzak = 0, pan = 0, gecikme = 0, kanal, yanki = 0 } = {}) {
    if (!this.calisir) return SAG; const l = this.al(ad); if (!l) return SAG; const kat = o_kat(ad), d = uzak > 0 ? duzey(kat, uzak) : 1;
    return this.oynat({ tampon: this.cesit(ad, l), guc: guc * d, perde: perde * rast(oyna), lp: uzak > 6 ? tizlik(kat, uzak) : 20000, pan, kanal: this.kanali(ad, { kanal }), yanki, onc: GERI.test(ad) || ARA.test(ad) ? 9 : 6, gecikme }) || SAG;
  }
  liste(l, o = {}) { for (const [ad, guc, gecikme] of l) this.cal(ad, { guc, gecikme, oyna: ad.startsWith('oldur') || ad === 'takimSil' ? 0 : 0.025, ...o }); }
  // Dünya noktasında. din: {x, y, z}; dunya.goruyor(a, b) varsa duvar arkası hesaplanır
  yerBilgi(p, din, kat, dunya) { const a = [din.x, din.y, din.z], u = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), e = (dunya = dunya && (this.duvarlar?.() || dunya)) && u < kategori(kat).menzil ? engelPayi(a, p, (x, y) => dunya.goruyor(x, y)) : 0; return { u, e, d: duzey(kat, u) * engelDuzeyi(kat, e), lp: tizlik(kat, u, e), yer: u > 0.7 ? p : null }; }
  yerde(ad, p, din, { guc = 1, perde = 1, oyna = 0.04, kat, gecikme = 0, kanal, atla = 0 } = {}, dunya) {
    if (!this.calisir) return SAG; kat ||= o_kat(ad); const q = this.yerBilgi(p, din, kat, dunya), k = kategori(kat); if (guc * q.d < 0.004) return SAG; const l = this.al(ad); if (!l) return SAG;
    return this.oynat({ tampon: this.cesit(ad, l), guc: guc * q.d, perde: perde * rast(oyna), lp: q.lp, yer: q.yer, kanal: this.kanali(ad, { kanal: kanal || (kat === 'ayak' ? 'ayak' : 'efekt') }), yanki: k.yanki * (1 + q.e * 0.6), onc: k.onc, gecikme, atla }) || SAG;
  }

  // --- silahlar
  artciKes(kim) { const e = this.artci.get(kim); if (e) e.dur(0.09); } // seri atışta önceki kuyruk yerini yenisine bırakır: uğultu birikmez
  atis(silah, sk = {}, an = 0) { /* an: aynı karede işlenen atışlar arasındaki gerçek süre (sn) */ // kendi silahın: ortada, geniş kuyruklu
    if (!this.calisir) return; const s = this.al('silah:' + silah); if (!s) return; const p = (sk.perde || 1) * rast(0.022), g = rast(0.07), kanal = this.yol.silah, yan = s.sus ? 0.1 : 0.28;
    this.oynat({ tampon: this.cesit('k' + silah, s.kuru), guc: 0.9 * g, perde: p, kanal, yanki: yan, onc: 9, gecikme: an }); if (s.mekanik.length) this.oynat({ tampon: this.cesit('m' + silah, s.mekanik), guc: 0.9 * s.mekGuc * rast(0.15), perde: rast(0.04), kanal, onc: 6, gecikme: an + s.mekAn * rast(0.12), pan: 0.12 });
    this.artciKes('ben'); this.artci.set('ben', this.oynat({ tampon: s.kuyruk, guc: 0.9 * g, perde: p, kanal, onc: 7, gecikme: an })); if (sk.tini) this.cal('tini_' + sk.tini, { guc: 0.5, oyna: 0.05, kanal: 'silah' }); this.kis(this.yol.ortam, this.ayar.ortam * 0.5, this.ayar.ortam, 0.25);
  }
  atisYerde(silah, p, din, dunya, guc = 1) { // başkasının silahı: yakın sürüm uzaklaştıkça uzak sürüme döner, gümbürtü sesin yolu kadar gecikir
    if (!this.calisir) return; const s = this.al('silah:' + silah); if (!s) return; const kat = s.sus ? 'sessizSilah' : 'silah', q = this.yerBilgi(p, din, kat, dunya), m = yakinUzak(q.u), k = kategori(kat), or = { yer: q.yer, kanal: this.yol.silah, onc: k.onc }, z = 0.85 * guc * q.d * rast(0.08), per = rast(0.03);
    if (m.yakin > 0.02) this.oynat({ ...or, tampon: this.cesit('k' + silah, s.kuru), guc: z * m.yakin, perde: per, lp: q.lp, yanki: k.yanki }); if (m.uzak > 0.02 || q.e > 0.5) this.oynat({ ...or, tampon: s.uzak, guc: z * Math.max(m.uzak, q.e * 0.25), perde: per, lp: Math.max(500, q.lp), yanki: k.yanki, gecikme: m.gecikme }); if (s.mekanik.length && q.u < 12 && !q.e) this.oynat({ ...or, onc: 2, tampon: this.cesit('m' + silah, s.mekanik), guc: z * s.mekGuc, gecikme: s.mekAn, lp: q.lp });
  }
  // Elle kullanım adımı: cikar, tak, kurma, kir, kapan, makara, fisek, pompa, surgu, cek, bos, durbun
  el(silah, adim, { guc = 0.5, perde = 1, gecikme = 0, yer, din, dunya } = {}) {
    if (!this.calisir) return SAG; const ad = 'el:' + silah + ':' + adim, l = this.al(ad); if (!l) return SAG; const o = { tampon: this.cesit(ad, l), perde: perde * rast(0.03), gecikme, onc: 5, kanal: this.yol.silah }; if (!yer) return this.oynat({ ...o, guc, pan: 0.08 }) || SAG;
    const q = this.yerBilgi(yer, din, 'el', dunya); return this.oynat({ ...o, guc: guc * q.d, lp: q.lp, yer: q.yer, yanki: 0.1 }) || SAG;
  }

  // --- durumlar
  kis(dugum, v, taban, sn) { const t = this.c.currentTime, p = dugum.gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.012); p.setTargetAtTime(taban, t + sn, 0.12); }
  onemli(sn = 0.16, v = 0.62) { if (this.calisir) this.kis(this.yol.kisma, v, 1, sn); } // kafa vuruşu, öldürme, spiker: dünya kısa süre geri çekilir
  sars(v) { this.darbe = Math.max(this.darbe || 0, v); } // ağır darbe: dünya bir an boğulur
  oldum() { this.cal('olum', { guc: 0.95, oyna: 0 }); this.olumT = 2.6; } // dünya boğulur, sonra izleme için yeniden açılır
  canlan() { this.olumT = 0; this.sagir = 0; }
  dinleyici(kam) { if (!this.c) return; const l = this.c.listener, e = kam.matrixWorld.elements, p = kam.position; if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = -e[8]; l.forwardY.value = -e[9]; l.forwardZ.value = -e[10]; l.upX.value = e[4]; l.upY.value = e[5]; l.upZ.value = e[6]; } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); } }
  // Her karede: ölüm / sağırlık süzgeci, çevrenin yankısı. dunya.isin(x,y,z,dx,dy,dz,azami) -> {t} | null
  kare(dt, kam, dunya, sagir = 0) {
    if (!this.calisir) return; this.darbe = Math.max(0, (this.darbe || 0) - dt / 0.6); sagir = Math.max(sagir, this.darbe); const y = this.yol, t = this.c.currentTime; this.olumT = Math.max(0, this.olumT - dt); const o = Math.min(1, this.olumT / 1), f = Math.exp(Math.log(20000) * (1 - o) + Math.log(320) * o), hz = sagir > 0.02 ? Math.min(f, 500 + 15000 * (1 - Math.min(1, sagir)) ** 2) : f; if (Math.abs(hz - (this.hz ?? 0)) > 1) { this.hz = hz; y.dunya.frequency.setTargetAtTime(hz, t, 0.05); }
    if (!dunya || !kam || (this.cevreT -= dt) > 0) return; this.cevreT = 0.35; const p = kam.position, l = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, q = dunya.isin(p.x, p.y, p.z, Math.cos(a), 0, Math.sin(a), 25); l.push(q ? q.t : 25); } const ust = dunya.isin(p.x, p.y, p.z, 0.02, 1, 0.02, 14); this.acik = aciklik(l, ust ? ust.t : Infinity); y.yAcik.gain.setTargetAtTime(0.95 * this.acik, t, 0.25); y.yKapali.gain.setTargetAtTime(1.15 * (1 - this.acik), t, 0.25);
  }

  // --- ortam: uğuldayan rüzgâr + ince yağmur hışırtısı
  ortam() {
    const c = this.c, dongu = (sn, k, tip, hz, q, guc, dal, dalHz, cikis = this.yol.ortam) => {
      const n = 44100 * sn, b = c.createBuffer(1, n, 44100), d = b.getChannelData(0), K = 6000; let v = 0; for (let i = 0; i < n; i++) d[i] = v += (Math.random() * 2 - 1 - v) * k; for (let i = 0; i < K; i++) d[i] = d[i] * (i / K) + d[n - K + i] * (1 - i / K);
      const s = c.createBufferSource(), w = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), lf = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = sn - K / 44100; w.type = tip; w.frequency.value = hz; w.Q.value = q; g.gain.value = guc; l.frequency.value = dalHz; lg.gain.value = guc * dal; lf.gain.value = hz * 0.35 * dal; l.connect(lg).connect(g.gain); l.connect(lf).connect(w.frequency); s.connect(w).connect(g).connect(cikis); s.start(); l.start();
    };
    dongu(7, 0.06, 'bandpass', 330, 1.4, 1, 0.6, 0.07); dongu(5, 0.02, 'lowpass', 160, 0.5, 1.1, 0.5, 0.043); this.ortY = c.createGain(); this.ortY.connect(this.yol.ortam); dongu(4, 1, 'highpass', 4200, 0.4, 0.02, 0.25, 0.05, this.ortY);
    // Kırıkay: yağmur yerine kristallerin ince uğultusu (birbirine çok yakın, ağır dalgalanan sinüsler)
    this.ortB = c.createGain(); this.ortB.connect(this.yol.ortam); for (const [hz, guc, dalHz] of [[73.4, 0.05, 0.031], [110.2, 0.035, 0.047], [220.7, 0.012, 0.071], [330.4, 0.008, 0.053], [661.5, 0.0035, 0.09]]) for (const k of [1, 1.0035]) { const s = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.frequency.value = hz * k; g.gain.value = guc; l.frequency.value = dalHz * k; lg.gain.value = guc * 0.7; l.connect(lg).connect(g.gain); s.connect(g).connect(this.ortB); s.start(); l.start(); }
    this.ortamSec(this.ortamTur || 'yagmur');
  }
  ortamSec(tur) { this.ortamTur = tur; if (this.ortY) { this.ortY.gain.value = tur === 'yagmur' ? 1 : 0; this.ortB.gain.value = tur === 'bosluk' ? 1 : 0; } } // haritanın ortam sesi: 'yagmur' | 'bosluk'
  gurle() { this.cal('gurle', { guc: 0.8, perde: 0.8 + Math.random() * 0.35, oyna: 0, pan: Math.random() * 1.4 - 0.7, kanal: 'ortam' }); } // uzak gök gürültüsü
}
SAG.dur = () => {};
function o_kat(ad) { for (const [r, k] of KAT) if (r.test(ad)) return k; return 'isabet'; }
export const ses = new Ses();
