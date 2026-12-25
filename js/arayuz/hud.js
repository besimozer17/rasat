// HUD: HTML/CSS katmanı. Değer değişmedikçe DOM'a yazılmaz.
import { ayar, tusYaz } from './ayarlar.js';
import { Harita2D } from './harita2d.js';
import * as V from '../sim/harita-veri.js';
import * as Nisan from './nisangah.js';
import { SILAHLAR, yayilim } from '../sim/silah.js';
import { skinBul } from '../veri/skinler.js';
import { silahSimge } from '../cizim/siluet.js';
import { Durbun } from './durbun.js';
const $ = (s, k = document) => k.querySelector(s);
export const KREDI_SIMGE = '<svg class="kr" viewBox="0 0 20 20"><path d="M10 0l2.3 7.7L20 10l-7.7 2.3L10 20l-2.3-7.7L0 10l7.7-2.3z"/></svg>';
export const SIMGE = {
  spike: '<svg viewBox="0 0 40 40"><path d="M20 2l9 14-4 20H15l-4-20zM20 12l-4 6 4 10 4-10z"/></svg>',
  kafa: '<svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8c0 4 2 5 3 7v3h10v-3c1-2 3-3 3-7a8 8 0 0 0-8-8zm-3 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></svg>',
  duvar: '<svg viewBox="0 0 24 24"><path d="M3 4h5v16H3zM12 4h3v16h-3zM1 11h14V7l8 5-8 5v-4H1z"/></svg>',
};
const SERI = ['', 'TEK ATIŞ', 'ÇİFTE', 'ÜÇLÜ', 'DÖRTLÜ', 'TAM TAKIM'];

