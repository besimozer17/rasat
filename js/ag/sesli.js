// SESLİ SOHBET (her oyuncuda çalışır): takım arkadaşlarıyla doğrudan WebRTC ses bağları (örgü). Kiminle bağ kurulacağını host söyler (js/ag/sohbet.js).
// NEDEN PeerJS call DEĞİL: call karşının PeerJS kimliğini ister (bu oyunda kimlikler bilerek gizli) ve arayanı host denetleyemez. Var olan veri bağına ses izi
//   eklemek de olmaz: o bağlar yalnız hosta gider, iki misafirin sesi hosttan geçerdi (çift gecikme, hostun yükü) ve PeerJS yeniden anlaşmayı desteklemez.
//   Burada her çiftin kendi RTCPeerConnection'ı var; tanışma iletileri oyunun hazır host bağından geçer, host yalnız izinli çiftinkini taşır.
// Küçük numaralı üye teklif eder (çakışma olmaz). İki yön baştan açılır, mikrofon sonradan replaceTrack ile takılır: dinlemek için izin gerekmez, yeniden anlaşma olmaz.
// Yol: mikrofon -> düzey -> iz -> karşı taraf · gelen -> kişi düzeyi -> gelen düzeyi -> sınırlayıcı -> çıkış. Kendi AudioContext'i vardır; oyun seslerinin (js/ses.js) ayarından etkilenmez.
export const MIK_HATA = {
  guvensiz: 'Mikrofon yalnız güvenli (https) adreste ya da kendi bilgisayarında açılır.', desteksiz: 'Bu tarayıcı mikrofonu desteklemiyor.', ret: 'Mikrofon izni verilmedi. Adres çubuğundaki site ayarından mikrofona izin ver, sonra yeniden dene.',
  yok: 'Mikrofon bulunamadı. Takılı olduğunu denetleyip yeniden dene.', mesgul: 'Mikrofon açılamadı: başka bir uygulama kullanıyor olabilir.', koptu: 'Mikrofonun bağlantısı kesildi. Yeniden aç.', hata: 'Mikrofon açılamadı. Yeniden dene.',
};
const HATA_ADI = { NotAllowedError: 'ret', SecurityError: 'ret', NotFoundError: 'yok', DevicesNotFoundError: 'yok', NotReadableError: 'mesgul', AbortError: 'mesgul' };
const TIK_MS = 100, YOLLA_MS = 60, ADAY_MS = 120, BAG_MS = 15000, KOPUK_MS = 4000, KUYRUK_MS = 180, ESIK = 0.012, TUT_MS = 350; // KUYRUK_MS: tuş bırakılınca son hece kesilmesin
const sessiz = (f) => { try { return f(); } catch { return undefined; } }, sinir = (v, a, b, y) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : y);

export class SesliSohbet {
  // yolla(kime, veri): tanışma iletisi · durum({acik, mik}): hosta bildirim · degisti(): görünüm yenilensin
  constructor({ yolla, durum, degisti = () => {}, ice = [], RTC = globalThis.RTCPeerConnection, medya = () => globalThis.navigator?.mediaDevices, baglamKur = () => (globalThis.AudioContext ? new AudioContext({ latencyHint: 'interactive' }) : null), guvenli = () => globalThis.isSecureContext !== false, simdi = () => performance.now() }) {
    Object.assign(this, { yollaHam: yolla, durum, degisti, ice, RTC, medya, baglamKur, guvenli, simdi, ayar: { acik: false, kip: 'bas', gelen: 1, mik: 1, cihaz: '' }, ben: null, kanal: null, esler: new Map(), kisiler: new Map(), cikan: [], mik: null, mikHal: 'kapali', mikHata: '', mikNo: 0, basili: false, sessizde: false, birakT: 0, konusan: new Set(), jSayac: Math.floor(Math.random() * 1e9), kapandi: false, saatT: 0, saatY: 0 });
  }
  get var() { return typeof this.RTC === 'function'; }

