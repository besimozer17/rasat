// Silah modelleri: yan profillerden pahlı çıkarma + küçük parçalar. Kabza tepesi orijin, namlu -z.
// Koordinatlar [f, y]: f ileri (-z), y yukarı. Yuvalar: govde (desenli), ikincil, metal, vurgu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { skinMalzemeleri } from './skin-desen.js';
import { skinBul } from '../veri/skinler.js';
import { Parca, disler } from './parca.js';
import { acikGez, MODELLER, ekUygula } from './silah-modeller.js';

function tufek(ek) {
  const a = new Parca(), sar = new Parca(), sur = new Parca(), ozel = new Parca();
  // alt gövde, üst gövde, el kundağı (açıklıklı)
  a.profil('govde', [[-0.085, 0.012], [-0.07, -0.02], [0.015, -0.024], [0.03, -0.045], [0.115, -0.045], [0.128, -0.018], [0.2, -0.01], [0.2, 0.03], [-0.085, 0.036]], 0.042, 0.004);
  a.profil('govde', [[-0.1, 0.034], [0.21, 0.03], [0.235, 0.045], [0.235, 0.07], [0.19, 0.082], [-0.06, 0.082], [-0.1, 0.066]], 0.038, 0.005);
  const yuva = (f) => [[f, 0.03], [f + 0.032, 0.03], [f + 0.042, 0.046], [f + 0.01, 0.046]];
  a.profil('govde', [[0.21, 0.008], [0.235, -0.004], [0.46, 0.006], [0.482, 0.022], [0.482, 0.064], [0.468, 0.076], [0.21, 0.08]], 0.044, 0.005, [yuva(0.245), yuva(0.3), yuva(0.355), yuva(0.41)]);
  a.kutu('metal', 0.22, 0.47, 0.024, 0.056, 0.026); // delikten görünen gaz bloğu
  a.boru('metal', 0.47, 0.585, 0.045, 0.0105); a.boru('metal', 0.472, 0.5, 0.045, 0.0165, 0.014); a.boru('metal', 0.3, 0.52, 0.066, 0.006);
  a.profil('metal', [[0.505, 0.05], [0.53, 0.05], [0.524, 0.074], [0.51, 0.074]], 0.016, 0.002); // gaz takozu
  a.boru('ikincil', 0.575, 0.635, 0.045, 0.0165, 0.018); for (const f of [0.588, 0.604, 0.62]) { a.yan('metal', f, 0.045, 0.0042, 0.039); a.boru('metal', f - 0.002, f + 0.002, 0.045, 0.0188); } a.boru('metal', 0.633, 0.637, 0.045, 0.011, 0.008);
  // ray, gez-arpacık, halka nişangâh
  disler(a, 'ikincil', -0.055, 0.46, 0.086, 0.021);
  a.kutu('ikincil', 0.03, 0.085, 0.09, 0.1, 0.03); a.profil('ikincil', [[0.034, 0.1], [0.08, 0.1], [0.074, 0.112], [0.04, 0.112]], 0.034, 0.002);
  acikGez(a, 0.056, 0.112, 0.133, 0.0215); a.yan('metal', 0.056, 0.105, 0.004, 0.044);
  a.profil('metal', [[0.425, 0.09], [0.447, 0.09], [0.44, 0.112], [0.432, 0.112]], 0.004, 0.001); for (const x of [-0.009, 0.009]) a.profil('ikincil', [[0.42, 0.09], [0.452, 0.09], [0.445, 0.116], [0.428, 0.116]], 0.003, 0.0008, [], x);
  // kabza, tetik korkuluğu, tetik
  a.profil('ikincil', [[-0.062, -0.012], [-0.012, -0.018], [-0.022, -0.055], [-0.036, -0.108], [-0.044, -0.122], [-0.088, -0.116], [-0.086, -0.1], [-0.068, -0.05]], 0.033, 0.007);
  for (let i = 0; i < 5; i++) a.kutu('metal', -0.076 - i * 0.0018, -0.034 - i * 0.004, -0.05 - i * 0.012, -0.0475 - i * 0.012, 0.0345);
  a.profil('ikincil', [[-0.014, -0.02], [0.042, -0.02], [0.042, -0.052], [0.03, -0.06], [-0.004, -0.06], [-0.018, -0.044]], 0.012, 0.002, [[[-0.008, -0.023], [-0.011, -0.043], [0, -0.054], [0.028, -0.054], [0.036, -0.049], [0.036, -0.023]]]);
  a.profil('metal', [[0.008, -0.02], [0.018, -0.02], [0.02, -0.034], [0.028, -0.046], [0.022, -0.047], [0.012, -0.036]], 0.007, 0.0015);
  // iskelet dipçik
  a.boru('metal', -0.2, -0.085, 0.045, 0.0155); a.profil('govde', [[-0.29, 0.064], [-0.155, 0.066], [-0.115, 0.046], [-0.125, 0.026], [-0.2, 0.004], [-0.262, -0.052], [-0.3, -0.052]], 0.032, 0.005, [[[-0.278, 0.026], [-0.2, 0.026], [-0.222, 0.006], [-0.272, -0.03]]]);
  a.profil('ikincil', [[-0.318, 0.067], [-0.29, 0.067], [-0.298, -0.057], [-0.32, -0.055]], 0.036, 0.004); for (let i = 0; i < 7; i++) a.kutu('metal', -0.321, -0.316, -0.044 + i * 0.015, -0.038 + i * 0.015, 0.03); a.profil('ikincil', [[-0.262, 0.064], [-0.15, 0.066], [-0.16, 0.075], [-0.25, 0.074]], 0.024, 0.003);
  // ayrıntı: pimler, emniyet, kovan boşluğu, vurgu şeridi, kapak
  for (const [f, y] of [[-0.05, 0.02], [0.012, 0.018], [0.15, 0.012], [0.17, 0.056]]) a.yan('metal', f, y, 0.0042, 0.0445); a.yan('vurgu', -0.03, 0.006, 0.006, 0.0455); a.kutu('metal', -0.034, -0.008, 0.003, 0.009, 0.047);
  a.kutu('metal', 0.045, 0.125, 0.05, 0.069, 0.003, 0.0185); a.kutu('vurgu', 0.245, 0.45, 0.0635, 0.0675, 0.0455); a.profil('vurgu', [[0.2, -0.005], [0.206, -0.005], [0.226, 0.028], [0.22, 0.028]], 0.0455, 0.0008);
  a.profil('ikincil', [[0.25, 0.0], [0.4, 0.004], [0.385, -0.014], [0.33, -0.018], [0.265, -0.014]], 0.026, 0.005); // el dayanağı
  // sürgü kolu (hareketli) ve şarjör (hareketli)
  sur.kutu('metal', 0.05, 0.12, 0.052, 0.067, 0.004, 0.0195); sur.yan('metal', 0.112, 0.06, 0.0055, 0.03, 0.03); sur.yan('ikincil', 0.112, 0.06, 0.0075, 0.012, 0.044);
  sar.profil('govde', [[0.042, -0.02], [0.106, -0.02], [0.112, -0.07], [0.13, -0.13], [0.142, -0.158], [0.078, -0.178], [0.062, -0.13], [0.046, -0.07]], 0.026, 0.004); for (let i = 0; i < 5; i++) { const q = i * 0.026, s = q * q * 1.35; sar.profil('ikincil', [[0.05 + s, -0.052 - q], [0.108 + s, -0.045 - q], [0.108 + s, -0.05 - q], [0.05 + s, -0.057 - q]], 0.0285, 0.001); } sar.profil('ikincil', [[0.074, -0.17], [0.146, -0.148], [0.15, -0.16], [0.078, -0.184]], 0.031, 0.003); sar.kutu('metal', 0.05, 0.1, -0.02, -0.012, 0.014);
  // --- görünüme özel ek parçalar
  if (ek === 'dikenler') {
    for (const x of [-1, 1]) {
      a.profil('ikincil', [[0.21, 0.07], [0.47, 0.066], [0.56, 0.088], [0.45, 0.084], [0.42, 0.108], [0.37, 0.083], [0.33, 0.1], [0.285, 0.082]], 0.007, 0.003, [], x * 0.0235); a.profil('metal', [[0.24, 0.012], [0.46, 0.012], [0.575, -0.012], [0.44, -0.018], [0.4, -0.046], [0.35, -0.016]], 0.006, 0.0026, [], x * 0.0235);
      a.profil('vurgu', [[0.23, 0.0725], [0.44, 0.0695], [0.52, 0.0805], [0.44, 0.0735], [0.24, 0.0765]], 0.0025, 0.0006, [], x * 0.0282); a.profil('ikincil', [[-0.1, 0.06], [0.04, 0.066], [0.0, 0.05], [-0.08, 0.03], [-0.19, 0.04], [-0.15, 0.06]], 0.006, 0.0025, [], x * 0.0215); a.profil('vurgu', [[-0.15, 0.047], [-0.06, 0.043], [0.0, 0.054], [-0.06, 0.047]], 0.002, 0.0005, [], x * 0.0255);
      a.profil('metal', [[0.575, 0.05], [0.63, 0.057], [0.69, 0.05], [0.63, 0.042]], 0.005, 0.002, [], x * 0.021);
    }
    a.profil('ikincil', [[-0.29, 0.06], [-0.15, 0.07], [-0.2, 0.086], [-0.35, 0.102]], 0.012, 0.004); a.profil('ikincil', [[-0.298, -0.03], [-0.25, -0.04], [-0.285, -0.1]], 0.012, 0.004); sar.profil('ikincil', [[0.105, -0.05], [0.13, -0.12], [0.168, -0.13], [0.135, -0.09]], 0.01, 0.003); sar.kutu('vurgu', 0.07, 0.076, -0.15, -0.05, 0.028);
  } else if (ek === 'halka') { // dönen halkalı küre: namlunun çevresinde iki eğik halka
    for (const [e, r] of [[0.5, 0.032], [-0.7, 0.027]]) { const g = new THREE.TorusGeometry(r, 0.0016, 6, 36); g.rotateX(e); ozel.ekle(e > 0 ? 'vurgu' : 'metal', g); } for (let i = 0; i < 3; i++) { const g = new THREE.OctahedronGeometry(0.0045), t = i * 2.09; g.translate(Math.cos(t) * 0.032, Math.sin(t) * 0.032 * Math.cos(0.5), Math.sin(t) * 0.032 * Math.sin(0.5)); ozel.ekle('vurgu', g); } ozel.konum = [0, 0.045, -0.543]; a.kutu('vurgu', -0.09, 0.2, 0.0325, 0.0355, 0.0435);
  } else if (ek === 'kakma') { for (const f of [-0.08, 0.02, 0.12, 0.215, 0.478]) a.kutu('metal', f, f + 0.006, 0.004, 0.079, 0.0465); a.kutu('metal', -0.09, 0.47, 0.0765, 0.08, 0.0405); a.profil('metal', [[-0.27, 0.058], [-0.16, 0.06], [-0.13, 0.045], [-0.16, 0.054], [-0.266, 0.052]], 0.0335, 0.0008); sar.kutu('metal', 0.052, 0.112, -0.076, -0.071, 0.029);
  } else if (ek === 'disli') { const s = new THREE.Shape(); for (let i = 0; i < 24; i++) { const f = i / 24 * 6.2832, r = i % 2 ? 0.0175 : 0.0135; for (const d of [-0.05, 0.05]) s.lineTo(Math.cos(f + d) * r, Math.sin(f + d) * r); } const h = new THREE.Path(); h.absarc(0, 0, 0.006, 0, 6.283, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 1 }); g.rotateY(Math.PI / 2); ozel.ekle('metal', g); ozel.konum = [0.0225, 0.022, -0.16]; ozel.eksen = 'x'; a.yan('vurgu', 0.16, 0.022, 0.0055, 0.056); a.yan('metal', 0.183, 0.04, 0.009, 0.05, 0, 8); }
  return { govde: a, sarjor: sar, surgu: sur, ozel, namlu: [0, 0.045, -0.64], kovan: [0.03, 0.06, -0.085], nisanY: 0.133, sagEl: [0, -0.055, 0.04], solEl: [0, -0.004, -0.325], sarjorEl: [0.0, -0.13, -0.1], surguYol: 0.05 };
}

