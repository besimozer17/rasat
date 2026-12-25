// Giriş noktası: yükleme, durumlar, sabit adımlı döngü, olay -> efekt/ses/HUD bağları.
import { gorunmezMi, korTam, sersemSalinim, SERSEM_DONUS } from './sim/yetenek/durum-etkisi.js';
import { uzaktanHedef } from './sim/yetenek/yetenekler.js';
import { UzakEl } from './arayuz/uzak-el.js';
import * as THREE from 'three';
import { Sahne } from './cizim/sahne.js';
import { haritaGorseli, haritaYokEt } from './cizim/harita-gorsel.js';
import { tema } from './cizim/tema.js';
import { Elde } from './cizim/elde.js';
import { silahModeli, modelSifirla, yerModeli } from './cizim/silah-model.js';
import { siluetKur, siluetSiradaki } from './cizim/siluet.js';
import { Efektler } from './cizim/efektler.js';
import { OyuncuGorseli, YoldasGorseli, BirinciSahis, KADRO, bicimi } from './cizim/oyuncu-gorsel.js';
import { YetenekBagi, yefekt, yses } from './cizim/yetenek-bagla.js';
import { HaritaHedef } from './cizim/harita-hedef.js';
import { TepeKamera } from './cizim/tepe-kamera.js';
import { GolgeGorunum } from './cizim/golge-gorunum.js';
import { dusmanRengi } from './ajan/malzeme.js';
import { TAKIM as EFEKT_TAKIM, hex as efektRengi } from './yefekt/cekirdek.js';
import { ses } from './ses.js';
import { Hava } from './cizim/hava.js';
import { OyunIsinmasi } from './cizim/isinma-oyun.js';
import { hudProva, provaGerek } from './arayuz/hud-prova.js';
import { FirtinaGok } from './cizim/firtina-gok.js';
import { Dunya } from './sim/carpisma.js';
import * as V from './sim/harita-veri.js';
import { ADIM, HAREKET, ISABET, CAN } from './sim/ayar.js';
import { hareketDurumu, gozY } from './sim/hareket.js';
import { YetenekDunyasi } from './sim/yetenek/dunya.js';
import { haritaArayuzu } from './sim/yetenek/harita-bagla.js';
import { YETENEK_DUGME } from './sim/yetenek/girdi.js';
import { DURUM, YUVALAR, alinirMi, bosa } from './sim/yetenek/durum.js';
import { hareketYetenekKur } from './sim/yetenek/hareket-yetenek.js';
import { haritaHedefi } from './sim/yetenek/hedefleme.js';
import { baslangicRuhu } from './sim/yetenek/ruh.js';
import { HasarDefteri } from './sim/hasar-defteri.js';
import { DuvarArdi } from './arayuz/duvar-ardi.js';
import { YETENEKLER } from './sim/yetenek/kadro.js';
import { kosuyor, kayiyor } from './sim/yetenek/cakin.js';
import { oluyken } from './sim/yetenek/tutsu.js';
import { SILAHLAR, silahDurumu, silahAdim, mermiYolu, atisCoz, hasarBul, kalkanTak, kalkanAdim, yuruHizi, vurulmaYavasi } from './sim/silah.js';
import { silahKoy, silahBirak, yerAdim, yerdeBul, yerdenAl, kendiligindenAl } from './sim/envanter.js';
import { hesapKur, alimAdim, alimAcik, KREDI } from './sim/ekonomi.js';
import { kuklaKur, kuklaAdim, kuklaTasi, kuklaDogur } from './sim/kukla.js';
import { Mac, BICAK_ACI, BICAK_PAY } from './sim/mac.js';
import { girdi as girdiYap, yon, DUGME } from './sim/girdi.js';
import { GUNES } from './cizim/gokyuzu.js';
import { ayar, tusYaz } from './arayuz/ayarlar.js';
import { Girdi } from './arayuz/girdi-oku.js';
import { Hud } from './arayuz/hud.js';
import { Menu } from './arayuz/menu.js';
import { Alim } from './arayuz/alim.js';
import { EkranEfekt } from './arayuz/ekran-efekt.js';
import { RauntHud, NOVA } from './arayuz/raunt-hud.js';
import { RauntGorsel } from './cizim/raunt-gorsel.js';
import { skinBul } from './veri/skinler.js';
import { Konusma } from './ses/konusma.js';
import { Anlatici, OZEL_SOZ } from './ses/anlat.js';
import { adimSesi, bipPerde, engelPayi, hasarSesleri, inisSesi, oldurmeSesleri } from './ses/kural.js';
import { KalkanIzi, KameraTepki, hostOnayi, kalpAtisi, onayGeri } from './arayuz/vurus-geri.js';
import { Altyazi } from './arayuz/altyazi.js';
import { vitrinliSecim } from './arayuz/vitrinli-secim.js';
import { KAPI_RENK, KapiGorsel } from './cizim/kapi-gorsel.js';
import { KapiIsareti } from './arayuz/kapi-isaret.js';
import { kapiKaynagiKoy } from './arayuz/harita2d.js';
import { KAPI, basilir, dugmeYakin } from './sim/kapi.js';

export const OYUN_ADI = 'Rasat'; // oyunun adı yalnız burada
const P = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), tuval = $('#tuval'), govde = document.body;
document.title = OYUN_ADI; $('#yukle h1').textContent = OYUN_ADI;
const ilerleme = (f, t) => { $('#yukle i').style.transform = 'scaleX(' + f + ')'; if (t) $('#yukle p').textContent = t; };

if (P.get('kapideneme') === '1') { const q = await import('./sim/haritalar/kapi-deneme.js'); V.kapiDenemesi(q.DENEME_HARITA, q.DENEME_KAPILAR, true); V.haritaSec(q.DENEME_HARITA); } else // düğmeli kapı denemesi: menüde görünmez
V.haritaSec(P.get('harita')); // ?harita=iskele | kirikay (bilinmeyen: varsayılan)
const t0 = performance.now(), sahne = new Sahne(tuval), dunya = new Dunya(V.carpismaParcalari());
let harita = null, hava = null, temaS = null; // etkin haritanın görüntüsü, havası, teması
async function haritaCiz() { const yeni = await haritaGorseli(ilerleme); if (harita) { haritaYokEt(harita); hava.yokEt(); } harita = yeni; temaS = tema(V.KIMLIK); sahne.temaUygula(temaS); sahne.dunya.add(harita); sahne.hucreler = harita.children.filter((m) => m.material === harita.userData.malz); sahne.golgeYenile(); hava = new Hava(sahne, dunya, harita.userData.isiklar, () => ses.gurle(), temaS.hava); ses.ortamSec(temaS.ses); }
await haritaCiz();
siluetKur(sahne.r); const elde = new Elde(sahne.on), hud = new Hud($('#hud')), ekran = new EkranEfekt($('#efektler'), tuval);
let hesap = null; const yer = [], disOlay = []; // yer: yerdeki silahlar · disOlay: adım dışında (menü, G, F) doğan sim olayları
let durum = 'menu', d, w, oyuncu, seq = 0, birikim = 0, onceki = {}, zaman = 0, kareNo = 0, sure = 0;
const ist = { oldurme: 0, atis: 0, isabet: 0, kafa: 0, hasar: 0 };
const tepki = new KameraTepki(), kalkanIz = new KalkanIzi(); let kalGor = 0, kalpT = 0, adimK = 0; // vuruş hissi: kamera tepkisi, konukta kalkan izi, son karedeki kendi kalkanım, kalp atışı, karede işlenen adımın sırası
let sonTepme = 0, sonTepmeE = '';
const kam = sahne.kam, tepme = [0, 0], _v = new THREE.Vector3(), _u = new THREE.Vector3();
const dinle = () => ({ x: kam.position.x, y: kam.position.y, z: kam.position.z, yaw: kam.rotation.y });
const efekt = new Efektler(sahne.dunya, dunya, (tip, o) => { if (tip === 'isabet') ses.yerde('sekme_' + ({ siva: 'siva', ahsap: 'ahsap', metal: 'metal', cakil: 'siva' }[o.malz] || 'tas'), o.p, dinle(), { guc: 0.5, oyna: 0.12 }, dunya); if (tip === 'kovan') ses.yerde(SILAHLAR[w?.elde]?.sinif === 'pompali' || w?.elde === 'sihap' ? 'kovanFisek' : 'kovan', o.p, dinle(), { guc: 0.2, oyna: 0.08, perde: (o.malz === 'ahsap' ? 0.8 : 1) * ({ nisanci: 0.72, agir: 0.8, tufek: 0.88 }[SILAHLAR[w?.elde]?.sinif] || 1) }); });
// konuşma ve altyazı: metinler veri/replikler.js, hangi olayda ne söyleneceği ses/anlat.js
const altyazi = new Altyazi(), konusma = new Konusma({ ses, altyazi: (q) => altyazi.goster(q), ayar: () => ({ ana: ayar.sesAna, konusma: ayar.sesKonusma, okuma: ayar.sesOkuma }) }), anlat = new Anlatici(konusma);
yses.engel = (p) => engelPayi([kam.position.x, kam.position.y, kam.position.z], [p[0], p[1] + 0.8, p[2]], (a, b) => dunya.goruyor(a, b)) > 0.7;

// --- antrenman kuklaları
const kuklalar = kuklaKur(V.KUKLALAR, dunya); 
// --- yetenek dünyası: oyuncu 1 (takım 'dost'), kuklalar 2.. ('dusman'). Can, kalkan ve etkilerin tek kaynağı sim kaydıdır.
let isinma = null, yukluyor = false; // ısınma: ilk kullanım işleri menüde ve yükleme perdesinde yapılır (cizim/isinma-oyun.js)
function dusmanVurgusu() { EFEKT_TAKIM.dusman.splice(0, 3, ...efektRengi(dusmanRengi(ayar.dusmanRenk))); } // Ayarlar > Genel: düşman kenar ışığı ve efektlerin rakip rengi
dusmanVurgusu();
const BEN = 1, KARAKTERLER = KADRO.map((k) => k.kimlik); let karakter = KARAKTERLER.includes(P.get('k')) ? P.get('k') : 'poyraz', yetenekSinirsiz = false, ekBit = 0;
const yd = new YetenekDunyasi({ harita: dunya, ...haritaArayuzu(V), tohum: 20261223 });
const ORTAK = ['can', 'kalkan', 'kalkanTur', 'havuz', 'yenilenT'], esle = (k, o) => { for (const a of ORTAK) { const v = k[a]; if (v !== undefined) o[a] = v; Object.defineProperty(k, a, { get: () => o[a], set: (q) => { o[a] = q; }, enumerable: true, configurable: true }); } return k; };
// Maç: mac doluysa 'kisiler' 9 bottur (no 2-10), antrenmanda 16 kukladır (no 2-17)
let mac = null, macSecim = null, kisiler = kuklalar, izlenen = null, gosterilen = null, novaT = 0, macSonT = 0, haritaNok = [];
const rhud = new RauntHud($('#hud'), hud), KILITSIZ = P.has('oyna') || P.has('hizlimac'); let rgor = new RauntGorsel(sahne.dunya, V), kgor = new KapiGorsel(sahne.dunya, yd, { p: efekt.p, golge: () => sahne.golgeYenile() });
kapiKaynagiKoy(() => yd.kapilar); ses.duvarlar = () => (yd.kapilar.length ? yd.carp : null); // kapalı kapı sesi de boğar
const kipNo = (no) => kisiler[no - 2];
kuklalar.forEach((k, i) => { const h = hareketDurumu(k.x, k.y, k.z); h.comel = k.comel; k.o = yd.oyuncuEkle({ no: i + 2, takim: 'dusman', karakter: KARAKTERLER[(i + 1) % KARAKTERLER.length], h }); esle(k, k.o); k.g = new OyuncuGorseli(k.o.karakter, 'dusman', { silah: ['tufek', 'ufuk', 'gurup'][i % 3] }); sahne.dunya.add(k.g.kok); await0(i / kuklalar.length); });
function await0(f) { ilerleme(0.92 + f * 0.06, 'Karakterler hazırlanıyor'); }
let ben = yd.oyuncuEkle({ no: BEN, takim: 'dost', karakter }); const kopyalar = new Map(), yoldaslar = new Map(), tepeKam = new TepeKamera(sahne.dunya), firtinaGok = new FirtinaGok(sahne), birinci = new BirinciSahis(sahne.on, elde), hedefHarita = new HaritaHedef();
// Azman'ın kendi gövdesi: Gülle'de üçüncü şahıs kamerayla görünür; hostta misafir atışının vuruş kutularını verir. Öbür karakterlerde yoktur.
let benGovde = null, gulK = 0;
function govdem() { const hst = !!mac?.insan; /* host: misafirin mermisi benim de gerçek duruşuma göre sayılır */ if (benGovde && benGovde.kimlik !== ben.karakter) { benGovde.yokEt(); benGovde = null; } if (ben.karakter !== 'tebdil' && !hst) { benGovde?.yokEt(); benGovde = null; gulK = 0; } else if (!benGovde) { benGovde = new OyuncuGorseli(ben.karakter, 'dost', { silah: w?.elde || 'tufek' }); benGovde.hep = hst; benGovde.kok.visible = false; sahne.dunya.add(benGovde.kok); } return benGovde; }
const bag = new YetenekBagi({ sahne: sahne.dunya, r: sahne.r, kam, dunya: () => yd, ben: BEN, elYeri: (no) => { const g = kipNo(no)?.g; return g?.a?.kok.visible ? g.a.baglanti.avucL.getWorldPosition(new THREE.Vector3()).toArray() : null; } /* üçüncü şahısta sol avuç */, ajan: {
  kopyaEkle(o) { const g = new OyuncuGorseli(o.karakter, yd.oyuncu(o.sahip).takim); sahne.dunya.add(g.kok); kopyalar.set(o.kopya, g); }, kopyaSil(no) { kopyalar.get(no)?.yokEt(); kopyalar.delete(no); },
  yoldasEkle(o) { this.yoldasSil(o.yoldas); const g = new YoldasGorseli(o.karakter, bag.takim(o.sahip)); sahne.dunya.add(g.kok); yoldaslar.set(o.yoldas, g); }, yoldasSil(no) { yoldaslar.get(no)?.yokEt(); yoldaslar.delete(no); } } }); yefekt.isit(); birinci.sec(karakter); govdem(); isinma = new OyunIsinmasi({ sahne, yefekt, elde, skin: (ad) => ayar.skin[ad] }); isinma.taban(); isinma.eller(birinci.m, benGovde);
