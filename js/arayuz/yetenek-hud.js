// Yetenek HUD'u: dört yuva, ruh sayacı, geçici kalkan, etki rozetleri. Yalnız değişen değer DOM'a yazılır.
import { ayar, tusYaz } from './ayarlar.js';
import { yetenekSimge } from './yetenek-simge.js';
import { kimlikBul, YUVA_TUS } from './yetenek-metin.js';
import { YETENEKLER } from '../sim/yetenek/kadro.js';
import { DURUM, YUVALAR, hazirMi, mesgulMu } from '../sim/yetenek/durum.js';
import { ETKI, bicimi } from '../sim/yetenek/durum-etkisi.js';
import { cakinMi, kosuyor, pilOrani } from '../sim/yetenek/cakin.js';
import { oluyken } from '../sim/yetenek/tutsu.js';
import { yakitOrani } from '../sim/yetenek/tunc.js';
import { kapiKalkik, kapiOrani } from '../sim/yetenek/siper.js';

const KILIT = '<path d="M4 9h12v9H4zM7 9V6a3 3 0 0 1 6 0v3"/>', GOZ = '<path d="M2 10c4-6 12-6 16 0-4 6-12 6-16 0z"/>';
// etki -> [sınıf, çizim]; burada olmayan etki sade rozetle görünür
export const ETKI_CIZ = {
  kor: ['kotu', GOZ + '<path d="M3 17L17 3"/>'], yakinGorus: ['kotu', GOZ + '<circle cx="10" cy="10" r="1.500"/>'], sersem: ['kotu', '<path d="M10 10c0-2 3-2 3 1s-5 4-7 0 2-8 7-7 6 8 2 12"/>'], yavas: ['kotu', '<path d="M4 4l6 5 6-5M4 11l6 5 6-5"/>'],
  yanma: ['ates', '<path d="M10 18c-9-4-4-9-1-16 6 5 10 12 1 16z"/>'], iyilesme: ['iyi', '<path d="M10 3v14M3 10h14"/>'], guclu: ['iyi', '<path d="M4 10l6-6 6 6M4 16l6-6 6 6"/>'], gorunmez: ['iyi', '<circle cx="10" cy="10" r="7" stroke-dasharray="3 3"/>'],
  sagir: ['kotu', '<path d="M3 8v4h3l5 4V4L6 8zM14 7l4 6M18 7l-4 6"/>'], isaretli: ['kotu', '<path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M10 9v2"/>'],
  kalkista: ['iyi', '<path d="M12 2L5 11h4l-2 7 8-10h-5z"/>'], gokte: ['iyi', '<path d="M10 17V4M5 9l5-6 5 6M3 18h14"/>'], askida: ['kilit', '<path d="M10 14V3M6 7l4-4 4 4M3 18h14"/>'], kilit: ['kilit', KILIT], birlesme: ['kilit', KILIT], gecis: ['kilit', KILIT], golgede: ['kilit', KILIT], aynada: ['kilit', KILIT],
  donusum: ['iyi', '<path d="M4 8a7 7 0 0 1 12-2M16 12a7 7 0 0 1-12 2M16 2v4h-4M4 18v-4h4"/>'], kivilcim: ['iyi', '<path d="M12 2L5 11h4l-2 7 8-10h-5z"/>'], izSuren: ['iyi', '<path d="M10 17c-6 0-4-5 0-7 4 2 6 7 0 7zM4 8v2M8 3v3M12 3v3M16 8v2"/>'], gulle: ['iyi', '<circle cx="10" cy="10" r="7"/><path d="M10 3c-4 4-4 10 0 14"/>'], azman: ['iyi', '<path d="M4 17C1 9 4 5 6 2c0 5 2 6 4 6s4-1 4-6c2 3 5 7 2 15"/>'],
  simsek: ['iyi', '<path d="M12 2L5 11h4l-2 7 8-10h-5z"/>'], canPayi: ['iyi', '<path d="M10 17C1 11 3 4 7 4c2 0 3 2 3 2s1-2 3-2c4 0 6 7-3 13zM10 8v5M7.500 10.500h5"/>'], curume: ['kotu', '<path d="M10 17C1 11 3 4 7 4c2 0 3 2 3 2s1-2 3-2c4 0 6 7-3 13zM10 6l-2 4 4 1-2 4"/>'],
  kul: ['iyi', '<path d="M4 18V9a6 6 0 0 1 12 0v9l-3-2-3 2-3-2zM8 9v1M12 9v1"/>'], kulBorcu: ['ates', '<path d="M5 2h10M5 18h10M6 2c0 5 8 6 8 8s-8 3-8 8M14 2c0 5-8 6-8 8s8 3 8 8"/>'],
  dugumlu: ['kotu', '<path d="M7 2v9M13 2v9M4 12c4 3 8 3 12 0M4 15c4 3 8 3 12 0M2 19h16"/>'], dolandi: ['kotu', '<path d="M10 2v16M5 5c3 3 7 3 10 0M5 10c3 3 7 3 10 0M5 15c3 3 7 3 10 0"/>'], sarkacta: ['iyi', '<path d="M4 2h12M10 2l5 10"/><circle cx="16" cy="15" r="2.500"/>'], asili: ['iyi', '<path d="M4 2v16M4 6l7-2M4 11l7-1M13 4v7l3 6"/>'],
  bugu: ['kotu', '<path d="M3 15c3-3 3-5 0-8M8 16c3-4 3-7 0-11M13 16c3-4 3-7 0-11M17 15c2-3 2-5 0-8"/>'], buharda: ['iyi', '<path d="M6 2h8v7H6zM8 9l-2 8M12 9l2 8M10 11v7"/>'], buharInis: ['iyi', '<path d="M10 3v9M6 9l4 4 4-4M3 17h14"/>'], basincDolum: ['iyi', '<circle cx="10" cy="10" r="7"/><path d="M10 10l4-4M5 13h1M14 13h1"/>'], basincAkim: ['iyi', '<path d="M2 7h5v6H2zM7 8c4-4 8-4 11-5M7 10h11M7 12c4 4 8 4 11 5"/>'],
  kapida: ['iyi', '<path d="M4 2h12v16H4zM8 2v7M12 2v7M4 9h12M4 13h12"/>'], kapiYuklenme: ['iyi', '<path d="M12 3h5v14h-5zM9 6L3 10l6 4M9 10H4"/>'], hamlede: ['iyi', '<path d="M13 2h4v16h-4zM3 5l5 5-5 5M8 5l4 5-4 5"/>'], toplandi: ['iyi', '<path d="M10 2v16M5 5v12M15 5v12M3 9h14M7 4l3-3 3 3"/>'],
  fenerParlar: ['iyi', '<circle cx="10" cy="10" r="4"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4 4l2 2M14 14l2 2M16 4l-2 2M4 16l2-2"/>'], fenerDolum: ['iyi', '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="M10 3v2M10 15v2"/>'], fenerAkim: ['iyi', '<path d="M2 7h4v6H2zM7 7h11M7 10h11M7 13h11"/>'],
  boyaBagi: ['kilit', '<circle cx="10" cy="4" r="2"/><path d="M10 7v6M7 18l3-5 3 5M4 10c3 3 9 3 12 0M4 13c3 3 9 3 12 0"/>'], kirik: ['kotu', '<path d="M10 18V11c0-4 6-2 6-6M16 5l-3 2M16 5l2 3M10 11c0-4-6-2-6-6" /><path d="M2 15c2-2 4 2 6 0M12 15c2-2 4 2 6 0"/>'], boyaDoluyor: ['iyi', '<path d="M10 2c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10zM7 12c1 3 4 3 5 1"/>'], boyaPerdesi: ['iyi', '<path d="M4 2c3 4-2 6 1 9s-2 5 0 7M10 2c3 4-2 6 1 9s-2 5 0 7M16 2c3 4-2 6 1 9s-2 5 0 7"/>'],
  izleniyor: ['kotu', GOZ + '<circle cx="10" cy="10" r="2"/>'], susturma: ['kotu', '<path d="M3 7h12v3H9l-1 4H4zM3 17L17 3"/>'],
};
// Azman bir biçimdeyken: silah kapalı · pençe / çarpma · kalan süre halkası · çıkış tuşu (Son Kılık'ta kilit: raunt sonuna dek çıkılmaz)
const BIC = { silah: '<path d="M3 7h13v3.500H9.500L8.500 14H5l1-3.500H3z"/><path class="x" d="M2.500 17.500l15-15"/>', pence: '<path d="M5 2c0 6 1 11 3 16M10 2c0 6 1 11 3 16M15 2c0 6 1 9 2 12"/>', carp: '<circle cx="8" cy="11" r="5.500"/><path d="M15 3l-2 3M18 8l-3 1M12 2v3"/>', cik: '<path d="M8 3H3v14h5M8 10h9M13.500 6l4 4-4 4"/>', kilit: KILIT }, BIC_SALDIRI = { gulle: 'carp', izSuren: 'pence', azman: 'pence' }, BIC_CSS = '.yh-bic{--k:100%;position:absolute;right:0;bottom:calc(100% + 10px);display:none;align-items:center;gap:8px;padding:6px 9px;background:#12232be6;border-radius:6px}.yh-bic.ac{display:flex}.yh-bic svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}.yh-bic .sil svg{stroke:#b9c4c6}.yh-bic .sil .x{stroke:#ff4a3d;stroke-width:3}.yh-bic .sal svg{stroke:#5dffa6}.yh-bic .sre{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#f04ae0 var(--k),#ffffff24 0)}.yh-bic .sre::before{content:"";position:absolute;inset:4px;border-radius:50%;background:#12232b}.yh-bic .sre b{position:relative;font-size:20px;color:#fff}.yh-bic .cik{display:flex;align-items:center;gap:5px;padding-left:8px;border-left:2px solid #ffffff2e}.yh-bic .cik kbd{font-size:15px;padding:2px 8px}.yh-bic.az .sre{animation:yhaz2 .25s linear infinite alternate}@keyframes yhaz2{to{background:#ff8a5c}}';
const b20 = (c) => '<svg viewBox="0 0 20 20">' + c + '</svg>', PIL_N = 12, kucuk = (s) => String(s).toLocaleLowerCase('tr'), ADDAN = new Map(Object.entries(ETKI).map(([k, v]) => [kucuk(v.ad), k])); for (const [a, k] of [['kör', 'kor'], ['yavaş', 'yavas'], ['yanıyor', 'yanma'], ['iyileşme', 'iyilesme'], ['kilit', 'kilit']]) ADDAN.set(a, k);
const etkiAnahtar = (e) => { const a = typeof e === 'string' ? e : e?.tur || e?.ad || ''; return ETKI[a] || ETKI_CIZ[a] ? a : ADDAN.get(kucuk(a)) || a; };
const el = (sinif, icerik = '') => { const e = document.createElement('div'); e.className = sinif; e.innerHTML = icerik; return e; };
const noktalar = (n, dolu) => Array.from({ length: n }, (_, i) => '<i class="' + (i < dolu ? 'd' : '') + '"></i>').join('');

