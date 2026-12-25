// Birinci şahıs silahı: duruş, salınım, tepme yayı, çekme/dolum/bakma/savurma canlandırmaları, namlu alevi.
import * as THREE from 'three';
import { silahModeli, modelSifirla } from './silah-model.js';
import { el, kol } from './eller.js';
import { zamanU, atisU } from './skin-desen.js';
import { SILAHLAR } from '../sim/silah.js';
import { bicakPoz, bicakSure } from '../ajan/bicak-hareket.js';

// Kalça duruşu {p konum, r dönüş}, nz: nişanda göz-gez uzaklığı, tepme [geri, yukarı, yana], alev boyu. Önce sınıf, sonra silaha özgü fark.
const SINIF = {
  tabanca: { p: [0.085, -0.108, -0.31], r: [0, 0.03, 0], nz: -0.24, tepme: [0.022, 0.12, 0.03], alev: 0.75 },
  hafif: { p: [0.127, -0.156, -0.345], r: [0, 0.035, 0], nz: -0.17, tepme: [0.018, 0.02, 0.022], alev: 0.85 },
  pompali: { p: [0.12, -0.15, -0.35], r: [0, 0.035, 0], nz: -0.17, tepme: [0.07, 0.16, 0.05], alev: 1.5 },
  tufek: { p: [0.136, -0.164, -0.375], r: [0, 0.035, 0], nz: -0.15, tepme: [0.026, 0.026, 0.022], alev: 1 },
  nisanci: { p: [0.118, -0.152, -0.34], r: [0, 0.035, 0], nz: -0.12, tepme: [0.07, 0.11, 0.04], alev: 1.35 },
  agir: { p: [0.148, -0.162, -0.41], r: [0.015, 0.075, -0.13], nz: -0.16, tepme: [0.024, 0.018, 0.03], alev: 1.2 },
  yakin: { p: [0.145, -0.128, -0.33], r: [0.75, 0.2, -0.3], nz: -0.3, tepme: [0, 0, 0], alev: 1 } };