export class Hud {
  constructor(kok) {
    kok.innerHTML = `
    <div class="ust"><div class="skor biz"><i></i><b>0</b></div><div class="sayac"><small>ANTRENMAN</small><b id="hSure">0:00</b></div><div class="skor on"><b>0</b><i></i></div></div>
    <div class="mini"><canvas id="hMini"></canvas><div id="hYer"></div></div>
    <div class="akis" id="hAkis"></div>
    <div id="hDur"></div><div class="nisangah" id="hNis"></div><div class="sacma" id="hSac"></div><div class="isaret" id="hIsa"><i></i><i></i><i></i><i></i></div>
    <div class="yonler" id="hYon"></div><div class="sayilar" id="hSay"></div>
    <div class="rozet" id="hRoz"></div>
    <div class="alt"><div class="can"><div class="kalkan"><svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z"/></svg><b id="hKal">50</b></div><div class="canb"><b id="hCan">100</b><div class="cub"><i id="hCanC"></i><u id="hKalC"></u></div></div></div>
      <div class="yet" id="hYet"></div></div>
    <div class="silah"><div class="kredi" id="hKre"></div><div class="yuvalar" id="hYuv"></div><div class="mermi"><b id="hSar">25</b><span id="hYed">75</span></div><div class="sad" id="hSad"></div></div>
    <div class="cubuk" id="hCub"><span></span><div><i></i></div></div><div class="alma" id="hAl"></div><div class="ipucu" id="hIpu"></div><div class="uyari" id="hUya"></div>
    <div class="oldun" id="hOld"></div>
    <div class="buyuk" id="hBuy"><div><h3></h3><canvas id="hBuyC"></canvas></div></div>
    <div class="tablo" id="hTab"></div>`;
    this.e = {}; for (const k of ['Sure', 'Mini', 'Yer', 'Akis', 'Nis', 'Yon', 'Say', 'Roz', 'Kal', 'Can', 'CanC', 'KalC', 'Yet', 'Yuv', 'Sar', 'Yed', 'Sad', 'Cub', 'Uya', 'Old', 'Buy', 'BuyC', 'Tab', 'Dur', 'Sac', 'Kre', 'Al', 'Ipu', 'Isa']) this.e[k] = $('#h' + k); this.d = {}; this.say = []; this.sayI = 0; this.yonler = [];
    for (let i = 0; i < 12; i++) { const s = document.createElement('span'); this.e.Say.append(s); this.say.push({ e: s, t: 0 }); }
    this.durbun = new Durbun(this.e.Dur); this.mini = new Harita2D(this.e.Mini, { px: 236 }); this.haritaYenile(); this.yenile();
  }
  yaz(k, v) { if (this.d[k] !== v) { this.d[k] = v; this.e[k].textContent = v; } }
  stil(k, a, v) { const q = k + a; if (this.d[q] !== v) { this.d[q] = v; this.e[k].style[a] = v; } }
  yenile() { // ayar değişince
    const t = ayar.tus; this.e.Yet.innerHTML = [['yetC', 1], ['yetQ', 2], ['yetE', 3], ['ulti', 4]].map(([k, n]) => '<div class="' + (n === 4 ? 'ulti' : '') + '"><i></i><kbd>' + tusYaz(t[k]) + '</kbd></div>').join(''); this.d.yuva = this.d.hh = null; Nisan.ciz(this.e.Nis, ayar.nisangah);
  }
  hataGoster(w, d, S, pxDer) { // hareket ve ateş hatası: gerçek yayılım açısının ekrandaki karşılığı
    const n = ayar.nisangah; if (!Nisan.acilir(n)) return;
    const [h, a] = Nisan.acilma(yayilim, S, d, w, pxDer); if (this.d.hh !== h || this.d.ha !== a) { this.d.hh = h; this.d.ha = a; Nisan.ac(this.e.Nis, n, h, a); }
  }
  guncelle(dt, o) { // o: {can, kalkan, w, yer, sure, d, yaw, hareketSes, noktalar}
    this.yaz('Can', Math.ceil(o.can)); this.yaz('Kal', Math.ceil(o.kalkan)); const canY = o.can * 100 / (o.azamiCan ?? 100); this.stil('CanC', 'width', canY + '%'); this.stil('KalC', 'width', o.kalkan + '%'); if (this.d.kt !== o.kalkanTur) { this.d.kt = o.kalkanTur; this.e.Kal.parentNode.dataset.t = o.kalkanTur || ''; } this.stil('Can', 'color', canY <= 25 ? '#ff5a4d' : ''); const s = Math.floor(o.sure); this.yaz('Sure', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); this.yaz('Yer', o.yer);
    const w = o.w, m = w.mermi[w.elde], S = SILAHLAR[w.elde]; this.yaz('Sar', m ? m.sarjor : '—'); this.yaz('Yed', m ? m.yedek : ''); this.stil('Sar', 'color', m && m.sarjor <= S.sarjor * 0.25 ? '#ff7a5c' : ''); const yv = w.yuva.join() + w.elde + o.skin; if (this.d.yuva !== yv) { this.d.yuva = yv; this.e.Yuv.innerHTML = [1, 2, 3, 4].map((n) => { const a = w.yuva[n]; return n < 4 && !a ? '' : '<div class="' + (n === 4 ? 'yok' : a === w.elde ? 'sec' : '') + '">' + (n === 4 ? SIMGE.spike : silahSimge(a)) + '<kbd>' + tusYaz(ayar.tus['silah' + n]) + '</kbd></div>'; }).join(''); this.e.Sad.textContent = S.ad + ' · ' + skinBul(o.skin).ad; }
    if (this.d.kre !== o.kredi) { this.d.kre = o.kredi; this.e.Kre.innerHTML = KREDI_SIMGE + '<b>' + o.kredi + '</b>'; } if (this.d.al !== o.alinir) { this.d.al = o.alinir; this.e.Al.innerHTML = o.alinir ? '<kbd>' + tusYaz(ayar.tus.kullan) + '</kbd>' + silahSimge(o.alinir) + '<span>AL</span>' : ''; this.e.Al.classList.toggle('ac', !!o.alinir); }
    this.stil('Nis', 'opacity', S.nisan?.tur === 'durbun' || (w.nisan > 0.5 && o.noktali) || o.gizle ? '0' : '1'); this.hataGoster(w, o.d, S, o.pxDer); { const r = S.sacma > 1 ? Math.round(yayilim(S, o.d, w.seri, w.nisan) * o.pxDer) : 0; if (this.d.sac !== r) { this.d.sac = r; this.stil('Sac', 'display', r ? 'block' : 'none'); this.stil('Sac', 'width', r * 2 + 'px'); this.stil('Sac', 'height', r * 2 + 'px'); } } this.durbun.guncelle(w, S);
    if (w.dolum > 0) this.cubuk('ŞARJÖR', S.dolumTur === 'fisek' ? (m.sarjor + 1 - w.dolum / S.dolum) / S.sarjor : 1 - w.dolum / S.dolum); else if (this.d.cub === 'ŞARJÖR') this.cubuk(null);
    this.mt = (this.mt || 0) + dt; if (this.mt > 0.045) { this.mt = 0; this.mini.ciz({ x: o.d.x, z: o.d.z, yaw: o.yaw }, o.noktalar, o.hareketSes, o.hedef); if (this.d.hed !== !!o.hedef) { this.d.hed = !!o.hedef; this.e.Mini.parentNode.classList.toggle('hedefte', !!o.hedef); } if (this.buyukAcik) this.buyuk.ciz({ x: o.d.x, z: o.d.z, yaw: o.yaw }, o.noktalar); }
    for (const q of this.say) if (q.t > 0) { q.t -= dt; const p = o.izdus(q.p); if (!p || q.t <= 0) { q.e.style.opacity = 0; continue; } const f = 1 - q.t / q.s; q.e.style.transform = 'translate(' + (p[0] + q.dx * (0.4 + f)).toFixed(1) + 'px,' + (p[1] - 26 - 40 * (1 - (1 - f) ** 3)).toFixed(1) + 'px) scale(' + (1 + 0.5 * Math.max(0, 1 - f * 6)).toFixed(2) + ')'; q.e.style.opacity = Math.min(1, (1 - f) * 2.5); }
    this.yonler = this.yonler.filter((q) => { q.t -= dt; if (q.t <= 0) { q.e.remove(); return false; } const a = Math.atan2(-(q.x - o.d.x), -(q.z - o.d.z)) - o.yaw; q.e.style.transform = 'rotate(' + (-a).toFixed(3) + 'rad)'; q.e.style.opacity = Math.min(1, q.t * 2); return true; });
  }
  cubuk(ad, f = 0, yari = false) { const c = this.e.Cub; if (!ad) { c.classList.remove('ac'); this.d.cub = null; return; } if (this.d.cub !== ad) { this.d.cub = ad; c.firstElementChild.textContent = ad; c.classList.add('ac'); c.classList.toggle('yari', yari); } c.querySelector('i').style.transform = 'scaleX(' + f.toFixed(3) + ')'; }
  oynat(e, sinif) { e.className = e.className.split(' ')[0]; void e.offsetWidth; e.classList.add(...sinif.split(' ')); }
  // Vuruşta nişangâhta işaret varsayılan olarak YOK: isabet vurulan karakterde ve seste belli olur. İsteyen Ayarlar'dan işareti ve hasar sayısını açar.
  isaret(tur) { if (ayar.vurusIsareti) this.oynat(this.e.Isa, tur + ' ac'); }
  hasarSayisi(p, n, tur, kalkan) { if (!this.sayiAcik && !ayar.hasarSayisi) return; const q = this.say[this.sayI]; this.sayI = (this.sayI + 1) % this.say.length; q.p = p; q.s = q.t = 0.85; q.dx = (Math.random() - 0.5) * 60; q.e.textContent = n; q.e.className = tur + (kalkan ? ' kalkan' : ''); }
  hasarYonu(x, z) { const e = document.createElement('div'); this.e.Yon.append(e); this.yonler.push({ e, x, z, t: 1.2 }); if (this.yonler.length > 6) this.yonler.shift().e.remove(); }
  les({ olduren, olen, silah, kafa, duvar, ben, renk, dost = ben, yazi }) { const e = document.createElement('div'); e.className = ben ? 'ben' : ''; e.style.setProperty('--r', renk || '#ffb45c'); const s = (t) => { const b = document.createElement('b'); b.textContent = t; return b; }; const a = s(olduren), b = s(olen); a.className = dost ? 'dost' : 'dusman'; b.className = dost ? 'dusman' : 'dost'; const i = document.createElement('span'); i.innerHTML = (SILAHLAR[silah] ? silahSimge(silah) : '') + (duvar ? SIMGE.duvar : '') + (kafa ? SIMGE.kafa : ''); if (yazi) i.append(yazi); e.append(a, i, b); this.e.Akis.prepend(e); while (this.e.Akis.children.length > 6) this.e.Akis.lastChild.remove(); setTimeout(() => e.classList.add('git'), 5200); setTimeout(() => e.remove(), 5700); }
  rozet(n, { kafa, renk = '#ffb45c' }) { const k = Math.min(5, n), e = this.e.Roz; e.style.setProperty('--r', renk); let p = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42; p += '<path class="' + (i < k ? 'dolu' : '') + '" d="M0-5 4 0 0 5-4 0Z" transform="translate(' + (Math.cos(a) * 45).toFixed(1) + ',' + (Math.sin(a) * 45).toFixed(1) + ')"/>'; }
    let is = ''; for (let i = 0; i < 6 + k * 2; i++) is += '<path class="isin" d="M-1.6-25 0-38 1.6-25Z" transform="rotate(' + (i * 360 / (6 + k * 2)).toFixed(1) + ')"/>'; e.innerHTML = '<svg viewBox="-62 -62 124 124">' + is + '<circle class="z" r="25"/><circle class="c" r="21"/>' + (kafa ? '<g transform="translate(-13.5,-14) scale(1.13)"><path class="s" d="M12 2a8 8 0 0 0-8 8c0 4 2 5 3 7v3h10v-3c1-2 3-3 3-7a8 8 0 0 0-8-8zm-3 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/></g>' : '<path class="s" d="M0-15 4-4 15 0 4 4 0 15-4 4-15 0-4-4Z"/>') + p + '</svg><span>' + SERI[k] + (kafa ? ' · KAFA' : '') + '</span>'; this.oynat(e, 'ac k' + k); }
  oldun(o) { const e = this.e.Old; if (!o) { e.classList.remove('ac'); return; } e.innerHTML = '<small>SENİ DÜŞÜREN</small><h2></h2><div class="s">' + (o.yazi ? '' : silahSimge(o.silah)) + '<em></em></div><p></p><small class="g"></small>'; $('h2', e).textContent = o.kim; $('em', e).textContent = o.yazi || SILAHLAR[o.silah].ad; const p = $('p', e), sat = (l) => { const d = document.createElement('div'); for (const [t, kalin] of l) { const b = document.createElement(kalin ? 'b' : 'span'); b.textContent = t; d.append(b); } p.append(d); }; // toplam tek kişiye vurulmuş gibi okunmasın: düelloyla öteki rakipler ayrı
    if (o.katilIsabet) sat([['Sana ', 0], [o.katilden, 1], [' hasar (' + o.katilIsabet + ' isabet)' + ' · sen ona ', 0], [o.katile, 1]]); else sat([[o.aldi, 1], [' hasar aldın', 0]]);
    if (o.liste.length) sat([['Bu raunt verdiğin: ', 0], ...o.liste.flatMap((k, i) => [[(i ? ' · ' : '') + (o.adlar(k.no) || 'Rakip') + ' ', 0], [k.n, 1], [k.oldu ? ' ✕' : '', 0]])]); $('.g', e).textContent = o.alt ?? 'Yeniden doğuyorsun…'; e.classList.add('ac'); }
  // Yazılı bildirim varsayılan olarak kapalı (Ayarlar); sistem: tarayıcı / bağlantı uyarısı, hep görünür
  uyari(t, sn = 4, sistem = false) { if (t && !sistem && !ayar.yaziliBildirim) return; this.e.Uya.textContent = t; this.e.Uya.classList.toggle('ac', !!t); clearTimeout(this.uz); if (t && sn) this.uz = setTimeout(() => this.e.Uya.classList.remove('ac'), sn * 1000); }
  haritaYenile() { this.mini.yenile(); this.buyuk?.yenile(); this.e.Buy.querySelector('h3').textContent = V.AD.toLocaleUpperCase('tr-TR'); } // harita değişti
  buyukHarita(a) { this.buyukAcik = a; if (a && !this.buyuk) this.buyuk = new Harita2D(this.e.BuyC, { px: Math.min(innerWidth * 0.8, innerHeight * 0.84 * 86 / 81), adlar: true }); this.e.Buy.classList.toggle('ac', a); }
  tablo(a, o) { this.e.Tab.classList.toggle('ac', a); if (a && o) this.e.Tab.innerHTML = '<h3>ANTRENMAN</h3><table><tr><th>Oyuncu</th><th>Öldürme</th><th>Kafa %</th><th>İsabet %</th><th>Hasar</th></tr><tr><td>Sen</td><td>' + o.oldurme + '</td><td>' + (o.isabet ? Math.round(o.kafa / o.isabet * 100) : 0) + '</td><td>' + (o.atis ? Math.round(o.isabet / o.atis * 100) : 0) + '</td><td>' + o.hasar + '</td></tr></table>'; }
}
