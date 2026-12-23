// Maç arayüzü: skor, evre, canlılar, duyuru, taşıyıcı, F ipucu, işlem çubuğu, skor tablosu, izlenen oyuncu, maç sonu.
// Değer değişmedikçe DOM'a yazılmaz. Metinler textContent ile konur.
import { ayar, tusYaz } from './ayarlar.js';
import { SILAHLAR } from '../sim/silah-veri.js';
import { silahSimge } from '../cizim/siluet.js';
import { KREDI_SIMGE } from './hud.js';
export const NOVA = 'Nova'; // kurulan aygıtın oyundaki adı (kodda 'spike')
export const NOVA_SIMGE = '<svg class="nova" viewBox="0 0 40 40"><path d="M20 3l4 13 13 4-13 4-4 13-4-13-13-4 13-4z"/><ellipse cx="20" cy="20" rx="17" ry="6" transform="rotate(-35 20 20)"/><ellipse cx="20" cy="20" rx="17" ry="6" transform="rotate(35 20 20)"/></svg>';
const NEDEN = { elenme: 'Karşı takım düşürüldü', sure: 'Süre doldu', patlama: NOVA + ' patladı', cozme: NOVA + ' çözüldü' };
const EVRE = { alim: 'ALIM', oyun: 'RAUNT', kuruldu: 'NOVA KURULU', son: 'RAUNT SONU', bitti: 'MAÇ BİTTİ' };
const el = (sinif, ic = '', etiket = 'div') => { const e = document.createElement(etiket); e.className = sinif; e.innerHTML = ic; return e; };
const yaz = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
export class RauntHud {
  constructor(kok, hud) {
    this.k = kok; this.hud = hud; this.d = {}; const ust = kok.querySelector('.ust'); this.biz = kok.querySelector('.skor.biz b'); this.on = kok.querySelector('.skor.on b'); this.evre = kok.querySelector('.sayac small');
    this.cBiz = el('rh-canli biz'); this.cOn = el('rh-canli on'); ust.append(this.cBiz, this.cOn); for (const c of [this.cBiz, this.cOn]) for (let i = 0; i < 5; i++) c.append(el('', '', 'i'));
    this.taraf = el('rh-taraf'); ust.append(this.taraf);
    this.duy = el('rh-duyuru', '<small></small><h2></h2><p></p>'); this.ip = el('rh-ip', '<kbd></kbd><span></span>'); this.tas = el('rh-tas', NOVA_SIMGE + '<span></span>'); this.izl = el('rh-izle', '<small>İZLENEN</small><b></b><span></span>'); this.tab = el('rh-tablo tablo');
    this.yuk = el('rh-yukle', '<b>Takımlar hazırlanıyor</b>'); this.sonE = el('rh-son'); this.sonE.hidden = true; this.yuk.hidden = true; kok.append(this.duy, this.ip, this.tas, this.izl, this.tab); document.body.append(this.yuk, this.sonE);
  }
  yukleniyor(a) { this.yuk.hidden = !a; }
  ac(a) { this.k.classList.toggle('macta', a); this.d = {}; if (!a) { yaz(this.evre, 'ANTRENMAN'); yaz(this.biz, 0); yaz(this.on, 0); this.tablo(false); this.duyuru(null); this.ip.classList.remove('ac'); this.tas.classList.remove('ac'); this.izl.classList.remove('ac'); this.hud.cubuk(null); this.sonKapat(); } }
  degisti(k, v) { if (this.d[k] === v) return false; this.d[k] = v; return true; }
  // o: {oz: r.ozet('dost'), adlar(no), ben, benCanli, izlenen: {ad, can} | null, ipucu: 'kurma'|'cozme'|'kure'|null}
  guncelle(o) {
    const z = o.oz, s = z.spike; yaz(this.biz, z.skor.dost); yaz(this.on, z.skor.dusman); yaz(this.evre, z.evre === 'oyun' ? EVRE.oyun + ' ' + z.raunt : EVRE[z.evre] || '');
    if (this.degisti('ev', z.evre)) this.k.dataset.evre = z.evre; const sal = z.saldiran === 'dost'; if (this.degisti('sal', sal)) { yaz(this.taraf, sal ? 'SALDIRAN' : 'SAVUNAN'); this.taraf.className = 'rh-taraf ' + (sal ? 'sal' : 'sav'); }
    for (const [c, n, a] of [[this.cBiz, z.canli.dost, 'cb'], [this.cOn, z.canli.dusman, 'co']]) if (this.degisti(a, n)) [...c.children].forEach((e, i) => e.classList.toggle('olu', i >= n));
    const t = s.durum === 'tasiniyor' ? (s.tasiyan === o.ben ? 'ben:' + NOVA + ' sende · ' + tusYaz(ayar.tus.silah4) + ': yere bırak' : NOVA + ' taşıyan: ' + o.adlar(s.tasiyan)) : s.durum === 'yerde' ? NOVA + ' yerde' + (z.saldiran === 'dost' ? ' · almak için üstünden geç' : '') : s.durum === 'kurulu' ? NOVA + ' kurulu: ' + (s.bolge || '') : '';
    if (this.degisti('tas', t)) { this.tas.classList.toggle('ac', !!t); this.tas.classList.toggle('ben', t.startsWith('ben:')); this.tas.classList.toggle('kurulu', s.durum === 'kurulu'); this.tas.classList.toggle('yerde', s.durum === 'yerde'); this.tas.title = t.replace('ben:', ''); yaz(this.tas.querySelector('span'), t.replace('ben:', '')); }
    const kure = z.kureler.find((q) => q.oyuncu === o.ben), i = s.islem, benIslem = i?.oyuncu === o.ben || !!kure, ip = o.benCanli && !benIslem ? { kurma: 'KUR', cozme: 'ÇÖZ', kure: 'AL' }[o.ipucu] || '' : '';
    if (this.degisti('ip', ip)) { this.ip.classList.toggle('ac', !!ip); if (ip) { yaz(this.ip.querySelector('kbd'), tusYaz(ayar.tus.kullan)); yaz(this.ip.querySelector('span'), ip); } }
    // işlem çubuğu: kendi işin ya da (dostun) sürdürdüğü kurma / çözme
    const ad = kure ? 'KÜRE TOPLANIYOR' : i ? (i.oyuncu === o.ben ? '' : (o.adlar(i.oyuncu) || 'RAKİP').toLocaleUpperCase('tr-TR') + ' · ') + (i.tur === 'kurma' ? 'KURULUYOR' : 'ÇÖZÜLÜYOR') : null;
    if (ad) { this.hud.cubuk(ad, Math.min(1, kure ? kure.oran : i.oran), !kure && i.tur === 'cozme'); this.cub = ad; } else if (this.cub) { if (this.hud.d.cub === this.cub) this.hud.cubuk(null); this.cub = null; }
    const iz = o.izlenen ? o.izlenen.ad + '|' + Math.ceil(o.izlenen.can) : ''; if (this.degisti('iz', iz)) { this.izl.classList.toggle('ac', !!iz); if (iz) { yaz(this.izl.querySelector('b'), o.izlenen.ad); yaz(this.izl.querySelector('span'), Math.ceil(o.izlenen.can) + ' can · sol tık: sıradaki'); } }
  }
  duyuru(baslik, alt = '', { renk = 'var(--pirinc)', ust = '', sn = 3 } = {}) { const e = this.duy; clearTimeout(this.dz); if (!baslik) { e.classList.remove('ac'); return; } e.style.setProperty('--r', renk); yaz(e.children[0], ust); yaz(e.children[1], baslik); yaz(e.children[2], alt); e.classList.remove('ac'); void e.offsetWidth; e.classList.add('ac'); this.dz = setTimeout(() => e.classList.remove('ac'), sn * 1000); }
  rauntSonu({ kazanan, neden, skor }) { const biz = kazanan === 'dost'; this.duyuru(biz ? 'RAUNT KAZANILDI' : 'RAUNT KAYBEDİLDİ', NEDEN[neden] || '', { renk: biz ? '#7fd8ff' : '#ff8a80', ust: skor.dost + ' : ' + skor.dusman, sn: 5 }); }
  satirlar(l, ek) { // {ad, les, olum, asist, kredi, canli, silah, tasiyor, ben}
    const t = document.createElement('table'); t.innerHTML = '<tr><th></th><th>Leş</th><th>Ölüm</th><th>Asist</th>' + (ek ? '<th>Silah</th><th>Kredi</th>' : '') + '</tr>';
    for (const q of l) { const r = document.createElement('tr'); r.className = (q.ben ? 'ben ' : '') + (ek && !q.canli ? 'olu' : ''); r.innerHTML = '<td><b></b></td><td>' + q.les + '</td><td>' + q.olum + '</td><td>' + q.asist + '</td>' + (ek ? '<td>' + (q.gizli ? '' : silahSimge(q.silah && SILAHLAR[q.silah] ? q.silah : 'bicak')) + '</td><td>' + (q.gizli ? '' : KREDI_SIMGE + q.kredi.toLocaleString('tr-TR')) + '</td>' : ''); r.querySelector('b').textContent = q.ad; if (q.tasiyor && !q.gizli) r.querySelector('td').insertAdjacentHTML('beforeend', NOVA_SIMGE); t.append(r); }
    return t;
  }
  // takimlar: {dost: satırlar, dusman: satırlar}, skor
  tablo(a, v) { this.tab.classList.toggle('ac', !!a); if (!a || !v) return; this.tab.replaceChildren(...['dost', 'dusman'].map((t) => { const e = el('rh-tk ' + t, '<h3></h3>'); e.firstChild.textContent = (t === 'dost' ? 'TAKIMIN ' : 'RAKİP ') + v.skor[t]; e.append(this.satirlar(v[t].map((q) => (t === 'dusman' ? { ...q, gizli: true } : q)), true)); return e; })); }
  son(v, { yeniden, menu, yazi }) { // yazi: ağ maçında tek düğmenin adı (Lobiye dön)
    const e = this.sonE, k = v.kazanan === 'dost'; e.className = 'rh-son ' + (k ? 'dost' : 'dusman'); e.innerHTML = '<small></small><h1></h1><div class="sk"><b class="dost"></b><i>:</i><b class="dusman"></b></div><div class="tb"></div><div class="dg2"><button class="ana">Yeniden</button><button>Menü</button></div>';
    e.querySelector('small').textContent = 'MAÇ BİTTİ'; e.querySelector('h1').textContent = k ? 'ZAFER' : 'YENİLGİ'; const b = e.querySelectorAll('.sk b'); b[0].textContent = v.skor.dost; b[1].textContent = v.skor.dusman; e.querySelector('.tb').append(this.satirlar(v.dost), this.satirlar(v.dusman));
    const d = e.querySelectorAll('button'); if (yazi) { d[0].textContent = yazi; d[1].hidden = true; } d[0].addEventListener('click', yeniden); d[1].addEventListener('click', menu); e.hidden = false; d[0].focus({ preventScroll: true });
  }
  sonKapat() { this.sonE.hidden = true; this.sonE.replaceChildren(); }
}