function tazele(o) { Object.assign(o, { canli: true, elde: null, etkiler: [], hy: hareketYetenekKur(), geri: null, ayna: null, dirildi: false, diriliyor: null, belirT: 0, gecici: 0, geciciT: 0, mezar: null, tepe: null, donma: null, kapiCan: undefined, kapiKir: 0, gorunmezdi: false, firsatT: 0, oluT: 0, borc: 0, hat: null, sonuclandi: false, pil: o.set?.pasif?.azami ?? o.pil, sonYer: { x: o.h.x, y: o.h.y, z: o.h.z } }); }
function yetenekDoldur() { for (const y of YUVALAR) { const s = ben.yuva[y], t = ben.set[y]; if (!s) continue; s.hak = t.hak || 0; s.puan = t.ulti || 0; s.bekleme = 0; if ([DURUM.BOSTA, DURUM.BEKLEME, DURUM.DEVRE_DISI].includes(s.durum)) bosa(s, t); } if (ben.set.pasif?.id === 'ruhHasadi') ben.ruh = 4; if (ben.set.pasif?.id === 'pil') { ben.pil = ben.set.pasif.azami; if (ben.hy.kos) ben.hy.kos.pil = ben.pil; } if (ben.hy.kp) { ben.hy.kp.can = ben.kapiCan = ben.set.E.can; ben.hy.kp.kir = 0; } if (yetenekSinirsiz && ben.set.pasif?.id === 'sonBuhur') ben.firsatT = ben.set.C.firsat; }
// Karakter değişince sim kaydı, model ve eller birlikte değişir
function karakterSec(kimlik) {
  if (!KARAKTERLER.includes(kimlik)) return false; karakter = kimlik; yd.temizle(); gorselTemizle();
  yd.oyuncular.delete(BEN); const eski = ben; ben = yd.oyuncuEkle({ no: BEN, takim: 'dost', karakter, h: d || hareketDurumu() }); ben.yaw = g.yaw; ben.pitch = g.pitch; if (w) ben.silah = w; if (oyuncu) { for (const a of ORTAK) ben[a] = eski[a]; ben.canli = ben.can > 0; esle(oyuncu, ben); } yetenekDoldur(); birinci.sec(karakter); govdem(); isinma?.eller(birinci.m, benGovde); alinanYet.C = alinanYet.Q = alinanYet.E = 0; return true;
}
const alinanYet = { C: 0, Q: 0, E: 0 };
// Satın alma: arayüz 'c' | 'q' | 'e' (yalnız ek hakkı satılanlar) ile çağırır; kredi ve hak burada düşer
function yetenekAl(yuva) {
  const y = String(yuva).toUpperCase(), s = ben.yuva[y], t = ben.set[y]; if (mac) return y === 'C' || y === 'Q' || y === 'E' ? mac.r.satinAl(BEN, 'yetenek', y) : { ok: false, neden: 'yok' }; if (!s || !alinirMi(y, t)) return { ok: false, neden: 'yok' }; if (!alimAcik(hesap, oyuncu)) return { ok: false, neden: 'kapali' }; if (s.hak >= t.hak) return { ok: false, neden: 'dolu' };
  const n = yd.satinAl(BEN, y, hesap.sinirsiz ? 1e9 : hesap.kredi); if (n === null) return { ok: false, neden: 'kredi' }; if (!hesap.sinirsiz) hesap.kredi = n; alinanYet[y]++; if (s.durum === DURUM.DEVRE_DISI) bosa(s, t); return { ok: true };
}
function yetenekSat(yuva) { const y = String(yuva).toUpperCase(), s = ben.yuva[y]; if (mac) return mac.r.geriSat(BEN, 'yetenek', y); if (!alinanYet[y] || !(s?.hak > 0)) return { ok: false, neden: 'yok' }; s.hak--; alinanYet[y]--; if (!hesap.sinirsiz) hesap.kredi = Math.min(KREDI.azami, hesap.kredi + ben.set[y].fiyat); if (s.durum === DURUM.BOSTA) bosa(s, ben.set[y]); return { ok: true }; }
const skinOf = (ad) => w?.gorunum?.[ad] || ayar.skin[ad]; // yerden alınan silah kendi görünümünü taşır
// Antrenmanda donanım ölünce korunur; yeni oyunda (sifir) baştan başlar
function dog(sifir = false) {
  if (sifir || !hesap) { w = null; yer.length = 0; hesap = hesapKur({ kredi: KREDI.azami, sinirsiz: ayar.krediSinirsiz, atesKurali: false }); }
  const kt = oyuncu && !sifir ? oyuncu.kalkanTur : 'gokdemir', eski = w; const n = V.DOGMA.saldiran[Math.floor(Math.random() * 5)], b = P.get('dog') ? P.get('dog').split(',').map(Number) : null; d = hareketDurumu(b ? b[0] : n.x, b ? b[1] : n.y, b ? b[2] : n.z); w = eski ? silahDurumu([1, 2, 3].map((i) => eski.yuva[i]).filter(Boolean)) : silahDurumu(); if (eski) w.gorunum = eski.gorunum; w.atisNo = eski ? eski.atisNo : Math.floor(Math.random() * 1e6); ben.silah = w; oyuncu = { ...CAN, aldi: 0, vurus: 0, kafa: 0, verdi: 0, seri: 0, seriT: 0 }; g.yaw = b ? b[3] || 0 : n.yaw; g.pitch = 0; onceki = { ...d, goz: gozY(d) }; ben.h = d; ben.yaw = g.yaw; ben.pitch = 0; tazele(ben); defter.sifirla(); ben.ruh = baslangicRuhu(ben); esle(oyuncu, ben); yetenekDoldur(); hedefHarita.kapat(); birinci.birak(); kalkanTak(oyuncu, kt); elde.sec(w.elde, skinOf(w.elde)); hud.oldun(null); ekran.kapa('olum'); ses.canlan(); }
const g = new Girdi(tuval, (a, basti) => {
  if (a === 'skor') { if (mac) rhud.tablo(basti, basti && macTablo()); else hud.tablo(basti, ist); } if (!basti) return;
  if (a === 'incele' && UZAKTAN.has(ben.set[ben.elde]?.tur)) golgeIste = !golgeIste; // Eşik E / Yas X hedeflerken: duvarların içinden bak
  if (a === 'harita') hud.buyukHarita(!hud.buyukAcik);
  else if (a === 'alim') { if (oyuncu.can > 0) alimAc(); }
  else if (a === 'birak') { if (oyuncu.can > 0 && !silahBirak(w, yer, d, g.yaw, disOlay)) { hud.uyari('Bıçak bırakılamaz.', 1.2); ses.cal('red', { guc: 0.4 }); } }
  else if (a === 'silah4' && mac) { if (ben.canli && !mac.r.spikeBirak(BEN)) { hud.uyari(NOVA + ' sende değil.', 1.2); ses.cal('red', { guc: 0.4 }); } }
  else if (a === 'kullan') { const o = oyuncu.can > 0 && !spikeYakin() && !dugmeYakin(yd, ben) && yerdeBul(yer, d, g.yaw); if (o && yerdenAl(w, yer, o, d, disOlay)) yakinAldi = true; }
  else if (a === 'sohbet') { if (mac?.ag?.arayuz) sohbetAc(mac.ag.arayuz); else { hud.uyari('Sohbet yalnız arkadaşlarla oynarken var.', 1.8); ses.cal('red', { guc: 0.4 }); } }
  else if (a === 'silah4') { hud.uyari(NOVA + ' yalnız maçta var.', 1.8); ses.cal('red', { guc: 0.4 }); }
});
g.menuYetenek = () => { if (!alimda) return false; alim.kapat(); return true; };
// F ile yakındaki silah alındıysa aynı basış uzaktan alma sayılmaz (yoksa ayağa düşen eski silah 1 sn sonra geri çekiliyordu)
let yakinAldi = false; const yakinSuz = (bit) => { if (!(bit & DUGME.kullan)) yakinAldi = false; return yakinAldi ? bit & ~DUGME.kullan : bit; };
// Maç içi sohbet kutusu: açıkken tuş, fare düğmesi ve tekerleği js/arayuz/sohbet.js yutar
function sohbetAc(s) { s.acilinca = () => { g.temizle(); escKilidi(true); }; s.kapaninca = (n) => { g.temizle(); escKilidi(false); if (n === 'kilit') hud.uyari('Oyuna dönmek için ekrana bir kez tıkla.', 3, true); }; s.ac(); }
// Tam ekranda Esc'yi oyuna verir (sohbet, yer seçme haritası): tuş fare kilidini düşürmeden yalnız o ekranı kapatır. Tam ekran değilse tarayıcı Esc'te kilidi bırakır.
let escBizde = false; const kilitTuslari = () => [...new Set(['KeyW', 'KeyT', 'KeyN', 'Tab', 'MetaLeft', 'ControlLeft', ...Object.values(ayar.tus).flat().filter((k) => k && !/^(Fare|Teker)/.test(k)), ...(escBizde ? ['Escape'] : [])])];
function escKilidi(a) { if (a === escBizde) return; escBizde = a; if (document.fullscreenElement && navigator.keyboard?.lock) navigator.keyboard.lock(kilitTuslari()).catch(() => { escBizde = false; }); }

const golgeG = new GolgeGorunum(), UZAKTAN = new Set(['golgeDumani', 'mezarCagrisi']); let golgeIste = false;
// --- alım menüsü: fare serbest kalır, oyun sürer; yürünür ama ateş edilemez
let alimda = false; const alimBaglam = () => ({ hesap, w, oyuncu, yer, d });
const alim = new Alim($('#alim'), { yetenekler: () => yetHud ? hudVeri() : null, yetenekAl, yetenekSat, baglam: alimBaglam, istekler: () => mac ? (mac.ozetler.dost.istekler || []).map((q) => ({ no: q.oyuncu, silah: q.silah, ben: q.oyuncu === BEN, ad: kipNo(q.oyuncu)?.ad || '', renk: q.oyuncu === BEN ? '#f2d28b' : KADRO.find((k) => k.kimlik === kipNo(q.oyuncu)?.kimlik)?.renk })) : null, iste: (ad) => mac.silahIste(ad), ver: (no) => mac.silahVer(no), olaylar: disOlay, cal: (ad) => ses.cal(ad, { guc: 0.5, oyna: 0.01 }), uyari: (t) => hud.uyari(t, 2), ayarlar() { durakla(); menu.ayarlar(); }, cagri: (tip, yazi) => { hud.uyari('Takıma: ' + yazi, 1.8); ses.cal('telsiz', { guc: 0.4 }); }, kapandi() { alimda = false; g.menuKipi(false); govde.classList.remove('alimda'); if (durum === 'oyun' && !KILITSIZ) kilitle(); } });
function alimAc() { alimda = true; if (!alim.ac()) { alimda = false; return; } g.menuKipi(true); govde.classList.add('alimda'); if (document.pointerLockElement) document.exitPointerLock(); }

// --- giriş / çıkış
let korumali = false, fareKipi = '';
// Fare kilidi: ham hareket desteklenmezse yedeğe düşer; kilit yoksa oyunda ilk tık yeniden dener
async function kilitle() { for (const o of ayar.hamFare ? [{ unadjustedMovement: true }, undefined] : [undefined]) { try { await tuval.requestPointerLock(o); R.kilit = 'tamam'; fareKipi = o ? 'ham' : 'normal'; return true; } catch (e) { R.kilit = e.name + ': ' + e.message; } } return false; }
addEventListener('mousedown', () => { if (durum === 'oyun' && !alimda && !document.pointerLockElement && !KILITSIZ) kilitle(); });
async function oyunaGir() {
  ses.basla(); yses.basla(ses.baglanti()); if (durum === 'menu') { if (macSecim) return macaGir(); const ilkK = kilitle(); await haritaBekle(istenen); await ilkK; dog(true); Object.assign(ist, { oldurme: 0, atis: 0, isabet: 0, kafa: 0, hasar: 0 }); sure = 0; }
  const ilk = kilitle(); // tıklama izni düşmeden önce iste
  if (ayar.tamEkran && !document.fullscreenElement) { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* reddedildi */ } }
  korumali = false; if (document.fullscreenElement && navigator.keyboard?.lock) { try { await navigator.keyboard.lock(kilitTuslari()); korumali = true; } catch { /* desteklenmiyor */ } }
  // Tam ekranda tarayıcı Ctrl+W'yi önce sayfaya verir (preventDefault yeter); klavye kilidi ek güvencedir
  let kilit = await ilk && !!document.pointerLockElement; if (!kilit) { await new Promise((f) => setTimeout(f, 250)); kilit = await kilitle(); } if (!isinma.bos || provaGerek()) { rhud.yukleniyor(true); try { await isinmaBekle(6000); } catch (e) { rhud.yukleniyor(false); throw e; } } basla(); await perdeKaldir(); for (const ms of [450, 700]) { if (kilit) break; await new Promise((f) => setTimeout(f, ms)); if (durum !== 'oyun' || alimda) break; kilit = !!document.pointerLockElement || await kilitle(); } if (!kilit && durum === 'oyun' && !document.pointerLockElement) hud.uyari('Fare kilitlenemedi. Bakmak için ekrana bir kez tıkla.', 6, true); else if (!korumali && !document.fullscreenElement) hud.uyari('Tam ekran koruması yok: Ctrl+W sekmeyi kapatabilir. Çömelmek için ' + tusYaz(ayar.tus.comel[1] || ayar.tus.comel[0]) + ' tuşunu kullan.', 7, true);
}
function basla() { durum = 'oyun'; g.acik = true; g.temizle(); hud.yenile(); govde.className = 'oyunda'; birikim = 0; }
function durakla() { if (durum !== 'oyun') return; mac?.ag?.arayuz?.kapatKutu('evre'); konusma.sus(); rhud.tablo(false); durum = 'durak'; alim.kapat(); g.acik = false; g.temizle(); hud.tablo(false); govde.className = 'oyunda menude durakta'; menu.durak(); }
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && durum === 'oyun' && !alimda && !KILITSIZ && !mac?.ag?.arayuz?.acik && !haritaVazgec()) durakla(); });
addEventListener('beforeunload', (e) => { if (durum === 'oyun' && document.pointerLockElement) { e.preventDefault(); e.returnValue = ''; } });

