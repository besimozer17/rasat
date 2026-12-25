// HUD provası: tarayıcı bir arayüz çizimini (parlama, degrade, süzgeç, kırpma...) ilk kez boyarken ekran kartı programını o anda derler; bu, maç içinde 40-100 ms donma demekti.
// Yükleme perdesinin arkasında HUD'un görünmeyecek kadar soluk bir kopyasında bütün hâller bir kez gösterilir, sonra kopya silinir. Gerçek HUD'a ve oyuna dokunmaz.
import { Durbun } from './durbun.js';
import { SILAHLAR } from '../sim/silah-veri.js';
const kare = () => new Promise((f) => { let b = false; const s = () => { if (!b) { b = true; f(); } }; requestAnimationFrame(() => requestAnimationFrame(s)); setTimeout(s, 250); });
const YH = ['etkin', 'etkin hazirda', 'hazir', 'bekler', 'soluk', 'sayac', 'red', 'hazirda az'], EF = ['hasar', 'hasar kal', 'dusuk', 'yanma', 'sersem', 'kor', 'olum'];
// Küçük haritadaki alan işaretlerinin çizgi türleri (geri-bildirim.js mini): dolu daire, tam / kesik / eksik halka, kalın kırık çizgi
function haritaCiz(kok) {
  const c = document.createElement('canvas'); c.width = c.height = 236; c.style.cssText = 'position:absolute;left:0;top:0;width:236px;height:236px'; kok.append(c); const g = c.getContext('2d');
  return () => { g.clearRect(0, 0, 236, 236); [[0.4, 9], [0.6, 22], [0.16, 40]].forEach(([a, r], i) => { const x = 50 + i * 60; g.fillStyle = g.strokeStyle = '#ffe36b'; g.globalAlpha = a; g.beginPath(); g.arc(x, 60, r, 0, 7); g.fill(); g.globalAlpha = 1; g.lineWidth = i ? 2 : 1.5; g.stroke(); g.setLineDash([3, 3]); g.beginPath(); g.arc(x, 140, r, -1.5, 4.7); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(x, 140, r * 0.7, -1.5, 2 + i); g.stroke(); g.lineWidth = 4 - i; g.beginPath(); g.moveTo(10, 200); g.lineTo(90, 215 + i); g.lineTo(200, 190); g.stroke(); }); };
}
const DURBUNLU = Object.keys(SILAHLAR).filter((a) => SILAHLAR[a].nisan?.tur === 'durbun');
let yapildi = false;
export const provaGerek = () => !yapildi;
// hud: Hud örneği (yöntemleri kopyanın öğeleriyle çalıştırılır) · silah: eldeki silahın adı
export async function hudProva(hud, silah = 'tabanca') {
  if (yapildi) return; yapildi = true; const perde = document.createElement('div'); perde.className = 'oyunda'; perde.inert = true; perde.setAttribute('aria-hidden', 'true'); perde.style.cssText = 'position:fixed;inset:0;z-index:44;opacity:.012;pointer-events:none';
  const $ = (s) => perde.querySelector(s), hepsi = (s) => [...perde.querySelectorAll(s)], ekle = (s, sinif) => hepsi(s).forEach((e) => sinif.split(' ').forEach((q) => e.classList.add(q)));
  try {
    for (const s of ['#efektler', '#hud', '.gb']) { const e = document.querySelector(s); if (e) perde.append(e.cloneNode(true)); }
    const h = Object.create(hud), k = $('#hud'); h.e = {}; for (const a in hud.e) h.e[a] = $('#h' + a) || document.createElement('div'); h.d = {}; h.yonler = []; h.sayiAcik = true; h.sayI = 0; h.say = [...h.e.Say.children].map((e) => ({ e, t: 0 })); k.classList.add('macta'); document.body.append(perde); const harita = haritaCiz(perde); await kare();
    const ef = [...EF], adim = [
      () => { h.les({ olduren: 'Aa', olen: 'Bb', silah, kafa: true, duvar: true, ben: true, renk: '#5dffa6' }); h.les({ olduren: 'Aa', olen: 'Bb', silah: '', dost: false, yazi: 'Cc' }); h.e.Akis.lastChild?.classList.add('git'); h.rozet(1, { renk: '#5dffa6' }); h.oynat(h.e.Isa, 'oldu ac'); h.hasarYonu(1, 1); $('#hYon div').style.transform = 'rotate(.7rad)'; ekle('.rh-duyuru', 'ac'); ekle('.rh-tas', 'ac yerde'); },
      () => { h.rozet(3, { kafa: true }); h.oynat(h.e.Isa, 'kafa ac'); $('#hYon div').style.cssText = 'transform:rotate(2.1rad);opacity:.5'; ekle('.rh-tas', 'kurulu'); ekle('.rh-ip,.rh-izle,.cubuk,.alma,.uyari,.yh-gec,.yh-borc', 'ac'); k.dataset.evre = 'kuruldu'; },
      () => { h.rozet(5, { kafa: true }); h.oynat(h.e.Isa, 'kirik ac'); h.oldun({ kim: 'Aa', silah, aldi: 1, liste: [{ no: 1, n: 1 }], adlar: () => 'Bb' }); ekle('.gb-t,.gb-s', 'ac'); ekle('.gb-s', 'tehdit'); h.say.slice(0, 3).forEach((q, i) => { q.e.textContent = '42'; q.e.className = ['kafa', 'govde', 'govde kalkan'][i]; q.e.style.cssText = 'opacity:.8;transform:translate(40px,40px) scale(1.3)'; }); },
      () => { h.e.Old.classList.remove('ac'); const i = $('.gb-i'), r = $('.gb-r'); if (i) i.innerHTML = '<div class="ana"><kbd>E</kbd>Aa</div><div><kbd>X</kbd>Bb</div><b>1,2</b>'; if (r) r.innerHTML = '<div style="--c:#5dffa6"><span>9</span><em><svg viewBox="0 0 20 20"><path d="M4 14c0-5 3-8 6-8s6 3 6 8M10 6V3"/><circle cx="10" cy="10" r="4"/></svg></em><i style="transform:scaleX(.6)"></i></div><div class="son"><span>1</span><em></em><i style="transform:scaleX(.13)"></i></div>'; hepsi('.yh-y').forEach((e, n) => { e.style.boxShadow = '0 0 0 3px #5dffa6,0 0 26px 6px #5dffa6'; e.style.transform = 'scale(' + (1.1 + n * 0.03) + ')'; }); },
      ...DURBUNLU.map((ad) => () => { const d = h.durbunP ||= new Durbun(h.e.Dur); d.guncelle({ elde: ad, nisan: 1, zum: SILAHLAR[ad].nisan.zum?.[0] ?? 2.5, atistan: 9 }, SILAHLAR[ad]); if (ad === DURBUNLU.at(-1)) d.guncelle({ elde: ad, nisan: 0.9, zum: 5, atistan: 0.05 }, { ...SILAHLAR[ad], tur: 'surgu' }); }),
      () => { h.durbunP?.guncelle({ elde: '', nisan: 0, zum: 1, atistan: 9 }, {}); },
      ...YH.map((s, n) => () => hepsi('.yh-y').forEach((e, i) => { e.style.cssText = '--p:' + (12 + i * 23) + '%' + (i === 1 ? ';filter:brightness(1.7)' : ''); e.querySelector('u')?.style.setProperty('--p', 12 + i * 23 + '%'); /* yarım halka: boş ve dolu degrade düz renge iner, başka programdır */ YH.forEach((q) => e.classList.remove(...q.split(' '))); e.classList.add(...YH[(n + i) % YH.length].split(' ')); const b = e.querySelector('b'); if (b) b.textContent = '7'; })),
    ];
    for (const a of adim) { const e = ef.shift(); hepsi('.ef').forEach((q) => { q.style.visibility = 'hidden'; }); if (e) { const q = $('.ef.' + e.split(' ')[0]); if (q) { q.className = 'ef ' + e; q.style.cssText = 'opacity:.6;visibility:visible'; } } a(); harita(); await kare(); }
  } catch (e) { console.warn('HUD provası atlandı:', e); } finally { perde.remove(); }
}
