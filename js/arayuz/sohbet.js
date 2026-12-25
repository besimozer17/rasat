// SOHBET ARAYÜZÜ: yazışma kutusu, konuşanlar, sesli sohbet denetimleri. Lobide panel, maçta sol altta katman olur (oda evresinden kendisi anlar).
//   const s = sohbetKur({ oturum, lobi, ice })   oturum: HostOturum | IstemciOturum · lobi: lobi ekranının kökü (.lb-soh yeri içinde)
//   s.al(ileti) olay.sohbet'ten gelen · s.oda(ozet, benId) · s.hal(h) · s.kapat()     (lobi.js çağırır; oturum.arayuz = s)
//   Maç (ana.js): s.ac(kanal?) kutuyu açar · s.acik · s.acilinca / s.kapaninca(neden) kancaları · s.kare(kisiler, izdus) baş üstü işaretleri
// Kutu maçta açıkken klavye, fare düğmesi ve tekerlek olaylarını pencerenin yakalama evresinde yutar: oyun bunları hiç görmez.
// Bas-konuş tuşunu da burası dinler (lobide, maçta ve duraklatma ekranında aynı). Bütün oyuncu metni textContent ile yazılır.
import { ayar, kaydet, tusYaz } from './ayarlar.js';
import { SOHBET_BOY, metinTemizle } from '../ag/sohbet.js';
import { SesliSohbet } from '../ag/sesli.js';

const KANAL = { t: 'Takım', h: 'Herkes' }, SAKLA = 100, GORUN_MS = 8000;
const SIS = { katildi: (a) => a + ' odaya katıldı', ayrildi: (a) => a + ' odadan ayrıldı', koptu: (a) => a + ': bağlantı koptu', dondu: (a) => a + ' geri döndü' };
const MIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 0 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-2.6a8 8 0 0 0 7-7.9z"/><path class="cz" d="M3.5 2.1 21.9 20.5l-1.4 1.4L2.1 3.5z"/></svg>';
const el = (etiket, sinif = '', yazi = '') => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi) e.textContent = yazi; return e; };
const yaz = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const yazilir = (h) => !!h?.closest?.('input:not([type=range]):not([type=checkbox]),textarea,select');
let etkin = null; // ayarlar menüsü açık odanın kişilerini buradan gösterir

// Lobi satırındaki ses düğmesi: konuşunca yanar, tıklayınca o kişinin sesini kapatır / açar
export const sesDugmesi = (id) => '<button class="lb-ses" data-ses="' + Number(id) + '" data-k="ses' + Number(id) + '">' + MIK + '</button>';
// Ayarlar > Sesli sohbet sayfasının alt bölümü
export function sesliPanel(kap) { if (etkin) etkin.panelBagla(kap); else kap.append(el('p', 'acik', 'Mikrofon ve kişi ayarları, arkadaşlarınla bir odadayken burada görünür.')); }
export const sohbetKur = (o) => new SohbetArayuz(o);

class SohbetArayuz {
  constructor({ oturum, lobi, ice = [], ses = {} }) {
    Object.assign(this, { o: oturum, lobi, yer: 'lobi', odaZ: null, ben: null, satir: [], acik: false, kanal: 't', shift: false, sustYazi: new Set(), acilinca: null, kapaninca: null, paneller: new Set(), basUstu: new Map(), sonMetin: '', bekler: false, kapandi: false });
    oturum.arayuz = this; etkin = this; this.kutuKur(); this.panelKur();
    this.sesli = new SesliSohbet({ yolla: (kime, v) => oturum.sinyal(kime, v), durum: (v) => oturum.sesDurum(v), degisti: () => this.tazele(), ice, ...ses });
    this.dinle(window, 'keydown', (e) => this.tusBas(e), true); this.dinle(window, 'keyup', (e) => this.tusBirak(e), true); for (const t of ['mousedown', 'mouseup', 'click', 'auxclick', 'wheel']) this.dinle(window, t, (e) => this.fare(e), { capture: true, passive: false });
    this.dinle(window, 'blur', () => this.sesli.konus(false)); this.dinle(document, 'pointerlockchange', () => { if (this.acik && !document.pointerLockElement) this.kapatKutu('kilit'); });
    this.dinle(lobi, 'click', (e) => { const b = e.target.closest('[data-ses]'); if (!b) return; const id = +b.dataset.ses; if (id === this.ben) this.mikDugme(); else this.sesli.kisiAyar(id, { sustur: !this.sesli.kisi(id).sustur }); });
    this.saat = setInterval(() => this.tik(), 200); this.tik(); this.yerlestir();
  }
  dinle(h, ad, f, s) { h.addEventListener(ad, f, s); (this.birak ||= []).push(() => h.removeEventListener(ad, f, s)); }
  get benim() { return this.odaZ?.uyeler.find((u) => u.id === this.ben); }
  uye(id) { return this.odaZ?.uyeler.find((u) => u.id === id); }