// --- koleksiyon önizlemesi
const vitrin = new THREE.Scene(), vKam = new THREE.PerspectiveCamera(32, 1, 0.01, 20), vKok = new THREE.Group(); vitrin.environment = sahne.ortam; vitrin.add(vKok); { const a = new THREE.DirectionalLight('#ffe6c4', 3), b = new THREE.DirectionalLight('#7fc8ff', 1.6); a.position.set(1.4, 2, 2); b.position.set(-2, 0.5, -1.5); vitrin.add(a, b); }
const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { r: { value: new THREE.Color() }, e: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 r; uniform float e; void main(){ vec2 p=vec2(v.x*e,v.y+.05); float d=length(p*vec2(.62,1.)); vec3 c=mix(vec3(.18,.30,.35)+r*.16,vec3(.05,.09,.11),smoothstep(0.,1.25,d)); float a=abs(d-.78), h=0.; for(int i=0;i<4;i++){ float k=.34+float(i)*.2; h+=smoothstep(.0035,.0,abs(d-k))*.10; } float t=atan(p.y,p.x*.62); h+=smoothstep(.985,1.,cos(t*36.))*step(.74,d)*step(d,.78)*.12; gl_FragColor=vec4(c+h*vec3(.9,.75,.45),1.); }' })); fon.frustumCulled = false; fon.renderOrder = -10; vitrin.add(fon);
let vD = [0.55, 0.12], vM = null, vAlev = 0;
const menu = new Menu($('#menu'), { ad: OYUN_ADI, oyna: () => { macSecim = null; return P.has('k') ? oyunaGir() : karakterEkrani(oyunaGir); }, harita: () => istenen, haritaSec: (k) => haritaIste(k), mac: (sec) => { macSecim = sec; return karakterEkrani(oyunaGir); }, arkadas: lobiyeGit, cikisYazi: () => (!mac?.ag ? '' : mac.istemci ? 'Maçtan ayrıl (odadan çıkarsın)' : 'Maçı bitir, lobiye dön'), ag: () => (!mac?.ag ? null : mac.istemci ? 'misafir' : 'host'), devam: oyunaGir, ajanDegis: () => (mac ? null : () => karakterEkrani(oyunaGir)), anaMenu() { if (mac?.ag) return agdanCik(); macBitir(); durum = 'menu'; govde.className = 'menude'; if (document.fullscreenElement) document.exitFullscreen(); menu.ana(); }, fareKipi: () => fareKipi, tik() { ses.basla(); ses.cal('dugme', { guc: 0.4 }); }, degisti() { dusmanVurgusu(); efekt.izKalin = { kapali: 0, ince: 0.5, belirgin: 1 }[ayar.izKip] ?? 1; tepki.guc = ayar.sarsinti; if (!ayar.isabetNokta) efekt.noktaSil(); govde.classList.toggle('yazili', !!ayar.yaziliBildirim); hud.yenile(); ses.ayarla({ ana: ayar.sesAna, efekt: ayar.sesEfekt, ortam: ayar.sesOrtam, ayak: ayar.sesAyak, konusma: ayar.sesKonusma, vurus: ayar.sesVurus, hrtf: ayar.sesHrtf }); yses.ayarla(0.6); yses.hrtf = ayar.sesHrtf; altyazi.acik = ayar.altyazi; if (!ayar.altyazi) altyazi.goster(null); sahne.r.toneMappingExposure = (sahne.pozTaban || 1.15) * ayar.parlaklik; kam.fov = ayar.fov; kam.updateProjectionMatrix(); },
  koleksiyon(a) { if (a) { if (durum !== 'kol') { this.don = durum; durum = 'kol'; govde.className = 'menude'; } } else { durum = this.don; if (vM) vKok.remove(vM.kok); vM = null; elde.m = null; if (w) elde.sec(w.elde, skinOf(w.elde)); govde.className = durum === 'durak' ? 'oyunda menude durakta' : 'menude'; } },
  onizle(a, s) { const m = silahModeli(a, s); if (vM && vM !== m) vKok.remove(vM.kok); vM = m; modelSifirla(m).kok.visible = true; vKok.add(m.kok); m.kok.position.set(0, 0, 0); m.kok.rotation.set(0, 0, 0); const c = new THREE.Vector3(); vKok.position.set(0, 0, 0); vKok.rotation.set(0, 0, 0); vKok.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(m.govde).union(new THREE.Box3().setFromObject(m.surgu)); q.getCenter(c); m.kok.position.sub(c); fon.material.uniforms.r.value.set(m.skin.alev); const u = q.max.z - q.min.z; vKam.userData.u = Math.max(u * 1.12 + 0.26, (q.max.y - q.min.y) * 2.6); },
  dondur(x, y) { vD[0] += x * 0.008; vD[1] = Math.max(-1.2, Math.min(1.2, vD[1] + y * 0.006)); }, deneAtis(a, s) { const k = skinBul(s); if (SILAHLAR[a].yakin) ses.cal('savur', { guc: 0.7 }); else { ses.atis(a, k.ses); if (SILAHLAR[a].surguSure) ses.el(a, SILAHLAR[a].tur === 'pompa' ? 'pompa' : 'surgu', { guc: 0.5, gecikme: 0.12 }); } vAlev = 1; } });

// --- arayüz modülleri (öbür katman yazıyor; yoksa oyun onlarsız çalışır)
let yetHud = null; const secim = vitrinliSecim(async () => new (await import('./cizim/secim-vitrin.js')).SecimVitrin(sahne.r, sahne.ortam)); try { const m = await import('./arayuz/yetenek-hud.js'); yetHud = { hud: m.yetenekHudKur(), veri: m.yetenekVerisi }; } catch (e) { console.warn('Yetenek HUD yok:', e.message); }
async function karakterEkrani(sonra) { try { await secim.ac({ kadro: KADRO, secili: karakter, onSec: (k) => { karakterSec(k); konusma.karakter(k, 'secim', { ad: KADRO.find((q) => q.kimlik === k)?.ad, zorla: true }); sonra?.(); }, onVazgec() {} }); return true; } catch (e) { console.warn('Karakter seçimi yok:', e.message); sonra?.(); return false; } }

// --- olaylar
const izdus = (p) => { _u.set(...p).project(kam); return _u.z > 1 ? null : [_u.x * innerWidth / 2, -_u.y * innerHeight / 2]; };
let namluP = [0, 0, 0]; const nokta = document.createElement('div'); nokta.id = 'nisanNokta'; $('#hud').append(nokta); // nişan gözündeki ışıklı nokta
const defter = new HasarDefteri(BEN); // verilen / alınan gerçek hasar: yalnız 'hasar' olaylarından (ağda hosttan) dolar, vur() saymaz
function defterIsle(l) { for (const q of defter.isle(l, (no) => kipNo(no)?.o.takim !== ben.takim)) { const k = kipNo(q.no); ist.hasar += Math.round(q.n); if (k) hud.hasarSayisi([k.x, k.y + { kafa: 1.85, bacak: 0.8 }[q.bolge] || k.y + 1.45, k.z], Math.round(q.n), q.bolge || 'govde', q.kalkan); } }
function vur(k, bolge, n, nokta, v, silah, duvar) {
  if (k.can <= 0 || (mac && !mac.r.hasarAcik)) return; const uzak = Math.hypot(k.x - d.x, k.z - d.z), kafa = bolge === 'kafa', guc = kafa ? 1.5 : { pompali: 1.3, nisanci: 1.4, agir: 1.1 }[SILAHLAR[silah]?.sinif] || 1;
  if (yd.carpanlar(k.o.no).hasarAlmaz || yd.kafaDisi({ tur: 'silah', bolge })) { efekt.dokunulmaz(nokta, v, uzak); ses.cal('sekme_metal', { guc: 0.5, perde: 1.7, kanal: 'vurus' }); k.g.simge?.dokunulmaz(); return; } // gri sekme + tınk + kalkan simgesi: mermi işlemedi
  if (mac) mac.sonVurus.set(k.o.no, { kaynak: BEN, silah, kafa, duvar, v }); const vardi = k.kalkan > 0; k.son = { silah, kafa, duvar, v }; let r = { oldu: false, kirildi: false };
  if (!mac?.istemci) { for (const q of [].concat(n)) { if (k.can <= 0) break; const e = yd.hasarUygula(k.o.no, q, { kaynak: BEN, tur: 'silah', bolge }); r = { oldu: e.oldu, kirildi: vardi && k.kalkan <= 0 }; } if (!mac) k.o.h.yavasT = Math.max(k.o.h.yavasT || 0, vurulmaYavasi(silah, uzak, duvar)); } // n: tek hasar ya da saçma listesi
  efekt.hedefIsabet(nokta, v, bolge, { kalkan: vardi, kirildi: r.kirildi, kan: ayar.kan, uzak, h: r.oldu ? [0, 0] : [k.vx || 0, k.vz || 0] }); if (!r.oldu) k.g.vuruldu(k, v, guc, { bolge, kalkan: vardi });
  if (!mac?.istemci) onayla(k, { bolge, kalkan: vardi, ...r }); // konuk: ses, işaret ve sayaç hostun 'hasar' olayını bekler (macAdim); görüntü anında
}
function onayla(k, q) { // gerçekten uygulanmış isabet
  k.sayac = (k.sayac || 0) + 1; const kafa = q.bolge === 'kafa', a = onayGeri(q); if (q.oldu) { R.sonOlum = { n: k.sayac, silah: k.son?.silah, ad: k.ad, tur: k.tur, uzak: Math.hypot(k.x - d.x, k.z - d.z), kafa }; k.sayac = 0; } ist.isabet++; ist.kafa += kafa;
  ses.liste(a.ses); ses.onemli(...a.kis); hud.isaret(a.isaret);
}
function kuklaOldu(k, tur) { // silah ya da yetenek: ölümün tek işleyicisi
  const s = tur === 'silah' ? k.son : null, silah = s ? s.silah : 'bicak', sk = skinBul(skinOf(s ? silah : w.elde) || 'nobetci'), kafa = !!s?.kafa, v = s?.v || null; k.o.sonYer = { x: k.x, y: k.y, z: k.z };
  { ist.oldurme++; if (!mac) { const sb = $('#hud .skor.biz'); (sb.querySelector('b') || sb).textContent = ist.oldurme; } oyuncu.seri = mac || oyuncu.seriT > 0 ? oyuncu.seri + 1 : 1; /* maçta seri raunt boyudur, antrenmanda 12 sn */ oyuncu.seriT = 12; k.bekle = 3.4; k.g.ol(k, v, ayar.ceset, { kafa, guc: { pompali: 1, nisanci: 1, agir: 0.75 }[SILAHLAR[silah]?.sinif] ?? 0.5 }); efekt.olum([k.x, k.y + 1.05, k.z], sk.les, v ? [v[0], 0, v[2]] : [0, 0, 0]); ses.liste(oldurmeSesleri({ seri: oyuncu.seri, kafa, silindi: mac ? oyuncu.seri >= 5 : oyuncu.seri === 5 })); ses.yerde('olumDusman', [k.x, k.y + 0.6, k.z], dinle(), { guc: 0.55 }, dunya); if (!mac) konusma.karakter(karakter, 'oldurme', { ad: 'Sen' }); hud.rozet(oyuncu.seri, { kafa, renk: sk.alev }); hud.les({ olduren: 'Sen', olen: k.ad, silah: s ? silah : null, yazi: s ? '' : turAdi(tur), kafa, duvar: s?.duvar, ben: true, renk: sk.alev }); if (!s) hud.isaret('oldu'); }
}
let sonVuran = {}; const turAdi = (t) => (t === 'yoldas' ? 'Küçük Yoldaş' : t === 'kulBorcu' ? 'Kül borcu' : t === 'yukSicrama' ? 'Statik Yük' : YETENEKLER[t]?.ad || 'Yetenek');
function hasarAl(n, q) { if (oyuncu.can <= 0 || !n) return; sonVuran = q; yd.hasarUygula(BEN, n, { kaynak: q.no || 0, tur: q.x === undefined ? 'dusme' : 'silah', bolge: q.kafa ? 'kafa' : 'govde', zirhsiz: q.x === undefined }); }
function hasarGoster(n, { x, z, ad = 'Düşme', silah = 'tufek', kafa = false, duvar = false }) { // sim 'hasar' olayından
  oyuncu.aldi += n; oyuncu.vurus++; oyuncu.kafa += kafa; const kal = oyuncu.kalkan, kalkan = kalGor > 0 || kal > 0, kirildi = kalGor > 0 && kal <= 0, yon = x === undefined ? 0 : Math.atan2(-(x - d.x), -(z - d.z)) - g.yaw; kalGor = kal;
  ekran.k.hasar.classList.toggle('kal', kalkan && !kirildi); ekran.ac('hasar', 0.7, Math.min(1, 0.35 + n / 70)); tepki.vuruldum(yon, n, { kafa, kalkan }); elde.vuruldum(yon, Math.min(1.4, 0.4 + n / 80) * (kalkan ? 0.6 : 1)); if (kafa || n >= 60) ses.sars(0.5);
  if (x !== undefined) { hud.hasarYonu(x, z); d.yavasT = Math.max(d.yavasT, vurulmaYavasi(silah, Math.hypot(x - d.x, z - d.z), duvar)); } ses.liste(hasarSesleri({ kafa, kalkan, kirildi, miktar: n }));
}
function oldum({ ad = 'Düşme', silah = 'tufek', kafa = false, yazi, no = 0 }) {
  { alim.kapat(); hedefHarita.kapat(); birinci.birak(); oyuncu.dogus = 4; ekran.ac('olum', 60); hud.oldun({ kim: ad, silah, ...defter.ozet(no), adlar: (q) => kipNo(q)?.ad, yazi, alt: mac ? (yd.hile.yeniden ? 'Birazdan yeniden doğacaksın' : 'Raunt sonuna dek takımını izle') : undefined }); hud.les({ olduren: ad, olen: 'Sen', silah: yazi ? null : silah, yazi: yazi === ad ? '' : yazi, kafa, renk: '#ff5347' }); ses.oldum(); }
}
const IZ_KALIN = (a) => ({ pompali: 0.6, nisanci: 1.6, agir: 1.15, tabanca: 0.9 }[SILAHLAR[a].sinif] || 1) * (SILAHLAR[a].susturucu ? 0.75 : 1) * (a === 'kehkesan' ? 2.1 : 1); // mermi izinin kalınlığı; Kehkeşan: iri mermi
const KOVANSIZ = new Set(['sihap', 'zuhal']); // kovan dolumda çıkar
function kovanAt() { const sag = [Math.cos(g.yaw), -Math.sin(g.yaw)]; elde.kovanDunya(kam, _v); efekt.kovanAt(_v.toArray(), [sag[0] * (1.6 + Math.random()) + d.vx, 1.6 + Math.random() * 0.8, sag[1] * (1.6 + Math.random()) + d.vz]); }
const bekle = (sn, f) => { zamanli.push([sn, f]); }, zamanli = []; // sim adımıyla ilerleyen gecikmeli ses ve efekt
// Siper'in kapısına değen mermi: kıymık + demir perçinden kıvılcım. Kapı yerinden oynadığı için delik izi bırakmaz
// Düğmeli kapı (kepenk): ses, titreşim ve parçacık; durum js/sim/kapi.js'te, görüntü cizim/kapi-gorsel.js'te
const kapiSes = new Map(); // kapı no -> süren hareket sesi
function kapiOlayi(o) {
  kgor.olay(o); const p = [o.x, o.y, o.z], k = yd.kapilar.find((q) => q.no === o.kapi), cal = (ad, guc, ek, y = p) => ses.yerde(ad, y, dinle(), { guc, oyna: 0.02, ...ek }, dunya), sars = (g, r = 12) => { const u = Math.hypot(o.x - kam.position.x, o.y - kam.position.y, o.z - kam.position.z); if (u < r) ekran.sarsinti(g * (1 - u / r)); }, sus = () => { kapiSes.get(o.kapi)?.dur(0.06); kapiSes.delete(o.kapi); };
  switch (o.tip) {
    case 'kepenkHareket': { const b = k?.dugmeler[o.dugme]; if (b) cal('kepenkBas', 0.75, {}, [b.x, b.y, b.z]); sus(); kapiSes.set(o.kapi, cal(o.kapaniyor ? 'kepenkIn' : 'kepenkKalk', 0.95, { oyna: 0, perde: KAPI.sure / (k?.sure || KAPI.sure) })); break; }
    case 'kepenkDurdu': kapiSes.delete(o.kapi); cal('kepenkVur', o.kapali ? 1 : 0.4, { perde: o.kapali ? 1 : 1.3 }); if (o.kapali) sars(0.12); break;
    case 'kepenkTakildi': sus(); cal('kepenkTak', 0.95); kapiSes.set(o.kapi, cal('kepenkKalk', 0.8, { oyna: 0, gecikme: 0.12 })); break;
    case 'kepenkVuruldu': cal('kepenkEz', 0.85); break;
    case 'kepenkKirildi': sus(); cal('kepenkKir', 1); sars(0.3, 18); break;
    case 'kepenkRed': cal('kepenkRed', 0.6); if (Math.hypot(o.x - d.x, o.z - d.z) < KAPI.menzil) kapiIsaret.ret(); break;
  }
}
function kepenkIsabet(p, sesli = true) { const n = [p.duvar.nx, p.duvar.ny, p.duvar.nz]; efekt.kivilcim(p.b, n, 7, '#ffd58a', 4); efekt.p.at({ x: p.b[0], y: p.b[1], z: p.b[2], omur: 0.07, boy: 0.14, boy2: 0.3, tur: 3, renk: '#fff0c8' }); if (sesli) ses.yerde('sekme_metal', p.b, dinle(), { guc: 0.5, oyna: 0.12 }, dunya); } // delik izi konmaz: levha hareket eder
function kapiIsabet(p) { const n = [p.duvar.nx, p.duvar.ny, p.duvar.nz]; bag.kapiVur(p.b, n); }
const YEREL_OLAY = new Set(['kosuBasladi', 'kosuBitti', 'kaymaBasladi', 'ipTakildi', 'ipKoptu', 'ipBos', 'duvaraAsildi', 'duvardanSicradi', 'kazanDoldu', 'kazanKalkti', 'kazanSustu', 'kazanBos', 'kapiKalkti', 'kapiIndi', 'kapiYok']), kordonKes = (a, b, v, pay = 0, atis) => { if (!mac || mac.r.hasarAcik) yd.kordonKes(a, v, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ben.takim, pay, atis); }; // Sarkaç'ın kordonunu keser
function olayIsle(o) {
  if (YEREL_OLAY.has(o.tip)) { bag.yerel(o); return; } // Çakın'ın koşusu, Sarkaç'ın kordonu: kendi hareketim aynı adımda görünür ve duyulur (ağda da bekletilmez)
  const s = SILAHLAR[w.elde], sk = skinBul(skinOf(w.elde));
  if (o.tip === 'atis') {
    ist.atis++; mac?.atisSesi(ben, o.silah, o); const goz = [d.x, gozY(d), d.z], izK2 = IZ_KALIN(o.silah), alevG = SILAHLAR[o.silah].susturucu ? 0.25 : 1, cal = () => { elde.atis(w.nisan); ses.atis(o.silah, sk.ses, adimK * ADIM); tepki.atis(s.sinif, o.silah === 'zenit' ? 1.6 : 1); efekt.namluIsigi(namluP, sk.alev, alevG); }; cal(); if (o.ikincil) for (let i = 1; i < o.sacmalar.length; i++) kovanAt(); /* sağ tık: mermiler aynı anda çıkar */ const y = atisCoz(yd.takimGozu(ben.takim), [d.x, gozY(d), d.z], o, hedefler(), (a, v, u) => yd.isinNesne(a, v, u, ben.takim)), v0 = y.yollar[0].v; ekran.sarsinti(o.silah === 'zenit' ? 0.3 : { pompali: 0.12, nisanci: 0.13, agir: 0.035 }[s.sinif] || 0.03); if (s.sacma > 1) ekran.sarsinti(0.05);
    const agAtisi={sarjor:s.sarjor,vurulan:new Set()};
    y.yollar.forEach((q, j) => q.parcalar.forEach((p, i) => { kordonKes(p.a, p.b, q.v,0,agAtisi); efekt.mermiIzi(i ? p.a : namluP, p.b, sk.iz, i ? { kalin: izK2 } : { kalin: izK2, goz, v: q.v }); if (ayar.isabetNokta) efekt.nokta(p.b, sk.iz); if (p.duvar?.parca.alan) { yd.parcaHasar(p.duvar.parca, hasarBul(o.silah, Math.hypot(p.b[0] - d.x, p.b[2] - d.z), 'govde')); if (p.duvar.parca.m === 'kapi') kapiIsabet(p); else if (p.duvar.parca.m === 'kepenk') kepenkIsabet(p, j < 2); else efekt.kivilcim(p.b, [p.duvar.nx, p.duvar.ny, p.duvar.nz], 7, '#9ff3ea', 4); } else if (p.duvar) efekt.yuzeyIsabet(p.b, [p.duvar.nx, p.duvar.ny, p.duvar.nz], p.duvar.parca.m, i === 0 && j < 2); if (p.cikis) efekt.yuzeyIsabet(p.cikis.nokta, p.cikis.n, p.duvar.parca.m, false); }));
    efekt.namluDumani(namluP, v0, sk.alev); if (s.sinif === 'pompali' || s.sinif === 'nisanci') for (let i = 0; i < 3; i++) efekt.namluDumani(namluP, v0.map((q) => q * (0.4 + i * 0.4)), sk.alev); if (!s.surguSure && !KOVANSIZ.has(o.silah)) kovanAt();
    for (const n of y.nesneler) { yd.nesneHasar(n.no, n.hasar, BEN); efekt.kivilcim(n.nokta, [0, 1, 0], 8, '#ffe6b0', 4); ses.cal('vurKalkan', { guc: 0.35 }); }
    for (const q of y.isabetler) vur(q.hedef, q.bolge, q.liste, q.nokta, q.v, o.silah, q.delik);
  } else if (o.tip === 'savur') { elde.savur(o.agir, o.no); birinci.pence(); benGovde?.pence(o.agir, o.no, false); ses.cal('savur', { guc: 0.6, perde: (o.agir ? 0.8 : 1.05) * (bicimi(ben) ? 0.72 : 1) }); }
  else if (o.tip === 'savurVurus') { // üç ışınla geniş savurma
    const goz = [d.x, gozY(d), d.z]; for (const f of BICAK_ACI) { const y = mermiYolu(yd.carp, goz, o.yaw + f, o.pitch, [], o.menzil); kordonKes(goz, y.parcalar[0].b, y.v, BICAK_PAY); } let en = null; const hl = hedefler(); { const v = yon(o.yaw, o.pitch), n = yd.isinNesne(goz, v, o.menzil, ben.takim); if (n) yd.nesneHasar(n.no, o.hasar, BEN); } for (const f of [0, 0.16, -0.16, 0.3, -0.3]) { const y = mermiYolu(yd.takimGozu(ben.takim), goz, o.yaw + f, o.pitch, hl, o.menzil), p = y.parcalar[0]; if (y.isabet && !y.isabet.delik) { en = { y, q: y.isabet }; break; } if (f === 0 && p.duvar) en = { y, p }; }
    if (en?.q) { const k = en.q.hedef, arka = Math.cos(k.yaw - g.yaw) > 0.5; ses.cal('bicakVur', { guc: 0.8 }); elde.isabet?.(false); vur(k, en.q.bolge === 'kafa' ? 'govde' : en.q.bolge, o.hasar * (arka ? 2 : 1), en.q.nokta, en.y.v, 'bicak'); } else if (en?.p) { const n = en.p.duvar; if (n.parca.alan) yd.parcaHasar(n.parca, o.hasar); if (n.parca.m === 'kepenk') kepenkIsabet(en.p, false); else efekt.yuzeyIsabet(en.p.b, [n.nx, n.ny, n.nz], n.parca.m, false); efekt.kivilcim(en.p.b, [n.nx, n.ny, n.nz], 6, sk.alev, 3); ses.cal('bicakDuvar', { guc: 0.4 }); elde.isabet?.(true); } }
  else if (o.tip === 'kuru') ses.el(w.elde, 'bos', { guc: 0.5 }); else if (o.tip === 'cek') { zamanli.length = 0; const S = SILAHLAR[o.silah]; elde.sec(o.silah, skinOf(o.silah)); ses.hazirla(o.silah); ses.el(o.silah, 'cek', { guc: 0.4 }); if (S.yuva === 1 && !S.surguSure) bekle(S.cekme * 0.64, () => ses.el(o.silah, 'kurma', { guc: 0.4 })); }
  else if (o.tip === 'surgu') { const S = SILAHLAR[w.elde]; ses.el(w.elde, o.tur === 'pompa' ? 'pompa' : 'surgu', { guc: 0.55 }); bekle(S.surguSure * 0.4, kovanAt); }
  else if (o.tip === 'fisek') ses.el(w.elde, 'fisek', { guc: 0.5 }); else if (o.tip === 'dolumBitti') { if (SILAHLAR[w.elde].dolumTur === 'fisek') ses.el(w.elde, 'pompa', { guc: 0.42 }); }
  else if (o.tip === 'durbun') ses.el(w.elde, 'durbun', { guc: 0.35, perde: o.kademe ? 1 : 0.8 }); else if (o.tip === 'birak') { o.yer.skin ||= ayar.skin[o.silah]; ses.cal('savur', { guc: 0.3, perde: 0.8 }); } else if (o.tip === 'aldi') ses.el(o.silah || w.elde, 'cek', { guc: 0.45 });
  else if (o.tip === 'dolumBasla') { o.w = 1; const m = w.mermi?.[w.elde]; if (!m || m.sarjor === 0) konusma.karakter(karakter, 'dolum', { ad: 'Sen' }); } else if (o.tip === 'adim') { const q = adimSesi(o.zemin, 'ben'); ses.cal(q.ad, { ...q, pan: (adimYan = -adimYan) }); } else if (o.tip === 'zipla') ses.cal('zipla', { guc: 0.22 }); else if (o.tip === 'inis') { elde.inis(o.hiz); const q = inisSesi(o.hiz, 'ben'), z = adimSesi(d.zemin, 'ben'); if (q) { ses.cal('inis', q); ses.cal(z.ad, { guc: q.guc * 0.7 }); } } // düşme hasarını yetenek dünyası uygular
}
let adimYan = 0.12, novaIs = null, cozIs = null, kureIs = null, novaYuk = false;
// Başkasının ayağı: zemin türü haritadan okunur (olayda yok), sağırlık simden
function baskaAdim(o) {
  if (!yd.sesDuyar(BEN, o) || (o.oyuncu === BEN && Math.hypot(o.x - d.x, o.z - d.z) < 0.6)) return; // kendi adımın olayIsle'de; kopyanınki buradan geçer
  const k = kipNo(o.oyuncu), q = adimSesi(dunya.zemin(o.x, o.z, 0.3, o.y + 0.3)?.parca.m, o.oyuncu === BEN || (k && k.o.takim === ben.takim) ? 'dost' : 'dusman'); ses.yerde(q.ad, [o.x, o.y + 0.1, o.z], dinle(), q, dunya);
}
function baskaInis() { for (const k of kisiler) { const h = k.o.h; if (h.yerde && k.hava > 0 && k.o.canli) { const p = [h.x, h.y + 0.1, h.z], q = inisSesi(k.hava, k.o.takim === ben.takim ? 'dost' : 'dusman'); if (q && yd.sesDuyar(BEN, { tip: 'ayakSesi' })) ses.yerde('inis', p, dinle(), q, dunya); } k.hava = h.yerde ? 0 : Math.max(k.hava || 0, -h.vy); } }
const hedefler = () => { const l = (mac ? kisiler.filter((k) => k.o.takim !== ben.takim || yd.hile.dost) : kuklalar).filter((k) => !k.o.tepe); for (const k of l) if (k.can > 0) k.kutular = k.g.kutular(k); return l; }; // gerçek duruştan vuruş kapsülleri
// Yetenek dünyasının olayları: HUD, ses ve model tarafı (efektler bag.olaylar'da)
function yetenekOlayi(o) {
  if (o.tip==='dolamaTuttu' && yd.oyuncu(o.sahip)?.karakter==='siper') {
    const h=yd.oyuncu(o.hedefKisi);
    if (h?.takim===ben.takim) hud.uyari(h.no===BEN?'Kozaya yakalandın!':'Takım arkadaşını kurtar · Kozaya iki şarjör ateş et',3);
  }
  if (o.tip==='agTetiklendi' && o.sahip===BEN) hud.uyari('Ağ tuzağı tetiklendi · '+V.yerAdi(o.x,o.z),2.5);
  if (o.tip.startsWith('kepenk')) { kapiOlayi(o); return; } const b = o.oyuncu === BEN; if (mac && macOlayi(o, b)) return; if (o.tip === 'ayakSesi') baskaAdim(o); if (!mac && b && o.tip === 'atildi') konusma.karakter(karakter, o.yuva === 'X' ? 'ultiDost' : OZEL_SOZ[o.yetenek] || 'yetenek', { ad: 'Sen' });
  switch (o.tip) {
    case 'hasar': if (b) { const y = o.kaynak > 1 && !sonVuran.no ? { x: kipNo(o.kaynak).x, z: kipNo(o.kaynak).z, ad: kipNo(o.kaynak).ad } : sonVuran; o.kim = o.tur === 'silah' ? { ...y, no: o.kaynak } : { ad: o.tur === 'dusme' ? 'Düşme' : turAdi(o.tur) }; hasarGoster(o.miktar, o.kim); sonKim = o.kim; } else if (o.tur !== 'silah' && kipNo(o.oyuncu)) { const k = kipNo(o.oyuncu); if (o.kaynak === BEN && (!k.vurSes || sure - k.vurSes > 0.15)) { k.vurSes = sure; ses.cal('vurGovde', { guc: 0.45 }); hud.isaret('govde'); } if (k.can > 0) k.g.vuruldu(k, [k.x - d.x, 0, k.z - d.z].map((q, _, l) => q / (Math.hypot(l[0], l[2]) || 1)), 0.6); } break;
    case 'oldu': if (b) oldum(sonKim); else if (kipNo(o.oyuncu)) kuklaOldu(kipNo(o.oyuncu), o.tur); break;
    case 'atildi': if ((b ? ben : kipNo(o.oyuncu)?.o)?.set?.[o.yuva]?.kusanincaHarca) { if (b) w.dolum = 0; } /* puan kuşanırken harcandı: henüz atış yok */ else if (b) { birinci.atti(o.yuva, !!o.alt); benGovde?.atti(o.yuva, !!o.alt); w.dolum = 0; } else kipNo(o.oyuncu)?.g.atti(o.yuva, !!o.alt); break;
    case 'bicakAtildi': if (b) birinci.bicakAt(o); (b ? benGovde : kipNo(o.oyuncu)?.g)?.bicakAt(o); break;
    case 'dirildi': if (b) dirildim(); else kipNo(o.oyuncu)?.g.dirilt(); break;
    case 'kusanildi': if (b) { w.dolum = 0; w.kademe = 0; } break;
    // 'istekRet' nedeni js/arayuz/geri-bildirim.js'te yazılır (tek uyarı, tek ses)
    case 'isinlandi': if (b) { onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) }; } break;
    case 'geriDondu': if (b) { g.yaw = o.yaw; g.pitch = o.pitch; hud.uyari('Geri döndün', 1.6); } break;
    case 'ultiHazir': if (b) { const q = yd.omurgaDurumu(BEN); hud.uyari(!q ? ben.set.X.ad + ' hazır (X)' : q.esik ? ben.set.X.ad + ' dolu: ' + q.esik + ' öldürmede kendiliğinden çalışır' : ben.set.X.ad + ' dolu ama rakip takım bu raunt çok küçük', 2.8); } break;
    // Omurgakıran
    case 'gogeCikti': case 'tepeBasladi': if (b) tepeKam.basla(g); break;
    case 'gokIndi': if (b) birinci.durus('q', 'topluAt'); (b ? benGovde : kipNo(o.oyuncu)?.g)?.atti('Q', false, true); // falls through
    case 'tepeIndi': if (b) { onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) }; } break;
    case 'sonKonumlar': if (o.takim === ben.takim && o.konumlar.length) { hud.uyari(o.konumlar.length + ' düşmanın son yeri haritada', 2); ses.cal('telsiz', { guc: 0.5 }); } break;
    case 'omurgaSayac': if (b && o.esik) hud.uyari('Omurga ' + Math.min(o.les, o.esik) + ' / ' + o.esik, 1.4); break;
    case 'omurgaUyari': if (o.takim === ben.takim) hud.uyari('OMURGA KIRAN: kalan bütün rakipler kırılıyor', 1.8); else if (ben.canli) hud.uyari('OMURGA KIRAN: omurgan çatırdıyor!', 1.2); break;
    case 'yoldasAtes': yoldasAtisi(o); break;
    case 'iyilesti': break;
  }
}
let sonKim = {};
function yoldasAtisi(o) { // Küçük Yoldaş'ın atışı: iz, namlu parlaması, ses; isabeti sim uygular
  const a = [o.x, o.y, o.z], dost = yd.oyuncu(o.oyuncu)?.takim === ben.takim, q = yoldaslar.get(o.yoldas), v = o.uclar[0].map((c, i) => c - a[i]), u = Math.hypot(...v) || 1, n = a.map((c, i) => c + v[i] / u * 0.35); q?.ates();
  ses.atisYerde(o.silah, a, dinle(), dunya, dost ? 0.5 : 0.75); for (const b of o.uclar) efekt.mermiIzi(n, b, dost ? '#c8f59a' : '#ff9a7a'); efekt.p.at({ x: n[0], y: n[1], z: n[2], omur: 0.05, boy: 0.28, tur: 1, renk: '#ffc27a' });
}
const hudVeri = () => Object.assign(yetHud.veri(karakter, ben), { omurga: yd.omurgaDurumu(BEN) });
// Haritadan yer seçme: imleç bakış hareketinden sürülür, bakış yerinde kalır
let hedefYaw = 0, hedefPitch = 0, hedefTik = 0, hedefBekler = false, vazgecT = -1e9;
function haritaVazgec() { // Esc: yer seçmeden çık; true: tuş harcandı, duraklatma ekranı açılmaz
  if (performance.now() - vazgecT < 500) return true; if (!hedefHarita.acik || !ben.elde) return false; vazgecT = performance.now(); yd.istek(BEN, { tur: 'iptal', yuva: ben.elde }); hedefHarita.kapat(); escKilidi(false); if (!document.pointerLockElement && !KILITSIZ) hud.uyari('Oyuna dönmek için ekrana bir kez tıkla.', 3, true); return true;
}
function haritaSec(bit) {
  const s = ben.elde && ben.yuva[ben.elde], t = ben.elde && ben.set[ben.elde], ac = !!s && t.haritadan && (s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR) && (oyuncu.can > 0 || oluyken(ben, 'E'));
  if (!ac) { if (hedefHarita.acik) hedefHarita.kapat(); if (!mac?.ag?.arayuz?.acik) escKilidi(false); hedefTik = bit & DUGME.ates; return bit; }
  if (!hedefHarita.acik && performance.now() - vazgecT < 500) return bit & ~DUGME.ates; // vazgeçiş hosta varana dek yeniden açılmaz
  if (!hedefHarita.acik) { hedefHarita.ac(t, d); hedefBekler = false; escKilidi(true); hedefYaw = g.yaw; hedefPitch = g.pitch; hedefTik = bit & DUGME.ates; }
  hedefHarita.surukle(g.yaw - hedefYaw, g.pitch - hedefPitch); g.yaw = hedefYaw; g.pitch = hedefPitch;
  if (bit & DUGME.ates && !hedefTik) hedefBekler = true; // yetenek ele gelirken yapılan tık kaybolmaz, hazır olunca işler
  if (hedefBekler && s.durum === DURUM.NISAN) { hedefBekler = false; yd.istek(BEN, { tur: 'kullan', yuva: ben.elde, hedef: [hedefHarita.x, hedefHarita.z] }); } hedefTik = bit & DUGME.ates; return bit & ~DUGME.ates;
}
const spikeYakin = () => !!mac && ben.canli && !!mac.r.etkilesim(BEN); // F önce Nova'ya / küreye gider, yoksa ruh toplar ya da silah alır (sim'de raunt.once süzer)
let dolumO = 0; const DOLUM_SES = [[0.16, 'cikar'], [0.57, 'tak'], [0.73, 'kurma']], OZEL_DOLUM = { sihap: [[0.1, 'kir'], [0.54, 'fisek'], [0.8, 'kapan']], zuhal: [[0.14, 'kir'], [0.54, 'fisek'], [0.63, 'makara'], [0.88, 'kapan']] };