function tabanca(ek) {
  const a = new Parca(), sar = new Parca(), sur = new Parca(), ozel = new Parca();
  sur.profil('govde', [[-0.066, 0.03], [0.142, 0.03], [0.148, 0.038], [0.146, 0.056], [0.136, 0.062], [-0.06, 0.062], [-0.068, 0.052]], 0.029, 0.004, [[[0.074, 0.049], [0.12, 0.049], [0.116, 0.057], [0.078, 0.057]]]); for (let i = 0; i < 6; i++) sur.profil('ikincil', [[-0.056 + i * 0.008, 0.034], [-0.052 + i * 0.008, 0.034], [-0.047 + i * 0.008, 0.057], [-0.051 + i * 0.008, 0.057]], 0.0305, 0.0006);
  sur.kutu('metal', 0.018, 0.056, 0.047, 0.0625, 0.014, 0.0095); sur.kutu('ikincil', -0.056, -0.044, 0.062, 0.071, 0.02); sur.kutu('metal', -0.0565, -0.0555, 0.064, 0.0712, 0.005); sur.profil('vurgu', [[0.126, 0.062], [0.136, 0.062], [0.132, 0.071], [0.129, 0.071]], 0.004, 0.0008);
  a.boru('metal', 0.06, 0.156, 0.047, 0.0078); a.boru('ikincil', 0.153, 0.157, 0.047, 0.0052);
  a.profil('ikincil', [[-0.07, 0.03], [0.138, 0.03], [0.138, 0.014], [0.06, 0.008], [0.05, -0.002], [-0.012, -0.004], [-0.024, -0.03], [-0.04, -0.098], [-0.088, -0.09], [-0.072, -0.03], [-0.062, 0.002], [-0.082, 0.02]], 0.026, 0.005);
  for (const x of [-0.0128, 0.0128]) a.profil('govde', [[-0.064, -0.01], [-0.028, -0.012], [-0.045, -0.088], [-0.08, -0.082]], 0.005, 0.0018, [], x); a.profil('ikincil', [[-0.012, -0.002], [0.05, 0.004], [0.05, -0.028], [0.038, -0.036], [0, -0.034], [-0.014, -0.02]], 0.011, 0.002, [[[-0.004, -0.004], [0.042, 0], [0.043, -0.024], [0.034, -0.03], [0.004, -0.028], [-0.007, -0.018]]]); a.profil('metal', [[0.006, -0.001], [0.016, -0.001], [0.02, -0.024], [0.014, -0.025], [0.008, -0.014]], 0.007, 0.0014);
  a.kutu('metal', 0.07, 0.134, 0.008, 0.016, 0.018); for (let i = 0; i < 4; i++) a.kutu('ikincil', 0.074 + i * 0.015, 0.082 + i * 0.015, 0.004, 0.009, 0.022); a.yan('metal', -0.05, 0.016, 0.004, 0.03); a.yan('vurgu', -0.03, 0.012, 0.0042, 0.0295); a.kutu('vurgu', 0.0, 0.12, 0.0235, 0.0262, 0.0272);
  sar.profil('metal', [[-0.076, -0.082], [-0.042, -0.088], [-0.046, -0.104], [-0.092, -0.096]], 0.024, 0.003); sar.profil('metal', [[-0.066, -0.02], [-0.034, -0.024], [-0.048, -0.09], [-0.08, -0.084]], 0.016, 0.002);
  if (ek === 'dikenler') { for (const x of [-1, 1]) { sur.profil('ikincil', [[-0.07, 0.056], [0.05, 0.064], [0.19, 0.05], [0.12, 0.044], [0.04, 0.05]], 0.004, 0.0018, [], x * 0.0155); sur.profil('vurgu', [[-0.05, 0.0545], [0.05, 0.0585], [0.15, 0.0505], [0.05, 0.055]], 0.0014, 0.0004, [], x * 0.0182); a.profil('ikincil', [[0.05, 0.02], [0.14, 0.022], [0.175, 0.008], [0.11, 0.0], [0.09, -0.018]], 0.005, 0.002, [], x * 0.0135); } sur.profil('ikincil', [[-0.066, 0.058], [-0.03, 0.062], [-0.095, 0.08]], 0.008, 0.003); }
  else if (ek === 'halka') { const g = new THREE.TorusGeometry(0.021, 0.0013, 6, 32); g.rotateX(0.5); ozel.ekle('vurgu', g); const h = new THREE.OctahedronGeometry(0.0035); h.translate(0.021, 0, 0); ozel.ekle('vurgu', h); ozel.konum = [0, 0.045, -0.168]; }
  else if (ek === 'kakma') { for (const f of [-0.004, 0.064, 0.138]) sur.kutu('metal', f, f + 0.004, 0.031, 0.0615, 0.0312); a.kutu('metal', -0.06, -0.03, -0.014, -0.0105, 0.031); }
  else if (ek === 'disli') { const s = new THREE.Shape(); for (let i = 0; i < 20; i++) { const f = i / 20 * 6.2832, r = i % 2 ? 0.0095 : 0.0072; s.lineTo(Math.cos(f) * r, Math.sin(f) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }); g.rotateY(Math.PI / 2); ozel.ekle('metal', g); ozel.konum = [0.0125, 0.012, -0.03]; ozel.eksen = 'x'; }
  return { govde: a, sarjor: sar, surgu: sur, ozel, namlu: [0, 0.047, -0.162], kovan: [0.02, 0.058, -0.035], nisanY: 0.0745, sagEl: [0, -0.04, 0.045], solEl: [-0.012, -0.05, 0.028], sarjorEl: [0, -0.11, 0.05], surguYol: 0.034 };
}

