// Alım menüsü (B). Solda kredi + ayrıntı, ortada sınıf sütunları, sağda kalkanlar, altta yetenekler.
// Bütün sayılar silah-veri.js'ten hesaplanır; kurallar sim/ekonomi.js'te.
import { SILAHLAR, KALKANLAR, DELME_ADI, SINIFLAR, sinifSilahlari } from '../sim/silah-veri.js';
import { alimDurumu, satinAl, geriSat, gelecekKredi, alimAcik, oneri, rauntBasla, rauntBitir, krediEkle, KREDI } from '../sim/ekonomi.js';
import { oldurmeSayisi } from '../sim/silah.js';
import { siluet } from '../cizim/siluet.js';
import { KREDI_SIMGE as KR } from './hud.js';
import { ayar, kaydet, tusYaz } from './ayarlar.js';
import { yetenekSimge } from './yetenek-simge.js';
import { ACIKLAMA, KULLANIM, YUVA_TUS, kimlikBul } from './yetenek-metin.js';

const SUTUN = [['tabanca'], ['hafif', 'pompali'], ['tufek'], ['nisanci', 'agir']], para = (n) => n.toLocaleString('tr-TR'), vir = (n, k = 1) => (+n.toFixed(k)).toLocaleString('tr-TR');
const NEDEN = { bicak: 'Bu maçta yalnız bıçak var.', kapali: 'Alım süresi doldu ya da alım bölgesinin dışındasın.', sahip: 'Zaten sende.', dolu: 'Daha fazla taşınamaz.', yok: 'Bu raunt almadın; geri satılamaz.', ates: 'Ateşlenen silah geri satılamaz.', imza: 'İmza yeteneği bedavadır, her raunt kendiliğinden dolar.', ulti: 'Ulti satın alınmaz; puanla dolar.', hak: 'Bu yetenek zaten hazır: kullanmadığın hak sonraki raunda taşınır, yeniden almana gerek yok.', red: 'Bu yetenek şu an alınamaz.' };
const KALKAN_CIZ = {
  hale: '<circle cx="32" cy="34" r="17" class="ince"/><path d="M12 30a21 21 0 0 1 40 0M52 38a21 21 0 0 1-40 0" class="kal"/><path d="M32 6v7M32 55v7M6 34h7M51 34h7" class="kal"/>',
  gelgit: '<path d="M32 5l22 8v18c0 14-9 23-22 28C19 54 10 45 10 31V13z" class="ince"/><path d="M14 33c5-6 9-6 14 0s9 6 14 0 7-5 9-3M15 43c5-6 8-5 13 0s9 5 14 0 5-3 6-2" class="kal"/><path d="M32 13v10M27 18l5-5 5 5" class="kal"/>',
  gokdemir: '<path d="M32 4l24 9v18c0 15-10 25-24 30C18 56 8 46 8 31V13z" class="dol"/><path d="M32 12l16 6v13c0 11-7 18-16 22z" class="koyu"/><path d="M18 22l8 5-4 9 9 7M46 24l-7 6 5 8" class="cat"/>',
};
const CAGRI = [['silah', 'Silah iste'], ['eko', 'Eko yapalım'], ['tam', 'Tam alalım']];
export class Alim {
  // o: {baglam(): {hesap, w, oyuncu, yer, d}, olaylar: [], cal(ad), cagri(tip, yazi), kapandi(), uyari(yazi)}
  // isteğe bağlı: yetenekler ({c,q,e,x} | yetenekHud verisi | bunu döndüren fonksiyon), yetenekAl(yuva), yetenekSat(yuva) -> true | false | {ok, neden}; kredi ve hakkı çağrılan taraf düşer
  constructor(kok, o) {
    this.k = kok; this.o = o; this.acik = false; this.grup = null; this.sec = null; kok.className = 'alim';
    kok.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-tur]'); if (!b || !this.acik) return; e.preventDefault(); if (e.button === 0) this.al(b.dataset.tur, b.dataset.ad); else if (e.button === 2) this.sag(b.dataset.tur, b.dataset.ad); });
    this.ist = document.createElement('div'); this.ist.className = 'istekler'; this.ist.setAttribute('aria-live', 'polite'); kok.after(this.ist); this.istImza = ''; this.ist.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-kim]'); if (!b || e.button) return; e.preventDefault(); if (this.acik) this.ver(+b.dataset.kim); });
    kok.addEventListener('mouseover', (e) => { const b = e.target.closest('[data-tur]'); if (b) this.goster(b.dataset.tur, b.dataset.ad); });
    kok.addEventListener('click', (e) => { const i = e.target.closest('[data-is]')?.dataset.is; if (i) this.is(i); });
    // menü tuşları oyuna gitmeden burada yakalanır; hareket tuşları geçer
    addEventListener('keydown', (e) => { if (this.acik && this.tus(e)) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  ac() {
    if (this.acik) return true; const b = this.o.baglam(); if (!alimAcik(b.hesap, b.oyuncu)) { this.o.uyari(NEDEN.kapali); this.o.cal('red'); return false; }
    this.acik = true; this.grup = null; this.kur(); this.istImza = ''; this.istekCiz(); this.goster(...(this.sec || ['silah', b.w.yuva[1] || b.w.yuva[2] || 'tufek'])); void this.k.offsetWidth; this.k.classList.add('ac'); this.o.cal('menuAc'); return true;
  }
  // --- takımdan silah isteme. o.istekler(): [{no, ad, renk, silah, ben}] · o.iste(silah) · o.ver(no)
  sag(tur, ad) { const b = this.o.baglam(); if (tur === 'silah' && SILAHLAR[ad].fiyat && this.o.istekler && !alimDurumu(b, tur, ad).satilir) { const l = this.o.istekler(); if (l) return this.iste(ad); } this.sat(tur, ad); }
  iste(ad) { const r = this.o.iste(ad); if (r.ok) { this.o.cal('telsiz'); this.parla('silah', ad, 'oldu'); } else { this.soyle(NEDEN[r.neden] || NEDEN.red, false); this.o.cal('red'); this.parla('silah', ad, 'olmadi'); } this.istekCiz(); }
  ver(no) { const q = this.o.istekler()?.find((i) => i.no === no); if (!q || q.ben) return; const h = this.o.baglam().hesap, f = SILAHLAR[q.silah].fiyat; if (h.kredi < f) { this.o.cal('red'); this.soyle(SILAHLAR[q.silah].ad + ' için ' + para(f - h.kredi) + ' kredi eksik', false); return; } const r = this.o.ver(no); if (r.ok) this.o.cal('satin'); else { this.soyle(NEDEN[r.neden] || NEDEN.red, false); this.o.cal('red'); } this.istekCiz(); this.yenile(); }
  // Her karede çağrılabilir: yalnız liste ya da kredi değişince çizer. Dönen: {yeni: yeni istek geldi, geldi: kendi isteğim karşılandı}
  istekCiz() {
    const l = this.o.istekler?.() || [], b = l.length ? this.o.baglam() : null, z = JSON.stringify([l, this.acik, b && l.map((q) => b.hesap.kredi >= SILAHLAR[q.silah].fiyat)]); if (z === this.istImza) return null; this.istImza = z; const once = this.istL || [], ben = l.find((q) => q.ben); this.istL = l;
    this.ist.className = 'istekler' + (l.length ? ' var' : '') + (this.acik ? ' menude' : ''); let ilk = true; this.ist.replaceChildren(...l.map((q) => { const s = SILAHLAR[q.silah], g = siluet(q.silah), e = document.createElement('button'), yeter = b.hesap.kredi >= s.fiyat; e.className = 'ist' + (q.ben ? ' ben' : yeter ? '' : ' pahali'); if (!q.ben) e.dataset.kim = q.no; e.style.setProperty('--k', q.renk || '#cfd6de'); e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-9M8.500 8.500a5 5 0 0 1 7 0M5.500 5.500a9 9 0 0 1 13 0"/></svg><span></span><img alt="" draggable="false" src="' + g.url + '" style="aspect-ratio:' + g.oran.toFixed(3) + '"><em>' + KR + para(s.fiyat) + '</em>' + (!q.ben && this.acik && ilk ? '<kbd>V</kbd>' : ''); e.querySelector('span').textContent = q.ben ? 'Sen' : q.ad; e.setAttribute('aria-label', (q.ben ? 'Sen' : q.ad) + ': ' + s.ad + ' istiyor'); if (!q.ben) ilk = false; return e; }));
    if (this.acik) for (const e of this.k.querySelectorAll('[data-tur=silah]')) e.classList.toggle('istendi', ben?.silah === e.dataset.ad); const anah = (q) => q.no + q.silah, eski = new Set(once.map(anah)); return { yeni: l.some((q) => !q.ben && !eski.has(anah(q))), geldi: !ben && once.find((q) => q.ben)?.silah || null };
  }
  kapat() { if (!this.acik) return; this.acik = false; this.istekCiz(); this.k.classList.remove('ac'); this.o.kapandi(); }
  // Yetenek yuvaları (yeni yol): {yuvalar, karakter} ya da null
  yuvalar() { const q = typeof this.o.yetenekler === 'function' ? this.o.yetenekler() : this.o.yetenekler; return q ? (q.yuvalar ? q : { yuvalar: q }) : null; }
  yetDurum(k) {
    const v = this.yuvalar()?.yuvalar[k.toLowerCase()], h = this.o.baglam().hesap; if (!v) return { yok: true, fiyat: 0, eksik: 0 }; const bilgi = k === 'X' || (k === 'E' && !v.fiyat), dolu = !bilgi && v.hak >= v.azami, eksik = bilgi || dolu || h.sinirsiz ? 0 : Math.max(0, v.fiyat - h.kredi);
    return { v, bilgi, dolu, eksik, fiyat: v.fiyat || 0, yazi: k === 'E' && bilgi ? 'Bedava imza' : k === 'X' ? (v.puan || 0) + ' / ' + (v.gerekli || 0) + ' puan' : dolu ? 'Hak dolu' : eksik ? para(eksik) + ' kredi eksik' : '' };
  }
  yetKutu(k, i, q) { const v = q.yuvalar[k.toLowerCase()]; if (!v) return ''; return '<button class="kutu yetk yeni' + (k === 'X' || (k === 'E' && !v.fiyat) ? ' bilgi' : '') + '" data-tur="yetenek" data-ad="' + k + '"><kbd>' + (i + 1) + '</kbd>' + yetenekSimge(kimlikBul(v, q.karakter, k)) + '<span class="ad"></span><span class="hak"></span><em>' + tusYaz(ayar.tus[YUVA_TUS[k.toLowerCase()]]) + '</em><span class="fi"></span></button>'; }
  // Tek kutu
  silahKutu(a, i) { const s = SILAHLAR[a], g = siluet(a); return '<button class="kutu" data-tur="silah" data-ad="' + a + '"><kbd>' + (i + 1) + '</kbd><img alt="" draggable="false" src="' + g.url + '" style="aspect-ratio:' + g.oran.toFixed(3) + '"><span class="ad">' + s.ad + '</span><span class="fi">' + (s.fiyat ? KR + para(s.fiyat) : 'Bedava') + '</span></button>'; }
  kur() {
    const t = ayar.tus, y = this.o.baglam().hesap.yetenekler, yv = this.yuvalar(); this.k.innerHTML = '<div class="sol"><div class="kes"><small>KREDİN</small><b class="kredi"></b><div class="gel"><span>Sonraki raunt en az<em class="g0"></em></span><span>Kazanırsan<em class="g1"></em></span></div></div><div class="cag">' + CAGRI.map(([k, a]) => '<button data-is="' + k + '">' + a + '</button>').join('') + '</div><div class="det"></div></div>'
      + '<div class="orta">' + SUTUN.map((l, i) => '<section data-g="' + i + '">' + l.map((c, j) => '<h4>' + (j ? '' : '<kbd>' + (i + 1) + '</kbd>') + SINIFLAR[c] + '</h4>' + sinifSilahlari(c).map((a) => this.silahKutu(a, this.sira(i).indexOf(a))).join('')).join('') + '</section>').join('') + '</div>'
      + '<div class="sag" data-g="4"><h4><kbd>5</kbd>Kalkan</h4>' + Object.entries(KALKANLAR).map(([a, q], i) => '<button class="kutu kalk" data-tur="kalkan" data-ad="' + a + '"><kbd>' + (i + 1) + '</kbd><svg viewBox="0 0 64 64">' + KALKAN_CIZ[a] + '</svg><span class="ad">' + q.ad + '</span><span class="pu">' + q.puan + (q.havuz ? '<i>+' + q.havuz + '</i>' : '') + '</span><span class="fi">' + KR + para(q.fiyat) + '</span></button>').join('')
      + '<div class="ant"><small>ANTRENMAN</small><button data-is="sinirsiz"></button><button data-is="yetsinirsiz"></button><button data-is="ekle">+1.000 kredi</button><button data-is="raunt">Yeni raunt (kaybedilmiş)</button></div></div>'
      + '<div class="alt2"><div class="yetler' + (yv || y.length ? '' : ' gizli') + '" data-g="5"><h4><kbd>6</kbd>Yetenekler</h4>' + ['C', 'Q', 'E', 'X'].map((k, i) => { if (yv) return this.yetKutu(k, i, yv); const q = y.find((r) => r.yuva === k); return q ? '<button class="kutu yetk" data-tur="yetenek" data-ad="' + k + '">' + (q.simge || '<i class="bosy"></i>') + '<span class="ad">' + q.ad + '</span><span class="hak"></span><span class="fi">' + (q.fiyat ? KR + para(q.fiyat) : 'Bedava') + '</span></button>' : '<div class="kutu yetk yok"><i class="bosy"></i><span class="ad">' + (k === 'X' ? 'Ulti' : 'Yetenek') + '</span><kbd>' + tusYaz(t[{ C: 'yetC', Q: 'yetQ', E: 'yetE', X: 'ulti' }[k]]) + '</kbd></div>'; }).join('') + '</div>'
      + '<div class="hiz"><button data-is="oneri" class="on"><kbd>R</kbd>Önerilen alım</button><button data-is="tekrar"><kbd>T</kbd>Son alımı yinele</button><p>Sol tık: al · Sağ tık: takımdan iste, aldıysan geri sat · ' + tusYaz(t.alim) + ' ya da Esc: kapat <button data-is="ayarlar">Ayarlar</button></p></div></div><div class="ses" role="status"></div>'; if (yv) for (const e of this.k.querySelectorAll('.yetk.yeni')) e.querySelector('.ad').textContent = yv.yuvalar[e.dataset.ad.toLowerCase()].ad; this.yenile();
  }
  sira(i) { return SUTUN[i].flatMap((c) => sinifSilahlari(c)); }
  // Durumları boyar (satın alma sonrası ve her saniye)
  yenile() {
    if (!this.acik) return; const b = this.o.baglam(), h = b.hesap, g = gelecekKredi(h), q = (s) => this.k.querySelector(s); q('.kes .kredi').innerHTML = KR + (h.sinirsiz ? 'Sınırsız' : para(h.kredi)); q('.g0').innerHTML = KR + para(g.kaybet); q('.g1').innerHTML = KR + para(g.kazan); q('[data-is=sinirsiz]').textContent = 'Sınırsız kredi: ' + (h.sinirsiz ? 'açık' : 'kapalı'); q('[data-is=yetsinirsiz]').textContent = 'Sınırsız yetenek: ' + (ayar.yetenekSinirsiz ? 'açık' : 'kapalı'); q('[data-is=ekle]').disabled = h.sinirsiz; q('[data-is=tekrar]').disabled = !this.son?.length;
    for (const e of this.k.querySelectorAll('[data-tur]')) { if (e.classList.contains('yeni')) { this.yetBoya(e); continue; } const s = alimDurumu(b, e.dataset.tur, e.dataset.ad); e.classList.toggle('sahip', !!s.sahip); e.classList.toggle('satilir', !!s.satilir); e.classList.toggle('pahali', !s.sahip && (s.eksik > 0 || !!s.yok)); if (e.dataset.tur === 'yetenek') { const y = h.yetenekler.find((r) => r.yuva === e.dataset.ad); e.querySelector('.hak').innerHTML = Array.from({ length: y.azami }, (_, i) => '<i class="' + (i < y.hak ? 'd' : '') + '"></i>').join(''); } }
    this.k.querySelectorAll('[data-g]').forEach((e) => e.classList.toggle('grupta', this.grup === +e.dataset.g)); if (this.sec) this.ayrinti(...this.sec);
  }
  yetBoya(e) {
    const k = e.dataset.ad, s = this.yetDurum(k); if (s.yok) return; e.classList.toggle('pahali', s.eksik > 0); e.classList.toggle('dolu', s.dolu); e.setAttribute('aria-disabled', s.bilgi || s.dolu || s.eksik > 0);
    const n = k === 'X' ? s.v.gerekli || 0 : s.v.azami || 0, m = k === 'X' ? s.v.puan || 0 : s.v.hak || 0; e.querySelector('.hak').innerHTML = Array.from({ length: n }, (_, i) => '<i class="' + (i < m ? 'd' : '') + '"></i>').join(''); e.querySelector('.fi').innerHTML = s.yazi || (s.fiyat ? KR + para(s.fiyat) : 'Bedava');
  }
  goster(tur, ad) { if (this.sec?.[0] === tur && this.sec[1] === ad && this.k.querySelector('.bakilan')) return; this.sec = [tur, ad]; this.k.querySelectorAll('.bakilan').forEach((e) => e.classList.remove('bakilan')); this.k.querySelector('[data-tur=' + tur + '][data-ad="' + ad + '"]')?.classList.add('bakilan'); this.ayrinti(tur, ad); }
  ayrinti(tur, ad) {
    const e = this.k.querySelector('.det'), b = this.o.baglam(), yv = tur === 'yetenek' && this.yuvalar();
    if (yv) { const s = this.yetDurum(ad); if (s.yok) { e.innerHTML = ''; return; } e.innerHTML = '<h3><span></span><small>' + tusYaz(ayar.tus[YUVA_TUS[ad.toLowerCase()]]) + '</small></h3><p class="rol"></p>' + (s.eksik ? '<p class="du kotu">' + s.yazi + '</p>' : s.dolu ? '<p class="du iyi">Hak dolu</p>' : '') + '<table class="oz">' + (ad === 'X' ? '<tr><td>Puan</td><td>' + s.yazi.replace(' puan', '') + '</td></tr>' : '<tr><td>Hak</td><td>' + s.v.hak + ' / ' + s.v.azami + '</td></tr><tr><td>Fiyat</td><td>' + (s.bilgi ? 'Bedava' : para(s.fiyat)) + '</td></tr>') + '</table>'; e.querySelector('h3 span').textContent = s.v.ad; e.querySelector('.rol').textContent = ACIKLAMA[kimlikBul(s.v, yv.karakter, ad)] || ''; const kul = KULLANIM[kimlikBul(s.v, yv.karakter, ad)]; if (kul) { const p = document.createElement('p'); p.className = 'rol'; p.style.whiteSpace = 'pre-line'; p.textContent = kul; e.querySelector('.rol').after(p); } if (s.bilgi) { const p = document.createElement('p'); p.className = 'rol'; p.textContent = NEDEN[ad === 'E' ? 'imza' : 'ulti']; e.append(p); } return; }
    const d = alimDurumu(b, tur, ad), durum = d.sahip ? '<p class="du iyi">' + (d.satilir ? 'Sende. Sağ tık: ' + para(d.fiyat) + ' kredi iade' : 'Sende') + '</p>' : d.yok && tur === 'silah' ? '<p class="du kotu">' + NEDEN.bicak + '</p>' : d.eksik > 0 ? '<p class="du kotu">' + para(d.eksik) + ' kredi eksik</p>' : '';
    if (tur === 'yetenek') { const y = b.hesap.yetenekler.find((q) => q.yuva === ad); e.innerHTML = '<h3></h3>' + durum; e.firstChild.textContent = y?.ad || ''; return; }
    if (tur === 'kalkan') { const k = KALKANLAR[ad]; e.innerHTML = '<h3>' + k.ad + '</h3><p class="rol">' + k.not + '</p>' + durum + '<table class="oz"><tr><td>Kalkan</td><td>' + k.puan + '</td></tr><tr><td>Emdiği pay</td><td>%' + Math.round(k.emme * 100) + '</td></tr>' + (k.havuz ? '<tr><td>Yedek havuz</td><td>' + k.havuz + '</td></tr><tr><td>Dolum</td><td>' + k.gecikme + ' sn sonra ' + vir(k.dolumHizi) + '/sn</td></tr>' : '') + '</table><h5>Bu kalkanla kaç mermiye dayanırsın <small>(gövde, yakın)</small></h5><table class="kac"><tr><th></th><th>Kalkansız</th><th>' + k.ad + '</th></tr>' + ['tabanca', 'ulker', 'tulu', 'ufuk', 'tufek'].map((s) => '<tr><td>' + SILAHLAR[s].ad + '</td><td>' + oldurmeSayisi(s, 1, 'govde', null, b.oyuncu.azamiCan) + '</td><td class="v">' + oldurmeSayisi(s, 1, 'govde', ad, b.oyuncu.azamiCan) + '</td></tr>').join('') + '</table>'; return; }
    const s = SILAHLAR[ad], x = s.sacma > 1 ? '<i>×' + s.sacma + '</i>' : '', son = s.hasar[s.hasar.length - 1][0]; let o = 0; const dilim = s.hasar.map(([u, k, g, c], i) => { const r = [o, u, k, g, c, i === s.hasar.length - 1]; o = u; return r; });
    const aralik = (k, z) => { const p = oldurmeSayisi(ad, 1, z, k, b.oyuncu.azamiCan), q = oldurmeSayisi(ad, son, z, k, b.oyuncu.azamiCan); return p === q ? '' + p : p + '–' + q; }, bir = (v) => (v === '1' ? ' class="bir"' : '');
    e.innerHTML = '<h3>' + s.ad + '<small>' + SINIFLAR[s.sinif] + '</small></h3><p class="rol">' + s.rol + '</p>' + durum
      + '<table class="has"><tr><th>Uzaklık</th><th>Kafa</th><th>Gövde</th><th>Bacak</th></tr>' + dilim.map(([a0, a1, k, g, c, sn]) => '<tr><td>' + (sn && a0 ? a0 + ' m +' : sn ? 'Her yerde' : a0 + '–' + a1 + ' m') + '</td><td class="v">' + k + x + '</td><td>' + g + x + '</td><td>' + c + x + '</td></tr>').join('') + '</table>'
      + '<table class="kac"><tr><th>Kaç ' + (s.sacma > 1 ? 'atışta' : 'mermide') + '</th><th>Kafa</th><th>Gövde</th><th>Bacak</th></tr>' + [[null, 'Kalkansız'], ...Object.entries(KALKANLAR).map(([k, q]) => [k, q.ad])].map(([k, t]) => '<tr><td>' + t + '</td>' + ['kafa', 'govde', 'bacak'].map((z) => { const v = aralik(k, z); return '<td' + bir(v) + '>' + v + '</td>'; }).join('') + '</tr>').join('') + '</table>'
      + '<div class="ozl">' + [['Atış hızı', vir(s.atisHizi, 2) + (s.azamiHiz ? '→' + vir(s.azamiHiz) : '') + '/sn'], ['Şarjör', s.sarjor + ' / ' + s.yedek], ['Dolum', s.dolumTur === 'fisek' ? vir(s.dolum, 2) + ' sn/fişek' : vir(s.dolum, 2) + ' sn'], ['Duvar delme', DELME_ADI[s.delme]], ['Koşu', vir(s.hiz, 2) + ' m/sn'], [s.ikincil ? 'Sağ tık' : s.nisan?.tur === 'durbun' ? 'Dürbün' : 'Nişan', s.ikincil ? s.ikincil.mermi + '’lü dağınık seri' : s.nisan ? s.nisan.zum.map((q) => vir(q, 2) + '×').join(' / ') + (s.nisan.seri ? ', ' + s.nisan.seri + '’lü seri' : '') : 'yok']].map(([a, v]) => '<span>' + a + '<b>' + v + '</b></span>').join('') + '</div>' + (s.susturucu ? '<p class="rol">Susturuculu: mermi izi görünmez, uzaktan duyulmaz.</p>' : '');
  }
  soyle(yazi, iyi) { const e = this.k.querySelector('.ses'); e.textContent = yazi; e.className = 'ses ' + (iyi ? 'iyi' : 'kotu'); void e.offsetWidth; e.classList.add('goster'); }
  parla(tur, ad, s) { const e = this.k.querySelector('[data-tur=' + tur + '][data-ad="' + ad + '"]'); if (!e) return; e.classList.remove('oldu', 'olmadi'); void e.offsetWidth; e.classList.add(s); }
  // Yeni yol: kuralı arayüz yalnız gösterir, alımı geri çağrı yapar
  yetIslem(ad, sat, sessiz) {
    const b = this.o.baglam(), s = this.yetDurum(ad), f = sat ? this.o.yetenekSat : this.o.yetenekAl; let neden = s.yok ? 'red' : s.bilgi ? (ad === 'E' ? 'imza' : 'ulti') : !alimAcik(b.hesap, b.oyuncu) ? 'kapali' : sat ? '' : s.dolu ? 'hak' : s.eksik ? 'kredi' : '', r = null;
    if (!neden) { r = f ? f(ad.toLowerCase()) : false; const ok = r === true || r?.ok === true; if (!ok) neden = r?.neden || (sat ? 'yok' : 'red'); }
    if (!neden) { if (!sessiz) this.soyle(sat ? 'Geri satıldı: +' + para(s.fiyat) + ' kredi' : s.v.ad + ' alındı', true); this.o.cal(sat ? 'geriSat' : 'satin'); this.parla('yetenek', ad, 'oldu'); } else { if (!sessiz) { this.soyle(neden === 'kredi' ? s.v.ad + ' için ' + para(s.eksik || r?.eksik || 0) + ' kredi eksik' : NEDEN[neden === 'dolu' ? 'hak' : neden] || NEDEN.red, false); this.o.cal('red'); } this.parla('yetenek', ad, 'olmadi'); }
    this.yenile(); return !neden;
  }
  al(tur, ad, sessiz) {
    if (tur === 'yetenek' && this.yuvalar()) return this.yetIslem(ad, false, sessiz);
    const b = this.o.baglam(), r = satinAl(b, tur, ad, this.o.olaylar), isim = tur === 'silah' ? SILAHLAR[ad].ad : tur === 'kalkan' ? KALKANLAR[ad].ad : 'Yetenek';
    if (r.ok && r.doldu) { if (!sessiz) this.soyle(isim + ': mermi dolduruldu', true); this.o.cal('satin'); this.parla(tur, ad, 'oldu'); } else if (r.ok) { if (!sessiz) this.soyle(isim + ' alındı', true); this.o.cal(tur === 'kalkan' ? 'kalkanTak' : 'satin'); this.parla(tur, ad, 'oldu'); this.son = b.hesap.alinan.filter((a) => a.tur !== 'yetenek').map((a) => [a.tur, a.ad]); } else { if (!sessiz) this.soyle(r.neden === 'kredi' ? isim + ' için ' + para(r.eksik) + ' kredi eksik' : NEDEN[r.neden], false); if (!sessiz) this.o.cal('red'); this.parla(tur, ad, 'olmadi'); }
    this.yenile(); return r.ok;
  }
  sat(tur, ad) { if (tur === 'yetenek' && this.yuvalar()) return this.yetIslem(ad, true); const b = this.o.baglam(), r = geriSat(b, tur, ad, this.o.olaylar); if (r.ok) { this.soyle('Geri satıldı: +' + para(r.fiyat) + ' kredi', true); this.o.cal('geriSat'); } else { this.soyle(NEDEN[r.neden] || 'Satılamaz', false); this.o.cal('red'); this.parla(tur, ad, 'olmadi'); } this.yenile(); }
  is(i) {
    if (i === 'ayarlar') return this.o.ayarlar?.(); if (i === 'silah' && this.sec?.[0] === 'silah' && this.o.istekler?.() && SILAHLAR[this.sec[1]].fiyat) return this.iste(this.sec[1]); // 'Silah iste': son bakılan silah
    const h = this.o.baglam().hesap; if (i === 'oneri' || i === 'tekrar') { const l = i === 'oneri' ? oneri(h) : this.son || []; if (!l.length) return; let n = 0; for (const [t, a] of l) n += this.al(t, a, true); this.soyle(n ? (i === 'oneri' ? 'Önerilen alım yapıldı' : 'Son alım yinelendi') : 'Alınacak yeni bir şey yok', !!n); return; }
    if (i === 'sinirsiz') { h.sinirsiz = ayar.krediSinirsiz = !h.sinirsiz; kaydet(); } else if (i === 'yetsinirsiz') { ayar.yetenekSinirsiz = !ayar.yetenekSinirsiz; kaydet(); } else if (i === 'ekle') krediEkle(h, 1000); else if (i === 'raunt') { const n = rauntBitir(h, { kazandi: false }); rauntBasla(h, { sure: Infinity }); this.soyle('Yeni raunt: +' + para(n) + ' kredi. Önceki alımlar artık satılamaz.', true); } else { const c = CAGRI.find((q) => q[0] === i); this.o.cagri(i, c[1]); this.soyle('Takıma söylendi: ' + c[1], true); } this.yenile();
  }
  tus(e) {
    if (e.code === 'Escape' || ayar.tus.alim.includes(e.code)) { if (!e.repeat) this.kapat(); return true; } if (e.repeat) return /^Digit|Backspace/.test(e.code);
    if (e.code === 'KeyV') { const q = this.o.istekler?.()?.find((i) => !i.ben); if (q) { this.ver(q.no); return true; } } if (e.code === 'KeyR') { this.is('oneri'); return true; } if (e.code === 'KeyT') { this.is('tekrar'); return true; } if (e.code === 'Backspace') { this.grup = null; this.yenile(); return true; }
    const n = e.code.startsWith('Digit') ? +e.code.slice(5) : 0; if (!n) return false; if (this.grup === null) { if (n <= 6) this.grup = n - 1; this.yenile(); return true; }
    const l = this.grup < 4 ? this.sira(this.grup).map((a) => ['silah', a]) : this.grup === 4 ? Object.keys(KALKANLAR).map((a) => ['kalkan', a]) : this.yuvalar() ? ['C', 'Q', 'E', 'X'].map((k) => ['yetenek', k]) : this.o.baglam().hesap.yetenekler.map((q) => ['yetenek', q.yuva]), s = l[n - 1]; if (s) { this.grup = null; this.goster(...s); this.al(...s); } return true;
  }
}
