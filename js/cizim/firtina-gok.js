// Yıldıray'ın Fırtınası sürerken göğün kararması: gerçek göğün önünde koyu bulut kubbesi, kısılan güneş ve ortam ışığı, koyulaşan sis; her yıldırımda kısa aydınlanma.
// Işıklar temadan (sahne.tema) her kare yeniden hesaplanır; fırtına bitince tam eski değerine döner. Karanlık ölçülüdür: oyuncular görünür kalır.
import * as THREE from 'three';
import { SIS } from './gokyuzu.js';
const KOYU = new THREE.Color('#2b2840'), AK = new THREE.Color('#cfc4ff'), kis = (x) => Math.max(0, Math.min(1, x));
let cakim = 0; export const gokCak = (g) => { cakim = Math.max(cakim, g); };
const VS = 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const FS = `varying vec3 d; uniform float z,k,c;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 v=normalize(d); vec2 p=v.xz/(max(v.y,0.)+.22)*1.25+z*vec2(.05,.03); float b=n(p)*.5+n(p*2.1+z*.06)*.3+n(p*4.6)*.2;
 vec3 r=mix(vec3(.050,.045,.085),vec3(.21,.20,.29),smoothstep(.28,.78,b)); r=mix(vec3(.17,.165,.24),r,smoothstep(0.,.30,v.y)); r+=vec3(.62,.55,1.)*c*(.15+.85*smoothstep(.35,.7,b))*.75; gl_FragColor=vec4(r,k*smoothstep(-.12,.02,v.y)); }`;
export class FirtinaGok {
  constructor(sahne) { this.s = sahne; this.k = 0; this.z = 0; this.kubbe = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: { z: { value: 0 }, k: { value: 0 }, c: { value: 0 } }, vertexShader: VS, fragmentShader: FS })); this.kubbe.frustumCulled = false; this.kubbe.renderOrder = -20; this.kubbe.visible = false; sahne.dunya.add(this.kubbe); }
  guncelle(dt, kam, acik) {
    this.k = acik ? Math.min(1, this.k + dt / 0.8) : Math.max(0, this.k - dt / 1.2); cakim *= Math.exp(-dt * 8); const k = this.k * this.k * (3 - 2 * this.k), c = k > 0 ? kis(cakim) : 0;
    if (k <= 0 && !this.acik) return; this.acik = k > 0; this.kubbe.visible = this.acik; this.z += dt; const u = this.kubbe.material.uniforms; u.z.value = this.z; u.k.value = k * 0.97; u.c.value = c; this.kubbe.position.copy(kam.position);
    const s = this.s, t = s.tema; s.gunes.intensity = t.isik[1] * (1 - 0.72 * k) + 1.3 * c * k; s.yari.intensity = t.yari[2] * (1 - 0.36 * k) + 1.1 * c * k; s.onIsik.intensity = t.onIsik[1] * (1 - 0.6 * k) + 1.2 * c * k; s.onYari.intensity = t.onYari[2] * (1 - 0.3 * k) + 0.7 * c * k;
    s.dunya.fog.color.copy(SIS).lerp(KOYU, 0.62 * k).lerp(AK, 0.22 * c * k);
  }
}
