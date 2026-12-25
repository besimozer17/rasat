// Eldivenli eller ve kollar. Her parmak eklemde kalınlaşıp boğumda incelen tek tüptür; deri, örgü, dikiş ve kıvrım yordamsal dokudan ve köşe renginden gelir.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// Doku (dışarıdan dosya yok): parlaklık + yüzey yönü. tur 0 örgü kumaş, 1 deri. dikis: u .25 ve .75'te çift sıra dikişli birleşim
function doku(tur, dikis, tx = 1, ty = 1) {
  const N = 256, H = new Float32Array(N * N), A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4), rs = (x, y, k) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const gur = (x, y, h, k) => { x = x / N * h; y = y / N * h; const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), r = (i, j) => rs((a + i) % h, (b + j) % h, k); return (r(0, 0) * (1 - u) + r(1, 0) * u) * (1 - v) + (r(0, 1) * (1 - u) + r(1, 1) * u) * v; };
  const hucre = (x, y, h, k) => { x = x / N * h; y = y / N * h; const a = Math.floor(x), b = Math.floor(y); let m = 9, m2 = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = (a + i + h) % h, q = (b + j + h) % h, d = Math.hypot(a + i + rs(p, q, k) - x, b + j + rs(p, q, k + 1) - y); if (d < m) { m2 = m; m = d; } else if (d < m2) m2 = d; } return m2 - m; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let h, c; const l = gur(x, y, 6, 1) * 0.6 + gur(x, y, 17, 2) * 0.4;
    if (tur) { const g = Math.min(1, hucre(x, y, 34, 5) * 3.2), b = Math.min(1, hucre(x, y, 13, 8) * 5); h = g * 0.5 + b * 0.35 + l * 0.5; c = 0.66 + 0.16 * g + 0.10 * b + 0.22 * (l - 0.5); }
    else { const p = Math.PI * 2 / N, a = Math.sin(x * p * 32), b = Math.sin(y * p * 32), t = Math.sin(x * p * 16) * Math.sin(y * p * 16) > 0; h = (t ? Math.abs(a) : Math.abs(b)) * 0.6 + rs(x, y, 3) * 0.12 + l * 0.35; c = 0.70 + 0.20 * (t ? Math.abs(a) : Math.abs(b)) + 0.08 * (rs(x, y, 4) - 0.5) + 0.26 * (l - 0.5); }
    if (dikis) for (const s of [0.25, 0.75]) { const d = (x / N - s) * N, k = Math.abs(d); if (k < 2.4) { h -= 0.9 * (1 - k / 2.4); c *= 0.5 + 0.2 * k; } else if (k < 8) h += 0.35 * (1 - (k - 2.4) / 5.6); if (Math.abs(k - 6) < 1.3 && (y % 11) < 7) { h += 0.7; c = Math.min(1, c * 1.45 + 0.12); } }
    H[y * N + x] = h; const v = Math.max(0, Math.min(255, c * 255)), o = (y * N + x) * 4; A[o] = A[o + 1] = A[o + 2] = v; A[o + 3] = 255;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, dx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], dy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x], n = 1 / Math.hypot(dx, dy, 1); B[o] = 127.5 - dx * n * 127.5; B[o + 1] = 127.5 - dy * n * 127.5; B[o + 2] = n * 255; B[o + 3] = 255; }
  return [A, B].map((v, i) => { const t = new THREE.DataTexture(v, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.repeat.set(tx, ty); if (!i) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; });
}
const mlz = (renk, puruz, [map, normalMap], n = 0.8) => new THREE.MeshStandardMaterial({ color: renk, roughness: puruz, metalness: 0.02, vertexColors: true, map, normalMap, normalScale: new THREE.Vector2(n, n) });
const ELD = mlz('#3a3f45', 0.82, doku(0, 1)), DERI = mlz('#6d4a33', 0.62, doku(1, 0), 0.9), KOL = mlz('#c9b896', 0.94, doku(0, 0, 3, 3), 0.9), SERIT = mlz('#d9762f', 0.7, doku(1, 0, 2, 1));
// Silah tutan eldiven seçili karakterin rengini alır
const _r = new THREE.Color();
// kimlik: [eldiven, kol kumaşı, bant] — üçüncü şahıs kostümüyle aynı renkler; tabloda olmayan karakter kadro renginden türetilir
const EL_RENK = { siper: ['#4a382a', '#645c6b', '#5a5450'], ebru: ['#a9785c', '#2c3c6c', '#b98430'], fener: ['#6b5a42', '#b9ae90', '#666a42'], cakin: ['#8a6840', '#b3942f', '#a3a59f'], perde: ['#6e6875', '#5b4a72', '#a09cab'], omurgakiran: ['#3a2d20', '#454a36', '#a99b7b'], tutsu: ['#b3a585', '#3b5a48', '#8f7640'], fitil: ['#4a3324', '#4d3d5a', '#3f6d68'], kor: ['#2c1e18', '#2f2a2a', '#5a5654'], maresal: ['#3b3226', '#454a34', '#8a6c3a'], mercan: ['#a89c84', '#a5967c', '#7d4538'], yildiray: ['#3e2d22', '#2b4b4e', '#a5623a'], sarkac: ['#b9a98a', '#2f7072', '#a87a2c'], tunc: ['#4f3523', '#7f7258', '#96713a'], vektor: ['#2d2f38', '#2c3550', '#a9a392'], esik: ['#2b2325', '#2a2630', '#4d4a53'], yas: ['#2c2226', '#2a222b', '#7d6236'], tebdil: ['#4b3527', '#354f51', '#65472f'] };
export function elRengi(ana, ikinci, kimlik) { const T = EL_RENK[kimlik]; if (T) { ELD.color.set(T[0]); KOL.color.set(T[1]); SERIT.color.set(T[2]); return; } ELD.color.set(ana).lerp(_r.set('#23272c'), 0.62); KOL.color.set(ana).lerp(_r.set('#8b8a86'), 0.45); SERIT.color.set(ikinci || ana); }
const Y = new THREE.Vector3(0, 1, 0), YUMRUK = -0.75 /* elin kabza çevresindeki dönüşü: bilek sağ altta, boğumlar üstte */, yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, can = (x, s) => Math.exp(-x * x / (2 * s * s));
// Tüp: N = [x, y, z, r, r2?] düğümleri (düğüm = eklem). ust: el sırtı yönü (dikişler yanlara düşer). parmak: eklem kalın, boğum ince, eklem üstünde kıvrım. r2: ust yönündeki yarıçap
function tup(N, { ust = [0, 0, 1], dil = 14, bol = 7, parmak = 0, uc = [1, 1], son = 1, v0 = 0 } = {}) {
  const P = N.map((n) => new THREE.Vector3(n[0], n[1], n[2])), eg = new THREE.CatmullRomCurve3(P, false, 'centripetal'), S = [], K = N.length - 1, n = K * bol, uz = P.slice(1).reduce((t, p, i) => t + p.distanceTo(P[i]), 0), U = new THREE.Vector3(...ust), T = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3();
  const L = P.map((_, i) => P.slice(1, i + 1).reduce((t, p, k) => t + p.distanceTo(P[k]), 0)), kap = (e, yon) => { if (uc[e]) for (const a of yon) S.push([e ? 1 : 0, e, a]); };
  kap(0, [0, 0.35, 0.65, 0.88]); for (let i = 0; i <= n; i++) S.push([i / n, -1, 0]); kap(1, [0.88, 0.65, 0.35, 0]);
  const p = [], c = [], u = [], x = [], w = dil + 1, C = new THREE.Vector3();
  for (const [t, e, a] of S) {
    const k = Math.min(K - 1, Math.floor(t * K)), f = t * K - k, g = yum(0, 1, f); let r = N[k][3] + (N[k + 1][3] - N[k][3]) * g; const q = (m) => N[m][4] ?? N[m][3]; let r2 = q(k) + (q(k + 1) - q(k)) * g; eg.getPoint(t, C); eg.getTangent(t, T); X.crossVectors(U, T).normalize(); Z.crossVectors(T, X).normalize();
    let ton = 1, y = L[k] + (L[k + 1] - L[k]) * f; if (parmak) { const s = 1 - 0.13 * Math.sin(Math.PI * f) + (k > 0 ? 0.05 * can(f, 0.12) : 0) + (k < K - 1 ? 0.05 * can(1 - f, 0.12) : 0); r *= s; r2 *= s; }
    if (e >= 0) { const m = Math.sqrt(1 - a * a) * r * (e ? son : 0.9); C.addScaledVector(T, e ? m : -m); y += e ? m : -m; r *= Math.max(a, 1e-3); r2 *= Math.max(a, 1e-3); }
    const jm = parmak ? L.slice(1, -1).reduce((v, l) => (Math.abs(y - l) < Math.abs(v) ? y - l : v), 9) : 9;
    for (let i = 0; i <= dil; i++) { const A = i / dil * Math.PI * 2, s = Math.sin(A), o = Math.cos(A), kv = parmak ? Math.max(0, 0.5 + 0.5 * Math.cos(jm * 2600)) * can(jm, 0.0032) * (0.4 + 0.6 * Math.abs(o)) : 0, h = -0.00055 * kv; p.push(C.x + X.x * s * (r + h) + Z.x * o * (r2 + h), C.y + X.y * s * (r + h) + Z.y * o * (r2 + h), C.z + X.z * s * (r + h) + Z.z * o * (r2 + h)); ton = (1 - 0.42 * kv) * (0.80 + 0.20 * yum(-1, 0.4, o)) * (parmak ? 0.72 + 0.28 * yum(0, 0.012, y) : 1); c.push(ton, ton, ton); u.push(i / dil, y / 0.05 + v0); }
  }
  for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < dil; i++) { const a = j * w + i; x.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); g.computeVertexNormals(); // dikiş yerinde normal birleşsin
  const nr = g.attributes.normal; for (let j = 0; j < S.length; j++) { const a = j * w, b = a + dil, q = [0, 1, 2].map((k) => nr.array[a * 3 + k] + nr.array[b * 3 + k]), l = Math.hypot(...q) || 1; for (const m of [a, b]) nr.setXYZ(m, q[0] / l, q[1] / l, q[2] / l); } return g;
}
const boya = (g, t = 1) => { const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(t), 3)); return g; };
const ag = (l, m) => { const x = new THREE.Mesh(mergeGeometries(l), m); x.frustumCulled = false; return x; };

