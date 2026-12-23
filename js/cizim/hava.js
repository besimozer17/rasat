// Hava: çiseleyen yağmur (tek çizim, GPU'da döner), fener haleleri, uzak şimşek ışığı.
import * as THREE from 'three';
import { HAVA_Z } from './dokular.js';
export class Hava {
  constructor(sahne, dunya, isiklar, gokGurle) {
    this.s = sahne; this.d = dunya; this.gurle = gokGurle; this.sonraki = 14; this.sim = 0; const n = 520, B = 22, H = 12, p = new Float32Array(n * 6), a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = Math.random() * B, y = Math.random() * H, z = Math.random() * B; p.set([x, y, z, x, y, z], i * 6); a[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uc', new THREE.BufferAttribute(a, 1));
    this.y = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { z: HAVA_Z, k: { value: new THREE.Vector3() }, g: { value: 1 } }, vertexShader: 'attribute float uc; uniform float z; uniform vec3 k; varying float v; void main(){ vec3 B=vec3(22.,12.,22.), h=vec3(1.6,-11.,.9); vec3 p=mod(position+h*z-k,B)-B*.5; float u=length(p.xz); p+=k-h*.028*uc; v=(1.-smoothstep(7.,11.,u))*smoothstep(.6,2.,u)*(.4+.6*uc); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying float v; uniform float g; void main(){ gl_FragColor=vec4(.74,.80,.86,v*.26*g); }' })); this.y.frustumCulled = false; this.y.renderOrder = 12; sahne.dunya.add(this.y);
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(isiklar.flat(), 3));
    this.hale = new THREE.Points(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { b: { value: 700 } }, vertexShader: 'uniform float b; varying float f; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); f=1.-smoothstep(25.,75.,-p.z); p.z+=.35; gl_Position=projectionMatrix*p; gl_PointSize=min(420.,b*1.5/max(.3,-p.z)); }', fragmentShader: 'varying float f; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-d); gl_FragColor=vec4(vec3(1.,.62,.26)*(a*a*.34+pow(a,7.)*.6)*f,1.); }' })); this.hale.frustumCulled = false; this.hale.renderOrder = 11; sahne.dunya.add(this.hale); this.kap = 1; this.t = 0;
  }
  guncelle(dt, kam, acik, boyPx) {
    HAVA_Z.value += dt; this.y.visible = acik; const u = this.y.material.uniforms; u.k.value.copy(kam.position); this.hale.material.uniforms.b.value = boyPx * 0.75;
    if ((this.t += dt) > 0.2) { this.t = 0; this.ust = this.d.isin(kam.position.x, kam.position.y, kam.position.z, 0, 1, 0, 30) ? 0.25 : 1; } u.g.value += ((this.ust ?? 1) - u.g.value) * Math.min(1, dt * 5);
    if ((this.sonraki -= dt) < 0) { this.sonraki = 28 + Math.random() * 40; this.sim = 0.5; this.gurleT = 1.6 + Math.random() * 2.2; } if (this.gurleT > 0 && (this.gurleT -= dt) <= 0) this.gurle(); this.sim *= Math.exp(-dt * 3.2); this.s.kure.material.uniforms.sim.value = this.sim;
  }
}