  // --- ayar: {acik, kip: 'bas'|'surekli', gelen, mik, cihaz}
  ayarla(a) {
    if (this.kapandi) return; const e = this.ayar, y = { acik: a.acik === undefined ? e.acik : !!a.acik && this.var, kip: (a.kip ?? e.kip) === 'surekli' ? 'surekli' : 'bas', gelen: sinir(a.gelen, 0, 1.5, e.gelen), mik: sinir(a.mik, 0, 2, e.mik), cihaz: typeof a.cihaz === 'string' ? a.cihaz : e.cihaz };
    if (Object.keys(y).every((k) => y[k] === e[k])) return; this.ayar = y; if (e.kip !== y.kip) this.sessizde = false;
    if (e.acik !== y.acik) { if (!y.acik) { this.eslerKapat(); this.mikKapat(); } this.bildir(); } else if (e.cihaz !== y.cihaz && this.mik) { this.mikKapat(); this.mikAc(); }
    if (this.ana) this.ana.gain.value = y.gelen; if (this.mik) this.mik.kazanc.gain.value = y.mik; this.kapiYaz(); this.degisti();
  }
  bildir() { this.durum({ acik: this.ayar.acik, mik: !!this.mik }); }
  kisi(id) { let k = this.kisiler.get(id); if (!k) this.kisiler.set(id, k = { sustur: false, duzey: 1 }); return k; }
  kisiAyar(id, a) { const k = this.kisi(id); if (typeof a.sustur === 'boolean') k.sustur = a.sustur; k.duzey = sinir(a.duzey, 0, 2, k.duzey); const e = this.esler.get(id); if (e?.kazanc) e.kazanc.gain.value = k.sustur ? 0 : k.duzey; this.degisti(); }

  // --- hosttan gelen liste: {k, l: [{id, no, mik}]}. Listede olmayanla bağ HEMEN kapanır
  liste(ben, { k, l }) {
    if (this.kapandi) return; this.ben = ben; this.kanal = k; if (!this.ayar.acik || !Array.isArray(l)) l = [];
    for (const e of [...this.esler.values()]) if (!l.some((q) => q.id === e.id && q.no === e.no)) this.esSil(e);
    for (const q of l) { let e = this.esler.get(q.id); if (e) { e.mik = !!q.mik; continue; } e = { id: q.id, no: q.no, mik: !!q.mik, j: 0, pc: null, deneme: 0, t: this.simdi(), saat: 0, adayT: 0, aday: [], bekle: [], konusT: -1e9 }; this.esler.set(q.id, e); if (ben < q.id) this.teklifEt(e); }
    this.saatKur(); this.degisti();
  }
  hal(id) { const e = this.esler.get(id); return !e ? 'yok' : e.pc?.connectionState === 'connected' ? 'bagli' : e.deneme > 2 ? 'kurulamadi' : 'baglaniyor'; }
  yolla(kime, v) { this.cikan.push([kime, v]); if (!this.saatY) this.yollaSiradaki(); } // host saniyede 40 iletiden fazlasını atar: tanışmalar aralıklı gider
  yollaSiradaki() { const q = this.cikan.shift(); if (!q) { this.saatY = 0; return; } this.saatY = setTimeout(() => this.yollaSiradaki(), YOLLA_MS); if (this.esler.has(q[0])) this.yollaHam(...q); }