function bicak(ek) { // Hilal: hilal sırtlı tek ağızlı bıçak. Kalın gövde, oluk, taşlanmış parlak ağız; çelik omurga üstüne iki kabza yanağı, üç pim, serçe parmak halkası
  const a = new Parca(), ozel = new Parca(), dis = [], en = []; const N = 14;
  for (let i = 0; i <= N; i++) { const t = i / N; dis.push([0.03 + t * 0.212, 0.0165 + 0.040 * Math.sin(t * 2.25) - 0.012 * t]); en.push(0.0375 * Math.pow(Math.max(0, 1 - t ** 2.6), 0.62) * (1 - 0.10 * Math.sin(t * 3.1416)) + 0.0006); }
  const serit = (u, v, i0 = 0, i1 = N) => { const L = []; for (let i = i0; i <= i1; i++) L.push([dis[i][0], dis[i][1] - en[i] * u]); for (let i = i1; i >= i0; i--) L.push([dis[i][0] - 0.0002, dis[i][1] - en[i] * v - 0.0002]); return L; };
  a.profil('govde', serit(0, 0.62), 0.0092, 0.0017); a.profil('metal', serit(0.5, 1), 0.0056, 0.0026); a.profil('metal', serit(0.93, 1.05), 0.0014, 0.0005);
  for (const x of [-1, 1]) a.profil('ikincil', serit(0.2, 0.36, 2, 9), 0.0012, 0.0004, [], x * 0.0045); // oluk
  for (let i = 0; i < 5; i++) a.kutu('ikincil', 0.036 + i * 0.0068, 0.0392 + i * 0.0068, 0.0150 + i * 0.0025, 0.0203 + i * 0.0025, 0.0098); // başparmak tırtığı
  a.profil('metal', [[0.018, -0.030], [0.028, -0.033], [0.031, -0.014], [0.031, 0.020], [0.027, 0.036], [0.017, 0.031], [0.0155, 0]], 0.021, 0.0045);
  // kabza: parmak yuvalı kıvrım; omurga (metal) yanaklardan kenarlarda görünür
  const K = [[0.018, 0.0155], [-0.01, 0.0185], [-0.045, 0.0185], [-0.078, 0.0145], [-0.098, 0.008], [-0.101, -0.012], [-0.088, -0.0195], [-0.074, -0.0145], [-0.062, -0.0175], [-0.049, -0.0135], [-0.036, -0.0165], [-0.022, -0.0125], [-0.008, -0.0165], [0.018, -0.0145]], kuc = K.map(([f, y]) => [f * 0.985 - 0.0005, y * 0.86 + 0.0002]);
  a.profil('metal', K, 0.0075, 0.0012); for (const x of [-1, 1]) { a.profil('ikincil', kuc, 0.0105, 0.0042, [], x * 0.0082); for (let i = 0; i < 7; i++) a.profil('govde', [[-0.088 + i * 0.0135, -0.008], [-0.0855 + i * 0.0135, -0.008], [-0.0785 + i * 0.0135, 0.0115], [-0.081 + i * 0.0135, 0.0115]], 0.0012, 0.0004, [], x * 0.0133); }
  for (const f of [-0.084, -0.04, 0.006]) a.yan('vurgu', f, 0.002, 0.0031, 0.0282, 0, 10); a.halka('metal', -0.1135, -0.003, 0.0135, 0.0042, 'x', 0, Math.PI * 2, 24);
  if (ek === 'dikenler') { for (const [i, j, h] of [[1, 5, 0.03], [6, 10, 0.024]]) a.profil('ikincil', [[dis[i][0], dis[i][1] - 0.012], [dis[j][0], dis[j][1] - 0.012], [dis[i][0] + (dis[j][0] - dis[i][0]) * 0.15, Math.max(dis[i][1], dis[j][1]) + h]], 0.006, 0.0022); a.profil('vurgu', dis.slice(1, 13).map(([f, y]) => [f, y - 0.011]).concat(dis.slice(1, 13).reverse().map(([f, y]) => [f, y - 0.0145])), 0.0098, 0.0003); a.profil('ikincil', [[-0.12, 0.012], [-0.1, 0.02], [-0.16, 0.04]], 0.008, 0.003); }
  else if (ek === 'halka') { const g = new THREE.TorusGeometry(0.026, 0.0014, 6, 32); g.rotateX(0.4); ozel.ekle('vurgu', g); ozel.konum = [0, 0.003, -0.03]; } else if (ek === 'kakma') { for (const t of [3, 7]) a.kutu('metal', dis[t][0], dis[t][0] + 0.004, dis[t][1] - 0.03, dis[t][1] - 0.002, 0.0098); }
  else if (ek === 'disli') { const g = new THREE.TorusGeometry(0.011, 0.0035, 4, 9); g.rotateY(Math.PI / 2); ozel.ekle('metal', g); ozel.konum = [0.016, 0.003, -0.029]; ozel.eksen = 'x'; }
  return { govde: a, sarjor: new Parca(), surgu: new Parca(), ozel, namlu: [0, 0.03, -0.24], kovan: [0, 0, 0], nisanY: 0.05, sagEl: [0, 0.002, 0.034], solEl: null, sarjorEl: null, surguYol: 0 };
}