function dolumSesi() {
  const f = w.dolum > 0 ? 1 - w.dolum / SILAHLAR[w.elde].dolum : 0; if (SILAHLAR[w.elde].dolumTur !== 'fisek') for (const [t, s] of OZEL_DOLUM[w.elde] || DOLUM_SES) if (dolumO < t && f >= t) { ses.el(w.elde, s, { guc: 0.5 }); if (s === 'kir') for (let i = 0; i < (w.elde === 'sihap' ? 2 : 5); i++) bekle(0.05 + i * 0.03, kovanAt); } dolumO = f; zamanliAdim();
}
// Çanta: aşağı tekerlek Q ile aynı işi yapar. Tek çeviriş (arası 0,16 sn'den kısa çentikler) en çok "patlat + sıradakini at" yapar: yeni atılan çanta çeviriş sürerken patlamaz.
let zincirT = -9, centikT = -9, zincirIs = null; g.tekerOzel = (t = performance.now() / 1000) => { // t: farenin kendi zamanı, oyun takılsa da çeviriş bölünmez
  const ayni = t - centikT < 0.16; centikT = t; if (!ben?.canli || oyuncu.can <= 0) return null; if (!ayni && t - zincirT >= 0.25) zincirIs = null;
  for (const y of ['C', 'Q', 'E']) { const s = ben.yuva?.[y]; if (ben.set?.[y]?.tur !== 'canta' || !s) continue;
    if ((ayni || t - zincirT < 0.25) && (zincirIs === 'at' || zincirIs === 'son')) return 'yut';
    if (s.durum === DURUM.YENIDEN && zincirIs !== 'patlat') { zincirIs = s.hak > 0 ? 'patlat' : 'son'; zincirT = t; return 'yet' + y; }
    if (s.hak > 0) { zincirIs = 'at'; zincirT = t; return 'yet' + y; }
    if (t - zincirT < 0.6) return 'yut'; }
  return null;
};
function zamanliAdim() { for (let i = zamanli.length - 1; i >= 0; i--) if ((zamanli[i][0] -= ADIM) <= 0) zamanli.splice(i, 1)[0][1](); }
function adim() {
  if (mac) return macAdim();
  const ol = disOlay.splice(0); onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) };
  if (oyuncu.can > 0) {
    let bit = g.bitler(w.elde, [w.yuva[1], w.yuva[2], w.yuva[3]]) | ekBit; ekBit = 0; if (alimda) bit &= ~(YETENEK_DUGME.C | YETENEK_DUGME.Q | YETENEK_DUGME.E | YETENEK_DUGME.X); if (spikeYakin()) bit &= ~DUGME.kullan; bit = haritaSec(yakinSuz(bit));
    const q = girdiYap(++seq, bit, g.yaw, g.pitch); if (ben.set.pasif?.id === 'uzaktanAlma') yd.nesneler = yer.map((o) => ({ no: o.id, tur: 'silah', x: o.x, y: o.y + 0.1, z: o.z, yer: o }));
    if (yetenekSinirsiz || ayar.yetenekSinirsiz) yetenekDoldur(); /* gezme / antrenman: hak, pil ve ulti hiç bitmez (alım menüsünden kapanır) */ ben.silahHiz = yuruHizi(w); yd.once(new Map([[BEN, q]])); ol.push(...yd.hareket(ben)); silahAdim(w, q, d, ol, 7, { ...yd.carpanlar(BEN), kilit: yd.atesKilidi(BEN) }); kalkanAdim(oyuncu); alimAdim(hesap, ADIM); kendiligindenAl(w, yer, d, ol); if (alimda && !alimAcik(hesap, oyuncu)) alim.kapat();
    dolumSesi();
  } else { const bit = oluBit(g.bitler(w.elde, [w.yuva[1], w.yuva[2], w.yuva[3]]) | ekBit); ekBit = 0; g.vur = 0; yd.once(new Map([[BEN, girdiYap(++seq, bit, g.yaw, g.pitch)]])); oyuncu.dogus -= ADIM; if (oyuncu.dogus <= 0 && !ben.diriliyor && !hedefHarita.acik) dog(); }
  yerAdim(yer, yd.kapilar.length ? yd.carp : dunya); for (const o of yer) if (o.ses) { o.ses = false; ses.yerde('silahDus', [o.x, o.y, o.z], dinle(), { guc: 0.5 }, dunya); }
  oyuncu.seriT = Math.max(0, oyuncu.seriT - ADIM);
  for (const k of kuklalar) { simdiki = k; kuklaAdim(k, kuklaDunya, { x: d.x, y: d.y, z: d.z, can: oyuncu.can }, ayar.kuklaAtes && !yd.atesKilidi(k.o.no), ol); kuklaTasi(k, yd, seq); } baskaInis();
  for (const o of ol) if (o.tip === 'dogdu') { o.k.sayac = 0; kuklaDogur(o.k); tazele(o.k.o); o.k.g.dirilt(); } else if (o.tip === 'ates') { ses.atisYerde('tufek', o.a, dinle(), dunya); const v = [o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]], u = Math.hypot(...v); efekt.mermiIzi(o.a, o.isabet ? o.b : o.b.map((c, i) => c + v[i] / u * 6 + (i === 1 ? 0.9 : 0.4)), '#ff9a7a'); efekt.p.at({ x: o.a[0], y: o.a[1] - 0.1, z: o.a[2], omur: 0.07, boy: 0.5, tur: 1, renk: '#ffc27a' }); if (o.isabet) hasarAl(o.bolge === 'kafa' ? 40 : 14, { no: o.k.o.no, x: o.a[0], z: o.a[2], ad: o.k.ad, kafa: o.bolge === 'kafa' }); } else olayIsle(o);
  const yl = yd.sonra(); defterIsle(yl); for (const o of yl) yetenekOlayi(o); bag.olaylar(yl);
}
let simdiki = null; const kuklaDunya = { zemin: (...a) => yd.carp.zemin(...a), goruyor: (a, b) => yd.gorusAcik(a, b) && !!simdiki && yd.gorunurluk(simdiki.o.no, BEN).gorunur }; // duman, körlük ve görünmezlik kuklayı da durdurur
yd.nesneAl = (o, n) => { if (o.no === BEN && n.yer && yer.includes(n.yer)) { yerdenAl(w, yer, n.yer, d, disOlay); } };
yd.nesneCek = (o, n) => { if (o.no === BEN) bag.oynat('vektor_p', BEN, { hedef: [n.x, n.y, n.z], izle: bag.izleyici(BEN), salter: n.tur === 'salter' }); };