const OZEL = { sihap: { tepme: [0.05, 0.3, 0.05], alev: 1.3 }, simsek: { tepme: [0.018, 0.06, 0.035] }, suha: { tepme: [0.016, 0.085, 0.02], alev: 0.35 }, zuhal: { tepme: [0.042, 0.27, 0.05], alev: 1.1 }, gurup: { alev: 0.35 }, ufuk: { alev: 0.35, p: [0.12, -0.14, -0.3] }, saganak: { tepme: [0.045, 0.07, 0.04] }, sekstant: { tepme: [0.042, 0.05, 0.022], alev: 1.15 }, rasit: { tepme: [0.055, 0.09, 0.035], alev: 1 }, zenit: { p: [0.125, -0.165, -0.34], tepme: [0.16, 0.25, 0.09], alev: 2.4, alevSn: 0.09 }, kehkesan: { p: [0.155, -0.168, -0.43] } };
const DURUS = Object.fromEntries(Object.keys(SILAHLAR).map((a) => [a, { ...SINIF[SILAHLAR[a].sinif], ...OZEL[a] }]));
const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, tep = (a, b, c, d, x) => yum(a, b, x) * (1 - yum(c, d, x));
const IZ_N = 14, _k = new Array(9), _e = new THREE.Euler();
function izKur(kok) {
  const g = new THREE.BufferGeometry(), u = [], ix = []; for (let i = 0; i < IZ_N; i++) { u.push(i / (IZ_N - 1), 0, i / (IZ_N - 1), 1); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(IZ_N * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { g: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float g; void main(){ float k=pow(1.-v.x,1.6), e=smoothstep(.55,0.,v.y); gl_FragColor=vec4(mix(vec3(.72,.86,.96),vec3(1.),e), g*k*(e*.9+.22)); }' })); m.frustumCulled = false; kok.add(m); return m;
}
const Y = new THREE.Vector3(0, 1, 0), _a = new THREE.Vector3(), _b = new THREE.Vector3();

export class Elde {
  constructor(sahne) {
    this.sahne = sahne; this.kok = new THREE.Group(); this.s = new THREE.Group(); this.kok.add(this.s); sahne.add(this.kok); this.sagK = this.sag = el('kabza', 1); this.sagB = el('yumruk', 1); this.sagB.visible = false; this.solDayanak = el('dayanak', -1); this.solKabza = el('kabza', -1); this.s.add(this.sagK, this.sagB, this.solDayanak, this.solKabza); this.kolR = kol(); this.kolL = kol(); this.kok.add(this.kolR, this.kolL);
    this.y = { z: 0, rx: 0, rz: 0, vz: 0, vrx: 0, vrz: 0 }; this.sal = [0, 0]; this.faz = 0; this.adimG = 0; this.t = 0; this.zeminY = 0; this.inceleT = 0; this.surgu = 0; this.savurT = 9; this.savurA = false; this.savurN = 0; this.takil = 0; this.skin = {}; this.ozelD = 0;
    // namlu alevi: çapraz iki düzlem + yıldız
    const m = this.alevM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { r: { value: new THREE.Color() }, o: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 r; uniform float o,t; void main(){ float d=length(v), a=atan(v.y,v.x); float s=pow(abs(cos(a*2.5+t*7.)),3.)*.55+pow(abs(cos(a*4.+t*13.)),5.)*.3+.22; float k=smoothstep(s,s*.2,d); float c=smoothstep(.34,0.,d); gl_FragColor=vec4((r*k*1.5+vec3(1.,.95,.85)*c*1.6)*o,1.); }' });
    const uz = this.alevU = new THREE.ShaderMaterial({ ...{ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }, uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: 'varying vec2 v; uniform vec3 r; uniform float o,t; void main(){ float x=v.x*.5+.5; float w=(1.-x)*(.55+.2*sin(x*22.+t*20.))*smoothstep(0.,.12,x); float k=smoothstep(w,w*.15,abs(v.y)); gl_FragColor=vec4((r*k*1.3+vec3(1.,.9,.75)*k*k*(1.-x))*o,1.); }' });
    this.alev = new THREE.Group(); const on = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.19), m); this.alev.add(on); for (let i = 0; i < 2; i++) { const g = new THREE.PlaneGeometry(0.24, 0.1).translate(0.12, 0, 0).rotateY(Math.PI / 2); if (i) g.rotateZ(Math.PI / 2); this.alev.add(new THREE.Mesh(g, uz)); } this.alev.traverse((q) => { q.frustumCulled = false; }); this.alevT = 0;
  }
  sec(ad, skin) {
    const m = silahModeli(ad, skin); if (this.m === m) return; if (this.m) { this.s.remove(this.m.kok); this.m.kok.remove(this.alev); modelSifirla(this.m); } this.m = modelSifirla(m); this.ad = ad; this.D = DURUS[ad]; m.kok.position.set(0, 0, 0); m.kok.rotation.set(0, 0, 0); m.kok.visible = true; this.s.add(m.kok); m.kok.add(this.alev); this.alev.position.copy(m.namlu); this.alevM.uniforms.r.value.set(m.skin.alev);
    this.sag = ad === 'bicak' ? this.sagB : this.sagK; this.sagK.visible = this.sag === this.sagK; this.sagB.visible = !this.sagK.visible; this.sag.position.set(...m.sagEl); const uz = m.tut === 'uzun' && m.solTut !== 'kabza'; this.solE = !m.solEl ? null : uz ? this.solDayanak : this.solKabza; this.solDayanak.visible = this.solE === this.solDayanak; this.solKabza.visible = this.solE === this.solKabza; this.surgu = 0; this.y.z = 0; this.donH = this.donA = this.donHedef = 0; this.isi = 0; this.fisekA = 0; m.isi.emissiveIntensity = 0;
  }
  // Isınma: ilk atışta / ilk savuruşta beliren parçalar (namlu alevi, kesme izi) önceden kurulur
  isit() { if (!this.iz) { this.iz = izKur(this.kok); this.iz.visible = false; } return [this.alev, this.iz]; }
  // olaylar
  atis(nisan) { const D = this.D, t = D.tepme, sn = this.t - (this.atT ?? -9), k0 = this.atSay = sn > 0.4 ? 0 : (this.atSay || 0) + 1, k = (1 - nisan * 0.45) * (SILAHLAR[this.ad].ilkTepme ? 1 : [0.4, 0.5, 0.65][Math.min(k0, 2)]), y = this.y, m = this.m; y.z += t[0] * 0.75 * k; y.rx += t[1] * 0.7 * k; y.vz += t[0] * 13 * k; y.vrx += t[1] * 13 * k; y.vrz += (Math.random() - 0.5) * t[2] * 16 * k; /* tepme atış karesinde başlar (eskiden yalnız hız veriliyordu, tepe 3 kare geç geliyordu) */ this.atT = this.t; this.alevT = this.alevS = D.alevSn || Math.min(0.036, 0.4 / (SILAHLAR[this.ad].atisHizi || 10)); this.alevYeni = true; this.alevM.uniforms.t.value = Math.random() * 50; this.alev.rotation.z = Math.random() * 6; { const s = D.alev * (1.25 + Math.random() * 0.5); this.alev.scale.set(s * (0.8 + Math.random() * 0.4), s * (0.8 + Math.random() * 0.4), s); } this.surgu = m.surguTur && m.surguTur !== 'horoz' ? 0 : 1; atisU.value = 1; this.ozelH = 16; this.donH = 30; if (m.donerAdim) this.donHedef += 6.2832 / m.donerAdim; this.isi = Math.min(1, this.isi + (SILAHLAR[this.ad].sinif === 'agir' ? 0.022 : 0.045)); }
  vuruldum(aci, guc) { this.y.vrz += (Math.sin(aci) || 0.4) * 1.6 * guc; this.y.vz += Math.cos(aci) * 0.35 * guc; } // darbe eldeki silahı sarsar; nişan noktası kaymaz
  savur(agir, no) { this.savurT = 0; this.savurA = agir; this.savurN = no; this.takil = 0; }
  isabet(sert = false) { this.takil = sert ? 0.045 : 0.055; this.y.vrz += sert ? 2.2 : 0.9; this.y.vz += sert ? 0.5 : 0.2; } // bıçak bir şeye değdi: hareket bir an takılır (sert: duvar)
  // Kesme izi: namlunun son 70 ms'de süpürdüğü yüzey. Aynı eğriden örneklenir, kare hızından bağımsız düzgün yay çizer
  bicakIzi() {
    const t = this.savurT, A = this.savurA, g = (A ? yum(0.27, 0.31, t) * yum(0.46, 0.36, t) : yum(0.07, 0.11, t) * yum(0.27, 0.19, t)), z = this.iz ||= izKur(this.kok); z.visible = this.ad === 'bicak' && g > 0.01; if (!z.visible) return;
    const q = z.geometry.attributes.position, { p: P, r: R } = this.D; for (let i = 0; i < IZ_N; i++) { const k = bicakPoz(A, this.savurN, Math.max(0, t - 0.07 * i / (IZ_N - 1)), _k); _e.set(R[0] + k[3], R[1] + k[4], R[2] + k[5]); for (const [j, y, zz] of [[0, 0.034, -0.242], [1, 0.016, A ? -0.21 : -0.13]]) { _a.set(0, y, zz).applyEuler(_e); q.setXYZ(i * 2 + j, _a.x + P[0] + k[0], _a.y + P[1] + k[1], _a.z + P[2] + k[2]); } } q.needsUpdate = true; z.material.uniforms.g.value = g;
  }
  inis(h) { this.y.vrx -= Math.min(1.1, h * 0.12); this.dusY = Math.min(0.05, h * 0.007); }
  namluDunya(kam, hedef) { // ışın çıkış noktası: silah görüşünden dünyaya
    this.m.kok.localToWorld(_a.copy(this.m.namlu)); return hedef.copy(_a).applyQuaternion(kam.quaternion).multiplyScalar(1.15).add(kam.position); }
  kovanDunya(kam, hedef) { this.m.kok.localToWorld(_a.copy(this.m.kovan)); return hedef.copy(_a).applyQuaternion(kam.quaternion).multiplyScalar(1.1).add(kam.position); }

  guncelle(dt, w, d, silahHiz, fare, golge, suz = 0) { // suz: süzülme payı, silah hafifler ve rüzgârda salınır
    this.t += dt; zamanU.value += dt; atisU.value *= Math.exp(-dt * 9); const m = this.m, D = this.D, S = SILAHLAR[this.ad], n = w.nisan * w.nisan * (3 - 2 * w.nisan), v = Math.hypot(d.vx, d.vz), oran = d.yerde ? Math.min(1, v / silahHiz) : 0, y = this.y;
    // yaylar
    for (const [k, s, b] of [['z', 420, 30], ['rx', 330, 25], ['rz', 330, 24]]) { const N = 2; for (let i = 0; i < N; i++) { const h = Math.min(dt, 0.04) / N; y['v' + k] += (-y[k] * s - y['v' + k] * b) * h; y[k] += y['v' + k] * h; } }
    // salınım: silah dönüşte ve koşarken nişangâha göre sabit kalır, yalnız birkaç milimetre geri kalır; kendi ekseninde yatmaz. Fare hızı saniyeyle ölçülür (kare hızından bağımsız)
    if (dt > 0) for (const i of [0, 1]) this.sal[i] += (Math.max(-0.004, Math.min(0.004, -fare[i] / dt * 2.2e-6)) - this.sal[i]) * (1 - Math.exp(-dt * 14));
    this.adimG += (oran - this.adimG) * Math.min(1, dt * 9); this.faz += dt * (2.2 + v * 1.45); this.hav = (this.hav || 0) + ((d.yerde ? 0 : Math.max(-1, Math.min(1, d.vy * 0.16))) - (this.hav || 0)) * Math.min(1, dt * 9); this.dusY = (this.dusY || 0) * Math.exp(-dt * 9);
    const ns = 1 - n * 0.85, sx = this.sal[0] * ns, sy = this.sal[1] * ns, G = this.adimG * (1 - n * 0.96), bx = Math.sin(this.faz) * 0.0032 * G, by = -Math.abs(Math.cos(this.faz)) * 0.0036 * G + Math.sin(this.t * 1.6) * 0.0012 * (1 - n * 0.7);
    const p = this.s.position, r = this.s.rotation; p.set(D.p[0] * (1 - n) + bx + sx, (D.p[1] + d.comel * -0.004) * (1 - n) - m.nisanY * n + by + sy * -1 - this.dusY - this.hav * 0.018, D.p[2] * (1 - n) + D.nz * n + y.z); r.set(D.r[0] + y.rx + sy * 1.2 + this.hav * 0.06, D.r[1] * (1 - n) + sx * 1.2, D.r[2] * (1 - n) + y.rz + d.comel * 0.03 * (1 - n));
    if (suz > 0.001) { const q = suz * (1 - n * 0.8); p.y += (0.020 + 0.0045 * Math.sin(this.t * 5.1)) * q; p.x += 0.004 * Math.sin(this.t * 3.7) * q; r.x += 0.045 * q; r.z += (0.085 + 0.018 * Math.sin(this.t * 4.3)) * q; }
    // çekme: ağır silah alttan yavaş gelir, sonunda kurma kolu çekilir
    const c = S.cekme ? 1 - w.cekme / S.cekme : 1; let kapak = 0; if (c < 1) { const e = 1 - yum(0.05, 0.72, c); p.y -= 0.2 * e; r.x -= 0.85 * e; r.z += 0.5 * e; if (this.ad === 'bicak') { const f = 1 - yum(0.12, 0.9, c); r.x += 6.283 * f; p.x -= 0.05 * f; r.y -= 0.5 * f; } /* halkasından parmağa takılıp bir tur döner, avuca oturur */ else if (m.tut === 'uzun' && !m.surguTur) { kapak = tep(0.62, 0.74, 0.76, 0.86, c); r.z -= 0.1 * tep(0.55, 0.7, 0.78, 0.95, c); } }
    // dolum: şarjörlü, tek tek fişekli (pompa), kırma namlulu ve makaralı
    let sel = 0, ek = null; const yol = m.sarjorYol, fis = S.dolumTur === 'fisek'; let sk = 0, kir = 0, tur = 0; modelSifirla(m); this.fisekA += ((fis && w.dolum > 0 ? 1 : 0) - this.fisekA) * Math.min(1, dt * 11);
    if (this.fisekA > 0.003) { const a = this.fisekA; r.z -= 0.95 * a; r.x += 0.34 * a; r.y += 0.12 * a; p.y += 0.075 * a; p.x -= 0.02 * a; p.z -= 0.05 * a; }
    if (w.dolum > 0) {
      const f = 1 - w.dolum / S.dolum;
      if (fis) { const g = yum(0.12, 0.55, f), it = yum(0.55, 0.8, f), e = tep(0.0, 0.5, 0.86, 1, f); m.sarjor.visible = f > 0.08 && f < 0.82; ek = [0.0, -0.2 * (1 - g), 0.05 * (1 - g) - 0.03 * it]; m.sarjor.position.set(...ek); sel = 0.35 + 0.65 * e; r.x += 0.03 * tep(0.72, 0.78, 0.8, 0.95, f); }
      else {
        const eg = tep(0.02, 0.16, 0.82, 0.98, f), yan = yol[0] < -0.1; sel = tep(0.1, 0.22, 0.6, 0.7, f); sk = tep(0.18, 0.34, 0.42, 0.58, f) + 0.05 * tep(0.14, 0.18, 0.2, 0.3, f);
        if (m.surguTur === 'kir') { kir = tep(0.08, 0.22, 0.8, 0.92, f); r.x += 0.3 * eg; r.z += 0.18 * eg; p.y -= 0.01 * eg; }
        else if (yan) { r.z -= 0.32 * eg; r.y -= 0.22 * eg; p.y += 0.03 * eg; } else if (S.sinif === 'agir' || S.sinif === 'nisanci') { r.z -= 0.62 * eg; r.x += 0.3 * eg; p.y += 0.07 * eg; p.z -= 0.06 * eg; p.x -= 0.02 * eg; } else { r.z += (m.tut === 'uzun' ? 0.42 : 0.3) * eg; r.x += 0.2 * eg; p.y += 0.02 * eg; p.x -= 0.03 * eg; }
        if (f > 0.36 && f < 0.4) m.sarjor.visible = false; r.x += 0.05 * tep(0.57, 0.6, 0.61, 0.68, f); if (!m.surguTur) { kapak = tep(0.7, 0.77, 0.79, 0.83, f); r.z -= 0.12 * tep(0.68, 0.75, 0.8, 0.88, f); } if (m.donerKip === 'dolum') tur = 6.2832 * yum(0.1, 0.9, f); if (m.dolumDoner) tur = 12.566 * yum(0.62, 0.9, f); if (m.surguTur === 'bolt') ek = tep(0.66, 0.74, 0.86, 0.94, f);
        m.sarjor.position.set(m.sarjorYer[0] + yol[0] * sk, m.sarjorYer[1] + yol[1] * sk, m.sarjorYer[2] + yol[2] * sk); }
    }
    // kovan atma: pompa ön kundakla, sürgü sağ elle
    this.surgu *= Math.exp(-dt * 26); let pom = 0, bolt = 0, kal = 0, sagE = 0; const sf = w.surgu > 0 && S.surguSure ? 1 - w.surgu / S.surguSure : -1;
    if (sf >= 0 && m.surguTur === 'pompa') { pom = tep(0.16, 0.4, 0.5, 0.78, sf); r.x += 0.07 * pom; r.z += 0.05 * pom; p.y -= 0.008 * pom; }
    if (m.surguTur === 'bolt' && (sf >= 0 || typeof ek === 'number')) { const q = sf >= 0 ? sf : 0.45; kal = sf >= 0 ? tep(0.14, 0.24, 0.74, 0.86, q) : ek; bolt = sf >= 0 ? tep(0.24, 0.42, 0.5, 0.7, q) : ek; sagE = sf >= 0 ? tep(0.02, 0.13, 0.86, 0.99, q) : ek; r.z += 0.2 * sagE; r.x += 0.12 * sagE; r.y += 0.1 * sagE; p.x -= 0.035 * sagE; p.y -= 0.01 * sagE; p.z -= 0.13 * sagE; }
    const bos = w.mermi[this.ad]?.sarjor === 0 && m.tut === 'kisa' && !m.surguTur && this.ad !== 'simsek' ? 0.9 : 0;
    if (m.surguTur === 'bolt') { const my = m.surguMil[1], a = kal * 1.1; m.surgu.rotation.z = a; m.surgu.position.set(my * Math.sin(a), my * (1 - Math.cos(a)), m.surguYol * bolt); }
    else if (m.surguTur === 'kir') { const [, my, mz] = m.surguMil, a = -0.62 * kir, co = Math.cos(a), si = Math.sin(a); for (const g of [m.surgu, m.sarjor]) { g.rotation.x = a; g.position.set(0, my - (my * co - mz * si), mz - (my * si + mz * co)); } m.sarjor.position.y += yol[1] * sk + 0.06 * sk; m.sarjor.position.z += yol[2] * sk; }
    else m.surgu.position.z = m.surguTur === 'pompa' ? m.surguYol * pom : (m.surguYol || 0) * Math.max(this.surgu, kapak, bos);
    this.kir = kir;
    // silaha özgü dönen parça ve namlu ısısı
    this.donH *= Math.exp(-dt * (m.donerKip === 'surekli' ? 1.6 : 5)); if (m.donerKip === 'surekli') { if (w.seri > 1) this.donH = Math.min(24, 6 + w.seri * 0.9); this.donA += this.donH * dt; m.doner.rotation.x = -this.donA; } else if (m.donerKip === 'atis') { this.donA += this.donH * dt; m.doner.rotation.x = this.donA; } else if (m.donerKip === 'adim') { this.donA += (this.donHedef + tur - this.donA) * Math.min(1, dt * 20); m.doner.rotation.z = this.donA; } else if (m.donerKip === 'nisan') m.doner.rotation.x = m.donerAci[0] + (m.donerAci[1] - m.donerAci[0]) * n; else if (m.donerKip === 'dolum') m.doner.rotation.z = tur;
    if (m.donerSarjor) { m.doner.visible = m.sarjor.visible; m.doner.position.copy(m.sarjor.position); } else if (m.dolumDoner) m.doner.position.set(m.donerYer[0] + yol[0] * sel, m.donerYer[1] + yol[1] * sel, m.donerYer[2]);
    this.isi *= Math.exp(-dt * 0.45); m.isi.emissiveIntensity = Math.max(0, this.isi - 0.25) ** 1.5 * 3.2;
    // silaha bakma
    this.inceleT = w.incele ? this.inceleT + dt : 0; if (w.incele) { const f = this.inceleT / 3.6, a = tep(0, 0.16, 0.84, 1, f), b = tep(0.42, 0.56, 0.84, 1, f); p.x -= 0.07 * a; p.y += 0.035 * a; p.z -= 0.05 * a; if (this.ad === 'bicak') { const yz = tep(0.12, 0.26, 0.44, 0.52, f), tr = yum(0.5, 0.74, f), c2 = tep(0.72, 0.8, 0.88, 0.97, f); p.x -= 0.03 * a; p.y += 0.025 * yz + 0.03 * Math.sin(tr * 3.1416); r.y += 1.15 * yz + 0.35 * a; r.z += -0.95 * yz + 0.5 * c2; r.x += 0.15 * a - 12.566 * tr * tr * (3 - 2 * tr); } /* namlunun yüzüne bakar, halkada iki tur çevirir, ağzını kontrol edip indirir */ else { r.y += 0.95 * a - 1.75 * b; r.z += -0.32 * a + 0.95 * b; r.x += 0.14 * a; } if (f >= 1) w.incele = false; }
    // bıçak savurma
    if (this.takil > 0) this.takil -= dt; else this.savurT += dt; let kes = null; if (this.ad === 'bicak') {
      const k = this.adimG; p.x += Math.sin(this.faz) * 0.011 * k; p.z += Math.cos(this.faz) * 0.016 * k; r.x += Math.cos(this.faz) * 0.09 * k + Math.sin(this.t * 1.3) * 0.02; r.z += Math.sin(this.faz) * 0.05 * k + Math.sin(this.t * 0.9) * 0.025; // koşarken kol çalışır, dururken namlu nefesle oynar
      if (this.savurT < bicakSure(this.savurA, this.savurN)) { kes = bicakPoz(this.savurA, this.savurN, this.savurT, _k); p.x += kes[0]; p.y += kes[1]; p.z += kes[2]; r.x += kes[3]; r.y += kes[4]; r.z += kes[5]; this.dirsek = [0.27 + kes[6], -0.33 + kes[7], 0.12 + kes[8]]; } }
    // skin'in hareketli parçası
    this.ozelH = (this.ozelH || 0) * Math.exp(-dt * 2.2); this.ozelD += dt * (1.1 + this.ozelH); if (m.ozel.userData.eksen === 'x') m.ozel.rotation.x = this.ozelD; else m.ozel.rotation.set(Math.sin(this.ozelD * 0.7) * 0.5, this.ozelD, 0);
    // alev
    if (this.alevYeni) this.alevYeni = false; else this.alevT -= dt; const o = Math.max(0, Math.min(1, this.alevT / (this.alevS || 0.036))); this.alevM.uniforms.o.value = o * (1 - n * 0.35); this.alev.visible = o > 0;
    // sol el: dayanakta, pompada ya da şarjörde · sağ el: kabzada ya da sürgü kolunda
    if (this.solE) { const h = this.solE, a = m.solEl, b = m.sarjorEl, q = fis && Array.isArray(ek) ? ek : [yol[0] * sk, yol[1] * sk, yol[2] * sk], az = a[2] + (m.solSurgu ? m.surguYol * pom : 0); h.position.set(a[0] + (b[0] + q[0] - a[0]) * sel, a[1] + (b[1] + q[1] - a[1]) * sel, az + (b[2] + q[2] - az) * sel); h.rotation.set(sel * 0.5, 0, sel * 0.25); }
    { const a = m.sagEl, my = m.surguMil?.[1] || 0; this.sag.position.set(a[0] + (0.03 + 0.014 * kal - a[0]) * sagE, a[1] + (my - 0.03 + 0.036 * kal - a[1]) * sagE, a[2] + (0.078 + (m.surguYol || 0) * bolt - a[2]) * sagE); this.sag.rotation.set(-0.5 * sagE, 0.25 * sagE, -0.7 * sagE); }
    // dürbün tam açılınca silah görüşten çekilir
    this.kok.visible = !(S.nisan?.tur === 'durbun' && w.nisan > 0.86);
    // kollar
    this.kok.updateMatrixWorld(true); this.koy(this.kolR, this.sag, kes ? this.dirsek : [0.27, -0.33, 0.12]); if (this.iz || kes) this.bicakIzi(); { const sl = !!this.solE && !this.tekEl; /* tekEl: sol el başka işte (Siper'in kapısı) */ this.kolL.visible = sl; if (this.solE) this.solE.visible = sl; } if (this.solE) this.koy(this.kolL, this.solE, [-0.2, -0.36, 0.02]);
    const L = this.sahne.children.find((q) => q.isDirectionalLight); if (L) { this.gl = (this.gl ?? 1) + ((golge ? 0.3 : 1) - (this.gl ?? 1)) * Math.min(1, dt * 7); L.intensity = 2.2 * this.gl + o * 1.5; }
  }
  koy(k, h, dirsek) { _a.set(...h.userData.bilek); h.localToWorld(_a); this.kok.worldToLocal(_a); _b.set(...dirsek).sub(_a).normalize(); k.position.copy(_a); k.quaternion.setFromUnitVectors(Y, _b); }
}
