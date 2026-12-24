// Yetenek simgeleri: hepsi bu oyun için elle çizilmiş 48x48 yollar. Renk yazı renginden gelir; class="d" dolu parçadır.
const kanat = [-52, -26, 0, 26, 52].map((a) => '<path class="d" d="M24 7l2.6 13L24 27l-2.6-7z" transform="rotate(' + a + ' 24 42)"/>').join('');
const CIZIM = {
  // poyraz
  canta: '<path d="M11 20h26v19H11zM18 20v-6h12v6M11 27h26"/><circle class="d" cx="24" cy="32" r="3.4"/><path d="M5 25v9M43 25v9"/>',
  cekimCekirdegi: '<path d="M24 24c0-4 6-4 6 1s-8 8-12 2 2-15 10-13 12 12 7 19-17 8-24 0"/><path d="M41 7l-5 5M7 9l5 5"/>',
  atilma: '<path d="M24 9l15 15-15 15M5 15h14M10 24h20M5 33h14"/>',
  enerjiBicaklari: kanat + '<path d="M13 41a13 9 0 0 1 22 0"/>',
  // kor
  atesDuvari: '<path d="M4 41h40"/><path class="d" d="M10 36c-5-6 0-9 0-15 5 4 7 10 3 15zM23 36c-7-8 0-13 0-24 8 8 10 17 4 24zM37 36c-5-6 0-9 0-15 5 4 7 10 3 15z"/>',
  yakiciBomba: '<path d="M27 6l9 5-9 16-9-5zM24 5l15 9"/><path class="d" d="M13 43c-7-6 0-10-1-16 7 4 9 11 5 16zM27 43c-4-4 0-6 0-10 5 3 6 7 3 10z"/>',
  dikeySicrama: '<path d="M24 5v24M14 15L24 5l10 10"/><path class="d" d="M24 44c-9-4-7-9-3-13 0 3 2 4 3 1 5 4 8 8 0 12z"/><path d="M11 42c-2-3-1-6 1-8M37 42c2-3 1-6-1-8"/>',
  geriDonus: '<path d="M11 15a16 16 0 1 1-3 11M10 5v11h11"/><path class="d" d="M24 33c-7-4-4-9 0-14 5 5 7 10 0 14z"/>',
  // fitil
  takipRobotu: '<path d="M9 33a15 15 0 0 1 30 0zM24 18v-7M24 11l7-5"/><circle class="d" cx="24" cy="27" r="3.4"/><circle cx="15" cy="38" r="4"/><circle cx="33" cy="38" r="4"/>',
  atesKuresi: '<circle cx="28" cy="29" r="13"/><path class="d" d="M28 37c-8-4-4-9-1-15 6 4 9 11 1 15z"/><path d="M4 8l9 9M14 5l5 7M4 19l7 4"/>',
  kavisliDuman: '<path d="M6 42c0-13 17-7 15-19" stroke-dasharray="4 4"/><path d="M17 21a7 7 0 0 1 4-12 9 9 0 0 1 16 2 6.500 6.500 0 0 1 0 12H19"/>',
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
  canliHat: '<path d="M4 30l8-3 4 3-4 7H4M44 30l-8-3-4 3 4 7h8"/><path class="d" d="M27 2L16 18h6l-4 12 14-17h-7z"/><path d="M12 24l-3-6M36 24l3-6M24 33v11M20 40l4 4 4-4"/>',
  // tutsu
  canPayi: '<path d="M24 42C9 32 5 25 7 17c2-8 12-9 17-1 5-8 15-7 17 1 2 8-2 15-17 25z"/><path class="d" d="M24 35c-7 0-8-6-3-11 0 3 2 4 3 4 2-3 0-6 0-9 7 5 9 16 0 16z"/>',
  curutenTutsu: '<path d="M15 25h18l-3 10H18zM18 35l-3 7M30 35l3 7M24 36v6"/><path d="M24 21c-6-4 5-7 0-12M17 21c-5-4 2-6-1-10M31 21c5-4-2-6 1-10"/><path class="d" d="M18 28h12l-1.500 4h-9zM8 38l3-3v6zM40 38l-3-3v6z"/>',
  buhur: '<path d="M9 31a7 7 0 0 1 1-14 10 10 0 0 1 19-4 8 8 0 0 1 10 8 5.500 5.500 0 0 1-1 10z"/><path d="M15 24c4-4 7 3 11-1s6 0 7 0"/><path class="d" d="M24 45l-5-8h10z"/>',
  kullerden: '<path d="M8 43c4-7 28-7 32 0z"/><path d="M24 36c-11-1-14-10-9-18 1 4 3 5 5 5-1-8 2-13 8-18-1 8 9 11 8 21-1 6-5 10-12 10z"/><path class="d" d="M24 33c-5-1-6-6-1-11 0 4 6 5 1 11z"/>',
  azman: '<path d="M10 41C3 27 8 14 14 5c-1 11 4 15 10 15s11-4 10-15c6 9 11 22 4 36"/><path class="d" d="M14 26l8 4-6 3zM34 26l-8 4 6 3z"/><path d="M15 41l4-5 5 5 5-5 4 5"/>',
};
export const SIMGELI = Object.keys(CIZIM);
// Bilinmeyen kimlikte boş baklava döner; ekran bozulmaz
export const yetenekSimge = (kimlik) => '<svg class="ysim" viewBox="0 0 48 48" aria-hidden="true">' + (Object.hasOwn(CIZIM, kimlik) ? CIZIM[kimlik] : '<path d="M24 9l15 15-15 15L9 24z" stroke-dasharray="5 4"/>') + '</svg>';
