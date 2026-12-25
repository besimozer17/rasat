// Kullanıcı ayarları: localStorage'da saklanır, bozuk kayıt varsayılana döner.
const ANAHTAR = 'rasat-ayar-1';
import * as Nisan from './nisangah.js';
import { SILAHLAR } from '../sim/silah-veri.js';
export const TUS_ADLARI = { ileri: 'İleri', geri: 'Geri', sol: 'Sola', sag: 'Sağa', yuru: 'Yavaş / sessiz yürü', comel: 'Çömel', zipla: 'Zıpla', ates: 'Ateş', nisan: 'Nişan / ikincil', doldur: 'Şarjör değiştir', incele: 'Silaha bak', silah1: 'Ana silah', silah2: 'Tabanca', silah3: 'Bıçak', silah4: 'Spike', silahOnceki: 'Önceki silah', silahSonraki: 'Sonraki silah', birak: 'Silah bırak', yetC: '1. yetenek', yetQ: '2. yetenek', yetE: 'İmza yeteneği', ulti: 'Ulti', yetIptal: 'Yeteneği bırak (isteğe bağlı)', kullan: 'Etkileşim (al, topla, imha)', alim: 'Alım menüsü', skor: 'Skor tablosu', harita: 'Büyük harita', ajan: 'Ajan değiştir (antrenman)', sohbet: 'Sohbet (Shift ile: herkese)', konus: 'Bas-konuş (sesli sohbet)' };
export const VARSAYILAN = {
  yetenekSinirsiz: true, hassasiyet: 0.4, dikeyHassas: 1, fareDpi: 800, nisanHassas: 1, durbunHassas: 1, nisanTut: false, durbunTut: false, durbunSilah: Object.fromEntries(Object.values(SILAHLAR).filter((s) => s.nisan?.tur === 'durbun').map((s) => [s.kimlik, 1])), fov: 70.5, fovSurum: 2, parlaklik: 1, yagmur: true, sesOrtam: 0.6, sesAna: 0.8, sesEfekt: 0.9, sesAyak: 1, sesVurus: 0.9, sesKonusma: 0.8, sesHrtf: true, sesOkuma: true, altyazi: false, tamEkran: true, izKip: 'belirgin', vurusIsareti: true, isaretSurum: 2, hasarSayisi: false, yaziliBildirim: false, isabetNokta: false, sarsinti: 1, kan: true, ceset: true, kuklaAtes: false, dusmanRenk: '#ff3b30', krediSinirsiz: true, haritaDon: false,
  sesliAcik: true, sesliKip: 'bas', sesliGelen: 1, sesliMik: 1, sesliCihaz: '', // sesli sohbet (js/ag/sesli.js); kip: 'bas' | 'surekli'
  tersFare: false, hamFare: true, nisangah: Nisan.varsayilan(), nisSurum: 2,
  skin: Object.fromEntries(Object.keys(SILAHLAR).map((a) => [a, 'nobetci'])),
  // [birincil, ikincil]; Fare0-4 fare düğmeleri, TekerYukari/TekerAsagi tekerlek adımı
  tus: { ileri: ['KeyW', ''], geri: ['KeyS', ''], sol: ['KeyA', ''], sag: ['KeyD', ''], yuru: ['ShiftLeft', ''], comel: ['ControlLeft', 'AltLeft'], zipla: ['Space', ''], ates: ['Fare0', ''], nisan: ['Fare2', ''], doldur: ['KeyR', ''], incele: ['KeyY', ''], silah1: ['Digit1', ''], silah2: ['Digit2', ''], silah3: ['Digit3', ''], silah4: ['Digit4', ''], silahOnceki: ['TekerYukari', ''], silahSonraki: ['TekerAsagi', ''], birak: ['KeyG', ''], yetC: ['KeyC', ''], yetQ: ['KeyQ', ''], yetE: ['KeyE', ''], ulti: ['KeyX', ''], yetIptal: ['', ''], kullan: ['KeyF', ''], alim: ['KeyB', ''], skor: ['Tab', ''], harita: ['KeyM', 'CapsLock'], ajan: ['KeyK', ''], sohbet: ['Enter', ''], konus: ['KeyV', ''] },
};
const kopya = (o) => JSON.parse(JSON.stringify(o));
function birles(v, k) { const s = kopya(v); if (k && typeof k === 'object') for (const a of Object.keys(s)) if (a in k && typeof k[a] === typeof s[a]) s[a] = s[a] && typeof s[a] === 'object' ? birles(s[a], k[a]) : k[a]; return s; }
let kayit = null; try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)); } catch { /* bozuk kayıt */ }
export const ayar = birles(VARSAYILAN, kayit); ayar.nisangah = Nisan.temizle(ayar.nisangah);
if (kayit && kayit.nisSurum !== 2) { ayar.nisSurum = 2; ayar.nisangah.icHareket = ayar.nisangah.icAtes = true; } // eski kayıt: açılma bir kez açılır; sonra kapatan kapalı kalır
if (kayit && kayit.fovSurum !== 2) { ayar.fovSurum = 2; if (kayit.fov === 74) ayar.fov = VARSAYILAN.fov; } // eski varsayılan 74° dikey = 16:9'da 106,5° yatay (kaynak 103° = 70,5° dikey); elle seçilen değer kalır
if (kayit && kayit.isaretSurum !== 2) { ayar.isaretSurum = 2; ayar.vurusIsareti = true; ayar.altyazi = false; } // yazılı bildirim kalkınca isabet onayı işaret + ses oldu: eski kayıtta bir kez açılır; konuşma altyazısı bir kez kapanır (ses sürer)
if (kayit?.iz === false && !kayit.izKip) ayar.izKip = 'kapali';
export const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(ayar)); } catch { /* depolama kapalı */ } };
export const tuslariSifirla = () => { ayar.tus = kopya(VARSAYILAN.tus); kaydet(); };
const TR = { Space: 'Boşluk', ShiftLeft: 'Sol Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Sol Ctrl', ControlRight: 'Sağ Ctrl', AltLeft: 'Sol Alt', AltRight: 'Sağ Alt', Fare0: 'Sol tık', Fare1: 'Orta tuş', TekerYukari: 'Teker ↑', TekerAsagi: 'Teker ↓', Fare2: 'Sağ tık', Fare3: 'Fare 4', Fare4: 'Fare 5', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps', Enter: 'Enter', Tab: 'Tab' };
export const tusYaz = (k) => (Array.isArray(k) ? tusYaz(k[0] || k[1]) : !k ? '—' : TR[k]) || k.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ');
// Aynı tuşa bağlı eylemler: [{kod, eylemler: [ad, ad]}] (elle bozulmuş ya da eski kayıt için)
export function tusCakismalari(tus) { const m = {}; for (const [k, v] of Object.entries(tus)) for (const q of new Set(v)) if (q) (m[q] ||= []).push(k); return Object.entries(m).filter(([, l]) => l.length > 1).map(([kod, eylemler]) => ({ kod, eylemler })); }
// Tuşu eyleme atar; aynı tuş başka eylemdeyse oradan kalkar ve o eylem döner ({eylem, yer}), yoksa null
export function tusAta(tus, eylem, yer, kod) { let eski = null; if (kod) for (const [k, v] of Object.entries(tus)) v.forEach((q, i) => { if (q === kod && !(k === eylem && i === yer)) { v[i] = ''; if (k !== eylem) eski = { eylem: k, yer: i }; } }); tus[eylem][yer] = kod; return eski; }