// Eski üç silahın yeni alanları
const ESKI = { tufek: { tut: 'uzun', noktali: true, sarjorYol: [0, -0.32, 0.04] }, tabanca: { tut: 'kisa', sarjorYol: [0, -0.32, 0.04] }, bicak: { tut: 'bicak' } };
const URET = { tufek, tabanca, bicak }, onb = new Map();
export function silahModeli(ad, skinId) {
  const k = ad + ':' + skinId; if (onb.has(k)) return onb.get(k);
  const s = skinBul(skinId), mal = skinMalzemeleri(s), G = new THREE.Group(), v = { ad, skin: s }; let m, uv = [1, 0, 0];
  if (URET[ad]) m = { ...ESKI[ad], ...URET[ad](s.ek) };
  else { m = MODELLER[ad](); m.ozel = new Parca(); ekUygula(s.ek, m, m.ozel); if (s.desen !== 'duz') { const i = Object.keys(MODELLER).indexOf(ad); uv = [1 + 0.4 * (1 - Math.min(1, m.k.ek)), (i * 0.37) % 1, 0]; } } // desen: küçük silahta sıklaşır, her silah dokunun başka yerine düşer
  m.doner ||= new Parca();
  for (const b of ['govde', 'sarjor', 'surgu', 'ozel', 'doner']) { v[b] = m[b].grup(mal, uv); if (m[b].konum) v[b].position.set(...m[b].konum); v[b].userData.eksen = m[b].eksen || 'z'; G.add(v[b]); }
  if (m.donerYer) v.doner.position.set(...m.donerYer);
  v.donerYer = m.donerYer || [0, 0, 0]; v.sarjorYer = m.sarjorYer || [0, 0, 0]; v.sarjor.position.set(...v.sarjorYer); if (m.sarjorTur === 'fisek') v.sarjor.visible = false;
  Object.assign(v, { kok: G, isi: mal.isi, namlu: new THREE.Vector3(...m.namlu), kovan: new THREE.Vector3(...m.kovan) }); for (const a of ['nisanY', 'sagEl', 'solEl', 'sarjorEl', 'surguYol', 'tut', 'solTut', 'noktali', 'sarjorYol', 'sarjorTur', 'surguTur', 'surguMil', 'solSurgu', 'donerEksen', 'donerKip', 'donerAdim', 'donerAci', 'donerSarjor', 'dolumDoner']) v[a] = m[a];
  v.sarjorYol ||= [0, -0.32, 0.04]; if (m.donerAci) v.doner.rotation.x = m.donerAci[0]; onb.set(k, v); return v;
}

