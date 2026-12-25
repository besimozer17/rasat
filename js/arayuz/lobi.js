// LOBİ: oda kur / koda katıl, takımlar, hazır, host ayarları, bağlantı durumu. Kuralları bilmez: her düğme oturuma istek yollar, ekran gelen oda özetinden çizilir.
//   const l = lobiAc({ kadro: KADRO, tasiyici: peerTasiyici, onMac, onMacBitti, onKapat, kok })  (lobi.css yüklü olmalı)
//   onMac({ rol: 'host'|'misafir', oturum, ayar, karakter }) maç başlarken (lobi gizlenir; ana.js oturum.macKur ile maçı kurar)
//   onMacBitti(neden) misafirin maçı dışarıdan bittiğinde: null = host lobiye döndü, metin = bağlantı bitti · onKapat() lobiden çıkıldığında
//   ayarAc(bit) -> {kapat}: Ayarlar ekranı lobinin üstünde açılır · secimAc: vitrinli-secim.js ac (yoksa 3B'siz ekran) · portre(kimlik) -> Promise<url | null>
//   l.oturum · l.goster() · l.kapat()
// Oyuncu adı yalnız bu tarayıcıda saklanır ve yalnız odadakilere gider. Oda jetonu sekmeye özeldir (sayfa yenilenince geri dönmek için).
import { HostOturum } from '../ag/host.js';
import { IstemciOturum } from '../ag/istemci.js';
import { nabiz } from '../ag/tasiyici.js';
import { AD_BOYU, KOD_BOYU, adTemizle, kodTemizle } from '../ag/protokol.js';
import { HARITA_LISTE } from '../sim/harita-veri.js';
import { karakterSecimAc } from './karakter-secim.js';
import { UstEkran } from './ust-ekran.js';
import { sesDugmesi, sohbetKur } from './sohbet.js';
import { hileBolumu, hileListesi, hileTik } from './hile-bolum.js';

const AD_YERI = 'rasat-ad', ODA_YERI = 'rasat-oda', TAKIM = { a: 'Mavi', b: 'Kızıl' }, ZOR = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };
export const NEDEN = {
  'oda-yok': 'Bu kodla açık bir oda yok. Kodu denetle; odayı kuran kişinin sayfası açık olmalı.', 'kod-dolu': 'Oda kodu alınamadı. Yeniden dene.', baglanamadi: 'Odaya bağlanılamadı. Ağların biri doğrudan bağlantıyı engelliyor olabilir; başka bir ağ dene.',
  sinyal: 'Buluşma sunucusuna ulaşılamadı. İnternet bağlantını denetleyip yeniden dene.', kutuphane: 'Bağlantı kütüphanesi yüklenemedi. İnternet bağlantını ya da reklam engelleyiciyi denetle.', tarayici: 'Bu tarayıcı oyuncular arası bağlantıyı desteklemiyor.',
  surum: 'Oyun sürümün odadakiyle aynı değil. İkiniz de sayfayı Ctrl+F5 ile yenileyin.', dolu: 'Oda dolu (en çok 10 kişi).', 'mac-suruyor': 'Bu odada maç sürüyor. Bitince katılabilirsin.', cikarildin: 'Odayı kuran kişi seni odadan çıkardı.', 'baska-pencere': 'Odaya başka bir pencereden girdin; burası kapandı.',
  'cok-hizli': 'Çok fazla veri yollandığı için bağlantın kesildi.', 'host-kapandi': 'Odayı kuran kişi ayrıldı, oda kapandı.', 'host-yok': 'Odayı kuran kişiye bir dakikadır ulaşılamıyor. Bağlantı bırakıldı.', koptu: 'Bağlantı kurulamadan koptu. Yeniden dene.', ret: 'Oda isteğini kabul etmedi.',
  'takim-dolu': 'O takımda yer yok.', 'karakter-dolu': 'Bu karakteri takımından biri aldı.',
};
const kac = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const oku = (d, k) => { try { return JSON.parse(d()[k] ?? 'null'); } catch { return null; } }, yaz = (d, k, v) => { try { if (v === null) d().removeItem(k); else d().setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı */ } };
const yerel = () => localStorage, sekme = () => sessionStorage;

