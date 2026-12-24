// Görünüm desenleri (canvas). Doku silahın yan yüzünü boydan boya kaplar: 1024 px = 0,9 m.
import * as THREE from 'three';
import { rastgele } from '../sim/rastgele.js';
const EN = 1024, BOY = 512;
const tuval = () => { const c = document.createElement('canvas'); c.width = EN; c.height = BOY; return [c, c.getContext('2d')]; };
const gren = (g, r, n, a, k = 1.6) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,' + a + ')' : 'rgba(255,255,255,' + a + ')'; g.fillRect(r() * EN, r() * BOY, k, k); } };
const cizik = (g, r, n, renk) => { g.strokeStyle = renk; for (let i = 0; i < n; i++) { const x = r() * EN, y = r() * BOY, u = 8 + r() * 40; g.lineWidth = 0.5 + r() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + u, y + (r() - 0.5) * 12); g.stroke(); } };

const DESEN = {
  duz(g, r) { // gözlemevi donanımı: grafit gövde, fildişi hat, pirinç derece cetveli
    const k = g.createLinearGradient(0, 0, 0, BOY); k.addColorStop(0, '#565d63'); k.addColorStop(0.5, '#3f464c'); k.addColorStop(1, '#2c3237'); g.fillStyle = k; g.fillRect(0, 0, EN, BOY);
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1; for (let y = 0; y < BOY; y += 3) { g.beginPath(); g.moveTo(0, y + r()); g.lineTo(EN, y + r()); g.stroke(); }
    g.strokeStyle = 'rgba(12,15,18,.6)'; g.lineWidth = 2; for (const x of [150, 330, 560, 760, 900]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, BOY); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1; for (const x of [152, 332, 562, 762, 902]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26, BOY); g.stroke(); }
    g.fillStyle = '#d8cfb8'; g.fillRect(0, 226, EN, 7); g.fillStyle = '#c0914a'; for (let x = 0; x < EN; x += 8) g.fillRect(x, 236, 1.6, x % 40 ? 5 : 11);
    gren(g, r, 7000, 0.045); cizik(g, r, 70, 'rgba(220,226,230,.10)'); g.fillStyle = 'rgba(224,216,196,.85)'; g.font = '700 15px "Trebuchet MS",sans-serif'; g.fillText('RSTH · 09', 392, 268); for (let i = 0; i < 4; i++) g.fillRect(490 + i * 9, 257, 4, 12);
  },
  oksit(g, r) {
    g.fillStyle = '#a8683a'; g.fillRect(0, 0, EN, BOY);
    for (let i = 0; i < 420; i++) { const x = r() * EN, y = r() * BOY, q = 10 + r() * 56, k = g.createRadialGradient(x, y, 0, x, y, q), c = ['94,176,150', '64,140,126', '140,206,178', '196,122,66'][(r() * 4) | 0]; k.addColorStop(0, 'rgba(' + c + ',' + (0.35 + r() * 0.4) + ')'); k.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 130; i++) { const x = r() * EN, u = 30 + r() * 120, y = r() * BOY; g.fillStyle = 'rgba(' + (r() < 0.5 ? '170,226,200' : '58,104,92') + ',.2)'; g.fillRect(x, y, 1 + r() * 4, u); }
    g.strokeStyle = 'rgba(48,30,18,.55)'; g.lineWidth = 2; for (let x = 60; x < EN; x += 120) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, BOY); g.stroke(); for (let y = 16; y < BOY; y += 30) { g.fillStyle = '#e0a45e'; g.beginPath(); g.arc(x - 9, y, 3.2, 0, 7); g.fill(); g.fillStyle = 'rgba(40,24,14,.6)'; g.beginPath(); g.arc(x - 8, y + 1.4, 3.2, 0.2, 2.6); g.stroke(); } }
    gren(g, r, 8000, 0.08);
  },
  gece(g, r) {
    const k = g.createLinearGradient(0, 0, EN, BOY); k.addColorStop(0, '#101a44'); k.addColorStop(0.5, '#1c2c6b'); k.addColorStop(1, '#2a1d5a'); g.fillStyle = k; g.fillRect(0, 0, EN, BOY);
    for (let i = 0; i < 60; i++) { const x = r() * EN, y = BOY * 0.5 + Math.sin(x / 150) * 80 + (r() - 0.5) * 190, q = 30 + r() * 90, n = g.createRadialGradient(x, y, 0, x, y, q), c = ['92,120,230', '150,86,200', '64,160,214'][(r() * 3) | 0]; n.addColorStop(0, 'rgba(' + c + ',.22)'); n.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = n; g.fillRect(x - q, y - q, q * 2, q * 2); }
    g.strokeStyle = 'rgba(214,186,120,.5)'; g.lineWidth = 1.4; for (let i = 1; i < 9; i++) { g.beginPath(); g.arc(520, 700, 150 + i * 62, 0, 7); g.stroke(); } for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; g.beginPath(); g.moveTo(520 + Math.cos(a) * 180, 700 + Math.sin(a) * 180); g.lineTo(520 + Math.cos(a) * 760, 700 + Math.sin(a) * 760); g.globalAlpha = 0.35; g.stroke(); g.globalAlpha = 1; } gren(g, r, 1200, 0.05);
  },
  cini(g, r) {
    const a = 64; g.fillStyle = '#eef0e6'; g.fillRect(0, 0, EN, BOY);
    for (let y = 0; y < BOY; y += a) for (let x = 0; x < EN; x += a) {
      g.save(); g.translate(x + a / 2, y + a / 2); g.fillStyle = '#1d5f9c'; const yil = (R, n, q) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const f = i / n * Math.PI, d = i % 2 ? R * q : R; g.lineTo(Math.cos(f) * d, Math.sin(f) * d); } g.closePath(); g.fill(); };
      yil(31, 8, 0.72); g.fillStyle = '#2fb9b6'; yil(25, 8, 0.74); g.fillStyle = '#f5f3e6'; yil(16, 8, 0.6); g.fillStyle = '#c7502f'; g.beginPath(); g.arc(0, 0, 4.6, 0, 7); g.fill(); g.fillStyle = '#2fb9b6'; for (const [u, v] of [[-32, -32], [32, -32], [-32, 32], [32, 32]]) { g.beginPath(); g.arc(u, v, 11, 0, 7); g.fill(); } g.strokeStyle = '#1d5f9c'; g.lineWidth = 2; for (const [u, v] of [[-32, -32], [32, -32], [-32, 32], [32, 32]]) { g.beginPath(); g.arc(u, v, 15, 0, 7); g.stroke(); }
      const t = r(); g.fillStyle = t < 0.5 ? 'rgba(0,30,50,' + t * 0.16 + ')' : 'rgba(255,255,255,' + (t - 0.5) * 0.2 + ')'; g.fillRect(-32, -32, a, a); g.strokeStyle = 'rgba(120,104,76,.75)'; g.lineWidth = 1.6; g.strokeRect(-32, -32, a, a); g.restore();
    }
    g.strokeStyle = 'rgba(70,64,50,.35)'; g.lineWidth = 0.7; for (let i = 0; i < 36; i++) { let x = r() * EN, y = r() * BOY; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
  },
  obsidyen(g, r) {
    g.fillStyle = '#15121a'; g.fillRect(0, 0, EN, BOY);
    for (let i = 0; i < 360; i++) { const x = r() * EN, y = r() * BOY, q = 20 + r() * 70, f = r() * 6.28, t = 14 + r() * 34; g.fillStyle = 'rgba(' + [t + 8, t, t + 14].map(Math.round) + ',.6)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(f) * q, y + Math.sin(f) * q); g.lineTo(x + Math.cos(f + 0.7) * q * 0.7, y + Math.sin(f + 0.7) * q * 0.7); g.closePath(); g.fill(); g.strokeStyle = 'rgba(150,130,170,.13)'; g.lineWidth = 0.8; g.stroke(); }
  },
};
const ISIMA = {
  yildiz(g, r) { for (let i = 0; i < 520; i++) { g.fillStyle = 'rgba(200,222,255,' + (0.25 + r() * 0.7) + ')'; const s = r() < 0.08 ? 2.4 : 0.6 + r(); g.beginPath(); g.arc(r() * EN, r() * BOY, s, 0, 7); g.fill(); } g.strokeStyle = 'rgba(150,196,255,.75)'; g.lineWidth = 1.5; for (let k = 0; k < 17; k++) { let x = 30 + r() * (EN - 60), y = 90 + r() * 330; const n = 4 + ((r() * 4) | 0), p = [[x, y]]; for (let i = 0; i < n; i++) { const a = r() * 6.28, u = 24 + r() * 42; x += Math.cos(a) * u; y += Math.sin(a) * u * 0.7; p.push([x, y]); } g.beginPath(); p.forEach((q) => g.lineTo(...q)); g.stroke(); for (const q of p) { g.fillStyle = '#fff'; g.beginPath(); g.arc(...q, 3.4, 0, 7); g.fill(); } } },
  damar(g, r) {
    const kol = (x, y, a, w, n) => { g.strokeStyle = 'rgba(255,255,255,' + Math.min(1, 0.45 + w / 5) + ')'; for (let i = 0; i < n; i++) { const u = 14 + r() * 26, b = a + (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.55), X = x + Math.cos(b) * u, Y = y + Math.sin(b) * u; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (r() < 0.3 && w > 1.2) kol(X, Y, b + (r() < 0.5 ? 1 : -1) * 0.9, w * 0.55, 3 + ((r() * 4) | 0)); x = X; y = Y; w *= 0.985; } };
    g.shadowColor = '#fff'; g.shadowBlur = 7; for (const [x, y, a] of [[0, 250, 0], [0, 214, 0.05], [240, 330, 0.1], [520, 236, -0.03], [300, 180, 0], [380, 420, -1.3], [470, 440, -1.5], [120, 300, 0.1]]) kol(x, y, a, 3.4, 26);
  },
};
const onb = new Map();
function doku(tur, ad) {
  const k = tur + ad; if (onb.has(k)) return onb.get(k); const [c, g] = tuval(); if (tur === 'i') { g.fillStyle = '#000'; g.fillRect(0, 0, EN, BOY); } (tur === 'd' ? DESEN : ISIMA)[ad](g, rastgele(ad.length * 977 + ad.charCodeAt(0)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; onb.set(k, t); return t;
}
export const zamanU = { value: 0 }, atisU = { value: 0 }; // atisU: ateş edince ışıma parlar

const seti = new Map();
export function skinMalzemeleri(s) {
  if (seti.has(s.id)) return seti.get(s.id);
  const canli = (m, i) => { // hareketli ışıma
    const kip = { nabiz: 1, akis: 2, kirp: 3 }[i.kip]; m.customProgramCacheKey = () => 'isima' + kip;
    m.onBeforeCompile = (p) => {
      p.uniforms.uZ = zamanU; p.uniforms.uA = atisU; p.uniforms.uH = { value: i.hiz };
      p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position;');
      p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform float uZ, uA, uH;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float d;' + (kip === 3
        ? 'vec2 q=floor(vK.zy*46.); float f=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5); d=.35+.9*pow(.5+.5*sin(uZ*uH*(.6+f)+f*40.),3.)+.5*smoothstep(.75,1.,sin(vK.z*7.+uZ*1.1));'
        : 'float a=.5+.5*sin(vK.z*13.+uZ*uH); float b=pow(max(0.,sin(uZ*uH*.62)),6.); d=.28+.85*pow(a,3.)+.75*b;') + ' totalEmissiveRadiance *= d + uA*1.8; }');
    }; return m;
  };
  const S = (o) => new THREE.MeshStandardMaterial(o), R = s.renk, i = s.isima, d = doku('d', s.desen);
  const g = S({ color: R.govde, map: d, metalness: s.metal, roughness: s.puruz });
  if (i) { g.emissive.set(i.renk); g.emissiveMap = doku('i', i.desen); g.emissiveIntensity = i.guc; canli(g, i); }
  const v = S({ color: R.vurgu, metalness: 0.3, roughness: 0.35 }); if (i) { v.emissive.set(i.renk); v.emissiveIntensity = i.guc * 0.7; canli(v, i); }
  const set = { govde: g, ikincil: S({ color: R.ikincil, metalness: 0.2, roughness: 0.68 }), metal: S({ color: R.metal, metalness: 0.88, roughness: 0.34 }), vurgu: v, isi: S({ color: R.metal, metalness: 0.75, roughness: 0.45, emissive: '#ff4a12', emissiveIntensity: 0 }) }; seti.set(s.id, set); return set;
}