export function yetenekHudKur(kok = document.querySelector('#hud')) {
  const alt = kok.querySelector('.alt') || kok, eski = kok.querySelector('.yet'), can = kok.querySelector('.can'), canCub = kok.querySelector('.canb .cub');
  const y = el('yh', '<style>' + BIC_CSS + '.yh .yh-y.hazirda u{display:block;top:3px;width:46px;height:46px;margin-left:-23px;background:conic-gradient(#12232b var(--p,0%),#12232b26 0);-webkit-mask:radial-gradient(circle,transparent 18px,#000 18.5px);mask:radial-gradient(circle,transparent 18px,#000 18.5px)}.yh .yh-y.hazirda span{opacity:1!important;scale:.72}.yh .yh-y.hazirda.az{animation:yhaz .3s linear infinite alternate}@keyframes yhaz{to{background:#ff8a5c}}</style><div class="yh-ruh" role="img"></div><div class="yh-pil" role="img"><svg viewBox="0 0 20 24"><path d="M12 1L3 14h6l-2 9 10-13h-6z"/></svg><div>' + '<i></i>'.repeat(PIL_N) + '</div></div><div class="yh-bic" role="img"><span class="sil">' + b20(BIC.silah) + '</span><span class="sal"></span><span class="sre"><b></b></span><span class="cik"></span></div><div class="yh-yuk" role="img">' + '<svg viewBox="0 0 20 24"><path d="M12 1L3 14h6l-2 9 10-13h-6z"/></svg>'.repeat(6) + '</div><div class="yh-sira">' + ['c', 'q', 'e', 'x'].map((k) => '<div class="yh-y" data-y="' + k + '"><u></u><span></span><b></b><kbd></kbd><em></em></div>').join('') + '</div>'), etk = el('yh-etki'), gec = el('yh-gec', '<svg viewBox="0 0 20 20"><path d="M10 1l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V4z"/></svg><b></b>'), gecCub = document.createElement('s'), borc = el('yh-borc', '<svg viewBox="0 0 48 48"><path d="M24 38c-11-1-14-10-9-18 1 4 3 5 5 5-1-8 2-13 8-18-1 8 9 11 8 21-1 6-5 10-12 10z"/><path class="d" d="M24 34c-5-1-6-6-1-11 0 4 6 5 1 11zM10 43h28v2H10z"/></svg><b></b>');
  if (eski) eski.style.display = 'none'; alt.append(y, etk); kok.append(borc); borc.setAttribute('role', 'img'); if (can) (kok.querySelector('.canb') || can).append(gec); else y.append(gec); canCub?.append(gecCub);
  const pilE = y.querySelector('.yh-pil'), pilI = [...pilE.querySelectorAll('i')], borcB = borc.querySelector('b'), ruhE = y.querySelector('.yh-ruh'), yukE = y.querySelector('.yh-yuk'), bicE = y.querySelector('.yh-bic'), gecB = gec.querySelector('b'), son = {}, yuva = {};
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
      // Yıldıray'ın yükü: her birim bir küçük yıldırım; dolunca hepsi parlar
      const yk = d.yuk ?? null; if (degisti('yuk', yk)) { yukE.style.display = yk === null ? 'none' : ''; if (yk !== null) { [...yukE.children].forEach((q, i) => q.classList.toggle('d', i < yk)); yukE.classList.toggle('tam', yk >= yukE.children.length); yukE.setAttribute('aria-label', 'Yük ' + yk + ' / ' + yukE.children.length); } }
      { const q = d.bicim || null, ad = q?.ad || ''; if (degisti('bic', ad)) { bicE.classList.toggle('ac', !!q); if (q) bicE.querySelector('.sal').innerHTML = BIC_SALDIRI[ad] ? b20(BIC[BIC_SALDIRI[ad]]) : ''; }
        if (q) { const sn = q.sure ? Math.max(0, q.kalan) : null, t = q.cikilir ? tusYaz(ayar.tus[YUVA_TUS[q.yuva]]) : ''; if (degisti('bicc', ad + t)) { bicE.querySelector('.cik').innerHTML = q.cikilir ? '<kbd></kbd>' + b20(BIC.cik) : b20(BIC.kilit); if (t) bicE.querySelector('kbd').textContent = t; bicE.setAttribute('aria-label', 'Silah kapalı' + (t ? ', çıkış: ' + t : ', raunt sonuna dek')); } const y1 = sn === null ? '∞' : String(Math.ceil(sn)); if (degisti('bics', y1)) { bicE.querySelector('b').textContent = y1; bicE.classList.toggle('az', sn !== null && sn <= 1); } const p = sn === null ? 100 : Math.round(sn / q.sure * 50) * 2; if (degisti('bicp', p)) bicE.style.setProperty('--k', p + '%'); } }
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
    if (t.tur === 'kazanKalkisi') { const k = o.hy?.kz, y = yakitOrani(o); if (k && (y > 0 || k.on)) { v.bekler = { kalan: y * t.yakit, sure: t.yakit }; v.hazir = true; v.hak = Math.max(1, v.hak); } v.etkin = !!k?.on; v.kalan = 0; } // kalan yakıt: halka
    if (t.tur === 'basincTopu' || t.tur === 'fenerTaramasi') { const d = o.etkiler.find((e) => e.tur === 'basincDolum' || e.tur === 'fenerDolum'), a = o.elde === 'X'; if (a && s.durum === DURUM.NISAN) v.bekler = d ? { kalan: 2 + 8 * Math.max(0, 1 - d.kalan / t.dolum), sure: 10 } : { kalan: s.kalan, sure: t.adet }; v.adet = 0; } // dolarken basınç, akarken kalan akım
    if (t.tur === 'boyaDamlasi') { const d = o.etkiler.find((e) => e.tur === 'boyaDoluyor'); if (d) { v.bekler = { kalan: 2 + 8 * Math.min(1, (d.sure - d.kalan) / t.dolum), sure: 10 }; v.adet = 0; } } // büyürken dolan halka
    if (t.tur === 'boyaSuzulus') { const p = o.etkiler.find((e) => e.tur === 'boyaPerdesi'); if (p) { v.bekler = { kalan: 2 + 8 * p.kalan / p.sure, sure: 10 }; v.kalan = 0; } } // perdenin kalan süresi
    if (t.tur === 'kapiKaldir') { const kir = o.hy?.kp?.kir ?? o.kapiKir ?? 0, p = kapiOrani(o); v.etkin = kapiKalkik(o); v.kalan = 0; v.hak = Math.max(1, v.hak); v.hazir = !(kir > 0); if (kir > 0) { v.bekleme = kir; v.beklemeAzami = t.kirik; } else if (p < 1 || v.etkin) v.bekler = { kalan: 10 * p, sure: 10 }; } // kapının canı: yazısız halka; kırıkken geri sayar
    if (t.tur === 'canPayi') { const ac = o.firsatT > 0 && hazirMi(s, t); v.hazir = ac; v.etkin = ac; v.kalan = ac ? o.firsatT : 0; } // yalnız fırsat varken yanar, süresi üstünde sayar
    if (!o.canli && (t.tur === 'kullerden' || o.set.pasif?.id === 'sonBuhur')) v.hazir = v.hazir && oluyken(o, Y);
  }
  const bAd = bicimi(o); let bicim = null; if (bAd) { const e = o.etkiler.find((q) => q.tur === bAd), Y = YUVALAR.find((q) => o.set[q]?.bicim === bAd); bicim = { ad: bAd, yuva: (Y || 'X').toLowerCase(), kalan: e?.kalan ?? o.set[Y]?.sure ?? 0, sure: o.set[Y]?.sure || 0, cikilir: bAd !== 'azman' }; }
  return { karakter, renk, bicim, yuvalar, ruh: ruhlu ? o.ruh : null, yuk: o.set.pasif?.id === 'yuk' ? o.yuk || 0 : null, pil: cakinMi(o) ? pilOrani(o) : null, kosu: kosuyor(o), borc: o.etkiler.find((e) => e.tur === 'kulBorcu') || null, gecici: o.gecici || 0, etkiler: o.etkiler.filter((e) => !ETKI[e.tur]?.hazirlik).map((e) => e.tur), etkiKalan: Object.fromEntries(o.etkiler.map((e) => [e.tur, e.sure > 0 && Number.isFinite(e.sure) ? Math.max(0, Math.min(1, e.kalan / e.sure)) : 1])) };
}
