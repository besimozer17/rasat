// Elde tutulan yeteneğin dünyadaki önizlemesi: atış yayı, iniş çemberi, duvar, varış yeri, uzaklık işaretçisi. Yalnız kendi ekranında; sim'e dokunmaz, onun hesaplarını okur.
import * as THREE from 'three';
import { DURUM } from '../sim/yetenek/durum.js';
import { bakilanZemin, bakis, gecerliYer, golgeHedefi, goz, isinlanmaHedefi, koniHedef, mezarHedefi } from '../sim/yetenek/hedefleme.js';
import { kristalParcalari } from '../sim/yetenek/alan.js';
import { hizVer, mermiAdim, mermiKur } from '../sim/yetenek/mermi.js';
import { yatayDon } from '../sim/yetenek/vektor.js';
const IYI = new THREE.Color('#e9f1ee'), KOTU = new THREE.Color('#ff4a3d'), N = 48;
const etkiR = (t) => t.alan?.r || t.patlama?.r || t.cekim?.r || t.kaldirma?.r || 0.7;
export class Onizleme {
  constructor(sahne) {
    this.kok = new THREE.Group(); this.kok.name = 'yetenek-onizleme'; this.kok.visible = false; sahne.add(this.kok); this.say = 0;
    const m = (o, derin = false) => new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthTest: derin, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }); this.mat = [];
    const ekle = (geo, o, sira) => { const a = new THREE.Mesh(geo, m(o)); a.renderOrder = sira; a.frustumCulled = false; this.mat.push(a.material); this.kok.add(a); return a; };
    this.halka = ekle(new THREE.RingGeometry(0.985, 1, 96).rotateX(-Math.PI / 2), 0.7, 902); this.daire = ekle(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), 0.07, 901); this.direk = ekle(new THREE.CylinderGeometry(0.012, 0.012, 1, 6).translate(0, 0.5, 0), 0.55, 902); this.kure = ekle(new THREE.SphereGeometry(1, 20, 14), 0.5, 903); this.kabuk = ekle(new THREE.SphereGeometry(1, 28, 18), 0.06, 900); this.cerceve = ekle(new THREE.RingGeometry(0.985, 1, 72), 0.6, 904);
    this.kutu = []; for (let i = 0; i < 4; i++) this.kutu.push(ekle(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), 0.3, 901));
    this.nokta = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), m(0.9), N); this.nokta.renderOrder = 903; this.nokta.frustumCulled = false; this.mat.push(this.nokta.material); this.kok.add(this.nokta); this.M = new THREE.Matrix4();
  }
  gizle() { this.kok.visible = false; this.son = null; } // son: küçük haritaya da çizilen hedef {x, z, r, iyi}
  yay(w, o, t, yon, hiz, ek = {}) { // sim'in kendi mermi adımı, kaba adımla
    const [x, y, z] = goz(o), m = mermiKur(0, { ...t.mermi, x, y, z, ...ek }), l = [[x, y, z]], dt = 1 / 40; hizVer(m, yon, hiz); const omur = Math.min(m.omur || 3.2, 3.2);
    for (let i = 0; i < omur / dt; i++) { const s = mermiAdim(m, w.carp, dt); l.push([m.x, m.y, m.z]); if (s === 'temas' || s === 'yapisti' || s === 'sure' || s === 'kayip' || m.durdu) break; } return l;
  }
  yaz(p, r, iyi, { yol = null, direk = 0, kure = 0, kabuk = 0, kutu = null } = {}) {
    this.son = p ? { x: p[0], z: p[2], r: Math.max(r || 0, 0.6), iyi } : null; this.kok.visible = true; const c = iyi ? IYI : KOTU; for (const m of this.mat) m.color.copy(c); const v = !!p;
    this.halka.visible = this.daire.visible = v && r > 0; if (v && r > 0) for (const a of [this.halka, this.daire]) { a.position.set(p[0], p[1] + 0.06, p[2]); a.scale.set(r, 1, r); }
    this.direk.visible = v && direk > 0; if (direk) { this.direk.position.set(...p); this.direk.scale.y = direk; }
    this.kure.visible = !!kure; if (kure) { this.kure.position.set(...kure.p); this.kure.scale.setScalar(kure.r); } this.kabuk.visible = !!kabuk; if (kabuk) { this.kabuk.position.set(p[0], p[1] + 1.2, p[2]); this.kabuk.scale.setScalar(kabuk); } this.cerceve.visible = !!kabuk; if (kabuk) { this.cerceve.position.copy(this.kabuk.position); this.cerceve.scale.setScalar(kabuk); if (this.kam) this.cerceve.quaternion.copy(this.kam.quaternion); }
    this.kutu.forEach((a, i) => { const q = kutu?.l[i]; a.visible = !!q; if (q) { a.position.set(q.x, q.y, q.z); a.rotation.y = kutu.yaw; a.scale.set(kutu.t.genislik * 0.97, kutu.t.yukseklik, kutu.t.kalinlik); } });
    this.nokta.count = 0; if (yol?.length > 1) { const bas = Math.min(3, yol.length - 1), n = Math.min(N, yol.length - bas); for (let i = 0; i < n; i++) { const q = yol[bas + Math.floor(i * (yol.length - 1 - bas) / Math.max(1, n - 1))], s = 0.014 + 0.026 * i / n; this.nokta.setMatrixAt(i, this.M.makeScale(s, s, s).setPosition(...q)); } this.nokta.count = n; this.nokta.instanceMatrix.needsUpdate = true; }
    this.nokta.visible = this.nokta.count > 0;
  }
  kare(w, o, kam) {
    this.kam = kam;
    const s = o?.canli && o.elde && o.yuva[o.elde], t = s && o.set[o.elde]; if (!s || t.haritadan || !(s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR)) return this.gizle();
    if (this.say++ % 2 && this.kok.visible) return; const yer = (x, y, z) => w.carp.zemin(x, z, 0.05, y + 0.3)?.y ?? y;
    switch (t.tur) {
      case 'golgeDumani': { const q = golgeHedefi(w, o, s.uzak), u = Math.hypot(...q.isaret.map((c, i) => c - goz(o)[i])); return this.yaz(q.yer, t.alan.r, !q.disarida, { direk: Math.max(0.1, q.isaret[1] - q.yer[1]), kure: { p: q.isaret, r: 0.12 + u * 0.014 }, kabuk: t.alan.r }); }
      case 'mezarCagrisi': { const q = mezarHedefi(w, o, s.uzak), g = goz(o), l = []; for (let i = 1; i <= 24; i++) { const u = i / 24, x = g[0] + (q.yer[0] - g[0]) * u, z = g[2] + (q.yer[2] - g[2]) * u; l.push([x, o.h.y + (q.yer[1] - o.h.y) * u + 0.08, z]); } return this.yaz(q.yer, t.r, q.olur, { yol: l, direk: 3, kure: { p: [q.yer[0], q.yer[1] + 3, q.yer[2]], r: 0.14 + s.uzak * 0.01 } }); }
      case 'kristalDuvar': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const yaw = o.yaw + s.aci, l = kristalParcalari(w, q.nokta, yaw, t.alan); return this.yaz(q.nokta, 0.5, l.length > 0, { kutu: { l, yaw, t: t.alan } }); }
      case 'perdeAlani': { const q = bakilanZemin(w, o, t.menzil, false); return q.nokta ? this.yaz(q.nokta, t.alan.r, gecerliYer(w, ...q.nokta)) : this.gizle(); }
      case 'kisaIsinlanma': { const q = isinlanmaHedefi(w, o, t); if (q.nokta) return this.yaz(q.nokta, 0.55, true, { direk: 1.8 }); const v = bakis(o), g = goz(o), c = w.carp.isin(...g, ...v, t.menzil), u = (c?.t ?? t.menzil) - 0.2, p = g.map((k, i) => k + v[i] * u); return this.yaz([p[0], yer(...p), p[2]], 0.55, false); }
      case 'iyilestirme': case 'diriltme': { const dir = t.tur === 'diriltme', a = [...w.oyuncular.values()].filter((h) => h !== o && h.takim === o.takim && (dir ? !h.canli && h.sonYer : h.canli)), k = koniHedef(w, o, a, (h) => (dir ? [h.sonYer.x, h.sonYer.y + 0.4, h.sonYer.z] : [h.h.x, h.h.y + 1.1, h.h.z]), t.koni, t.menzil); if (!k.hedef) return this.gizle(); const p = dir ? k.hedef.sonYer : k.hedef.h; return this.yaz([p.x, p.y, p.z], 0.8, true, { direk: 2.2 }); }
      case 'karanlikDalga': case 'atesDuvari': case 'yanki': case 'takipRobotu': { const L = t.alan?.uzunluk || 8, v = t.tur === 'karanlikDalga' ? bakis(o) : [-Math.sin(o.yaw), 0, -Math.cos(o.yaw)], g = goz(o), l = []; for (let u = 0; u <= L; u += L / 44) { const x = g[0] + v[0] * u, z = g[2] + v[2] * u; l.push([x, t.tur === 'karanlikDalga' ? g[1] - 0.5 + v[1] * u : yer(x, g[1], z) + 0.08, z]); } return this.yaz(l[l.length - 1], 0, true, { yol: l }); }
      case 'enerjiBicaklari': case 'roketatar': case 'firlat': if (t.tur !== 'firlat' || t.son === 'parcali') return this.gizle(); // düz gider: nişangâh yeter
    }
    if (!t.mermi) return this.gizle(); const v = bakis(o), flas = t.tur === 'kavisliFlas', l = this.yay(w, o, t, flas ? yatayDon(v, -0.35) : v, Array.isArray(t.hiz) ? t.hiz[0] : t.hiz || t.mermi.hiz, { omur: t.omur || t.mermi.omur, kavis: flas ? { kip: 'sabit', donus: t.donus } : null }), q = l[l.length - 1];
    this.yaz([q[0], yer(...q), q[2]], flas || t.son === 'flas' ? 0.5 : etkiR(t), true, { yol: l, kure: { p: q, r: 0.14 } });
  }
}