// Canlandırma sonrası parçaları yerine koyar (önizleme, siluet, yerdeki model)
export function modelSifirla(m) { m.sarjor.position.set(...m.sarjorYer); m.sarjor.rotation.set(0, 0, 0); m.sarjor.visible = m.sarjorTur !== 'fisek'; m.surgu.position.set(0, 0, 0); m.surgu.rotation.set(0, 0, 0); m.doner.position.set(...m.donerYer); m.doner.rotation.set(m.donerAci ? m.donerAci[0] : 0, 0, 0); return m; }

// Yerdeki silah: tek örgü, köşe renkli, tek çizim. Görünüm deseninin ortalama rengi kullanılır.
const ORT = { duz: null, oksit: '#6a9f86', gece: '#26367c', cini: '#8fc6c8', obsidyen: '#2a2233' }, yerOnb = new Map(); let yerM = null;
export function yerModeli(ad, skinId) {
  const k = ad + ':' + skinId; if (yerOnb.has(k)) return new THREE.Mesh(yerOnb.get(k), yerM);
  const g = birlesik(silahModeli(ad, skinId)); g.computeBoundingBox(); const o = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-o.x, -o.y, -o.z); g.rotateZ(Math.PI / 2 - 0.08); g.computeBoundingSphere(); yerOnb.set(k, g); return new THREE.Mesh(g, yerM);
}
function birlesik(m) { // bütün parçalar tek köşe renkli örgüde
  yerM ||= new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.05 }); modelSifirla(m); const l = [], c = new THREE.Color(), R = m.skin.renk; m.kok.updateMatrixWorld(true); const ters = m.kok.matrixWorld.clone().invert();
  m.kok.traverse((q) => { if (!q.isMesh || !q.userData.yuva || q.parent === m.sarjor && !m.sarjor.visible) return; const g = q.geometry.clone().applyMatrix4(q.matrixWorld.clone().premultiply(ters)), n = g.attributes.position.count, r = new Float32Array(n * 3), y = q.userData.yuva; c.set(y === 'govde' ? ORT[m.skin.desen] || R.govde : R[y] || R.metal); for (let i = 0; i < n; i++) c.toArray(r, i * 3); g.setAttribute('color', new THREE.BufferAttribute(r, 3)); g.deleteAttribute('uv'); l.push(g); });
  return mergeGeometries(l);
}