// --- MAÇ (tek kişilik, botlarla). Kurallar sim/mac.js + sim/raunt.js'te; burada yalnız oyuncu girdisi, ses, görüntü ve arayüz bağlanır.
function novaSus() { novaIs?.dur(); cozIs?.dur(); kureIs?.dur(); novaIs = cozIs = kureIs = null; }
// Anlatıcıya verilen durum özeti
const anlatBag = () => ({ ben: BEN, r: Math.random, saldiran: mac.r.saldiran === 'dost', kazan: mac.r.ayar.kazan, skor: { biz: mac.r.skor.dost, on: mac.r.skor.dusman }, macBitti: !!mac.r.kazanan, seri: oyuncu.seri, kisi(no) { const q = mac.kisi.get(no), o = q && yd.oyuncu(no); return o ? { no, takim: q.takim, karakter: q.karakter, ad: no === BEN ? 'Sen' : q.ad, canli: o.canli, uzak: Math.hypot(o.h.x - kam.position.x, o.h.z - kam.position.z) } : null; }, dostlar() { return [...mac.kisi.keys()].map((no) => this.kisi(no)).filter((k) => k?.takim === 'dost' && k.canli); }, goruyor: (no, p) => { const h = yd.oyuncu(no).h; return Math.hypot(h.x - p.x, h.z - p.z) < 30 && dunya.goruyor([h.x, gozY(h), h.z], [p.x, p.y + 0.4, p.z]); } });
function gorselTemizle() { bag.temizle(); for (const no of [...kopyalar.keys()]) { kopyalar.get(no).yokEt(); kopyalar.delete(no); } for (const no of [...yoldaslar.keys()]) { yoldaslar.get(no).yokEt(); yoldaslar.delete(no); } hedefHarita.kapat(); }
// --- HARİTA DEĞİŞTİRME (sayfa yenilenmez: lobi ve oda yaşar). Menüde seçilince arka planda kurulur; maça / antrenmana girerken bitmesi beklenir.
let haritaIs = null, istenen = V.KIMLIK;
function haritaIste(k) { istenen = V.haritaVar(k) ? k : V.VARSAYILAN_HARITA; if (haritaIs || istenen === V.KIMLIK) return haritaIs; haritaIs = (async () => { while (istenen !== V.KIMLIK) await haritaDegis(istenen); })().finally(() => { haritaIs = null; }); return haritaIs; }
async function haritaBekle(k) { const is = haritaIste(k); if (!is) return; govde.classList.add('yukleniyor'); try { await is; } finally { govde.classList.remove('yukleniyor'); } }
async function haritaDegis(k) {
  macBitir(); gorselTemizle(); V.haritaSec(k); dunya.yukle(V.carpismaParcalari()); Object.assign(yd, haritaArayuzu(V)); if (yd.kapilar.length || yd.kapiVeri?.length) yd.temizle(); /* kapılar yeni haritanın verisinden kurulur */ await haritaCiz(); rgor.yokEt(); rgor = new RauntGorsel(sahne.dunya, V); kgor.yokEt(); kgor.kur(); isinma.harita(); hud.haritaYenile(); hedefHarita.yenile();
  kuklaKur(V.KUKLALAR, dunya).forEach((y, i) => { const q = kuklalar[i]; if (!q) return; for (const a of ['t', 'x', 'y', 'z', 'yaw', 'comel', 'yuru', 'sikis', 'bekle', 'hedefN', 'dur', 'enYakin']) q[a] = y[a]; q.can = 100; kalkanTak(q, q.tur); kuklaDogur(q); tazele(q.o); q.g.dirilt(); });
}
function macBaslat(sec = {}) { // sec: {zorluk, taraf, kazan, tohum, ayar, otomatik} ya da {ag: oturum}
  macBitir(); konusma.sus(); const tohum = sec.tohum ?? 1 + Math.floor(Math.random() * 1e9), taraf = sec.taraf === 'saldiran' || sec.taraf === 'savunan' ? sec.taraf : Math.random() < 0.5 ? 'saldiran' : 'savunan';
  for (const k of kuklalar) { yd.oyuncular.delete(k.o.no); k.g.kok.visible = false; } karakterSec(karakter); yer.length = 0; disOlay.length = 0; zamanli.length = 0;
  const adlar = Object.fromEntries(KADRO.map((k) => [k.kimlik, k.ad[0] + k.ad.slice(1).toLocaleLowerCase('tr-TR')]));
  mac = sec.ag ? sec.ag.macKur({ w: yd, V, yer, adlar }) : new Mac({ w: yd, V, karakter, karakterler: KARAKTERLER, adlar, taraf, zorluk: sec.zorluk || 'orta', tohum, yer, ayar: { ...(sec.kazan ? { kazan: sec.kazan } : {}), ...(sec.hile ? { hile: sec.hile } : {}), ...sec.ayar } }); mac.otomatik = !sec.ag && !!sec.otomatik; ben = yd.oyuncu(BEN); sonAdim = performance.now();
  mac.durus = (no) => { if (performance.now() - son >= 250) return null; if (no === BEN) return benGovde ? benGovde.canliKutular({ x: d.x, y: d.y, z: d.z, yaw: ben.yaw }) : null; const k = kipNo(no); return k ? k.g.canliKutular(k) : null; }; kisiler = [...mac.kisi.values()].filter((q) => q.no !== BEN).map((q) => { const o = yd.oyuncu(q.no), h = o.h, k = { no: q.no, ad: q.ad, takim: q.takim, o, silah: mac.kayit(q.no).silah, tur: null, g: new OyuncuGorseli(q.karakter, q.takim, { silah: 'tabanca', ad: q.ad }), on: { x: h.x, y: h.y, z: h.z } }; for (const a of ['x', 'y', 'z', 'comel']) Object.defineProperty(k, a, { get: () => h[a] }); Object.defineProperty(k, 'yaw', { get: () => o.yaw }); sahne.dunya.add(k.g.kok); k.g.hep = !!mac.insan; return esle(k, o); });
  d = ben.h; w = mac.kayit(BEN).silah; hesap = mac.kayit(BEN).hesap; oyuncu = esle({ dogus: 0, seri: 0, seriT: 0, aldi: 0, vurus: 0, kafa: 0, verdi: 0 }, ben); izlenen = null; gosterilen = null; novaT = macSonT = 0; haritaNok = [];
  Object.assign(ist, { oldurme: 0, atis: 0, isabet: 0, kafa: 0, hasar: 0 }); sure = 0; R.macSonuc = null; $('#alim').classList.add('macta'); rhud.ac(true); rgor.goster(true); for (const o of mac.basla()) { rauntOlayi(o); anlat.raunt(o, anlatBag()); } isinma.mac([...kisiler.map((k) => k.g), ...(benGovde ? [benGovde] : [])]); return mac;
}
function macBitir() {
  if (!mac) return; konusma.sus(); novaSus(); duvarArdi.guncelle([], izdus); alim.kapat(); mac.kapat(); mac = null; izlenen = null; for (const k of kisiler) k.g.yokEt(); kisiler = kuklalar; gorselTemizle(); rhud.ac(false); rgor.goster(false); $('#alim').classList.remove('macta'); hud.oldun(null); ekran.kapa('olum');
  for (const k of kuklalar) { yd.oyuncular.set(k.o.no, k.o); k.g.kok.visible = true; } karakterSec(karakter);
}
// Perde kalkmadan önce bekleyen ısınma işleri biter (ağda en çok 3 sn: kalanı alım evresinde sürer)
async function isinmaBekle(enCok) { if (isinma.bos) return; yukluyor = true; try { R.isinmaMs = Math.round(await isinma.bitir(enCok)); } finally { yukluyor = false; } }
// Oyun ekranı perdenin arkasında birkaç kare çizilir (HUD ilk kez boyanır), sonra perde kalkar
async function perdeKaldir() { if (rhud.yuk.hidden) return; try { await hudProva(hud, w.elde); await new Promise((f) => setTimeout(f, 120)); } finally { rhud.yukleniyor(false); } }
async function macaGir() { // fare kilidi tıklama izni düşmeden istenir; kurulum sürerken perde görünür
  const ilk = KILITSIZ ? true : kilitle(); if (ayar.tamEkran && !KILITSIZ && !document.fullscreenElement) { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* reddedildi */ } }
  if (document.fullscreenElement && navigator.keyboard?.lock) { try { await navigator.keyboard.lock(kilitTuslari()); } catch { /* desteklenmiyor */ } }
  let acik = false; rhud.sonKapat(); rhud.yukleniyor(true); await new Promise((f) => setTimeout(f, 40)); try { const sec = macSecim; await haritaBekle(sec.ag ? sec.ag.ayarMac?.harita : sec.harita || V.KIMLIK); if (sec !== macSecim || (sec.ag && !sec.ag.ayarMac)) return; macBaslat(sec); elde.sec(w.elde, skinOf(w.elde)); await isinmaBekle(sec.ag ? 3000 : 8000); if (sec !== macSecim || !mac) return; acik = true; } finally { if (!acik) rhud.yukleniyor(false); } // yüklerken maç bitmiş olabilir
  let kilit = await ilk; if (!KILITSIZ && !document.pointerLockElement) kilit = await kilitle(); basla(); await perdeKaldir(); if (!kilit) hud.uyari('Fare kilitlenemedi. Bakmak için ekrana bir kez tıkla.', 6, true);
}
const macTablo = () => ({ dost: mac.tablo('dost'), dusman: mac.tablo('dusman'), skor: { ...mac.r.skor }, kazanan: mac.r.kazanan });
function macSonu() {
  mac?.ag?.arayuz?.kapatKutu('evre');
  durum = 'son'; g.acik = false; g.temizle(); alim.kapat(); R.macSonuc = macTablo(); govde.className = 'oyunda'; if (document.pointerLockElement) document.exitPointerLock();
  rhud.duyuru(null); if (mac.ag) { rhud.son(R.macSonuc, { yeniden: agdanLobiye, yazi: 'Lobiye dön' }); return; } rhud.son(R.macSonuc, { yeniden: () => { macSecim ||= { zorluk: mac.zorluk }; macaGir(); }, menu: () => menu.o.anaMenu() });
}
// --- AĞ MAÇI (js/ag). Host sekmesinde maç burada yürür; misafirde mac = IstemciMac, aynı yoldan çizilir. Duraklatma ekranı oyunu DURDURMAZ (girdi 0 gider).
let lobi = null, lobiAcilir = false, nabizDur = null, sonAdim = 0;
async function lobiyeGit() {
  if (lobi || lobiAcilir) return; lobiAcilir = true; try {
    const [L, T] = await Promise.all([import('./arayuz/lobi.js'), import('./ag/tasiyici.js')]);
    lobi = L.lobiAc({ kadro: KADRO, secimAc: secim.ac, portre: secim.portre, ayarAc: (bit) => menu.ustAyar(bit), tasiyici: P.has('yerel') ? T.yerelTasiyici : T.peerTasiyici, // ?yerel=1: yalnız bu tarayıcının sekmeleri arası (deneme)
      onMac(s) { ses.basla(); yses.basla(ses.baglanti()); secim.kapat(); if (mac) agKapat(); karakter = s.karakter; macSecim = { ag: s.oturum }; macaGir(); }, onMacBitti: agKapat,
      onKapat() { lobi = null; nabizDur?.(); nabizDur = null; agKapat(); } });
    nabizDur = T.nabiz(() => { if (!mac?.ag || performance.now() - sonAdim < 90) return; const dt = agAdim(); if (document.hidden && mac) bag.kare(dt, kam, ekranOku); }, 50); // sekme gizlenince rAF durur: host durursa oyun herkeste donar
  } catch (e) { hud.uyari('Lobi açılamadı: ' + e.message, 5, true); console.error(e); } finally { lobiAcilir = false; }
}
// Geçen gerçek süre kadar adım; en çok yarım saniye yetişilir. Hızlandırma (R.hiz) ağ maçında yok sayılır.
function agAdim() {
  const t = performance.now(), dt = Math.min(0.5, Math.max(0, t - sonAdim) / 1000); sonAdim = t; if (!['oyun', 'durak', 'kol'].includes(durum)) return dt;
  sure += dt; birikim += dt * (mac.hizCarpani ?? 1); adimK = 0; while (birikim >= ADIM && mac?.ag && durum !== 'son' && durum !== 'menu') { birikim -= ADIM; adim(); adimK++; } return dt;
}
function agKapat() { // maç görüntüsü kapanır, ana menü (açıksa üstünde lobi) kalır. Hostta mac.kapat herkesi lobiye döndürür.
  durum = 'menu'; macBitir(); macSecim = null; g.acik = false; g.temizle(); rhud.sonKapat(); hud.tablo(false); govde.className = 'menude'; if (document.pointerLockElement) document.exitPointerLock(); menu.ana();
}
function agdanLobiye() { agKapat(); lobi?.goster(); }
function agdanCik() { const misafir = mac.istemci; agdanLobiye(); if (misafir) lobi?.kapat(); } // misafir odadan da çıkar: yerine bot geçer
function izle(yon = 1) { const l = kisiler.filter((k) => k.takim === 'dost' && k.o.canli); if (!l.length) { izlenen = null; return; } izlenen = l[(l.indexOf(izlenen) + yon + l.length) % l.length]; hud.oldun(null); ekran.kapa('olum'); }
let izTik = 0;
function macAdim() {
  const ol = disOlay.splice(0); let q = null; onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) }; for (const k of kisiler) { k.on.x = k.x; k.on.y = k.y; k.on.z = k.z; }
  if (!mac.otomatik) {
    let bit = g.bitler(w.elde, [w.yuva[1], w.yuva[2], w.yuva[3]]) | ekBit; ekBit = 0;
    bit = yakinSuz(bit); if (ben.canli) { if (alimda) bit &= ~(YETENEK_DUGME.C | YETENEK_DUGME.Q | YETENEK_DUGME.E | YETENEK_DUGME.X); bit = haritaSec(bit); izTik = bit; }
    else { const yeni = bit & ~izTik, hr = hedefHarita.acik; izTik = bit; if (!hr && oyuncu.dogus <= 0 && yeni & DUGME.ates) izle(1); else if (!hr && oyuncu.dogus <= 0 && yeni & DUGME.nisan) izle(-1); bit = oluBit(bit); }
    q = girdiYap(++seq, bit, g.yaw, g.pitch);
  }
  if (ben.set.pasif?.id === 'uzaktanAlma') yd.nesneler = yer.map((o) => ({ no: o.id, tur: 'silah', x: o.x, y: o.y + 0.1, z: o.z, yer: o }));
  const sg = mac.once(q); if (!q) { g.yaw = sg.yaw; g.pitch = sg.pitch; } ol.push(...mac.hareket());
  if (ben.canli) { silahAdim(w, sg, d, ol, mac.elTohum ?? mac.tohum, { ...yd.carpanlar(BEN), kilit: yd.atesKilidi(BEN) }); kendiligindenAl(w, yer, d, ol); dolumSesi(); }
  else { zamanliAdim(); oyuncu.dogus = Math.max(0, oyuncu.dogus - ADIM); if (oyuncu.dogus <= 0 && (!izlenen || !izlenen.o.canli)) izle(1); }
  for (const o of ol) { if (o.tip === 'cek') gosterilen = o.silah; olayIsle(o); }
  for (const c of mac.silahlar()) botSilahi(c); baskaInis();
  yerAdim(yer, yd.kapilar.length ? yd.carp : dunya); for (const o of yer) if (o.ses) { o.ses = false; ses.yerde('silahDus', [o.x, o.y, o.z], dinle(), { guc: 0.5 }, dunya); }
  oyuncu.seriT = Math.max(0, oyuncu.seriT - ADIM); const { dunya: yl, raunt: rl } = mac.sonra(); if (mac.istemci) for (const q of hostOnayi(yl, BEN, kalkanIz, (no) => { const k = kipNo(no); return k ? k.kalkan + (k.o.gecici || 0) : 0; }, sure)) { const k = kipNo(q.no); if (k) onayla(k, q); } defterIsle(yl); for (const o of yl) yetenekOlayi(o); bag.olaylar(yl); { const q = anlatBag(); for (const o of yl) anlat.dunya(o, q); for (const o of rl) { rauntOlayi(o); anlat.raunt(o, q); } anlat.sure(mac.ozetler.dost.evre, mac.ozetler.dost.kalan); }
  if (gosterilen !== w.elde) { gosterilen = w.elde; elde.sec(w.elde, skinOf(w.elde)); } if (alimda && !alimAcik(hesap, oyuncu)) alim.kapat();
  const sp = mac.r.spike; if (sp.durum === 'kurulu' && (novaT -= ADIM) <= 0) { novaT = 1 / mac.ozetler.dost.spike.bip; rgor.bipYak(); ses.yerde('novaBip', [sp.x, sp.y + 0.4, sp.z], dinle(), { guc: 0.85, oyna: 0, perde: bipPerde(mac.ozetler.dost.spike.bip) }, dunya); if (!novaYuk && mac.ozetler.dost.kalan < 2.45) { novaYuk = true; novaIs?.dur(); novaIs = ses.yerde('novaYuksel', [sp.x, sp.y + 0.4, sp.z], dinle(), { guc: 0.8, oyna: 0 }, dunya); } }
  if (mac.bitti && (macSonT += ADIM) > 0.2) macSonu();
}
function botSilahi(c) { // öbür oyuncuların atışı: ses, iz, isabet
  const k = kipNo(c.no); if (!k) return; const dost = k.takim === 'dost';
  if (c.tip === 'dolum') { const S = SILAHLAR[c.silah], h = k.o.h; k.g.a.oynat('sarjor'); k.dolumSes = (S.dolumTur === 'fisek' ? [[0.9, 'fisek']] : OZEL_DOLUM[c.silah] || DOLUM_SES).map(([t, a]) => ses.el(c.silah, a, { guc: 0.6, gecikme: t * S.dolum, yer: [h.x, h.y + 1.2, h.z], din: dinle(), dunya })); if (dost && Math.hypot(h.x - d.x, h.z - d.z) < 18) konusma.karakter(k.o.karakter, 'dolum', { ad: k.ad }); return; }
  if (c.tip === 'savur') { k.g.pence(c.agir, c.sira); ses.yerde('savur', c.a, dinle(), { guc: 0.5, perde: bicimi(k.o) ? 0.72 : 1 }, dunya); }
  else {
    k.g.a.oynat('ates'); const cal = () => ses.atisYerde(c.silah, c.a, dinle(), dunya, dost ? 0.75 : 1); cal(); const v = c.yollar[0].v, n = [c.a[0] + v[0] * 0.55 + v[2] * -0.14, c.a[1] - 0.16 + v[1] * 0.55, c.a[2] + v[2] * 0.55 + v[0] * 0.14];
    const kl = IZ_KALIN(c.silah), sus = SILAHLAR[c.silah].susturucu; if (!sus) efekt.namluIsigi(n, '#ffc27a', 0.7); c.yollar.forEach((y, j) => y.parcalar.forEach((p, i) => { const iz = () => efekt.mermiIzi(i ? p.a : n, p.b, dost ? '#a9dcff' : '#ff9a7a', { kalin: kl }); iz(); if (p.duvar?.parca.m === 'kapi') { if (j < 3) kapiIsabet(p); } else if (p.duvar?.parca.m === 'kepenk') { if (j < 3) kepenkIsabet(p, j === 0); } else if (p.duvar && j < 2) efekt.yuzeyIsabet(p.b, [p.duvar.nx, p.duvar.ny, p.duvar.nz], p.duvar.parca.m, i === 0 && j === 0); }));
    efekt.p.at({ x: n[0], y: n[1], z: n[2], omur: 0.06, boy: sus ? 0.18 : 0.45, tur: 1, renk: '#ffc27a' });
  }
  for (const q of c.isabetler) { const h = kipNo(q.no); if (!h) continue; if (!q.oldu) h.g.vuruldu(h, q.v, q.bolge === 'kafa' ? 1.5 : 1, { bolge: q.bolge, kalkan: q.kalkan }); efekt.hedefIsabet(q.nokta, q.v, q.bolge, { kalkan: q.kalkan, kirildi: q.kirildi, kan: ayar.kan, uzak: Math.hypot(h.x - kam.position.x, h.z - kam.position.z), h: q.oldu ? [0, 0] : [h.vx || 0, h.vz || 0] }); }
}
function dirildim() { oyuncu.dogus = 0; izlenen = null; gosterilen = null; g.vur = 0; onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) }; ses.canlan(); hud.oldun(null); ekran.kapa('olum'); elde.sec(w.elde, skinOf(w.elde)); if (ben.set.X?.tur === 'kullerden') birinci.durus('x', 'at'); }
// Tütsü ölüyken yalnız yetenek tuşları (ve haritadan yer seçimi) geçer; öbürlerinde 0
function oluBit(bit) { if (!ben.diriliyor && !oluyken(ben, 'E') && !oluyken(ben, 'X')) { if (hedefHarita.acik) haritaSec(0); return 0; } return haritaSec(bit) & (YETENEK_DUGME.E | YETENEK_DUGME.X | (hedefHarita.acik ? DUGME.nisan : 0)); }
// Maçta ayrı işlenen dünya olayları; true dönerse antrenman yolu çalışmaz
function macOlayi(o, b) {
  if (o.tip === 'ayakSesi') { baskaAdim(o); return true; }
  if (o.tip === 'dirildi') { const k = kipNo(o.oyuncu); if (k) k.g.dirilt(); else if (b) dirildim(); return true; }
  if (o.tip !== 'hasar' && o.tip !== 'oldu') return false;
  const k = kipNo(o.oyuncu), kk = kipNo(o.kaynak), sv = o.tur === 'silah' ? mac.sonVurus.get(o.oyuncu) : null, tur = sv ? '' : o.tur === 'spike' ? NOVA + ' patlaması' : o.tur === 'dusme' ? 'Düşme' : turAdi(o.tur);
  if (o.tip === 'hasar') { if (!b) return o.kaynak !== BEN; sonKim = { no: kk ? o.kaynak : 0, ad: kk ? kk.ad : tur, silah: sv?.silah || 'tufek', kafa: !!sv?.kafa, duvar: !!sv?.duvar, yazi: tur || undefined, x: kk?.x, z: kk?.z }; hasarGoster(o.miktar, sonKim); return true; }
  if (b) { oldum(sonKim); izTik = -1; return true; }
  if (!k) return true; for (const q of k.dolumSes || []) q.dur(); k.dolumSes = null; if (o.kaynak === BEN && k.takim !== 'dost') { kuklaOldu(k, o.tur); return true; }
  ses.yerde(k.takim === 'dost' ? 'olumDost' : 'olumDusman', [k.x, k.y + 0.6, k.z], dinle(), { guc: 0.85 }, dunya); k.g.ol(k, sv?.v || null, ayar.ceset, { kafa: !!sv?.kafa, guc: { pompali: 1, nisanci: 1, agir: 0.75 }[SILAHLAR[sv?.silah]?.sinif] ?? 0.5 }); efekt.olum([k.x, k.y + 1.05, k.z], skinBul('nobetci').les, sv?.v ? [sv.v[0], 0, sv.v[2]] : [0, 0, 0]);
  hud.les({ olduren: o.kaynak === BEN ? 'Sen' : kk ? kk.ad : tur, olen: k.ad, silah: sv?.silah, yazi: kk || o.kaynak === BEN ? tur : '', kafa: sv?.kafa, duvar: sv?.duvar, dost: k.takim !== 'dost' }); return true;
}
function rauntOlayi(o) {
  const b = o.oyuncu === BEN, bizSal = mac.r.saldiran === 'dost', ad = (no) => mac.kisi.get(no)?.ad;
  switch (o.tip) {
    case 'dogdu': if (b) { defter.sifirla(); ses.canlan(); g.yaw = o.yaw; g.pitch = 0; onceki = { x: d.x, y: d.y, z: d.z, goz: gozY(d) }; Object.assign(oyuncu, { dogus: 0, aldi: 0, vurus: 0, kafa: 0, verdi: 0, seri: 0, seriT: 0 }); sonKim = {}; izlenen = null; gosterilen = null; hud.oldun(null); ekran.kapa('olum'); birinci.birak(); } else { const k = kipNo(o.oyuncu); k.g.dirilt(); k.son = null; k.sayac = 0; k.on = { x: k.x, y: k.y, z: k.z }; } break;
    case 'rauntBasladi': gorselTemizle(); novaT = 0; novaYuk = false; novaSus(); zamanli.length = 0; ses.cal('rauntBas', { guc: 0.55, oyna: 0 }); rhud.duyuru(o.uzatma ? 'UZATMA' : 'RAUNT ' + o.raunt, (bizSal ? NOVA + ' yerde: üstünden geçen alır, bir bölgeye kurun' : 'Bölgeleri savunun') + ' · ' + tusYaz(ayar.tus.alim) + ': alım menüsü', { ust: yariYazi || '', sn: 4 }); yariYazi = ''; break;
    case 'yariDegisti': yariYazi = 'TARAF DEĞİŞTİ: ' + (o.saldiran === 'dost' ? 'SALDIRIYORSUNUZ' : 'SAVUNUYORSUNUZ'); break;
    case 'evreDegisti': if (o.evre === 'oyun') { rhud.duyuru('BAŞLA', '', { sn: 1.2 }); ses.cal('evreBas', { guc: 0.6, oyna: 0 }); } break;
    case 'spikeAlindi': if (b) { hud.uyari(NOVA + ' sende', 2); ses.cal('satin', { guc: 0.4, perde: 0.8 }); } break;
    case 'spikeDustu': if (bizSal && !b) { hud.uyari(NOVA + ' düştü', 2); ses.cal('telsiz', { guc: 0.5, perde: 0.85 }); } break;
    case 'kurmaBasladi': novaIs?.dur(); novaIs = ses.yerde('novaKurSur', [o.x, o.y + 0.4, o.z], dinle(), { guc: 0.75, oyna: 0, kat: 'yetenek' }, dunya); break;
    case 'cozmeBasladi': { const s = mac.r.spike; cozIs?.dur(); cozIs = ses.yerde('novaCozBas', [s.x, s.y + 0.4, s.z], dinle(), { guc: 0.8, oyna: 0, kat: 'novaCoz', kanal: 'arayuz' }, dunya); } break; // herkes her yerden, Nova'nın yönünden duyar; yarıdan sürerken de aynısı
    case 'islemKesildi': break; // bilerek sessiz: başlangıç sesi kesilmez, bırakıldığı duyulmaz (sahte kurma / çözme)
    case 'kureBasladi': kureIs?.dur(); kureIs = ses.yerde('novaKurSur', [o.x, o.y + 0.6, o.z], dinle(), { guc: 0.5, perde: 1.33, oyna: 0, kat: 'yetenek' }, dunya); break; case 'kureKesildi': kureIs?.dur(); break;
    case 'spikeKuruldu': novaT = 0; novaIs?.dur(); ses.cal('novaKur', { guc: 0.7, oyna: 0 }); if (ayar.yaziliBildirim) rhud.duyuru(NOVA.toLocaleUpperCase('tr-TR') + ' KURULDU', o.bolge + ' bölgesi · ' + ad(o.oyuncu), { renk: '#ff9a6a', sn: 3 }); break;
    case 'spikeCozuldu': novaIs?.dur(); ses.cal('novaCoz', { guc: 0.8, oyna: 0 }); break;
    case 'spikePatladi': rgor.patla(o.x, o.y, o.z, o.r, o.hiz); novaSus(); ses.yerde('novaPatla', [o.x, o.y + 0.5, o.z], dinle(), { guc: 1, oyna: 0, gecikme: Math.min(0.15, Math.hypot(o.x - kam.position.x, o.z - kam.position.z) / 343) }); ekran.sarsinti(Math.max(0.25, 1 - Math.hypot(o.x - kam.position.x, o.z - kam.position.z) / 45)); break;
    case 'kureAlindi': kureIs?.dur(); if (b) { hud.uyari('Ulti puanı +1', 1.6); ses.cal('kureAl', { guc: 0.6 }); } break;
    case 'rauntBitti': rhud.rauntSonu(o); novaIs?.dur(); ses.cal((mac.r.kazanan ? 'mac' : 'raunt') + (o.kazanan === 'dost' ? 'Al' : 'Ver'), { guc: 0.6, oyna: 0 }); break;
  }
}
let yariYazi = '';
// Ölünce: izlenen takım arkadaşının omuz arkasından; duvara girmez
const izK = { x: 0, y: 0, z: 0, yaw: 0, hazir: null };
function izleKamera(dt, f) {
  const k = izlenen, L = (a, b) => a + (b - a) * f, x = L(k.on.x, k.x), y = L(k.on.y, k.y) + 1.75 - 0.5 * (k.comel || 0), z = L(k.on.z, k.z); if (izK.hazir !== k) { izK.hazir = k; izK.yaw = k.yaw; }
  let a = k.yaw - izK.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); izK.yaw += a * (1 - Math.exp(-dt * 10)); const v = [Math.sin(izK.yaw) + Math.cos(izK.yaw) * 0.22, 0.1, Math.cos(izK.yaw) - Math.sin(izK.yaw) * 0.22], u = Math.hypot(...v), n = v.map((c) => c / u), i = dunya.isin(x, y, z, n[0], n[1], n[2], 2.8), m = Math.max(0.2, (i ? i.t : 2.8) - 0.25);
  kam.position.set(x + n[0] * m, y + n[1] * m, z + n[2] * m); kam.rotation.set(k.o.pitch * 0.5 - 0.06, izK.yaw, 0); if (kam.fov !== ayar.fov) { kam.fov = ayar.fov; kam.updateProjectionMatrix(); }
}
// Gülle: kamera topun arkasına ve üstüne çekilir (içeriden bakınca yön ve alan seçilmiyor); duvara girmez
function gulleKamera(dt) {
  const top = !!d && !kp && (durum === 'oyun' || durum === 'durak') && bicimi(ben) === 'gulle'; gulK = top ? gulK + (1 - gulK) * (1 - Math.exp(-dt * 9)) : gulK * Math.exp(-dt * 12); if (gulK < 0.01) { gulK = 0; return; }
  const p = kam.position, c = Math.cos(g.pitch), v = [Math.sin(g.yaw) * c, 0.3 - Math.sin(g.pitch), Math.cos(g.yaw) * c], u = Math.hypot(...v), n = v.map((q) => q / u), y = p.y - 0.85 * gulK, i = dunya.isin(p.x, y, p.z, n[0], n[1], n[2], 4), m = Math.max(0.1, (i ? i.t : 4) - 0.3) * gulK;
  p.set(p.x + n[0] * m, y + n[1] * m, p.z + n[2] * m);
}
function govdeKare(dt, f) { // kendi gövden: yalnız biçimdeyken yürütülür, yalnız Gülle'de çizilir
  const q = govdem(); if (!q) return; const L = (a, b) => a + (b - a) * f; if (d && durum !== 'menu' && ben.canli && (q.hep || bicimi(ben) || q.a.bicimGor || q.a.bd)) { if (q.olu) q.dirilt(); if (q.hep) q.silahSec(w.elde); q.guncelle(dt, { x: L(onceki.x, d.x), y: L(onceki.y, d.y), z: L(onceki.z, d.z), yaw: g.yaw, comel: d.comel }, ben, 3, g.pitch); q.kok.visible = gulK > 0.25; } else q.kok.visible = false;
}
// Hile: görünmeyen düşmanların çizgisi. Görünürlük sorgusu seyrek; körken ve menüde çizilmez
const duvarArdi = new DuvarArdi($('#hud'));
function duvarKare(f) {
  if (!yd.hile.duvar || durum !== 'oyun' || yd.carpanlar(BEN).korluk > 0.5) { duvarArdi.guncelle([], izdus); return; }
  const L = (a, b) => (Math.abs(b - a) > 1.5 ? b : a + (b - a) * f), l = []; for (const k of kisiler) {
    if (k.o.takim === ben.takim || !k.o.canli || k.o.tepe || gorunmezMi(k.o)) continue; if (kareNo % 6 === 0 || k.acikta === undefined) k.acikta = ben.canli && yd.gorunurluk(BEN, k.no).gorunur;
    l.push({ no: k.no, p: [L(k.on.x, k.x), L(k.on.y, k.y), L(k.on.z, k.z)], boy: 1.8 - 0.5 * (k.comel || 0), gorunur: k.acikta });
  } duvarArdi.guncelle(l, izdus);
}
function macKare(dt) { // her karede: arayüz ve dünya görüntüsü
  const oz = mac.ozetler.dost, t = oz.spike.tasiyan && oz.spike.tasiyan !== BEN ? kipNo(oz.spike.tasiyan) : null;
  rgor.guncelle(durum === 'durak' && !mac.ag ? 0 : dt, oz, t); rhud.guncelle({ oz, adlar: (no) => mac.kisi.get(no)?.ad, ben: BEN, benCanli: ben.canli, izlenen: !ben.canli && izlenen ? { ad: izlenen.ad, can: izlenen.o.can } : null, ipucu: ben.canli ? mac.r.etkilesim(BEN) : null });
  if (kareNo % 6 === 0) { haritaNok = [...yd.miniHarita('dost').map((q) => ({ x: q.x, z: q.z })), ...kisiler.filter((k) => k.takim === 'dost' && k.o.canli).map((k) => ({ x: k.x, z: k.z, renk: '#7fd8ff' }))]; if (oz.spike.durum === 'yerde' || oz.spike.durum === 'kurulu') haritaNok.push({ x: oz.spike.x, z: oz.spike.z, renk: '#ffd25c' }); }
}

