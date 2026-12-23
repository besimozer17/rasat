// Yeteneklerin arayüz yazıları (tek satır) ve ortak ad çözümü. Sayılar ve adlar sim/yetenek/kadro.js'ten gelir.
import { KARAKTERLER, YETENEKLER, PASIFLER, setKur } from '../sim/yetenek/kadro.js';
export const ACIKLAMA = {
  canta: 'Yapışan çanta; patlatınca seni ve düşmanı savurur.',
  cekimCekirdegi: 'Yakındaki herkesi ortasına çeker; bir yere ya da birine çarpan sersemler.',
  atilma: 'İlk basış hazırlar, ikincisi gittiğin yöne hızla atar.',
  enerjiBicaklari: 'Beş kesici: tek tek isabetli, sağ tıkla hepsi birden.',
  atesDuvari: 'İlerleyen, görüşü kapatan ve yakan bir alev hattı.',
  yakiciBomba: 'Yerden iki kez seker, üçüncüde 8 saniyelik geniş bir ateş açar.',
  dikeySicrama: 'Alevle dümdüz yukarı sıçrarsın.',
  geriDonus: 'Bir iz bırakır; 10 saniye içinde ölürsen ya da süre dolunca tam canla oraya dönersin.',
  takipRobotu: 'Önündeki düşmanı bulup kovalayan patlayıcı robot.',
  atesKuresi: 'Yere değince kısa süre yanan bir ateş alanı açar.',
  kavisliDuman: 'Tuşu tuttukça yönünü büktüğün kısa süreli duman.',
  roketatar: 'Tek atımlık, geniş alanlı ağır roket.',
  hareketCapasi: 'Bir noktaya tutunur, seni oraya doğru çeker.',
  karanlikDalga: 'Duvarlardan geçer; değdiğinin görüşünü ve duyuşunu kısar.',
  gucAlani: 'Takımının koşusunu, atışını ve doldurmasını yüzde 10 hızlandıran alan.',
  havayaKaldirma: 'Yönlendirdiğin küre patlayınca çevredeki herkes 4 saniye havada asılı kalır.',
  yavaslatma: 'Yere yayılan kristal; içindeki herkesi yarı hıza düşürür, zıplamasını alçaltır.',
  kavisliFlas: 'Köşeyi dönen, bakanı kör eden ışık.',
  golgeDumani: 'Uzağa yolladığın, içi boş gölge küresi görüşü keser.',
  haritaIsinlanma: 'Haritadan seçtiğin yere geçersin; gölgen vurulursa iptal olur.',
  iyilestirme: 'Baktığın takım arkadaşını zamanla iyileştirir.',
  parcaliBomba: 'Patlar, sonra çevreye dört küçük bomba daha saçar.',
  haritaDumani: 'Haritadan seçtiğin yerlere uzun süreli duman indirir.',
  yorungeSaldirisi: 'İşaretlediğin alana 2 saniye sonra ışın iner; içinde kalan ölür, görüş de kesilir.',
  kristalDuvar: 'Dört parçalı kehribar set; 2 saniyede güçlenir, 35. saniyeden sonra erir.',
  kisaIsinlanma: 'Kısa bir hazırlıkla yakındaki noktaya geçersin.',
  yonluFlas: 'Yön verdiğin çekirdek, önünde bakanları kör eder.',
  diriltme: 'Düşen bir takım arkadaşını tam canla geri getirir.',
  yanki: 'Senin gibi koşan sahte bir kopya yollar.',
  aynaKirigi: 'Yüzeye yapışan ayna; oradan bakar, gördüğünü işaretlersin.',
  nabiz: 'Yayılan halka, o an koşan düşmanları gösterir.',
  perdeAlani: 'İçindeki takımı görünmez yapan alan; kalabalıkta kısa sürer.',
  agit: 'Ruh harcar; içine gireni yavaşlatan bir ağıt alanı açar.',
  sonNefes: 'Son ölümün olduğu yerde hayalet uyanır, gördüğünü işaretler.',
  ruhIcme: 'Bir ruh harcayıp iyileşirsin; fazlası geçici kalkan olur.',
  mezarCagrisi: 'Yakındaki her ölüm bir sütun diker; topladığın ruh iyileştirir.',
  kucukYoldas: 'Yanında yürüyen, sen ateş ettikçe ateş eden küçük yoldaş.',
  tepeBakisi: 'Kısa süre yukarıdan bakar, düşmanların yerini görürsün.',
  donma: 'Olduğun yerde donarsın; hasar almaz, ateş edemezsin.',
  omurgaKiran: 'Pasif ulti: yeterince düşman öldürünce kendiliğinden tetiklenir.',
  kivilcimKosusu: 'Kıvılcım saçan bir koşucuya dönüşür, çok hızlı koşarsın; hasarın yarısını alırsın.',
  izSuren: 'Koku alan bir iz sürücüye dönüşür, en yakın rakibe giden yolu yerde çizgi olarak görürsün.',
  gulle: 'Zırhlı bir topa dönüşüp yuvarlanırsın; çevren elektriklidir, çarptığın sersemler.',
  azman: 'Raunt sonuna kadar pençeli bir deve dönüşür, çevrendeki bütün ateşli silahları susturursun.',
};
// Nasıl kullanılır: en çok iki kısa satır (\n ile ayrılır). 'Tuş' yeteneğin kendi tuşudur.
export const KULLANIM = {
  canta: 'Tuş: baktığın yere fırlat, yeniden bas: patlat. Yapışır; 5 sn yaşar, 5 m iter, 1,5 sn sonra hasar da verir.\nKombo: arka arkaya iki çanta hızını toplar.',
  cekimCekirdegi: 'Sol tık: at (3 sn uçar, seker). Sağ tık: yanında beklet (8 sn). Yön: tuşa yeniden bas, baktığın yere bir kez döner.\n0,8 sn sonra 6 m içini çeker; çarpan 1,4 sn sersemler, hemen ateş et.',
  atilma: 'Tuş: hazırlan (1 sn). Yön: 7,5 sn içinde yeniden bas, bastığın hareket tuşu yönüne 10 m atılırsın; dururken ileri.\nSersem ya da ağır kristaldeyken yarı yol gidersin.',
  enerjiBicaklari: 'Sol tık: tek kesici, öldürünce beşi de yenilenir. Sağ tık: kalanların hepsi, yenilenmez.\nKoşarken ve havada da tam isabet, 80 m menzil; süzülmeyle birleştir.',
  atesDuvari: 'Sol tık: 21 m düz hat. Yön: sol tıkı basılı tut, fareyi çevir, hat kıvrılır; bırakınca düz gider, geri dönmez.\n8 sn yanar, görüşü keser. İçinde durursan iyileşirsin.',
  parcaliBomba: 'Sol tık: uzağa at. Sağ tık: alttan, kısa at. 2,25 sn sonra patlar.\n2,5 m içinde tam hasar, en çok 5,5 m; ardından dört küçük bomba saçılır.',
  dikeySicrama: 'Tuş: anında 4 m yukarı, havada da olur. Yön: hareket tuşlarıyla süzül; yatay hızın korunur.',
  geriDonus: 'Tuş: izi bırak (ilk 1 sn silah yok), 10 sn içinde saldır. Kalkanın o anki değerine döner.\nDönüş 2,4 sn sürer; izi güvenli yere bırak.',
  takipRobotu: 'Sol tık: baktığın yöne sal. Yön: sonradan verilemez; duvardan seker, 15 m içinde gördüğünü kovalar.\n0,7 sn açılır, 5 sn yaşar, 60 canı var, 6 m patlar.',
  atesKuresi: 'Sol tık: uzağa at. Sağ tık: alttan, kısa at. En çok 1,5 sn uçar.\n4,5 m alan 4 sn yanar. Kombo: köşedekini ateşle çıkar, roketle vur.',
  kavisliDuman: 'Tuşa dokun: düz at. Yön: tuşu basılı tut, fareyle çevir (en çok 2 sn); bırakınca düşer, bir daha dönmez.\n3,35 m duman 2,5 sn sürer; geçerken kullan.',
  roketatar: 'Tuş: eline al (10 sn süren var), sol tık: ateşle. Düz gider, 7 m patlar, seni geri iter.\nKristal seti ve robotları tek vuruşta kırar.',
  hareketCapasi: 'Yön: çekilmek istediğin yere bak, tuşa bas. 10 m menzil; 0,75 sn sonra saniyede 22,5 m hızla çekilirsin.\nHavadayken basarsan beklerken asılı kalırsın.',
  karanlikDalga: 'Sol tık: baktığın yöne yolla, sonradan dönmez. 25 m gider, duvardan geçer, 2 sn 7 m’den ötesini gizler.\nTakım arkadaşını da etkiler. Kombo: hemen arkasından gir.',
  gucAlani: 'Tuş: baktığın yere anında fırlat, eline almazsın. 6 m alan 12 sn sürer.\nÇıkınca etkisi 4 sn daha sürer; içinden geçip saldır.',
  havayaKaldirma: 'Tuş: eline al (6 sn), sol tık: at. Yön: fareyi çevir, küre 2 sn izler; yeniden sol tık: patlat.\nBu sırada ateş edemezsin. 7 m içi 4 sn asılı kalır, hemen vur.',
  yavaslatma: 'Sol tık: uzağa at. Sağ tık: kısa at. Yere değince 5,5 m alan açılır, 7 sn sürer.\nKombo: ateşle birleştir, içindeki kaçamaz. Koşan ve zıplayan ses çıkarır.',
  kavisliFlas: 'Yön: sol tık sola, sağ tık sağa kıvrılır; köşenin açığına nişan al. 0,6 sn sonra açılır, duvara değerse durur.\nEn çok 1,5 sn kör eder, seni de; arkanı dön.',
  golgeDumani: 'Yön: fareyle bak; sol tık basılı uzaklaştırır, sağ tık yakınlaştırır (5–80 m). Tuşa yeniden bas: yolla.\nDuvardan geçer, 1 sn’de açılır; 4,1 m, 15 sn. İçi boştur.',
  haritaIsinlanma: 'Tuş: haritayı aç, istediğin yere tıkla (menzil sınırı yok). Tuşa yeniden bas: vazgeç, puan yanar.\nİlk 1,5 sn yerinde, sonraki 2,5 sn varıştaki gölgen vurulabilir.',
  iyilestirme: 'Sol tık: baktığın yaralı arkadaş (en çok 14 m). Sağ tık: kendin.\n5 sn’de 100 can; hasar alınca kısa süre duraklar, siperde kullan.',
  yakiciBomba: 'Sol tık: at. Yön: hedefin önüne nişan al, yerden iki kez seker; duvardan da döner.\n4,5 m alan 8 sn yanar. Kombo: Nova çözülürken at, saniyede 60 hasar.',
  haritaDumani: 'Tuş: haritayı aç. Yön: sol tık yer seçer ya da kaldırır (55 m menzil), sağ tık hepsini indirir.\nDuvar arkasına da iner; 1 sn’de gelir, 4,15 m, 19 sn. Her duman bir hak.',
  yorungeSaldirisi: 'Tuş: haritayı aç. Yön: alana tıkla (60 m menzil, duvar arkası olur). 2 sn sonra 9 m ışın 3 sn vurur.\nKombo: Nova çözene ya da havada asılı kalana indir.',
  kristalDuvar: 'Sol tık: baktığın zemine kur (15 m). Yön: tuşa bas 90 derece döner; sağ tıkı basılı tut, fareyle serbest çevir.\n10,4 m en, 40 sn. Üstünde durursan seni yükseltir.',
  kisaIsinlanma: 'Yön: gideceğin yere bak, sol tık. En çok 15 m, görüş hattı gerekir; kutu üstü olur.\nGeçiş 0,7 sn; bu sırada ateş edemezsin.',
  yonluFlas: 'Sol tık: at (3 sn uçar, seker). Sağ tık: yanında beklet (8 sn). Yön: tuşa yeniden bas, baktığın yere bir kez döner.\n0,5 sn sonra açılır, en çok 1,5 sn kör eder; arkanı dön.',
  diriltme: 'Sol tık: düşen arkadaşına bak ve kullan (en çok 12 m, görüş hattı).\n3,3 sn sürer, kalkansız kalkar; önüne kehribar set kur.',
  yanki: 'Yön: bak, sol tık; kopya o yöne düz koşar (6 sn), sonradan dönmez.\nTek hasarla dağılır; ateş edenin yerini öğren.',
  aynaKirigi: 'Sol tık: aynayı baktığın yüzeye yapıştır. Tuşa yeniden bas: 3 sn aynadan bak (45 m); yönü yüzeyin baktığı yandır.\nBakarken gövden hareketsizdir; güvenli yerde kullan.',
  nabiz: 'Tuş: 20 m çevrene anında yayılır. Duran ve yavaş yürüyen görünmez.\nYankı ile koşturup ardından kullan.',
  perdeAlani: 'Sol tık: baktığın yere kur (30 m menzil, 8 m alan). İçinde ateş edip yetenek kullanamazsın.\n6–10 sn sürer, içerideki arkadaş sayısı kısaltır. Hasar alan 1 sn görünür.',
  agit: 'Sol tık: uzağa at. Sağ tık: kısa at. Bir ruh harcar; 5 m alan 4 sn sürer.\nİçindeki düşman yavaşlar, ayak sesi de duymaz.',
  sonNefes: 'Tuş: anında; son ölümün yerinde hayalet 3 sn bakar, 25 m içini işaretler.\nBir ruh harcar, önce bir ölüm olmalı.',
  ruhIcme: 'Tuş: 3 sn’de 50 can; hasar alsan da sürer.\nDolu candaki fazlası kısa süreli kalkan olur.',
  mezarCagrisi: 'Yön: fareyle bak; sol tık basılı ileri iter, sağ tık geri çeker (3–30 m). Tuşa yeniden bas: mezarı dik.\nSen ölene ya da raunt bitene kadar: 4 m içindeki düşman yavaşlar ve görünür; 30 m içindeki her ölümde yeni mezar.',
  kucukYoldas: 'Tuş: yanına çağır; en çok 6 m uzağında yürür, yön verilmez, sen ateş edince ateş eder.\nAynı anda bir yoldaş; 60 canı var.',
  tepeBakisi: 'Tuş: yüksel, 2,5 sn yukarıdan bak. Yukarıdayken vurulmazsın, silah kullanamazsın.',
  donma: 'Tuş: 2 sn don; hasar almaz, kıpırdamazsın. Nova patlaması yine öldürür.\nTakımın yetişene kadar hayatta kalmak için kullan.',
  omurgaKiran: 'Tuşu yoktur: puan doluyken yeterli öldürmede kendiliğinden çalışır.',
  kivilcimKosusu: 'Tuş: 0,5 sn’de dönüş, 5 sn koş. Yeniden bas: erken çık; silahın 0,6 sn sonra elinde.\nAteş ve yetenek yok, ayak sesin uzaktan duyulur; kaçarken ya da alana girerken kullan.',
  izSuren: 'Tuş: 0,5 sn’de dönüş, 6 sn boyunca çizgiyi izle; yarım saniyede bir yenilenir. Yeniden bas: erken çık.\nAteş edemezsin; izlenen rakip izlendiğini bilir, uzaklık yazmaz.',
  gulle: 'Tuş: toplan, 3 sn yuvarlan. Yön: fareyle bak, yavaş döner. Yeniden bas: erken çık; duvara dik çarparsan açılırsın.\n3 m içi elektriklidir; çarptığın 2,5 sn sersemler, hemen çık ve vur.',
  azman: 'Tuş: 0,8 sn’de dönüş; ölene ya da raunt bitene kadar geri dönemezsin. Yalnız pençe, yetenek yok; Nova kurup çözebilirsin.\n15 m içinde takımının silahı da susar; dışarıdakiler sana ateş edebilir.',
};
export const PASIF_ACIKLAMA = {
  suzulme: 'Havadayken zıplamayı basılı tut: yavaşça süzülürsün.',
  atesIyilesme: 'Kendi ateşinde yanmaz, iyileşirsin: ateş başına en çok 50 can. Çıkınca da sürer, hasar alınca duraklar.',
  uzaktanAlma: 'Uzaktaki silahı ya da nesneyi etkileşimle kendine çekersin.',
  izBirakmaz: 'Üstündeki işaretler yarı sürede silinir.',
  yirtici: 'Bıçakla herkesten yüzde 30 hızlı saldırırsın; her biçimde geçerlidir.',
  ruhHasadi: 'Yakında ölenlerin ruhunu toplarsın; en çok dört ruh taşınır.',
};
export const ROL = { poyraz: 'Düellocu', kor: 'Düellocu', fitil: 'Düellocu', vektor: 'Öncü', esik: 'Kontrolcü', maresal: 'Kontrolcü', mercan: 'Koruyucu', perde: 'Öncü', yas: 'Düellocu', tebdil: 'Düellocu' };
export const YUVA_TUS = { c: 'yetC', q: 'yetQ', e: 'yetE', x: 'ulti' };
// Yuva verisinin yetenek kimliği: açıkça verilen > karakterin yuvası > ada göre
export function kimlikBul(v, karakter, yuva) {
  if (v?.kimlik) return v.kimlik; const k = KARAKTERLER[karakter]?.[yuva.toUpperCase()]; if (k) return k;
  return Object.keys(YETENEKLER).find((a) => YETENEKLER[a].ad === v?.ad) || '';
}
// Seçim ekranı için: pasif + dört yuva
export function setYazisi(karakter) {
  const s = KARAKTERLER[karakter]; if (!s) return [];
  const tanim = setKur(karakter); // yuva kuralı uygulanmış sayılar
  const l = [{ yuva: 'pasif', ad: s.pasif ? PASIFLER[s.pasif].ad : 'Pasif yok', aciklama: s.pasif ? PASIF_ACIKLAMA[s.pasif] || '' : 'Bu karakterin pasif yeteneği yok.', yok: !s.pasif }];
  for (const y of ['c', 'q', 'e', 'x']) { const id = s[y.toUpperCase()], t = tanim[y.toUpperCase()]; l.push({ yuva: y, kimlik: id, ad: t.ad, aciklama: ACIKLAMA[id] || '', kullanim: KULLANIM[id] || '', hak: t.hak || 1, bedava: t.bedava ?? t.hak ?? 1, fiyat: t.fiyat || 0, bekleme: t.bekleme || 0, oldurme: t.oldurme || 0, gerekli: t.ulti || 0, ruh: t.ruh || 0, sinirsiz: !!t.sinirsiz }); }
  return l;
}
