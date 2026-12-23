// Karakter seçim ekranı. Üç boyutlu model burada kurulmaz: ortadaki boş alan (modelYuvasi) çekirdeğe bırakılır.
import { ayar, tusYaz } from './ayarlar.js';
import { yetenekSimge } from './yetenek-simge.js';
import { setYazisi, ROL, YUVA_TUS } from './yetenek-metin.js';
let acikOlan = null;
const para = (n) => n.toLocaleString('tr-TR');
const kosul = (q) => (q.yuva === 'pasif' ? 'Her zaman açık' : q.yuva === 'x' ? q.gerekli + ' puanla dolar' : (q.yuva === 'e' ? (q.bedava < q.hak ? 'İmza: ' + q.bedava + ' hak bedava, ek hak ' + para(q.fiyat) + ' kredi' : 'Bedava imza') + (q.sinirsiz ? '' : q.bekleme ? ' · ' + q.bekleme + ' sn’de dolar' : q.oldurme ? ' · ' + q.oldurme + ' leşte dolar' : ' · raunt içinde dolmaz') : para(q.fiyat) + ' kredi') + (q.hak > 1 ? ' · en çok ' + q.hak + ' hak' : '')) + (q.ruh ? ' · ' + q.ruh + ' ruh harcar' : '');

// {kadro: [{kimlik, ad, rol, tanitim, renk, renk2}], secili, onSec(kimlik), onVazgec?, onGez?(kimlik)} -> {kapat(), modelYuvasi}
export function karakterSecimAc({ kadro, secili, onSec, onVazgec, onGez, kok = document.body }) {
  acikOlan?.kapat(); let i = Math.max(0, kadro.findIndex((k) => k.kimlik === secili)), acik = true; const onceki = document.activeElement, e = document.createElement('div');
  e.className = 'ks'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Karakter seçimi');
  e.innerHTML = '<div class="ks-kim"><h1></h1><p class="ks-rol"></p><p class="ks-tan"></p></div><div class="ks-model"><span></span></div><div class="ks-yet"></div><div class="ks-kart" role="radiogroup" aria-label="Karakterler"></div><div class="ks-alt"><p>Ok tuşlarıyla gez, Enter ile kilitle</p>' + (onVazgec ? '<button class="ks-vaz">Vazgeç</button>' : '') + '<button class="ks-kilit">Kilitle</button></div>';
  const $ = (s) => e.querySelector(s), kartlar = kadro.map((k, n) => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.style.setProperty('--c', k.renk); b.style.setProperty('--c2', k.renk2 || k.renk); b.innerHTML = '<i></i><b></b><small></small>'; b.querySelector('b').textContent = k.ad; b.querySelector('small').textContent = ROL[k.kimlik] || k.rol; b.addEventListener('click', () => sec(n)); b.addEventListener('dblclick', kilitle); $('.ks-kart').append(b); return b; });
  function sec(n) {
    i = (n + kadro.length) % kadro.length; const k = kadro[i]; e.style.setProperty('--c', k.renk); e.style.setProperty('--c2', k.renk2 || k.renk); $('h1').textContent = k.ad; $('.ks-rol').textContent = ROL[k.kimlik] || k.rol; $('.ks-tan').textContent = k.tanitim || '';
    const l = setYazisi(k.kimlik); $('.ks-model span').innerHTML = yetenekSimge(l[4]?.kimlik);
    $('.ks-yet').replaceChildren(...l.map((q) => { const r = document.createElement('div'); r.className = q.yok ? 'yok' : ''; r.innerHTML = (q.yuva === 'pasif' ? '<i class="ks-pas">Pasif</i>' : yetenekSimge(q.kimlik)) + '<div><h3><span></span>' + (q.yuva === 'pasif' ? '' : '<kbd></kbd>') + '</h3><p></p>' + (q.kullanim ? '<p class="ks-kul"></p>' : '') + (q.yok ? '' : '<small></small>') + '</div>'; r.querySelector('h3 span').textContent = q.ad; r.querySelector('p').textContent = q.aciklama; if (q.kullanim) r.querySelector('.ks-kul').textContent = q.kullanim; if (!q.yok) r.querySelector('small').textContent = kosul(q); const t = r.querySelector('kbd'); if (t) t.textContent = tusYaz(ayar.tus[YUVA_TUS[q.yuva]]); return r; }));
    kartlar.forEach((b, m) => { b.classList.toggle('sec', m === i); b.setAttribute('aria-checked', m === i); b.tabIndex = m === i ? 0 : -1; }); kartlar[i].focus({ preventScroll: true }); onGez?.(k.kimlik);
  }
  function kapat() { if (!acik) return; acik = false; removeEventListener('keydown', tus, true); e.remove(); if (acikOlan === d) acikOlan = null; if (onceki?.isConnected) onceki.focus?.({ preventScroll: true }); }
  function kilitle() { if (!acik) return; const k = kadro[i].kimlik; kapat(); onSec?.(k); }
  function vazgec() { if (!acik || !onVazgec) return; kapat(); onVazgec(); }
  function tus(q) {
    const yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[q.code], sayi = /^Digit[1-9]$/.test(q.code) ? +q.code.slice(5) : 0; q.stopPropagation(); if (q.code === 'Tab' || q.ctrlKey || q.metaKey || q.altKey) return;
    if ((q.code === 'Enter' || q.code === 'NumpadEnter' || q.code === 'Space') && q.target.closest?.('.ks-vaz')) return; // odaktaki Vazgeç düğmesi kendi işini yapar
    q.preventDefault(); if (yon) sec(i + yon); else if (sayi && sayi <= kadro.length) sec(sayi - 1); else if (q.code === 'Home') sec(0); else if (q.code === 'End') sec(kadro.length - 1); else if (q.repeat) return; else if (q.code === 'Enter' || q.code === 'NumpadEnter') kilitle(); else if (q.code === 'Space' && q.target.closest?.('.ks-kilit')) kilitle(); else if (q.code === 'Escape') vazgec();
  }
  $('.ks-kilit').addEventListener('click', kilitle); $('.ks-vaz')?.addEventListener('click', vazgec); addEventListener('keydown', tus, true); kok.append(e); const d = acikOlan = { kapat, modelYuvasi: $('.ks-model') }; sec(i); return d;
}