// --- yerdeki silahların görüntüsü
const yerAg = new Map();
function yerCiz() {
  for (const o of yer) { let m = yerAg.get(o.id); if (!m) { m = yerModeli(o.ad, o.skin || ayar.skin[o.ad]); m.castShadow = false; m.rotation.order = 'YXZ'; sahne.dunya.add(m); yerAg.set(o.id, m); } m.position.set(o.x, o.y + 0.02, o.z); m.rotation.set(o.durdu ? 0 : o.t * 5, o.yaw + 1.2, 0); m.visible = Math.hypot(o.x - kam.position.x, o.z - kam.position.z) < 60; }
  if (yerAg.size > yer.length) for (const [id, m] of yerAg) if (!yer.some((o) => o.id === id)) { sahne.dunya.remove(m); yerAg.delete(id); }
}

// --- kamera kipleri
const kp = P.get('kam')?.split(',').map(Number); // x,y,z,yaw°,pitch°
// menü arkası ve ?tur=1 (çekimler haritanın temasında, cizim/tema.js): göz hizasından kısa çekimler, aralarda kararma [x, y, z, yaw°, pitch°]
const kara = document.createElement('div');
kara.style.cssText = 'position:fixed;inset:0;background:#0b1418;pointer-events:none;opacity:0'; $('#efektler').before(kara);
function gez(t, sn) { const TUR = temaS.tur, f = t / sn, i = Math.floor(f) % TUR.length, u = f % 1, q = TUR[i], rad = Math.PI / 180, yw = (q[3] + (u - 0.5) * 9) * rad, il = (u - 0.5) * 1.1; kam.position.set(q[0] - Math.sin(q[3] * rad) * il, q[1], q[2] - Math.cos(q[3] * rad) * il); kam.rotation.set(q[4] * rad, yw, 0); kara.style.opacity = Math.max(0, 1 - Math.min(u, 1 - u) * sn / 0.6); }

