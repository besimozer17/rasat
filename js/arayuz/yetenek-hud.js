// Yetenek HUD'u: dört yuva, ruh sayacı, geçici kalkan, etki rozetleri. Yalnız değişen değer DOM'a yazılır.
import { ayar, tusYaz } from './ayarlar.js';
import { yetenekSimge } from './yetenek-simge.js';
import { kimlikBul, YUVA_TUS } from './yetenek-metin.js';
import { YETENEKLER } from '../sim/yetenek/kadro.js';
import { DURUM, YUVALAR, hazirMi, mesgulMu } from '../sim/yetenek/durum.js';
import { ETKI } from '../sim/yetenek/durum-etkisi.js';
import { cakinMi, kosuyor, pilOrani } from '../sim/yetenek/cakin.js';
import { oluyken } from '../sim/yetenek/tutsu.js';

const KILIT = '<path d="M4 9h12v9H4zM7 9V6a3 3 0 0 1 6 0v3"/>', GOZ = '<path d="M2 10c4-6 12-6 16 0-4 6-12 6-16 0z"/>';
// etki -> [sınıf, çizim]; burada olmayan etki sade rozetle görünür
export const ETKI_CIZ = {
  kor: ['kotu', GOZ + '<path d="M3 17L17 3"/>'], yakinGorus: ['kotu', GOZ + '<circle cx="10" cy="10" r="1.500"/>'], sersem: ['kotu', '<path d="M10 10c0-2 3-2 3 1s-5 4-7 0 2-8 7-7 6 8 2 12"/>'], yavas: ['kotu', '<path d="M4 4l6 5 6-5M4 11l6 5 6-5"/>'],
  yanma: ['ates', '<path d="M10 18c-9-4-4-9-1-16 6 5 10 12 1 16z"/>'], iyilesme: ['iyi', '<path d="M10 3v14M3 10h14"/>'], guclu: ['iyi', '<path d="M4 10l6-6 6 6M4 16l6-6 6 6"/>'], gorunmez: ['iyi', '<circle cx="10" cy="10" r="7" stroke-dasharray="3 3"/>'],
  sagir: ['kotu', '<path d="M3 8v4h3l5 4V4L6 8zM14 7l4 6M18 7l-4 6"/>'], isaretli: ['kotu', '<path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M10 9v2"/>'],
  askida: ['kilit', '<path d="M10 14V3M6 7l4-4 4 4M3 18h14"/>'], kilit: ['kilit', KILIT], birlesme: ['kilit', KILIT], gecis: ['kilit', KILIT], golgede: ['kilit', KILIT], aynada: ['kilit', KILIT],
  donusum: ['iyi', '<path d="M4 8a7 7 0 0 1 12-2M16 12a7 7 0 0 1-12 2M16 2v4h-4M4 18v-4h4"/>'], kivilcim: ['iyi', '<path d="M12 2L5 11h4l-2 7 8-10h-5z"/>'], izSuren: ['iyi', '<path d="M10 17c-6 0-4-5 0-7 4 2 6 7 0 7zM4 8v2M8 3v3M12 3v3M16 8v2"/>'], gulle: ['iyi', '<circle cx="10" cy="10" r="7"/><path d="M10 3c-4 4-4 10 0 14"/>'], azman: ['iyi', '<path d="M4 17C1 9 4 5 6 2c0 5 2 6 4 6s4-1 4-6c2 3 5 7 2 15"/>'],
  simsek: ['iyi', '<path d="M12 2L5 11h4l-2 7 8-10h-5z"/>'], canPayi: ['iyi', '<path d="M10 17C1 11 3 4 7 4c2 0 3 2 3 2s1-2 3-2c4 0 6 7-3 13zM10 8v5M7.500 10.500h5"/>'], curume: ['kotu', '<path d="M10 17C1 11 3 4 7 4c2 0 3 2 3 2s1-2 3-2c4 0 6 7-3 13zM10 6l-2 4 4 1-2 4"/>'],
  kul: ['iyi', '<path d="M4 18V9a6 6 0 0 1 12 0v9l-3-2-3 2-3-2zM8 9v1M12 9v1"/>'], kulBorcu: ['ates', '<path d="M5 2h10M5 18h10M6 2c0 5 8 6 8 8s-8 3-8 8M14 2c0 5-8 6-8 8s8 3 8 8"/>'],
  izleniyor: ['kotu', GOZ + '<circle cx="10" cy="10" r="2"/>'], susturma: ['kotu', '<path d="M3 7h12v3H9l-1 4H4zM3 17L17 3"/>'],
};
const PIL_N = 12, kucuk = (s) => String(s).toLocaleLowerCase('tr'), ADDAN = new Map(Object.entries(ETKI).map(([k, v]) => [kucuk(v.ad), k])); for (const [a, k] of [['kör', 'kor'], ['yavaş', 'yavas'], ['yanıyor', 'yanma'], ['iyileşme', 'iyilesme'], ['kilit', 'kilit']]) ADDAN.set(a, k);
const etkiAnahtar = (e) => { const a = typeof e === 'string' ? e : e?.tur || e?.ad || ''; return ETKI[a] || ETKI_CIZ[a] ? a : ADDAN.get(kucuk(a)) || a; };
const el = (sinif, icerik = '') => { const e = document.createElement('div'); e.className = sinif; e.innerHTML = icerik; return e; };
const noktalar = (n, dolu) => Array.from({ length: n }, (_, i) => '<i class="' + (i < dolu ? 'd' : '') + '"></i>').join('');

