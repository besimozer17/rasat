// Silahın KENDİ modelinden yan siluet (alım menüsü, HUD, leş satırı). Bir kez çizilir, veri adresi olarak saklanır.
import * as THREE from 'three';
import { silahModeli, modelSifirla } from './silah-model.js';
import { SILAHLAR } from '../sim/silah-veri.js';
const EN = 384, BOY = 150, onb = new Map(); let r = null, sahne, kam, hedef, malz;
export const siluetKur = (cizici) => { r = cizici; };
function hazirla() {
  sahne = new THREE.Scene(); kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10); kam.position.set(-2, 0, 0); kam.up.set(0, 1, 0); kam.lookAt(0, 0, 0); hedef = new THREE.WebGLRenderTarget(EN * 2, BOY * 2, { samples: 4 });
  const ton = { govde: 0.86, ikincil: 0.6, metal: 0.74, vurgu: 1, isi: 0.7 }; malz = Object.fromEntries(Object.entries(ton).map(([k, t]) => [k, new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: { t: { value: t } }, vertexShader: 'varying vec3 n; void main(){ n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; uniform float t; void main(){ vec3 q=normalize(n); float l=.52+.34*q.y+.28*abs(q.x)-.10*q.z; gl_FragColor=vec4(vec3(clamp(l*t+.08,0.,1.)),1.); }' })]));
}
// {url, oran}: namlu sağa bakar; kırpılmış
export function siluet(ad) {
  if (onb.has(ad)) return onb.get(ad); if (!r || !SILAHLAR[ad]) return { url: '', oran: 2.5 }; if (!sahne) hazirla();
  const m = modelSifirla(silahModeli(ad, 'nobetci')), G = new THREE.Group(); m.kok.updateMatrixWorld(true); const ters = m.kok.matrixWorld.clone().invert();
  m.kok.traverse((q) => { if (!q.isMesh || !q.userData.yuva || (q.parent === m.sarjor && m.sarjorTur === 'fisek')) return; const k = new THREE.Mesh(q.geometry, malz[q.userData.yuva]); k.matrixAutoUpdate = false; k.matrix.copy(q.matrixWorld).premultiply(ters); G.add(k); });
  sahne.add(G); sahne.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(G), e = b.max.z - b.min.z, h = b.max.y - b.min.y, cz = (b.max.z + b.min.z) / 2, cy = (b.max.y + b.min.y) / 2, pay = 1.02, y = Math.max(h, e * BOY / EN) * pay / 2, x = y * EN / BOY; Object.assign(kam, { left: -x, right: x, top: y, bottom: -y }); kam.position.set(-3, cy, cz); kam.updateProjectionMatrix(); // soldan bakış: -z (namlu) sola; aşağıda çevrilir
  const eskiH = r.getRenderTarget(), eskiR = new THREE.Color(), eskiA = r.getClearAlpha(), oto = r.info.autoReset; r.getClearColor(eskiR); r.setRenderTarget(hedef); r.setClearColor(0x000000, 0); r.clear(); r.render(sahne, kam); const W = EN * 2, H = BOY * 2, p = new Uint8Array(W * H * 4); r.readRenderTargetPixels(hedef, 0, 0, W, H, p); r.setRenderTarget(eskiH); r.setClearColor(eskiR, eskiA); r.info.autoReset = oto; sahne.remove(G);
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (p[(j * W + i) * 4 + 3] > 20) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  const w = Math.max(1, x1 - x0 + 1), g = Math.max(1, y1 - y0 + 1), c = document.createElement('canvas'); c.width = w; c.height = g; const q = c.getContext('2d'), d = q.createImageData(w, g); for (let j = 0; j < g; j++) for (let i = 0; i < w; i++) { const s = ((y1 - j) * W + x1 - i) * 4, t = (j * w + i) * 4, A = p[s + 3]; for (let k = 0; k < 3; k++) d.data[t + k] = A ? Math.min(255, p[s + k] * 255 / A) : 0; d.data[t + 3] = A; } q.putImageData(d, 0, 0);
  const s = { url: c.toDataURL('image/png'), oran: w / g }; onb.set(ad, s); return s;
}
// Açılışta takılma olmasın diye her çağrıda bir silah hazırlar; bitince false
export function siluetSiradaki() { for (const a of Object.keys(SILAHLAR)) if (!onb.has(a)) { siluet(a); return true; } return false; }
// Tek renk simge (rengi CSS verir)
export const silahSimge = (ad, sinif = '') => { const s = siluet(ad); return '<i class="sl ' + sinif + '" style="--m:url(' + s.url + ');--o:' + s.oran.toFixed(3) + '"></i>'; };
