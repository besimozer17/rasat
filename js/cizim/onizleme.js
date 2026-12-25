// Yeri seçilerek KURULAN yeteneklerin dünyadaki konum işareti: duvar, ışınlanma noktası, gölge dumanı, mezar yeri, şifa / diriltme hedefi. Yalnız kendi ekranında; sim'e dokunmaz, onun hesaplarını okur.
// Fırlatılan ya da yollanan hiçbir yetenekte işaret yoktur (25.12 kullanıcı isteği): nereye düşeceğini oyuncunun deneyimi belirler. Yarıçap, yörünge ve uzaklık çizilmez.
import * as THREE from 'three';
import { DURUM } from '../sim/yetenek/durum.js';
import { bakilanZemin, bakis, golgeHedefi, goz, isinlanmaHedefi, koniHedef, mezarHedefi } from '../sim/yetenek/hedefleme.js';
import { kristalParcalari } from '../sim/yetenek/alan.js';
const IYI = new THREE.Color('#e9f1ee'), KOTU = new THREE.Color('#ff4a3d');
export class Onizleme {
  constructor(sahne) {
    this.kok = new THREE.Group(); this.kok.name = 'yetenek-onizleme'; this.kok.visible = false; sahne.add(this.kok); this.say = 0; this.mat = [];
    const ekle = (geo, o, sira) => { const a = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); a.renderOrder = sira; a.frustumCulled = false; this.mat.push(a.material); this.kok.add(a); return a; };
    this.taban = ekle(new THREE.CircleGeometry(0.16, 24).rotateX(-Math.PI / 2), 0.8, 902); this.direk = ekle(new THREE.CylinderGeometry(0.02, 0.02, 1, 6).translate(0, 0.5, 0), 0.55, 902); this.uc = ekle(new THREE.SphereGeometry(1, 16, 10), 0.6, 903);
    this.kutu = []; for (let i = 0; i < 4; i++) this.kutu.push(ekle(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), 0.3, 901));
  }
  gizle() { this.kok.visible = false; this.son = null; } // son: küçük haritaya da çizilen hedef {x, z, r, iyi}
  // p: zemindeki yer · direk: üstündeki ince çubuğun boyu · uc: {p, r} havadaki nokta · kutu: kurulacak duvarın parçaları
  yaz(p, iyi, { direk = 0, uc = null, kutu = null } = {}) {
    this.son = { x: p[0], z: p[2], r: 0.6, iyi }; this.kok.visible = true; for (const m of this.mat) m.color.copy(iyi ? IYI : KOTU);
    this.taban.visible = !kutu; this.taban.position.set(p[0], p[1] + 0.06, p[2]); this.direk.visible = direk > 0; this.direk.position.set(...p); this.direk.scale.y = direk || 1; this.uc.visible = !!uc; if (uc) { this.uc.position.set(...uc.p); this.uc.scale.setScalar(uc.r); }
    this.kutu.forEach((a, i) => { const q = kutu?.l[i]; a.visible = !!q; if (q) { a.position.set(q.x, q.y, q.z); a.rotation.y = kutu.yaw; a.scale.set(kutu.t.genislik * 0.97, kutu.t.yukseklik, kutu.t.kalinlik); } });
  }
  kare(w, o) {
    const s = o?.canli && o.elde && o.yuva[o.elde], t = s && o.set[o.elde]; if (!s || t.haritadan || !(s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR)) return this.gizle();
    if (this.say++ % 2 && this.kok.visible) return;
    switch (t.tur) {
      case 'golgeDumani': { const q = golgeHedefi(w, o, s.uzak), u = Math.hypot(...q.isaret.map((c, i) => c - goz(o)[i])); return this.yaz(q.yer, !q.disarida, { direk: Math.max(0.1, q.isaret[1] - q.yer[1]), uc: { p: q.isaret, r: 0.08 + u * 0.01 } }); }
      case 'mezarCagrisi': { const q = mezarHedefi(w, o, s.uzak); return this.yaz(q.yer, q.olur, { direk: 2.2, uc: { p: [q.yer[0], q.yer[1] + 2.2, q.yer[2]], r: 0.09 + s.uzak * 0.008 } }); }
      case 'kristalDuvar': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const yaw = o.yaw + s.aci, l = kristalParcalari(w, q.nokta, yaw, t.alan); return this.yaz(q.nokta, l.length > 0, { kutu: { l, yaw, t: t.alan } }); }
      case 'kisaIsinlanma': { const q = isinlanmaHedefi(w, o, t); if (q.nokta) return this.yaz(q.nokta, true, { direk: 1.8, uc: { p: [q.nokta[0], q.nokta[1] + 1.8, q.nokta[2]], r: 0.09 } }); const v = bakis(o), g = goz(o), c = w.carp.isin(...g, ...v, t.menzil), u = (c?.t ?? t.menzil) - 0.2, [x, y, z] = g.map((k, i) => k + v[i] * u); return this.yaz([x, w.carp.zemin(x, z, 0.05, y + 0.3)?.y ?? y, z], false); }
      case 'iyilestirme': case 'diriltme': { const dir = t.tur === 'diriltme', a = [...w.oyuncular.values()].filter((h) => h !== o && h.takim === o.takim && (dir ? !h.canli && h.sonYer : h.canli)), k = koniHedef(w, o, a, (h) => (dir ? [h.sonYer.x, h.sonYer.y + 0.4, h.sonYer.z] : [h.h.x, h.h.y + 1.1, h.h.z]), t.koni, t.menzil); if (!k.hedef) return this.gizle(); const p = dir ? k.hedef.sonYer : k.hedef.h; return this.yaz([p.x, p.y, p.z], true, { direk: 2.2 }); }
    }
    this.gizle();
  }
}
