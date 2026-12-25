// Yetenek simgeleri: hepsi bu oyun için elle çizilmiş 48x48 yollar. Renk yazı renginden gelir; class="d" dolu parçadır.
const kanat = [-56, -28, 0, 28, 56].map((a) => '<path class="d" d="M22.300 4c3.400 4 4.200 8 3.900 14h1.300v1.800h-1.700v5.200h-3.400v-5.200h-1.700V18h1.300z" transform="rotate(' + a + ' 24 40)"/>').join('');
const CIZIM = {
  koza:'<ellipse cx="24" cy="24" rx="13" ry="20"/><path d="M14 12l23 14M12 20l22 15M12 29l17 12M15 35l21-20M12 27l20-19"/>' ,
  agTuzagi:'<path d="M4 24h40M24 4v40M10 10l28 28M10 38l28-28M24 8l12 4 4 12-4 12-12 4-12-4-4-12 4-12zM24 16l8 8-8 8-8-8z"/>',
  tavanAgi:'<path d="M5 7h38M24 7v15M12 13l12 10 12-10M15 38l9-15 9 15"/>' ,
  // poyraz
  canta: '<path d="M9 21c0-6 5-9 13-9s13 3 13 9l1 18c-9 3-20 3-28 0zM14 12c1-8 15-8 16 0"/><path d="M8 27c9 4 19 4 28 0"/><path class="d" d="M13 25h4v10h-4zM27 25h4v10h-4z"/><path d="M36 20c6-1 7 4 5 8"/><path class="d" d="M41 28l1.500 3.500 3.500.5-3 2.500 1 3.500-3-2-3 2 1-3.500-3-2.500 3.500-.5z"/>',
  cekimCekirdegi: '<path d="M24 24c0-4 6-4 6 1s-8 8-12 2 2-15 10-13 12 12 7 19-17 8-24 0"/><path d="M41 7l-5 5M7 9l5 5"/>',
  atilma: '<path d="M24 9l15 15-15 15M5 15h14M10 24h20M5 33h14"/>',
  enerjiBicaklari: '<g transform="translate(3.6 5) scale(.85)">' + kanat + '<path d="M17 41a8 6 0 0 1 14 0"/></g>',
  // kor
  atesDuvari: '<path d="M4 41h40"/><path class="d" d="M10 36c-5-6 0-9 0-15 5 4 7 10 3 15zM23 36c-7-8 0-13 0-24 8 8 10 17 4 24zM37 36c-5-6 0-9 0-15 5 4 7 10 3 15z"/>',
  yakiciBomba: '<path d="M27 6l9 5-9 16-9-5zM24 5l15 9"/><path class="d" d="M13 43c-7-6 0-10-1-16 7 4 9 11 5 16zM27 43c-4-4 0-6 0-10 5 3 6 7 3 10z"/>',
  dikeySicrama: '<path d="M24 5v24M14 15L24 5l10 10"/><path class="d" d="M24 44c-9-4-7-9-3-13 0 3 2 4 3 1 5 4 8 8 0 12z"/><path d="M11 42c-2-3-1-6 1-8M37 42c2-3 1-6-1-8"/>',
  geriDonus: '<path d="M11 15a16 16 0 1 1-3 11M10 5v11h11"/><path class="d" d="M24 33c-7-4-4-9 0-14 5 5 7 10 0 14z"/>',
  // fitil
  takipRobotu: '<path d="M9 33a15 15 0 0 1 30 0zM24 18v-7M24 11l7-5"/><circle class="d" cx="24" cy="27" r="3.4"/><circle cx="15" cy="38" r="4"/><circle cx="33" cy="38" r="4"/>',
  atesKuresi: '<circle cx="28" cy="29" r="13"/><path class="d" d="M28 37c-8-4-4-9-1-15 6 4 9 11 1 15z"/><path d="M4 8l9 9M14 5l5 7M4 19l7 4"/>',
  kavisliDuman: '<path class="d" d="M12 40a8 8 0 0 1-1-16 8 8 0 0 1 8-10 10 10 0 0 1 18 4 7.500 7.500 0 0 1 4 13 7 7 0 0 1-6 9z"/><path d="M4 45h34M42 45h2M5 9c4-4 8-4 11-1M3 15c2-1 4-1 5 0"/>',
  roketatar: '<path d="M17 21L31 7c6-2 10-2 11-1s1 5-1 11L27 31zM17 21l-9 2 5 5M27 31l-2 9-5-5"/><circle class="d" cx="32" cy="16" r="3"/><path d="M14 34L5 43"/>',
  // vektor
  hareketCapasi: '<path d="M5 43l20-20M19 17l12 12M25 23l7-7"/><path d="M27 6c9-1 16 6 15 15l-6-2M27 6l2 6"/><circle class="d" cx="6" cy="42" r="3"/>',
  karanlikDalga: '<path d="M7 19c3 3 3 7 0 10M16 14c6 6 6 14 0 20M26 9c9 9 9 21 0 30"/><path class="d" d="M36 5c12 12 12 26 0 38 6-12 6-26 0-38z"/>',
  gucAlani: '<ellipse cx="24" cy="37" rx="19" ry="6"/><path d="M15 21l9-9 9 9M15 30l9-9 9 9"/>',
  havayaKaldirma: '<circle cx="24" cy="17" r="10"/><path class="d" d="M24 11l5 6h-3v6h-4v-6h-3z"/><path d="M12 42V32M24 42v-8M36 42V32M6 42h36"/>',
  // esik
  yavaslatma: '<path d="M24 5l8 12-8 25-8-25zM16 17h16"/><path d="M10 25l-5 9 7 8M38 25l5 9-7 8"/>',
  kavisliFlas: '<path d="M5 42C6 29 12 23 20 21" stroke-dasharray="4 4"/><path class="d" d="M30 5l2 10 10-3-6 8 8 6-11 0 0 10-6-9-7 3 3-9-5-6 9 0z"/>',
  golgeDumani: '<circle cx="24" cy="24" r="17"/><path class="d" d="M24 7a17 17 0 0 1 0 34c8-9 8-25 0-34z"/><path d="M13 19c4 3 4 7 0 10"/>',
  haritaIsinlanma: '<path d="M5 35l19-8 19 8-19 8z"/><ellipse cx="24" cy="18" rx="8" ry="13"/><path class="d" d="M24 10l4 8-4 8-4-8z"/>',
  // maresal
  iyilestirme: '<path d="M37 13A17 17 0 1 0 41 27"/><path class="d" d="M21 14h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/><path d="M42 8l-4 6-6-3"/>',
  parcaliBomba: '<circle cx="24" cy="24" r="8"/><circle class="d" cx="24" cy="24" r="2.600"/><path class="d" d="M5 5l9 3-6 6zM43 5l-3 9-6-6zM5 43l3-9 6 6zM43 43l-9-3 6-6z"/>',
  haritaDumani: '<path d="M14 25a6 6 0 0 1 1-12 9 9 0 0 1 17-1 6.500 6.500 0 0 1 2 13z"/><path d="M6 43l5-10h26l5 10zM19 33l-2 10M29 33l2 10"/>',
  yorungeSaldirisi: '<ellipse cx="24" cy="11" rx="18" ry="6"/><path class="d" d="M21 11h6l3 27H18z"/><path d="M8 38c4 6 28 6 32 0"/>',
  // mercan
  kristalDuvar: '<path d="M5 42V20l5-7 5 7v22zM15 42V13l5-8 5 8v29M25 42V17l5-7 5 7v25M35 42V24l4-5 4 5v18z"/><path class="d" d="M18 20h4v14h-4z"/>',
  kisaIsinlanma: '<path d="M14 7C5 14 5 34 14 41M34 7c9 7 9 27 0 34"/><path class="d" d="M26 17l8 7-8 7z"/><path d="M14 24h3M21 24h3"/>',
  yonluFlas: '<path d="M7 24l9-13 9 13-9 13z"/><circle class="d" cx="16" cy="24" r="3.400"/><path d="M29 24h14M28 16l12-8M28 32l12 8"/>',
  diriltme: '<path d="M24 43V22M24 31c-9 0-13-5-14-13 9 0 14 5 14 13zM24 31c9 0 13-5 14-13-9 0-14 5-14 13z"/><circle class="d" cx="24" cy="9" r="4"/><path d="M12 43h24"/>',
  // perde
  yanki: '<circle cx="17" cy="14" r="6"/><path d="M6 41c0-11 4-16 11-16s11 5 11 16"/><path d="M27 8a6 6 0 0 1 0 12M31 26c4 2 6 7 6 15" stroke-dasharray="4 3"/><path d="M36 9a7 7 0 0 1 0 10M41 28c2 3 2 8 2 13" stroke-dasharray="2 4"/>',
  aynaKirigi: '<path d="M20 4l17 10 4 17-16 13L9 33l3-19z"/><path d="M15 24c5-6 13-6 18 0-5 6-13 6-18 0z"/><circle class="d" cx="24" cy="24" r="2.800"/>',
  nabiz: '<path d="M4 25h9l4-9 7 18 5-13 3 4h12"/><path d="M10 13C17 4 31 4 38 13M10 36c7 9 21 9 28 0"/>',
  perdeAlani: '<path d="M5 7h38M9 7c1 14-1 24-4 34 8-2 13-12 14-34M39 7c-1 14 1 24 4 34-8-2-13-12-14-34"/><path class="d" d="M24 20l3 6-3 6-3-6z"/>',
  // yas
  agit: '<path d="M24 5c7 10 11 15 11 21a11 11 0 0 1-22 0c0-6 4-11 11-21z"/><path d="M18 26c1 4 3 6 6 6M8 40c5 4 8-2 13 1s9 3 19-1"/>',
  sonNefes: '<path d="M7 17c6 7 16 7 22 0M10 22l-3 4M18 24v5M26 22l3 4"/><path d="M12 36h19c7 0 7-9 1-9M18 42h22c5 0 5-7 1-8"/>',
  ruhIcme: '<path d="M10 24h28c0 9-6 13-14 13s-14-4-14-13zM24 37v6M16 43h16"/><path class="d" d="M24 20c-6-4-3-8 1-15 1 5 6 11-1 15z"/>',
  mezarCagrisi: '<path d="M14 42V24a10 10 0 0 1 20 0v18M7 42h34"/><path class="d" d="M24 36c-6-3-3-8 0-13 4 5 5 10 0 13z"/><path d="M9 25c-4-4 3-7-1-13M39 25c4-4-3-7 1-13M24 10c-3-3 2-4 0-7"/>',
  // omurgakiran
  kucukYoldas: '<circle cx="17" cy="11" r="6"/><path d="M6 42c0-14 4-21 11-21s11 7 11 21"/><circle class="d" cx="36" cy="25" r="4"/><path d="M29 42c0-8 2-12 7-12s7 4 7 12M31 17l9-3"/>',
  tepeBakisi: '<path d="M8 20c8-11 24-11 32 0-8 11-24 11-32 0z"/><circle class="d" cx="24" cy="20" r="4"/><path d="M24 32v11M17 37l7 7 7-7M12 6l3 5M36 6l-3 5M24 3v6"/>',
  donma: '<path d="M15 44l-5-18 7-19h14l7 19-5 18z"/><path d="M24 15v18M16 19.500l16 9M32 19.500l-16 9"/><path class="d" d="M24 20l4 4-4 4-4-4z"/>',
  omurgaKiran: '<path class="d" d="M18 5h12l-2 5h-8zM18 13h12l-2 5h-8zM21 30h12l-2 5h-8zM21 38h12l-2 5h-8z"/><path d="M18 7l-8 3M30 7l8 3M18 15l-8 4M30 15l8 4M21 32l-9 3M33 32l7 3M9 27l9-4 5 4 6-5 10 2"/>',
  // tebdil (Azman)
  gulle: '<circle cx="26" cy="25" r="14"/><path d="M26 11c-7 6-7 22 0 28M12.500 22c8 5 19 5 27 0"/><path class="d" d="M29 18l-7 9h4l-2 7 8-10h-4z"/><path d="M3 18h6M2 27h6M5 36h7"/>',
  kivilcimKosusu: '<path class="d" d="M31 4L17 25h8l-5 19 17-25h-9z"/><path d="M4 14h13M3 24h9M5 34h11"/>',
  izSuren: '<path class="d" d="M24 42c-8 0-10-5-6-10l6-6 6 6c4 5 2 10-6 10z"/><ellipse cx="11" cy="24" rx="4" ry="5.500"/><ellipse cx="19" cy="12" rx="4" ry="6"/><ellipse cx="30" cy="12" rx="4" ry="6"/><ellipse cx="38" cy="24" rx="4" ry="5.500"/>',
  // cakin
  akimKoridoru: '<path d="M8 43L15 6M40 43L33 6"/><path d="M4 34l6-7-3-2 6-8M44 34l-6-7 3-2-6-8"/><path class="d" d="M24 13l6 9h-4v13h-4V22h-4z"/>',
  sekenSarj: '<circle class="d" cx="35" cy="13" r="6"/><path d="M5 9c4 8 6 16 8 27 2-14 5-20 9-20s6 7 8 20M35 3v2M45 13h-2M42 6l-1.500 1.500M42 20l-1.500-1.500"/><path d="M6 39c3 3 11 3 14 0M23 39c3 3 11 3 14 0"/>',
  simsekKosu: '<circle class="d" cx="31" cy="8" r="4.500"/><path d="M29 16l-9 9 8 6-4 12M20 25l-8 3M29 16l4 8 8-1M28 31l-9 3-7 8"/><path d="M4 12h12l-4 6h7M3 22h6"/>',
  yildirimTopu: '<circle cx="33" cy="17" r="10"/><path class="d" d="M35 9l-8 9h5l-2 8 8-10h-5z"/><path d="M22 24C12 29 8 34 9 42M9 42l-5-5M9 42l6-4M43 24c1 9-5 16-17 18" /><path d="M20 12l-6-3M20 17h-7"/>',
  gokInisi: '<path class="d" d="M27 3L15 20h8l-5 14 15-19h-8z"/><path d="M5 40c4-6 34-6 38 0M12 44c5-3 19-3 24 0M24 36v8"/><path d="M7 30l-3-5M41 30l3-5"/>',
  simsekAdimi: '<path d="M4 36l11-8-4-5 13-6-3-6L44 8"/><path class="d" d="M44 8l-13-2 5 11z"/><path d="M5 24h5M10 43h12M27 28h8M24 36h15"/>',
  firtina: '<path d="M11 21a7 7 0 0 1 2-14 10 10 0 0 1 19-1 8 8 0 0 1 5 15z"/><path class="d" d="M25 23l-7 10h5l-3 10 9-13h-5l3-7z"/><path d="M11 26l-4 7h4l-3 8M38 26l-4 7h4l-3 8"/>',
  canliHat: '<path d="M4 30l8-3 4 3-4 7H4M44 30l-8-3-4 3 4 7h8"/><path class="d" d="M27 2L16 18h6l-4 12 14-17h-7z"/><path d="M12 24l-3-6M36 24l3-6M24 33v11M20 40l4 4 4-4"/>',
  // sarkac: makara, bağlanmış bilek, saçaklı perde, salınan kişi, dönen makaradan savrulan kordonlar
  dugum: '<path d="M14 6h20M14 24h20M17 6v18M31 6v18"/><path class="d" d="M18 9h12v12H18z"/><path d="M31 19c9 2 9 10 1 11-9 1-19 1-20 6s13 7 24 4"/><path d="M20 33v10M28 32v10"/>',
  gergi: '<path d="M5 4v40M43 4v40"/><path d="M5 11c12 5 26 5 38 0"/><path class="d" d="M10 14h4v22l-2 4-2-4zM18 16h4v25l-2 4-2-4zM26 16h4v22l-2 4-2-4zM34 14h4v25l-2 4-2-4z"/>',
  sarkac: '<path d="M8 5h32"/><path d="M24 5L38 30"/><circle class="d" cx="40" cy="34" r="5.500"/><path d="M8 28c5 10 14 16 24 16M8 28l-3 6M8 28l6 3" /><path d="M24 5L16 22" stroke-dasharray="3 4"/>',
  dolama: '<path class="d" d="M17 17h14l-3 7 3 7H17l3-7z"/><path d="M31 18c6-1 10-5 9-12M31 30c2 6 7 9 13 7M17 31c-6 1-10 5-9 12M17 18c-2-6-7-9-13-7"/><path d="M24 14V5M24 34v9"/>',
  // tunc: hortum ağzından açılan koni, kazandan çıkan üç kor, buharla kalkan zırh, basınç göstergeli top
  buharPuskurtme: '<path class="d" d="M4 19h11v10H4z"/><path d="M15 21l5-2v10l-5-2M4 29c0 8 6 10 12 10"/><path d="M24 21c6-1 7-7 13-7 4 0 7 3 7 6M24 27c6 1 7 7 13 7 4 0 7-3 7-6M25 24h17"/>',
  korSiseleri: '<path d="M7 24h16v14a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5zM10 24v-4h10v4M7 31h16"/><path d="M17 16c0-7 6-11 12-11M21 18c3-4 8-5 13-4M25 24c4-2 8-1 11 2"/><path class="d" d="M31 2l5 3-3 4-5-2zM36 11l5 3-3 4-4-3zM37 25l5 3-3 5-4-4z"/>',
  kazanKalkisi: '<path class="d" d="M16 12h16v13H16z"/><path d="M19 12V6h10v6M16 18h-4v8M32 18h4v8"/><path d="M19 28c-4 4 2 6-2 11M24 28c-3 5 3 7 0 13M29 28c4 4-2 6 2 11M8 43h32"/><path d="M40 14V4M36 8l4-4 4 4"/>',
  basincTopu: '<circle cx="14" cy="15" r="10"/><path d="M14 15l5-5M8 19h1M19 19h1M14 25v5"/><path class="d" d="M5 30h16v10H5z"/><path d="M21 32c8-1 12-7 23-8M21 35h23M21 38c8 1 12 6 23 7"/>',
  // siper: taş eşikte duran kapı, kapının arkasında koşu, kaldırılan kanat, tokmak ve çevresine yayılan çağrı
  esikTasi: '<path d="M12 5h24v32H12zM20 5v13M28 5v13M12 18h24M12 25h24"/><path class="d" d="M6 38h36v6H6z"/><path d="M20 25v12M28 25v12"/>',
  kapiHamlesi: '<path class="d" d="M31 5l9 3v34l-9-3z"/><circle cx="21" cy="11" r="4.500"/><path d="M19 18l-6 10 8 5-3 11M13 28l-7 8M20 20l9 4M3 14h8M2 21h7"/>',
  kapiKaldir: '<path d="M13 14h22v28H13zM20 14v11M28 14v11M13 25h22"/><path class="d" d="M13 30h22v5H13z"/><path d="M24 2v7M20 5l4-4 4 4M7 24v12M41 24v12"/>',
  toplan: '<path class="d" d="M20 6h8v7h-8z"/><circle cx="24" cy="22" r="9"/><path class="d" d="M20 30h8v5h-8z"/><path d="M10 12c-6 7-6 15 0 22M38 12c6 7 6 15 0 22M14 42h20"/>',
  // fener: duvarda kırılan ışın, mercekten açılan itiş hüzmesi, sehpada mercek ve üç kol, duvarı delen kalın ışın
  kirikIsik: '<path d="M44 4v40" stroke-width="4"/><path class="d" d="M5 12a6 6 0 0 1 9-5l3 8a6 6 0 0 1-12-3z"/><path d="M17 13l25 11L12 42M20 41l-8 1 4-7"/><path d="M36 17l4-5M38 31l4 5M34 24h-5" />',
  itisHuzmesi: '<path class="d" d="M4 17h9v14H4z"/><path d="M13 19c3 3 3 7 0 10M17 18L43 6M17 30l26 12"/><path d="M20 24h20M34 18l7 6-7 6M22 20l8-3M22 28l8 3"/>',
  mercekKur: '<circle cx="19" cy="17" r="12"/><circle cx="19" cy="17" r="7"/><circle class="d" cx="19" cy="17" r="3"/><path d="M19 29v6M19 32L9 45M19 32l10 13"/><path d="M34 17h10M33 11l9-5M33 23l9 5"/>',
  fenerTaramasi: '<path class="d" d="M3 18h9v12H3z"/><path d="M12 19h14M12 29h14M34 19h11M34 29h11M14 24h31"/><path d="M26 5h8v11M26 5v11M26 32v11h8V32"/><path d="M8 13V8M4 14L1 10M12 14l3-4"/>',
  // ebru: bizden çıkan boyanın sardığı kişi, içinde ebru dönen damla, önünde perdeyle kayan kişi, taranmış teknede kırılan yön
  boyaBagi: '<circle class="d" cx="30" cy="8" r="4.500"/><path d="M30 14v13M30 18l-8-4M30 18l8-4M30 27l-5 9M30 27l5 9"/><path d="M4 42c4-12 12-16 22-15s16-3 12-7-20-1-17 5 14 6 20 1"/><path d="M20 45h20" stroke-dasharray="3 4"/>',
  boyaDamlasi: '<path d="M24 4c7 10 14 16 14 25a14 14 0 0 1-28 0C10 20 17 14 24 4z"/><path class="d" d="M24 19c6 2 8 8 5 12-3 4-10 3-10-2 0-3 4-5 6-2 1-3-1-5-4-5 0-1 1-3 3-3z"/><path d="M13 31c3 7 14 11 21 3"/>',
  boyaSuzulus: '<circle class="d" cx="17" cy="10" r="4.500"/><path d="M17 16l-4 11 8 5M13 27l-9 8M17 20l9 2"/><path d="M33 5c5 5-4 9 1 15s-5 9 1 14M41 5c5 5-4 9 1 15s-5 9 1 14"/><path d="M4 42c6-5 9 3 15 0s9 3 15 0 7 0 10 0"/>',
  gerceklikKirilmasi: '<circle cx="24" cy="24" r="19"/><path d="M8 17c5-5 9 4 15 0s10 4 17-1M6 25c6-5 10 4 17 0s12 4 19-1M9 33c5-5 9 4 15 0s9 3 15-1"/><path class="d" d="M24 3l5 8h-3.500v6h-3v-6H19zM24 45l5-8h-3.500v-5h-3v5H19z"/>',
  // tutsu
  canPayi: '<path d="M24 42C9 32 5 25 7 17c2-8 12-9 17-1 5-8 15-7 17 1 2 8-2 15-17 25z"/><path class="d" d="M24 35c-7 0-8-6-3-11 0 3 2 4 3 4 2-3 0-6 0-9 7 5 9 16 0 16z"/>',
  curutenTutsu: '<path d="M15 25h18l-3 10H18zM18 35l-3 7M30 35l3 7M24 36v6"/><path d="M24 21c-6-4 5-7 0-12M17 21c-5-4 2-6-1-10M31 21c5-4-2-6 1-10"/><path class="d" d="M18 28h12l-1.500 4h-9zM8 38l3-3v6zM40 38l-3-3v6z"/>',
  buhur: '<path d="M9 31a7 7 0 0 1 1-14 10 10 0 0 1 19-4 8 8 0 0 1 10 8 5.500 5.500 0 0 1-1 10z"/><path d="M15 24c4-4 7 3 11-1s6 0 7 0"/><path class="d" d="M24 45l-5-8h10z"/>',
  kullerden: '<path d="M8 43c4-7 28-7 32 0z"/><path d="M24 36c-11-1-14-10-9-18 1 4 3 5 5 5-1-8 2-13 8-18-1 8 9 11 8 21-1 6-5 10-12 10z"/><path class="d" d="M24 33c-5-1-6-6-1-11 0 4 6 5 1 11z"/>',
  azman: '<path d="M10 41C3 27 8 14 14 5c-1 11 4 15 10 15s11-4 10-15c6 9 11 22 4 36"/><path class="d" d="M14 26l8 4-6 3zM34 26l-8 4 6 3z"/><path d="M15 41l4-5 5 5 5-5 4 5"/>',
};
CIZIM.agCekisi = CIZIM.sarkac;
CIZIM.agDugumu = CIZIM.dugum;
export const SIMGELI = Object.keys(CIZIM);
// Bilinmeyen kimlikte boş baklava döner; ekran bozulmaz
export const yetenekSimge = (kimlik) => '<svg class="ysim" viewBox="0 0 48 48" aria-hidden="true">' + (Object.hasOwn(CIZIM, kimlik) ? CIZIM[kimlik] : '<path d="M24 9l15 15-15 15L9 24z" stroke-dasharray="5 4"/>') + '</svg>';
