// Gölge görünümü: uzağa konan dumanı (Eşik E) ve mezarı (Yas X) hedeflerken harita yarı saydam çizilir; duvar arkasındaki işaretçi, kat ve zemin seçilir.
// Yalnız harita saydamlaşır. Rakipler bu görünümde sıkı görüş hattıyla gizlenir (ana.js): duvar arkasını ele vermez.
import * as THREE from 'three';
const MALZ = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vP; varying vec3 vN; void main() { mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = m * instanceMatrix;
    #endif
    vec4 p = m * vec4(position, 1.0); vP = p.xyz; vN = normalize(mat3(m) * normal); gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `varying vec3 vP; varying vec3 vN; void main() { vec3 n = normalize(vN); float yer = smoothstep(0.5, 0.8, abs(n.y)), u = distance(cameraPosition, vP);
    vec2 q = yer > 0.5 ? vP.xz * 0.5 : vec2(abs(n.x) > abs(n.z) ? vP.z : vP.x, vP.y) * vec2(0.5, 1.0); vec2 f = abs(fract(q - 0.5) - 0.5) / max(fwidth(q), 1e-4); float c = 1.0 - min(min(f.x, f.y), 1.0);
    vec3 r = mix(vec3(0.50, 0.42, 0.95), vec3(0.20, 0.75, 0.80), yer); float a = mix(0.07, 0.16, yer) + c * mix(0.16, 0.30, yer) * exp(-u / 45.0); gl_FragColor = vec4(r, a); }`,
});
export class GolgeGorunum {
  constructor() { this.acik = false; this.l = []; }
  sec(a, harita) {
    if (a === this.acik && (!a || harita === this.h)) return; for (const [m, z, g] of this.l) { m.material = z; m.castShadow = g; } this.l = []; this.acik = a; this.h = harita; if (!a) return;
    harita.traverse((m) => { if (m.isMesh && m.visible) { this.l.push([m, m.material, m.castShadow]); m.material = MALZ; } });
  }
}