// tur 'kabza': dikey sapı saran el; 'dayanak': alttan tutan el. yan: 1 sağ, -1 sol. Orijin avuç içi merkezi.
export function el(tur, yan) {
  const G = new THREE.Group(), e = [], d = [], P = (o) => ({ parmak: 1, dil: 14, son: 0.95, ...o });
  if (tur === 'kabza' || tur === 'yumruk') { // yumruk: bıçak kabzasını saran el; aynı tutuş, işaret parmağı da kapalı, sap öne (-z) bakar
    // avuç sapın arkasında/yanında; parmaklar öne dolanır
    const us = [yan * 0.78, 0, 0.62]; e.push(tup([[yan * 0.020, 0.036, 0.011, 0.024, 0.0135], [yan * 0.021, 0.012, 0.017, 0.0275, 0.0175], [yan * 0.020, -0.016, 0.024, 0.0265, 0.0185], [yan * 0.017, -0.036, 0.033, 0.0225, 0.0185]], { ust: us, dil: 20, bol: 5 }), tup([[yan * 0.016, -0.006, 0.030, 0.021, 0.018], [yan * 0.014, -0.018, 0.050, 0.0265, 0.0245], [yan * 0.014, -0.022, 0.062, 0.027]], { ust: us, dil: 16, bol: 4 }));
    for (let i = 0; i < 4; i++) { const ates = i === 0 && tur === 'kabza', y = 0.027 - i * 0.0195, z = -0.012 + i * 0.005, r = [0.0098, 0.0102, 0.0098, 0.0088][i], u = [yan, 0.1, -0.35];
      e.push(ates ? tup([[yan * 0.029, y + 0.012, 0.006, r], [yan * 0.0262, y + 0.016, -0.034, r * 0.96], [yan * 0.01, y + 0.013, -0.056, r * 0.8]], P({ ust: u })) : tup([[yan * 0.0295, y, 0.004 + i * 0.004, r * 1.02], [yan * 0.0245, y - 0.002, z - 0.022, r], [-yan * 0.012, y - 0.003, z - 0.026, r * 0.94], [-yan * 0.025, y - 0.003, z - 0.006, r * 0.8]], P({ ust: u, v0: i * 0.3 })));
      d.push(tup([[yan * 0.0325, y + (ates ? 0.012 : 0.001), 0.0075 + i * 0.0035, 0.0082, 0.0072], [yan * 0.0318, y + (ates ? 0.0135 : 0), -0.0045 + i * 0.003, 0.0078, 0.0066]], { ust: u, dil: 12, bol: 3 })); } // boğum korumaları
    e.push(tup([[yan * 0.010, 0.026, 0.032, 0.0128], [-yan * 0.022, 0.036, 0.012, 0.0106], [-yan * 0.027, 0.034, -0.016, 0.0088]], P({ ust: [-yan, 0.5, 0.4] })));
    d.push(tup([[yan * 0.030, 0.012, 0.024, 0.0135, 0.0055], [yan * 0.030, -0.028, 0.036, 0.0125, 0.0055]], { ust: us, dil: 14, bol: 4 })); G.userData.bilek = [yan * 0.014, -0.018, 0.052];
  } else {
    const us = [0, -1, 0]; e.push(tup([[0.001, -0.0255, -0.040, 0.0245, 0.013], [0, -0.027, -0.012, 0.029, 0.0165], [-0.002, -0.029, 0.018, 0.0275, 0.0185], [-0.003, -0.032, 0.038, 0.024, 0.021], [-0.004, -0.036, 0.062, 0.027]], { ust: us, dil: 20, bol: 5 }));
    for (let i = 0; i < 4; i++) { const z = -0.036 + i * 0.0215, r = [0.0094, 0.0098, 0.0098, 0.0088][i]; e.push(tup([[0.012, -0.030, z, r * 1.03], [0.0335, -0.012, z - 0.003, r], [0.033, 0.013, z - 0.004, r * 0.92], [0.025, 0.026, z - 0.004, r * 0.8]], P({ ust: [0.75, -0.65, 0], v0: i * 0.3 }))); d.push(tup([[0.0185, -0.0285, z, 0.0082, 0.0058], [0.0272, -0.0215, z - 0.001, 0.0078, 0.0056]], { ust: [0.6, -0.8, 0], dil: 12, bol: 3 })); }
    e.push(tup([[-0.018, -0.024, 0.022, 0.0128], [-0.036, 0.0, -0.004, 0.0106], [-0.031, 0.024, -0.022, 0.0088]], P({ ust: [-1, -0.3, 0] }))); d.push(tup([[-0.004, -0.0405, -0.022, 0.0165, 0.0055], [-0.004, -0.0435, 0.026, 0.0165, 0.0055]], { ust: us, dil: 14, bol: 4 })); G.userData.bilek = [-0.004, -0.036, 0.052];
  }
  G.add(ag(e, ELD), ag(d, DERI)); if (tur === 'yumruk') { const M = new THREE.Matrix4().makeRotationZ(YUMRUK).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2)); for (const q of G.children) q.geometry.applyMatrix4(M); G.userData.bilek = new THREE.Vector3(...G.userData.bilek).applyMatrix4(M).toArray(); } return G;
}
// Bilekten dirseğe kol: her karede iki nokta arasına oturtulur. Kumaş manşete doğru sıkışıp kırışır
export function kol() {
  const g = new THREE.CylinderGeometry(0.052, 0.037, 0.27, 28, 44, true).translate(0, 0.165, 0), p = g.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), s = 0.35 + 0.65 * can(y - 0.05, 0.045) + 0.4 * can(y - 0.25, 0.05), f = y * 190 + 1.6 * Math.sin(a + y * 11) + 1.1 * Math.sin(a * 2 - y * 23 + 1), k = Math.sin(f), h = (0.0021 * (1 - Math.abs(k) ** 0.7 * 1.6) + 0.0016 * Math.sin(a * 3 + y * 40)) * s + 0.0025 * can(y - 0.043, 0.012), r = Math.hypot(x, z), m = (r + h) / r, t = 1 - 0.30 * s * Math.abs(k) ** 3; p.setX(i, x * m); p.setZ(i, z * m); c.push(t, t, t); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); { const n = g.attributes.normal, w = 29; for (let j = 0; j < 45; j++) { const a = j * w, b = a + 28, q = [n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)], l = Math.hypot(...q); n.setXYZ(a, q[0] / l, q[1] / l, q[2] / l); n.setXYZ(b, q[0] / l, q[1] / l, q[2] / l); } }
  const hal = (r0, r1, y0, y1, kal, t) => boya(new THREE.LatheGeometry([[r0 - 0.004, y0], [r0 + kal * 0.6, y0], [r0 + kal, y0 + 0.002], [r1 + kal, y1 - 0.002], [r1 + kal * 0.6, y1], [r1 - 0.004, y1]].map(([r, y]) => new THREE.Vector2(r, y)), 24), t);
  const G = new THREE.Group(); G.add(ag([g, boya(new THREE.CircleGeometry(0.056, 28).rotateX(-Math.PI / 2).translate(0, 0.298, 0), 0.5)], KOL), ag([hal(0.0275, 0.0325, -0.012, 0.036, 0.0025, 0.95), hal(0.0305, 0.0315, 0.004, 0.019, 0.0042, 0.7), boya(new THREE.BoxGeometry(0.004, 0.018, 0.017).translate(-0.0365, 0.0115, 0), 0.45)], DERI), ag([hal(0.0415, 0.0432, 0.067, 0.083, 0.0028, 0.9)], SERIT)); return G;
}
