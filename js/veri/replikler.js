// REPLİKLER: bütün konuşma metinleri burada (özgün, Türkçe). Yeni söz = ilgili listeye bir satır.
// Gerçek ses kaydına geçiş: KAYIT'a 'poyraz.secim.0': 'sesler/poyraz_secim_0.ogg' gibi yol yazılır; o söz artık dosyadan çalar, altyazı aynı kalır.
// {n} sayı, {b} bölge gibi yerler konuşurken doldurulur.
export const KAYIT = {};

// ses: cihazdaki Türkçe okuma sesine uygulanan perde (0-2) ve hız. Ayrı aktörler gelene dek karakterler böyle ayrışır.
export const SPIKER = {
  ses: { perde: 0.95, hiz: 1.12 },
  rauntBasSal: ['Raunt {n}. Nova sizde; bir bölgeye kurun.', 'Raunt {n}. Saldırı sırası sizde.'],
  rauntBasSav: ['Raunt {n}. Bölgeleri tutun.', 'Raunt {n}. Savunma sizde.'],
  macSayisiBiz: ['Maç sayısı sizde. Bitirin.'], macSayisiOn: ['Maç sayısı rakipte. Bu rauntu verirseniz biter.'],
  uzatma: ['Uzatma. İki raunt farkı açan kazanır.'], yari: ['Taraflar değişti.'],
  son30: ['Son otuz saniye.'], son10: ['On saniye kaldı.'],
  novaKuruldu: ['Nova kuruldu. {b} bölgesi.'], novaCozuldu: ['Nova söndürüldü.'], novaPatladi: ['Nova patladı.'],
  rauntAl: ['Raunt sizin.', 'Rauntu aldınız.'], rauntVer: ['Raunt rakibin.', 'Rauntu kaybettiniz.'],
  silindi: ['Takım silindi. Tek başına.'], tekKaldin: ['Ayakta bir tek sen varsın.'],
  macAl: ['Maç sizin. Dünyanız bir gün daha ayakta.'], macVer: ['Maç bitti. Öbür dünya kazandı.'],
};