export function lobiAc({ kadro, tasiyici, onMac, onMacBitti, onKapat, ayarAc, secimAc, portre, kok = document.body, kod: ilkKod = '' }) {
  const kimlikler = kadro.map((k) => k.kimlik), e = document.createElement('div'); e.className = 'lb'; let o = null, rol = null, oda = null, ben = null, hal = null, macta = false, surukle = null, notT = 0, kopya = 0, eminT = 0, acik = true, soh = null;
  e.innerHTML = '<div class="lb-giris"></div><div class="lb-oda" hidden><header></header><div class="lb-tk"><section data-t="a"></section><section data-t="b"></section></div><aside></aside><div class="lb-soh"></div><footer></footer></div><p class="lb-not" role="status"></p>'; const serit = document.createElement('p'); serit.className = 'lb-serit'; serit.setAttribute('role', 'alert');
  const $ = (s) => e.querySelector(s), giris = $('.lb-giris'), odaE = $('.lb-oda');
  // Bölüm yalnız içeriği değişince yazılır; klavye odağı data-k ile korunur
  const koy = (el, h) => { if (el.yazili === h) return; const k = el.contains(document.activeElement) ? document.activeElement.dataset.k : null; el.yazili = h; el.innerHTML = h; if (k) el.querySelector('[data-k="' + k + '"]')?.focus({ preventScroll: true }); };
  const not = (s, ms = 4000) => { $('.lb-not').textContent = s || ''; clearTimeout(notT); if (s && ms) notT = setTimeout(() => { $('.lb-not').textContent = ''; }, ms); };

  // Lobinin üstünde açılan ekran (ayarlar ya da karakter seçimi): lobi görünmez olur, oturum ve kalp atışı sürer
  const ust = new UstEkran((ad, eski) => { e.classList.toggle('secimde', !!ad); if (!ad && !e.hidden) (e.querySelector(eski === 'ayar' ? '.lb-oda:not([hidden]) [data-i=ayar], .lb-giris:not([hidden]) [data-i=ayar]' : '[data-i=kar]'))?.focus({ preventScroll: true }); });
  const resim = {}, resimAl = (k) => { if (k in resim || !portre) return resim[k]; resim[k] = null; portre(k).then((u) => { resim[k] = u; if (u && acik && oda && o && !surukle) ciz(); }); return null; };
  const yuz = (k) => { const u = k && resimAl(k.kimlik); return u ? '<i class="p" style="background-image:url(' + u + ')"></i>' : '<i>' + (k ? kac(k.ad[0]) : '?') + '</i>'; };
  const dolu = () => { const b = oda?.uyeler.find((u) => u.id === ben); return Object.fromEntries((oda?.uyeler || []).filter((u) => b?.takim && u.id !== ben && u.takim === b.takim && u.karakter).map((u) => [u.karakter, u.ad])); };

  // Yazılı + sesli sohbet oturumla doğar, odadan çıkınca kapanır (mikrofon bırakılır). Maçta ana.js oturum.arayuz ile ulaşır.
  const sohbetAc = (q) => { soh?.kapat(); soh = sohbetKur({ oturum: q, lobi: e, ice: tasiyici.ice?.() }); }, sohbetKapat = () => { soh?.kapat(); soh = null; };
  function girisCiz(hata = '') {
    sohbetKapat();
    rol = null; o = null; oda = null; odaE.hidden = true; giris.hidden = false; const son = oku(sekme, ODA_YERI), ad = oku(yerel, AD_YERI) || '';
    giris.innerHTML = '<h2>Arkadaşlarınla oyna</h2>' + (hata ? '<p class="lb-hata" role="alert">' + kac(hata) + '</p>' : '') + '<label>Adın<input class="ad" maxlength="' + AD_BOYU + '" autocomplete="off" spellcheck="false" value="' + kac(ad) + '" placeholder="Odadakiler bunu görür"></label><button class="ana" data-i="kur">Oda kur</button><form><label>Oda kodu<input class="kod" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" value="' + kac(kodTemizle(ilkKod)) + '"></label><button>Katıl</button></form>'
      + (son?.kod ? '<button data-i="don">Son odaya dön (' + kac(son.kod) + ')</button>' : '') + '' + (ayarAc ? '<button data-i="ayar">Ayarlar: hassasiyet, tuşlar, ses</button>' : '') + '<button data-i="cik">Ana menü</button><p class="lb-bilgi">Oyun odayı kuranın bilgisayarında yürür: kuran çıkarsa oda kapanır. Bağlantı oyuncular arasında doğrudan kurulur, bu yüzden odadakiler birbirinin internet adresini teknik olarak görebilir. Sesli sohbet de doğrudan gider: lobide odadaki herkes, maçta yalnız takımın duyar. Odaya yalnız tanıdıklarını al.</p>';
    $(ad ? '.kod' : '.ad').focus({ preventScroll: true });
  }
  function adAl() { const ad = adTemizle($('.ad').value); if (!ad) { not('Önce adını yaz.'); $('.ad').focus(); return null; } yaz(yerel, AD_YERI, ad); return ad; }
  function bekle(s) { giris.innerHTML = '<h2>' + s + '</h2><p class="lb-don"></p><button data-i="birak">Vazgeç</button>'; $('button').focus({ preventScroll: true }); }
  const bas = (ayar) => { macta = true; e.hidden = true; ust.kapat(); onMac?.({ rol, oturum: o, ayar, karakter: ayar.kadro.find((k) => k.no === ayar.ben).karakter }); };
  function kur() {
    const ad = adAl(); if (!ad) return; rol = 'host'; hal = 'bagli'; bekle('Oda kuruluyor');
    const h = o = new HostOturum({ tasiyici, ad, karakterler: kimlikler, olay: { acik: () => { if (o === h) { giris.hidden = true; odaE.hidden = false; } }, oda: odaGeldi, mac: bas, uyari: serpti, sohbet: (m) => { if (o === h) soh?.al(m); }, hata: (t) => { if (o !== h) return; if (h.acildi) { serpti('Buluşma sunucusuyla bağ koptu. Odadakiler oynamayı sürdürür; yeni gelen katılamayabilir.'); return; } h.kapat(); girisCiz(NEDEN[t] || NEDEN.sinyal); } } }); sohbetAc(h);
  }
  function katil(kod, jeton = null) {
    const ad = adAl(); if (!ad) return; kod = kodTemizle(kod); if (kod.length !== KOD_BOYU) { not('Oda kodu ' + KOD_BOYU + ' harftir.'); $('.kod').focus(); return; } rol = 'misafir'; bekle(kac(kod) + ' odasına bağlanılıyor');
    const c = new IstemciOturum({ tasiyici, kod, ad, jeton, olay: { oda: (z, id) => { if (o === c) odaGeldi(z, id); }, mac: (a) => { if (o === c) bas(a); }, jeton: (j) => yaz(sekme, ODA_YERI, { kod, jeton: j }), uyari: (n) => not(NEDEN[n]), sohbet: (m) => { if (o === c) soh?.al(m); }, lobiye: () => { if (o === c) lobiyeDon(null); }, hal: (h, n) => queueMicrotask(() => { if (o === c) halDegis(h, n); }) } }); o = c; sohbetAc(c);
  }
  function halDegis(h, n) {
    hal = h; soh?.hal(h); if (h === 'kapandi') { ust.kapat(); const s = NEDEN[n] || NEDEN.koptu; yaz(sekme, ODA_YERI, null); serit.textContent = ''; const m = macta; macta = false; e.hidden = false; girisCiz(s); if (m) onMacBitti?.(s); return; }
    serit.textContent = ben && h !== 'bagli' ? 'Bağlantı koptu, yeniden bağlanılıyor' : ''; if (oda) ciz();
  }
  function lobiyeDon(n) { if (!macta) return; macta = false; e.hidden = false; onMacBitti?.(n); if (oda) ciz(); }
  function serpti(s) { serit.textContent = s; clearTimeout(serit.t); serit.t = setTimeout(() => { if (serit.textContent === s) serit.textContent = ''; }, 6000); }
  function odaGeldi(z, id) { oda = JSON.parse(JSON.stringify(z)); ben = id; soh?.oda(oda, id); if (rol === 'misafir') { giris.hidden = true; odaE.hidden = false; } if (rol === 'host' && z.evre === 'lobi' && macta) { macta = false; e.hidden = false; } if (!surukle) ciz(); if (ust.ad === 'secim') ust.k?.doluYaz(dolu()); }

  // --- çizim
  const dugmeler = (ad, l, secili, i, kapali = false) => '<div class="lb-sec" role="group" aria-label="' + ad + '">' + l.map(([v, s]) => '<button data-k="' + i + v + '" data-i="' + i + '" data-v="' + v + '" aria-pressed="' + (v === secili) + '"' + (kapali ? ' disabled' : '') + '>' + s + '</button>').join('') + '</div>';
  function takimCiz(t) {
    const q = oda.ayar.takim[t], l = oda.uyeler.filter((u) => u.takim === t), bot = oda.bot[t], ev = rol === 'host', bosta = Math.max(0, q.boy - l.length - bot), b = oda.uyeler.find((u) => u.id === ben), gec = b && b.takim !== t && l.length < q.boy;
    return '<h3>' + TAKIM[t] + ' takım<span>' + (l.length + bot) + ' / ' + q.boy + '</span></h3><ul>' + l.map((u) => { const k = kadro.find((x) => x.kimlik === u.karakter); return '<li class="' + (u.id === ben ? 'ben' : '') + (u.bagli ? '' : ' kop') + '" data-u="' + u.id + '"' + (u.id === ben || ev ? ' draggable="true"' : '') + (k ? ' style="--c:' + k.renk + '"' : '') + '>' + yuz(k) + '<div><b>' + kac(u.ad) + (u.id === ben ? ' <em>sen</em>' : '') + '</b><small>' + (k ? kac(k.ad) : 'Karakteri rastgele') + '</small></div>' + sesDugmesi(u.id) + '<span class="lb-ping" data-p="' + u.id + '"></span><span class="lb-hz' + (u.host || u.hazir ? ' ok' : '') + '">' + (!u.bagli ? 'Koptu' : u.host ? 'Kurucu' : u.hazir ? 'Hazır' : 'Bekliyor') + '</span>' + (ev && !u.host ? '<button class="lb-at" data-k="at' + u.id + '" data-i="at" data-v="' + u.id + '" aria-label="' + kac(u.ad) + ' oyuncusunu çıkar" title="Odadan çıkar">×</button>' : '') + '</li>'; }).join('')
      + Array.from({ length: bot }, () => '<li class="bot"><i>B</i><div><b>Bot</b><small>' + ZOR[q.zorluk] + '</small></div></li>').join('') + Array.from({ length: bosta }, () => '<li class="bos">Boş yer</li>').join('') + '</ul>' + (gec ? '<button class="lb-gec" data-k="gec' + t + '" data-i="gec" data-v="' + t + '">Bu takıma geç</button>' : '');
  }
  let hileAc = false; // Hileler bölümü açık mı (yalnız bu ekranın bilgisi)
  function ayarCiz() {
    const a = oda.ayar, ev = rol === 'host', S = { a: 'Mavi', b: 'Kızıl', rastgele: 'Rastgele' }; if (!ev) return '<h3>Maç ayarları</h3><dl><dt>Harita</dt><dd>' + (HARITA_LISTE.find((h) => h.kimlik === a.harita)?.ad || '') + '</dd>' + ['a', 'b'].map((t) => { const q = a.takim[t]; return '<dt>' + TAKIM[t] + ' takım</dt><dd>' + q.boy + ' kişilik, ' + (oda.bot[t] ? oda.bot[t] + ' bot (' + ZOR[q.zorluk].toLowerCase() + ')' : 'bot yok') + '</dd>'; }).join('') + '<dt>Kazanmak için</dt><dd>' + a.kazan + ' raunt</dd><dt>İlk saldıran</dt><dd>' + S[a.saldiran] + '</dd><dt>Kopanın yerine</dt><dd>' + (a.kopan === 'bot' ? 'Bot oynar' : 'Yerinde bekler') + '</dd><dt>Maçta sesli sohbet</dt><dd>' + (a.ses === 'takim' ? 'Yalnız takım' : 'Herkes') + '</dd></dl>' + hileListesi(a.hile) + '<p class="lb-bilgi">Ayarları odayı kuran değiştirir.</p>';
    return '<h3>Maç ayarları</h3><div class="lb-sat"><span>Harita</span>' + dugmeler('Harita', HARITA_LISTE.map((h) => [h.kimlik, h.ad]), a.harita, 'harita') + '</div>' + ['a', 'b'].map((t) => { const q = a.takim[t], bos = q.boy - oda.uyeler.filter((u) => u.takim === t).length; return '<fieldset class="' + t + '"><legend>' + TAKIM[t] + ' takım</legend><div class="lb-sat"><span>Kişi</span>' + dugmeler('Takım boyu', [1, 2, 3, 4, 5].map((n) => [n, n]), q.boy, 'boy' + t) + '</div><div class="lb-sat"><span>Boşlukları botla doldur</span><button class="lb-anah" role="switch" aria-label="Boşlukları botla doldur" aria-checked="' + q.doldur + '" data-k="dol' + t + '" data-i="dol' + t + '"></button></div><div class="lb-sat"><span>Bot sayısı</span><div class="lb-say"><button data-k="az' + t + '" data-i="az' + t + '" aria-label="Bot azalt"' + (oda.bot[t] ? '' : ' disabled') + '>−</button><output>' + oda.bot[t] + '</output><button data-k="ar' + t + '" data-i="ar' + t + '" aria-label="Bot artır"' + (oda.bot[t] < bos ? '' : ' disabled') + '>+</button></div></div><div class="lb-sat"><span>Bot zorluğu</span>' + dugmeler('Bot zorluğu', Object.entries(ZOR), q.zorluk, 'zor' + t, !oda.bot[t]) + '</div></fieldset>'; }).join('')
      + '<div class="lb-sat"><span>Kazanmak için raunt</span>' + dugmeler('Kazanmak için raunt', [[5, 5], [13, 13]], a.kazan, 'kazan') + '</div><div class="lb-sat"><span>İlk saldıran</span>' + dugmeler('İlk saldıran', Object.entries(S), a.saldiran, 'saldiran') + '</div><div class="lb-sat"><span>Kopanın yerine</span>' + dugmeler('Bağlantısı kopanın yerine', [['bot', 'Bot oynar'], ['bekle', 'Bekler']], a.kopan, 'kopan') + '</div><div class="lb-sat"><span>Maçta sesli sohbet</span>' + dugmeler('Maçta sesli sohbet', [['herkes', 'Herkes'], ['takim', 'Yalnız takım']], a.ses, 'kimeSes') + '</div>' + hileBolumu(a.hile, hileAc);
  }
  function ciz() {
    const b = oda.uyeler.find((u) => u.id === ben), k = kadro.find((x) => x.kimlik === b?.karakter), ev = rol === 'host';
    koy($('header'), '<div><small>Oda kodu</small><strong>' + kac(oda.kod) + '</strong></div><button data-k="kopya" data-i="kopya">' + (kopya ? 'Kopyalandı' : 'Kodu kopyala') + '</button><span class="lb-hal ' + hal + '">' + (hal === 'bagli' ? (ev ? 'Oda açık' : 'Bağlı') : 'Yeniden bağlanılıyor') + '</span>' + (ayarAc ? '<button data-k="ayar" data-i="ayar">Ayarlar</button>' : '') + '<button data-k="ayril" data-i="ayril">' + (eminT ? 'Emin misin? Oda kapanır' : ev ? 'Odayı kapat' : 'Odadan çık') + '</button>');
    for (const t of ['a', 'b']) koy($('section[data-t=' + t + ']'), takimCiz(t)); koy($('aside'), ayarCiz()); const mac = oda.evre === 'macta', y = mac ? 'Maç sürüyor.' : ev ? oda.engel || 'Herkes hazır.' : !b?.takim ? 'Takımlar dolu: odayı kuran yer açmalı.' : b.hazir ? 'Kurucunun başlatması bekleniyor.' : 'Karakterini seç, sonra hazır ol.';
    koy($('footer'), '<button class="lb-kar" data-k="kar" data-i="kar"' + (mac ? ' disabled' : '') + (k ? ' style="--c:' + k.renk + '"' : '') + '>' + yuz(k) + '<span><small>' + (k ? 'Karakterin (değiştir)' : 'Karakterin rastgele') + '</small>' + (k ? kac(k.ad) : 'Karakterini seç') + '</span></button><p>' + kac(y) + '</p>' + (ev ? '<button class="ana" data-k="basla" data-i="basla"' + (oda.engel ? ' disabled' : '') + '>Maçı başlat</button>' : '<button class="ana" data-k="hazir" data-i="hazir" aria-pressed="' + !!b?.hazir + '"' + (mac || !b?.takim ? ' disabled' : '') + '>' + (b?.hazir ? 'Hazırlığı geri al' : 'Hazırım') + '</button>'));
    for (const p of e.querySelectorAll('.lb-ping')) { const u = oda.uyeler.find((q) => q.id === +p.dataset.p), v = !u || u.host || !u.bagli || !u.ping ? '' : u.ping + ' ms'; if (p.textContent !== v) p.textContent = v; p.className = 'lb-ping' + (u?.ping > 150 ? ' kotu' : u?.ping > 80 ? ' orta' : ''); } soh?.satirlar();
  }

  // --- düğmeler
  const ayarla = (a) => o.ayarla(a), takimAyar = (t, a) => ayarla({ takim: { [t]: a } });
  const gecir = (id, t) => { if (rol === 'host') { if (!o.takim(t, id)) not(NEDEN['takim-dolu']); } else if (id === ben) o.takim(t); };
  function ayril() { sohbetKapat(); const eski = o; o = null; yaz(sekme, ODA_YERI, null); ben = null; serit.textContent = ''; eski?.kapat(); }
  const acilamadi = (h) => { console.error(h); not('Ekran açılamadı. Sayfayı yenileyip yeniden dene.'); };
  function bas1(i, v) {
    const t = i.slice(-1), q = oda?.ayar.takim[t];
    if (i === 'kur') kur(); else if (i === 'don') { const s = oku(sekme, ODA_YERI); if (s) katil(s.kod, s.jeton); } else if (i === 'cik') kapat(); else if (i === 'birak') { ayril(); girisCiz(); }
    else if (i === 'kopya') { const tamam = () => { clearTimeout(kopya); kopya = setTimeout(() => { kopya = 0; if (oda && o) ciz(); }, 1800); ciz(); }; if (navigator.clipboard) navigator.clipboard.writeText(oda.kod).then(tamam, () => not('Kopyalanamadı. Kod: ' + oda.kod, 0)); else not('Kopyalanamadı. Kod: ' + oda.kod, 0); }
    else if (i === 'ayril') { if (rol === 'host' && oda.uyeler.length > 1 && !eminT) { eminT = setTimeout(() => { eminT = 0; if (oda && o) ciz(); }, 3500); ciz(); return; } clearTimeout(eminT); eminT = 0; ayril(); girisCiz(); }
    else if (i === 'gec') gecir(ben, v); else if (i === 'at') o.cikar(+v); else if (i === 'hazir') o.hazir(!oda.uyeler.find((u) => u.id === ben)?.hazir); else if (i === 'basla') { const s = o.baslat(); if (!s.ok) not(s.neden); }
    else if (i === 'ayar') ust.ac('ayar', (bit) => ayarAc(bit)).catch(acilamadi);
    else if (i === 'kar') ust.ac('secim', (bit) => (secimAc || karakterSecimAc)({ kadro, portre, dolu: dolu(), secili: oda.uyeler.find((u) => u.id === ben)?.karakter, onVazgec: bit, onSec: (k) => { bit(); if (o?.karakter(k) === false && oda.uyeler.find((u) => u.id === ben)?.karakter !== k) not(NEDEN['karakter-dolu']); } })).then((s) => s?.doluYaz(dolu())).catch(acilamadi); // kurulurken gelen oda olayı kaçmasın
    else if (i === 'harita') ayarla({ harita: v }); else if (i === 'kazan') ayarla({ kazan: +v }); else if (i === 'saldiran') ayarla({ saldiran: v }); else if (i === 'kopan') ayarla({ kopan: v }); else if (i === 'kimeSes') ayarla({ ses: v });
    else if (i === 'hile-ac') { hileAc = !hileAc; ciz(); } else if (i.startsWith('hile')) { const h = hileTik(i, v); if (h) ayarla({ hile: h }); }
    else if (i.startsWith('boy')) takimAyar(t, { boy: +v }); else if (i.startsWith('zor')) takimAyar(t, { zorluk: v }); else if (i.startsWith('dol')) takimAyar(t, q.doldur ? { bot: 0 } : { doldur: true }); else if (i.startsWith('az')) takimAyar(t, { bot: oda.bot[t] - 1 }); else if (i.startsWith('ar')) takimAyar(t, { bot: oda.bot[t] + 1 });
  }
  e.addEventListener('click', (q) => { const b = q.target.closest('button[data-i]'); if (b && !b.disabled) bas1(b.dataset.i, b.dataset.v); });
  e.addEventListener('submit', (q) => { q.preventDefault(); katil($('.kod').value); }); e.addEventListener('keydown', (q) => q.stopPropagation()); // oyun kısayolları yazı yazarken çalışmasın
  e.addEventListener('dragstart', (q) => { const l = q.target.closest?.('[data-u]'); if (!l) return; surukle = +l.dataset.u; q.dataTransfer.setData('text/plain', ''); q.dataTransfer.effectAllowed = 'move'; });
  e.addEventListener('dragover', (q) => { const s = surukle && q.target.closest?.('section[data-t]'); for (const x of e.querySelectorAll('section[data-t]')) x.classList.toggle('ust', x === s); if (s) q.preventDefault(); });
  e.addEventListener('drop', (q) => { const s = surukle && q.target.closest?.('section[data-t]'); if (s) { q.preventDefault(); gecir(surukle, s.dataset.t); } });
  e.addEventListener('dragend', () => { surukle = null; for (const x of e.querySelectorAll('.ust')) x.classList.remove('ust'); if (oda && o) ciz(); });
  const dur = nabiz(() => o?.kalp(), 250), gidis = () => { if (rol === 'host') o?.herkese('kapandi'); }; addEventListener('pagehide', gidis); // host sekmeyi kapatırsa herkes hemen öğrenir
  function kapat() { if (!acik) return; acik = false; dur(); removeEventListener('pagehide', gidis); clearTimeout(notT); clearTimeout(eminT); clearTimeout(kopya); ust.kapat(); if (o) ayril(); e.remove(); serit.remove(); onKapat?.(); }
  kok.append(e, serit); girisCiz(); return { kapat, goster() { e.hidden = false; }, get oturum() { return o; } };
}