const hataP = P.has('hata') ? $('#hata') : null; if (hataP) hataP.hidden = false; const kareler = []; let hz = 0;
function hata(dt, isMs) { kareler.push(dt); if (kareler.length > 120) kareler.shift(); hz += dt; if (hz < 0.25) return; hz = 0; const o = kareler.reduce((a, b) => a + b, 0) / kareler.length, s = [...kareler].sort((a, b) => b - a), i = sahne.r.info.render, b = sahne.r.getDrawingBufferSize(new THREE.Vector2()); R.olcum = { fps: +(1 / o).toFixed(1), ms: +(o * 1000).toFixed(2), enKotu: +(s[1] * 1000 || 0).toFixed(1), cpu: +isMs.toFixed(2), cagri: i.calls, ucgen: i.triangles, parcacik: efekt.p.aktif, en: b.x, boy: b.y, olcek: sahne.olcek }; const q = R.olcum; hataP.textContent = 'FPS ' + q.fps + '   kare ' + q.ms + ' ms (en kötü ' + q.enKotu + ')\nişlemci ' + q.cpu + ' ms\nçizim ' + q.cagri + '   üçgen ' + q.ucgen + '\nparçacık ' + q.parcacik + ' / 300\n' + q.en + 'x' + q.boy + '  ölçek %' + Math.round(q.olcek * 100) + (d ? '\nkonum ' + [d.x, d.y, d.z].map((v) => v.toFixed(1)).join(' ') : ''); }