  // --- eş bağı
  pcKur(e, j) {
    this.pcKapat(e); const pc = new this.RTC({ iceServers: this.ice }); Object.assign(e, { pc, j, t: this.simdi(), aday: [], bekle: [] }); const bu = () => e.pc === pc;
    pc.onicecandidate = ({ candidate: c }) => { if (!bu() || !c?.candidate) return; e.aday.push({ candidate: c.candidate, sdpMid: c.sdpMid, sdpMLineIndex: c.sdpMLineIndex }); e.adayT ||= setTimeout(() => { e.adayT = 0; if (bu()) for (let i = 0; i < e.aday.length; i += 12) this.yolla(e.id, { tur: 'aday', j, l: e.aday.slice(i, i + 12) }); e.aday = []; }, ADAY_MS); };
    pc.ontrack = ({ track }) => { if (bu()) this.dinle(e, track); };
    pc.onconnectionstatechange = () => { if (!bu()) return; const s = pc.connectionState; if (s === 'connected') { e.deneme = 0; clearTimeout(e.saat); e.saat = 0; } else if (s === 'failed') this.yenile(e); else if (s === 'disconnected') setTimeout(() => { if (bu() && pc.connectionState === 'disconnected') this.yenile(e); }, KOPUK_MS); this.degisti(); };
    return pc;
  }
  async teklifEt(e) {
    try {
      const j = ++this.jSayac, pc = this.pcKur(e, j); e.verici = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; await e.verici.replaceTrack(this.mik?.iz || null); if (e.pc !== pc) return;
      const o = await pc.createOffer(); if (e.pc !== pc) return; await pc.setLocalDescription(o); if (e.pc === pc) this.yolla(e.id, { tur: 'teklif', j, sdp: pc.localDescription.sdp });
    } catch { this.yenile(e); }
  }
  async sinyal(kimden, v) {
    const e = this.esler.get(kimden); if (!e || !v || this.kapandi) return; const eden = this.ben < kimden; // listede olmayandan gelen yok sayılır
    try {
      if (v.tur === 'yeniden') { if (eden && this.simdi() - e.t > 3000) { clearTimeout(e.saat); e.saat = 0; await this.teklifEt(e); } }
      else if (v.tur === 'teklif' && !eden) {
        clearTimeout(e.saat); e.saat = 0; const pc = this.pcKur(e, v.j); await pc.setRemoteDescription({ type: 'offer', sdp: v.sdp }); if (e.pc !== pc) return; const a = pc.getTransceivers()[0]; a.direction = 'sendrecv'; e.verici = a.sender; await e.verici.replaceTrack(this.mik?.iz || null);
        const y = await pc.createAnswer(); if (e.pc !== pc) return; await pc.setLocalDescription(y); if (e.pc !== pc) return; this.yolla(e.id, { tur: 'yanit', j: v.j, sdp: pc.localDescription.sdp }); await this.adaylar(e, pc);
      } else if (v.tur === 'yanit' && eden && v.j === e.j && e.pc?.signalingState === 'have-local-offer') { const pc = e.pc; await pc.setRemoteDescription({ type: 'answer', sdp: v.sdp }); await this.adaylar(e, pc); }
      else if (v.tur === 'aday' && v.j === e.j && e.pc) { e.bekle.push(...v.l); if (e.pc.remoteDescription) await this.adaylar(e, e.pc); }
    } catch { if (this.esler.get(kimden) === e) this.yenile(e); }
  }
  async adaylar(e, pc) { for (const a of e.bekle.splice(0)) { if (e.pc !== pc) return; try { await pc.addIceCandidate(a); } catch { /* karşının bir yolu burada geçersiz; ötekiler yeter */ } } }
  yenile(e) { // artan aralıkla yeniden dener; teklif eden yeniden teklif eder, öbürü ister
    if (this.kapandi || e.saat || this.esler.get(e.id) !== e) return; e.saat = setTimeout(() => { e.saat = 0; if (this.esler.get(e.id) !== e || e.pc?.connectionState === 'connected') return; e.t = this.simdi(); if (this.ben < e.id) this.teklifEt(e); else this.yolla(e.id, { tur: 'yeniden' }); }, Math.min(30000, 1500 * 2 ** Math.min(e.deneme++, 5))); this.degisti();
  }
  pcKapat(e) { clearTimeout(e.adayT); e.adayT = 0; this.dinleBirak(e); const pc = e.pc; e.pc = null; e.verici = null; if (pc) { pc.onicecandidate = pc.ontrack = pc.onconnectionstatechange = null; sessiz(() => pc.close()); } }
  esSil(e) { clearTimeout(e.saat); this.esler.delete(e.id); this.pcKapat(e); this.konusan.delete(e.id); }
  eslerKapat() { for (const e of [...this.esler.values()]) this.esSil(e); this.cikan = []; this.degisti(); }

