// Yetenek geri bildirimi: ne yaptığın, neden olmadığı, ne kadar sürdüğü. Olayları yetenek-bagla.js verir; DOM yoksa (test) yalnız metin üretir.
import { ayar, tusYaz } from './ayarlar.js';
import { YUVA_TUS } from './yetenek-metin.js';
import { S, W, H } from './harita2d.js';
import { KARAKTER } from '../yefekt/tablo.js';
import { RET } from '../sim/yetenek/olaylar.js';
import { DURUM, YUVALAR, hazirMi } from '../sim/yetenek/durum.js';
import { ETKI } from '../sim/yetenek/durum-etkisi.js';

// Reddin gerçek nedeni (sim çoğunda yalnız 'hazır değil' der)
export function retNedeni(w, o, i) {
  const s = i.yuva && o.yuva[i.yuva], t = i.yuva && o.set[i.yuva]; if (!s || !t) return i.neden;
  if (i.neden === RET.pasif) { if (!hazirMi(s, t)) return t.ad + ': ' + s.puan + ' / ' + t.ulti + ' puan'; const q = w.omurgaDurumu?.(o.no); return t.ad + ' tuşla açılmaz: ' + (q?.esik ? 'bu raunt ' + q.esik + ' öldürmede kendiliğinden çalışır (' + Math.min(q.les, q.esik) + ' / ' + q.esik + ')' : 'rakip takım bu raunt çok küçük'); }
  if (t.tur === 'diriltme' && i.neden === RET.hedef) return 'Yerdeki ölü arkadaşına bak (en çok ' + t.menzil + ' m)'; if (t.tur === 'diriltme' && i.neden === RET.uzak) return 'Ölü arkadaşına yaklaş (en çok ' + t.menzil + ' m)'; if (t.tur === 'perdeAlani' && i.neden === RET.uzak) return 'Daha yakına, zemine bak (en çok ' + t.menzil + ' m)';
  if (i.neden === RET.uzak) return t.ad + ': menzil dışı'; if (i.neden === RET.hedef) return t.tur === 'haritaDumani' ? 'Önce haritadan yer seç (sol tık)' : t.tur === 'sonNefes' ? t.ad + ': bu raunt henüz ölen yok' : t.ad + ': uygun hedef yok'; if (i.neden === RET.konum) return t.ad + ': buraya olmaz'; if (i.neden === RET.ruh) return t.ad + ': ruh yok. Yakında ölen birinin ruhunu topla';
  if (i.neden !== RET.hazir) return i.neden;
  if (!o.canli) return 'Öldün'; const e = o.etkiler.find((q) => ETKI[q.tur]?.yetenekKilidi || ETKI[q.tur]?.kilit);
  if (e) return ETKI[e.tur].ad + ': yetenek kullanılamaz'; if (w.kilitli) return 'Alım evresinde yetenek kullanılamaz: raunt başlayınca bas'; if (o.hy?.cekim) return 'Çekilirken kullanılamaz';
  if (s.durum === DURUM.KUSANIYOR) return t.ad + ' hazırlanıyor'; if (s.durum === DURUM.ETKIN || s.durum === DURUM.YENIDEN) return t.ad + ' hâlâ sürüyor'; if (s.durum === DURUM.ATIYOR || s.durum === DURUM.TOPARLANMA) return t.ad + ' henüz bitmedi';
  if (t.ulti && !hazirMi(s, t)) return t.ad + ': ' + s.puan + ' / ' + t.ulti + ' puan'; if (!t.ulti && s.hak <= 0) return s.bekleme > 0 ? t.ad + ': ' + Math.ceil(s.bekleme) + ' sn sonra' : t.ad + (i.yuva === 'E' ? ': bu raunt hakkın bitti' : ': hakkın yok. Alım evresinde satın al');
  const q = YUVALAR.find((y) => y !== i.yuva && [DURUM.YENIDEN, DURUM.ATIYOR].includes(o.yuva[y]?.durum)); return q ? o.set[q].ad + ' sürerken olmaz' : t.ad + ' şu an kullanılamaz';
}
// Elde tutarken ne basılacağı: [tuş, iş, ana mı]. T: yeteneğin kendi tuşu
const IPUCU = {
  golgeDumani: [['SOL TIK basılı', 'İLERİ İT'], ['SAĞ TIK basılı', 'GERİ ÇEK'], ['T', 'GÖNDER', 1]], mezarCagrisi: [['SOL TIK basılı', 'İLERİ İT'], ['SAĞ TIK basılı', 'GERİ ÇEK'], ['T', 'MEZARI DİK', 1]], kristalDuvar: [['SOL TIK', 'KUR', 1], ['T', '90° döndür'], ['SAĞ TIK basılı', 'fareyle döndür']],
  yonluCekirdek: [['SOL TIK', 'AT', 1], ['SAĞ TIK', 'yanında beklet']], kavisliFlas: [['SOL TIK', 'SOLA KIVIR', 1], ['SAĞ TIK', 'SAĞA KIVIR', 1]], iyilestirme: [['SOL TIK', 'ARKADAŞ', 1], ['SAĞ TIK', 'KENDİN', 1]], enerjiBicaklari: [['SOL TIK', 'TEK', 1], ['SAĞ TIK', 'HEPSİ']],
  atesDuvari: [['SOL TIK', 'YOLLA', 1], ['basılı tut', 'fareyle kıvır']], kisaIsinlanma: [['SOL TIK', 'IŞINLAN', 1]], roketatar: [['SOL TIK', 'ATEŞLE', 1]], diriltme: [['SOL TIK', 'DİRİLT', 1]], perdeAlani: [['SOL TIK', 'PERDEYİ KUR', 1]], takipRobotu: [['SOL TIK', 'SAL', 1]],
};
const YENIDEN = { canta: ['T', 'PATLAT'], yonluCekirdek: ['T', 'YÖN VER'], havayaKaldirma: ['SOL TIK', 'PATLAT'], aynaKirigi: ['T', 'AYNADAN BAK'], atilma: ['T', 'ATIL'] };
export function ipucu(o) {
  if (o.elde) {
    const t = o.set[o.elde]; if (t.haritadan) return null; const l = IPUCU[t.tur] || [['SOL TIK', 'AT', 1], ...(Array.isArray(t.hiz) && t.hiz[0] !== t.hiz[1] ? [['SAĞ TIK', 'KISA AT']] : [])];
    return { yuva: o.elde, l: [...l, t.tekrar ? ['silah tuşu', 'vazgeç'] : ['T', 'vazgeç']], uzak: t.uzakHiz ? Math.round(o.yuva[o.elde].uzak) + ' m' : '' };
  }
  for (const y of YUVALAR) { const s = o.yuva[y], t = o.set[y]; if (s?.durum === DURUM.YENIDEN) { const q = s.sakli ? ['T', 'YENİDEN ELİNE AL'] : YENIDEN[t.tur]; if (q) return { yuva: y, l: [[...q, 1]], uzak: '' }; } }
  return null;
}
// Etkisi hemen görünmeyen ultiler: ne olduğu yazılır, yoksa 'çalışmadı' sanılır
const ULTI_YAZI = {
  geriDonus: (a) => 'Geri Dönüş kuruldu: ' + a.t.sure + ' sn içinde ölürsen buraya dönersin', diriltme: (a) => 'Arkadaşın ' + String(a.t.sure).replace('.', ',') + ' sn sonra kalkıyor: koru',
  mezarCagrisi: (a) => a.n + ' mezar yükseldi: sen ölene ya da raunt bitene kadar ' + a.t.menzil + ' m içinde her ölenin yerinde yenisi çıkar',
};
const ALAN_AD = { duman: 'Duman', ates: 'Ateş', yavas: 'Ağır kristal', guc: 'Hız alanı', agit: 'Ağıt', kristal: 'Set', perde: 'Perde', atesDuvari: 'Alev hattı', tehlike: 'Işın' };
const TEHDIT = { tehlike: 'DÜŞMAN IŞINI: KAÇ!', ates: 'Düşman ateşi!', agit: 'Düşman ağıtı!', yavas: 'Ağır kristal!' };
const ISABET = { kor: 'kör', sersem: 'sersemletildi', isaretli: 'işaretlendi', askida: 'havada', yakinGorus: 'görüşü kısıldı' };
// Üstündeki kötü durum: büyük yazı + kalan süre (öncelik sırası)
export const DURUM_YAZI = { askida: 'HAVADASIN: hareket edemezsin', sersem: 'SERSEMLEDİN', kor: 'KÖRSÜN', yakinGorus: 'GÖRÜŞÜN KISALDI', bastirilmis: 'YETENEKLERİN KAPALI', savunmasiz: 'SAVUNMASIZSIN: iki kat hasar', yavas: 'YAVAŞLADIN', isaretli: 'YERİN GÖRÜLÜYOR', yanma: 'YANIYORSUN', susturma: 'SİLAHLAR SUSTU: yalnız bıçak', izleniyor: 'İZLENİYORSUN: rakip yolunu görüyor' };
export function kotuDurum(o) { const azman = o.etkiler.some((q) => q.tur === 'azman' || q.bicim === 'azman'); for (const k in DURUM_YAZI) { if (k === 'susturma' && azman) continue; /* alanın sahibi bilir */ const e = o.etkiler.filter((q) => q.tur === k).sort((a, b) => b.kalan - a.kalan)[0]; if (e && (k !== 'kor' || (e.siddet ?? 1) > 0.4)) return { tur: k, yazi: DURUM_YAZI[k], kalan: e.kalan, sure: e.sure }; } return null; }
const STIL = '.gb-d{position:absolute;left:50%;top:33%;transform:translateX(-50%);text-align:center;font-size:27px;font-weight:700;letter-spacing:.04em;color:#ffd9a0;text-shadow:0 2px 6px #000,0 0 14px #000;display:none}.gb-d.ac{display:block}.gb-d u{display:block;height:5px;margin:7px auto 0;width:220px;background:#0009;text-decoration:none}.gb-d i{display:block;height:100%;background:#ffb04a;transform-origin:0 0}.gb-x{position:absolute;left:50%;top:50%;border:3px dashed #ffd27acc;border-radius:50%;display:none;animation:gbx 1.6s linear infinite}.gb-x.ac{display:block}@keyframes gbx{to{transform:rotate(360deg)}}' + '.gb{position:fixed;inset:0;pointer-events:none;z-index:25;display:none;font-family:var(--yazi,sans-serif);color:#f6ecd8}.oyunda .gb{display:block}.gb-s{position:absolute;left:50%;top:min(60%,calc(100% - 300px));transform:translateX(-50%);padding:7px 18px;font-size:21px;font-weight:600;border-radius:5px;background:#12232bdd;opacity:0;transition:opacity .16s;white-space:nowrap}.gb-s.ac{opacity:1}.gb-s.iyi{background:#23694aee}.gb-s.kotu{background:#8c2b1eee}.gb-s.tehdit{background:#c3271bf2;font-size:26px}'
  + '.gb-i{position:absolute;left:50%;top:69%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;font-size:16px;font-weight:600;white-space:nowrap}.gb-i div{display:flex;align-items:center;gap:7px;padding:6px 11px;background:#12232bd9;border-radius:5px}.gb-i kbd{font-size:14px;padding:2px 7px}.gb-i .ana{background:#2f8f63f0;color:#fff;font-size:19px}.gb-i b{font-size:26px;min-width:62px;text-align:center;color:#ffe36b;font-variant-numeric:tabular-nums;text-shadow:0 1px 4px #000}'
  + '.gb-r{position:absolute;left:16px;top:300px;display:flex;flex-direction:column;gap:5px}.gb-r div{position:relative;width:200px;padding:5px 10px 8px;background:#12232bd9;font-size:15px;font-weight:600;border-radius:4px;overflow:hidden}.gb-r span{float:right;font-variant-numeric:tabular-nums}.gb-r i{position:absolute;left:0;bottom:0;height:3px;width:100%;transform-origin:0 0;background:var(--c)}.gb-r .son{background:#8c2b1ee6}';