  // --- oturumdan gelenler
  al(m) {
    if (this.kapandi) return; if (m.t === 'soh') this.ekle({ id: m.id, ad: String(m.ad), tk: m.tk, k: m.k === 't' ? 't' : 'h', m: String(m.m), olu: !!m.olu }); else if (m.t === 'sis') { if (SIS[m.tur]) this.bilgi(SIS[m.tur](String(m.ad))); }
    else if (m.t === 'sohRet') { this.bilgi(m.neden === 'takimsiz' ? 'Takımın yok: herkese yazmak için Shift+Enter kullan.' : 'Çok hızlı yazıyorsun. ' + (Number(m.sn) || 1) + ' saniye sonra yeniden dene.'); if (!this.g.value && (this.yer === 'lobi' || this.acik)) this.g.value = this.sonMetin; }
    else if (m.t === 'sesL') this.sesli.liste(this.o.benId ?? this.o.ben?.id, m); else if (m.t === 'si') this.sesli.sinyal(m.kimden, m.v);
    this.yalnizUyar(m);
  }
  yalnizUyar(m) { if (m.t === 'soh' && m.id === this.ben && m.k === 't' && this.benim?.takim && !this.odaZ.uyeler.some((u) => u.id !== this.ben && u.bagli && u.takim === this.benim.takim)) this.bilgi('Takımında senden başka oyuncu yok. Herkese yazmak için Shift+Enter kullan.'); }
  oda(z, ben) { this.odaZ = z; this.ben = ben; const y = z.evre === 'macta' ? 'mac' : 'lobi'; if (y !== this.yer) { this.yer = y; this.yerlestir(); } this.tazele(); }
  hal(h) { if (h === 'bagli') this.sesli.bildir(); else if (h === 'koptu') { this.sesli.kopuk(); } }

