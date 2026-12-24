// SİLAH GÖRÜNÜMLERİ: yeni görünüm = bu tabloya bir kayıt.
// renk: gövde/ikincil/metal/vurgu · desen + isima: cizim/skin-desen.js'teki çizerler · ek: cizim/silah-model.js'teki ek parça takımı
// isima.kip: 'nabiz' (atar), 'akis' (çizgi boyunca akar), 'kirp' (yıldız gibi kırpışır) · ses: perde çarpanı + ek tını
export const SKINLER = [
  { id: 'nobetci', ad: 'Nöbetçi', not: 'Koyu grafit, fildişi hat, pirinç derece cetveli. Rasathanenin standart donanımı.', sinif: 'Temel',
    renk: { govde: '#ffffff', ikincil: '#23282c', metal: '#6b7278', vurgu: '#c8964a' }, metal: 0.5, puruz: 0.42, desen: 'duz',
    alev: '#ffb45c', iz: '#ff9d2e', les: { tip: 'toz', renk: ['#ffe2a8', '#e8792c'] }, ses: { perde: 1, tini: null } },
  { id: 'kubbe', ad: 'Yeşil Kubbe', not: 'Yüz yıllık deniz rüzgârında oksitlenmiş bakır; ateşledikçe dönen dişli.', sinif: 'Usta işi',
    renk: { govde: '#ffffff', ikincil: '#4a3526', metal: '#b8783f', vurgu: '#f3c069' }, metal: 0.72, puruz: 0.42, desen: 'oksit', ek: 'disli',
    alev: '#8dffd0', iz: '#35ffa8', les: { tip: 'kivilcim', renk: ['#6fd6b4', '#e09a52'] }, ses: { perde: 0.95, tini: 'can' } },
  { id: 'gokatlasi', ad: 'Gök Atlası', not: 'Gece mavisi üstünde kırpışan takımyıldızlar; namluda dönen halkalı küre.', sinif: 'Seçkin',
    renk: { govde: '#ffffff', ikincil: '#0f1630', metal: '#8d97b8', vurgu: '#9fd0ff' }, metal: 0.45, puruz: 0.3, desen: 'gece', ek: 'halka',
    isima: { desen: 'yildiz', renk: '#a9d4ff', guc: 2.6, kip: 'kirp', hiz: 2.2 },
    alev: '#8fc4ff', iz: '#4f9dff', les: { tip: 'yildiz', renk: ['#dcecff', '#6f9dff'] }, ses: { perde: 1.06, tini: 'cam' } },
  { id: 'firuze', ad: 'Firuze Çini', not: 'Elde boyanmış seramik karolar, pirinç kakma çerçeve.', sinif: 'Usta işi',
    renk: { govde: '#ffffff', ikincil: '#173f63', metal: '#c99a45', vurgu: '#2fc4bd' }, metal: 0.08, puruz: 0.16, desen: 'cini', ek: 'kakma',
    alev: '#7ff0ff', iz: '#22e2ff', les: { tip: 'kirik', renk: ['#38c6c6', '#f4f1e2', '#1f5f9e'] }, ses: { perde: 1.02, tini: 'seramik' } },
  { id: 'tutulma', ad: 'Kara Tutulma', not: 'İstilacı obsidyen: keskin plakalar, damarlarında nabız gibi akan kor.', sinif: 'İstilacı',
    renk: { govde: '#ffffff', ikincil: '#0b0a0d', metal: '#26222b', vurgu: '#ff4a1f' }, metal: 0.55, puruz: 0.27, desen: 'obsidyen', ek: 'dikenler',
    isima: { desen: 'damar', renk: '#ff5a22', guc: 4.2, kip: 'nabiz', hiz: 3.4 },
    alev: '#ff3d14', iz: '#ff4a1c', les: { tip: 'tutulma', renk: ['#ff5a22', '#1a0f14', '#ffb03c'] }, ses: { perde: 0.86, tini: 'yutan' } },
];
export const skinBul = (id) => SKINLER.find((s) => s.id === id) || SKINLER[0];
