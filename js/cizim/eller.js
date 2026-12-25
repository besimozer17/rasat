// Eldivenli eller ve kollar. Parmaklar iki boğumlu kapsüllerden kıvrılır.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const ELD = new THREE.MeshStandardMaterial({ color: '#3a3f45', roughness: 0.78, metalness: 0.05 }), DERI = new THREE.MeshStandardMaterial({ color: '#8a5a3a', roughness: 0.7 }), KOL = new THREE.MeshStandardMaterial({ color: '#c9b896', roughness: 0.92 }), SERIT = new THREE.MeshStandardMaterial({ color: '#d9762f', roughness: 0.7 });
// Silah tutan eldiven seçili karakterin rengini alır
const _r = new THREE.Color();
export function elRengi(ana, ikinci, kimlik) { if (kimlik === 'cakin') { ELD.color.set('#1b1d22'); KOL.color.set('#24272d'); SERIT.color.set('#c8702e'); return; } /* yalıtkan siyah kol + bakır bant: koşudaki kollarla aynı */ ELD.color.set(ana).lerp(_r.set('#23272c'), 0.62); KOL.color.set(ana).lerp(_r.set('#8b8a86'), 0.45); SERIT.color.set(ikinci || ana); }
const Y = new THREE.Vector3(0, 1, 0);
function kapsul(a, b, r, r2 = r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), u = d.length(), l = [new THREE.CylinderGeometry(r2, r, u, 10, 1, true), new THREE.SphereGeometry(r, 10, 6).translate(0, -u / 2, 0), new THREE.SphereGeometry(r2, 10, 6).translate(0, u / 2, 0)]; const g = mergeGeometries(l); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate(...A.add(B).multiplyScalar(0.5).toArray()); return g; }
const ag = (l, m) => { const x = new THREE.Mesh(mergeGeometries(l), m); x.frustumCulled = false; return x; };

// tur 'kabza': dikey sapı saran el; 'dayanak': alttan tutan el. yan: 1 sağ, -1 sol. Orijin avuç içi merkezi.
export function el(tur, yan) {
  const G = new THREE.Group(), e = [], d = [], k = [], s = [];
  if (tur === 'kabza') {
    // avuç sapın arkasında/yanında; parmaklar öne dolanır
    e.push(kapsul([yan * 0.012, 0.03, 0.022], [yan * 0.014, -0.034, 0.034], 0.021, 0.02), kapsul([yan * 0.027, 0.024, 0.006], [yan * 0.027, -0.034, 0.018], 0.0125, 0.0115));
    for (let i = 0; i < 4; i++) { const y = 0.027 - i * 0.0195, z = -0.012 + i * 0.005, ates = i === 0; if (ates) { e.push(kapsul([yan * 0.029, y + 0.012, 0.004], [yan * 0.026, y + 0.016, -0.034], 0.0098, 0.0092), kapsul([yan * 0.026, y + 0.016, -0.034], [yan * 0.01, y + 0.013, -0.056], 0.009, 0.0078)); continue; }
      e.push(kapsul([yan * 0.03, y, 0.002 + i * 0.004], [yan * 0.024, y - 0.002, z - 0.022], 0.0102, 0.0098), kapsul([yan * 0.024, y - 0.002, z - 0.022], [-yan * 0.012, y - 0.003, z - 0.026], 0.0096, 0.009), kapsul([-yan * 0.012, y - 0.003, z - 0.026], [-yan * 0.025, y - 0.003, z - 0.006], 0.009, 0.0078)); }
    e.push(kapsul([yan * 0.006, 0.034, 0.03], [-yan * 0.022, 0.036, 0.012], 0.0118, 0.0105), kapsul([-yan * 0.022, 0.036, 0.012], [-yan * 0.027, 0.034, -0.016], 0.0102, 0.0088));
    d.push(kapsul([yan * 0.03, 0.022, 0.022], [yan * 0.03, -0.03, 0.034], 0.0125, 0.0115)); G.userData.bilek = [yan * 0.014, -0.018, 0.052];
  } else {
    e.push(kapsul([-0.012, -0.026, -0.03], [-0.014, -0.028, 0.034], 0.0185, 0.02), kapsul([0.012, -0.028, -0.028], [0.01, -0.03, 0.03], 0.016, 0.018));
    for (let i = 0; i < 4; i++) { const z = -0.036 + i * 0.0215; e.push(kapsul([0.014, -0.03, z], [0.034, -0.012, z - 0.003], 0.0098, 0.0094), kapsul([0.034, -0.012, z - 0.003], [0.033, 0.014, z - 0.004], 0.0092, 0.0084), kapsul([0.033, 0.014, z - 0.004], [0.025, 0.026, z - 0.004], 0.0082, 0.0074)); }
    e.push(kapsul([-0.022, -0.022, 0.018], [-0.036, 0.0, -0.004], 0.0118, 0.0105), kapsul([-0.036, 0.0, -0.004], [-0.031, 0.024, -0.022], 0.0102, 0.0088)); d.push(kapsul([-0.004, -0.038, -0.02], [-0.004, -0.041, 0.03], 0.0135, 0.0145)); G.userData.bilek = [-0.004, -0.036, 0.052];
  }
  G.add(ag(e, ELD), ag(d, DERI)); return G;
}
// Bilekten dirseğe kol: her karede iki nokta arasına oturtulur
export function kol() {
  const g = [], b = []; g.push(new THREE.CylinderGeometry(0.052, 0.036, 0.27, 14, 1).translate(0, 0.165, 0)); for (let i = 0; i < 4; i++) g.push(new THREE.TorusGeometry(0.0375 + i * 0.0042, 0.0045, 5, 14).rotateX(Math.PI / 2).translate(0, 0.045 + i * 0.062, 0));
  b.push(new THREE.CylinderGeometry(0.033, 0.029, 0.05, 14).translate(0, 0.014, 0)); const G = new THREE.Group(); G.add(ag(g, KOL), ag(b, DERI), ag([new THREE.CylinderGeometry(0.0425, 0.0405, 0.016, 14).translate(0, 0.075, 0)], SERIT)); return G;
}