  // --- yazışma kutusu
  kutuKur() {
    const k = this.k = el('div', 'sk'); this.kon = el('div', 'sk-kon'); this.l = el('ul', 'sk-l'); this.l.setAttribute('role', 'log'); this.l.setAttribute('aria-label', 'Sohbet'); this.l.tabIndex = -1; const y = el('div', 'sk-y'); this.et = el('b', 'sk-et'); this.g = el('input'); this.g.type = 'text';
    Object.assign(this.g, { maxLength: SOHBET_BOY, autocomplete: 'off', spellcheck: false }); this.g.setAttribute('aria-label', 'İleti yaz'); this.dg = ['t', 'h'].map((a) => { const b = el('button', '', a === 't' ? 'Takıma' : 'Herkese'); b.type = 'button'; b.addEventListener('click', () => { this.yolla(a); this.g.focus({ preventScroll: true }); }); return b; });
    y.append(this.et, this.g, ...this.dg); k.append(this.kon, this.l, y);
    this.g.addEventListener('keydown', (e) => { if (this.yer !== 'lobi' || e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { if (!this.g.value.trim()) this.g.blur(); else this.yolla(e.shiftKey ? 'h' : this.asilKanal); } } else if (e.key === 'Escape') this.g.blur(); });
  }
  // Enter'ın kanalı: takımında başka insan yoksa ileti boşa gitmesin, herkese yazılır
  get asilKanal() { const t = this.benim?.takim; return t && this.odaZ.uyeler.some((u) => u.id !== this.ben && u.bagli && u.takim === t) ? 't' : 'h'; }
  ipucu() { const s = this.yer === 'mac' ? '' : this.asilKanal === 't' ? 'Enter: takıma · Shift+Enter: herkese' : 'Enter: herkese'; if (this.g.placeholder !== s) this.g.placeholder = s; }
  yerlestir() {
    if (this.acik) this.kapatKutu('evre'); const mac = this.yer === 'mac', y = mac ? document.querySelector('#hud') || document.body : this.lobi.querySelector('.lb-soh'); this.k.className = 'sk ' + this.yer; this.ipucu(); this.g.value = '';
    if (mac) y.append(this.k); else { y.append(this.k, this.p); this.basUstuTemizle(); } this.l.replaceChildren(...this.satir.map((q) => this.satirCiz(q))); this.alta();
  }
  alta() { this.l.scrollTop = this.l.scrollHeight; }
  renk(q) { return this.yer === 'mac' ? (q.tk && q.tk === this.benim?.takim ? 'biz' : 'on') : q.tk === 'a' ? 'biz' : q.tk === 'b' ? 'on' : ''; } // maçta kendi takımın hep mavi
  satirCiz(q) {
    const e = el('li', q.sis ? 'sis' : ''); if (q.sis) e.textContent = q.sis; else { e.append(el('i', q.k, '[' + KANAL[q.k] + ']'), ' ', el('b', this.renk(q), q.ad), (q.olu ? ' (ölü)' : '') + ': ', el('span', '', q.m)); e.hidden = this.sustYazi.has(q.id); }
    const kalan = GORUN_MS - (Date.now() - q.t); if (kalan <= 0) e.classList.add('sol'); else setTimeout(() => e.classList.add('sol'), kalan); return e;
  }
  ekle(q) { q.t = Date.now(); const altta = this.l.scrollHeight - this.l.scrollTop - this.l.clientHeight < 40; this.satir.push(q); this.l.append(this.satirCiz(q)); if (this.satir.length > SAKLA) { this.satir.shift(); this.l.firstChild.remove(); } if (altta || !this.acik) this.alta(); }
  bilgi(s) { this.ekle({ sis: s }); }
  yolla(k) {
    const m = metinTemizle(this.g.value); if (!m) { this.g.value = ''; return true; } if (this.o.sohbetYolla(k, m) === false) { this.bilgi('Bağlantı yok: ileti gitmedi.'); return false; } this.sonMetin = m; this.g.value = '';
    return true;
  }
  sustur(id) { if (!this.sustYazi.delete(id)) this.sustYazi.add(id); [...this.l.children].forEach((e, i) => { const q = this.satir[i]; if (q && !q.sis) e.hidden = this.sustYazi.has(q.id); }); this.tazele(); }

