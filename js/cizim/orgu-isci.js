// Karakterlerin yakın örgüsü (en ağırı, tek seferde 90-300 ms) oyun döngüsünü durdurmadan ayrı iş parçacığında kurulur.
// İşçide importmap yoktur: gövde modülleri okunur, içlerindeki 'three' ve göreli adresler tam adrese çevrilip blob olarak açılır. Olmazsa null döner ve örgü eskisi gibi ana parçacıkta kurulur.
import * as THREE from 'three';
const GIRIS = new URL('../ajan/ajan.js', import.meta.url).href, IMPORT = /\b(from|import)\s*'(\.{1,2}\/[^']+|three(?:\/[^']*)?)'/g;
export async function kaynakAdresi(giris = GIRIS, { oku = async (u) => { const y = await fetch(u); if (!y.ok) throw new Error(u + ' ' + y.status); return y.text(); }, coz = (s) => import.meta.resolve(s), ac = (t) => URL.createObjectURL(new Blob([t], { type: 'text/javascript' })) } = {}) {
  const onb = new Map(), al = (u, ust) => { if (ust.includes(u)) throw new Error('Döngülü modül: ' + u); if (!onb.has(u)) onb.set(u, (async () => { const m = await oku(u), ad = [...new Set([...m.matchAll(IMPORT)].map((q) => q[2]))], y = new Map(await Promise.all(ad.map(async (a) => [a, a[0] === '.' ? await al(new URL(a, u).href, [...ust, u]) : coz(a)]))); return ac(m.replace(IMPORT, (t, k, a) => k + " '" + y.get(a) + "'")); })()); return onb.get(u); };
  const adres = await al(giris, []); return { adres, hepsi: await Promise.all(onb.values()) };
}
const ISCI = (adres) => "import { ajanGeometrisi } from '" + adres + "'; onmessage = ({ data: [k, l] }) => { try { const g = ajanGeometrisi(k, l), a = {}, t = [g.index.array.buffer]; for (const n in g.attributes) { const q = g.attributes[n]; a[n] = [q.array, q.itemSize, q.normalized]; t.push(q.array.buffer); } postMessage({ k, l, a, i: g.index.array, u: g.userData, s: [...g.boundingSphere.center.toArray(), g.boundingSphere.radius] }, t); } catch (e) { postMessage({ k, l, hata: String(e) }); } }; postMessage({ hazir: 1 });";
export class OrguIscisi {
  constructor() { this.sozler = new Map(); this.bekleyen = new Map(); this.calisir = typeof Worker !== 'undefined' && typeof import.meta.resolve === 'function'; this.w = null; this.uyku = 0; }
  // Döner: söz -> THREE.BufferGeometry | null (işçi yoksa / hata verdiyse). Aynı örgü bir kez kurulur: ikinci isteyen aynı sözü alır
  iste(kimlik, lod) {
    if (!this.calisir) return Promise.resolve(null); const a = kimlik + lod; let s = this.sozler.get(a);
    if (!s) { this.sozler.set(a, s = new Promise((f) => this.bekleyen.set(a, f))); clearTimeout(this.uyku); this.ac().then((w) => (w ? w.postMessage([kimlik, lod]) : this.ver(a, null))); } return s;
  }
  ver(a, g) { const f = this.bekleyen.get(a); this.bekleyen.delete(a); f?.(g); clearTimeout(this.uyku); if (!this.bekleyen.size) this.uyku = setTimeout(() => this.kapat(), 60000); } // boş duran işçi belleği geri verir
  ac() {
    return (this.soz ||= (async () => {
      let k = null; try {
        k = await kaynakAdresi(); const u = URL.createObjectURL(new Blob([ISCI(k.adres)], { type: 'text/javascript' })), w = new Worker(u, { type: 'module' }); k.hepsi.push(u);
        await new Promise((f, r) => { const t = setTimeout(() => r(new Error('süre doldu')), 20000); w.onerror = (e) => { clearTimeout(t); r(new Error(e.message || 'açılamadı')); }; w.onmessage = () => { clearTimeout(t); f(); }; }).catch((e) => { w.terminate(); throw e; });
        w.onerror = () => this.bozuldu(); w.onmessage = ({ data: q }) => { if (q.hata) console.warn('Örgü işçisi:', q.k, q.hata); this.ver(q.k + q.l, q.hata ? null : geri(q)); }; return (this.w = w);
      } catch (e) { console.warn('Örgü işçisi yok, örgüler ana parçacıkta kurulacak:', e.message); this.calisir = false; return null; } finally { k?.hepsi.forEach((q) => URL.revokeObjectURL(q)); }
    })());
  }
  bozuldu() { this.calisir = false; for (const a of [...this.bekleyen.keys()]) this.ver(a, null); this.kapat(); }
  kapat() { if (this.bekleyen.size) return; this.w?.terminate(); this.w = this.soz = null; }
}
function geri(q) { const g = new THREE.BufferGeometry(); for (const n in q.a) g.setAttribute(n, new THREE.BufferAttribute(...q.a[n])); g.setIndex(new THREE.BufferAttribute(q.i, 1)); g.userData = q.u; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(q.s[0], q.s[1], q.s[2]), q.s[3]); return g; }