export function yetenekHudKur(kok = document.querySelector('#hud')) {
  const alt = kok.querySelector('.alt') || kok, eski = kok.querySelector('.yet'), can = kok.querySelector('.can'), canCub = kok.querySelector('.canb .cub');
  const y = el('yh', '<style>.yh .yh-y.hazirda u{display:block;top:3px;width:46px;height:46px;margin-left:-23px;background:conic-gradient(#12232b var(--p,0%),#12232b26 0);-webkit-mask:radial-gradient(circle,transparent 18px,#000 18.5px);mask:radial-gradient(circle,transparent 18px,#000 18.5px)}.yh .yh-y.hazirda span{opacity:1!important;scale:.72}.yh .yh-y.hazirda.az{animation:yhaz .3s linear infinite alternate}@keyframes yhaz{to{background:#ff8a5c}}</style><div class="yh-ruh" role="img"></div><div class="yh-pil" role="img"><svg viewBox="0 0 20 24"><path d="M12 1L3 14h6l-2 9 10-13h-6z"/></svg><div>' + '<i></i>'.repeat(PIL_N) + '</div></div><div class="yh-sira">' + ['c', 'q', 'e', 'x'].map((k) => '<div class="yh-y" data-y="' + k + '"><u></u><span></span><b></b><kbd></kbd><em></em></div>').join('') + '</div>'), etk = el('yh-etki'), gec = el('yh-gec', '<svg viewBox="0 0 20 20"><path d="M10 1l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V4z"/></svg><b></b>'), gecCub = document.createElement('s'), borc = el('yh-borc', '<svg viewBox="0 0 48 48"><path d="M24 38c-11-1-14-10-9-18 1 4 3 5 5 5-1-8 2-13 8-18-1 8 9 11 8 21-1 6-5 10-12 10z"/><path class="d" d="M24 34c-5-1-6-6-1-11 0 4 6 5 1 11zM10 43h28v2H10z"/></svg><b></b>');
  if (eski) eski.style.display = 'none'; alt.append(y, etk); kok.append(borc); borc.setAttribute('role', 'img'); if (can) (kok.querySelector('.canb') || can).append(gec); else y.append(gec); canCub?.append(gecCub);
  const pilE = y.querySelector('.yh-pil'), pilI = [...pilE.querySelectorAll('i')], borcB = borc.querySelector('b'), ruhE = y.querySelector('.yh-ruh'), gecB = gec.querySelector('b'), son = {}, yuva = {};
  for (const e of y.querySelectorAll('.yh-y')) yuva[e.dataset.y] = { e, halka: e.querySelector('u'), sim: e.querySelector('span'), sayi: e.querySelector('b'), tus: e.querySelector('kbd'), hak: e.querySelector('em') };
  const degisti = (k, v) => son[k] !== v && ((son[k] = v), true);
  function yuvaYaz(k, v, d) {
    const u = yuva[k], x = k === 'x'; if (degisti(k + 'var', !!v)) u.e.style.display = v ? '' : 'none'; if (!v) return;
    const id = kimlikBul(v, d.karakter, k), gerekli = v.gerekli || 0, dolu = x ? v.hazir ?? (gerekli > 0 && v.puan >= gerekli) : (v.kosu || v.hak > 0) && v.hazir !== false, bek = v.bekleme > 0 ? v.bekleme : 0, tum = v.beklemeAzami || YETENEKLER[id]?.bekleme || bek || 1;
    if (degisti(k + 'id', id)) u.sim.innerHTML = yetenekSimge(id);
    const t = tusYaz(ayar.tus[YUVA_TUS[k]]); if (degisti(k + 'tus', t)) u.tus.textContent = t;
    const s = 'yh-y' + (x ? ' ulti' : '') + (v.etkin ? ' etkin' : '') + (v.bekler ? ' hazirda' + (v.bekler.kalan < 2 ? ' az' : '') : '') + (dolu || v.etkin ? '' : ' soluk') + (x && dolu ? ' hazir' : '') + (bek ? ' bekler' : '') + (x && d.omurga ? ' sayac' : ''); if (degisti(k + 'sinif', s)) u.e.className = s;
    const oran = v.bekler ? Math.max(0, Math.min(100, Math.round(v.bekler.kalan / (v.bekler.sure || 1) * 100))) : bek ? Math.round((1 - Math.min(1, bek / tum)) * 100) : -1; if (degisti(k + 'oran', oran)) u.halka.style.setProperty('--p', Math.max(0, oran) + '%');
    // Etkinken kalan süre / kalan atış, yoksa bekleme saniyesi
    const om = x && d.omurga, yazi = om ? (om.uyari > 0 ? '!' : om.esik ? Math.min(om.les, om.esik) + '/' + om.esik : '–') /* pasif ulti: bu rauntta öldürme / eşik */ : v.bekler ? '' : v.etkin ? (v.adet > 0 ? '×' + v.adet : v.kalan > 0 ? String(Math.ceil(v.kalan)) : '') : bek ? String(Math.ceil(bek)) : ''; if (degisti(k + 'yazi', yazi)) u.sayi.textContent = yazi;
    const n = x ? gerekli : v.azami || 0, m = Math.min(n, (x ? v.puan : v.hak) || 0); if (degisti(k + 'hak', n + '/' + m)) u.hak.innerHTML = noktalar(n, m);
  }
  return {
    guncelle(d) {
      for (const k in yuva) yuvaYaz(k, d.yuvalar?.[k], d);
      if (degisti('renk', d.renk || '')) y.style.setProperty('--yr', d.renk || 'var(--pirinc)');
      const r = d.ruh ?? null; if (degisti('ruh', r)) { ruhE.style.display = r === null ? 'none' : ''; if (r !== null) { ruhE.innerHTML = Array.from({ length: 4 }, (_, i) => '<svg viewBox="0 0 20 24" class="' + (i < r ? 'd' : '') + '"><path d="M10 23c-11-4-8-12-1-22 0 5 4 6 6 10 3 6 1 10-5 12z"/></svg>').join(''); ruhE.classList.toggle('tam', r >= 4); ruhE.setAttribute('aria-label', r + ' ruh'); } }
      // Çakın'ın pili: dolu dilim sayısı, son dilim yarı saydam erir; azalınca kızarır
      const pl = d.pil ?? null, pn = pl === null ? -1 : Math.round(pl * PIL_N * 4); if (degisti('pil', pn)) { pilE.style.display = pn < 0 ? 'none' : ''; if (pn >= 0) { pilI.forEach((q, i) => { q.style.opacity = String(0.16 + 0.84 * Math.max(0, Math.min(1, pn / 4 - i))); }); pilE.classList.toggle('az', pl < 0.25); pilE.setAttribute('aria-label', 'Pil yüzde ' + Math.round(pl * 100)); } } if (degisti('pilk', !!d.kosu)) pilE.classList.toggle('kos', !!d.kosu);
      // Tütsü'nün borcu: ortada geri sayan kor; son 4 saniyede hızlı atar
      const br = d.borc || null, bs = br ? Math.ceil(br.kalan) : 0; if (degisti('borc', bs)) { borc.classList.toggle('ac', bs > 0); borc.classList.toggle('son', bs > 0 && bs <= 4); borcB.textContent = bs || ''; borc.setAttribute('aria-label', bs + ' saniye'); } if (br) { const p = Math.round(br.kalan / br.sure * 200) / 2; if (degisti('borcp', p)) borc.style.setProperty('--k', p + '%'); }
      const g = Math.ceil(d.gecici || 0); if (degisti('gec', g)) { gec.classList.toggle('ac', g > 0); gecB.textContent = '+' + g; gecCub.style.width = Math.min(100, g) + '%'; }
      const l = [...new Set((d.etkiler || []).map(etkiAnahtar))].filter(Boolean); if (degisti('etki', l.join('|'))) { etk.replaceChildren(...l.map((a) => { const [s, c] = ETKI_CIZ[a] || ['', '<circle cx="10" cy="10" r="4"/>'], e = document.createElement('div'); e.className = s; e.dataset.t = a; e.title = ETKI[a]?.ad || (a === 'kilit' ? 'Kilitli' : a); e.setAttribute('role', 'img'); e.setAttribute('aria-label', e.title); e.innerHTML = '<svg viewBox="0 0 20 20">' + c + '</svg>'; return e; })); }
      for (const e of etk.children) { const v = d.etkiKalan?.[e.dataset.t], p = v === undefined ? 100 : Math.round(v * 50) * 2; if (degisti('halka' + e.dataset.t, p)) e.style.setProperty('--k', p + '%'); }
    },
    kaldir() { y.remove(); borc.remove(); etk.remove(); gec.remove(); gecCub.remove(); if (eski) eski.style.display = ''; },
  };
}

