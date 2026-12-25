// Parlama (bloom): çizilmiş karenin çok parlak yerleri çeyrek çözünürlükte bulanıklaşıp üstüne eklenir. Ekran yumuşatması (MSAA) bozulmaz: ana çizim yine doğrudan tuvale.
// Yalnız parlak bir efekt varken çalışır; gücü yumuşak açılıp kapanır (gök ve duvarlar birden parlamaz).
import * as THREE from 'three';
const V = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const SEC = /* glsl */`varying vec2 u;uniform sampler2D a;uniform vec2 e;
vec3 al(vec2 p){vec3 c=texture2D(a,p).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),d=(m-n)/max(m,.001);float k=smoothstep(.74,1.,m)*mix(smoothstep(.94,1.,n),1.,smoothstep(.10,.42,d));return c*k;}
void main(){gl_FragColor=vec4((al(u+e*vec2(-1.,-1.))+al(u+e*vec2(1.,-1.))+al(u+e*vec2(-1.,1.))+al(u+e))*.25,1.);}`;
const BUL = /* glsl */`varying vec2 u;uniform sampler2D a;uniform vec2 e;
void main(){vec3 c=texture2D(a,u).rgb*.2270;c+=(texture2D(a,u+e*1.3846).rgb+texture2D(a,u-e*1.3846).rgb)*.3162;c+=(texture2D(a,u+e*3.2308).rgb+texture2D(a,u-e*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
const KAT = 'varying vec2 u;uniform sampler2D a,b;uniform float k;void main(){vec3 c=texture2D(a,u).rgb*.32+texture2D(b,u).rgb*.62;gl_FragColor=vec4(min(c*k,vec3(1.)),1.);}';

export class Parlama {
  constructor() { this.acik = true; this.guc = 0; this.kam = new THREE.Camera(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = (f, u, ek = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...ek });
    this.sec = m(SEC, { a: { value: null }, e: { value: new THREE.Vector2() } }); this.bul = m(BUL, { a: { value: null }, e: { value: new THREE.Vector2() } });
    this.kat = m(KAT, { a: { value: null }, b: { value: null }, k: { value: 1 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor }); // ekran karışımı: beyaza taşmaz
    this.ag = new THREE.Mesh(g, this.sec); this.ag.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.ag); this.s.matrixWorldAutoUpdate = false;
    const h = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.UnsignedByteType }); this.h = [h(), h(), h(), h()]; this.w = 0; }
  gec(r, mal, hedef) { this.ag.material = mal; r.setRenderTarget(hedef); r.render(this.s, this.kam); }
  bulanik(r, x, y, kay = x.texture) { const u = this.bul.uniforms; u.a.value = kay; u.e.value.set(1 / x.width, 0); this.gec(r, this.bul, y); u.a.value = y.texture; u.e.value.set(0, 1 / x.height); this.gec(r, this.bul, x); }
  // Isınma: üç programı derletir, ara dokuları gerçek boyda açar (ilk efektte takılma olmasın)
  isit(r, motor) { const g = this.guc; this.guc = 1; try { this.ciz(r, motor, 0); } finally { this.guc = g; } }
  // motor: EfektMotoru (karenin kopyasını o tutar). dt ile güç yumuşar.
  ciz(r, motor, dt = 1 / 60) {
    const var_ = motor.hazir && motor.etkiler.some((e) => !e.kimlik.endsWith('_durum')); this.guc += ((this.acik && motor.kalite !== 'dusuk' && var_ ? 1 : 0) - this.guc) * Math.min(1, dt * 7); if (this.guc < 0.02) return;
    motor.arkaKopya(r, true); const t = motor.arkaU.value, W = t.image.width, H = t.image.height; if (this.w !== W || this.b !== H) { this.w = W; this.b = H; this.h.forEach((h, i) => { const q = i < 2 ? 4 : 10; h.setSize(Math.max(2, W / q | 0), Math.max(2, H / q | 0)); }); }
    const eski = r.getRenderTarget(), oto = r.autoClear, gol = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; const [a, b, c, d] = this.h;
    this.sec.uniforms.a.value = t; this.sec.uniforms.e.value.set(1 / W, 1 / H); this.gec(r, this.sec, a); this.bulanik(r, a, b); this.bulanik(r, c, d, a.texture); this.bulanik(r, c, d);
    const u = this.kat.uniforms; u.a.value = a.texture; u.b.value = c.texture; u.k.value = this.guc; this.gec(r, this.kat, eski); r.autoClear = oto; r.shadowMap.autoUpdate = gol;
  }
}
export const parlama = new Parlama();
