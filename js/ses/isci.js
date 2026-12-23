// Arka plan üreticisi: sesler oyun döngüsünü takmadan burada pişer. Gelen: [{tur: 'silah'|'el'|'ses', ad, adim, sure}], giden: aynı kimlikle ham örnekler
import { elUret, silahUret } from './silah-ses.js';
import { sesUret } from './kitap.js';
const sira = []; let calisiyor = false;
const birak = (v, l = []) => { if (v instanceof Float32Array) l.push(v.buffer); else if (Array.isArray(v)) v.forEach((q) => birak(q, l)); else if (v && typeof v === 'object') Object.values(v).forEach((q) => birak(q, l)); return l; };
function adim() { const q = sira.shift(); if (!q) { calisiyor = false; return; } try { const v = q.tur === 'silah' ? silahUret(q.ad) : q.tur === 'el' ? [0, 1].map((n) => [elUret(q.ad, q.adim, n, q.sure)]) : sesUret(q.ad); postMessage({ ...q, v }, birak(v)); } catch (e) { postMessage({ ...q, hata: String(e) }); } setTimeout(adim, 0); }
onmessage = (e) => { if (e.data.once) sira.unshift(...e.data.l); else sira.push(...e.data.l); if (!calisiyor) { calisiyor = true; adim(); } };