const sarsinti = new THREE.Vector3(), ekO = {};
// Yerel oyuncunun ekran etkileri: hep sim'deki etkilerden okunur
function ekranOku() {
  for (const k of ['uKor', 'uSer', 'uYan', 'uIyi', 'uAyna', 'uBog', 'uSis', 'uKilit', 'uIzl', 'uSus']) ekO[k] = 0; if (durum !== 'oyun' && durum !== 'durak') return ekO; ekO.uKor = yd.carpanlar(BEN).korluk; { const e = ben.etkiler.find((q) => q.tur === 'kor'); if (e && ekO.uKor > 0.95) ekO.uKor = 1 + Math.min(1, korTam(e) / 2.25); } ekO.uHiz = suzG = Math.max(0, Math.min(1, suzG + (ben.hy.suzuluyor ? 0.09 : -0.12))); // 1'in üstü: kalan tam körlük (küçülen leke)
  for (const e of ben.etkiler) { const s = Math.min(1, e.kalan / (e.tur === 'sersem' ? Math.max(0.4, e.sure * 0.2) : 0.4)), a = { sersem: 'uSer', yanma: 'uYan', iyilesme: 'uIyi', aynada: 'uAyna', sagir: 'uBog', gorunmez: 'uSis', golgede: 'uKilit', izleniyor: 'uIzl', susturma: 'uSus' }[e.tur]; if (a) ekO[a] = Math.max(ekO[a], e.tur === 'yanma' ? 0.7 : e.tur === 'iyilesme' || e.tur === 'izleniyor' ? 0.55 * s : e.tur === 'susturma' ? Math.min(1, (e.sure - e.kalan) * 3) * (bicimi(ben) === 'azman' ? 0.35 : 1) : s); } return ekO;
}
let suzG = 0, son = performance.now(), isO = 0;
let kosF = 0, kayF = 0;
// Sersemleme: nişan yumuşakça gezinir, fare ağırlaşır. Görüntü (bulanıklık) bag.kare'de, burada yalnız bakış.
let serG = 0, serT = 0, serO = [0, 0]; function sersemKare(dt) {
  const e = ben.canli && durum === 'oyun' && ben.etkiler.find((q) => q.tur === 'sersem'), h = e ? Math.min(1, e.kalan / 0.8) : 0; serG += (h - serG) * Math.min(1, dt * 6); if (serG < 0.002) serG = 0; else serT += dt;
  const q = sersemSalinim(serT, serG); g.yaw += q[0] - serO[0]; g.pitch = Math.max(-1.55, Math.min(1.55, g.pitch + q[1] - serO[1])); serO = q;
}
// Uzak El: bakılan silahın üstündeki işaret
const kapiIsaret = new KapiIsareti(), uzakEl = new UzakEl(), uzakV = new THREE.Vector3(); bag.geriB.uzakRet = () => uzakEl.ret();
function uzakKare() {
  const p = ben?.set.pasif; let q = null; if (p?.id === 'uzaktanAlma' && durum === 'oyun' && ben.canli && !alimda && !hedefHarita.acik && !kp) {
    const n = ben.uzakIs?.n || uzaktanHedef(yd, ben).hedef; if (n) { uzakV.set(n.x, n.y + 0.1, n.z).project(kam); if (uzakV.z < 1) q = { x: (uzakV.x + 1) / 2 * innerWidth, y: (1 - uzakV.y) / 2 * innerHeight, bekler: 1 - (ben.uzakEl || 0) / p.bekleme, ceker: ben.uzakIs ? 1 - ben.uzakIs.kalan / p.alma : null }; }
  }
  { const y = durum === 'oyun' && ben?.canli && !alimda && !hedefHarita.acik && !kp && yd.kapilar.length && !spikeYakin() ? dugmeYakin(yd, ben) : null; let r = null; if (y) { q = null; uzakV.set(y.d.x + y.d.nx * 0.12, y.d.y + 0.42, y.d.z + y.d.nz * 0.12).project(kam); if (uzakV.z < 1) r = { x: (uzakV.x + 1) / 2 * innerWidth, y: (1 - uzakV.y) / 2 * innerHeight, tus: tusYaz(ayar.tus.kullan), kalkar: y.k.hedef === 1, bekler: basilir(yd, y.k) ? 1 : 1 - y.k.bek / KAPI.bekle, renk: KAPI_RENK[y.k.hedef ? 'kapali' : 'acik'] }; } kapiIsaret.guncelle(r); }
  uzakEl.guncelle(q);
}
function kare(simdi) {
  requestAnimationFrame(kare); const dt = Math.min(0.1, Math.max(0, simdi - son) / 1000) * R.hiz, ham = (simdi - son) / 1000; son = simdi; zaman += dt; kareNo++; const b0 = performance.now();
  isinma.kare(yukluyor ? 40 : durum !== 'oyun' ? 5 : mac && mac.ozetler.dost.evre !== 'alim' ? 2 : 4); // asıl çizimden önce: ısınma çiziminin izi kalmaz
  if (secim.kare(dt)) { /* çizildi */ } // seçim ekranı açıkken arkadaki dünya çizilmez
  else if (durum === 'kol') {
    vKok.rotation.set(vD[1], vD[0] + Math.PI / 2, 0, 'XYZ'); if (!menu.sur) vD[0] += dt * 0.28; vKam.aspect = innerWidth / innerHeight; vKam.position.set(0, 0.0, (vKam.userData.u || 1) * Math.max(1, 1.5 / vKam.aspect)); vKam.updateProjectionMatrix(); fon.material.uniforms.e.value = vKam.aspect; elde.zaman?.(dt); zamanla(dt); if (vM) { vAlev *= Math.exp(-dt * 7); vM.ozel.rotation[vM.ozel.userData.eksen === 'x' ? 'x' : 'y'] += dt * (1 + vAlev * 20); vKok.position.z = vAlev * 0.05; } const r = sahne.r; r.info.reset(); r.clear(); r.render(vitrin, vKam);
  } else {
    if (mac?.ag) agAdim(); else if (durum === 'oyun') {
      sure += dt; birikim += dt; let n = 0; adimK = 0; const azN = 8 * Math.max(1, R.hiz); while (birikim >= ADIM && n < azN && durum === 'oyun') { adim(); birikim -= ADIM; n++; adimK = n; } if (n >= azN) birikim = 0; if (!P.has('dur')) { /* normal */ }
    }
    const f = Math.min(1, birikim / ADIM);
    if (kp) { kam.position.set(kp[0], kp[1], kp[2]); kam.rotation.set((kp[4] || 0) * Math.PI / 180, (kp[3] || 0) * Math.PI / 180, 0); } else if (P.has('tur') || durum === 'menu') gez(zaman, P.has('tur') ? 5 : 11);
    else if (d) { if (kara.style.opacity !== '0') kara.style.opacity = '0';
      const gy = gozY(d), L = (a, b) => a + (b - a) * f; sersemKare(dt); kam.position.set(L(onceki.x, d.x), L(onceki.goz, gy), L(onceki.z, d.z)); const rad = Math.PI / 180, k = ISABET.kameraPay, h = 1 - Math.exp(-dt * 40); { const n = w.tepmeP, f0 = sonTepme - n; if (f0 > 0 && ben.canli && sonTepmeE === w.elde && w.denge > 0) { g.pitch += f0 * w.denge * rad; tepme[0] -= f0 * w.denge; } sonTepme = n; sonTepmeE = w.elde; } /* ateş kesilince nişan, fareyle karşılanan kadar aşağı düşmez */ tepme[0] += (w.tepmeP * k - tepme[0]) * h; tepme[1] += (w.tepmeY * k - tepme[1]) * h; const s = ekran.sars * ekran.sars * 0.05 * ayar.sarsinti, kt = tepki.kare(dt);
      { const h2 = 1 - Math.exp(-dt * 11), ky = kayiyor(ben); kosF += ((kosuyor(ben) || ky ? 1 : 0) - kosF) * h2; kayF += ((ky ? 1 : 0) - kayF) * h2; } /* Çakın: hızlanınca görüş açılır, kayarken gövde yatar */ kam.rotation.set(g.pitch + tepme[0] * rad, g.yaw + tepme[1] * rad, Math.sin(zaman * 31) * s * 0.7 + kt.yat - 0.075 * kayF + Math.sin(zaman * 15.7) * 0.011 * (kosF - kayF)); if (d.yerde && kosuyor(ben)) kam.position.y -= Math.abs(Math.sin(zaman * 15.7)) * 0.045 * Math.max(0, kosF - kayF); /* depar adımı: ateş edilemezken baş iner kalkar */ kam.translateZ(kt.geri); /* sarsıntı yalnız eksen çevresinde: ekranın ortası hep mermi ışınıdır */ kalGor = oyuncu.kalkan; { const q = durum === 'oyun' ? kalpAtisi(oyuncu.can * 100 / (ben.azamiCan ?? 100)) : null; if (!q) kalpT = 0; else if ((kalpT -= dt) <= 0) { kalpT = q.ara; ses.cal('kalp', { guc: q.guc }); ekran.ac('dusuk', q.ara, 0.35 + q.guc * 0.8); } } if (oyuncu.can <= 0) { kam.position.y = Math.max(d.y + 0.35, gy - (4 - oyuncu.dogus) * 2.6); kam.rotation.z = Math.min(0.5, (4 - oyuncu.dogus) * 1.1); }
      const S = SILAHLAR[w.elde], z = 1 + (w.zum - 1) * w.nisan * w.nisan * (3 - 2 * w.nisan), fv = 2 * Math.atan(Math.tan(ayar.fov * rad / 2) / z * (1 + 0.12 * kosF + 0.07 * kayF)) / rad; if (Math.abs(kam.fov - fv) > 0.01) { kam.fov = fv; kam.updateProjectionMatrix(); } w.gezAcKapa = !ayar.nisanTut; w.durbunTut = ayar.durbunTut; g.zum = 1 + ((S.nisan?.tur === 'durbun' ? ayar.durbunHassas * (ayar.durbunSilah?.[w.elde] ?? 1) : ayar.nisanHassas) * (S.nisan?.hassas ?? 1) / z - 1) * w.nisan; g.zum *= 1 - (1 - SERSEM_DONUS) * serG;
    }
    gulleKamera(dt); govdeKare(dt, f); if (mac && !kp && !ben.canli && izlenen && durum !== 'menu') izleKamera(dt, f);
    if (tepeKam.guncelle({ tepe: d && ben.canli && !kp && durum !== 'menu' ? ben.tepe : null, hedef: ben.inisHedef, kalan: f * ADIM, kam, g, gorus: () => yd.tepeGorus(BEN), dt })) { kam.fov = ayar.fov; kam.updateProjectionMatrix(); }
    if (ben.ayna && durum !== 'menu' && !kp) { const m = yd.mermiler.find((q) => q.no === ben.ayna.mermi); if (m) { kam.position.set(m.x + m.nx * 0.12, m.y + m.ny * 0.12, m.z + m.nz * 0.12); kam.rotation.set(g.pitch, g.yaw, 0); } } // ayna kırığından bakış
    sahne.onAcik = (durum === 'oyun' || !isinma.elBekler) && !ben.ayna && !ben.tepe && gulK < 0.25 && (durum === 'oyun' || durum === 'durak') && !kp && !P.has('tur') && oyuncu?.can > 0 && !P.has('silahsiz');
    if (sahne.onAcik) { const golge = !!dunya.isin(d.x, gozY(d), d.z, GUNES.x, GUNES.y, GUNES.z, 40); elde.guncelle(durum === 'oyun' ? dt : 0, w, d, SILAHLAR[w.elde].hiz, [g.fx, g.fy], golge, suzG); elde.kok.rotation.z = 0.34 * kayF; elde.kok.position.x = 0.02 * kayF; /* kayarken silah yana yatar */ birinci.guncelle(durum === 'oyun' ? dt : 0, ben, d.yerde ? d.yol * 2.9 || 0 : 0, mac?.r.spike.islem?.no === BEN ? mac.r.spike.islem.tur : null); g.fx = g.fy = 0; kam.updateMatrixWorld(); elde.namluDunya(kam, _v); namluP = _v.toArray(); }
    kgor.guncelle(durum === 'durak' && !mac?.ag ? 0 : dt); if (kapiSes.size) for (const [no, s] of kapiSes) { const k = yd.kapilar.find((q) => q.no === no); if (!k || (k.t === k.hedef && !k.bek)) { s.dur(0.06); kapiSes.delete(no); } } // raunt yenilendi: yarım kalan ses susar
    // duvar arkasındaki kuklalar çizilmez (geniş paylı 6 ışın, sıra ile)
    { const a = golgeIste && durum === 'oyun' && ben.canli && UZAKTAN.has(ben.set[ben.elde]?.tur); if (!a) golgeIste = false; golgeG.sec(a, harita); }
    if (sahne.dunya.visible) kisiler.forEach((k, i) => { if (golgeG.acik && k.o.takim !== ben.takim) { const p = [kam.position.x, kam.position.y, kam.position.z]; k.g.gorunur = [1.6, 1, 0.4].some((y) => dunya.goruyor(p, [k.x, k.y + y, k.z])); return; } if ((i + kareNo) % 3) return; const p = kam.position, dx = k.x - p.x, dz = k.z - p.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L * 0.9, nz = dx / L * 0.9, e = [p.x, p.y, p.z]; k.g.gorunur = L < 4 || [0, 1, -1].some((s) => dunya.goruyor(e, [k.x + nx * s, k.y + 1.75, k.z + nz * s]) || dunya.goruyor(e, [k.x + nx * s, k.y + 0.5, k.z + nz * s])); });
    for (const k of kisiler) { if (dt > 0) { k.vx = (k.x - (k.ox ?? k.x)) / dt; k.vz = (k.z - (k.oz ?? k.z)) / dt; if (Math.hypot(k.vx, k.vz) > 9 * Math.max(1, yd.hile.hiz)) k.vx = k.vz = 0; } k.ox = k.x; k.oz = k.z; const p = kam.position, uz = Math.hypot(k.x - p.x, k.z - p.z); if (mac) { k.g.silahSec(k.silah.elde); k.g.isaretAcik = ben.canli || izlenen !== k; const L = (a, b) => (Math.abs(b - a) > 1.5 ? b : a + (b - a) * f); k.g.guncelle(dt, { x: L(k.on.x, k.x), y: L(k.on.y, k.y), z: L(k.on.z, k.z), yaw: k.yaw, comel: k.comel, can: k.can }, k.o, uz, k.o.pitch); } else k.g.guncelle(dt, k, k.o, uz, ayar.kuklaAtes && d ? Math.atan2(d.y - k.y, Math.max(1, uz)) : 0); }
    if (mac) { const q = mac.ozetler.dost.spike.islem; for (const k of kisiler) k.g.nova(k.o.canli && q?.oyuncu === k.no ? q.tur : null); macKare(dt); duvarKare(f); } mac?.ag?.arayuz?.kare(kisiler, izdus);
    for (const [no, q] of kopyalar) { const n = yd.kopyalar.find((c) => c.no === no); if (n) q.guncelle(dt, n, null, Math.hypot(n.x - kam.position.x, n.z - kam.position.z)); }
    for (const [no, q] of yoldaslar) { const n = yd.yoldaslar.find((c) => c.no === no); if (n) q.guncelle(dt, n, yd.oyuncu(n.sahip)?.silah?.elde, Math.hypot(n.x - kam.position.x, n.z - kam.position.z)); }
    nokta.style.opacity = sahne.onAcik && elde.m?.noktali && w.nisan > 0.85 && durum === 'oyun' ? 1 : 0; if (durum === 'oyun' || durum === 'durak') yerCiz(); if (elde.isi > 0.4 && w?.atistan > 0.12 && w.atistan < 2.5 && kareNo % 5 === 0 && sahne.onAcik && dt > 0) efekt.namluDumani(namluP, [0, 0.25, 0], '#ffffff'); if (durum === 'menu' || alimda || kareNo % 8 === 0) siluetSiradaki(); if (kareNo % 6 === 0) { const q = alim.istekCiz(); if (q?.yeni) ses.cal('telsiz', { guc: 0.4 }); if (q?.geldi && w?.yuva.includes(q.geldi)) { ses.cal('satin', { guc: 0.5 }); if (alimda) alim.yenile(); } } if (alimda && kareNo % 20 === 0 && hesap.evre.kalan !== Infinity) alim.yenile(); hava.guncelle(dt, kam, ayar.yagmur, innerHeight); firtinaGok.guncelle(dt, kam, yd.alanlar.some((a) => a.tur === 'firtina' && !a.bitti)); efekt.guncelle(dt, kam, sahne.r.domElement.height); /* tuvalin gerçek yüksekliği: ekran ölçeği ve değişken çözünürlükte parçacık boyu bozulmasın */ ekran.guncelle(dt, zaman); { sarsinti.copy(bag.kare(dt, kam, ekranOku)).multiplyScalar(ayar.sarsinti); kam.position.add(sarsinti); } uzakKare(); if (hedefHarita.acik) { const q = haritaHedefi(yd, hedefHarita.x, hedefHarita.z, false), m = hedefHarita.t.menzil; hedefHarita.ciz({ x: d.x, z: d.z, yaw: g.yaw }, mac ? haritaNok : kuklalar.filter((k) => k.can > 0 && k.gorunur), ben.yuva[ben.elde]?.secim || [], !!q && (!m || Math.hypot(hedefHarita.x - d.x, hedefHarita.z - d.z) <= m)); } if (yetHud && d && (durum === 'oyun' || durum === 'durak')) yetHud.hud.guncelle(hudVeri()); if (deneme) deneme(dt); if (panel) panel(ham); if (durum === 'oyun' || durum === 'durak') { const h = Math.hypot(d.vx, d.vz) / SILAHLAR[w.elde].hiz; const cg = mac && !ben.canli && izlenen ? izlenen.o : oyuncu; /* izlerken alttaki can izlenen dostunkidir (kendi 0'ın değil) */ hud.guncelle(dt, { can: cg.can, azamiCan: ben.azamiCan, kalkan: cg.kalkan, kalkanTur: cg.kalkanTur, skin: skinOf(w.elde), noktali: elde.m?.noktali, kredi: hesap.sinirsiz ? '∞' : hesap.kredi.toLocaleString('tr-TR'), alinir: oyuncu.can > 0 && !alimda ? yerdeBul(yer, d, g.yaw)?.ad : null, w, d, yaw: g.yaw, pxDer: innerHeight / 2 / Math.tan(kam.fov * Math.PI / 360) * Math.PI / 180, yer: V.yerAdi(d.x, d.z), sure: mac ? Math.ceil(mac.ozetler.dost.kalan) : sure, izdus, hareketSes: d.yerde && h > HAREKET.sesEsigi ? h : 0, hedef: bag.on.son, noktalar: mac ? haritaNok : kuklalar.filter((k) => k.can > 0 && k.gorunur) }); if (!mac && kareNo % 6 === 0) { const e = [d.x, gozY(d), d.z]; for (const k of kuklalar) { const v = yon(g.yaw, g.pitch), dx = k.x - d.x, dz = k.z - d.z; k.gorunur = (dx * v[0] + dz * v[2] > 0 && yd.gorusAcik(e, [k.x, k.y + 1.5, k.z])) || k.o.etkiler.some((q) => q.tur === 'isaretli') ? 1 : 0; } } }
    sahne.ciz(zaman); kam.position.sub(sarsinti); if (!P.has('sabit') && !yukluyor) sahne.olcekle(ham);
    ses.kare(dt, kam, dunya, durum === 'oyun' ? ekO.uBog || 0 : 0);
  }
  konusma.kare();
  isO += (performance.now() - b0 - isO) * 0.1; if (hataP) hata(ham, isO);
}
import { zamanU, atisU } from './cizim/skin-desen.js';
function zamanla(dt) { zamanU.value += dt; atisU.value = vAlev; }

const R = window.__rasat = { hiz: 1, yavas(h) { this.hiz = h; for (const a of document.getAnimations()) a.playbackRate = Math.max(0.02, h); }, get harita() { return harita.userData.ucgen; }, get say() { return harita.userData.say; }, haritaBekle, get haritaKimlik() { return V.KIMLIK; }, yuklemeMs: 0, sahne, dunya, efekt, ekran, hud, menu, g, kuklalar, THREE, ses, konusma, anlat, elde, ayar, get d() { return d; }, get w() { return w; }, get oyuncu() { return oyuncu; }, get durum() { return durum; }, basla() { dog(); basla(); }, adim, olayIsle, vur, hasarAl, kare, dog, alim, alimAc, yer, disOlay, sonOlum: null, get hesap() { return hesap; }, sec(ad) { silahKoy(w, ad, {}, disOlay); }, kalkanTak,
  yd, bag, yefekt, yses, birinci, kopyalar, hedefHarita, karakterSec, karakterEkrani, yetenekAl, yetenekSat, yetenekDoldur, KARAKTERLER, get ben() { return ben; }, get karakter() { return karakter; }, get sinirsiz() { return yetenekSinirsiz; }, set sinirsiz(v) { yetenekSinirsiz = v; }, get yetHud() { return yetHud; },
  isabetSina: async (o) => (await import('./isabet-sina.js')).isabetSina(R, o), macBaslat, macBitir, macaGir, get isinma() { return isinma; }, isinmaMs: 0, macTablo, izle, rhud, get rgor() { return rgor; }, macSonuc: null, get mac() { return mac; }, get kisiler() { return kisiler; }, get izlenen() { return izlenen; }, oyna() { basla(); }, set macSecim(v) { macSecim = v; },
  tepeKam, yoldaslar, get lobi() { return lobi; }, lobiyeGit, omurgaDene() { yetenekDoldur(); yd.omurgaDurumu(BEN); ben.omurga.les = ben.omurga.esik - 1; return ben.omurga; }, // antrenman: bir sonraki öldürme ultiyi tetikler
  bas(bitler) { ekBit |= typeof bitler === 'string' ? YETENEK_DUGME[bitler.toUpperCase()] : bitler; } };
let deneme = null, panel = null; R.bak = (x, y, z, yaw = 0, pitch = 0) => { kp.splice(0, 5, x, y, z, yaw, pitch); return new Promise((f) => setTimeout(f, 250)); }; menu.o.degisti();
if (P.has('silah') || P.has('skin')) { for (const a of Object.keys(ayar.skin)) if (P.get('skin')) ayar.skin[a] = P.get('skin'); }
if (P.has('kam') || P.has('tur')) { govde.className = ''; durum = 'izle'; } else { govde.className = 'menude'; menu.ana(); }
if (P.has('oyna') || P.has('efekt')) { dog(); if (SILAHLAR[P.get('silah')]) { const a = P.get('silah'); silahKoy(w, a); w.elde = a; w.cekme = 0; elde.sec(a, skinOf(a)); } basla(); if (P.has('alim')) alimAc(); }
if (P.has('koleksiyon')) { menu.silah = P.get('silah') || 'tufek'; menu.koleksiyon(); }
if (P.has('efekt')) { const { efektDenemesi } = await import('./efekt-deneme.js'); deneme = efektDenemesi(R, P); }
if (P.has('gelistirici')) { const { gelistirici } = await import('./gelistirici.js'); panel = gelistirici(R); }
if (P.has('hizlimac')) { const { hizliMac } = await import('./gelistirici.js'); hizliMac(R, { hiz: +P.get('hiz') || 4, kazan: +P.get('kazan') || 3, taraf: P.get('taraf') || 'saldiran', zorluk: P.get('zorluk') || 'orta', tohum: +P.get('tohum') || 5, otomatik: P.get('hizlimac') !== 'elle' }); }
sessionStorage.dene = 0; R.yuklemeMs = Math.round(performance.now() - t0); requestAnimationFrame(kare);
// Duraklatma ekranında Esc: oyuna döner; alt sayfalarda (ayarlar, tuşlar) bir geri gider
addEventListener('keydown', (e) => { if (e.code !== 'Escape' || e.repeat) return; if (durum === 'oyun' && !alimda && (hedefHarita.acik || (escBizde && document.pointerLockElement))) { e.preventDefault(); if (!haritaVazgec()) { escKilidi(false); document.exitPointerLock(); } return; } if (durum === 'oyun' && !alimda && !document.pointerLockElement && !KILITSIZ) { e.preventDefault(); durakla(); return; } /* fare hiç kilitlenmediyse Esc yine menüyü açar */ if (durum === 'menu' && menu.nerede === 'ayar') { e.preventDefault(); menu.geri(); return; } if (durum !== 'durak') return; e.preventDefault(); if (menu.nerede === 'durak') menu.o.devam(); else menu.geri(); });
// Duraklatma ekranı klavyeyle: Enter / Boşluk devam eder (başka düğme odaktaysa onu seçer), oklar gezdirir. Antrenmanda ajan tuşu seçim ekranını açar.
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  if (durum === 'oyun' && !mac && !alimda && !hedefHarita.acik && ayar.tus.ajan.includes(e.code)) { e.preventDefault(); durakla(); if (document.pointerLockElement) document.exitPointerLock(); karakterEkrani(oyunaGir); return; }
  if (durum !== 'durak' || menu.nerede !== 'durak' || document.querySelector('.ks')) return; const l = [...document.querySelectorAll('#menu .m button')], i = l.indexOf(document.activeElement), yon = { ArrowDown: 1, ArrowUp: -1 }[e.code];
  if (yon) { e.preventDefault(); l[(i < 0 ? (yon > 0 ? 0 : l.length - 1) : (i + yon + l.length) % l.length)]?.focus(); } else if (i < 0 && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); menu.o.devam(); }
});