  // --- maçta aç / kapat
  etYaz() { yaz(this.et, '[' + KANAL[this.kanal] + ']'); this.et.className = 'sk-et ' + this.kanal; }
  ac(kanal = this.shift ? 'h' : this.asilKanal) {
    if (this.acik || this.yer !== 'mac' || this.kapandi) return false; this.sesli.konus(false); this.acik = true; this.kanal = kanal; this.etYaz(); this.g.value = ''; this.k.classList.add('acik'); this.alta(); this.g.focus({ preventScroll: true }); this.acilinca?.(); return true;
  }
  kapatKutu(neden = 'bitti') { if (!this.acik) return; this.acik = false; this.k.classList.remove('acik'); this.g.value = ''; this.g.blur(); this.alta(); this.kapaninca?.(neden); } // neden: bitti | esc | kilit (fare kilidini tarayıcı bıraktı) | evre
  konusMu(kod) { return !!kod && !!ayar.tus.konus?.includes(kod); }
  tusBas(e) {
    this.shift = e.shiftKey; if (this.acik) {
      e.stopImmediatePropagation(); if (e.isComposing) return; if (e.target !== this.g) this.g.focus({ preventScroll: true });
      if (e.key === 'Escape') { e.preventDefault(); this.kapatKutu('esc'); } else if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && this.yolla(e.shiftKey ? 'h' : this.kanal)) this.kapatKutu(); } else if (e.key === 'Tab') { e.preventDefault(); this.kanal = this.kanal === 't' ? 'h' : 't'; this.etYaz(); }
      else if (/^F\d+$/.test(e.key) || ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState?.('AltGraph') && !(e.ctrlKey && e.altKey) && !/^[acvxz]$/i.test(e.key))) e.preventDefault(); return; // Ctrl+W, F5 yazarken sekmeyi kapatmasın
    }
    if (this.yer === 'lobi' && !e.repeat && (e.key === 'Enter') && this.lobideAc(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!e.repeat && this.konusMu(e.code) && !yazilir(e.target) && !document.querySelector('button.dinle')) this.konusBas();
  }
  // Lobide Enter yazı kutusuna gider. Klavyeyle gezilen düğmede (odak çerçevesi görünür) Enter düğmenin kendisinindir; fareyle tıklanıp odakta kalan düğmede değil
  lobideAc(h) {
    if (yazilir(h) || !this.k.isConnected || !this.g.getClientRects().length || this.lobi.classList.contains('secimde') || document.querySelector('button.dinle') || (h?.closest?.('button,a,[tabindex]') && h.matches(':focus-visible'))) return false;
    this.g.focus({ preventScroll: true }); return true;
  }
  tusBirak(e) { this.shift = e.shiftKey; if (this.konusMu(e.code)) this.sesli.konus(false); if (this.acik) e.stopImmediatePropagation(); }
  fare(e) {
    if (this.acik) { e.stopImmediatePropagation(); if (e.type === 'mousedown' && e.target !== this.g) e.preventDefault(); return; }
    if (e.type === 'mousedown' && this.konusMu('Fare' + e.button) && !document.querySelector('button.dinle')) this.konusBas(); else if (e.type === 'mouseup' && this.konusMu('Fare' + e.button)) this.sesli.konus(false);
  }
  // Maçta fare oyunda kilitliyken tarayıcının izin sorusuna tıklanamaz: izin henüz verilmemişse kilit bırakılır
  async izinYolu() { if (this.sesli.mik || !document.pointerLockElement) return; const h = await navigator.permissions?.query({ name: 'microphone' }).then((p) => p.state, () => ''); if (h === 'prompt' && !this.kapandi && !this.sesli.mik) document.exitPointerLock?.(); }
  konusBas() { if (ayar.sesliAcik) { this.izinYolu(); this.sesli.konus(true); } else if (this.yer === 'mac') this.bilgi('Sesli sohbet kapalı. Ayarlar > Sesli sohbet sayfasından açabilirsin.'); }

  // --- sesli sohbet paneli (lobi) ve kişi listesi (lobi + ayarlar)
  panelKur() {
    const p = this.p = el('div', 'sp'); p.innerHTML = '<div class="lb-sat"><h3>Sesli sohbet</h3><button class="lb-anah" role="switch" data-p="acik" aria-label="Sesli sohbet"></button></div><div class="sp-ust"></div><div class="lb-sat"><span>Biçim</span><div class="lb-sec" role="group" aria-label="Konuşma biçimi"><button data-p="bas"></button><button data-p="surekli">Sürekli açık</button></div></div><label class="lb-sat"><span>Gelen ses</span><input type="range" data-p="gelen" min="0" max="1.5" step="0.05"></label><label class="lb-sat"><span>Mikrofon düzeyi</span><input type="range" data-p="mik" min="0" max="2" step="0.05"></label><div class="sp-alt"></div>';
    p.addEventListener('click', (e) => { const a = e.target.closest('button[data-p]')?.dataset.p; if (!a) return; if (a === 'acik') ayar.sesliAcik = !ayar.sesliAcik; else ayar.sesliKip = a; kaydet(); this.tik(); }); p.addEventListener('input', (e) => { const a = e.target.dataset.p; if (a) { ayar[a === 'gelen' ? 'sesliGelen' : 'sesliMik'] = +e.target.value; kaydet(); this.tik(); } });
    this.panelBagla(p.querySelector('.sp-alt'), p.querySelector('.sp-ust'));
  }
  mikDugme() { if (this.sesli.mik) this.sesli.mikKapat(); else this.sesli.mikAc(); }
  panelBagla(kap, ust = kap) { // ust: mikrofon bölümünün yeri
    const q = { kap, imza: '', satir: new Map() }, m = el('div', 'sp-mik'); q.dugme = el('button'); q.dugme.type = 'button'; q.dugme.addEventListener('click', () => this.mikDugme()); q.durum = el('p'); q.durum.setAttribute('role', 'status'); q.olcek = el('div', 'sp-olc'); q.olcek.append(el('i')); q.cihaz = el('select'); q.cihaz.hidden = true; q.cihaz.setAttribute('aria-label', 'Mikrofon seç');
    q.cihaz.addEventListener('change', () => { ayar.sesliCihaz = q.cihaz.value; kaydet(); this.tik(); }); m.append(q.dugme, q.durum); q.liste = el('ul', 'sp-l'); ust.append(m, q.olcek, q.cihaz); kap.append(q.liste); this.paneller.add(q); if (this.sesli) this.panelCiz(q);
  }
  mikYazisi() {
    const s = this.sesli, t = tusYaz(ayar.tus.konus); if (!s.var) return 'Bu tarayıcı sesli sohbeti desteklemiyor.'; if (!s.ayar.acik) return 'Kapalı: kimseyi duymazsın, kimse seni duymaz.'; if (s.mikHal === 'hata') return s.mikHata; if (s.mikHal === 'isteniyor') return 'Tarayıcının mikrofon sorusunu yanıtla.';
    if (!s.mik) return 'Arkadaşlarını duyarsın. Konuşmak için mikrofonu aç.'; return s.ayar.kip === 'surekli' ? (s.sessizde ? 'Mikrofonun sessizde. Açmak için ' + t + ' tuşuna bas.' : 'Seni sürekli duyuyorlar. Susturmak için ' + t + ' tuşuna bas.') : s.kapi ? 'Seni duyuyorlar.' : 'Konuşmak için ' + t + ' tuşunu basılı tut.';
  }
  kisiHali(u) { const h = this.sesli.hal(u.id), e = this.sesli.esler.get(u.id); if (this.yer === 'mac' && this.odaZ?.ayar?.ses === 'takim' && u.takim !== this.benim?.takim) return 'Rakip takım: maçta sesi gelmez'; return !u.bagli ? 'Bağlantısı koptu' : !this.sesli.ayar.acik ? 'Sesli sohbetin kapalı' : h === 'yok' ? 'Sesli sohbeti kapalı' : h === 'kurulamadi' ? 'Ses bağlantısı kurulamadı, yeniden deneniyor' : h === 'baglaniyor' ? 'Ses bağlantısı kuruluyor' : this.sesli.konusan.has(u.id) ? 'Konuşuyor' : e.mik ? 'Mikrofonu açık' : 'Dinliyor'; }
  panelCiz(q) {
    const s = this.sesli; yaz(q.dugme, s.mik ? 'Mikrofonu kapat' : 'Mikrofonu aç'); q.dugme.disabled = !s.ayar.acik || s.mikHal === 'isteniyor'; yaz(q.durum, this.mikYazisi()); q.durum.className = s.mikHal === 'hata' ? 'hata' : ''; q.olcek.hidden = !s.mik;
    if (!!s.mik !== !!q.mikVar) { q.mikVar = !!s.mik; q.cihaz.hidden = true; if (s.mik) s.cihazlar().then((l) => { if (!s.mik || l.length < 2) return; q.cihaz.replaceChildren(...[{ id: '', ad: 'Varsayılan mikrofon' }, ...l.filter((c) => c.id !== 'default')].map((c) => { const o = el('option', '', c.ad); o.value = c.id; return o; })); q.cihaz.value = ayar.sesliCihaz; if (q.cihaz.selectedIndex < 0) q.cihaz.value = ''; q.cihaz.hidden = false; }); }
    const l = (this.odaZ?.uyeler || []).filter((u) => u.id !== this.ben), imza = l.map((u) => u.id + u.ad).join('|'); if (imza !== q.imza) { q.imza = imza; q.satir.clear(); q.liste.replaceChildren(...l.map((u) => this.kisiSatiri(q, u))); }
    for (const u of l) { const r = q.satir.get(u.id), k = s.kisi(u.id); yaz(r.hal, this.kisiHali(u)); r.e.classList.toggle('konusuyor', s.konusan.has(u.id) && !k.sustur); if (document.activeElement !== r.duzey) r.duzey.value = k.duzey; r.ses.setAttribute('aria-pressed', k.sustur); yaz(r.ses, k.sustur ? 'Sesi kapalı' : 'Sesini kapat'); r.yazi.setAttribute('aria-pressed', this.sustYazi.has(u.id)); yaz(r.yazi, this.sustYazi.has(u.id) ? 'Yazıları gizli' : 'Yazılarını gizle'); }
  }
  kisiSatiri(q, u) {
    const e = el('li'), ad = el('div'), r = { e, hal: el('small'), duzey: el('input'), ses: el('button'), yazi: el('button') }; ad.append(el('b', '', u.ad), r.hal); Object.assign(r.duzey, { type: 'range', min: 0, max: 2, step: 0.05 }); r.duzey.setAttribute('aria-label', u.ad + ' ses düzeyi'); r.duzey.title = 'Ses düzeyi'; r.duzey.addEventListener('input', () => this.sesli.kisiAyar(u.id, { duzey: +r.duzey.value }));
    r.ses.type = r.yazi.type = 'button'; r.ses.addEventListener('click', () => this.sesli.kisiAyar(u.id, { sustur: !this.sesli.kisi(u.id).sustur })); r.yazi.addEventListener('click', () => this.sustur(u.id)); e.append(ad, r.duzey, r.ses, r.yazi); q.satir.set(u.id, r); return e;
  }

  // --- görünüm: değişiklikler bir araya toplanır
  tazele() { if (this.bekler || this.kapandi) return; this.bekler = true; queueMicrotask(() => { this.bekler = false; if (!this.kapandi) this.ciz(); }); }
  ciz() {
    const s = this.sesli; if (!s) return; for (const q of [...this.paneller]) { if (q.kap.isConnected || this.p.contains(q.kap)) this.panelCiz(q); else this.paneller.delete(q); }
    const D = (a) => this.p.querySelector('[data-p=' + a + ']'); D('acik').setAttribute('aria-checked', ayar.sesliAcik); yaz(D('bas'), 'Bas-konuş (' + tusYaz(ayar.tus.konus) + ')'); for (const a of ['bas', 'surekli']) D(a).setAttribute('aria-pressed', s.ayar.kip === a); for (const [a, v] of [['gelen', ayar.sesliGelen], ['mik', ayar.sesliMik]]) if (document.activeElement !== D(a)) D(a).value = v;
    this.ipucu(); this.satirlar(); this.konusanCiz();
  }
  satirlar() { // lobi satırlarındaki ses düğmeleri (lobi.js her çizimden sonra çağırır)
    const s = this.sesli; for (const b of this.lobi.querySelectorAll('.lb-ses')) {
      const id = +b.dataset.ses, u = this.uye(id), ben = id === this.ben, sus = !ben && s.kisi(id).sustur, mik = ben ? !!s.mik && !s.sessizde : !!s.esler.get(id)?.mik, sinif = 'lb-ses' + (s.konusan.has(id) && !sus ? ' konusuyor' : '') + (sus ? ' sus' : '') + (mik ? ' mik' : ''), t = ben ? (s.mik ? 'Mikrofonunu kapat' : 'Mikrofonunu aç') : u ? u.ad + ': ' + this.kisiHali(u) + (sus ? ' (sesini kapattın, açmak için tıkla)' : '. Sesini kapatmak için tıkla') : '';
      if (b.className !== sinif) b.className = sinif; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); }
    }
  }
  konusanCiz() { // maçta konuşanların adları
    const s = this.sesli, l = this.yer === 'mac' ? [...s.konusan].filter((id) => id !== this.ben && !s.kisi(id).sustur).map((id) => this.uye(id)?.ad).filter(Boolean) : []; if (this.yer === 'mac') { if (s.kapi) l.unshift('Sen'); else if (s.mikHal === 'hata' || s.mikHal === 'isteniyor') l.unshift('!' + this.mikYazisi()); else if (s.mik && s.sessizde) l.unshift('!Mikrofonun sessizde'); else if (s.ayar.acik && s.esler.size) l.unshift('?' + tusYaz(ayar.tus.konus)); }
    const imza = l.join('\n'); if (this.konImza === imza) return; this.konImza = imza; this.kon.replaceChildren(...l.map((ad) => { const e = el('p', ad[0] === '!' ? 'uy' : ad[0] === '?' ? 'haz' : ad === 'Sen' ? 'ben' : ''); e.innerHTML = MIK; e.append(/^[!?]/.test(ad) ? ad.slice(1) : ad); return e; }));
  }
  // Baş üstü işareti: kisiler [{no, x, y, z, comel, o: {canli}}], izdus(p) -> ekran ortasına göre [x, y] ya da null
  oyuncuNo(id) { const a = this.o.ayarMac, no = a?.kadro.find((k) => k.uye === id)?.no, ben = a?.ben ?? 1; return no === ben ? 1 : no === 1 ? ben : no; }
  kare(kisiler, izdus) {
    const s = this.sesli, gorulen = new Set(); if (this.yer === 'mac') for (const id of s.konusan) {
      if (id === this.ben || s.kisi(id).sustur || this.uye(id)?.takim !== this.benim?.takim) continue; const no = this.oyuncuNo(id), k = kisiler.find((q) => q.no === no), p = k?.o.canli ? izdus([k.x, k.y + 2.4 - 0.55 * (k.comel || 0), k.z]) : null; if (!p) continue; gorulen.add(id);
      let e = this.basUstu.get(id); if (!e) { e = el('div', 'sk-bas'); e.innerHTML = MIK; (document.querySelector('#hud') || document.body).append(e); this.basUstu.set(id, e); } e.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
    }
    if (this.basUstu.size > gorulen.size) for (const [id, e] of this.basUstu) if (!gorulen.has(id)) { e.remove(); this.basUstu.delete(id); }
  }
  basUstuTemizle() { for (const e of this.basUstu.values()) e.remove(); this.basUstu.clear(); }
  tik() { // ayar menüden de değişebilir: tek kaynak ayar kaydıdır
    if (this.kapandi) return; this.sesli.ayarla({ acik: ayar.sesliAcik, kip: ayar.sesliKip, gelen: ayar.sesliGelen, mik: ayar.sesliMik, cihaz: ayar.sesliCihaz }); if (this.sesli.mik) { const v = Math.min(1, this.sesli.mikDuzeyi * 6); for (const q of this.paneller) q.olcek.firstChild.style.transform = 'scaleX(' + v.toFixed(2) + ')'; }
    this.tazele();
  }
  kapat() { if (this.kapandi) return; if (this.acik) this.kapatKutu('evre'); this.kapandi = true; if (etkin === this) etkin = null; clearInterval(this.saat); for (const f of this.birak) f(); this.sesli.kapat(); this.basUstuTemizle(); this.k.remove(); this.p.remove(); }
}