// Sim oyuncusundan (YetenekDunyasi.oyuncu(no)) HUD verisi üretir
export function yetenekVerisi(karakter, o, renk) {
  const yuvalar = {}, ruhlu = o.set.pasif?.id === 'ruhHasadi';
  for (const Y of YUVALAR) {
    const s = o.yuva[Y], t = o.set[Y]; if (!s || !t) continue; const y = Y.toLowerCase(), kaynak = [o.geri, o.mezar, o.ayna].find((q) => q?.yuva === Y);
    yuvalar[y] = { kimlik: t.id, ad: t.ad, hak: s.hak, azami: t.hak || 0, bekleme: Math.max(0, s.bekleme), beklemeAzami: t.bekleme || 0, etkin: mesgulMu(s) && s.durum !== DURUM.TOPARLANMA, fiyat: t.fiyat || 0, puan: s.puan, gerekli: t.ulti || 0, hazir: hazirMi(s, t) && (!t.ruh || !ruhlu || o.ruh >= t.ruh), kalan: kaynak?.kalan || s.pencere || 0, adet: t.adet && mesgulMu(s) ? s.kalan : 0 };
    const v = yuvalar[y];
    v.bekler = o.etkiler.find((e) => ETKI[e.tur]?.hazirlik && (e.anahtar || 'E') === Y) || null; // iki basışlı yetenek hazırda: kalan süre yazısız halka olarak görünür
    if (t.tur === 'simsekKosu') { v.kosu = true; v.etkin = kosuyor(o); v.kalan = 0; v.hazir = pilOrani(o) * 100 >= t.enAzPil; }
    if (t.tur === 'canPayi') { const ac = o.firsatT > 0 && hazirMi(s, t); v.hazir = ac; v.etkin = ac; v.kalan = ac ? o.firsatT : 0; } // yalnız fırsat varken yanar, süresi üstünde sayar
    if (!o.canli && (t.tur === 'kullerden' || o.set.pasif?.id === 'sonBuhur')) v.hazir = v.hazir && oluyken(o, Y);
  }
  return { karakter, renk, yuvalar, ruh: ruhlu ? o.ruh : null, pil: cakinMi(o) ? pilOrani(o) : null, kosu: kosuyor(o), borc: o.etkiler.find((e) => e.tur === 'kulBorcu') || null, gecici: o.gecici || 0, etkiler: o.etkiler.filter((e) => !ETKI[e.tur]?.hazirlik).map((e) => e.tur), etkiKalan: Object.fromEntries(o.etkiler.map((e) => [e.tur, e.sure > 0 && Number.isFinite(e.sure) ? Math.max(0, Math.min(1, e.kalan / e.sure)) : 1])) };
}