  // --- gelen ses
  baglam() {
    if (this.ctx || this.kapandi) return this.ctx; const c = this.ctx = sessiz(() => this.baglamKur()) || null; if (!c) return null; this.ana = c.createGain(); this.ana.gain.value = this.ayar.gelen;
    const s = c.createDynamicsCompressor(); s.threshold.value = -10; s.ratio.value = 8; s.attack.value = 0.004; s.release.value = 0.2; this.ana.connect(s).connect(c.destination); return c;
  }
  olcerKur(c) { const a = c.createAnalyser(); a.fftSize = 1024; a.tampon = new Float32Array(a.fftSize); return a; }
  duzey(a) { a.getFloatTimeDomainData(a.tampon); let t = 0; for (const v of a.tampon) t += v * v; return Math.sqrt(t / a.tampon.length); }
  dinle(e, iz) {
    this.dinleBirak(e); const c = this.baglam(); if (!c) return; const akis = new MediaStream([iz]), k = this.kisi(e.id);
    e.sesli = new Audio(); e.sesli.muted = true; e.sesli.srcObject = akis; e.sesli.play().catch(() => {}); // Chromium, uzak sesi bir ses öğesine bağlanmadan Web Audio'ya vermez; öğe sessizdir, ses kazanç düğümünden çıkar
    e.kaynak = c.createMediaStreamSource(akis); e.olcer = this.olcerKur(c); e.kazanc = c.createGain(); e.kazanc.gain.value = k.sustur ? 0 : k.duzey; e.kaynak.connect(e.olcer); e.kaynak.connect(e.kazanc).connect(this.ana);
  }
  dinleBirak(e) { for (const a of ['kaynak', 'olcer', 'kazanc']) { if (e[a]) sessiz(() => e[a].disconnect()); e[a] = null; } if (e.sesli) { sessiz(() => e.sesli.pause()); e.sesli.srcObject = null; e.sesli = null; } }

