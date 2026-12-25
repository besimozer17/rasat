// Maçın dünyadaki görüntüleri: alım bariyerleri, ulti küreleri, Nova (kurulan aygıt: iç içe halkalı usturlap çekirdeği) ve patlaması.
// Işık kaynağı eklenmez (gölgelendirici yeniden derlenmesin); parıltılar toplamalı karıştırmayla çizilir.
import * as THREE from 'three';
const parilti = (renk) => new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
const VS = 'varying vec3 y; varying vec3 n; void main(){ vec4 p=modelMatrix*vec4(position,1.); y=p.xyz; n=normal; gl_Position=projectionMatrix*viewMatrix*p; }';
const BARIYER_FS = 'varying vec3 y; varying vec3 n; uniform float z,a,t; uniform vec3 r; void main(){ vec2 u=abs(n.x)>.5?y.zy:y.xy; vec2 g=abs(fract(u*vec2(1.2,1.2)+vec2(0.,-z*.12))-.5); float i=smoothstep(.47,.5,max(g.x,g.y)); float d=smoothstep(.985,1.,cos((u.y-z*.9)*2.1)); float h=(y.y-t)/4.5; float o=(.13+i*.3+d*.22+smoothstep(.12,.0,h)*.5)*(1.-smoothstep(.55,1.,h))*a; gl_FragColor=vec4(r*(.8+i+d),o); }';
const KUBBE_FS = 'varying vec3 y; varying vec3 n; uniform float a; uniform vec3 r; void main(){ float k=1.-abs(dot(normalize(cameraPosition-y),normalize(mat3(1.)*n))); gl_FragColor=vec4(r,(.12+k*k*.9)*a); }';
const golgelendirici = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });

export function novaModeli() {
  const g = new THREE.Group(), pirinc = new THREE.MeshStandardMaterial({ color: '#c98f3c', metalness: 0.55, roughness: 0.38, emissive: '#3a2208' }), koyu = new THREE.MeshStandardMaterial({ color: '#24333c', metalness: 0.4, roughness: 0.55 });
  const kaide = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.08, 8), koyu); kaide.position.y = 0.04; g.add(kaide); for (let i = 0; i < 3; i++) { const a = i * 2.094, b = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.26, 0.05), pirinc); b.position.set(Math.cos(a) * 0.17, 0.17, Math.sin(a) * 0.17); b.rotation.set(0, -a, 0.18); g.add(b); }
  const bas = new THREE.Group(); bas.position.y = 0.36; g.add(bas); const cek = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), new THREE.MeshBasicMaterial({ color: '#7fe9ff', toneMapped: false })), hale = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), parilti('#4fd2ff')); bas.add(cek, hale);
  const halka = [0.21, 0.175, 0.14].map((r, i) => { const h = new THREE.Mesh(new THREE.TorusGeometry(r, 0.011, 6, 30), i === 1 ? koyu : pirinc); bas.add(h); return h; });
  const isin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 7, 10, 1, true), parilti('#4fd2ff')); isin.position.y = 3.8; isin.material.opacity = 0; g.add(isin); return { kok: g, bas, cek, hale, halka, isin };
}
export class RauntGorsel {
  constructor(sahne, V, zemin = () => null) {
    this.k = new THREE.Group(); this.k.visible = false; sahne.add(this.k); this.z = 0; this.bar = 0; this.bip = 0; this.patT = -1;
    this.bariyer = V.BARIYERLER.map((b) => { const m = golgelendirici(BARIYER_FS, { z: { value: 0 }, a: { value: 1 }, t: { value: b.y }, r: { value: new THREE.Color(b.taraf === 'saldiran' ? '#f0a04c' : '#4cd8cc') } }), g = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.05, b.x1 - b.x0), 4.5, Math.max(0.05, b.z1 - b.z0)), m); g.position.set((b.x0 + b.x1) / 2, b.y + 2.25, (b.z0 + b.z1) / 2); g.renderOrder = 6; this.k.add(g); return g; });
    this.kure = V.KURELER.map((q) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: '#c9b0ff', toneMapped: false })), h = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), parilti('#8f6bff')), t = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.014, 6, 36), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false })); g.add(c, h, t); g.position.set(q.x, q.y + 1, q.z); this.k.add(g); return { id: q.id, y: q.y + 1, g, h, t }; });
    this.nova = novaModeli(); this.nova.kok.visible = false; this.k.add(this.nova.kok);
    this.kubbe = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), golgelendirici(KUBBE_FS, { a: { value: 0 }, r: { value: new THREE.Color('#9fe8ff') } })); this.cekirdek = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), parilti('#fff2c8')); this.halka = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), parilti('#ffc46a')); this.halka.material.side = THREE.DoubleSide;
    this.duvar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.4, 96, 1, true).translate(0, 1.2, 0), golgelendirici(KUBBE_FS, { a: { value: 0 }, r: { value: new THREE.Color('#ff9a4a') } })); this.dalgaR = 24; this.dalgaHiz = 20;
    for (const m of [this.kubbe, this.cekirdek, this.halka, this.duvar]) { m.visible = false; m.renderOrder = 15; this.k.add(m); }
  }
  yokEt() { this.k.parent?.remove(this.k); this.k.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); }
  goster(a) { this.k.visible = a; this.bar = 0; this.patT = -1; this.nova.kok.visible = false; }
  bipYak() { this.bip = 1; }
  patla(x, y, z, r = 24, hiz = 20) { this.patT = 0; this.dalgaR = r; this.dalgaHiz = hiz; for (const m of [this.kubbe, this.cekirdek, this.halka, this.duvar]) m.position.set(x, y + (m === this.halka ? 0.15 : m === this.duvar ? 0 : 0.5), z); }
  // oz: r.ozet(takım); tasiyan: {x,y,z,yaw,comel} | null (bizim takımın taşıyıcısı; kendimizinki çizilmez)
  guncelle(dt, oz, tasiyan) {
    if (!this.k.visible) return; const z = (this.z += dt), s = oz.spike; this.bar += ((oz.evre === 'alim' ? 1 : 0) - this.bar) * (1 - Math.exp(-dt * 4));
    for (const b of this.bariyer) { b.visible = this.bar > 0.02; b.material.uniforms.z.value = z; b.material.uniforms.a.value = this.bar; }
    for (const q of this.kure) { const d = oz.kureler.find((k) => k.id === q.id); q.g.visible = !!d && !d.alindi; if (!q.g.visible) continue; q.g.position.y = q.y + Math.sin(z * 1.8) * 0.08; q.t.rotation.set(z * 0.9, z * 0.6, 0); q.g.scale.setScalar(1 - 0.5 * d.oran); q.h.material.opacity = 0.35 + 0.15 * Math.sin(z * 3) + d.oran * 0.4; }
    const n = this.nova, kurulu = s.durum === 'kurulu', yerde = s.durum === 'yerde', cozuldu = s.durum === 'cozuldu', elde = s.durum === 'tasiniyor' && !!tasiyan; n.kok.visible = kurulu || yerde || elde || cozuldu; this.bip = Math.max(0, this.bip - dt * 5);
    if (n.kok.visible) {
      if (elde) { const k = tasiyan, sn = Math.sin(k.yaw), cs = Math.cos(k.yaw); n.kok.position.set(k.x + sn * 0.24, k.y + 1.02 - 0.4 * (k.comel || 0), k.z + cs * 0.24); n.kok.rotation.set(0, k.yaw, 0); n.kok.scale.setScalar(0.62); } else { n.kok.position.set(s.x, s.y + (yerde ? 0.06 : 0), s.z); n.kok.rotation.set(yerde ? 0.5 : 0, yerde ? z * 0.5 : 0, 0); n.kok.scale.setScalar(kurulu || cozuldu ? 1.25 : 0.9); }
      const hiz = kurulu ? 1 + (s.bip || 1) * 0.7 : cozuldu ? 0 : 0.5; n.halka.forEach((h, i) => { h.rotation.x += dt * hiz * (1.1 + i * 0.5); h.rotation.y += dt * hiz * (0.7 - i * 0.6); });
      const g = kurulu ? 0.25 + this.bip * 0.75 : cozuldu ? 0.03 : 0.3 + 0.12 * Math.sin(z * 3); n.hale.material.opacity = g; n.hale.scale.setScalar(1 + this.bip * 0.9); n.hale.material.color.set(kurulu ? '#ff6a3a' : '#4fd2ff'); n.cek.material.color.set(cozuldu ? '#3c4a52' : kurulu ? (this.bip > 0.35 ? '#fff0d8' : '#ff7a3c') : '#7fe9ff'); n.isin.material.color.set(kurulu ? '#ff6a3a' : '#4fd2ff'); n.isin.material.opacity = kurulu ? 0.05 + this.bip * 0.16 : yerde ? 0.13 : 0;
    }
    const v = this.patT >= 0; for (const m of [this.kubbe, this.cekirdek, this.halka, this.duvar]) m.visible = v; if (!v) return;
    // Çember simdeki ölüm yarıçapıyla birebir aynı hızda açılır; sınırda 0,4 sn'de söner
    const t = (this.patT += dt), R = this.dalgaR, son = R / this.dalgaHiz, r = Math.max(0.1, Math.min(R, t * this.dalgaHiz)), a = Math.max(0, 1 - Math.max(0, t - son) / 0.4);
    this.kubbe.scale.setScalar(r); this.kubbe.material.uniforms.a.value = 0.55 * a; this.cekirdek.scale.setScalar(0.4 + 4 * Math.min(1, t * 6)); this.cekirdek.material.opacity = Math.max(0, 1 - t * 1.6);
    this.halka.scale.setScalar(r); this.halka.material.opacity = 0.85 * a; this.duvar.scale.set(r, 1 + 0.15 * Math.sin(t * 40), r); this.duvar.material.uniforms.a.value = 1.6 * a; if (t >= son + 0.4) this.patT = -1;
  }
}
