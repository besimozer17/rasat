// Gökyüzü bir kez dokuya çizilir (kare başına bedeli yok); deniz ucuz bir gölgelendiricidir.
import * as THREE from 'three';
export const GUNES = new THREE.Vector3(-0.66, 0.6, 0.5).normalize();
export const SIS = new THREE.Color('#93a1aa');

export function gokyuzu(renderer) {
  const rt = new THREE.WebGLRenderTarget(2048, 1024, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const m = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, uniforms: { g: { value: GUNES } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 g;
      float h(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*n(p); p=p*2.07+vec3(3.1,1.7,5.3); a*=.5; } return s; }
      void main(){
        float a=(v.x-.5)*6.2831853, e=(v.y-.5)*3.14159265; vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
        float y=max(d.y,0.), s=max(dot(d,g),0.);
        // fırtına tavanı: koyu ana kütle, altı aydınlık kenarlar, ufukta soluk açıklık
        vec3 q=d/(y+.13); float b=fb(vec3(q.xz*.55,1.3)), b2=fb(vec3(q.xz*1.5+b*1.6,4.1)), ay=fb(vec3(q.xz*.55+g.xz*.2,1.3));
        float m=b*.62+b2*.38; vec3 c=mix(vec3(.185,.215,.262),vec3(.47,.52,.565),smoothstep(.36,.68,m)); c+=vec3(.20,.195,.18)*smoothstep(.02,.16,b-ay)*smoothstep(.35,.6,m);
        c=mix(c,vec3(.62,.665,.685),(1.-smoothstep(.0,.30,y+b2*.10-.04))*.94);
        c=mix(c,vec3(.80,.81,.78),exp(-pow((y-.045)*26.,2.))*.55*(.5+b));
        float yag=smoothstep(.45,.75,n(vec3(a*3.2,1.,7.)))*(1.-smoothstep(.0,.34,y)); c=mix(c,vec3(.36,.42,.48)*(.85+.3*n(vec3(a*70.,y*3.,2.))),yag*.62);
        c+=vec3(.42,.38,.30)*(pow(s,14.)*.55+pow(s,90.)*.5)*(.35+smoothstep(.4,.66,m));
        gl_FragColor=vec4(min(c,1.),1.); }`,
  });
  const sahne = new THREE.Scene(), kam = new THREE.Camera(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sahne.add(q);
  renderer.setRenderTarget(rt); renderer.render(sahne, kam); renderer.setRenderTarget(null); m.dispose();
  const kure = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { t: { value: rt.texture }, z: { value: 0 }, sim: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: 'varying vec3 d; uniform sampler2D t; uniform float z,sim; vec3 o(vec3 n,float r){ return textureLod(t,vec2(fract(atan(n.z,n.x)/6.2831853+.5+r),asin(clamp(n.y,-1.,1.))/3.14159265+.5),0.).rgb; } void main(){ vec3 n=normalize(d); vec3 a=o(n,0.), b=o(vec3(n.x,n.y*.9+.07,n.z),z*.00045), c=o(vec3(n.x,n.y*.8+.12,n.z),.37-z*.0008); float k=smoothstep(.05,.3,n.y); a=mix(a,mix(b,c,.42),k*.85); gl_FragColor=vec4(a+vec3(.5,.55,.65)*sim*(.3+k*a.b),1.); }',
  }));
  kure.userData.doku = rt.texture; kure.frustumCulled = false; kure.renderOrder = 10; // en son: yalnız boş kalan pikseller boyanır
  // silah yansımaları için ortam haritası
  const ds = new THREE.Scene(), eq = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), kure.material); ds.add(eq);
  const zem = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2).translate(0, -0.7, 0), new THREE.MeshBasicMaterial({ color: '#5d5f60' })); ds.add(zem);
  const isik = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.6, 7.6) })); isik.position.copy(GUNES).multiplyScalar(7); ds.add(isik);
  const pm = new THREE.PMREMGenerator(renderer), ortam = pm.fromScene(ds, 0.02).texture; pm.dispose();
  return { kure, ortam };
}

export function deniz() {
  const m = new THREE.ShaderMaterial({
    uniforms: { z: { value: 0 }, g: { value: GUNES }, s: { value: SIS.clone().convertLinearToSRGB() } }, toneMapped: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w; uniform float z; uniform vec3 g,s;
      float d(vec2 p){ return sin(p.x*.8+z*.9+sin(p.y*.55))*.5+sin(p.y*1.25-z*1.1+sin(p.x*.7+z*.3)*1.3)*.5; }
      void main(){ vec3 e=w-cameraPosition; float u=length(e.xz); vec3 v=normalize(e); float k=1./(1.+u*.035);
        vec2 p=w.xz; float a=d(p)*.6+d(p*2.7+4.)*.3+d(p*6.3)*.15; float b=d(p+vec2(.25,0.))*.6+d((p+vec2(.1,0.))*2.7+4.)*.3; float c=d(p+vec2(0.,.25))*.6+d((p+vec2(0.,.1))*2.7+4.)*.3;
        vec3 n=normalize(vec3((a-b)*.55*k+.0,1.,(a-c)*.55*k)); float f=pow(1.-max(dot(-v,n),0.),4.);
        vec3 q=mix(vec3(.07,.19,.24),vec3(.19,.34,.38),clamp(a*.4*k+.45,0.,1.)); q=mix(q,vec3(.60,.66,.69),f*.7);
        vec3 r=reflect(v,n); q+=vec3(1.,.85,.6)*pow(max(dot(r,g),0.),60.)*.35;
        q=mix(q,s,smoothstep(40.,260.,u)*.92); gl_FragColor=vec4(q,1.); }`,
  });
  const k = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), m); k.position.y = -1.45; k.renderOrder = 5; k.matrixAutoUpdate = false; k.updateMatrix(); return k;
}