  // --- mikrofon: izin yalnız burada, kullanıcının isteğiyle istenir
  async mikAc() {
    if (this.mik || this.mikHal === 'isteniyor' || this.kapandi || !this.ayar.acik) return !!this.mik; const no = ++this.mikNo, bitti = (h) => { this.mikHal = h ? 'hata' : 'kapali'; this.mikHata = h ? MIK_HATA[h] : ''; this.degisti(); return false; };
    if (!this.guvenli()) return bitti('guvensiz'); const m = this.medya(); if (!m?.getUserMedia) return bitti('desteksiz'); this.mikHal = 'isteniyor'; this.mikHata = ''; this.degisti();
    const iste = (cihaz) => m.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(cihaz ? { deviceId: { exact: cihaz } } : {}) }, video: false }); let ham;
    try { try { ham = await iste(this.ayar.cihaz); } catch (h) { if (!this.ayar.cihaz || h?.name !== 'OverconstrainedError') throw h; ham = await iste(''); } } catch (h) { return no === this.mikNo && !this.kapandi ? bitti(HATA_ADI[h?.name] || 'hata') : false; }
    const birak = () => { for (const t of ham.getTracks()) t.stop(); }; if (no !== this.mikNo || this.kapandi || !this.ayar.acik) { birak(); return false; } // izin penceresi açıkken odadan çıkıldı
    try {
      const c = this.baglam(), kaynak = c.createMediaStreamSource(ham), kazanc = c.createGain(), olcer = this.olcerKur(c), hedef = c.createMediaStreamDestination(); kazanc.gain.value = this.ayar.mik; kaynak.connect(kazanc); kazanc.connect(olcer); kazanc.connect(hedef);
      const hamIz = ham.getAudioTracks()[0], iz = hedef.stream.getAudioTracks()[0]; this.mik = { ham, hamIz, iz, kaynak, kazanc, olcer, konusT: -1e9 }; hamIz.onended = () => { if (this.mik?.hamIz === hamIz) { this.mikKapat(); bitti('koptu'); } };
    } catch { birak(); return bitti('hata'); }
    this.mikHal = 'acik'; this.kapiYaz(); for (const e of this.esler.values()) e.verici?.replaceTrack(this.mik.iz).catch(() => {}); this.saatKur(); this.bildir(); this.degisti(); return true;
  }
  mikKapat() { // cihazı gerçekten bırakır (tarayıcının kayıt göstergesi söner)
    this.mikNo++; const m = this.mik; this.mik = null; this.mikHal = 'kapali'; this.mikHata = ''; if (this.ben !== null) this.konusan.delete(this.ben); if (!m) { this.degisti(); return; }
    m.hamIz.onended = null; for (const t of m.ham.getTracks()) t.stop(); m.iz.stop(); for (const a of [m.kaynak, m.kazanc, m.olcer]) sessiz(() => a.disconnect()); for (const e of this.esler.values()) e.verici?.replaceTrack(null).catch(() => {}); if (!this.kapandi && this.ayar.acik) this.bildir(); this.degisti();
  }
  // Bas-konuş tuşu. Sürekli açık kipte aynı tuş mikrofonu susturur / açar. İlk basışta mikrofon istenir.
  konus(b) {
    b = !!b; if (this.kapandi || b === this.basili || (b && !this.ayar.acik)) return; this.basili = b; clearTimeout(this.birakT); this.birakT = 0;
    if (b && !this.mik) this.mikAc(); else if (b && this.ayar.kip === 'surekli') this.sessizde = !this.sessizde; if (!b) this.birakT = setTimeout(() => { this.birakT = 0; this.kapiYaz(); this.degisti(); }, KUYRUK_MS); if (b && this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {}); this.kapiYaz(); this.degisti();
  }
  get kapi() { return !!this.mik && (this.ayar.kip === 'surekli' ? !this.sessizde : this.basili || !!this.birakT); } // ses gidiyor mu
  kapiYaz() { if (this.mik) this.mik.hamIz.enabled = this.mik.iz.enabled = this.kapi; }
  get mikDuzeyi() { return this.kapi ? this.duzey(this.mik.olcer) : 0; }
  async cihazlar() { const l = await this.medya()?.enumerateDevices?.().catch(() => []) || []; return l.filter((d) => d.kind === 'audioinput' && d.deviceId && d.label).map((d) => ({ id: d.deviceId, ad: d.label })); }

  saatKur() { if (!this.saatT && (this.esler.size || this.mik)) this.saatT = setInterval(() => this.tik(), TIK_MS); }
  tik() {
    const t = this.simdi(), k = new Set(); if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    for (const e of this.esler.values()) { if (e.olcer && this.duzey(e.olcer) > ESIK) e.konusT = t; if (t - e.konusT < TUT_MS) k.add(e.id); if (e.pc?.connectionState !== 'connected' && !e.saat && t - e.t > BAG_MS) this.yenile(e); }
    if (this.mik) { if (this.mikDuzeyi > ESIK) this.mik.konusT = t; if (this.kapi && t - this.mik.konusT < TUT_MS && this.ben !== null) k.add(this.ben); }
    if (k.size !== this.konusan.size || [...k].some((id) => !this.konusan.has(id))) { this.konusan = k; this.degisti(); } if (!this.esler.size && !this.mik) { clearInterval(this.saatT); this.saatT = 0; }
  }
  // Oturum bağı koptu: sesler kapanır, mikrofon açık kalır; dönünce host yeni liste yollar
  kopuk() { this.eslerKapat(); }
  kapat() { if (this.kapandi) return; this.eslerKapat(); this.mikKapat(); this.kapandi = true; clearTimeout(this.saatY); clearTimeout(this.birakT); clearInterval(this.saatT); this.saatT = this.saatY = this.birakT = 0; if (this.ctx) sessiz(() => this.ctx.close()?.catch?.(() => {})); this.ctx = null; }
}