// Karakterin elindeki gerçek silah: orijin kabza, namlu -z. Döner {ag, dayanak}
const elOnb = new Map();
export function dunyaSilahi(ad, skinId) {
  const k = ad + ':' + skinId; if (!elOnb.has(k)) { const m = silahModeli(ad, skinId), g = birlesik(m).translate(...m.sagEl.map((q) => -q)); g.computeBoundingSphere(); elOnb.set(k, { g, d: m.solEl ? m.solEl.map((q, i) => q - m.sagEl[i]) : undefined }); }
  const q = elOnb.get(k); return { ag: new THREE.Mesh(q.g, yerM), dayanak: q.d };
}
// Dünyadaki karakterin elindeki silah: aynı profil, tek örgü (köşe renkli)
export function hafifSilah() {
  const p = new Parca(); p.profil('a', [[-0.085, 0.012], [0.015, -0.024], [0.2, -0.01], [0.48, 0.006], [0.48, 0.07], [0.19, 0.086], [-0.1, 0.07]], 0.044, 0.004); p.profil('a', [[-0.32, 0.066], [-0.1, 0.06], [-0.12, 0.02], [-0.3, -0.055]], 0.032, 0.004); p.profil('a', [[-0.062, -0.012], [-0.012, -0.018], [-0.036, -0.12], [-0.088, -0.112]], 0.032, 0.004); p.profil('a', [[0.042, -0.02], [0.106, -0.02], [0.14, -0.158], [0.078, -0.178]], 0.026, 0.003); p.boru('a', 0.47, 0.64, 0.045, 0.014, 0.014, 0, 8); p.kutu('a', 0.03, 0.085, 0.088, 0.14, 0.03);
  return mergeGeometries(p.y.a);
}
export { Parca };
