// Yeri seçilerek KURULAN yeteneklerin dünyadaki konum işareti: duvar, ışınlanma noktası, gölge dumanı, mezar yeri, şifa / diriltme hedefi. Yalnız kendi ekranında; sim'e dokunmaz, onun hesaplarını okur.
// Fırlatılan ya da yollanan hiçbir yetenekte işaret yoktur (25.12 kullanıcı isteği): nereye düşeceğini oyuncunun deneyimi belirler. Yarıçap, yörünge ve uzaklık çizilmez.
import * as THREE from 'three';
import { DURUM } from '../sim/yetenek/durum.js';
import { bakilanZemin, bakis, gecerliYer, guvenliYer, golgeHedefi, goz, isinlanmaHedefi, koniHedef, mezarHedefi } from '../sim/yetenek/hedefleme.js';
import { kristalParcalari } from '../sim/yetenek/alan.js';
import { bagYeri, cikisYeri, gergiYeri, sarkacTanimi } from '../sim/yetenek/sarkac.js';
import { esikYeri } from '../sim/yetenek/siper.js';
import { kirikYolu, MERCEK_BOY, mercekSigar, taramaYolu } from '../sim/yetenek/fener.js';
const ISIK = new THREE.Color('#ffc34d');
const CIK = new THREE.Color('#57f29a'), SALLA = new THREE.Color('#f2b544'), IYI = new THREE.Color('#e9f1ee'), KOTU = new THREE.Color('#ff4a3d');
export class Onizleme {
  constructor(sahne) {
    this.kok = new THREE.Group(); this.kok.name = 'yetenek-onizleme'; this.kok.visible = false; sahne.add(this.kok); this.say = 0; this.mat = []; this.ipKur(sahne); this.isikKur(sahne);
    const ekle = (geo, o, sira) => { const a = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); a.renderOrder = sira; a.frustumCulled = false; this.mat.push(a.material); this.kok.add(a); return a; };
    this.taban = ekle(new THREE.CircleGeometry(0.16, 24).rotateX(-Math.PI / 2), 0.8, 902); this.direk = ekle(new THREE.CylinderGeometry(0.02, 0.02, 1, 6).translate(0, 0.5, 0), 0.55, 902); this.uc = ekle(new THREE.SphereGeometry(1, 16, 10), 0.6, 903);
    this.kutu = []; for (let i = 0; i < 4; i++) this.kutu.push(ekle(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), 0.3, 901));
  }
  // Sarkaç'ın kordonu: tuşa basmadan görünür. Yeşil halka + çift ok: basınca buraya ÇIKARSIN · küçük hardal halka: yalnız takılır, basılı tutunca sallanırsın · yoksa kordon yetişmez
  ipKur(sahne) {
    const k = this.ipK = new THREE.Group(), m = this.ipM = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), ekle = (u, g, s) => { const a = new THREE.Mesh(g, m); a.renderOrder = s; a.frustumCulled = false; u.add(a); return a; }; k.name = 'kordon-isareti'; k.visible = false;
    this.ipYer = ekle(k, new THREE.RingGeometry(0.34, 0.44, 36).rotateX(-Math.PI / 2), 904); this.ipSim = new THREE.Group(); k.add(this.ipSim);
    const ok = new THREE.Shape([[0, 0.62], [0.6, 0], [0.6, -0.34], [0, 0.26], [-0.6, -0.34], [-0.6, 0]].map((q) => new THREE.Vector2(...q))), g = new THREE.ShapeGeometry(ok); this.ipOk = [0, 1].map((i) => { const a = ekle(this.ipSim, g, 905); a.position.y = i * 0.75; return a; }); this.ipHalka = ekle(this.ipSim, new THREE.RingGeometry(0.42, 0.6, 28), 905); sahne.add(k);
  }
  ipKare(w, o) {
    const t = sarkacTanimi(o), k = o?.hy?.ip, uygun = t && o.canli && !o.elde && !w.kilitli && !(k && (k.a || k.b)) && (k?.hak ?? o.yuva.E?.hak) > 0 && !o.tepe; if (!uygun) { if (this.ipK) this.ipK.visible = false; this.ipT = 0; return; }
    const z = performance.now(); if (z - (this.ipT || 0) > 110) { this.ipT = z; const y = cikisYeri(o, o.yaw, o.pitch, w, t), b = y ? null : bagYeri(o, o.yaw, o.pitch, w, t); this.ipY = y ? { p: y.son, cik: true } : b ? { p: b.p, cik: false } : null; }
    const y = this.ipY; this.ipK.visible = !!y; if (!y) return; const g = goz(o), u = Math.hypot(...y.p.map((q, i) => q - g[i])), n = 0.5 + 0.5 * Math.sin(z * 0.009);
    this.ipM.color.copy(y.cik ? CIK : SALLA); this.ipM.opacity = y.cik ? 0.95 : 0.6; this.ipYer.visible = y.cik; this.ipYer.position.set(y.p[0], y.p[1] + 0.05, y.p[2]); this.ipYer.scale.setScalar(Math.max(1, u * 0.09) * (1 + 0.12 * n)); for (const a of this.ipOk) a.visible = y.cik; this.ipHalka.visible = !y.cik;
    const S = this.ipSim, b = Math.max(0.12, u * (y.cik ? 0.042 : 0.02)); S.scale.setScalar(b); S.position.set(y.p[0], y.p[1] + (y.cik ? 0.35 + b * (0.6 + 0.35 * n) : 0), y.p[2]); S.lookAt(...g);
  }
  // Fener: ışığın gideceği yol, kesik çizgi olarak (yalnız kendi ekranında). C: sekme ve kollar · X: önündeki duvar açık halkaysa DELİNİR (ardında ikinci halka), dolu işaretse delinmez
  isikKur(sahne) {
    const k = this.isikK = new THREE.Group(); k.name = 'fener-yolu'; k.visible = false; sahne.add(k); const M = (o, d) => new THREE.MeshBasicMaterial({ color: ISIK, transparent: true, opacity: o, depthTest: d, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }), ekle = (g, m, s) => { const a = new THREE.Mesh(g, m); a.renderOrder = s; a.frustumCulled = false; a.visible = false; k.add(a); return a; };
    const N = 30, T = new THREE.CylinderGeometry(1, 1, 0.5 / N, 6), P = []; for (let i = 0; i < N; i++) P.push(T.clone().translate(0, (i + 0.25) / N, 0)); const v = P.flatMap((g) => [...g.toNonIndexed().attributes.position.array]), G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); T.dispose(); for (const g of P) g.dispose();
    this.isikM = M(0.75, true); this.isikC = Array.from({ length: 9 }, () => ekle(G, this.isikM, 900)); const koyu = (g, f) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), q = g.attributes.position; for (let i = 0; i < n; i++) c.fill(f(Math.hypot(q.getX(i), q.getY(i))) ? 0.06 : 1, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }, H = koyu(new THREE.RingGeometry(0.6, 1, 30, 4), (u) => u < 0.65 || u > 0.95), D = koyu(new THREE.RingGeometry(0.001, 0.6, 24, 4), (u) => u > 0.55); // koyu kenar: açık duvarda da seçilir
     this.isikN = Array.from({ length: 10 }, () => { const m = M(0.95, false); m.vertexColors = true; const a = ekle(H, m, 903); a.userData = { H, D }; return a; });
  }
  isikYaz(kollar, delme) {
    const Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), kam = goz(this.isikO); let c = 0, n = 0; const nok = (p, q, r, dolu, renk) => { const a = this.isikN[n++]; if (!a) return; a.visible = true; a.geometry = dolu ? a.userData.D : a.userData.H; a.material.color.copy(renk); a.position.set(p[0] + q[0] * 0.03, p[1] + q[1] * 0.03, p[2] + q[2] * 0.03); a.lookAt(v.set(...q).add(a.position)); a.scale.setScalar(r * Math.max(1, Math.hypot(...p.map((x, i) => x - kam[i])) * 0.07)); };
    kollar.forEach((kol, i) => kol.forEach((s, j) => {
      const ilk = !i && !j, L = Math.hypot(...s.b.map((x, k) => x - s.a[k])), a = !ilk && this.isikC[c]; if (a && L > 0.3) { c++; a.visible = true; a.position.set(...s.a); a.quaternion.setFromUnitVectors(Y, v.set(...s.v)); const kl = Math.max(0.01, 0.0022 * Math.hypot(...s.b.map((x, k) => x - kam[k]))); a.scale.set(kl, L, kl); } // ilk parça nişangâhın kendisi, çizilmez
      const d = s.duvar; if (!d) return; const q = [d.nx, d.ny, d.nz]; if (!delme) nok(s.b, q, s.sekti ? 0.5 : 0.3, !s.sekti, ISIK); else if (s.cikis) { nok(s.b, q, 0.34, false, CIK); nok(s.cikis, q.map((x) => -x), 0.34, false, CIK); } else nok(s.b, q, 0.3, true, KOTU);
    })); for (; c < 9; c++) this.isikC[c].visible = false; for (; n < 10; n++) this.isikN[n].visible = false; this.isikK.visible = true;
  }
  isikKare(w, o, s, t) { const C = t?.tur === 'kirikIsik', X = t?.tur === 'fenerTaramasi', ac = s && (C || X) && (s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR) && !(X && o.etkiler.some((e) => e.tur === 'fenerAkim')); if (!ac) { this.isikK.visible = false; return; } this.isikO = o; this.isikYaz((C ? kirikYolu : taramaYolu)(w, o, t), X); }
  gizle() { this.kok.visible = false; this.son = null; } // son: küçük haritaya da çizilen hedef {x, z, r, iyi}
  // p: zemindeki yer · direk: üstündeki ince çubuğun boyu · uc: {p, r} havadaki nokta · kutu: kurulacak duvarın parçaları
  yaz(p, iyi, { direk = 0, uc = null, kutu = null } = {}) {
    this.son = { x: p[0], z: p[2], r: 0.6, iyi }; this.kok.visible = true; for (const m of this.mat) m.color.copy(iyi ? IYI : KOTU);
    this.taban.visible = !kutu; this.taban.position.set(p[0], p[1] + 0.06, p[2]); this.direk.visible = direk > 0; this.direk.position.set(...p); this.direk.scale.y = direk || 1; this.uc.visible = !!uc; if (uc) { this.uc.position.set(...uc.p); this.uc.scale.setScalar(uc.r); }
    this.kutu.forEach((a, i) => { const q = kutu?.l[i]; a.visible = !!q; if (q) { a.position.set(q.x, q.y, q.z); a.rotation.y = kutu.yaw; a.scale.set(kutu.t.genislik * 0.97, kutu.t.yukseklik, kutu.t.kalinlik); } });
  }
  kare(w, o) {
    this.ipKare(w, o);
    const s = o?.canli && o.elde && o.yuva[o.elde], t = s && o.set[o.elde]; this.isikKare(w, o, s, t); if (!s || t.haritadan || !(s.durum === DURUM.NISAN || s.durum === DURUM.KUSANIYOR)) return this.gizle();
    if (this.say++ % 2 && this.kok.visible) return;
    switch (t.tur) {
      case 'golgeDumani': { const q = golgeHedefi(w, o, s.uzak), u = Math.hypot(...q.isaret.map((c, i) => c - goz(o)[i])); return this.yaz(q.yer, !q.disarida, { direk: Math.max(0.1, q.isaret[1] - q.yer[1]), uc: { p: q.isaret, r: 0.08 + u * 0.01 } }); }
      case 'mezarCagrisi': { const q = mezarHedefi(w, o, s.uzak); return this.yaz(q.yer, q.olur, { direk: 2.2, uc: { p: [q.yer[0], q.yer[1] + 2.2, q.yer[2]], r: 0.09 + s.uzak * 0.008 } }); }
      case 'kristalDuvar': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const yaw = o.yaw + s.aci, l = kristalParcalari(w, q.nokta, yaw, t.alan); return this.yaz(q.nokta, l.length > 0, { kutu: { l, yaw, t: t.alan } }); }
      case 'esikTasi': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const y = esikYeri(w, o, t, q.nokta, o.yaw), iyi = !y.neden, p = iyi ? [y.x, y.y, y.z] : q.nokta; return this.yaz(p, iyi, { kutu: { l: [{ x: p[0], y: p[1], z: p[2] }], yaw: iyi ? y.yaw : o.yaw, t: { ...t.alan, genislik: y.genislik || t.alan.genislik } } }); }
      case 'mercekKur': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const p = q.nokta; return this.yaz(p, mercekSigar(w, p), { direk: MERCEK_BOY, uc: { p: [p[0], p[1] + MERCEK_BOY, p[2]], r: 0.2 } }); }
      case 'kisaIsinlanma': { const q = isinlanmaHedefi(w, o, t); if (q.nokta) return this.yaz(q.nokta, true, { direk: 1.8, uc: { p: [q.nokta[0], q.nokta[1] + 1.8, q.nokta[2]], r: 0.09 } }); const v = bakis(o), g = goz(o), c = w.carp.isin(...g, ...v, t.menzil), u = (c?.t ?? t.menzil) - 0.2, [x, y, z] = g.map((k, i) => k + v[i] * u); return this.yaz([x, w.carp.zemin(x, z, 0.05, y + 0.3)?.y ?? y, z], false); }
      case 'gokInisi': { const q = bakilanZemin(w, o, t.menzil, true); if (!q.nokta) return this.gizle(); const p = gecerliYer(w, ...q.nokta) ? q.nokta : guvenliYer(w, ...q.nokta), iyi = gecerliYer(w, ...p); return this.yaz(p, iyi, { direk: 2.6, uc: { p: [p[0], p[1] + 2.6, p[2]], r: 0.1 } }); } // iniş yeri: yalnız sahibinin ekranında
      case 'gergi': { // iki duvar arasında kurulacak perde
        const q = gergiYeri(w, o, t); if (q.a) { const x = q.b[0] - q.a[0], z = q.b[2] - q.a[2], L = Math.hypot(x, z), y = Math.min(q.a[1], q.b[1]); return this.yaz([(q.a[0] + q.b[0]) / 2, y, (q.a[2] + q.b[2]) / 2], true, { kutu: { l: [{ x: (q.a[0] + q.b[0]) / 2, y, z: (q.a[2] + q.b[2]) / 2 }], yaw: Math.atan2(-z, x), t: { genislik: L, yukseklik: t.alan.yukseklik, kalinlik: 0.04 } } }); }
        const v = bakis(o), g = goz(o), u = Math.max(0.5, Math.min(4, (w.carp.isin(...g, ...v, 4)?.t ?? 4) - 0.2)), n = [g[0] + v[0] * u, g[2] + v[2] * u]; return this.yaz([n[0], w.carp.zemin(n[0], n[1], 0.05, g[1] + v[1] * u + 0.3)?.y ?? o.h.y, n[1]], false); }
      case 'iyilestirme': case 'diriltme': { const dir = t.tur === 'diriltme', a = [...w.oyuncular.values()].filter((h) => h !== o && h.takim === o.takim && (dir ? !h.canli && h.sonYer : h.canli)), k = koniHedef(w, o, a, (h) => (dir ? [h.sonYer.x, h.sonYer.y + 0.4, h.sonYer.z] : [h.h.x, h.h.y + 1.1, h.h.z]), t.koni, t.menzil); if (!k.hedef) return this.gizle(); const p = dir ? k.hedef.sonYer : k.hedef.h; return this.yaz([p.x, p.y, p.z], true, { direk: 2.2 }); }
    }
    this.gizle();
  }
}