// Türler: secim · raunt · yetenek · ultiDost (takımın duyar: uyarı) · ultiDusman (rakip duyar: tehdit) · oldurme · dostOlum · dolum · nova
export const REPLIK = {
  poyraz: { ses: { perde: 1.35, hiz: 1.25 },
    secim: ['Kapıyı açık bırakın, ben zaten içerideyim.', 'Rüzgâr yön sormaz. Ben de.'], raunt: ['Hızlı girelim, hava bizden yana.', 'Göz kırpmayın, kaçırırsınız.', 'Öteki dünyanın rüzgârı bayat kokuyor.'],
    yetenek: ['Rüzgârla yükseliyorum!', 'Esiyorum, çekil!', 'Bir nefes, bir adım.'], ultiDost: ['Kesiciler yörüngede, önümü açın!', 'Yolu ben biçiyorum, arkamdan gelin!'], ultiDusman: ['Beş kesici, beş isim. Seninki hangisi?', 'Koş istersen. Rüzgâr daha hızlı.'],
    oldurme: ['Uçtu gitti.', 'Rüzgârı duydun, beni duymadın.', 'Çok yavaştın.'], dostOlum: ['Birimiz düştü, tempoyu bozmayın!', 'Hayır... Bunu geri alacağım.'], dolum: ['Şarjör değişiyor, iki nefes!', 'Boşaldım, ört beni!'], nova: ['Nova burada, sahipsiz!', 'Nova gözümün önünde!'] },
  kor: { ses: { perde: 0.65, hiz: 1 },
    secim: ['Son köz bende. Üfleyen yanar.', 'Güneşim söndü. Sıra sizinkinde değil.'], raunt: ['Isınmaya başladım.', 'Yakacak çok, vakit az.', 'Karanlığı bilirim. Oraya dönmem.'],
    yetenek: ['Alev yürüyor!', 'Yer yanacak, basmayın!', 'Gözlerinizi kapayın!'], ultiDost: ['İzimi bıraktım, düşersem dönerim!', 'Önden ben giderim, ölüm bana borçlu!'], ultiDusman: ['Beni bir kez öldürmek yetmez.', 'Söndüm sanırsan arkana bak.'],
    oldurme: ['Kül oldu.', 'Bir güneş daha battı.', 'Isısı bile kalmadı.'], dostOlum: ['Bir ateşimiz söndü. Bedeli ağır olacak.', 'Onun közünü ben taşırım.'], dolum: ['Dolduruyorum, ateş sizde!', 'Namlu soğusun, bir an!'], nova: ['Nova şurada, daha sıcak!', 'Nova yerde, gördüm!'] },
  fitil: { ses: { perde: 1.55, hiz: 1.35 },
    secim: ['Plan şu: patlat, bak, tekrar patlat!', 'Sırtımdaki şey bip diyorsa sorun yok. Galiba.'], raunt: ['Kim gürültü istemişti?', 'Bunu dün gece hurdadan yaptım, kapağını açmayın!', 'Benim şehrimde sessizlik ayıptır!'],
    yetenek: ['Kaçılın, bunun kumandası bozuk!', 'Atıyorum, sonra anlatırım!', 'Oyuncak yolda!'], ultiDost: ['Büyük olanı çıkardım, yanımda durmayın!', 'Barut topu hazır, kulakları kapatın!'], ultiDusman: ['Bil bakalım bu düğme ne yapıyor!', 'Size hediye getirdim, biraz hızlı gelecek!'],
    oldurme: ['Çalıştı! Gerçekten çalıştı!', 'Garantisi yoktu zaten.', 'Bunu deftere yazıyorum!'], dostOlum: ['Olamaz, onu tamir edemem!', 'Bunu ödeteceğim, faiziyle!'], dolum: ['Mermi bitti, vida atayım mı?', 'Dolduruyorum, oyalayın şunları!'], nova: ['Aa, Nova! Sökebilir miyim?', 'Nova burada, dokunmayın, tamam dokunun!'] },
  vektor: { ses: { perde: 1.05, hiz: 1.02 },
    secim: ['Ağırlık bir görüş meselesi.', 'Hesap tamam. Düşecek olan biz değiliz.'], raunt: ['Kuvvetler dengede. Şimdilik.', 'Konum alın. Gerisini alan halleder.', 'İki evren aynı noktada duramaz.'],
    yetenek: ['Merkeze düşecekler.', 'Yönü ben veriyorum, bakmayın.', 'Bu mesafe artık kısa.'], ultiDost: ['Onları kaldırıyorum, siz indirin!', 'Askı küresi yolda, hazır olun!'], ultiDusman: ['Zemininizi geri alıyorum.', 'Yukarı bakmayın. Zaten oradasınız.'],
    oldurme: ['Denklem sadeleşti.', 'Beklenen sonuç.', 'Düşüş kaçınılmazdı.'], dostOlum: ['Bir vektör eksildi. Yeniden hesaplıyorum.', 'Dengeyi bozdular. Düzelteceğim.'], dolum: ['Yeniden yükleme. Üç saniye.', 'Şarjör boş, açımı tutun.'], nova: ['Nova tespit edildi.', 'Nova yerde, konumu kesin.'] },
  esik: { ses: { perde: 0.45, hiz: 0.88 },
    secim: ['Yarım buradayım. Yarım çoktan vardı.', 'İki dünya beni istemedi. İkisini de bilirim.'], raunt: ['Duvarların arası kalabalık.', 'Beni bekleyin. Ya da beklemeyin, vardım.', 'Çarpışma sesini duyuyor musunuz? Ben hep duyuyorum.'],
    yetenek: ['Araya giriyorum.', 'Gölge yerini aldı.', 'Gözlerine karanlık doldu.'], ultiDost: ['Eşiği geçiyorum, arkalarını tutarım!', 'Öteye geçiyorum, dikkatleri sizde kalsın!'], ultiDusman: ['Hangi yanındayım? Yanlış.', 'Kapıyı kilitledin. Ben kapı değilim.'],
    oldurme: ['Arada kaldı.', 'Bir parçan burada kalacak.', 'Öbür dünyadaki sen de hissetti.'], dostOlum: ['Geçti... ama dönmedi.', 'Onu boşlukta ararım. Sonra.'], dolum: ['Bir an... dağılıyorum.', 'Boş. Örtün beni.'], nova: ['Nova iki yerde birden parlıyor. Biri burada.', 'Nova yerde.'] },
  maresal: { ses: { perde: 0.6, hiz: 0.98 },
    secim: ['Harita önümde. Geri kalanı disiplin.', 'Bin yıl savaştım. Bugün de kazanırım.'], raunt: ['Herkes yerini bilsin.', 'Acele eden ölür, bekleyen de. Zamanında gidin.', 'Karşıdaki ben olsam sola oynardım. O da öyle yapacak.'],
    molly: ['Moli!', 'Moli geliyor!', 'Moli yolda, yanaşmayın!'],
    yetenek: ['Emir verildi.', 'Duman iniyor, hatta girin.', 'Destek yolda, asker.'], ultiDost: ['Yörünge mührü iniyor, alanı boşaltın!', 'Gök benim emrimde, geri çekilin!'], ultiDusman: ['Başınızı kaldırın. Son emriniz geliyor.', 'Bu mevzi artık bana ait.'],
    oldurme: ['Saf dışı.', 'Hat yarıldı, ilerleyin.', 'Cesurdu. Yetmedi.'], dostOlum: ['Bir askerim düştü. Hattı kapatın!', 'Yasını sonra tutarız. Mevzi!'], dolum: ['Dolduruyorum, ateşi kesmeyin!', 'Mühimmat! Koruyun!'], nova: ['Nova açıkta, emniyete alın!', 'Nova görüldü, haritaya işledim.'] },
  mercan: { ses: { perde: 1.2, hiz: 0.95 },
    secim: ['Kırılan yerden parlarız.', 'Denizim taş oldu. Sizinki olmasın.'], raunt: ['Yakın durun, sizi toplarım.', 'Yavaş akın, dalga gibi.', 'Yaranız varsa saklamayın.'],
    yetenek: ['Kehribar tutuyor.', 'Seti kurdum, arkasına geçin.', 'Yaranı bana bırak.'], ultiDost: ['Onu geri getiriyorum, beni koruyun!', 'Daha bitmedi, kalk ayağa!'], ultiDusman: ['Devirdiğiniz kalkıyor. Bir daha deneyin.', 'Deniz aldığını geri verir. Size değil.'],
    oldurme: ['Bunu istemezdim.', 'Kıyıya vurdun.', 'Artık acımaz.'], dostOlum: ['Dayan, sana geliyorum!', 'Hayır, elimden kaydı...'], dolum: ['Bir an, dolduruyorum.', 'Mermim bitti, yanımda kalın!'], nova: ['Nova burada, usulca.', 'Nova yerde, birimiz alsın.'] },
  perde: { ses: { perde: 1.1, hiz: 0.92 },
    secim: ['Beni gördüğünü sandın. Güzel.', 'Aynanın bu yanı daha loş.'], raunt: ['Sessiz girelim. Alkış sonra.', 'Gördüğünüz her şeye inanmayın. Bana da.', 'Öbür yüzüm karşı takımda. Onu ben tanırım.'],
    yetenek: ['Yansımam önden gidiyor.', 'Ayna yerinde, izliyorum.', 'Kıpırdayan kendini ele verir.'], ultiDost: ['Perdeyi indiriyorum, içeri gelin!', 'Artık yokuz. Yakın durun!'], ultiDusman: ['Işıklar söndü. Kaç kişiydik?', 'Boş odaya ateş etmek ister misin?'],
    oldurme: ['Yanlış yansımaya baktın.', 'Perde kapandı.', 'Beni hiç görmedi.'], dostOlum: ['Bir yüzümüz eksildi.', 'Onu gördüler. Beni göremeyecekler.'], dolum: ['Dolduruyorum. Bakmayın.', 'Boş kaldım, oyalayın.'], nova: ['Nova orada, parıltısı gerçek.', 'Nova yerde. Bu sefer yansıma değil.'] },
  yas: { ses: { perde: 0.85, hiz: 0.82 },
    secim: ['Adını söyle. Birinin hatırlaması gerek.', 'Kafesimde yer var.'], raunt: ['Bu sabah kimse ağlamasın. Akşam ben ağlarım.', 'Ölüler kalabalık. Beni onlar taşıyor.', 'Kendi dünyamda herkesi gömdüm. Burada yalnız onları.'],
    yetenek: ['Ağıt başladı.', 'Son nefesi bana kaldı.', 'Bir ruh, bir adım daha.'], ultiDost: ['Mezarlar açılıyor, yanımda dövüşün!', 'Düşen her can bana güç, durmayın!'], ultiDusman: ['Mezarını sen kazdın. Ben yalnız çağırıyorum.', 'Adını taşa yazdım bile.'],
    oldurme: ['Seni unutmam.', 'Kafese hoş geldin.', 'Sustu.'], dostOlum: ['Ruhunu ben taşırım.', 'Biri daha... yükün hafif olsun.'], dolum: ['Bekleyin... dolduruyorum.', 'Mermim sustu.'], nova: ['Nova burada. Soğuk yanıyor.', 'Nova sahipsiz kalmış.'] },
  omurgakiran: { ses: { perde: 0.3, hiz: 0.9 },
    secim: ['Dik dur. Kıracağım yeri göreyim.', 'Dünyamda diz çökmeyen kalmadı.'], raunt: ['Yarısı bana. Kalanı kendiliğinden düşer.', 'Korku kemikten başlar.'],
    yetenek: ['Tepeden bakınca hepiniz küçüksünüz.', 'Vur bakalım, taş kesildim.', 'Yoldaş, yanımda kal.'], ultiDost: ['Yarısını bana bırakın, gerisi çöker!', 'Omurgaları çatırdıyor, dayanın!'], ultiDusman: ['Duyduğun ses senin sırtından geliyor.', 'Yarınız öldü. Öbür yarınız biliyor.'],
    oldurme: ['Çat.', 'Bir omurga eksik.'], dostOlum: ['Eğildi. Ben eğilmem.', 'Onun yerine iki tane alırım.'], dolum: ['Doluyor. Sabret, sıra sana gelecek.', 'Mermi bitti, yumruk var.'], nova: ['Nova yerde. Eğilip alın.', 'Nova burada.'] },
  tebdil: { ses: { perde: 0.75, hiz: 1.15 },
    secim: ['Hangi yüzümle geleyim?', 'Derim eskidi. Yenisini orada giyerim.'], raunt: ['Kokunuzu aldım bile.', 'Av başladı, sesinizi kısın.', 'Bugün kaç ayak üstünde koşsam?'],
    yetenek: ['Kemiklerim yer değiştiriyor.', 'Bu bedeni sevdim.', 'Kabuk kapandı, yol verin!'], ultiDost: ['Son kılığıma girdim, bıçakları çekin!', 'Namlular susacak, dişinize güvenin!'], ultiDusman: ['Silahın sustu. Dişlerim susmaz.', 'Tetiğe bas bakalım. Sonra kaç.'],
    oldurme: ['Tadı metal gibi.', 'Sürüden biri eksildi.', 'Kaçışın güzeldi.'], dostOlum: ['Sürümden biri düştü. İzini sürerim.', 'Kan kokusu bizden. Bunu ödeyecekler.'], dolum: ['Pençe olsa dolmazdı, bekleyin!', 'Mermi bitti, hırlarım o zaman.'], nova: ['Nova burada, kokusu yakıyor.', 'Nova yerde, izini buldum.'] },
  cakin: { ses: { perde: 1.22, hiz: 1.24 },
    secim: ['Pil dolu. Ben de öyle.', 'Durunca kaşınıyorum, hadi çıkalım!'], raunt: ['Göz kırparsan kaçırırsın.', 'İlk ben girerim, siz izimi takip edin.', 'Ayaklarımın altı karıncalanıyor.'],
    yetenek: ['Tutabilirsen tut!', 'Kablolar gerildi, geçiyorum!', 'Sek, sek, çat!'], ultiDost: ['İki elim de canlı hat, açılın!', 'Sigortayı attırıyorum!'], ultiDusman: ['Topraklaman var mı senin?', 'Saçların dik dik olacak!'],
    oldurme: ['Devren kapandı.', 'Fazla akım aldı.', 'Yetişemedin ki.'], dostOlum: ['Birimizin fişi çekildi. Hızlanıyorum.', 'Dayanın, iki saniyede oradayım!'], dolum: ['Şarjör değişiyor, pil değil!', 'Bir nefeslik, dolduruyorum!'], nova: ['Nova bende gibi titreşiyor, burada!', 'Nova yerde, koşuyorum!'] },
  tutsu: { ses: { perde: 0.9, hiz: 0.88 },
    secim: ['Közü uyandırdım, gidelim.', 'Ardımda yalnız koku kalır.'], raunt: ['Ağır ağır yanan geç söner.', 'Duman nereye derse oraya.', 'Bugün kimin külünü savuracağız?'],
    yetenek: ['Solu bakalım, tatlı gelir.', 'Perdeyi indiriyorum.', 'Payımı alırım.'], ultiDost: ['Külüm daha soğumadı!', 'Gömmeyin, kalkıyorum!'], ultiDusman: ['Beni bir kere söndürmek yetmez.', 'Borcumu seninle ödeyeceğim.'],
    oldurme: ['Kokun da dağıldı.', 'Bir tutam kül daha.', 'Sessizce söndü.'], dostOlum: ['Onun için bir çubuk yakarım.', 'Dumanı tütüyor hâlâ, öcünü alın.'], dolum: ['Közü tazeliyorum.', 'Bir nefes müsaade.'], nova: ['Nova burada, havası ağır.', 'Nova yerde, dumanla örteyim.'] },
};
export const TURLER = ['secim', 'raunt', 'yetenek', 'ultiDost', 'ultiDusman', 'oldurme', 'dostOlum', 'dolum', 'nova'];
// Öncelik 1 (sohbet) .. 5 (sonuç); oran: her fırsatta söylenme olasılığı
export const ONCELIK = { secim: [3, 1], raunt: [1, 0.8], yetenek: [1, 0.35], molly: [2, 1], ultiDost: [4, 1], ultiDusman: [4, 1], oldurme: [2, 0.45], dostOlum: [2, 0.5], dolum: [1, 0.35], nova: [3, 1] };
export const SPIKER_ONCELIK = { son30: 3, son10: 4, novaKuruldu: 4, tekKaldin: 3, silindi: 4, yari: 4, rauntAl: 5, rauntVer: 5, macAl: 5, macVer: 5, novaCozuldu: 4, novaPatladi: 4, rauntBasSal: 4, rauntBasSav: 4, macSayisiBiz: 5, macSayisiOn: 5, uzatma: 5 };