export class GeriBildirim {
  // o: {dunya: () => YetenekDunyasi, ben, cal(tip, guc)}
  constructor(o) { Object.assign(this, o); this.kok = new Map(); this.uyarilan = new Set(); this.gorulen = new Set(); this.isabet = new Map(); this.atis = null; this.kn = 0; if (globalThis.document?.body?.append && document.createElement) this.kur(); }
  kur() {
    const e = this.e = document.createElement('div'); e.className = 'gb'; e.innerHTML = '<style>' + STIL + '</style><div class="gb-s" role="status"></div><div class="gb-i"></div><div class="gb-r"></div><div class="gb-d"><span></span><u><i></i></u></div><div class="gb-x"></div>'; document.body.append(e); [this.satir, this.ipu, this.roz] = ['.gb-s', '.gb-i', '.gb-r'].map((k) => e.querySelector(k)); this.ipuA = ''; this.rozA = ''; this.dur = e.querySelector('.gb-d'); this.sac = e.querySelector('.gb-x');
  }
  temizle() { this.kok.clear(); this.uyarilan.clear(); this.gorulen.clear(); this.isabet.clear(); this.atis = null; if (this.e) { this.satir.classList.remove('ac'); this.roz.innerHTML = this.ipu.innerHTML = this.ipuA = this.rozA = ''; this.mg?.clearRect(0, 0, 9999, 9999); } }
  yaz(metin, tur = '', sn = 1.5) { this.son = metin; if (!this.e) return; this.satir.textContent = metin; this.satir.className = 'gb-s ac ' + tur; clearTimeout(this.zt); this.zt = setTimeout(() => this.satir.classList.remove('ac'), sn * 1000); }
  parla(yuva, renk) { const y = this.e && document.querySelector('#hud .yh-y[data-y="' + String(yuva).toLowerCase() + '"]'); y?.animate?.([{ transform: 'scale(1.22)', boxShadow: '0 0 0 3px ' + renk + ',0 0 26px 6px ' + renk }, { transform: 'scale(1)', boxShadow: '0 0 0 0 transparent' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
  olaylar(l) { for (const o of l) this.olay(o); this.bosalt(); }
  olay(o) {
    const w = this.dunya(), b = this.ben, ben = w.oyuncu(b), benim = o.oyuncu === b, t = o.yuva && ben?.set[o.yuva]; if (!ben) return;
    switch (o.tip) {
      case 'kusanildi': if (benim) this.parla(o.yuva, '#dcae5c'); break;
      case 'istekRet': if (benim && !['ruhTopla', 'uzaktanAl'].includes(o.tur)) { this.yaz(retNedeni(w, ben, o), 'kotu', 1.6); this.cal('ret'); if (o.yuva) this.parla(o.yuva, '#ff5347'); if (this.e) document.querySelector('#hUya')?.classList.remove('ac'); } break;
      case 'iptal': if (benim) { this.yaz(t ? t.ad + (o.neden === 'sure' ? ': süre doldu' : ' iptal edildi') : 'İptal edildi', '', 1.3); this.cal('vazgec'); } break;
      case 'secim': if (benim) { const h = ben.yuva[ben.elde]?.hak || 3; this.yaz(o.noktalar.length ? 'Seçilen ' + o.noktalar.length + ' / ' + h + ' · sağ tık: gönder' : 'Seçim kaldırıldı', '', 1.6); this.cal('sec'); } break;
      case 'atildi': this.kok.set(o.ornek, { yetenek: o.yetenek, yuva: o.yuva }); if (this.kok.size > 80) this.kok.delete(this.kok.keys().next().value); if (benim) { this.atis = { t: ben.set[o.yuva], n: 0, yuva: o.yuva }; } break;
      case 'yeniden': if (benim) this.parla(o.yuva, '#dcae5c'); break;
      case 'alanOlustu': if (o.sahip === b) { if (this.atis) this.atis.n++; if (!(o.gecikme > 0) && ALAN_AD[o.tur]) this.indi(o.tur); } else if (o.takim !== ben.takim && TEHDIT[o.tur] && ben.canli && Math.hypot(o.x - ben.h.x, o.z - ben.h.z) < o.r + 2.5 && Math.abs(o.y - ben.h.y) < 4) { this.yaz(TEHDIT[o.tur], 'tehdit', 1.6); this.cal('tehdit'); } break;
      case 'sutunOlustu': if (o.sahip === b && this.atis) this.atis.n++; break;
      case 'isinBasladi': { const a = w.alanlar.find((q) => q.no === o.alan); if (a?.sahip === b) this.indi(o.tur); break; }
      case 'hakYenilendi': if (benim && t) { this.yaz(t.ad + ' yeniden hazır', 'iyi', 1.6); this.cal('hazir'); this.parla(o.yuva, '#5dffa6'); } break;
      case 'ultiHazir': if (benim) { this.cal('hazir'); this.parla('x', '#ffd25c'); } break;
      case 'bicakYenilendi': if (benim) { this.cal('hazir'); this.parla('x', '#ffd25c'); } break;
      case 'etkiBasladi': if (o.kaynak === b && !benim && ISABET[o.tur] && w.oyuncu(o.oyuncu)?.takim !== ben.takim) this.isabet.set(o.tur, (this.isabet.get(o.tur) || 0) + 1); break;
      case 'dirildi': if (o.sahip === b) { this.yaz('Arkadaşın ayağa kalktı', 'iyi', 2); this.cal('indi'); } else if (benim) { this.yaz('Dirildin', 'iyi', 2); this.cal('hazir'); } break;
      case 'omurgaKirildi': if (o.takim === ben.takim) { const n = o.olen?.length ?? o.olen; if (n > 0) this.yaz(n + ' rakibin omurgası kırıldı', 'iyi', 2.2); this.cal('indi'); } break;
      case 'izlenmeBasladi': if (benim) this.cal('tehdit'); break;
      case 'izlenmeBitti': if (benim) this.yaz('İz kesildi', 'iyi', 1.4); break;
      case 'susturmaGirdi': if (benim && o.azman !== b) this.cal('tehdit'); break;
      case 'susturmaCikti': if (benim) { this.yaz('Silahın yeniden çalışıyor', 'iyi', 1.4); this.cal('onay'); } break;
    }
  }
  indi(tur) { this.yaz((ALAN_AD[tur] || 'Alan') + (tur === 'duman' ? ' açıldı' : tur === 'tehlike' ? ' vuruyor' : ' kuruldu'), 'iyi', 1.3); const s = performance.now(); if (s - (this.indiT || -1e9) > 250) { this.indiT = s; this.cal('indi'); } }
  bosalt() { // aynı adımın olayları tek satırda
    const a = this.atis; this.atis = null; if (a) { this.parla(a.yuva, '#ffe36b'); this.cal('onay'); this.yaz(a.t.tur === 'haritaDumani' ? a.n + ' duman gönderildi' : a.t.tur === 'golgeDumani' ? 'Duman gönderildi' : ULTI_YAZI[a.t.tur]?.(a) || a.t.ad, 'iyi', a.t.ulti ? 2.4 : 1.1); }
    if (this.isabet.size) { this.cal('isabet'); this.yaz([...this.isabet].map(([k, n]) => n + ' düşman ' + ISABET[k]).join(' · '), 'iyi', 1.8); this.isabet.clear(); }
  }
  // Süren kendi işlerin: [{ad, kalan, sure, acilis, anahtar}]
  surenler() {
    const w = this.dunya(), o = w.oyuncu(this.ben), l = []; if (!o) return l;
    for (const a of w.alanlar) if (a.sahip === this.ben && ALAN_AD[a.tur] && !a.bitti) l.push({ ad: ALAN_AD[a.tur], anahtar: 'a' + a.no, acilis: !a.etkin && a.gecikme > 0, kalan: !a.etkin && a.gecikme > 0 ? a.gecikme : Math.max(0, a.sure - a.yas), sure: a.sure });
    for (const r of w.robotlar || []) if (r.sahip === this.ben && r.kalan > 0) l.push({ ad: 'Sürgün', anahtar: 'r' + r.no, kalan: r.kalan, sure: 5 });
    if (o.geri) l.push({ ad: 'Geri Dönüş', anahtar: 'geri', kalan: o.geri.kalan, sure: 10 }); if (o.mezar) l.push({ ad: 'Mezar Çağrısı', anahtar: 'mezar', suresiz: true, kalan: 1, sure: 1 }); const b = o.etkiler.find((e) => ['kivilcim', 'izSuren', 'gulle'].includes(e.tur)); if (b) l.push({ ad: ETKI[b.tur].ad, anahtar: 'b' + b.tur, kalan: b.kalan, sure: b.sure });
    return l.filter((q) => Number.isFinite(q.kalan)).slice(0, 6);
  }
  kare() {
    const l = this.surenler(); for (const q of l) if (!q.acilis && q.sure > 5 && q.kalan < 2 && !this.uyarilan.has(q.anahtar)) { this.uyarilan.add(q.anahtar); this.cal('bitiyor', 0.7); }
    if (!this.e || this.kn++ % 4) return; const o = this.dunya().oyuncu(this.ben); if (!o) return;
    const i = o.canli ? ipucu(o) : null, a = i ? JSON.stringify(i.l) + i.yuva : ''; if (a !== this.ipuA) { this.ipuA = a; this.ipu.innerHTML = ''; if (i) { const tus = tusYaz(ayar.tus[YUVA_TUS[i.yuva.toLowerCase()]]); if (i.uzak) this.ipu.append(this.uzE = document.createElement('b')); for (const [k, is, ana] of i.l) { const d = document.createElement('div'); if (ana) d.className = 'ana'; const kb = document.createElement('kbd'); kb.textContent = k === 'T' ? tus : k; d.append(kb, is); this.ipu.append(d); } } }
    if (i?.uzak && this.uzE.textContent !== i.uzak) this.uzE.textContent = i.uzak;
    const r = l.map((q) => q.anahtar + q.acilis).join(); if (r !== this.rozA) { this.rozA = r; this.roz.replaceChildren(...l.map((q) => { const d = document.createElement('div'); d.innerHTML = '<span></span><em style="font-style:normal"></em><i></i>'; d.querySelector('em').textContent = q.ad; d.style.setProperty('--c', KARAKTER[o.karakter]?.ana || '#dcae5c'); return d; })); }
    l.forEach((q, n) => { const d = this.roz.children[n]; d.firstChild.textContent = q.suresiz ? 'etkin' : q.acilis ? 'geliyor ' + q.kalan.toFixed(1) : Math.ceil(q.kalan) + ' sn'; d.lastChild.style.transform = 'scaleX(' + (q.acilis ? 1 : Math.min(1, q.kalan / q.sure)) + ')'; d.classList.toggle('son', !q.acilis && !q.suresiz && q.kalan < 2); });
    { const q = o.canli ? kotuDurum(o) : null, s = q?.tur === 'sersem'; this.dur.classList.toggle('ac', !!q); this.sac.classList.toggle('ac', s); if (q) { this.dur.firstChild.textContent = q.yazi + (Number.isFinite(q.kalan) && q.sure < 60 ? '  ' + q.kalan.toFixed(1) : ''); this.dur.querySelector('i').style.transform = 'scaleX(' + Math.max(0, Math.min(1, q.kalan / q.sure)) + ')'; } if (s) { const b = Math.round(innerHeight * 0.075 * (1 + 0.12 * Math.sin(performance.now() / 160))); this.sac.style.cssText = 'width:' + b * 2 + 'px;height:' + b * 2 + 'px;margin:-' + b + 'px 0 0 -' + b + 'px'; } } // dağılan nişangâh
    this.mini(o);
  }
  // Küçük haritanın üstü: alan dairesi + kalan süre halkası. Düşman alanı ancak görülünce işaretlenir.
  mini(o) {
    if (!this.mc?.isConnected) { const h = document.querySelector('#hMini'); if (!h || !h.clientWidth) return; const c = this.mc = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2); c.width = h.clientWidth * d; c.height = h.clientHeight * d; c.style.cssText = 'position:absolute;left:' + h.offsetLeft + 'px;top:' + h.offsetTop + 'px;width:' + h.clientWidth + 'px;height:' + h.clientHeight + 'px'; h.parentNode.append(c); this.mg = c.getContext('2d'); }
    const g = this.mg, w = this.dunya(), k = this.mc.width / W, p = this.mc.width / 236; g.clearRect(0, 0, this.mc.width, this.mc.height);
    for (const q of w.oyuncular.values()) { // susturma alanı: dostunki hep, rakibinki yalnız kendisi görülürken
      const z = q.canli && q.etkiler.find((e) => e.tur === 'azman'); if (!z || (q.takim !== o.takim && (!o.canli || !w.gorusAcik([o.h.x, o.h.y + 1.6, o.h.z], [q.h.x, q.h.y + 1, q.h.z])))) continue;
      g.globalAlpha = 0.16; g.fillStyle = '#f04ae0'; g.beginPath(); g.arc((q.h.x - S.x0) * k, (q.h.z - S.z0) * k, z.r * k, 0, 7); g.fill(); g.globalAlpha = 1; g.lineWidth = 1.5 * p; g.strokeStyle = q.takim === o.takim ? '#45f0e0' : '#ff4a3d'; g.stroke();
    }
    for (const a of w.alanlar) {
      if (a.bitti || !ALAN_AD[a.tur] || !Number.isFinite(a.x)) continue; const dost = a.takim === o.takim; if (!dost && !this.gorulen.has(a.no)) { if (!o.canli || !w.gorusAcik([o.h.x, o.h.y + 1.6, o.h.z], [a.x, a.y + (a.tur === 'duman' ? a.r + 0.4 : 0.6), a.z])) continue; this.gorulen.add(a.no); }
      const x = (a.x - S.x0) * k, z = (a.z - S.z0) * k, r = Math.max(3.5 * p, (a.tur === 'kristal' || a.tur === 'atesDuvari' ? 1.5 : a.r) * k), renk = dost ? (a.sahip === this.ben ? '#ffe36b' : '#7fd8ff') : '#ff4a3d', bekler = !a.etkin && a.gecikme > 0;
      g.fillStyle = renk; g.globalAlpha = a.tur === 'duman' ? 0.6 : 0.4; g.beginPath(); g.arc(x, z, r, 0, 7); if (!bekler) g.fill(); g.globalAlpha = 1; g.lineWidth = 2 * p; g.strokeStyle = '#0c1418'; g.stroke(); g.strokeStyle = renk; if (bekler) g.setLineDash([3 * p, 3 * p]); g.beginPath(); g.arc(x, z, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (bekler ? 1 : Math.max(0.02, 1 - a.yas / a.sure))); g.stroke(); g.setLineDash([]);
    }
  }
}
export { ALAN_AD, H };
