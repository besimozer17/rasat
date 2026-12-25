// HİLELER bölümü: oda kurma ve "Botlarla maç" ekranları aynı düğmeleri kullanır. Yalnız HTML üretir; tıklamayı çağıran dağıtır.
// Düğmeler: data-i="hile:<alan>" data-v="<değer>" · "hile-ac" bölümü açar / kapar · "hile-sifir" hepsini sıfırlar. data-k: yeniden çizimde odağı korumak için
import { HILELER, hileAcik, hileOku, hileVarsayilan } from '../sim/hile.js';

export function hileBolumu(h, acik) {
  const n = hileAcik(h).length;
  return '<div class="hb' + (acik ? ' acik' : '') + '"><button type="button" class="hb-bas" data-k="hile-ac" data-i="hile-ac" aria-expanded="' + !!acik + '"><i aria-hidden="true"></i>Hileler<small>' + (n ? n + ' açık' : 'kapalı') + '</small></button>'
    + (!acik ? '' : '<div class="hb-ic">' + HILELER.map((q) => '<div class="hb-sat"><span>' + q.ad + '</span>' + (q.sec
      ? '<div class="hb-sec" role="radiogroup" aria-label="' + q.ad + '">' + q.sec.map(([v, t]) => '<button type="button" role="radio" aria-checked="' + (h[q.k] === v) + '" data-k="hile:' + q.k + ':' + v + '" data-i="hile:' + q.k + '" data-v="' + v + '">' + t + '</button>').join('') + '</div>'
      : '<button type="button" class="hb-anah" role="switch" aria-label="' + q.ad + '" aria-checked="' + h[q.k] + '" data-k="hile:' + q.k + '" data-i="hile:' + q.k + '" data-v="' + !h[q.k] + '"></button>') + '</div>').join('')
      + '<button type="button" class="hb-sifir" data-k="hile-sifir" data-i="hile-sifir"' + (n ? '' : ' disabled') + '>Hepsini sıfırla</button></div>') + '</div>';
}
// Tıklanan düğmenin istediği değişiklik ({alan: değer}) ya da null
export function hileTik(i, v) {
  if (i === 'hile-sifir') return hileVarsayilan(); if (!i?.startsWith('hile:')) return null;
  const k = i.slice(5), d = hileOku(k, v); return d === undefined ? null : { [k]: d };
}
// Misafirin gördüğü liste: yalnız açık olanlar
export const hileListesi = (h) => { const l = hileAcik(h); return l.length ? '<h4 class="hb-lb">Açık hileler</h4><dl>' + l.map((q) => '<dt>' + q.ad + '</dt><dd>' + q.yazi + '</dd>').join('') + '</dl>' : ''; };
